(()=>{"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const API="https://api.alquran.cloud/v1";
const QDC="https://api.qurancdn.com/api/qdc";
const TAFSIR="https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir";
const QENC="https://quranenc.com/api/v1";
const AUDIO="https://cdn.islamic.network/quran/audio/128/ar.alafasy";
const META_KEY="lml-quran-meta-v1", SETTINGS_KEY="lml-quran-settings-v1";
const editions={
 en:{id:"en.sahih",label:"English — Saheeh International",dir:"ltr"},
 ur:{id:"ur.jalandhry",label:"اردو — فتح محمد جالندھری",dir:"rtl"},
 hi:{id:"hi.hindi",label:"हिन्दी — Suhel Farooq Khan & Saifur Rahman Nadwi",dir:"ltr"},
 bn:{id:"bn.bengali",label:"বাংলা — Muhiuddin Khan",dir:"ltr"},
 fr:{id:"fr.hamidullah",label:"Français — Muhammad Hamidullah",dir:"ltr"},
 id:{id:"id.indonesian",label:"Bahasa Indonesia",dir:"ltr"},
 tr:{id:"tr.diyanet",label:"Türkçe — Diyanet",dir:"ltr"},
 de:{id:"de.bubenheim",label:"Deutsch — Bubenheim & Elyas",dir:"ltr"},
 es:{id:"es.cortes",label:"Español — Julio Cortés",dir:"ltr"},
 fa:{id:"fa.makarem",label:"فارسی — مکارم شیرازی",dir:"rtl"},
 ru:{id:"ru.kuliev",label:"Русский — Кулиев",dir:"ltr"},
 ta:{id:"ta.tamil",label:"தமிழ் — Tamil",dir:"ltr"},
 th:{id:"th.thai",label:"ไทย — Thai",dir:"ltr"},
 zh:{id:"zh.jian",label:"中文 — 简体中文",dir:"ltr"},
 ml:{id:"ml.abdulhameed",label:"മലയാളം — Malayalam",dir:"ltr"},
 sq:{id:"sq.nahi",label:"Shqip — Albanian",dir:"ltr"}
};

const tafsirEditions={
 en:{slug:"en-tafisr-ibn-kathir",title:"Tafsir Ibn Kathir — English",source:"Tafsir API / Quran.com",dir:"ltr"},
 ur:{slug:"ur-tafseer-ibn-e-kaseer",title:"Tafsir Ibn Kathir — اردو",source:"Tafsir API / Quran.com",dir:"rtl"},
 ar:{slug:"ar-tafsir-al-mukhtasar",title:"التفسير المختصر",source:"Tafsir API / Quranic Universal Library",dir:"rtl"},
 bn:{slug:"bengali-mokhtasar",title:"বাংলা — Al-Mukhtasar",source:"Tafsir API / Quranic Universal Library",dir:"ltr"},
 fr:{slug:"french-mokhtasar",title:"Français — Al-Mukhtasar",source:"Tafsir API / Quranic Universal Library",dir:"ltr"},
 id:{slug:"indonesian-mokhtasar",title:"Bahasa Indonesia — Al-Mukhtasar",source:"Tafsir API / Quranic Universal Library",dir:"ltr"},
 ru:{slug:"russian-mokhtasar",title:"Русский — Al-Mukhtasar",source:"Tafsir API / Quranic Universal Library",dir:"ltr"},
 tr:{slug:"turkish-mokhtasar",title:"Türkçe — Al-Mukhtasar",source:"Tafsir API / Quranic Universal Library",dir:"ltr"},
 fa:{slug:"persian-mokhtasar",title:"فارسی — Al-Mukhtasar",source:"Tafsir API / Quranic Universal Library",dir:"rtl"},
 zh:{slug:"chinese-mokhtasar",title:"中文 — Al-Mukhtasar",source:"Tafsir API / Quranic Universal Library",dir:"ltr"},
 ja:{slug:"japanese-mokhtasar",title:"日本語 — Al-Mukhtasar",source:"Tafsir API / Quranic Universal Library",dir:"ltr"},
 ml:{slug:"malayalam-mokhtasar",title:"മലയാളം — Al-Mukhtasar",source:"Tafsir API / Quranic Universal Library",dir:"ltr"},
 ps:{slug:"pashto-mokhtasar",title:"پښتو — Al-Mukhtasar",source:"Tafsir API / Quranic Universal Library",dir:"rtl"},
 ta:{slug:"tamil-mokhtasar",title:"தமிழ் — Al-Mukhtasar",source:"Tafsir API / Quranic Universal Library",dir:"ltr"},
 th:{slug:"thai-mokhtasar",title:"ไทย — Al-Mukhtasar",source:"Tafsir API / Quranic Universal Library",dir:"ltr"}
};

let root, currentSurah=1, verses=[], translations={}, metaCache={}, juzCache={}, audio=null, readerMode="quran";
let settings=loadSettings();
let audioQueue=[], queueIndex=0, repeatMode="none", repeatFrom=null, repeatTo=null, autoScroll=true, practiceMode=false;

function esc(v){return String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));}
function loadSettings(){
 const d={fontSize:30,translationSize:18,tafsirSize:16,arabicFont:"uthmani",arabicLines:2,translationLayout:"line",showTranslations:true,showTafsir:false,showWordByWord:false,autoScroll:true,autoPlayNext:true,layout:"cards",language:"en",tafsirLanguage:"en",selected:["en"],theme:"auto",audioSpeed:1};
 try{return {...d,...JSON.parse(localStorage.getItem(SETTINGS_KEY)||"{}")}}catch{return d}
}
function loadModeSettings(mode){try{return JSON.parse(localStorage.getItem("mishkat-reader-settings-"+mode)||"{}")}catch{return {}}}
function saveSettings(){localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings));localStorage.setItem("mishkat-reader-settings-"+readerMode,JSON.stringify(settings));}
function allVerses(){let out=[],g=0,p=0;for(const s of LML_QURAN.surahs){for(let a=1;a<=s.ayahs;a++){let text=LML_QURAN.texts[p++];
 if(a===1 && s.number!==1 && s.number!==9){text=text.replace(/^بِسْمِ\s+ٱللَّهِ\s+ٱلرَّحْمَـٰنِ\s+ٱلرَّحِيمِ\s*/u,"").replace(/^بِسْمِ\s+اللَّهِ\s+الرَّحْمَٰنِ\s+الرَّحِيمِ\s*/u,"")}
 out.push({key:`${s.number}:${a}`,surah:s.number,ayah:a,global:g,text});g++}}return out}
