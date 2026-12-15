(()=>{'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const DB='littleMuslimLearners', STORE='state'; let state={profiles:[],active:null,pinHash:null,lang:'en',sound:false,settings:{},activities:{}};
let db;
function openDB(){return new Promise((resolve,reject)=>{if(!('indexedDB'in window)){resolve(null);return}let r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function load(){try{db=await openDB();if(db){let v=await new Promise((res,rej)=>{let t=db.transaction(STORE).objectStore(STORE).get('main');t.onsuccess=()=>res(t.result);t.onerror=()=>rej(t.error)});if(v)state={...state,...v}}else{let v=localStorage.getItem(DB);if(v)state={...state,...JSON.parse(v)}}}catch(e){console.warn('Local database unavailable',e)} renderProfiles();renderStats()}
async function save(){try{if(db)await new Promise((res,rej)=>{let t=db.transaction(STORE,'readwrite');t.objectStore(STORE).put(state,'main');t.oncomplete=res;t.onerror=()=>rej(t.error)});else localStorage.setItem(DB,JSON.stringify(state))}catch(e){alert('Could not save on this device. Please free storage and try again.')}}
const profile=()=>state.profiles.find(p=>p.id===state.active);
function renderProfiles(){let s=$('#profileSelect');s.innerHTML='<option value="">Choose learner</option>'+state.profiles.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('');s.value=state.active||'';$('#profileHint').textContent=profile()?`Welcome, ${profile().name}! Your learning is saved on this device.`:'Create a local learner profile to begin. No child account or cloud upload is used.';$('#avatar').textContent=profile()?.avatar||'🧒';$('#avatar').style.filter='drop-shadow(0 0 5px '+(profile()?.color||'#fff')+')'}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function getPagePrefs(tab){const base={scale:100,density:'comfortable',theme:'auto',hints:true};try{return {...base,...JSON.parse(localStorage.getItem('mishkat-page-settings-'+tab)||'{}')}}catch{return base}}
function applyPagePrefs(tab){const v=document.getElementById('view');if(!v)return;const p=getPagePrefs(tab);v.dataset.pageTab=tab;v.dataset.pageTheme=p.theme;v.dataset.pageDensity=p.density;v.style.setProperty('--page-scale',String((p.scale||100)/100));v.classList.toggle('hide-page-hints',p.hints===false)}
function attachPageSettings(tab){const v=document.getElementById('view');if(!v)return;applyPagePrefs(tab);if(tab==='home')return;const bar=document.createElement('div');bar.className='page-settings-bar';bar.innerHTML='<span>'+esc(tab.replace(/([A-Z])/g,' $1'))+' preferences</span><button type="button">⚙ '+esc(tab==='hifz'?'Hifz Settings':tab==='hadith'?'Hadith Settings':tab==='tajweed'?'Tajweed Settings':tab==='myquran'?'My Quran Settings':'Section Settings')+'</button>';v.prepend(bar);bar.querySelector('button').addEventListener('click',()=>{if(['quran','translation','wordbyword','tafsir'].includes(tab)){window.QuranLibrary?.openSettings?.(tab);return;}openPageSettings()})}
function openPageSettings(){const tab=document.querySelector('.tab.active')?.dataset.tab||'home',p=getPagePrefs(tab),d=document.createElement('dialog');d.className='page-settings-dialog';d.innerHTML='<form method="dialog"><div class="settings-head"><div><span class="settings-kicker">MISHKAT AL-BAYAN · '+esc(tab.toUpperCase())+'</span><h3>'+esc(tab==='hifz'?'Hifz Settings':tab==='hadith'?'Hadith Settings':tab==='tajweed'?'Tajweed Settings':tab==='myquran'?'My Quran Settings':'Page Settings')+'</h3><p>Saved separately for this section on this device.</p></div><button type="button" id="closePagePrefs" aria-label="Close settings" title="Close settings">×</button></div><label class="setting-card"><span>Text size</span><input id="pageScale" type="range" min="90" max="125" step="5" value="'+p.scale+'"><output id="pageScaleOut">'+p.scale+'%</output></label><label class="setting-card"><span>Card spacing</span><select id="pageDensity"><option value="comfortable" '+(p.density==='comfortable'?'selected':'')+'>Comfortable</option><option value="compact" '+(p.density==='compact'?'selected':'')+'>Compact</option></select></label><label class="setting-card"><span>Page colour</span><select id="pageTheme"><option value="auto" '+(p.theme==='auto'?'selected':'')+'>Follow app theme</option><option value="light" '+(p.theme==='light'?'selected':'')+'>Light</option><option value="sepia" '+(p.theme==='sepia'?'selected':'')+'>Sepia</option><option value="dark" '+(p.theme==='dark'?'selected':'')+'>Dark</option></select></label><label class="switch-row"><span><b>Show learning hints</b><small>Show helper descriptions where available.</small></span><input id="pageHints" type="checkbox" '+(p.hints?'checked':'')+'></label><div class="settings-footer"><button type="button" id="resetPagePrefs">Reset</button><span class="settings-footer-spacer"></span><button type="button" id="cancelPagePrefs">Cancel</button><button type="button" id="savePagePrefs" class="primary">Save Settings</button></div></form>';document.body.appendChild(d);d.showModal();const close=()=>{d.close();d.remove()};d.querySelector('#closePagePrefs').onclick=close;d.querySelector('#cancelPagePrefs').onclick=close;d.querySelector('#pageScale').oninput=e=>d.querySelector('#pageScaleOut').value=e.target.value+'%';d.querySelector('#resetPagePrefs').onclick=()=>{localStorage.removeItem('mishkat-page-settings-'+tab);applyPagePrefs(tab);close()};d.querySelector('#savePagePrefs').onclick=()=>{const n={scale:+d.querySelector('#pageScale').value,density:d.querySelector('#pageDensity').value,theme:d.querySelector('#pageTheme').value,hints:d.querySelector('#pageHints').checked};localStorage.setItem('mishkat-page-settings-'+tab,JSON.stringify(n));applyPagePrefs(tab);close()}}
const HADITH_BOOKS=[{id:'bukhari',name:'Sahih al-Bukhari',author:'Imam Muhammad al-Bukhari',cover:'assets/hadith-covers/sahih-al-bukhari.svg',url:'https://sunnah.com/bukhari'},{id:'muslim',name:'Sahih Muslim',author:'Imam Muslim ibn al-Hajjaj',cover:'assets/hadith-covers/sahih-muslim.svg',url:'https://sunnah.com/muslim'},{id:'abudawud',name:'Sunan Abu Dawud',author:'Imam Abu Dawud',cover:'assets/hadith-covers/sunan-abu-dawud.svg',url:'https://sunnah.com/abudawud'},{id:'tirmidhi',name:'Jami al-Tirmidhi',author:'Imam al-Tirmidhi',cover:'assets/hadith-covers/jami-at-tirmidhi.svg',url:'https://sunnah.com/tirmidhi'},{id:'nasai',name:'Sunan al-Nasai',author:'Imam al-Nasai',cover:'assets/hadith-covers/sunan-an-nasai.svg',url:'https://sunnah.com/nasai'},{id:'ibnmajah',name:'Sunan Ibn Majah',author:'Imam Ibn Majah',cover:'assets/hadith-covers/sunan-ibn-majah.svg',url:'https://sunnah.com/ibnmajah'}];
const BUKHARI_JUZ1_TOPICS=[
{t:'سوانح حیات امام بخاری',c:'تمہید',p:25},
{t:'مقدمہ بخاری',c:'تمہید',p:33},
{t:'باب وحی کی ابتدا میں',c:'کتاب الایمان',p:129},
{t:'حدیث نیت کی درستگی کے متعلق',c:'کتاب الایمان',p:129},
{t:'حدیث کیفیت دین کے بارے میں',c:'کتاب الایمان',p:152},
{t:'ابوسفیانؓ اور ہرقل کا مکالمہ',c:'کتاب الایمان',p:159},
{t:'کتاب الایمان',c:'کتاب الایمان',p:184},
{t:'اسلام کی بنیاد پانچ چیزوں پر ہے',c:'کتاب الایمان',p:184},
{t:'باب ایمان میں کمی بیشی',c:'کتاب الایمان',p:190},
{t:'باب حیا ایمان کی ایک شاخ ہے',c:'کتاب الایمان',p:191},
{t:'باب مسلمان وہ ہے جس کی زبان اور ہاتھ سے دوسرے محفوظ رہیں',c:'کتاب الایمان',p:192},
{t:'باب ایمان کی مزید تفصیل',c:'کتاب الایمان',p:194},
{t:'کتاب العلم',c:'کتاب العلم',p:336},
{t:'علم کی فضیلت اور علم حاصل کرنے کے آداب',c:'کتاب العلم',p:336}
];
function hadithHTML(){
 const id=new URLSearchParams(location.search).get('hadithBook'),book=HADITH_BOOKS.find(x=>x.id===id);
 if(false&&book&&id==='bukhari'){
  const topics=BUKHARI_JUZ1_TOPICS;
  return '<section class="learning-section hadith-section bukhari-library">'+
  '<header class="namaz-library-hero"><span>MISHKAT AL-BAYAN · اصل کتاب</span><h2>صحیح بخاری — جلد اول</h2><p>فہرستِ مضامین سے باب منتخب کریں اور متعلقہ اصل صفحات ایپ کے اندر پڑھیں</p><div class="namaz-hero-stats"><b>جلد اول</b><b>741 اسکین شدہ صفحات</b></div></header>'+
  '<div class="namaz-source-note"><b>اصل ماخذ:</b> صارف کی فراہم کردہ صحیح بخاری جلد اول۔ فہرست کے درج ذیل عنوانات اور مطبوعہ صفحات اصل کتاب کے مندرجات سے لیے گئے ہیں۔ اصل صفحات PDF.js کے ذریعے اسی ایپ میں دکھائے جائیں گے۔</div>'+
  '<div class="namaz-library-tools"><input id="bukhariSearch" type="search" placeholder="باب یا موضوع تلاش کریں…" aria-label="فہرست ابواب تلاش کریں"><div id="bukhariCategories" class="namaz-categories"><button class="active" data-cat="all">تمام ابواب</button>'+[...new Set(topics.map(x=>x.c))].map(x=>'<button data-cat="'+x+'">'+x+'</button>').join('')+'</div></div>'+
  '<p id="bukhariResultCount" class="namaz-result-count">'+topics.length+' عناوین</p><div id="bukhariTopicGrid" class="namaz-topic-grid">'+topics.map((x,n)=>'<button type="button" class="namaz-topic-card" data-bukhari-chapter="'+n+'"><span class="namaz-topic-copy"><b>'+x.t+'</b><small>'+x.c+' · اصل کتاب: صفحہ '+x.p+'</small></span><span class="namaz-topic-open">اصل صفحات کھولیں ←</span></button>').join('')+'</div>'+
  '<article id="bukhariTopicDetail" class="namaz-topic-detail" hidden></article></section>';
 }
 if(book){let p={size:18,language:'English',theme:'auto'};try{p={...p,...JSON.parse(localStorage.getItem('mishkat-hadith-settings-'+id)||'{}')}}catch{}
 return '<section class="learning-section hadith-section"><div class="section-heading"><span class="mushaf-kicker">INDIVIDUAL HADITH READER</span><h2>'+escHTML(book.name)+'</h2><p>'+escHTML(book.author)+' · Separate settings</p></div><article class="card"><label>Text size <input id="hadithTextSize" type="range" min="14" max="30" value="'+p.size+'"><output id="hadithSizeOut">'+p.size+'px</output></label><label>Language <select id="hadithLanguage"><option '+(p.language==='English'?'selected':'')+'>English</option><option '+(p.language==='Arabic'?'selected':'')+'>Arabic</option><option '+(p.language==='Urdu'?'selected':'')+'>Urdu</option></select></label><label>Theme <select id="hadithTheme"><option value="auto">Follow app</option><option value="light">Light</option><option value="sepia">Sepia</option><option value="dark">Dark</option></select></label><button type="button" id="saveHadithPrefs">Save this book’s settings</button><span id="hadithPrefsStatus"></span></article><article class="card hadith-online-reader"><h3>مکمل کتاب — آن لائن مطالعہ</h3><p>اس مجموعے کے تمام ابواب اور احادیث آن لائن ماخذ سے اسی ایپ کے اندر کھولنے کی کوشش کی جا رہی ہے۔ زبان کی دستیابی ماخذ کے مطابق ہوگی۔</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0"><a class="btn btn-primary" href="'+book.url+'" target="_blank" rel="noopener noreferrer">اگر کتاب نظر نہ آئے تو یہاں کھولیں ↗</a><a href="https://sunnah.com/" target="_blank" rel="noopener noreferrer">زبان / دوسری کتب</a></div><iframe title="'+escHTML(book.name)+' — مکمل آن لائن مجموعہ" src="'+book.url+'" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" style="display:block;width:100%;height:78vh;min-height:620px;border:1px solid var(--border-color,#ddd);border-radius:12px;background:#fff"></iframe><p class="muted">نوٹ: بیرونی ویب سائٹ کی پالیسی کے باعث اگر اندرونی فریم بند ہو تو اوپر والا لنک استعمال کریں۔</p></article><button type="button" onclick="window.LML.tab(&quot;hadith&quot;)">Back to Hadith Library</button></section>';
 }
 return '<section class="learning-section hadith-section"><div class="section-heading"><span class="mushaf-kicker">HADITH LIBRARY · SIX COLLECTIONS</span><h2>Hadith Books</h2><p>Choose a collection.</p></div><div class="cards">'+HADITH_BOOKS.map(b=>'<article class="card" style="overflow:hidden;text-align:center"><div style="width:min(100%,210px);aspect-ratio:640/900;margin:16px auto 8px;border-radius:12px;overflow:hidden"><img src="'+b.cover+'" alt="'+escHTML(b.name)+'" loading="lazy" style="display:block;width:100%;height:100%;object-fit:cover"></div><h3>'+escHTML(b.name)+'</h3><p>'+escHTML(b.author)+'</p><button type="button" data-hadith-book="'+b.id+'">Open book</button></article>').join('')+'</div></section>';
}
let bukhariPdfPromise=null;
async function renderBukhariPdfPage(pageNo){
 const host=document.getElementById('bukhariPdfPage');if(!host)return;
 host.innerHTML='<p class="namaz-pdf-status">اصل صفحہ لوڈ ہو رہا ہے…</p>';
 try{
  if(!window.pdfjsLib)throw new Error('PDF.js دستیاب نہیں');
  window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  if(!bukhariPdfPromise)bukhariPdfPromise=window.pdfjsLib.getDocument({url:'https://d1.islamhouse.com/data/ur/ih_books/chain/Sahih_Al-Bukhari/ur_bukhari_01.pdf'}).promise;
  const pdf=await bukhariPdfPromise;
  const n=Math.max(1,Math.min(pdf.numPages,Number(pageNo)||1)),page=await pdf.getPage(n);
  host.innerHTML='';
  const figure=document.createElement('figure');figure.className='namaz-source-page-wrap';
  const canvas=document.createElement('canvas');canvas.className='namaz-source-page';
  const cap=document.createElement('figcaption');cap.textContent='صحیح بخاری جلد اول — PDF صفحہ '+n+' / '+pdf.numPages;
  figure.append(canvas,cap);host.append(figure);
  const base=page.getViewport({scale:1}),maxWidth=Math.min(900,Math.max(280,host.clientWidth-20));
  const viewport=page.getViewport({scale:Math.min(1.35,Math.max(.7,maxWidth/base.width))}),dpr=Math.min(1.5,window.devicePixelRatio||1);
  canvas.width=Math.ceil(viewport.width*dpr);canvas.height=Math.ceil(viewport.height*dpr);canvas.style.width=viewport.width+'px';canvas.style.height=viewport.height+'px';
  await page.render({canvasContext:canvas.getContext('2d'),viewport:page.getViewport({scale:viewport.scale*dpr})}).promise;
 }catch(e){const fallback='https://d1.islamhouse.com/data/ur/ih_books/chain/Sahih_Al-Bukhari/ur_bukhari_01.pdf#page='+Math.max(1,Number(pageNo)||1);host.innerHTML='<div class="namaz-source-note"><b>اصل کتاب آن لائن ماخذ سے کھولی جا رہی ہے۔</b><p>اگر صفحہ اس فریم میں ظاہر نہ ہو تو نیچے والے بٹن سے اسی کتاب کو براؤزر میں کھولیں۔</p><iframe title="صحیح بخاری جلد اول" src="'+fallback+'" style="width:100%;height:min(78vh,850px);min-height:560px;border:0;border-radius:12px;background:#fff" loading="lazy"></iframe><p><a href="'+fallback+'" target="_blank" rel="noopener">صحیح بخاری جلد اول کھولیں</a></p></div>';console.error('Bukhari PDF.js fallback:',e);}
}
function bindHadith(){
 document.querySelectorAll('[data-hadith-book]').forEach(b=>b.addEventListener('click',()=>{const u=new URL(location.href);u.searchParams.set('hadithBook',b.dataset.hadithBook);history.pushState({},'',u);showTab('hadith')}));
 const id=new URLSearchParams(location.search).get('hadithBook');
 if(id==='bukhari'){
  const grid=document.getElementById('bukhariTopicGrid'),search=document.getElementById('bukhariSearch'),detail=document.getElementById('bukhariTopicDetail'),cats=document.getElementById('bukhariCategories');
  if(!grid||!search||!detail||!cats)return;
  let active='all';
  function render(){const q=search.value.trim().toLocaleLowerCase(),list=BUKHARI_JUZ1_TOPICS.map((x,n)=>({...x,n})).filter(x=>(active==='all'||x.c===active)&&(!q||(x.t+' '+x.c).toLocaleLowerCase().includes(q)));
   grid.innerHTML=list.map(x=>'<button type="button" class="namaz-topic-card" data-bukhari-chapter="'+x.n+'"><span class="namaz-topic-copy"><b>'+x.t+'</b><small>'+x.c+' · اصل کتاب: صفحہ '+x.p+'</small></span><span class="namaz-topic-open">اصل صفحات کھولیں ←</span></button>').join('');
   document.getElementById('bukhariResultCount').textContent=list.length+' عناوین';
  }
  search.addEventListener('input',render);cats.addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b)return;active=b.dataset.cat;cats.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));render();});
  grid.addEventListener('click',e=>{const b=e.target.closest('[data-bukhari-chapter]');if(!b)return;open(Number(b.dataset.bukhariChapter));});
  function open(n){const x=BUKHARI_JUZ1_TOPICS[n];if(!x)return;const first=Math.max(1,x.p-1);detail.hidden=false;
   detail.innerHTML='<button type="button" class="namaz-back" id="bukhariBack">← فہرستِ ابواب پر واپس</button><div class="namaz-detail-hero"><span>'+x.c+'</span><h2>'+x.t+'</h2><p>اصل کتاب کا مطبوعہ صفحہ '+x.p+' · باب '+(n+1)+' / '+BUKHARI_JUZ1_TOPICS.length+'</p><div class="namaz-chapter-actions"><button type="button" id="bukhariPrev" '+(n===0?'disabled':'')+'>پچھلا باب</button><button type="button" id="bukhariNext" '+(n===BUKHARI_JUZ1_TOPICS.length-1?'disabled':'')+'>اگلا باب</button></div></div><section class="namaz-detail-content"><div class="bukhari-page-controls"><button type="button" id="bukhariPagePrev">پچھلا صفحہ</button><label>PDF صفحہ <input id="bukhariPageNumber" type="number" min="1" max="741" value="'+first+'"></label><button type="button" id="bukhariPageNext">اگلا صفحہ</button></div><div id="bukhariPdfPage" class="namaz-pdf-pages"></div><label class="namaz-complete-label"><input type="checkbox" id="bukhariDone"> میں نے یہ باب پڑھ لیا ہے</label><button type="button" class="namaz-back" id="bukhariBackBottom">← فہرستِ ابواب پر واپس</button></section>';
   const input=detail.querySelector('#bukhariPageNumber');let current=first;
   const go=p=>{current=Math.max(1,Math.min(741,Number(p)||1));input.value=current;renderBukhariPdfPage(current);};
   detail.querySelector('#bukhariPagePrev').onclick=()=>go(current-1);detail.querySelector('#bukhariPageNext').onclick=()=>go(current+1);input.onchange=()=>go(input.value);
   detail.querySelector('#bukhariPrev').onclick=()=>open(n-1);detail.querySelector('#bukhariNext').onclick=()=>open(n+1);
   const key='mishkat-bukhari-juz1-done-'+n,check=detail.querySelector('#bukhariDone');check.checked=localStorage.getItem(key)==='1';check.onchange=()=>localStorage.setItem(key,check.checked?'1':'0');
   const back=()=>{detail.hidden=true;grid.scrollIntoView({behavior:'smooth',block:'start'});};detail.querySelector('#bukhariBack').onclick=back;detail.querySelector('#bukhariBackBottom').onclick=back;
   renderBukhariPdfPage(current);detail.scrollIntoView({behavior:'smooth',block:'start'});
  }
  return;
 }
 if(!id)return;const size=document.getElementById('hadithTextSize');
 size?.addEventListener('input',()=>document.getElementById('hadithSizeOut').value=size.value+'px');
 document.getElementById('saveHadithPrefs')?.addEventListener('click',()=>{localStorage.setItem('mishkat-hadith-settings-'+id,JSON.stringify({size:+size.value,language:document.getElementById('hadithLanguage').value,theme:document.getElementById('hadithTheme').value}));document.getElementById('hadithPrefsStatus').textContent='Settings saved for this book on this device.'});
}

