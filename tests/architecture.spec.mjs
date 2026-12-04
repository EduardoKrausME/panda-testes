import {test,expect} from '@playwright/test';
import {activities,base} from './common.mjs';
for(const a of activities){
 test('semantic regions '+a.id,async({page})=>{
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.request().resourceType()==='document'?r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html lang="en"><title>Isolated player</title></html>'}):r.abort());
  await page.goto('/'+a.path,{waitUntil:'domcontentloaded'});
  const main=page.locator('main[data-activity-region="main"]');
  await expect(main).toHaveCount(1);
  await expect(page.locator('header[data-activity-region="header"]')).toHaveCount(0);
  if(a.id>=21&&a.id!==29){await expect(main).toHaveAccessibleName(await page.locator('#activity-title').textContent());await expect(page.locator('[data-activity-intro="true"] #activity-title')).toBeVisible();}
  else{await expect(main).toHaveAccessibleName(/\S/);await expect(page.locator('#activity-title')).toHaveCount(0);}
  const media=page.locator('[data-activity-media="true"]');
  await expect(media.first().locator('iframe').first()).toBeAttached();
  await expect(page.locator('[data-activity-closing="true"]')).toHaveCount(a.id>=21&&a.id!==29?1:0);
  for(const section of await page.locator('[data-activity-region="section"]').all()){
   const label=await section.getAttribute('aria-labelledby');
   const heading=section.locator('h2').first();
   await expect(heading).toHaveAttribute('id',label);
   await expect(section).toHaveAccessibleName(await heading.textContent());
  }
 });
}
