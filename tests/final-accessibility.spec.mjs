import {test,expect} from '@playwright/test';
import {createRequire} from 'node:module';
import {activities,base} from './common.mjs';
const require=createRequire(import.meta.url);
const axePath=require.resolve('axe-core/axe.min.js');
const affected=[2,3,9,10,13,14,17];
for(const id of affected){
 test('Final accessibility regression '+id,async({page})=>{
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.request().resourceType()==='document'?r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html lang="en"><title>External isolated</title></html>'}):r.abort());
  await page.goto('/'+activities[id-1].path);
  for(const width of [390,1440]){
   await page.setViewportSize({width,height:850});
   if(!await page.evaluate(()=>Boolean(window.axe)))await page.addScriptTag({path:axePath});
   const findings=await page.evaluate(async()=>{const r=await window.axe.run(document,{runOnly:{type:'rule',values:['color-contrast','scrollable-region-focusable','link-name']},iframes:false});return r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}));});
   expect(findings).toEqual([]);
  }
  if([9,10,17].includes(id)){const region=page.locator(id===17?'.route':'.tablewrap');await region.focus();await expect(region).toBeFocused();await expect(region).toHaveAttribute('aria-label',/.+/);}
  if(id===14){const links=page.locator('figure > a');await expect(links).toHaveCount(3);for(const a of await links.all())await expect(a).toHaveAccessibleName(/Abrir ficha do acervo/);}
 });
}
