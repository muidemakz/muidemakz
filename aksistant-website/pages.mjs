import {split,naira} from './kamso.mjs';
import {onView} from './site.mjs';
const $=id=>document.getElementById(id);
const fill=r=>r.style.setProperty('--at',(r.value-r.min)/(r.max-r.min)*100+'%');
if($('v-price')){
  const range=$('v-price');let n=10;
  const show=()=>{const price=+range.value,gets=split(price,price).vendorGets;fill(range);$('v-out').textContent=naira(price);$('v-get').textContent=naira(gets*n);$('v-fee').textContent=`${naira(price*n)} in sales, less Aksistant’s ${naira((price-gets)*n)}`;};
  range.addEventListener('input',show);$('v-count').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;n=+b.dataset.n;[...$('v-count').children].forEach(x=>x.setAttribute('aria-pressed',x===b));show();});show();
}

// The rules, shown on the product itself.
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,them=$('them');
if(them){
  const prices=[4800,5200,5500];let at=0;
  const next=()=>{at++;them.querySelector('strong').textContent=naira(prices[at%3]);them.classList.remove('is-new');void them.offsetWidth;them.classList.add('is-new');};
  if(!still)onView(them.parentElement,()=>[900,2100,3300].forEach(t=>setTimeout(next,t)));them.parentElement.addEventListener('pointerenter',next);
  const bags=$('bags'),less=$('less'),more=$('more');let stock=18;bags.innerHTML='<i></i>'.repeat(18);
  const set=n=>{stock=Math.max(0,Math.min(18,n));[...bags.children].forEach((b,i)=>b.classList.toggle('is-sold',i>=stock));$('stock').textContent=stock?stock+' in stock':'Sold out';less.disabled=!stock;more.disabled=stock===18;};
  less.addEventListener('click',()=>set(stock-1));more.addEventListener('click',()=>set(stock+1));set(still?14:18);
  if(!still)onView(bags,()=>[600,1000,1400,1800].forEach(t=>setTimeout(()=>set(stock-1),t)));
}
