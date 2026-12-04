import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {activities,base} from './common.mjs';
test('28 — stations, map keyboard, diary, export and reset',async({page})=>{
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>External isolated</title>'}));
 await page.goto('/'+activities[27].path);
 await expect(page.locator('#station-content')).toBeHidden();
 await expect(page.locator('#export')).toBeDisabled();
 const correct=[[1,0,2],[0,1,2],[1,0,2],[2,0,1]];
 for(const i of [3,0,2,1]){
  const pin=page.locator('#pin-'+i);
  await pin.focus();await pin.press('Enter');
  await expect(pin).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#tabs button').nth(i)).toHaveAttribute('aria-pressed','true');
  await page.locator('#investigate').click();
  await expect(page.locator('#questions .options button').first()).toBeFocused();
  await page.locator('#notes').fill('Anotação de campo '+i+' <texto>');
  for(const [j,k] of correct[i].entries()){
   const group=page.locator('#questions .question').nth(j);
   await group.locator('button').nth(k).click();
   await expect(group.locator('.feedback')).toBeFocused();
   await expect(group.locator('button').nth(k)).toHaveAttribute('data-result','right');
  }
  await expect(pin).toHaveAttribute('aria-label',/concluída/);
  await expect(pin.locator('.completion-mark')).toBeVisible();
 }
 await expect(page.locator('#visited')).toHaveText('4/4');
 await expect(page.locator('#completed')).toHaveText('12/12');
 await expect(page.locator('#score')).toHaveText('120/120');
 await expect(page.locator('#finish')).toBeVisible();
 await page.locator('#tabs button').first().click();
 await expect(page.locator('#notes')).toHaveValue('Anotação de campo 0 <texto>');
 await expect(page.locator('#questions .options button:disabled')).toHaveCount(9);
 await expect(page.locator('#diary article')).toHaveCount(4);
 await expect(page.locator('#diary')).toContainText('Leishmania infantum');
 await expect(page.locator('#diary')).toContainText('Anotação de campo 0 <texto>');
 const downloadPromise=page.waitForEvent('download');await page.locator('#export').click();
 const download=await downloadPromise;expect(download.suggestedFilename()).toBe('diario-expedicao.txt');
 const contents=await fs.readFile(await download.path(),'utf8');
 expect(contents).toContain('120/120');expect(contents).toContain('Anotação de campo 3 <texto>');expect(contents).toContain('Resposta: Leishmania infantum');expect(contents).toContain('Resultado: Acerto');
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:850});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
 }
 page.once('dialog',d=>d.dismiss());await page.locator('#reset').click();await expect(page.locator('#score')).toHaveText('120/120');
 page.once('dialog',d=>d.accept());await page.locator('#reset').click();
 await expect(page.locator('#score')).toHaveText('0/120');
 await expect(page.locator('#visited')).toHaveText('0/4');
 await expect(page.locator('#diary article')).toHaveCount(0);
 await expect(page.locator('#export')).toBeDisabled();
 await expect(page.locator('#tabs button').first()).toBeFocused();
 await page.locator('#investigate').click();await page.locator('#questions .question').first().locator('button').first().click();
 await expect(page.locator('#score')).toHaveText('0/120');
 await expect(page.locator('#diary')).toContainText('Leptospira spp.');
});
