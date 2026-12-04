import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {parse} from 'parse5';
import {activities,allowed,save} from './common.mjs';
const inventory=JSON.parse(fs.readFileSync('tests/player-inventory.json','utf8')),css=fs.readFileSync('assets/panda-player.css','utf8'),js=fs.readFileSync('assets/panda-player.js','utf8');
const permissions='accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen';
const marker='/*__PANDA_ACTIVITY_VIDEOS__*/{}';
const source=a=>js.replace(marker,()=>JSON.stringify(Object.fromEntries((a.videos||[a.video]).map(v=>[v,inventory[v]]))));
function walk(n,out=[]){out.push(n);for(const c of n.childNodes||[])walk(c,out);return out;}
const attrs=n=>Object.fromEntries((n.attrs||[]).map(a=>[a.name,a.value]));
const raw=n=>n.childNodes.map(c=>c.value||'').join('');
const report=[];
test('ten verified embeds and exact catalog inventory',()=>{
 assert.deepEqual(Object.keys(inventory).sort(),[...allowed].sort());
 assert.equal(allowed.size,10);
 for(const [url,v] of Object.entries(inventory)){assert.equal(new URL(url).searchParams.get('v'),v.external);assert.match(v.title,/^Panda Videos, /);}
 assert.equal(js.split(marker).length,2);
 assert.ok(!/@import|url\s*\(/i.test(css));
});
for(const a of activities)test('player contract '+a.id,()=>{
 const h=fs.readFileSync(a.path,'utf8'),nodes=walk(parse(h));
 const styles=nodes.filter(n=>n.tagName==='style'&&attrs(n)['data-panda-design']==='1'),scripts=nodes.filter(n=>n.tagName==='script'&&attrs(n)['data-panda-runtime']==='1');
 assert.equal(styles.length,1);assert.equal(scripts.length,1);
 assert.equal(raw(styles[0]),'\n'+css);assert.equal(raw(scripts[0]),'\n'+source(a));
 new vm.Script(raw(scripts[0]));assert.equal(scripts[0].parentNode.tagName,'body');assert.equal(styles[0].parentNode.tagName,'head');
 for(const n of nodes){const at=attrs(n);for(const key of ['data-panda-controls','data-panda-status','data-panda-retry','data-panda-open'])assert.ok(!(key in at));if(n.tagName==='a')assert.ok(!Object.hasOwn(inventory,at.href||''),'External player link');}
 assert.ok(!/Recarregar vídeo|Abrir vídeo separadamente|O player informou que o vídeo pode ser reproduzido/.test(h));
 const frames=nodes.filter(n=>n.tagName==='iframe'),expected=a.videos||[a.video];
 assert.equal(frames.length,[20,29].includes(a.id)?0:[18,19].includes(a.id)?2:1);
 for(const f of frames){const at=attrs(f);assert.equal(at['data-panda-player'],'1');assert.equal(at.width,'960');assert.equal(at.height,'540');assert.equal(at.loading,'lazy');assert.equal(at.allow,permissions);assert.ok('allowfullscreen' in at);assert.equal(at.referrerpolicy,'strict-origin-when-cross-origin');if(at.src){assert.ok(expected.includes(at.src));assert.equal(at.title,inventory[at.src].title);}else assert.equal(a.id,30);}
 report.push({id:a.id,staticPlayers:frames.length,declaredVideos:expected.length});
});
test.after(()=>save('player-contract.json',{version:1,activities:report}));