const tajweedLessons=[['Makharij al-Huruf','The articulation points of Arabic letters: cavity, throat, tongue, two lips and nasal passage. Exact pronunciation should be demonstrated by a qualified teacher.','Al-Muqaddimah al-Jazariyyah — articulation points.'],['Sifat al-Huruf','Letter characteristics include breath flow, strength, softness and elevation. Learn paired qualities through listening and guided practice.','Al-Muqaddimah al-Jazariyyah — letter characteristics.'],['Nun Sakinah & Tanwin','Four main rules: Izhar before ء ه ع ح غ خ; Idgham with ي ر م ل و ن; Iqlab before ب; and Ikhfa before the remaining fifteen letters. Idgham with ghunnah uses ي ن م و; without ghunnah uses ل ر.','Tuhfat al-Atfal — rules of nun sakin and tanwin.'],['Meem Sakinah','Three rules: Ikhfa Shafawi before ب; Idgham Shafawi before another م; and Izhar Shafawi before the remaining letters.','Tuhfat al-Atfal — rules of meem sakin.'],['Ghunnah & Qalqalah','Ghunnah is a nasal sound, especially clear in نّ and مّ. Qalqalah is a slight echoing quality on a sakin ق ط ب ج د. Avoid adding an unintended vowel.','Tuhfat al-Atfal and traditional Tajweed instruction.'],['Madd — Lengthening','Madd means lengthening. Madd tabi‘i is commonly taught as two counts when its conditions are met. Other types depend on hamzah or sukoon and the recitation method.','Tuhfat al-Atfal — chapters on madd.'],['Waqf & Ibtida','Waqf is stopping during recitation; ibtida is beginning again. Stop and restart in a way that preserves meaning, and learn the stop-symbol legend of your Mushaf edition.','Al-Muqaddimah al-Jazariyyah — waqf and ibtida.']];
const tajweedQuiz=[['Izhar letters?',['ء ه ع ح غ خ','يرملون','قطب جد'],0,'Izhar uses the six throat letters.'],['Idgham letters?',['قطب جد','يرملون','ء ه ع ح غ خ'],1,'The six Idgham letters are ي ر م ل و ن.'],['Iqlab occurs before?',['م','ب','ل'],1,'Iqlab occurs before ب.'],['Ikhfa Shafawi occurs before?',['ب','م','ر'],0,'Meem sakin before ب is Ikhfa Shafawi.'],['Qalqalah letters?',['ينمو','قطب جد','يرملون'],1,'Qalqalah letters are ق ط ب ج د.'],['Madd Tabi‘i is commonly taught as?',['One count','Two counts','Six counts always'],1,'Natural madd is commonly taught as two counts.']];
function tajweedHTML(){let done=[];try{done=JSON.parse(localStorage.getItem('mishkat-tajweed-completed-v1')||'[]')}catch{}const lessons=tajweedLessons.map((x,i)=>'<article class="card tajweed-lesson"><h3>'+(i+1)+'. '+esc(x[0])+'</h3><p>'+esc(x[1])+'</p><small>Study reference: '+esc(x[2])+'</small><p><button type="button" data-tajweed-done="'+i+'">'+(done.includes(i)?'✓ Completed — undo':'Mark lesson complete')+'</button></p></article>').join('');const qs=tajweedQuiz.map((q,i)=>'<fieldset class="tajweed-question"><legend>'+(i+1)+'. '+esc(q[0])+'</legend>'+q[1].map((o,j)=>'<label><input type="radio" name="tq'+i+'" value="'+j+'" required> '+esc(o)+'</label>').join('')+'</fieldset>').join('');return '<section class="learning-section tajweed-section"><div class="section-heading"><span class="mushaf-kicker">STEP-BY-STEP LEARNING</span><h2>Tajweed Course</h2><p>Study core recitation rules, track lessons and check your understanding.</p></div><article class="card"><h3>My course progress</h3><p>'+done.length+' of '+tajweedLessons.length+' lessons marked complete. Best quiz: '+(localStorage.getItem('mishkat-tajweed-best-v1')||'Not attempted')+'</p><small>Progress is self-reported; it does not certify recitation.</small></article><div class="cards">'+lessons+'</div><article class="card"><h3>Knowledge check</h3><form id="tajweedQuiz">'+qs+'<button type="submit">Submit quiz</button></form><div id="tajweedResult" aria-live="polite"></div></article><article class="card"><h3>Teacher guidance</h3><p>Tajweed is practical. Learn articulation, sound and timing from a qualified Quran teacher. This quiz checks theory only; it does not listen to or grade recitation.</p><p>Classical study references: Tuhfat al-Atfal by Imam Sulayman al-Jamzuri and Al-Muqaddimah al-Jazariyyah by Imam Ibn al-Jazari. This introductory summary is not a substitute for a teacher or an ijazah curriculum.</p></article></section>';}
function bindTajweed(){document.querySelectorAll('[data-tajweed-done]').forEach(b=>b.addEventListener('click',()=>{let d=[];try{d=JSON.parse(localStorage.getItem('mishkat-tajweed-completed-v1')||'[]')}catch{}const n=Number(b.dataset.tajweedDone);d=d.includes(n)?d.filter(x=>x!==n):d.concat(n);localStorage.setItem('mishkat-tajweed-completed-v1',JSON.stringify(d));showTab('tajweed')}));document.getElementById('tajweedQuiz')?.addEventListener('submit',e=>{e.preventDefault();let score=0;const feedback=tajweedQuiz.map((q,i)=>{const v=e.currentTarget.querySelector('input[name="tq'+i+'"]:checked');const ok=!!v&&Number(v.value)===q[2];if(ok)score++;return '<p><b>'+(i+1)+'. '+(ok?'Correct':'Review')+':</b> '+esc(q[3])+'</p>'}).join('');const pct=Math.round(score/tajweedQuiz.length*100);const best=Number(localStorage.getItem('mishkat-tajweed-best-v1')||0);if(pct>best)localStorage.setItem('mishkat-tajweed-best-v1',String(pct));document.getElementById('tajweedResult').innerHTML='<h4>Score: '+score+'/'+tajweedQuiz.length+' ('+pct+'%)</h4>'+feedback;});}

