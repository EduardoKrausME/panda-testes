import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse} from 'parse5';
import postcss from 'postcss';
import {activities,save} from './common.mjs';
import {chosen} from './responsive-transform.mjs';
const css=fs.readFileSync('assets/responsive.css','utf8'),reports=[];
function walk(n,out=[]){out.push(n);for(const c of n.childNodes||[])walk(c,out);return out;}
const attr=(n,k)=>n.attrs?.find(a=>a.name===k)?.value;
test('responsive CSS parses and does not hide document overflow',()=>{postcss.parse(css);assert.ok(!/(?:html|body)\s*\{[^}]*overflow\s*:\s*hidden/i.test(css));assert.ok(!/@import|url\s*\(/i.test(css));});
for(const a of activities)test('responsive layer '+a.id,()=>{
 const h=fs.readFileSync(a.path,'utf8'),nodes=walk(parse(h)),styles=nodes.filter(n=>n.tagName==='style'&&attr(n,'data-responsive-design')==='1');
 assert.equal(styles.length,1);assert.equal(styles[0].childNodes.map(c=>c.value||'').join(''),'\n'+css);
 const wrappers=nodes.filter(n=>attr(n,'data-responsive-scroll')==='diagram');
 assert.equal(wrappers.length,(chosen[a.id]||[]).length);
 for(const w of wrappers){assert.equal(attr(w,'tabindex'),'0');assert.equal(attr(w,'role'),'region');assert.ok(attr(w,'aria-label'));assert.equal(w.childNodes.filter(n=>n.tagName==='svg').length,1);}
 reports.push({id:a.id,diagramRegions:wrappers.length});
});
test.after(()=>save('responsive-contract.json',{activities:reports}));
