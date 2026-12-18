(() => {
  "use strict";
  const dialog=document.getElementById("authDialog"), form=document.getElementById("authForm");
  const message=document.getElementById("authMessage"), email=document.getElementById("authEmail");
  const password=document.getElementById("authPassword"), submit=document.getElementById("authSubmitBtn");
  const close=document.getElementById("authCloseBtn"), signOut=document.getElementById("authSignOutBtn");
  const modeToggle=document.getElementById("authModeToggle");
  const adminButton=document.getElementById("adminToggleBtn"), panel=document.getElementById("adminPanel");
  let client=null, mode="signin", currentRole=null, accessResolver=null, pendingChallenge=null;

  const BATELCO_EMAIL=/^[0-9]{6}@btc\.com\.bh$/i;
  const PENDING_MFA_KEY="batelco_pending_mfa_setup";
  const flow=document.createElement("div");
  flow.id="authFlowPanel";
  flow.className="auth-flow-panel";
  flow.hidden=true;
  form.after(flow);

  const style=document.createElement("style");
  style.textContent=`
    .auth-flow-panel[hidden]{display:none!important}
    .auth-flow-panel{margin-top:14px}
    .auth-flow-panel h3{margin:8px 0}
    .auth-flow-panel p{line-height:1.5;color:var(--text-muted)}
    .auth-choice{display:block;width:100%;padding:13px;margin:10px 0;border:1px solid rgba(255,255,255,.18);border-radius:8px;background:#263653;color:#fff;text-align:left;cursor:pointer}
    .auth-choice strong{display:block;margin-bottom:4px}
    .auth-flow-panel .auth-qr{display:block;width:220px;max-width:100%;height:auto;margin:14px auto;padding:8px;background:#fff;border-radius:8px}
    .auth-flow-panel .auth-secret{overflow-wrap:anywhere;padding:10px;background:rgba(255,255,255,.08);border-radius:6px;font-family:monospace}
    .auth-flow-panel input{width:100%;box-sizing:border-box;padding:12px;margin:8px 0;border-radius:6px}
    .auth-flow-panel button{width:100%;min-height:42px;margin:8px 0;cursor:pointer;border:0;border-radius:6px;color:#fff;background:var(--red);font-weight:700}
    .auth-flow-panel button.secondary{background:#3b486b}
  `;
  document.head.append(style);

  function notice(text,state="info"){message.textContent=text;message.dataset.state=state;}
  function open(){dialog.hidden=false;email.focus();}
  function hidePanel(){panel.style.display="none";adminButton.setAttribute("aria-expanded","false");}
  function showForm(){flow.hidden=true;form.hidden=false;pendingChallenge=null;}
  function closeDialog(){
    dialog.hidden=true;showForm();notice("Sign in with your Batelco account.");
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
    const role=await getRole(user);
    if(role==="admin"||role==="staff"){
      const {data:factors,error}=await client.auth.mfa.listFactors();
      if(error){currentRole=null;hidePanel();return null;}
      const hasVerifiedTotp=(factors?.totp||[]).some(f=>f.status==="verified");
      if(hasVerifiedTotp){
        const {data:assurance,error:assuranceError}=await client.auth.mfa.getAuthenticatorAssuranceLevel();
        if(assuranceError||assurance?.currentLevel!=="aal2"){currentRole=null;hidePanel();return null;}
      }
    }
    currentRole=role;
    if(currentRole!=="admin")hidePanel();
    return currentRole;
  }
  async function finishSignIn(user){
    const role=await refreshRole(user);
    if(role!=="staff"&&role!=="admin")throw new Error("This account has no staff or administrator role. Contact the system owner.");
    closeDialog();
    if(role==="admin"){panel.style.display="block";adminButton.setAttribute("aria-expanded","true");}
    else hidePanel();
  }
  function renderChoice(){
    form.hidden=true;flow.hidden=false;
    flow.innerHTML=`
      <h3>Choose your verification method</h3>
      <p>Select how you want to secure your Batelco calculator account.</p>
      <button type="button" class="auth-choice" id="chooseEmail"><strong>1. Email Confirmation</strong><span>Continue with the existing email confirmation process.</span></button>
      <button type="button" class="auth-choice" id="chooseMfa"><strong>2. MFA QR Code</strong><span>Set up an authenticator app by scanning a QR code and verifying a 6-digit code.</span></button>
    `;
    document.getElementById("chooseEmail").addEventListener("click",()=>{
      localStorage.removeItem(PENDING_MFA_KEY);
      flow.innerHTML="<h3>Email confirmation</h3><p>A confirmation email has been sent to your Batelco address. Open it and confirm your account, then return here to sign in.</p><button type='button' class='secondary' id='backToSignIn'>Back to sign in</button>";
      document.getElementById("backToSignIn").addEventListener("click",()=>{showForm();setMode("signin");});
    });
    document.getElementById("chooseMfa").addEventListener("click",async()=>{
      if(!client) return;
      const {data:{user}}=await client.auth.getUser();
      if(!user){
        localStorage.setItem(PENDING_MFA_KEY,email.value.trim().toLowerCase());
        flow.innerHTML="<h3>Email confirmation required first</h3><p>Supabase currently requires email confirmation before a new account can start MFA setup. Confirm the email we sent, then sign in with this account. The QR setup will start automatically.</p><button type='button' class='secondary' id='backToSignIn'>Back to sign in</button>";
        document.getElementById("backToSignIn").addEventListener("click",()=>{showForm();setMode("signin");});
        return;
      }
      await startEnrollment(user);
    });
  }
  function setQrSource(img,qr){
    if(/^data:image\//i.test(qr))img.src=qr;
    else img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(qr);
  }
  async function startEnrollment(user){
    flow.hidden=false;form.hidden=true;
    flow.innerHTML="<h3>Setting up authenticator</h3><p>Preparing your secure QR code…</p>";
    try{
      const {data:listed,error:listError}=await client.auth.mfa.listFactors();
      if(listError)throw listError;
      const factors=listed?.totp||[];
      const verified=factors.find(f=>f.status==="verified");
      if(verified){
        localStorage.removeItem(PENDING_MFA_KEY);
        await startMfaChallenge(verified.id);
        return;
      }
      // Only clean up an abandoned, unverified factor created by this app.
      // Never remove unrelated authenticator factors from the user's account.
      for(const factor of factors.filter(f=>f.status!=="verified"&&f.friendly_name==="Batelco Device Calculator")){
        const {error}=await client.auth.mfa.unenroll({factorId:factor.id});
        if(error)throw error;
      }
      const enrollmentName=`Batelco Device Calculator ${Date.now()}`;
      const {data,error}=await client.auth.mfa.enroll({factorType:"totp",friendlyName:enrollmentName});
      if(error)throw error;
      if(!data?.id||!data?.totp?.qr_code||!data?.totp?.secret)throw new Error("Supabase did not return a complete QR enrollment response. Please try again.");
      const challenge=await client.auth.mfa.challenge({factorId:data.id});
      if(challenge.error)throw challenge.error;
      pendingChallenge={factorId:data.id,challengeId:challenge.data.id,setup:true,user};
      flow.innerHTML="<h3>Scan your MFA QR code</h3><p>1. Open Google Authenticator, Microsoft Authenticator, Authy, or another TOTP app. 2. Scan this QR code. 3. Enter the current 6-digit code below to activate MFA.</p><img class='auth-qr' id='mfaQrImage' alt='Authenticator setup QR code'><p>Can't scan it? Enter this setup key manually:</p><div class='auth-secret' id='mfaSecret'></div><label for='mfaCode'>6-digit authenticator code</label><input id='mfaCode' inputmode='numeric' autocomplete='one-time-code' maxlength='6' pattern='[0-9]{6}' placeholder='000000'><p id='mfaFlowMessage' aria-live='polite'></p><button type='button' id='verifyMfaCode'>Verify and enable MFA</button><button type='button' class='secondary' id='cancelMfa'>Cancel</button>";
      setQrSource(document.getElementById("mfaQrImage"),data.totp.qr_code);
      document.getElementById("mfaSecret").textContent=data.totp.secret;
      document.getElementById("verifyMfaCode").addEventListener("click",verifyMfaCode);
      document.getElementById("cancelMfa").addEventListener("click",async()=>{
        if(pendingChallenge?.setup){await client.auth.mfa.unenroll({factorId:pendingChallenge.factorId});}
        pendingChallenge=null;showForm();setMode("signin");
      });
    }catch(error){
      flow.innerHTML="<h3>MFA setup could not start</h3><p id='mfaSetupError'></p><button type='button' class='secondary' id='backToSignIn'>Back to sign in</button>";
      document.getElementById("mfaSetupError").textContent=error.message||"Please try again.";
      document.getElementById("backToSignIn").addEventListener("click",()=>{showForm();setMode("signin");});
    }
  }
  async function verifyMfaCode(){
    const input=document.getElementById("mfaCode"), msg=document.getElementById("mfaFlowMessage"), btn=document.getElementById("verifyMfaCode");
    const code=input.value.trim();
    if(!/^\d{6}$/.test(code)){msg.textContent="Enter the 6-digit code shown in your authenticator app.";return;}
    btn.disabled=true;msg.textContent="Verifying code…";
    try{
      const {data,error}=await client.auth.mfa.verify({factorId:pendingChallenge.factorId,challengeId:pendingChallenge.challengeId,code});
      if(error)throw error;
      const user=pendingChallenge.user;
      pendingChallenge=null;localStorage.removeItem(PENDING_MFA_KEY);
      await finishSignIn(user);
    }catch(error){msg.textContent=error.message||"The code was not accepted. Wait for a new code and try again.";input.value="";}
    finally{if(document.getElementById("verifyMfaCode"))document.getElementById("verifyMfaCode").disabled=false;}
  }
  async function startMfaChallenge(factorId){
    flow.hidden=false;form.hidden=true;
    const challenge=await client.auth.mfa.challenge({factorId});
    if(challenge.error)throw challenge.error;
    const {data:{user}}=await client.auth.getUser();
    pendingChallenge={factorId,challengeId:challenge.data.id,setup:false,user};
    flow.innerHTML="<h3>Two-step verification</h3><p>Enter the current 6-digit code from your authenticator app.</p><label for='mfaLoginCode'>Authenticator code</label><input id='mfaLoginCode' inputmode='numeric' autocomplete='one-time-code' maxlength='6' placeholder='000000'><p id='mfaLoginMessage' aria-live='polite'></p><button type='button' id='verifyLoginMfa'>Verify and sign in</button><button type='button' class='secondary' id='cancelLoginMfa'>Cancel</button>";
    document.getElementById("verifyLoginMfa").addEventListener("click",async()=>{
      const input=document.getElementById("mfaLoginCode"),msg=document.getElementById("mfaLoginMessage"),btn=document.getElementById("verifyLoginMfa");
      if(!/^\d{6}$/.test(input.value.trim())){msg.textContent="Enter the 6-digit code.";return;}
      btn.disabled=true;msg.textContent="Verifying…";
      try{
        const {error}=await client.auth.mfa.verify({factorId:pendingChallenge.factorId,challengeId:pendingChallenge.challengeId,code:input.value.trim()});
        if(error)throw error;
        const signedInUser=pendingChallenge.user;pendingChallenge=null;await finishSignIn(signedInUser);
      }catch(error){msg.textContent=error.message||"Incorrect code. Please try again.";input.value="";}
      finally{if(document.getElementById("verifyLoginMfa"))document.getElementById("verifyLoginMfa").disabled=false;}
    });
    document.getElementById("cancelLoginMfa").addEventListener("click",async()=>{pendingChallenge=null;await client.auth.signOut();showForm();setMode("signin");notice("Sign in again to complete verification.");});
  }

  // Existing signed-in administrators can enroll MFA without creating another account.
  const securityCard=document.createElement("section");
  securityCard.className="admin-card";
  securityCard.style.marginBottom="16px";
  securityCard.innerHTML="<h4>Account Security</h4><p>Optional: protect this administrator account with an authenticator app.</p><p id='adminMfaStatus' aria-live='polite'></p><button type='button' id='adminSetupMfaBtn'>Set up Authenticator App (MFA)</button>";
  panel.insertBefore(securityCard,panel.querySelector(".admin-grid"));
  const adminMfaButton=securityCard.querySelector("#adminSetupMfaBtn");
  const adminMfaStatus=securityCard.querySelector("#adminMfaStatus");
  adminMfaButton.addEventListener("click",async()=>{
    adminMfaButton.disabled=true;
    adminMfaStatus.textContent="Checking account security…";
    try{
      const {data:{user},error:userError}=await client.auth.getUser();
      if(userError)throw userError;
      if(!user)throw new Error("Please sign in again before setting up MFA.");
      const role=await getRole(user);
      if(role!=="admin")throw new Error("Only an administrator can change this security setting.");
      await startEnrollment(user);
    }catch(error){
      adminMfaStatus.textContent=error.message||"Could not start MFA setup.";
    }finally{adminMfaButton.disabled=false;}
  });

  adminButton.addEventListener("click",async event=>{
    event.preventDefault();event.stopImmediatePropagation();
    if(!client){open();notice("Supabase is not configured. Contact the system owner.","error");return;}
    try{
      const {data:{user}}=await client.auth.getUser();
      if(user){
        const role=await refreshRole(user);
        if(role!=="admin"){open();notice(role==="staff"?"You are signed in as staff. Admin controls are restricted.":"Your account has no assigned role. Contact the system owner.","error");return;}
        const opening=panel.style.display!=="block";
        panel.style.display=opening?"block":"none";adminButton.setAttribute("aria-expanded",String(opening));return;
      }
      open();
    }catch(error){open();notice(error.message||"Could not verify your account.","error");}
  },true);

  modeToggle.addEventListener("click",()=>{showForm();setMode(mode==="signup"?"signin":"signup");});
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
        renderChoice();
        if(data.session&&data.user){
          notice("Account created. Choose your verification method below.","success");
        }else{
          notice("Account created. Choose email confirmation or MFA setup below. Email confirmation is required before MFA can be activated on this project.","success");
        }
        mode="signin";
        document.getElementById("authTitle").textContent="Secure your new account";
        modeToggle.textContent="Already registered? Sign in";
      }else{
        const {data,error}=await client.auth.signInWithPassword({email:address,password:password.value});
        if(error)throw error;
        password.value="";
        const role=await getRole(data.user);
        currentRole=null;hidePanel();
        if(role!=="staff"&&role!=="admin"){await client.auth.signOut();throw new Error("This account has no staff or administrator role. Contact the system owner.");}
        const {data:factorData,error:factorError}=await client.auth.mfa.listFactors();
        if(factorError)throw factorError;
        const verified=(factorData?.totp||[]).find(f=>f.status==="verified");
        if(verified){await startMfaChallenge(verified.id);}
        else if(localStorage.getItem(PENDING_MFA_KEY)===address){await startEnrollment(data.user);}
        else await finishSignIn(data.user);
      }
    }catch(error){notice(error.message||"Authentication failed. Please try again.","error");}
    finally{submit.disabled=false;submit.textContent=mode==="signup"?"Create account":"Sign in";}
  });

  signOut.addEventListener("click",async()=>{if(client)await client.auth.signOut();currentRole=null;hidePanel();closeDialog();});
  close.addEventListener("click",closeDialog);
  dialog.addEventListener("click",event=>{if(event.target===dialog)closeDialog();});

  const config=window.BATELCO_SUPABASE_CONFIG||{};
  const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.url||"")&&typeof config.anonKey==="string"&&config.anonKey.length>20&&!config.anonKey.includes("YOUR_");
  if(window.supabase?.createClient&&configured){
    client=window.supabase.createClient(config.url,config.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    window.BatelcoSupabase=client;
    client.auth.getSession().then(async({data})=>{
      if(data.session){
        await refreshRole(data.session.user);
        const pending=localStorage.getItem(PENDING_MFA_KEY);
        if(pending&&pending===data.session.user.email){open();await startEnrollment(data.session.user);}
      }
    });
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
    requireMfa:async()=>true,
    refreshAdmin:async()=>{if(!client)return false;const {data:{user}}=await client.auth.getUser();return (await refreshRole(user))==="admin";},
    signOut:async()=>{if(client)await client.auth.signOut();currentRole=null;hidePanel();}
  });
})();