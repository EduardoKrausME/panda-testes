import {test,expect} from '@playwright/test';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import {activities,base,allowed,target,strict,save} from './common.mjs';
import {interactions} from './interactions.mjs';
const require=createRequire(import.meta.url);
const axePath=require.resolve('axe-core/axe.min.js');
const widths=[320,360,390,768,1024,1440];
async function isolate(page){
 const log={javascript:[],console:[],internal:[],isolatedExternal:[]};
 page.on('pageerror',e=>log.javascript.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&m.location().url.startsWith(base))log.console.push(m.text());});
 page.on('response',r=>{if(r.url().startsWith(base+'/')&&r.status()>=400&&!r.url().endsWith('/favicon.ico'))log.internal.push(r.status()+' '+r.url());});
 page.on('requestfailed',r=>{if(r.url().startsWith(base+'/')&&!r.url().endsWith('/favicon.ico')&&r.failure()?.errorText!=='net::ERR_ABORTED')log.internal.push(r.failure()?.errorText+' '+r.url());});
 await page.route('**/*',async route=>{
  const r=route.request(),u=new URL(r.url());
  if(u.origin===base||['data:','blob:'].includes(u.protocol))return route.continue();
  log.isolatedExternal.push({url:r.url(),type:r.resourceType(),mode:'intentionally isolated; not evidence of outage'});
  if(r.resourceType()==='document')return route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html lang="en"><title>External player isolated</title><body>External dependency isolated.</body></html>'});
  return route.abort();
 });
 return log;
}
async function inspect(page,a){
 const expected=a.videos||[a.video];
 const data=await page.evaluate(()=>({iframes:[...document.querySelectorAll('iframe')].map(f=>({src:f.getAttribute('src'),title:f.title})),ids:[...document.querySelectorAll('[id]')].map(e=>e.id),links:[...document.querySelectorAll('a[href]')].map(e=>e.getAttribute('href')),svg:[...document.querySelectorAll('svg')].map(s=>({name:s.getAttribute('aria-label')||s.getAttribute('aria-labelledby')||s.getAttribute('aria-hidden'),viewBox:s.getAttribute('viewBox')}))}));
 expect(data.ids.filter((id,i)=>data.ids.indexOf(id)!==i),'runtime duplicate IDs').toEqual([]);
 expect(data.iframes.length,'active video').toBeGreaterThan(0);
 for(const f of data.iframes){expect(f.title,'iframe title').toBeTruthy();expect(expected,'iframe matches catalog').toContain(f.src);expect(allowed.has(f.src),'iframe matches Panda inventory').toBeTruthy();}
 for(const l of data.links){if(!l||/^(https?:|mailto:|tel:|blob:|data:|javascript:)/i.test(l))continue;const t=target(l,a.path);if(t)expect(fs.existsSync(t.rel),'local link '+l).toBeTruthy();}
 return data;
}
async function scan(page){
 if(!await page.evaluate(()=>Boolean(window.axe)))await page.addScriptTag({path:axePath});
 return page.evaluate(async()=>{const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},iframes:false});return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,helpUrl:v.helpUrl,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))};});
}
for(const a of activities){
 test(String(a.id).padStart(2,'0')+' '+a.title+' / load, interaction, responsive, axe',async({page},info)=>{
  const log=await isolate(page),audit={id:a.id,widths:[],axe:[],runtime:null,network:log,errors:[]};
  async function phase(name,fn){try{await fn();}catch(e){audit.errors.push({phase:name,message:String(e)});}}
  try{
   const response=await page.goto('/'+a.path,{waitUntil:'domcontentloaded'});expect(response?.status()).toBe(200);
   await expect(page.locator('main[data-activity-region="main"]')).toBeVisible();
   await phase('initial DOM',async()=>{audit.runtime=await inspect(page,a);});
   await phase('interaction',async()=>{
    const [selector,action,value,observed,rule]=interactions[a.id];const input=page.locator(selector),watch=page.locator(observed);
    await expect(input).toBeVisible();const snapshot=()=>rule==='html-change'?watch.innerHTML():watch.textContent();const before=rule.endsWith('change')?await snapshot():null;
    if(action==='click')await input.click({timeout:5000});else if(action==='select')await input.selectOption(value,{timeout:5000});else if(action==='fill')await input.fill(value,{timeout:5000});else throw Error('Unknown interaction');
    if(rule.endsWith('change'))await expect.poll(snapshot).not.toBe(before);else if(rule==='enabled')await expect(watch).toBeEnabled();else if(rule==='visible')await expect(watch).toBeVisible();else{const [attr,val]=rule.split(':');await expect(watch).toHaveAttribute(attr,val);}
   });
   await phase('post-interaction DOM',async()=>{audit.afterInteraction=await inspect(page,a);});
   for(const width of widths)await phase('viewport '+width,async()=>{await page.setViewportSize({width,height:850});const overflow=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,content:document.documentElement.scrollWidth}));audit.widths.push({width,...overflow,overflow:Math.max(0,overflow.content-overflow.viewport)});if(width===390||width===1440)audit.axe.push({width,...await scan(page)});});
   await phase('iframe',async()=>{const embed=await page.goto('/__embed-test?path='+encodeURIComponent(a.path),{waitUntil:'domcontentloaded'});expect(embed?.status()).toBe(200);const frame=page.frameLocator('iframe[title="Activity"]');await expect(frame.locator('main[data-activity-region="main"]')).toBeVisible();await expect(frame.locator('iframe').first()).toBeAttached();});
   if(strict){await phase('overflow',async()=>expect(audit.widths.filter(w=>w.overflow>2)).toEqual([]));await phase('axe violations',async()=>expect(audit.axe.flatMap(x=>x.violations)).toEqual([]));}
   expect(log.javascript,'uncaught JS errors').toEqual([]);expect(log.internal,'local network errors').toEqual([]);expect(audit.errors,'functional phases').toEqual([]);
  }finally{
   save('activity-'+a.id+'.json',audit);
   await info.attach('activity-audit.json',{body:JSON.stringify(audit,null,2),contentType:'application/json'});
  }
 });
}
