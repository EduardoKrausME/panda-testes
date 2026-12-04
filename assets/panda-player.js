/* Shared Panda iframe configuration. Native player controls only. */
(()=>{
'use strict';
const videos=/*__PANDA_ACTIVITY_VIDEOS__*/{};
const permissions='accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen';
function configure(f){
 const video=videos[f.getAttribute('src')||''];
 if(!video)return;
 f.title=video.title;f.width='960';f.height='540';f.loading='lazy';
 f.allow=permissions;f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
}
const selector='iframe[data-panda-player="1"]';
function scan(){document.querySelectorAll(selector).forEach(configure);}
function relevant(n){return n.nodeType===1&&(n.matches(selector)||n.querySelector(selector));}
new MutationObserver(records=>{
 if(records.some(r=>r.type==='attributes'?r.target.matches(selector):[...r.addedNodes].some(relevant)))scan();
}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});
scan();
})();
