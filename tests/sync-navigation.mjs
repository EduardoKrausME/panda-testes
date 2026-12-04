import fs from 'node:fs';
import {activities,catalog} from './common.mjs';
import {navigation,validateCatalog} from './navigation-transform.mjs';
validateCatalog(catalog);
const css=fs.readFileSync('assets/collection-navigation.css','utf8');
const nr=/<nav\b(?=[^>]*data-collection-nav="1")[^>]*>[\s\S]*?<\/nav>/g,sr=/<style data-collection-design="1">[\s\S]*?<\/style>/g;
for(const a of activities){
 const h=fs.readFileSync(a.path,'utf8'),nav=h.match(nr),styles=h.match(sr);
 if(nav?.length!==1||styles?.length!==1)throw Error('Missing or duplicate generated navigation: '+a.path);
 const generated=navigation(a,catalog,nav[0].split('>')[0].includes('data-activity-closing="true"'));
 const next=h.replace(nr,()=>generated).replace(sr,()=>'<style data-collection-design="1">\n'+css+'</style>');
 if(next!==h)fs.writeFileSync(a.path,next);
}
