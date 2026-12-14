// The catalogue page: search, narrow by category, state and town, then pick one product to try selling. `perPage` products at a time.
import {naira,icon} from './kamso.mjs';
import {catalogue,kinds,leastEarned} from './try.mjs';
import {productPicture} from './stand-ins.mjs';
const $=id=>document.getElementById(id),perPage=8;
const sorted=list=>[...new Set(list.filter(Boolean))].sort().map(s=>[s,s]),places=[['','All locations'],...sorted(catalogue.map(p=>p.state))];
// Towns belong to the chosen state, so there are none until a state is picked.
const towns=()=>[['',`All of ${place}`],...sorted(catalogue.filter(p=>p.state===place).map(p=>p.area))];
let kind,words,place,town,page;
// What's chosen lives in the address, so a link or the Back button brings the same list back.
function read(){const asked=new URLSearchParams(location.search),one=(list,key)=>list.includes(asked.get(key))?asked.get(key):'';
  kind=one(kinds,'c');words=(asked.get('q')||'').slice(0,60);place=one(places.map(p=>p[0]),'in');town=place?one(towns().map(t=>t[0]),'town'):'';page=Math.max(1,parseInt(asked.get('page'))||1);$('q').value=words;}
function address(n){const next=new URLSearchParams(),typed=words.trim();if(kind)next.set('c',kind);if(typed)next.set('q',typed);if(place)next.set('in',place);if(town)next.set('town',town);if(n>1)next.set('page',n);return next.size?'?'+next:location.pathname;}
const on=()=>$('kinds').querySelector('[aria-pressed=true]'),esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
// Every word typed must start a word in the product's name, detail, category, place or its other common names (`also`). A final s is ignored.
const matches=p=>{const text=' '+[p.name,p.detail,p.kind,p.also,p.area,p.state].join(' ').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ');return words.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(w=>w.length>3?w.replace(/s$/,''):w).every(w=>text.includes(' '+w));};
const some=()=>catalogue.filter(p=>(!kind||p.kind===kind)&&(!place||p.state===place)&&(!town||p.area===town)&&matches(p));
const where=p=>p.state?`${icon('MapPin')}${p.area}, ${p.state}`:`${icon('Download')}Sent online`;
const menu=(id,list,now)=>{$(id+'-name').textContent=list.find(([v])=>v===now)[1];$(id).classList.toggle('is-set',!!now);
  $(id+'-list').innerHTML=list.map(([v,name])=>`<button type="button" data-value="${v}" aria-pressed="${v===now}">${name}${v===now?icon('Check'):''}</button>`).join('');};
function list(){
  $('kinds').innerHTML=['',...kinds].map(k=>`<button data-kind="${k}" aria-pressed="${k===kind}">${k||'All'}</button>`).join('');
  menu('place',places,place);$('town').parentNode.hidden=!place;menu('town',towns(),town);$('wipe').hidden=!$('q').value;
  const found=some(),typed=words.trim(),last=Math.max(1,Math.ceil(found.length/perPage));page=Math.min(page,last);
  const from=(page-1)*perPage,shown=found.slice(from,from+perPage),total=found.length+(found.length===1?' product':' products');
  $('found').textContent=found.length?(last>1?`${from+1} to ${from+shown.length} of ${total}`:total)+(typed?` for “${typed}”`:''):'';
  const only=[kind&&`in ${kind}`,place&&`sent from ${town?town+', ':''}${place}`].filter(Boolean);
  $('goods').innerHTML=shown.map(p=>`<li><button data-sell="${p.id}"><span class="shot">${productPicture(p,560,700,'loading="lazy"')}<span class="where">${where(p)}</span></span><b>${p.name}</b><small>${p.detail}</small><em>Earn ${naira(leastEarned(p))} or more</em></button></li>`).join('')
    ||`<li class="none"><b>${typed?`Nothing for “${esc(typed)}”`:'Nothing here yet'}</b><p>${only.length?`We only looked at products ${only.join(', ')}.`:'Try a shorter word, or look through the categories.'}</p><button class="btn btn-second" data-reset>${only.length?'Search everything':'Show all products'}</button></li>`;
  const step=(n,name,glyph)=>n<1||n>last?`<span class="pages-step" aria-hidden="true">${icon(glyph)}</span>`:`<a class="pages-step" href="${address(n)}" data-page="${n}" aria-label="${name}">${icon(glyph)}</a>`;
  // First, last and the ones beside this page; a gap becomes three dots.
  const near=Array.from({length:last},(_,i)=>i+1).filter(n=>n===1||n===last||Math.abs(n-page)<2);
  $('pages').hidden=last<2;$('pages').innerHTML=step(page-1,'Previous page','ArrowLeft')+near.map((n,i)=>(i&&n-near[i-1]>1?'<i>…</i>':'')+`<a href="${address(n)}" data-page="${n}" aria-label="Page ${n}"${n===page?' aria-current="page"':''}>${n}</a>`).join('')+step(page+1,'Next page','ArrowRight');
}
// A new choice always starts again from page 1.
const narrow=()=>{page=1;list();history.replaceState(null,'',address(page));};
$('kinds').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;kind=b.dataset.kind;const x=$('kinds').scrollLeft;narrow();$('kinds').scrollLeft=x;on().focus({preventScroll:true});});
$('q').addEventListener('input',()=>{words=$('q').value;narrow();});
$('find').addEventListener('submit',e=>{e.preventDefault();$('q').blur();});
$('wipe').addEventListener('click',()=>{$('q').value=words='';narrow();$('q').focus();});
// With a search typed, the first reset drops the other choices; with only a search, it clears the search.
$('goods').addEventListener('click',e=>{if(!e.target.closest('[data-reset]'))return;if(!kind&&!place)$('q').value=words='';kind=place=town='';narrow();$('q').focus({preventScroll:true});});
$('pages').addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();page=+a.dataset.page;history.pushState(null,'',address(page));list();$('found').focus({preventScroll:true});$('found').scrollIntoView({block:'start'});});
addEventListener('popstate',()=>{read();list();});
// The two menus beside the search. Only one is open at a time.
const open=(id,yes)=>{$(id+'-list').hidden=!yes;$(id).setAttribute('aria-expanded',yes);};
for(const [id,set] of [['place',v=>{if(v!==place)town='';place=v;}],['town',v=>town=v]]){
  $(id).addEventListener('click',()=>{const yes=$(id+'-list').hidden;open('town',false);open('place',false);open(id,yes);});
  $(id+'-list').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;set(b.dataset.value);narrow();open(id,false);$(id).focus();});
  document.addEventListener('click',e=>{if(!e.target.closest('.when')&&e.target.isConnected)open(id,false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$(id+'-list').hidden){open(id,false);$(id).focus();}});
}
read();list();
const k=$('kinds');k.scrollLeft=on().offsetLeft-k.clientWidth/2+on().offsetWidth/2;
