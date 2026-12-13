import {split,naira,icon} from './kamso.mjs';
import {find,leastEarned,shared,gotBuyer,trySelling} from './try.mjs';
import {onView} from './site.mjs';
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=id=>document.getElementById(id),stage=document.querySelector('.fp-stage'),steps=[...document.querySelectorAll('.fp-step')],range=$('range'),typed=$('typed'),tag=$('tag');
let price=6500;

// The story: the visitor's price carries through every later step.
function show(){
  const sum=split(5000,price),step=stage.dataset.step;
  range.setAttribute('aria-valuetext',naira(price)+', you earn '+naira(sum.earn));
  $('cap-price').textContent=naira(price);$('earn').textContent=$('out-you').textContent=naira(sum.earn);
  const [label,amount]=step==='start'?['Vendor’s price',5000]:step==='done'?['You earned',sum.earn]:['Your price',price];
  range.value=price;range.style.setProperty('--at',Math.min(100,(price-6000)/40)+'%');if(document.activeElement!==typed)typed.value=price.toLocaleString('en-NG');
  // The pill is the whole price: the vendor's price, then the markup shared by the seller and Kamso. The vendor's own fee is explained later.
  [['vendor',5000],['you',sum.earn],['kamso',sum.fee]].forEach(([who,n],i)=>{$('pill').children[i].style.flexGrow=n;$('to-'+who).textContent=naira(n);});
  $('tag-label').textContent=label;$('tag-price').textContent=naira(amount);$('cap-pay').textContent=step==='paid'?'Paid':'Pay';
}
function go(step){if(stage.dataset.step===step)return;stage.dataset.step=step;tag.classList.remove('is-swinging');void tag.offsetWidth;tag.classList.add('is-swinging');show();}
function place(){const line=innerHeight*(innerWidth>820?.55:.72);go(steps.filter(s=>s.getBoundingClientRect().top<line).at(-1)?.dataset.step||'start');}
// One price, set by typing or dragging. Too low is only corrected once they finish typing.
const LOWEST=6000,HIGHEST=99000,note=$('typed-note');let touched=false;
const setPrice=n=>{price=Math.round(Math.min(HIGHEST,Math.max(LOWEST,n)));show();};
range.addEventListener('input',()=>{touched=true;note.textContent='';setPrice(+range.value);});
typed.addEventListener('focus',()=>{touched=true;typed.select();});
typed.addEventListener('input',()=>{const n=+typed.value.replace(/\D/g,'');typed.value=n?n.toLocaleString('en-NG'):'';note.textContent='';if(n>=LOWEST&&n<=HIGHEST)setPrice(n);});
typed.addEventListener('blur',()=>{const n=+typed.value.replace(/\D/g,'');if(n&&n<LOWEST){note.textContent='₦6,000 is the lowest price for this flask.';setPrice(LOWEST);}else if(n)setPrice(n);else show();});
typed.addEventListener('keydown',e=>{if(e.key==='Enter')typed.blur();});
// Shows once that the price moves: up, then back. Stops if someone takes over.
range.addEventListener('pointerdown',()=>touched=true);
if(!still)onView(range,()=>{const t0=performance.now()+700;requestAnimationFrame(function move(now){if(touched)return;const t=Math.min(1,Math.max(0,(now-t0)/1900));setPrice(Math.round((6500+1600*Math.sin(Math.PI*t)**2)/100)*100);if(t<1)requestAnimationFrame(move);});});
addEventListener('scroll',place,{passive:true});addEventListener('resize',place);show();place();

