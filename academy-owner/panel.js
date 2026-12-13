(function(){
'use strict';
const cfg=window.SUPABASE_CONFIG||{},db=window.supabase?.createClient(cfg.url,cfg.anonKey);
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=(v,c='PKR')=>c+' '+Number(v||0).toLocaleString('en-PK',{maximumFractionDigits:2});
let session=null,academyId=null,academy=null,students=[],teachers=[],courses=[];
function notice(message,bad=false){const e=$('ownerNotice');if(!e)return;e.textContent=message;e.className='owner-alert show '+(bad?'error':'ok');}
function empty(cols,msg){return '<tr><td colspan="'+cols+'">'+esc(msg)+'</td></tr>';}
async function count(table,id,filter){let q=db.from(table).select('id',{count:'exact',head:true}).eq('academy_id',id);if(filter)q=filter(q);const r=await q;if(r.error)throw r.error;return r.count||0;}
async function guard(){
 const s=await db.auth.getSession();session=s.data?.session;if(!session){location.href='login.html';return false;}
 const m=await db.from('academy_members').select('academy_id,role,status,academies(id,name,status,website_title,logo_url,primary_color,secondary_color)').eq('user_id',session.user.id).eq('status','active').in('role',['owner','admin']);
 if(m.error||!m.data?.length){await db.auth.signOut();location.href='login.html';return false;}
 const memberships=m.data;
 $('academyPicker').hidden=memberships.length<2;
 $('academyPicker').innerHTML=memberships.map(x=>'<option value="'+esc(x.academy_id)+'">'+esc(x.academies?.name||'Academy')+'</option>').join('');
 $('academyPicker').addEventListener('change',()=>load($('academyPicker').value));
 $('ownerLogout').onclick=async()=>{await db.auth.signOut();location.href='login.html';};
 $('refreshPanel').onclick=()=>load(academyId);
 await load(memberships[0].academy_id);
 return true;
}
function setBrand(a){
 window.applyAcademyBranding?.(a);
 document.documentElement.style.setProperty('--primary',a.primary_color||'#142b4a');
 document.documentElement.style.setProperty('--secondary',a.secondary_color||'#c8a45d');
 $('academyName').textContent=(a.website_title||a.name||'Academy')+' — Admin Panel';
 $('ownerIdentity').textContent=(session.user.email||'Academy administrator')+' • '+(a.name||'Academy');
 document.title=(a.website_title||a.name||'Academy')+' | Admin Panel';
 if(a.logo_url){$('ownerLogo').src=a.logo_url;$('ownerLogo').alt=(a.name||'Academy')+' logo';$('ownerLogo').hidden=false;}else $('ownerLogo').hidden=true;
}
async function load(id){
 academyId=id;window.ACTIVE_ACADEMY_ID=id;window.ACTIVE_ACADEMY_ROLE='owner';window.dispatchEvent(new Event('academyContextReady'));
 const ar=await db.from('academies').select('id,status,name,website_title,logo_url,primary_color,secondary_color,timezone,currency').eq('id',id).maybeSingle();
 if(ar.error||!ar.data||ar.data.status!=='active'){notice('This academy is not active or cannot be accessed. Contact the platform administrator.',true);return;}
 academy=ar.data;setBrand(academy);const inbox=$('ownerMessagesLink');if(inbox)inbox.href='messages.html?academy_id='+encodeURIComponent(id);
 try{
  const [sc,tc,cc,cl,fees,sals]=await Promise.all([
   count('students',id),count('teachers',id),count('courses',id),count('class_schedules',id,q=>q.eq('active',true)),
   count('academy_student_invoices',id,q=>q.in('status',['pending','due','overdue'])),
   count('teacher_salaries',id,q=>q.in('status',['pending','unpaid']))
  ]);
  $('statStudents').textContent=sc;$('statTeachers').textContent=tc;$('statCourses').textContent=cc;$('statClasses').textContent=cl;$('statFees').textContent=fees;$('statSalaries').textContent=sals;
 }catch(e){notice('Some dashboard statistics are unavailable: '+e.message,true);}
 await loadTeachers();await loadStudents();await Promise.all([loadCourses(),loadSchedules(),loadAttendance(),loadFees(),loadInvoices(),loadPaymentMethods(),loadNotifications(),loadAdmissions(),loadSalaries(),loadLeaves(),loadStudentLeaves()]);
}
async function loadStudents(){
 const r=await db.from('students').select('id,full_name,email,phone,course,teacher_id,status,user_id,account_id').eq('academy_id',academyId).order('full_name');
 if(r.error){$('studentRows').innerHTML=empty(6,r.error.message);return;}
 students=r.data||[];const tmap=new Map();teachers.forEach(t=>{tmap.set(String(t.id),t.full_name||t.name);if(t.account_id)tmap.set(String(t.account_id),t.full_name||t.name);});
 $('studentRows').innerHTML=students.map(s=>'<tr><td><b>'+esc(s.full_name||'Student')+'</b></td><td>'+esc(s.course||'—')+'</td><td>'+esc(tmap.get(String(s.teacher_id))||'—')+'</td><td>'+esc(s.email||'—')+'</td><td>'+esc(s.phone||'—')+'</td><td><span class="owner-pill">'+esc(s.status||'active')+'</span></td></tr>').join('')||empty(6,'No students in this academy yet.');
 $('panelStudent').innerHTML='<option value="">Select student</option>'+students.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.full_name||'Student')+'</option>').join('');$('invoiceStudent').innerHTML='<option value="">Select student</option>'+students.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.full_name||'Student')+'</option>').join('');$('enrollmentStudent').innerHTML='<option value="">Select student</option>'+students.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.full_name||'Student')+'</option>').join('');
}
async function loadTeachers(){
 const r=await db.from('teachers').select('id,name,full_name,phone,qualification,active,status,account_id').eq('academy_id',academyId).order('name');
 if(r.error){$('teacherRows').innerHTML=empty(6,r.error.message);return;}
 teachers=r.data||[];teachers=teachers.map(t=>({...t,email:'',full_name:t.full_name||t.name}));const assigned=new Map();students.forEach(s=>{if(s.teacher_id)assigned.set(String(s.teacher_id),(assigned.get(String(s.teacher_id))||0)+1);});
 $('teacherRows').innerHTML=teachers.map(t=>'<tr><td><b>'+esc(t.full_name||t.name||'Teacher')+'</b></td><td>'+(t.account_id?'Linked':'Not linked')+'</td><td>'+esc(t.phone||'—')+'</td><td>'+esc(t.qualification||'—')+'</td><td>'+Number(assigned.get(String(t.id))||0)+'</td><td><span class="owner-pill">'+esc(t.status||((t.active===false)?'inactive':'active'))+'</span></td></tr>').join('')||empty(6,'No teachers in this academy yet.');
 $('panelTeacher').innerHTML='<option value="">Select teacher</option>'+teachers.filter(t=>t.active!==false).map(t=>'<option value="'+esc(t.id)+'">'+esc(t.full_name||t.name||'Teacher')+'</option>').join('');$('salaryTeacher').innerHTML='<option value="">Select teacher</option>'+teachers.filter(t=>t.active!==false).map(t=>'<option value="'+esc(t.id)+'">'+esc(t.full_name||t.name||'Teacher')+'</option>').join('');$('enrollmentTeacher').innerHTML='<option value="">Use existing teacher assignment</option>'+teachers.filter(t=>t.active!==false).map(t=>'<option value="'+esc(t.id)+'">'+esc(t.full_name||t.name||'Teacher')+'</option>').join('');
}
async function loadCourses(){
 const r=await db.from('courses').select('id,title,description,status,active,is_active,course_url,link_url,image_url').eq('academy_id',academyId).order('created_at',{ascending:false});
 if(r.error){$('courseRows').innerHTML=empty(4,r.error.message);return;}
 courses=r.data||[];$('enrollmentCourse').innerHTML='<option value="">Select course</option>'+courses.filter(x=>x.active===true||x.is_active===true||x.status==='active').map(x=>'<option value="'+esc(x.id)+'">'+esc(x.title)+'</option>').join('');
 $('courseRows').innerHTML=courses.map(x=>{const active=x.active===true||x.is_active===true||x.status==='active';return '<tr><td><b>'+esc(x.title)+'</b></td><td>'+esc(x.description||'—')+'</td><td><span class="owner-pill">'+(active?'Active':'Inactive')+'</span></td><td><button class="btn" type="button" data-course="'+esc(x.id)+'" data-active="'+(active?'1':'0')+'">'+(active?'Pause':'Activate')+'</button></td></tr>';}).join('')||empty(4,'No courses added yet.');
}
async function loadSchedules(){
 const r=await db.from('class_schedules').select('id,teacher_id,student_id,course,class_days,class_time,duration_minutes,active').eq('academy_id',academyId).order('class_time');
 if(r.error){$('panelScheduleRows').innerHTML=empty(8,r.error.message);return;}
 const tm=new Map();teachers.forEach(t=>{tm.set(String(t.id),t.full_name||t.name);if(t.account_id)tm.set(String(t.account_id),t.full_name||t.name);});const sm=new Map(students.map(s=>[String(s.id),s.full_name]));
 $('panelScheduleRows').innerHTML=(r.data||[]).map(x=>'<tr><td>'+esc(sm.get(String(x.student_id))||'Student')+'</td><td>'+esc(tm.get(String(x.teacher_id))||'Teacher')+'</td><td>'+esc(x.course||'Quran')+'</td><td>'+esc((x.class_days||[]).join(', '))+'</td><td>'+esc(String(x.class_time||'').slice(0,5))+'</td><td>'+esc(x.duration_minutes||30)+' min</td><td><span class="owner-pill">'+(x.active?'Active':'Paused')+'</span></td><td>'+(x.active?'<button class="btn" type="button" data-pause="'+esc(x.id)+'">Pause</button>':'—')+'</td></tr>').join('')||empty(8,'No recurring classes scheduled.');
}
async function loadAttendance(){
 const r=await db.from('teacher_class_sessions').select('id,teacher_id,student_id,class_date,status,lesson_name,academy_id').eq('academy_id',academyId).order('class_date',{ascending:false}).limit(100);
 if(r.error){$('attendanceRows').innerHTML=empty(6,r.error.message);return;}
 const tm=new Map(teachers.map(t=>[String(t.id),t.full_name||t.name]));const sm=new Map(students.map(s=>[String(s.id),s.full_name]));
 $('attendanceRows').innerHTML=(r.data||[]).map(x=>'<tr><td>'+esc(x.class_date)+'</td><td>'+esc(sm.get(String(x.student_id))||'Student')+'</td><td>'+esc(tm.get(String(x.teacher_id))||'Teacher')+'</td><td>'+esc(x.lesson_name||'Quran')+'</td><td><span class="owner-pill">'+esc(x.status||'scheduled')+'</span></td><td><select data-attendance="'+esc(x.id)+'"><option value="">Update…</option><option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td></tr>').join('')||empty(6,'No class sessions recorded yet.');
}
async function loadFees(){
 const r=await db.from('student_payments').select('id,student_id,amount,currency,method,reference,status,payment_date,created_at').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(100);
 if(r.error){$('feeRows').innerHTML=empty(6,r.error.message);return;}
 const sm=new Map(students.map(s=>[String(s.id),s.full_name]));
 $('feeRows').innerHTML=(r.data||[]).map(x=>'<tr><td>'+esc(x.payment_date||String(x.created_at||'').slice(0,10))+'</td><td>'+esc(sm.get(String(x.student_id))||'Student')+'</td><td>'+money(x.amount,x.currency||'PKR')+'</td><td>'+esc(x.method||'—')+'</td><td>'+esc(x.reference||'—')+'</td><td><span class="owner-pill">'+esc(x.status||'pending')+'</span></td></tr>').join('')||empty(6,'No student payments recorded.');
}
async function loadInvoices(){
 const r=await db.from('academy_student_invoices').select('id,student_id,billing_period,due_date,amount,paid_amount,currency,status,notes').eq('academy_id',academyId).order('due_date',{ascending:true}).limit(200);
 if(r.error){$('invoiceRowsAdmin').innerHTML=empty(8,r.error.message);return;}
 const sm=new Map();students.forEach(s=>{sm.set(String(s.id),s.full_name);if(s.user_id)sm.set(String(s.user_id),s.full_name);if(s.account_id)sm.set(String(s.account_id),s.full_name);});
 $('invoiceRowsAdmin').innerHTML=(r.data||[]).map(x=>{const balance=Math.max(0,Number(x.amount||0)-Number(x.paid_amount||0));return '<tr><td>'+esc(sm.get(String(x.student_id))||'Student')+'</td><td>'+esc(x.billing_period||'—')+'</td><td>'+esc(x.due_date||'—')+'</td><td>'+money(x.amount,x.currency||'PKR')+'</td><td>'+money(x.paid_amount,x.currency||'PKR')+'</td><td><b>'+money(balance,x.currency||'PKR')+'</b></td><td><span class="owner-pill">'+esc(x.status||'pending')+'</span></td><td>'+(balance>0?'<button class="btn" data-invoice-paid="'+esc(x.id)+'" data-amount="'+esc(x.amount)+'">Mark Paid</button>':'—')+'</td></tr>';}).join('')||empty(8,'No invoices issued yet.');
}
async function loadPaymentMethods(){
 const r=await db.from('payment_methods').select('id,name,account_name,account_number,instructions,enabled,is_active,sort_order').eq('academy_id',academyId).order('sort_order');
 if(r.error){$('paymentMethodRows').innerHTML=empty(5,r.error.message);return;}
 $('paymentMethodRows').innerHTML=(r.data||[]).map(x=>'<tr><td><b>'+esc(x.name)+'</b></td><td>'+esc([x.account_name,x.account_number].filter(Boolean).join(' • ')||'—')+'</td><td>'+esc(x.instructions||'—')+'</td><td><span class="owner-pill">'+((x.enabled||x.is_active)?'Enabled':'Disabled')+'</span></td><td><button class="btn" data-method="'+esc(x.id)+'" data-enabled="'+((x.enabled||x.is_active)?'1':'0')+'">'+((x.enabled||x.is_active)?'Disable':'Enable')+'</button></td></tr>').join('')||empty(5,'No payment methods configured.');
}
async function loadNotifications(){
 const r=await db.from('notifications').select('id,user_id,title,body,message,created_at,is_read').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(80);
 if(r.error){$('noticeRows').innerHTML=empty(4,r.error.message);return;}
 const members=await db.from('academy_members').select('user_id,role').eq('academy_id',academyId).eq('status','active');
 const roleMap=new Map((members.data||[]).map(x=>[String(x.user_id),x.role]));
 $('noticeRows').innerHTML=(r.data||[]).map(x=>'<tr><td>'+esc(roleMap.get(String(x.user_id))||'Member')+'</td><td>'+esc(x.title||'Notice')+'</td><td>'+esc(x.body||x.message||'')+'</td><td>'+esc(String(x.created_at||'').slice(0,16).replace('T',' '))+'</td></tr>').join('')||empty(4,'No academy notices have been sent.');
}
async function loadAdmissions(){
 const r=await db.from('admissions').select('id,student_name,father_name,age,phone,email,course,message,status,created_at').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(100);
 if(r.error){$('admissionRows').innerHTML=empty(7,r.error.message);return;}
 $('admissionRows').innerHTML=(r.data||[]).map(x=>'<tr><td><b>'+esc(x.student_name||'—')+'</b><br><small>'+esc(x.age||'')+'</small></td><td>'+esc(x.father_name||'—')+'</td><td>'+esc(x.course||'—')+'</td><td>'+esc(x.phone||x.email||'—')+'</td><td>'+esc(x.message||'—')+'</td><td><span class="owner-pill">'+esc(x.status||'new')+'</span></td><td>'+(String(x.status||'').toLowerCase()==='new'||String(x.status||'').toLowerCase()==='pending'?'<button class="btn" data-admission="'+esc(x.id)+'" data-status="approved">Approve</button> <button class="btn" data-admission="'+esc(x.id)+'" data-status="rejected">Reject</button>':'—')+'</td></tr>').join('')||empty(7,'No admission requests received.');
}
async function loadSalaries(){
 const r=await db.from('teacher_salaries').select('id,teacher_id,salary_month,amount,currency,status,payment_date').eq('academy_id',academyId).order('salary_month',{ascending:false}).limit(100);
 if(r.error){$('salaryRows').innerHTML=empty(6,r.error.message);return;}
 const tm=new Map(teachers.map(t=>[String(t.id),t.full_name||t.name]));
 $('salaryRows').innerHTML=(r.data||[]).map(x=>'<tr><td>'+esc(tm.get(String(x.teacher_id))||'Teacher')+'</td><td>'+esc(x.salary_month||'—')+'</td><td>'+money(x.amount,x.currency||'PKR')+'</td><td>'+esc(x.currency||'PKR')+'</td><td><span class="owner-pill">'+esc(x.status||'pending')+'</span></td><td>'+esc(x.payment_date||'—')+'</td></tr>').join('')||empty(6,'No salary records found.');
}
async function loadStudentLeaves(){
 const r=await db.from('leaves').select('id,student_id,start_date,end_date,reason,status,admin_note,created_at').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(100);
 if(r.error){$('studentLeaveRows').innerHTML=empty(5,r.error.message);return;}
 const sm=new Map();students.forEach(s=>{sm.set(String(s.id),s.full_name);if(s.user_id)sm.set(String(s.user_id),s.full_name);if(s.account_id)sm.set(String(s.account_id),s.full_name);});
 $('studentLeaveRows').innerHTML=(r.data||[]).map(x=>'<tr><td>'+esc(sm.get(String(x.student_id))||'Student')+'</td><td>'+esc(x.start_date||x.leave_date||'')+' — '+esc(x.end_date||x.start_date||'')+'</td><td>'+esc(x.reason||'—')+'</td><td><span class="owner-pill">'+esc(x.status||'pending')+'</span></td><td>'+(x.status==='pending'?'<button class="btn" data-student-leave="'+esc(x.id)+'" data-status="approved">Approve</button> <button class="btn" data-student-leave="'+esc(x.id)+'" data-status="rejected">Reject</button>':'—')+'</td></tr>').join('')||empty(5,'No student leave requests.');
}
async function loadLeaves(){
 const r=await db.from('teacher_leaves').select('id,teacher_id,start_date,end_date,reason,status,admin_note').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(100);
 if(r.error){$('leaveRows').innerHTML=empty(5,r.error.message);return;}
 const tm=new Map(teachers.map(t=>[String(t.id),t.full_name||t.name]));
 $('leaveRows').innerHTML=(r.data||[]).map(x=>'<tr><td>'+esc(tm.get(String(x.teacher_id))||'Teacher')+'</td><td>'+esc(x.start_date)+' — '+esc(x.end_date)+'</td><td>'+esc(x.reason||'—')+'</td><td><span class="owner-pill">'+esc(x.status||'pending')+'</span></td><td>'+(x.status==='pending'?'<button class="btn" data-leave="'+esc(x.id)+'" data-status="approved">Approve</button> <button class="btn" data-leave="'+esc(x.id)+'" data-status="rejected">Reject</button>':'—')+'</td></tr>').join('')||empty(5,'No teacher leave requests.');
}
function bind(){
 $('enrollmentForm').addEventListener('submit',async e=>{e.preventDefault();const studentId=$('enrollmentStudent').value,courseId=$('enrollmentCourse').value,teacherId=$('enrollmentTeacher').value||students.find(s=>String(s.id)===String(studentId))?.teacher_id||null;if(!studentId||!courseId){notice('Select a student and course.',true);return;}const payload={academy_id:academyId,student_id:studentId,course_id:courseId,teacher_id:teacherId,status:'active',progress:0};const r=await db.from('student_enrollments').insert(payload);if(r.error){notice(r.error.message,true);return;}e.target.reset();notice('Student enrolled in the selected course.');});
 $('paymentMethodForm').addEventListener('submit',async e=>{e.preventDefault();const payload={academy_id:academyId,name:$('methodName').value.trim(),account_name:$('methodAccountName').value.trim()||null,account_number:$('methodAccountNumber').value.trim()||null,instructions:$('methodInstructions').value.trim()||null,enabled:true,is_active:true,sort_order:0};const r=await db.from('payment_methods').insert(payload);if(r.error){notice(r.error.message,true);return;}e.target.reset();notice('Payment method added.');await loadPaymentMethods();});
 $('paymentMethodRows').addEventListener('click',async e=>{const b=e.target.closest('[data-method]');if(!b)return;const active=b.dataset.enabled!=='1';const r=await db.from('payment_methods').update({enabled:active,is_active:active}).eq('id',b.dataset.method).eq('academy_id',academyId);if(r.error){notice(r.error.message,true);return;}notice('Payment method status updated.');await loadPaymentMethods();});
 $('noticeForm').addEventListener('submit',async e=>{e.preventDefault();const audience=$('noticeAudience').value;const members=await db.from('academy_members').select('user_id,role').eq('academy_id',academyId).eq('status','active').in('role',['student','teacher']);if(members.error){notice(members.error.message,true);return;}const recipients=(members.data||[]).filter(m=>audience==='all'||m.role===audience);if(!recipients.length){notice('No matching active recipients found.',true);return;}const title=$('noticeTitle').value.trim(),body=$('noticeBody').value.trim();const rows=recipients.map(m=>({academy_id:academyId,user_id:m.user_id,title,body,message:body,is_read:false}));const r=await db.from('notifications').insert(rows);if(r.error){notice(r.error.message,true);return;}e.target.reset();notice('Notice sent to '+recipients.length+' academy members.');await loadNotifications();});
 $('admissionRows').addEventListener('click',async e=>{const b=e.target.closest('[data-admission]');if(!b)return;const r=await db.from('admissions').update({status:b.dataset.status,admin_notes:'Updated by academy administrator'}).eq('id',b.dataset.admission).eq('academy_id',academyId);if(r.error){notice(r.error.message,true);return;}notice('Admission request '+b.dataset.status+'.');await loadAdmissions();});
 $('invoiceForm').addEventListener('submit',async e=>{e.preventDefault();const amount=Number($('invoiceAmount').value);const period=$('invoicePeriod').value,due=$('invoiceDue').value;if(!amount||amount<=0||!period||!due){notice('Enter a valid invoice amount and dates.',true);return;}const payload={academy_id:academyId,student_id:$('invoiceStudent').value,billing_period:period,due_date:due,amount,paid_amount:0,currency:$('invoiceCurrency').value.trim().toUpperCase(),status:'pending',notes:$('invoiceNotes').value.trim()||null,created_by:session.user.id};const r=await db.from('academy_student_invoices').insert(payload);if(r.error){notice(r.error.message,true);return;}e.target.reset();$('invoiceCurrency').value=academy.currency||'PKR';notice('Student invoice created.');await loadInvoices();});
 $('invoiceRowsAdmin').addEventListener('click',async e=>{const b=e.target.closest('[data-invoice-paid]');if(!b)return;const r=await db.from('academy_student_invoices').update({paid_amount:Number(b.dataset.amount),status:'paid'}).eq('id',b.dataset.invoice).eq('academy_id',academyId);if(r.error){notice(r.error.message,true);return;}notice('Invoice marked paid.');await loadInvoices();});
 $('salaryForm').addEventListener('submit',async e=>{e.preventDefault();const status=$('salaryStatus').value;const payload={academy_id:academyId,teacher_id:$('salaryTeacher').value,salary_month:$('salaryMonth').value,amount:Number($('salaryAmount').value),currency:$('salaryCurrency').value.trim().toUpperCase(),status,payment_date:status==='paid'?($('salaryPaymentDate').value||new Date().toISOString().slice(0,10)):null,notes:$('salaryNotes').value.trim()||null};if(!payload.amount||payload.amount<=0){notice('Enter a valid salary amount.',true);return;}const r=await db.from('teacher_salaries').insert(payload);if(r.error){notice(r.error.message,true);return;}e.target.reset();$('salaryCurrency').value=academy.currency||'PKR';notice('Teacher salary record added.');await loadSalaries();});
 $('courseForm').addEventListener('submit',async e=>{e.preventDefault();const payload={academy_id:academyId,title:$('courseTitle').value.trim(),description:$('courseDescription').value.trim(),course_url:$('courseUrl').value.trim()||null,link_url:$('courseUrl').value.trim()||null,image_url:$('courseImage').value.trim()||null,active:true,is_active:true,status:'active'};const r=await db.from('courses').insert(payload);if(r.error){notice(r.error.message,true);return;}e.target.reset();notice('Course added to this academy.');await loadCourses();});
 $('courseRows').addEventListener('click',async e=>{const b=e.target.closest('[data-course]');if(!b)return;const active=b.dataset.active!=='1';const r=await db.from('courses').update({active,is_active:active,status:active?'active':'inactive'}).eq('id',b.dataset.course).eq('academy_id',academyId);if(r.error){notice(r.error.message,true);return;}notice('Course status updated.');await loadCourses();});
 $('panelScheduleForm').addEventListener('submit',async e=>{e.preventDefault();const days=[...document.querySelectorAll('input[name="panelDay"]:checked')].map(x=>x.value);if(!days.length){notice('Choose at least one class day.',true);return;}const payload={academy_id:academyId,teacher_id:$('panelTeacher').value,student_id:$('panelStudent').value,course:$('panelCourse').value.trim()||'Quran class',class_days:days,class_time:$('panelTime').value,duration_minutes:Number($('panelDuration').value),schedule_timezone:$('panelTimezone').value.trim(),active:true};const r=await db.from('class_schedules').insert(payload);if(r.error){notice(r.error.message,true);return;}e.target.reset();$('panelDuration').value=30;$('panelTimezone').value=academy.timezone||'Asia/Karachi';notice('Class schedule created.');await loadSchedules();});
 $('panelScheduleRows').addEventListener('click',async e=>{const b=e.target.closest('[data-pause]');if(!b)return;const r=await db.from('class_schedules').update({active:false}).eq('id',b.dataset.pause).eq('academy_id',academyId);if(r.error){notice(r.error.message,true);return;}notice('Class schedule paused.');await loadSchedules();});
 $('attendanceRows').addEventListener('change',async e=>{const s=e.target.closest('[data-attendance]');if(!s||!s.value)return;const r=await db.from('teacher_class_sessions').update({status:s.value}).eq('id',s.dataset.attendance).eq('academy_id',academyId);if(r.error){notice(r.error.message,true);return;}notice('Attendance updated.');await loadAttendance();});
 $('leaveRows').addEventListener('click',async e=>{const b=e.target.closest('[data-leave]');if(!b)return;const r=await db.from('teacher_leaves').update({status:b.dataset.status,approved_by:session.user.id,approved_at:new Date().toISOString()}).eq('id',b.dataset.leave).eq('academy_id',academyId);if(r.error){notice(r.error.message,true);return;}notice('Leave request '+b.dataset.status+'.');await loadLeaves();});
 $('studentLeaveRows').addEventListener('click',async e=>{const b=e.target.closest('[data-student-leave]');if(!b)return;const r=await db.from('leaves').update({status:b.dataset.status,approved_by:session.user.id,approved_at:new Date().toISOString()}).eq('id',b.dataset.studentLeave).eq('academy_id',academyId);if(r.error){notice(r.error.message,true);return;}notice('Student leave request '+b.dataset.status+'.');await loadStudentLeaves();});
}
document.addEventListener('DOMContentLoaded',async()=>{if(!db){notice('Supabase is not configured.',true);return;}bind();try{await guard();}catch(e){notice(e.message||'Unable to load the academy admin panel.',true);}});
})();