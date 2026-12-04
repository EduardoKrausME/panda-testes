import {test,expect} from '@playwright/test';
import {activities,base} from './common.mjs';
test('23 — totals, cumulative cases and comparison table',async({page})=>{
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>External isolated</title>'}));
 await page.goto('/'+activities[22].path);
 const points=async(id,key)=>page.locator('#'+id+' [data-series="'+key+'"]').getAttribute('points');
 await expect(page.locator('#human-chart polyline')).toHaveCount(4);
 await expect(page.locator('#cumulative-chart polyline')).toHaveCount(2);
 expect(await points('human-chart','current-total')).toBe(await points('human-chart','reference-total'));
 expect(await points('cumulative-chart','current-cumulative')).toBe(await points('cumulative-chart','reference-cumulative'));
 await page.locator('#combined').click();
 expect(await points('human-chart','current-total')).not.toBe(await points('human-chart','reference-total'));
 expect(await points('cumulative-chart','current-cumulative')).not.toBe(await points('cumulative-chart','reference-cumulative'));
 await expect(page.locator('#table tr')).toHaveCount(25);await expect(page.locator('#table tr').first().locator('td')).toHaveCount(11);
 await page.locator('#step').fill('0');await expect(page.locator('#active')).toHaveText('30');await expect(page.locator('#cumulative')).toHaveText('0');
 await page.locator('#reference').click();expect(await points('human-chart','current-total')).toBe(await points('human-chart','reference-total'));
});
