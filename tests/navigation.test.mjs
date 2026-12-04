import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse} from 'parse5';
import postcss from 'postcss';
import {activities,catalog,target,save} from './common.mjs';
import {navigation,validateCatalog} from './navigation-transform.mjs';
const css=fs.readFileSync('assets/collection-navigation.css','utf8');
function walk(n,out=[]){out.push(n);for(const c of n.childNodes||[])walk(c,out);return out;}
const attr=(n,k)=>n.attrs?.find(a=>a.name===k)?.value;
const report=[];
test('catalog order and all 30 entry links',()=>{
 validateCatalog(catalog);postcss.parse(css);
 const nodes=walk(parse(fs.readFileSync('index.html','utf8')));
 const paths=nodes.filter(n=>n.tagName==='a').map(n=>attr(n,'href')).filter(Boolean).map(v=>target(v,'index.html')?.rel).filter(v=>activities.some(a=>a.path===v));
 assert.deepEqual(paths,activities.map(a=>a.path));
});
for(const a of activities)test('collection navigation '+a.id,()=>{
 const h=fs.readFileSync(a.path,'utf8'),nodes=walk(parse(h));
 const navs=nodes.filter(n=>attr(n,'data-collection-nav')==='1'),styles=nodes.filter(n=>attr(n,'data-collection-design')==='1');
 assert.equal(navs.length,1);assert.equal(navs[0].tagName,'nav');assert.equal(attr(navs[0],'aria-label'),'Navegação da coleção');assert.equal(styles.length,1);
 assert.equal(styles[0].childNodes.map(c=>c.value||'').join(''),'\n'+css);
 const nav=navs[0],generated=navigation(a,catalog,attr(nav,'data-activity-closing')==='true');
 assert.equal(h.match(/<nav\b(?=[^>]*data-collection-nav="1")[^>]*>[\s\S]*?<\/nav>/g)?.[0],generated);
 const closing=nodes.filter(n=>attr(n,'data-activity-closing')==='true');assert.equal(closing.length,1);assert.ok(walk(closing[0]).includes(nav));
 const expected={catalog:'index.html',...(a.id>1?{previous:activities[a.id-2].path}:{}),...(a.next?{next:activities[a.id].path}:{finish:'index.html'})};
 const links=walk(nav).filter(n=>n.tagName==='a');assert.equal(links.length,Object.keys(expected).length);
 for(const l of links){const role=attr(l,'data-collection-link'),v=attr(l,'href');assert.ok(Object.hasOwn(expected,role));assert.equal(attr(l,'target'),'_self');assert.equal(target(v,a.path).rel,expected[role]);assert.ok(fs.existsSync(expected[role]));}
 assert.equal(new Set(links.map(n=>attr(n,'data-collection-link'))).size,links.length);
 const positions=walk(nav).filter(n=>attr(n,'data-collection-position')!==undefined);assert.equal(positions.length,1);assert.equal(attr(positions[0],'data-collection-position'),String(a.id));
 assert.equal(nav.childNodes.filter(n=>n.tagName==='script').length,0);
 report.push({id:a.id,links:expected});
});
test.after(()=>save('navigation.json',{version:1,activities:report,totalLinks:report.reduce((n,r)=>n+Object.keys(r.links).length,0)}));
