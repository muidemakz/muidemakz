// One order, followed by scrolling. Each step has its own scene; how far you've scrolled through a step (0 to 1) moves what's in it.
import './kamso.mjs';
import './site.mjs';
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,$=id=>document.getElementById(id);
const stage=document.querySelector('.bj-stage'),steps=[...document.querySelectorAll('.bj .fp-step')],bars=[...document.querySelectorAll('.bj-bar i')],box=$('box'),road=stage.querySelector('.road'),gone=stage.querySelector('.gone'),dots=[...document.querySelectorAll('.scr-dots i')];
// The app's own order statuses.
const states=[['Awaiting dispatch','The vendor is packing it.'],['In transit','It’s on its way to you.'],['Delivered','It’s at your door.']];
const clamp=n=>Math.min(1,Math.max(0,n)),ease=n=>n<.5?2*n*n:1-(2-2*n)**2/2;
let W=0,H=0,long=0,step='',settle,queued=false;
function measure(){
  W=stage.clientWidth;H=stage.clientHeight;
  const low=parseFloat(getComputedStyle(stage).getPropertyValue('--low'))+32,top=Math.max(78,H*.15),end=H-low-70,x0=Math.max(58,W*.18),x1=W-x0,m=(end-top);
  // A shallow panel (phones) gets one simple bend; a tall one gets a winding road.
  const d=m<170?`M${x0} ${top}C${W*.55} ${top} ${W*.45} ${end} ${x1} ${end}`:`M${x0} ${top}C${x0+W*.55} ${top} ${x1+W*.06} ${top+m*.28} ${W*.5} ${top+m*.5}S${x1-W*.5} ${end} ${x1} ${end}`;
  road.setAttribute('d',d);gone.setAttribute('d',d);long=road.getTotalLength();gone.style.strokeDasharray=long+' '+long;
  for(const [id,x,y] of [['pin-shop',x0,top],['pin-home',x1,end]]){$(id).style.left=x+'px';$(id).style.top=y+'px';}
}
const put=(x,y,s)=>box.style.transform=`translate(${x-100}px,${y-170}px) scale(${s})`;
function draw(){
  queued=false;if(!long)measure();
  const wide=innerWidth>820,line=innerHeight*(wide?.55:.74),at=steps.map(s=>s.getBoundingClientRect()),now=Math.max(0,at.findLastIndex(r=>r.top<line));
  const raw=(line-at[now].top)/at[now].height,q=still?1:clamp((raw-.06)/(wide?.5:.56)),name=steps[now].dataset.step;
  if(name!==step){step=name;stage.dataset.step=name;if(!still){box.classList.add('is-moving');clearTimeout(settle);settle=setTimeout(()=>box.classList.remove('is-moving'),480);}}
  bars.forEach((b,i)=>b.style.setProperty('--q',i<now?1:i>now?0:at[0].top>line?0:q));
  stage.style.setProperty('--out',now===1?ease(clamp(q*1.4)):0);
  const go=now<2?0:now>2?1:ease(clamp((q-.12)/.76)),open=now===3?q:0,p=road.getPointAtLength(long*go);
  gone.style.strokeDashoffset=long*(1-go);$('pin-home').classList.toggle('is-here',go>.97);
  const s=go<.08?0:go>.97?2:1;[$('now').textContent,$('now-say').textContent]=states[s];dots.forEach((d,i)=>d.classList.toggle('is-on',i<=s));
  if(now<3)put(p.x,p.y+22,Math.min(.34,W/1300));
  else{const size=Math.min((H-(wide?104:64))/400,W*.56/200),x=W*.44,y=H-(wide?36:20);put(x,y,size);
    const up=ease(clamp((open-.22)/.6));box.style.setProperty('--flap',ease(clamp(open/.3)));$('rise').setAttribute('transform',`translate(0 ${16-250*up})`);
    const tag=$('bj-tag');tag.style.transform=`translate(${Math.min(x+30*size,W-tag.offsetWidth-14)}px,${y-(170+170)*size}px) rotate(5deg)`;tag.classList.toggle('is-on',up>.9);}
  if(now<3){box.style.setProperty('--flap',0);$('rise').setAttribute('transform','translate(0 16)');$('bj-tag').classList.remove('is-on');}
}
const ask=()=>{if(!queued){queued=true;requestAnimationFrame(draw);}};
new ResizeObserver(()=>{measure();draw();}).observe(stage);
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);

// Something went wrong: one answer open at a time. The one you tapped stays where it was on the screen.
document.querySelector('.wr').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.getAttribute('aria-expanded')==='true')return;const y=b.getBoundingClientRect().top;
  document.querySelectorAll('.wr button').forEach(o=>{const on=o===b,panel=$(o.getAttribute('aria-controls'));o.setAttribute('aria-expanded',on);panel.hidden=!on;panel.classList.toggle('is-new',on&&!still);});
  scrollBy({top:b.getBoundingClientRect().top-y,behavior:'instant'});});
