const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let busy=false;

export function mountStage(app){
 const stage=document.createElement('div');
 stage.className='app-stage';
 const handle=app.querySelector('.wallet-link');
 if(handle)handle.remove();
 const pinned=[...app.children].filter(el=>el.matches('.concept-bar,.header,.conversation-header,.wallet-header,.wallet-dock'));
 stage.append(...[...app.childNodes].filter(el=>!pinned.includes(el)));
 app.append(stage);
 if(handle)app.append(handle);
}

export function navigatePull(app,change){
 if(busy)return;
 busy=true;
 const old=app.querySelector('.app-stage');
 const ghost=reduced()?null:old?.cloneNode(true);
 if(ghost){
  ghost.inert=true;
  ghost.setAttribute('aria-hidden','true');
  ghost.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
 }
 change();
 const stage=app.querySelector('.app-stage');
 if(reduced()){busy=false;return;}
 const timing={duration:420,easing:'cubic-bezier(.22,1,.36,1)'};
 if(ghost){
  ghost.classList.add('pull-ghost');
  app.append(ghost);
  ghost.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-32px)'}],timing).finished.catch(()=>{}).finally(()=>ghost.remove());
 }
 if(stage)stage.animate([{opacity:0,transform:'translateY(44px)'},{opacity:1,transform:'translateY(0)'}],timing).finished.catch(()=>{}).finally(()=>busy=false);
 else busy=false;
}

export function wirePull(app,handle,change,{tap=false}={}){
 if(!handle)return;
 let pointer,start,startX,delta=0,moved=false,suppress=false;
 handle.addEventListener('pointerdown',event=>{
  if(busy||!event.isPrimary||event.button!==0)return;
  pointer=event.pointerId;
  start=event.clientY;
  startX=event.clientX;
  moved=false;
  delta=0;
  suppress=false;
  handle.setPointerCapture(pointer);
 });
 handle.addEventListener('pointermove',event=>{
  if(event.pointerId!==pointer)return;
  delta=Math.max(0,start-event.clientY);
  moved ||= Math.hypot(event.clientX-startX,event.clientY-start)>8;
  const stage=app.querySelector('.app-stage');
  if(stage&&!reduced()){
   const distance=Math.min(delta*.65,180);
   stage.style.transform='translateY('+(-distance)+'px)';
   stage.style.setProperty('--drag-distance',distance+'px');
  }
  handle.style.setProperty('--pull-progress',Math.min(delta/100,1));
 });
 const release=event=>{
  if(event.pointerId!==pointer)return;
  pointer=undefined;
  suppress=moved||event.type!=='pointerup';
  const stage=app.querySelector('.app-stage');
  const commit=event.type==='pointerup'&&delta>55&&delta>Math.abs(event.clientX-startX);
  if(commit)navigatePull(app,change);
  else if(stage){
   if(delta>0&&!reduced())stage.animate([{transform:stage.style.transform},{transform:'translateY(0)'}],{duration:200,easing:'ease-out'});
   stage.style.transform='';
   stage.style.removeProperty('--drag-distance');
  }
  handle.style.removeProperty('--pull-progress');
 };
 for(const event of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(event,release);
 handle.addEventListener('keydown',event=>{
  if(event.key!=='ArrowUp')return;
  event.preventDefault();
  navigatePull(app,change);
 });
 handle.addEventListener('click',event=>{
  if(!tap&&(!suppress||event.detail===0))return;
  event.preventDefault();
  event.stopPropagation();
  if(!suppress||event.detail===0)navigatePull(app,change);
  suppress=false;
 });
}
