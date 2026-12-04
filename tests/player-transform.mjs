export function transform(h,a,css,js,inventory){
 const original=h;
 if(h.includes('data-panda-runtime="1"')||!h.includes('data-activity-schema="1"'))throw Error('unexpected player contract '+a.id);
 const permission='accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen';
 let count=0;
 h=h.replace(/<iframe\b[^>]*>/g,tag=>{
  const src=tag.match(/\bsrc="([^"]+)"/)?.[1],video=src?inventory[src]:null;
  if(!video&&a.id!==30)throw Error('unknown static iframe '+a.id);
  if(!video&&!tag.includes('id="player"'))throw Error('unknown mount');
  count++;
  const clean=tag.replace(/\s(?:title|allow|loading|referrerpolicy|width|height)="[^"]*"/gi,'').replace(/\sallowfullscreen(?:="[^"]*")?/gi,'');
  return clean.slice(0,-1)+' data-panda-player="1" title="'+(video?.title||'Vídeo científico no Panda Videos')+'" width="960" height="540" loading="lazy" allow="'+permission+'" allowfullscreen referrerpolicy="strict-origin-when-cross-origin">';
 });
 h=h.replace(/<div class="(video|player)">(?=<iframe\b[^>]*data-panda-player="1")/g,'<div class="$1" data-panda-shell="1">');
 if(a.id===20||a.id===29){
  const before="f.src=url;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.loading='lazy';";
  const after="f.dataset.pandaPlayer='1';f.width='960';f.height='540';f.allow='"+permission+"';f.allowFullscreen=true;f.loading='lazy';f.referrerPolicy='strict-origin-when-cross-origin';f.src=url;";
  if(!h.includes(before))throw Error('dynamic mount changed '+a.id);
  h=h.replace(before,after);
 }else if(count!==(a.id===18||a.id===19?2:1))throw Error('static count '+a.id);
 h=h.replace('<style data-activity-design="1">','<style data-panda-design="1">\n'+css+'</style><style data-activity-design="1">');
 const scoped=Object.fromEntries((a.videos||[a.video]).map(url=>[url,inventory[url]]));
 js=js.replace('/*__PANDA_ACTIVITY_VIDEOS__*/{}',()=>JSON.stringify(scoped));
 h=h.replace('</body>','<script data-panda-runtime="1">\n'+js+'</script></body>');
 for(const re of [/<svg\b[^>]*>[\s\S]*?<\/svg>/g,/<style(?: data-activity-design="1")?>[\s\S]*?<\/style>/g])if(JSON.stringify(original.match(re))!==JSON.stringify(h.match(re)))throw Error('protected block '+a.id);
 for(const v of a.videos||[a.video])if(!h.includes(v.split('?v=')[1]))throw Error('lost video '+a.id);
 const oldScript=original.match(/<script>([\s\S]*?)<\/script>/)[1],newScript=h.match(/<script>([\s\S]*?)<\/script>/)[1];
 if(![20,29].includes(a.id)&&oldScript!==newScript)throw Error('unexpected script change');
 new Function(newScript);new Function(js);
 return h;
}
