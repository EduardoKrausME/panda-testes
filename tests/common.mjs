import fs from 'node:fs';
import path from 'node:path';
export const root=process.cwd(),base='http://127.0.0.1:4173';
export const catalog=JSON.parse(fs.readFileSync('catalog.json','utf8'));
export const activities=catalog.activities;
export const allowed=new Set(JSON.parse(fs.readFileSync('tests/video-inventory.json','utf8')).videos.map(v=>v.url));
export const strict=process.env.STRICT_AUDIT==='1';
export function target(value,from){
 const u=new URL(value,base+'/'+from);
 if(u.origin!==base)return null;
 let rel=decodeURIComponent(u.pathname).replace(/^\/+/,'');
 if(!rel||rel.endsWith('/'))rel+='index.html';
 const full=path.resolve(root,rel);
 if(!full.startsWith(root+path.sep))throw Error('Invalid path: '+value);
 if(fs.existsSync(full)&&fs.statSync(full).isDirectory())rel=path.join(rel,'index.html');
 return {rel,hash:decodeURIComponent(u.hash.slice(1))};
}
export function save(name,data){fs.mkdirSync('audit-results',{recursive:true});fs.writeFileSync('audit-results/'+name,JSON.stringify(data,null,2)+'\n');}
