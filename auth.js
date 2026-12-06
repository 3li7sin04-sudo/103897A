(() => {
  "use strict";
  const dialog=document.getElementById("authDialog"), form=document.getElementById("authForm");
  const message=document.getElementById("authMessage"), email=document.getElementById("authEmail");
  const password=document.getElementById("authPassword"), submit=document.getElementById("authSubmitBtn");
  const close=document.getElementById("authCloseBtn"), signOut=document.getElementById("authSignOutBtn");
  const adminButton=document.getElementById("adminToggleBtn"), panel=document.getElementById("adminPanel");
  let client=null, adminVerified=false;

  function notice(text,state="info"){message.textContent=text;message.dataset.state=state;}
  function open(){dialog.hidden=false;email.focus();}
  function hidePanel(){adminVerified=false;panel.style.display="none";adminButton.setAttribute("aria-expanded","false");}
  function closeDialog(){dialog.hidden=true;notice("Sign in with an authorized staff account.");}
  async function isAdmin(user){
    if(!user||!client)return false;
    const {data,error}=await client.from("profiles").select("role").eq("id",user.id).maybeSingle();
    if(error){console.error("Role lookup failed:",error.message);return false;}
    return data?.role==="admin";
  }
  async function checkUser(user){const ok=await isAdmin(user);adminVerified=ok;if(!ok)hidePanel();return ok;}

  adminButton.addEventListener("click",async event=>{
    event.preventDefault();event.stopImmediatePropagation();
    if(!client){open();notice("Supabase is not configured. Follow AUTHENTICATION.md to connect the project.","error");return;}
    const {data:{user}}=await client.auth.getUser();
    if(!user||!(await checkUser(user))){hidePanel();open();notice("Administrator access is required. Sign in with an account assigned the admin role.","error");return;}
    const opening=panel.style.display!=="block";
    panel.style.display=opening?"block":"none";
    adminButton.setAttribute("aria-expanded",String(opening));
  },true);

  form.addEventListener("submit",async event=>{
    event.preventDefault();if(!client)return;
    submit.disabled=true;submit.textContent="Signing in…";
    try{
      const {data,error}=await client.auth.signInWithPassword({email:email.value.trim(),password:password.value});
      if(error)throw error;
      if(!(await checkUser(data.user))){
        await client.auth.signOut();
        throw new Error("This account is not assigned the administrator role. Contact the system owner.");
      }
      password.value="";closeDialog();panel.style.display="block";
      adminButton.setAttribute("aria-expanded","true");
    }catch(error){notice(error.message||"Sign in failed. Please try again.","error");}
    finally{submit.disabled=false;submit.textContent="Sign in";}
  });

  signOut.addEventListener("click",async()=>{if(client)await client.auth.signOut();hidePanel();closeDialog();});
  close.addEventListener("click",closeDialog);
  dialog.addEventListener("click",event=>{if(event.target===dialog)closeDialog();});

  const config=window.BATELCO_SUPABASE_CONFIG||{};
  const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.url||"")&&
    typeof config.anonKey==="string"&&config.anonKey.length>20&&!config.anonKey.includes("YOUR_");
  if(window.supabase?.createClient&&configured){
    client=window.supabase.createClient(config.url,config.anonKey,{
      auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
    });
    // Shared public client; database Row Level Security is the authorization boundary.
    window.BatelcoSupabase = client;
    client.auth.getSession().then(async({data})=>{
      if(data.session&&!(await checkUser(data.session.user)))await client.auth.signOut();
    });
    client.auth.onAuthStateChange((event,session)=>{
      if(event==="SIGNED_OUT"||!session)hidePanel();
      if((event==="SIGNED_IN"||event==="TOKEN_REFRESHED")&&session){
        Promise.resolve().then(()=>checkUser(session.user));
      }
    });
    signOut.hidden=false;
  }else{
    hidePanel();
    console.warn("Supabase auth is not configured. See AUTHENTICATION.md.");
  }
  hidePanel();
  window.BatelcoAuth=Object.freeze({isAdmin:()=>adminVerified,refreshAdmin:async()=>{if(!client)return false;const {data:{user}}=await client.auth.getUser();return checkUser(user);},signOut:async()=>{if(client)await client.auth.signOut();hidePanel();}});
})();
