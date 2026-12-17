// The catalogue page: search, narrow by category, say where your customer is, then pick one product to try selling. `perPage` products at a time.
// Products come from the server when there is one (catalogue-data.mjs). "Where is your customer?" shows only what can be delivered there.
import {naira,icon} from './kamso.mjs';
import {kinds as sampleKinds,leastEarned,busy} from './try.mjs';
import {productPicture} from './stand-ins.mjs';
import {load} from './catalogue-data.mjs';
import {states,stateLabel,nameOf,clean,read as savedPlace,save as savePlace,reaches,feeText} from './place.mjs';
import {regionsByState} from './delivery-regions.mjs';
const $=id=>document.getElementById(id),perPage=8,esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let products=[],live=false,kinds=[],kind,words,place,page;
// What's chosen lives in the address, so a link or the Back button brings the same list back. A place chosen before is used when the address has none.
function read(){const asked=new URLSearchParams(location.search);kind=kinds.includes(asked.get('c'))?asked.get('c'):'';words=(asked.get('q')||'').slice(0,60);
  place=asked.has('to')?clean({state:asked.get('to'),region:asked.get('area')}):savedPlace();if(asked.has('to'))savePlace(place);page=Math.max(1,parseInt(asked.get('page'))||1);$('q').value=words;}
