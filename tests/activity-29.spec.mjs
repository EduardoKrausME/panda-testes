import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {activities,base} from './common.mjs';
test('29 — seven rooms, nine videos, passport, quiz, keyboard and export',async({page})=>{
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>External isolated</title>'}));
 await page.goto('/'+activities[28].path);
 await expect(page.locator('#rooms button')).toHaveCount(7);
 await expect(page.locator('#mapNodes g[role=button]')).toHaveCount(7);
 await expect(page.locator('#timeline button')).toHaveCount(7);
 await expect(page.locator('#passport .stamp')).toHaveCount(7);
 await expect(page.locator('#export')).toBeDisabled();
 await expect(page.locator('#check')).toBeDisabled();
 await expect(page.locator('#options input:disabled')).toHaveCount(3);
 const seen=new Set(),correct=[0,1,2,0,1,2,2];
 for(const i of [5,0,2,1,3,6,4]){
  const pin=page.locator('#mapNodes g[role=button]').nth(i);
  await pin.focus();await pin.press('Enter');
  await expect(page.locator('#title')).toBeFocused();
  await expect(pin).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#timeline button[data-room="'+i+'"]')).toHaveAttribute('aria-pressed','true');
  const langs=page.locator('#languages button');
  for(let j=0;j<await langs.count();j++){
   await langs.nth(j).click();
   seen.add(await page.locator('#player iframe').getAttribute('src'));
  }
  await page.locator('#mark').click();
  await expect(page.locator('#options input').first()).toBeFocused();
  await expect(page.locator('#check')).toBeDisabled();
  await page.locator('#options input').nth(correct[i]).check();
  await expect(page.locator('#check')).toBeEnabled();
  await page.locator('#check').click();
  await expect(page.locator('#feedback')).toBeFocused();
  await expect(page.locator('#feedback')).toContainText('Correto');
  await expect(page.locator('#check')).toBeDisabled();
  await expect(pin).toHaveAttribute('aria-label',/desafio respondido/);
 }
 expect([...seen].sort()).toEqual([...activities[28].videos].sort());
 await expect(page.locator('#visited')).toHaveText('7 / 7');
 await expect(page.locator('#answered')).toHaveText('7 / 7');
 await expect(page.locator('#score')).toHaveText('70 / 70');
 await expect(page.locator('#progress')).toHaveAttribute('value','7');
 await page.locator('#rooms button').nth(1).click();
 await expect(page.locator('#languages button').nth(1)).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#options input').nth(1)).toBeChecked();
 await expect(page.locator('#options input:disabled')).toHaveCount(3);
 const frame=page.locator('#player iframe');
 await frame.evaluate(f=>f.dataset.testIdentity='retained');
 await page.locator('#languages button').nth(1).click();
 await expect(frame).toHaveAttribute('data-test-identity','retained');
 const downloadPromise=page.waitForEvent('download');await page.locator('#export').click();
 const download=await downloadPromise;
 expect(download.suggestedFilename()).toBe('passaporte-ciencia.txt');
 const contents=await fs.readFile(await download.path(),'utf8');
 expect(contents).toContain('70/70');expect(contents).toContain('Desafios: 7/7');expect(contents).toContain('Resposta: Estudo de anfíbios');expect(contents).toContain('Explicação:');
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:850});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
 }
 page.once('dialog',d=>d.dismiss());await page.locator('#reset').click();
 await expect(page.locator('#score')).toHaveText('70 / 70');
 page.once('dialog',d=>d.accept());await page.locator('#reset').click();
 await expect(page.locator('#visited')).toHaveText('0 / 7');
 await expect(page.locator('#answered')).toHaveText('0 / 7');
 await expect(page.locator('#score')).toHaveText('0 / 70');
 await expect(page.locator('#export')).toBeDisabled();
 await page.locator('#mark').click();await page.locator('#options input').nth(1).check();await page.locator('#check').click();
 await expect(page.locator('#score')).toHaveText('0 / 70');
 await expect(page.locator('#feedback')).toContainText('Revise');
 await expect(page.locator('#feedback')).toContainText('Vetor, parasito e doença humana');
});

test('29 — draft choices survive room changes but not reset',async({page})=>{
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>External isolated</title>'}));
 await page.goto('/'+activities[28].path);
 const rooms=page.locator('#rooms button'),choices=page.locator('#options input');
 await page.locator('#mark').click();await choices.first().check();
 await rooms.nth(1).click();await page.locator('#mark').click();await choices.nth(1).check();
 await rooms.first().click();await expect(choices.first()).toBeChecked();await expect(page.locator('#check')).toBeEnabled();
 await expect(page.locator('#answered')).toHaveText('0 / 7');await expect(page.locator('#score')).toHaveText('0 / 70');
 await page.locator('#check').click();await expect(page.locator('#score')).toHaveText('10 / 70');
 await rooms.nth(1).click();await expect(choices.nth(1)).toBeChecked();
 await expect(page.locator('#answered')).toHaveText('1 / 7');
 page.once('dialog',d=>d.accept());await page.locator('#reset').click();
 await page.locator('#mark').click();await expect(page.locator('#options input:checked')).toHaveCount(0);
 await rooms.nth(1).click();await page.locator('#mark').click();await expect(page.locator('#options input:checked')).toHaveCount(0);
});
