export function transform(html,a){
 if(/data-activity-(?:schema|region|section|intro|closing|media|id)=|activity-section-\d+-title|id="activity-title"/.test(html))throw Error("Existing architecture markers "+a.id);
 const original=html,parts=html.split(/(<style\b[^>]*>[\s\S]*?<\/style>|<script\b[^>]*>[\s\S]*?<\/script>)/gi);
 const mark=parts.filter((_,i)=>i%2===0).join("");const hero=/<section\b[^>]*class="hero"/.test(mark);const foot=/<footer\b/.test(mark);
 const intro=mark.match(/<h1\b[^>]*>[\s\S]*?<\/h1>([\s\S]*?)(?:<\/header>|<\/section>)/i)?.[1];const paragraph=[...(intro||"").matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/gi)].find(m=>!/\blang=["']en/.test(m[1]));
 if(!paragraph)throw Error("Missing introductory paragraph "+a.id);
 const description=paragraph[2].replace(/<[^>]*>/g,"").replace(/\s+/g," ").trim().replace(/"/g,"&quot;");
 let count=0,media=0,headers=0,mains=0,titles=0,closings=0,metadata=0;
 const attrs=(tag,extra)=>tag.slice(0,-1)+" "+extra+">";
 const added=[];
 const edit=(old,next)=>{added.push([old,next]);return next;};
 for(let i=0;i<parts.length;i+=2){let p=parts[i];
 p=p.replace(/<\/head>/i,x=>{metadata++;return edit(x,`<meta name="description" content="${description}">${x}`)});
 p=p.replace(/<body\b[^>]*>/i,x=>edit(x,attrs(x,`data-activity-id="${a.id}" data-activity-schema="1"`)));
 p=p.replace(/<main\b[^>]*>/gi,x=>{mains++;if(/\baria-labelledby=/.test(x))throw Error("Existing main label");return edit(x,attrs(x,'data-activity-region="main" aria-labelledby="activity-title"'))});
 p=p.replace(/<header\b[^>]*>/gi,x=>{headers++;return edit(x,attrs(x,'data-activity-region="header"'+(hero?'':' data-activity-intro="true"')))});
 p=p.replace(/<h1\b[^>]*>/gi,x=>{titles++;if(/\bid=/.test(x))throw Error("Existing h1 ID");return edit(x,attrs(x,'id="activity-title"'))});
 p=p.replace(/<section\b[^>]*>[\s\S]*?<\/section>/gi,section=>{
  const opening=section.match(/^<section\b[^>]*>/i)[0];let next=section;
  if(/\bclass="hero"/.test(opening))return edit(section,section.replace(opening,attrs(opening,'data-activity-region="intro" data-activity-intro="true" aria-labelledby="activity-title"')));
  const n=String(++count).padStart(2,"0");const h2=section.match(/<h2\b[^>]*>/i)?.[0];if(!h2)throw Error("Section without h2 "+a.id+"/"+n);
  const existing=h2.match(/\bid="([^"]+)"/)?.[1],label=existing||"activity-section-"+n+"-title";const previous=opening.match(/\baria-labelledby="([^"]+)"/)?.[1];
  if(previous&&previous!==label)throw Error("Different existing label "+a.id+"/"+n);
  const containsMedia=/<iframe\b|\bid="players?"/.test(section);if(containsMedia)media++;
  next=next.replace(opening,attrs(opening,`data-activity-region="section" data-activity-section="${n}"${containsMedia?' data-activity-media="true"':''}${previous?'':` aria-labelledby="${label}"`}`));
  if(!existing)next=next.replace(h2,attrs(h2,`id="${label}"`));
  return edit(section,next);
 });
 p=p.replace(/<footer\b[^>]*>/gi,x=>{closings++;return edit(x,attrs(x,'data-activity-region="footer" data-activity-closing="true"'))});
 p=p.replace(/<nav\b[^>]*>/gi,x=>{if(!foot)closings++;return edit(x,attrs(x,'data-activity-region="navigation"'+(foot?'':' data-activity-closing="true"')))});
 parts[i]=p;
 }
 if(mains!==1||headers!==1||titles!==1||metadata!==1||closings!==1||count<1||media<1)throw Error("Architecture counts "+JSON.stringify({id:a.id,mains,headers,titles,metadata,closings,count,media}));
 const next=parts.join("");let undo=next;for(const [old,replacement] of added.reverse()){if(!undo.includes(replacement))throw Error("Not reversible "+a.id);undo=undo.replace(replacement,old)}if(undo!==original)throw Error("Preservation failure "+a.id);
 for(const pattern of [/<script\b[^>]*>[\s\S]*?<\/script>/gi,/<style\b[^>]*>[\s\S]*?<\/style>/gi,/<svg\b[^>]*>[\s\S]*?<\/svg>/gi,/<iframe\b[^>]*>/gi])if(JSON.stringify(original.match(pattern))!==JSON.stringify(next.match(pattern)))throw Error("Protected block changed "+a.id);
 return {html:next,sections:count,media,layout:hero?"compact+intro":/<body><header/.test(mark)?"siblings":"header-in-main"};
}
