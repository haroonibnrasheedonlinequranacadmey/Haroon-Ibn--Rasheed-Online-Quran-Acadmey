(()=>{'use strict';
const KEY='ramadan-companion:ramadan-companion-reminders-v1',LEGACY_KEY='ramadan-companion-reminders-v1',q=s=>document.querySelector(s);
const defaults={fajr:true,dhuhr:true,asr:true,maghrib:true,isha:true,quran:true,suhoor:true,iftar:true,quranTime:'18:30',extraTime:'20:30',extraLabel:'Personal activity',audioUrl:'',soundEnabled:true,vibrationEnabled:true,enabled:false,extra:false};
const read=()=>{try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(LEGACY_KEY)||'{}')}}catch(_){return {...defaults}}};
const save=x=>{localStorage.setItem(KEY,JSON.stringify(x));window.RamadanAccount?.syncPreferences?.().catch(e=>console.warn('Cloud preference sync:',e))};
let loop=null,visibilityHandler=null,lastPushScheduleAt=0;
function panel(){const root=q('#ramadanRoot');if(!root||q('#raReminders'))return;const d=read();root.insertAdjacentHTML('beforeend',`
<section class="ra-notice-panel" id="raReminders">
<h3>🔔 Personal reminders & Adhan settings</h3>
<p class="ra-notice-help">Choose which reminders you want. Prayer reminders follow the selected city’s prayer timetable. Add an Adhan audio file URL if you have permission to use that recording. The browser can play audio only while the app is active and allowed by the device.</p>
<div class="ra-notice-grid">
<label><input type="checkbox" data-rem="fajr"> Fajr Adhan reminder</label><label><input type="checkbox" data-rem="dhuhr"> Dhuhr Adhan reminder</label><label><input type="checkbox" data-rem="asr"> Asr Adhan reminder</label><label><input type="checkbox" data-rem="maghrib"> Maghrib Adhan / Iftar</label><label><input type="checkbox" data-rem="isha"> Isha reminder</label><label><input type="checkbox" data-rem="suhoor"> Suhoor reminder (30 min before Fajr)</label><label><input type="checkbox" data-rem="iftar"> Iftar reminder (10 min before Maghrib)</label><label><input type="checkbox" data-rem="quran"> Daily Quran reminder</label>
<label>Quran reminder time<input id="raQuranTime" type="time"></label><label>Extra personal reminder time<input id="raExtraTime" type="time"></label><label><input type="checkbox" data-rem="extra"> Enable personal reminder</label><label>What should this reminder say?<input id="raExtraLabel" type="text" maxlength="60" placeholder="e.g. Family dua / study"></label><label>Adhan audio URL (optional)<input id="raAudioUrl" type="url" placeholder="https://…/adhan.mp3"></label><label><input id="raSoundEnabled" type="checkbox"> Play sound when a reminder fires</label><label><input id="raVibrationEnabled" type="checkbox"> Vibrate on notifications (device support required)</label>
</div><div class="ra-notice-actions"><button id="raEnable">Allow device notifications</button><button id="raEnablePush">Enable background notifications</button><button id="raTest">Test local sound</button><button id="raTestPush">Send test notification</button><button id="raSave">Save reminder settings</button></div><p class="ra-status" id="raReminderStatus">Reminders are off.</p>
<p class="ra-notice-help">For app-closed reminders, enable Background Push on each device. Your selected reminders are scheduled with the secure server for the next 24 hours and refreshed when the app is opened. Internet, device permission, supported browser and battery settings affect delivery. The Electron Windows installer needs native background scheduling and is not yet guaranteed.</p>
</section>`);
for(const [k,v] of Object.entries(d)){const el=q('[data-rem="'+k+'"]');if(el)el.checked=!!v}
q('#raQuranTime').value=d.quranTime;q('#raExtraTime').value=d.extraTime;q('#raExtraLabel').value=d.extraLabel||'Personal activity';q('#raAudioUrl').value=d.audioUrl;q('#raSoundEnabled').checked=d.soundEnabled!==false;q('#raVibrationEnabled').checked=d.vibrationEnabled!==false;
q('#raSave').onclick=()=>{const x=collect();save(x);q('#raReminderStatus').textContent='Your reminder preferences have been saved on this device.';if(x.enabled)start();window.RamadanPush?.syncSchedule(x,window.RamadanWorld?.getTimings?.(),window.RamadanWorld?.getCityClock?.(),window.RamadanWorld?.getCityDate?.())};
q('#raEnable').onclick=async()=>{if(!('Notification'in window)){q('#raReminderStatus').textContent='This browser does not support notifications.';return}let p=Notification.permission;if(p==='default')p=await Notification.requestPermission();if(p!=='granted'){q('#raReminderStatus').textContent='Permission was not granted. Enable notifications in your phone/browser settings.';return}const x=collect();x.enabled=true;save(x);start();q('#raReminderStatus').textContent='Notifications allowed. Reminders will run while this app is active.'};
q('#raTest').onclick=async()=>{try{if('Notification'in window&&Notification.permission==='granted'){if(navigator.serviceWorker?.controller)await navigator.serviceWorker.ready.then(r=>r.showNotification('Ramadan Companion test',{body:'Your notification permission is working.',icon:'./ramadan-icon.svg',vibrate:[200,100,200]}));else new Notification('Ramadan Companion test',{body:'Your notification permission is working.'})}await sound();q('#raReminderStatus').textContent='Test sent. Check your phone notification and sound settings.'}catch(e){q('#raReminderStatus').textContent='Could not play test: '+e.message}};
}
function collect(){const x=read();document.querySelectorAll('[data-rem]').forEach(e=>x[e.dataset.rem]=e.checked);x.quranTime=q('#raQuranTime').value||'18:30';x.extraTime=q('#raExtraTime').value||'20:30';x.extraLabel=q('#raExtraLabel').value.trim().slice(0,60)||'Personal activity';x.audioUrl=q('#raAudioUrl').value.trim();x.soundEnabled=q('#raSoundEnabled').checked;x.vibrationEnabled=q('#raVibrationEnabled').checked;return x}
async function sound(){const x=read();if(x.audioUrl){const a=new Audio(x.audioUrl);a.volume=.9;await a.play();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C();[660,880,660].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.value=.08;o.connect(g);g.connect(c.destination);o.start(c.currentTime+i*.28);o.stop(c.currentTime+i*.28+.18)});setTimeout(()=>c.close(),1300)}
async function notify(title,body,withSound=false){const x=read();try{if(navigator.serviceWorker){const r=await navigator.serviceWorker.ready;await r.showNotification(title,{body,icon:'./ramadan-icon.svg',badge:'./ramadan-icon.svg',vibrate:x.vibrationEnabled?[250,100,250]:[]})}else new Notification(title,{body})}catch(_){}if(withSound&&x.soundEnabled)try{await sound()}catch(_){}}
function start(){
 clearInterval(loop);
 const native=!!window.Capacitor?.isNativePlatform?.();
 if(!native&&(!('Notification'in window)||Notification.permission!=='granted'))return;
 const firedKey=KEY+'-fired';
 const wasSent=k=>{try{return (JSON.parse(localStorage.getItem(firedKey)||'[]')).includes(k)}catch(_){return false}};
 const markSent=k=>{let a=[];try{a=JSON.parse(localStorage.getItem(firedKey)||'[]')}catch(_){}a.push(k);localStorage.setItem(firedKey,JSON.stringify(a.slice(-80)))};
 const tick=async()=>{
  if(native)return;
  const x=read(),t=window.RamadanWorld?.getTimings?.(),clock=window.RamadanWorld?.getCityClock?.();
  if(!x.enabled||!t||!clock)return;
  const date=window.RamadanWorld?.getCityDate?.()||new Date().toISOString().slice(0,10);
  const [hh,mm]=clock.split(':').map(Number),minute=hh*60+mm;
  const send=async(id,enabled,at,title,body,audio=false)=>{
   if(!enabled||!Number.isFinite(at)||minute!==((at%1440)+1440)%1440)return;
   const k=date+'|'+id;if(wasSent(k))return;markSent(k);await notify(title,body,audio);
  };
  const toMin=v=>{const a=String(v||'').slice(0,5).split(':').map(Number);return a.length===2&&a.every(Number.isFinite)?a[0]*60+a[1]:NaN};
  for(const [n,key,title] of [['Fajr','fajr','Fajr Adhan'],['Dhuhr','dhuhr','Dhuhr Adhan'],['Asr','asr','Asr Adhan'],['Maghrib','maghrib','Maghrib Adhan / Iftar'],['Isha','isha','Isha reminder']]){
   await send('prayer-'+n,x[key],toMin(t[n]),title,'It is '+n+' time in your selected city.',true);
  }
  await send('suhoor',x.suhoor,toMin(t.Fajr)-30,'Suhoor reminder','Fajr is approaching in 30 minutes.');
  await send('iftar',x.iftar,toMin(t.Maghrib)-10,'Iftar reminder','Maghrib is approaching in 10 minutes.');
  await send('quran',x.quran,toMin(x.quranTime),'Daily Quran reminder','It is your planned Quran reading time.');
  await send('personal',x.extra,toMin(x.extraTime),x.extraLabel||'Personal reminder','It is time for: '+(x.extraLabel||'your planned activity')+'.');
 };
 tick();
 const syncPush=()=>{const now=Date.now();if(now-lastPushScheduleAt<6*60*60*1000)return;lastPushScheduleAt=now;window.RamadanPush?.syncSchedule(read(),window.RamadanWorld?.getTimings?.(),window.RamadanWorld?.getCityClock?.(),window.RamadanWorld?.getCityDate?.())};
 syncPush();
 loop=setInterval(()=>{tick();syncPush()},5000);
 if(visibilityHandler)document.removeEventListener('visibilitychange',visibilityHandler);
 visibilityHandler=()=>{if(!document.hidden)tick()};
 document.addEventListener('visibilitychange',visibilityHandler);
}
function init(){panel();const d=read();if(d.enabled&&(window.Capacitor?.isNativePlatform?.()||('Notification'in window&&Notification.permission==='granted')))start();const root=q('#ramadanRoot');if(root&&!root.dataset.reminderObserver){root.dataset.reminderObserver='1';new MutationObserver(()=>{if(q('.rw-app')&&!q('#raReminders'))panel()}).observe(root,{childList:true,subtree:true})}}
window.RamadanAppReminders={init,start};
})();