function ensure(){if(!profile()){alert('Please create or choose a learner profile first.');return false}return true}
function renderStats(){let p=profile();let a=p?.stats||{stars:0,points:0,lessons:[],days:[]};$('#starsCount').textContent=a.stars||0;$('#pointsCount').textContent=a.points||0;$('#lessonsCount').textContent=(a.lessons||[]).length;$('#streakCount').textContent=a.days?.length||0}
function award(key,stars=1){if(!ensure())return;let p=profile();p.stats??={stars:0,points:0,lessons:[],days:[]};p.stats.activities??={};if(p.stats.activities[key])return false;p.stats.activities[key]=true;p.stats.stars+=stars;p.stats.points+=stars*10;p.stats.lessons.push(key);let d=new Date().toISOString().slice(0,10);if(!p.stats.days.includes(d))p.stats.days.push(d);save();renderStats();return true}
const pilgrimageCourses={
hajj:{title:'Hajj · حج',intro:'The major pilgrimage performed in the days of Dhul-Hijjah. This course uses Hajj al-Tamattu‘ as the teaching example; Qiran and Ifrad have differences that are explained separately.',steps:[
['Before departure · تیاری','Prepare travel documents, learn the rites, settle debts and responsibilities, and seek guidance from a reliable scholar or group. Hajj is obligatory once in a lifetime for a Muslim who is physically and financially able.','سفر سے پہلے مناسک سیکھیں، ضروری کاغذات اور اخراجات تیار کریں، حقوق العباد ادا کریں اور مستند عالم یا حج گروپ سے رہنمائی لیں۔ استطاعت رکھنے والے مسلمان پر زندگی میں ایک مرتبہ حج فرض ہے۔','Prepare carefully and learn the sequence before travelling.','قرآن: آل عمران 3:97؛ البقرۃ 2:196-197'],
['8 Dhul-Hijjah · Mina · ۸ ذوالحجہ','For Tamattu‘, enter Ihram for Hajj from your place in Makkah, make intention in the heart and begin Talbiyah. Proceed to Mina and pray the five daily prayers there, shortening four-rak‘ah prayers to two without combining them in the usual Hajj practice.','حجِ تمتع کرنے والا مکہ میں اپنے قیام کی جگہ سے حج کا احرام باندھے، دل میں نیت کرے اور تلبیہ پڑھے۔ منیٰ جائے اور وہاں پانچ نمازیں اپنے وقت پر ادا کرے؛ چار رکعت والی نمازیں دو رکعت پڑھے۔','The exact transport and accommodation arrangements follow the Hajj authority and group plan.','صحیح بخاری، صحیح مسلم؛ حدیثِ جابرؓ، صحیح مسلم 1218'],
['9 Dhul-Hijjah · Arafat · ۹ ذوالحجہ','Go to Arafat after sunrise according to the group schedule. Wuquf at Arafat is the central pillar of Hajj. Pray Dhuhr and Asr at their prescribed combined time according to the established Hajj practice and spend the time in dua, dhikr and repentance. Do not leave Arafat before sunset in the standard schedule.','گروپ کے شیڈول کے مطابق عرفات پہنچیں۔ وقوفِ عرفہ حج کا بنیادی رکن ہے۔ ظہر اور عصر جمع کر کے ادا کرنے کا معروف طریقہ اختیار کیا جاتا ہے۔ دعا، ذکر اور توبہ میں وقت گزاریں۔ عام ترتیب کے مطابق غروبِ آفتاب سے پہلے عرفات نہ چھوڑیں۔','Arafat is the essential standing; follow your authorised group for movement and prayer arrangements.','صحیح مسلم 1218؛ قرآن 2:198'],
['Night of 9th · Muzdalifah · مزدلفہ','After sunset, proceed to Muzdalifah calmly with the group. Pray Maghrib and Isha together there, collect pebbles if following your group’s arrangement, and spend the night as directed. The permitted departure time for women, elderly and those with needs has recognised concessions.','غروبِ آفتاب کے بعد اطمینان سے مزدلفہ جائیں۔ وہاں مغرب اور عشاء جمع کر کے ادا کریں۔ کنکریاں اپنے گروپ کی ہدایت کے مطابق جمع کریں۔ خواتین، بزرگوں اور ضرورت مند افراد کے لیے روانگی میں شرعی رخصتیں موجود ہیں۔','Do not put yourself or others at risk while collecting pebbles or moving.','صحیح مسلم 1218؛ صحیح بخاری، مناسک الحج'],
['10 Dhul-Hijjah · Rami · ۱۰ ذوالحجہ','In the standard Tamattu‘ sequence, stone Jamarat al-‘Aqabah with seven pebbles, saying Allahu Akbar with each. The exact permitted time window and order for the remaining rites can have juristic details; follow the official group schedule.','عام حجِ تمتع کی ترتیب میں جمرۂ عقبہ کو سات کنکریاں ماریں اور ہر کنکری کے ساتھ اللہ اکبر کہیں۔ وقت اور باقی اعمال کی ترتیب میں فقہی تفصیلات ہیں؛ سرکاری گروپ شیڈول پر عمل کریں۔','Throw one pebble at a time; never push, crowd or throw objects other than pebbles.','صحیح مسلم 1218؛ صحیح بخاری، کتاب الحج'],
['Sacrifice and hair · قربانی اور حلق/قصر','The pilgrim performing Tamattu‘ or Qiran has the Hady sacrifice obligation, subject to the rules and valid alternatives described in Qur’an 2:196. After the sacrifice is completed through the authorised system, men shave or shorten the hair; women shorten a small amount from the ends.','تمتع یا قران کرنے والے کے لیے ہدی کے احکام ہیں؛ قرآن 2:196 میں استطاعت نہ ہونے کی صورت کا حکم بھی ہے۔ مجاز نظام کے ذریعے قربانی مکمل ہونے کے بعد مرد حلق یا قصر کریں اور خواتین بالوں کے سروں سے تھوڑا سا کاٹیں۔','Do not assume the sacrifice has happened until the authorised service confirms it.','قرآن 2:196؛ صحیح مسلم 1218'],
['Tawaf al-Ifadah and Sa‘i · طوافِ افاضہ اور سعی','Perform Tawaf al-Ifadah, seven circuits around the Ka‘bah, then Sa‘i between Safa and Marwah if Sa‘i remains due for your Hajj type. The exact order and timing of the rites have recognised differences; ask your scholar if a rite is delayed or missed.','طوافِ افاضہ کے سات چکر ادا کریں۔ پھر اگر آپ کے حج کی قسم کے مطابق سعی باقی ہو تو صفا و مروہ کے درمیان سعی کریں۔ اعمال کی ترتیب اور وقت میں معتبر فقہی اختلاف ہے؛ تاخیر یا بھول کی صورت میں عالم سے پوچھیں۔','Keep the Ka‘bah on your left during Tawaf and complete seven circuits.','صحیح مسلم 1218؛ قرآن 2:158'],
['11–13 Dhul-Hijjah · Mina and farewell · ایامِ تشریق','Spend the required nights in Mina and stone the three Jamarat on the prescribed days and times, seven pebbles at each. Before leaving Makkah, perform Tawaf al-Wada‘ when it is due; menstruating women have a recognised exemption.','ایامِ تشریق میں مقررہ راتیں منیٰ میں گزاریں اور مقررہ اوقات میں تینوں جمرات کو سات سات کنکریاں ماریں۔ مکہ سے روانگی سے پہلے، جس پر لازم ہو، طوافِ وداع کریں؛ حائضہ خاتون کے لیے اس کی رخصت ہے۔','The number of nights, timing and exemptions have detail; follow your Hajj authority and qualified guide.','صحیح بخاری، صحیح مسلم؛ حدیثِ ابن عباسؓ عن طواف الوداع']
,
['Early departure · نفرِ اول','Qur’an 2:203 mentions leaving after two days or remaining longer. The legal conditions and exact movement schedule are detailed matters; do not leave Mina or your group outside the authorised plan.','قرآن 2:203 میں دو دن کے بعد جلد روانگی یا مزید قیام دونوں کا ذکر ہے۔ شرائط اور روانگی کے وقت کی فقہی تفصیلات ہیں؛ مجاز گروپ کے منصوبے کے خلاف منیٰ نہ چھوڑیں۔','Nafar Awwal and remaining until the later day are both discussed in the Qur’an; follow the group’s official movement schedule.','قرآن 2:203؛ تفاسیرِ آیت'],
['Common mistakes and safety · عام غلطیاں اور حفاظت','Do not push to kiss the Black Stone, walk through Hijr Isma‘il during Tawaf, invent a fixed dua for each circuit, or assume climbing Jabal al-Rahmah is a Hajj requirement. Keep calm and follow crowd-control staff.','حجرِ اسود کو چومنے کے لیے دھکم پیل نہ کریں، طواف میں حطیم کے اندر سے نہ گزریں، ہر چکر کی الگ مقررہ دعا نہ گھڑیں اور جبلِ رحمت پر چڑھنے کو حج کی شرط نہ سمجھیں۔ سکون رکھیں اور حفاظتی عملے کی ہدایات مانیں۔','Protect people from harm. The rites are worship, not a race; follow safe routes and established guidance.','صحیح مسلم 1218؛ قرآن 2:197–203'],
['Missed rites, validity and compensation · فوت شدہ اعمال اور دم','A pillar (rukn) and a required act (wajib) are not classified identically by every school. Missing a pillar can prevent completion of Hajj; omitting a wajib may require a remedy in some schools. Record exactly what happened and ask a qualified scholar before leaving Makkah.','رکن اور واجب کی درجہ بندی ہر فقہی مسلک میں یکساں نہیں۔ رکن رہ جائے تو حج کی تکمیل متاثر ہو سکتی ہے، جبکہ واجب کے ترک پر بعض صورتوں میں تلافی لازم ہوتی ہے۔ جو واقعہ پیش آیا اسے واضح لکھیں اور مکہ سے روانگی سے پہلے مستند عالم سے پوچھیں۔','Never calculate dam, fidyah or validity from a short app summary. The ruling depends on the school, rite, timing and circumstances.','قرآن 2:196–203؛ صحیح مسلم 1218؛ فقہی مذاہب کی معتبر کتب']
],notes:'This is a learning overview, not a personal fatwa. Hajj al-Tamattu‘ is used as the example. Hajj al-Qiran and al-Ifrad differ in Ihram, Sa‘i and sacrifice details. Ask a qualified scholar about missed, delayed or invalid rites.'},
umrah:{title:'Umrah · عمرہ',intro:'Umrah is a visit to the Sacred House involving Ihram, Tawaf, Sa‘i and shaving or shortening the hair. Learn the sequence and keep the rites calm and safe.',steps:[
['Miqat and preparation · میقات اور تیاری','Before crossing the Miqat, prepare for Ihram. Men wear the two unstitched Ihram cloths; women wear their normal modest Sharia-compliant clothing and do not have a special colour or uniform. Perform ghusl if possible.','میقات سے پہلے احرام کی تیاری کریں۔ مرد دو غیر سلے کپڑے پہنیں؛ خواتین عام باپردہ شرعی لباس پہنیں، ان کے لیے کوئی مخصوص رنگ یا یونیفارم نہیں۔ ممکن ہو تو غسل کریں۔','Do not cross the Miqat intending Umrah without entering Ihram.','صحیح بخاری 1524؛ صحیح مسلم، کتاب الحج'],
['Intention and Talbiyah · نیت اور تلبیہ','Make the intention for Umrah in your heart at the Miqat and begin the Talbiyah. There is no need to pronounce a special formula beyond the intention; the well-known Talbiyah is authentically reported.','میقات پر دل میں عمرہ کی نیت کریں اور تلبیہ شروع کریں۔ نیت کے لیے کسی خاص جملے کو زبان سے کہنا لازم نہیں۔ معروف تلبیہ صحیح احادیث سے ثابت ہے۔','Talbiyah: لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ','صحیح بخاری 1549؛ صحیح مسلم 1184'],
['Enter Masjid al-Haram · مسجد الحرام','Enter with calmness and respect. There is no single obligatory greeting prayer specifically for the Ka‘bah before Tawaf. Begin Tawaf when ready, keeping the Ka‘bah to your left.','سکون اور ادب کے ساتھ مسجد الحرام میں داخل ہوں۔ طواف سے پہلے کعبہ کے لیے کوئی مخصوص لازمی تحیۃ نماز ثابت نہیں۔ تیاری کے بعد طواف شروع کریں اور کعبہ کو بائیں جانب رکھیں۔','Avoid pushing to reach the Black Stone. A gesture from a distance is sufficient when crowded.','صحیح مسلم 1218؛ صحیح بخاری، کتاب الحج'],
['Tawaf · طواف کے سات چکر','Complete seven circuits, beginning each circuit in line with the Black Stone. If possible, gesture toward it and say Allahu Akbar; do not harm others. Men perform Raml in the first three circuits of the arrival Tawaf where applicable; this is not for women.','حجرِ اسود کے سامنے سے ہر چکر شروع کرتے ہوئے سات چکر مکمل کریں۔ ممکن ہو تو اشارہ کر کے اللہ اکبر کہیں، کسی کو تکلیف نہ دیں۔ جہاں حکم لاگو ہو مرد پہلے تین چکروں میں رمل کرتے ہیں؛ خواتین نہیں۔','Between the Yemeni Corner and Black Stone, recite the Qur’anic supplication shown below. There is no fixed authentic dua for every circuit.','قرآن 2:158، 2:201؛ صحیح بخاری و صحیح مسلم'],
['Two rak‘ahs and Zamzam · دو رکعت اور زمزم','After Tawaf, pray two rak‘ahs where safely possible without obstructing people; the area behind Maqam Ibrahim is recommended when accessible, but do not insist on a particular spot. Drink Zamzam and make dua.','طواف کے بعد جہاں دوسروں کو تکلیف نہ ہو دو رکعت ادا کریں۔ مقامِ ابراہیم کے پیچھے جگہ ملے تو بہتر، مگر کسی خاص جگہ پر اصرار نہ کریں۔ زمزم پئیں اور دعا کریں۔','The crowd and mosque authorities may require prayer elsewhere.','قرآن 2:125؛ صحیح مسلم، فضائل زمزم'],
['Sa‘i · صفا و مروہ کی سعی','Begin at Safa and finish at Marwah, completing seven lengths: Safa to Marwah is one, and Marwah to Safa is two. Men jog between the green markers if able; women walk.','صفا سے شروع اور مروہ پر ختم کریں۔ سات چکر/پھیرے مکمل ہوں گے: صفا سے مروہ ایک، مروہ سے صفا دوسرا۔ مرد سبز نشانات کے درمیان تیز چلیں؛ خواتین معمول کے مطابق چلیں۔','The Qur’anic verse identifies Safa and Marwah as among Allah’s symbols.','قرآن 2:158؛ صحیح مسلم 1218'],
['Halq or Taqsir · حلق یا قصر','Men shave the head or shorten the hair; shaving is more virtuous according to the well-known hadith, while shortening is valid. Women shorten a small amount from the ends of their hair and do not shave. With this, Umrah is complete and Ihram restrictions end.','مرد سر منڈوائیں یا بال چھوٹے کروائیں؛ حدیث میں حلق کی فضیلت آئی ہے، قصر بھی درست ہے۔ خواتین بالوں کے سروں سے تھوڑا سا کاٹیں، سر نہ منڈوائیں۔ اس کے بعد عمرہ مکمل اور احرام کی پابندیاں ختم ہو جاتی ہیں۔','Use a clean, authorised barber and avoid unsafe shared blades.','صحیح بخاری 1727؛ صحیح مسلم 1301']
,
['Ihram restrictions · احرام کی پابندیاں','After entering Ihram, avoid perfume, cutting hair or nails, marital intimacy and other prohibited acts. The details differ by gender and legal school; if a violation occurs, ask a scholar about the exact remedy.','احرام کے بعد خوشبو لگانے، بال یا ناخن کاٹنے، ازدواجی تعلق اور دیگر ممنوع امور سے بچیں۔ مرد و عورت اور فقہی مذاہب کے لحاظ سے تفصیلات ہیں؛ خلاف ورزی ہو جائے تو تلافی کا حکم عالم سے پوچھیں۔','Do not self-calculate fidyah or assume every mistake has the same consequence.','قرآن 2:196–197؛ صحیح بخاری، کتاب الحج'],
['Menstruation, illness and accessibility · حیض، بیماری اور سہولت','A menstruating woman may enter Ihram and perform the other rites, but she postpones Tawaf until she is pure. Illness and disability may have concessions and accessible services; follow official arrangements and ask a scholar about the case.','حائضہ عورت احرام باندھ سکتی ہے اور دیگر مناسک ادا کر سکتی ہے، لیکن پاک ہونے تک طواف مؤخر کرے۔ بیماری اور معذوری میں شرعی رخصتیں اور سہولتیں ہیں؛ سرکاری انتظامات اپنائیں اور اپنے مسئلے میں عالم سے پوچھیں۔','The Prophet ﷺ instructed Aishah to do what pilgrims do except Tawaf until purification. Wheelchair and cart arrangements must follow current mosque rules.','صحیح بخاری، کتاب الحیض و کتاب الحج؛ سرکاری وزارتِ حج رہنمائی'],
['Common mistakes and completion · عام غلطیاں اور تکمیل','Complete seven Tawaf circuits outside Hijr Isma‘il, then seven Sa‘i lengths beginning at Safa and ending at Marwah. Do not assign a separate prescribed dua to each circuit. Complete hair trimming before leaving Ihram.','حطیم سے باہر رہتے ہوئے طواف کے سات چکر مکمل کریں، پھر صفا سے شروع اور مروہ پر ختم ہونے والے سعی کے سات پھیرے کریں۔ ہر چکر کی الگ مقررہ دعا نہ بنائیں۔ احرام کھولنے سے پہلے بال کٹوانا مکمل کریں۔','If a circuit is missed, interrupted or uncertain, ask a qualified scholar before assuming the rite is complete.','قرآن 2:158؛ صحیح مسلم 1218']
],notes:'The details of some Tawaf and Sa‘i practices differ between recognised schools. Menstruation, illness, missed circuits, interruptions and accessibility needs require individual guidance from a qualified scholar.'}
};
const pilgrimageDuas=[
{title:'Talbiyah · تلبیہ',ar:'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',ur:'میں حاضر ہوں اے اللہ! میں حاضر ہوں۔ تیرا کوئی شریک نہیں، میں حاضر ہوں۔ بے شک تمام تعریف، نعمت اور بادشاہی تیرے ہی لیے ہے، تیرا کوئی شریک نہیں۔',en:'Here I am, O Allah, here I am. You have no partner; here I am. Surely all praise, blessings and dominion belong to You. You have no partner.',ref:'Sahih al-Bukhari 1549; Sahih Muslim 1184'},
{title:'Between the Yemeni Corner and Black Stone · رکن یمانی اور حجر اسود کے درمیان',ar:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',ur:'اے ہمارے رب! ہمیں دنیا میں بھلائی عطا فرما اور آخرت میں بھی بھلائی عطا فرما اور ہمیں آگ کے عذاب سے بچا۔',en:'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',ref:'Qur’an 2:201; reported in Sunan Abi Dawud 1892'},
{title:'Dhikr at Safa and Marwah · صفا و مروہ پر ذکر',ar:'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',ur:'اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں۔ بادشاہی اسی کی ہے، تعریف اسی کے لیے ہے اور وہ ہر چیز پر قادر ہے۔',en:'There is no god but Allah alone, with no partner. His is the dominion and His is all praise, and He has power over all things.',ref:'Sahih Muslim 1218 (Hadith of Jabir)'}
];
function hajjUmrahHTML(){
 let saved=[];try{saved=JSON.parse(localStorage.getItem('mishkat-pilgrimage-check-v1')||'[]')}catch{}
 const cards=Object.entries(pilgrimageCourses).map(([key,c])=>'<button type="button" class="pilgrimage-course-choice" data-pilgrimage-course="'+key+'"><b>'+c.title+'</b><small>'+ (key==='hajj'?'Hajj learning path · حج کا طریقہ':'Umrah learning path · عمرہ کا طریقہ')+'</small></button>').join('');
 const check=['Learn the rites and confirm Hajj type with a qualified guide','Know your Miqat and Ihram arrangements','Keep medicines, documents and emergency contacts ready','Follow official group movement and safety instructions','Ask a scholar promptly about missed or uncertain rites'];
 const checkHtml=check.map((x,i)=>'<label class="pilgrimage-check"><input type="checkbox" data-pilgrimage-check="'+i+'" '+(saved.includes(i)?'checked':'')+'><span>'+x+'</span></label>').join('');
 const duas=pilgrimageDuas.map((d,i)=>'<article class="pilgrimage-dua"><h4>'+d.title+'</h4><p class="pilgrimage-arabic" lang="ar" dir="rtl">'+d.ar+'</p><p lang="ur" dir="rtl">'+d.ur+'</p><p>'+d.en+'</p><small>Reference: '+d.ref+'</small><button type="button" data-pilgrimage-speak="'+i+'">🔊 Listen</button></article>').join('');
 return '<section class="learning-section pilgrimage-section"><div class="pilgrimage-hero"><span class="pilgrimage-kicker">MISHKAT AL-BAYAN · QURAN & AUTHENTIC SUNNAH</span><div class="pilgrimage-emblem" aria-hidden="true">🕋</div><h2>Hajj &amp; Umrah</h2><p class="pilgrimage-urdu" lang="ur" dir="rtl">حج اور عمرہ کی مکمل رہنمائی</p><p>Learn the rites in Arabic, Urdu and English, with Quran and authentic Hadith references. مناسک کو عربی، اردو اور انگریزی میں سیکھیں۔</p></div><div class="pilgrimage-course-picker">'+cards+'</div><div id="pilgrimageLessonArea" class="pilgrimage-lesson-area" aria-live="polite"></div><div id="pilgrimageVisualGuide" class="pilgrimage-panel pilgrimage-visual-guide"> <style> .pilgrimage-visual-guide .pv-intro{color:#526579;line-height:1.75}.pilgrimage-visual-guide .pv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}.pilgrimage-visual-guide .pv-card{background:#f4f8fb;border:1px solid #dce7ef;border-radius:15px;padding:14px}.pilgrimage-visual-guide .pv-card h4{margin:6px 0;color:#163650}.pilgrimage-visual-guide .pv-card p{line-height:1.65}.pilgrimage-visual-guide .pv-ar{font-size:1.35rem;text-align:right;line-height:1.9}.pilgrimage-visual-guide .pv-map{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:9px;margin:14px 0}.pilgrimage-visual-guide .pv-map button,.pilgrimage-visual-guide .pv-tabs button{border:1px solid #cbd9e5;border-radius:12px;background:#fff;padding:12px;color:#173b55;font-weight:700;cursor:pointer}.pilgrimage-visual-guide .pv-map button[aria-pressed=true],.pilgrimage-visual-guide .pv-tabs button[aria-pressed=true]{background:#123b59;color:white}.pilgrimage-visual-guide .pv-detail{background:#f7fafc;border-left:4px solid #c79b45;border-radius:10px;padding:15px;line-height:1.8}.pilgrimage-visual-guide .pv-diagram{width:100%;max-width:520px;display:block;margin:10px auto}.pilgrimage-visual-guide .pv-timeline{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px}.pilgrimage-visual-guide .pv-day{border-top:4px solid #c99c49;background:#f6f8fa;border-radius:10px;padding:12px}.pilgrimage-visual-guide .pv-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.pilgrimage-visual-guide [hidden]{display:none!important}@media(max-width:520px){.pilgrimage-visual-guide .pv-card{padding:11px}} </style> <span class="pilgrimage-kicker">VISUAL FIELD GUIDE · تصویری رہنمائی</span> <h3>Hajj & Umrah: complete visual guide · حج و عمرہ کی تصویری رہنمائی</h3> <p class="pv-intro">Explore each sacred stage, learn what to do, and review the sequence in Arabic, Urdu and English. یہ نقشہ تعلیمی خاکہ ہے، جغرافیائی نیویگیشن یا سرکاری راستہ نہیں۔ Follow your authorised Hajj group and current Saudi instructions.</p> <h3>Real places & ritual photographs · مقامات اور مناسک کی حقیقی تصاویر</h3><p class="pv-intro"><b>Official video lesson:</b> <a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=kTB0tlSZnqs">Hajj Rituals Step by Step — Saudi Ministry of Hajj & Umrah</a>. For Umrah preparation, also read the <a target="_blank" rel="noopener" href="https://haj.gov.sa/en/Awareness-Center/Awareness-Guides/Umrah-and-Visit-Guide">official Umrah & Visit Guide</a>.</p><p class="pv-intro">Images are from Wikimedia Commons. Use the credit links to view each file author and licence. Photos illustrate the places; follow the written ritual instructions and official group guidance.</p><div id="pilgrimagePhotoGallery" class="pv-photo-grid"> <figure class="pv-photo"><img loading="lazy" src="https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/The_Kaaba_in_Mecca%2C_Saudi_Arabia.jpg/960px-The_Kaaba_in_Mecca%2C_Saudi_Arabia.jpg" alt="Kaaba in Masjid al-Haram"><figcaption><b>Masjid al-Haram & Ka‘bah · مسجد الحرام</b><small><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:The_Kaaba_in_Mecca,_Saudi_Arabia.jpg">Photo: AishaAbdel · CC BY-SA 4.0</a></small></figcaption></figure> <figure class="pv-photo"><img loading="lazy" src="https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Haji_pilgrimage_mina_tent_city.jpg/1280px-Haji_pilgrimage_mina_tent_city.jpg" alt="Mina tent city"><figcaption><b>Mina · منیٰ</b><small><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Haji_pilgrimage_mina_tent_city.jpg">Photo: Seeley International · CC BY-SA 4.0</a></small></figcaption></figure> <figure class="pv-photo"><img loading="lazy" src="https://upload.wikimedia.org/wikipedia/commons/0/02/Arafat_pilgrims.jpg" alt="Pilgrims at Arafat"><figcaption><b>Arafat · عرفات</b><small><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Arafat_pilgrims.jpg">Photo: Karim Manji · CC BY-SA 4.0</a></small></figcaption></figure> <figure class="pv-photo"><img loading="lazy" src="https://upload.wikimedia.org/wikipedia/commons/b/bc/Muzdalifa_pilgrims_2006.jpg" alt="Pilgrims in Muzdalifah"><figcaption><b>Muzdalifah · مزدلفہ</b><small><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Muzdalifa_pilgrims_2006.jpg">Photo: hajj2006 · CC BY 2.0</a></small></figcaption></figure> <figure class="pv-photo"><img loading="lazy" src="https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Jamarat_Day_in_Mina_-_Flickr_-_Al_Jazeera_English.jpg/1280px-Jamarat_Day_in_Mina_-_Flickr_-_Al_Jazeera_English.jpg" alt="Jamarat ritual in Mina"><figcaption><b>Jamarat · جمرات</b><small><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Jamarat_Day_in_Mina_-_Flickr_-_Al_Jazeera_English.jpg">Photo: Al Jazeera English · CC BY-SA 2.0</a></small></figcaption></figure> <figure class="pv-photo"><img loading="lazy" src="https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Peace-Pakistan-Man-in-Ihram-Mecca.jpg/1280px-Peace-Pakistan-Man-in-Ihram-Mecca.jpg" alt="Pilgrim wearing Ihram"><figcaption><b>Ihram · احرام</b><small><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Peace-Pakistan-Man-in-Ihram-Mecca.jpg">Photo: RedMiNote · CC BY-SA 4.0</a></small></figcaption></figure> <figure class="pv-photo"><img loading="lazy" src="https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Tawaf_of_the_Kaaba.jpg/1280px-Tawaf_of_the_Kaaba.jpg" alt="Pilgrims performing Tawaf"><figcaption><b>Tawaf · طواف</b><small><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Tawaf_of_the_Kaaba.jpg">Photo: omar_chatriwala · CC BY 2.0</a></small></figcaption></figure> <figure class="pv-photo"><img loading="lazy" src="https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Sa%27yee.jpg/1280px-Sa%27yee.jpg" alt="Sa‘i walkway"><figcaption><b>Sa‘i · صفا و مروہ</b><small><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Sa%27yee.jpg">Photo: مانفی · CC BY-SA 4.0</a></small></figcaption></figure> </div><style>.pilgrimage-visual-guide .pv-photo-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:13px;margin:15px 0 24px}.pilgrimage-visual-guide .pv-photo{margin:0;overflow:hidden;border:1px solid #dce5eb;border-radius:14px;background:#fff}.pilgrimage-visual-guide .pv-photo img{display:block;width:100%;height:170px;object-fit:cover;background:#e8eef2}.pilgrimage-visual-guide .pv-photo figcaption{padding:11px;display:grid;gap:5px;line-height:1.45}.pilgrimage-visual-guide .pv-photo small{font-size:.78rem}.pilgrimage-visual-guide .pv-photo a{color:#17618a;text-decoration:underline}.pilgrimage-visual-guide .pv-step-photo{width:min(100%,430px);max-height:230px;object-fit:cover;border-radius:12px;display:block;margin:10px 0;border:1px solid #d9e2e9}</style><div class="pv-grid">  <article class="pv-card"><svg class="pv-diagram" viewBox="0 0 300 155" role="img" aria-label="Ihram clothing educational illustration"><rect x="94" y="10" width="112" height="135" rx="18" fill="#e9eef1" stroke="#9aabb7" stroke-width="2"/><path d="M110 22 L150 70 L190 22 L202 132 L98 132Z" fill="#fff" stroke="#c4cdd3" stroke-width="3"/><path d="M150 70 L150 132" stroke="#c4cdd3" stroke-width="3"/><path d="M102 102 Q150 118 198 102" fill="none" stroke="#c79b45" stroke-width="5"/><text x="150" y="151" text-anchor="middle" font-size="10" fill="#27465d">Two unstitched cloths (men)</text></svg><h4>1. Ihram · احرام</h4><p>نیت، تلبیہ اور احرام کی پابندیاں سیکھیں۔ Learn intention, Talbiyah and Ihram restrictions. مردوں کا لباس اور خواتین کا باپردہ عام لباس الگ الگ سمجھیں۔</p></article>  <article class="pv-card"><svg class="pv-diagram" viewBox="0 0 300 155" role="img" aria-label="Seven circuits around Kaaba diagram"><rect x="111" y="38" width="78" height="78" rx="4" fill="#202a32"/><rect x="111" y="38" width="78" height="13" fill="#c79b45"/><ellipse cx="150" cy="77" rx="117" ry="57" fill="none" stroke="#c79b45" stroke-width="4" stroke-dasharray="8 6"/><path d="M258 77 l-12 -7 v14z" fill="#c79b45"/><text x="150" y="82" fill="white" font-size="12" text-anchor="middle">KA‘BAH</text><text x="150" y="148" fill="#27465d" font-size="10" text-anchor="middle">7 circuits · counter-clockwise</text></svg><h4>2. Tawaf · طواف</h4><p>کعبہ کو بائیں جانب رکھ کر سات چکر۔ Seven circuits, beginning at the Black Stone line; do not push or harm others.</p></article>  <article class="pv-card"><svg class="pv-diagram" viewBox="0 0 300 155" role="img" aria-label="Safa and Marwah route diagram"><rect x="25" y="48" width="72" height="55" rx="25" fill="#dce9ef" stroke="#5d8198" stroke-width="2"/><rect x="203" y="48" width="72" height="55" rx="25" fill="#dce9ef" stroke="#5d8198" stroke-width="2"/><path d="M98 58 H201 M201 75 H98 M98 91 H201" stroke="#c79b45" stroke-width="3" fill="none"/><path d="M194 52 l10 6 -10 6 M105 69 l-10 6 10 6 M194 85 l10 6 -10 6" stroke="#c79b45" fill="none" stroke-width="2"/><text x="61" y="80" text-anchor="middle" font-size="12">SAFA</text><text x="239" y="80" text-anchor="middle" font-size="12">MARWA</text><text x="150" y="135" text-anchor="middle" font-size="10" fill="#27465d">7 lengths · start Safa, finish Marwah</text></svg><h4>3. Sa‘i · سعی</h4><p>صفا سے مروہ سات پھیرے، مروہ پر اختتام۔ Seven lengths: Safa to Marwah is one, return is two.</p></article> </div> <h3>Hajj locations & journey map · مقاماتِ حج</h3> <p class="pv-intro">Select a place to see its purpose and actions. یہ مقامات کا سادہ تعلیمی خاکہ ہے؛ فاصلے اور ترتیب راستے کے مطابق بدل سکتے ہیں۔</p> <div class="pv-map" role="group" aria-label="Hajj location selector"> <button type="button" data-hajj-place="haram" aria-pressed="true">🕋 Makkah · مکہ</button> <button type="button" data-hajj-place="mina" aria-pressed="false">⛺ Mina · منیٰ</button> <button type="button" data-hajj-place="arafat" aria-pressed="false">⛰ Arafat · عرفات</button> <button type="button" data-hajj-place="muzdalifah" aria-pressed="false">🌙 Muzdalifah · مزدلفہ</button> <button type="button" data-hajj-place="jamarat" aria-pressed="false">🪨 Jamarat · جمرات</button> </div> <div id="hajjPlaceDetail" class="pv-detail" aria-live="polite"><b>Makkah · مکہ مکرمہ</b><p>یہاں مسجد الحرام، طواف اور سعی ہیں۔ Here are Masjid al-Haram, Tawaf and Sa‘i. حج کے دنوں میں مناسک کی ترتیب اپنے حج کی قسم اور رہنمائی کے مطابق مکمل کریں۔</p></div> <h3>Hajj days: 8–13 Dhul-Hijjah · ایامِ حج</h3> <div class="pv-timeline">  <article class="pv-day"><b>8 Dhul-Hijjah · یوم الترویہ</b><p>منیٰ روانگی، وہاں ظہر، عصر، مغرب، عشاء اور فجر ادا کرنا؛ قصر کے احکام اہلِ علم سے سیکھیں۔</p><small>Move to Mina; prayers and preparation.</small></article>  <article class="pv-day"><b>9 Dhul-Hijjah · عرفہ</b><p>عرفات میں وقوف، دعا اور ذکر؛ غروب کے بعد مزدلفہ روانگی۔ وقوفِ عرفہ حج کا بنیادی رکن ہے۔</p><small>Stand at Arafat; depart after sunset.</small></article>  <article class="pv-day"><b>Night of 10 · مزدلفہ</b><p>مزدلفہ میں قیام، نمازیں، ذکر اور رمی کے لیے کنکریاں جمع کرنا؛ کمزور افراد کے لیے رخصت کی تفصیل مختلف ہے۔</p><small>Stay at Muzdalifah according to your group plan.</small></article>  <article class="pv-day"><b>10 Dhul-Hijjah · یوم النحر</b><p>جمرۂ عقبہ کی رمی، قربانی (جہاں لازم ہو)، حلق/قصر اور طوافِ افاضہ؛ ترتیب میں فقہی تفصیل اور رخصتیں ہیں۔</p><small>Rami, sacrifice where required, hair, Tawaf al-Ifadah.</small></article>  <article class="pv-day"><b>11–12 Dhul-Hijjah · ایامِ تشریق</b><p>منیٰ میں قیام اور تینوں جمرات کی رمی، ہر ایک کو سات کنکریاں؛ زوال کے بعد رمی کے اوقات اور ہجوم کی ہدایات پر عمل۔</p><small>Stay in Mina and stone all three Jamarat.</small></article>  <article class="pv-day"><b>13 Dhul-Hijjah · اختیاری تاخیر</b><p>جو 12 کو روانہ نہ ہو وہ 13 کو رمی مکمل کرے؛ پھر مکہ واپسی۔ رخصتی سے پہلے طوافِ وداع کے احکام معلوم کریں۔</p><small>Complete the final stoning if staying, then depart.</small></article> </div> <h3>Choose your Hajj type · حج کی قسم</h3> <div class="pv-tabs"> <button type="button" data-hajj-type="tamattu" aria-pressed="true">Tamattu · تمتع</button> <button type="button" data-hajj-type="qiran" aria-pressed="false">Qiran · قران</button> <button type="button" data-hajj-type="ifrad" aria-pressed="false">Ifrad · افراد</button> </div> <div id="hajjTypeDetail" class="pv-detail" aria-live="polite"><b>Tamattu · حجِ تمتع</b><p>عمرہ کر کے احرام کھولیں، پھر حج کے دنوں میں نیا احرام باندھیں۔ Perform Umrah, exit Ihram, then enter Ihram again for Hajj. Hady is generally required for those performing Tamattu, subject to the applicable rulings.</p></div> <article class="pv-card"><h4>Important women’s guidance · خواتین کے خصوصی مسائل</h4><p>حیض یا نفاس کی حالت میں طواف نہ کریں؛ پاکی کے بعد طواف کریں۔ سعی کے لیے طہارت کی شرط میں فقہی تفصیل ہے۔ حیض کی وجہ سے روانگی سے پہلے طوافِ وداع ساقط ہونے کی صحیح حدیث موجود ہے۔ اپنے گروپ عالمہ/عالم سے فوری رہنمائی لیں۔</p><p>Menstruating pilgrims do not perform Tawaf until purified; details about Sa‘i and departure rulings should be discussed with a qualified scholar. The farewell Tawaf has a specific exemption reported in authentic hadith.</p></article> <p class="pv-intro"><b>Evidence:</b> Qur’an 2:125, 2:158, 2:196–203; 3:97; 22:27–29. The Prophet’s Hajj is described in Sahih Muslim 1218 (Jabir’s narration). These are educational summaries; detailed rulings can vary by madhhab and circumstance.</p> </div><article class="pilgrimage-panel"><div class="pilgrimage-panel-heading"><div><span class="pilgrimage-kicker">AUTHENTIC SUPPLICATIONS</span><h3>Du‘as & Adhkar · دعائیں اور اذکار</h3></div></div>'+duas+'</article><article class="pilgrimage-panel"><span class="pilgrimage-kicker">PREPARATION</span><h3>Travel readiness checklist · سفر کی تیاری</h3><p>Tick items as you prepare. Your checklist is saved only in this browser on this device.</p><div class="pilgrimage-checklist">'+checkHtml+'</div><p id="pilgrimageCheckStatus" aria-live="polite">'+saved.length+' / '+check.length+' completed</p></article><article class="pilgrimage-panel"><h3>Sources and important guidance · مصادر اور ضروری رہنمائی</h3><ul><li>Qur’an: Al-Baqarah 2:125, 2:158, 2:196–203; Aal ‘Imran 3:97; Al-Hajj 22:27–29.</li><li>Sahih Muslim 1218: the detailed narration of Jabir (may Allah be pleased with him) describing the Prophet’s Hajj.</li><li>Sahih al-Bukhari 1549 and Sahih Muslim 1184: Talbiyah.</li><li>Sahih al-Bukhari 1727 and Sahih Muslim 1301: shaving and shortening hair.</li></ul><p>Where scholars differ, the course flags the issue rather than presenting one view as unanimous. Examples include ritual purity for Tawaf, details of Sa‘i, timing and order of Rami, and concessions for menstruating, elderly, ill or disabled pilgrims. The recognised schools have detailed rulings; this app does not issue personal fatwas. Ask a qualified scholar who knows your madhhab and circumstances, and follow current Saudi instructions and your authorised group leader. Official resources: <a target="_blank" rel="noopener" href="https://haj.gov.sa/en/Awareness-Center/Awareness-Guides">Saudi Ministry of Hajj & Umrah Guides</a> · <a target="_blank" rel="noopener" href="https://hajj.nusuk.sa/nusuk/hajj-rituals">Nusuk Hajj Rituals</a> · <a target="_blank" rel="noopener" href="https://atlas.balady.gov.sa/en/mapping-hajj/">Balady Hajj Atlas</a>.</p><p lang="ur" dir="rtl">فقہی اختلاف والے مسائل کو واضح کیا جائے گا۔ یہ عمومی تعلیمی رہنمائی ہے، ذاتی فتویٰ یا سرکاری حج ہدایات کا متبادل نہیں۔</p></article></section>';
}
function bindPilgrimage(){
 const stepPhotos={
 hajj:[
 ['Ihram garments','https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Peace-Pakistan-Man-in-Ihram-Mecca.jpg/1280px-Peace-Pakistan-Man-in-Ihram-Mecca.jpg','https://commons.wikimedia.org/wiki/File:Peace-Pakistan-Man-in-Ihram-Mecca.jpg'],
 ['Mina tents','https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Haji_pilgrimage_mina_tent_city.jpg/1280px-Haji_pilgrimage_mina_tent_city.jpg','https://commons.wikimedia.org/wiki/File:Haji_pilgrimage_mina_tent_city.jpg'],
 ['Arafat pilgrims','https://upload.wikimedia.org/wikipedia/commons/0/02/Arafat_pilgrims.jpg','https://commons.wikimedia.org/wiki/File:Arafat_pilgrims.jpg'],
 ['Muzdalifah','https://upload.wikimedia.org/wikipedia/commons/b/bc/Muzdalifa_pilgrims_2006.jpg','https://commons.wikimedia.org/wiki/File:Muzdalifa_pilgrims_2006.jpg'],
 ['Jamarat','https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Jamarat_Day_in_Mina_-_Flickr_-_Al_Jazeera_English.jpg/1280px-Jamarat_Day_in_Mina_-_Flickr_-_Al_Jazeera_English.jpg','https://commons.wikimedia.org/wiki/File:Jamarat_Day_in_Mina_-_Flickr_-_Al_Jazeera_English.jpg'],
 ['Mina tents','https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Haji_pilgrimage_mina_tent_city.jpg/1280px-Haji_pilgrimage_mina_tent_city.jpg','https://commons.wikimedia.org/wiki/File:Haji_pilgrimage_mina_tent_city.jpg'],
 ['Tawaf','https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Tawaf_of_the_Kaaba.jpg/1280px-Tawaf_of_the_Kaaba.jpg','https://commons.wikimedia.org/wiki/File:Tawaf_of_the_Kaaba.jpg'],
 ['Jamarat','https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Jamarat_Day_in_Mina_-_Flickr_-_Al_Jazeera_English.jpg/1280px-Jamarat_Day_in_Mina_-_Flickr_-_Al_Jazeera_English.jpg','https://commons.wikimedia.org/wiki/File:Jamarat_Day_in_Mina_-_Flickr_-_Al_Jazeera_English.jpg']
 ,['Mina tents','https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Haji_pilgrimage_mina_tent_city.jpg/1280px-Haji_pilgrimage_mina_tent_city.jpg','https://commons.wikimedia.org/wiki/File:Haji_pilgrimage_mina_tent_city.jpg'],
 ['Jamarat','https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Jamarat_Day_in_Mina_-_Flickr_-_Al_Jazeera_English.jpg/1280px-Jamarat_Day_in_Mina_-_Flickr_-_Al_Jazeera_English.jpg','https://commons.wikimedia.org/wiki/File:Jamarat_Day_in_Mina_-_Flickr_-_Al_Jazeera_English.jpg'],
 ['Tawaf','https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Tawaf_of_the_Kaaba.jpg/1280px-Tawaf_of_the_Kaaba.jpg','https://commons.wikimedia.org/wiki/File:Tawaf_of_the_Kaaba.jpg'] 
 ],
 umrah:[
 ['Ihram','https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Peace-Pakistan-Man-in-Ihram-Mecca.jpg/1280px-Peace-Pakistan-Man-in-Ihram-Mecca.jpg','https://commons.wikimedia.org/wiki/File:Peace-Pakistan-Man-in-Ihram-Mecca.jpg'],
 ['Ihram','https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Peace-Pakistan-Man-in-Ihram-Mecca.jpg/1280px-Peace-Pakistan-Man-in-Ihram-Mecca.jpg','https://commons.wikimedia.org/wiki/File:Peace-Pakistan-Man-in-Ihram-Mecca.jpg'],
 ['Masjid al-Haram','https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/The_Kaaba_in_Mecca%2C_Saudi_Arabia.jpg/960px-The_Kaaba_in_Mecca%2C_Saudi_Arabia.jpg','https://commons.wikimedia.org/wiki/File:The_Kaaba_in_Mecca,_Saudi_Arabia.jpg'],
 ['Tawaf','https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Tawaf_of_the_Kaaba.jpg/1280px-Tawaf_of_the_Kaaba.jpg','https://commons.wikimedia.org/wiki/File:Tawaf_of_the_Kaaba.jpg'],
 ['Ka‘bah','https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/The_Kaaba_in_Mecca%2C_Saudi_Arabia.jpg/960px-The_Kaaba_in_Mecca%2C_Saudi_Arabia.jpg','https://commons.wikimedia.org/wiki/File:The_Kaaba_in_Mecca,_Saudi_Arabia.jpg'],
 ['Sa‘i','https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Sa%27yee.jpg/1280px-Sa%27yee.jpg','https://commons.wikimedia.org/wiki/File:Sa%27yee.jpg'],
 ['Sa‘i','https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Sa%27yee.jpg/1280px-Sa%27yee.jpg','https://commons.wikimedia.org/wiki/File:Sa%27yee.jpg']
 ,['Ihram restrictions','https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Peace-Pakistan-Man-in-Ihram-Mecca.jpg/1280px-Peace-Pakistan-Man-in-Ihram-Mecca.jpg','https://commons.wikimedia.org/wiki/File:Peace-Pakistan-Man-in-Ihram-Mecca.jpg'],
 ['Sa‘i accessibility','https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Sa%27yee.jpg/1280px-Sa%27yee.jpg','https://commons.wikimedia.org/wiki/File:Sa%27yee.jpg'],
 ['Masjid al-Haram','https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/The_Kaaba_in_Mecca%2C_Saudi_Arabia.jpg/960px-The_Kaaba_in_Mecca,_Saudi_Arabia.jpg','https://commons.wikimedia.org/wiki/File:The_Kaaba_in_Mecca,_Saudi_Arabia.jpg']
 ]};
 const placeInfo={
  haram:['Makkah · مکہ مکرمہ','یہاں مسجد الحرام، خانہ کعبہ، طواف اور صفا مروہ کی سعی ہیں۔ Here are the Sacred Mosque, Ka‘bah, Tawaf and Sa‘i. Ihram/miqat rules depend on the pilgrim’s route and Hajj type.'],
  mina:['Mina · منیٰ','8 ذوالحجہ کو منیٰ جانا، عرفات سے واپسی پر ایامِ تشریق میں قیام، اور 11–13 ذوالحجہ میں جمرات کی رمی۔ Stay in Mina during the prescribed days and follow official group movement.'],
  arafat:['Arafat · عرفات','9 ذوالحجہ کو وقوفِ عرفہ حج کا بنیادی رکن ہے۔ دعا، ذکر اور توبہ میں وقت گزاریں؛ جبلِ رحمت پر چڑھنا حج کی شرط نہیں۔ Standing at Arafat is the central pillar; climbing the hill is not required.'],
  muzdalifah:['Muzdalifah · مزدلفہ','9 ذوالحجہ کے غروب کے بعد یہاں روانگی، مغرب و عشاء جمع کرنا (تفصیلات فقہی ہیں)، رات/قیام اور رمی کی کنکریاں۔ Travel with your group; exemptions exist for some vulnerable pilgrims.'],
  jamarat:['Jamarat · جمرات','10 ذوالحجہ کو جمرۂ عقبہ، پھر 11–13 کو تینوں جمرات کی رمی مقررہ ترتیب سے۔ ہر جمرہ کو سات کنکریاں؛ کنکریاں پھینکتے ہوئے ہجوم میں دھکم پیل نہ کریں۔ Follow current official time slots and safety barriers.']
 };
 const typeInfo={
  tamattu:['Tamattu · حجِ تمتع','پہلے عمرہ ادا کریں، حلق/قصر کے بعد احرام کھول دیں؛ پھر 8 ذوالحجہ یا مقررہ وقت پر حج کا نیا احرام باندھیں۔ Perform Umrah first, exit Ihram, then enter Ihram anew for Hajj. Hady is generally due, with details and exceptions to be checked with a scholar.'],
  qiran:['Qiran · حجِ قران','عمرہ اور حج دونوں کی نیت ایک احرام میں؛ مناسکِ حج مکمل ہونے تک احرام برقرار رہتا ہے۔ Combine Umrah and Hajj in one Ihram; Hady is generally due.'],
  ifrad:['Ifrad · حجِ افراد','صرف حج کی نیت سے احرام؛ اس کے ساتھ عمرہ شامل نہیں۔ Enter Ihram for Hajj alone. Hady is not obligatory solely because of Ifrad, though voluntary sacrifice is allowed.']
 };
 document.querySelectorAll('[data-hajj-place]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-hajj-place]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const d=placeInfo[b.dataset.hajjPlace],box=document.getElementById('hajjPlaceDetail');if(box&&d)box.innerHTML='<b>'+d[0]+'</b><p>'+d[1]+'</p>';}));
 document.querySelectorAll('[data-hajj-type]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-hajj-type]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const d=typeInfo[b.dataset.hajjType],box=document.getElementById('hajjTypeDetail');if(box&&d)box.innerHTML='<b>'+d[0]+'</b><p>'+d[1]+'</p>';}));
 const area=document.getElementById('pilgrimageLessonArea');
 const renderCourse=key=>{const c=pilgrimageCourses[key];if(!c||!area)return;area.innerHTML='<article class="pilgrimage-panel"><span class="pilgrimage-kicker">STEP-BY-STEP COURSE</span><h3>'+c.title+'</h3><p>'+c.intro+'</p><div class="pilgrimage-steps">'+c.steps.map((x,i)=>'<details class="pilgrimage-step" '+(i===0?'open':'')+'><summary><span>'+(i+1)+'. '+x[0]+'</span><span class="pilgrimage-step-mark">+</span></summary><div class="pilgrimage-step-content"><img class="pv-step-photo" loading="lazy" alt="'+(stepPhotos[key]?.[i]?.[0]||'Hajj or Umrah ritual')+'" src="'+(stepPhotos[key]?.[i]?.[1]||'')+'"><small><a target="_blank" rel="noopener" href="'+(stepPhotos[key]?.[i]?.[2]||'https://commons.wikimedia.org/wiki/Category:Hajj')+'">Photo source & licence</a></small><p>'+x[1]+'</p><p lang="ur" dir="rtl">'+x[2]+'</p><p class="pilgrimage-english">'+x[3]+'</p><small>Source / حوالہ: '+x[4]+'</small></div></details>').join('')+'</div><div class="pilgrimage-caution"><b>Fiqh note · فقہی وضاحت</b><p>'+c.notes+'</p></div></article>';area.scrollIntoView({behavior:'smooth',block:'start'});};
 document.querySelectorAll('[data-pilgrimage-course]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-pilgrimage-course]').forEach(x=>x.classList.toggle('active',x===b));renderCourse(b.dataset.pilgrimageCourse)}));
 document.querySelector('[data-pilgrimage-course="hajj"]')?.click();
 document.querySelectorAll('[data-pilgrimage-check]').forEach(x=>x.addEventListener('change',()=>{const vals=[...document.querySelectorAll('[data-pilgrimage-check]:checked')].map(y=>Number(y.dataset.pilgrimageCheck));localStorage.setItem('mishkat-pilgrimage-check-v1',JSON.stringify(vals));document.getElementById('pilgrimageCheckStatus').textContent=vals.length+' / 5 completed'}));
 document.querySelectorAll('[data-pilgrimage-speak]').forEach(b=>b.addEventListener('click',()=>{const d=pilgrimageDuas[Number(b.dataset.pilgrimageSpeak)];if(!('speechSynthesis'in window)){alert('Audio speech is not supported by this browser.');return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(d.ar);u.lang='ar-SA';u.rate=.82;speechSynthesis.speak(u)}));
}
function showTab(tab){if(tab==='ramadan'){location.href='../ramadan-app/index.html';return}document.body.classList.toggle('lml-home-screen',tab==='home');$('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));document.querySelector('.tabs')?.classList.remove('menu-open');document.getElementById('appMenuToggle')?.setAttribute('aria-expanded','false');let v=$('#view');const sections={
home:()=>`<section class="albayan-home"><div class="albayan-home-intro"><span class="albayan-kicker">HAROON IBN RASHEED ONLINE QURAN ACADEMY</span><h2>Mishkat Al-Bayan</h2><p class="albayan-subtitle">Quran &amp; Islamic Learning</p><p class="albayan-tagline">Learn · Understand · Practice</p><p class="albayan-description">A dedicated space for Quran reading, Tafseer and meaningful Islamic learning for every age.</p></div><div class="albayan-home-grid"><button class="albayan-home-card" data-tab="mushaf"><span class="albayan-icon">۞</span><b>Quran</b><small>Choose from all 30 Juz</small></button><button class="albayan-home-card" data-tab="quran"><span class="albayan-icon">۞</span><b>Quran Reading</b><small>Read the Arabic Quran text</small></button><button class="albayan-home-card" data-tab="hifz"><span class="albayan-icon">حفظ</span><b>Hifz Tracker</b><small>Manage memorized Ayat and revision</small></button><button class="albayan-home-card" data-tab="tafsir"><span class="albayan-icon">ت</span><b>Tafseer</b><small>Study meanings with source-based explanations</small></button><button class="albayan-home-card" data-tab="translation"><span class="albayan-icon">تر</span><b>Quran Translation</b><small>Read the Arabic with a selected translation</small></button><button class="albayan-home-card" data-tab="wordbyword"><span class="albayan-icon">ك</span><b>Word by Word</b><small>Study Quran vocabulary separately</small></button><button class="albayan-home-card" data-tab="hadith"><span class="albayan-icon">حديث</span><b>Sahih al-Bukhari</b><small>Open the Hadith collection</small></button><button class="albayan-home-card" data-tab="tajweed"><span class="albayan-icon">تجويد</span><b>Tajweed Course</b><small>Learn recitation rules step by step</small></button><button class="albayan-home-card" data-tab="duas"><span class="albayan-icon">﷽</span><b>Duas</b><small>Explore existing supplications</small></button><button class="albayan-home-card" data-tab="prayer"><span class="albayan-icon">☾</span><b>Salah</b><small>Prayer learning and guidance</small></button><button class="albayan-home-card" data-tab="manners"><span class="albayan-icon">◇</span><b>Adab</b><small>Islamic manners and character</small></button><button class="albayan-home-card" data-tab="ramadan"><span class="albayan-icon">☪</span><b>Ramadan</b><small>Learning and good deeds</small></button></div><div class="albayan-secondary"><b>Additional Learning</b><p>Stories, learning games, bedtime and rewards remain available in the additional learning area.</p><button onclick="window.LML.tab('more')">Explore Additional Learning</button></div></section>`,
myquran:myQuranHTML,hifz:hifzHTML,goals:goalsHTML,more:()=>`<section class="albayan-more"><h2>Additional Learning</h2><p>These existing activities are retained as secondary learning resources.</p><div class="cards"><article class="card"><h3>Stories</h3><p>Existing Islamic story activities.</p><button onclick="window.LML.tab('stories')">Open Stories</button></article><article class="card"><h3>Learning Games</h3><p>Existing practice games and activities.</p><button onclick="window.LML.tab('games')">Open Games</button></article><article class="card"><h3>Bedtime</h3><p>Existing bedtime reminders and timer.</p><button onclick="window.LML.tab('bedtime')">Open Bedtime</button></article><article class="card"><h3>Rewards</h3><p>Existing local learning progress and rewards.</p><button onclick="window.LML.tab('rewards')">Open Rewards</button></article></div></section>`,
stories:storyHTML,quran:quranHTML,mushaf:mushafHTML,tafsir:quranHTML,translation:quranHTML,wordbyword:quranHTML,hadith:hadithHTML,tajweed:tajweedHTML,games:gamesHTML,duas:duasHTML,prayer:prayerHTML,hajjumrah:hajjUmrahHTML,manners:mannersHTML,ramadan:ramadanHTML,bedtime:bedHTML,rewards:rewardsHTML};
try{const renderer=sections[tab]||sections.home;v.innerHTML=typeof renderer==='function'?renderer():renderer;bindTab(tab);if(!['quran','translation','wordbyword','tafsir'].includes(tab))attachPageSettings(tab);if(tab==='ramadan')window.RamadanWorld?.mount?.()}catch(error){console.error('[Mishkat Al-Bayan] Section could not render:',tab,error);v.innerHTML=`<section class="card albayan-load-error"><h2>Learning section could not load</h2><p>Please refresh the page. If the issue continues, contact the academy administrator.</p><button type="button" onclick="window.LML.tab('home')">Return to Home</button></section>`}}


function myQuranHTML(){
 let saved=[];try{saved=JSON.parse(localStorage.getItem('lml-quran-bookmarks-v1')||'[]')}catch{}
 const recent=localStorage.getItem('lml-quran-progress-v1')||'1:1';
 const notes=localStorage.getItem('mishkat-personal-notes-v1')||'';
 return `<section class="my-quran-page"><div class="section-heading"><span class="mushaf-kicker">MY QURAN</span><h2>My Quran</h2><p>Your saved reading positions and personal reflections stay on this device.</p></div><div class="cards"><article class="card"><h3>🔖 Saved Ayat</h3><p>${saved.length} saved verse(s)</p><div>${saved.length?saved.map(k=>`<button type="button" onclick="window.LML.openVerse('${k}')">${k}</button>`).join(' '):'No saved verses yet. Use Bookmark in the reader.'}</div></article><article class="card"><h3>🕘 Recent Reading</h3><p>Last position: ${recent}</p><button type="button" onclick="window.LML.tab('quran');setTimeout(()=>window.QuranLibrary?.continueReading?.(),100)">Continue Reading</button></article></div><article class="card"><h3>📝 Notes & Reflections</h3><textarea id="myQuranNotes" rows="6" placeholder="Write your personal reflection or study notes…">${escHTML(notes)}</textarea><button type="button" id="saveMyQuranNotes">Save Notes</button><span id="notesSavedStatus" role="status"></span></article><article class="card"><h3>📚 Reading Bookmarks</h3><p>Save several reading positions using your browser's bookmarks or save the current position from the Quran reader.</p><p>Collections are not yet available in this version.</p></article></section>`;
}
function hifzHTML(){
 let saved=[];try{saved=JSON.parse(localStorage.getItem('lml-quran-memorized-v1')||'[]')}catch{}
 const valid=saved.filter(k=>/^\d{1,3}:\d{1,3}$/.test(k)).map(k=>{const z=k.split(':').map(Number),m=window.LML_QURAN?.surahs?.[z[0]-1];return m&&z[1]>=1&&z[1]<=m.ayahs?{key:k,surah:z[0],ayah:z[1],name:m.name}:null}).filter(Boolean);
 let p={items:[],logs:[],target:5};try{p={...p,...JSON.parse(localStorage.getItem('mishkat-hifz-planner-v1')||'{}')}}catch{}
 const today=new Date().toISOString().slice(0,10),done=p.logs.filter(x=>x.date===today).reduce((n,x)=>n+x.count,0),pct=Math.min(100,Math.round(valid.length/6236*100));
 const opts=(window.LML_QURAN?.surahs||[]).map(x=>'<option value="'+x.number+'">'+x.number+'. '+escHTML(x.name)+'</option>').join('');
 const rows=valid.map(v=>'<article class="card"><b>'+escHTML(v.name)+' · Ayah '+v.ayah+'</b><p>Quran '+v.key+'</p><button type="button" data-hifz-open="'+v.key+'">Open Ayah</button><button type="button" data-hifz-remove="'+v.key+'">Unmark</button></article>').join('')||'<article class="card">No memorised Ayat marked yet.</article>';
 const tasks=p.items.map((x,i)=>'<article class="card hifz-plan-row"><div><b>'+escHTML(x.type)+' · '+escHTML(x.surahName)+'</b><p>Ayat '+x.from+'–'+x.to+'</p><small>'+escHTML(x.date||'')+' · '+(x.done?'Completed':'Pending')+'</small></div><button type="button" data-plan-done="'+i+'">'+(x.done?'Undo':'Mark done today')+'</button><button type="button" data-plan-delete="'+i+'">Remove</button></article>').join('')||'<article class="card">No revision plan added.</article>';
 return '<section class="my-quran-page hifz-page"><div class="section-heading"><span class="mushaf-kicker">HIFZ MANAGEMENT</span><h2>Quran Memorisation & Revision</h2><p>Separate Hifz system. Quran Reading remains Arabic-only and unchanged.</p></div><div id="hifzQuranApp"></div>'+
 '<article class="card"><h3>Today’s Hifz dashboard</h3><p>Daily target: <b>'+p.target+'</b> Ayat · Logged today: <b>'+done+'</b> · Memorised: <b>'+valid.length+'/6,236 ('+pct+'%)</b></p><label>Daily target (Ayat) <input id="hifzDailyTarget" type="number" min="1" max="200" value="'+p.target+'"></label><button type="button" id="saveHifzTarget">Save target</button><span id="hifzTargetStatus"></span></article>'+
 '<article class="card"><h3>Add memorised Ayah</h3><div class="hifz-add-controls"><label>Surah<select id="hifzSurah"><option value="">Choose Surah</option>'+opts+'</select></label><label>Ayah number<input id="hifzAyah" type="number" min="1" value="1"></label><button type="button" id="hifzAddAyah">Add to Hifz</button></div><p id="hifzAddStatus"></p></article>'+
 '<article class="card"><h3>Create Sabaq · Sabqi · Manzil plan</h3><div class="hifz-add-controls"><label>Plan type<select id="hifzPlanType"><option>Sabaq</option><option>Sabqi</option><option>Manzil</option></select></label><label>Surah<select id="hifzPlanSurah"><option value="">Choose Surah</option>'+opts+'</select></label><label>From Ayah<input id="hifzPlanFrom" type="number" min="1" value="1"></label><label>To Ayah<input id="hifzPlanTo" type="number" min="1" value="5"></label><label>Date<input id="hifzPlanDate" type="date" value="'+today+'"></label><button type="button" id="addHifzPlan">Add range</button></div><p id="hifzPlanStatus"></p><small>Sabaq = new lesson · Sabqi = recent revision · Manzil = longer-term revision.</small></article>'+
 '<div class="section-heading"><h3>My revision plan</h3></div><div class="cards">'+tasks+'</div>'+
 '<article class="card"><h3>Daily revision log</h3><div class="hifz-add-controls"><label>Completed Ayat<input id="hifzLogCount" type="number" min="1" max="6236" value="5"></label><label>Session type<select id="hifzLogType"><option>Sabaq</option><option>Sabqi</option><option>Manzil</option></select></label><button type="button" id="saveHifzLog">Save session</button></div><ul>'+p.logs.slice(-7).reverse().map(x=>'<li>'+escHTML(x.date)+' · '+escHTML(x.type)+' · '+x.count+' Ayat</li>').join('')+'</ul></article>'+
 '<article class="card"><h3>Teacher verification</h3><p><b>Not connected.</b> No teacher account has verified these records. Data stays on this device; cloud sync is not enabled.</p></article><div class="section-heading"><h3>My memorised Ayat</h3></div><div class="cards">'+rows+'</div></section>';
}
function goalsHTML(){
 const target=Math.max(1,+(localStorage.getItem('mishkat-daily-goal-v1')||'20'));
 const pos=localStorage.getItem('lml-quran-progress-v1')||'1:1';
 return `<section class="my-quran-page"><div class="section-heading"><span class="mushaf-kicker">CONSISTENT RECITATION</span><h2>Reading Goals</h2><p>Set a daily ayah target and keep your last reading position.</p></div><article class="card"><label>Daily target (Ayat) <input id="dailyAyahGoal" type="number" min="1" max="500" value="${target}"></label><button type="button" id="saveDailyGoal">Save Goal</button><p id="goalSaved"></p><h3>Last reading position</h3><p>${pos}</p><button type="button" onclick="window.LML.tab('quran')">Open Quran Reader</button><p>Daily completion is not automatically inferred from opening a verse; accurate per-day reading analytics will require explicit reading-session tracking.</p></article><article class="card"><h3>Quran in a Year</h3><p>Annual plan: 365-day reading schedule (standard 604-page Mushaf divided into daily portions). Follow the daily target above and mark completion in your own reading log.</p><p>Automated completion tracking is not enabled yet.</p></article></section>`;
}
function escHTML(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

function gamesHTML(){return `<section class="albayan-games"><div class="section-heading"><span class="mushaf-kicker">PRACTICE & PLAY</span><h2>Arabic Learning Games</h2><p>Practice Arabic letters through short, friendly activities.</p></div><div class="cards"><article class="card"><h3>🔤 Find the Letter</h3><p>Look at the letter and choose the matching answer.</p><button type="button" onclick="window.LML.game('letter')">Start letter game</button></article><article class="card"><h3>📖 Letter Recognition</h3><p>Choose the Arabic letter Alif.</p><button type="button" onclick="window.LML.game('name')">Start recognition</button></article><article class="card"><h3>🧠 Memory Pairs</h3><p>Find matching Arabic letter pairs.</p><button type="button" onclick="window.LML.game('memory')">Start memory game</button></article></div><div id="gameArea" class="game-area" aria-live="polite"></div></section>`}
function duasHTML(){return `<section class="mishkat-duas"><div class="md-empty">دعاؤں کا مجموعہ لوڈ ہو رہا ہے…</div></section>`}

function storyHTML(){return `<h2>Islamic Story World</h2><p>Quranic accounts are presented in simple educational summaries. No Prophet is depicted. Narration uses licensed audio when added by the academy; browser speech is the fallback.</p><div class="cards">${stories.map((s,i)=>`<article class="card"><div style="font-size:34px">${s.icon}</div><h3>${s.title}</h3><p>${s.desc}</p><small>Quran reference: ${s.ref}</small><p><button onclick="window.LML.story(${i})">Open story</button></p></article>`).join('')}</div><div id="storyDetail"></div>`}
const stories=[
{title:'Prophet Nuh (AS)',icon:'⛵',ref:'Surah Hud 11:25–49; Surah Nuh 71:1–28',desc:'A lesson in patience and trust.',en:'Allah sent Prophet Nuh (peace be upon him) to call his people to worship Allah alone. He continued to teach them with patience for many years. The Quran tells us about the great flood and the Ark. This account reminds us to keep doing what is right and to trust Allah.',ur:'اللہ تعالیٰ نے حضرت نوح علیہ السلام کو اپنی قوم کی طرف بھیجا تاکہ وہ لوگوں کو صرف اللہ کی عبادت کی دعوت دیں۔ آپ نے بہت صبر کے ساتھ طویل عرصے تک اپنی قوم کو سمجھایا۔ قرآن مجید میں کشتی اور طوفان کا واقعہ بیان ہوا ہے۔ اس واقعے سے ہمیں صبر اور اللہ پر بھروسہ کرنے کا سبق ملتا ہے۔',lesson:'Be patient, keep doing good and trust Allah.',quiz:['Who called his people to worship Allah?','What quality did Nuh (AS) show?','What does this story teach us?'],answers:[0,1,2],opts:[['Prophet Nuh (AS)','A king','A merchant'],['Patience','Pride','Anger'],['Patience and trust','Making fun','Giving up']]},
{title:'Prophet Ibrahim (AS)',icon:'🌟',ref:'Surah Al-Anbiya 21:51–70; Surah As-Saffat 37:83–113',desc:'Courage, faith and devotion.',en:'The Quran describes Prophet Ibrahim (peace be upon him) as a person of firm faith who called his people away from idols and toward worship of Allah alone. Allah protected him. His life teaches us courage, sincere faith and obedience to Allah.',ur:'قرآن مجید حضرت ابراہیم علیہ السلام کے مضبوط ایمان کا ذکر کرتا ہے۔ آپ نے اپنی قوم کو بتوں کی عبادت چھوڑ کر ایک اللہ کی عبادت کی دعوت دی۔ اللہ تعالیٰ نے آپ کی حفاظت فرمائی۔ ہمیں اس واقعے سے ایمان، ہمت اور اللہ کی اطاعت کا سبق ملتا ہے۔',lesson:'Have courage to do what is right.',quiz:['What did Ibrahim (AS) call people toward?','Who protected him?','What lesson do we learn?'],answers:[0,1,2],opts:[['Worship of Allah alone','Worship of idols','Worship of stars'],['Allah','A ruler','A soldier'],['Faith and courage','Dishonesty','Wastefulness']]},
{title:'Prophet Musa (AS)',icon:'🌊',ref:'Surah Al-Qasas 28:3–46; Surah Taha 20:9–98',desc:'Trust in Allah through difficulty.',en:'The Quran tells how Allah sent Prophet Musa (peace be upon him) to Pharaoh with clear signs. Allah supported Musa and saved the believers. This account teaches us that Allah is powerful and that we should stand for truth with patience.',ur:'قرآن مجید میں بیان ہے کہ اللہ تعالیٰ نے حضرت موسیٰ علیہ السلام کو روشن نشانیاں دے کر فرعون کی طرف بھیجا۔ اللہ نے حضرت موسیٰ علیہ السلام کی مدد فرمائی اور ایمان والوں کو نجات دی۔ اس واقعے سے حق پر قائم رہنے اور صبر کرنے کا سبق ملتا ہے۔',lesson:'Stand with truth and ask Allah for help.',quiz:['Who was Musa (AS) sent to?','Who gives help?','What should we stand with?'],answers:[0,1,2],opts:[['Pharaoh','A farmer','A sailor'],['Allah','An idol','A star'],['Truth','Lies','Cruelty']]},
{title:'Prophet Yusuf (AS)',icon:'🌙',ref:'Surah Yusuf 12:1–111',desc:'Patience, forgiveness and trust.',en:'Surah Yusuf tells the story of Prophet Yusuf (peace be upon him), including difficult trials, patience, and how Allah raised his status. When he was reunited with his family, he showed forgiveness. We learn patience and kindness even when others have hurt us.',ur:'سورۃ یوسف میں حضرت یوسف علیہ السلام کا واقعہ بیان ہوا ہے۔ آپ نے بہت سی آزمائشوں میں صبر کیا اور اللہ پر بھروسہ رکھا۔ خاندان سے دوبارہ ملاقات کے وقت آپ نے معاف کرنے کا بہترین نمونہ دکھایا۔ ہمیں صبر اور معافی کا سبق ملتا ہے۔',lesson:'Choose forgiveness and patience.',quiz:['Which Surah tells this account?','What quality did Yusuf (AS) show?','What can we practise?'],answers:[0,1,2],opts:[['Surah Yusuf','Surah Al-Fil','Surah Al-Kawthar'],['Forgiveness','Jealousy','Arrogance'],['Patience','Mockery','Greed']]},
{title:'Prophet Yunus (AS)',icon:'🐋',ref:'Surah Al-Anbiya 21:87–88; Surah As-Saffat 37:139–148',desc:'Remembering Allah and turning back to Him.',en:'The Quran tells that Prophet Yunus (peace be upon him) called out to Allah in the darkness, and Allah answered him and relieved his distress. His account teaches us to remember Allah, make dua and turn back to Him.',ur:'قرآن مجید میں حضرت یونس علیہ السلام کا ذکر ہے کہ آپ نے اندھیروں میں اللہ تعالیٰ کو پکارا۔ اللہ نے آپ کی دعا قبول فرمائی اور آپ کی تکلیف دور فرمائی۔ ہمیں اللہ کو یاد کرنے، دعا مانگنے اور اس کی طرف رجوع کرنے کا سبق ملتا ہے۔',lesson:'Never lose hope in Allah’s mercy.',quiz:['Who did Yunus (AS) call upon?','What did he make?','What lesson do we learn?'],answers:[0,1,2],opts:[['Allah','A king','A mountain'],['Dua','A complaint to people','A song'],['Remember Allah','Lose hope','Be unkind']]},
{title:'The People of the Cave',icon:'🪨',ref:'Surah Al-Kahf 18:9–26',desc:'Faith and seeking Allah’s protection.',en:'Surah Al-Kahf tells of young people who believed in Allah and sought refuge in a cave. Allah caused them to sleep for a long time and protected them. The account reminds us to hold firmly to faith.',ur:'سورۃ الکہف میں چند نوجوانوں کا واقعہ ہے جو اللہ پر ایمان لائے اور ایک غار میں پناہ لی۔ اللہ تعالیٰ نے انہیں طویل نیند سلایا اور ان کی حفاظت فرمائی۔ یہ واقعہ ایمان پر ثابت قدم رہنے کا سبق دیتا ہے۔',lesson:'Stay firm in faith and seek Allah’s protection.',quiz:['Where did the young people seek refuge?','Who protected them?','What should we hold firmly to?'],answers:[0,1,2],opts:[['A cave','A palace','A ship'],['Allah','A king','A merchant'],['Faith','Pride','Anger']]}
];
function quranHTML(){return window.QuranLibrary?.quranHTML()||'<div class="card"><h2>Quran Library</h2><p>Quran Library is loading…</p></div>'}
const JUZ_INFO=[
 ['الم','Alif Lam Meem'],['سَيَقُولُ','Sayaqool'],['تِلْكَ الرُّسُلُ','Tilkal Rusul'],['لَنْ تَنَالُوا','Lan Tanaaloo'],['وَالْمُحْصَنَاتُ','Wal Mohsanat'],['لَا يُحِبُّ اللَّهُ','La Yuhibbullah'],['وَإِذَا سَمِعُوا','Wa Iza Samiu'],['وَلَوْ أَنَّنَا','Wa Lau Annana'],['قَالَ الْمَلَأُ','Qalal Malao'],['وَاعْلَمُوا','Wa A’lamu'],['يَعْتَذِرُونَ','Yatazeroon'],['وَمَا مِنْ دَابَّةٍ','Wa Mamin Dabbah'],['وَمَا أُبَرِّئُ','Wa Ma Ubarriu'],['رُبَمَا','Rubama'],['سُبْحَانَ الَّذِي','Subhanallazi'],['قَالَ أَلَمْ','Qal Alam'],['اقْتَرَبَ','Iqtaraba'],['قَدْ أَفْلَحَ','Qad Aflaha'],['وَقَالَ الَّذِينَ','Wa Qalallazina'],['أَمَّنْ خَلَقَ','Amman Khalaq'],['اتْلُ مَا أُوحِيَ','Utlu Ma Oohi'],['وَمَنْ يَقْنُتْ','Wa Manyaqnut'],['وَمَا لِيَ','Wa Mali'],['فَمَنْ أَظْلَمُ','Faman Azlam'],['إِلَيْهِ يُرَدُّ','Ilaihi Yuraddu'],['حم','Ha Meem'],['قَالَ فَمَا خَطْبُكُمْ','Qala Fama Khatbukum'],['قَدْ سَمِعَ اللَّهُ','Qad Sami Allah'],['تَبَارَكَ الَّذِي','Tabarakallazi'],['عَمَّ','Amma']
];
const JUZ_THUMB_PAGES=[2,20,38,56,74,92,110,128,146,164,182,200,218,236,254,272,290,308,326,344,362,380,398,416,434,452,470,488,506,528];
function mushafHTML(){
 return `<section class="juz-library" aria-label="Thirty Para colour Tajweed Quran">
  <div class="juz-library-head"><span class="mushaf-kicker">HAROON IBN RASHEED ONLINE QURAN ACADEMY</span><h2>تجویدی قرآن مجید · 16 Lines</h2><p>اپنا پارہ منتخب کریں۔ قرآن اسی ویب سائٹ کے اندر صفحہ وار کھلے گا۔</p></div>
  <div class="juz-grid">${JUZ_INFO.map((j,i)=>`<button class="juz-card" type="button" data-juz="${i+1}" aria-label="پارہ ${i+1} کھولیں"><span class="juz-cover"><img src="https://github.com/vincenzoh-gh/16-Line-Quran/releases/download/v2/${String(JUZ_THUMB_PAGES[i]).padStart(3,'0')}.webp" alt="پارہ ${i+1} کا رنگین صفحہ" loading="lazy"><span class="juz-cover-title" lang="ar" dir="rtl">${j[0]}</span></span><span class="juz-number">پارہ ${i+1}</span></button>`).join('')}</div>
  <div id="juzReader" class="juz-reader" hidden></div>
  <p class="mushaf-credit">رنگین 16 لائن مصحف: تعلیمی اور غیر تجارتی استعمال کے لیے فراہم کردہ ڈیجیٹل مجموعہ۔</p>
 </section>`;
}
function bindMushaf(){
 const grid=$('.juz-grid'),reader=$('#juzReader'); if(!grid||!reader)return;
 if(window.pdfjsLib)pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
 grid.querySelectorAll('[data-juz]').forEach(btn=>btn.addEventListener('click',()=>openJuz(+btn.dataset.juz)));
 async function openJuz(n){
  const info=JUZ_INFO[n-1];grid.hidden=true;reader.hidden=false;
  reader.innerHTML=`<div class="juz-reader-head"><button type="button" id="backToJuz">← تمام 30 پارے</button><div><b lang="ar" dir="rtl">${info[0]}</b><span>پارہ ${n} · ${info[1]}</span></div><button type="button" id="listenJuz">▶ مشاری راشد العفاسی</button></div>
   <div class="juz-page-toolbar"><button id="juzPrev">← پچھلا صفحہ</button><label>صفحہ <input id="juzPageNo" type="number" min="1" value="1"></label><span id="juzPageCount">/ —</span><button id="juzGo">جائیں</button><button id="juzNext">اگلا صفحہ →</button><button id="juzZoomOut" aria-label="Zoom out">−</button><span id="juzZoomValue">Fit</span><button id="juzZoomIn" aria-label="Zoom in">+</button><button id="juzFit">Fit</button><button id="juzFull">فل اسکرین</button></div>
   <div class="juz-canvas-wrap" id="juzCanvasWrap"><div id="juzPdfStatus">پارہ لوڈ ہو رہا ہے…</div><canvas id="juzPdfCanvas" aria-label="رنگین قرآن کا صفحہ"></canvas></div>
   <div class="juz-page-bottom"><button id="juzPrevBottom">← پچھلا صفحہ</button><span id="juzPageStatus">صفحہ 1</span><button id="juzNextBottom">اگلا صفحہ →</button></div>
   <p class="juz-audio-note" id="juzAudioNote" aria-live="polite">مشاری راشد العفاسی کی تلاوت سننے کے لیے اوپر Listen دبائیں۔</p>`;
  $('#backToJuz').onclick=()=>{reader.hidden=true;grid.hidden=false;};
  $('#listenJuz').onclick=async()=>{const note=$('#juzAudioNote');note.textContent='تلاوت لوڈ ہو رہی ہے…';try{if(!window.__albayanAudioMounted){window.__albayanAudioMounted=true;await window.QuranLibrary?.mountAudioBridge()}await window.QuranLibrary?.playJuz(n);note.textContent=`پارہ ${n} کی مشاری راشد العفاسی کی تلاوت چل رہی ہے۔`}catch(e){note.textContent='آڈیو شروع نہیں ہو سکی۔ انٹرنیٹ کنکشن چیک کریں۔'}};
  const status=$('#juzPdfStatus'),canvas=$('#juzPdfCanvas'),ctx=canvas.getContext('2d'),input=$('#juzPageNo');
  let pdf=null,page=1,scale=-1,renderTask=null,rendering=false;
  const source=`https://github.com/vincenzoh-gh/16-Line-Quran/releases/download/v1/${String(n).padStart(2,'0')}.pdf`;
  async function paint(){
   if(!pdf||rendering)return;
   page=Math.max(1,Math.min(pdf.numPages,Math.floor(+page||1)));input.value=page;
   $('#juzPageCount').textContent='/ '+pdf.numPages;$('#juzPageStatus').textContent=`صفحہ ${page} / ${pdf.numPages}`;
   status.textContent=`صفحہ ${page} دکھایا جا رہا ہے…`;
   try{
    const pg=await pdf.getPage(page),base=pg.getViewport({scale:1});
    const maxW=Math.max(260,Math.min($('#juzCanvasWrap').clientWidth-24,1050));
    const factor=scale===-1?maxW/base.width:scale,viewport=pg.getViewport({scale:factor});
    const ratio=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(viewport.width*ratio);canvas.height=Math.round(viewport.height*ratio);
    canvas.style.width=viewport.width+'px';canvas.style.height=viewport.height+'px';
    if(renderTask){try{renderTask.cancel()}catch{}}
    renderTask=pg.render({canvasContext:ctx,viewport,transform:ratio!==1?[ratio,0,0,ratio,0,0]:null});
    rendering=true;await renderTask.promise;rendering=false;status.textContent='';
    $('#juzZoomValue').textContent=scale===-1?'Fit':Math.round(scale*100)+'%';
   }catch(e){rendering=false;if(e?.name!=='RenderingCancelledException')status.textContent='صفحہ لوڈ نہیں ہو سکا۔ دوبارہ کوشش کریں۔'}
  }
  const step=d=>{page+=d;paint()},go=()=>{page=+input.value;paint()};
  $('#juzPrev').onclick=$('#juzPrevBottom').onclick=()=>step(-1);
  $('#juzNext').onclick=$('#juzNextBottom').onclick=()=>step(1);
  $('#juzGo').onclick=go;input.onkeydown=e=>{if(e.key==='Enter')go()};
  $('#juzZoomIn').onclick=()=>{scale=scale===-1?1.15:Math.min(3,scale+.15);paint()};
  $('#juzZoomOut').onclick=()=>{scale=scale===-1?.85:Math.max(.5,scale-.15);paint()};
  $('#juzFit').onclick=()=>{scale=-1;paint()};
  $('#juzFull').onclick=()=>{const target=$('#juzReader')||$('#juzCanvasWrap'); if(!document.fullscreenElement)target.requestFullscreen?.().catch(()=>{});else document.exitFullscreen?.();};
  if(!window.pdfjsLib){status.textContent='قرآن ریڈر لوڈ نہیں ہو سکا۔ صفحہ دکھانے کے لیے انٹرنیٹ درکار ہے۔';return}
  try{pdf=await pdfjsLib.getDocument({url:source}).promise;await paint()}catch(e){status.textContent='اس پارے کے صفحات لوڈ نہیں ہو سکے۔ انٹرنیٹ کنکشن چیک کریں۔'}
 }
}
const duas=[
{title:'Before eating',ar:'بِسْمِ اللَّهِ',en:'In the name of Allah.',ur:'اللہ کے نام سے۔'},
{title:'After eating',ar:'الْحَمْدُ لِلَّهِ',en:'All praise is for Allah.',ur:'تمام تعریفیں اللہ کے لیے ہیں۔'},
{title:'Before sleeping',ar:'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',en:'In Your name, O Allah, I die and I live.',ur:'اے اللہ! تیرے نام کے ساتھ میں مرتا اور جیتا ہوں۔'},
{title:'On waking',ar:'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',en:'Praise be to Allah who gave us life after causing us to die, and to Him is the resurrection.',ur:'تمام تعریف اللہ کے لیے ہے جس نے ہمیں موت جیسی نیند کے بعد زندگی دی، اور اسی کی طرف اٹھ کر جانا ہے۔'},
{title:'Leaving home',ar:'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',en:'In the name of Allah; I place my trust in Allah. There is no power nor strength except through Allah.',ur:'اللہ کے نام سے، میں نے اللہ پر بھروسہ کیا۔ اللہ کے سوا نہ طاقت ہے نہ قوت۔'},
{title:'Before learning',ar:'رَبِّ زِدْنِي عِلْمًا',en:'My Lord, increase me in knowledge. (Quran 20:114)',ur:'اے میرے رب! میرے علم میں اضافہ فرما۔ (قرآن 20:114)'}
];
const NAMAZ_TOPICS=[
{t:'نماز کی فرضیت، فضیلت اور اہمیت',c:'نماز کی بنیاد',p:48,i:'🕌'},
{t:'اولاد کو نماز کی تعلیم کا حکم',c:'نماز کی بنیاد',p:48,i:'👨‍👩‍👧'},
{t:'نماز کا اعلان اور اذان',c:'اذان و اقامت',p:48,i:'📢'},
{t:'احکامِ طہارت',c:'طہارت و پاکیزگی',p:59,i:'💧'},
{t:'پانی کے احکام',c:'طہارت و پاکیزگی',p:59,i:'🚰'},
{t:'رفع حاجت کے آداب و مسائل',c:'طہارت و پاکیزگی',p:61,i:'🚻'},
{t:'نجاستوں کی تطہیر',c:'طہارت و پاکیزگی',p:66,i:'🫧'},
{t:'جنابت، حیض اور نفاس کے احکام',c:'غسل و طہارت',p:70,i:'📖'},
{t:'غسل کا بیان',c:'غسل و طہارت',p:82,i:'🚿'},
{t:'غسلِ جنابت کا طریقہ',c:'غسل و طہارت',p:82,i:'💧'},
{t:'مسواک کا بیان',c:'وضو و مسواک',p:86,i:'🪥'},
{t:'وضو کا بیان',c:'وضو و مسواک',p:87,i:'🫗'},
{t:'مسنون وضو کا طریقہ',c:'وضو و مسواک',p:88,i:'🤲'},
{t:'وضو کے بعد مسنون دعائیں',c:'وضو و مسواک',p:92,i:'📿'},
{t:'وضو کے دیگر مسائل',c:'وضو و مسواک',p:93,i:'📚'},
{t:'موزوں اور جرابوں پر مسح',c:'وضو و مسواک',p:98,i:'🧦'},
{t:'نواقضِ وضو',c:'وضو و مسواک',p:101,i:'⚖️'},
{t:'تیمم کا بیان اور طریقہ',c:'وضو و مسواک',p:105,i:'🌿'},
{t:'نماز کا لباس',c:'نماز کی تیاری',p:109,i:'👕'},
{t:'مساجد کے احکام و فضائل',c:'مسجد و جماعت',p:114,i:'🕌'},
{t:'مسجد میں داخلے اور نکلنے کی دعائیں',c:'مسجد و جماعت',p:122,i:'🚪'},
{t:'اوقاتِ نماز',c:'اوقات و جماعت',p:124,i:'🕰️'},
{t:'نمازِ جمعہ کا وقت',c:'اوقات و جماعت',p:127,i:'🌤️'},
{t:'نمازِ عصر اور مغرب کا وقت',c:'اوقات و جماعت',p:128,i:'🌇'},
{t:'نمازِ عشاء کا وقت',c:'اوقات و جماعت',p:129,i:'🌙'},
{t:'نماز کا مسنون طریقہ',c:'نماز کا طریقہ',p:130,i:'🤲'},
{t:"فوت شدہ نمازوں کا حکم",c:"اوقات و نماز",p:132,i:"🕋"},
{t:"سفر میں اذان اور نماز پڑھنا",c:"اوقات و نماز",p:133,i:"🧳"},
{t:"نماز میں موجود فوت شدہ نماز",c:"اوقات و نماز",p:134,i:"⏳"},
{t:"اذان کی ابتدا",c:"اذان و اقامت",p:135,i:"📢"},
{t:"اذان کے جملے اور کلمات",c:"اذان و اقامت",p:136,i:"🗣️"},
{t:"فجر کی اذان",c:"اذان و اقامت",p:136,i:"🌅"},
{t:"اقامت کے کلمات",c:"اذان و اقامت",p:138,i:"📣"},
{t:"دوسری اذان",c:"اذان و اقامت",p:139,i:"🔔"},
{t:"اذان اور مؤذن کے فضائل",c:"اذان و اقامت",p:140,i:"⭐"},
{t:"اذان کا جواب دینا",c:"اذان و اقامت",p:141,i:"🤲"},
{t:"اذان کے بعد کی دعا",c:"اذان و اقامت",p:142,i:"📿"},
{t:"اذان کی تشریح",c:"اذان و اقامت",p:143,i:"📖"},
{t:"اذان میں خود ساختہ کلمات",c:"اذان و اقامت",p:144,i:"⚖️"},
{t:"اذان اور اقامت کے دیگر مسائل",c:"اذان و اقامت",p:145,i:"📚"},
{t:"قبلہ اور سترہ",c:"نماز کی تیاری",p:150,i:"🧭"},
{t:"قبلہ کا بیان",c:"نماز کی تیاری",p:150,i:"🧭"},
{t:"سترہ کا بیان",c:"نماز کی تیاری",p:151,i:"🚧"},
{t:"نمازی کے آگے سے گزرنے کا گناہ",c:"نماز کی تیاری",p:153,i:"🚶"},
{t:"نماز باجماعت",c:"نماز باجماعت",p:155,i:"👥"},
{t:"نماز کی اہمیت",c:"نماز باجماعت",p:155,i:"🕌"},
{t:"عورتوں کا مسجد میں آنے کی اجازت",c:"نماز باجماعت",p:157,i:"🧕"},
{t:"نماز باجماعت کے متعلق مسائل",c:"نماز باجماعت",p:157,i:"👥"},
{t:"مقتدیوں میں اختلاف کا حکم",c:"نماز باجماعت",p:159,i:"⚖️"},
{t:"صفوں کی ترتیب",c:"صف بندی",p:164,i:"↔️"},
{t:"صفوں کے درمیان فاصلہ",c:"صف بندی",p:165,i:"↔️"},
{t:"صف میں پیچھے اکیلے نماز پڑھنا",c:"صف بندی",p:165,i:"🧍"},
{t:"صف بندی میں مرد و عورت کا مقام",c:"صف بندی",p:166,i:"👥"},
{t:"امامت کا بیان",c:"امامت",p:167,i:"🕌"},
{t:"زیادہ حق دار امام کون؟",c:"امامت",p:168,i:"⚖️"},
{t:"نماز کے لیے امام کا انتظار",c:"امامت",p:169,i:"⏱️"},
{t:"اماموں پر وبال",c:"امامت",p:170,i:"📖"},
{t:"نماز پڑھانے میں امام کی طرف متوجہ رہنا",c:"امامت",p:171,i:"👀"},
{t:"امام کی اقتدا کے احکام",c:"امامت",p:172,i:"👣"},
{t:"امام کے پیچھے دعا",c:"امامت",p:173,i:"🤲"},
{t:"عورت کی امامت",c:"امامت",p:173,i:"🧕"},
{t:"امامت کے چند مسائل",c:"امامت",p:174,i:"📚"},
{t:"نماز نبوی ﷺ: تکبیر سے سلام تک",c:"نماز کا طریقہ",p:177,i:"🤲"},
{t:"نماز میں تکبیرِ تحریمہ",c:"نماز کا طریقہ",p:177,i:"☝️"},
{t:"نماز میں قیام",c:"نماز کا طریقہ",p:181,i:"🧍"},
{t:"نماز میں قراءت",c:"قراءت",p:183,i:"📖"},
{t:"سینے پر ہاتھ باندھنا",c:"نماز کا طریقہ",p:184,i:"🤲"},
{t:"عورتوں اور مردوں کی نماز میں فرق",c:"نماز کا طریقہ",p:185,i:"⚖️"},
{t:"سینے پر ہاتھ باندھنے کے بعد کی دعا",c:"نماز کا طریقہ",p:185,i:"📿"},
{t:"نماز میں سورۂ فاتحہ",c:"قراءت",p:190,i:"📖"},
{t:"آمین بالجہر",c:"قراءت",p:192,i:"🗣️"},
{t:"آدابِ تلاوت",c:"قراءت",p:194,i:"📚"},
{t:"نماز میں مسنون قراءت",c:"قراءت",p:196,i:"📖"},
{t:"سورۂ اخلاص کی اہمیت",c:"قراءت",p:197,i:"✨"},
{t:"نماز جہری اور سری میں تلاوت",c:"قراءت",p:197,i:"🔊"},
{t:"جمعہ کے دن فجر میں قراءت",c:"قراءت",p:198,i:"🌅"},
{t:"نماز فجر میں قراءت",c:"قراءت",p:198,i:"🌄"},
{t:"عصر و ظہر کی نماز میں قراءت",c:"قراءت",p:200,i:"☀️"},
{t:"نماز مغرب میں قراءت",c:"قراءت",p:202,i:"🌇"},
{t:"نماز عشاء میں قراءت",c:"قراءت",p:202,i:"🌙"},
{t:"مختلف آیات کا جواب",c:"قراءت",p:203,i:"📖"},
{t:"نماز میں شیطان کے وسوسے",c:"نماز کے مسائل",p:204,i:"🛡️"},
{t:"نماز میں سجدہ سہو",c:"نماز کے مسائل",p:205,i:"🤲"},
{t:"رفع الیدین",c:"نماز کا طریقہ",p:205,i:"🙌"},
{t:"رکوع کا بیان",c:"نماز کا طریقہ",p:214,i:"🙇"},
{t:"رکوع کی دعائیں",c:"نماز کا طریقہ",p:215,i:"📿"},
{t:"اطمینان: نماز کا رکن",c:"نماز کے مسائل",p:217,i:"🧘"},
{t:"قومہ کا بیان",c:"نماز کا طریقہ",p:219,i:"🧍"},
{t:"سجدے کے احکام",c:"نماز کا طریقہ",p:224,i:"🕌"},
{t:"عورت کے بازو بند رکھنے کا مسئلہ",c:"نماز کا طریقہ",p:227,i:"🧕"},
{t:"سجدے میں قربِ الٰہی کی کیفیت",c:"نماز کا طریقہ",p:228,i:"🤲"},
{t:"سجدے میں دعا مانگنا",c:"نماز کا طریقہ",p:229,i:"📿"},
{t:"جلسہ کا بیان",c:"نماز کا طریقہ",p:234,i:"🧎"},
{t:"جلسے کی مسنون دعائیں",c:"نماز کا طریقہ",p:235,i:"📿"},
{t:"دوسرا سجدہ",c:"نماز کا طریقہ",p:236,i:"🕌"},
{t:"جلسۂ استراحت",c:"نماز کا طریقہ",p:236,i:"🧎"},
{t:"دوسری رکعت",c:"نماز کا طریقہ",p:237,i:"2️⃣"},
{t:"پہلا تشہد",c:"تشہد و سلام",p:237,i:"📿"},
{t:"مسئلہ رفع یدین",c:"نماز کا طریقہ",p:239,i:"🙌"},
{t:"آخری قعدہ اور تشہد",c:"تشہد و سلام",p:241,i:"🧎"},
{t:"درود کے بعد کی دعا",c:"تشہد و سلام",p:244,i:"🤲"},
{t:"نماز کا اختتام",c:"تشہد و سلام",p:246,i:"🕊️"},
{t:"چند ضروری احکام",c:"نماز کے مسائل",p:247,i:"📚"},
{t:"سجدۂ تلاوت کا بیان",c:"سجدۂ تلاوت",p:250,i:"📖"},
{t:"تین یا چار رکعات کے شک پر رہنمائی",c:"نماز کے مسائل",p:250,i:"⚖️"},
{t:"قعدہ اولیٰ کا ترک کرنا",c:"نماز کے مسائل",p:251,i:"🧎"},
{t:"نماز سے فارغ ہو کر دعا",c:"اذکار بعد نماز",p:252,i:"🤲"},
{t:"چار رکعت کے بعد بیٹھنے کا طریقہ",c:"نماز کے مسائل",p:252,i:"🧎"},
{t:"نماز کے بعد مسنون اذکار",c:"اذکار بعد نماز",p:255,i:"📿"},
{t:"تسبیح اور دعا میں اضافہ",c:"اذکار بعد نماز",p:255,i:"📿"},
{t:"آیت الکرسی",c:"اذکار بعد نماز",p:261,i:"✨"},
{t:"فرض نماز کے بعد اجتماعی دعا",c:"اذکار بعد نماز",p:263,i:"🤲"},
{t:"سنت کا بیان",c:"سنن و نوافل",p:269,i:"🌿"},
{t:"مؤکدہ سنتیں اور ان کی فضیلت",c:"سنن و نوافل",p:269,i:"⭐"},
{t:"رسول اللہ ﷺ کی سنتیں پڑھنے کے طریقے",c:"سنن و نوافل",p:270,i:"📖"},
{t:"مغرب سے پہلے دو رکعتیں",c:"سنن و نوافل",p:271,i:"🌇"},
{t:"جمعہ کے بعد کی سنتیں",c:"سنن و نوافل",p:271,i:"🕌"},
{t:"فجر کی سنتوں کی فضیلت",c:"سنن و نوافل",p:272,i:"🌅"},
{t:"فجر کی سنتوں کے بعد نماز پڑھنا",c:"سنن و نوافل",p:272,i:"📚"},
{t:"نمازوں کی رکعات",c:"نماز کے مسائل",p:273,i:"🔢"},
{t:"تہجد، قیام اللیل اور رمضان",c:"قیام اللیل",p:275,i:"🌙"},
{t:"تہجد کی فضیلت",c:"قیام اللیل",p:275,i:"⭐"},
{t:"نبی ﷺ کا تہجد کے لیے بیدار ہونا",c:"قیام اللیل",p:276,i:"🌙"},
{t:"نیند سے بیدار ہونے کی دعا",c:"قیام اللیل",p:277,i:"🤲"},
{t:"تہجد کی دعا اور استغفار",c:"قیام اللیل",p:281,i:"📿"},
{t:"رسول اللہ ﷺ کی نمازِ تہجد کی کیفیت",c:"قیام اللیل",p:283,i:"🕌"},
{t:"آپ ﷺ تہجد کی کتنی رکعات پڑھتے تھے؟",c:"قیام اللیل",p:285,i:"🔢"},
{t:"رسول اللہ ﷺ کی نمازِ تراویح کا معمول",c:"تراویح",p:287,i:"🌙"},
{t:"قیام اللیل کا مسنون طریقہ",c:"قیام اللیل",p:288,i:"📖"},
{t:"پانچ، چھ اور ایک وتر",c:"وتر",p:290,i:"🔢"},
{t:"تہجد اور وتر کی قراءت",c:"وتر",p:290,i:"📖"},
{t:"وتر کے بعد کی دعا",c:"وتر",p:293,i:"🤲"},
{t:"دعائے قنوت",c:"وتر",p:294,i:"📿"},
{t:"تسبیحات",c:"وتر",p:296,i:"📿"},
{t:"قنوتِ نازلہ",c:"قنوت",p:297,i:"🤲"},
{t:"قیام رمضان",c:"رمضان و قیام",p:298,i:"🌙"},
{t:"رسول اللہ ﷺ کا جماعت کے ساتھ قیام رمضان",c:"رمضان و قیام",p:299,i:"👥"},
{t:"رمضان میں تہجد اور تراویح",c:"رمضان و قیام",p:300,i:"🌙"},
{t:"قیام رمضان کی گیارہ رکعات",c:"رمضان و قیام",p:301,i:"🔢"},
{t:"عورتوں کے لیے مسجد میں آنے کا حکم",c:"خواتین کے مسائل",p:324,i:"🧕"},
{t:"تکبیراتِ عید کا وقت",c:"نمازِ عیدین",p:325,i:"🌙"},
{t:"نمازِ عید کا طریقہ",c:"نمازِ عیدین",p:327,i:"🕌"},
{t:"عید سے متعلق مسائل",c:"نمازِ عیدین",p:328,i:"📚"},
{t:"نمازِ کسوف: سورج اور چاند گرہن کی نماز",c:"نمازِ کسوف",p:331,i:"🌘"},
{t:"سورج اور چاند گرہن کی نماز کا طریقہ",c:"نمازِ کسوف",p:332,i:"🌑"},
{t:"نمازِ استسقاء",c:"نمازِ استسقاء",p:335,i:"🌧️"},
{t:"نمازِ اشراق",c:"نوافل",p:340,i:"☀️"},
{t:"نمازِ استخارہ کا بیان",c:"نوافل",p:342,i:"🤲"},
{t:"نمازِ تحیۃ المسجد",c:"نوافل",p:344,i:"🕌"},
{t:"احکامِ اموات",c:"جنازہ و وفات",p:348,i:"🕊️"},
{t:"بیماری اور عیادت کی دعائیں",c:"جنازہ و وفات",p:348,i:"🤲"},
{t:"عیادت کی دعائیں",c:"جنازہ و وفات",p:350,i:"🌿"},
{t:"تجہیز و تکفین",c:"جنازہ و وفات",p:355,i:"🕊️"},
{t:"میت کو غسل دینا",c:"جنازہ و وفات",p:355,i:"💧"},
{t:"موت کی آرزو کرنا",c:"جنازہ و وفات",p:356,i:"📖"},
{t:"خودکشی کی سخت ممانعت",c:"جنازہ و وفات",p:356,i:"⚠️"},
{t:"میت کو بوسہ دینا",c:"جنازہ و وفات",p:357,i:"🕊️"},
{t:"میت کا غسل",c:"جنازہ و وفات",p:357,i:"💧"},
{t:"میت کا کفن",c:"جنازہ و وفات",p:358,i:"🤍"},
{t:"میت کا تابوت",c:"جنازہ و وفات",p:358,i:"⚰️"},
{t:"میت پر رونا",c:"جنازہ و وفات",p:359,i:"🤲"},
{t:"تعزیت کے مسنون الفاظ",c:"جنازہ و وفات",p:362,i:"📿"},
{t:"نمازِ جنازہ",c:"نمازِ جنازہ",p:363,i:"🕌"},
{t:"جنازے میں سورۂ فاتحہ",c:"نمازِ جنازہ",p:364,i:"📖"},
{t:"جنازے کی پہلی دعا",c:"نمازِ جنازہ",p:364,i:"🤲"},
{t:"جنازے کی دوسری دعا",c:"نمازِ جنازہ",p:365,i:"🤲"},
{t:"جنازے کی تیسری دعا",c:"نمازِ جنازہ",p:366,i:"🤲"},
{t:"جنازے کے مسائل",c:"نمازِ جنازہ",p:366,i:"📚"},
{t:"غائبانہ نمازِ جنازہ",c:"نمازِ جنازہ",p:368,i:"🕊️"},
{t:"قبر پر نمازِ جنازہ",c:"نمازِ جنازہ",p:369,i:"🪦"},
{t:"تدفین و زیارت",c:"قبر و زیارت",p:371,i:"🪦"},
{t:"قبر کو پختہ بنانے کی ممانعت",c:"قبر و زیارت",p:373,i:"⚖️"},
{t:"قبروں کی زیارت",c:"قبر و زیارت",p:374,i:"🪦"},
{t:"زیارتِ قبور کی دعائیں",c:"قبر و زیارت",p:375,i:"🤲"},
{t:"دیگر نمازیں",c:"متفرق نمازیں",p:377,i:"📚"},
{t:"نمازِ توبہ",c:"متفرق نمازیں",p:377,i:"🤲"},
{t:"لیلۃ القدر کے نوافل",c:"متفرق نمازیں",p:377,i:"🌙"},
{t:"پندرہویں شعبان کے نوافل",c:"متفرق نمازیں",p:377,i:"🌙"},
{t:"کلام کا اختتام",c:"اختتام",p:379,i:"📖"},
{t:"محرم اور نمازِ جمعہ کے دوران",c:"نمازِ جمعہ",p:302,i:"🕌"},
{t:"نمازِ سفر",c:"نمازِ سفر",p:303,i:"🧳"},
{t:"قصر کی حد",c:"نمازِ سفر",p:305,i:"🧭"},
{t:"منزل میں اذان اور جماعت",c:"نمازِ سفر",p:306,i:"📢"},
{t:"منزل میں دو نمازیں جمع کرنا",c:"نمازِ سفر",p:306,i:"🕰️"},
{t:"منزل میں شخص مسافر ہیں",c:"نمازِ سفر",p:307,i:"🧳"},
{t:"حضر میں دو نمازوں کا جمع کرنا",c:"نماز کے مسائل",p:308,i:"🕰️"},
{t:"نمازِ جمعہ",c:"نمازِ جمعہ",p:310,i:"🕌"},
{t:"جمعہ کے دن کی فضیلت",c:"نمازِ جمعہ",p:310,i:"⭐"},
{t:"جمعہ کی فرضیت",c:"نمازِ جمعہ",p:310,i:"📖"},
{t:"جمعہ کے متعلق مسائل",c:"نمازِ جمعہ",p:311,i:"📚"},
{t:"دورانِ خطبہ دو رکعتیں پڑھ کر بیٹھنا",c:"نمازِ جمعہ",p:316,i:"🧎"},
{t:"گفتگو/خاموشی اور خطبہ جمعہ",c:"نمازِ جمعہ",p:317,i:"🤫"},
{t:"جمعہ کے لیے پہلے آنے والوں کا ثواب",c:"نمازِ جمعہ",p:317,i:"⏰"},
{t:"خطبۂ جمعہ کے مسائل",c:"نمازِ جمعہ",p:318,i:"📖"},
{t:"خطبہ اختتامی دعوت ہے",c:"نمازِ جمعہ",p:320,i:"🕌"},
{t:"خطبہ کے دوران روزہ رکھنا",c:"نمازِ جمعہ",p:320,i:"📚"},
{t:"جمعہ کی اذان",c:"نمازِ جمعہ",p:320,i:"📢"},
{t:"نمازِ عیدین",c:"نمازِ عیدین",p:322,i:"🌙"},
{t:"نمازِ عیدین کے احکام و مسائل",c:"نمازِ عیدین",p:322,i:"📚"},
{t:"نماز میں نیت",c:"نماز کی تیاری",p:178,i:"🤲"},
{t:"گھبراہٹ اور نماز میں خشوع",c:"نماز کے مسائل",p:177,i:"🕊️"},
{t:"رفع الیدین نہ کرنے والوں کے دلائل کا تجزیہ",c:"نماز کے مسائل",p:209,i:"📚"},
{t:'سرورق اور فہرستِ مضامین',c:'مقدماتِ کتاب',p:1,i:'📘'},
{t:'عرض ناشر',c:'مقدماتِ کتاب',p:21,i:'📘'},
{t:'ابتدائیہ',c:'مقدماتِ کتاب',p:25,i:'📘'},
{t:'مقدمہ تحقیق (جدید ایڈیشن)',c:'مقدماتِ کتاب',p:31,i:'📘'},
{t:'موضوع احادیث',c:'مقدماتِ کتاب',p:34,i:'📘'},
{t:'ضعیف روایات',c:'مقدماتِ کتاب',p:36,i:'📘'},
{t:'تعقبات',c:'مقدماتِ کتاب',p:37,i:'📘'},
{t:'کتاب و سنت کی اتباع کا حکم',c:'مقدماتِ کتاب',p:39,i:'📘'},
{t:'حدیث کے مطالعے میں چند بنیادی اصول',c:'مقدماتِ کتاب',p:41,i:'📘'},
{t:'خطبہ رحمت للعالمین ﷺ',c:'نماز کی بنیاد',p:47,i:'📖'},
{t:'فضیلت نماز',c:'نماز کی بنیاد',p:50,i:'🕌'},
{t:'نمازی اور شرک',c:'نماز کی بنیاد',p:54,i:'🕌'},
{t:'اہمیت نماز',c:'نماز کی بنیاد',p:55,i:'🕌'},
];
function prayerHTML(){return `<section class="namaz-section">
 <header class="namaz-library-hero"><span>MISHKAT AL-BAYAN · اصل کتاب</span><h2>نمازِ نبوی ﷺ</h2><p>فہرستِ مضامین سے عنوان منتخب کریں اور متعلقہ اصل صفحات پڑھیں</p><div class="namaz-hero-stats"><b>${NAMAZ_TOPICS.length} فہرستی عناوین</b><b>378 اصل صفحات</b></div></header>
 <div class="namaz-source-note"><b>اصل ماخذ:</b> نمازِ نبوی ﷺ، دارالسلام، Book No. 2۔ نیچے ہر عنوان کے ساتھ فہرست میں درج مطبوعہ صفحہ نمبر دیا گیا ہے۔ اصل کتاب کے اسکین شدہ صفحات اسی ترتیب سے دکھائے جاتے ہیں؛ کوئی خود ساختہ حدیث یا مصنف کی طرف منسوب تشریح شامل نہیں۔</div>
 <div class="namaz-library-tools"><input id="namazSearch" type="search" placeholder="عنوان، اردو عبارت یا موضوع تلاش کریں…" aria-label="فہرستِ مضامین تلاش کریں"><div id="namazCategories" class="namaz-categories"><button class="active" data-cat="all">تمام عناوین</button>${[...new Set(NAMAZ_TOPICS.map(x=>x.c))].map(x=>`<button data-cat="${x}">${x}</button>`).join('')}</div></div>
 <p id="namazResultCount" class="namaz-result-count">${NAMAZ_TOPICS.length} عناوین</p><div id="namazTopicGrid" class="namaz-topic-grid">${NAMAZ_TOPICS.map((x,n)=>namazTopicCard(x,n)).join('')}</div>
 <article id="namazTopicDetail" class="namaz-topic-detail" hidden></article>
 </section>`}
function namazTopicImage(x){const c=x.c||'';let k='prayer';if(/طہارت|وضو|غسل|مسواک|تیمم/.test(c))k='wudu';else if(/مسجد|امامت|باجماعت|صف بندی/.test(c))k='mosque';else if(/قراءت|قرآن/.test(c))k='quran';else if(/دعا|اذکار|وتر|قنوت/.test(c))k='dua';else if(/سفر/.test(c))k='travel';else if(/عید/.test(c))k='eid';else if(/جنازہ|وفات|قبر/.test(c))k='funeral';return 'assets/namaz/'+k+'.svg'}
function namazTopicCard(x,n){return `<button type="button" class="namaz-topic-card" data-topic="${n}" data-chapter="${n}"><span class="namaz-topic-copy"><b>${x.t}</b><small>${x.c} · اصل کتاب: صفحہ ${x.p}</small></span><span class="namaz-topic-open">اصل صفحات کھولیں ←</span></button>`}

let namazPdfDocumentPromise=null;
async function renderNamazPdfPages(first,last,printedFirst,printedLast){
 const host=document.getElementById('namazPdfPages');if(!host)return;
 host.innerHTML='<p class="namaz-pdf-status">اصل صفحات تیار ہو رہے ہیں…</p>';
 try{
  if(!window.pdfjsLib)throw new Error('PDF.js لائبریری دستیاب نہیں');
  window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  if(!namazPdfDocumentPromise){
   namazPdfDocumentPromise=window.pdfjsLib.getDocument({url:new URL('assets/namaz-e-nabavi.pdf',document.baseURI).href}).promise;
  }
  const pdf=await namazPdfDocumentPromise;
  const startPage=Math.max(1,Math.min(pdf.numPages,Number(first)||1));
  const endPage=Math.max(startPage,Math.min(pdf.numPages,Number(last)||startPage));
  host.innerHTML='';
  for(let pageNo=startPage;pageNo<=endPage;pageNo++){
   const wrap=document.createElement('figure');wrap.className='namaz-source-page-wrap';
   const canvas=document.createElement('canvas');canvas.className='namaz-source-page';
   const caption=document.createElement('figcaption');
   caption.textContent='اصل کتاب — صفحہ '+(Number(printedFirst||1)+(pageNo-startPage));
   wrap.append(canvas,caption);host.appendChild(wrap);
   try{
    const page=await pdf.getPage(pageNo);
    const base=page.getViewport({scale:1});
    const maxWidth=Math.min(900,Math.max(280,host.clientWidth-20));
    const scale=Math.min(1.25,Math.max(.75,maxWidth/base.width));
    const viewport=page.getViewport({scale});
    const dpr=Math.min(1.5,window.devicePixelRatio||1);
    canvas.width=Math.ceil(viewport.width*dpr);canvas.height=Math.ceil(viewport.height*dpr);
    canvas.style.width=Math.ceil(viewport.width)+'px';canvas.style.height=Math.ceil(viewport.height)+'px';
    const ctx=canvas.getContext('2d',{alpha:false});
    ctx.setTransform(dpr,0,0,dpr,0,0);
    await page.render({canvasContext:ctx,viewport}).promise;
   }catch(pageError){
    canvas.remove();
    const error=document.createElement('p');error.className='namaz-pdf-page-error';
    error.textContent='صفحہ '+(Number(printedFirst||1)+(pageNo-startPage))+' لوڈ نہیں ہو سکا۔ دوبارہ کوشش کریں۔';
    const retry=document.createElement('button');retry.type='button';retry.textContent='صفحہ دوبارہ لوڈ کریں';
    retry.addEventListener('click',()=>{namazPdfDocumentPromise=null;renderNamazPdfPages(first,last,printedFirst,printedLast)});
    wrap.append(error,retry);console.error('Namaz PDF page '+pageNo,pageError);
   }
  }
  if(!host.children.length)host.innerHTML='<p>اس باب کے صفحات دستیاب نہیں۔</p>';
 }catch(error){
  namazPdfDocumentPromise=null;
  host.innerHTML='<div class="namaz-pdf-error"><p>اصل صفحات لوڈ نہیں ہو سکے۔</p><button type="button" id="namazPdfRetry">دوبارہ کوشش کریں</button></div>';
  host.querySelector('#namazPdfRetry')?.addEventListener('click',()=>renderNamazPdfPages(first,last,printedFirst,printedLast));
  console.error('Namaz PDF render:',error);
 }
}

function bindNamazLibrary(){
 const grid=document.getElementById('namazTopicGrid'),search=document.getElementById('namazSearch'),detail=document.getElementById('namazTopicDetail'),cats=document.getElementById('namazCategories');
 if(!grid||!search||!detail||!cats)return;
 const chapters=NAMAZ_TOPICS.map((x,n)=>({...x,n})).sort((a,b)=>(Number(a.p)||1)-(Number(b.p)||1)||a.n-b.n);
 chapters.forEach((x,i)=>{const next=chapters.slice(i+1).find(y=>Number(y.p)>Number(x.p));x.end=Math.min(379,Math.max(Number(x.p)||1,next?Number(next.p)-1:379));});
 let active='all';
 function updateProgress(){
  const count=chapters.filter(x=>localStorage.getItem('mishkat-namaz-chapter-done-'+x.n)==='1').length;
  const t=document.getElementById('namazProgressText'),f=document.getElementById('namazProgressFill');
  if(t)t.textContent=count+' / '+chapters.length;
  if(f)f.style.width=(count/chapters.length*100)+'%';
 }
 function render(){
  const q=search.value.trim().toLocaleLowerCase();
  const list=chapters.filter(x=>(active==='all'||x.c===active)&&(!q||(x.t+' '+x.c).toLocaleLowerCase().includes(q)));
  grid.innerHTML=list.map(x=>'<button type="button" class="namaz-topic-card" data-chapter="'+x.n+'"><span class="namaz-topic-art-wrap"><img class="namaz-topic-art" src="'+namazTopicImage(x)+'" alt="" loading="lazy"><span class="namaz-topic-symbol" aria-hidden="true">'+(x.i||'📖')+'</span></span><span class="namaz-topic-copy"><b>'+x.t+'</b><small>'+x.c+' · اصل کتاب: صفحہ '+x.p+'</small></span><span class="namaz-topic-open">اصل صفحات کھولیں ←</span></button>').join('');
  const result=document.getElementById('namazResultCount');if(result)result.textContent=list.length+' عنوان';
  // Click delegation remains active when the chapter list is rebuilt by search/filter.
  grid.onclick=e=>{const b=e.target.closest('[data-chapter]');if(!b||!grid.contains(b))return;e.preventDefault();open(Number(b.dataset.chapter));};
 }
 function open(n){
  const x=chapters.find(y=>y.n===n);if(!x)return;
  history.replaceState(null,'',location.pathname+location.search+'#namaz-chapter-'+n);
  detail.hidden=false;
  const firstPdf=Math.max(1,Number(x.p)-1),lastPdf=Math.max(firstPdf,Number(x.end)-1);
  detail.innerHTML='<button type="button" class="namaz-back" id="namazBack">← فہرستِ مضامین پر واپس</button>'+
   '<div class="namaz-detail-hero"><span>'+x.c+'</span><h2>'+x.t+'</h2><p>اصل کتاب کے صفحات '+x.p+' تا '+x.end+' · عنوان '+(n+1)+' / '+NAMAZ_TOPICS.length+'</p>'+
   '<div class="namaz-chapter-actions"><button type="button" data-namaz-share>عنوان کا لنک شیئر کریں</button>'+
   '<button type="button" data-namaz-prev '+(n===0?'disabled':'')+'>پچھلا عنوان</button>'+
   '<button type="button" data-namaz-next '+(n===chapters.length-1?'disabled':'')+'>اگلا عنوان</button></div></div>'+
   '<section class="namaz-detail-content">'+
   '<div id="namazPdfPages" class="namaz-pdf-pages" aria-live="polite"><p>صفحات لوڈ ہو رہے ہیں…</p></div>'+
   '<label class="namaz-complete-label"><input type="checkbox" data-namaz-done="'+n+'"> میں نے یہ حصہ پڑھ لیا ہے</label>'+
   '<button type="button" class="namaz-back" id="namazBackBottom">← فہرستِ مضامین پر واپس</button></section>';
  renderNamazPdfPages(firstPdf,lastPdf,x.p,x.end);
  detail.querySelector('[data-namaz-prev]')?.addEventListener('click',()=>{if(n>0)open(n-1)});
  detail.querySelector('[data-namaz-next]')?.addEventListener('click',()=>{if(n<chapters.length-1)open(n+1)});
  detail.querySelector('[data-namaz-share]')?.addEventListener('click',async()=>{const url=location.href;try{if(navigator.share)await navigator.share({title:x.t,text:'مشکاة البیان — '+x.t,url});else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);alert('باب کا لنک کاپی ہو گیا ہے۔')}else{prompt('اس باب کا لنک کاپی کریں:',url)}}catch(e){if(e.name!=='AbortError')alert('لنک شیئر نہیں ہو سکا۔')}});
  const check=detail.querySelector('[data-namaz-done]');
  if(check){check.checked=localStorage.getItem('mishkat-namaz-chapter-done-'+n)==='1';check.addEventListener('change',()=>{localStorage.setItem('mishkat-namaz-chapter-done-'+n,check.checked?'1':'0');updateProgress();});}
  detail.scrollIntoView({behavior:'smooth',block:'start'});
  document.getElementById('namazBack').onclick=document.getElementById('namazBackBottom').onclick=()=>{history.replaceState(null,'',location.pathname+location.search);detail.hidden=true;detail.innerHTML='';grid.scrollIntoView({behavior:'smooth',block:'start'});};
 }
 search.addEventListener('input',render);
 const categories=[...new Set(NAMAZ_TOPICS.map(x=>x.c))];
 cats.innerHTML='<button type="button" class="active" data-cat="all">تمام عناوین</button>'+categories.map(x=>'<button type="button" data-cat="'+x+'">'+x+'</button>').join('');
 cats.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{active=b.dataset.cat;cats.querySelectorAll('button').forEach(z=>z.classList.toggle('active',z===b));render();}));
 render();updateProgress();
 const deep=location.hash.match(/^#namaz-chapter-(\d+)$/);if(deep)open(+deep[1]);
}
function mannersHTML(){let a=['Respect your parents and speak gently.','Tell the truth, even when it is difficult.','Share with others and help those in need.','Keep yourself, your clothes and your place clean.','Be kind to people, animals and the environment.','Listen respectfully to your teachers.'];return `<h2>Good Manners Garden</h2><div class="cards">${a.map((x,i)=>`<article class="card"><h3>${['💗 Respect','🌱 Honesty','🤝 Sharing','🫧 Cleanliness','🌼 Kindness','📚 Respect teachers'][i]}</h3><p>${x}</p><button onclick="window.LML.done('manners-${i}')">I practised this</button></article>`).join('')}</div>`}
function ramadanHTML(){return window.RamadanWorld?.html()||'<div class="card">Ramadan module loading…</div>'}
function bedHTML(){return `<div class="night"><h2>🌙 Bedtime Story Garden</h2><p>Quiet time with a gentle reminder and calming night sky.</p><div class="card"><h3>Remember Allah before sleep</h3><p>Read the bedtime dua, settle down, and ask Allah for a peaceful night.</p><p class="arabic" dir="rtl">بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا</p><button onclick="window.LML.speak('باسمك اللهم أموت وأحيا','ar')">Listen to dua</button><label>Sleep timer <select id="sleepTimer"><option value="5">5 minutes</option><option value="10">10 minutes</option><option value="15">15 minutes</option><option value="30">30 minutes</option></select></label><button id="startSleep">Start timer</button><p id="sleepStatus"></p></div></div>`}
function rewardsHTML(){let p=profile(),s=p?.stats||{};return `<h2>Reward Palace 🏆</h2><div class="cards"><article class="card"><h3>⭐ Stars</h3><p>${s.stars||0} stars earned</p></article><article class="card"><h3>🪙 Learning points</h3><p>${s.points||0} points earned</p></article><article class="card"><h3>🥉 Bronze</h3><p>${(s.stars||0)>=10?'Unlocked':'Earn 10 stars to unlock.'}</p></article><article class="card"><h3>🥈 Silver</h3><p>${(s.stars||0)>=30?'Unlocked':'Earn 30 stars to unlock.'}</p></article><article class="card"><h3>🥇 Gold</h3><p>${(s.stars||0)>=60?'Unlocked':'Earn 60 stars to unlock.'}</p></article></div><p class="hint">Stars are awarded once per activity, after you complete it. No points for repeatedly clicking.</p>`}

