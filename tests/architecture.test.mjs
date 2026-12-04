import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse} from 'parse5';
import {activities,save} from './common.mjs';
const attr=(n,k)=>n.attrs?.find(a=>a.name===k)?.value;
function walk(n,out=[]){out.push(n);for(const c of n.childNodes||[])walk(c,out);return out;}
const report=[];
for(const a of activities)test('architecture '+a.id+' — '+a.title,()=>{
 const source=fs.readFileSync(a.path,'utf8'),doc=parse(source,{sourceCodeLocationInfo:true}),nodes=walk(doc);
 const one=(pred,label)=>{const found=nodes.filter(pred);assert.equal(found.length,1,label);return found[0];};
 const byTag=t=>nodes.filter(n=>n.tagName===t);
 const byRegion=r=>one(n=>attr(n,'data-activity-region')===r,r);
 const body=one(n=>n.tagName==='body','body'),head=one(n=>n.tagName==='head','head');
 assert.equal(attr(body,'data-activity-id'),String(a.id));assert.equal(attr(body,'data-activity-schema'),'1');
 assert.equal(attr(one(n=>n.tagName==='html','html'),'lang'),'pt-BR');
 assert.ok(doc.childNodes.some(n=>n.nodeName==='#documentType'&&n.name==='html'));
 const description=one(n=>n.tagName==='meta'&&attr(n,'name')==='description','description');
 assert.equal(description.parentNode,head);assert.ok(attr(description,'content').trim().length>10);
 const main=byRegion('main'),hasHero=a.id>=21&&a.id!==29;
 assert.equal(main.tagName,'main');assert.equal(byTag('main').length,1);assert.equal(byTag('header').length,0);
 assert.equal(byTag('h1').length,hasHero?1:0);
 const intros=nodes.filter(n=>attr(n,'data-activity-intro')==='true');assert.equal(intros.length,hasHero?1:0);
 if(hasHero){const intro=intros[0],title=byTag('h1')[0];assert.equal(intro.tagName,'section');assert.equal(attr(intro,'data-activity-region'),'intro');assert.equal(attr(title,'id'),'activity-title');assert.equal(attr(main,'aria-labelledby'),'activity-title');assert.ok(walk(intro).includes(title));}
 else{assert.ok(attr(main,'aria-label')?.trim());assert.equal(attr(main,'aria-labelledby'),undefined);}
 const sections=nodes.filter(n=>attr(n,'data-activity-region')==='section');
 assert.ok(sections.length>0);assert.equal(sections.length,byTag('section').length-(hasHero?1:0));
 const ids=nodes.map(n=>attr(n,'id')).filter(Boolean);assert.equal(ids.length,new Set(ids).size,'duplicate ids');
 for(const [i,s] of sections.entries()){
  assert.equal(s.tagName,'section');assert.ok(walk(main).includes(s));
  assert.equal(attr(s,'data-activity-section'),String(i+1).padStart(2,'0'));
  const heading=walk(s).find(n=>n.tagName==='h2');assert.ok(heading);
  assert.equal(attr(s,'aria-labelledby'),attr(heading,'id'));assert.ok(attr(heading,'id'));
 }
 const media=sections.filter(s=>attr(s,'data-activity-media')==='true');assert.ok(media.length>0);
 for(const s of media)assert.ok(walk(s).some(n=>n.tagName==='iframe'||['player','players'].includes(attr(n,'id'))),'media section must contain player or mount');
 for(const f of byTag('iframe'))assert.ok(media.some(s=>walk(s).includes(f)));
 const closings=nodes.filter(n=>attr(n,'data-activity-closing')==='true');assert.ok(closings.length<=1);const closing=closings[0];if(closing)assert.equal(closing.tagName,'footer');
 for(const n of byTag('nav'))assert.equal(attr(n,'data-activity-region'),'navigation');
 for(const n of byTag('footer'))assert.equal(attr(n,'data-activity-region'),'footer');
 const scripts=byTag('script'),styles=byTag('style');
 assert.ok(scripts.length&&styles.length);
 for(const n of scripts){assert.equal(n.parentNode,body);assert.ok(!attr(n,'src'));assert.ok(n.sourceCodeLocation.startOffset>=main.sourceCodeLocation.endOffset);}
 for(const n of styles)assert.equal(n.parentNode,head);
 report.push({id:a.id,sections:sections.length,media:media.length,closing:closing?.tagName??null,scripts:scripts.length,styles:styles.length});
});
test.after(()=>save('architecture.json',{schema:1,activities:report}));