const QVERSES=allVerses(), BYKEY=new Map(QVERSES.map(v=>[v.key,v]));
function surahVerses(n){return QVERSES.filter(v=>v.surah===n)}
function getSurah(n){return LML_QURAN.surahs[n-1]}
function arabicIndicNumber(n){return String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[Number(d)]);}
async function api(url){const c=new AbortController();const t=setTimeout(()=>c.abort(),9000);try{const r=await fetch(url,{headers:{Accept:"application/json"},signal:c.signal});if(!r.ok)throw new Error(`${r.status} ${r.statusText}`);return await r.json()}finally{clearTimeout(t)}}
function rememberProgress(key){
 try{
  localStorage.setItem("lml-quran-progress-v1",key);
  const day=localDayKey(),store=JSON.parse(localStorage.getItem("lml-quran-daily-v1")||"{}");
  if(store.date!==day){store.date=day;store.keys=[]}
  if(!store.keys.includes(key))store.keys.push(key);
  localStorage.setItem("lml-quran-daily-v1",JSON.stringify(store));
 }catch{}
 setProgressUI();
}
function localDayKey(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function dailyReadCount(){try{const x=JSON.parse(localStorage.getItem("lml-quran-daily-v1")||"{}");return x.date===localDayKey()?(x.keys||[]).length:0}catch{return 0}}
function memorizedCount(){try{return JSON.parse(localStorage.getItem("lml-quran-memorized-v1")||"[]").length}catch{return 0}}
function readProgress(){return localStorage.getItem("lml-quran-progress-v1")||"1:1"}
function bookmarks(){try{return JSON.parse(localStorage.getItem("lml-quran-bookmarks-v1")||"[]")}catch{return[]}}
function saveBookmarks(a){localStorage.setItem("lml-quran-bookmarks-v1",JSON.stringify(a))}
function isBookmarked(k){return bookmarks().includes(k)}
function ayahNotes(){try{return JSON.parse(localStorage.getItem("lml-quran-notes-v1")||"{}")}catch{return {}}}
function saveAyahNote(k,value){const n=ayahNotes();if(value.trim())n[k]={text:value.trim(),updatedAt:new Date().toISOString()};else delete n[k];localStorage.setItem("lml-quran-notes-v1",JSON.stringify(n));}
function renderNotes(){const n=ayahNotes(),keys=Object.keys(n).sort((a,b)=>{const [as,aa]=a.split(":").map(Number),[bs,ba]=b.split(":").map(Number);return as-bs||aa-ba});$("#surahHead").innerHTML=`<div class="search-head"><h3>📝 My Ayah Notes</h3><p>${keys.length} saved note(s), stored privately in this browser.</p><button id="closeSearch">← Back to Quran</button><button id="exportQuranData">Export Backup</button><label class="backup-import">Import Backup <input id="importQuranData" type="file" accept="application/json"></label></div>`;$("#closeSearch").onclick=()=>loadSurah(currentSurah,1);$("#quranList").innerHTML=keys.length?keys.map(k=>`<article class="search-result"><b>Quran ${k}</b><p>${esc(n[k].text)}</p><button data-open="${k}">Open Ayah</button><button data-edit-note="${k}">Edit</button></article>`).join(""):`<div class="empty-state">No notes yet. Open any Ayah and choose “Add Note”.</div>`;$("#quranList").querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{const [sn,an]=b.dataset.open.split(":").map(Number);loadSurah(sn,an)});$("#quranList").querySelectorAll("[data-edit-note]").forEach(b=>b.onclick=()=>editAyahNote(b.dataset.editNote));$("#exportQuranData").onclick=exportQuranBackup;$("#importQuranData").onchange=importQuranBackup;}
function editAyahNote(k){const current=ayahNotes()[k]?.text||"";const value=prompt(`Your personal note for Quran ${k}:`,current);if(value===null)return;saveAyahNote(k,value);status(value.trim()?"Ayah note saved on this device.":"Ayah note removed.","ok");if($("#notesView"))renderNotes();}
function exportQuranBackup(){const payload={app:"Mishkat Al-Bayan Quran Reader",version:1,exportedAt:new Date().toISOString(),bookmarks:bookmarks(),notes:ayahNotes(),progress:localStorage.getItem("lml-quran-progress-v1")||"1:1",daily:JSON.parse(localStorage.getItem("lml-quran-daily-v1")||"{}"),memorized:JSON.parse(localStorage.getItem("lml-quran-memorized-v1")||"[]"),settings:settings};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="mishkat-al-bayan-quran-backup.json";a.click();URL.revokeObjectURL(url);status("Backup file created. Keep it safe to restore on another device.","ok");}
function importQuranBackup(e){const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const d=JSON.parse(reader.result);if(d.app!=="Mishkat Al-Bayan Quran Reader"||!Array.isArray(d.bookmarks)||typeof d.notes!=="object")throw new Error("invalid");saveBookmarks(d.bookmarks.filter(k=>BYKEY.has(k)));localStorage.setItem("lml-quran-notes-v1",JSON.stringify(d.notes));if(d.progress&&BYKEY.has(d.progress))localStorage.setItem("lml-quran-progress-v1",d.progress);if(d.daily)localStorage.setItem("lml-quran-daily-v1",JSON.stringify(d.daily));if(Array.isArray(d.memorized))localStorage.setItem("lml-quran-memorized-v1",JSON.stringify(d.memorized.filter(k=>BYKEY.has(k))));if(d.settings&&typeof d.settings==="object"){settings={...settings,...d.settings};saveSettings();applyTheme()}status("Backup restored on this device.","ok");renderNotes()}catch{status("This backup file is not valid for Mishkat Al-Bayan.","error")}};reader.readAsText(file);}
function toggleBookmark(k){let b=bookmarks();b=b.includes(k)?b.filter(x=>x!==k):[...b,k];saveBookmarks(b);renderVerseActions(k)}
function quranHTML(){return `<div id="quranLibrary" data-reader-mode="quran"></div>`}
function setMode(mode){readerMode=["tafsir","translation","wordbyword"].includes(mode)?mode:"quran";settings={...loadSettings(),...loadModeSettings(readerMode)};applyTheme();if(root?.isConnected){applyReaderMode();if(readerMode==="translation"&&settings.showTranslations){loadSelectedTranslations(currentSurah).then(renderVerses).catch(()=>{})}else{translations={};renderVerses()}}}

