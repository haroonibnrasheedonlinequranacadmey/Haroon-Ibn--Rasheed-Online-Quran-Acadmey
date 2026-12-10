(()=>{'use strict';
const root=document.getElementById('ramadanRoot');
function start(){
 if(!root)return;
 if(!window.RamadanWorld||typeof window.RamadanWorld.html!=='function'||typeof window.RamadanWorld.mount!=='function'){
  root.innerHTML='<p style="padding:24px;text-align:center">Ramadan page could not load. Please refresh and check your internet connection.</p>';
  return;
 }
 root.innerHTML=window.RamadanWorld.html();
 window.RamadanWorld.mount();
 window.RamadanAppReminders?.init();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();