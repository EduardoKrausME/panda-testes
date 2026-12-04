import {test,expect} from '@playwright/test';
import {activities,base,save} from './common.mjs';
async function isolate(page){
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.request().resourceType()==='document'?r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html lang="pt-BR"><title>Player isolado</title></html>'}):r.abort());
}
async function verify(scope){
 await expect(scope.locator('main[data-activity-region="main"]')).toBeVisible();
 await expect(scope.locator('[data-collection-nav],[data-collection-position],[data-collection-link]')).toHaveCount(0);
 await expect(scope.locator('header[data-activity-region="header"]')).toHaveCount(0);
 await expect(scope.locator('footer,[data-activity-closing="true"]')).toHaveCount(0);
}
for(const a of activities)test('standalone activity '+a.id,async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await isolate(page);
 await page.goto('/'+a.path,{waitUntil:'domcontentloaded'});await verify(page);
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});await verify(page);}
 await page.goto('/__embed-test?path='+encodeURIComponent(a.path),{waitUntil:'domcontentloaded'});
 const inner=page.frameLocator('iframe[title="Activity"]');await verify(inner);
 await expect(inner.locator('iframe[data-panda-player]').first()).toBeAttached();
 expect(new URL(page.url()).pathname).toBe('/__embed-test');expect(errors).toEqual([]);
 save('collection-nav-'+a.id+'.json',{id:a.id,standalone:true,nestedIframe:true});
});
test('catalog links still open activities without implying completion',async({page})=>{
 await isolate(page);await page.goto('/index.html');await expect(page.locator('.example-card')).toHaveCount(30);
 for(const a of [activities[0],activities[29]]){
  await page.locator('.card-link[href="'+a.path+'"]').click();
  const preview=page.frameLocator('#large-frame');await verify(preview);
  if(a.id===30)await expect(preview.locator('#report')).toBeHidden();
  await page.locator('#close-dialog').click();
 }
});
