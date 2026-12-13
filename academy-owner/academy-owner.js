(function(){
'use strict';
const cfg=window.SUPABASE_CONFIG||{},db=window.supabase?.createClient(cfg.url,cfg.anonKey);
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>'PKR '+Number(v||0).toLocaleString('en-PK',{maximumFractionDigits:2});
let session=null,memberships=[],academy=null,academyId=null,subscription=null;
function notice(s,type='ok'){const e=$('notice');if(e){e.textContent=s;e.className='notice show '+type;}}
async function login(){
 const form=$('ownerLogin');if(!form)return;
 form.addEventListener('submit',async e=>{e.preventDefault();const btn=form.querySelector('button');btn.disabled=true;const {data,error}=await db.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});if(error){notice(error.message,'error');btn.disabled=false;return;}const {data:rows,error:memberError}=await db.from('academy_members').select('academy_id,role,status').eq('user_id',data.user.id).eq('status','active');if(memberError||!rows?.some(m=>['owner','admin'].includes(m.role))){await db.auth.signOut();notice('No active academy owner/admin membership was found.','error');btn.disabled=false;return;}location.href='dashboard.html';});
}
async function guard(){
 const {data:{session:s}}=await db.auth.getSession();if(!s){location.href='login.html';return false;}session=s;
 const {data,error}=await db.from('academy_members').select('academy_id,role,status,academies(id,name,slug,status,website_title,logo_url,favicon_url,primary_color,secondary_color,contact_email,phone,whatsapp,website_description,address,footer_content,timezone,currency,setup_completed)').eq('user_id',s.user.id).eq('status','active');
 if(error){notice(error.message,'error');return false;}
 memberships=(data||[]).filter(m=>['owner','admin'].includes(m.role));
 if(!memberships.length){await db.auth.signOut();location.href='login.html';return false;}
 $('tenantSelect').hidden=memberships.length<2;
 $('tenantSelect').innerHTML=memberships.map(m=>'<option value="'+m.academy_id+'">'+esc(m.academies?.name||'Academy')+'</option>').join('');
 $('tenantSelect').addEventListener('change',()=>loadTenant($('tenantSelect').value));
 $('logoutBtn').addEventListener('click',async()=>{await db.auth.signOut();location.href='login.html';});
 $('refreshBtn').addEventListener('click',()=>loadTenant(academyId));
 await loadTenant(memberships[0].academy_id);
 return true;
}
function setVal(id,v){if($(id))$(id).value=v??'';}
function applyBranding(a){
 document.documentElement.style.setProperty('--primary',a.primary_color||'#142b4a');
 document.documentElement.style.setProperty('--secondary',a.secondary_color||'#c8a45d');
 $('academyName').textContent=a.name||'Academy workspace';
 $('academyMeta').textContent=(a.website_title||a.name||'Academy')+' • '+(session.user.email||'');
 document.title=(a.website_title||a.name||'Academy')+' | Owner Workspace';
 if(a.logo_url){$('academyLogo').src=a.logo_url;$('academyLogo').hidden=false;}else{$('academyLogo').hidden=true;}
 $('academyStatus').textContent=a.status||'—';$('academyStatus').className='status '+(a.status||'');
}
async function loadTenant(id){
 academyId=id;const {data:a,error}=await db.from('academies').select('*').eq('id',id).single();if(error){notice(error.message,'error');return;}academy=a;applyBranding(a);
 setVal('setupName',a.name);setVal('setupEmail',a.contact_email);setVal('setupPhone',a.phone);setVal('setupTimezone',a.timezone);setVal('setupCurrency',a.currency);
 setVal('brandTitle',a.website_title);setVal('brandLogo',a.logo_url);setVal('brandFavicon',a.favicon_url);setVal('brandPrimary',a.primary_color);setVal('brandSecondary',a.secondary_color);setVal('brandWhatsapp',a.whatsapp);setVal('brandDescription',a.website_description);setVal('brandAddress',a.address);setVal('brandFooter',a.footer_content);
 const [students,teachers,courses,classes,payments,subs,settings]=await Promise.all([
  count('students',id),count('teachers',id),count('courses',id),count('class_schedules',id),count('student_payments',id,'pending'),
  db.from('academy_subscriptions').select('id,plan_id,status,current_period_end,custom_student_limit,custom_teacher_limit,subscription_plans(name,monthly_price_pkr,student_limit,teacher_limit)').eq('academy_id',id).order('created_at',{ascending:false}).limit(1),
  db.from('academy_settings').select('operational').eq('academy_id',id).maybeSingle()
 ]);
 $('studentCount').textContent=students;$('teacherCount').textContent=teachers;$('courseCount').textContent=courses;$('classCount').textContent=classes;$('paymentCount').textContent=payments;
 $('setupStatus').textContent=a.setup_completed?'Setup completed. You can update these details any time.':'Setup is not finished. Complete the wizard to personalize the workspace.';
 if(settings.data?.operational){const o=settings.data.operational;setVal('workStart',o.work_start||'09:00');setVal('workEnd',o.work_end||'21:00');document.querySelectorAll('input[name="day"]').forEach(x=>x.checked=(o.working_days||[1,2,3,4,5,6]).includes(Number(x.value)));}
 subscription=subs.data?.[0]||null;
 if(subscription){const plan=subscription.subscription_plans||{};$('subscriptionSummary').textContent='Plan: '+(plan.name||'Custom')+' • Status: '+subscription.status+' • Period ends: '+(subscription.current_period_end?new Date(subscription.current_period_end).toLocaleDateString():'Not set');$('billingDetails').textContent=(plan.name||'Custom plan')+' • '+money(plan.monthly_price_pkr)+' per month • Status: '+subscription.status+' • Student limit: '+(subscription.custom_student_limit??plan.student_limit??'Unlimited')+' • Teacher limit: '+(subscription.custom_teacher_limit??plan.teacher_limit??'Unlimited');$('inviteLimits').textContent='Current plan: '+(plan.name||'Custom')+'. The server checks your limits before sending invitations.';}
 else{$('subscriptionSummary').textContent='No subscription record is assigned yet.';$('billingDetails').textContent='No subscription assigned. Contact the platform owner to select a plan.';$('inviteLimits').textContent='No active plan information is available; server-side checks will prevent unauthorized account creation.';}
 const {data:linkedStudents}=await db.from('students').select('id,full_name').eq('academy_id',id).order('full_name');$('parentStudent').innerHTML='<option value="">Select a student</option>'+(linkedStudents||[]).map(st=>'<option value="'+esc(st.id)+'">'+esc(st.full_name)+'</option>').join('');
 await loadPayments();
}
async function count(table,id,status){let q=db.from(table).select('*',{count:'exact',head:true}).eq('academy_id',id);if(status)q=q.eq('status',status);const {count,error}=await q;if(error)throw error;return count||0;}
async function loadPayments(){const {data,error}=await db.from('academy_payments').select('id,amount_pkr,transaction_reference,payment_date,status,proof_path').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(30);if(error){notice(error.message,'error');return;}const rows=await Promise.all((data||[]).map(async p=>{let proof='—';if(p.proof_path){const {data:signed}=await db.storage.from('academy-private').createSignedUrl(p.proof_path,300);if(signed?.signedUrl)proof='<a href="'+esc(signed.signedUrl)+'" target="_blank" rel="noopener noreferrer">View proof</a>';}return '<tr><td>'+esc(p.payment_date||'—')+'</td><td>'+money(p.amount_pkr)+'</td><td>'+esc(p.transaction_reference||'—')+'</td><td>'+proof+'</td><td><span class="status '+esc(p.status)+'">'+esc(p.status)+'</span></td></tr>';}));$('tenantPayments').innerHTML=rows.join('')||'<tr><td colspan="5">No payment submissions.</td></tr>';}
function forms(){
 $('setupForm').addEventListener('submit',async e=>{e.preventDefault();const days=[...document.querySelectorAll('input[name="day"]:checked')].map(x=>Number(x.value));const name=$('setupName').value.trim();const {error}=await db.from('academies').update({name,website_title:name,contact_email:$('setupEmail').value.trim(),phone:$('setupPhone').value.trim(),timezone:$('setupTimezone').value.trim(),currency:$('setupCurrency').value,setup_completed:true,updated_at:new Date().toISOString()}).eq('id',academyId);if(error){notice(error.message,'error');return;}const {error:settingsError}=await db.from('academy_settings').upsert({academy_id:academyId,operational:{timezone:$('setupTimezone').value.trim(),currency:$('setupCurrency').value,work_start:$('workStart').value,work_end:$('workEnd').value,working_days:days},updated_at:new Date().toISOString()});if(settingsError){notice(settingsError.message,'error');return;}notice('Academy setup saved.');await loadTenant(academyId);});
 $('brandingForm').addEventListener('submit',async e=>{e.preventDefault();const payload={website_title:$('brandTitle').value.trim(),logo_url:$('brandLogo').value.trim()||null,favicon_url:$('brandFavicon').value.trim()||null,primary_color:$('brandPrimary').value,secondary_color:$('brandSecondary').value,whatsapp:$('brandWhatsapp').value.trim(),website_description:$('brandDescription').value.trim(),address:$('brandAddress').value.trim(),footer_content:$('brandFooter').value.trim(),updated_at:new Date().toISOString()};const {error}=await db.from('academies').update(payload).eq('id',academyId);if(error){notice(error.message,'error');return;}const {error:settingError}=await db.from('academy_settings').upsert({academy_id:academyId,branding:{academy_name:academy.name,website_title:payload.website_title,logo_url:payload.logo_url,favicon_url:payload.favicon_url,primary_color:payload.primary_color,secondary_color:payload.secondary_color},updated_at:new Date().toISOString()});if(settingError){notice(settingError.message,'error');return;}notice('White-label branding saved.');await loadTenant(academyId);});
 $('memberRole').addEventListener('change',()=>{$('parentStudentField').hidden=$('memberRole').value!=='parent';});
 $('inviteForm').addEventListener('submit',async e=>{e.preventDefault();const btn=e.target.querySelector('button');btn.disabled=true;btn.textContent='Sending invitation…';const {data,error}=await db.functions.invoke('academy-invite-member',{body:{academy_id:academyId,email:$('memberEmail').value.trim(),full_name:$('memberName').value.trim(),role:$('memberRole').value,student_id:$('memberRole').value==='parent'?$('parentStudent').value:null,timezone:$('memberTimezone').value.trim()}});btn.disabled=false;btn.textContent='Send secure invitation';if(error||data?.error){notice(data?.error||error?.message||'Invitation failed.','error');return;}notice(data.message||'Invitation sent.');e.target.reset();$('memberTimezone').value=academy.timezone||'Asia/Karachi';await loadTenant(academyId);});
 $('paymentForm').addEventListener('submit',async e=>{e.preventDefault();if(!subscription){notice('A subscription must be assigned before submitting a payment.','error');return;}const file=$('payProof').files?.[0];if(!file){notice('Please attach your payment receipt or proof.','error');return;}const allowed=['image/jpeg','image/png','image/webp','application/pdf'];if(!allowed.includes(file.type)||file.size>10*1024*1024){notice('Choose a JPG, PNG, WebP or PDF file up to 10 MB.','error');return;}const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-100)||'payment-proof';const path=academyId+'/payment-'+crypto.randomUUID()+'/'+safe;const {error:uploadError}=await db.storage.from('academy-private').upload(path,file,{upsert:false,contentType:file.type});if(uploadError){notice('Payment proof upload failed: '+uploadError.message,'error');return;}const {error}=await db.from('academy_payments').insert({academy_id:academyId,subscription_id:subscription.id,amount_pkr:Number($('payAmount').value),transaction_reference:$('payReference').value.trim(),payment_date:$('payDate').value,payment_method:'bank_transfer',status:'pending',proof_path:path});if(error){await db.storage.from('academy-private').remove([path]);notice(error.message,'error');return;}notice('Payment and receipt submitted. They remain pending until the platform owner verifies them.');e.target.reset();await loadPayments();});
}
async function dashboard(){if(!$('studentCount'))return;if(!await guard())return;forms();}
document.addEventListener('DOMContentLoaded',()=>{if(!db){notice('Supabase configuration unavailable.','error');return;}login();dashboard();});
})();