// "Try selling first": pick one product, set a price, share it, then (if they want) leave a number so it's waiting at sign up.
// Pop-ups follow the app's sheet: soft frame, title bar, white body, buttons in the strip below. Steps change inside one sheet.
// Preview only: no number is sent or saved. The last product and price stay in this browser.
import {split,naira,lowest,icon} from './kamso.mjs';
import {productPicture,picFor} from './stand-ins.mjs';
import {read as placeNow,nameOf,feeText,reaches} from './place.mjs';
const local=id=>()=>`assets/${id}.jpg`,web=id=>(w,h)=>`https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=75`;
// Sample products, prices and descriptions. `area`/`state` is where the vendor sends it from (samples; digital products have no place). Categories are the app's own list. Photos: Aksistant samples and Unsplash (unsplash.com/license).
export const catalogue=[
  {id:'ankara-set',area:'Yaba',state:'Lagos',also:'clothes outfit',name:'Ankara two piece',detail:'Shirt and trousers',say:'Ankara shirt and trousers, brand new, with strong colours.',kind:'Fashion',vendor:18000,pic:(w,h)=>web('1790862303813-8fdee084284d')(w,h)+'&crop=top'},
  {id:'tote',area:'Surulere',state:'Lagos',also:'bag shopping',name:'Canvas tote',detail:'Medium, natural',say:'Brand new canvas totes, strong and big enough for every day.',kind:'Accessories',vendor:4000,pic:local('tote')},
  {id:'headphones',area:'Ikeja',state:'Lagos',also:'headset earphones',name:'Wireless headphones',detail:'Over ear, black',say:'Brand new wireless headphones, black, soft over the ear.',kind:'Electronics',vendor:15000,pic:web('1505740420928-5e560c06d30e')},
  {id:'body-mist',area:'Wuse',state:'Abuja',also:'perfume spray',name:'Body mist',detail:'100 ml',say:'Brand new body mist, 100 ml, easy to carry in your bag.',kind:'Beauty',vendor:6000,pic:web('1623143445418-40c192fa3d11')},
  {id:'journal',area:'Bodija',state:'Oyo',also:'journal jotter book',name:'Dot grid notebook',detail:'A5, blue',say:'Brand new A5 notebooks, blue, with dot grid pages.',kind:'Stationery',vendor:3000,pic:local('journal')},
  {id:'candle',area:'Lekki',state:'Lagos',also:'scented light',name:'Glass candle',detail:'Burns for 30 hours',say:'Brand new glass candles that burn for about 30 hours.',kind:'Home',vendor:4500,pic:web('1603006905003-be475563bc59')},
  {id:'ankara-fabric',area:'Sabon Gari',state:'Kano',also:'cloth material',name:'Ankara fabric',detail:'6 yards',say:'Brand new Ankara, 6 yards each, with strong colours.',kind:'Fashion',vendor:9000,pic:web('1593803926640-0c663fabfaf5')},
  {id:'hand-cream',area:'Garki',state:'Abuja',also:'lotion',name:'Hand cream',detail:'75 ml',say:'Brand new hand cream, 75 ml, small enough for your bag.',kind:'Beauty',vendor:3500,pic:web('1616750819456-5cdee9b85d22')},
  {id:'spices',area:'Onitsha',state:'Anambra',also:'seasoning cooking',name:'Kitchen spice set',detail:'12 jars',say:'Brand new spice sets, 12 filled glass jars in each one.',kind:'Food and drink',vendor:5000,pic:web('1599536884823-1bc4fb5f9dea')},
  {id:'budget-planner',also:'money template',name:'Weekly budget planner',detail:'PDF download',say:'It’s a weekly budget planner you can print or use on your phone.',kind:'Digital resources',vendor:2500,pic:local('budget-planner')},
  {id:'novel',area:'Bodija',state:'Oyo',also:'story',name:'Paperback novel',detail:'320 pages',say:'Brand new paperback novels, 320 pages.',kind:'Books',vendor:3500,pic:web('1591951425600-d09958978584')}
];
// A short list for the pop-up. Call these best sellers only once real orders show it.
const picks=['tote','headphones','body-mist','candle','ankara-set','journal'];
export const kinds=[...new Set(catalogue.map(p=>p.kind))];
// Products from the live catalogue (catalogue-data.mjs) are added here, so they can go through Try it free too.
const extra=new Map();
export const register=list=>{for(const p of list)extra.set(p.id,p);document.dispatchEvent(new Event('kamso-shared'));};
export const find=id=>extra.get(id)||catalogue.find(p=>p.id===id);
export const leastEarned=p=>p.earn??split(p.vendor,lowest(p.vendor)).earn;
export const firstPrice=p=>Math.max(lowest(p.vendor),Math.round(p.vendor*1.3/100)*100);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const shared=()=>{try{const t=JSON.parse(localStorage.getItem('kamso-shared')),p=find(t?.id);return p&&t.price>=lowest(p.vendor)?{p,price:t.price}:null;}catch{return null;}};
const keep=t=>{try{t?localStorage.setItem('kamso-shared',JSON.stringify(t)):localStorage.removeItem('kamso-shared');}catch{}document.dispatchEvent(new Event('kamso-shared'));};

