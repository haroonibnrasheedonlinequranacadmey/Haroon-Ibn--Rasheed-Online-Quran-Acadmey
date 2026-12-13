(function(){
 const cfg=window.SUPABASE_CONFIG||{};
 const ready=window.supabase && cfg.url && !cfg.url.includes('YOUR-PROJECT') && cfg.anonKey && !cfg.anonKey.includes('YOUR_');
 if(!ready){window.db=null;return;}
 const db=window.supabase.createClient(cfg.url,cfg.anonKey); window.db=db;
 window.escapeHtml=function(v){return String(v??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));};
 window.showMsg=function(id,text,type='ok'){const e=document.getElementById(id);if(!e)return;e.textContent=text;e.className='msg show '+type;};
 window.logout=async function(){await db.auth.signOut();location.href='login.html';};
 async function guard(){
   const {data:{session}}=await db.auth.getSession();
   if(!session){location.href='login.html';return null;}
   const {data:p,error:profileError}=await db.from('profiles').select('role,full_name').eq('id',session.user.id).single();
   if(profileError||!p||String(p.role||'').toLowerCase()!=='admin'){
     await db.auth.signOut();location.href='login.html';return null;
   }
   const {data:memberships,error:membershipError}=await db.from('academy_members').select('academy_id,role,status').eq('user_id',session.user.id).eq('status','active');
   if(membershipError){window.showMsg?.('msg','Could not verify academy membership. Please retry.','error');return null;}
   const allowed=(memberships||[]).filter(m=>['owner','admin'].includes(String(m.role).toLowerCase()));
   const primaryId=String(window.HR_PRIMARY_ACADEMY_ID||'48cb4834-9759-4b7e-8ec0-746923dd201a');
   const primaryMembership=allowed.find(m=>String(m.academy_id)===primaryId);
   if(!primaryMembership){
     const {data:isSuper}=await db.rpc('is_platform_super_admin');
     if(isSuper===true){location.href='../platform-admin/dashboard.html';return null;}
     if(allowed.length){location.href='../academy-owner/panel.html';return null;}
     await db.auth.signOut();location.href='login.html';return null;
   }
   window.ACTIVE_ACADEMY_ID=primaryMembership.academy_id;
   window.ACTIVE_ACADEMY_ROLE=primaryMembership.role;
   const {data:academy, error:academyError}=await db.from('academies')
     .select('id,status,name,website_title,logo_url,favicon_url,primary_color,secondary_color,website_description,footer_content,whatsapp,phone,contact_email,address,social_links')
     .eq('id',primaryId).maybeSingle();
   if(academyError||!academy||academy.status!=='active'){
     await db.auth.signOut();location.href='login.html';return null;
   }
   window.applyAcademyBranding?.(academy);
   window.dispatchEvent(new Event('academyContextReady'));
   document.querySelectorAll('[data-admin-name]').forEach(e=>e.textContent=p.full_name||session.user.email);
   return {session,p,academyId:primaryId,academyRole:primaryMembership.role};
 }
 window.adminGuard=guard;
 async function loadAdminSettings(){try{const r=await db.from('site_settings').select('setting_key,setting_value');return (r.data||[]).reduce((o,x)=>(o[x.setting_key]=x.setting_value,o),{});}catch(e){return {};}}
 async function enforceAdminSettings(){
   const s=await loadAdminSettings();
   if(s.admin_panel_enabled==='false' && !location.pathname.endsWith('/settings.html') && !location.pathname.endsWith('/login.html')){await db.auth.signOut();location.href='login.html';return;}
   // Persistent login: rely on Supabase Auth refresh and configured token/session expiry.
 }
 window.addEventListener('load',async()=>{
   if(!window.db)return;
   const file=String(location.pathname||'').split('/').pop().toLowerCase();
   if(!['login.html','forgot-password.html','reset-password.html'].includes(file)){
     const {data:{session}}=await db.auth.getSession();
     if(!session){location.href='login.html';return;}
     const allowed=await guard();
     if(!allowed)return;
   }
   await enforceAdminSettings();
 });
})();

/* Global floating message assistant */
(function(){try{var base=document.currentScript&&document.currentScript.src; if(!base)return; var u=new URL("floating-messages.js",base); if(!document.querySelector("script[data-hr-floating-loader]")){var x=document.createElement("script");x.src=u.href;x.dataset.hrFloatingLoader="1";document.head.appendChild(x);}}catch(e){}})();

/* Shared accessible theme controls across every main-admin page. */
(function(){var s=document.createElement('script');s.src=(document.currentScript&&document.currentScript.src?new URL('admin-theme.js',document.currentScript.src).href:'../js/admin-theme.js');s.defer=true;document.head.appendChild(s);})();
