import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {activities,base} from './common.mjs';
test('30 — complete journey, all videos, four task types, medals, report and restart',async({page})=>{
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html lang="pt-BR"><title>External isolated</title><body data-video="'+new URL(r.request().url()).searchParams.get('v')+'">Player isolado</body></html>'}));
 await page.goto('/'+activities[29].path);
 const answers=[[1,2,0,3],1,[1,2,0],0,[2,1,0],1,0,[0,2],1,[1,2,0,3],[1,2,0],0,[2,0,1],2,[1,3],1,2,[0,2],[1,2,0],1];
 const seen=new Set(),task=page.locator('#task');
 await expect(page.locator('#tiles .tile')).toHaveCount(10);
 for(let i=0;i<20;i++){
  seen.add(await page.locator('#player').getAttribute('src'));
  const playerFrame=page.frameLocator('#player');
  if(i%2===0){const expected=new URL(await page.locator('#player').getAttribute('src')).searchParams.get('v');await page.locator('#player').scrollIntoViewIfNeeded();await expect(playerFrame.locator('body')).toHaveAttribute('data-video',expected);await playerFrame.locator('body').evaluate((b,i)=>b.dataset.testMission=String(i),i);}else{await expect(playerFrame.locator('body')).toHaveAttribute('data-test-mission',String(i-1));}
  await expect(page.locator('#stage')).toContainText('Missão '+(Math.floor(i/2)+1)+' de 10');
  const order=task.locator('.order-row'),selects=task.locator('select'),inputs=task.locator('input');
  if(await order.count()){
   await order.nth(1).getByRole('button',{name:/Subir/}).click();
   await expect(order.first().getByRole('button',{name:/Descer/})).toBeFocused();
   await order.nth(2).getByRole('button',{name:/Subir/}).click();
  }else if(await selects.count()){
   if(i===2){await page.locator('#submit').click();await expect(page.locator('#feedback')).toContainText('Complete');for(let j=0;j<3;j++)await selects.nth(j).selectOption('0');await page.locator('#submit').click();await expect(page.locator('#feedback')).toContainText('uma vez');await expect(page.locator('#finished')).toHaveText(i+'/20');}
   for(const [j,k] of answers[i].entries())await selects.nth(j).selectOption(String(k));
  }else{
   if(i===1||i===7){await page.locator('#submit').click();await expect(page.locator('#feedback')).toContainText('Complete');}
   if(i===7){await inputs.nth(0).check();await page.locator('#submit').click();await expect(page.locator('#feedback')).toContainText('exatamente 2');await expect(page.locator('#finished')).toHaveText('7/20');await inputs.nth(1).check();await inputs.nth(2).check();await page.locator('#submit').click();await expect(page.locator('#feedback')).toContainText('exatamente 2');await expect(page.locator('#score')).toHaveText('70/200');await inputs.nth(1).uncheck();}
   for(const k of Array.isArray(answers[i])?answers[i]:[answers[i]])await inputs.nth(k).check();
  }
  await page.locator('#submit').click();await expect(page.locator('#feedback')).toBeFocused();await expect(page.locator('#feedback')).toContainText('Correto');
  await expect(page.locator('#score')).toHaveText((i+1)*10+'/200');await expect(page.locator('#finished')).toHaveText((i+1)+'/20');await expect(page.locator('#achievements')).toHaveText(Math.floor((i+1)/2)+'/10');
  await expect(task.locator('input:enabled,button:enabled,select:enabled')).toHaveCount(0);
  await page.locator('#next').click();
  if(i<19)await expect(page.locator(i%2===0?'#question':'#mission')).toBeFocused();
 }
 expect([...seen].sort()).toEqual([...activities[29].videos].sort());
 await expect(page.locator('#report')).toBeVisible();await expect(page.locator('#report-title')).toBeFocused();await expect(page.locator('#review li')).toHaveCount(10);await expect(page.locator('#medals .earned')).toHaveCount(10);
 await expect(page.locator('#tile-9')).not.toHaveClass(/active/);await expect(page.locator('#player')).not.toHaveAttribute('src',/.+/);
 const pending=page.waitForEvent('download');await page.locator('#export').click();const download=await pending;expect(download.suggestedFilename()).toBe('relatorio-jornada-cientifica.txt');
 const content=await fs.readFile(await download.path(),'utf8');expect(content).toContain('200/200');expect(content).toContain('10/10');expect(content.match(/Resposta fundamentada:/g)).toHaveLength(20);expect(content.match(/Resultado: Acerto \(10\/10\)/g)).toHaveLength(20);expect(content.match(/Pontuação da missão: 20\/20/g)).toHaveLength(10);expect(content).toContain('Desafios respondidos: 20/20');expect(content).toContain('Missões completas: 10/10');
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:850});expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);}
 await page.locator('#restart').click();await expect(page.locator('#score')).toHaveText('0/200');await expect(page.locator('#achievements')).toHaveText('0/10');
 await page.locator('#submit').click();await expect(page.locator('#feedback')).toContainText('Revise');
 await page.locator('#next').click();await task.locator('input').nth(1).check();await page.locator('#submit').click();await expect(page.locator('#score')).toHaveText('10/200');await expect(page.locator('#mission-count')).toHaveText('1/10');await expect(page.locator('#medals .medal').first()).toContainText('Não conquistada');
 await page.locator('#next').click();await expect(page.locator('#tile-0')).toHaveClass('tile done');
});
