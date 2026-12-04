import {test,expect} from '@playwright/test';
import {activities,base} from './common.mjs';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const axePath=createRequire(import.meta.url).resolve('axe-core/axe.min.js');
test('catalog shows all activities and opens a single full-screen preview',async({page,context})=>{
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 await page.goto('/');
 await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:base});
 const axe=async state=>{if(!await page.evaluate(()=>Boolean(window.axe)))await page.addScriptTag({path:axePath});const results=await page.evaluate(async()=>{const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},iframes:false});return {violations:r.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),incomplete:r.incomplete.length};});console.log('CATALOG-AUDIT '+JSON.stringify({state,...results}));};
 await axe('closed desktop');
 const cards=page.locator('.example-card'),dialog=page.locator('#preview-dialog'),frame=page.locator('#large-frame');
 await expect(cards).toHaveCount(30);
 await expect(frame).not.toHaveAttribute('src',/.+/);
 for(const a of activities){await expect(page.locator('.card-link[href="'+a.path+'"]')).toHaveCount(1);}
 const first=page.locator('.card-link').first();await first.click();
 await expect(dialog).toBeVisible();await expect(frame).toHaveAttribute('src',activities[0].path);
 await expect(page).toHaveURL(/preview=/);await expect(page.locator('#close-dialog')).toBeFocused();
 await page.locator('[data-device=tablet]').click();await expect(dialog).toHaveAttribute('data-device','tablet');
 await page.locator('[data-device=mobile]').click();await expect(dialog).toHaveAttribute('data-device','mobile');
 await page.locator('#tab-html').click();await expect(page.locator('#code-view')).toBeVisible();await expect(page.locator('#source-code')).toContainText('<!doctype html>',{ignoreCase:true});
 const expected=fs.readFileSync(activities[0].path,'utf8');await expect(page.locator('#source-code')).toHaveJSProperty('textContent',expected);
 await page.locator('#copy-code').click();await expect(page.locator('#copy-message')).toHaveText('HTML copiado!');await expect.poll(async()=>await page.evaluate(async()=>navigator.clipboard.readText())===expected).toBe(true);
 await axe('HTML tab');
 await page.locator('#tab-preview').click();await expect(frame).toBeVisible();await axe('open preview');await expect(page.locator('#open-tab')).toHaveAttribute('href',activities[0].path);
 await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(frame).not.toHaveAttribute('src',/.+/);await expect(first).toBeFocused();
 const illustration=page.locator('button.card-preview').nth(1);await illustration.click();await expect(frame).toHaveAttribute('src',activities[1].path);await page.locator('#close-dialog').click();await expect(illustration).toBeFocused();
 await page.locator('#search').fill('malária');await expect(cards.filter({visible:true})).not.toHaveCount(30);await expect(page.locator('#example-count')).toContainText('de 30');
 await page.locator('#search').fill('');await page.locator('#filters button[data-category="g0"]').click();await expect(cards.filter({visible:true})).toHaveCount(5);
 await page.locator('#filters button[data-category=all]').click();await expect(cards.filter({visible:true})).toHaveCount(30);
 await page.goto('/?preview='+encodeURIComponent(activities[29].path));await expect(dialog).toBeVisible();await expect(frame).toHaveAttribute('src',activities[29].path);
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:850});expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);expect(await dialog.evaluate(d=>d.scrollWidth-d.clientWidth)).toBeLessThanOrEqual(2);}
 await page.locator('#close-dialog').click();await expect(dialog).not.toBeVisible();
});