// Categories are the app's own list. Photos: Kamso samples and Unsplash (unsplash.com/license).
const web=id=>`https://images.unsplash.com/photo-${id}?w=640&h=800&fit=crop&auto=format&q=70`;
const list=[['Fashion',web('1552710307-537199cd41c0')],['Home','assets/flask.jpg'],['Electronics',web('1505740420928-5e560c06d30e')],['Accessories','assets/tote.jpg'],['Beauty',web('1623143445418-40c192fa3d11')],['Stationery','assets/journal.jpg'],['Food and drink',web('1599536884823-1bc4fb5f9dea')],['Digital resources','assets/budget-planner.jpg'],['Books',web('1495446815901-a7297e633e8d')],['Fashion',web('1593803926640-0c663fabfaf5')]].slice(0,9);
// An even count keeps the up-and-down rhythm unbroken where the loop joins.
const row=list.concat([['Beauty',web('1616750819456-5cdee9b85d22')]]).map(([name,src])=>`<li><a href="catalogue.html?c=${encodeURIComponent(name)}" draggable="false"><img src="${src}" alt="" loading="lazy"><b>${name}</b></a></li>`).join('');
$('track').innerHTML=`<ul>${row}</ul><ul aria-hidden="true">${row.replaceAll('<a ','<a tabindex="-1" ')}</ul>`;
const track=$('track');let pos=0,held=false,moved=false,rest=0,fromX=0,fromLeft=0;const half=()=>track.scrollWidth/2,wrap=x=>{const w=half();return ((x%w)+w)%w;};
let then=0;const drift=now=>{const gone=Math.min(now-then,50);then=now;if(now>rest&&!held&&!track.matches(':hover,:focus,:focus-within')){if(Math.abs(pos-track.scrollLeft)>2)pos=track.scrollLeft;pos=wrap(pos+gone*.03);track.scrollLeft=pos;}requestAnimationFrame(drift);};if(!still)requestAnimationFrame(drift);
track.addEventListener('pointerdown',e=>{rest=performance.now()+3000;if(e.pointerType!=='mouse'){if(track.scrollLeft<400)track.scrollLeft+=half();return;}held=true;moved=false;fromX=e.clientX;fromLeft=track.scrollLeft;});
track.addEventListener('pointermove',e=>{if(!held)return;if(!e.buttons){held=false;return;}if(!moved){if(Math.abs(e.clientX-fromX)<6)return;moved=true;track.classList.add('is-held');track.setPointerCapture(e.pointerId);}track.scrollLeft=wrap(fromLeft-(e.clientX-fromX));});
for(const end of ['pointerup','pointercancel'])track.addEventListener(end,()=>{held=false;rest=performance.now()+3000;track.classList.remove('is-held');});
// A drag is not a click on the category under it.
track.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false;}},true);
track.addEventListener('keydown',e=>{const by={ArrowRight:1,ArrowLeft:-1}[e.key];if(!by)return;e.preventDefault();track.scrollLeft=wrap(track.scrollLeft);if(by<0&&track.scrollLeft<340)track.scrollLeft+=half();track.scrollBy({left:by*336,behavior:still?'auto':'smooth'});});

// The chat: written answers first, then early access in the same conversation.
const log=$('log'),dock=$('dock'),asked=new Set();let joined=false;
const questions=[
  ['Is it free to join?','Yes.','There’s no joining fee and no monthly plan. Kamso only earns when you do.'],
  ['When do I get my money?','48 hours after delivery.','Kamso holds the payment until then, and it goes into your Kamso wallet.'],
  ['Who handles delivery?','The vendor does.','Your customer sees the delivery price for their area before they pay.'],
  ['Is it safe for my customer?','They pay Kamso, not a stranger.','They get a receipt and a link to follow the order, and the money is held until after delivery.'],
  ['Can I sell my own stock too?','Yes, list it as a vendor.','You can sell it in your own shop, and other Kamso sellers can offer it in theirs.']
];
const add=(html,kind)=>{
  log.insertAdjacentHTML('beforeend',`<div class="${kind} is-new">${html}</div>`);
  const item=log.lastElementChild;if(kind!=='reply'||still||!started)return;
  item.setAttribute('aria-busy','true');item.innerHTML='<span class="dots"><i></i><i></i><i></i></span>';setTimeout(()=>{item.innerHTML=html;item.removeAttribute('aria-busy');toEnd();},650);
};let started=false;
const toEnd=()=>log.scrollTo({top:log.scrollHeight,behavior:still?'auto':'smooth'});
function chips(title,items){dock.innerHTML=`<p>${title}</p><div class="chips">${items.map(([id,text,main])=>`<button data-chip="${id}"${main?' class="go"':''}>${text}</button>`).join('')}</div>`;}
function menu(){const left=questions.map((q,i)=>[i,q[0]]).filter(([i])=>!asked.has(i));if(joined&&!left.length){dock.hidden=true;return;}chips(left.length?'Ask next':'Ready?',joined?left:[...left,['join','Get early access',true]]);}
function ask(i){const [q,lead,rest]=questions[i];asked.add(i);add(q,'ask');add(`<b>${lead}</b>${rest}`,'reply');menu();}
function join(role){add('I’d like early access','ask');if(role)return pick(role);add('<b>Good to have you.</b>What would you like to do on Kamso?','reply');chips('Choose one',[['reseller','Sell without stock',true],['vendor','Supply products',true],['back','Back to questions']]);}
function pick(role){if(dock.querySelector('[data-chip]')&&log.lastElementChild?.matches('.reply'))add(role==='vendor'?'Supply products':'Sell without stock','ask');
  add('<b>Where should we send your invite?</b>This is a preview, so your email won’t be sent or saved.','reply');
  dock.innerHTML='<form class="join" novalidate><label for="mail">Email address</label><button type="button" class="join-x" data-chip="back" aria-label="Back to questions" title="Back to questions">'+icon('X')+'</button><input id="mail" type="email" autocomplete="email" placeholder="name@example.com" aria-describedby="mail-err"><button class="btn btn-main">Send</button><span class="err" id="mail-err" role="alert"></span></form>';}
