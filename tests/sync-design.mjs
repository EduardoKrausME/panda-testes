import fs from 'node:fs';
import {activities} from './common.mjs';
import {transform} from './design-transform.mjs';
const css=fs.readFileSync('assets/design-system.css','utf8');
const marker='<style data-activity-design="1">\n'+css+'</style>';
const re=/<style data-activity-design="1">[\s\S]*?<\/style>/g;
const write=process.argv.includes('--write');
let mismatch=0;
for(const a of activities){
 const before=fs.readFileSync(a.path,'utf8'),blocks=before.match(re)||[];
 if(blocks.length>1)throw Error('Duplicate design system: '+a.path);
 if(blocks.length===1&&blocks[0]===marker)continue;
 mismatch++;
 if(write){const after=blocks.length?before.replace(re,()=>marker):transform(before,a.id,css);fs.writeFileSync(a.path,after);}
 else console.error('Design system out of sync: '+a.path);
}
console.log((write?'Updated ':'Out of sync: ')+mismatch+' / '+activities.length);
if(mismatch&&!write)process.exitCode=1;