function bindHifzPlanner(){
 const read=()=>{let d={items:[],logs:[],target:5};try{return {...d,...JSON.parse(localStorage.getItem('mishkat-hifz-planner-v1')||'{}')}}catch{return d}};
 const write=d=>localStorage.setItem('mishkat-hifz-planner-v1',JSON.stringify(d)),p=read();
 document.getElementById('saveHifzTarget')?.addEventListener('click',()=>{p.target=Math.max(1,Math.min(200,+document.getElementById('hifzDailyTarget').value||5));write(p);showTab('hifz')});
 document.getElementById('addHifzPlan')?.addEventListener('click',()=>{const sn=+document.getElementById('hifzPlanSurah').value,m=window.LML_QURAN?.surahs?.[sn-1],f=+document.getElementById('hifzPlanFrom').value,t=+document.getElementById('hifzPlanTo').value;if(!m||f<1||t<f||t>m.ayahs){document.getElementById('hifzPlanStatus').textContent='Choose a valid Surah and Ayah range.';return}p.items.push({type:document.getElementById('hifzPlanType').value,surah:sn,surahName:m.name,from:f,to:t,date:document.getElementById('hifzPlanDate').value,done:false});write(p);showTab('hifz')});
 document.querySelectorAll('[data-plan-done]').forEach(b=>b.addEventListener('click',()=>{const x=p.items[+b.dataset.planDone];if(x){x.done=!x.done;write(p);showTab('hifz')}}));
 document.querySelectorAll('[data-plan-delete]').forEach(b=>b.addEventListener('click',()=>{p.items.splice(+b.dataset.planDelete,1);write(p);showTab('hifz')}));
 document.getElementById('saveHifzLog')?.addEventListener('click',()=>{p.logs.push({date:new Date().toISOString().slice(0,10),count:Math.max(1,Math.min(6236,+document.getElementById('hifzLogCount').value||1)),type:document.getElementById('hifzLogType').value});write(p);showTab('hifz')});
 document.getElementById('hifzAddAyah')?.addEventListener('click',()=>{const sn=+(document.getElementById('hifzSurah')?.value||0),an=+(document.getElementById('hifzAyah')?.value||0),m=window.LML_QURAN?.surahs?.[sn-1];if(!m||an<1||an>m.ayahs){document.getElementById('hifzAddStatus').textContent='Choose a valid Surah and Ayah.';return}const key=sn+':'+an;let a=[];try{a=JSON.parse(localStorage.getItem('lml-quran-memorized-v1')||'[]')}catch{}if(!a.includes(key))a.push(key);localStorage.setItem('lml-quran-memorized-v1',JSON.stringify(a));showTab('hifz')});
 document.querySelectorAll('[data-hifz-open]').forEach(b=>b.addEventListener('click',()=>window.LML.openVerse(b.dataset.hifzOpen)));
 document.querySelectorAll('[data-hifz-remove]').forEach(b=>b.addEventListener('click',()=>{let a=[];try{a=JSON.parse(localStorage.getItem('lml-quran-memorized-v1')||'[]')}catch{}localStorage.setItem('lml-quran-memorized-v1',JSON.stringify(a.filter(x=>x!==b.dataset.hifzRemove)));showTab('hifz')}));
}

