(()=>{'use strict';
const KEY='mishkat-hajj-umrah-v2';
const modules=[
['dashboard','Dashboard','Your learning overview','overview'],
['hajj','Hajj Course','Step-by-step Hajj lessons','course'],
['umrah','Umrah Course','Step-by-step Umrah lessons','course'],
['types','Hajj Types','Tamattu, Qiran and Ifrad','types'],
['map','Holy Places Map','Educational location guide','map'],
['duas','Duas Library','Verified supplications in this section','duas'],
['women','Women’s Guide','Dedicated guidance and recognised differences','planned'],
['madinah','Madinah Visit Guide','Visit etiquette and mosque guidance','planned'],
['children','Children’s Guide','Short and simple learning mode','planned'],
['prepare','Travel Preparation','Save your personal preparation checklist','checklist'],
['media','Audio & Video','Available listening and official resources','media'],
['fiqh','Fiqh & Common Questions','Study notes and recognised differences','fiqh'],
['quiz','Quiz & Assessment','Check basic learning','quiz'],
['offline','Offline Learning','Understand what is and is not cached','offline'],
['emergency','Emergency Guide','Safety-first reminders and official help','emergency'],
['progress','Bookmarks & Progress','Your saved progress on this device','progress']
];
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(KEY+':'+k)||'null')??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem(KEY+':'+k,JSON.stringify(v));return true}catch{return false}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function mount(){
 const root=document.querySelector('#view .pilgrimage-section');
 if(!root||root.dataset.plusReady)return;
 root.dataset.plusReady='1';
 const oldPicker=root.querySelector('.pilgrimage-course-picker');
 const hero=root.querySelector('.pilgrimage-hero');
 const nav=document.createElement('section');nav.className='pil-plus-shell';
 nav.innerHTML='<div class="pil-plus-top"><div><span class="pil-plus-kicker">MISHKAT AL-BAYAN · LEARNING CENTRE</span><h3>Hajj & Umrah Dashboard</h3><p>Choose a learning area, search topics, and keep progress on this device.</p></div><label class="pil-plus-search"><span>Search this section</span><input id="pilPlusSearch" type="search" placeholder="Search Hajj, Umrah, duas, Mina…"></label></div><div class="pil-plus-layout"><nav class="pil-plus-nav" aria-label="Hajj and Umrah sections">'+modules.map((m,i)=>'<button type="button" data-pil-module="'+m[0]+'" '+(i===0?'aria-current="page"':'')+'><span>'+String(i+1).padStart(2,'0')+'</span>'+m[1]+'</button>').join('')+'</nav><div class="pil-plus-main"><div id="pilPlusPanel" class="pil-plus-panel" aria-live="polite"></div></div></div>';
 hero.after(nav);
 const panel=nav.querySelector('#pilPlusPanel');
 const course=key=>{root.querySelector('[data-pilgrimage-course="'+key+'"]')?.click();root.querySelector('#pilgrimageLessonArea')?.scrollIntoView({behavior:'smooth',block:'start'});};
 const open=(id)=>{
  nav.querySelectorAll('[data-pil-module]').forEach(b=>{if(b.dataset.pilModule===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  const mod=modules.find(m=>m[0]===id)||modules[0];
  const done=read('done',[]),book=read('bookmarks',[]);
  const checklist=read('checklist',[]);
  if(id==='dashboard'||id==='overview'){
   panel.innerHTML='<h3>Welcome to Hajj & Umrah learning</h3><p>Start with the Hajj or Umrah course. Your completed checklist items and bookmarks are saved locally in this browser.</p><div class="pil-plus-stats"><article><b>'+done.length+'</b><small>Completed learning areas</small></article><article><b>'+book.length+'</b><small>Bookmarks</small></article><article><b>'+checklist.filter(Boolean).length+'/8</b><small>Preparation tasks</small></article></div><div class="pil-plus-actions"><button data-pil-go="hajj">Continue Hajj course</button><button data-pil-go="umrah">Start Umrah course</button><button data-pil-go="prepare">Open checklist</button></div><p class="pil-plus-note">Educational guidance only. For personal rulings, ask a qualified scholar and follow your authorised Hajj operator.</p>';
  }else if(id==='hajj'||id==='umrah'){
   panel.innerHTML='<h3>'+mod[1]+'</h3><p>'+mod[2]+'. Existing lessons open below this dashboard.</p><button data-pil-go="'+id+'">Open '+mod[1]+'</button><button data-pil-book="'+id+'">☆ Bookmark this course</button>';
  }else if(id==='types'){
   panel.innerHTML='<h3>Three recognised Hajj types</h3><p>Compare the basic forms. Details of Ihram, Sa‘i, sacrifice and timing vary by type and school.</p><div class="pil-plus-types"><article><b>Tamattu‘ · تمتع</b><p>Umrah first, exit Ihram, then enter Ihram again for Hajj.</p></article><article><b>Qiran · قران</b><p>Hajj and Umrah combined under one Ihram.</p></article><article><b>Ifrad · افراد</b><p>Enter Ihram for Hajj alone.</p></article></div><button data-pil-scroll="pilgrimageVisualGuide">See comparison and visual guide</button>';
  }else if(id==='prepare'){
   const items=['Passport, visa, tickets and official travel documents','Hotel, transport and group contact details','Ihram clothing and modest clothing','Comfortable footwear and small personal bag','Prescribed medicines and health essentials','Phone, charger, power bank and local connectivity','Emergency contact details and meeting point','Follow current official health and travel requirements'];
   panel.innerHTML='<h3>Travel preparation checklist</h3><p>Tick items as you prepare. Saved only on this device.</p><div class="pil-plus-checks">'+items.map((x,i)=>'<label><input type="checkbox" data-pil-check="'+i+'" '+(checklist[i]?'checked':'')+'><span>'+x+'</span></label>').join('')+'</div><p id="pilPlusCheckStatus">'+checklist.filter(Boolean).length+' of 8 completed</p>';
  }else if(id==='progress'){
   panel.innerHTML='<h3>Bookmarks & progress</h3><p>These records are stored in this browser only.</p><h4>Bookmarks</h4>'+(book.length?book.map(x=>'<p>☆ '+esc(x)+'</p>').join(''):'<p>No bookmarks saved yet.</p>')+'<h4>Completed learning areas</h4>'+(done.length?done.map(x=>'<p>✓ '+esc(x)+'</p>').join(''):'<p>No areas marked complete yet.</p>')+'<button data-pil-reset>Reset this section’s progress</button>';
  }else if(id==='quiz'){
   const qs=[['What is the central pillar of Hajj?',['Standing at Arafat','Shopping in Makkah','Visiting Madinah'],0,'Wuquf at Arafat is a pillar of Hajj.'],['How many circuits are in Tawaf?',['Five','Seven','Nine'],1,'Tawaf consists of seven circuits.'],['Where does Sa‘i begin?',['Marwah','Mina','Safa'],2,'Sa‘i begins at Safa and ends at Marwah after seven lengths.']];
   panel.innerHTML='<h3>Quick knowledge check</h3><form id="pilPlusQuiz">'+qs.map((q,i)=>'<fieldset><legend>'+(i+1)+'. '+q[0]+'</legend>'+q[1].map((a,j)=>'<label><input type="radio" name="pq'+i+'" value="'+j+'" required>'+a+'</label>').join('')+'</fieldset>').join('')+'<button>Check answers</button></form><p id="pilPlusQuizResult" role="status"></p><small>This short quiz is not proof of religious competence.</small>';
   panel.querySelector('#pilPlusQuiz').addEventListener('submit',e=>{e.preventDefault();let n=0;qs.forEach((q,i)=>{if(Number(new FormData(e.currentTarget).get('pq'+i))===q[2])n++});panel.querySelector('#pilPlusQuizResult').textContent='Score: '+n+'/'+qs.length+'. '+qs.map(q=>q[3]).join(' ')});
  }else if(id==='duas'){
   panel.innerHTML='<h3>Duas Library</h3><p>The existing Hajj & Umrah section includes narrated Talbiyah, the Quranic dua “Rabbana atina…” and the dhikr reported at Safa and Marwah, with references.</p><button data-pil-scroll="pilgrimageVisualGuide">Open existing duas and visual guide</button><p class="pil-plus-note">Do not assume a separate prescribed dua for every Tawaf circuit. Personal dua is permitted.</p>';
  }else if(id==='map'){
   panel.innerHTML='<h3>Holy places guide</h3><p>The existing visual guide provides an educational schematic, not live navigation or verified travel directions. Select a place below for its explanation.</p><div class="pil-plus-actions">'+[['haram','Masjid al-Haram'],['mina','Mina'],['arafat','Arafat'],['muzdalifah','Muzdalifah'],['jamarat','Jamarat']].map(x=>'<button data-pil-place="'+x[0]+'">'+x[1]+'</button>').join('')+'</div><button data-pil-scroll="pilgrimageVisualGuide">Open visual guide</button>';
  }else if(id==='media'){
   panel.innerHTML='<h3>Audio & video</h3><p>Audio narration uses your device browser’s speech engine; pronunciation and available voices vary by device. The existing guide links to an official Hajj video. No streaming media is promised offline.</p><button data-pil-scroll="pilgrimageVisualGuide">Open media and visual resources</button>';
  }else if(id==='fiqh'){
   panel.innerHTML='<h3>Fiqh & common questions</h3><p>The course currently uses a general Sunni overview and highlights some recognised differences. It does not yet provide a complete four-school ruling matrix. Missed rites, menstruation, illness, compensation and invalidation require case-specific scholarly advice.</p><p>Hanafi default path and school-by-school comparison are planned for a later verified content pass.</p>';
  }else if(id==='offline'){
   panel.innerHTML='<h3>Offline availability</h3><p>Text already loaded into this page may remain visible during the current session. Remote Wikimedia photographs, external official pages, maps and streaming videos require internet unless separately cached and verified.</p><p>Bookmarks and checklists are saved locally in this browser. This dashboard does not claim that every lesson or image is available offline.</p>';
  }else if(id==='emergency'){
   panel.innerHTML='<h3>Safety & emergency</h3><ul><li>Agree a visible meeting point with your group.</li><li>Keep your identification and group contact details with you.</li><li>In heat, rest in shade and drink water regularly.</li><li>Do not push or move against crowd flow; follow staff instructions.</li><li>For urgent help, contact local official emergency services or your Hajj mission/operator. Verify current numbers from official sources before travel.</li></ul>';
  }else{
   panel.innerHTML='<h3>'+mod[1]+'</h3><p>'+mod[2]+'. This dedicated content module is not yet complete; it will be added in a later verified implementation stage.</p><span class="pil-plus-status">Content module planned — not yet complete</span>';
  }
 };
 nav.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.pilModule){open(b.dataset.pilModule);return}
  if(b.dataset.pilGo){const id=b.dataset.pilGo;open(id);course(id);return}
  if(b.dataset.pilComplete){const a=read('done',[]);if(!a.includes(b.dataset.pilComplete))a.push(b.dataset.pilComplete);write('done',a);open('progress');return}
  if(b.dataset.pilBook){const a=read('bookmarks',[]);if(!a.includes(b.dataset.pilBook))a.push(b.dataset.pilBook);write('bookmarks',a);b.textContent='★ Bookmarked on this device';return}
  if(b.dataset.pilScroll){document.getElementById(b.dataset.pilScroll)?.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(b.dataset.pilPlace){root.querySelector('[data-hajj-place="'+b.dataset.pilPlace+'"]')?.click();return}
  if(b.dataset.pilReset&&confirm('Reset Hajj & Umrah bookmarks and progress on this device?')){['done','bookmarks','checklist'].forEach(k=>localStorage.removeItem(KEY+':'+k));open('progress')}
 });
 nav.addEventListener('change',e=>{if(e.target.matches('[data-pil-check]')){const a=read('checklist',[]);a[Number(e.target.dataset.pilCheck)]=e.target.checked;write('checklist',a);const t=panel.querySelector('#pilPlusCheckStatus');if(t)t.textContent=a.filter(Boolean).length+' of 8 completed'}});
 const search=nav.querySelector('#pilPlusSearch');
 search.addEventListener('input',()=>{const q=search.value.trim().toLowerCase();nav.querySelectorAll('[data-pil-module]').forEach(b=>{const m=modules.find(x=>x[0]===b.dataset.pilModule);b.hidden=!!q&&!m.slice(0,3).join(' ').toLowerCase().includes(q)});if(q){const hits=[...root.querySelectorAll('.pilgrimage-step summary,.pilgrimage-panel h3,.pilgrimage-panel h4')].filter(x=>x.textContent.toLowerCase().includes(q));panel.innerHTML='<h3>Search results</h3><p>'+hits.length+' matching headings in the loaded learning content.</p>'+hits.slice(0,12).map(x=>'<button data-pil-find="'+esc(x.textContent)+'">'+esc(x.textContent)+'</button>').join('')||'<p>No matching headings found.</p>'}});
 nav.addEventListener('click',e=>{const b=e.target.closest('[data-pil-find]');if(b){const el=[...root.querySelectorAll('.pilgrimage-step summary,.pilgrimage-panel h3,.pilgrimage-panel h4')].find(x=>x.textContent===b.dataset.pilFind);el?.scrollIntoView({behavior:'smooth',block:'center'});}});
 if(oldPicker){oldPicker.classList.add('pil-plus-legacy-courses');}
 open('dashboard');
}
const observer=new MutationObserver(()=>mount());
document.addEventListener('DOMContentLoaded',()=>{mount();observer.observe(document.getElementById('view')||document.body,{childList:true,subtree:true})});
setTimeout(mount,300);
})();