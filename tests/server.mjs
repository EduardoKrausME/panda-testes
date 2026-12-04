import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {activities,root} from './common.mjs';
const dirs=new Set(activities.map(a=>a.path.split('/')[0]));
const mime={'.html':'text/html; charset=utf-8','.json':'application/json; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ogg':'audio/ogg','.mp3':'audio/mpeg','.txt':'text/plain; charset=utf-8'};
http.createServer((req,res)=>{
 try{
 const u=new URL(req.url,'http://127.0.0.1');let rel=decodeURIComponent(u.pathname).replace(/^\/+/,'');
 if(rel==='__embed-test'){const t=u.searchParams.get('path');if(!activities.some(a=>a.path===t)){res.writeHead(400).end();return;}res.setHeader('Content-Type',mime['.html']);res.end('<!doctype html><html lang="pt-BR"><title>Iframe test</title><iframe title="Activity" src="/'+t+'" style="width:100%;height:800px;border:0" allow="fullscreen; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></html>');return;}
 if(!rel||rel.endsWith('/'))rel+='index.html';
 const p=path.resolve(root,rel);
 if(!p.startsWith(root+path.sep)||!(rel==='index.html'||rel==='catalog.json'||dirs.has(rel.split('/')[0])||rel.startsWith('assets/'))||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404).end('Not found');return;}
 res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');fs.createReadStream(p).pipe(res);
 }catch{res.writeHead(400).end('Bad request');}
}).listen(4173,'127.0.0.1');