function bindTab(tab){if(tab==='duas')window.MishkatDuas?.mount();if(tab==='tajweed')bindTajweed();if(tab==='hajjumrah')bindPilgrimage();if(tab==='hadith')bindHadith();if(tab==='hifz'){bindHifzPlanner();window.HifzQuran?.mount();}if(tab==='myquran'){document.getElementById('saveMyQuranNotes')?.addEventListener('click',()=>{localStorage.setItem('mishkat-personal-notes-v1',document.getElementById('myQuranNotes').value);document.getElementById('notesSavedStatus').textContent='Saved on this device.'})}if(tab==='goals'){document.getElementById('saveDailyGoal')?.addEventListener('click',()=>{const n=Math.max(1,Math.min(500,+document.getElementById('dailyAyahGoal').value||20));localStorage.setItem('mishkat-daily-goal-v1',n);document.getElementById('goalSaved').textContent='Daily target saved.'})}if(tab==='mushaf')bindMushaf();if(tab==='prayer')bindNamazLibrary();if(tab==='ramadan')window.RamadanWorld?.mount();if(['quran','tafsir','translation','wordbyword'].includes(tab)){window.QuranLibrary?.setMode(tab);window.QuranLibrary?.mount();bindRecorder()}if(tab==='bedtime')$('#startSleep')?.addEventListener('click',()=>{let mins=+$('#sleepTimer').value;$('#sleepStatus').textContent=`Timer started for ${mins} minutes. Keep this page open.`;let until=Date.now()+mins*60000;let id=setInterval(()=>{if(Date.now()>=until){clearInterval(id);speechSynthesis?.cancel();$('#sleepStatus').textContent='Timer finished. Good night!'}},1000)});}
function bindRecorder(){let rec=null,chunks=[],url=null;$('#recordBtn')?.addEventListener('click',async()=>{if(rec?.state==='recording'){rec.stop();$('#recordBtn').textContent='● Start recording';return}try{let stream=await navigator.mediaDevices.getUserMedia({audio:true});rec=new MediaRecorder(stream);chunks=[];rec.ondataavailable=e=>chunks.push(e.data);rec.onstop=()=>{let blob=new Blob(chunks,{type:rec.mimeType});if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);$('#playRec').disabled=false;$('#recStatus').textContent='Recording stays in this page session only. Download or replay before leaving.';stream.getTracks().forEach(t=>t.stop())};rec.start();$('#recordBtn').textContent='■ Stop recording';$('#recStatus').textContent='Recording…'}catch(e){$('#recStatus').textContent='Microphone permission is unavailable or was denied.'}});$('#playRec')?.addEventListener('click',()=>{if(url)new Audio(url).play()})}
function speak(t,lang){if(!('speechSynthesis'in window)){alert('Speech synthesis is not available in this browser.');return}speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang=lang==='ar'?'ar-SA':(state.lang==='ur'?'ur-PK':'en-US');u.rate=.88;speechSynthesis.speak(u)}
function story(i){let s=stories[i],d=$('#storyDetail');d.innerHTML=`<article class="card"><h2>${s.title}</h2><p><b>Quran reference:</b> ${s.ref}</p><div class="profilebar"><button onclick="window.LML.storyLang('en')">English</button><button onclick="window.LML.storyLang('ur')">اردو</button><button onclick="window.LML.speak(window.LML.currentStoryText(),'en')">▶ Play narration</button><button onclick="window.speechSynthesis?.cancel()">Ⅱ Pause / stop</button></div><p id="storyText">${s.en}</p><div class="progress"><span id="storyProgress" style="width:0%"></span></div><p><b>Lesson:</b> ${s.lesson}</p><h3>Quick questions</h3>${s.quiz.map((q,n)=>`<p>${n+1}. ${q}</p><div class="choices">${s.opts[n].map((o,j)=>`<button onclick="window.LML.answer(${i},${n},${j},this)">${o}</button>`).join('')}</div>`).join('')}<p id="storyResult"></p><button onclick="window.LML.done('story-${i}',3)">Complete story and earn stars</button></article>`;window.LML.current=i}
function storyLang(l){let s=stories[window.LML.current];$('#storyText').textContent=s[l];state.lang=l;document.documentElement.lang=l;document.documentElement.dir=l==='ur'?'rtl':'ltr';save()}
function answer(i,n,j,el){let s=stories[i];let correct=s.answers[n]===j;el.style.background=correct?'#17834d':'#ae4545';el.style.color='white';el.disabled=true;if(correct)$('#storyResult').textContent='Well done!';else $('#storyResult').textContent='Try again next time — read the story carefully.'}
function game(type){if(!ensure())return;window.LML.currentGameType=type;let letters=['ا','ب','ت','ث','ج','ح','خ','د','ر','س'];let target=letters[Math.floor(Math.random()*letters.length)],opts=[target,...letters.filter(x=>x!==target).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5);let box=$('#gameArea');if(type==='memory'){let deck=['ا','ب','ت','ث','ا','ب','ت','ث'].sort(()=>Math.random()-.5);box.innerHTML=`<div class="gamebox"><h3>Memory pairs</h3><div class="choices">${deck.map((x,i)=>`<button data-v="${x}" onclick="window.LML.flip(this)">${i+1}</button>`).join('')}</div><p id="gameMsg">Find all four pairs.</p></div>`;window.LML.mem=[];window.LML.pairs=0;return}let prompt=type==='letter'?'Find this letter: '+target:type==='name'?'Choose the letter Alif: ا':'Which letter is shown? '+target;box.innerHTML=`<div class="gamebox"><h3>${prompt}</h3><div class="choices">${(type==='name'?['ا','ب','ت','ج']:opts).map(x=>`<button onclick="window.LML.gameAnswer(this,'${x}','${type==='name'?'ا':target}')">${x}</button>`).join('')}</div><p id="gameMsg">Choose one answer.</p></div>`}
function gameAnswer(b,x,t){$$('#gameArea button').forEach(q=>q.disabled=true);if(x===t){$('#gameMsg').textContent='Correct! ⭐';award('game-'+(window.LML.currentGameType||'letter')+'-'+new Date().toDateString(),1)}else $('#gameMsg').textContent='Not quite. Keep practising!';}
function flip(b){if(b.disabled)return;b.textContent=b.dataset.v;b.disabled=true;window.LML.mem.push(b);if(window.LML.mem.length===2){let [a,c]=window.LML.mem;if(a.dataset.v===c.dataset.v){window.LML.pairs++;$('#gameMsg').textContent=`Pairs found: ${window.LML.pairs}/4`;if(window.LML.pairs===4){award('memory-'+new Date().toDateString(),2);$('#gameMsg').textContent='All pairs found! ⭐⭐'}}else setTimeout(()=>{a.textContent='?';c.textContent='?';a.disabled=false;c.disabled=false},700);window.LML.mem=[]}}
function done(k,n=1){if(award(k,n)===false)alert('You already earned a reward for this activity.');else alert('Well done! You earned '+n+' star(s).');renderStats()}
function quizSimple(choice,a,b){if(choice===b){alert('Correct!');done('ramadan-quiz')}else alert('Try again!')}
function createProfile(){let name=$('#childName').value.trim();if(!name)return;let p={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name,age:$('#childAge').value,avatar:$('#childAvatar').value,color:$('#childColor').value,stats:{stars:0,points:0,lessons:[],days:[],activities:{}}};state.profiles.push(p);state.active=p.id;save();renderProfiles();renderStats();$('#profileDialog').close();showTab('home')}
async function hash(s){let data=new TextEncoder().encode(s);let h=await crypto.subtle.digest('SHA-256',data);return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function parentUnlock(){let pin=$('#pinInput').value;if(!/^\d{4}$/.test(pin)){ $('#pinMessage').textContent='Enter four digits.';return}let h=await hash(pin);if(!state.pinHash){state.pinHash=h;await save();$('#pinMessage').textContent='PIN created. Keep it safe.'}else if(h!==state.pinHash){$('#pinMessage').textContent='Incorrect PIN.';return}$('#parentDialog').close();$('#parentPanel').showModal();let total=state.profiles.reduce((n,p)=>n+(p.stats?.lessons?.length||0),0);$('#parentStats').innerHTML=`<p>Learner profiles: ${state.profiles.length}</p><p>Completed activities: ${total}</p><ul>${state.profiles.map(p=>`<li>${esc(p.name)} — ${p.stats?.stars||0} stars, ${p.stats?.lessons?.length||0} activities</li>`).join('')}</ul>`}
function exportBackup(){let blob=new Blob([JSON.stringify({version:1,exported:new Date().toISOString(),data:state},null,2)],{type:'application/json'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='little-muslim-learners-backup.json';a.click();URL.revokeObjectURL(a.href)}
async function importBackup(f){try{let x=JSON.parse(await f.text());if(x.version!==1||!x.data||!Array.isArray(x.data.profiles))throw Error('Invalid backup');if(!confirm('Restore this backup? Current learner data will be replaced.'))return;state={...state,...x.data};await save();renderProfiles();renderStats();showTab('home');alert('Backup restored on this device.')}catch(e){alert('Could not restore: invalid backup file.')}}
function clear(){if(!confirm('Delete ALL local learner profiles and progress from this device? This cannot be undone.'))return;state.profiles=[];state.active=null;state.pinHash=null;save();$('#parentPanel').close();renderProfiles();renderStats();showTab('home')}
// One bubbling navigation handler serves both dynamically rendered Home cards and Menu tabs.
// Bubbling lets the Menu's own closeMenu handler remove its backdrop before the page is rendered.
document.addEventListener('click',e=>{
 const control=e.target.closest('.lml-app-tile[data-tab], .albayan-home-card[data-tab], .tabs .tab[data-tab]');
 if(!control)return;
 const tab=control.dataset.tab;
 if(!tab)return;
 e.preventDefault();
 showTab(tab);
});$('#newProfile').onclick=()=>$('#profileDialog').showModal();$('#saveProfile').onclick=e=>{e.preventDefault();createProfile()};$('#profileSelect').onchange=e=>{state.active=e.target.value||null;save();renderProfiles();renderStats();showTab('home')};$('#parentBtn').onclick=()=>{$('#pinMessage').textContent=state.pinHash?'Enter your parent PIN.':'Create a parent PIN to protect this area.';$('#parentDialog').showModal()};$('#unlockParent').onclick=e=>{e.preventDefault();parentUnlock()};$('#closeParent').onclick=()=>$('#parentPanel').close();$('#exportData').onclick=exportBackup;$('#importData').onchange=e=>e.target.files[0]&&importBackup(e.target.files[0]);$('#clearData').onclick=clear;$('#langBtn').onclick=()=>{state.lang=state.lang==='en'?'ur':'en';document.documentElement.lang=state.lang;document.documentElement.dir=state.lang==='ur'?'rtl':'ltr';$$('[data-en]').forEach(e=>e.textContent=e.dataset[state.lang]);$('#langBtn').textContent=state.lang==='en'?'اردو':'English';save()};$('#soundBtn').onclick=()=>{state.sound=!state.sound;$('#soundBtn').textContent='♫ Sound: '+(state.sound?'On':'Off');if(!state.sound&&'speechSynthesis'in window)speechSynthesis.cancel();save()};$('#avatar').onclick=()=>{let a=$('#avatar');a.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY(-25px) rotate(12deg)'},{transform:'translateY(0) rotate(0)'}],{duration:550});if(state.sound)speak('Assalamu alaikum!','en')};
window.LML={tab:showTab,openPageSettings,openVerse:k=>{showTab('quran');setTimeout(()=>window.QuranLibrary?.openVerse(k),180)},story,storyLang,speak,done,game,gameAnswer,flip,quizSimple,answer,current:0,currentStoryText:()=>stories[window.LML.current]?.[state.lang]||stories[window.LML.current]?.en};
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>reg.update()).catch(error=>console.warn('Service worker update unavailable',error)));
// Render the home screen immediately; IndexedDB loading must never leave the view blank.
showTab(location.hash.startsWith('#namaz-')?'prayer':'home');
load();
})();