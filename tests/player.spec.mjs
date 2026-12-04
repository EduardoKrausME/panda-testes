import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import {activities,base,save} from './common.mjs';
const inventory=JSON.parse(fs.readFileSync('tests/player-inventory.json','utf8'));
const permissions='accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen';
async function isolate(page){
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.request().resourceType()==='document'?r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html lang="pt-BR"><title>Player isolado</title><body>Teste de contrato, sem reprodução real.</body></html>'}):r.abort());
}
async function inspect(scope,a){
 const frames=scope.locator('iframe[data-panda-player="1"]'),count=await frames.count();
 expect(count).toBe([18,19,20].includes(a.id)?2:1);
 await expect(scope.locator('[data-panda-controls]')).toHaveCount(count);
 await expect(scope.locator('[data-panda-open]')).toHaveCount(count);
 const urls=[];
 for(const f of await frames.all()){
  const src=await f.getAttribute('src');expect(a.videos||[a.video]).toContain(src);urls.push(src);
  await expect(f).toHaveAttribute('title',inventory[src].title);
  await expect(f).toHaveAttribute('allow',permissions);
  await expect(f).toHaveAttribute('allowfullscreen','');
  await expect(f).toHaveAttribute('loading','lazy');
  await expect(f).toHaveAttribute('referrerpolicy','strict-origin-when-cross-origin');
  await expect(f).toHaveAttribute('width','960');await expect(f).toHaveAttribute('height','540');
  const box=await f.boundingBox();expect(box).not.toBeNull();expect(box.width).toBeGreaterThan(0);expect(Math.abs(box.width*9/16-box.height)).toBeLessThan(2);expect(box.width).toBeLessThanOrEqual(961);
  const link=scope.locator('[data-panda-open][href="'+src+'"]');await expect(link).toHaveCount(1);await expect(link).toHaveAttribute('target','_blank');await expect(link).toHaveAttribute('rel','noopener noreferrer');
 }
 return urls;
}
for(const a of activities)test('responsive Panda player '+a.id,async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await isolate(page);
 await page.goto('/'+a.path,{waitUntil:'domcontentloaded'});
 const results=[];
 for(const width of [390,1440]){await page.setViewportSize({width,height:900});await expect(page.locator('[data-panda-controls]').first()).toBeAttached();results.push({width,urls:await inspect(page,a)});}
 await page.goto('/__embed-test?path='+encodeURIComponent(a.path),{waitUntil:'domcontentloaded'});
 const inner=page.frameLocator('iframe[title="Activity"]');await expect(inner.locator('[data-panda-controls]').first()).toBeAttached();
 await inspect(inner,a);expect(errors).toEqual([]);
 save('panda-player-'+a.id+'.json',{id:a.id,viewports:results,nestedIframe:true,externalPlaybackVerified:false});
});
test('Panda messages, origin/source, timeout and retry',async({page})=>{
 const a=activities[0];await isolate(page);await page.clock.install();await page.goto('/'+a.path,{waitUntil:'domcontentloaded'});
 const f=page.locator('iframe[data-panda-player="1"]'),status=page.locator('[data-panda-controls]'),url=await f.getAttribute('src'),origin=new URL(url).origin;
 await f.scrollIntoViewIfNeeded();await expect(status).toHaveAttribute('data-panda-state','loading');
 await page.evaluate(({origin})=>{const f=document.querySelector('iframe[data-panda-player="1"]');window.dispatchEvent(new MessageEvent('message',{origin:'https://invalid.example',source:f.contentWindow,data:{message:'panda_error'}}));window.dispatchEvent(new MessageEvent('message',{origin,source:window,data:{message:'panda_error'}}));},{origin});
 await expect(status).toHaveAttribute('data-panda-state','loading');
 await page.clock.fastForward(18001);await expect(status).toHaveAttribute('data-panda-state','unconfirmed');
 await status.locator('[data-panda-retry]').click();await expect(status).toHaveAttribute('data-panda-state','loading');await expect(f).toHaveAttribute('src',url);
 const handle=await f.elementHandle(),frame=await handle.contentFrame();
 await frame.waitForLoadState('domcontentloaded');
 const send=message=>frame.evaluate(({message,id})=>parent.postMessage({message,video:id},'*'),{message,id:inventory[url].external});
 await send('panda_ready');await expect(status).toHaveAttribute('data-panda-state','ready');
 await send('panda_canplay');await expect(status).toHaveAttribute('data-panda-state','playable');
 await send('panda_error');await expect(status).toHaveAttribute('data-panda-state','error');
 await status.locator('[data-panda-retry]').click();await expect(status).toHaveAttribute('data-panda-state','loading');
 await expect(f).toHaveAttribute('src',url);
});
test('20 bilingual switching covers all four URLs',async({page})=>{
 const a=activities[19];await isolate(page);await page.goto('/'+a.path);
 const seen=new Set(await inspect(page,a));
 await page.locator('#tabs button').nth(1).click();for(const v of await inspect(page,a))seen.add(v);
 await page.locator('#tabs button').first().click();await inspect(page,a);
 expect([...seen].sort()).toEqual([...a.videos].sort());
});
test('29 all rooms and languages cover nine URLs',async({page})=>{
 const a=activities[28];await isolate(page);await page.goto('/'+a.path);const seen=new Set();
 const rooms=page.locator('#rooms button');
 for(let i=0;i<await rooms.count();i++){
  await rooms.nth(i).click();
  const langs=page.locator('#languages button');
  for(let j=0;j<await langs.count();j++){await langs.nth(j).click();for(const v of await inspect(page,a))seen.add(v);}
 }
 expect([...seen].sort()).toEqual([...a.videos].sort());
});
test('30 all missions, end and restart cover ten URLs',async({page})=>{
 const a=activities[29];await isolate(page);await page.goto('/'+a.path);const seen=new Set();
 for(let i=0;i<20;i++){
  for(const v of await inspect(page,a))seen.add(v);
  const task=page.locator('#task'),radios=task.locator('input[type=radio],input[type=checkbox]'),selects=task.locator('select');
  if(await radios.count())await radios.first().check();
  else if(await selects.count())for(let j=0;j<await selects.count();j++)await selects.nth(j).selectOption(String(j));
  await page.locator('#submit').click();await expect(page.locator('#next')).toBeVisible();await page.locator('#next').click();
 }
 expect([...seen].sort()).toEqual([...a.videos].sort());await expect(page.locator('#report')).toBeVisible();await expect(page.locator('#player')).not.toHaveAttribute('src',/.+/);await expect(page.locator('[data-panda-controls]')).toBeHidden();
 await page.locator('#restart').click();await inspect(page,a);
});
