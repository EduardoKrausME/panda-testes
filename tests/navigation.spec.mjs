import {test,expect} from '@playwright/test';
import {activities,base,save} from './common.mjs';
const position=a=>'Atividade '+String(a.id).padStart(2,'0')+' de '+activities.length;
const nav='nav[data-collection-nav="1"]';
const link=(scope,role)=>scope.locator(nav+' [data-collection-link="'+role+'"]');
async function isolate(page){
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.request().resourceType()==='document'?r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html lang="pt-BR"><title>Player isolado</title></html>'}):r.abort());
}
async function verify(scope,a){
 await expect(scope.locator(nav)).toHaveCount(1);
 await expect(scope.locator(nav)).toHaveAccessibleName('Navegação da coleção');
 await expect(scope.locator(nav+' [data-collection-position]')).toHaveText(position(a));
 await expect(link(scope,'previous')).toHaveCount(a.id===1?0:1);
 await expect(link(scope,'next')).toHaveCount(a.next?1:0);
 await expect(link(scope,'finish')).toHaveCount(a.next?0:1);
 await expect(link(scope,'catalog')).toHaveAttribute('href','../index.html');
}
for(const a of activities)test('collection links '+a.id,async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await isolate(page);
 await page.goto('/'+a.path,{waitUntil:'domcontentloaded'});await verify(page,a);
 const widths=[];
 for(const width of [320,390,1440]){
  await page.setViewportSize({width,height:900});
  const geometry=await page.locator(nav).evaluate(n=>{const r=n.getBoundingClientRect(),links=[...n.querySelectorAll('a')].map(a=>{const b=a.getBoundingClientRect();return {left:b.left,right:b.right,width:b.width};});return {left:r.left,right:r.right,links,columns:getComputedStyle(n.querySelector('.collection-links')).gridTemplateColumns};});
  expect(geometry.links.every(l=>l.width>0&&l.left>=geometry.left-2&&l.right<=geometry.right+2)).toBeTruthy();
  if(width<621)expect(geometry.columns.trim().split(/\s+/).length).toBe(1);
  widths.push({width,...geometry});
 }
 // Follow real anchors in a nested iframe. Each next link and its reciprocal previous link are clicked.
 await page.setViewportSize({width:900,height:850});
 const outer='/__embed-test?path='+encodeURIComponent(a.path);
 await page.goto(outer,{waitUntil:'domcontentloaded'});
 const inner=page.frameLocator('iframe[title="Activity"]');
 await verify(inner,a);
 if(a.next){
  await link(inner,'next').click();await verify(inner,activities[a.id]);await link(inner,'previous').click();await verify(inner,a);
 }else{
  await link(inner,'finish').click();await expect(inner.locator('main h1')).toHaveText('Atividades com Panda Videos');
  await inner.locator('a[href="'+a.path+'"]').click();await verify(inner,a);
 }
 await link(inner,'catalog').click();await expect(inner.locator('main h1')).toHaveText('Atividades com Panda Videos');
 await expect(inner.locator('main article')).toHaveCount(30);
 await inner.locator('a[href="'+a.path+'"]').click();await verify(inner,a);
 expect(new URL(page.url()).pathname).toBe('/__embed-test');expect(errors).toEqual([]);
 save('collection-nav-'+a.id+'.json',{id:a.id,widths,linksVerified:true,nestedIframe:true});
});
test('standalone boundary navigation and no false completion',async({page})=>{
 await isolate(page);await page.goto('/'+activities[0].path);
 await verify(page,activities[0]);await link(page,'next').click();await expect(page).toHaveURL(base+'/'+activities[1].path);
 await link(page,'previous').click();await expect(page).toHaveURL(base+'/'+activities[0].path);
 await page.goto('/'+activities[29].path);
 await verify(page,activities[29]);await expect(page.locator(nav)).toContainText('não registra conclusão');
 await expect(page.locator('#report')).toBeHidden();
 await link(page,'finish').click();await expect(page).toHaveURL(base+'/index.html');
});
