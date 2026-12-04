import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import {activities,base} from './common.mjs';
for(const a of activities.filter(a=>[18,19,20].includes(a.id))){
 test('English review '+a.id+' — evidence, listening reflection and scoring isolation',async({page})=>{
  const review=JSON.parse(fs.readFileSync(a.path.replace('index.html','transcription-review.json'),'utf8'));
  expect(review.audioVerified).toBe(false);expect(review.verbatimEnglishVerified).toBe(false);expect(review.gradedListening).toBe(false);expect(review.changedPandaSettings).toBe(false);
  const segments=review.topics.flatMap(t=>t.segments);
  expect(segments.length).toBe(a.id===20?10:5);
  for(const topic of review.topics)for(const segment of topic.segments)for(const [lang,key] of [['en','englishSeconds'],['pt-BR','portugueseSeconds']]){
   const [start,end]=segment[key],video=topic.videos.find(v=>v.language===lang);expect(start).toBeGreaterThanOrEqual(0);expect(end).toBeGreaterThan(start);expect(end).toBeLessThanOrEqual(video.durationSeconds);
   expect(video.availableSubtitleLanguages).toEqual(['pt-BR']);
  }
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.request().resourceType()==='document'?r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html><title>Isolated player</title></html>'}):r.abort());
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/'+a.path);
  const root=page.locator('#guided-listening'),progress=page.locator('#listening-review-progress'),score=page.locator('#score');
  await expect(root).toHaveAttribute('data-review-status','audio-unverified');
  await expect(root.locator('[data-listen-card]')).toHaveCount(segments.length);
  const before=await score.textContent();
  for(const [i,s] of segments.entries()){
   const card=root.locator('[data-listen-card]').nth(i);
   await expect(card).toContainText(s.englishTime);await expect(card).toContainText(s.portugueseTime);
   await card.locator('textarea').fill('My own observation '+i);
   await card.locator('input[type=checkbox]').check();
   await card.locator('summary').click();await expect(card.locator('details')).toHaveAttribute('open','');
  }
  await expect(progress).toHaveText(segments.length+' / '+segments.length+' comparações concluídas');
  await expect(score).toHaveText(before);
  await root.locator('#listening-review-reset').click();
  await expect(progress).toHaveText('0 / '+segments.length+' comparações concluídas');
  for(const c of await root.locator('textarea').all())await expect(c).toHaveValue('');
  await expect(root.locator('input:checked')).toHaveCount(0);
  if(a.id===18){await page.locator('#listening input').nth(1).check();await expect(score).toHaveText('1 / 20');await page.locator('#reset').click();await expect(score).toHaveText('0 / 20');}
  if(a.id===19){await page.locator('#options input').nth(1).check();await page.locator('#check').click();await expect(score).toHaveText('5 / 75');await expect(page.locator('#overall-score')).toHaveText('5 / 115');await page.locator('#next').click();await expect(page.locator('#count')).toHaveText('2 / 15');}
  if(a.id===20){await page.locator('#options input').first().check();await page.locator('#check').click();await expect(score).toHaveText('10 / 120');await page.locator('#next').click();await expect(page.locator('#count')).toHaveText('2 / 12');}
  expect(errors).toEqual([]);
 });
}