function address(n){const next=new URLSearchParams(),typed=words.trim();if(kind)next.set('c',kind);if(typed)next.set('q',typed);if(place){next.set('to',place.state);if(place.region)next.set('area',place.region);}if(n>1)next.set('page',n);return next.size?'?'+next:location.pathname;}
const on=()=>$('kinds').querySelector('[aria-pressed=true]');
// Every word typed must start a word in the product's name, detail, category or its other common names (`also`). A final s is ignored.
const matches=p=>{const text=' '+[p.name,p.detail,p.kind,p.also,p.area,p.state].join(' ').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ');return words.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(w=>w.length>3?w.replace(/s$/,''):w).every(w=>text.includes(' '+w));};
// Sold out products come last.
const order=list=>[...list.filter(p=>p.stock!=='out'),...list.filter(p=>p.stock==='out')];
const some=()=>order(products.filter(p=>(!kind||p.kind===kind)&&reaches(p,place)&&matches(p)));
const physical=(list,at)=>list.filter(p=>!p.digital&&reaches(p,at));
const where=p=>{
  if(p.digital)return `${icon('Download')}Sent online`;
  if(!place)return live?'':`${icon('MapPin')}${p.area}, ${p.state}`;
  const fee=feeText(p,place);return `${icon('MapPin')}${fee?`Delivery ${fee}`:`To ${nameOf(place)}`}`;
};
const card=p=>{const out=p.stock==='out',badge=where(p);
  return `<li${out?' class="is-out"':''}><button data-sell="${p.id}"${out?' disabled':''}><span class="shot">${productPicture(p,560,700,'loading="lazy"')}${badge?`<span class="where">${badge}</span>`:''}${out?'<span class="sold">Sold out</span>':''}</span><b>${esc(p.name)}</b><small>${esc(p.detail)}${p.stock==='low'?' · Few left':''}</small>${out?'':`<em>Earn ${naira(leastEarned(p))} or more</em>`}</button></li>`;};
const shimmer=()=>Array.from({length:8},()=>'<li class="is-loading" aria-hidden="true"><span class="shot"><img alt=""></span><b>&nbsp;</b><small>&nbsp;</small></li>').join('');

// The "not in your area yet" messages. Three cases: nothing in the state, nothing in the area, nothing in this category there.
const label=()=>nameOf(place);
const covered=()=>[...new Set(products.filter(p=>!p.digital).flatMap(p=>p.areas.filter(r=>r.state===place.state).flatMap(r=>r.regions.length?r.regions:regionsByState[place.state])))].sort();
// The form and invite shared by the first two cases. `what` is the place people are waiting for.
const askBlock=(what,state)=>`<form class="area-form" id="area-form" novalidate><label class="try-label" for="area-contact">Phone number or email</label><div class="field">${icon('Phone')}<input id="area-contact" autocomplete="tel email" inputmode="text" placeholder="0803 000 0000 or name@example.com" aria-describedby="area-err area-why"></div>
    <input class="join-site" name="site" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="try-low is-bad" id="area-err" role="alert"></p><button class="btn btn-main">Tell me when you are</button></form>
    <p class="area-why" id="area-why">We’ll message you once, when products reach ${esc(what)}. We only use this for that, and you can ask us to remove it at any time.</p>
    <button type="button" class="btn btn-second" data-invite>${icon('Share2')}Know a vendor in ${esc(state)}? Invite them</button>`;
function areaNote(found){
  const note=$('area-note');note.hidden=true;note.innerHTML='';if(!place)return false;
  const here=physical(products,{state:place.state}),nearby=physical(products,place),state=stateLabel(place.state);
  if(!here.length){
    note.innerHTML=`<h2>We’re not in ${esc(state)} yet</h2><p>Be the first to know when products can be delivered ${place.region?`to ${esc(place.region)} and `:''}there.</p>${askBlock(state,state)}`;
    note.hidden=false;return true;
  }
  if(place.region&&!nearby.length){
    note.innerHTML=`<h2>Not in ${esc(place.region)} yet</h2><p>These areas in ${esc(state)} are covered. Tap one to see what’s there.</p><div class="chips">${covered().map(a=>`<button data-area="${esc(a)}">${esc(a)}</button>`).join('')}</div>${askBlock(place.region,state)}`;
    note.hidden=false;return true;
  }
  if(kind&&!found.length&&!words.trim()){
    const others=kinds.filter(k=>k!==kind&&products.some(p=>p.kind===k&&reaches(p,place)));
    note.innerHTML=`<h2>No ${esc(kind)} in ${esc(label())} yet</h2><p>${others.length?'These can be delivered there:':'Nothing else can be delivered there yet.'}</p><div class="chips">${others.map(k=>`<button data-kind-set="${esc(k)}">${esc(k)}</button>`).join('')}</div>`;
    note.hidden=false;return true;
  }
  return false;
}

function list(){
  $('kinds').innerHTML=['',...kinds].map(k=>`<button data-kind="${esc(k)}" aria-pressed="${k===kind}">${esc(k)||'All'}</button>`).join('');
  $('where-name').textContent=place?nameOf(place):'Where is your customer?';$('where').classList.toggle('is-set',!!place);$('wipe').hidden=!$('q').value;
  const found=some(),typed=words.trim(),last=Math.max(1,Math.ceil(found.length/perPage));page=Math.min(page,last);
  const from=(page-1)*perPage,shown=found.slice(from,from+perPage),total=found.length+(found.length===1?' product':' products');
  $('found').textContent=found.length?(last>1?`${from+1} to ${from+shown.length} of ${total}`:total)+(typed?` for “${typed}”`:'')+(place?` for ${nameOf(place)}`:''):'';
  const explained=areaNote(found);
  $('goods').innerHTML=shown.map(card).join('')
    ||(explained?'':`<li class="none"><b>${typed?`Nothing for “${esc(typed)}”`:'Nothing here yet'}</b><p>${kind?`We only looked in ${esc(kind)}.`:'Try a shorter word, or look through the categories.'}</p><button class="btn btn-second" data-reset>${kind?'Search everything':'Show all products'}</button></li>`);
  const step=(n,name,glyph)=>n<1||n>last?`<span class="pages-step" aria-hidden="true">${icon(glyph)}</span>`:`<a class="pages-step" href="${address(n)}" data-page="${n}" aria-label="${name}">${icon(glyph)}</a>`;
  // First, last and the ones beside this page; a gap becomes three dots.
  const near=Array.from({length:last},(_,i)=>i+1).filter(n=>n===1||n===last||Math.abs(n-page)<2);
  $('pages').hidden=last<2;$('pages').innerHTML=step(page-1,'Previous page','ArrowLeft')+near.map((n,i)=>(i&&n-near[i-1]>1?'<i>…</i>':'')+`<a href="${address(n)}" data-page="${n}" aria-label="Page ${n}"${n===page?' aria-current="page"':''}>${n}</a>`).join('')+step(page+1,'Next page','ArrowRight');
}
// A new choice always starts again from page 1.
const narrow=()=>{page=1;list();history.replaceState(null,'',address(page));};

// Loading, and what shows when the catalogue can't be reached.
async function start(){
  $('goods').innerHTML=shimmer();$('goods').setAttribute('aria-busy','true');$('found').textContent='Loading products…';
  try{({live,products}=await load());}
  catch(error){$('goods').removeAttribute('aria-busy');$('found').textContent='';$('goods').innerHTML=`<li class="none"><b>${esc(error.message)}</b><p>Nothing is lost. Your search and choices are still here.</p><button class="btn btn-second" data-retry>Try again</button></li>`;return;}
  $('goods').removeAttribute('aria-busy');
  kinds=live?[...new Set(products.map(p=>p.kind))].sort():sampleKinds;
  read();list();const k=$('kinds'),now=on();if(now)k.scrollLeft=now.offsetLeft-k.clientWidth/2+now.offsetWidth/2;
}
$('kinds').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;kind=b.dataset.kind;const x=$('kinds').scrollLeft;narrow();$('kinds').scrollLeft=x;on().focus({preventScroll:true});});
$('q').addEventListener('input',()=>{words=$('q').value;narrow();});
$('find').addEventListener('submit',e=>{e.preventDefault();$('q').blur();});
$('wipe').addEventListener('click',()=>{$('q').value=words='';narrow();$('q').focus();});
$('goods').addEventListener('click',e=>{
  if(e.target.closest('[data-retry]'))return start();
  if(!e.target.closest('[data-reset]'))return;if(!kind)$('q').value=words='';kind='';narrow();$('q').focus({preventScroll:true});});
