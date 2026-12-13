(function(){
'use strict';
const themeKey=()=> 'hr-admin-theme-v1:'+(window.ACTIVE_ACADEMY_ID || (location.pathname.includes('/academy-owner/')?'tenant-pending':(window.HR_PRIMARY_ACADEMY_ID||'main')));
let KEY=themeKey();
const defaults={mode:'dark',bg:'#07142d',panel:'#102448',text:'#eef5ff',accent:'#168bd2',muted:'#a9bbd5',line:'#385477'};
const safeHex=v=>/^#[0-9a-f]{6}$/i.test(String(v||''))?v:null;
let state={...defaults};
try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');state={...state,...saved};}catch(_){}
Object.keys(defaults).forEach(k=>{if(k!=='mode')state[k]=safeHex(state[k])||defaults[k];});
if(!['dark','light','custom'].includes(state.mode))state.mode='dark';
const css=`
:root{--hr-theme-bg:${state.bg};--hr-theme-panel:${state.panel};--hr-theme-text:${state.text};--hr-theme-accent:${state.accent};--hr-theme-muted:${state.muted};--hr-theme-line:${state.line};}
body.hr-theme-dark{background:radial-gradient(circle at 15% 10%,color-mix(in srgb,var(--hr-theme-accent) 20%,transparent),transparent 30%),linear-gradient(145deg,var(--hr-theme-bg),#0b1c3c 55%,var(--hr-theme-bg))!important;color:var(--hr-theme-text)!important}
body.hr-theme-light{background:var(--hr-theme-bg)!important;color:var(--hr-theme-text)!important}
body.hr-theme-custom{background:var(--hr-theme-bg)!important;color:var(--hr-theme-text)!important}
body.hr-theme-light .card,body.hr-theme-custom .card{background:var(--hr-theme-panel)!important;border-color:var(--hr-theme-line)!important;color:var(--hr-theme-text)!important}
body.hr-theme-light .top,body.hr-theme-custom .top{background:var(--hr-theme-panel)!important;border-color:var(--hr-theme-line)!important;color:var(--hr-theme-text)!important}
body.hr-theme-light .top h1,body.hr-theme-custom .top h1,body.hr-theme-light h1,body.hr-theme-light h2,body.hr-theme-light h3,body.hr-theme-light h4,body.hr-theme-custom h1,body.hr-theme-custom h2,body.hr-theme-custom h3,body.hr-theme-custom h4{color:var(--hr-theme-text)!important}
body.hr-theme-light .muted,body.hr-theme-custom .muted,body.hr-theme-light small,body.hr-theme-custom small{color:var(--hr-theme-muted)!important}
body.hr-theme-light .table th,body.hr-theme-custom .table th{background:color-mix(in srgb,var(--hr-theme-accent) 12%,var(--hr-theme-panel))!important;color:var(--hr-theme-text)!important}
body.hr-theme-light .table td,body.hr-theme-custom .table td{color:var(--hr-theme-text)!important;border-color:var(--hr-theme-line)!important}\nbody.hr-theme-light .stat-value,body.hr-theme-custom .stat-value{color:var(--hr-theme-text)!important}\nbody.hr-theme-light .dashboard-note,body.hr-theme-custom .dashboard-note{background:color-mix(in srgb,var(--hr-theme-accent) 9%,var(--hr-theme-panel))!important;color:var(--hr-theme-text)!important;border-color:var(--hr-theme-line)!important}
body.hr-theme-light .input,body.hr-theme-light input,body.hr-theme-light select,body.hr-theme-light textarea,body.hr-theme-custom .input,body.hr-theme-custom input,body.hr-theme-custom select,body.hr-theme-custom textarea{background:var(--hr-theme-panel)!important;color:var(--hr-theme-text)!important;border-color:var(--hr-theme-line)!important;color-scheme:light!important}
body.hr-theme-light input::placeholder,body.hr-theme-light textarea::placeholder,body.hr-theme-custom input::placeholder,body.hr-theme-custom textarea::placeholder{color:var(--hr-theme-muted)!important;opacity:1}
body.hr-theme-light select option,body.hr-theme-custom select option{background:var(--hr-theme-panel)!important;color:var(--hr-theme-text)!important}
body.hr-theme-light .field label,body.hr-theme-light label,body.hr-theme-custom .field label,body.hr-theme-custom label{color:var(--hr-theme-text)!important}
body.hr-theme-light .quick-btn,body.hr-theme-custom .quick-btn,body.hr-theme-light .thread-item,body.hr-theme-custom .thread-item{background:var(--hr-theme-panel)!important;color:var(--hr-theme-text)!important;border-color:var(--hr-theme-line)!important}
body.hr-theme-light .admin-msg,body.hr-theme-custom .admin-msg{background:color-mix(in srgb,var(--hr-theme-accent) 12%,var(--hr-theme-panel))!important;color:var(--hr-theme-text)!important}
body.hr-theme-light a:not(.btn),body.hr-theme-custom a:not(.btn){color:var(--hr-theme-accent)}
body.hr-theme-light .btn:not(.danger),body.hr-theme-custom .btn:not(.danger),body.hr-theme-light .refresh-btn,body.hr-theme-custom .refresh-btn{background:var(--hr-theme-accent)!important;color:#fff!important;border-color:var(--hr-theme-accent)!important}
body.hr-theme-light .modern-admin-nav,body.hr-theme-custom .modern-admin-nav{background:var(--hr-theme-panel)!important;border-color:var(--hr-theme-line)!important}
body.hr-theme-light .modern-admin-nav a,body.hr-theme-custom .modern-admin-nav a{color:var(--hr-theme-text)!important}
body.hr-theme-dark .card{background:linear-gradient(145deg,color-mix(in srgb,var(--hr-theme-panel) 92%,#fff 8%),var(--hr-theme-bg))!important;color:var(--hr-theme-text)!important}
body.hr-theme-dark .input,body.hr-theme-dark input,body.hr-theme-dark select,body.hr-theme-dark textarea{background:color-mix(in srgb,var(--hr-theme-bg) 85%,#000)!important;color:var(--hr-theme-text)!important;border-color:var(--hr-theme-line)!important}
#hrThemePanel{position:fixed;right:18px;bottom:82px;z-index:10020;width:min(330px,calc(100vw - 28px));padding:16px;border:1px solid var(--hr-theme-line);border-radius:16px;background:var(--hr-theme-panel);color:var(--hr-theme-text);box-shadow:0 18px 55px #0005;font:14px/1.4 Inter,Arial,sans-serif}
#hrThemePanel[hidden]{display:none!important}#hrThemePanel h3{margin:0 0 12px;font-size:16px;color:var(--hr-theme-text)}
#hrThemePanel .hr-theme-row{display:grid;grid-template-columns:1fr 110px;align-items:center;gap:10px;margin:9px 0}
#hrThemePanel label{font-weight:700;color:var(--hr-theme-text)}#hrThemePanel select,#hrThemePanel input[type=color]{width:100%;min-height:36px;border:1px solid var(--hr-theme-line);border-radius:8px;background:var(--hr-theme-bg);color:var(--hr-theme-text);padding:5px}
#hrThemePanel .hr-theme-actions{display:flex;gap:8px;margin-top:12px}#hrThemePanel button,#hrThemeToggle{border:0;border-radius:10px;padding:10px 13px;background:var(--hr-theme-accent);color:white;font-weight:800;cursor:pointer}
#hrThemeToggle{position:fixed;right:18px;bottom:18px;z-index:10021;box-shadow:0 8px 24px #0004}
#hrThemePanel .hr-theme-actions button.secondary{background:transparent;border:1px solid var(--hr-theme-line);color:var(--hr-theme-text)}
body.hr-theme-light .owner-header,body.hr-theme-custom .owner-header{background:var(--hr-theme-panel)!important;color:var(--hr-theme-text)!important;border-bottom:1px solid var(--hr-theme-line)}
body.hr-theme-dark .owner-header,body.hr-theme-dark .panel,body.hr-theme-dark .stats article,body.hr-theme-custom .owner-header,body.hr-theme-custom .panel,body.hr-theme-custom .stats article{background:var(--hr-theme-panel)!important;color:var(--hr-theme-text)!important;border-color:var(--hr-theme-line)!important}
body.hr-theme-dark .owner-header .muted,body.hr-theme-dark .muted,body.hr-theme-dark .stats span{color:var(--hr-theme-muted)!important}
body.hr-theme-dark .section-head h2,body.hr-theme-dark .panel h3,body.hr-theme-dark .stats strong{color:var(--hr-theme-text)!important}
body.hr-theme-dark .btn.primary,body.hr-theme-dark .btn:not(.secondary):not(.ghost){background:var(--hr-theme-accent)!important;border-color:var(--hr-theme-accent)!important;color:#fff!important}
body.hr-theme-dark .tabs a:hover,body.hr-theme-dark .tabs a:focus{background:var(--hr-theme-accent)!important;color:#fff!important}
body.hr-theme-light .owner-header .muted,body.hr-theme-custom .owner-header .muted{color:var(--hr-theme-muted)!important}
body.hr-theme-light .tabs a,body.hr-theme-custom .tabs a{background:var(--hr-theme-panel)!important;color:var(--hr-theme-text)!important;border:1px solid var(--hr-theme-line)}
body.hr-theme-light .panel,body.hr-theme-custom .panel,body.hr-theme-light .stats article,body.hr-theme-custom .stats article{background:var(--hr-theme-panel)!important;color:var(--hr-theme-text)!important;border-color:var(--hr-theme-line)!important}
body.hr-theme-light .stats span,body.hr-theme-custom .stats span,body.hr-theme-light .muted,body.hr-theme-custom .muted{color:var(--hr-theme-muted)!important}
body.hr-theme-light th,body.hr-theme-custom th{background:color-mix(in srgb,var(--hr-theme-accent) 12%,var(--hr-theme-panel))!important;color:var(--hr-theme-text)!important}
body.hr-theme-light td,body.hr-theme-custom td{color:var(--hr-theme-text)!important;border-color:var(--hr-theme-line)!important}
body.hr-theme-light .billing-details,body.hr-theme-custom .billing-details{background:var(--hr-theme-bg)!important;color:var(--hr-theme-text)!important}
`;
function apply(){
 const root=document.documentElement;
 root.style.setProperty('--hr-theme-bg',state.bg);root.style.setProperty('--hr-theme-panel',state.panel);root.style.setProperty('--hr-theme-text',state.text);root.style.setProperty('--hr-theme-accent',state.accent);root.style.setProperty('--hr-theme-muted',state.muted);root.style.setProperty('--hr-theme-line',state.line);
 root.style.setProperty('--bg',state.bg);root.style.setProperty('--panel',state.panel);root.style.setProperty('--ink',state.text);root.style.setProperty('--muted',state.muted);root.style.setProperty('--line',state.line);root.style.setProperty('--primary',state.accent);root.style.setProperty('--blue',state.accent);
 document.body.classList.remove('hr-theme-dark','hr-theme-light','hr-theme-custom');document.body.classList.add('hr-theme-'+state.mode);
 try{localStorage.setItem(KEY,JSON.stringify(state));}catch(_){}
}
function init(){
 if(!document.body||document.getElementById('hrThemeToggle'))return;
 const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
 const toggle=document.createElement('button');toggle.id='hrThemeToggle';toggle.type='button';toggle.textContent='⚙ Colors & Theme';toggle.setAttribute('aria-expanded','false');
 const panel=document.createElement('section');panel.id='hrThemePanel';panel.hidden=true;panel.setAttribute('aria-label','Color theme settings');
 panel.innerHTML='<h3>Display & Color Settings</h3><div class="hr-theme-row"><label for="hrThemeMode">Display mode</label><select id="hrThemeMode"><option value="dark">Dark</option><option value="light">White / Light</option><option value="custom">Custom colors</option></select></div><div class="hr-theme-row"><label for="hrThemeBg">Background</label><input id="hrThemeBg" type="color"></div><div class="hr-theme-row"><label for="hrThemePanelColor">Cards / Panels</label><input id="hrThemePanelColor" type="color"></div><div class="hr-theme-row"><label for="hrThemeText">Text</label><input id="hrThemeText" type="color"></div><div class="hr-theme-row"><label for="hrThemeAccent">Primary / Buttons</label><input id="hrThemeAccent" type="color"></div><div class="hr-theme-row"><label for="hrThemeMuted">Secondary text</label><input id="hrThemeMuted" type="color"></div><div class="hr-theme-actions"><button id="hrThemeSave" type="button">Apply & Save</button><button id="hrThemeReset" class="secondary" type="button">Reset</button></div>';
 document.body.append(toggle,panel);
 const ids={bg:'hrThemeBg',panel:'hrThemePanelColor',text:'hrThemeText',accent:'hrThemeAccent',muted:'hrThemeMuted'};
 function sync(){document.getElementById('hrThemeMode').value=state.mode;Object.entries(ids).forEach(([k,id])=>document.getElementById(id).value=state[k]);}
 window.addEventListener('academyContextReady',()=>{
   const nextKey=themeKey();
   if(nextKey===KEY)return;
   KEY=nextKey;
   try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');state={...defaults,...saved};}catch(_){state={...defaults};}
   Object.keys(defaults).forEach(k=>{if(k!=='mode')state[k]=safeHex(state[k])||defaults[k];});
   if(!['dark','light','custom'].includes(state.mode))state.mode='dark';
   sync();apply();
 });
 toggle.addEventListener('click',()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));});
 document.getElementById('hrThemeSave').addEventListener('click',()=>{state.mode=document.getElementById('hrThemeMode').value;Object.entries(ids).forEach(([k,id])=>state[k]=safeHex(document.getElementById(id).value)||defaults[k]);apply();panel.hidden=true;toggle.setAttribute('aria-expanded','false');});
 document.getElementById('hrThemeReset').addEventListener('click',()=>{state={...defaults};sync();apply();});
 document.getElementById('hrThemeMode').addEventListener('change',e=>{state.mode=e.target.value;if(state.mode==='dark'){state={...state,...defaults,mode:'dark'};}else if(state.mode==='light'){state={...state,mode:'light',bg:'#f3f6fa',panel:'#ffffff',text:'#17263b',accent:'#1769aa',muted:'#52657b',line:'#d5dee8'};}sync();});
 sync();apply();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();