// The picture they post: the product with their own price on it. No Aksistant name, so it stays their sale.
const photos={},photoOf=p=>photos[p.id]??=new Promise(ok=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=()=>{delete photos[p.id];ok(null);};i.src=picFor(p)(1080,1350);});
const font=document.fonts.load('750 136px PlusJakartaSans').catch(()=>{});
export async function picture(canvas,p,price){
  const key=canvas.key=p.id+price;const [photo]=await Promise.all([photoOf(p),font]);if(canvas.key!==key)return false;
  const c=canvas.getContext('2d'),W=canvas.width=1080,H=canvas.height=1350;c.fillStyle='#e9e6ef';c.fillRect(0,0,W,H);
  if(photo){const s=Math.max(W/photo.naturalWidth,H/photo.naturalHeight),w=photo.naturalWidth*s,h=photo.naturalHeight*s;c.drawImage(photo,(W-w)/2,(H-h)/2,w,h);}
  const sum=naira(price),big='750 136px PlusJakartaSans',small='600 50px PlusJakartaSans';
  c.letterSpacing='-5px';c.font=big;const wide=c.measureText(sum).width;c.letterSpacing='-1px';c.font=small;
  const w=Math.max(wide,c.measureText(p.name).width)+112,x=56,y=H-56-290;
  c.fillStyle='#fff';c.beginPath();c.roundRect(x,y,w,290,[56,56,56,16]);c.fill();
  c.fillStyle='#565b68';c.fillText(p.name,x+56,y+98);c.fillStyle='#191c20';c.letterSpacing='-5px';c.font=big;c.fillText(sum,x+52,y+232);
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label',`The picture to share: ${p.name} at ${sum}`);return !!photo;
}

// One price to type or drag, and what they'd earn. Used on the page and in the sheet.
export function priceControl(root,p,start,change){
  const low=lowest(p.vendor),high=Math.ceil(p.vendor*2/500)*500,id='price-'+Math.random().toString(36).slice(2,7);let price=start,shown=0,frame;
  root.innerHTML=`<label class="try-label" for="${id}">Your price</label><div class="typed"><span aria-hidden="true">₦</span><input id="${id}" inputmode="numeric" autocomplete="off" aria-describedby="${id}-low"></div>
  <input class="range" type="range" min="${low}" max="${high}" step="50" aria-label="Your price"><p class="try-low" id="${id}-low" role="status"></p>
  <div class="try-earn"><span>${icon('Wallet')}You’d earn</span><strong></strong></div>`;
  const $=s=>root.querySelector(s),typed=$('.typed input'),range=$('.range'),note=$('.try-low'),earn=$('.try-earn strong');
  const count=to=>{cancelAnimationFrame(frame);const from=shown,t0=performance.now();if(still||!from||document.hidden){earn.textContent=naira(shown=to);return;}frame=requestAnimationFrame(function step(t){const k=Math.min(1,(t-t0)/260);shown=Math.round(from+(to-from)*(1-(1-k)**3));earn.textContent=naira(shown);if(k<1)frame=requestAnimationFrame(step);});};
  const set=(n,from)=>{price=n;if(from!=='typed')typed.value=n.toLocaleString('en-NG');if(from!=='range')range.value=n;range.style.setProperty('--at',(range.value-low)/(high-low)*100+'%');range.setAttribute('aria-valuetext',naira(n));count(split(p.vendor,n).earn);change(n);};
  const say=bad=>{note.innerHTML=bad?`${icon('CircleAlert')}<span>The vendor needs at least ${naira(low)}, so we’ve set it to that.</span>`:`<span>The lowest price is ${naira(low)}.</span>`;note.classList.toggle('is-bad',!!bad);};
  range.addEventListener('input',()=>{say();set(+range.value,'range');});
  typed.addEventListener('focus',()=>typed.select());
  typed.addEventListener('input',()=>{const n=+typed.value.replace(/\D/g,'').slice(0,7);typed.value=n?n.toLocaleString('en-NG'):'';if(n>=low){say();set(n,'typed');}});
  typed.addEventListener('blur',()=>{const n=+typed.value.replace(/\D/g,'');if(n&&n<low){say(true);set(low);}else set(n||price);});
  typed.addEventListener('keydown',e=>{if(e.key==='Enter')typed.blur();});
  say();set(price);
}