$('pages').addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();page=+a.dataset.page;history.pushState(null,'',address(page));list();$('found').focus({preventScroll:true});$('found').scrollIntoView({block:'start'});});
addEventListener('popstate',()=>{read();list();});

// The note that replaces an empty page: area chips, category chips, the "tell me when you are" form and the invite.
const note=text=>{const n=document.querySelector('.note');if(!n)return;n.textContent=text;n.classList.add('is-on');clearTimeout(n.t);n.t=setTimeout(()=>n.classList.remove('is-on'),3500);};
$('area-note').addEventListener('click',async e=>{
  const area=e.target.closest('[data-area]'),cat=e.target.closest('[data-kind-set]');
  if(area){place={state:place.state,region:area.dataset.area};savePlace(place);return narrow();}
  if(cat){kind=cat.dataset.kindSet;return narrow();}
  if(e.target.closest('[data-invite]')){
    const state=stateLabel(place.state),link=new URL('vendors.html',location.href);link.search='?from=invite-'+encodeURIComponent(place.state.toLowerCase().replace(/\s+/g,'-'));
    const data={title:'Aksistant',text:`Do you sell in ${state}? Aksistant puts your stock in more shops, and you deliver it to the buyer.`,url:link.href};
    if(navigator.share)try{await navigator.share(data);}catch(error){if(error.name!=='AbortError')note('We couldn’t open sharing. Try again.');}
    else{try{await navigator.clipboard.writeText(data.text+' '+data.url);note('The message is copied. Paste it to a vendor.');}catch{note('Copy this link: '+data.url);}}
  }
});
$('area-note').addEventListener('submit',async e=>{
  e.preventDefault();const form=e.target,input=form.querySelector('input:not(.join-site)'),err=$('area-err'),contact=input.value.trim();
  const phone=contact.replace(/[^\d+]/g,'').replace(/^\+?234/,'0');
  if(!/^0[789][01]\d{8}$/.test(phone)&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact)){input.setAttribute('aria-invalid','true');err.innerHTML=icon('CircleAlert')+'<span>Enter a phone number like 0803 000 0000, or an email like name@example.com.</span>';input.focus();return;}
  input.removeAttribute('aria-invalid');err.textContent='';const done=busy(form.querySelector('.btn-main')),state=stateLabel(place.state);
  let problem='That didn’t go through. Check your connection and try again.';
  try{const reply=await fetch('api/area-request',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({state:place.state,region:place.region,category:kind,contact,source:'catalogue',site:form.querySelector('.join-site').value}),signal:AbortSignal.timeout(15000)});
    if(reply.ok)problem='';else if([400,429].includes(reply.status))problem=(await reply.json().catch(()=>({}))).error||problem;else if(reply.status===404)problem='This isn’t switched on here yet. Please try again soon.';}catch{}
  if(!form.isConnected)return;
  if(problem){done();input.setAttribute('aria-invalid','true');err.innerHTML=icon('CircleAlert')+`<span>${esc(problem)}</span>`;return;}
  form.outerHTML=`<p class="area-done" role="status" tabindex="-1">${icon('Check')}<span>Saved. We’ll message you once, when products reach ${esc(state)}.</span></p>`;
  $('area-note').querySelector('.area-why')?.remove();$('area-note').querySelector('.area-done')?.focus({preventScroll:true});
});

