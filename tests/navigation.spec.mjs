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
for(const a of activities)test('catalog preview and new tab '+a.id,async({page,context})=>{
 await isolate(context);
 await page.goto('/index.html');
 await expect(page.locator('.example-card')).toHaveCount(30);
 const link=page.locator('.card-link[href="'+a.path+'"]');
 const dialog=page.locator('#preview-dialog'),frame=page.locator('#large-frame');
 const close=page.locator('#close-dialog'),openTab=page.locator('#open-tab');
 const preview=page.frameLocator('#large-frame');
 const activityURL=new URL(a.path,base+'/').href;
 await expect(link).toHaveCount(1);
 await expect(dialog).not.toBeVisible();
 await expect(frame).not.toHaveAttribute('src',/.+/);
 await link.click();
 await expect(dialog).toBeVisible();
 await expect(close).toBeFocused();
 await expect(frame).toHaveAttribute('src',a.path);
 await expect(page).toHaveURL(url=>url.pathname==='/index.html'&&url.searchParams.get('preview')===a.path);
 await verify(preview);
 await expect(preview.locator('iframe[data-panda-player]').first()).toBeAttached();
 expect(await preview.locator('main[data-activity-region="main"]').evaluate(el=>el.ownerDocument.URL)).toBe(activityURL);
 if(a.id===30){
  await expect(preview.locator('#report')).toBeAttached();
  await expect(preview.locator('#report')).toBeHidden();
 }
 await expect(openTab).toHaveAttribute('href',a.path);
 await expect(openTab).toHaveAttribute('target','_blank');
 const [tab]=await Promise.all([context.waitForEvent('page'),openTab.click()]);
 try{
  await expect(tab).toHaveURL(activityURL);
  await verify(tab);
  await expect(tab.locator('iframe[data-panda-player]').first()).toBeAttached();
  if(a.id===30){
   await expect(tab.locator('#report')).toBeAttached();
   await expect(tab.locator('#report')).toBeHidden();
  }
 }finally{await tab.close();}
 await expect(dialog).toBeVisible();
 await expect(frame).toHaveAttribute('src',a.path);
 if(a.id%2===0){await close.focus();await page.keyboard.press('Escape');}
 else await close.click();
 await expect(dialog).not.toBeVisible();
 await expect(frame).not.toHaveAttribute('src',/.+/);
 await expect(openTab).not.toHaveAttribute('href',/.+/);
 await expect(page).toHaveURL(base+'/index.html');
 await expect(link).toBeFocused();
 save('catalog-nav-'+a.id+'.json',{id:a.id,preview:true,newTab:true,focusRestored:true,closeMethod:a.id%2===0?'escape':'button'});
});