async function mount(targetId="quranLibrary"){
 root=document.getElementById(targetId);if(!root)return;
 autoScroll=settings.autoScroll!==false;
 renderShell();
 const p=readProgress(); const [ps,pa]=p.split(":").map(Number);
 currentSurah=ps||1;
 await loadSurah(currentSurah,pa||1);
 const picker=document.getElementById("surahPicker"),toggle=document.getElementById("surahListToggle");if(picker){picker.hidden=false;toggle?.setAttribute("aria-expanded","true")}
}
function renderShell(){
 root.innerHTML=`<section class="quran-app">
  <div class="quran-hero"><div class="quran-hero-copy"><span class="quran-eyebrow">MISHKAT AL-BAYAN · QURAN & ISLAMIC LEARNING</span><h2 id="readerHeading">Quran — Arabic Reading</h2><p id="readerSubheading">Arabic Quran text only. Translation, Tafseer and word-by-word study have their own sections.</p><div class="quran-mode-switch" role="tablist" aria-label="Quran study mode"><button type="button" id="modeQuran" role="tab">Arabic Quran</button><button type="button" id="modeTafseer" role="tab" hidden>Tafseer</button></div></div><div class="quran-progress-box"><b id="qProgressText">Continue reading</b><span id="qProgressKey"></span><button id="continueBtn">Continue Reading</button></div></div>
  <div class="quran-toolbar quran-navline">
   <button id="surahListToggle" type="button" aria-expanded="true">☷ Surah List</button>
   <label>Surah <select id="surahSelect">${LML_QURAN.surahs.map(s=>`<option value="${s.number}">${s.number}. ${esc(s.name)} — ${s.ayahs}</option>`).join("")}</select></label>
   <label>Juz <select id="juzSelect"><option value="">Select Juz</option>${Array.from({length:30},(_,i)=>`<option value="${i+1}">Juz ${i+1}</option>`).join("")}</select></label>
   <label>Page <input id="pageJump" type="number" min="1" max="604" placeholder="1–604"></label><button id="pageBtn">Go</button><label>Hizb <select id="hizbSelect"><option value="">Select Hizb</option>${Array.from({length:240},(_,i)=>`<option value="${i+1}">Hizb ${i+1}</option>`).join("")}</select></label>
   <label>Ayah <input id="ayahJump" type="number" min="1" placeholder="Ayah"></label><button id="jumpBtn">Go</button>
   <button id="bookmarkView">🔖 Bookmarks</button><button id="notesView">📝 My Notes</button><button id="progressView">📊 My Progress</button>
  </div>
  <section class="surah-picker" id="surahPicker" aria-label="All 114 Surahs">
   <div class="surah-picker-head"><div><b>114 Surahs</b><small>Choose a Surah to begin reading</small></div><input id="surahFilter" type="search" placeholder="Search Surah name or number"></div>
   <div class="surah-picker-grid" id="surahPickerGrid">${LML_QURAN.surahs.map(s=>`<button type="button" class="surah-choice" data-surah="${s.number}"><span class="surah-choice-num">${s.number}</span><span><b>${esc(s.name)}</b><small>${s.ayahs} Ayat · ${s.revelation}</small></span></button>`).join("")}</div>
  </section>
  <div class="quran-search"><input id="qSearch" placeholder="Search Arabic, English or Urdu…"><select id="searchScope"><option value="local">Arabic in full Quran</option><option value="en">English translation</option><option value="ur">Urdu translation</option></select><button id="searchBtn">Search</button></div>
  <div id="quranStatus" class="quran-status" role="status"></div>
  <section id="tafsirStudio" class="tafsir-studio" aria-label="Tafseer study workspace">
   <div class="tafsir-studio-head"><span class="tafsir-kicker">MISHKAT AL-BAYAN · TAFSEER</span><h3>Study an Ayah in depth</h3><p>Select a Surah and Ayah to view the existing source-based Tafseer. Quran text and source content are not rewritten.</p></div>
   <div class="tafsir-selectors"><label>Surah<select id="tafsirSurahSelect">${LML_QURAN.surahs.map(s=>`<option value="${s.number}">${s.number}. ${esc(s.name)}</option>`).join("")}</select></label><label>Ayah number<input id="tafsirAyahSelect" type="number" min="1" value="1"></label><label>Tafseer language<select id="tafsirLanguage"><option value="en">English</option><option value="ur">اردو</option><option value="hi">हिन्दी</option><option value="ar">العربية</option><option value="bn">বাংলা</option><option value="fr">Français</option><option value="id">Bahasa Indonesia</option><option value="ru">Русский</option><option value="tr">Türkçe</option><option value="fa">فارسی</option><option value="zh">中文</option><option value="ja">日本語</option><option value="ml">മലയാളം</option><option value="ps">پښتو</option><option value="ta">தமிழ்</option><option value="th">ไทย</option></select></label><button type="button" id="loadTafseerStudio">Open Tafseer</button></div>
   <div id="tafsirAyahPreview" class="tafsir-ayah-preview" aria-live="polite"></div>
   <div id="tafsirStudioContent" class="tafsir-studio-content"><div class="tafsir-empty"><span>۞</span><b>Select an Ayah to begin</b><p>Your existing Tafseer source will appear here when available.</p></div></div>
  </section>
  <div id="surahHead"></div><div id="quranList"></div>

  <div class="quran-bottom"><button id="prevSurah">← Previous Surah</button><button id="nextSurah">Next Surah →</button></div>
  <div class="quran-credit">Qur'an text: local Tanzil/Uthmani dataset supplied with this project. Translations and recitation are streamed from AlQuran Cloud / Islamic Network. Tafseer source: existing spa5k Quran.com tafsir dataset. Translation copyrights remain with their respective translators.</div>
 </section>`;
 bindShell();
}
function bindShell(){
 $("#surahSelect").value=String(currentSurah);
 $("#tafsirSurahSelect").value=String(currentSurah);
 $("#tafsirLanguage").value=settings.tafsirLanguage||"en";
 $("#modeQuran").onclick=()=>setMode("quran");
 $("#modeTafseer").onclick=()=>setMode("tafsir");
 $("#loadTafseerStudio").onclick=loadTafseerStudio;
 $("#tafsirSurahSelect").onchange=()=>{const sn=+$("#tafsirSurahSelect").value;$("#tafsirAyahSelect").max=getSurah(sn).ayahs;$("#tafsirAyahSelect").value=1};
 $("#tafsirLanguage").onchange=e=>{settings.tafsirLanguage=e.target.value;saveSettings()};
 applyReaderMode();
 $("#surahSelect").onchange=()=>loadSurah(+$("#surahSelect").value,1);
 const picker=$("#surahPicker");
 $("#surahListToggle").onclick=()=>{const open=picker.hidden;picker.hidden=!open;$("#surahListToggle").setAttribute("aria-expanded",String(open));};
 $("#surahPickerGrid").querySelectorAll("[data-surah]").forEach(b=>b.onclick=()=>loadSurah(+b.dataset.surah,1));
 $("#surahFilter").oninput=e=>{const q=e.target.value.trim().toLowerCase();$("#surahPickerGrid").querySelectorAll("[data-surah]").forEach(b=>{b.hidden=!(`${b.dataset.surah} ${b.innerText}`).toLowerCase().includes(q)})};
 $("#juzSelect").onchange=async e=>{if(e.target.value)await loadJuz(+e.target.value)};
 $("#hizbSelect").onchange=async e=>{if(e.target.value)await loadHizb(+e.target.value)};
 $("#pageBtn").onclick=async()=>{const n=+$("#pageJump").value;if(n)await loadPage(n)};
 $("#jumpBtn").onclick=()=>{let a=+$("#ayahJump").value;if(a)scrollToKey(`${currentSurah}:${a}`)};
 $("#rangeBtn").onclick=()=>{let a=+$("#rangeFrom").value,b=+$("#rangeTo").value;if(a&&b)playRange(`${currentSurah}:${a}`,`${currentSurah}:${b}`)};
 if($("#prevAudio"))$("#prevAudio").onclick=()=>stepAudio(-1);
 if($("#nextAudio"))$("#nextAudio").onclick=()=>stepAudio(1);
 if($("#pauseAudio"))$("#pauseAudio").onclick=()=>audio?.pause();
 if($("#repeatAyah"))$("#repeatAyah").onclick=()=>{if(audioQueue.length){repeatMode="ayah";audio?.play()}};
 if($("#repeatOff"))$("#repeatOff").onclick=()=>{repeatMode="none"};
 if($("#audioSpeed"))$("#audioSpeed").onchange=e=>{if(audio)audio.playbackRate=+e.target.value};
 if($("#audioVolume"))$("#audioVolume").oninput=e=>{if(audio)audio.volume=+e.target.value};
 if($("#audioScroll"))$("#audioScroll").onchange=e=>{autoScroll=e.target.checked;settings.autoScroll=autoScroll;saveSettings()};
 $("#continueBtn").onclick=()=>{let [s,a]=readProgress().split(":").map(Number);loadSurah(s,a)};
 $("#bookmarkView").onclick=renderBookmarks;
 $("#notesView").onclick=renderNotes;
 const settingsBtn=$("#settingsBtn");if(settingsBtn)settingsBtn.onclick=openSettings;
 $("#searchBtn").onclick=searchQuran;
 $("#qSearch").onkeydown=e=>{if(e.key==="Enter")searchQuran()};
 $("#prevSurah").onclick=()=>currentSurah>1&&loadSurah(currentSurah-1,1);
 $("#nextSurah").onclick=()=>currentSurah<114&&loadSurah(currentSurah+1,1);
}
function applyReaderMode(){
 if(!root?.isConnected)return;
 const taf=readerMode==="tafsir",one=s=>root.querySelector(s);
 root.classList.toggle("is-tafsir-mode",taf);
 const q=one("#modeQuran"),t=one("#modeTafseer");
 if(q){q.classList.toggle("active",readerMode==="quran");q.setAttribute("aria-selected",String(readerMode==="quran"))}
 if(t){t.classList.toggle("active",taf);t.setAttribute("aria-selected",String(taf))}
 const heading=one("#readerHeading"),subheading=one("#readerSubheading");
 const titles={quran:"Quran — Arabic Reading",translation:"Quran Translation",wordbyword:"Quran Word by Word",tafsir:"Tafseer Study"};
 const descriptions={quran:"Arabic Quran text only. Translation, Tafseer and word-by-word study have their own sections.",translation:"Read the original Arabic alongside your selected translation.",wordbyword:"Study individual Quran words and their meanings. Select an Ayah to load its word analysis.",tafsir:"Study the selected Ayah through the available source-based Tafseer."};
 if(heading)heading.textContent=titles[readerMode]||titles.quran;
 if(subheading)subheading.textContent=descriptions[readerMode]||descriptions.quran;
 const studio=one("#tafsirStudio"),list=one("#quranList"),head=one("#surahHead"),search=one(".quran-search");
 if(studio)studio.hidden=!taf;if(list)list.hidden=taf;if(head)head.hidden=taf;if(search)search.hidden=taf;
 root.classList.toggle("reader-arabic-only",readerMode==="quran");
 root.classList.toggle("reader-translation-mode",readerMode==="translation");
 root.classList.toggle("reader-word-mode",readerMode==="wordbyword");
 const scope=one("#searchScope");if(scope){scope.innerHTML=readerMode==="translation"?'<option value="local">Arabic text</option><option value="en">English translation</option><option value="ur">Urdu translation</option>':'<option value="local">Arabic Quran text only</option>';scope.value="local";}
}
function status(t,type=""){let el=$("#quranStatus");if(el){el.textContent=t;el.className="quran-status "+type}}
function setProgressUI(){let p=readProgress();$("#qProgressKey").textContent=p;$("#qProgressText").textContent=`Last position: ${p}`;const b=$("#qProgressText");if(b)b.title=`Today: ${dailyReadCount()} ayat read`; }

