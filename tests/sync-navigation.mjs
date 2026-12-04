import fs from 'node:fs';
import {activities,catalog} from './common.mjs';
import {stripCollectionChrome,validateCatalog} from './navigation-transform.mjs';
validateCatalog(catalog);
for(const a of activities){
 const h=fs.readFileSync(a.path,'utf8'),next=stripCollectionChrome(h,a);
 if(next!==h)fs.writeFileSync(a.path,next);
}
