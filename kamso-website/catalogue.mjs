// The products page: choose a category, then one product to try selling.
import {naira} from './kamso.mjs';
import {catalogue,kinds,leastEarned} from './try.mjs';
const $=id=>document.getElementById(id),asked=new URLSearchParams(location.search).get('c');let kind=kinds.includes(asked)?asked:'';
const on=()=>$('kinds').querySelector('[aria-pressed=true]');
function list(){
  $('kinds').innerHTML=['',...kinds].map(k=>`<button data-kind="${k}" aria-pressed="${k===kind}">${k||'All'}</button>`).join('');
  $('goods').innerHTML=catalogue.filter(p=>!kind||p.kind===kind).map(p=>`<li><button data-sell="${p.id}"><img src="${p.pic(560,700)}" alt="" loading="lazy"><b>${p.name}</b><small>${p.detail}</small><em>Earn ${naira(leastEarned(p))} or more</em></button></li>`).join('');
}
$('kinds').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;kind=b.dataset.kind;const x=$('kinds').scrollLeft;list();$('kinds').scrollLeft=x;on().focus({preventScroll:true});history.replaceState(null,'',kind?'?c='+encodeURIComponent(kind):location.pathname);});
list();
const k=$('kinds');k.scrollLeft=on().offsetLeft-k.clientWidth/2+on().offsetWidth/2;