dock.addEventListener('click',event=>{const id=event.target.closest('[data-chip]')?.dataset.chip;if(id===undefined)return;
  if(id==='join')join();else if(id==='back')menu();else if(id==='reseller'||id==='vendor')pick(id);else ask(+id);
  toEnd();(dock.querySelector('input')||dock.querySelector('button')).focus({preventScroll:true});});
dock.addEventListener('submit',event=>{event.preventDefault();const mail=$('mail');
  if(!mail.value.trim()||!mail.checkValidity()){mail.setAttribute('aria-invalid','true');$('mail-err').textContent='Enter an email address like name@example.com.';mail.focus();return;}
  const sent=document.createElement('div');sent.textContent=mail.value.trim();add(sent.innerHTML,'ask');add('<b>You’re on the list.</b>This is only a preview, so nothing was sent or saved.','reply');joined=true;menu();toEnd();dock.querySelector('button')?.focus({preventScroll:true});});
function start(role){if(!joined&&!dock.querySelector('form,[data-chip=reseller]')){join(role);toEnd();}}
document.addEventListener('click',event=>{const link=event.target.closest('[data-join]');if(!link)return;event.preventDefault();start(link.dataset.join||undefined);$('chat').scrollIntoView();});
ask(0);started=true;
const wanted=new URLSearchParams(location.search).get('join');if(wanted!==null){start(wanted||undefined);$('chat').scrollIntoView({behavior:'auto'});}

// The sentence after the story fills in word by word as it is read.
// Pictures in the sentence switch the card beside it.
const pics=$('pics'),stand=$('show'),picks=['tote','ankara-set','headphones','journal'].map(find);
pics.innerHTML=picks.map((p,i)=>`<button data-p="${i}" aria-label="Show ${p.name}"><img src="${p.pic(160,160)}" alt=""></button>`).join('');
function present(i){const p=picks[i];if(stand.dataset.i===String(i))return;stand.dataset.i=i;[...pics.children].forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
  stand.innerHTML=`<div class="pcard is-new"><img src="${p.pic(640,640)}" alt=""><span><b>${p.name}</b><span class="earns">Earn ${naira(leastEarned(p))} or more</span><button class="btn btn-main" data-try="${p.id}">Try selling this</button></span></div>`;}
for(const kind of ['pointerover','focusin','click'])pics.addEventListener(kind,e=>{const b=e.target.closest('[data-p]');if(b)present(+b.dataset.p);});present(0);
const vow=$('vow');[...vow.childNodes].forEach(node=>{if(node.nodeType===3)node.replaceWith(...node.textContent.split(/(\s+)/).map(w=>w.trim()?Object.assign(document.createElement('span'),{className:'w',textContent:w}):w));});
const words=[...vow.querySelectorAll('.w,.pics')];
function read(){const r=vow.getBoundingClientRect(),done=(innerHeight*.86-r.top)/(innerHeight*.42+r.height*.6);words.forEach((w,i)=>w.classList.toggle('is-read',still||done>i/words.length));}
addEventListener('scroll',read,{passive:true});read();

// The bar rises from the bottom after the first product card, follows the page, and settles under the chat.
const bar=$('bar'),run=$('run');
function follow(){const r=run.getBoundingClientRect();bar.classList.toggle('is-up',r.top<innerHeight-160);bar.classList.toggle('is-docked',r.bottom<=innerHeight+1);}
// Once they've shared something, the same bar asks about that product.
function greet(){const t=shared();$('bar-text').innerHTML=t?`<b>Got a buyer at ${naira(t.price)}?</b> <span class="bar-item">${t.p.name}</span>`:'<b>See what you could earn from your WhatsApp</b> <span>Post one item, see who asks.<i> No stock needed.</i></span>';
  $('bar-acts').innerHTML=t?'<button class="btn btn-second bar-more" data-try>Try another</button><button class="btn btn-ink" data-buyer>Yes, I do</button>':'<button class="btn btn-ink" data-try>Try it<i>&nbsp;free</i></button>';}
