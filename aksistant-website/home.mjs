import {split,naira,icon} from './kamso.mjs';
import {find,leastEarned,shared,gotBuyer,trySelling,busy} from './try.mjs';
import {productPicture,picFor} from './stand-ins.mjs';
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
  // The pill is the whole price: the vendor's price, then the markup shared by the seller and Aksistant. The vendor's own fee is explained later.
  [['vendor',5000],['you',sum.earn],['kamso',sum.fee]].forEach(([who,n],i)=>{$('pill').children[i].style.flexGrow=n;$('to-'+who).textContent=naira(n);});
  $('out-item').textContent=naira(price);$('out-total').textContent=$('out-held').textContent=naira(price+1500);$('out-soon').textContent=naira(sum.earn);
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

// Categories are the app's own list. Photos: Aksistant samples and Unsplash (unsplash.com/license).
const web=id=>`https://images.unsplash.com/photo-${id}?w=640&h=800&fit=crop&auto=format&q=70`;
const list=[['Fashion',web('1552710307-537199cd41c0')],['Home','assets/flask.jpg'],['Electronics',web('1505740420928-5e560c06d30e')],['Accessories','assets/tote.jpg'],['Beauty',web('1623143445418-40c192fa3d11')],['Stationery','assets/journal.jpg'],['Food and drink',web('1599536884823-1bc4fb5f9dea')],['Digital resources','assets/budget-planner.jpg'],['Books',web('1495446815901-a7297e633e8d')],['Fashion',web('1593803926640-0c663fabfaf5')]].slice(0,9);
// An even count keeps the up-and-down rhythm unbroken where the loop joins.
const row=list.concat([['Beauty',web('1616750819456-5cdee9b85d22')]]).map(([name,src])=>`<li><a href="catalogue.html?c=${encodeURIComponent(name)}" draggable="false"><img src="${src}" alt="" loading="lazy"><b>${name}</b></a></li>`).join('');
$('track').innerHTML=`<ul>${row}</ul><ul aria-hidden="true">${row.replaceAll('<a ','<a tabindex="-1" ')}</ul>`;
// A strip that drifts on its own, stops under the pointer, and can be swiped, dragged or moved with the arrow keys.
// Its content is in there twice, so it loops without a seam. Used for the categories and the brands.
function strip(track){let pos=0,held=false,moved=false,rest=0,fromX=0,fromLeft=0;const half=()=>track.scrollWidth/2,wrap=x=>{const w=half();return ((x%w)+w)%w;};
let then=0;const drift=now=>{const gone=Math.min(now-then,50);then=now;if(now>rest&&!held&&!track.matches(':hover,:focus,:focus-within')){if(Math.abs(pos-track.scrollLeft)>2)pos=track.scrollLeft;pos=wrap(pos+gone*.03);track.scrollLeft=pos;}requestAnimationFrame(drift);};if(!still)requestAnimationFrame(drift);
track.addEventListener('pointerdown',e=>{rest=performance.now()+3000;if(e.pointerType!=='mouse'){if(track.scrollLeft<400)track.scrollLeft+=half();return;}held=true;moved=false;fromX=e.clientX;fromLeft=track.scrollLeft;});
track.addEventListener('pointermove',e=>{if(!held)return;if(!e.buttons){held=false;return;}if(!moved){if(Math.abs(e.clientX-fromX)<6)return;moved=true;track.classList.add('is-held');track.setPointerCapture(e.pointerId);}track.scrollLeft=wrap(fromLeft-(e.clientX-fromX));});
for(const end of ['pointerup','pointercancel'])track.addEventListener(end,()=>{held=false;rest=performance.now()+3000;track.classList.remove('is-held');});
// A drag is not a click on the category under it.
track.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false;}},true);
track.addEventListener('keydown',e=>{const by={ArrowRight:1,ArrowLeft:-1}[e.key];if(!by)return;e.preventDefault();track.scrollLeft=wrap(track.scrollLeft);if(by<0&&track.scrollLeft<340)track.scrollLeft+=half();track.scrollBy({left:by*336,behavior:still?'auto':'smooth'});});
}
strip($('track'));strip($('brands'));

