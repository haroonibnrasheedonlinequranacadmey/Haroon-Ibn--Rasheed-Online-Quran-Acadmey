(function(){
 const cfg=window.SUPABASE_CONFIG||{};
 const ready=window.supabase && cfg.url && !cfg.url.includes('YOUR-PROJECT') && cfg.anonKey && !cfg.anonKey.includes('YOUR_');
 if(!ready){window.db=null;return;}
 const db=window.supabase.createClient(cfg.url,cfg.anonKey); window.db=db;
 window.escapeHtml=function(v){return String(v??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));};
 window.showMsg=function(id,text,type='ok'){const e=document.getElementById(id);if(!e)return;e.textContent=text;e.className='msg show '+type;};
 window.logout=async function(){await db.auth.signOut();location.href='login.html';};
 async function guard(){const {data:{session}}=await db.auth.getSession();if(!session){location.href='login.html';return null;}const {data:p,error}=await db.from('profiles').select('role,full_name').eq('id',session.user.id).single();if(error||!p||p.role!=='admin'){await db.auth.signOut();location.href='login.html';return null;}const {data:memberships,error:membershipError}=await db.from('academy_members').select('academy_id,role,status').eq('user_id',session.user.id).eq('status','active');if(membershipError){window.showMsg?.('msg','Could not verify academy membership. Please retry.','error');return null;}const allowed=(memberships||[]).filter(m=>['owner','admin'].includes(String(m.role).toLowerCase()));if(allowed.length>1){location.href='../academy-owner/dashboard.html';return null;}if(!allowed.length){const {data:isSuper}=await db.rpc('is_platform_super_admin');if(isSuper===true){location.href='../platform-admin/dashboard.html';return null;}await db.auth.signOut();location.href='login.html';return null;}window.ACTIVE_ACADEMY_ID=allowed[0].academy_id;window.ACTIVE_ACADEMY_ROLE=allowed[0].role;try{const {data:academy}=await db.from('academies').select('id,name,website_title,logo_url,favicon_url,primary_color,secondary_color,website_description,footer_content,whatsapp').eq('id',window.ACTIVE_ACADEMY_ID).maybeSingle();if(academy)window.applyAcademyBranding?.(academy);}catch(brandingError){console.warn('Academy branding could not be loaded:',brandingError);}document.querySelectorAll('[data-admin-name]').forEach(e=>e.textContent=p.full_name||session.user.email);return {session,p,academyId:window.ACTIVE_ACADEMY_ID,academyRole:window.ACTIVE_ACADEMY_ROLE};}
 window.adminGuard=guard;
 async function loadAdminSettings(){try{const r=await db.from('site_settings').select('setting_key,setting_value');return (r.data||[]).reduce((o,x)=>(o[x.setting_key]=x.setting_value,o),{});}catch(e){return {};}}
 async function enforceAdminSettings(){
   const s=await loadAdminSettings();
   if(s.admin_panel_enabled==='false' && !location.pathname.endsWith('/settings.html') && !location.pathname.endsWith('/login.html')){await db.auth.signOut();location.href='login.html';return;}
   // Persistent login: rely on Supabase Auth refresh and configured token/session expiry.
 }
 window.addEventListener('load',()=>{if(window.db)enforceAdminSettings();});
})();

/* Global floating message assistant */
(function(){try{var base=document.currentScript&&document.currentScript.src; if(!base)return; var u=new URL("floating-messages.js",base); if(!document.querySelector("script[data-hr-floating-loader]")){var x=document.createElement("script");x.src=u.href;x.dataset.hrFloatingLoader="1";document.head.appendChild(x);}}catch(e){}})();


/* Global admin theme bootstrap. Runs on every page using admin.js. */
(function(){
  const KEY='hr-admin-theme-v1';
  const allowed=['dark','light','blue'];
  function applyAdminTheme(theme){
    const safe=allowed.includes(theme)?theme:'dark';
    document.documentElement.setAttribute('data-admin-theme',safe);
    try{localStorage.setItem(KEY,safe)}catch(e){}
    document.querySelectorAll('[data-admin-theme-choice]').forEach(btn=>{
      btn.setAttribute('aria-pressed',String(btn.dataset.adminThemeChoice===safe));
    });
    return safe;
  }
  let saved='dark';
  try{saved=localStorage.getItem(KEY)||'dark'}catch(e){}
  applyAdminTheme(saved);
  window.setAdminTheme=applyAdminTheme;
  window.getAdminTheme=()=>document.documentElement.getAttribute('data-admin-theme')||'dark';
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-admin-theme-choice]');
    if(btn)applyAdminTheme(btn.dataset.adminThemeChoice);
  });
})();
