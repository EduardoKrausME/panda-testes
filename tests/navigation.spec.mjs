import {test,expect} from '@playwright/test';
import {activities,base,save} from './common.mjs';
async function isolate(page){
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.request().resourceType()==='document'?r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html lang="pt-BR"><title>Player isolado</title></html>'}):r.abort());
}
async function verify(scope){
 await expect(scope.locator('#activity-title')).toBeVisible();
 await expect(scope.locator('[data-collection-nav],[data-collection-position],[data-collection-link]')).toHaveCount(0);
 await expect(scope.locator('header:not(:has(h1))')).toHaveCount(0);
 await expect(scope.locator('footer nav,footer button')).toHaveCount(0);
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
test('catalog links still open all activities and do not imply completion',async({page})=>{
 await isolate(page);await page.goto('/index.html');await expect(page.locator('main article')).toHaveCount(30);
 await page.locator('a[href="'+activities[0].path+'"]').click();await verify(page);
 await page.goto('/index.html');await page.locator('a[href="'+activities[29].path+'"]').click();await verify(page);await expect(page.locator('#report')).toBeHidden();
});
