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
function decorateLessons(){
 const root=document.querySelector('#view .pilgrimage-section');if(!root)return;
 root.querySelectorAll('.pilgrimage-step').forEach(step=>{
  const body=step.querySelector('.pilgrimage-step-content'),title=step.querySelector('summary')?.textContent?.trim();if(!body||!title||body.querySelector('.pil-plus-lesson-actions'))return;
  const key=(document.querySelector('[data-pilgrimage-course].active')?.dataset.pilgrimageCourse||'course')+':'+title;
  const done=read('lessonDone',[]).includes(key),saved=read('lessonBookmarks',[]).includes(key);
  const actions=document.createElement('div');actions.className='pil-plus-lesson-actions';actions.innerHTML='<button type="button" data-pil-lesson-done="'+esc(key)+'">'+(done?'✓ Completed':'Mark lesson complete')+'</button><button type="button" data-pil-lesson-book="'+esc(key)+'">'+(saved?'★ Bookmarked':'☆ Bookmark lesson')+'</button>';body.appendChild(actions);
 });
}
function mount(){
 const root=document.querySelector('#view .pilgrimage-section');
 if(!root||root.dataset.plusReady)return;
 root.dataset.plusReady='1';
 const oldPicker=root.querySelector('.pilgrimage-course-picker');
 const hero=root.querySelector('.pilgrimage-hero');
 const nav=document.createElement('section');nav.className='pil-plus-shell';
 nav.innerHTML='<div class="pil-plus-top"><div><span class="pil-plus-kicker">MISHKAT AL-BAYAN · LEARNING CENTRE</span><h3>Hajj & Umrah Dashboard</h3><p>Choose a learning area, search topics, and keep progress on this device.</p></div><div class="pil-plus-tools"><label class="pil-plus-language"><span>Navigation language</span><select id="pilPlusLanguage" aria-label="Choose navigation language"><option value="en">English</option><option value="ur">اردو</option><option value="ar">العربية</option></select></label><label class="pil-plus-search"><span>Search this section</span><input id="pilPlusSearch" type="search" placeholder="Search Hajj, Umrah, duas, Mina…"></label><label class="pil-plus-text-size"><span>Lesson text size</span><input id="pilPlusTextSize" type="range" min="90" max="130" step="5" value="100"><output id="pilPlusTextSizeOut">100%</output></label></div></div><div class="pil-plus-layout"><nav class="pil-plus-nav" aria-label="Hajj and Umrah sections">'+modules.map((m,i)=>'<button type="button" data-pil-module="'+m[0]+'" '+(i===0?'aria-current="page"':'')+'><span>'+String(i+1).padStart(2,'0')+'</span>'+m[1]+'</button>').join('')+'</nav><div class="pil-plus-main"><div id="pilPlusPanel" class="pil-plus-panel" aria-live="polite"></div></div></div>';
 hero.after(nav);
 const panel=nav.querySelector('#pilPlusPanel');
 const labels={
  en:['Dashboard','Hajj Course','Umrah Course','Hajj Types','Holy Places Map','Duas Library','Women’s Guide','Madinah Visit Guide','Children’s Guide','Travel Preparation','Audio & Video','Fiqh & Common Questions','Quiz & Assessment','Offline Learning','Emergency Guide','Bookmarks & Progress'],
  ur:['ڈیش بورڈ','حج کورس','عمرہ کورس','حج کی اقسام','مقدس مقامات کا نقشہ','دعاؤں کی لائبریری','خواتین کی رہنمائی','مدینہ منورہ گائیڈ','بچوں کی رہنمائی','سفر کی تیاری','آڈیو اور ویڈیو','فقہ اور عام سوالات','کوئز اور جائزہ','آف لائن تعلیم','ہنگامی رہنمائی','بک مارکس اور پیش رفت'],
  ar:['لوحة التحكم','دورة الحج','دورة العمرة','أنواع الحج','خريطة الأماكن المقدسة','مكتبة الأدعية','دليل النساء','دليل زيارة المدينة','دليل الأطفال','الاستعداد للسفر','الصوت والفيديو','الفقه والأسئلة الشائعة','اختبار وتقييم','التعلم دون اتصال','دليل الطوارئ','المحفوظات والتقدم']
 };
 const languageSelect=nav.querySelector('#pilPlusLanguage');
 const textSize=nav.querySelector('#pilPlusTextSize'),textSizeOut=nav.querySelector('#pilPlusTextSizeOut');
 let savedTextSize=Number(read('textSize',100));if(!Number.isFinite(savedTextSize))savedTextSize=100;
 const applyTextSize=value=>{const n=Math.max(90,Math.min(130,Number(value)||100));root.style.setProperty('--pil-reading-scale',String(n/100));textSize.value=String(n);textSizeOut.value=n+'%';write('textSize',n)};
 applyTextSize(savedTextSize);
 textSize.addEventListener('input',()=>applyTextSize(textSize.value));
 const applyLanguage=lang=>{
  const chosen=labels[lang]?lang:'en';write('language',chosen);languageSelect.value=chosen;
  nav.querySelectorAll('[data-pil-module]').forEach((b,i)=>{const span=b.querySelector('span');b.textContent='';if(span)b.appendChild(span);b.appendChild(document.createTextNode(labels[chosen][i]));});
  nav.querySelector('.pil-plus-nav').dir=chosen==='en'?'ltr':'rtl';
  nav.querySelector('.pil-plus-nav').lang=chosen;
  nav.querySelector('.pil-plus-search span').textContent=chosen==='ur'?'اس حصے میں تلاش کریں':chosen==='ar'?'ابحث في هذا القسم':'Search this section';
  nav.querySelector('#pilPlusSearch').placeholder=chosen==='ur'?'حج، عمرہ، دعائیں، منیٰ تلاش کریں':chosen==='ar'?'ابحث عن الحج والعمرة والأدعية':'Search Hajj, Umrah, duas, Mina…';
 };
 languageSelect.addEventListener('change',()=>applyLanguage(languageSelect.value));
 applyLanguage(read('language','en'));
 const course=key=>{root.querySelector('[data-pilgrimage-course="'+key+'"]')?.click();root.querySelector('#pilgrimageLessonArea')?.scrollIntoView({behavior:'smooth',block:'start'});};
 const open=(id)=>{
  nav.querySelectorAll('[data-pil-module]').forEach(b=>{if(b.dataset.pilModule===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  const mod=modules.find(m=>m[0]===id)||modules[0];
  const done=read('done',[]),book=read('bookmarks',[]),lessonDone=read('lessonDone',[]),lessonBooks=read('lessonBookmarks',[]);
  const checklist=read('checklist',[]);
  if(id==='dashboard'||id==='overview'){
   panel.innerHTML='<h3>Welcome to Hajj & Umrah learning</h3><p>Start with the Hajj or Umrah course. Your completed checklist items and bookmarks are saved locally in this browser.</p><div class="pil-plus-stats"><article><b>'+done.length+'</b><small>Completed learning areas</small></article><article><b>'+book.length+'</b><small>Course bookmarks</small></article><article><b>'+lessonDone.length+'</b><small>Completed lessons</small></article><article><b>'+checklist.filter(Boolean).length+'/8</b><small>Preparation tasks</small></article></div><div class="pil-plus-actions"><button data-pil-go="hajj">Continue Hajj course</button><button data-pil-go="umrah">Start Umrah course</button><button data-pil-go="prepare">Open checklist</button></div><p class="pil-plus-note">Educational guidance only. For personal rulings, ask a qualified scholar and follow your authorised Hajj operator.</p>';
  }else if(id==='hajj'||id==='umrah'){
   panel.innerHTML='<h3>'+mod[1]+'</h3><p>'+mod[2]+'. Existing lessons open below this dashboard.</p><button data-pil-go="'+id+'">Open '+mod[1]+'</button><button data-pil-book="'+id+'">☆ Bookmark this course</button>';
  }else if(id==='types'){
   panel.innerHTML='<h3>Three recognised Hajj types</h3><p>Compare the basic forms. Details of Ihram, Sa‘i, sacrifice and timing vary by type and school.</p><div class="pil-plus-types"><article><b>Tamattu‘ · تمتع</b><p>Umrah first, exit Ihram, then enter Ihram again for Hajj.</p></article><article><b>Qiran · قران</b><p>Hajj and Umrah combined under one Ihram.</p></article><article><b>Ifrad · افراد</b><p>Enter Ihram for Hajj alone.</p></article></div><button data-pil-scroll="pilgrimageVisualGuide">See comparison and visual guide</button>';
  }else if(id==='prepare'){
   const items=['Passport, visa, tickets and official travel documents','Hotel, transport and group contact details','Ihram clothing and modest clothing','Comfortable footwear and small personal bag','Prescribed medicines and health essentials','Phone, charger, power bank and local connectivity','Emergency contact details and meeting point','Follow current official health and travel requirements'];
   panel.innerHTML='<h3>Travel preparation checklist</h3><p>Tick items as you prepare. Saved only on this device.</p><div class="pil-plus-checks">'+items.map((x,i)=>'<label><input type="checkbox" data-pil-check="'+i+'" '+(checklist[i]?'checked':'')+'><span>'+x+'</span></label>').join('')+'</div><p id="pilPlusCheckStatus">'+checklist.filter(Boolean).length+' of 8 completed</p>';
  }else if(id==='progress'){
   panel.innerHTML='<h3>Bookmarks & progress</h3><p>These records are stored in this browser only.</p><h4>Bookmarks</h4>'+(book.length?book.map(x=>'<p>☆ '+esc(x)+'</p>').join(''):'<p>No bookmarks saved yet.</p>')+'<h4>Completed learning areas</h4>'+(done.length?done.map(x=>'<p>✓ '+esc(x)+'</p>').join(''):'<p>No areas marked complete yet.</p>')+'<h4>Completed lessons</h4>'+(lessonDone.length?lessonDone.map(x=>'<p>✓ '+esc(x)+'</p>').join(''):'<p>No lessons marked complete yet.</p>')+'<h4>Bookmarked lessons</h4>'+(lessonBooks.length?lessonBooks.map(x=>'<p>☆ '+esc(x)+'</p>').join(''):'<p>No lessons bookmarked yet.</p>')+'<div class="pil-plus-actions"><button type="button" data-pil-export>Export progress backup</button><label class="pil-plus-import">Import backup<input type="file" accept="application/json" data-pil-import></label><button data-pil-reset>Reset this section’s progress</button></div><p id="pilPlusBackupStatus" role="status"></p>';
  }else if(id==='quiz'){
   const qs=[['What is the central pillar of Hajj?',['Standing at Arafat','Shopping in Makkah','Visiting Madinah'],0,'Wuquf at Arafat is a pillar of Hajj.'],['How many circuits are in Tawaf?',['Five','Seven','Nine'],1,'Tawaf consists of seven circuits.'],['Where does Sa‘i begin?',['Marwah','Mina','Safa'],2,'Sa‘i begins at Safa and ends at Marwah after seven lengths.']];
   panel.innerHTML='<h3>Quick knowledge check</h3><form id="pilPlusQuiz">'+qs.map((q,i)=>'<fieldset><legend>'+(i+1)+'. '+q[0]+'</legend>'+q[1].map((a,j)=>'<label><input type="radio" name="pq'+i+'" value="'+j+'" required>'+a+'</label>').join('')+'</fieldset>').join('')+'<button>Check answers</button></form><p id="pilPlusQuizResult" role="status"></p><small>This short quiz is not proof of religious competence.</small>';
   panel.querySelector('#pilPlusQuiz').addEventListener('submit',e=>{e.preventDefault();let n=0;qs.forEach((q,i)=>{if(Number(new FormData(e.currentTarget).get('pq'+i))===q[2])n++});panel.querySelector('#pilPlusQuizResult').textContent='Score: '+n+'/'+qs.length+'. '+qs.map(q=>q[3]).join(' ')});
  }else if(id==='duas'){
   panel.innerHTML='<h3>Duas Library</h3><p>The existing Hajj & Umrah section includes narrated Talbiyah, the Quranic dua “Rabbana atina…” and the dhikr reported at Safa and Marwah, with references.</p><button data-pil-scroll="pilgrimageVisualGuide">Open existing duas and visual guide</button><p class="pil-plus-note">Do not assume a separate prescribed dua for every Tawaf circuit. Personal dua is permitted.</p>';
  }else if(id==='map'){
   panel.innerHTML='<h3>Holy places guide</h3><p>The existing visual guide provides an educational schematic, not live navigation or verified travel directions. Select a place below for its explanation.</p><div class="pil-plus-actions">'+[['haram','Masjid al-Haram'],['mina','Mina'],['arafat','Arafat'],['muzdalifah','Muzdalifah'],['jamarat','Jamarat']].map(x=>'<button data-pil-place="'+x[0]+'">'+x[1]+'</button>').join('')+'</div><button data-pil-scroll="pilgrimageVisualGuide">Open visual guide</button>';
  }else if(id==='media'){
   panel.innerHTML='<h3>Audio, video & official learning resources</h3><p>Audio narration uses your device browser’s speech engine; pronunciation and available voices vary by device. No streaming media is promised offline.</p><div class="pil-plus-resource-list"><article><b>Saudi Ministry of Hajj & Umrah — Awareness Guides</b><p>Official Hajj, Umrah, Makkah and Madinah guides. Check the current edition for seasonal instructions.</p><a href="https://haj.gov.sa/en/Awareness-Center/Awareness-Guides" target="_blank" rel="noopener noreferrer">Open official Awareness Guides ↗</a></article><article><b>Nusuk — Hajj Rituals</b><p>Official overview of Tamattu, Qiran, Ifrad and the sequence of rites.</p><a href="https://hajj.nusuk.sa/nusuk/hajj-rituals" target="_blank" rel="noopener noreferrer">Open Hajj Rituals ↗</a></article><article><b>Nusuk — Umrah Guidelines</b><p>Official preparation and visitor guidance. Check the live platform for current permits and access rules.</p><a href="https://umrah.nusuk.sa/nusuk/guidelines" target="_blank" rel="noopener noreferrer">Open Umrah Guidelines ↗</a></article></div><p class="pil-plus-note">Official travel and permit instructions can change by season. Verify them again before departure; this app is not a live permit or booking system.</p><button data-pil-scroll="pilgrimageVisualGuide">Open in-app media and visual resources</button><small>Links checked: 11 December 2026.</small>';
  }else if(id==='women'){
   panel.innerHTML='<h3>Women’s Hajj & Umrah guide · خواتین کی رہنمائی</h3><div class="pil-plus-note">یہ عمومی تعلیمی معلومات ہیں، ذاتی فتویٰ نہیں۔ Personal circumstances and school-specific rulings should be discussed with a qualified scholar.</div><h4>Ihram and clothing · احرام اور لباس</h4><p>Women do not have a special two-piece Ihram uniform. They wear ordinary modest clothing. Rules concerning face covering and gloves during Ihram have school-specific detail; confirm the practical ruling with your scholar.</p><h4>Menstruation and postnatal bleeding · حیض و نفاس</h4><p>A woman in menstruation may enter Ihram, make Talbiyah and perform Hajj rites other than Tawaf until she is ritually pure. Aishah’s report in Sahih al-Bukhari, Kitab al-Hajj, explains this guidance. If departure or Tawaf timing is affected, contact the group scholar immediately.</p><h4>Tawaf, Sa‘i and hair</h4><p>Ritual purity for Tawaf has recognised juristic discussion. Sa‘i is treated differently in many legal discussions. At the end of Umrah, women trim a small amount from the ends of their hair; they do not shave their heads. Ask a scholar about specific school rulings.</p><h4>Travel, health and safety</h4><p>Mahram and travel rulings differ among scholars and schools; Saudi entry and permit rules are separate, time-sensitive legal matters. Verify current requirements with official Saudi channels and your licensed operator. Pregnancy, illness, unexpected bleeding or a missed rite needs individual scholarly and medical advice.</p>';
  }else if(id==='madinah'){
   panel.innerHTML='<h3>Madinah visit guide · مدینہ منورہ</h3><h4>Masjid an-Nabawi · المسجد النبوي</h4><p>Enter calmly and respectfully, keep voices low, follow staff instructions and avoid obstructing worshippers. Send Salawat upon the Prophet ﷺ wherever you are (Quran 33:56).</p><h4>Visiting and greetings</h4><p>Follow current official visitor arrangements and signs. Do not push, crowd or claim that a particular wording is obligatory. Make dua to Allah alone.</p><h4>Quba Mosque and other visits</h4><p>Visiting Quba Mosque is a recommended voluntary visit, not a pillar or condition of Hajj or Umrah. Other historical-site visits are optional and are not Hajj rites. The virtue of visiting Quba is reported in Sahih al-Bukhari and Sahih Muslim.</p><p><b>Current arrangements:</b> Verify permits, visiting hours and access instructions through official Nusuk and Saudi Ministry of Hajj and Umrah channels before travel.</p>';
  }else if(id==='children'){
   panel.innerHTML='<h3>Little Pilgrims · بچوں کے لیے آسان رہنمائی</h3><p>بچو! حج اور عمرہ اللہ تعالیٰ کی عبادت ہیں۔ اپنے والدین اور گروپ کے ساتھ رہیں اور بڑوں کی ہدایات سنیں۔</p><div class="pil-plus-types"><article><b>1. Ihram · احرام</b><p>احرام عبادت کی خاص حالت ہے۔ بڑوں سے اس کے آداب سیکھیں۔</p></article><article><b>2. Tawaf · طواف</b><p>کعبہ کے گرد سات چکر لگائے جاتے ہیں۔ ہجوم میں والدین کا ہاتھ نہ چھوڑیں۔</p></article><article><b>3. Sa‘i · سعی</b><p>صفا اور مروہ کے درمیان سات چکر مکمل کیے جاتے ہیں۔</p></article></div><h4>My safety promise · میری حفاظت</h4><p>اپنا نام اور گروپ کا نام یاد رکھیں، کسی اجنبی کے ساتھ نہ جائیں، اور اگر بچھڑ جائیں تو مقررہ مددگار یا یونیفارم والے اہلکار سے مدد لیں۔</p><p>عبادات کی عملی ذمہ داری اور بچوں کی صحت کے مطابق رہنمائی والدین اور مستند عالم سے لیں۔</p>';
  }else if(id==='fiqh'){
   panel.innerHTML='<h3>Fiqh & common questions</h3><p>The course currently presents a general Sunni learning overview. It is not yet a complete comparative fatwa database for the Hanafi, Maliki, Shafi‘i and Hanbali schools. Where a ruling changes the validity of Hajj/Umrah or requires compensation (dam/fidyah), do not decide from a short summary: consult a qualified scholar from the school you follow and provide the exact circumstances.</p><h4>Topics that require school-specific answers</h4><ul><li>Purity as a condition for Tawaf and what to do if menstruation begins.</li><li>Leaving Arafat early, missing the standing, or reaching Arafat late.</li><li>Order and timing of Rami, sacrifice, shaving/shortening and Tawaf al-Ifadah.</li><li>Omitting or delaying a wajib, leaving Mina, or missing Tawaf al-Wada‘.</li><li>Illness, crowd restrictions, disability, agency and valid concessions.</li></ul><h4>Primary learning references</h4><p>Quran: Al-Baqarah 2:158, 2:196–203; Aal ‘Imran 3:97; Al-Hajj 22:27–29. Hadith: Sahih Muslim 1218 (Jabir’s description of the Prophet’s Hajj); Sahih al-Bukhari and Sahih Muslim narrations on Arafat, Muzdalifah and Tawaf al-Wada‘. Hadith numbering can differ by edition; verify the chapter and wording in a reliable edition.</p><p><b>Hanafi default:</b> A fully checked Hanafi-first ruling pathway and side-by-side four-school comparison are still outstanding. No school-specific ruling is silently presented as unanimous.</p><p class="pil-plus-note">Educational material only, not a personal fatwa. For an actual missed rite or compensation question, seek prompt individual scholarly advice.</p>';
  }else if(id==='offline'){
   panel.innerHTML='<h3>Offline availability</h3><p>Text already loaded into this page may remain visible during the current session. Remote Wikimedia photographs, external official pages, maps and streaming videos require internet unless separately cached and verified.</p><p>Bookmarks and checklists are saved locally in this browser. This dashboard does not claim that every lesson or image is available offline.</p>';
  }else if(id==='emergency'){
   panel.innerHTML='<h3>Safety & emergency</h3><ul><li>Agree a visible meeting point with your group.</li><li>Keep your identification and group contact details with you.</li><li>In heat, rest in shade and drink water regularly.</li><li>Do not push or move against crowd flow; follow staff instructions.</li><li>For urgent help, contact local official emergency services or your Hajj mission/operator. Verify current numbers from official sources before travel.</li></ul>';
  }else{
   panel.innerHTML='<h3>'+mod[1]+'</h3><p>'+mod[2]+'. This dedicated content module is not yet complete; it will be added in a later verified implementation stage.</p><span class="pil-plus-status">Content module planned — not yet complete</span>';
  }
  const summaries={
   dashboard:['اختر مسار الحج أو العمرة وتابع تقدمك.','حج یا عمرہ کا کورس منتخب کریں اور اپنی پیش رفت محفوظ رکھیں۔','Choose Hajj or Umrah and track your learning progress.'],
   hajj:['تعلّم مناسك الحج خطوة خطوة، واتبع تعليمات الجهات المختصة.','حج کے مناسک مرحلہ وار سیکھیں اور مجاز انتظامیہ کی ہدایات پر عمل کریں۔','Learn Hajj rites step by step and follow authorised instructions.'],
   umrah:['تعلّم الإحرام والطواف والسعي والحلق أو التقصير.','احرام، طواف، سعی اور حلق یا قصر کا طریقہ سیکھیں۔','Learn Ihram, Tawaf, Sa‘i and shaving or shortening.'],
   types:['التمتع والقران والإفراد ثلاثة أنواع معروفة للحج.','تمتع، قران اور افراد حج کی تین معروف اقسام ہیں۔','Tamattu, Qiran and Ifrad are the three recognised Hajj types.'],
   map:['هذا دليل تعليمي للأماكن، وليس خريطة ملاحة مباشرة.','یہ مقامات کا تعلیمی خاکہ ہے، لائیو نیویگیشن نقشہ نہیں۔','This is an educational place guide, not live navigation.'],
   duas:['اقرأ الأذكار الثابتة، ولا تخصّص دعاءً لكل شوط بلا دليل.','ثابت اذکار پڑھیں؛ ہر چکر کے لیے بلا دلیل الگ دعا مقرر نہ کریں۔','Use established supplications; do not invent a fixed dua for each circuit.'],
   women:['أحكام النساء تحتاج إلى مراعاة الحال والمذهب وسؤال أهل العلم.','خواتین کے مسائل میں حالات اور فقہی مسلک کے مطابق مستند عالم سے رہنمائی لیں۔','Women’s rulings depend on circumstances and school-specific guidance.'],
   madinah:['زيارة المدينة عمل مستقل وليست ركناً من أركان الحج أو العمرة.','مدینہ کی زیارت مستقل عمل ہے، حج یا عمرہ کا رکن نہیں۔','Visiting Madinah is a separate visit, not a pillar of Hajj or Umrah.'],
   children:['ابقَ مع ولي أمرك واتبع تعليمات السلامة في الزحام.','ہجوم میں والدین یا سرپرست کے ساتھ رہیں اور حفاظتی ہدایات مانیں۔','Stay with your guardian and follow safety instructions in crowds.'],
   prepare:['جهّز الوثائق والدواء والاتصال ونقطة اللقاء قبل السفر.','سفر سے پہلے دستاویزات، ادویات، رابطہ اور ملاقات کی جگہ طے کریں۔','Prepare documents, medicines, communications and a meeting point before travel.'],
   media:['تحقق من المصادر الرسمية، وقد تختلف تعليمات الموسم.','سرکاری ذرائع سے معلومات کی تصدیق کریں؛ موسمی ہدایات بدل سکتی ہیں۔','Verify official sources; seasonal instructions can change.'],
   fiqh:['قد تختلف التفاصيل الفقهية؛ لا تُصدر حكماً في الدم أو فساد النسك بلا سؤال عالم.','فقہی تفصیلات مختلف ہو سکتی ہیں؛ دم یا فسادِ نسک کا فیصلہ عالم سے پوچھے بغیر نہ کریں۔','Fiqh details may differ; ask a qualified scholar before deciding validity or compensation.'],
   quiz:['هذا الاختبار للمراجعة وليس شهادة علمية أو فتوى.','یہ کوئز صرف دہرائی کے لیے ہے، فتویٰ یا علمی سند نہیں۔','This quiz is for revision, not certification or a fatwa.'],
   offline:['قد تحتاج الصور والفيديو والروابط الخارجية إلى الإنترنت.','تصاویر، ویڈیو اور بیرونی لنکس کے لیے انٹرنیٹ درکار ہو سکتا ہے۔','Images, video and external links may require an internet connection.'],
   emergency:['احفظ بيانات حملتك واتبع فرق الطوارئ والتعليمات الرسمية.','اپنے گروپ کی معلومات محفوظ رکھیں اور سرکاری امدادی عملے کی ہدایات مانیں۔','Keep your group details and follow official emergency staff instructions.'],
   progress:['تُحفظ العلامات محلياً على هذا الجهاز ويمكنك تصدير نسخة احتياطية.','نشانات اسی ڈیوائس پر محفوظ ہوتے ہیں؛ آپ بیک اپ بھی برآمد کر سکتے ہیں۔','Progress is stored on this device; you can export a backup.']
  };
  if(summaries[id])panel.insertAdjacentHTML('beforeend','<section class="pil-module-trilingual"><h4>Key guidance · اہم رہنمائی</h4><div><article lang="ar" dir="rtl"><b>العربية</b><p>'+esc(summaries[id][0])+'</p></article><article lang="ur" dir="rtl"><b>اردو</b><p>'+esc(summaries[id][1])+'</p></article><article lang="en"><b>English</b><p>'+esc(summaries[id][2])+'</p></article></div></section>');
 };
 nav.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.pilModule){open(b.dataset.pilModule);return}
  if(b.dataset.pilGo){const id=b.dataset.pilGo;open(id);course(id);return}
  if(b.dataset.pilComplete){const a=read('done',[]);if(!a.includes(b.dataset.pilComplete))a.push(b.dataset.pilComplete);write('done',a);open('progress');return}
  if(b.dataset.pilBook){const a=read('bookmarks',[]);if(!a.includes(b.dataset.pilBook))a.push(b.dataset.pilBook);write('bookmarks',a);b.textContent='★ Bookmarked on this device';return}
  if(b.dataset.pilScroll){document.getElementById(b.dataset.pilScroll)?.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(b.dataset.pilPlace){root.querySelector('[data-hajj-place="'+b.dataset.pilPlace+'"]')?.click();return}
  if(b.dataset.pilExport){const keys=['done','bookmarks','lessonDone','lessonBookmarks','checklist','textSize','language'];const payload={app:'Mishkat Al-Bayan Hajj & Umrah',version:1,exportedAt:new Date().toISOString(),data:Object.fromEntries(keys.map(k=>[k,read(k,null)]))};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mishkat-hajj-umrah-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}
  if(b.dataset.pilReset&&confirm('Reset Hajj & Umrah bookmarks and progress on this device?')){['done','bookmarks','checklist','lessonDone','lessonBookmarks'].forEach(k=>localStorage.removeItem(KEY+':'+k));open('progress')}
 });
 root.addEventListener('change',async e=>{const input=e.target.closest('[data-pil-import]');if(!input||!input.files?.[0])return;try{const payload=JSON.parse(await input.files[0].text());if(payload.app!=='Mishkat Al-Bayan Hajj & Umrah'||payload.version!==1||!payload.data||typeof payload.data!=='object')throw Error('Invalid backup');const allowed=['done','bookmarks','lessonDone','lessonBookmarks','checklist','textSize','language'];for(const key of allowed){if(Object.prototype.hasOwnProperty.call(payload.data,key))write(key,payload.data[key]);}const status=root.querySelector('#pilPlusBackupStatus');if(status)status.textContent='Backup imported on this device. Refresh this section to update the progress view.';input.value='';}catch(err){const status=root.querySelector('#pilPlusBackupStatus');if(status)status.textContent='Backup could not be imported: the file is invalid.';input.value='';}});
 root.addEventListener('click',e=>{
  const doneButton=e.target.closest('[data-pil-lesson-done]');
  const bookButton=e.target.closest('[data-pil-lesson-book]');
  if(doneButton){const key=doneButton.dataset.pilLessonDone;let items=read('lessonDone',[]);items=items.includes(key)?items.filter(x=>x!==key):items.concat(key);write('lessonDone',items);doneButton.textContent=items.includes(key)?'✓ Completed':'Mark lesson complete';}
  if(bookButton){const key=bookButton.dataset.pilLessonBook;let items=read('lessonBookmarks',[]);items=items.includes(key)?items.filter(x=>x!==key):items.concat(key);write('lessonBookmarks',items);bookButton.textContent=items.includes(key)?'★ Bookmarked':'☆ Bookmark lesson';}
 });
 nav.addEventListener('change',e=>{if(e.target.matches('[data-pil-check]')){const a=read('checklist',[]);a[Number(e.target.dataset.pilCheck)]=e.target.checked;write('checklist',a);const t=panel.querySelector('#pilPlusCheckStatus');if(t)t.textContent=a.filter(Boolean).length+' of 8 completed'}});
 const search=nav.querySelector('#pilPlusSearch');
 search.addEventListener('input',()=>{const q=search.value.trim().toLowerCase();nav.querySelectorAll('[data-pil-module]').forEach(b=>{const m=modules.find(x=>x[0]===b.dataset.pilModule);b.hidden=!!q&&!m.slice(0,3).join(' ').toLowerCase().includes(q)});if(q){const hits=[...root.querySelectorAll('.pilgrimage-step summary,.pilgrimage-panel h3,.pilgrimage-panel h4')].filter(x=>x.textContent.toLowerCase().includes(q));const resultButtons=hits.slice(0,20).map(x=>'<button type="button" data-pil-find="'+esc(x.textContent)+'">'+esc(x.textContent)+'</button>').join('');panel.innerHTML='<h3>Search results</h3><p>'+hits.length+' matching headings in the currently loaded learning content.</p>'+(resultButtons||'<p>No matching headings found. Try a broader word or open the Hajj/Umrah course first.</p>')}else{open('dashboard')}});
 nav.addEventListener('click',e=>{const b=e.target.closest('[data-pil-find]');if(b){const el=[...root.querySelectorAll('.pilgrimage-step summary,.pilgrimage-panel h3,.pilgrimage-panel h4')].find(x=>x.textContent===b.dataset.pilFind);el?.scrollIntoView({behavior:'smooth',block:'center'});}});
 if(oldPicker){oldPicker.classList.add('pil-plus-legacy-courses');}
 open('dashboard');
}
const observer=new MutationObserver(()=>{mount();decorateLessons()});
document.addEventListener('DOMContentLoaded',()=>{mount();observer.observe(document.getElementById('view')||document.body,{childList:true,subtree:true})});
setTimeout(mount,300);
})();