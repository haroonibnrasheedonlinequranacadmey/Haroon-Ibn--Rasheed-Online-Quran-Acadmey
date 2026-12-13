(function(){
'use strict';
const cfg=window.SUPABASE_CONFIG||{};
if(!window.supabase||!cfg.url||!cfg.anonKey)return;
const page=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'')||'home';
const slug=page==='index'?'home':page;
const slots={
 hero_kicker:{selectors:['.page-hero .eyebrow','.page-public-header .ph-kicker','.hero .eyebrow'],index:0},
 hero_title:{selectors:['main .page-hero h1','main .page-public-header h1','main h1'],index:0},
 hero_description:{selectors:['main .page-hero-content p','main .page-public-header .ph-inner p','main > section:first-of-type p'],index:0},
 hero_image:{selectors:['main .page-hero','main .page-public-header'],index:0},
 primary_cta_label:{selectors:['main .page-hero .buttons a','main .page-public-header a.btn'],index:0},
 primary_cta_link:{selectors:['main .page-hero .buttons a','main .page-public-header a.btn'],index:0},
 intro_heading:{selectors:['main .heading h2'],index:0},
 intro_description:{selectors:['main .heading p'],index:0},
 secondary_heading:{selectors:['main section.light .heading h2','main section:nth-of-type(3) .heading h2','main .heading h2'],index:1},
 footer_title:{selectors:['footer .footer-grid > div:first-child h3'],index:0},
 footer_description:{selectors:['footer .footer-grid > div:first-child p'],index:0}
};
function targetFor(key){const slot=slots[key];if(!slot)return null;for(const selector of slot.selectors){const all=document.querySelectorAll(selector);if(all.length>slot.index)return all[slot.index];}return null;}
function apply(row){
 const target=targetFor(row.section_key);if(!target)return;
 const value=String(row.content_value??'');
 if(row.content_type==='image_url'){
  if(target.tagName==='IMG'){target.src=value;target.removeAttribute('srcset');}
  else if(row.section_key==='hero_image'){target.style.backgroundImage='linear-gradient(90deg,rgba(4,20,39,.78),rgba(4,20,39,.38),rgba(4,20,39,.68)), url("'+value.replace(/["\\\\]/g,'')+'")';}
  else {const img=target.querySelector('img');if(img)img.src=value;}
  return;
 }
 if(row.content_type==='link_url'){
  if(target.matches('a'))target.href=value;else{const a=target.querySelector('a');if(a)a.href=value;}
  return;
 }
 if(row.content_type==='button_label'){
  target.textContent=value;return;
 }
 target.textContent=value;
}
async function load(){
 try{
  const db=window.supabase.createClient(cfg.url,cfg.anonKey);
  const language=new URLSearchParams(location.search).get('lang')||document.documentElement.lang||'en';
  const academy=await db.rpc('public_academy_id');
  if(academy.error||!academy.data){console.warn('Public academy could not be resolved for this domain.',academy.error?.message||'No academy mapping');return;}
  const r=await db.from('site_content').select('section_key,content_value,content_type,language').eq('academy_id',academy.data).eq('page_slug',slug).eq('language',language).eq('is_active',true);
  if(r.error){console.warn('Public website content could not be loaded:',r.error.message);return;}
  (r.data||[]).forEach(apply);
  if(language==='ur'||language==='ar'){document.documentElement.dir='rtl';document.documentElement.lang=language;}
  if(language!=='en'&&!(r.data||[]).length){
   const fallback=await db.from('site_content').select('section_key,content_value,content_type').eq('academy_id',academy.data).eq('page_slug',slug).eq('language','en').eq('is_active',true);
   (fallback.data||[]).forEach(apply);
  }
 }catch(e){console.warn('Public content update unavailable.',e);}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',load,{once:true});else load();
})();