/* Haroon Academy — Global Admin Theme Controller
 * Loaded by every admin HTML page, regardless of its page-specific JS.
 * Theme preference is device-local and shared across all Admin pages.
 */
(()=>{'use strict';
 const KEY='hr-admin-theme-v1', VALID=['dark','light','blue'];
 const root=document.documentElement;
 const css=`
 html[data-admin-theme="dark"]{color-scheme:dark;--at-bg:#07142d;--at-bg2:#0b1e40;--at-card:#10264c;--at-card2:#142f5b;--at-text:#f4f7ff;--at-muted:#bdcbe0;--at-line:#36527b;--at-input:#081a36;--at-accent:#159fe6}
 html[data-admin-theme="light"]{color-scheme:light;--at-bg:#f3f6fb;--at-bg2:#e8eef7;--at-card:#fff;--at-card2:#f8fafc;--at-text:#111827;--at-muted:#475569;--at-line:#cbd5e1;--at-input:#fff;--at-accent:#0756a8}
 html[data-admin-theme="blue"]{color-scheme:dark;--at-bg:#0752a5;--at-bg2:#063b7b;--at-card:#0b438b;--at-card2:#0b3672;--at-text:#fff;--at-muted:#e1efff;--at-line:#5a9de5;--at-input:#062e66;--at-accent:#12a8ef}
 html[data-admin-theme] body{background:linear-gradient(145deg,var(--at-bg),var(--at-bg2))!important;color:var(--at-text)!important}
 html[data-admin-theme] body,html[data-admin-theme] body *{border-color:var(--at-line)}
 html[data-admin-theme] :is(main,aside,nav,header,footer,section,article,.main,.wrap,.container,.content,.content-wrap,.page,.page-content,.dashboard,.dashboard-content,.settings-wrap,.settings-section,.login-page,.login-card,.layout,.sidebar,.top,.panel,.card,.stat-card,.setting-card,.settings-actions,.table-wrap,.table-container,.chat-head,.contact-list,.messages,.modal,.modal-content,.dropdown-menu,.filter-bar,.toolbar,.form-card,.info-box,.white-panel,.preview-card){background-color:var(--at-card)!important;color:var(--at-text)!important;border-color:var(--at-line)!important}
 html[data-admin-theme] :is(h1,h2,h3,h4,h5,h6,p,label,span,strong,b,small,legend,th,td,li,dt,dd,.muted,.empty,.hint,.description,.subtitle,.stat-label,.stat-value,.section-title,.form-label){color:var(--at-text)!important}
 html[data-admin-theme] :is(.muted,.empty,.hint,small,.subtitle,.description,.stat-label){color:var(--at-muted)!important}
 html[data-admin-theme] :is(input:not([type=checkbox]):not([type=radio]):not([type=submit]),select,textarea,.input,.setting-input){background:var(--at-input)!important;color:var(--at-text)!important;border:1px solid var(--at-line)!important;caret-color:var(--at-text)!important}
 html[data-admin-theme] input::placeholder,html[data-admin-theme] textarea::placeholder{color:var(--at-muted)!important;opacity:1!important}
 html[data-admin-theme] select option{background:var(--at-input)!important;color:var(--at-text)!important}
 html[data-admin-theme] :is(table, .table){background:var(--at-card)!important;color:var(--at-text)!important}
 html[data-admin-theme] :is(th,.table th){background:var(--at-card2)!important;color:var(--at-text)!important}
 html[data-admin-theme] :is(td,.table td){background:transparent!important;color:var(--at-text)!important;border-color:var(--at-line)!important}
 html[data-admin-theme] a:not(.btn):not(.button){color:var(--at-accent)!important}
 html[data-admin-theme] :is(button,.btn,.button,input[type=submit]){border-color:var(--at-line)}
 html[data-admin-theme] :is(.btn-primary,.primary-btn,.save-btn,.refresh-btn,button[type=submit]){background:var(--at-accent)!important;color:#fff!important}
 html[data-admin-theme="light"] :is(.badge,.status){filter:saturate(.9)}
 html[data-admin-theme] .admin-theme-panel{background:var(--at-card)!important;color:var(--at-text)!important;border:1px solid var(--at-line)!important}
 html[data-admin-theme] .admin-theme-panel p{color:var(--at-muted)!important}
 html[data-admin-theme] .admin-theme-choice{background:var(--at-card2)!important;color:var(--at-text)!important;border:1px solid var(--at-line)!important}
 html[data-admin-theme] .admin-theme-choice[aria-pressed="true"]{background:var(--at-accent)!important;color:#fff!important;outline:3px solid var(--at-accent);outline-offset:2px}
 `;
 function ensureStyle(){if(!document.getElementById('hr-global-admin-theme-css')){const s=document.createElement('style');s.id='hr-global-admin-theme-css';s.textContent=css;(document.head||root).appendChild(s)}}
 function apply(theme,save=true){const t=VALID.includes(theme)?theme:'dark';root.setAttribute('data-admin-theme',t);if(save){try{localStorage.setItem(KEY,t)}catch(e){}}document.querySelectorAll('[data-admin-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.adminThemeChoice===t)));return t}
 ensureStyle();let initial='dark';try{initial=localStorage.getItem(KEY)||'dark'}catch(e){}apply(initial,false);
 window.setAdminTheme=apply;window.getAdminTheme=()=>root.getAttribute('data-admin-theme')||'dark';
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-admin-theme-choice]');if(b){e.preventDefault();apply(b.dataset.adminThemeChoice)}});
 document.addEventListener('DOMContentLoaded',()=>{ensureStyle();apply(window.getAdminTheme(),false)});
})();
