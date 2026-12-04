import fs from 'node:fs';
import {activities,allowed,save} from './common.mjs';
const urls=new Set(allowed);
for(const a of activities){const html=fs.readFileSync(a.path,'utf8');for(const m of html.matchAll(/https:\/\/upload\.wikimedia\.org\/[^"'<>\s\\]+/g))urls.add(m[0].replaceAll('&amp;','&'));}
const results=await Promise.all([...urls].map(async url=>{
 try{const r=await fetch(url,{redirect:'follow',headers:{'User-Agent':'panda-testes-ci/1.0','Range':'bytes=0-1023'},signal:AbortSignal.timeout(15000)});const result={url,status:r.status,contentType:r.headers.get('content-type'),classification:r.ok?'http-reachable-not-playback-verified':[401,403,429].includes(r.status)?'external-access-restricted':'external-http-error'};await r.body?.cancel();return result;}
 catch(e){return {url,classification:'external-network-unavailable',error:String(e)};}
}));
save('external.json',results);for(const r of results)console.log(r.classification+' '+r.url);
