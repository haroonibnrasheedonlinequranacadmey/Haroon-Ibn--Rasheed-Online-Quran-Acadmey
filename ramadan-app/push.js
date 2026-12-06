(()=>{'use strict';
const cfg=window.RAMADAN_SUPABASE_CONFIG||{};
const b64=s=>{const p='='.repeat((4-s.length%4)%4);return Uint8Array.from(atob((s+p).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))};
const status=s=>{const e=document.getElementById('raReminderStatus');if(e)e.textContent=s};
async function client(){const c=window.RamadanAccount?.client?.();if(!c)throw new Error('Please sign in first.');const {data:{session}}=await c.auth.getSession();if(!session)throw new Error('Please sign in first.');return c}
async function enable(){
 const desktop=!!window.RamadanDesktopNotifications;
 if(desktop){const key='ramadan-companion:ramadan-companion-reminders-v1';let prefs={};try{prefs=JSON.parse(localStorage.getItem(key)||localStorage.getItem('ramadan-companion-reminders-v1')||'{}')}catch(_){}prefs.enabled=true;localStorage.setItem(key,JSON.stringify(prefs));window.RamadanAppReminders?.start?.();status('Windows reminders enabled. Keep Ramadan Companion running in the system tray.');return true;}
 const native=!!(window.Capacitor?.isNativePlatform?.()&&window.RamadanNativeNotifications);
 if(native){await window.RamadanNativeNotifications.requestPermission();const key='ramadan-companion:ramadan-companion-reminders-v1';let prefs={};try{prefs=JSON.parse(localStorage.getItem(key)||localStorage.getItem('ramadan-companion-reminders-v1')||'{}')}catch(_){}prefs.enabled=true;localStorage.setItem(key,JSON.stringify(prefs));window.RamadanAppReminders?.start?.();status('Android background reminders are enabled on this device.');return true;}
 if(!('serviceWorker'in navigator)||!('PushManager'in window))throw new Error('This browser does not support Web Push.');
 if(!cfg.vapidPublicKey)throw new Error('Push notification key is not configured.');
 const c=await client();let permission=Notification.permission;if(permission==='default')permission=await Notification.requestPermission();if(permission!=='granted')throw new Error('Please allow notifications in your device/browser settings.');
 const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(cfg.vapidPublicKey)});
 const json=sub.toJSON();const {data:{user},error:uerr}=await c.auth.getUser();if(uerr||!user)throw new Error('Your sign-in session expired. Please sign in again.');
 const {error}=await c.from('push_subscriptions').upsert({user_id:user.id,endpoint:json.endpoint,subscription:json},{onConflict:'user_id,endpoint'});if(error)throw error;
 const key='ramadan-companion:ramadan-companion-reminders-v1';let prefs={};try{prefs=JSON.parse(localStorage.getItem(key)||localStorage.getItem('ramadan-companion-reminders-v1')||'{}')}catch(_){}prefs.enabled=true;localStorage.setItem(key,JSON.stringify(prefs));window.RamadanAppReminders?.start?.();
 status('Background push is enabled on this device.');return true;
}
async function test(){if(window.RamadanDesktopNotifications){const r=await window.RamadanDesktopNotifications.test();if(!r?.supported)throw new Error('Windows notifications are not supported on this device.');status('Windows test notification sent.');return;}if(window.Capacitor?.isNativePlatform?.()&&window.RamadanNativeNotifications){await window.RamadanNativeNotifications.test();status('Android test notification scheduled for 5 seconds from now.');return;}const c=await client();const {data,error}=await c.functions.invoke('ramadan-push',{body:{action:'test'}});if(error)throw error;status(data?.sent?'A test push was sent. Check your notification tray.':'No active push subscription was found. Enable background notifications first.');}
async function syncSchedule(prefs,timings,clock,date){
 const desktop=!!window.RamadanDesktopNotifications,native=!!(window.Capacitor?.isNativePlatform?.()&&window.RamadanNativeNotifications);if(!prefs?.enabled)return;if(!native&&!desktop&&(Notification.permission!=='granted'||!('serviceWorker'in navigator)))return;
 try{
  const c=await client(),now=new Date(),parts=String(clock||'').split(':').map(Number);if(parts.length!==2||!parts.every(Number.isFinite))return;
  const nowMin=parts[0]*60+parts[1],parse=v=>{const a=String(v||'').slice(0,5).split(':').map(Number);return a.length===2&&a.every(Number.isFinite)?a[0]*60+a[1]:NaN};
  const specs=[['fajr',prefs.fajr,'Fajr Adhan','It is Fajr time.'],['dhuhr',prefs.dhuhr,'Dhuhr Adhan','It is Dhuhr time.'],['asr',prefs.asr,'Asr Adhan','It is Asr time.'],['maghrib',prefs.maghrib,'Maghrib Adhan / Iftar','It is Maghrib time.'],['isha',prefs.isha,'Isha reminder','It is Isha time.'],['suhoor',prefs.suhoor,'Suhoor reminder','Fajr is approaching in 30 minutes.'],['iftar',prefs.iftar,'Iftar reminder','Maghrib is approaching in 10 minutes.'],['quran',prefs.quran,'Daily Quran reminder','It is your planned Quran reading time.'],['personal',prefs.extra,prefs.extraLabel||'Personal reminder','It is time for your planned activity.']];
  const at={fajr:parse(timings.Fajr),dhuhr:parse(timings.Dhuhr),asr:parse(timings.Asr),maghrib:parse(timings.Maghrib),isha:parse(timings.Isha),suhoor:parse(timings.Fajr)-30,iftar:parse(timings.Maghrib)-10,quran:parse(prefs.quranTime),personal:parse(prefs.extraTime)};
  const jobs=[];for(const [id,on,title,body] of specs){if(!on||!Number.isFinite(at[id]))continue;let delta=(at[id]-nowMin+1440)%1440;if(delta===0)delta=1440;if(delta>0&&delta<=24*60)jobs.push({notification_key:String(date||now.toISOString().slice(0,10))+'|'+id,scheduled_at:new Date(now.getTime()+delta*60000).toISOString(),payload:{title,body,url:'./'}})}
  if(desktop){await window.RamadanDesktopNotifications.schedule(jobs);return;}if(native){await window.RamadanNativeNotifications.schedule(jobs);return;}const {error}=await c.functions.invoke('ramadan-push',{body:{action:'schedule',jobs}});if(error)console.warn('Could not sync push schedule:',error);
 }catch(e){console.warn('Push schedule unavailable:',e)}
}
window.RamadanPush={enable,test,syncSchedule};
document.addEventListener('click',e=>{const id=e.target?.id;if(id==='raEnablePush')enable().then(()=>status('Background notifications enabled on this device.')).catch(x=>status(x.message));if(id==='raTestPush')test().catch(x=>status('Push test failed: '+x.message))});
})();