async function loadSurah(n,focusAyah=1){
 const picker=$("#surahPicker");if(picker)picker.hidden=true;const listToggle=$("#surahListToggle");if(listToggle)listToggle.setAttribute("aria-expanded","false");
 currentSurah=n;$("#surahSelect").value=String(n);if($("#tafsirSurahSelect")){$("#tafsirSurahSelect").value=String(n);$("#tafsirAyahSelect").max=getSurah(n).ayahs}setProgressUI();status("Loading Surah…");
 const s=getSurah(n); verses=surahVerses(n);translations={};
 // Render the complete local Arabic Quran immediately. External translations must never block the reader.
 renderHeader(s);renderVerses();
 if(focusAyah) setTimeout(()=>scrollToKey(`${n}:${focusAyah}`,false),100);
 loadMeta(n).then(()=>renderMetaBits()).catch(()=>{});
 status(`${s.name} loaded — ${s.ayahs} ayat`,"ok");
 // Load optional translations in the background and refresh only after they arrive.
 if(readerMode==="translation")loadSelectedTranslations(n).then(()=>{renderVerses();if(focusAyah)setTimeout(()=>scrollToKey(`${n}:${focusAyah}`,false),50)}).catch(()=>{});
}
async function loadSelectedTranslations(n){
 if(readerMode!=="translation"||!settings.showTranslations||!settings.selected.length)return;
 const jobs=settings.selected.filter(k=>editions[k]).map(async k=>{
  try{
   let j;
   // Use AlQuran Cloud consistently for all configured translation editions.
   // The Hindi edition key is hi.hindi; it is not a QuranEnc translation key.
   j=await api(`${API}/surah/${n}/${editions[k].id}`);
   const arr=j.data?.ayahs||[];
   translations[k]=arr.map(x=>({numberInSurah:x.numberInSurah??x.aya,text:x.text??x.translation??""}));
  }catch(e){console.warn("Translation unavailable",k,e);translations[k]=[]}
 });
 await Promise.all(jobs);
}
function renderHeader(s){
 const lang=settings.language||"en";
 $("#surahHead").innerHTML=`<div class="surah-header surah-collapsible"><button type="button" class="surah-collapse-toggle" id="surahCollapseToggle" aria-expanded="true"><span class="surah-number">${s.number}</span><span class="surah-title-block"><h3>${esc(s.name)}</h3><p>${s.ayahs} Ayat · ${s.revelation} · <span id="surahMeta">Juz metadata loading…</span> · <span id="memoryMeta">Memorized 0/${s.ayahs}</span></p></span><span class="surah-chevron">⌄</span></button><div class="surah-tools" id="surahHeaderTools"><button id="infoBtn">ℹ Surah info</button><button id="playSurah">▶ Play Surah</button><button id="stopAudio">■ Stop</button></div></div>${s.number!==1&&s.number!==9?`<div class="opening-bismillah" lang="ar" dir="rtl">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>`:""}`;
 $("#surahCollapseToggle").onclick=()=>{const tools=$("#surahHeaderTools"),open=tools.hidden;tools.hidden=!open;$("#surahCollapseToggle").setAttribute("aria-expanded",String(open));};
 $("#infoBtn").onclick=()=>loadSurahInfo(s.number,lang);
 $("#playSurah").onclick=()=>{audioQueue=verses.map(v=>v.key);queueIndex=0;repeatMode="surah";playCurrentAudio()};
 $("#stopAudio").onclick=stopAudio;
}
function renderVerses(){
 const list=$("#quranList"); if(!list)return;
 list.classList.toggle("quran-continuous",settings.layout==="continuous");list.innerHTML=verses.map(v=>verseHTML(v)).join("");
 bindVerseButtons();
}
function verseHTML(v){
 const trs=Object.entries(translations).map(([k,arr])=>{let source=translations[`${k}:${v.surah}`]||arr;let x=source.find(a=>a.numberInSurah===v.ayah);return x?`<div class="translation ${editions[k].dir}" data-lang="${k}"><small>${esc(editions[k].label)}</small><div>${x.text}</div></div>`:""}).join("");
 return `<article class="ayah-card ${isBookmarked(v.key)?"bookmarked":""}" id="ayah-${v.key.replace(":","-")}" data-key="${v.key}">
 <div class="ayah-top"><span class="ayah-ref">${v.key}</span><span class="ayah-badges" id="meta-${v.key.replace(":","-")}"></span></div>
 <div class="ayah-arabic" style="font-size:${settings.fontSize}px;font-family:${settings.arabicFont==='uthmani'?"Noto Naskh Arabic, KFGQPC KSA Regular, serif":settings.arabicFont==='indopak'?"Noto Nastaliq Urdu, serif":"KFGQPC KSA Regular, serif"}" dir="rtl" lang="ar"><span class="ayah-arabic-text">${v.text}</span><span class="quran-ayah-end" aria-label="آیت ${arabicIndicNumber(v.ayah)}">۝${arabicIndicNumber(v.ayah)}</span></div>
 ${readerMode==="translation"&&settings.showTranslations?`<div class="translations" style="font-size:${settings.translationSize}px">${trs||`<div class="translation muted">Translation is unavailable for this passage.</div>`}</div>`:""}
 <div class="ayah-actions">
  <button data-action="play">▶ Listen</button>${readerMode==="wordbyword"?`<button data-action="word">🔤 Study words</button>`:""}${readerMode==="quran"?`<button data-action="practice">🎯 Practice</button>`:""}
  <button data-action="bookmark">${isBookmarked(v.key)?"🔖 Saved":"🔖 Bookmark"}</button><button data-action="note">📝 Note</button><button data-action="copy">⧉ Copy</button><button data-action="share">↗ Share</button>
 </div><div class="ayah-extra" id="extra-${v.key.replace(":","-")}"></div></article>`;
}
function bindVerseButtons(){
 document.querySelectorAll(".ayah-card").forEach(card=>{
  const k=card.dataset.key;
  card.querySelectorAll("button[data-action]").forEach(b=>b.onclick=()=>verseAction(k,b.dataset.action));
  card.onclick=()=>rememberProgress(k);
 });
 updateVersePlayButtons();
}
function updateVersePlayButtons(){
 const activeKey=audio&&!audio.paused&&!audio.ended&&audioQueue.length?audioQueue[queueIndex]:null;
 document.querySelectorAll(".ayah-card").forEach(card=>{
  const b=card.querySelector('button[data-action="play"]');if(!b)return;
  const playing=!!activeKey&&card.dataset.key===activeKey;
  b.textContent=playing?"⏸ Pause":"▶ Listen";
  b.setAttribute("aria-label",playing?"Pause recitation":"Play Ayah");
  b.classList.toggle("audio-playing",playing);
 });
}
function renderVerseActions(k){let c=document.querySelector(`[data-key="${k}"]`);if(!c)return;c.classList.toggle("bookmarked",isBookmarked(k));let b=c.querySelector('[data-action="bookmark"]');if(b)b.textContent=isBookmarked(k)?"🔖 Saved":"🔖 Bookmark"}
async function verseAction(k,a){
 rememberProgress(k);setProgressUI();
 if(a==="play")return playVerse(k);
 if(a==="word")return showWords(k);
 if(a==="tafsir")return showTafsir(k);
 if(a==="practice")return showPractice(k);
 if(a==="bookmark")return toggleBookmark(k);
 if(a==="note")return editAyahNote(k);
 if(a==="copy")return copyVerse(k);
 if(a==="share")return shareVerse(k);
}
function scrollToKey(k,focus=true){let el=document.getElementById("ayah-"+k.replace(":","-"));if(el){el.scrollIntoView({behavior:"smooth",block:"center"});if(focus){el.classList.add("manual-focus");setTimeout(()=>el.classList.remove("manual-focus"),1200)}}else status("That Ayah is not in the current view.","warn")}
function highlight(k){document.querySelectorAll(".ayah-card.playing").forEach(x=>x.classList.remove("playing"));let el=document.querySelector(`[data-key="${k}"]`);if(el){el.classList.add("playing");if(autoScroll)el.scrollIntoView({behavior:"smooth",block:"center"})}}
async function playVerse(k){await playQueue([k],"verse")}
async function playRange(from,to){let a=QVERSES.findIndex(v=>v.key===from),b=QVERSES.findIndex(v=>v.key===to);if(a<0||b<0)return;audioQueue=QVERSES.slice(Math.min(a,b),Math.max(a,b)+1).map(v=>v.key);queueIndex=0;repeatMode="range";repeatFrom=from;repeatTo=to;playCurrentAudio()}
function audioUrl(k){let v=BYKEY.get(k);return `${AUDIO}/${String(v.global+1).padStart(1,"0")}.mp3`}
async function playQueue(keys,mode="queue"){audioQueue=keys;queueIndex=0;repeatMode=mode;playCurrentAudio()}
function stepAudio(delta){if(!audioQueue.length){const p=readProgress();audioQueue=[p];queueIndex=0}queueIndex=Math.max(0,Math.min(audioQueue.length-1,queueIndex+delta));repeatMode="none";playCurrentAudio()}
function playCurrentAudio(){
 if(!audioQueue.length)return;
 const k=audioQueue[queueIndex];highlight(k);rememberProgress(k);
 if(audio){audio.pause();audio.src=""}
 audio=new Audio(audioUrl(k));audio.preload="auto";audio.playbackRate=+(document.getElementById("audioSpeed")?.value||settings.audioSpeed||1);audio.volume=+(document.getElementById("audioVolume")?.value||1);
 audio.onplay=()=>{updateVersePlayButtons();status(`Playing Mishary Rashid Alafasy — ${k}`,"ok")};
 audio.onpause=updateVersePlayButtons;
 audio.onended=()=>{if(repeatMode==="ayah"){playCurrentAudio();return}if(queueIndex<audioQueue.length-1&&settings.autoPlayNext!==false){queueIndex++;playCurrentAudio()}else if(repeatMode==="surah"){queueIndex=0;playCurrentAudio()}else stopAudio()};
 audio.onerror=()=>{status(`Audio could not be loaded for ${k}. Please check your connection and try again.`,"error")};
 audio.play().catch(()=>status("Tap Listen again to start audio. Browser autoplay rules may block playback.","warn"));
}
function stopAudio(){if(audio){audio.pause();audio.currentTime=0}document.querySelectorAll(".ayah-card.playing").forEach(x=>x.classList.remove("playing"));audioQueue=[];queueIndex=0;updateVersePlayButtons()}
function playCurrentRepeat(k){audioQueue=[k];queueIndex=0;repeatMode="ayah";playCurrentAudio()}
async function showWords(k){
 const box=document.querySelector("#extra-"+k.replace(":","-"));if(!box)return;
 const lang=settings.language||"en";
 box.innerHTML=`<div class="loading">Loading word-by-word meanings…</div>`;
 try{
  const j=await api(`${QDC}/verses/by_key/${encodeURIComponent(k)}?words=true&word_translation_language=${encodeURIComponent(lang)}`);
  const words=(j.verse||j.data||{}).words||[];
  if(!words.length)throw new Error("No word data");
  const label=lang==="ur"?"اردو":lang==="hi"?"हिन्दी":"English";
  box.innerHTML=`<div class="word-panel ${lang!=="en"?"rtl-soft":""}"><b>Word-by-word — ${label}</b><div class="word-grid">${words.filter(w=>w.char_type_name==="word"||!w.char_type_name).map(w=>`<span><strong>${esc(w.text_uthmani||w.text)}</strong><small>${esc(w.translation?.text||w.translation_en||w.translation?.[lang]||"")}</small></span>`).join("")}</div><small>Source: Quran.com/QDC word data.</small></div>`;
 }catch(e){box.innerHTML=`<div class="quran-error">Word-by-word data is temporarily unavailable for this language. Arabic and the selected verse translation remain available.</div>`}
}
async function loadTafseerStudio(){
 const sn=+$("#tafsirSurahSelect").value,an=+$("#tafsirAyahSelect").value,lang=$("#tafsirLanguage").value;
 if(!sn||!an||an<1||an>getSurah(sn).ayahs){status("Please choose a valid Surah and Ayah number.","warn");return}
 settings.tafsirLanguage=lang;saveSettings();
 const v=BYKEY.get(`${sn}:${an}`);const preview=$("#tafsirAyahPreview");
 preview.innerHTML=`<div class="tafsir-preview-ref">SURAH ${sn} · AYAH ${an}</div><div class="tafsir-preview-arabic" dir="rtl">${v?.text||""}</div>`;
 const box=$("#tafsirStudioContent");box.innerHTML=`<div class="loading">Loading the existing Tafseer source…</div>`;
 if(sn!==currentSurah)await loadSurah(sn,an);else rememberProgress(`${sn}:${an}`);
 await showTafsir(`${sn}:${an}`,box);
 status(`Tafseer request: ${getSurah(sn).name} · Ayah ${an}`,"ok");
}
async function showTafsir(k,targetBox=null){
 const box=targetBox||document.querySelector("#extra-"+k.replace(":","-"));if(!box)return;
 const lang=settings.tafsirLanguage||"en";
 box.innerHTML=`<div class="loading">Loading verified Tafseer…</div>`;
 try{
  const [sn,an]=k.split(":").map(Number);
  let title="",txt="",source="",edition=tafsirEditions[lang];
  if(lang==="hi"){
   const j=await api(`${QENC}/translation/aya/hindi_mokhtasar/${sn}/${an}`);
   txt=j.translation||"";title="हिन्दी — Al-Mukhtasar";source="QuranEnc.com — Hindi Al-Mukhtasar";
  }else{
   if(!edition)throw new Error("edition unavailable");
   const j=await api(`${TAFSIR}/${edition.slug}/${sn}/${an}.json`);
   txt=typeof j==="string"?j:(j.text||j.tafsir||j.content||j.ayah||"");
   title=edition.title;source=edition.source;
  }
  if(!txt)throw new Error("empty");
  const rtl=edition?.dir==="rtl"||lang==="hi";
  box.innerHTML=`<div class="tafsir-panel ${rtl?"rtl":""}" dir="${rtl?"rtl":"ltr"}"><b>${title}</b><p style="font-size:${settings.tafsirSize||16}px">${esc(txt)}</p><small>Source: ${esc(source)}. Tafseer is displayed as source text and is not AI-generated.</small></div>`;
 }catch(e){box.innerHTML=`<div class="quran-error">Verified Tafseer text could not be loaded right now. No generated explanation is shown.</div>`}
}
function showPractice(k){
 const box=document.querySelector("#extra-"+k.replace(":","-"));if(!box)return;
 box.innerHTML=`<div class="practice-panel"><b>Memorization practice — ${k}</b><p>Listen, pause, recite aloud, then mark this Ayah as practiced.</p><div><button data-practice-play>▶ Listen</button><button data-practice-done>✓ Mark practiced</button></div><span id="practiceMsg"></span></div>`;
 box.querySelector("[data-practice-play]").onclick=()=>playCurrentRepeat(k);
 box.querySelector("[data-practice-done]").onclick=()=>{markMemorized(k);box.querySelector("#practiceMsg").textContent="Practice saved on this device. ⭐"};
}
function markMemorized(k){let p;try{p=JSON.parse(localStorage.getItem("lml-quran-memorized-v1")||"[]")}catch{p=[]}if(!p.includes(k))p.push(k);localStorage.setItem("lml-quran-memorized-v1",JSON.stringify(p))}
function copyVerse(k){
 const v=BYKEY.get(k);const c=document.querySelector(`[data-key="${k}"]`);
 const tr=[...c.querySelectorAll(".translation")].map(x=>x.innerText).join("\n");
 navigator.clipboard?.writeText(`${v.text}\n\n${tr}\n\n(${k})`).then(()=>status("Ayah copied.","ok")).catch(()=>status("Copy permission was blocked by the browser.","warn"));
}
async function shareVerse(k){
 const v=BYKEY.get(k),text=`${v.text}\n\nQuran ${k}`;
 if(navigator.share){try{await navigator.share({title:`Quran ${k}`,text})}catch{}}
 else{await navigator.clipboard?.writeText(text);status("Verse copied for sharing.","ok")}
}
async function loadMeta(n){
 if(metaCache[n])return metaCache[n];
 try{const j=await api(`${API}/surah/${n}/quran-uthmani`);metaCache[n]=j.data.ayahs||[];return metaCache[n]}catch{return[]}
}
function renderMetaBits(){
 const arr=metaCache[currentSurah]||[];
 arr.forEach(x=>{let el=document.getElementById("meta-"+x.numberInSurah);if(!el)return;el.innerHTML=`${x.juz?`<span>Juz ${x.juz}</span>`:""}${x.ruku?`<span>Ruku ${x.ruku}</span>`:""}${x.page?`<span>Page ${x.page}</span>`:""}${x.sajda?`<span class="sajda">Sajdah</span>`:""}`});
 const first=arr[0];if(first&&$("#surahMeta"))$("#surahMeta").textContent=`Juz ${first.juz||"—"} · Page ${first.page||"—"}`;const mem=new Set(JSON.parse(localStorage.getItem("lml-quran-memorized-v1")||"[]"));const done=verses.filter(v=>mem.has(v.key)).length;if($("#memoryMeta"))$("#memoryMeta").textContent=`Memorized ${done}/${getSurah(currentSurah).ayahs}`;
}
async function loadHizb(n){
 status(`Loading Hizb ${n}…`);
 try{
  const quarter=(n-1)*4+1;const j=await api(`${API}/hizbQuarter/${quarter}/quran-uthmani`);
  const first=j.data?.ayahs?.[0];if(!first)throw new Error("empty");
  await loadSurah(first.surah.number,first.numberInSurah);
  status(`Hizb ${n} begins at ${first.surah.number}:${first.numberInSurah} (first quarter).`,"ok");
 }catch(e){status("Hizb data could not be loaded. Please try again.","error")}
}
async function loadPage(n){
 status(`Loading Mushaf page ${n}…`);
 try{
  const j=await api(`${API}/page/${n}/quran-uthmani`);
  const first=j.data?.ayahs?.[0];if(!first)throw new Error("empty");
  await loadSurah(first.surah.number,first.numberInSurah);
  status(`Mushaf page ${n} begins at ${first.surah.number}:${first.numberInSurah}. Page metadata is supplied by AlQuran Cloud.`,"ok");
 }catch(e){status("Page data could not be loaded. Please check the page number and connection.","error")}
}
async function loadJuz(n){
 status(`Loading Juz ${n}…`);
 try{
  if(!juzCache[n])juzCache[n]=(await api(`${API}/juz/${n}/quran-uthmani`)).data;
  const arr=juzCache[n].ayahs||[]; if(!arr.length)throw new Error("empty");
  const first=arr[0],last=arr[arr.length-1];
  const start=QVERSES.findIndex(v=>v.key===`${first.surah.number}:${first.numberInSurah}`);
  const end=QVERSES.findIndex(v=>v.key===`${last.surah.number}:${last.numberInSurah}`);
  if(start<0||end<0)throw new Error("mapping failed");
  const subset=QVERSES.slice(start,end+1);
  verses=subset; currentSurah=first.surah.number; translations={};
  // Fetch selected translations for each surah represented in this Juz.
  const surahs=[...new Set(subset.map(v=>v.surah))];
  if(readerMode==="translation"&&settings.showTranslations){
   await Promise.all(surahs.map(async sn=>{
    await Promise.all(settings.selected.filter(k=>editions[k]).map(async k=>{
     try{
      const j=await api(`${API}/surah/${sn}/${editions[k].id}`);
      translations[`${k}:${sn}`]=j.data.ayahs||[];
     }catch{translations[`${k}:${sn}`]=[]}
    }));
   }));
  }
  $("#surahHead").innerHTML=`<div class="surah-header"><div><span class="surah-number">J${n}</span><div><h3>Juz ${n}</h3><p>${first.key} → ${last.key} · ${subset.length} Ayat in this Juz</p></div></div><div class="surah-tools"><button id="playJuz">▶ Play Juz</button><button id="backToSurah">↩ Current Surah</button></div></div>`;
  $("#playJuz").onclick=()=>{audioQueue=subset.map(v=>v.key);queueIndex=0;repeatMode="range";playCurrentAudio()};
  $("#backToSurah").onclick=()=>loadSurah(currentSurah,first.numberInSurah);
  renderVerses();
  status(`Juz ${n} loaded — ${subset.length} Ayat`,"ok");
 }catch(e){console.warn(e);status("Juz data could not be loaded. Please try again.","error")}
}
async function loadSurahInfo(n,lang){
 const box=document.createElement("dialog");box.className="quran-info-dialog";box.innerHTML=`<div><button class="close-info">×</button><h3>Surah ${n} information</h3><p>Loading…</p></div>`;document.body.appendChild(box);box.showModal();box.querySelector(".close-info").onclick=()=>box.close();
 try{
  const j=await api(`${QDC}/chapters/${n}/info?language=${lang==="ur"?"ur":"en"}`);
  const info=j.chapter_info||j.info||j.data||{};const txt=info.text||info.short_text||info.content||"";
  box.querySelector("p").innerHTML=txt?esc(txt).replace(/\n/g,"<br>"):`${esc(getSurah(n).name)} — ${getSurah(n).ayahs} Ayat · ${getSurah(n).revelation}`;
 }catch{box.querySelector("p").textContent=`${getSurah(n).name} — ${getSurah(n).ayahs} Ayat · ${getSurah(n).revelation}. A full introduction could not be loaded at this time.`}
}
async function searchQuran(){
 const q=$("#qSearch").value.trim();if(!q)return;
 const scope=$("#searchScope").value;status("Searching…");
 if(scope==="local"){
  const needle=q.normalize("NFKC").toLowerCase();const hits=QVERSES.filter(v=>v.text.normalize("NFKC").toLowerCase().includes(needle)).slice(0,100);
  showSearchResults(hits.map(v=>({key:v.key,text:v.text,kind:"Arabic"})),q);return;
 }
 try{
  const ed=editions[scope].id;const j=await api(`${API}/search/${encodeURIComponent(q)}/all/${ed}`);const hits=(j.data?.matches||[]).slice(0,100);
  showSearchResults(hits.map(x=>({key:`${x.surah.number}:${x.numberInSurah}`,text:x.text,kind:editions[scope].label})),q);
 }catch{status("Search service is temporarily unavailable.","error")}
}
function showSearchResults(hits,q){
 const list=$("#quranList");$("#surahHead").innerHTML=`<div class="search-head"><h3>Search results</h3><p>${hits.length} result(s) for “${esc(q)}”</p><button id="closeSearch">← Back to Quran</button></div>`;
 $("#closeSearch").onclick=()=>loadSurah(currentSurah,1);
 list.innerHTML=hits.map(h=>`<article class="search-result"><a href="#ayah-${h.key.replace(":","-")}" data-search-key="${h.key}"><b>${h.key}</b></a><p class="${h.kind.includes("Urdu")?"rtl":""}">${esc(h.text)}</p><button data-open="${h.key}">Open Ayah</button></article>`).join("")||`<div class="empty-state">No matches found.</div>`;
 list.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{let [s,a]=b.dataset.open.split(":").map(Number);loadSurah(s,a)});
 status(`${hits.length} result(s)`,"ok");
}
function renderBookmarks(){
 const bs=bookmarks();$("#surahHead").innerHTML=`<div class="search-head"><h3>🔖 Saved Ayat</h3><p>${bs.length} bookmark(s) stored on this device.</p><button id="closeSearch">← Back to Quran</button></div>`;$("#closeSearch").onclick=()=>loadSurah(currentSurah,1);
 $("#quranList").innerHTML=bs.length?bs.map(k=>{let v=BYKEY.get(k);return `<article class="search-result"><b>${k}</b><p class="arabic-small" dir="rtl">${esc(v?.text||"")}</p><button data-open="${k}">Open Ayah</button><button data-remove="${k}">Remove</button></article>`}).join(""):`<div class="empty-state">No bookmarks yet.</div>`;
 $("#quranList").querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{let [s,a]=b.dataset.open.split(":").map(Number);loadSurah(s,a)});
 $("#quranList").querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{toggleBookmark(b.dataset.remove);renderBookmarks()});
}
 
