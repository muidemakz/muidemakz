import {brandSymbol} from './brand.mjs';
// The welcome screen's carousel: one highlight per slide, a photo in a white frame and small
// Aksistant widgets that pop out over the frame when the slide comes to the front.
// The whole screen takes a brand colour (gold, green, grey or coral) printed with a cloth pattern; each slide names its own.
// Photos are free Unsplash images (unsplash.com/license) loaded from Unsplash's servers.
const photo=(id,crop='faces',position='center')=>({src:`https://images.unsplash.com/photo-${id}?w=640&h=900&fit=crop&crop=${crop}&auto=format&q=70`,position});

export const welcomeSlides=[
 {key:'stock',tone:'gold',cloth:'sell',lead:'Sell',promise:'without buying stock',body:'Pick from trusted vendors. They own the stock, so they deliver for you.',
  photo:photo('1744880034743-7d75853080ea'),alt:'A woman smiling at her phone',
  widgets:[
   {kind:'chip welcome-brand',at:'top:30px;right:-38px',from:'-38px,0',delay:.3,icon:'Check',html:'Added to your shop'},
   {kind:'chip',at:'bottom:112px;right:-40px',from:'-40px,0',delay:.8,icon:'Warehouse',html:'Vendor delivers'},
   {kind:'card',at:'bottom:22px;left:-46px',from:'44px,-10px',delay:.55,html:'<div class="welcome-row"><small>Vacuum flask</small><span class="welcome-paid">In stock</span></div><b>₦5,000</b><small>Vendor price</small>'}]},
 {key:'earn',tone:'green',cloth:'pay',lead:'Earn on',promise:'every sale',body:'Add your markup to each product and earn when it sells.',
  photo:photo('1670930775415-8c4c5bd0add1'),alt:'A man smiling at his phone',
  widgets:[
   {kind:'notice',at:'top:8px;left:-30px',from:'0,40px',delay:.3,html:'<span class="welcome-app">'+brandSymbol()+'</span><div><strong>You earned ₦1,250</strong><small>Vacuum flask sold through your shop</small></div><span class="welcome-when">now</span>'},
   {kind:'chip welcome-brand',at:'top:180px;left:-38px',from:'38px,0',delay:.6,icon:'Check',html:'+₦850 · Earbuds'},
   {kind:'chip',at:'bottom:30px;right:-36px',from:'-36px,0',delay:.85,icon:'TrendingUp',html:'₦32,400 this week'}]},
 {key:'sell',tone:'grey',cloth:'ask',lead:'Sell from',promise:'any chat',body:'Create an order, send it to your customer wherever you chat, and get paid.',
  photo:photo('1687293233269-c6df38c3662f'),alt:'A shop owner checking an order on her phone',
  widgets:[
   {kind:'chip welcome-brand',at:'top:34px;left:-40px',from:'40px,0',delay:.3,icon:'ShoppingBag',html:'Order created'},
   {kind:'chip',at:'top:160px;left:-36px',from:'36px,0',delay:.8,icon:'Send',html:'Sent to customer'},
   {kind:'card',at:'bottom:24px;right:-48px',from:'-46px,-8px',delay:.55,html:'<div class="welcome-row"><small>New order</small><span class="welcome-paid">{Check}Paid</span></div><b>₦12,000</b><small>2 items · Delivery to Ikeja</small>'}]},
 {key:'pay',tone:'gold',cloth:'pay',lead:'Pay anyone,',promise:'in seconds',body:'Send money, pay bills and buy airtime. Just type what you need.',
  photo:{...photo('1592890288564-76628a30a657','entropy'),src:'https://images.unsplash.com/photo-1592890288564-76628a30a657?w=900&auto=format&q=70',position:'64% center'},alt:'Hands holding a phone',
  widgets:[
   {kind:'bubble',at:'top:30px;right:-44px',from:'-40px,10px',delay:.3,html:'Send ₦5,000 to Tunde'},
   {kind:'chip',at:'top:176px;right:-40px',from:'-40px,0',delay:.8,icon:'Zap',html:'Electricity paid'},
   {kind:'card',at:'bottom:26px;left:-46px',from:'44px,-10px',delay:.55,html:'<div class="welcome-row"><small>Transfer sent</small><span class="welcome-paid">{Check}Paid</span></div><b>₦5,000</b><small>Tunde Bello · GTBank ••6789</small>'}]},
 {key:'manage',tone:'coral',cloth:'deliver',lead:'Your money,',promise:'in one place',body:'Track your wallet, orders and receipts, all from one app.',
  photo:photo('1768244016593-8ca75b15bc92'),alt:'A happy woman smiling',
  widgets:[
   {kind:'chip welcome-brand',at:'top:30px;right:-38px',from:'-38px,0',delay:.55,icon:'ReceiptText',html:'Statement ready'},
   {kind:'chip',at:'top:150px;right:-42px',from:'-42px,0',delay:.8,icon:'Phone',html:'Airtime bought'},
   {kind:'card welcome-balance',at:'bottom:20px;left:-48px',from:'46px,-10px',delay:.3,html:'<small>Wallet balance</small><b>₦73,910.68</b><p class="welcome-mini">{Send}<span>Transfer</span><span>−₦5,000</span></p><p class="welcome-mini">{ShoppingBag}<span>Order delivered</span><span>₦12,000</span></p>'}]}
];

