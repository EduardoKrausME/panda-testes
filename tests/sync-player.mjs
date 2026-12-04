import fs from 'node:fs';
import {activities} from './common.mjs';
const inventory=JSON.parse(fs.readFileSync('tests/player-inventory.json','utf8')),css=fs.readFileSync('assets/panda-player.css','utf8'),js=fs.readFileSync('assets/panda-player.js','utf8');
const marker='/*__PANDA_ACTIVITY_VIDEOS__*/{}';
for(const a of activities){
 const before=fs.readFileSync(a.path,'utf8'),sr=/<style data-panda-design="1">[\s\S]*?<\/style>/g,jr=/<script data-panda-runtime="1">[\s\S]*?<\/script>/g;
 if((before.match(sr)||[]).length!==1||(before.match(jr)||[]).length!==1)throw Error('Player contract missing or duplicated: '+a.path);
 const scoped=Object.fromEntries((a.videos||[a.video]).map(v=>{if(!inventory[v])throw Error('Unverified video: '+v);return [v,inventory[v]];}));
 const after=before.replace(sr,()=>'<style data-panda-design="1">\n'+css+'</style>').replace(jr,()=>'<script data-panda-runtime="1">\n'+js.replace(marker,()=>JSON.stringify(scoped))+'</script>');
 if(before!==after)fs.writeFileSync(a.path,after);
}