function renderMyProgress(){
 const daily=dailyReadCount(),goal=+(settings.dailyGoal||5),mem=memorizedCount(),saved=bookmarks().length,last=readProgress(),pct=Math.min(100,Math.round(daily/goal*100));
 $("#surahHead").innerHTML=`<div class="search-head"><h3>📊 My Quran Progress</h3><p>Your reading activity on this device</p><button id="closeSearch">← Back to Quran</button></div>`;
 $("#closeSearch").onclick=()=>loadSurah(currentSurah,1);
 $("#quranList").innerHTML=`<div class="search-result"><h3>Today's Reading</h3><p><b>${daily}</b> unique ayat read today · Daily goal: <b>${goal}</b></p><div style="height:12px;background:#e6ece9;border-radius:99px;overflow:hidden"><div style="height:100%;width:${pct}%;background:#16877e;border-radius:99px"></div></div><p>${pct}% of today's goal completed</p></div><div class="search-result"><h3>Learning Summary</h3><p>Last read: <b>${esc(last)}</b></p><p>Bookmarked ayat: <b>${saved}</b></p><p>Memorized ayat: <b>${mem}</b></p><p>Daily reading count resets automatically each new day. Your progress is stored in this browser on this device.</p><button id="continueProgress">Continue Reading</button><button id="backupProgress">Export Backup</button><button id="restoreProgress">Import Backup</button><input id="backupFileProgress" type="file" accept="application/json" hidden></div>`;
 $("#continueProgress").onclick=()=>{const [sn,an]=last.split(":").map(Number);loadSurah(sn,an)};$("#backupProgress").onclick=exportQuranBackup;$("#restoreProgress").onclick=()=>$("#backupFileProgress").click();$("#backupFileProgress").onchange=importQuranBackup;
}
function openSettings(mode=readerMode){
 const d=document.createElement("dialog");d.className="quran-settings";
 const translationOptions=Object.entries(editions).map(([k,e])=>`<option value="${k}" ${settings.language===k?"selected":""}>${esc(e.label)}</option>`).join("");
 const tafsirOptions=Object.entries(tafsirEditions).map(([k,e])=>`<option value="${k}" ${(settings.tafsirLanguage||"en")===k?"selected":""}>${esc(e.title)}</option>`).join("");
 const themes=[["light","Light","☀","Bright and clean"],["dark","Dark","☾","Low-light reading"],["sepia","Sepia","▤","Warm paper tone"],["auto","Auto","◐","Follow your device"]];
 d.dataset.settingsMode=mode;d.innerHTML=`<form method="dialog" class="settings-form">
  <div class="settings-head"><div><span class="settings-kicker">MISHKAT AL-BAYAN · PERSONAL PREFERENCES</span><h3>${mode==="translation"?"Translation Settings":mode==="wordbyword"?"Word-by-Word Settings":mode==="tafsir"?"Tafseer Settings":"Quran Settings"}</h3><p>These preferences apply to this learning section. Your choices are saved on this device.</p></div><button type="button" class="settings-x" id="closeSettings" aria-label="Close settings">×</button></div>
  <div class="settings-layout">
   <nav class="settings-nav" aria-label="Settings categories">
    <button type="button" class="settings-tab active" data-panel="language"><span>文</span><span><b>Language</b><small>Translation & Tafseer</small></span></button>
    <button type="button" class="settings-tab" data-panel="reading"><span>۞</span><span><b>Quran Reading</b><small>Arabic text & font</small></span></button>
    <button type="button" class="settings-tab" data-panel="display"><span>☷</span><span><b>Translation & Tafseer</b><small>What appears on the page</small></span></button>
    <button type="button" class="settings-tab" data-panel="appearance"><span>◐</span><span><b>Appearance</b><small>Colours & themes</small></span></button>
    <button type="button" class="settings-tab" data-panel="audio"><span>♫</span><span><b>Audio</b><small>Recitation behaviour</small></span></button>
    <button type="button" class="settings-tab" data-panel="preferences"><span>▣</span><span><b>Reading Preferences</b><small>Goals & convenience</small></span></button>
   </nav>
   <div class="settings-content">
    <section class="settings-panel active" data-panel="language">
     <div class="settings-intro"><b>Choose the language you want to study in</b><p>Translation and Tafseer have separate language choices. The original Arabic Quran text is never changed.</p></div>
     <label class="setting-card"><span>Translation Language</span><select id="primaryTranslation">${translationOptions}</select><small>Only editions configured in the reader are offered here. Availability depends on the online source.</small></label>
     <label class="setting-card"><span>Tafseer Language</span><select id="readerTafsirLanguage">${tafsirOptions}</select><small>Available source editions are listed by their actual title. A language is not shown as available unless a source edition is configured.</small></label><label class="setting-card" id="tafsirTextSizeCard"><span>Tafseer Text Size</span><input id="tafsirSize" type="range" min="14" max="30" value="${settings.tafsirSize}"><output>${settings.tafsirSize}px</output><small>Adjust the reading size of Tafseer explanations.</small></label>
     <div class="personal-note"><b>App interface language</b><p>The current dashboard interface remains in its existing language. These controls change the Quran translation and Tafseer language only.</p></div>
    </section>
    <section class="settings-panel" data-panel="reading">
     <div class="settings-intro"><b>Quran text appearance</b><p>Adjust how Arabic Quran text is displayed. These options change presentation only, never the Quran text itself.</p></div>
     <div class="setting-grid">
      <label class="setting-card"><span>Arabic Font Style</span><select id="arabicFont"><option value="uthmani" ${settings.arabicFont==="uthmani"?"selected":""}>KFGQPC Quran font (bundled; fallback glyphs)</option><option value="indopak" ${settings.arabicFont==="indopak"?"selected":""}>IndoPak style (system fallback)</option><option value="tajweed" ${settings.arabicFont==="tajweed"?"selected":""}>Tajweed colour font (not bundled yet)</option></select><small>Some font styles depend on fonts installed on your device.</small></label>
      <div class="setting-card"><span>Arabic Text Size</span><div class="size-step"><button type="button" id="arabicMinus" aria-label="Decrease Arabic size">−</button><output id="arabicOut">${settings.fontSize}px</output><button type="button" id="arabicPlus" aria-label="Increase Arabic size">+</button></div><small>Choose a comfortable reading size.</small></div>
      <label class="setting-card"><span>Lines per Display</span><select id="arabicLines">${[1,2,3,5,10,15].map(n=>`<option value="${n}" ${+(settings.arabicLines||2)===n?"selected":""}>${n} Lines</option>`).join("")}</select></label>
     </div>
     <div class="font-preview" dir="rtl" lang="ar">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝</div>
    </section>
    <section class="settings-panel" data-panel="display">
     <div class="settings-intro"><b>Choose what appears with each Ayah</b><p>Turn study aids on or off and adjust the translation reading layout.</p></div>
     <label class="switch-row"><span><b>Show Translation</b><small>Display your selected translation below the Arabic Ayah.</small></span><input id="showTrans" type="checkbox" ${settings.showTranslations?"checked":""}></label>
     <label class="switch-row"><span><b>Show Tafseer button</b><small>Show the available Tafseer action with each Ayah.</small></span><input id="showTafsir" type="checkbox" ${settings.showTafsir?"checked":""}></label>
     <label class="switch-row"><span><b>Word-by-Word</b><small>Show the word-by-word study action. Online source required.</small></span><input id="showWord" type="checkbox" ${settings.showWordByWord?"checked":""}></label>
     <div class="setting-grid">
      <label class="setting-card"><span>Translation Text Size</span><input id="translationSize" type="range" min="14" max="30" value="${settings.translationSize}"><output id="transOut">${settings.translationSize}px</output></label>
      <label class="setting-card"><span>Translation Layout</span><select id="translationLayout"><option value="line" ${settings.translationLayout!=="text"?"selected":""}>Line by line</option><option value="text" ${settings.translationLayout==="text"?"selected":""}>Continuous text</option></select></label>
     </div>
    </section>
    <section class="settings-panel" data-panel="appearance">
     <div class="settings-intro"><b>Choose a comfortable reading theme</b><p>Preview the theme before saving. Text, controls and cards are styled for clear contrast.</p></div>
     <div class="theme-options">${themes.map(([id,name,symbol,desc])=>`<button type="button" class="theme-choice ${(settings.theme||"auto")===id?"active":""}" data-theme-choice="${id}" aria-pressed="${(settings.theme||"auto")===id}"><span class="theme-swatch theme-${id}">${symbol}</span><b>${name}</b><small>${desc}</small></button>`).join("")}</div>
     <input type="hidden" id="readerTheme" value="${settings.theme||"auto"}">
    </section>
    <section class="settings-panel" data-panel="audio">
     <div class="settings-intro"><b>Recitation and playback</b><p>Manage how audio behaves while you read.</p></div>
     <label class="setting-card"><span>Reciter</span><select id="reciter"><option value="alafasy">Mishary Rashid Alafasy (currently available)</option></select><small>Other reciters are not configured yet.</small></label>
     <label class="switch-row"><span><b>Auto-play Next Ayah</b><small>Continue to the next Ayah when the current one finishes.</small></span><input id="autoPlayNext" type="checkbox" ${settings.autoPlayNext?"checked":""}></label>
     <label class="switch-row"><span><b>Auto-scroll & Highlight</b><small>Move the reader to the Ayah currently playing.</small></span><input id="autoScroll" type="checkbox" ${autoScroll?"checked":""}></label>
     <label class="setting-card"><span>Playback Speed</span><select id="settingsAudioSpeed"><option value="0.75">0.75×</option><option value="1" ${+(settings.audioSpeed||1)===1?"selected":""}>1× Normal</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select><small>Applies to the current audio player when available.</small></label>
    </section>
    <section class="settings-panel" data-panel="preferences">
     <div class="settings-intro"><b>Build a consistent reading habit</b><p>Set a daily Ayah target and choose a convenient reading layout.</p></div>
     <label class="setting-card"><span>Daily Reading Goal</span><select id="dailyGoal">${[1,3,5,10,20,50].map(n=>`<option value="${n}" ${+(settings.dailyGoal||20)===n?"selected":""}>${n} ${n===1?"Ayah":"Ayat"} per day</option>`).join("")}</select><small>Your goal is stored on this device. It does not sync to other devices.</small></label>
     <label class="setting-card"><span>Quran Page Layout</span><select id="readerLayout"><option value="cards" ${settings.layout!=="continuous"?"selected":""}>Separate Ayah cards</option><option value="continuous" ${settings.layout==="continuous"?"selected":""}>Continuous reading</option></select></label>
    </section>
   </div>
  </div>
  <div class="settings-footer"><button type="button" id="resetQSettings" class="settings-reset">Reset to Default</button><span class="settings-footer-spacer"></span><button type="button" id="cancelQSettings">Cancel</button><button type="button" id="saveQSettings" class="primary">Save Settings</button></div>
 </form>`;
 document.body.appendChild(d);d.showModal();
 const tabs=d.querySelectorAll(".settings-tab"),panels=d.querySelectorAll(".settings-panel");
  const allowed={quran:["reading","appearance","audio","preferences"],translation:["language","display","appearance"],wordbyword:["language","reading","appearance"],tafsir:["language","appearance"]}[mode]||["reading","appearance","audio","preferences"];
  tabs.forEach(t=>{t.hidden=!allowed.includes(t.dataset.panel);t.classList.toggle("active",t.dataset.panel===allowed[0])});
  panels.forEach(p=>{const show=allowed.includes(p.dataset.panel);p.hidden=!show;p.classList.toggle("active",show&&p.dataset.panel===allowed[0])});
  if(mode==="translation"||mode==="wordbyword"){const x=d.querySelector("#readerTafsirLanguage")?.closest(".setting-card");if(x)x.hidden=true;const z=d.querySelector("#tafsirTextSizeCard");if(z)z.hidden=true;}if(mode==="wordbyword"){const x=d.querySelector("#primaryTranslation")?.closest(".setting-card");if(x){const label=x.querySelector("span");if(label)label.textContent="Word Meaning Language";}}if(mode==="tafsir"){const x=d.querySelector("#readerTafsirLanguage")?.closest(".setting-card");if(x){const label=x.querySelector("span");if(label)label.textContent="Tafseer Language";}}
  if(mode==="translation"){["#showTafsir","#showWord"].forEach(sel=>{const x=d.querySelector(sel)?.closest(".switch-row");if(x)x.hidden=true;});}
  if(mode==="wordbyword"){["#showTrans","#showTafsir"].forEach(sel=>{const x=d.querySelector(sel)?.closest(".switch-row");if(x)x.hidden=true;});}
  if(mode==="tafsir"){const x=d.querySelector("#primaryTranslation")?.closest(".setting-card");if(x)x.hidden=true;["#showTrans","#showTafsir","#showWord"].forEach(sel=>{const y=d.querySelector(sel)?.closest(".switch-row");if(y)y.hidden=true;});}
 tabs.forEach(t=>t.onclick=()=>{tabs.forEach(x=>x.classList.toggle("active",x===t));panels.forEach(x=>x.classList.toggle("active",x.dataset.panel===t.dataset.panel))});
 d.querySelector("#closeSettings").onclick=()=>d.close();d.querySelector("#cancelQSettings").onclick=()=>d.close();
 let f=+settings.fontSize;const out=d.querySelector("#arabicOut");
 d.querySelector("#arabicMinus").onclick=()=>{f=Math.max(22,f-1);out.value=f+"px"};
 d.querySelector("#arabicPlus").onclick=()=>{f=Math.min(58,f+1);out.value=f+"px"};
 d.querySelector("#translationSize").oninput=e=>d.querySelector("#transOut").value=e.target.value+"px";
 d.querySelectorAll("[data-theme-choice]").forEach(b=>b.onclick=()=>{d.querySelectorAll("[data-theme-choice]").forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",String(x===b))});d.querySelector("#readerTheme").value=b.dataset.themeChoice});
 d.querySelector("#resetQSettings").onclick=()=>{settings={fontSize:30,translationSize:18,tafsirSize:16,arabicFont:"uthmani",arabicLines:2,translationLayout:"line",showTranslations:true,showTafsir:false,showWordByWord:false,autoScroll:true,autoPlayNext:true,layout:"cards",language:"en",tafsirLanguage:"en",selected:["en"],theme:"auto",dailyGoal:20,audioSpeed:1};autoScroll=true;saveSettings();applyTheme();d.close();loadSurah(currentSurah,1)};
 d.querySelector("#saveQSettings").onclick=()=>{
  settings.fontSize=f;if(d.querySelector("#tafsirSize"))settings.tafsirSize=+d.querySelector("#tafsirSize").value;settings.arabicFont=d.querySelector("#arabicFont").value;settings.arabicLines=+d.querySelector("#arabicLines").value;
  settings.translationSize=+d.querySelector("#translationSize").value;settings.translationLayout=d.querySelector("#translationLayout").value;
  settings.showTranslations=d.querySelector("#showTrans").checked;settings.showTafsir=d.querySelector("#showTafsir").checked;settings.showWordByWord=d.querySelector("#showWord").checked;
  settings.autoPlayNext=d.querySelector("#autoPlayNext").checked;settings.autoScroll=d.querySelector("#autoScroll").checked;
  settings.language=d.querySelector("#primaryTranslation").value;settings.selected=[settings.language];settings.tafsirLanguage=d.querySelector("#readerTafsirLanguage").value;
  settings.theme=d.querySelector("#readerTheme").value;settings.audioSpeed=+d.querySelector("#settingsAudioSpeed").value;settings.dailyGoal=+d.querySelector("#dailyGoal").value;settings.layout=d.querySelector("#readerLayout").value;
  autoScroll=settings.autoScroll;saveSettings();applyTheme();d.close();loadSurah(currentSurah,1);
 };
}
function applyTheme(){const t=settings.theme||"auto";const root=document.documentElement;root.dataset.quranTheme=t==="auto"?(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t;root.dataset.quranThemePreference=t;}
applyTheme();

window.QuranLibrary={mount,mountAudioBridge:()=>mount("quranAudioLibrary"),quranHTML,setMode,openSettings,applyTheme,openVerse:async k=>{const [sn,an]=k.split(":").map(Number);await loadSurah(sn,an);setTimeout(()=>scrollToKey(k),100)},continueReading:async()=>{const [sn,an]=readProgress().split(":").map(Number);await loadSurah(sn,an);setTimeout(()=>scrollToKey(readProgress()),100)},playJuz:async n=>{await loadJuz(n);const b=document.getElementById("playJuz");if(b)b.click();},validate:()=>({surahs:LML_QURAN.surahs.length,ayahs:QVERSES.length,ok:LML_QURAN.surahs.length===114&&QVERSES.length===6236})};
})();
