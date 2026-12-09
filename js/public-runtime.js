

function openForm(){
  var box=document.getElementById("admissionBox");
  if(!box) return;
  box.style.display="flex"; box.style.position="fixed"; box.style.inset="0";
  box.style.zIndex="99999"; box.style.alignItems="center"; box.style.justifyContent="center";
  box.style.overflowY="auto"; box.style.padding="18px"; box.style.boxSizing="border-box";
  box.style.background="rgba(4,20,38,.78)"; document.body.style.overflow="hidden";
}
function closeAdmissionForm(){
  var box=document.getElementById("admissionBox");
  if(box) box.style.display="none";
  document.body.style.overflow="";
  if(!window.admissionWhatsAppSent){
    window.clearTimeout(window.admissionPopupTimer);
    window.admissionPopupTimer=window.setTimeout(openForm,15000);
  }
}
(function(){
  function setupAdmissionPopup(){
    var box=document.getElementById("admissionBox");
    if(!box || box.dataset.popupReady==="1") return;
    box.dataset.popupReady="1";
    var form=box.querySelector("#admissionForm");
    if(!form) return;
    var card=box.querySelector(".form-card");
    if(card){
      card.style.cssText="position:relative;width:min(100%,650px);max-height:calc(100vh - 28px);overflow-y:auto;margin:auto;background:#fff;border-radius:24px;padding:28px 26px 24px;box-shadow:0 24px 80px rgba(0,0,0,.28);box-sizing:border-box";
      card.innerHTML='<button type="button" class="admission-popup-close" aria-label="Close admission form">×</button>'+
        '<div class="admission-brand"><img class="admission-logo" src="https://haroonibnrasheedonlinequranacadmey.github.io/Haroon-Ibn--Rasheed-Online-Quran-Acadmey/assets/hr-logo-round.png" alt="Haroon Ibn Rasheed Online Quran Academy logo"><div><strong>Haroon Ibn Rasheed</strong><span>ONLINE QURAN ACADEMY</span></div></div>'+
        '<div class="admission-intro"><span class="admission-kicker">START YOUR QURAN JOURNEY</span><h2>Free Trial & Admission</h2><p>Share a few details and our team will contact you on WhatsApp.</p></div>'+
        '<div class="admission-progress"><div class="admission-progress-track"><span id="admissionProgressFill"></span></div><div class="admission-progress-meta"><span id="admissionStepLabel">Step 1 of 4</span><span id="admissionStepName">Student details</span></div></div>'+
        '<form id="admissionForm" novalidate>'+
          '<section class="admission-step active" data-step="0"><h3>Student information</h3><p class="admission-help">Tell us who will be learning Quran.</p>'+
            '<div class="admission-grid"><label>Student full name<input name="Student Name" placeholder="Enter full name" autocomplete="name" required></label>'+
            '<label>Father / Guardian name<input name="Father Name" placeholder="Parent or guardian name" required></label>'+
            '<label>Age<input name="Age" type="number" min="3" max="99" placeholder="Age" required></label>'+
            '<label>Gender<select name="Gender" required><option value="">Select gender</option><option>Male</option><option>Female</option></select></label>'+
            '<label>Country<input name="Country" placeholder="Country" autocomplete="country-name" required></label>'+
            '<label>City<input name="City" placeholder="City" autocomplete="address-level2"></label></div></section>'+
          '<section class="admission-step" data-step="1"><h3>Contact information</h3><p class="admission-help">Use a WhatsApp number where we can reach you.</p>'+
            '<div class="admission-grid"><label class="admission-wide">WhatsApp number (with country code)<input name="Phone Number" type="tel" placeholder="+44 7xxx xxxxxx" autocomplete="tel" required></label>'+
            '<label class="admission-wide">Email address <span class="admission-optional">Optional</span><input name="Email" type="email" placeholder="you@example.com" autocomplete="email"></label></div></section>'+
          '<section class="admission-step" data-step="2"><h3>Choose your Quran course</h3><p class="admission-help">We will recommend a suitable learning plan.</p>'+
            '<div class="admission-grid"><label class="admission-wide">Course<select name="Course" required><option value="">Choose a course</option><option>Basic Qaida for Kids</option><option>Quran Nazra</option><option>Quran with Tajweed</option><option>Hifz Quran</option><option>Qirat Course</option><option>Quran Translation</option><option>Tafseer</option><option>Islamic Studies</option><option>40 Hadith</option></select></label>'+
            '<label>Current Quran level<select name="Quran Level"><option>Beginner</option><option>Can read a little</option><option>Can read Quran</option><option>Want to improve Tajweed</option><option>Not sure</option></select></label>'+
            '<label>Preferred teacher<select name="Preferred Tutor"><option>No preference</option><option>Male Teacher</option><option>Female Teacher</option></select></label>'+
            '<label class="admission-wide">Preferred teaching language<input name="Teaching Language" placeholder="e.g. English, Urdu, Arabic"></label></div></section>'+
          '<section class="admission-step" data-step="3"><h3>Class schedule</h3><p class="admission-help">Tell us what timing works best in your country.</p>'+
            '<div class="admission-grid"><label>Preferred days<select name="Preferred Days"><option>Flexible / Any day</option><option>Monday to Friday</option><option>Saturday and Sunday</option><option>Monday, Wednesday and Friday</option><option>Tuesday, Thursday and Saturday</option></select></label>'+
            '<label>Classes per week<select name="Classes Per Week"><option>2 classes</option><option>3 classes</option><option>4 classes</option><option>5 classes</option><option>6 classes</option><option>Daily</option></select></label>'+
            '<label class="admission-wide">Preferred class time & time zone<input name="Preferred Time" placeholder="e.g. 6:00 PM UK time / GMT" required></label>'+
            '<label class="admission-wide">Anything else we should know? <span class="admission-optional">Optional</span><textarea name="Message" rows="3" placeholder="Learning goals, special requirements, or questions"></textarea></label></div>'+
            '<label class="admission-consent"><input type="checkbox" name="Consent" required><span>I agree that the academy may contact me about this admission enquiry.</span></label>'+
            '<div class="admission-review" id="admissionReview"><strong>Review your details</strong><p>Your information will be prepared in a WhatsApp message. You will need to press Send in WhatsApp to submit it.</p></div></section>'+
          '<div id="formStatus" class="admission-status" aria-live="polite"></div>'+
          '<div class="admission-actions"><button type="button" id="admissionBack" class="admission-back" hidden>Back</button><span class="admission-spacer"></span><button type="button" id="admissionNext" class="admission-next">Continue <span>→</span></button><button type="submit" id="admissionSubmit" class="admission-submit" hidden>Continue to WhatsApp <span>↗</span></button></div>'+
        '</form>'+
        '<div class="admission-secure-note">Your details are used only to respond to your academy enquiry.</div>';
    }
    var style=document.createElement("style");
    style.id="admissionWizardStyles";
    style.textContent=`
      #admissionBox{background:rgba(7,27,48,.78)!important;backdrop-filter:blur(7px)}
      #admissionBox .admission-popup-close{position:absolute;right:16px;top:14px;border:0;background:#edf4fb;color:#173653;border-radius:50%;width:38px;height:38px;font-size:27px;line-height:1;cursor:pointer}
      #admissionBox .admission-brand{display:flex;align-items:center;gap:11px;color:#123451;margin:0 48px 22px 0}
      #admissionBox .admission-logo{width:52px;height:52px;object-fit:contain;border-radius:13px;background:#fff;box-shadow:0 2px 10px rgba(14,64,99,.12)}
      #admissionBox .admission-brand strong{display:block;font-size:15px}#admissionBox .admission-brand span{display:block;font-size:9px;letter-spacing:2px;color:#3987b8;margin-top:3px}
      #admissionBox .admission-intro h2{font-size:27px;line-height:1.2;color:#102f4d;margin:7px 0}#admissionBox .admission-intro p,#admissionBox .admission-help{color:#64788c;font-size:13px;margin:0 0 18px}
      #admissionBox .admission-kicker{font-size:10px;letter-spacing:1.8px;color:#1687c9;font-weight:800}
      #admissionBox .admission-progress{margin:20px 0 25px}#admissionBox .admission-progress-track{height:6px;background:#e9f0f6;border-radius:9px;overflow:hidden}#admissionBox .admission-progress-track span{display:block;width:25%;height:100%;background:linear-gradient(90deg,#168bd0,#55b8e9);border-radius:9px;transition:width .2s}
      #admissionBox .admission-progress-meta{display:flex;justify-content:space-between;color:#61788e;font-size:11px;margin-top:8px}
      #admissionBox .admission-step{display:none}#admissionBox .admission-step.active{display:block}#admissionBox .admission-step h3{color:#173b5b;font-size:18px;margin:0 0 5px}
      #admissionBox .admission-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px}
      #admissionBox .admission-grid label{display:block;color:#29445d;font-size:12px;font-weight:700}
      #admissionBox .admission-grid input,#admissionBox .admission-grid select,#admissionBox .admission-grid textarea{display:block;width:100%;box-sizing:border-box;margin-top:6px;min-height:45px;padding:11px 12px;border:1px solid #d8e3ed;border-radius:10px;background:#fbfdff;color:#18334d;font:inherit;font-size:14px;outline:none}
      #admissionBox .admission-grid input:focus,#admissionBox .admission-grid select:focus,#admissionBox .admission-grid textarea:focus{border-color:#259bd8;box-shadow:0 0 0 3px #dff2ff}
      #admissionBox .admission-wide{grid-column:1/-1}#admissionBox .admission-optional{font-weight:400;color:#8a9aaa}
      #admissionBox .admission-consent{display:flex;gap:9px;align-items:flex-start;color:#536a80;font-size:12px;margin:17px 0}
      #admissionBox .admission-consent input{margin-top:2px;accent-color:#168bd0}
      #admissionBox .admission-review{padding:13px;background:#f0f8fe;border:1px solid #d9edfb;border-radius:12px;color:#35536e;font-size:12px}
      #admissionBox .admission-review p{margin:5px 0 0;line-height:1.5}
      #admissionBox .admission-actions{display:flex;align-items:center;gap:10px;margin-top:20px}
      #admissionBox .admission-spacer{flex:1}#admissionBox .admission-actions button{border:0;border-radius:10px;padding:12px 18px;font-weight:700;font-size:13px;cursor:pointer}
      #admissionBox .admission-back{background:#edf3f8;color:#24435e}#admissionBox .admission-next,#admissionBox .admission-submit{background:#137fbd;color:white}
      #admissionBox .admission-status{font-size:12px;color:#b23c3c;margin-top:10px;min-height:16px}
      #admissionBox .admission-secure-note{text-align:center;color:#91a0ad;font-size:10px;margin-top:18px}
      @media(max-width:560px){#admissionBox .form-card{padding:24px 17px 20px!important;border-radius:18px!important}#admissionBox .admission-grid{grid-template-columns:1fr}#admissionBox .admission-intro h2{font-size:23px}}
    `;
    if(!document.getElementById("admissionWizardStyles")) document.head.appendChild(style);
    form=card.querySelector("#admissionForm");
    var current=0, steps=Array.from(form.querySelectorAll(".admission-step"));
    var labels=["Student details","Contact details","Course selection","Schedule & review"];
    function showStep(n){
      current=Math.max(0,Math.min(3,n));
      steps.forEach(function(s,i){s.classList.toggle("active",i===current);});
      form.querySelector("#admissionBack").hidden=current===0;
      form.querySelector("#admissionNext").hidden=current===3;
      form.querySelector("#admissionSubmit").hidden=current!==3;
      form.querySelector("#admissionStepLabel").textContent="Step "+(current+1)+" of 4";
      form.querySelector("#admissionStepName").textContent=labels[current];
      form.querySelector("#admissionProgressFill").style.width=((current+1)*25)+"%";
      if(current===3) updateReview();
      card.scrollTop=0;
    }
    function updateReview(){
      var fd=new FormData(form);
      var names=["Student Name","Country","Phone Number","Course","Preferred Tutor","Preferred Days","Preferred Time"];
      var html=names.map(function(k){var v=fd.get(k);return v?("<div><b>"+k+":</b> "+String(v).replace(/[&<>"]/g,function(ch){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch];})+"</div>"):"";}).join("");
      form.querySelector("#admissionReview").innerHTML="<strong>Review your details</strong><div style='display:grid;gap:5px;margin-top:8px'>"+html+"</div><p>Your information will be prepared in a WhatsApp message. Press Send in WhatsApp to submit it.</p>";
    }
    function validStep(){
      var section=steps[current], fields=Array.from(section.querySelectorAll("input,select,textarea"));
      for(var i=0;i<fields.length;i++){if(!fields[i].checkValidity()){fields[i].reportValidity();return false;}}
      return true;
    }
    form.querySelector("#admissionNext").addEventListener("click",function(){if(validStep())showStep(current+1);});
    form.querySelector("#admissionBack").addEventListener("click",function(){showStep(current-1);});
    form.addEventListener("input",function(){if(current===3)updateReview();});
    card.querySelector(".admission-popup-close").addEventListener("click",closeAdmissionForm);
    box.addEventListener("click",function(e){if(e.target===box) closeAdmissionForm();});
    showStep(0);
    window.admissionPopupTimer=window.setTimeout(openForm,15000);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",setupAdmissionPopup);
  else setupAdmissionPopup();
})();


function filterCourses(){const q=(document.getElementById("courseSearch")?.value||"").toLowerCase();document.querySelectorAll("#courseGrid .course-card").forEach(c=>{c.style.display=c.innerText.toLowerCase().includes(q)?"":"none"})}

function showPage(page){

document.querySelectorAll(".page").forEach(function(p){
p.classList.remove("active");
});

const selected=document.getElementById(page);

if(selected){
selected.classList.add("active");
}

document.querySelectorAll(".menu button[data-page]").forEach(function(btn){

btn.classList.remove("active");

if(btn.getAttribute("data-page")===page){
btn.classList.add("active");
}

});

window.scrollTo({
top:0,
behavior:"smooth"
});

document.getElementById("nav").classList.remove("open");
}

function toggleMenu(){

document.getElementById("nav").classList.toggle("open");

}

function toggleFaq(button){

const item=button.parentElement;

document.querySelectorAll(".question").forEach(function(q){

if(q!==item){
q.classList.remove("open");
}

});

item.classList.toggle("open");

}


// Public header slideshow is handled by js/public-headers.js



;

(function(){
  'use strict';

  const cfg = window.SUPABASE_CONFIG || {};

  if(!window.supabase || !cfg.url || !cfg.anonKey){
    console.error('Supabase configuration not found.');
    return;
  }

  const db = window.supabase.createClient(cfg.url, cfg.anonKey);

  function esc(value){
    return String(value ?? '').replace(/[&<>"']/g,function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  function youtubeId(url){
    if(!url) return '';
    try{
      const u=new URL(url);
      const host=u.hostname.toLowerCase();
      if(host.includes('youtube.com')){
        if(u.pathname==='/watch') return u.searchParams.get('v') || '';
        if(u.pathname.startsWith('/shorts/')) return u.pathname.split('/shorts/')[1].split('/')[0];
        if(u.pathname.startsWith('/embed/')) return u.pathname.split('/embed/')[1].split('/')[0];
      }
      if(host.includes('youtu.be')) return u.pathname.replace(/^\//,'').split('/')[0];
    }catch(e){}
    return '';
  }

  function absoluteUrl(value){
    return new URL(value,window.location.href).href;
  }

  function copyText(value,successText){
    const done=function(){ alert(successText || 'Link copied!'); };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(value).then(done).catch(function(){prompt('Copy this link:',value);});
    }else{
      prompt('Copy this link:',value);
    }
  }

  window.copyAcademyVideo=function(path){
    copyText(absoluteUrl(path),'Website video link copied!');
  };

  window.shareAcademyVideo=function(path,title){
    const url=absoluteUrl(path);
    if(navigator.share){
      navigator.share({title:title || 'Quran Video',text:'Watch this video on Haroon Ibn Rasheed Online Quran Academy:',url:url}).catch(function(){});
    }else{
      copyText(url,'Website video link copied!');
    }
  };

  /* -------------------------
     DETAIL VIEWERS
  ------------------------- */
  function ensureViewers(){
    if(!document.getElementById('articleDetailOverlay')){
      const wrap=document.createElement('div');
      wrap.id='articleDetailOverlay';
      wrap.className='article-detail-overlay';
      wrap.innerHTML=`
        <div class="single-detail-box" role="dialog" aria-modal="true" aria-labelledby="articleDetailTitle">
          <div class="single-detail-head">
            <strong>Article Details</strong>
            <button class="single-detail-close" type="button" onclick="closeArticleDetail()" aria-label="Close">×</button>
          </div>
          <div class="single-detail-content">
            <h2 id="articleDetailTitle"></h2>
            <div id="articleDetailMeta" class="single-detail-meta"></div>
            <img id="articleDetailImage" class="single-detail-image" style="display:none" alt="">
            <div id="articleDetailBody" class="single-detail-body"></div>
          </div>
        </div>`;
      document.body.appendChild(wrap);
      wrap.addEventListener('click',function(e){if(e.target===wrap) closeArticleDetail();});
    }

    if(!document.getElementById('videoDetailOverlay')){
      const wrap=document.createElement('div');
      wrap.id='videoDetailOverlay';
      wrap.className='video-detail-overlay';
      wrap.innerHTML=`
        <div class="single-detail-box" role="dialog" aria-modal="true" aria-labelledby="videoDetailTitle">
          <div class="single-detail-head">
            <strong>Video</strong>
            <button class="single-detail-close" type="button" onclick="closeVideoDetail()" aria-label="Close">×</button>
          </div>
          <div class="single-detail-content">
            <h2 id="videoDetailTitle"></h2>
            <div id="videoDetailMeta" class="single-detail-meta"></div>
            <div id="videoDetailPlayer" class="single-video-player"></div>
            <div id="videoDetailActions" class="blog-actions"></div>
            <div id="videoDetailEngagement" class="video-engagement"></div>
            <div id="videoDetailDescription" class="single-video-description" style="display:none"></div>
          </div>
        </div>`;
      document.body.appendChild(wrap);
      wrap.addEventListener('click',function(e){if(e.target===wrap) closeVideoDetail();});
    }
  }

  window.closeArticleDetail=function(){
    const el=document.getElementById('articleDetailOverlay');
    if(el) el.classList.remove('open');
    document.body.style.overflow='';
  };

  window.closeVideoDetail=function(){
    const el=document.getElementById('videoDetailOverlay');
    if(el) el.classList.remove('open');
    const player=document.getElementById('videoDetailPlayer');
    if(player) player.innerHTML='';
    document.body.style.overflow='';
  };

  window.openArticleDetail=function(id){
    ensureViewers();
    const overlay=document.getElementById('articleDetailOverlay');
    const title=document.getElementById('articleDetailTitle');
    const meta=document.getElementById('articleDetailMeta');
    const img=document.getElementById('articleDetailImage');
    const body=document.getElementById('articleDetailBody');

    overlay.classList.add('open');
    document.body.style.overflow='hidden';
    title.textContent='Loading article...';
    meta.textContent='';
    body.textContent='';
    img.style.display='none';

    db.from('articles').select('*').eq('id',id).eq('published',true).maybeSingle().then(function(r){
      if(r.error || !r.data){
        title.textContent='Article not found';
        body.textContent='This article may have been removed or is not published.';
        return;
      }
      const a=r.data;
      title.textContent=a.title || 'Article';
      document.title=(a.title || 'Article')+' | Haroon Ibn Rasheed Online Quran Academy';
      if(a.created_at){
        const d=new Date(a.created_at);
        meta.textContent=isNaN(d.getTime())?'':d.toLocaleDateString();
      }
      if(a.image_url){
        img.src=a.image_url;
        img.alt=a.title || 'Article';
        img.style.display='block';
      }
      body.textContent=a.body || a.excerpt || '';
    }).catch(function(){
      title.textContent='Article unavailable';
      body.textContent='Please try again later.';
    });
  };

  function videoVisitorKey(){
    const keyName='haroon_video_visitor_key';
    let key='';
    try{ key=localStorage.getItem(keyName)||''; }catch(e){}
    if(!key){
      key='v_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2)+'_'+Math.random().toString(36).slice(2);
      try{ localStorage.setItem(keyName,key); }catch(e){}
    }
    return key;
  }

  function videoSource(url){
    if(!url) return {type:'none'};
    const raw=String(url).trim();
    try{
      const u=new URL(raw);
      const host=u.hostname.toLowerCase();
      const path=u.pathname;
      const yt=youtubeId(raw);
      if(yt) return {type:'youtube',id:yt};

      if(host.includes('drive.google.com')){
        const m=path.match(/\/file\/d\/([^/]+)/i);
        const id=m ? m[1] : u.searchParams.get('id');
        if(id) return {type:'drive',id:id};
      }

      if(host.includes('facebook.com') || host.includes('fb.watch')){
        return {type:'facebook',url:raw};
      }

      if(host.includes('instagram.com')){
        const m=path.match(/\/(?:p|reel|reels|tv)\/([^/?#]+)/i);
        if(m) return {type:'instagram',id:m[1],kind:(path.toLowerCase().includes('/reel')?'reel':'p')};
        return {type:'instagram',url:raw};
      }

      if(host.includes('tiktok.com')){
        const m=path.match(/\/video\/(\d+)/i);
        if(m) return {type:'tiktok',id:m[1]};
      }
      if(host.includes('vm.tiktok.com') || host.includes('vt.tiktok.com')) return {type:'tiktok',url:raw};

      return {type:'generic',url:raw};
    }catch(e){ return {type:'generic',url:raw}; }
  }

  function renderVideoSource(url,title){
    const src=videoSource(url);
    const safeTitle=esc(title || 'Quran Video');
    if(src.type==='youtube'){
      return '<iframe src="https://www.youtube.com/embed/'+encodeURIComponent(src.id)+'" title="'+safeTitle+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>';
    }
    if(src.type==='drive'){
      return '<iframe src="https://drive.google.com/file/'+encodeURIComponent(src.id)+'/preview" title="'+safeTitle+'" allow="autoplay; fullscreen" allowfullscreen></iframe>';
    }
    if(src.type==='facebook'){
      return '<iframe src="https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(src.url)+'&show_text=false&width=900" title="'+safeTitle+'" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe>';
    }
    if(src.type==='instagram'){
      const embedUrl=src.id ? ('https://www.instagram.com/'+src.kind+'/'+encodeURIComponent(src.id)+'/embed') : src.url;
      return '<iframe src="'+esc(embedUrl)+'" title="'+safeTitle+'" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe>';
    }
    if(src.type==='tiktok' && src.id){
      return '<iframe src="https://www.tiktok.com/player/v1/'+encodeURIComponent(src.id)+'" title="'+safeTitle+'" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>';
    }
    if(src.type==='generic'){
      return '<iframe src="'+esc(src.url)+'" title="'+safeTitle+'" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>';
    }
    return '<div style="color:#fff;position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;text-align:center">Video source is not available.</div>';
  }

  function renderVideoEngagement(videoId,engagement){
    const wrap=document.getElementById('videoDetailEngagement');
    if(!wrap) return;
    const counts=engagement.counts || {likes:0,dislikes:0};
    const mine=engagement.mine || null;
    const comments=engagement.comments || [];
    const commentCount=comments.length;
    wrap.innerHTML=''+
      '<div class="video-reaction-row">'+
        '<button type="button" class="video-reaction-btn '+(mine==='like'?'active':'')+'" id="videoLikeBtn">👍 Like <span id="videoLikeCount">'+counts.likes+'</span></button>'+
        '<button type="button" class="video-reaction-btn '+(mine==='dislike'?'active':'')+'" id="videoDislikeBtn">👎 Dislike <span id="videoDislikeCount">'+counts.dislikes+'</span></button>'+
        '<button type="button" class="video-comments-toggle" id="videoCommentsToggle">💬 Comments <span id="videoCommentCount">'+commentCount+'</span></button>'+
      '</div>'+
      '<div class="video-comments-panel" id="videoCommentsPanel">'+
        '<div class="video-comment-list" id="videoCommentList"></div>'+
        '<form class="video-comment-form" id="videoCommentForm">'+
          '<input id="videoCommentName" maxlength="100" required placeholder="Your Name">'+
          '<textarea id="videoCommentText" maxlength="2000" rows="3" required placeholder="Write your comment..."></textarea>'+
          '<button type="submit">Post Comment</button>'+
          '<div class="video-comment-status" id="videoCommentStatus"></div>'+
        '</form>'+
      '</div>';

    const list=document.getElementById('videoCommentList');
    list.innerHTML=comments.length ? comments.map(function(c){
      const date=c.created_at ? new Date(c.created_at).toLocaleDateString() : '';
      return '<div class="video-comment-item"><div class="video-comment-name">'+esc(c.name)+(date?'<span class="video-comment-date">'+esc(date)+'</span>':'')+'</div><div class="video-comment-text">'+esc(c.comment)+'</div></div>';
    }).join('') : '<div style="color:var(--gray);font-size:14px">No comments yet. Be the first to comment.</div>';

    document.getElementById('videoCommentsToggle').onclick=function(){
      document.getElementById('videoCommentsPanel').classList.toggle('open');
    };

    async function react(kind){
      const key=videoVisitorKey();
      const status=engagement.mine;
      try{
        if(status===kind){
          const del=await db.from('video_reactions').delete().eq('video_id',videoId).eq('visitor_key',key);
          if(del.error) throw del.error;
        }else if(status){
          const upd=await db.from('video_reactions').update({reaction:kind,updated_at:new Date().toISOString()}).eq('video_id',videoId).eq('visitor_key',key);
          if(upd.error) throw upd.error;
        }else{
          const ins=await db.from('video_reactions').insert({video_id:videoId,visitor_key:key,reaction:kind});
          if(ins.error) throw ins.error;
        }
        await loadVideoEngagement(videoId);
      }catch(e){console.error('Video reaction error:',e);alert('Sorry, your reaction could not be saved.');}
    }
    document.getElementById('videoLikeBtn').onclick=function(){react('like');};
    document.getElementById('videoDislikeBtn').onclick=function(){react('dislike');};

    document.getElementById('videoCommentForm').onsubmit=async function(e){
      e.preventDefault();
      const name=document.getElementById('videoCommentName').value.trim();
      const comment=document.getElementById('videoCommentText').value.trim();
      const status=document.getElementById('videoCommentStatus');
      if(!name || !comment){status.textContent='Please enter your name and comment.';return;}
      status.textContent='Posting...';
      const result=await db.from('video_comments').insert({video_id:videoId,name:name,comment:comment,is_approved:true});
      if(result.error){console.error('Video comment error:',result.error);status.textContent='Sorry, comment could not be posted.';return;}
      document.getElementById('videoCommentText').value='';
      status.textContent='Comment posted.';
      await loadVideoEngagement(videoId);
      document.getElementById('videoCommentsPanel').classList.add('open');
    };
  }

  async function loadVideoEngagement(videoId){
    const key=videoVisitorKey();
    try{
      const [reactions,mine,comments]=await Promise.all([
        db.from('video_reactions').select('reaction').eq('video_id',videoId),
        db.from('video_reactions').select('reaction').eq('video_id',videoId).eq('visitor_key',key).maybeSingle(),
        db.from('video_comments').select('id,name,comment,created_at').eq('video_id',videoId).eq('is_approved',true).order('created_at',{ascending:false})
      ]);
      if(reactions.error) throw reactions.error;
      if(mine.error && mine.error.code!=='PGRST116') throw mine.error;
      if(comments.error) throw comments.error;
      const rows=reactions.data||[];
      const counts={likes:rows.filter(x=>x.reaction==='like').length,dislikes:rows.filter(x=>x.reaction==='dislike').length};
      renderVideoEngagement(videoId,{counts:counts,mine:mine.data ? mine.data.reaction : null,comments:comments.data||[]});
    }catch(e){
      console.error('Video engagement load error:',e);
      renderVideoEngagement(videoId,{counts:{likes:0,dislikes:0},mine:null,comments:[]});
    }
  }

  window.openVideoDetail=function(id){
    ensureViewers();
    const overlay=document.getElementById('videoDetailOverlay');
    const title=document.getElementById('videoDetailTitle');
    const meta=document.getElementById('videoDetailMeta');
    const player=document.getElementById('videoDetailPlayer');
    const actions=document.getElementById('videoDetailActions');
    const engagement=document.getElementById('videoDetailEngagement');
    const description=document.getElementById('videoDetailDescription');

    overlay.classList.add('open');
    document.body.style.overflow='hidden';
    title.textContent='Loading video...';
    meta.textContent='';
    player.innerHTML='<div style="color:#fff;position:absolute;inset:0;display:flex;align-items:center;justify-content:center">Loading...</div>';
    actions.innerHTML='';
    engagement.innerHTML='';
    description.style.display='none';
    description.textContent='';

    db.from('blog_videos').select('*').eq('id',id).eq('is_published',true).maybeSingle().then(async function(r){
      if(r.error || !r.data){
        title.textContent='Video not found';
        player.innerHTML='<div style="color:#fff;position:absolute;inset:0;display:flex;align-items:center;justify-content:center">This video may have been removed or is not published.</div>';
        return;
      }
      const v=r.data;
      title.textContent=v.title || 'Quran Video';
      const metaParts=[v.category,v.author,v.duration].filter(Boolean);
      meta.textContent=metaParts.join(' • ');
      player.innerHTML=renderVideoSource(v.video_url,v.title || 'Quran Video');

      const slug=v.slug ? String(v.slug) : String(v.id);
      const websitePath='#video/'+encodeURIComponent(slug);
      actions.innerHTML='';
      try{ history.replaceState(null,'',websitePath); }catch(e){}

      const share=document.createElement('button');
      share.type='button';
      share.className='btn blog-action-share';
      share.textContent='📤 Share Video';
      share.onclick=function(){
        const url=absoluteUrl(websitePath);
        if(navigator.share){
          navigator.share({title:v.title || 'Quran Video',text:'Watch this video on Haroon Ibn Rasheed Online Quran Academy:',url:url}).catch(function(){});
        }else copyText(url,'Website video link copied!');
      };

      const copy=document.createElement('button');
      copy.type='button';
      copy.className='btn gold blog-action-copy';
      copy.textContent='🔗 Copy Link';
      copy.onclick=function(){copyText(absoluteUrl(websitePath),'Website video link copied!');};
      actions.appendChild(share);
      actions.appendChild(copy);

      if(v.description){
        description.style.display='block';
        description.textContent=v.description;
      }
      await loadVideoEngagement(v.id);
    }).catch(function(){
      title.textContent='Video unavailable';
      player.innerHTML='<div style="color:#fff;position:absolute;inset:0;display:flex;align-items:center;justify-content:center">Please try again later.</div>';
    });
  };

  /* Open a specific academy video automatically when its WEBSITE link is opened. */
  function openVideoFromWebsiteLink(){
    const hash=window.location.hash || '';
    const match=hash.match(/^#video\/(.+)$/);
    if(!match) return;
    const slug=decodeURIComponent(match[1]);
    db.from('blog_videos').select('id').eq('slug',slug).eq('is_published',true).maybeSingle().then(function(r){
      if(r.data && r.data.id) openVideoDetail(r.data.id);
    });
  }
  window.addEventListener('hashchange',openVideoFromWebsiteLink);

  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){
      closeArticleDetail();
      closeVideoDetail();
    }
  });

  setTimeout(openVideoFromWebsiteLink,500);

  /* -------------------------
     ARTICLES LIST
  ------------------------- */
  const articlesPublic=document.getElementById('articlesPublic');
  if(articlesPublic){
    db.from('articles').select('*').eq('published',true).order('created_at',{ascending:false}).then(function(result){
      const data=result.data, error=result.error;
      if(error){
        console.error('Articles loading error:',error);
        articlesPublic.innerHTML='<div class="card"><div class="card-body"><h3>Articles unavailable</h3><p>Please try again later.</p></div></div>';
        return;
      }
      if(!data || !data.length){
        articlesPublic.innerHTML='<div class="card"><div class="card-body"><h3>Articles coming soon</h3><p>The academy will publish useful Quran learning articles here.</p></div></div>';
        return;
      }
      articlesPublic.innerHTML=data.map(function(a){
        const excerpt=a.excerpt || a.body || '';
        return '<article class="card">'+
          (a.image_url ? '<img src="'+esc(a.image_url)+'" alt="'+esc(a.title)+'" loading="lazy">' : '')+
          '<div class="card-body">'+
          '<h3>'+esc(a.title)+'</h3>'+
          '<p>'+esc(excerpt.length>220 ? excerpt.slice(0,220)+'…' : excerpt)+'</p>'+
          '<div class="blog-actions"><button type="button" class="btn" onclick="openArticleDetail(\''+String(a.id).replace(/'/g,"\\'")+'\')">📖 Read More</button></div>'+
          '</div></article>';
      }).join('');
    }).catch(function(error){console.error('Articles unexpected error:',error);});
  }

  /* -------------------------
     VIDEOS LIST
  ------------------------- */
  const videosPublic=document.getElementById('videosPublic');
  if(videosPublic){
    db.from('blog_videos').select('*').eq('is_published',true).order('featured',{ascending:false}).order('created_at',{ascending:false}).then(function(result){
      const data=result.data, error=result.error;
      if(error){
        console.error('Videos loading error:',error);
        videosPublic.innerHTML='<div class="card"><div class="card-body"><h3>Videos unavailable</h3><p>Please try again later.</p></div></div>';
        return;
      }
      if(!data || !data.length){
        videosPublic.innerHTML='<div class="card"><div class="card-body"><h3>Videos coming soon</h3><p>Quran learning videos and Islamic educational content will appear here.</p></div></div>';
        return;
      }
      videosPublic.innerHTML=data.map(function(v){
        const title=esc(v.title || 'Quran Video');
        const description=esc(v.description || '');
        const category=esc(v.category || '');
        const author=esc(v.author || '');
        const duration=esc(v.duration || '');
        const thumb=v.thumbnail_url ? '<img src="'+esc(v.thumbnail_url)+'" alt="'+title+'" loading="lazy">' : '<div style="height:205px;background:#07394a;color:#fff;display:flex;align-items:center;justify-content:center;font-size:50px">▶</div>';
        const meta=[category,author,duration].filter(Boolean).map(function(x){return '<span>'+x+'</span>';}).join('');
        return '<article class="card video-public-card">'+
          '<div class="video-public-thumbnail">'+thumb+(v.featured?'<span class="video-featured">Featured</span>':'')+(duration?'<span class="video-duration">'+duration+'</span>':'')+'</div>'+
          '<div class="card-body">'+
          '<h3>'+title+'</h3>'+
          (meta?'<div class="video-meta">'+meta+'</div>':'')+
          (description?'<p>'+description+'</p>':'')+
          '<div class="blog-actions"><button type="button" class="btn" onclick="openVideoDetail(\''+String(v.id).replace(/'/g,"\\'")+'\')">▶ Watch Video</button></div>'+
          '</div></article>';
      }).join('');
    }).catch(function(error){console.error('Videos unexpected error:',error);});
  }

  /* -------------------------
     PUBLIC REVIEW SUBMISSION
  ------------------------- */
  const publicReviewForm=document.getElementById('publicReviewForm');
  if(publicReviewForm){
    publicReviewForm.addEventListener('submit',async function(e){
      e.preventDefault();
      const name=document.getElementById('reviewStudentName').value.trim();
      const rating=Number(document.getElementById('reviewRating').value);
      const review=document.getElementById('reviewText').value.trim();
      const message=document.getElementById('publicReviewMessage');
      if(!name || !review){message.innerHTML='<p>Please enter your name and review.</p>';return;}
      if(rating<1 || rating>5){message.innerHTML='<p>Please select a valid rating.</p>';return;}
      message.innerHTML='<p>Submitting your review...</p>';
      try{
        const result=await db.from('testimonials').insert({student_name:name,review:review,rating:rating,active:false});
        if(result.error){console.error('Review submission error:',result.error);message.innerHTML='<p>Sorry, your review could not be submitted. Please try again.</p>';return;}
        publicReviewForm.reset();
        message.innerHTML='<p>✅ Thank you! Your review has been submitted and is awaiting approval.</p>';
      }catch(error){console.error('Review submission error:',error);message.innerHTML='<p>Something went wrong. Please try again.</p>';}
    });
  }

  /* -------------------------
     APPROVED REVIEWS
  ------------------------- */
  const testimonialsPublic=document.getElementById('testimonialsPublic');
  if(testimonialsPublic){
    db.from('testimonials').select('*').eq('active',true).order('created_at',{ascending:false}).then(function(result){
      const data=result.data,error=result.error;
      if(error){
        console.error('Reviews loading error:',error);
        testimonialsPublic.innerHTML='<div class="card"><div class="card-body"><h3>Reviews unavailable</h3><p>Please try again later.</p></div></div>';
        return;
      }
      if(!data || !data.length){
        testimonialsPublic.innerHTML='<div class="card"><div class="card-body"><h3>Reviews coming soon</h3><p>Student and family reviews will appear here.</p></div></div>';
        return;
      }
      testimonialsPublic.innerHTML=data.map(function(item){
        const rating=Math.max(0,Math.min(5,Number(item.rating || 5)));
        return '<article class="card"><div class="card-body"><h3>'+('★'.repeat(rating))+'</h3><p>'+esc(item.review)+'</p><strong>'+esc(item.student_name)+'</strong></div></article>';
      }).join('');
    }).catch(function(error){console.error('Reviews unexpected error:',error);});
  }

})();

;

(function(){
  'use strict';

  /* Capture the original branding before public-headers.js runs its branding override. */
  var originalBrand = document.querySelector('header .brand');
  var originalBrandHTML = originalBrand ? originalBrand.innerHTML : '';
  var originalTitle = document.title;

  /* Local academy photography only: no third-party image hosts or hotlink failures. Four slides per public page. */
  /* Four original, code-generated vector hero artworks per page.
     These are embedded SVG data URLs: no legacy JPGs, remote images or extra assets. */
  function makeHeroArt(page, variant) {
    var palettes = [
      ['#082b49','#087e91','#f2c66d'],
      ['#102b50','#356c9b','#e8bd68'],
      ['#092f3b','#168b83','#f0cf82'],
      ['#172b4d','#526d9b','#f4c978']
    ];
    var p = palettes[variant % palettes.length];
    var scenes = {
      home: [
        '<rect x="900" y="180" width="600" height="330" rx="28" fill="#f4ead8"/><rect x="935" y="215" width="530" height="250" rx="18" fill="#c5e4e8"/><path d="M935 390q120-100 250-10t280-10v95H935z" fill="#7fb9b2"/><rect x="1010" y="285" width="235" height="150" rx="14" fill="#102b45"/><rect x="1024" y="298" width="207" height="122" rx="8" fill="#d9f0ef"/><path d="M990 445h275l-28 18h-220z" fill="#c99b55"/><circle cx="1105" cy="345" r="35" fill="#d7a27d"/><path d="M1065 343q3-55 43-55t43 55l-15 15h-56z" fill="#f3e8d6"/><path d="M1050 418q5-60 58-60t58 60z" fill="#f8f5ed"/><path d="M1320 460V300q70-115 140 0v160z" fill="#0c5365"/><path d="M1290 300q100-150 200 0" fill="none" stroke="#e9c77f" stroke-width="14"/>',
        '<rect x="940" y="190" width="560" height="300" rx="28" fill="#f1e5d2"/><rect x="970" y="220" width="500" height="240" rx="18" fill="#b9dce5"/><path d="M970 380h500v80H970z" fill="#d0b58b"/><rect x="1120" y="285" width="280" height="170" rx="16" fill="#142f4c"/><rect x="1135" y="300" width="250" height="140" rx="8" fill="#d8edf0"/><circle cx="1260" cy="342" r="34" fill="#c98e6c"/><path d="M1225 340q0-52 35-52t35 52l-12 12h-46z" fill="#f3e7d2"/><path d="M1200 425q5-62 60-62t60 62z" fill="#fff"/><path d="M1070 450h410l-30 18h-350z" fill="#c99b55"/><path d="M990 265q70-95 140 0v115H990z" fill="#0d6070" opacity=".8"/>',
        '<rect x="920" y="190" width="600" height="315" rx="26" fill="#f5ead8"/><rect x="950" y="220" width="540" height="255" rx="16" fill="#c8e3e9"/><path d="M950 390q120-75 260 0t280-5v90H950z" fill="#7db7ae"/><circle cx="1120" cy="305" r="42" fill="#d7a27d"/><path d="M1077 305q0-65 43-65t43 65l-15 20h-56z" fill="#172b4d"/><path d="M1045 450q8-100 75-100t75 100z" fill="#f4e8d6"/><circle cx="1350" cy="305" r="38" fill="#c88d68"/><path d="M1310 300q0-58 40-58t40 58l-13 18h-54z" fill="#f2e6d5"/><path d="M1290 450q5-92 60-92t60 92z" fill="#dce9e6"/><path d="M1190 465h270l-25 15h-220z" fill="#bd9255"/><path d="M1240 260q110-120 220 0" fill="none" stroke="#f0ca7a" stroke-width="14"/>',
        '<path d="M980 475V300q95-135 190 0v175z" fill="#f1e5d2"/><path d="M1000 300q75-115 150 0" fill="none" stroke="#c69b5c" stroke-width="12"/><rect x="1170" y="260" width="300" height="205" rx="18" fill="#102c49"/><rect x="1185" y="275" width="270" height="170" rx="9" fill="#c6e5e9"/><path d="M1185 375q70-55 135 0t135-5v75h-270z" fill="#76aaa6"/><circle cx="1315" cy="330" r="34" fill="#d4a07b"/><path d="M1280 330q0-50 35-50t35 50l-12 12h-46z" fill="#f3e8d8"/><path d="M1250 430q5-65 65-65t65 65z" fill="#fff"/><path d="M1140 480h370l-28 18h-315z" fill="#d1a65f"/><path d="M1005 465h135v-90q-68-55-135 0z" fill="#0c6070"/>'
      ][variant % 4],
      about: [
        '<path d="M900 470V310q0-28 28-28h500q28 0 28 28v160z" fill="#f4ead8"/><path d="M940 470V320h470v150" fill="#d7e9e7"/><path d="M940 320l235-150 235 150" fill="#0d5365"/><path d="M1120 470V350q55-85 110 0v120" fill="#f2d18b"/><rect x="970" y="345" width="100" height="90" rx="8" fill="#a9d4dc"/><rect x="1300" y="345" width="90" height="90" rx="8" fill="#a9d4dc"/><path d="M965 470h460" stroke="#c59b5a" stroke-width="12"/><circle cx="1175" cy="120" r="55" fill="#f4d38a" opacity=".85"/>',
        '<circle cx="1175" cy="300" r="175" fill="#d6e9e7" opacity=".18"/><circle cx="1175" cy="300" r="145" fill="none" stroke="#f2d18b" stroke-width="18"/><path d="M1030 300h290M1175 155q-105 145 0 290M1175 155q105 145 0 290" fill="none" stroke="#f6ead5" stroke-width="10"/><path d="M1065 400q110-100 220 0" fill="none" stroke="#f2d18b" stroke-width="20"/><path d="M1350 235l48 48 95-115" fill="none" stroke="#f5ead8" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path d="M930 480q100-80 200 0M1220 480q100-80 200 0" fill="none" stroke="#b6d9d7" stroke-width="22"/>',
        '<rect x="930" y="205" width="540" height="275" rx="22" fill="#f4ead8"/><rect x="955" y="230" width="490" height="225" rx="12" fill="#c5e2e5"/><path d="M955 365q115-80 245 0t245-5v95H955z" fill="#79aaa5"/><path d="M1010 450V330l165-105 165 105v120z" fill="#0d5365"/><path d="M1080 450V350q95-125 190 0v100" fill="#f2e6d3"/><path d="M1050 330q125-165 250 0" fill="none" stroke="#e8c77e" stroke-width="14"/><circle cx="1265" cy="280" r="34" fill="#f3d38c"/><path d="M1265 245v70M1230 280h70" stroke="#fff5df" stroke-width="8"/>',
        '<path d="M950 470q0-165 125-165t125 165z" fill="#dce9e6"/><circle cx="1075" cy="230" r="66" fill="#d5a07b"/><path d="M1008 230q0-112 67-112t67 112l-25 35h-84z" fill="#f0e3d1"/><path d="M1210 470q0-165 125-165t125 165z" fill="#f0d49a"/><circle cx="1335" cy="230" r="66" fill="#c88f6a"/><path d="M1268 225q0-108 67-108t67 108l-25 40h-84z" fill="#17324f"/><path d="M1135 365h140v105h-140z" fill="#fff5df"/><path d="M1205 365v105" stroke="#c89e60" stroke-width="7"/><path d="M1160 395h32M1220 395h32M1160 420h32M1220 420h32" stroke="#c89e60" stroke-width="5" stroke-linecap="round"/>'
      ][variant % 4],
      courses: '<path d="M950 245q125-65 250 0v230q-125-65-250 0z" fill="#f8edda"/><path d="M1200 245q125-65 250 0v230q-125-65-250 0z" fill="#fff8e9"/><path d="M1200 245v230M1000 300h150M1000 340h150M1250 300h150M1250 340h150" stroke="#c79c55" stroke-width="10" stroke-linecap="round"/><path d="M1080 200q120-70 240 0" fill="none" stroke="#f1d28b" stroke-width="15"/>',
      teachers: '<circle cx="1080" cy="230" r="68" fill="#d9a77e"/><path d="M1000 230q0-115 80-115t80 115l-30 50h-100z" fill="#f0dfc5"/><path d="M970 470q5-155 110-155t110 155z" fill="#d9e9e7"/><circle cx="1320" cy="230" r="68" fill="#c78d68"/><path d="M1250 220q0-100 70-100t70 100" fill="#f1d28b"/><path d="M1210 470q5-155 110-155t110 155z" fill="#f1d28b"/>',
      'female-teachers': '<circle cx="1110" cy="235" r="75" fill="#d9a77e"/><path d="M1015 250q-20-150 95-150t95 150l-45 75h-100z" fill="#f2e7d6"/><path d="M980 485q0-165 130-165t130 165z" fill="#d4e8e5"/><circle cx="1370" cy="245" r="65" fill="#c88d68"/><path d="M1280 245q-5-125 90-125t90 125l-35 60h-110z" fill="#d9e9e7"/><path d="M1250 485q0-155 120-155t120 155z" fill="#e9c98a"/>',
      'male-teachers': '<circle cx="1110" cy="235" r="72" fill="#c98f6b"/><path d="M1035 170q75-65 150 0l-12-55h-126z" fill="#f3e5c9"/><path d="M980 485q0-165 130-165t130 165z" fill="#d7e8e6"/><circle cx="1370" cy="235" r="72" fill="#d8a27b"/><path d="M1295 170q75-65 150 0l-12-55h-126z" fill="#f1d18a"/><path d="M1240 485q0-165 130-165t130 165z" fill="#f0e4d0"/>',
      fees: '<circle cx="1130" cy="320" r="120" fill="#e9c477"/><circle cx="1130" cy="320" r="90" fill="none" stroke="#fff1c9" stroke-width="10"/><path d="M1130 245v150M1085 275q45-55 90 0t-90 85" fill="none" stroke="#fff4d9" stroke-width="18" stroke-linecap="round"/><circle cx="1320" cy="390" r="75" fill="#d9ad60"/><circle cx="1320" cy="390" r="52" fill="none" stroke="#fff1c9" stroke-width="8"/>',
      contact: '<path d="M1030 330a145 145 0 0 1 290 0" fill="none" stroke="#f1d28b" stroke-width="28"/><rect x="1000" y="310" width="65" height="140" rx="28" fill="#f4e8d2"/><rect x="1285" y="310" width="65" height="140" rx="28" fill="#f4e8d2"/><path d="M1320 420q-20 100-150 80" fill="none" stroke="#f1d28b" stroke-width="16" stroke-linecap="round"/><path d="M1150 470h45" stroke="#fff4d9" stroke-width="18" stroke-linecap="round"/>',
      faq: '<path d="M970 190h390q45 0 45 45v175q0 45-45 45h-190l-90 75v-75h-110q-45 0-45-45V235q0-45 45-45z" fill="#f5ead7"/><circle cx="1080" cy="325" r="14" fill="#0b5365"/><circle cx="1180" cy="325" r="14" fill="#0b5365"/><circle cx="1280" cy="325" r="14" fill="#0b5365"/><path d="M1380 180h120q35 0 35 35v80q0 35-35 35h-25l-45 40v-40h-50q-35 0-35-35v-80q0-35 35-35z" fill="#e8c77e"/>',
      blog: '<path d="M960 190q120-55 240 0v290q-120-55-240 0z" fill="#f7ecd8"/><path d="M1200 190q120-55 240 0v290q-120-55-240 0z" fill="#fff8eb"/><path d="M1200 190v290M1000 255h150M1000 300h150M1000 345h150M1250 255h150M1250 300h150M1250 345h150" stroke="#c59b59" stroke-width="9" stroke-linecap="round"/>',
      reviews: '<path d="M1100 165l45 90 100 15-72 70 17 100-90-48-90 48 17-100-72-70 100-15z" fill="#f1d28b"/><path d="M1330 230l30 60 67 10-48 47 11 66-60-31-60 31 11-66-48-47 67-10z" fill="#f8ebd5"/><path d="M950 470q15-120 105-120t105 120M1250 470q15-120 105-120t105 120" fill="none" stroke="#d9e9e7" stroke-width="30" stroke-linecap="round"/>'
    };
    var scene = scenes[page] || scenes.home;
    var offset = variant * 22;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 620" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+p[0]+'"/><stop offset="1" stop-color="'+p[1]+'"/></linearGradient><radialGradient id="glow"><stop stop-color="'+p[2]+'" stop-opacity=".38"/><stop offset="1" stop-color="'+p[2]+'" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="620" fill="url(#bg)"/><circle cx="'+(1180+offset)+'" cy="280" r="390" fill="url(#glow)"/><path d="M0 500Q360 420 700 520T1600 480V620H0z" fill="#061f35" opacity=".45"/><path d="M820 0L700 620M1510 0l-210 620" stroke="#fff" stroke-opacity=".07" stroke-width="3"/><circle cx="1460" cy="105" r="42" fill="'+p[2]+'" opacity=".72"/>'+scene+'<g fill="#fff" opacity=".35"><circle cx="900" cy="110" r="4"/><circle cx="1450" cy="510" r="5"/><circle cx="820" cy="390" r="3"/><circle cx="1370" cy="90" r="3"/></g><path d="M0 0h1600v620H0z" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="3"/></svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }
  /* Real photographic hero backgrounds from Unsplash. No generated SVG artwork. */
  var REAL_HEADER_PHOTOS = {
    home: [
      'https://images.unsplash.com/photo-1564769625905-50e8e7e11b8a?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1584697964358-3e14ca57658b?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=2000&q=85'
    ],
    about: [
      'https://images.unsplash.com/photo-1564769625905-50e8e7e11b8a?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=2000&q=85'
    ],
    courses: [
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=2000&q=85'
    ],
    teachers: [
      'https://images.unsplash.com/photo-1584697964358-3e14ca57658b?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=2000&q=85'
    ],
    'female-teachers': [
      'https://images.unsplash.com/photo-1584697964358-3e14ca57658b?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=2000&q=85'
    ],
    'male-teachers': [
      'https://images.unsplash.com/photo-1584697964358-3e14ca57658b?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=2000&q=85'
    ],
    fees: [
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=2000&q=85'
    ],
    contact: [
      'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=2000&q=85'
    ],
    faq: [
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=2000&q=85'
    ],
    blog: [
      'https://images.unsplash.com/photo-1507842217343-583bb7272b66?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=2000&q=85'
    ],
    reviews: [
      'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2000&q=85',
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=2000&q=85'
    ]
  };

  var PAGE_TITLES = {
    about:['ABOUT OUR ACADEMY','About Our Academy','Guiding Families With Quran Education'],
    courses:['OUR QURAN COURSES','Learn Quran With a Clear, Personal Path','Explore Quran reading, Tajweed, Hifz and Islamic studies.'],
    teachers:['OUR TEACHERS','Qualified Quran Teachers','Learn with experienced teachers through caring one-to-one guidance.'],
    fees:['FEES & PLANS','Simple, Transparent & Flexible','Choose a Quran learning plan that fits your schedule.'],
    contact:['CONTACT US','We Are Here to Help','Ask about classes, teachers, timings, registration or fees.'],
    faq:['FAQS','Answers Before You Start','Quick answers about classes, timings, registration and learning support.'],
    blog:['QURAN & ISLAMIC ARTICLES','Learn Beyond the Classroom','Helpful Quranic and Islamic educational articles.'],
    reviews:['STUDENT REVIEWS','Families Share Their Experience','Real learning experiences from students and families.']
  };

  function makeAboutHero(){
    var main=document.getElementById('about') || document.getElementById('main-content');
    if(!main || main.querySelector(':scope > .page-hero')) return;
    var s=document.createElement('section');
    s.className='page-hero real-photo-about-hero';
    s.setAttribute('data-hero','about');
    s.innerHTML='<div class="page-hero-slides"></div><div class="page-hero-content"><div class="eyebrow">ABOUT OUR ACADEMY</div><h1>About Our Academy</h1><p>Guiding Families With Quran Education</p><div class="page-hero-dots"></div></div>';
    main.insertBefore(s,main.firstElementChild);
  }

  function setupHero(page){
    var main=document.getElementById(page) || document.getElementById('main-content');
    if(!main) return;
    var hero=main.querySelector(':scope > .page-hero');
    if(!hero) return;
    var urls=REAL_HEADER_PHOTOS[page];
    if(!urls || !urls.length) return;
    var box=hero.querySelector('.page-hero-slides');
    if(!box){
      box=document.createElement('div');
      box.className='page-hero-slides';
      hero.prepend(box);
    }
    box.innerHTML='';
    var dots=hero.querySelector('.page-hero-dots');
    if(dots) dots.innerHTML='';
    urls.forEach(function(url,i){
      var slide=document.createElement('div');
      slide.className='page-hero-slide'+(i===0?' active':'');
      slide.style.zIndex='1';
      slide.style.backgroundImage='url("'+url.replace(/"/g,'\\\"')+'")';
      box.appendChild(slide);
      if(dots){
        var dot=document.createElement('span');
        if(i===0) dot.className='active';
        dots.appendChild(dot);
      }
    });

    /* Preload the opening photo before showing it; if that URL fails, use
       the next known slideshow photo rather than leaving a plain blue hero. */
    var firstSlide=box.querySelector('.page-hero-slide');
    var firstImage=new Image();
    firstImage.onload=function(){
      if(firstSlide) firstSlide.style.backgroundImage='url("'+urls[0].replace(/"/g,'\\\"')+'")';
      box.style.backgroundImage='url("'+urls[0].replace(/"/g,'\\\"')+'")';
    };
    firstImage.onerror=function(){
      var fallback=urls[1] || urls[2] || urls[3];
      if(firstSlide && fallback) firstSlide.style.backgroundImage='url("'+fallback.replace(/"/g,'\\\"')+'")';
      if(fallback) box.style.backgroundImage='url("'+fallback.replace(/"/g,'\\\"')+'")';
    };
    firstImage.src=urls[0];

    var index=0;
    setInterval(function(){
      var all=box.querySelectorAll('.page-hero-slide');
      if(!all.length) return;
      all[index].classList.remove('active');
      if(dots && dots.children[index]) dots.children[index].classList.remove('active');
      index=(index+1)%all.length;
      box.style.backgroundImage='url("'+urls[index].replace(/"/g,'\\\"')+'")';
      all[index].classList.add('active');
      if(dots && dots.children[index]) dots.children[index].classList.add('active');
      var image=new Image(); image.src=urls[index];
    },4500);
  }

  function cleanOldRuntime(){
    document.querySelectorAll('.page-public-header,.public-home-slideshow').forEach(function(el){el.remove();});
    var runtime=document.getElementById('publicHeaderRuntimeStyles');
    if(runtime) runtime.remove();
    if(originalBrand && originalBrandHTML) originalBrand.innerHTML=originalBrandHTML;
    document.title=originalTitle;
  }

  function init(){
    /* Remove only obsolete headers; never remove the real page hero or its slides. */
    cleanOldRuntime();

    var main = document.getElementById('main-content') || document.querySelector('main');
    if(!main) return;

    /* Each standalone HTML page has exactly one hero. Use its own data-hero value. */
    var hero = main.querySelector(':scope > .page-hero');
    var page = hero ? hero.getAttribute('data-hero') : '';
    var currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase().replace(/\.html?$/, '');
    /* Separate tutor pages need their own female/male illustration sets, even if their HTML hero tag says "teachers". */
    if (currentFile === 'female-teachers' || currentFile === 'male-teachers') page = currentFile;

    /* The About page is the only public page whose hero markup is missing. */
    if(!page){
      var file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
      page = file.replace(/\.html?$/, '');
      if(!page || page === 'index') page = 'home';
      if(page === 'about'){
        makeAboutHero();
        hero = main.querySelector(':scope > .page-hero');
        if(hero) page = 'about';
      }
    }

    /* Critical: initialize only this page's photo set, not every page's set. */
    if(page && Object.prototype.hasOwnProperty.call(REAL_HEADER_PHOTOS,page)){
      setupHero(page);
    } else {
      console.warn('Public hero slideshow: no photo set for page', page);
    }
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();

/* Global floating message assistant */
(function(){try{var base=document.currentScript&&document.currentScript.src; if(!base)return; var u=new URL("floating-messages.js",base); if(!document.querySelector("script[data-hr-floating-loader]")){var x=document.createElement("script");x.src=u.href;x.dataset.hrFloatingLoader="1";document.head.appendChild(x);}}catch(e){}})();