// The chat: written answers first, then early access in the same conversation.
// Nothing is there before people are: a message lands, three dots show for a second, the answer appears word by word, and only then the next choices.
const log=$('log'),dock=$('dock'),chatBox=document.querySelector('.chat-box'),asked=new Set();let joined=false,joining=false,wants='';
const questions=[
  ['Is it free to join?','Yes.','There’s no joining fee and no monthly plan. Aksistant only earns when you do.'],
  ['When do I get my money?','48 hours after delivery.','Aksistant holds the payment until then, and it goes into your Aksistant wallet.'],
  ['Who handles delivery?','The vendor does.','It’s their stock, so they deliver to your buyer for you. Your buyer sees the delivery price for their area before they pay.'],
  ['Is it safe for my buyer?','They pay Aksistant, not a stranger.','They get a receipt and a link to follow the order, and the money is held until after delivery.'],
  ['Can I sell my own stock too?','Yes, list it as a vendor.','You can sell it in your own shop, and other Aksistant sellers can offer it in theirs.']
];
const add=(html,kind)=>{log.insertAdjacentHTML('beforeend',`<div class="${kind} is-new">${html}</div>`);toEnd();return log.lastElementChild;};
const toEnd=()=>log.scrollTo({top:log.scrollHeight,behavior:still?'auto':'smooth'});
// One exchange at a time. If someone asks for something else halfway, the current one finishes at once.
let talk=Promise.resolve(),rush=false;const waits=new Set();
const wait=ms=>new Promise(done=>{if(rush)return done();const end=()=>{clearTimeout(id);waits.delete(end);done();},id=setTimeout(end,ms);waits.add(end);});
function say(mine,reply,next,focus){
  const before=talk;rush=true;[...waits].forEach(end=>end());
  return talk=before.then(async()=>{rush=false;
    const held=dock.contains(document.activeElement);dock.inert=true;dock.classList.add('is-waiting');dock.classList.remove('is-calling');if(held)log.focus({preventScroll:true});
    if(mine){add(mine,'ask');await wait(450);}
    const item=add('<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>','reply');item.setAttribute('aria-busy','true');await wait(1100);
    item.innerHTML=reply;const words=still?[]:spell(item);item.removeAttribute('aria-busy');toEnd();
    for(const w of words){w.classList.add('is-said');await wait(60);}
    await wait(250);next();dock.inert=false;dock.classList.remove('is-waiting');toEnd();
    if(focus&&(held||document.activeElement===log||document.activeElement===document.body))(dock.querySelector('input')||dock.querySelector('button'))?.focus({preventScroll:true});});}
// The whole answer is in the page from the start, so a screen reader reads it once; only its words fade in.
function spell(el){const texts=[],walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);while(walk.nextNode())texts.push(walk.currentNode);
  for(const node of texts)node.replaceWith(...node.textContent.split(/(\s+)/).filter(Boolean).map(w=>w.trim()?Object.assign(document.createElement('span'),{className:'said-word',textContent:w}):w));return [...el.querySelectorAll('.said-word')];}
// The gold highlight: this is the step that needs an answer.
const callOut=()=>dock.classList.add('is-calling');
function chips(title,items){dock.innerHTML=`<p>${title}</p><div class="chips">${items.map(([id,text,main])=>`<button data-chip="${id}"${main?' class="go"':''}>${text}</button>`).join('')}</div>`;}
function menu(){const left=questions.map((q,i)=>[i,q[0]]).filter(([i])=>!asked.has(i));if(joined&&!left.length){dock.hidden=true;return;}chips(left.length?'Ask next':'Ready?',joined?left:[...left,['join','Get early access',true]]);}
function ask(i,focus=true){const [q,lead,rest]=questions[i];asked.add(i);return say(q,`<b>${lead}</b>${rest}`,menu,focus);}
function join(role,focus){joining=true;if(role)return pick(role,'I’d like early access',focus);
  return say('I’d like early access','<b>Good to have you.</b>What would you like to do on Aksistant?',()=>{chips('Choose one',[['reseller','Sell without buying stock',true],['vendor','Supply products',true],['back','Back to questions']]);callOut();},focus);}
function pick(role,mine=role==='vendor'?'Supply products':'Sell without buying stock',focus=true){wants=role;
  return say(mine,'<b>Where should we send your invite?</b>We’ll only use it to contact you about Aksistant.',()=>{
    dock.innerHTML='<form class="join" novalidate><label for="mail">Email address</label><button type="button" class="join-x" data-chip="back" aria-label="Back to questions" title="Back to questions">'+icon('X')+'</button><input id="mail" type="email" autocomplete="email" placeholder="name@example.com" aria-describedby="mail-err"><input class="join-site" name="site" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn btn-main">Send</button><span class="err" id="mail-err" role="alert"></span></form>';callOut();},focus);}
