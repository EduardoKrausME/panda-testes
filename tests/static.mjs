import fs from 'node:fs';
import vm from 'node:vm';
import {parse} from 'parse5';
import postcss from 'postcss';
import {activities,catalog,allowed,target,save,strict} from './common.mjs';
const reports=[],catalogErrors=[];
const attr=n=>Object.fromEntries((n.attrs||[]).map(a=>[a.prefix?a.prefix+':'+a.name:a.name,a.value]));
function walk(n,out=[]){out.push(n);for(const c of n.childNodes||[])walk(c,out);if(n.content)walk(n.content,out);return out;}
const content=n=>(n.childNodes||[]).map(c=>c.value||'').join('');
const docs=new Map();
function read(p){if(!docs.has(p)){const errors=[],html=fs.readFileSync(p,'utf8'),nodes=walk(parse(html,{onParseError:e=>errors.push(e.code+' at '+e.startLine+':'+e.startCol)}));docs.set(p,{html,nodes,errors,ids:new Set(nodes.map(n=>attr(n).id).filter(Boolean))});}return docs.get(p);}
const check=(ok,msg)=>{if(!ok)catalogErrors.push(msg);};
check(catalog.planned===30&&activities.length===30,'Expected 30 activities');
check(activities.map(a=>a.id).join(',')===Array.from({length:30},(_,i)=>i+1).join(','),'Invalid IDs/order');
check(new Set(activities.map(a=>a.path)).size===30,'Duplicate catalog paths');
check(allowed.size===10,'Expected 10 verified Panda URLs');
const dirs=fs.readdirSync('.',{withFileTypes:true}).filter(e=>e.isDirectory()&&/^\d{2}-/.test(e.name)).map(e=>e.name+'/index.html');
check(dirs.length===30&&dirs.every(p=>activities.some(a=>a.path===p)),'Catalog differs from activity directories');
const home=read('index.html'),homeLinks=home.nodes.filter(n=>n.tagName==='a').map(n=>attr(n).href).filter(Boolean);
for(const a of activities){
 const r={id:a.id,path:a.path,errors:[],findings:[],external:[],counts:{}};reports.push(r);
 const error=m=>r.errors.push(m),finding=m=>r.findings.push(m);
 check(a.next===(a.id===30?null:a.id+1),'Invalid next: '+a.id);
 check(/^\d{2}-[a-z0-9-]+\/index\.html$/.test(a.path)&&a.path.startsWith(String(a.id).padStart(2,'0')+'-'),'Invalid activity path: '+a.path);
 if(!fs.existsSync(a.path)){error('Missing file');continue;}
 if(!homeLinks.some(v=>target(v,'index.html')?.rel===a.path))error('Missing index link');
 const {html,nodes,errors,ids}=read(a.path);
 if(nodes.some(n=>n.tagName==='header'&&attr(n)['data-activity-region']==='header'))error('Standalone activity header must be absent');
 if(nodes.some(n=>n.tagName==='footer'||attr(n)['data-activity-closing']==='true'))error('Standalone activity footer must be absent');
 // Editorial standard for learner-facing text, including inline data and scripts.
 const typographic=/[\u2013\u2014\u2018\u2019\u201c\u201d]|&(?:mdash|ndash|ldquo|rdquo|lsquo|rsquo);|&#(?:0*821[1267]|0*822[01]|x0*201[3489cd]);/gi;
 for(const m of html.matchAll(typographic))error('Forbidden typographic punctuation at source offset '+m.index);
 const plain=n=>n.nodeName==='#text'?(n.value||''):(n.childNodes||[]).map(plain).join('');
 for(const n of nodes){
  if(/^(?:h[1-6]|title)$/.test(n.tagName||'')&&plain(n).includes(':'))error('Colon in heading: '+plain(n));
 }
 for(const n of nodes.filter(n=>n.tagName==='script')){
  for(const m of content(n).matchAll(/(?:["']?(?:title|heading|phase|event|q|question|name|prompt)["']?)\s*:\s*(["'])((?:(?!\1)[^\\]|\\.)*?)\1/g)){
   if(m[2].includes(':'))error('Colon in dynamic title/question: '+m[2]);
  }
 }

 r.findings.push(...errors.map(m=>'HTML parser: '+m));
 const counts=new Map();
 for(const n of nodes){const id=attr(n).id;if(id)counts.set(id,(counts.get(id)||0)+1);}
 for(const [id,n] of counts)if(n>1)error('Duplicate ID: '+id);
 if(!nodes.some(n=>n.tagName==='html'&&attr(n).lang))error('Missing HTML lang');
 if(!nodes.some(n=>n.tagName==='meta'&&attr(n).name==='viewport'))error('Missing viewport');
 if(!nodes.some(n=>n.tagName==='title'&&content(n).trim()))error('Missing title');
 const scripts=nodes.filter(n=>n.tagName==='script'&&!attr(n).src),styles=nodes.filter(n=>n.tagName==='style'),svgs=nodes.filter(n=>n.tagName==='svg');
 r.counts={scripts:scripts.length,styles:styles.length,staticSvg:svgs.length};
 if(!scripts.length||!styles.length)error('Missing inline script or style');
 for(const n of scripts)try{new vm.Script(content(n),{filename:a.path});}catch(e){error('JS syntax: '+e.message);}
 for(const n of styles)try{postcss.parse(content(n),{from:a.path});}catch(e){error('CSS syntax: '+e.message);}
 for(const n of svgs){const at=attr(n);if(!at.viewBox)finding('SVG missing viewBox');else{const v=at.viewBox.trim().split(/[ ,]+/).map(Number);if(v.length!==4||v.some(x=>!Number.isFinite(x))||v[2]<=0||v[3]<=0)error('Invalid SVG viewBox: '+at.viewBox);}if(!at['aria-label']&&!at['aria-labelledby']&&at['aria-hidden']!=='true')finding('SVG without accessible name/hidden declaration');}
 for(const n of nodes){
  const at=attr(n);
  if(n.tagName==='iframe'&&!at.title)error('Iframe without title');
  for(const k of ['aria-labelledby','aria-describedby','aria-controls','for'])if(at[k])for(const id of at[k].split(/\s+/))if(!ids.has(id))finding('Unresolved static '+k+': '+id);
  for(const [k,v] of Object.entries(at)){
   for(const m of v.matchAll(/url\(\s*#([^\s)]+)\s*\)/g))if(!ids.has(m[1]))finding('Unresolved static SVG/CSS reference: '+m[1]);
   if(!['href','src','xlink:href','poster'].includes(k)||!v||/^(data:|blob:|mailto:|tel:|javascript:)/i.test(v))continue;
   if(/^https?:/i.test(v)){r.external.push(v);continue;}
   try{const t=target(v,a.path);if(!t)continue;if(!fs.existsSync(t.rel))error('Broken local link: '+v);else if(t.hash&&t.rel.endsWith('.html')&&!read(t.rel).ids.has(t.hash))finding('Unresolved static fragment: '+v);}catch(e){error('Invalid link '+v+': '+e.message);}
  }
 }
 const declared=a.videos||[a.video];
 if(!declared.includes(a.video)||new Set(declared).size!==declared.length)error('Invalid video declarations');
 const present=[...allowed].filter(v=>html.includes(new URL(v).searchParams.get('v')));
 for(const v of declared){if(!allowed.has(v))error('Unknown Panda video: '+v);if(!present.includes(v))error('Declared video absent: '+v);}
 for(const v of present)if(!declared.includes(v))error('Undeclared Panda video: '+v);
 r.counts.videos=present.length;
 if(nodes.some(n=>attr(n)['data-collection-nav']||attr(n)['data-collection-position']||attr(n)['data-collection-link']||attr(n)['data-collection-design']))error('Collection chrome must not appear in standalone activities');
 r.external=[...new Set(r.external)];
}
save('static.json',{catalogErrors,homeFindings:home.errors,reports});
for(const r of reports){console.log(r.id+' '+r.path+': '+r.errors.length+' errors, '+r.findings.length+' findings');for(const m of r.errors)console.error(m);}
for(const m of catalogErrors)console.error(m);
if(catalogErrors.length||reports.some(r=>r.errors.length||(strict&&r.findings.length))||(strict&&home.errors.length))process.exitCode=1;
