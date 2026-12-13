/* Independent appearance controls for inner Admin Settings pages.
   Shares the dashboard photo in the existing IndexedDB store and keeps its own layout preference. */
(()=>{'use strict';
 const LAYOUT_KEY='hir_admin_inner_settings_layout_v1';
 const DB_NAME='hir-admin-dashboard-preferences',STORE='preferences',PHOTO_KEY='dashboard-background';
 const css=`
 body{position:relative;isolation:isolate}
 body:before{content:"";position:fixed;inset:0;z-index:-2;background-image:var(--admin-wallpaper,none);background-size:cover;background-position:center;background-repeat:no-repeat;opacity:.74;pointer-events:none}
 body:after{content:"";position:fixed;inset:0;z-index:-1;background:linear-gradient(135deg,rgba(3,10,25,.34),rgba(5,18,42,.48));pointer-events:none}
 body.inner-settings-app{background:linear-gradient(145deg,#061126,#0b1c3c 55%,#07142d)!important}
 body.inner-settings-app .settings-wrap{max-width:1400px}
 body.inner-settings-app .settings-intro{color:#d3e5ff}
 body.inner-settings-app .settings-tab,body.inner-settings-app .setting-card,body.inner-settings-app .settings-actions,body.inner-settings-app .admin-theme-panel{background:rgba(7,25,55,.58)!important;color:#f4f8ff!important;border:1px solid rgba(139,203,255,.28)!important;backdrop-filter:blur(17px);box-shadow:0 12px 32px rgba(0,0,0,.16)}
 body.inner-settings-app .setting-card h3,body.inner-settings-app .setting-card p,body.inner-settings-app .settings-tab{color:#f4f8ff!important}
 body.inner-settings-app .settings-tab.active{background:linear-gradient(135deg,#159fe6,#0756a8)!important}
 body.inner-settings-app .setting-input{background:rgba(4,17,40,.8)!important;color:#fff!important;border-color:rgba(139,203,255,.4)!important}
 body.inner-settings-app .settings-actions{background:rgba(4,17,40,.82)!important}
 .inner-appearance-panel{margin:0 0 18px;padding:16px;border:1px solid rgba(105,180,255,.3);border-radius:18px;background:rgba(8,25,55,.72);color:#f5f8ff;backdrop-filter:blur(16px)}
 .inner-appearance-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
 .inner-appearance-panel h2{margin:0;font-size:18px;color:inherit}
 .inner-appearance-panel p{margin:5px 0 12px;color:#c3d7f2;font-size:13px}
 .inner-appearance-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
 .inner-appearance-btn{border:1px solid rgba(123,200,255,.4);border-radius:11px;padding:10px 14px;background:rgba(17,65,124,.78);color:#fff;font-weight:800;cursor:pointer}
 .inner-appearance-btn[aria-pressed=true]{background:linear-gradient(135deg,#159fe6,#0756a8);outline:2px solid #7ce5ff;outline-offset:1px}
 .inner-appearance-btn.secondary{background:rgba(255,255,255,.08)}
 #innerSettingsPhoto{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
 .inner-appearance-note{font-size:11px;color:#b9cce8;margin-top:9px}
 @media(max-width:700px){.inner-appearance-panel{padding:12px}.inner-appearance-actions{width:100%}.inner-appearance-btn{flex:1;font-size:11px;padding:10px 8px}}
 `;
 function addStyle(){if(document.getElementById('innerSettingsAppearanceStyle'))return;const st=document.createElement('style');st.id='innerSettingsAppearanceStyle';st.textContent=css;document.head.appendChild(st);}
 function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE)};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});}
 async function photoAction(mode,blob){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,mode==='get'?'readonly':'readwrite'),store=tx.objectStore(STORE);let req;if(mode==='get')req=store.get(PHOTO_KEY);else if(mode==='put')req=store.put(blob,PHOTO_KEY);else req=store.delete(PHOTO_KEY);if(req){req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error)}tx.oncomplete=()=>resolve(null);tx.onerror=()=>reject(tx.error)});}
 let objectUrl=null;
 function applyPhoto(blob){if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=blob?URL.createObjectURL(blob):null;if(objectUrl)document.documentElement.style.setProperty('--admin-wallpaper','url("'+objectUrl+'")');else document.documentElement.style.removeProperty('--admin-wallpaper');}
 function applyLayout(mode){const selected=mode==='app'?'app':'classic';document.body.classList.toggle('inner-settings-app',selected==='app');document.querySelectorAll('[data-inner-admin-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.innerAdminLayout===selected)));try{localStorage.setItem(LAYOUT_KEY,selected)}catch(e){}}
 function mount(){
  if(!document.querySelector('.settings-wrap'))return;
  addStyle();
  let panel=document.getElementById('innerAppearancePanel');
  if(!panel){panel=document.createElement('section');panel.id='innerAppearancePanel';panel.className='inner-appearance-panel';panel.innerHTML='<div class="inner-appearance-head"><div><h2>🖼️ Inner Settings Appearance</h2><p>Change the look of the settings pages separately from the main dashboard.</p></div><div class="inner-appearance-actions"><button class="inner-appearance-btn" type="button" data-inner-admin-layout="classic">Classic Settings</button><button class="inner-appearance-btn" type="button" data-inner-admin-layout="app">App Launcher Settings</button></div></div><div class="inner-appearance-actions"><input id="innerSettingsPhoto" type="file" accept="image/*"><label class="inner-appearance-btn" for="innerSettingsPhoto">📷 Upload / Change Background</label><button id="innerSettingsPhotoReset" class="inner-appearance-btn secondary" type="button">Reset Photo</button></div><div class="inner-appearance-note">Your selected photo is shared with the dashboard and saved in this browser using IndexedDB. Classic and App Launcher choices are saved separately.</div>';
  const wrap=document.querySelector('.settings-wrap');wrap.insertBefore(panel,document.getElementById('tabs'));}
  let saved='classic';try{saved=localStorage.getItem(LAYOUT_KEY)||'classic'}catch(e){}applyLayout(saved);
  panel.querySelectorAll('[data-inner-admin-layout]').forEach(b=>b.addEventListener('click',()=>applyLayout(b.dataset.innerAdminLayout)));
  const input=panel.querySelector('#innerSettingsPhoto');input.addEventListener('change',async()=>{const file=input.files&&input.files[0];if(!file)return;if(!file.type.startsWith('image/')){alert('Please choose an image file.');input.value='';return}if(file.size>12*1024*1024){alert('Choose a photo smaller than 12 MB.');input.value='';return}try{let blob=file;if('createImageBitmap'in window){const bmp=await createImageBitmap(file),scale=Math.min(1,2200/Math.max(bmp.width,bmp.height)),canvas=document.createElement('canvas');canvas.width=Math.round(bmp.width*scale);canvas.height=Math.round(bmp.height*scale);canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);bmp.close?.();blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.84))||file}await photoAction('put',blob);applyPhoto(blob);if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});}catch(e){console.error(e);alert('The background photo could not be saved in this browser.')}finally{input.value=''}});
  panel.querySelector('#innerSettingsPhotoReset').addEventListener('click',async()=>{try{await photoAction('delete');applyPhoto(null)}catch(e){console.error(e);alert('Could not reset the background photo.')}});
  photoAction('get').then(applyPhoto).catch(e=>console.warn('Could not restore dashboard wallpaper on settings page:',e));
  if(location.hash==='#panel-appearance')panel.scrollIntoView({behavior:'smooth',block:'start'});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();