// Photos shimmer until they arrive, like the app.
for(const type of ['load','error'])document.addEventListener(type,e=>{if(e.target.tagName==='IMG')e.target.classList.add('is-in');},true);
// The app's busy button: same label, a small spinner, no second tap.
export function busy(b){if(!b)return()=>{};b.disabled=true;b.setAttribute('aria-busy','true');b.insertAdjacentHTML('beforeend','<span class="spin" aria-hidden="true"></span>');return()=>{b.disabled=false;b.removeAttribute('aria-busy');b.querySelector('.spin')?.remove();};}
const wait=ms=>new Promise(r=>setTimeout(r,ms));

document.body.insertAdjacentHTML('beforeend','<dialog class="sheet" aria-labelledby="sheet-title"></dialog>');
const box=document.querySelector('dialog.sheet'),$=s=>box.querySelector(s);
let item,price,message,file,choosing,prices={};
// A short alert. It sits inside the open sheet so it shows above it.
let alertTimer;function alertly(text,name='Check'){document.querySelector('.alertly')?.remove();(box.open?box:document.body).insertAdjacentHTML('beforeend',`<div class="alertly" role="status">${icon(name)}<span>${text}</span></div>`);clearTimeout(alertTimer);alertTimer=setTimeout(()=>document.querySelector('.alertly')?.remove(),4200);}
function show(step,{title,body,foot,cheer}){
  document.querySelector('.alertly')?.remove();const swap=box.open&&box.dataset.step;box.dataset.step=step;
  box.innerHTML=`<div class="sheet-in${swap?' is-swap':''}">${cheer||''}<header class="sheet-head${cheer?' is-bare':''}"><h2 id="sheet-title" tabindex="-1">${title}</h2><button class="sheet-x" data-do="close" aria-label="Close">${icon('X')}</button></header><div class="sheet-body">${body}</div></div><footer class="sheet-foot">${foot}</footer>`;
  if(!box.open){document.documentElement.classList.add('is-trying');box.showModal();}$('#sheet-title').focus({preventScroll:true});
}
function shut(then){if(box.classList.contains('is-leaving'))return;const end=()=>{box.classList.remove('is-leaving');box.close();box.dataset.step='';document.documentElement.classList.remove('is-trying');then?.();};if(still)return end();box.classList.add('is-leaving');setTimeout(end,170);}
// Where the customer is (chosen in the Catalogue) shows under the product, with the delivery fee when it's known.
const toLine=()=>{const place=placeNow();if(!place||item.digital||!item.areas||!reaches(item,place))return '';const fee=feeText(item,place);return `<br>For a customer in ${nameOf(place)}${fee?`. Delivery is ${fee}`:''}`;};
const row=end=>`<div class="sheet-item">${productPicture(item,160)}<p><b>${item.name}</b>${end||item.detail+toLine()}</p></div>`;
const button=(text,act,style='main',ic='')=>`<button class="btn btn-${style}" data-do="${act}">${ic&&icon(ic)}${text}</button>`;
// Their own picture with their price, and what happens next beside it.
const snap=beside=>`<div class="cheer c-reseller pat pat-tags" aria-hidden="true"><figure>${productPicture(item,400)}<figcaption>${naira(price)}</figcaption></figure>${beside}</div>`;
const demo=text=>`<p class="sheet-demo">${icon('Info')}<span>${text}</span></p>`;

