export const previewDelay=500;
const pending=new WeakMap();
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

export function showLoading(region,label,{duration=previewDelay,controls=false,onReady}={}){
 if(!region){onReady?.();return;}
 const previous=pending.get(region);
 if(previous){clearTimeout(previous.timer);previous.layer.remove();pending.delete(region);delete region.dataset.flowLoading;if(previous.busy===null)region.removeAttribute('aria-busy');else region.setAttribute('aria-busy',previous.busy);}
 const bounds=region.getBoundingClientRect();
 const fragments=[];
 const walker=document.createTreeWalker(region,NodeFilter.SHOW_TEXT);
 const range=document.createRange();
 const media='img,svg,input,select,textarea,.product-photo,.bubble,.badge'+(controls?',button,a.button,.pin-dots>span,.step-progress li,.success-badge':'');
 for(let node=walker.nextNode();node;node=walker.nextNode()){
  if(!node.textContent.trim()||node.parentElement.closest(media+',.sr-only,[hidden]'))continue;
  range.selectNodeContents(node);
  for(const rect of range.getClientRects())fragments.push({rect,kind:'text'});
 }
 for(const element of region.querySelectorAll(media)){
  if(element.parentElement.closest(media)||element.closest('[hidden]'))continue;
  const kind=element.matches('img,.product-photo')?'image':element.matches('svg,.pin-dots>span,.success-badge')?'icon':'control';
  fragments.push({rect:element.getBoundingClientRect(),kind});
 }
 const shapes=fragments.filter(({rect})=>rect.width>0&&rect.height>0&&rect.bottom>bounds.top&&rect.top<Math.min(bounds.bottom,bounds.top+window.innerHeight));
 if(!shapes.length){onReady?.();return;}
 const layer=document.createElement('div');
 layer.className='flow-skeleton';
 const status=document.createElement('span');
 status.className='sr-only';
 status.setAttribute('role','status');
 status.textContent=label;
 layer.append(status);
 for(const {rect,kind} of shapes){
  const shape=document.createElement('span');
  shape.className='skeleton-line flow-shape flow-shape-'+kind;
  shape.setAttribute('aria-hidden','true');
  const height=kind==='text'?rect.height*.62:rect.height;
  shape.style.left=rect.left-bounds.left+region.scrollLeft-region.clientLeft+'px';
  shape.style.top=rect.top-bounds.top+region.scrollTop-region.clientTop+(rect.height-height)/2+'px';
  shape.style.width=rect.width+'px';
  shape.style.height=height+'px';
  layer.append(shape);
 }
 const busy=previous?previous.busy:region.getAttribute('aria-busy');
 region.dataset.flowLoading='';
 region.setAttribute('aria-busy','true');
 region.append(layer);
 const timer=setTimeout(()=>{
  if(!region.isConnected||pending.get(region)?.layer!==layer)return;
  layer.remove();
  delete region.dataset.flowLoading;
  if(busy===null)region.removeAttribute('aria-busy');else region.setAttribute('aria-busy',busy);
  pending.delete(region);
  onReady?.();
  if(!reduced())region.animate([{opacity:.62,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:170,easing:'ease-out'});
 },duration);
 pending.set(region,{timer,layer,busy});
}

const groups='[role=tablist], .activity-tabs, .service-seg';
const selected='button[aria-selected=true],button.active,button[aria-pressed=true]';
const groupName=group=>group.querySelector('button[data-action]')?.dataset.action.split(':')[0];

export function tabPositions(scope){
 return new Map([...scope.querySelectorAll(groups)].map(group=>{
  const button=group.querySelector(selected);
  const position=button?.getBoundingClientRect();
  const bounds=group.getBoundingClientRect();
  return [groupName(group),button&&{action:button.dataset.action,x:position.left-bounds.left+group.scrollLeft,
   y:position.top-bounds.top,width:position.width,height:position.height}];
 }));
}

export function moveTabIndicator(scope,previous){
 if(reduced())return;
 for(const group of scope.querySelectorAll(groups)){
  const from=previous.get(groupName(group));
  const button=group.querySelector(selected);
  if(!from||!button||from.action===button.dataset.action)continue;
  group.querySelector('.flow-tab-indicator')?.remove();
  group.classList.add('flow-tab-motion');
  const position=button.getBoundingClientRect(),bounds=group.getBoundingClientRect(),style=getComputedStyle(button);
  const overlay=document.createElement('span');
  overlay.className='flow-tab-indicator';
  overlay.setAttribute('aria-hidden','true');
  const x=position.left-bounds.left+group.scrollLeft,y=position.top-bounds.top;
  overlay.style.width=position.width+'px';
  overlay.style.height=position.height+'px';
  overlay.style.background=style.backgroundColor;
  overlay.style.borderRadius=style.borderRadius;
  group.append(overlay);
  group.classList.add('flow-tab-playing');
  overlay.animate([
   {transform:'translate('+from.x+'px,'+from.y+'px) scaleX('+from.width/position.width+')',opacity:.65},
   {transform:'translate('+x+'px,'+y+'px)',opacity:1}
  ],{duration:230,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'}).finished.catch(()=>{}).finally(()=>{
   overlay.remove();
   if(!group.querySelector('.flow-tab-indicator'))group.classList.remove('flow-tab-playing');
  });
 }
}

export function keepLoading(region,update){
 const layer=region?.querySelector(':scope > .flow-skeleton');
 update();
 if(layer&&layer.parentElement!==region)region.append(layer);
}
