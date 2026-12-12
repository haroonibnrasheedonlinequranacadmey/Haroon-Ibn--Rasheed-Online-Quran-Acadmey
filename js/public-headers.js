(function () {
  'use strict';

  const slides = {
    "about": [
      'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1564769625905-50e8e7e11b8a?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=1600&q=70'
    ],
    "courses": [
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=70'
    ],
    "teachers": [
      'https://images.unsplash.com/photo-1584697964358-3e14ca57658b?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1600&q=70'
    ],
    "female-teachers": [
      'https://images.unsplash.com/photo-1584697964358-3e14ca57658b?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1600&q=70'
    ],
    "male-teachers": [
      'https://images.unsplash.com/photo-1584697964358-3e14ca57658b?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1600&q=70'
    ],
    "fees": [
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1600&q=70'
    ],
    "contact": [
      'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=70'
    ],
    "faq": [
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=70'
    ],
    "blog": [
      'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1600&q=70'
    ],
    "reviews": [
      'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=70',
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1600&q=70'
    ]
  };
  const pageInfo = {
    about: ['ABOUT US', 'Learn, Understand & Live the Quran', 'Discover our mission, values and commitment to quality Quranic education.'],
    courses: ['QURAN COURSES', 'Learn With a Clear, Personal Path', 'Explore Quran reading, Tajweed, Hifz, translation and Islamic studies.'],
    teachers: ['OUR TEACHERS', 'Learn From Qualified Quran Teachers', 'Experienced teachers helping students learn with care, patience and consistency.'],
    'female-teachers': ['FEMALE QURAN TEACHERS', 'Learn With Dedicated Female Tutors', 'Supportive female Quran teachers for girls, sisters and children.'],
    'male-teachers': ['MALE QURAN TEACHERS', 'Learn With Dedicated Male Tutors', 'Experienced male Quran teachers for boys, brothers and children.'],
    fees: ['OUR FEES', 'Simple & Transparent Pricing', 'Choose a flexible learning plan that fits your Quran journey.'],
    contact: ['CONTACT US', 'We Are Here to Help', 'Reach out to Haroon Ibn Rasheed Online Quran Academy for admissions and support.'],
    faq: ['FAQS', 'Questions, Clearly Answered', 'Find quick answers about classes, courses, timings, fees and admissions.'],
    blog: ['QURAN & ISLAMIC ARTICLES', 'Learn Beyond the Classroom', 'Helpful Quranic and Islamic educational articles from the academy.'],
    reviews: ['STUDENT REVIEWS', 'What Our Students Say', 'Real experiences and feedback from students and families.']
  };

  function injectStyles() {
    if (document.getElementById('publicHeaderRuntimeStyles')) return;
    const style = document.createElement('style');
    style.id = 'publicHeaderRuntimeStyles';
    style.textContent = `
      .brand .logo,
      .logo {
        width:58px!important;height:58px!important;min-width:58px!important;
        border-radius:50%!important;overflow:hidden!important;
        background:#071a34!important;border:2px solid #f5c84b!important;
        box-shadow:0 5px 18px rgba(0,0,0,.25)!important;
        color:transparent!important;font-size:0!important;position:relative!important;
      }
      .brand .logo img,
      .logo img {display:block!important;width:100%!important;height:100%!important;object-fit:cover!important;border-radius:50%!important;}
      .brand-copy .brand-name,
      .brand-name {color:#f5c84b!important;font-weight:800!important;text-shadow:0 1px 7px rgba(0,0,0,.28);}
      .brand-copy .brand-sub,
      .brand-sub {color:#fff!important;}
      .form-logo {width:92px!important;height:92px!important;border-radius:50%!important;overflow:hidden!important;background:#071a34!important;border:3px solid #f5c84b!important;color:transparent!important;font-size:0!important;box-shadow:0 8px 24px rgba(0,0,0,.22)!important;}
      .form-logo img {display:block!important;width:100%!important;height:100%!important;object-fit:cover!important;border-radius:50%!important;}
      .public-home-slideshow{position:absolute;inset:0;z-index:0;background-size:cover;background-position:center;transition:opacity 1.4s ease-in-out,background-image 1.4s ease-in-out;}
      .hero{position:relative!important;overflow:hidden!important;background:#071a34!important;background-image:none!important;}
      .hero > .public-home-slideshow{position:absolute!important;inset:0!important;z-index:0!important;pointer-events:none!important;}
      .hero > .hero-content,.hero > .page-hero-content{position:relative!important;z-index:2!important;}
      .hero:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(5,34,58,.78),rgba(5,64,88,.50),rgba(7,57,74,.38));z-index:1;pointer-events:none;}
      .hero > *{position:relative;z-index:2;}
      .page-public-header{position:relative;min-height:330px;display:flex;align-items:center;overflow:hidden;color:#fff;background:#071a34;margin:0!important;}
      .page-public-header .ph-slides{position:absolute;inset:0;background-size:cover;background-position:center;transition:opacity 1.4s ease-in-out;}
      .page-public-header:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(5,34,58,.78),rgba(5,64,88,.50),rgba(7,57,74,.38));}
      .page-public-header .ph-inner{position:relative;z-index:2;width:min(1180px,92%);margin:auto;padding:70px 0 62px;}
      .page-public-header .ph-kicker{font-size:13px;letter-spacing:2px;font-weight:800;color:#f5c84b;margin-bottom:10px;}
      .page-public-header h1,.page-public-header .hero-title{margin:0 0 12px;font-size:clamp(34px,5vw,58px);line-height:1.08;color:#fff;font-weight:800;}
      .page-public-header p{margin:0;max-width:760px;font-size:17px;line-height:1.65;color:#eef6ff;}
      .page-public-dots{display:flex;gap:7px;margin-top:22px;}
      .page-public-dots span{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.55);}
      .page-public-dots span.active{background:#f5c84b;transform:scale(1.15);}
      @media(max-width:680px){
        .brand .logo,.logo{width:48px!important;height:48px!important;min-width:48px!important;}
        .page-public-header{min-height:280px;}
        .page-public-header .ph-inner{padding:54px 0 48px;}
      }
      .page-public-header{isolation:isolate!important;min-height:330px!important;z-index:0!important;}
      .page-public-header .ph-slides{z-index:0!important;display:block!important;opacity:1!important;transition:opacity 1.4s ease-in-out!important;background-size:cover!important;background-position:center center!important;background-repeat:no-repeat!important;}
      .page-public-header:after{z-index:1!important;pointer-events:none!important;}
      .page-public-header .ph-inner{z-index:2!important;}
      .hero>.public-home-slideshow{z-index:0!important;display:block!important;opacity:1!important;background-size:cover!important;background-position:center center!important;background-repeat:no-repeat!important;}
      .hero:after{z-index:1!important;}
      .hero>.hero-content,.hero>.page-hero-content{z-index:2!important;}
      .page-public-header .ph-inner h1,.page-public-header .ph-inner p{position:relative;z-index:2;}
      main > .page-public-header{margin:0!important;width:100%!important;max-width:none!important;}
      main > .page-public-header + .page-public-header{display:none!important;}
    `;
    document.head.appendChild(style);
  }

  function logoUrl() { return 'assets/hr-logo-round.png'; }

  function replaceLogo(el) {
    if (!el) return;
    let img = el.querySelector('img');
    if (!img) {
      img = document.createElement('img');
      img.alt = 'Haroon Ibn Rasheed Online Quran Academy';
      img.width = 58; img.height = 58; img.decoding = 'async'; img.fetchPriority = 'low';
      img.src = logoUrl();
      el.replaceChildren(img);
    } else {
      img.alt = 'Haroon Ibn Rasheed Online Quran Academy';
      img.width = 58; img.height = 58; img.decoding = 'async'; img.fetchPriority = 'low';
      img.src = logoUrl();
    }
    el.setAttribute('aria-label','Haroon Ibn Rasheed Online Quran Academy');
  }

  function updateBranding() {
    document.querySelectorAll('.brand .logo, header .logo').forEach(replaceLogo);
    document.querySelectorAll('.form-logo').forEach(replaceLogo);
    const brand = document.querySelector('.brand');
    if (brand) {
      let copy = brand.querySelector('.runtime-brand-copy');
      if (!copy) {
        copy = brand.querySelector(':scope > div:not(.logo)');
        if (copy) copy.className = 'runtime-brand-copy';
        else { copy = document.createElement('span'); copy.className='runtime-brand-copy'; brand.appendChild(copy); }
      }
      copy.innerHTML = '<span class="brand-name">Haroon Ibn Rasheed</span><span class="brand-sub">Online Quran Academy</span>';
    }
    let favicon = document.querySelector('link[rel="icon"]');
    if (!favicon) { favicon = document.createElement('link'); favicon.rel='icon'; document.head.appendChild(favicon); }
    favicon.type='image/png'; favicon.href=logoUrl();
    let apple = document.querySelector('link[rel="apple-touch-icon"]');
    if (!apple) { apple=document.createElement('link'); apple.rel='apple-touch-icon'; document.head.appendChild(apple); }
    apple.href=logoUrl();
    /* Preserve each page's own title tag for search engines. */
  }

  function preload(list) { list.forEach(function(url){ const img=new Image(); img.src=url; }); }

  function startBackgroundSlideshow(el, list, interval) {
    if (!el || !list || !list.length) return;
    let i=0;
    const first=list[0];
    el.style.backgroundImage='url("'+first+'")';
    /* Load the first slide now; later slides are fetched only when they are about to appear. */
    if (list.length < 2) return;
    setInterval(function(){
      i=(i+1)%list.length;
      el.style.opacity='0.55';
      setTimeout(function(){
        el.style.backgroundImage='url("'+list[i]+'")';
        el.style.opacity='1';
      }, 260);
    }, interval || 5500);
  }

  function setupHome() {
    const home=document.getElementById('home') || document.getElementById('main-content') || document.querySelector('main');
    if (!home) return;
    const hero=home.querySelector('.hero');
    if (!hero) return;
    let bg=hero.querySelector('.public-home-slideshow');
    if (!bg) { bg=document.createElement('div'); bg.className='public-home-slideshow'; hero.prepend(bg); }
    hero.style.backgroundImage='none';
    startBackgroundSlideshow(bg, slides.home, 3000);
  }

  function makePageHero(page) {
    const isHome = page === 'home';
    const main = isHome ? (document.querySelector('#main-content') || document.querySelector('main')) : document.querySelector('main');
    if (!main) return;
    if (isHome) { setupHome(); return; }

    const info = pageInfo[page];
    if (!info) return;

    /* Reuse an existing hero if the page already has one.
       This prevents a second header/hero from being inserted above it. */
    let section = main.querySelector('.page-public-header, .page-hero, .hero');
    if (!section) {
      section = document.createElement('section');
      section.className = 'page-public-header';
      const heroTitle = page === 'about' ? '<div class="hero-title"></div>' : '<h1></h1>';
      section.innerHTML = '<div class="ph-slides"></div><div class="ph-inner"><div class="ph-kicker"></div>'+heroTitle+'<p></p><div class="page-public-dots" aria-hidden="true"></div></div>';
      main.insertBefore(section, main.firstChild);
    } else {
      section.classList.add('page-public-header');
      let bg = section.querySelector('.ph-slides');
      if (!bg) {
        bg = document.createElement('div');
        bg.className = 'ph-slides';
        section.prepend(bg);
      }
      let inner = section.querySelector('.ph-inner, .page-hero-content, .hero-content');
      if (!inner) {
        inner = document.createElement('div');
        inner.className = 'ph-inner';
        section.appendChild(inner);
      }
      if (!inner.querySelector('.ph-kicker')) {
        const kicker = document.createElement('div');
        kicker.className = 'ph-kicker';
        inner.prepend(kicker);
      }
      const titleSelector = page === 'about' ? '.hero-title' : 'h1';
      if (!inner.querySelector(titleSelector)) {
        const title = document.createElement(page === 'about' ? 'div' : 'h1');
        if (page === 'about') title.className = 'hero-title';
        inner.appendChild(title);
      }
      if (!inner.querySelector('p')) {
        const p = document.createElement('p');
        inner.appendChild(p);
      }
      if (!inner.querySelector('.page-public-dots')) {
        const dots = document.createElement('div');
        dots.className = 'page-public-dots';
        dots.setAttribute('aria-hidden', 'true');
        inner.appendChild(dots);
      }
    }

    section.style.position = 'relative';
    section.style.overflow = 'hidden';
    section.style.marginTop = '0';
    const inner = section.querySelector('.ph-inner, .page-hero-content, .hero-content');
    const kicker = inner.querySelector('.ph-kicker');
    const title = inner.querySelector(page === 'about' ? '.hero-title' : 'h1');
    const p = inner.querySelector('p');
    kicker.textContent = info[0];
    title.textContent = info[1];
    p.textContent = info[2];

    let bg = section.querySelector('.ph-slides');
    if (!bg) {
      bg = document.createElement('div');
      bg.className = 'ph-slides';
      section.prepend(bg);
    }
    bg.style.position = 'absolute';
    bg.style.inset = '0';
    bg.style.zIndex = '0';
    bg.style.pointerEvents = 'none';
    inner.style.position = 'relative';
    inner.style.zIndex = '2';

    let dots = section.querySelector('.page-public-dots');
    dots.replaceChildren();
    slides[page].forEach(function(_, idx) {
      const dot = document.createElement('span');
      if (idx === 0) dot.classList.add('active');
      dots.appendChild(dot);
    });

    let i = 0;
    const pagePhotos = slides[page];
    bg.style.backgroundSize = 'cover';
    bg.style.backgroundPosition = 'center center';
    bg.style.backgroundRepeat = 'no-repeat';
    bg.style.opacity = '1';

    /* Wait for the opening photo to load. If it fails, try the next photo
       immediately so the hero never stays as a plain blue background. */
    function showLoadedPhoto(index, tried) {
      const photo = new Image();
      photo.onload = function() {
        i = index;
        bg.style.backgroundImage = 'url("' + pagePhotos[index] + '")';
        bg.style.opacity = '1';
        dots.querySelectorAll('span').forEach(function(dot, n) {
          dot.classList.toggle('active', n === index);
        });
      };
      photo.onerror = function() {
        if (tried < pagePhotos.length - 1) {
          showLoadedPhoto((index + 1) % pagePhotos.length, tried + 1);
        }
      };
      photo.src = pagePhotos[index];
    }
    showLoadedPhoto(0, 0);
    preload(pagePhotos);

    setInterval(function() {
      const next = (i + 1) % pagePhotos.length;
      const photo = new Image();
      photo.onload = function() {
        bg.style.opacity = '0';
        setTimeout(function() {
          i = next;
          bg.style.backgroundImage = 'url("' + pagePhotos[i] + '")';
          bg.style.opacity = '1';
          dots.querySelectorAll('span').forEach(function(dot, n) {
            dot.classList.toggle('active', n === i);
          });
        }, 350);
      };
      photo.src = pagePhotos[next];
    }, 5500);
  }

  function ensureAboutPage() {
    if (document.getElementById('about')) return;
    const main=document.createElement('main');
    main.id='about'; main.className='page';
    main.innerHTML='<section class="section light"><div class="container"><div class="heading"><small>ABOUT HAROON IBN RASHEED</small><h2>A Trusted Place to Learn the Quran Online</h2><p>Haroon Ibn Rasheed Online Quran Academy provides accessible, structured and caring Quranic education for students around the world.</p></div><div class="two"><div><h3>Our Mission</h3><p>To make authentic Quran learning easy to access through qualified teachers, flexible online classes and a supportive learning environment.</p><h3>Our Values</h3><p>Faith, integrity, excellence, patience and personal attention are at the heart of our teaching approach.</p></div><div class="card"><div class="card-body"><h3>Why Choose Us?</h3><p>Qualified teachers, flexible schedules, personalized learning and a clear path for every student.</p><a class="btn gold" href="#" onclick="openForm();return false">Start Learning</a></div></div></div></div></section>';
    const footer=document.querySelector('footer');
    document.body.insertBefore(main, footer || null);
  }

  function ensureAboutNav() {
    const menu=document.querySelector('.menu');
    if (!menu || menu.querySelector('[data-page="about"]')) return;
    const home=menu.querySelector('[data-page="home"]');
    const btn=document.createElement('button');
    btn.type='button'; btn.setAttribute('data-page','about'); btn.textContent='About Us';
    btn.addEventListener('click',function(){ if(typeof window.showPage==='function') window.showPage('about'); });
    if (home && home.nextSibling) menu.insertBefore(btn, home.nextSibling); else menu.appendChild(btn);
  }

  function init() {
    injectStyles();
    updateBranding();
    /* The dedicated about.html page already exists; do not inject a duplicate About section on Home. */
    ensureAboutNav();
    const file=(location.pathname.split('/').pop()||'index.html').toLowerCase().replace('.html','');
    const page=file==='index'?'home':(file==='faq'?'faq':file);
    makePageHero(page); // Start the four-photo slideshow on this public page.
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
