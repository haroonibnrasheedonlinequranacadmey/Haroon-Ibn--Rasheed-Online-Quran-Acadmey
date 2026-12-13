(function(){
'use strict';
const PAGE_LABELS={home:'Home',about:'About Us',courses:'Courses',teachers:'Teachers',fees:'Fees',contact:'Contact Us',faq:'FAQs',blog:'Blog',reviews:'Reviews','male-teachers':'Male Teachers','female-teachers':'Female Teachers'};
const SLOT_LABELS={
 hero_kicker:'Hero — small heading',
 hero_title:'Hero — main heading',
 hero_description:'Hero — description',
 hero_image:'Hero — background image',
 primary_cta_label:'Hero — primary button label',
 primary_cta_link:'Hero — primary button link',
 intro_heading:'Main section — heading',
 intro_description:'Main section — description',
 secondary_heading:'Second section — heading',
 footer_title:'Footer — academy name',
 footer_description:'Footer — description'
};
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let db,academyId,records=[],editingId=null;
function pageUrl(slug){return '../'+(slug==='home'?'index.html':slug==='faq'?'faq.html':slug+'.html');}
function options(obj,selected){return Object.entries(obj).map(([v,l])=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(l)+'</option>').join('');}
function setMessage(message,type){const el=$('cmsMessage');el.textContent=message;el.className='cms-message '+(type||'');}
function selectedPage(){return $('cmsPage').value;}
function renderPreviewLink(){const a=$('previewPage');a.href=pageUrl(selectedPage());}
function renderRows(){
 const q=($('cmsSearch').value||'').toLowerCase(),p=$('filterPage').value,l=$('filterLanguage').value;
 const rows=records.filter(r=>(!p||r.page_slug===p)&&(!l||r.language===l)&&[r.content_title,r.content_key,r.section_key,r.content_value].join(' ').toLowerCase().includes(q));
 $('cmsRows').innerHTML=rows.map(r=>'<tr><td><strong>'+esc(r.content_title||SLOT_LABELS[r.section_key]||r.section_key)+'</strong><small>'+esc(PAGE_LABELS[r.page_slug]||r.page_slug)+' · '+esc(r.language.toUpperCase())+'</small></td><td>'+esc(SLOT_LABELS[r.section_key]||r.section_key)+'</td><td><span class="cms-pill '+(r.is_active?'published':'draft')+'">'+(r.is_active?'Published':'Draft')+'</span></td><td>'+esc(r.updated_at?new Date(r.updated_at).toLocaleString():'—')+'</td><td><button class="btn cms-small" data-edit="'+esc(r.id)+'">Edit</button> <button class="btn danger cms-small" data-delete="'+esc(r.id)+'">Delete</button></td></tr>').join('')||'<tr><td colspan="5" class="cms-empty">No content entries found. Add your first website update above.</td></tr>';
}
function resetForm(){
 editingId=null;$('cmsForm').reset();$('cmsPage').value='home';$('cmsSection').value='hero_title';$('cmsLanguage').value='en';$('cmsType').value='text';$('cmsActive').checked=true;
 $('cmsSave').textContent='Save & Publish';$('cmsCancel').hidden=true;renderPreviewLink();
}
function editRecord(id){
 const r=records.find(x=>String(x.id)===String(id));if(!r)return;
 editingId=r.id;$('cmsPage').value=r.page_slug;$('cmsSection').value=r.section_key;$('cmsLanguage').value=r.language||'en';$('cmsTitle').value=r.content_title||'';$('cmsType').value=r.content_type||'text';$('cmsValue').value=r.content_value||'';$('cmsActive').checked=!!r.is_active;
 $('cmsSave').textContent='Update Content';$('cmsCancel').hidden=false;renderPreviewLink();$('cmsFormCard').scrollIntoView({behavior:'smooth',block:'start'});
}
async function load(){
 const r=await db.from('site_content').select('id,academy_id,content_key,content_value,content_title,page_slug,section_key,content_type,language,is_active,updated_at').eq('academy_id',academyId).order('updated_at',{ascending:false});
 if(r.error){setMessage('Could not load website content: '+r.error.message,'error');return;}
 records=r.data||[];renderRows();$('cmsCount').textContent=records.length+' saved entries';
}
async function save(e){
 e.preventDefault();
 const page=selectedPage(),section=$('cmsSection').value,language=$('cmsLanguage').value;
 const value=$('cmsValue').value.trim();
 if(!value){setMessage('Please enter the content before saving.','error');return;}
 const payload={academy_id:academyId,page_slug:page,section_key:section,language,content_title:$('cmsTitle').value.trim()||SLOT_LABELS[section],content_key:page+'.'+section+'.'+language,content_type:$('cmsType').value,content_value:value,is_active:$('cmsActive').checked};
 let result;
 if(editingId) result=await db.from('site_content').update(payload).eq('id',editingId).eq('academy_id',academyId).select('id').maybeSingle();
 else {
  const existing=await db.from('site_content').select('id').eq('academy_id',academyId).eq('page_slug',page).eq('section_key',section).eq('language',language).maybeSingle();
  if(existing.error){setMessage(existing.error.message,'error');return;}
  result=existing.data?await db.from('site_content').update(payload).eq('id',existing.data.id).eq('academy_id',academyId).select('id').maybeSingle():await db.from('site_content').insert(payload).select('id').single();
 }
 if(result.error){setMessage('Save failed: '+result.error.message,'error');return;}
 setMessage(payload.is_active?'Content published. It will appear on the matching public page.':'Draft saved. It is not visible publicly yet.','success');
 resetForm();await load();
}
async function removeRecord(id){
 const row=records.find(x=>String(x.id)===String(id));if(!row||!confirm('Delete this website content entry?'))return;
 const r=await db.from('site_content').delete().eq('id',id).eq('academy_id',academyId);
 if(r.error){setMessage('Delete failed: '+r.error.message,'error');return;}
 setMessage('Content entry deleted.','success');await load();
}
async function init(){
 if(!window.db){location.href='login.html';return;}db=window.db;
 const auth=await window.adminGuard();if(!auth)return;
 academyId=auth.academyId||window.ACTIVE_ACADEMY_ID;
 if(!academyId){setMessage('Your academy account could not be identified. Please sign in again.','error');return;}
 $('cmsPage').innerHTML=options(PAGE_LABELS,'home');$('filterPage').innerHTML='<option value="">All pages</option>'+options(PAGE_LABELS,'');
 $('cmsSection').innerHTML=options(SLOT_LABELS,'hero_title');
 $('cmsPage').addEventListener('change',renderPreviewLink);
 $('cmsForm').addEventListener('submit',save);$('cmsCancel').addEventListener('click',resetForm);
 $('cmsSearch').addEventListener('input',renderRows);$('filterPage').addEventListener('change',renderRows);$('filterLanguage').addEventListener('change',renderRows);
 $('cmsRows').addEventListener('click',e=>{const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(edit)editRecord(edit.dataset.edit);if(del)removeRecord(del.dataset.delete);});
 $('cmsRefresh').addEventListener('click',load);renderPreviewLink();await load();
}
document.addEventListener('DOMContentLoaded',init);
})();