import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse} from 'parse5';
import {activities,catalog,target,save} from './common.mjs';
import {stripCollectionChrome,validateCatalog} from './navigation-transform.mjs';
function walk(n,out=[]){out.push(n);for(const c of n.childNodes||[])walk(c,out);return out;}
const attr=(n,k)=>n.attrs?.find(a=>a.name===k)?.value;
const plain=n=>n.nodeName==='#text'?(n.value||''):(n.childNodes||[]).map(plain).join('');
const report=[];
test('catalog order and all 30 entry links',()=>{
 validateCatalog(catalog);
 const nodes=walk(parse(fs.readFileSync('index.html','utf8')));
 const paths=nodes.filter(n=>n.tagName==='a').map(n=>attr(n,'href')).filter(Boolean).map(v=>target(v,'index.html')?.rel).filter(v=>activities.some(a=>a.path===v));
 assert.deepEqual(paths,activities.map(a=>a.path));
});
for(const a of activities)test('standalone activity '+a.id,()=>{
 const h=fs.readFileSync(a.path,'utf8'),nodes=walk(parse(h));
 for(const k of ['data-collection-nav','data-collection-design','data-collection-position','data-collection-link'])assert.ok(!nodes.some(n=>attr(n,k)!==undefined),k);
 assert.equal(stripCollectionChrome(h,a),h);
 const headers=nodes.filter(n=>n.tagName==='header');
 for(const header of headers){assert.ok(walk(header).some(n=>n.tagName==='h1'));assert.ok(!/atividade\s+\d+/i.test(plain(header)));}
 const footers=nodes.filter(n=>n.tagName==='footer');
 for(const f of footers){assert.ok(plain(f).trim());assert.ok(!walk(f).some(n=>n.tagName==='button'||n.tagName==='nav'));assert.ok(!/Atividade\s+\d+\s+de\s+30/i.test(plain(f)));}
 assert.equal(nodes.filter(n=>n.tagName==='h1').length,1);
 report.push({id:a.id,standalone:true,header:headers.length,footer:footers.length});
});
test.after(()=>save('navigation.json',{version:2,activities:report}));
