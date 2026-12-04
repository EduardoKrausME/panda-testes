import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import {activities,base,save} from './common.mjs';
import {chosen} from './responsive-transform.mjs';
const sizes=[[320,720],[360,800],[390,844],[768,1024],[1024,768],[1440,900],[844,390]];
const selectors='[data-responsive-scroll],.tablewrap,.table-wrap,.scroll,.timeline,.route';
async function measure(scope){
 return scope.evaluate(sel=>{
  const d=document.documentElement,visible=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden';};
  const regions=[...document.querySelectorAll(sel)].filter(visible).map(e=>({kind:e.getAttribute('data-responsive-scroll')||e.className,width:e.clientWidth,scroll:e.scrollWidth,overflow:getComputedStyle(e).overflowX}));
  const controls=[...document.querySelectorAll('button,input,select,textarea,iframe')].filter(visible).filter(e=>!e.closest(sel)).map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,id:e.id,left:r.left,right:r.right};}).filter(e=>e.left< -2||e.right>d.clientWidth+2);
  return {viewport:d.clientWidth,overflow:Math.max(0,d.scrollWidth-d.clientWidth),regions,controls,players:[...document.querySelectorAll('iframe[data-panda-player="1"]')].filter(visible).map(e=>{const r=e.getBoundingClientRect();return {width:r.width,height:r.height};})};
 },selectors);
}
async function check(m){
 expect(m.overflow,'document overflow').toBeLessThanOrEqual(2);
 expect(m.controls,'controls outside viewport').toEqual([]);
 for(const r of m.regions.filter(r=>r.scroll>r.width+2))expect(['auto','scroll'],'local scroll containment').toContain(r.overflow);
 for(const f of m.players)expect(Math.abs(f.width*9/16-f.height)).toBeLessThan(2);
}
for(const a of activities)test('responsive matrix '+a.id,async({page},info)=>{
 test.setTimeout(90000);
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.request().resourceType()==='document'?r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html lang="pt-BR"><title>Player isolado</title><body style="margin:0;background:#182a35;color:white;display:grid;place-items:center;height:100vh;font:16px system-ui">Player Panda Videos isolado</body></html>'}):r.abort());
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/'+a.path,{waitUntil:'domcontentloaded'});const report={id:a.id,viewports:[],iframe:[]};
 const dir='audit-results/responsive';fs.mkdirSync(dir,{recursive:true});
 try{
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   const m=await measure(page);report.viewports.push({width,height,...m});await check(m);
   if(width===320||width===390||width===844||width===1440){
    await page.screenshot({path:dir+'/'+a.id+'-'+width+'-top.png',animations:'disabled'});
    const sections=page.locator('[data-activity-region="section"]');
    for(let i=0;i<await sections.count();i++){
     if(width!==390&&width!==1440)break;
     const section=sections.nth(i);await section.scrollIntoViewIfNeeded();
     // Capture the first viewport of each section, including its heading and interactive content.
     await section.evaluate(e=>e.scrollIntoView({block:'start'}));
     await page.screenshot({path:dir+'/'+a.id+'-'+width+'-section-'+(i+1)+'.png',animations:'disabled'});
    }
   }
  }
  await page.setViewportSize({width:390,height:844});
  const wrappers=page.locator('[data-responsive-scroll]');
  await expect(wrappers).toHaveCount((chosen[a.id]||[]).length);
  for(const w of await wrappers.all()){
   await expect(w).toBeVisible();
   const g=await w.evaluate(e=>{const before=e.scrollLeft;e.scrollLeft=e.scrollWidth;return {width:e.clientWidth,scroll:e.scrollWidth,delta:e.scrollLeft-before};});
   expect(g.scroll).toBeGreaterThan(g.width);expect(g.delta).toBeGreaterThan(0);
  }
  await page.goto('/__embed-test?path='+encodeURIComponent(a.path),{waitUntil:'domcontentloaded'});
  const frame=page.frameLocator('iframe[title="Activity"]');await expect(frame.locator('main[data-activity-region="main"]')).toBeVisible();
  // FrameLocator has no evaluate; evaluate inside the actual activity frame.
  const inner=await page.locator('iframe[title="Activity"]').elementHandle(),f=await inner.contentFrame();
  for(const [width,height] of [[320,720],[390,844],[844,390],[1024,768]]){
   await page.setViewportSize({width,height});const m=await measure(f);report.iframe.push({width,height,...m});await check(m);
  }
  expect(errors).toEqual([]);
 }finally{save('responsive-'+a.id+'.json',report);}
});
