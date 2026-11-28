import {deliveryLocations,quoteDelivery} from './delivery-quote.mjs';
import {startButtonLoading} from './button-feedback.mjs';
import {showLoading} from './flow-motion.mjs';
import {offers, currency,setPublishedOffers} from './shop-pricing.mjs';
import {resultCount,escapeHTML as esc} from './ui-components.mjs';
import {productTile,offerArt} from './commerce-view.mjs';
import {renderIcon} from './icon-view.mjs';
import {trackingTimeline} from './order-view.mjs';
import {returnLabels} from './order-status.mjs';

const root = document.getElementById('store');
const announcer = document.getElementById('store-announcer');
const query = new URLSearchParams(location.search);
const type = query.get('type');
const id = query.get('id');
const key = 'kamso-buyer:' + type + ':' + id;
const supplier = item => item.vendorName||(['journal','budget-planner'].includes(item.id) ? 'Paper Room' : 'Studio House');
const digitalOnly=items=>items.length>0&&items.every(item=>item.kind==='digital');
const bag=renderIcon('ShoppingBag');
const button = (label,action,primary=false) => '<button class="button ' + (primary?'neutral':'quiet') + '" data-action="' + action + '">' + esc(label) + '</button>';
const fact = (label,value) => '<div><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>';
const cartLimit=99;
const feedbackTimers=new WeakMap();
let saved = {};
try { saved = JSON.parse(sessionStorage.getItem(key)) || {}; } catch {}
let cart = Object.fromEntries(offers.filter(o => Number.isInteger(saved.cart?.[o.id]) && saved.cart[o.id]>0 && saved.cart[o.id]<=cartLimit).map(o=>[o.id,saved.cart[o.id]]));
let deliveryLocation=typeof saved.deliveryLocation==='string'?saved.deliveryLocation:'';
let address = typeof saved.address === 'string' ? saved.address : '';
let buyerPhone=typeof saved.buyerPhone==='string'?saved.buyerPhone:'';
let buyerEmail=typeof saved.buyerEmail==='string'?saved.buyerEmail:'';
let buyerName = typeof saved.buyerName === 'string' ? saved.buyerName : '';
let receipt = saved.receipt || null;
if (!receipt) {try {receipt=JSON.parse(localStorage.getItem(key+':last-receipt'));} catch {}}
let reviewedDeliveryQuote=saved.reviewedDeliveryQuote;
let attempt = saved.attempt || null, reviewedPrices = saved.reviewedPrices, reviewedVersions=saved.reviewedVersions, paying = false;
let shop,shopUnavailable=false, refreshing = false, screen = attempt && Object.keys(cart).length ? 'review' : 'catalogue', error = '';
const currentPrice = item => shop.prices?.[item.id] ?? item.price*100;
const reviewPrice = item => reviewedPrices?.[item.id] ?? currentPrice(item);
const fetchShop = async () => {
  const response=await fetch('./api/shop?'+new URLSearchParams({type,id}));
  if (!response.ok) throw Error();
  const result=await response.json();
  if(Array.isArray(result.offers))setPublishedOffers(result.offers.filter(offer=>offer.version));
  return result;
};
function trimCart() {
  const removed = Object.keys(cart).filter(key=>!shop.items.includes(key));
  for (const key of removed) delete cart[key];
  let changed=removed.length>0;
  for(const offer of offers){
    if(Number.isInteger(offer.stock)&&cart[offer.id]>offer.stock){
      changed=true;
      if(offer.stock)cart[offer.id]=offer.stock;else delete cart[offer.id];
    }
  }
  return changed;
}
function persist() { try { sessionStorage.setItem(key,JSON.stringify({cart,address,deliveryLocation,buyerName,buyerPhone,buyerEmail,receipt,attempt,reviewedPrices,reviewedVersions,reviewedDeliveryQuote})); } catch {} }
const cartUnits=()=>Object.values(cart).reduce((total,quantity)=>total+quantity,0);
const cartLabel=units=>`View cart, ${units} ${units===1?'item':'items'}`;
function purchaseControls(product) {
  const quantity=cart[product.id]||0;
  const title=esc(product.title);
  if(!quantity&&product.stock===0)return '<button type="button" class="product-control buyer-add" disabled>Sold out</button>';
  if(!quantity)return `<button type="button" class="product-control buyer-add" data-action="add:${product.id}" aria-label="Add ${title} to cart">Add to cart</button>`;
  if(product.kind==='digital')return '<button class="product-control buyer-add" type="button" data-action="minus:'+product.id+'">Remove from cart</button>';
  return `<div class="buyer-quantity" role="group" aria-label="Quantity for ${title}">
    <button type="button" data-action="minus:${product.id}" aria-label="Remove one ${title}"><span aria-hidden="true">−</span></button>
    <input class="buyer-quantity-input" inputmode="numeric" data-quantity-for="${product.id}" aria-label="Quantity for ${title}" value="${quantity}">
    <button type="button" data-action="add:${product.id}" aria-label="Add one ${title}" ${quantity>=Math.min(cartLimit,product.stock??cartLimit)?'disabled':''}><span aria-hidden="true">+</span></button></div>`;
}
function showCardFeedback(card,message,product) {
  const feedback=card.querySelector('.buyer-product-feedback');
  clearTimeout(feedbackTimers.get(feedback));
  feedback.textContent=message;
  feedbackTimers.set(feedback,setTimeout(()=>{feedback.textContent='';},2200));
  announcer.textContent=`${product.title}. ${message}.`;
}
function changeQuantity(action,item,target,value) {
  const product=offers.find(offer=>offer.id===item);
  if(!product||!shop.items.includes(item))return;
  const card=target.closest('.buyer-product-tile');
  const first=offers.find(offer=>cart[offer.id]);
  if(action==='add'&&first&&first.id!==item&&[first.id,item].includes(shop.promotedProduct)){
    const message='Check out the Smart Earn offer on its own.';
    if(card)showCardFeedback(card,message,product);
    else {error=message;render();}
    return;
  }
  if(action==='add'&&first&&(first.kind==='digital'||product.kind==='digital')){
    if(card)showCardFeedback(card,'Buy digital downloads separately',product);
    else {error='Buy digital downloads separately.';render();}
    return;
  }
  if(action==='add'&&first&&supplier(first)!==supplier(product)){
    const message='One vendor per cart';
    if(card)showCardFeedback(card,message+' · Clear your cart first',product);
    else {error='Each order can contain products from one vendor. Complete or empty your current cart first.';render();}
    return;
  }
  const before=cart[item]||0;
  const requested=action==='set'?Number(value):before+(action==='add'?1:-1);
  const maximum=Math.min(cartLimit,product.stock??cartLimit);
  const quantity=Math.max(0,Math.min(maximum,requested));
  if(quantity===before){
    if(action==='set')target.value=String(before);
    if(requested>maximum){error='Maximum available for '+product.title+' is '+maximum+'.';render();}
    return;
  }
  if(quantity)cart[item]=quantity;
  else delete cart[item];
  persist();
  const message=requested>maximum?'Maximum available: '+maximum:quantity===0?'Removed from cart':`${quantity} in cart`;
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
const checkoutErrors={};
const checkoutFieldError=id=>`<small class="store-field-error" id="${id}-error" ${checkoutErrors[id]?'':'hidden'}>${esc(checkoutErrors[id]||'')}</small>`;
const checkoutFieldState=id=>`aria-invalid="${Boolean(checkoutErrors[id])}" aria-describedby="${id}-error"`;
function orderStatusContent(order){
  const timeline=trackingTimeline(order,renderIcon);
  const decision=order.returnRequest?.decision;
  if(decision)return timeline+`<section class="store-return"><h3>${decision.kind==='refund'?'Demo refund recorded':'Return declined'}</h3><p>${esc(decision.reason)}</p>${decision.kind==='refund'?'<p>'+currency(decision.amountKobo/100)+' · '+esc(decision.reference)+'</p>':''}<p>Case reference: ${esc(order.returnRequest.reference||'RET-'+receipt.id)}</p></section>`;
  if(order.returnRequest)return timeline+`<section class="store-return"><h3>Return requested</h3><p>${esc(returnLabels[order.returnRequest.reason]||'Other issue')}. ${order.returnRequest.reviewedAt!=null?'The vendor has acknowledged your request and is reviewing it.':'Your request is with the vendor.'}</p>${order.returnRequest.reference?`<p>Case reference: ${esc(order.returnRequest.reference)}</p>`:""}</section>`;
  if(!order.returnsEnabled)return timeline;
  if(order.fulfillment?.status==='delivered'&&Date.now()>=order.returnUntil)return timeline+'<section class="store-return"><h3>Returns</h3><p>The return window has closed. You can still open a support ticket.</p></section>';
  return timeline+`<button class="button quiet store-return-trigger" type="button" data-return-screen="request">Request a return</button>`;
}
function trackingContent(order){
  const support=order.supportTicket
    ? '<section class="store-return"><h3>Support ticket open</h3><p>'+esc(order.supportTicket.reference)+'</p><p>This preview records your ticket. A support team is not connected.</p></section>'
    : '<button class="button quiet store-return-trigger" type="button" data-return-screen="support">Get help with this order</button>';
  return orderStatusContent(order)+support;
}
function supportForm(){
  return `<section class="store-return"><p>Order ${esc(receipt.id)}</p><form id="store-support-form">
    <label>Issue<select name="category" required><option value="">Choose an issue</option><option value="delivery">Delivery</option><option value="payment">Payment</option><option value="product">Product</option><option value="other">Something else</option></select></label>
    <label>Describe the issue<textarea name="description" maxlength="500" rows="3" required></textarea></label>
    <p class="error" role="status"></p><button class="button primary" type="submit">Create ticket</button></form>
    <button class="button quiet" type="button" data-return-screen="tracking">Back to tracking</button></section>`;
}
function returnForm(){
  return `<section class="store-return"><p>This request covers the entire order.</p><p class="small">Order ${esc(receipt.id)}</p><form id="store-return-form"><label>Reason<select name="reason" required><option value="">Choose a reason</option>${Object.entries(returnLabels).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></label>
    <label>Note (optional)<textarea name="note" maxlength="500" rows="3"></textarea></label>
    <p class="error" role="status"></p><button class="button primary" type="submit">Send request</button></form><button class="button quiet" type="button" data-return-screen="tracking">Back to tracking</button></section>`;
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
  const title=dialog.querySelector('h2');
  body.addEventListener('click',event=>{
    const mode=event.target.closest('[data-return-screen]')?.dataset.returnScreen;
    if(!mode)return;
    title.textContent=mode==='request'?'Request a return':mode==='support'?'Get help with this order':'Track order';
    body.innerHTML=mode==='request'?returnForm():mode==='support'?supportForm():trackingContent(latest);
    body.querySelector('select,[data-return-screen]')?.focus();
  });
  body.addEventListener('submit',async event=>{
    const support=event.target.id==='store-support-form';
    if(!support&&event.target.id!=='store-return-form')return;
    event.preventDefault();
    const form=event.target;
    const submit=form.querySelector('[type="submit"]');
    const feedback=form.querySelector('[role="status"]');
    if(submit.disabled)return;
    const stopLoading=startButtonLoading(submit);
    feedback.textContent='Sending request…';
    try{
      const response=await fetch('./api/fulfillment',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action:support?'request-support':'request-return',id:receipt.id,key:receipt.trackingKey,...Object.fromEntries(new FormData(form))})});
      const result=await response.json();
      if(!response.ok){feedback.textContent=result.error||'Could not send the request. Try again.';return;}
      const field=support?'supportTicket':'returnRequest';
      receipt={...receipt,[field]:result};
      try{localStorage.setItem(key+':last-receipt',JSON.stringify(receipt));}catch{}
      latest={...latest,[field]:result};
      title.textContent='Track order';
      body.innerHTML=trackingContent(latest);
      const confirmation=support ? [...body.querySelectorAll('.store-return h3')].at(-1) : body.querySelector('.store-return h3');
      confirmation.tabIndex=-1;confirmation.focus();
    }catch{feedback.textContent='Could not send the request. Try again.';}
    finally{stopLoading();}
  });
}
async function downloadReceiptFile(control){
 const status=root.querySelector('[data-download-status]');
 const stopLoading=startButtonLoading(control);
 status.textContent='Preparing your download…';
 try{
  const response=await fetch('./api/fulfillment',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({action:'download',id:receipt.id,key:receipt.trackingKey})});
  if(!response.ok)throw Error('Download unavailable.');
  const blob=await response.blob();
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;
    const name=response.headers.get('Content-Disposition')?.split("filename*=UTF-8''")[1];
    link.download=name?decodeURIComponent(name):'kamso-download';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  if(status.isConnected)status.textContent='Download started.';
 }catch{if(status.isConnected)status.textContent='Could not download the file. Try again.';}
 finally{stopLoading();}
}
function render() {
  const items = offers.filter(o=>cart[o.id]);
  const units = cartUnits();
  const price = screen==='review' ? reviewPrice : currentPrice;
  const subtotal = items.reduce((n,o)=>n+price(o)*cart[o.id],0)/100;
  const digital=digitalOnly(items);
  const restricted=items.some(item=>Array.isArray(item.deliveryRates));
  const locations=restricted?deliveryLocations(items):[];
  const fee=screen==='review'&&Number.isInteger(reviewedDeliveryQuote)?reviewedDeliveryQuote:quoteDelivery(items,deliveryLocation);
  const delivery=(fee??0)/100;
  const name = type === 'vendor' ? shop.name : shop.name + '’s shop';
  let body;
  if (screen === 'catalogue') {
    const choices = offers.filter(o=>shop.items.includes(o.id));
    body = choices.length?'<div class="product-grid">'+choices.map(offer=>productTile(offer,{
      priceKobo:currentPrice(offer),originalPriceKobo:shop.originalPrices?.[offer.id],purchaseControls:purchaseControls(offer)
    })).join('')+'</div>':'<div class="store-empty"><h2>No products yet</h2><p>Check this shop again later.</p></div>';
  } else if (screen === 'cart') {
    body = '<h2>Your cart</h2>' + (items.length ? items.map(o=>'<div class="cart-line">'+offerArt(o,64)+'<div><strong>'+esc(o.title)+'</strong><small>'+currency(currentPrice(o)/100)+' each</small><div class="actions">'+button('Remove one','minus:'+o.id)+ '<span>'+cart[o.id]+'</span>'+button('Add one','add:'+o.id)+'</div></div></div>').join('') +
      '<dl class="facts">'+(digital?fact('Delivery',items[0]?.format?items[0].format+' download':'PDF download'):fact('Delivery',fee===null?'Choose a location at checkout':currency(delivery)))+fact(fee===null?'Items subtotal':'Total',currency(subtotal+delivery))+'</dl>'+(refreshing?button('Refresh prices','refresh-prices',true):button('Checkout','address',true)) : '<p>Your cart is empty.</p>') +
      (receipt ? button('View last order','receipt') : '') + button('Continue shopping','catalogue');
  } else if (screen === 'address') {
    body = (digital?'<h2>Contact details</h2>':'<h2>Delivery details</h2>')+'<label>Sample buyer name (optional)<input maxlength="80" id="buyer-name" value="'+esc(buyerName)+'" placeholder="e.g. Ada Okafor"></label>'+
      '<label>Phone number<input type="tel" autocomplete="tel" maxlength="24" id="buyer-phone" '+checkoutFieldState('buyer-phone')+' value="'+esc(buyerPhone)+'">'+checkoutFieldError('buyer-phone')+'</label><label>Email (optional)<input type="email" autocomplete="email" maxlength="120" id="buyer-email" '+checkoutFieldState('buyer-email')+' value="'+esc(buyerEmail)+'">'+checkoutFieldError('buyer-email')+'</label><p class="small muted">Use sample contact details. This preview shows updates on the receipt.</p>'+
      (restricted?'<label>Delivery location<select id="delivery-location" '+checkoutFieldState('delivery-location')+'><option value="">Choose a location</option>'+locations.map(([key,{state,region}])=>'<option value="'+esc(key)+'" '+(key===deliveryLocation?'selected':'')+'>'+esc(region?region+', '+state:state+' (statewide)')+'</option>').join('')+'</select>'+checkoutFieldError('delivery-location')+'</label>'+(locations.length?'':'<p>No delivery location is available for all items in this cart.</p>'):'')+
      (digital?'':'<label>Use a sample address<input maxlength="140" id="address" '+checkoutFieldState('address')+' value="'+esc(address)+'" placeholder="12 Sample Street, Lagos">'+checkoutFieldError('address')+'</label>') +
      button('Review order','review',true)+button('Back to cart','cart');
  } else if (screen === 'review') {
    body = '<h2>Review your order</h2><dl class="facts">' + items.map(o=>fact(o.title+' × '+cart[o.id],currency(reviewPrice(o)*cart[o.id]/100))).join('') + fact('Vendor',type==='vendor'?shop.name:supplier(items[0])) +
      (buyerName.trim()?fact('Buyer',buyerName):'')+(digital?fact('Delivery',items[0]?.format?items[0].format+' download':'PDF download'):fact('Delivery address',address)+fact('Delivery',currency(delivery)))+fact('Total',currency(subtotal+delivery))+'</dl><p>'+(digital?'Your file will be available from this receipt after demo payment. '+esc(items[0].licence):'Demo payment. The 48 hour return window starts when the order is delivered.')+'</p>' +
      button(attempt?'Check payment':'Confirm demo payment','pay',true)+(attempt?'':button('Back to details','address'));
  } else {
    const purchased = (receipt.lines || []).map(line=>fact(line.title+' × '+line.quantity,currency(line.unitKobo*line.quantity/100))).join('');
    body = '<h2>Demo order confirmed</h2><dl class="facts">'+fact('Order',receipt.id)+fact('Vendor',receipt.vendor)+purchased+
      (receipt.digital?fact('Delivery','Digital download'):Number.isInteger(receipt.deliveryKobo)?fact('Delivery',currency(receipt.deliveryKobo/100)):'')+fact('Paid',currency(receipt.total))+
      (receipt.digital?'':fact('Returns','Up to 48 hours after delivery'))+'</dl>'+(shopUnavailable?'':button('Continue shopping','catalogue'))+
      (receipt.digital?button(receipt.lines?.[0]?.id==='budget-planner'?'Download PDF':'Download file','download',true)+'<p data-download-status role="status"></p>':button('Track order','tracking',true));
  }
  root.innerHTML = '<header class="store-header"><div class="store-top"><span class="store-brand">Kamso</span>'+
    (screen==='catalogue'?'<button type="button" class="store-cart" data-action="cart" aria-label="'+cartLabel(units)+'">'+bag+'<span>Cart</span><strong>'+units+'</strong></button>':'')+
    '</div><h1>'+esc(screen==='catalogue'?name:screen==='receipt'?'Order details':'Checkout')+'</h1>'+
    (screen==='catalogue'?'<p>'+resultCount(shop.items.length,'product')+' · Demo shop</p>':'')+
    '</header><section class="'+(screen==='catalogue'?'store-products':'store-checkout')+'">'+body+
    (error?'<p role="alert">'+esc(error)+'</p>':'')+'</section>';
}
root.addEventListener('change',event=>{
  if(event.target.id==='delivery-location'){deliveryLocation=event.target.value;delete checkoutErrors['delivery-location'];persist();render();root.querySelector('#delivery-location')?.focus();return;}
 const target=event.target;
 if(!target.matches('[data-quantity-for]'))return;
 const value=target.value.trim();
 if(!/^\d+$/.test(value)){error='Enter a whole number for quantity.';render();return;}
 changeQuantity('set',target.dataset.quantityFor,target,value);
});
root.addEventListener('input',e=>{
  if(Object.hasOwn(checkoutErrors,e.target.id)){
    delete checkoutErrors[e.target.id];
    e.target.setAttribute('aria-invalid','false');
    root.querySelector('#'+e.target.id+'-error').hidden=true;
  }
  if(e.target.id==='address'){address=e.target.value;persist();}
  if(e.target.id==='buyer-phone'){buyerPhone=e.target.value;persist();}
  if(e.target.id==='buyer-email'){buyerEmail=e.target.value;persist();}
  if(e.target.id==='buyer-name'){buyerName=e.target.value;persist();}
});
root.addEventListener('click',async e=>{
  const target=e.target.closest('[data-action]'); if (!target || paying) return;
  const [action,item]=target.dataset.action.split(':'); const previousScreen=screen; error='';
  if(action==='tracking'&&receipt){void showTracking();return;}
  if(action==='download'&&receipt?.digital){await downloadReceiptFile(target);return;}
  if(action==='add'||action==='minus'){changeQuantity(action,item,target);return;}
  if (action==='refresh-prices') {
    paying=true;
    const stopLoading=startButtonLoading(target);
    try { shop=await fetchShop(); refreshing=false; if(trimCart()) error='Your cart was updated to match availability.'; }
    catch { error='Could not refresh prices. Try again.'; }
    finally { paying=false;stopLoading(); }
  }
  else if (action==='review') {
    if (!/^(?:\+?234|0)[789]\d{9}$/.test(buyerPhone.replace(/[\s()-]/g,'')))checkoutErrors['buyer-phone']='Enter a sample Nigerian mobile number.';
    if(buyerEmail.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail.trim()))checkoutErrors['buyer-email']='Enter a valid email or leave it blank.';
    if (!digitalOnly(offers.filter(o=>cart[o.id]))&&!address.trim()) checkoutErrors.address='Enter a sample delivery address.';
    const items=offers.filter(offer=>cart[offer.id]);
    if(items.some(offer=>Array.isArray(offer.deliveryRates))&&!deliveryLocations(items).some(([key])=>key===deliveryLocation)){
      checkoutErrors['delivery-location']='Choose a location served by all items in your cart.';
    }
    const invalid=Object.keys(checkoutErrors)[0];
    if(invalid){render();root.querySelector('#'+invalid)?.focus();return;}
    {
      const selected=offers.filter(offer=>cart[offer.id]);
      reviewedDeliveryQuote=quoteDelivery(selected,deliveryLocation);
      reviewedPrices=Object.fromEntries(selected.map(offer=>[offer.id,currentPrice(offer)]));
      reviewedVersions=Object.fromEntries(selected.filter(offer=>offer.version).map(offer=>[offer.id,offer.version]));
      screen='review';
    }
  }
  else if (action==='pay' && screen==='review') {
    const items=offers.filter(o=>cart[o.id]);
    if (!items.length) return;
    attempt ??= crypto.randomUUID();persist();paying=true;
    const stopLoading=startButtonLoading(target);
    try {
      const response=await fetch('./api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({attempt,type,id,cart,prices:reviewedPrices,versions:reviewedVersions,buyerName,buyerPhone,buyerEmail,address,...(items.some(item=>Array.isArray(item.deliveryRates))?{deliveryLocation,deliveryQuote:reviewedDeliveryQuote}:{})})});
      if (response.status===409){
        const reason=await response.json();error=reason.error;attempt=null;reviewedPrices=undefined;reviewedVersions=undefined;screen='cart';
        if (reason.code==='cart_changed') {
          try { shop=await fetchShop(); if(trimCart()) error='Your cart was updated to match availability.'; }
          catch { refreshing=true; error='Your cart changed. Refresh prices to continue.'; }
        }
      }
      else if (!response.ok) throw Error();
      else {receipt=await response.json();cart={};attempt=null;reviewedPrices=undefined;reviewedVersions=undefined;screen='receipt';
        try {localStorage.setItem(key+':last-receipt',JSON.stringify(receipt));} catch {}}
    } catch {error='Payment status is uncertain. Check payment to retrieve this same order.';}
    finally {paying=false;stopLoading();}
  } else if (['catalogue','address','cart','review'].includes(action) || receipt&&action==='receipt') screen=action;
  persist(); render();
  if (screen!==previousScreen) {
    showLoading(root.querySelector('.store-products,.store-checkout'),screen==='catalogue'?'Updating products':'Loading order information',{twoColumns:screen==='catalogue'});
    const heading=root.querySelector(screen==='catalogue'?'h1':'h2');
    heading.tabIndex=-1;
    heading.focus();
  }
  if (error) root.querySelector('[role="alert"]')?.scrollIntoView({block:'nearest'});
});
async function load() {
  try {
    shop=await fetchShop();
    shopUnavailable=false;
    if(saved.cart)cart=Object.fromEntries(offers.filter(o=>Number.isInteger(saved.cart[o.id])&&saved.cart[o.id]>0&&saved.cart[o.id]<=cartLimit).map(o=>[o.id,saved.cart[o.id]]));
    saved.cart=null;
    if (!attempt && trimCart()) error='Your cart was updated to match availability.';
    persist(); render();
  } catch {
    if(receipt){
      shopUnavailable=true;shop={name:receipt.vendor,items:[]};screen='receipt';render();return;
    }
    root.innerHTML='<h1>Shop unavailable</h1><p>Check the link and try again.</p><button class="button neutral" id="retry">Try again</button>';
    root.querySelector('#retry').onclick=load;
  }
}
load();