function priceStep(){
  if(choosing)return pickStep();
  show('price',{title:'Set your price',body:row()+'<div class="sheet-price"></div>',foot:button('Continue','share')});
  priceControl($('.sheet-price'),item,price,n=>price=n);
}
// From the home page: products scroll on the right (along the top on phones), the price is on the left.
function pickStep(){
  prices[item.id]=price;const list6=picks.includes(item.id)?picks.map(find):[item,...picks.map(find)];
  show('pick',{title:'See what you’d earn',body:`<div class="pick"><div class="pick-set"><p class="sheet-lead">Set your price, share it and see who asks. It’s free, and you don’t need an account.</p><p class="pick-name" aria-live="polite"></p><div class="sheet-price"></div></div><div class="pick-side"><div class="pick-top"><h3 id="pick-title">Easy ones to start with</h3><a href="catalogue.html">See all</a></div><div class="pick-list" role="group" aria-labelledby="pick-title">${list6.map(p=>`<button data-pick="${p.id}"><img src="${picFor(p)(400,400)}" alt="" loading="lazy"><i>${naira(prices[p.id]??firstPrice(p))}</i><b>${p.name}</b><small>Earn ${naira(leastEarned(p))} or more</small></button>`).join('')}</div></div></div>`,
    foot:'<a class="btn btn-second" href="catalogue.html">See all products</a>'+button('Continue','share')});
  const list=$('.pick-list'),choose=(p,n)=>{begin(p,n);for(const b of list.children)b.setAttribute('aria-pressed',b.dataset.pick===p.id);$('.pick-name').innerHTML=`<b>${p.name}</b> ${p.detail}`;const tag=list.querySelector('[aria-pressed=true] i');priceControl($('.sheet-price'),p,n,v=>{price=prices[p.id]=v;tag.textContent=naira(v);});};
  list.addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(b&&b.dataset.pick!==item.id){const p=find(b.dataset.pick);choose(p,prices[p.id]??firstPrice(p));}});
  choose(item,price);const on=list.querySelector('[aria-pressed=true]');list.scrollTop=on.offsetTop-12;list.scrollLeft=on.offsetLeft-20;
}
const words=()=>{const place=placeNow(),fee=place&&!item.digital&&item.areas&&reaches(item,place)?feeText(item,place):'';return `I have a few of these for sale. ${item.say} Hit me up if you’re interested. The price is ${naira(price)}.${fee?` Delivery to ${nameOf(place)} is ${fee}.`:''}`;};
function shareStep(){
  // A message they changed keeps their words; only the price in it is updated.
  message=message&&!message.auto?{text:message.text.replaceAll(naira(message.price),naira(price)),auto:false,price}:{text:words(),auto:true,price};
  show('share',{title:'Share and see who asks',
    body:`<p class="sheet-lead">The picture and message go together.</p><div class="post is-making"><canvas></canvas><label class="try-label" for="post-words">Your message <span>(tap to change it)</span></label><textarea id="post-words" rows="4"></textarea></div>`,
    foot:button('Back','price','second')+button('Copy text','copy','second')+button('Share image','send','main','Share2')});
  const area=$('textarea'),fit=()=>{area.style.height='auto';area.style.height=area.scrollHeight+2+'px';};area.value=message.text;fit();let wide=0;new ResizeObserver(()=>{if(wide!==area.clientWidth){wide=area.clientWidth;fit();}}).observe(area);area.addEventListener('input',()=>{message={text:area.value,auto:false,price};fit();});
  file=null;const canvas=$('canvas'),mine=item,go=$('.sheet-foot .btn-main'),ready=busy(go),failed=()=>{ready();go.textContent='Try again';go.dataset.do='share';alertly('The photo didn’t load. Check your connection.','CircleAlert');};
  picture(canvas,item,price).then(ok=>{if(!canvas.isConnected)return;canvas.parentNode.classList.remove('is-making');if(!ok)return failed();canvas.toBlob(b=>{if(!canvas.isConnected)return;if(!b)return failed();file=new File([b],`${mine.id}.jpg`,{type:'image/jpeg'});ready();},'image/jpeg',.9);});
}
const copyWords=()=>navigator.clipboard.writeText(message.text).then(()=>true,()=>false);
// Share opens the device's own share menu with the picture and message together.
// A browser without one saves the picture instead, and says so.
// Some apps keep only the picture, so the message is copied too.
async function send(){
  if(!file)return alertly('The picture is still loading. Try again in a moment.','Clock');
  if(!navigator.canShare?.({files:[file],text:message.text}))return save();
  const copied=copyWords(),done=busy($('.sheet-foot .btn-main'));
  try{await navigator.share({files:[file],text:message.text});doneStep();if(await copied)alertly('Your message is copied too, in case you need to paste it');}
  catch(e){done();if(e.name==='AbortError')return;save();}
}
async function save(){
  const copied=copyWords(),a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(file),download:file.name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  const ok=await copied;doneStep('Nice one. Now post it');alertly(`This browser can’t share, so we saved the image${ok?' and copied the text':''}`,'Download');
}
function doneStep(title='Nice one. It’s out there'){
  keep({id:item.id,price});
  show('done',{title,cheer:snap('<div class="hope"><p><span class="typing"><i></i><i></i><i></i></span></p><small>The reply you’re waiting for</small></div>'),
    body:`<p class="sheet-lead">Got a message like that? Come back here. We’ll help you collect the money, then the vendor delivers to your buyer.</p>
    <form class="sheet-form" id="keep-form" novalidate><label class="try-label" for="keep-phone">Where can we reach you? <span>(optional)</span></label><div class="field">${icon('Phone')}<input id="keep-phone" type="tel" autocomplete="tel" placeholder="0803 000 0000" aria-describedby="keep-why keep-err"></div><p class="try-low is-bad" id="keep-err" role="alert"></p><p id="keep-why">We’ll keep this for when you open an account, and may check in once on WhatsApp. In this preview, nothing is sent or saved.</p></form>`,
    foot:button('Not now','later','second')+'<button class="btn btn-main" form="keep-form">Keep it for me</button>'});
  const reply=$('.hope p');wait(still?0:1500).then(()=>{reply.textContent='I want one. How do I pay?';reply.classList.add('is-said');});
}
const joinStep=()=>show('join',{title:'Add this to your shop?',body:`<p class="sheet-lead">You tried selling this before you joined.</p>${row()}<dl class="facts-list"><div><dt>Your price</dt><dd>${naira(price)}</dd></div><div class="me"><dt>You earn</dt><dd>${naira(split(item.vendor,price).earn)}</dd></div></dl>${demo('You’d see this in the Aksistant app, right after opening your free account.')}`,foot:button('Not now','close','second')+button('Add to my shop','added')});
const colours=['#2b1150','#ffb31f','#ff7456','#31bd7c','#c4b5fd'];
const confetti=()=>still?'':`<div class="confetti" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i style="left:${(i*4.7+3)%97}%;--d:${(i%7)*.09}s;--c:${colours[i%5]};--r:${(i*53)%360+180}deg"></i>`).join('')}</div>`;
function addedStep(){keep(null);show('added',{title:'It’s in your shop',cheer:snap(`<div class="hope"><p class="is-said is-mine">${icon('Check')}Ready to sell</p></div>${confetti()}`),body:`<p class="sheet-lead">Now send your buyer a payment link. Once they pay, the vendor delivers it to them.</p>${demo('This is the last step of the preview. The real one happens in the app.')}`,foot:button('Close','close','second')+'<a class="btn btn-main" href="https://muidemakz.com/aksistant/" target="_top">Open the Aksistant app</a>'});}
const back=text=>shut(()=>{alertly(text);const s=document.getElementById('bar')||document.querySelector('[data-again]');if(still||!s)return;if(s.id!=='bar')s.scrollIntoView({block:'center',behavior:'smooth'});s.animate([{translate:'0 0'},{translate:'0 -10px'},{translate:'0 0'}],{duration:480,delay:250,easing:'ease-out'});});
const acts={
  price:priceStep,share:shareStep,send,added(){busy($('.sheet-foot .btn-main'));wait(700).then(()=>box.dataset.step==='join'&&addedStep());},close:()=>shut(),later:()=>back('It’s kept on this device'),
  async copy(){if(await copyWords())alertly('Message copied','Copy');else{alertly('Press and hold the message to copy it','CircleAlert');$('textarea')?.select();}},
};
box.addEventListener('click',e=>{if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)shut();return;}const b=e.target.closest('[data-do]');if(b)acts[b.dataset.do]();});
box.addEventListener('cancel',e=>{e.preventDefault();shut();});
box.addEventListener('submit',e=>{e.preventDefault();const f=$('#keep-phone'),n=f.value.replace(/[^\d+]/g,'').replace(/^\+?234/,'0');if(!/^0[789]\d{9}$/.test(n)){f.setAttribute('aria-invalid','true');$('#keep-err').innerHTML=icon('CircleAlert')+'<span>Enter an 11 digit phone number, like 0803 000 0000.</span>';f.focus();return;}busy($('.sheet-foot .btn-main'));wait(700).then(()=>box.dataset.step==='done'&&back(`${item.name} is kept for you`));});

const begin=(p,n)=>{if(item!==p)message=null;item=p;price=n;};
// From the home page, people can still switch product inside the pop-up.
export function trySelling(id,choose=false){const p=find(id);if(!p)return;choosing=choose;message=null;prices={};begin(p,firstPrice(p));priceStep();}
export function gotBuyer(){const t=shared();if(t){begin(t.p,t.price);joinStep();}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sell]');if(b)trySelling(b.dataset.sell);});

// Someone back from WhatsApp picks up where they stopped.
function again(){const t=shared();document.querySelectorAll('[data-again]').forEach(s=>{s.hidden=!t;if(!t)return;s.innerHTML=`${productPicture(t.p,160)}<p><b>${t.p.name} at ${naira(t.price)}</b>Got a buyer? We’ll help you collect the money.</p><button class="btn btn-main">Someone wants it</button>`;s.querySelector('button').addEventListener('click',gotBuyer);});}
document.addEventListener('kamso-shared',again);again();
