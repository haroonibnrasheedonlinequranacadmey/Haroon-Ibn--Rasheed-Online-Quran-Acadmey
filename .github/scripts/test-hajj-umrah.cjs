const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
(async()=>{
 fs.mkdirSync('artifacts',{recursive:true});
 const server=spawn('python3',['-m','http.server','4173','--directory','little-muslim-learners'],{stdio:'ignore'});
 const browser=await chromium.launch({headless:true});
 const errors=[];
 try{
  await new Promise(r=>setTimeout(r,900));
  for(const viewport of [{width:390,height:844,name:'mobile'},{width:1280,height:900,name:'desktop'}]){
   const context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},isMobile:viewport.name==='mobile',hasTouch:viewport.name==='mobile'});
   const page=await context.newPage();
   page.on('pageerror',e=>errors.push(viewport.name+': '+e.message));
   await page.goto('http://127.0.0.1:4173/index.html',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>!!window.LML?.tab,{timeout:30000});
   await page.evaluate(()=>window.LML.tab('hajjumrah'));
   await page.waitForSelector('.pil-plus-shell',{timeout:30000});
   await page.waitForSelector('.pil-app-bottom',{timeout:10000});
   const language=page.locator('#pilPlusLanguage');
   await language.selectOption('ur');
   if((await page.locator('#pilScreenTitle').innerText()).trim()!=='ڈیش بورڈ')throw new Error('Urdu dashboard title failed');
   if(await page.locator('.pilgrimage-section').getAttribute('dir')!=='rtl')throw new Error('Urdu RTL direction failed');
   await language.selectOption('ar');
   if((await page.locator('#pilScreenTitle').innerText()).trim()!=='لوحة التحكم')throw new Error('Arabic dashboard title failed');
   if(await page.locator('.pil-plus-shell').getAttribute('dir')!=='rtl')throw new Error('Arabic RTL direction failed');
   await language.selectOption('en');
   const ids=['dashboard','hajj','umrah','types','map','duas','women','madinah','children','prepare','media','fiqh','quiz','offline','emergency','progress'];
   for(const id of ids){
    await page.locator('.pil-app-bottom [data-pil-module="more"]').click();
    await page.locator('.pil-more-card[data-pil-module="'+id+'"]').click();
    await page.waitForFunction(id=>document.querySelector('#pilPlusPanel')?.children.length>0,id);
    const title=(await page.locator('#pilScreenTitle').innerText()).trim();
    if(!title)throw new Error('Missing screen title: '+id);
    if(id==='hajj'||id==='umrah'){
     const first=page.locator('#pilgrimageLessonArea .pilgrimage-step summary').first();
     await first.waitFor({state:'visible',timeout:10000});
     await first.click();
     await page.waitForSelector('.pil-lesson-reader');
     await page.locator('[data-pil-back]').last().click();
     await page.waitForSelector('.pil-course-screen');
    }
   }
   await page.screenshot({path:'artifacts/hajj-'+viewport.name+'.png',fullPage:true});
   await context.close();
  }
  if(errors.length)throw new Error('Browser errors: '+errors.join(' | '));
  console.log('Mobile and desktop browser smoke tests passed: 16 modules, 3 languages, RTL and lesson navigation.');
 }finally{
  await browser.close();
  server.kill();
 }
})().catch(e=>{console.error(e);process.exit(1)});
