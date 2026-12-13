(function(){
"use strict";
const zone="Asia/Karachi";
const shortDays=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
let monthCursor=null,activeView="week";
function currentTimezone(){return typeof teacherTimezone!=="undefined"&&teacherTimezone?teacherTimezone:zone;}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function setup(){
 const header=document.querySelector(".schedule-header"),message=document.getElementById("messageArea");
 if(!header||!message||document.getElementById("teacherCalendarToolbar"))return;
 const toolbar=document.createElement("div");
 toolbar.id="teacherCalendarToolbar";toolbar.className="teacher-calendar-toolbar";
 toolbar.innerHTML='<div class="teacher-calendar-view" role="group" aria-label="Calendar view"><button type="button" data-calendar-view="week" class="selected" aria-pressed="true">Weekly</button><button type="button" data-calendar-view="month" aria-pressed="false">Monthly</button></div><div id="teacherMonthControls" class="teacher-month-controls" hidden><button type="button" id="teacherMonthPrev" aria-label="Previous month">‹</button><strong id="teacherMonthLabel"></strong><button type="button" id="teacherMonthNext" aria-label="Next month">›</button><button type="button" id="teacherMonthToday">Today</button></div>';
 header.insertAdjacentElement("afterend",toolbar);
 const month=document.createElement("section");month.id="teacherMonthView";month.className="teacher-month-view";month.hidden=true;month.setAttribute("aria-label","Monthly recurring class calendar");
 month.innerHTML='<div class="teacher-month-grid" id="teacherMonthGrid"></div><p class="teacher-calendar-note">This view shows your recurring weekly timetable on calendar dates. It does not create or change class sessions.</p>';
 message.insertAdjacentElement("afterend",month);
 const style=document.createElement("style");
 style.textContent=".teacher-calendar-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:14px 0 18px}.teacher-calendar-view,.teacher-month-controls{display:flex;align-items:center;gap:7px}.teacher-calendar-view button,.teacher-month-controls button{border:1px solid #d5e0e8;background:#fff;color:#16334b;border-radius:8px;padding:9px 13px;font-weight:700;cursor:pointer}.teacher-calendar-view button.selected{background:#0b4968;color:#fff;border-color:#0b4968}.teacher-month-controls strong{min-width:145px;text-align:center;color:#12324b}.teacher-month-controls button{padding:8px 11px}.teacher-month-view{margin:12px 0 20px}.teacher-month-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border:1px solid #dce4eb;border-radius:12px;overflow:hidden;background:#fff}.teacher-month-dayhead{padding:10px 4px;text-align:center;background:#123d5a;color:#fff;font-weight:700;font-size:12px}.teacher-month-cell{min-height:118px;padding:7px;border-right:1px solid #e5ebf0;border-top:1px solid #e5ebf0;min-width:0}.teacher-month-cell.outside{background:#f7f9fb;color:#9aa7b2}.teacher-month-date{font-weight:800;font-size:13px;margin-bottom:6px;color:#1d3d55}.teacher-month-class{display:block;background:#e8f5f8;border-left:3px solid #1683a1;border-radius:5px;padding:5px;margin:4px 0;font-size:11px;line-height:1.35;overflow-wrap:anywhere;color:#17384d}.teacher-month-class b{display:block;font-size:11px}.teacher-calendar-note{font-size:12px;color:#667786;margin:10px 2px}@media(max-width:650px){.teacher-month-cell{min-height:86px;padding:4px}.teacher-month-date{font-size:11px}.teacher-month-class{font-size:10px;padding:4px}.teacher-month-class b{font-size:10px}.teacher-month-controls{width:100%;justify-content:space-between}.teacher-month-controls strong{min-width:110px}}";
 document.head.appendChild(style);
 toolbar.querySelectorAll("[data-calendar-view]").forEach(button=>button.addEventListener("click",()=>setView(button.dataset.calendarView)));
 document.getElementById("teacherMonthPrev").addEventListener("click",()=>{monthCursor=monthCursor.minus({months:1});renderMonth();});
 document.getElementById("teacherMonthNext").addEventListener("click",()=>{monthCursor=monthCursor.plus({months:1});renderMonth();});
 document.getElementById("teacherMonthToday").addEventListener("click",()=>{monthCursor=luxon.DateTime.now().setZone(currentTimezone()).startOf("month");renderMonth();});
 monthCursor=luxon.DateTime.now().setZone(currentTimezone()).startOf("month");
 if(typeof window.renderSchedules==="function"&&!window.renderSchedules.__calendarWrapped){
  const originalRender=window.renderSchedules;
  const wrappedRender=function(){const result=originalRender.apply(this,arguments);renderMonth();return result;};
  wrappedRender.__calendarWrapped=true;window.renderSchedules=wrappedRender;
 }
 if(typeof window.loadTeacherSchedule==="function"&&!window.loadTeacherSchedule.__calendarWrapped){
  const original=window.loadTeacherSchedule;
  const wrapped=async function(){const result=await original.apply(this,arguments);renderMonth();return result;};
  wrapped.__calendarWrapped=true;window.loadTeacherSchedule=wrapped;
 }
}
function setView(view){
 activeView=view==="month"?"month":"week";
 document.getElementById("teacherMonthView").hidden=activeView!=="month";
 document.getElementById("teacherMonthControls").hidden=activeView!=="month";
 document.querySelectorAll(".schedule-section").forEach(section=>section.hidden=activeView!=="week");
 document.querySelectorAll("[data-calendar-view]").forEach(button=>{const selected=button.dataset.calendarView===activeView;button.classList.toggle("selected",selected);button.setAttribute("aria-pressed",String(selected));});
 if(activeView==="month")renderMonth();
}
function daysFor(schedule){
 const raw=Array.isArray(schedule.class_days)?schedule.class_days:[schedule.class_days];
 const map={mon:"monday",monday:"monday",tue:"tuesday",tues:"tuesday",tuesday:"tuesday",wed:"wednesday",wednesday:"wednesday",thu:"thursday",thur:"thursday",thurs:"thursday",thursday:"thursday",fri:"friday",friday:"friday",sat:"saturday",saturday:"saturday",sun:"sunday",sunday:"sunday"};
 return raw.map(day=>map[String(day||"").trim().toLowerCase()]||String(day||"").trim().toLowerCase());
}
function renderMonth(){
 const grid=document.getElementById("teacherMonthGrid"),label=document.getElementById("teacherMonthLabel");
 if(!grid||!label||!window.luxon)return;
 const DateTime=luxon.DateTime,tz=currentTimezone();
 if(!monthCursor)monthCursor=DateTime.now().setZone(tz).startOf("month");
 label.textContent=monthCursor.toFormat("LLLL yyyy");
 const start=monthCursor.startOf("month").startOf("week"),end=monthCursor.endOf("month").endOf("week");
 const list=typeof schedules!=="undefined"?schedules:[];
 let html=shortDays.map(day=>'<div class="teacher-month-dayhead">'+day+'</div>').join("");
 for(let date=start;date<=end;date=date.plus({days:1})){
  const dayKey=date.toFormat("cccc").toLowerCase(),items=list.filter(item=>daysFor(item).includes(dayKey));
  html+='<div class="teacher-month-cell'+(date.month!==monthCursor.month?' outside':'')+'"><div class="teacher-month-date">'+date.day+'</div>';
  items.forEach(item=>{
   let display=String(item.class_time||"").slice(0,5);
   try{const adminDate=DateTime.fromISO(date.toISODate()+"T"+(display||"00:00"),{zone:zone});display=adminDate.setZone(tz).toFormat("h:mm a");}catch(_){}
   const duration=item.duration_minutes?" · "+item.duration_minutes+" min":"";
   html+='<div class="teacher-month-class"><b>'+esc(item.student_name||"Student")+'</b>'+esc(item.course||"Quran")+'<br>'+esc(display+duration)+'</div>';
  });
  html+="</div>";
 }
 grid.innerHTML=html;
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup,{once:true});else setup();
})();