(function(){
'use strict';
const cfg=window.SUPABASE_CONFIG||{};
const db=window.supabase?.createClient(cfg.url,cfg.anonKey);
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>'PKR '+Number(v||0).toLocaleString('en-PK',{maximumFractionDigits:2});
const date=v=>v?new Date(v).toLocaleDateString():'—';
function notice(message,type='ok'){const el=$('notice');if(!el)return;el.textContent=message;el.className='notice show '+type;}
async function getPlatformAdmin(){
 const {data:{session},error}=await db.auth.getSession();
 if(error||!session){location.href='login.html';return null;}
 const {data,error:checkError}=await db.from('platform_admins').select('user_id,is_active').eq('user_id',session.user.id).eq('is_active',true).maybeSingle();
 if(checkError||!data){await db.auth.signOut();location.href='login.html?denied=1';return null;}
 return session;
}
async function login(){
 const form=$('platformLogin');if(!form)return;
 if(new URLSearchParams(location.search).has('denied'))notice('This account is not authorized as a platform administrator.','error');
 form.addEventListener('submit',async e=>{
  e.preventDefault();const button=form.querySelector('button');button.disabled=true;button.textContent='Checking access…';
  const {data,error}=await db.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});
  if(error){notice(error.message,'error');button.disabled=false;button.textContent='Secure sign in';return;}
  const {data:admin,error:adminError}=await db.from('platform_admins').select('user_id,is_active').eq('user_id',data.user.id).eq('is_active',true).maybeSingle();
  if(adminError||!admin){await db.auth.signOut();notice('Access denied. This login is not registered as a platform Super Admin.','error');button.disabled=false;button.textContent='Secure sign in';return;}
  location.href='dashboard.html';
 });
}
async function count(table,filter){
 let q=db.from(table).select('*',{count:'exact',head:true});
 if(filter)q=q.eq(filter[0],filter[1]);
 const {count,error}=await q;if(error)throw error;return count||0;
}
async function loadOverview(){
 const [academies,active,suspended,students,teachers,subs,payments,revenue]=await Promise.all([
  count('academies'),count('academies',['status','active']),count('academies',['status','suspended']),
  count('students'),count('teachers'),count('academy_subscriptions',['status','active']),
  count('academy_payments',['status','pending']),
  db.from('academy_payments').select('amount_pkr').eq('status','verified')
 ]);
 if(revenue.error)throw revenue.error;
 const total=(revenue.data||[]).reduce((s,p)=>s+Number(p.amount_pkr||0),0);
 [['statAcademies',academies],['statActive',active],['statSuspended',suspended],['statStudents',students],['statTeachers',teachers],['statSubscriptions',subs],['statPayments',payments],['statRevenue',money(total)]].forEach(([id,v])=>$(id).textContent=v);
}
async function loadAcademies(){
 const {data,error}=await db.from('academies').select('id,name,slug,status,owner_email,created_at').order('created_at',{ascending:false});
 if(error)throw error;
 $('academyRows').innerHTML=(data||[]).map(a=>'<tr><td><b>'+esc(a.name)+'</b><small>'+esc(a.slug)+'</small></td><td>'+esc(a.owner_email||'—')+'</td><td><span class="status '+esc(a.status)+'">'+esc(a.status)+'</span></td><td>'+date(a.created_at)+'</td><td><select aria-label="Change status" data-status="'+a.id+'"><option value="">Change status…</option><option value="active">Activate</option><option value="suspended">Suspend</option><option value="trial">Trial</option><option value="cancelled">Cancel</option></select></td></tr>').join('')||'<tr><td colspan="5">No academies yet.</td></tr>';
 $('subscriptionAcademy').innerHTML=(data||[]).map(a=>'<option value="'+a.id+'">'+esc(a.name)+'</option>').join('');
 $('academyRows').querySelectorAll('[data-status]').forEach(el=>el.addEventListener('change',async()=>{
  if(!el.value)return;const id=el.dataset.status,status=el.value;el.disabled=true;
  const {error}=await db.from('academies').update({status,updated_at:new Date().toISOString()}).eq('id',id);
  if(error){notice(error.message,'error');el.disabled=false;return;}
  await db.from('audit_logs').insert({academy_id:id,action:'academy_status_changed',entity_type:'academy',entity_id:id,metadata:{status}});
  notice('Academy status updated.');await refresh();
 }));
}
async function loadPlans(){
 const {data,error}=await db.from('subscription_plans').select('*').order('monthly_price_pkr');
 if(error)throw error;
 $('planRows').innerHTML=(data||[]).map(p=>'<tr><td><b>'+esc(p.name)+'</b><small>'+Number(p.duration_days)+' days • '+Number(p.grace_period_days)+' grace days</small></td><td>'+money(p.monthly_price_pkr)+'</td><td>'+(p.yearly_price_pkr==null?'—':money(p.yearly_price_pkr))+'</td><td>'+(p.student_limit??'Unlimited')+'</td><td>'+(p.teacher_limit??'Unlimited')+'</td><td><span class="status '+(p.is_active?'active':'suspended')+'">'+(p.is_active?'Active':'Inactive')+'</span></td><td><button class="btn mini" data-edit-plan="'+p.id+'">Edit</button> <button class="btn mini" data-toggle-plan="'+p.id+'" data-active="'+p.is_active+'">'+(p.is_active?'Deactivate':'Activate')+'</button></td></tr>').join('')||'<tr><td colspan="7">No plans created yet.</td></tr>';
 $('planRows').querySelectorAll('[data-edit-plan]').forEach(btn=>btn.addEventListener('click',async()=>{const p=(data||[]).find(x=>x.id===btn.dataset.editPlan);if(!p)return;const name=prompt('Plan name:',p.name);if(name===null)return;const monthly=prompt('Monthly price in PKR:',p.monthly_price_pkr);if(monthly===null)return;const yearly=prompt('Yearly price in PKR (leave blank for none):',p.yearly_price_pkr??'');if(yearly===null)return;const students=prompt('Student limit (blank = unlimited):',p.student_limit??'');if(students===null)return;const teachers=prompt('Teacher limit (blank = unlimited):',p.teacher_limit??'');if(teachers===null)return;const {error}=await db.from('subscription_plans').update({name:name.trim(),monthly_price_pkr:Number(monthly),yearly_price_pkr:yearly.trim()===''?null:Number(yearly),student_limit:students.trim()===''?null:Number(students),teacher_limit:teachers.trim()===''?null:Number(teachers),updated_at:new Date().toISOString()}).eq('id',p.id);if(error){notice(error.message,'error');return;}notice('Subscription plan updated.');await refresh();}));
 $('planRows').querySelectorAll('[data-toggle-plan]').forEach(btn=>btn.addEventListener('click',async()=>{const active=btn.dataset.active==='true';const {error}=await db.from('subscription_plans').update({is_active:!active,updated_at:new Date().toISOString()}).eq('id',btn.dataset.togglePlan);if(error){notice(error.message,'error');return;}notice('Plan '+(!active?'activated.':'deactivated.'));await refresh();}));
 $('subscriptionPlan').innerHTML=(data||[]).filter(p=>p.is_active).map(p=>'<option value="'+p.id+'">'+esc(p.name)+' — '+money(p.monthly_price_pkr)+'/month</option>').join('');
}
async function loadSubscriptions(){
 const {data,error}=await db.from('academy_subscriptions').select('id,academy_id,plan_id,status,current_period_end,academies(name),subscription_plans(name)').order('created_at',{ascending:false}).limit(100);
 if(error)throw error;
 $('subscriptionRows').innerHTML=(data||[]).map(s=>'<tr><td>'+esc(s.academies?.name||'—')+'</td><td>'+esc(s.subscription_plans?.name||'Custom/legacy')+'</td><td><span class="status '+esc(s.status)+'">'+esc(s.status)+'</span></td><td>'+date(s.current_period_end)+'</td></tr>').join('')||'<tr><td colspan="4">No subscriptions yet.</td></tr>';
}
async function loadPayments(){
 const {data,error}=await db.from('academy_payments').select('id,academy_id,amount_pkr,transaction_reference,payment_date,status,proof_path,academies(name)').order('created_at',{ascending:false}).limit(100);
 if(error)throw error;
 const rows=await Promise.all((data||[]).map(async p=>{let proof='—';if(p.proof_path){const {data:signed}=await db.storage.from('academy-private').createSignedUrl(p.proof_path,300);if(signed?.signedUrl)proof='<a href="'+esc(signed.signedUrl)+'" target="_blank" rel="noopener noreferrer">View receipt</a>';}return '<tr><td>'+esc(p.academies?.name||'—')+'</td><td>'+money(p.amount_pkr)+'</td><td>'+esc(p.transaction_reference||'—')+'</td><td>'+date(p.payment_date)+'</td><td>'+proof+'</td><td><span class="status '+esc(p.status)+'">'+esc(p.status)+'</span></td><td>'+(p.status==='pending'?'<button class="btn mini approve" data-payment="'+p.id+'" data-approve="true">Verify</button> <button class="btn mini reject" data-payment="'+p.id+'" data-approve="false">Reject</button>':'—')+'</td></tr>';}));
 $('paymentRows').innerHTML=rows.join('')||'<tr><td colspan="7">No payment submissions yet.</td></tr>';
 $('paymentRows').querySelectorAll('[data-payment]').forEach(btn=>btn.addEventListener('click',async()=>{
  const approve=btn.dataset.approve==='true';const notes=prompt(approve?'Optional verification note:':'Reason for rejection:')||'';
  btn.disabled=true;
  const {data,error}=await db.rpc('review_academy_payment',{p_payment_id:btn.dataset.payment,p_approve:approve,p_notes:notes});
  if(error){notice(error.message,'error');btn.disabled=false;return;}
  notice(approve?'Payment verified and linked subscription activated.':'Payment rejected.');
  await refresh();
 }));
}
async function loadAudit(){
 const {data,error}=await db.from('audit_logs').select('id,academy_id,actor_user_id,action,entity_type,entity_id,created_at,academies(name)').order('created_at',{ascending:false}).limit(30);
 if(error)throw error;
 $('auditRows').innerHTML=(data||[]).map(a=>'<tr><td>'+new Date(a.created_at).toLocaleString()+'</td><td>'+esc(a.academies?.name||'Platform')+'</td><td>'+esc(a.action)+'</td><td>'+esc(a.entity_type||'—')+' '+esc(a.entity_id||'')+'</td><td>'+esc(a.actor_user_id||'System')+'</td></tr>').join('')||'<tr><td colspan="5">No audit events yet.</td></tr>';
}
async function refresh(){
 try{notice('Refreshing platform data…');await Promise.all([loadOverview(),loadAcademies(),loadPlans(),loadSubscriptions(),loadPayments(),loadAudit()]);notice('Dashboard data refreshed.');}
 catch(e){notice('Could not load all platform data: '+(e.message||e),'error');}
}
function forms(){
 $('academyForm')?.addEventListener('submit',async e=>{
  e.preventDefault();const name=$('academyName').value.trim(),email=$('ownerEmail').value.trim().toLowerCase(),slug=$('academySlug').value.trim().toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-|-$/g,'');
  const status=$('academyStatus').value;
  const {data,error}=await db.from('academies').insert({name,slug,status,owner_email:email,website_title:name,contact_email:email}).select('id').single();
  if(error){notice(error.message,'error');return;}
  await db.from('academy_settings').insert({academy_id:data.id,branding:{academy_name:name,website_title:name,primary_color:'#142b4a',secondary_color:'#c8a45d'},operational:{timezone:'Asia/Karachi',currency:'PKR'}});
  await db.from('academy_usage').insert({academy_id:data.id});
  await db.from('audit_logs').insert({academy_id:data.id,action:'academy_created',entity_type:'academy',entity_id:data.id,metadata:{name,owner_email:email}});
  const {data:inviteData,error:inviteError}=await db.functions.invoke('platform-invite-owner',{body:{academy_id:data.id,email,full_name:name+' Owner'}});
  e.target.reset();
  if(inviteError||inviteData?.error){notice('Academy created, but owner invitation failed: '+(inviteData?.error||inviteError?.message||'Unknown error')+'. Retry the invitation after checking the email address.','error');}
  else{notice('Academy created and owner invitation sent to '+email+'. The invited owner must accept the email and set a password.');}
  await refresh();
 });
 $('planForm')?.addEventListener('submit',async e=>{
  e.preventDefault();const val=id=>$(id).value.trim();
  const payload={name:val('planName'),monthly_price_pkr:Number(val('planMonthly')),yearly_price_pkr:val('planYearly')===''?null:Number(val('planYearly')),student_limit:val('planStudents')===''?null:Number(val('planStudents')),teacher_limit:val('planTeachers')===''?null:Number(val('planTeachers')),admin_limit:val('planAdmins')===''?null:Number(val('planAdmins')),storage_limit_mb:val('planStorage')===''?null:Number(val('planStorage')),duration_days:Number(val('planDuration')),grace_period_days:Number(val('planGrace')),is_public:$('planPublic').checked};
  const {error}=await db.from('subscription_plans').insert(payload);if(error){notice(error.message,'error');return;}
  e.target.reset();$('planMonthly').value='0';$('planDuration').value='30';$('planGrace').value='7';$('planPublic').checked=true;notice('Subscription plan saved.');await refresh();
 });
 $('subscriptionForm')?.addEventListener('submit',async e=>{
  e.preventDefault();const academy_id=$('subscriptionAcademy').value,plan_id=$('subscriptionPlan').value;if(!academy_id||!plan_id){notice('Create an academy and a plan first.','error');return;}
  const {error}=await db.from('academy_subscriptions').insert({academy_id,plan_id,status:$('subscriptionStatus').value,custom_student_limit:$('customStudents').value===''?null:Number($('customStudents').value),custom_teacher_limit:$('customTeachers').value===''?null:Number($('customTeachers').value)});
  if(error){notice(error.message,'error');return;}
  await db.from('audit_logs').insert({academy_id,action:'subscription_assigned',entity_type:'subscription',metadata:{plan_id,status:$('subscriptionStatus').value}});
  notice('Subscription assigned.');await refresh();
 });
}
async function dashboard(){
 if(!$('statAcademies'))return;
 const session=await getPlatformAdmin();if(!session)return;
 $('adminEmail').textContent=session.user.email||'Platform administrator';
 $('logoutBtn').addEventListener('click',async()=>{await db.auth.signOut();location.href='login.html';});
 $('refreshBtn').addEventListener('click',refresh);forms();await refresh();
}
document.addEventListener('DOMContentLoaded',()=>{if(!db){notice('Supabase configuration is unavailable.','error');return;}login();dashboard();});
})();