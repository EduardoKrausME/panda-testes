import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse} from 'parse5';
import postcss from 'postcss';
import {activities,save} from './common.mjs';
const css=fs.readFileSync('assets/design-system.css','utf8');
const tree=postcss.parse(css),report=[];
const expected=['--pv-font','--pv-page','--pv-text','--pv-surface','--pv-brand','--pv-muted','--pv-line','--pv-gutter','--pv-radius','--pv-control-radius','--pv-section-gap'];
test('canonical stylesheet: scoped tokens and no external imports or important overrides',()=>{
 const tokens=new Set();tree.walkDecls(d=>{if(d.prop.startsWith('--pv-'))tokens.add(d.prop);assert.equal(Boolean(d.important),false,'no !important');});
 for(const token of expected)assert.ok(tokens.has(token),token);
 tree.walkAtRules('import',()=>assert.fail('No runtime imports'));
 assert.ok(!/url\s*\(/i.test(css),'No external resource dependency');
});
function walk(n,out=[]){out.push(n);for(const c of n.childNodes||[])walk(c,out);return out;}
for(const a of activities)test('inline design '+a.id,()=>{
 const h=fs.readFileSync(a.path,'utf8'),nodes=walk(parse(h)),styles=nodes.filter(n=>n.tagName==='style');
 const shared=styles.filter(n=>n.attrs.some(a=>a.name==='data-activity-design'&&a.value==='1'));
 assert.equal(shared.length,1);assert.equal(styles.at(-1),shared[0]);assert.equal(shared[0].parentNode.tagName,'head');
 assert.equal(shared[0].childNodes.map(n=>n.value||'').join(''),'\n'+css);
 assert.ok(styles.length>=2,'specialized local styles retained');
 for(const local of styles.filter(n=>n!==shared[0]))assert.ok(!/--pv-[\w-]+\s*:/.test(local.childNodes.map(n=>n.value||'').join('')),'reserved namespace');
 report.push({id:a.id,localStyles:styles.length-1,inlineDesign:true});
});
test.after(()=>save('design-system.json',{version:1,activities:report}));
