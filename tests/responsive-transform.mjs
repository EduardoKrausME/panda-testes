export const chosen={"2":[["diagram",480]],"3":[["wheel",540]],"7":[["cycle",560]],"9":[["plantTitle",520],["et",580]],"11":[["680 550",580]],"13":[["graph-title",560]],"15":[["diagram-title",600]],"16":[["vessel-title",560]],"22":[["map",620]],"23":[["cycle-title",520],["human-chart",600],["cumulative-chart",600],["vector-chart",600]],"26":[["hospital",520]],"27":[["cycle-title",540]],"28":[["map",480]],"30":[["board",540]]};
export function transform(h,a,css,chosen){
 if(h.includes('data-responsive-design="1"'))throw Error("Already migrated "+a.id);
 const old=h,parts=h.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>)/gi);let count=0;
 for(let i=0;i<parts.length;i+=2){parts[i]=parts[i].replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi,svg=>{
 const tag=svg.match(/^<svg\b[^>]*>/)[0];const rule=(chosen[a.id]||[]).find(([key])=>tag.includes('id="'+key+'"')||tag.includes('class="'+key+'"')||tag.includes('aria-labelledby="'+key+'"')||tag.includes('aria-labelledby="'+key+' ')||tag.includes(' '+key+'"'));
 if(!rule)return svg;count++;
 return '<p data-responsive-hint>Em telas pequenas, deslize o diagrama horizontalmente para ler os detalhes.</p><div data-responsive-scroll="diagram" role="region" aria-label="Área de leitura do diagrama" tabindex="0" style="--responsive-diagram-width:'+rule[1]+'px">'+svg+'</div>';
 });}
 h=parts.join("");if(count!==(chosen[a.id]||[]).length)throw Error("Diagram anchors "+a.id+" "+count);
 const marker='<style data-responsive-design="1">\n'+css+'</style>';h=h.replace('<style data-activity-design="1">',marker+'<style data-activity-design="1">');
 for(const re of [/<script\b[^>]*>[\s\S]*?<\/script>/g,/<svg\b[^>]*>[\s\S]*?<\/svg>/g,/<iframe\b[^>]*>/g,/<nav\b[\s\S]*?<\/nav>/g])if(JSON.stringify(old.match(re))!==JSON.stringify(h.match(re)))throw Error("Protected block "+a.id);
 return h;
}