dock.addEventListener('click',event=>{const id=event.target.closest('[data-chip]')?.dataset.chip;if(id===undefined)return;
  if(id==='join')location.href='join.html';else if(id==='back'){joining=false;dock.classList.remove('is-calling');menu();dock.querySelector('button')?.focus({preventScroll:true});}else if(id==='reseller'||id==='vendor')pick(id);else ask(+id);});
dock.addEventListener('submit',async event=>{event.preventDefault();const mail=$('mail');
  if(!mail.value.trim()||!mail.checkValidity()){mail.setAttribute('aria-invalid','true');$('mail-err').textContent='Enter an email address like name@example.com.';mail.focus();return;}
  if(mail.readOnly)return;mail.readOnly=true;mail.removeAttribute('aria-invalid');$('mail-err').textContent='';const ready=busy(dock.querySelector('.btn-main')),email=mail.value.trim();let problem='That didn’t go through. Check your connection and try again.';
  try{const [reply]=await Promise.all([fetch('api/early-access',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,role:wants,site:dock.querySelector('.join-site').value}),signal:AbortSignal.timeout(15000)}),new Promise(r=>setTimeout(r,700))]);
    if(reply.ok)problem='';else if([400,429,503].includes(reply.status))problem=(await reply.json().catch(()=>({}))).error||problem;}catch{}
  if(!problem)joined=true;if(!mail.isConnected)return;
  if(problem){ready();mail.readOnly=false;mail.setAttribute('aria-invalid','true');$('mail-err').textContent=problem;mail.focus();return;}
  const sent=document.createElement('div');sent.textContent=email;say(sent.innerHTML,'<b>You’re on the list.</b>We’ll email you when it’s your turn to join. You can keep asking questions here.',menu,true);});
// Puts the whole chat box in view, between the header and the bottom edge. Pictures loading above can push it away, so it checks again until it's settled.
function land(smooth){const top=document.querySelector('.top').offsetHeight,aim=()=>{const b=chatBox.getBoundingClientRect(),room=innerHeight-top;return Math.round(b.height>room?b.bottom-innerHeight+8:b.top-top-(room-b.height)/2);};
  let off=false;const stop=()=>off=true;for(const k of ['wheel','touchstart','keydown','pointerdown'])addEventListener(k,stop,{once:true,passive:true});
  scrollBy({top:aim(),behavior:smooth&&!still?'smooth':'instant'});
  return new Promise(done=>{let last=NaN,calm=0,n=0;const look=setInterval(()=>{const y=scrollY;calm=y===last?calm+1:0;last=y;
    if(!off&&calm>=2&&Math.abs(aim())>4){scrollBy({top:aim(),behavior:'instant'});calm=0;}
    if(calm===3)done();if(++n>50||off){clearInterval(look);done();}},100);});}
// Early access from any button: go to the chat first, then start talking.
let begun=false;
async function start(role,smooth){begun=true;const open=!joined&&!joining;joining||=open;
  await land(smooth);if(open)join(role,true);else if(!joined&&!dock.inert){dock.classList.remove('is-calling');void dock.offsetWidth;callOut();}}
document.addEventListener('click',event=>{const link=event.target.closest('[data-join]');if(!link)return;event.preventDefault();start(link.dataset.join||undefined,true);});
if(new URLSearchParams(location.search).has('join'))location.replace('join.html');else onView(chatBox,()=>{if(!begun)ask(0,false);});

// The sentence after the story fills in word by word as it is read.
// Pictures in the sentence switch the card beside it.
const pics=$('pics'),stand=$('show'),picks=['tote','ankara-set','headphones','journal'].map(find);
pics.innerHTML=picks.map((p,i)=>`<button data-p="${i}" aria-label="Show ${p.name}">${productPicture(p,160)}</button>`).join('');
function present(i){const p=picks[i];if(stand.dataset.i===String(i))return;stand.dataset.i=i;[...pics.children].forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
  stand.innerHTML=`<div class="pcard is-new">${productPicture(p,640)}<span><b>${p.name}</b><span class="earns">Earn ${naira(leastEarned(p))} or more</span><button class="btn btn-main" data-try="${p.id}">Try selling this</button></span></div>`;}
