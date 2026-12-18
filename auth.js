(() => {
  "use strict";
  const dialog=document.getElementById("authDialog"), form=document.getElementById("authForm");
  const message=document.getElementById("authMessage"), email=document.getElementById("authEmail");
  const password=document.getElementById("authPassword"), submit=document.getElementById("authSubmitBtn");
  const close=document.getElementById("authCloseBtn"), signOut=document.getElementById("authSignOutBtn");
  const modeToggle=document.getElementById("authModeToggle");
  const adminButton=document.getElementById("adminToggleBtn"), panel=document.getElementById("adminPanel");
  let client=null, mode="signin", currentRole=null;

  const BATELCO_EMAIL=/^[0-9]{6}@btc\.com\.bh$/i;
  function notice(text,state="info"){message.textContent=text;message.dataset.state=state;}
  function open(){dialog.hidden=false;email.focus();}
  function hidePanel(){panel.style.display="none";adminButton.setAttribute("aria-expanded","false");}
  function closeDialog(){
    dialog.hidden=true;form.hidden=false;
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
  async function requireMfa(){ return true; }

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