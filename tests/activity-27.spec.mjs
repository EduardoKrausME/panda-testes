import {test,expect} from '@playwright/test';
import {activities,base} from './common.mjs';
test('27 — microscópio, hipótese, ciclo, foco e reinício',async({page})=>{
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>External isolated</title>'}));
 await page.goto('/'+activities[26].path);
 await expect(page.locator('#hypothesis button')).toHaveCount(0);
 await expect(page.locator('#sample-question button')).toHaveCount(0);
 await page.locator('#zoom').fill('2.5');
 await expect(page.locator('#zoom-group')).toHaveAttribute('transform','translate(240 203) scale(2.5) translate(-240 -203)');
 await page.locator('#focus').fill('40');
 await expect(page.locator('#blur-control')).toHaveAttribute('stdDeviation','4');
 const answers=[1,0,2,0];
 for(const i of [3,1,0,2]){
  await page.locator('#tabs button').nth(i).click();
  if(i===3){await expect(page.locator('#specimen [data-form="meta"]')).toHaveCount(2);await expect(page.locator('#specimen [data-form="epi"]')).toHaveCount(3);}
  await page.locator('#reveal').click();
  await expect(page.locator('#sample-question button').first()).toBeFocused();
  await page.locator('#sample-question button').nth(answers[i]).click();
  await expect(page.locator('#sample-question .feedback')).toBeFocused();
  await expect(page.locator('#reveal')).toBeDisabled();
 }
 await expect(page.locator('#seen-count')).toHaveText('4 / 4');
 await page.locator('#hypothesis button').nth(1).click();
 await expect(page.locator('#hypothesis .feedback')).toBeFocused();
 for(const [i,j] of [2,0,1,0].entries()){
  if(i<3)await expect(page.locator('#cycle-question-'+(i+1)+' button')).toHaveCount(0);
  await page.locator('#cycle-question-'+i+' button').nth(j).click();
  await expect(page.locator('#cycle-question-'+i+' .feedback')).toBeFocused();
  await expect(page.locator('#node'+i)).toHaveClass('node solved');
 }
 await expect(page.locator('#score')).toHaveText('90 / 90');
 await expect(page.locator('#diary li')).toHaveCount(9);
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:850});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
 }
 await page.locator('#restart').click();
 await expect(page.locator('#score')).toHaveText('0 / 90');
 await expect(page.locator('#seen-count')).toHaveText('0 / 4');
 await expect(page.locator('#diary li')).toHaveCount(0);
 await expect(page.locator('#label3')).toHaveText('?');
 await expect(page.locator('#tabs button').first()).toBeFocused();
 await page.locator('#reveal').click();
 await page.locator('#sample-question button').first().click();
 await expect(page.locator('#score')).toHaveText('0 / 90');
 await expect(page.locator('#sample-question button').nth(1)).toHaveAttribute('data-result','right');
});