const iconsIn=(html,Icon)=>html.replace(/\{(\w+)\}/g,(_,name)=>Icon(name));

export function welcomeCarousel(Icon){
 const slides=welcomeSlides.map((slide,index)=>`<div class="welcome-slide${index?'':' is-active'}" role="group" aria-roledescription="slide" aria-label="${index+1} of ${welcomeSlides.length}"${index?' aria-hidden="true"':''}>
   <img class="welcome-photo" src="${slide.photo.src}" alt="${slide.alt}" style="object-position:${slide.photo.position}" ${index?'loading="lazy"':'fetchpriority="high"'} decoding="async" draggable="false">
   ${slide.widgets.map(widget=>{const [x,y]=widget.from.split(',');return `<div class="welcome-pop welcome-${widget.kind}" aria-hidden="true" style="${widget.at};--from-x:${x};--from-y:${y};--delay:${widget.delay}s">${widget.icon?Icon(widget.icon):''}${iconsIn(widget.html,Icon)}</div>`;}).join('')}
  </div>`).join('');
 const cloths=[...new Set(welcomeSlides.map(slide=>slide.cloth))].map(name=>`<i class="welcome-cloth cloth-${name}${name===welcomeSlides[0].cloth?' is-active':''}" data-cloth="${name}"></i>`).join('');
 const dots=welcomeSlides.map((slide,index)=>`<button type="button" class="welcome-dot${index?'':' is-active'}" data-welcome-dot="${index}" aria-label="Show ${slide.promise}"${index?'':' aria-current="true"'}></button>`).join('');
 const first=welcomeSlides[0];
 return `<div class="welcome-carousel" data-welcome-carousel aria-roledescription="carousel" aria-label="What you can do with Aksistant">
  <div class="welcome-panel"><div class="welcome-backdrop" aria-hidden="true">${cloths}</div>
   <div class="welcome-stage" data-welcome-stage>${slides}</div>
   <div class="welcome-dots" role="group" aria-label="Choose a highlight">${dots}</div></div>
  <div class="welcome-copy" data-welcome-copy aria-live="polite">${copy(first)}</div></div>`;
}
const copy=slide=>`<h1 data-entry-heading tabindex="-1">${slide.lead}<br><span>${slide.promise}</span></h1><p>${slide.body}</p>`;

// Auto-advances every 5 seconds, swipes, and stops by itself once the welcome screen is gone.
export function startWelcomeCarousel(root,{reducedMotion=false}={}){
 const carousel=root.querySelector('[data-welcome-carousel]');
 if(!carousel)return()=>{};
 const slides=[...carousel.querySelectorAll('.welcome-slide')],dots=[...carousel.querySelectorAll('[data-welcome-dot]')];
 const cloths=[...carousel.querySelectorAll('[data-cloth]')];
 const screen=carousel.closest('.entry-welcome');
 const text=carousel.querySelector('[data-welcome-copy]'),stage=carousel.querySelector('[data-welcome-stage]');
 let active=0,timer,copyTimer,startX=null;
 const show=index=>{
  active=(index+slides.length)%slides.length;
  slides.forEach((slide,i)=>{
   let offset=i-active;
   if(offset>slides.length/2)offset-=slides.length;
   if(offset<-slides.length/2)offset+=slides.length;
   slide.style.setProperty('--offset',offset);
   slide.style.setProperty('--distance',Math.abs(offset));
   slide.classList.toggle('is-active',!offset);
   slide.classList.toggle('is-far',Math.abs(offset)>1);
   slide.setAttribute('aria-hidden',String(!!offset));
  });
  dots.forEach((dot,i)=>{dot.classList.toggle('is-active',i===active);if(i===active)dot.setAttribute('aria-current','true');else dot.removeAttribute('aria-current');});
  if(screen)screen.dataset.tone=welcomeSlides[active].tone;
  cloths.forEach(cloth=>cloth.classList.toggle('is-active',cloth.dataset.cloth===welcomeSlides[active].cloth));
  clearTimeout(copyTimer);
  text.classList.add('is-changing');
  copyTimer=setTimeout(()=>{text.innerHTML=copy(welcomeSlides[active]);text.classList.remove('is-changing');},reducedMotion?0:180);
 };
 const stop=()=>{clearInterval(timer);clearTimeout(copyTimer);};
 const auto=()=>{clearInterval(timer);if(reducedMotion)return;timer=setInterval(()=>{if(!carousel.isConnected){stop();return;}if(!document.hidden)show(active+1);},5000);};
 dots.forEach((dot,i)=>dot.addEventListener('click',()=>{show(i);auto();}));
 slides.forEach((slide,i)=>slide.addEventListener('click',()=>{if(i!==active){show(i);auto();}}));
 stage.addEventListener('pointerdown',event=>{startX=event.clientX;});
 stage.addEventListener('pointerup',event=>{if(startX===null)return;const dx=event.clientX-startX;startX=null;if(Math.abs(dx)>40){show(active+(dx<0?1:-1));auto();}});
 stage.addEventListener('pointercancel',()=>{startX=null;});
 show(0);
 auto();
 return stop;
}