for(const kind of ['pointerover','focusin','click'])pics.addEventListener(kind,e=>{const b=e.target.closest('[data-p]');if(b)present(+b.dataset.p);});present(0);
const vow=$('vow');[...vow.childNodes].forEach(node=>{if(node.nodeType===3)node.replaceWith(...node.textContent.split(/(\s+)/).map(w=>w.trim()?Object.assign(document.createElement('span'),{className:'w',textContent:w}):w));});
const words=[...vow.querySelectorAll('.w,.pics')];
function read(){const r=vow.getBoundingClientRect(),done=(innerHeight*.86-r.top)/(innerHeight*.42+r.height*.6);words.forEach((w,i)=>w.classList.toggle('is-read',still||done>i/words.length));}
addEventListener('scroll',read,{passive:true});read();

// The bar rises from the bottom after the first product card, follows the page, steps aside for the chat, and settles under it.
const bar=$('bar'),run=$('run'),gap=()=>parseFloat(getComputedStyle(bar).bottom)||0;let called=false,calls=[];
// To catch the eye, a gold line runs round it twice and the pictures change. It lasts under five seconds, when the bar first
// arrives and again at the fees and the wallet, so it never moves the whole time someone is reading.
const offers=['headphones','tote','ankara-set','candle'].map(find);
const offer=p=>{const pic=$('bar-pic');if(!pic.querySelector('i'))pic.innerHTML=offers.map(o=>`<img src="${picFor(o)(160,160)}" alt="" data-id="${o.id}">`).join('')+'<i></i>';pic.querySelectorAll('img').forEach(m=>m.classList.toggle('is-on',m.dataset.id===p.id));pic.querySelector('i').textContent='+'+naira(leastEarned(p));};
function call(){if(still||bar.classList.contains('is-docked'))return;calls.forEach(clearTimeout);bar.classList.remove('is-calling');void bar.offsetWidth;bar.classList.add('is-calling');calls=shared()?[]:[1,2,3,0].map((n,i)=>setTimeout(()=>offer(offers[n]),(i+1)*1100));}
for(const id of ['fees','wallet'])onView($(id).querySelector('h2'),call);
function follow(){const r=run.getBoundingClientRect();const docked=r.bottom<=innerHeight-gap(),chatting=chatBox.getBoundingClientRect().top<innerHeight*.6;bar.classList.toggle('is-up',docked||r.top<innerHeight-160&&!chatting);bar.classList.toggle('is-docked',docked);if(!called&&bar.classList.contains('is-up')){called=true;call();}}
// Once they've shared something, the same bar asks about that product.
function greet(){const t=shared();$('bar-text').innerHTML=t?`<b>Got a buyer at ${naira(t.price)}?</b> <span class="bar-item">${t.p.name}</span>`:'<b>See what you could earn from your WhatsApp</b> <span>Post one item, see who asks. No stock needed.</span>';
  if(t)$('bar-pic').innerHTML=`<img class="is-on" src="${picFor(t.p)(160,160)}" alt="">`;else offer(offers[0]);
  $('bar-acts').innerHTML=t?'<button class="btn btn-second bar-more" data-try>Try another</button><button class="btn btn-gold" data-buyer>Yes, I do</button>':'<button class="btn btn-gold" data-try>Try it<i>&nbsp;free</i></button>';}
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
if(!still)onView(dock,()=>setTimeout(async()=>{await talk;
  const chip=dock.querySelector('[data-chip]');if(!chip||asked.size>1||joined||dock.querySelector('form,[data-chip=reseller]'))return;
  const box=dock.getBoundingClientRect(),c=chip.getBoundingClientRect(),x=c.left-box.left+c.width*.6,y=c.top-box.top+c.height*.45;
  dock.insertAdjacentHTML('beforeend','<span class="hand" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L6 14V4a2 2 0 0 1 4 0v5a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0z"/></svg></span>');
  const hand=dock.querySelector('.hand'),at=(dx,dy,s=1)=>({transform:`translate(${x+dx-15}px,${y+dy-4}px) scale(${s})`}),gone=()=>{hand.remove();chip.classList.remove('is-hinted');};
  dock.addEventListener('pointerdown',gone,{once:true});const lit=setTimeout(()=>chip.classList.add('is-hinted'),950);
  hand.animate([{opacity:0,...at(70,60)},{opacity:1,...at(0,0),offset:.32},{opacity:1,...at(0,0,.84),offset:.4},{opacity:1,...at(0,0),offset:.5},{opacity:1,...at(0,0),offset:.88},{opacity:0,...at(20,26)}],{duration:2600,easing:'ease-in-out'}).onfinish=()=>{clearTimeout(lit);gone();};
},500));

