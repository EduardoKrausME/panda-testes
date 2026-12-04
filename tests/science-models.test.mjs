import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {activities} from './common.mjs';
function load(id,start,end,expr){
 const html=fs.readFileSync(activities[id-1].path,'utf8'),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const a=script.indexOf(start),b=script.indexOf(end,a);
 assert.ok(a>=0&&b>a,'model boundaries '+id);
 return vm.runInNewContext(script.slice(a,b)+'\n;('+expr+')');
}
function approx(a,b,tol=1e-8){assert.ok(Math.abs(a-b)<=tol, a+' != '+b);}
const bases='UCAG',aa='FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG',three={F:'Phe',L:'Leu',S:'Ser',Y:'Tyr','*':'STOP',C:'Cys',W:'Trp',P:'Pro',H:'His',Q:'Gln',R:'Arg',I:'Ile',M:'Met',T:'Thr',N:'Asn',K:'Lys',V:'Val',A:'Ala',D:'Asp',E:'Glu',G:'Gly'};
test('01 and 03: all 64 codons independently compared to NCBI table 1',()=>{
 const m1=load(1,'const groups=','const $=id','{code,complement,translate,cases}'),m3=load(3,'const bases=','const questions=','{code,translate}');
 let i=0;for(const x of bases)for(const y of bases)for(const z of bases){const c=x+y+z;assert.equal(m1.code[c],three[aa[i]]);assert.equal(m3.code[c],three[aa[i++]]);}
 assert.equal(Object.keys(m1.code).length,64);assert.equal(Object.keys(m3.code).length,64);
 for(const c of m1.cases){const rna=m1.complement(c.exons.join(''));assert.equal(rna.slice(0,3),'AUG');assert.equal(m1.code[rna.slice(-3)],'STOP');assert.equal(m1.translate(rna).join(', '),c.name.split(' · ')[1]);}
 assert.equal(m3.translate('AUGGCUUAA').chain.join(','),'Met,Ala');assert.equal(m3.translate('AUGGCUUAA').stop,'UAA');assert.equal(m3.translate('XYZ'),null);
});
test('09: arbitrary nitrogen indices bounded, limiting energy and crop distinctions',()=>{
 const {model}=load(9,'function model(','function assess(','{model}');
 for(const crop of ['soy','corn'])for(const inoc of [false,true])for(const water of [0,35,65,100])for(const light of [0,50,100])for(const mineral of [0,50,100]){
 const p={crop,inoc,water,light,mineral},r=model(p);
 for(const k of ['fix','soil','n','growth','energy'])assert.ok(r[k]>=0&&r[k]<=100);
 assert.ok(r.growth<=r.n&&r.growth<=r.energy);if(crop==='corn')assert.equal(r.nodules,0);if(light===0){assert.equal(r.fix,0);assert.equal(r.growth,0);}
 assert.ok(model({...p,mineral:100}).fix<=model({...p,mineral:0}).fix);
 }
});
test('10: farm accounting and bounded hypothetical scores across four climates',()=>{
 const {simulate,seasons,initial,advance}=load(10,'const seasons=','const $=id','{simulate,seasons,initial,advance}');
 for(const season of seasons)for(const crop of ['soy','corn'])for(const inoc of [false,true])for(const cover of [false,true])for(let n=0;n<=4;n++){
 const d={crop,inoc,cover,n},r=simulate(initial,d,season);
 assert.equal(r.cost,(crop==='soy'?390:440)+(inoc?35:0)+(cover?75:0)+65*n);
 assert.equal(r.revenue,Math.round(r.harvest*season[crop]));assert.equal(r.profit,r.revenue-r.cost);assert.equal(r.cash,initial.cash+r.profit);
 assert.ok(r.harvest>=0&&r.harvest<=(crop==='soy'?11:17));for(const k of ['soil','risk','score','available'])assert.ok(r[k]>=0&&r[k]<=100);
 assert.equal(advance({...initial,cash:0},d,season),null);
 }
});
test('13: FFT on synthetic sinusoid and silence, relative power not SPL',()=>{
 const {fftPower,framePower,dbRelative}=load(13,'function fftPower(','const $=id','{fftPower,framePower,dbRelative}');
 const n=1024,sr=8192,k=128,x=Array.from({length:n},(_,i)=>Math.sin(2*Math.PI*k*i/n)),p=fftPower(x);
 assert.equal(p.indexOf(Math.max(...p)),k);approx(p[k],0.25);approx(k*sr/n,1024);
 const w=framePower(x,0,n);assert.equal(w.indexOf(Math.max(...w)),k);
 assert.equal(dbRelative(0,0),-65);assert.equal(dbRelative(0,1),-65);approx(dbRelative(.01,1),-20);approx(dbRelative(1,1),0);
});
test('15: normalized ACE activity is not a dose response',()=>{
 const {model}=load(15,'function model(','function isOrder(','{model}');for(const a of [0,35,100]){const r=model(a);approx(r.conversion,a/100);approx(r.degradation,a/100);approx(r.remaining,1-a/100);}assert.throws(()=>model(-1));assert.throws(()=>model(101));
});
test('16: Poiseuille identity, pressure/flow modes and relative velocity',()=>{
 const {solve}=load(16,'function solve(','function matches(','{solve}');
 for(const d of [.5,.8,1,1.2,1.5])for(const mu of [.75,1,1.5])for(const L of [.75,1,1.5])for(const drive of [.5,1,1.5])for(const mode of ['flow','pressure']){
 const r=solve(d,mu,L,mode,drive);approx(r.R,mu*L/d**4);approx(r.P,r.Q*r.R);approx(r.V,r.Q/d**2);approx(mode==='flow'?r.Q:r.P,drive);
 }
 approx(solve(.5,1,1,'flow',1).R,16);approx(solve(1.2,1,1,'pressure',1).Q,1.2**4);assert.throws(()=>solve(0,1,1,'flow',1));
});
test('23: all 9261 slider configurations, conservation and comparable totals',()=>{
 const {simulate}=load(23,'function simulate(','const el=id','{simulate}');
 const b=simulate({protection:25,care:35,surveillance:15});
 for(let protection=0;protection<=100;protection+=5)for(let care=0;care<=100;care+=5)for(let surveillance=0;surveillance<=100;surveillance+=5){
 const rows=simulate({protection,care,surveillance});assert.equal(rows.length,25);
 for(const [i,r] of rows.entries()){assert.equal(r.t,i);for(const k of ['s','y','a','r','v','c'])assert.ok(Number.isFinite(r[k])&&r[k]>=-1e-8);approx(r.s+r.y+r.a+r.r,1000);approx(r.c,970-r.s);assert.ok(r.v<=1+1e-8&&r.c<=970+1e-8);if(i){assert.ok(r.c>=rows[i-1].c-1e-8&&r.s<=rows[i-1].s+1e-8);}if(protection===100)approx(r.c,0);}
 }
 assert.throws(()=>simulate({protection:-1,care:35,surveillance:15}));assert.throws(()=>simulate({protection:NaN,care:35,surveillance:15}));
 const {humanSeries,cumulativeSeries}=load(23,'function humanSeries(','function inspect(','{humanSeries,cumulativeSeries}');
 const h=humanSeries(b,b),c=cumulativeSeries(b,b);assert.equal(h.length,4);assert.equal(c.length,2);
 for(let i=0;i<25;i++){approx(h[0].data[i]+h[1].data[i],h[2].data[i]);approx(h[2].data[i],h[3].data[i]);approx(c[0].data[i],c[1].data[i]);}
});
test('25: proportions from the actual case data',()=>{
 const {cases}=load(25,'const cases=','const el=id','{cases}');
 const rates=cases.find(c=>c.evidence.join(' ').includes('200')&&c.evidence.join(' ').includes('100'));assert.ok(rates);
 const evidence=rates.evidence.join(' ');assert.ok(evidence.includes('40')&&evidence.includes('20'));approx(40/200,20/100);
});
test('26: enumerate feasible hospital decisions and verify theoretical ceiling',()=>{
 const {rooms,maxScores,initial,decide,quality}=load(26,'const rooms=','const el=id','{rooms,maxScores,initial,decide,quality}');
 let best=0,count=0;function visit(s){if(s.round===rooms.length){count++;best=Math.max(best,quality(s.scores,maxScores));assert.ok(s.budget>=0);return;}for(let i=0;i<3;i++){const n=decide(s,i,rooms);if(n)visit(n);}}visit(initial());assert.equal(count,435);assert.equal(best,69);
});
