import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import {activities,base,save} from './common.mjs';
const widths=[390,1440];
for(const a of activities)test('visual contract '+a.id,async({page},info)=>{
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.request().resourceType()==='document'?r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html lang="pt-BR"><title>Player isolado</title><body style="margin:0;background:#182a35;color:white;display:grid;place-items:center;min-height:100vh;font:16px system-ui">Player Panda Videos isolado para teste</body></html>'}):r.abort());
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/'+a.path,{waitUntil:'domcontentloaded'});
 const report={id:a.id,viewports:[]};
 try{
 for(const width of widths){
  await page.setViewportSize({width,height:900});
  const inspect=()=>page.evaluate(()=>{
   const main=document.querySelector('[data-activity-region="main"]'),title=document.querySelector('#activity-title')||document.querySelector('[data-activity-region="section"] h2'),section=document.querySelector('[data-activity-region="section"]'),s=e=>getComputedStyle(e);
   const elements=[...document.querySelectorAll('main,section,svg,iframe,button,input,select,textarea,[hidden]')];
   return {body:s(document.body).backgroundColor,ink:s(document.body).color,font:s(title).fontFamily,titleSize:s(title).fontSize,mainWidth:s(main).maxWidth,section:s(section).backgroundColor,radius:s(section).borderRadius,sectionPadding:s(section).paddingTop,overflow:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),display:elements.map(e=>s(e).display),buttons:[...document.querySelectorAll('button')].slice(0,20).map(e=>({label:e.textContent.trim().slice(0,80),background:s(e).backgroundColor,color:s(e).color,border:s(e).borderRadius})),progress:[...document.querySelectorAll('progress')].map(e=>s(e).accentColor)};
  });
  const current=await inspect();
  expect(current.body).toBe('rgb(244, 247, 248)');expect(current.ink).toBe('rgb(32, 51, 62)');expect(current.font).toContain('system-ui');expect(current.mainWidth).toBe('1160px');expect(current.section).toBe('rgb(255, 255, 255)');expect(current.radius).toBe('12px');
  for(const color of current.progress)expect(color).toBe('rgb(23, 102, 91)');
  await page.evaluate(()=>{document.querySelector('style[data-activity-design="1"]').sheet.disabled=true;});
  const legacy=await inspect();
  await page.evaluate(()=>{document.querySelector('style[data-activity-design="1"]').sheet.disabled=false;});
  // No change in layout mode, hidden state or element display from the visual layer.
  expect(current.display).toEqual(legacy.display);
  report.viewports.push({width,current:{...current,display:undefined},legacyOverflow:legacy.overflow,overflowDelta:current.overflow-legacy.overflow});
  const filename='audit-results/visual/'+String(a.id).padStart(2,'0')+'-'+width+'.png';
  fs.mkdirSync('audit-results/visual',{recursive:true});
  await page.screenshot({path:filename,animations:'disabled',timeout:10000});
  await info.attach('visual-'+width,{path:filename,contentType:'image/png'});
 }
 expect(errors).toEqual([]);
 }finally{save('visual-'+a.id+'.json',report);}
});
