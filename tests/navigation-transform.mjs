export function escapeHtml(s){return String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");}

export function validateCatalog(c){if(c.activities.length!==c.planned||c.activities.length!==30)throw Error("Unexpected collection size");for(const [i,a] of c.activities.entries()){if(a.id!==i+1||a.next!==(c.activities[i+1]?.id??null)||! /^\d{2}-[a-z0-9-]+\/index\.html$/.test(a.path)||!a.path.startsWith(String(a.id).padStart(2,"0")+"-")||!a.title)throw Error("Invalid catalog record "+a.id);}if(new Set(c.activities.map(a=>a.path)).size!==c.activities.length)throw Error("Duplicate paths");}

// Activities are standalone educational pages. Collection order stays in the catalog.
export function stripCollectionChrome(h,a){
 const old=h;
 h=h.replace(/<nav\b(?=[^>]*data-collection-nav="1")[^>]*>[\s\S]*?<\/nav>/g,"")
    .replace(/<style data-collection-design="1">[\s\S]*?<\/style>/g,"")
    .replace(/<footer\b[^>]*>\s*<\/footer>/g,"");
 h=h.replace(/<header\b[^>]*>[\s\S]*?<\/header>/g,header=>{
  if(!header.includes('id="activity-title"')){
   if(header.includes('data-activity-intro="true"'))throw Error("Unexpected introduction "+a.id);
   return "";
  }
  if([19,20,29].includes(a.id))return header.replace(/<div class="tag">[^<]*ATIVIDADE \d{2}<\/div>/,"");
  return header.replace(/ · ATIVIDADE \d{2}(?=<\/)/g,"").replace(/Atividade \d{2} \/ 30 · /g,"");
 });
 if(a.id===22)h=h.replace('<p class="eyebrow">História da ciência brasileira</p>','<p class="eyebrow">História da ciência brasileira · 1928 a 2014</p>');
 if(a.id===26)h=h.replace('<p class="eyebrow">Administração, história e ciência</p>','<p class="eyebrow">Rio de Janeiro · 1903</p>');
 for(const re of [/<script\b[^>]*>[\s\S]*?<\/script>/g,/<svg\b[^>]*>[\s\S]*?<\/svg>/g,/<iframe\b[^>]*>/g,/<h1\b[^>]*>[\s\S]*?<\/h1>/g])if(JSON.stringify(old.match(re))!==JSON.stringify(h.match(re)))throw Error("Protected content "+a.id);
 return h;
}
