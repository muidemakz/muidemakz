import {offers, currency} from './shop-pricing.mjs';
import {resultCount,escapeHTML as esc} from './ui-components.mjs';
import {productTile} from './commerce-view.mjs';
import {renderIcon} from './icon-view.mjs';
import {trackingTimeline} from './order-view.mjs';
import {returnLabels} from './order-status.mjs';

const root = document.getElementById('store');
const announcer = document.getElementById('store-announcer');
const query = new URLSearchParams(location.search);
const type = query.get('type');
const id = query.get('id');
const key = 'kamso-buyer:' + type + ':' + id;
const supplier = item => item.id === 'journal' ? 'Paper Room' : 'Studio House';
const bag=renderIcon('ShoppingBag');
const button = (label,action,primary=false) => '<button class="button ' + (primary?'neutral':'quiet') + '" data-action="' + action + '">' + esc(label) + '</button>';
const fact = (label,value) => '<div><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>';
const cartLimit=99;
const feedbackTimers=new WeakMap();
let saved = {};
try { saved = JSON.parse(sessionStorage.getItem(key)) || {}; } catch {}
let cart = Object.fromEntries(offers.filter(o => Number.isInteger(saved.cart?.[o.id]) && saved.cart[o.id]>0 && saved.cart[o.id]<=cartLimit).map(o=>[o.id,saved.cart[o.id]]));
let address = typeof saved.address === 'string' ? saved.address : '';
let buyerName = typeof saved.buyerName === 'string' ? saved.buyerName : '';
let receipt = saved.receipt || null;
if (!receipt) {try {receipt=JSON.parse(localStorage.getItem(key+':last-receipt'));} catch {}}
let attempt = saved.attempt || null, reviewedPrices = saved.reviewedPrices, paying = false;
let shop, refreshing = false, screen = attempt && Object.keys(cart).length ? 'review' : 'catalogue', error = '';
const currentPrice = item => shop.prices?.[item.id] ?? item.price*100;
const reviewPrice = item => reviewedPrices?.[item.id] ?? currentPrice(item);
const fetchShop = async () => {
  const response=await fetch('./api/shop?'+new URLSearchParams({type,id}));
  if (!response.ok) throw Error();
  return response.json();
};
function trimCart() {
  const removed = Object.keys(cart).filter(key=>!shop.items.includes(key));
  for (const key of removed) delete cart[key];
  return removed.length > 0;
}
function persist() { try { sessionStorage.setItem(key,JSON.stringify({cart,address,buyerName,receipt,attempt,reviewedPrices})); } catch {} }
const cartUnits=()=>Object.values(cart).reduce((total,quantity)=>total+quantity,0);
const cartLabel=units=>`View cart, ${units} ${units===1?'item':'items'}`;
function purchaseControls(product) {
  const quantity=cart[product.id]||0;
  const title=esc(product.title);
  if(!quantity)return `<button type="button" class="product-control buyer-add" data-action="add:${product.id}" aria-label="Add ${title} to cart">Add to cart</button>`;
  return `<div class="buyer-quantity" role="group" aria-label="Quantity for ${title}">
    <button type="button" data-action="minus:${product.id}" aria-label="Remove one ${title}"><span aria-hidden="true">−</span></button>
    <output aria-live="off" aria-label="${quantity} in cart">${quantity}</output>
    <button type="button" data-action="add:${product.id}" aria-label="Add one ${title}" ${quantity===cartLimit?'disabled':''}><span aria-hidden="true">+</span></button></div>`;
}
function showCardFeedback(card,message,product) {
  const feedback=card.querySelector('.buyer-product-feedback');
  clearTimeout(feedbackTimers.get(feedback));
  feedback.textContent=message;
  feedbackTimers.set(feedback,setTimeout(()=>{feedback.textContent='';},2200));
  announcer.textContent=`${product.title}. ${message}.`;
}
function changeQuantity(action,item,target) {
  const product=offers.find(offer=>offer.id===item);
  if(!product||!shop.items.includes(item))return;
  const card=target.closest('.buyer-product-tile');
  const first=offers.find(offer=>cart[offer.id]);
  if(action==='add'&&first&&supplier(first)!==supplier(product)){
    const message='One vendor per cart';
    if(card)showCardFeedback(card,message+' · Clear your cart first',product);
    else {error='Each order can contain products from one vendor. Complete or empty your current cart first.';render();}
    return;
  }
  const before=cart[item]||0;
  const quantity=Math.max(0,Math.min(cartLimit,before+(action==='add'?1:-1)));
  if(quantity===before)return;
  if(quantity)cart[item]=quantity;
  else delete cart[item];
  persist();
  const message=quantity===0?'Removed from cart':`${action==='add'?'1 added':'1 removed'} · ${quantity} in cart`;
  if(card){
    const focused=card.contains(document.activeElement);
    const controls=card.querySelector('.buyer-product-actions');
    controls.innerHTML=purchaseControls(product);
    const cartButton=root.querySelector('.store-cart');
    const units=cartUnits();
    cartButton.setAttribute('aria-label',cartLabel(units));
    cartButton.querySelector('strong').textContent=units;
    showCardFeedback(card,message,product);
    if(focused){
      const next=controls.querySelector(`[data-action="${action}:${item}"]:not(:disabled)`)||controls.querySelector('button:not(:disabled)');
      next?.focus({preventScroll:true});
    }
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      controls.querySelector('output, .buyer-add')?.animate([{transform:'scale(.88)',opacity:.65},{transform:'scale(1)',opacity:1}],
        {duration:160,easing:'cubic-bezier(.2,.7,.2,1)'});
    }
  } else {
    render();
    const next=root.querySelector(`[data-action="${action}:${item}"]`)||root.querySelector('[data-action="checkout"], .store-checkout h2');
    if(next?.matches('h2'))next.tabIndex=-1;
    next?.focus({preventScroll:true});
    announcer.textContent=`${product.title}. ${message}.`;
  }
}
function trackingContent(order){
  const timeline=trackingTimeline(order,renderIcon);
  if(order.returnRequest)return timeline+`<section class="store-return"><h3>Return requested</h3><p>${esc(returnLabels[order.returnRequest.reason]||'Other issue')}. Your request is with the vendor.</p></section>`;
  if(!order.returnsEnabled)return timeline;
  if(Date.now()>=order.returnUntil)return timeline+'<section class="store-return"><h3>Returns</h3><p>The return window has closed.</p></section>';
  return timeline+`<details class="store-return"><summary>Request a return</summary>
    <form id="store-return-form"><label>Reason<select name="reason" required><option value="">Choose a reason</option>${Object.entries(returnLabels).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></label>
    <label>Note (optional)<textarea name="note" maxlength="500" rows="3"></textarea></label>
    <p class="error" role="status"></p><button class="button primary" type="submit">Send request</button></form></details>`;
}
async function showTracking() {
  if(document.querySelector('.store-tracking-sheet'))return;
  const dialog=document.createElement('dialog');
  dialog.className='store-tracking-sheet';
  dialog.setAttribute('aria-labelledby','store-track-title');
  dialog.innerHTML=`<header><h2 id="store-track-title">Track order</h2>
    <form method="dialog"><button type="submit" class="icon-button" aria-label="Close tracking">${renderIcon('X')}</button></form></header>
    <div class="store-tracking-body"><p role="status">Checking delivery status…</p></div>`;
  dialog.addEventListener('close',()=>dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
  const body=dialog.querySelector('.store-tracking-body');
  let latest=receipt;
  try{
    if(receipt.trackingKey){
      const response=await fetch('./api/fulfillment',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action:'track',id:receipt.id,key:receipt.trackingKey})});
      if(!response.ok)throw Error('Status unavailable');
      latest=await response.json();
    }
    body.innerHTML=trackingContent(latest);
  }catch{
    body.innerHTML='<p role="alert">Could not refresh delivery status. Reopen tracking to try again.</p>'+trackingTimeline(receipt,renderIcon);
  }
  body.addEventListener('submit',async event=>{
    if(event.target.id!=='store-return-form')return;
    event.preventDefault();
    const form=event.target;
    const submit=form.querySelector('[type="submit"]');
    const feedback=form.querySelector('[role="status"]');
    if(submit.disabled)return;
    submit.disabled=true;feedback.textContent='Sending request…';
    try{
      const response=await fetch('./api/fulfillment',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action:'request-return',id:receipt.id,key:receipt.trackingKey,...Object.fromEntries(new FormData(form))})});
      const result=await response.json();
      if(!response.ok){feedback.textContent=result.error||'Could not send the request. Try again.';return;}
      receipt={...receipt,returnRequest:result};
      try{localStorage.setItem(key+':last-receipt',JSON.stringify(receipt));}catch{}
      body.innerHTML=trackingContent({...latest,returnRequest:result});
      const confirmation=body.querySelector('.store-return h3');
      confirmation.tabIndex=-1;confirmation.focus();
    }catch{feedback.textContent='Could not send the request. Try again.';}
    finally{submit.disabled=false;}
  });
}
function render() {
  const items = offers.filter(o=>cart[o.id]);
  const units = cartUnits();
  const price = screen==='review' ? reviewPrice : currentPrice;
  const subtotal = items.reduce((n,o)=>n+price(o)*cart[o.id],0)/100;
  const delivery = 500;
  const name = type === 'vendor' ? shop.name : shop.name + '’s shop';
  let body;
  if (screen === 'catalogue') {
    const choices = offers.filter(o=>shop.items.includes(o.id));
    body = choices.length?'<div class="product-grid">'+choices.map(offer=>productTile(offer,{
      priceKobo:currentPrice(offer),purchaseControls:purchaseControls(offer)
    })).join('')+'</div>':'<div class="store-empty"><h2>No products yet</h2><p>Check this shop again later.</p></div>';
  } else if (screen === 'cart') {
    body = '<h2>Your cart</h2>' + (items.length ? items.map(o=>'<div class="cart-line"><img src="./assets/products/'+o.id+'.jpg" alt="" width="64" height="64"><div><strong>'+esc(o.title)+'</strong><small>'+currency(currentPrice(o)/100)+' each</small><div class="actions">'+button('Remove one','minus:'+o.id)+ '<span>'+cart[o.id]+'</span>'+button('Add one','add:'+o.id)+'</div></div></div>').join('') +
      '<dl class="facts">'+fact('Delivery',currency(delivery))+fact('Total',currency(subtotal+delivery))+'</dl>'+(refreshing?button('Refresh prices','refresh-prices',true):button('Checkout','address',true)) : '<p>Your cart is empty.</p>') +
      (receipt ? button('View last order','receipt') : '') + button('Continue shopping','catalogue');
  } else if (screen === 'address') {
    body = '<h2>Delivery details</h2><label>Sample buyer name (optional)<input maxlength="80" id="buyer-name" value="'+esc(buyerName)+'" placeholder="e.g. Ada Okafor"></label>'+
      '<label>Use a sample address<input maxlength="140" id="address" value="'+esc(address)+'" placeholder="12 Sample Street, Lagos"></label>' +
      button('Review order','review',true)+button('Back to cart','cart');
  } else if (screen === 'review') {
    body = '<h2>Review your order</h2><dl class="facts">' + items.map(o=>fact(o.title+' × '+cart[o.id],currency(reviewPrice(o)*cart[o.id]/100))).join('') + fact('Vendor',type==='vendor'?shop.name:supplier(items[0])) +
      (buyerName.trim()?fact('Buyer',buyerName):'')+fact('Delivery address',address)+fact('Delivery',currency(delivery))+fact('Total',currency(subtotal+delivery))+'</dl><p>Demo payment. The 48 hour return window starts when you confirm.</p>' +
      (paying?'<p role="status">Confirming payment…</p>':button(attempt?'Check payment':'Confirm demo payment','pay',true)+(attempt?'':button('Back to address','address')));
  } else {
    const purchased = (receipt.lines || []).map(line=>fact(line.title+' × '+line.quantity,currency(line.unitKobo*line.quantity/100))).join('');
    body = '<h2>Demo order confirmed</h2><dl class="facts">'+fact('Order',receipt.id)+fact('Vendor',receipt.vendor)+purchased+
      (Number.isInteger(receipt.deliveryKobo)?fact('Delivery',currency(receipt.deliveryKobo/100)):'')+fact('Paid',currency(receipt.total))+
      fact('Return window ends',new Date(receipt.returnUntil ?? receipt.paid+48*3600000).toLocaleString('en-NG'))+'</dl>'+button('Continue shopping','catalogue')+button('Track order','tracking',true);
  }
  root.innerHTML = '<header class="store-header"><div class="store-top"><span class="store-brand">Kamso</span>'+
    (screen==='catalogue'?'<button type="button" class="store-cart" data-action="cart" aria-label="'+cartLabel(units)+'">'+bag+'<span>Cart</span><strong>'+units+'</strong></button>':'')+
    '</div><h1>'+esc(screen==='catalogue'?name:screen==='receipt'?'Order details':'Checkout')+'</h1>'+
    (screen==='catalogue'?'<p>'+resultCount(shop.items.length,'product')+' · Demo shop</p>':'')+
    '</header><section class="'+(screen==='catalogue'?'store-products':'store-checkout')+'">'+body+
    (error?'<p role="alert">'+esc(error)+'</p>':'')+'</section>';
}
root.addEventListener('input',e=>{
  if(e.target.id==='address'){address=e.target.value;persist();}
  if(e.target.id==='buyer-name'){buyerName=e.target.value;persist();}
});
root.addEventListener('click',async e=>{
  const target=e.target.closest('[data-action]'); if (!target || paying) return;
  const [action,item]=target.dataset.action.split(':'); const previousScreen=screen; error='';
  if(action==='tracking'&&receipt){void showTracking();return;}
  if(action==='add'||action==='minus'){changeQuantity(action,item,target);return;}
  if (action==='refresh-prices') {
    paying=true;
    try { shop=await fetchShop(); refreshing=false; if(trimCart()) error='Unavailable items were removed from your cart.'; }
    catch { error='Could not refresh prices. Try again.'; }
    finally { paying=false; }
  }
  else if (action==='review') {
    if (!address.trim()) error='Enter a sample delivery address to continue.';
    else {
      reviewedPrices=Object.fromEntries(offers.filter(o=>cart[o.id]).map(o=>[o.id,currentPrice(o)]));
      screen='review';
    }
  }
  else if (action==='pay' && screen==='review') {
    const items=offers.filter(o=>cart[o.id]);
    if (!items.length) return;
    attempt ??= crypto.randomUUID();persist();paying=true;render();
    try {
      const response=await fetch('./api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({attempt,type,id,cart,prices:reviewedPrices,buyerName,address})});
      if (response.status===409){
        const reason=await response.json();error=reason.error;attempt=null;reviewedPrices=undefined;screen='cart';
        if (reason.code==='cart_changed') {
          try { shop=await fetchShop(); if(trimCart()) error='Unavailable items were removed from your cart.'; }
          catch { refreshing=true; error='Your cart changed. Refresh prices to continue.'; }
        }
      }
      else if (!response.ok) throw Error();
      else {receipt=await response.json();cart={};attempt=null;reviewedPrices=undefined;screen='receipt';
        try {localStorage.setItem(key+':last-receipt',JSON.stringify(receipt));} catch {}}
    } catch {error='Payment status is uncertain. Check payment to retrieve this same order.';}
    finally {paying=false;}
  } else if (['catalogue','address','cart','review'].includes(action) || receipt&&action==='receipt') screen=action;
  persist(); render();
  if (screen!==previousScreen) {
    const heading=root.querySelector(screen==='catalogue'?'h1':'h2');
    heading.tabIndex=-1;
    heading.focus();
  }
  if (error) root.querySelector('[role="alert"]')?.scrollIntoView({block:'nearest'});
});
async function load() {
  try {
    shop=await fetchShop();
    if (!attempt && trimCart()) error='Unavailable items were removed from your cart.';
    persist(); render();
  } catch { root.innerHTML='<h1>Shop unavailable</h1><p>Check the link and try again.</p><button class="button neutral" id="retry">Try again</button>';root.querySelector('#retry').onclick=load; }
}
load();
