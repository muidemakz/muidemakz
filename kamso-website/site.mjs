import {icon} from './kamso.mjs';
const choice=localStorage.getItem('kamso-colours');if(choice)document.documentElement.dataset.colours=choice;
const photo=(id,more='')=>`https://images.unsplash.com/photo-${id}?w=480&h=360&fit=crop&auto=format&q=72${more}`;
const sides=[
  ['index.html#start','<img src="assets/flask.jpg" alt="">','Resellers','Sell products you don’t stock'],
  ['vendors.html',`<img src="${photo('1761370571806-886404629697','&crop=faces')}" alt="">`,'Vendors','Put your stock in more shops'],
  ['buying.html',`<img src="${photo('1607687441809-dd332b5b9c18')}" alt="">`,'Buyers','What happens after you pay'],
  ['index.html#wallet','<span class="sum">Kamso wallet<b>₦20,000</b></span>','Your wallet','Spend what you earn']
];
document.body.insertAdjacentHTML('afterbegin',`<header class="top"><a class="wordmark" href="index.html"><span class="mark">${icon('Activity')}</span>Kamso</a>
<nav aria-label="Main"><button class="link" data-drop aria-expanded="false" aria-controls="drop">Who it’s for${icon('ChevronDown')}</button><a class="link" href="catalogue.html">Catalogue</a><a class="link" href="index.html#price">How it works</a><a class="link" href="index.html#chat">Questions</a></nav>
<a class="link signin" href="https://muidemakz.com/kamso/" target="_top">Sign in</a><a class="btn btn-main btn-small" href="index.html?join#chat" data-join>Get early access</a><button class="menu-btn" data-drop aria-expanded="false" aria-controls="drop" aria-label="Menu">${icon('Menu')}</button>
<div class="drop" id="drop"><ul>${sides.map(([href,pic,name,text],i)=>`<li><a href="${href}"><span class="shot${i===3?' c-money pat pat-waves':''}">${pic}</span><span><b>${name}</b><small>${text}</small></span></a></li>`).join('')}</ul>
<div class="phone-only"><a href="catalogue.html">Catalogue</a><a href="index.html#fees">Fees</a><a href="index.html#chat">Questions</a><a href="https://muidemakz.com/kamso/" target="_top">Sign in</a></div></div></header>`);
document.querySelector('[data-footer]').innerHTML=`<a class="wordmark" href="index.html"><span class="mark">${icon('Activity')}</span>Kamso</a><small>© 2026 Kamso</small><nav aria-label="Footer"><a href="catalogue.html">Catalogue</a><a href="index.html#start">Resellers</a><a href="vendors.html">Vendors</a><a href="buying.html">Buyers</a><a href="index.html#fees">Fees</a><a href="index.html#chat">Questions</a></nav>`;
document.body.insertAdjacentHTML('beforeend','<div class="note" role="status"></div>');
const top=document.querySelector('.top'),drop=document.getElementById('drop'),openers=[...document.querySelectorAll('[data-drop]')];
function open(on){drop.classList.toggle('is-open',on);top.classList.toggle('is-open',on);openers.forEach(b=>b.setAttribute('aria-expanded',on));}
const isOpen=()=>drop.classList.contains('is-open');
openers.forEach(b=>b.addEventListener('click',()=>open(!isOpen())));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen()){open(false);openers.find(b=>b.offsetParent)?.focus();}});
document.addEventListener('click',e=>{if(isOpen()&&(!e.target.closest('.top')||e.target.closest('.drop a')))open(false);
  const said=e.target.closest('[data-note]');if(said){e.preventDefault();const n=document.querySelector('.note');n.textContent=said.dataset.note;n.classList.add('is-on');clearTimeout(n.t);n.t=setTimeout(()=>n.classList.remove('is-on'),3500);}});
top.addEventListener('focusout',e=>{if(isOpen()&&e.relatedTarget&&!top.contains(e.relatedTarget))open(false);});
let last=scrollY;function lift(){const y=scrollY;top.classList.toggle('is-lifted',y>24);if(Math.abs(y-last)>6){top.classList.toggle('is-away',y>last&&y>140&&!isOpen());last=y;}}
addEventListener('scroll',lift,{passive:true});lift();
// Runs once, when something comes into view.
export const onView=(el,run)=>{const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){o.disconnect();run();}},{threshold:.35});o.observe(el);};
// One vendor's bag, offered by three sellers at their own prices.
const bag=(place,price,more,i)=>`<div class="pcard" style="--i:${i}"><div class="bag"><img src="assets/tote.jpg" alt="">${place&&`<b class="place">${icon('MapPin')}${place}</b>`}</div><span><small>${more}</small><strong>${price}</strong></span></div>`;
document.querySelectorAll('[data-deck]').forEach(el=>{el.innerHTML=`<div class="deck" role="img" aria-label="A canvas tote. The vendor’s price is ₦4,000. A seller in Lagos offers it at ₦4,800, one in Ibadan at ₦5,200 and one in Abuja at ₦5,500.">${bag('','₦4,000','Vendor’s price',0)+bag('Lagos','₦4,800','Adds ₦800',1)+bag('Ibadan','₦5,200','Adds ₦1,200',2)+bag('Abuja','₦5,500','Adds ₦1,500',3)}</div>`;onView(el.firstElementChild,()=>el.firstElementChild.classList.add('is-in'));});
