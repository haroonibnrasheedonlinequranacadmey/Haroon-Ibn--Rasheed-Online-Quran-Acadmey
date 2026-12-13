/* Shared academy wallpaper loader for every admin page.
   Reads the same IndexedDB photo selected on the Admin Dashboard / Settings page. */
(()=>{'use strict';
 const DB='hir-admin-dashboard-preferences',STORE='preferences',KEY='dashboard-background';
 const style=`
 html{min-height:100%;background:#07142d}
 body,html[data-admin-theme] body{min-height:100vh!important;position:relative!important;isolation:isolate;background:transparent!important}
 body:before{content:"";position:fixed;inset:0;z-index:-2;background-image:var(--hr-admin-wallpaper,none);background-size:cover;background-position:center;background-repeat:no-repeat;background-attachment:fixed;pointer-events:none}
 body:after{content:"";position:fixed;inset:0;z-index:-1;background:linear-gradient(135deg,rgba(3,10,25,.48),rgba(5,18,42,.56));pointer-events:none}
 `;
 function addStyle(){if(document.getElementById('hr-admin-wallpaper-style'))return;const s=document.createElement('style');s.id='hr-admin-wallpaper-style';s.textContent=style;document.head.appendChild(s)}
 function load(){return new Promise((resolve,reject)=>{if(!('indexedDB'in window)){resolve(null);return}const req=indexedDB.open(DB,1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;if(!db.objectStoreNames.contains(STORE)){resolve(null);return}const tx=db.transaction(STORE,'readonly'),get=tx.objectStore(STORE).get(KEY);get.onsuccess=()=>resolve(get.result||null);get.onerror=()=>reject(get.error)}})}
 let url=null;function show(blob){if(url){URL.revokeObjectURL(url);url=null}if(blob instanceof Blob){url=URL.createObjectURL(blob);document.documentElement.style.setProperty('--hr-admin-wallpaper','url("'+url+'")')}else document.documentElement.style.removeProperty('--hr-admin-wallpaper')}
 function init(){addStyle();load().then(show).catch(e=>console.warn('Academy background photo could not be loaded:',e));window.addEventListener('storage',e=>{if(e.key==='hr-admin-wallpaper-refresh')load().then(show).catch(()=>{})})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();