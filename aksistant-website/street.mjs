// The order story on the 3D street: the buyer pays, the seller makes a sale, the vendor gets the order, and a parcel travels to the buyer's door.
// Everything on screen comes from one clock that goes round and round. There's no pause button, as the owner asked; Space still pauses it for people using a keyboard, and it rests when it's off screen. On phones the view moves to whoever is active.
// Positions are in the picture's own pixels, 1983 x 793. The parcel is cut from the picture, so it matches the one already at the door.
import {icon} from './kamso.mjs';
const W=1983,H=793,END=12800,LOOP=13500; // the story's last moment, then a short fade before it starts again
const notes={
  buyer:{x:1668,y:372,c:'money',says:[[500,'Wallet','Payment made','₦6,500 for a flask'],[7700],[11600,'CircleCheck','Order received','1 black flask'],[13050]]},
  seller:{x:990,y:204,c:'reseller',says:[[2700,'ShoppingBag','You made a sale','1 black flask'],[13050]]},
  vendor:{x:345,y:276,c:'vendor',says:[[5000,'ReceiptText','New order','1 black flask to pack'],[7300,'CircleCheck','Order sent','1 black flask'],[13050]]}};
const arrows=[[1700,2700,'M1590 290C1500 150 1350 112 1196 152'],[4000,5000,'M826 158C720 112 600 130 552 216']];
const LEAVE=7500,ARRIVE=11000,START=-1130,LIFT=-67; // the parcel goes from the shop to the top of the parcel at the door
const part=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),ease=k=>k<.5?4*k**3:1-(2-2*k)**3/2,glide=k=>k<.5?2*k*k:1-(2-2*k)**2/2;
const parcelX=t=>START*(1-glide(part(t,LEAVE,ARRIVE)));
// Where a phone should look: at the buyer, then the seller, then the vendor, then along with the parcel.
const look=t=>t<LEAVE?1635-645*ease(part(t,1700,2700))-645*ease(part(t,4000,5000)):345+1290*glide(part(t,LEAVE,ARRIVE));
export function tellStreet(road,still){
  const scene=road.querySelector('.scene');
  scene.insertAdjacentHTML('beforeend',`<svg class="scene-art" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><clipPath id="parcel-cut"><path d="M1533 677 1553 663H1651L1652 665V728L1635 742.500H1534.500L1533 741Z"/></clipPath>${arrows.map(([,,d],i)=>`<mask id="arrow-${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="40" stroke-dasharray="1 1"/></mask>`).join('')}</defs>
${arrows.map(([,,d],i)=>`<g class="arrow"><path mask="url(#arrow-${i})" d="${d}"/><path class="arrow-tip" d="${i?'M548 186 552 216 580 204':'M1216 130 1196 152 1222 168'}"/></g>`).join('')}
<g class="parcel-3d"><g clip-path="url(#parcel-cut)"><image href="assets/3d/street.webp" width="${W}" height="${H}"/></g></g></svg>${Object.entries(notes).map(([who,n])=>`<div class="note-3d" data-who="${who}" style="left:${n.x/W*100}%;top:${n.y/H*100}%" aria-hidden="true"><div></div></div>`).join('')}`);
  const masks=[...scene.querySelectorAll('mask path')],lines=[...scene.querySelectorAll('.arrow')],parcel=scene.querySelector('.parcel-3d'),cards=[...scene.querySelectorAll('.note-3d')];
  let t=0,last=0,playing=false,seen=true,free=false;
  const draw=()=>{
    for(const card of cards){const n=notes[card.dataset.who],i=n.says.findLastIndex(s=>t>=s[0]),said=n.says[i];card.classList.toggle('is-on',Boolean(said?.[1]));
      if(said?.[1]&&card.dataset.i!==String(i)){card.dataset.i=i;card.firstElementChild.innerHTML=`<i class="${said[1]==='CircleCheck'?'c-money':'c-'+n.c}">${icon(said[1])}</i><span><b>${said[2]}</b>${said[3]}</span>`;if(card.classList.contains('is-on')&&i&&n.says[i-1][1])card.firstElementChild.animate?.([{transform:'scale(.92)'},{transform:'none'}],{duration:320,easing:'cubic-bezier(.24,1.35,.45,1)'});}}
    arrows.forEach(([a,b],i)=>{const k=ease(part(t,a,b));masks[i].style.strokeDashoffset=1-k;lines[i].style.opacity=t<a?0:1-part(t,6600,7100);lines[i].classList.toggle('is-there',k>.97);});
    const go=part(t,LEAVE,ARRIVE),up=part(t,ARRIVE,ARRIVE+450),size=ease(part(t,6900,7300)),hop=go>0&&go<1?-Math.abs(Math.sin(go*Math.PI*5))*9:0,y=hop+LIFT*glide(up)-Math.sin(up*Math.PI)*46;
    parcel.style.opacity=size?1-part(t,13050,13400):0;parcel.setAttribute('transform',`translate(${parcelX(t)} ${y}) translate(1592 743) scale(${size||.001}) translate(-1592 -743)`);
    if(!free&&road.scrollWidth-road.clientWidth>8)road.scrollLeft=look(t)/W*scene.clientWidth-road.clientWidth/2;};
  addEventListener('resize',draw);
  if(still){t=END;draw();return;}
  road.tabIndex=0;road.setAttribute('aria-label',road.getAttribute('aria-label')+' Press Space to pause or play it.');
  const tick=now=>{if(!playing)return;if(seen)t+=Math.min(250,now-last);last=now;
    if(t>=LOOP){t=0;if(free){road.scrollTo({left:look(0)/W*scene.clientWidth-road.clientWidth/2,behavior:'smooth'});setTimeout(()=>free=false,700);}}
    draw();requestAnimationFrame(tick);};
  const flip=()=>{playing=!playing;if(playing){last=performance.now();requestAnimationFrame(tick);}};
  road.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();flip();}else if(e.key.startsWith('Arrow'))free=true;});
  // Swiping on a phone lets people look around by themselves until the story starts again.
  for(const kind of ['wheel','touchmove'])road.addEventListener(kind,()=>free=true,{passive:true});
  new IntersectionObserver(([e])=>seen=e.isIntersecting,{threshold:.2}).observe(road);
  draw();flip();}
