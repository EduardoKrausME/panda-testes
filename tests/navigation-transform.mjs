export function escapeHtml(s){return String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");}

export function validateCatalog(c){if(c.activities.length!==c.planned||c.activities.length!==30)throw Error("Unexpected collection size");for(const [i,a] of c.activities.entries()){if(a.id!==i+1||a.next!==(c.activities[i+1]?.id??null)||! /^\d{2}-[a-z0-9-]+\/index\.html$/.test(a.path)||!a.path.startsWith(String(a.id).padStart(2,"0")+"-")||!a.title)throw Error("Invalid catalog record "+a.id);}if(new Set(c.activities.map(a=>a.path)).size!==c.activities.length)throw Error("Duplicate paths");}

export function navigation(a,c,closing=false){
 const index=c.activities.findIndex(x=>x.id===a.id),prev=c.activities[index-1],next=c.activities[index+1];
 const number=n=>String(n).padStart(2,"0");
 const link=(role,label,url,subtitle="")=>`<a class="collection-link" data-collection-link="${role}" href="${escapeHtml(url)}" target="_self">${escapeHtml(label)}${subtitle?`<small>${escapeHtml(subtitle)}</small>`:""}</a>`;
 return `<nav aria-label="Navegação da coleção" data-activity-region="navigation"${closing?' data-activity-closing="true"':""} data-collection-nav="1"><p class="collection-position" data-collection-position="${a.id}" aria-label="Posição na coleção">Atividade ${number(index+1)} de ${c.activities.length}</p><div class="collection-links">${prev?link("previous","← Atividade anterior","../"+prev.path,number(prev.id)+" · "+prev.title):'<span class="collection-empty">Início da coleção</span>'}${link("catalog","Catálogo de atividades","../index.html")}${next?link("next","Próxima atividade →","../"+next.path,number(next.id)+" · "+next.title):link("finish","Encerrar percurso","../index.html")}</div><p class="collection-note">${next?"A posição indica a ordem na coleção, não o progresso individual.":"Esta é a última atividade da coleção. Conclua os desafios para obter o relatório final; o retorno ao catálogo não registra conclusão."}</p></nav>`;
}

export function transform(h,a,c,css){
 if(h.includes('data-collection-nav="1"')||h.includes('data-collection-design="1"'))throw Error("Already migrated "+a.id);
 const original=h;
 const re=/<(nav|footer)\b(?=[^>]*data-activity-closing="true")[^>]*>[\s\S]*?<\/\1>/g;
 const closing=[...h.matchAll(re)];if(closing.length!==1)throw Error("Closing region "+a.id);
 const old=closing[0][0],kind=closing[0][1];let replacement;
 if(kind==="nav")replacement=navigation(a,c,true);
 else{
  const opening=old.match(/^<footer\b[^>]*>/)[0];
  let body=old.slice(opening.length,-9);
  if(a.id>=11&&a.id<=18){
   if(body.replace(/<nav\b[^>]*>|<\/nav>|<a\b[^>]*href="\.\.\/[^"]*"[^>]*>[\s\S]*?<\/a>/g,"").replace(/[\s·.]/g,""))throw Error("Unexpected footer content "+a.id);
   body="";
  }else{
   body=body.replace(/\s*<a\b[^>]*href="\.\.\/(?:index\.html|29-museu-virtual-ciencia-brasileira\/index\.html)"[^>]*>[\s\S]*?<\/a>/g,"");
   body=body.replace(/\.\s*\.$/,".");
  }
  replacement=opening+body+navigation(a,c,false)+"</footer>";
 }
 h=h.replace(old,()=>replacement);
 const marker='<style data-collection-design="1">\n'+css+'</style>';
 if(!h.includes('<style data-activity-design="1">'))throw Error("Missing design layer");
 h=h.replace('<style data-activity-design="1">',()=>marker+'<style data-activity-design="1">');
 if(h.replace(marker,"").replace(replacement,()=>old)!==original)throw Error("Non-reversible change "+a.id);
 for(const p of [/<script\b[^>]*>[\s\S]*?<\/script>/g,/<svg\b[^>]*>[\s\S]*?<\/svg>/g,/<iframe\b[^>]*>/g])if(JSON.stringify(original.match(p))!==JSON.stringify(h.match(p)))throw Error("Protected block "+a.id);
 return h;
}