// "Where is your customer?": every state, then its areas. A state or area with nothing yet says so, and can still be chosen.
const box=document.createElement('dialog');box.className='sheet';box.setAttribute('aria-labelledby','where-title');document.body.append(box);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let open_state='';
const count=(at)=>physical(products,at).length;
const row=(attr,name,n)=>`<li><button type="button" ${attr}><span>${esc(name)}</span>${n?`<small>${n} ${n===1?'product':'products'}</small>`:'<small class="none-yet">Not yet</small>'}</button></li>`;
function sheet(){
  const inState=open_state,names=inState?['',...regionsByState[inState]]:states;
  box.innerHTML=`<div class="sheet-in"><header class="sheet-head">${inState?`<button class="sheet-x" data-back aria-label="Back to states">${icon('ArrowLeft')}</button>`:''}<h2 id="where-title" tabindex="-1">${inState?esc(stateLabel(inState)):'Where is your customer?'}</h2><button class="sheet-x" data-close aria-label="Close">${icon('X')}</button></header>
    <div class="sheet-body"><p class="sheet-lead">${inState?'Choose the area, or the whole state.':'We’ll show what can be delivered there.'}</p>
    <div class="find-box"><label class="sr" for="where-q">Search ${inState?'areas':'states'}</label>${icon('Search')}<input id="where-q" type="search" autocomplete="off" placeholder="${inState?'Search areas':'Search states'}"></div>
    <ul class="place-list" id="place-list"></ul></div>
    ${place?'<footer class="sheet-foot"><button type="button" class="btn btn-second" data-everywhere>Show everywhere</button></footer>':''}</div>`;
  const fill=()=>{const q=box.querySelector('#where-q').value.trim().toLowerCase();
    box.querySelector('#place-list').innerHTML=names.filter(n=>!q||(n||'all of '+inState).toLowerCase().includes(q)||stateLabel(n).toLowerCase().includes(q)).map(n=>inState
      ?row(`data-pick="${esc(n)}"`,n||`All of ${stateLabel(inState)}`,count({state:inState,region:n}))
      :row(`data-state="${esc(n)}"`,stateLabel(n),count({state:n}))).join('')||'<li class="place-none">Nothing matches. Check the spelling.</li>';};
  box.querySelector('#where-q').addEventListener('input',fill);fill();
}
const show=()=>{sheet();if(!box.open)box.showModal();box.querySelector('#where-title').focus({preventScroll:true});};
const shut=()=>{if(!box.open)return;if(still)return box.close();box.classList.add('is-leaving');setTimeout(()=>{box.classList.remove('is-leaving');box.close();},170);};
$('where').addEventListener('click',()=>{open_state=place?.state||'';show();});
box.addEventListener('click',e=>{
  if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)shut();return;}
  if(e.target.closest('[data-close]'))return shut();
  if(e.target.closest('[data-back]')){open_state='';return show();}
  const s=e.target.closest('[data-state]'),a=e.target.closest('[data-pick]');
  if(s){open_state=s.dataset.state;return show();}
  if(a){place={state:open_state,region:a.dataset.pick};savePlace(place);narrow();shut();$('where').focus({preventScroll:true});}
  if(e.target.closest('[data-everywhere]')){place=null;savePlace(null);narrow();shut();}
});
box.addEventListener('cancel',e=>{e.preventDefault();shut();});

start();
