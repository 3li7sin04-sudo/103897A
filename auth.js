(() => {
  "use strict";
  const dialog=document.getElementById("authDialog"), form=document.getElementById("authForm");
  const message=document.getElementById("authMessage"), email=document.getElementById("authEmail");
  const password=document.getElementById("authPassword"), submit=document.getElementById("authSubmitBtn");
  const close=document.getElementById("authCloseBtn"), signOut=document.getElementById("authSignOutBtn");
  const modeToggle=document.getElementById("authModeToggle");
  const mfaPanel=document.getElementById("mfaPanel"), mfaTitle=document.getElementById("mfaTitle");
  const mfaInstructions=document.getElementById("mfaInstructions"), mfaQr=document.getElementById("mfaQr");
  const mfaSecret=document.getElementById("mfaSecret"), mfaCode=document.getElementById("mfaCode");
  const mfaVerify=document.getElementById("mfaVerifyBtn");
  const adminButton=document.getElementById("adminToggleBtn"), panel=document.getElementById("adminPanel");
  let client=null, mode="signin", currentRole=null, pendingFactorId=null, accessResolver=null;

  const BATELCO_EMAIL=/^[0-9]{6}@btc\.com\.bh$/i;
  function notice(text,state="info"){message.textContent=text;message.dataset.state=state;}
  function open(){dialog.hidden=false;email.focus();}
  function hidePanel(){panel.style.display="none";adminButton.setAttribute("aria-expanded","false");}
  function closeDialog(){
    dialog.hidden=true;form.hidden=false;mfaPanel.hidden=true;
    mfaQr.hidden=true;mfaSecret.hidden=true;mfaCode.value="";
    notice("Sign in with your Batelco account.");
    if(accessResolver){const resolve=accessResolver;accessResolver=null;resolve(false);}
  }
  function setMode(next){
    mode=next;const signup=mode==="signup";
    document.getElementById("authTitle").textContent=signup?"Create staff account":"Batelco account sign in";
    submit.textContent=signup?"Create account":"Sign in";
    modeToggle.textContent=signup?"Already registered? Sign in":"New staff member? Create an account";
    password.autocomplete=signup?"new-password":"current-password";
    notice(signup?"Use your six-digit @btc.com.bh email address.":"Sign in with your Batelco account.");
  }
  async function getRole(user){
    if(!user||!client)return null;
    const {data,error}=await client.from("profiles").select("role").eq("id",user.id).maybeSingle();
    if(error){console.error("Role lookup failed:",error.message);return null;}
    return data?.role||null;
  }
  async function refreshRole(user){
    currentRole=await getRole(user);
    if(currentRole!=="admin")hidePanel();
    return currentRole;
  }
  function finishMfa(){
    mfaPanel.hidden=true;form.hidden=false;mfaQr.hidden=true;mfaSecret.hidden=true;
    mfaCode.value="";notice("Multi-factor verification successful.","success");
    if(accessResolver){const resolve=accessResolver;accessResolver=null;resolve(true);}
  }
  function showMfa({title,instructions,qrCode,secret,factorId}){
    pendingFactorId=factorId||null;form.hidden=true;mfaPanel.hidden=false;
    mfaTitle.textContent=title;mfaInstructions.textContent=instructions;
    if(qrCode){
      mfaQr.src=qrCode.startsWith("data:image/")?qrCode:"data:image/svg+xml;utf-8,"+qrCode;
      mfaQr.hidden=false;
    }else{mfaQr.removeAttribute("src");mfaQr.hidden=true;}
    if(secret){mfaSecret.textContent="Manual setup key: "+secret;mfaSecret.hidden=false;}
    else{mfaSecret.textContent="";mfaSecret.hidden=true;}
    mfaCode.value="";mfaCode.focus();
  }
  async function requireMfa(){
    if(!client)throw new Error("Supabase is not configured.");
    const {data:{user},error:userError}=await client.auth.getUser();
    if(userError||!user)throw new Error("Please sign in again.");
    const {data:aalData,error:aalError}=await client.auth.mfa.getAuthenticatorAssuranceLevel();
    if(aalError)throw aalError;
    if(aalData.currentLevel==="aal2")return true;

    open();
    return new Promise(async(resolve,reject)=>{
      accessResolver=resolve;
      try{
        const {data:factors,error}=await client.auth.mfa.listFactors();
        if(error)throw error;
        const totpFactors=Array.isArray(factors.totp)?factors.totp:(factors.all||[]).filter(f=>f.factor_type==="totp");
        const verified=totpFactors.find(f=>f.status==="verified");
        if(verified){
          const challenge=await client.auth.mfa.challenge({factorId:verified.id});
          if(challenge.error)throw challenge.error;
          showMfa({title:"Two-step verification",instructions:"Open your authenticator app and enter the current six-digit code.",factorId:verified.id});
        }else{
          // Clean up an incomplete TOTP enrollment before creating a new one.
          const pending=totpFactors.find(f=>f.status!=="verified"&&f.friendly_name==="Batelco Device Calculator");
          if(pending){
            const {error:removeError}=await client.auth.mfa.unenroll({factorId:pending.id});
            if(removeError)throw removeError;
          }
          let enrollment=await client.auth.mfa.enroll({factorType:"totp",friendlyName:"Batelco Device Calculator"});
          if(enrollment.error&&/already exists|friendly name/i.test(enrollment.error.message||"")){
            // Refresh the factor list in case an earlier enrollment was not
            // reflected in the first response. Never remove a verified factor.
            const refreshed=await client.auth.mfa.listFactors();
            if(refreshed.error)throw refreshed.error;
            const current=Array.isArray(refreshed.data.totp)?refreshed.data.totp:(refreshed.data.all||[]).filter(f=>f.factor_type==="totp");
            const active=current.find(f=>f.status==="verified");
            if(active){
              const challenge=await client.auth.mfa.challenge({factorId:active.id});
              if(challenge.error)throw challenge.error;
              showMfa({title:"Two-step verification",instructions:"Open your authenticator app and enter the current six-digit code.",factorId:active.id});
              return;
            }
            const incomplete=current.find(f=>f.status!=="verified"&&f.friendly_name==="Batelco Device Calculator");
            if(incomplete){
              const {error:removeError}=await client.auth.mfa.unenroll({factorId:incomplete.id});
              if(removeError)throw removeError;
              enrollment=await client.auth.mfa.enroll({factorType:"totp",friendlyName:"Batelco Device Calculator"});
            }
          }
          if(enrollment.error)throw enrollment.error;
          showMfa({
            title:"Set up two-step verification",
            instructions:"Scan this QR code with Google Authenticator, Microsoft Authenticator or another TOTP app. Then enter the six-digit code shown in the app.",
            qrCode:enrollment.data.totp.qr_code,
            secret:enrollment.data.totp.secret,
            factorId:enrollment.data.id
          });
          const challenge=await client.auth.mfa.challenge({factorId:enrollment.data.id});
          if(challenge.error)throw challenge.error;
        }
      }catch(error){
        mfaPanel.hidden=true;form.hidden=false;
        if(accessResolver){accessResolver=null;resolve(false);}
        notice(error.message||"Could not start multi-factor verification.","error");
        reject(error);
      }
    });
  }

  adminButton.addEventListener("click",async event=>{
    event.preventDefault();event.stopImmediatePropagation();
    if(!client){open();notice("Supabase is not configured. Contact the system owner.","error");return;}
    try{
      const {data:{user}}=await client.auth.getUser();
      if(user){
        const role=await refreshRole(user);
        if(role!=="admin"){
          open();notice(role==="staff"?"You are signed in as staff. Admin controls are restricted.":"Your account has no assigned role. Contact the system owner.","error");
          return;
        }
        if(!(await requireMfa()))return;
        const opening=panel.style.display!=="block";
        panel.style.display=opening?"block":"none";
        adminButton.setAttribute("aria-expanded",String(opening));
        return;
      }
      open();
    }catch(error){open();notice(error.message||"Could not verify your account.","error");}
  },true);

  modeToggle.addEventListener("click",()=>setMode(mode==="signup"?"signin":"signup"));

  form.addEventListener("submit",async event=>{
    event.preventDefault();if(!client)return;
    const address=email.value.trim().toLowerCase();
    if(!BATELCO_EMAIL.test(address)){notice("Use a valid six-digit email address ending in @btc.com.bh.","error");return;}
    if(password.value.length<8){notice("Password must contain at least 8 characters.","error");return;}
    submit.disabled=true;submit.textContent=mode==="signup"?"Creating account…":"Signing in…";
    try{
      if(mode==="signup"){
        const {data,error}=await client.auth.signUp({email:address,password:password.value,options:{emailRedirectTo:window.location.origin}});
        if(error)throw error;
        password.value="";
        if(!data.session)notice("Account created. Check your Batelco email and confirm it before signing in.","success");
        else{
          const role=await refreshRole(data.user);
          if(role!=="staff"&&role!=="admin")throw new Error("Your staff profile could not be created. Contact the system owner.");
          if(await requireMfa()){closeDialog();if(role==="admin"){panel.style.display="block";adminButton.setAttribute("aria-expanded","true");}}
        }
        setMode("signin");
      }else{
        const {data,error}=await client.auth.signInWithPassword({email:address,password:password.value});
        if(error)throw error;
        const role=await refreshRole(data.user);
        if(role!=="staff"&&role!=="admin"){
          await client.auth.signOut();
          throw new Error("This account has no staff or administrator role. Contact the system owner.");
        }
        password.value="";
        if(await requireMfa()){
          closeDialog();
          if(role==="admin"){panel.style.display="block";adminButton.setAttribute("aria-expanded","true");}
          else hidePanel();
        }
      }
    }catch(error){notice(error.message||"Authentication failed. Please try again.","error");}
    finally{submit.disabled=false;submit.textContent=mode==="signup"?"Create account":"Sign in";}
  });

  mfaVerify.addEventListener("click",async()=>{
    const code=mfaCode.value.trim();
    if(!/^\d{6}$/.test(code)){notice("Enter the six-digit code from your authenticator app.","error");return;}
    mfaVerify.disabled=true;mfaVerify.textContent="Verifying…";
    try{
      const challenge=await client.auth.mfa.challenge({factorId:pendingFactorId});
      if(challenge.error)throw challenge.error;
      const {error}=await client.auth.mfa.verify({factorId:pendingFactorId,challengeId:challenge.data.id,code});
      if(error)throw error;
      const {data,error:aalError}=await client.auth.mfa.getAuthenticatorAssuranceLevel();
      if(aalError)throw aalError;
      if(data.currentLevel!=="aal2")throw new Error("Verification did not reach the required security level. Please try again.");
      finishMfa();
    }catch(error){notice(error.message||"The code could not be verified. Try the current code.","error");}
    finally{mfaVerify.disabled=false;mfaVerify.textContent="Verify code";}
  });
  signOut.addEventListener("click",async()=>{if(client)await client.auth.signOut();currentRole=null;hidePanel();closeDialog();});
  close.addEventListener("click",closeDialog);
  dialog.addEventListener("click",event=>{if(event.target===dialog)closeDialog();});

  const config=window.BATELCO_SUPABASE_CONFIG||{};
  const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.url||"")&&
    typeof config.anonKey==="string"&&config.anonKey.length>20&&!config.anonKey.includes("YOUR_");
  if(window.supabase?.createClient&&configured){
    client=window.supabase.createClient(config.url,config.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    window.BatelcoSupabase=client;
    client.auth.getSession().then(async({data})=>{if(data.session)await refreshRole(data.session.user);});
    client.auth.onAuthStateChange((event,session)=>{
      if(event==="SIGNED_OUT"||!session){currentRole=null;hidePanel();}
      if((event==="SIGNED_IN"||event==="TOKEN_REFRESHED")&&session){Promise.resolve().then(()=>refreshRole(session.user));}
    });
    signOut.hidden=false;
  }else{hidePanel();console.warn("Supabase auth is not configured. See AUTHENTICATION.md.");}
  setMode("signin");hidePanel();
  window.BatelcoAuth=Object.freeze({
    isAdmin:()=>currentRole==="admin",
    isStaff:()=>currentRole==="staff",
    requireMfa,
    refreshAdmin:async()=>{if(!client)return false;const {data:{user}}=await client.auth.getUser();return (await refreshRole(user))==="admin";},
    signOut:async()=>{if(client)await client.auth.signOut();currentRole=null;hidePanel();}
  });
})();