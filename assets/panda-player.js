/* Shared Panda player lifecycle v1. No remote script required. */
(()=>{
'use strict';
const videos=/*__PANDA_ACTIVITY_VIDEOS__*/{};
const permissions='accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen';
const states=new Map();let sequence=0;
const texts={
 idle:'O vídeo será carregado quando estiver próximo da área visível.',
 loading:'Aguardando a confirmação do player.',
 ready:'Player pronto. Use os controles do vídeo para iniciar a reprodução.',
 playable:'O player informou que o vídeo pode ser reproduzido.',
 error:'O player informou uma falha. Tente novamente ou abra o vídeo separadamente, se autorizado.',
 unconfirmed:'Ainda não foi possível confirmar o player. Verifique sua conexão e as permissões do domínio; tente novamente se necessário.'
};
function setState(s,name){
 clearTimeout(s.timer);s.timer=null;s.controls.dataset.pandaState=name;s.status.textContent=texts[name];
}
function wait(s){
 if(!s.url||!s.frame.isConnected||s.controls.dataset.pandaState!=='idle')return;
 setState(s,'loading');s.timer=setTimeout(()=>{if(s.controls.dataset.pandaState==='loading')setState(s,'unconfirmed');},18000);
}
const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 for(const e of entries){const s=states.get(e.target);if(e.isIntersecting&&s)wait(s);}
},{rootMargin:'200px',threshold:0}):null;
function configure(f,video){
 f.dataset.pandaPlayer='1';f.title=video.title;f.width='960';f.height='540';f.loading='lazy';
 f.allow=permissions;f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
}
function findLink(anchor,url){
 const next=anchor.nextElementSibling;if(!next)return null;
 const links=next.matches('a[href]')?[next]:next.matches('p')?[...next.querySelectorAll('a[href]')]:[];
 return links.find(a=>a.getAttribute('href')===url&&!a.dataset.pandaOpen)||null;
}
function mount(f){
 const url=f.getAttribute('src')||'',video=videos[url],existing=states.get(f);
 if(!video){if(existing){clearTimeout(existing.timer);existing.timer=null;existing.url='';existing.controls.hidden=true;}return;}
 if(existing&&existing.url===url)return;
 configure(f,video);
 const anchor=f.parentElement.matches('[data-panda-shell="1"]')?f.parentElement:f;
 let s=existing;
 if(!s){
  const key=String(++sequence),controls=document.createElement('div'),status=document.createElement('span'),retry=document.createElement('button');
  controls.dataset.pandaControls=key;status.dataset.pandaStatus='';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  retry.type='button';retry.dataset.pandaRetry='';retry.textContent='Recarregar vídeo';controls.append(status,retry);
  const oldLink=findLink(anchor,url);
  const link=oldLink||document.createElement('a');link.dataset.pandaOpen=key;link.target='_blank';link.rel='noopener noreferrer';
  if(!oldLink){link.textContent='Abrir vídeo separadamente';controls.append(link);}
  anchor.after(controls);
  s={frame:f,controls,status,retry,link,oldLink,anchor,timer:null,url:''};states.set(f,s);
  retry.addEventListener('click',()=>{if(!s.url)return;setState(s,'idle');f.setAttribute('src',s.url);wait(s);});
  f.addEventListener('error',()=>{if(s.url)setState(s,'error');});
 }
 s.url=url;s.controls.hidden=false;s.link.href=url;s.link.setAttribute('aria-label','Abrir '+video.title+' separadamente (nova aba)');
 setState(s,'idle');
 if(observer){observer.unobserve(f);observer.observe(f);}else wait(s);
}
function scan(){
 for(const [f,s] of states)if(!f.isConnected){clearTimeout(s.timer);observer?.unobserve(f);s.controls.remove();if(s.oldLink)delete s.oldLink.dataset.pandaOpen;states.delete(f);}
 document.querySelectorAll('iframe[data-panda-player="1"]').forEach(mount);
}
window.addEventListener('message',event=>{
 if(!event.data||typeof event.data!=='object')return;
 for(const s of states.values()){
  if(!s.url||!s.frame.isConnected||event.source!==s.frame.contentWindow||event.origin!==new URL(s.url).origin)continue;
  const video=videos[s.url],id=event.data.video;
  if(typeof id==='string'&&id!==video.id&&id!==video.external)return;
  if(event.data.message==='panda_error')setState(s,'error');
  else if(event.data.message==='panda_canplay'||event.data.message==='panda_play')setState(s,'playable');
  else if(event.data.message==='panda_ready'&&s.controls.dataset.pandaState!=='playable')setState(s,'ready');
  return;
 }
});
function relevant(n){return n.nodeType===1&&(n.matches('iframe[data-panda-player="1"]')||n.querySelector('iframe[data-panda-player="1"]'));}
new MutationObserver(records=>{
 if(records.some(r=>r.type==='attributes'?r.target.matches('iframe[data-panda-player="1"]'):[...r.addedNodes,...r.removedNodes].some(relevant)))scan();
}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});
scan();
})();
