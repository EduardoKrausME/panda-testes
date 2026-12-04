import fs from 'node:fs';
import {activities} from './common.mjs';
const css=fs.readFileSync('assets/responsive.css','utf8'),re=/<style data-responsive-design="1">[\s\S]*?<\/style>/g;
for(const a of activities){const h=fs.readFileSync(a.path,'utf8');if((h.match(re)||[]).length!==1)throw Error('Missing responsive layer '+a.path);const next=h.replace(re,()=>'<style data-responsive-design="1">\n'+css+'</style>');if(next!==h)fs.writeFileSync(a.path,next);}
