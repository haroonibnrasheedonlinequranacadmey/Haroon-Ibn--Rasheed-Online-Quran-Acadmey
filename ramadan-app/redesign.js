(()=>{'use strict';
const $=s=>document.querySelector(s);
const links=[
 ['🌍','City & prayer times','Set your location','#rwCountry'],
 ['🗓️','Ramadan calendar','View the 30-day timetable','#rwCalendarBtn'],
 ['🤲','Duas & supplications','Read Ramadan duas','#rwPlus'],
 ['📖','Quran reading goal','Track your daily pages','#rwQuranGoal'],
 ['🕌','Worship tracker','Fasting and daily salah','#rwChecks'],
 ['🔔','Notifications','Prayer and personal reminders','#raReminders'],
 ['💝','Zakat calculator','Estimate your zakat','#rwZakat'],
 ['📿','Digital tasbeeh','Open dhikr counter','#rcTasbeeh'],
 ['🧭','Qibla direction','Find the direction of Makkah','#rcQibla'],
 ['🌿','Year-round worship','Continue worship throughout the year','#rcYearRound'],
 ['👨‍👩‍👧‍👦','Family profiles','Track family worship separately','#rcFamily'],
 ['📊','Progress reports','Review your weekly consistency','#rcReports'],
 ['👤','My account','Account and sign out','.rc-account']
];
function jump(sel){const el=$(sel);if(!el)return;el.scrollIntoView({behavior:'smooth',block:'start'});if(el.focus)el.focus({preventScroll:true})}
function mount(){
 const app=$('.rw-app');if(!app)return;
 if(!$('#rcWelcome')){const hero=$('.rw-hero');if(hero){const bar=document.createElement('section');bar.id='rcWelcome';bar.className='rc-welcome';const account=$('.rc-account');const email=account?.querySelector('b')?.textContent||'Your personal Ramadan space';bar.innerHTML='<div><small>ASSALAMU ALAIKUM · WELCOME BACK</small><strong></strong></div><button type="button" data-rc-open-more>Explore Ramadan tools</button>';bar.querySelector('strong').textContent=email;hero.insertAdjacentElement('afterend',bar);bar.querySelector('[data-rc-open-more]').onclick=()=>jump('#rcMore')}}
 if(!$('#rcMore')){const sec=document.createElement('section');sec.id='rcMore';sec.className='rc-tool-section';sec.innerHTML='<div class="rc-tool-head"><div><small>YOUR PERSONAL SPACE</small><h3>More tools & settings</h3><p>Quick access to your Ramadan features, reminders and account.</p></div></div><div class="rc-more-grid"></div><p class="rc-tool-note">Your city determines the prayer timetable. Please confirm local prayer and Ramadan dates with your mosque.</p>';const grid=sec.querySelector('.rc-more-grid');links.forEach(([ico,title,desc,target])=>{const b=document.createElement('button');b.type='button';b.className='rc-more-link';const icon=document.createElement('span');icon.textContent=ico;const copy=document.createElement('div');const strong=document.createElement('div');strong.textContent=title;const small=document.createElement('small');small.textContent=desc;copy.append(strong,small);b.append(icon,copy);b.addEventListener('click',()=>jump(target));grid.append(b)});app.append(sec)}
 const nav=$('#rcBottomNav');if(nav){const more=nav.querySelector('[data-rc-nav="more"]');if(more&&!more.dataset.rcMoreBound){more.dataset.rcMoreBound='1';more.addEventListener('click',()=>setTimeout(()=>jump('#rcMore'),0))}}
}
const root=$('#ramadanRoot')||document.body;new MutationObserver(mount).observe(root,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',mount);mount();
})();