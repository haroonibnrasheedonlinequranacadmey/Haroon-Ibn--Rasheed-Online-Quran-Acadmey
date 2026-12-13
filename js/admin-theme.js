/* Haroon Ibn Rasheed Online Quran Academy
   Shared Admin Theme Controller — all admin pages
   Theme preference is stored locally and reused on every admin page.
*/
(()=>{'use strict';
 const KEY='hr-admin-theme-v1', VALID=['dark','light','blue'];
 const root=document.documentElement;
 const css=`
 html[data-admin-theme="dark"]{color-scheme:dark;--at-bg:#07142d;--at-bg2:#0b1e40;--at-card:#10264c;--at-card2:#142f5b;--at-text:#f4f7ff;--at-muted:#bdcbe0;--at-line:#36527b;--at-input:#081a36;--at-accent:#159fe6;--at-accent-text:#fff;--at-soft:#19365f}
 html[data-admin-theme="light"]{color-scheme:light;--at-bg:#f3f6fb;--at-bg2:#e8eef7;--at-card:#fff;--at-card2:#f8fafc;--at-text:#111827;--at-muted:#475569;--at-line:#cbd5e1;--at-input:#fff;--at-accent:#0756a8;--at-accent-text:#fff;--at-soft:#eef2f7}
 html[data-admin-theme="blue"]{color-scheme:dark;--at-bg:#0752a5;--at-bg2:#063b7b;--at-card:#0b438b;--at-card2:#0b3672;--at-text:#fff;--at-muted:#e1efff;--at-line:#5a9de5;--at-input:#062e66;--at-accent:#12a8ef;--at-accent-text:#fff;--at-soft:#124f94}
 html[data-admin-theme] body{background:linear-gradient(145deg,var(--at-bg),var(--at-bg2))!important;color:var(--at-text)!important}
 html[data-admin-theme] body :is(.main,.wrap,.layout,.settings-wrap,.settings-section,.admin-layout,.content,.content-wrap,.page,.page-content){color:var(--at-text)!important}
 /* Shared surfaces, including legacy pages with their own inline CSS. */
 html[data-admin-theme] body :is(.top,.hero,.card,.panel,.white-panel,.light-panel,.preview-card,.info-box,.course-form-box,.course-card,.empty-box,.loading,.summary-card,.schedule-section,.schedule-title,.timezone-box,.timezone-preview,.tz-results,.tz-result,.thread,.chat-body,.composer,.stat,.contact,.messages,.bubble,.hint,.file-row,.settings-actions,.settings-tab,.setting-card,.admin-theme-panel,.table-wrap,.table-container,.modal,.modal-content,.dropdown-menu,.filter-bar,.toolbar,.form-card,.contact-list,.chat-head,.upload,.weekly-grid,.weekly-grid th,.weekly-grid td,.slot,.day-check label,.thread-item,.thread-body,.admin-msg){background-color:var(--at-card)!important;color:var(--at-text)!important;border-color:var(--at-line)!important;box-shadow:none}
 html[data-admin-theme] body :is(.hero,.top){background:linear-gradient(135deg,var(--at-card2),var(--at-card))!important}
 html[data-admin-theme] body :is(.chat-body,.messages,.thread-body,.tz-results,.tz-result,.timezone-box,.timezone-preview,.day-check label,.weekly-grid th,.weekly-grid td,.slot,.thread,.contact,.composer,.chat-head,.tabs,.tab,.course-content,.course-actions,.course-form-box,.summary-card,.info-box,.empty-box,.loading,.setting-card,.settings-actions){background-color:var(--at-card2)!important}
 /* Text: high contrast regardless of hard-coded legacy colors. */
 html[data-admin-theme] body :is(h1,h2,h3,h4,h5,h6,p,label,strong,b,small,legend,th,td,li,dt,dd,em,.muted,.empty,.hint,.description,.subtitle,.stat-label,.stat-value,.section-title,.form-label,.field,.form-group,.setting-label,.fees-subtitle,.student-name,.student-id,.timezone-label,.timezone-value,.preview-title,.preview-row,.preview-row span,.preview-row strong,.tz-selected,.tz-result-main,.tz-result-sub,.contact-info,.contact-info small,.chat-head small,.chat-head strong,.file-meta,.file-meta b,.file-meta small,.panel h2,.course-content h3,.course-content p,.summary-label,.summary-value,.summary-note,.thread b,.thread small,.tab,.btnx.secondary){color:var(--at-text)!important}
 html[data-admin-theme] body :is(.muted,.empty,.hint,.description,.subtitle,.stat-label,.stat-sub,.fees-subtitle,.student-id,.small-note,.note,.timezone-label,.tz-result-sub,.contact-info small,.chat-head small,.file-meta small,.course-content p,.summary-label,.summary-note){color:var(--at-muted)!important}
 /* Preserve semantic inline elements: avatar initials, chevrons, badges and colored indicators. */
 html[data-admin-theme="dark"] body .avatar{background:#dff2fa!important;color:#075878!important}
 html[data-admin-theme="light"] body .avatar{background:#dbeafe!important;color:#123b70!important}
 html[data-admin-theme="blue"] body .avatar{background:#e7f3ff!important;color:#06407a!important}
 html[data-admin-theme] body .chev{color:var(--at-muted)!important}
 html[data-admin-theme] body .contact-info b{color:var(--at-text)!important}
 html[data-admin-theme] body .contact-info small{color:var(--at-muted)!important}
 html[data-admin-theme] body .badge{color:inherit}
 /* Inputs and native controls. */
 html[data-admin-theme] body :is(input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]),select,textarea,.input,.setting-input,.reschedule-form input){background:var(--at-input)!important;color:var(--at-text)!important;border:1px solid var(--at-line)!important;caret-color:var(--at-text)!important;color-scheme:inherit}
 html[data-admin-theme] body :is(input,textarea)::placeholder{color:var(--at-muted)!important;opacity:1!important}
 html[data-admin-theme] body select option{background:var(--at-input)!important;color:var(--at-text)!important}
 html[data-admin-theme] body :is(input[type=checkbox],input[type=radio]){accent-color:var(--at-accent)!important}
 /* Navigation, tabs and action controls. */
 html[data-admin-theme] body :is(.settings-tab,.tab,.reset-btn,.cancel-btn,.edit-btn,.small-btn,.btnx.secondary){background:var(--at-card2)!important;color:var(--at-text)!important;border:1px solid var(--at-line)!important}
 html[data-admin-theme] body :is(.settings-tab.active,.save-btn,.refresh-btn,.btn,.btnx,.primary,.add-course-btn,.open-btn,.action-btn,.send button,.reschedule-form button,.admin-theme-choice[aria-pressed="true"]){background:var(--at-accent)!important;color:#fff!important;border-color:var(--at-accent)!important}
 html[data-admin-theme] body :is(button,a){text-decoration:none}
 html[data-admin-theme] body button:disabled{opacity:.6!important}
 html[data-admin-theme] body a:not(.btn):not(.button):not(.quick-btn){color:var(--at-accent)!important}
 /* Message center: prevent white threads/cards with white lettering. */
 html[data-admin-theme] body :is(.thread,.contact,.bubble.in,.theirs,.composer,.panel-head,.chat-head,.chat-body,.messages,.threads,.contact-list){background-color:var(--at-card2)!important;color:var(--at-text)!important}
 html[data-admin-theme] body :is(.bubble.out,.mine,.admin-msg.out){background:var(--at-accent)!important;color:#fff!important}
 html[data-admin-theme] body :is(.bubble.in,.theirs,.admin-msg){border:1px solid var(--at-line)!important}
 html[data-admin-theme] body :is(.thread:hover,.thread.active,.contact:hover,.contact.active,.tz-result:hover){background:var(--at-soft)!important;color:var(--at-text)!important}
 /* Course, fee and finance cards. */
 html[data-admin-theme] body :is(.course-form-box,.course-card,.course-content,.summary-card,.info-box,.empty-box,.loading,.student-cell,.fee-table-wrap){background:var(--at-card)!important;color:var(--at-text)!important;border-color:var(--at-line)!important}
 html[data-admin-theme] body :is(.course-form-box h2,.course-form-box h3,.course-form-box h4,.course-form-box label,.course-form-box p,.course-form-box small,.course-content h3,.course-content p,.summary-card .summary-label,.summary-card .summary-value,.summary-card .summary-note,.summary-card h2,.summary-card h3,.summary-card p,.summary-card small,.student-name,.student-id){color:var(--at-text)!important}
 /* Schedule grid and timezone preview. */
 html[data-admin-theme] body :is(.day-check label,.weekly-grid,.weekly-grid th,.weekly-grid td,.slot:not(.has-class),.time-col,.timezone-box,.timezone-preview,.tz-results,.tz-result){background:var(--at-card2)!important;color:var(--at-text)!important;border-color:var(--at-line)!important}
 html[data-admin-theme] body .day-check input:checked+label{background:var(--at-accent)!important;color:#fff!important;border-color:var(--at-accent)!important}
 html[data-admin-theme] body :is(.slot.has-class,.slot.has-class.inactive){background:var(--at-accent)!important;color:#fff!important}
 html[data-admin-theme] body :is(.schedule-title,.weekly-grid th){background:var(--at-card)!important;color:var(--at-text)!important}
 /* Keep status chips intentionally semantic and readable. */
 html[data-admin-theme] body :is(.badge,.status,.fee-status){filter:saturate(.95);font-weight:800}
 html[data-admin-theme] body :is(.badge-paid,.fee-paid,.status.active){background:#dcfce7!important;color:#166534!important}
 html[data-admin-theme] body :is(.badge-pending,.fee-pending){background:#fff0c2!important;color:#805500!important}
 html[data-admin-theme] body :is(.badge-late,.fee-overdue,.status.inactive,.badge-new){background:#fee2e2!important;color:#991b1b!important}
 html[data-admin-theme] body :is(.badge-upcoming,.fee-partial){background:#dbeafe!important;color:#1e40af!important}
 html[data-admin-theme] body :is(.notice.error,.msg.error,.err){background:#fee2e2!important;color:#991b1b!important}
 html[data-admin-theme] body :is(.notice.ok,.msg.ok,.ok){background:#dcfce7!important;color:#166534!important}
 /* Table text and borders. */
 html[data-admin-theme] body table{background:var(--at-card)!important;color:var(--at-text)!important}
 html[data-admin-theme] body th{background:var(--at-card2)!important;color:var(--at-text)!important}
 html[data-admin-theme] body td{color:var(--at-text)!important;border-color:var(--at-line)!important}
 /* Settings selector remains visible and consistent on every theme. */
 html[data-admin-theme] body .admin-theme-panel{display:block!important;visibility:visible!important;background:var(--at-card)!important;color:var(--at-text)!important;border:1px solid var(--at-line)!important}
 html[data-admin-theme] body .admin-theme-panel p{color:var(--at-muted)!important}
 html[data-admin-theme] body .admin-theme-choice{background:var(--at-card2)!important;color:var(--at-text)!important;border:1px solid var(--at-line)!important}
 html[data-admin-theme] body .admin-theme-choice[aria-pressed="true"]{background:var(--at-accent)!important;color:#fff!important;outline:3px solid var(--at-accent);outline-offset:2px}
 @media(max-width:700px){html[data-admin-theme] body :is(.msg-center,.message-layout,.layout){grid-template-columns:1fr!important}html[data-admin-theme] body .admin-theme-choice{flex:1}}
 `;
 function ensureStyle(){let s=document.getElementById('hr-global-admin-theme-css');if(!s){s=document.createElement('style');s.id='hr-global-admin-theme-css';(document.head||root).appendChild(s)}s.textContent=css}
 function apply(theme,save=true){const t=VALID.includes(theme)?theme:'dark';root.setAttribute('data-admin-theme',t);if(save){try{localStorage.setItem(KEY,t)}catch(e){}}document.querySelectorAll('[data-admin-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.adminThemeChoice===t)));return t}
 let initial='dark';try{initial=localStorage.getItem(KEY)||'dark'}catch(e){}
 root.setAttribute('data-admin-theme',VALID.includes(initial)?initial:'dark');ensureStyle();apply(initial,false);
 window.setAdminTheme=apply;window.getAdminTheme=()=>root.getAttribute('data-admin-theme')||'dark';
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-admin-theme-choice]');if(b){e.preventDefault();apply(b.dataset.adminThemeChoice)}});
 window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue)apply(e.newValue,false)});
 document.addEventListener('DOMContentLoaded',()=>{ensureStyle();apply(window.getAdminTheme(),false)});
})();