document.addEventListener('click',e=>{const b=e.target.closest('[data-try]');if(b)trySelling(b.dataset.try||'headphones',true);if(e.target.closest('[data-buyer]'))gotBuyer();});
document.addEventListener('kamso-shared',greet);greet();addEventListener('scroll',follow,{passive:true});addEventListener('resize',follow);follow();

// The wallet: one balance, three things to do with it.
const uses=[['Smartphone','Airtime','To your own number',1000],['Zap','Electricity','Token for your meter',5000],['Send','Sent to Tunde','To a bank account',5000]];
const bal=$('bal'),slip=$('slip'),acts=$('acts');let left=20000,shown=20000,frame;
const entry=([ic,name,detail,sum],plus)=>`<li class="is-new">${icon(ic)}<span><b>${name}</b>${detail}</span><strong${plus?' class="plus"':''}>${plus?'+':'−'}${naira(sum)}</strong></li>`;
function count(){cancelAnimationFrame(frame);const from=shown,to=left,t0=performance.now();if(still||document.hidden){shown=to;bal.textContent=naira(to);return;}
  const step=t=>{const k=Math.min(1,(t-t0)/600),e=1-(1-k)**3;shown=Math.round((from+(to-from)*e)/10)*10;bal.textContent=naira(k===1?to:shown);if(k<1)frame=requestAnimationFrame(step);};frame=requestAnimationFrame(step);}
// New paper pushes the older lines down, out of the slot.
function print(){if(still)return;const h=slip.firstElementChild.offsetHeight;slip.animate([{transform:`translateY(${-h}px)`},{transform:'none'}],{duration:620,easing:'cubic-bezier(.3,.1,.3,1)'});}
function fresh(){left=20000;slip.innerHTML=entry(['ShoppingBag','Your sales','Money you’ve earned',20000],true);acts.querySelectorAll('[data-act]').forEach(b=>b.disabled=false);acts.querySelector('[data-again]')?.remove();count();}
acts.addEventListener('click',event=>{const b=event.target.closest('button');if(!b)return;if('again' in b.dataset){fresh();acts.querySelector('button').focus();return;}
  const use=uses[b.dataset.act];left-=use[3];b.disabled=true;slip.insertAdjacentHTML('afterbegin',entry(use));count();print();
  const next=acts.querySelector('[data-act]:not(:disabled)');if(!next)acts.insertAdjacentHTML('beforeend','<button data-again>Start again</button>');(next||acts.querySelector('[data-again]')).focus({preventScroll:true});});
fresh();

// The hand comes in, taps a question and leaves after about two seconds. Any touch sends it away.
if(!still)onView(dock,()=>setTimeout(()=>{
  const chip=dock.querySelector('[data-chip]');if(!chip||asked.size>1||joined||dock.querySelector('form,[data-chip=reseller]'))return;
  const box=dock.getBoundingClientRect(),c=chip.getBoundingClientRect(),x=c.left-box.left+c.width*.6,y=c.top-box.top+c.height*.45;
  dock.insertAdjacentHTML('beforeend','<span class="hand" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L6 14V4a2 2 0 0 1 4 0v5a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0z"/></svg></span>');
  const hand=dock.querySelector('.hand'),at=(dx,dy,s=1)=>({transform:`translate(${x+dx-15}px,${y+dy-4}px) scale(${s})`}),gone=()=>{hand.remove();chip.classList.remove('is-hinted');};
  dock.addEventListener('pointerdown',gone,{once:true});const lit=setTimeout(()=>chip.classList.add('is-hinted'),950);
  hand.animate([{opacity:0,...at(70,60)},{opacity:1,...at(0,0),offset:.32},{opacity:1,...at(0,0,.84),offset:.4},{opacity:1,...at(0,0),offset:.5},{opacity:1,...at(0,0),offset:.88},{opacity:0,...at(20,26)}],{duration:2600,easing:'ease-in-out'}).onfinish=()=>{clearTimeout(lit);gone();};
},500));
