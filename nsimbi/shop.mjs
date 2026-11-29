import {readPurchases,savePurchase} from './buyer-purchases.mjs';
import {regionsByState} from './delivery-regions.mjs';
import {readDeliveryLocation,quoteDelivery} from './delivery-quote.mjs';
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
const requestedOrder=query.get('order');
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
let checkoutIds=Array.isArray(saved.checkoutIds)?saved.checkoutIds:null;
let search='',category='';
let deliveryLocation=typeof saved.deliveryLocation==='string'?saved.deliveryLocation:'';
let address = typeof saved.address === 'string' ? saved.address : '';
let buyerPhone=typeof saved.buyerPhone==='string'?saved.buyerPhone:'';
let buyerEmail=typeof saved.buyerEmail==='string'?saved.buyerEmail:'';
let buyerName = typeof saved.buyerName === 'string' ? saved.buyerName : '';
let receipt = saved.receipt || null;
if (!receipt) {try {receipt=JSON.parse(localStorage.getItem(key+':last-receipt'));} catch {}}
let reviewedDeliveryQuote=saved.reviewedDeliveryQuote;
let requestedReceipt=null;
if(requestedOrder)try{requestedReceipt=readPurchases(localStorage).find(purchase=>purchase.type===type&&purchase.shopId===id&&purchase.receipt.id===requestedOrder)?.receipt||null;}catch{}
if(requestedReceipt)receipt=requestedReceipt;
let attempt = saved.attempt || null, reviewedPrices = saved.reviewedPrices, reviewedVersions=saved.reviewedVersions, paying = false;
let shop,shopUnavailable=false, refreshing = false, screen = attempt && Object.keys(cart).length?'review':requestedReceipt?'receipt':'catalogue', error = '';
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
function persist() { try { sessionStorage.setItem(key,JSON.stringify({cart,address,deliveryLocation,checkoutIds,buyerName,buyerPhone,buyerEmail,receipt,attempt,reviewedPrices,reviewedVersions,reviewedDeliveryQuote})); } catch {} }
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
const groupFor=item=>item.kind==='digital'||item.id===shop.promotedProduct?'item:'+item.id:'vendor:'+(item.vendorId||supplier(item));
const itemsInCart=()=>offers.filter(item=>cart[item.id]);
const checkoutItems=()=>itemsInCart().filter(item=>!checkoutIds||checkoutIds.includes(item.id));

function wireBuyerSheet(dialog){
  let startedOutside=false;
  const outside=event=>{
    if(event.target!==dialog)return false;
    const rect=dialog.getBoundingClientRect();
    return event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom;
  };
  dialog.addEventListener('pointerdown',event=>{startedOutside=outside(event);});
  dialog.addEventListener('click',event=>{if(startedOutside&&outside(event))dialog.close();startedOutside=false;});
  dialog.addEventListener('close',()=>dialog.remove());
}
function buyerDialog(title,body){
  const dialog=document.createElement('dialog');
  dialog.className='store-tracking-sheet';
  dialog.setAttribute('aria-labelledby','store-dialog-title');
  dialog.innerHTML='<header><h2 id="store-dialog-title">'+esc(title)+'</h2><form method="dialog"><button type="submit" class="icon-button" aria-label="Close">'+renderIcon('X')+'</button></form></header><div class="store-tracking-body">'+body+'</div>';
  wireBuyerSheet(dialog);
  document.body.append(dialog);dialog.showModal();return dialog;
}
function chooseLocation(){
  const [state='',region='']=readDeliveryLocation(deliveryLocation);
  const dialog=buyerDialog('Where should we deliver?','<form id="store-location-form" class="form-field"><label>State<select name="state" required><option value="">Choose a state</option>'+Object.keys(regionsByState).map(value=>'<option '+(value===state?'selected':'')+'>'+esc(value)+'</option>').join('')+'</select></label><label>Area<select name="region" required></select></label><label>Phone number<input type="tel" autocomplete="tel" name="phone" maxlength="24" value="'+esc(buyerPhone)+'"></label><p class="store-field-error" role="alert"></p><button type="submit" class="button neutral">Save location</button></form>');
  const form=dialog.querySelector('#store-location-form');
  const populate=value=>{
    const options=new Set(regionsByState[form.elements.state.value]||[]);
    for(const item of offers.filter(item=>shop.items.includes(item.id))){
      for(const rate of item.deliveryRates||[])if(rate.state===form.elements.state.value)for(const name of rate.regions)options.add(name);
    }
    form.elements.region.innerHTML='<option value="">Choose an area</option>'+[...options].sort().map(name=>'<option '+(name===value?'selected':'')+'>'+esc(name)+'</option>').join('');
    form.elements.region.disabled=!form.elements.state.value;
  };
  populate(region);
  form.elements.state.onchange=()=>populate('');
  form.onsubmit=event=>{
    event.preventDefault();const phone=form.elements.phone.value.trim();
    if(phone&&!/^(?:\+?234|0)[789]\d{9}$/.test(phone.replace(/[\s()-]/g,''))){form.querySelector('[role=alert]').textContent='Enter a valid Nigerian phone number or leave it blank.';form.elements.phone.focus();return;}
    buyerPhone=phone;deliveryLocation=JSON.stringify([form.elements.state.value,form.elements.region.value]);delete checkoutErrors['delivery-location'];persist();dialog.close();render();root.querySelector('[data-action="buyer-location"]')?.focus();
  };
}
function locationTrigger(label){return '<button type="button" class="select-trigger store-location-trigger" data-action="buyer-location" aria-haspopup="dialog"><span>'+esc(label)+'</span>'+renderIcon('ChevronDown')+'</button>';}
function cartNotice(title,text,confirm){
  const dialog=buyerDialog(title,'<p>'+esc(text)+'</p><div class="store-dialog-actions"><form method="dialog"><button class="button quiet">Continue shopping</button></form>'+(confirm?'<button type="button" class="button neutral" data-confirm-add>Add to cart</button>':'')+'</div>');
  if(confirm)dialog.querySelector('[data-confirm-add]').onclick=()=>{dialog.close();confirm();};
}
function changeQuantity(action,item,target,value,confirmed=false) {
  const product=offers.find(offer=>offer.id===item);
  if(!product||!shop.items.includes(item))return;
  const card=target.closest('.buyer-product-tile');
  if(action==='add'&&product.kind!=='digital'){
    if(!deliveryLocation){chooseLocation();return;}
    if(quoteDelivery([product],deliveryLocation)===null){
      cartNotice('Delivery unavailable','This product does not deliver to your selected area.');return;
    }
  }
  if(action==='add'&&!confirmed&&!cart[item]){
    const other=itemsInCart().find(existing=>groupFor(existing)!==groupFor(product));
    if(other){
      const differentVendor=(other.vendorId||supplier(other))!==(product.vendorId||supplier(product));
      cartNotice(differentVendor?'Separate delivery':'Separate checkout',differentVendor?'This item is from a different vendor. A separate delivery fee may apply. You can review each order and its total in your cart.':'This item is checked out separately. You can review each order in your cart.',()=>changeQuantity(action,item,target,value,true));return;
    }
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
    for(const tile of root.querySelectorAll('.buyer-product-tile'))if(tile.dataset.productId===item)tile.querySelector('.buyer-product-actions').innerHTML=purchaseControls(product);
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
  return timeline;
}
function trackingContent(order){
  const canReturn=order.returnsEnabled&&!order.returnRequest&&order.fulfillment?.status!=='cancelled'&&
    !(order.fulfillment?.status==='delivered'&&Date.now()>=order.returnUntil);
  const support=order.supportTicket
    ? '<section class="store-return"><h3>Support ticket open</h3><p>'+esc(order.supportTicket.reference)+'</p><p>This preview records your ticket. A support team is not connected.</p></section>'
    : '';
  const actions=(canReturn?'<button class="button neutral" type="button" data-return-screen="request">Request a return</button>':'')+
    (!order.supportTicket?'<button class="button quiet store-tracking-help" type="button" data-return-screen="support">Get help with this order</button>':'');
  return orderStatusContent(order)+support+(actions?'<footer class="store-tracking-actions">'+actions+'</footer>':'');
}
function supportForm(){
  return `<section class="store-return"><p>Order ${esc(receipt.id)}</p><form id="store-support-form">
    <label>Issue<select name="category" required><option value="">Choose an issue</option><option value="delivery">Delivery</option><option value="payment">Payment issue</option><option value="refund">Refund request or status</option><option value="product">Product</option><option value="other">Something else</option></select></label>
    <label>Describe the issue<textarea name="description" maxlength="500" rows="3" required></textarea></label>
    <label class="seller-digital-file store-support-upload"><span class="store-upload-icon" aria-hidden="true">${renderIcon('Image')}</span><span><strong>Add screenshots</strong><small id="store-evidence-help">Up to five images, 400 KB each.</small></span><span class="seller-photo-picker"><input name="evidence" type="file" accept="image/jpeg,image/png,image/webp" multiple aria-label="Choose screenshots" aria-describedby="store-evidence-help"><span>Choose files</span></span></label><ul data-evidence-list></ul><p class="error" role="status"></p><div class="store-tracking-actions"><button class="button quiet" type="button" data-return-screen="tracking">Back to tracking</button><button class="button primary" type="submit">Create ticket</button></div></form></section>`;
}
function returnForm(){
  return `<section class="store-return"><p>This request covers the entire order.</p><p class="small">Order ${esc(receipt.id)}</p><form id="store-return-form"><label>Reason<select name="reason" required><option value="">Choose a reason</option>${Object.entries(returnLabels).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></label>
    <label>Note (optional)<textarea name="note" maxlength="500" rows="3"></textarea></label>
    <p class="error" role="status"></p><button class="button primary" type="submit">Send request</button></form><button class="button quiet" type="button" data-return-screen="tracking">Back to tracking</button></section>`;
}
async function showTracking({returnIntent=false}={}) {
  if(document.querySelector('.store-tracking-sheet'))return;
  const dialog=document.createElement('dialog');
  dialog.className='store-tracking-sheet';
  dialog.setAttribute('aria-labelledby','store-track-title');
  dialog.innerHTML=`<header><h2 id="store-track-title">Track order</h2>
    <form method="dialog"><button type="submit" class="icon-button" aria-label="Close tracking">${renderIcon('X')}</button></form></header>
    <div class="store-tracking-body"><p role="status">Checking delivery status…</p></div>`;
  wireBuyerSheet(dialog);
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
    if(returnIntent&&body.querySelector('[data-return-screen="request"]')){dialog.querySelector('h2').textContent='Request a return';body.innerHTML=returnForm();body.querySelector('select')?.focus();}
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
  body.addEventListener('change',event=>{
    if(event.target.name!=='evidence')return;
    const files=[...event.target.files];
    const list=body.querySelector('[data-evidence-list]');
    const feedback=body.querySelector('#store-support-form [role="status"]');
    if(files.length>5||files.some(file=>!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>409600)){
      event.target.value='';list.replaceChildren();feedback.textContent='Choose up to five JPG, PNG or WebP images, each no larger than 400 KB.';return;
    }
    feedback.textContent='';
    list.innerHTML=files.map(file=>'<li>'+esc(file.name)+'</li>').join('');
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
      const payload=Object.fromEntries(new FormData(form));
      delete payload.evidence;
      if(support)payload.attachments=await Promise.all([...form.elements.evidence.files].map(file=>new Promise((resolve,reject)=>{
        const reader=new FileReader();reader.onerror=reject;reader.onload=()=>resolve({name:file.name,type:file.type,data:String(reader.result).split(',')[1]});reader.readAsDataURL(file);
      })));
      const response=await fetch('./api/fulfillment',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action:support?'request-support':'request-return',id:receipt.id,key:receipt.trackingKey,...payload})});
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
  const items = ['address','review'].includes(screen)?checkoutItems():itemsInCart();
  const units = cartUnits();
  const price = screen==='review' ? reviewPrice : currentPrice;
  const subtotal = items.reduce((n,o)=>n+price(o)*cart[o.id],0)/100;
  const digital=digitalOnly(items);
  const [deliveryState='',deliveryArea='']=readDeliveryLocation(deliveryLocation);
  const unavailable=items.filter(item=>Array.isArray(item.deliveryRates)&&(item.deliveryRates.length===0||deliveryLocation&&quoteDelivery([item],deliveryLocation)===null));
  const fee=screen==='review'&&Number.isInteger(reviewedDeliveryQuote)?reviewedDeliveryQuote:quoteDelivery(items,deliveryLocation);
  const delivery=(fee??0)/100;
  const name = type === 'vendor' ? shop.name : shop.name + '’s shop';
  let body;
  if (screen === 'catalogue') {
    const available=offers.filter(o=>shop.items.includes(o.id));
    const promotion=available.find(item=>item.id===shop.promotedProduct);
    const choices=available.filter(item=>(!category||item.category===category)&&(!search||item.title.toLowerCase().includes(search.toLowerCase()))).sort((a,b)=>Number(b.id===shop.promotedProduct)-Number(a.id===shop.promotedProduct));
    body=locationTrigger(deliveryLocation?[deliveryArea,deliveryState].filter(Boolean).join(', '):'Set delivery location')+
      (promotion?'<section class="store-promotion buyer-product-tile" data-product-id="'+esc(promotion.id)+'">'+offerArt(promotion,96)+'<div><small>Smart Earn offer</small><h2>'+esc(promotion.title)+'</h2><p>'+currency(currentPrice(promotion)/100)+'</p>'+'<div class="buyer-product-actions">'+purchaseControls(promotion)+'</div><p class="buyer-product-feedback" aria-hidden="true"></p>'+'</div></section>':'')+
      '<div class="store-filters"><label class="form-field">Search products<input id="store-search" type="search" value="'+esc(search)+'"></label><button type="button" class="button quiet" data-action="buyer-categories" aria-haspopup="dialog">'+renderIcon('SlidersHorizontal')+esc(category||'Categories')+'</button></div>'+
      (choices.length?'<div class="product-grid">'+choices.map(offer=>productTile(offer,{priceKobo:currentPrice(offer),originalPriceKobo:shop.originalPrices?.[offer.id],purchaseControls:purchaseControls(offer)})).join('')+'</div>':'<div class="store-empty"><h2>No products found</h2><p>Try a different search or category.</p></div>');
  } else if (screen === 'cart') {
    body = '<h2>Your cart</h2>' + (items.length ? items.map(o=>'<div class="cart-line">'+offerArt(o,64)+'<div><strong>'+esc(o.title)+'</strong><small>'+currency(currentPrice(o)/100)+' each</small><div class="actions">'+button('Remove one','minus:'+o.id)+ '<span>'+cart[o.id]+'</span>'+button('Add one','add:'+o.id)+'</div></div></div>').join('') +
      '<dl class="facts">'+fact('Items subtotal',currency(subtotal))+'</dl>'+(refreshing?button('Refresh prices','refresh-prices',true):[...new Map(items.map(item=>[groupFor(item),item])).values()].map(item=>{
        const group=items.filter(other=>groupFor(other)===groupFor(item));
        const amount=group.reduce((sum,other)=>sum+currentPrice(other)*cart[other.id],0);
        const rate=!digitalOnly(group)&&!deliveryLocation?null:quoteDelivery(group,deliveryLocation);
        const label=group.length>1?supplier(item):item.title.split(' · ')[0];
        return '<section class="store-order-group"><strong>'+esc(label)+'</strong><dl class="facts">'+fact('Delivery',rate===null?'Check delivery area':currency(rate/100))+(rate===null?'':fact('Order total',currency((amount+rate)/100)))+'</dl>'+button('Checkout order','checkout-group:'+item.id,true)+'</section>';
      }).join('')) : '<p>Your cart is empty.</p>') +
      (receipt ? button('View last order','receipt') : '') + button('Continue shopping','catalogue');
  } else if (screen === 'address') {
    body = (digital?'<h2>Contact details</h2>':'<h2>Delivery details</h2>')+'<label>Sample buyer name (optional)<input maxlength="80" id="buyer-name" value="'+esc(buyerName)+'" placeholder="e.g. Ada Okafor"></label>'+
      '<label>Phone number<input type="tel" autocomplete="tel" maxlength="24" id="buyer-phone" '+checkoutFieldState('buyer-phone')+' value="'+esc(buyerPhone)+'">'+checkoutFieldError('buyer-phone')+'</label><label>Email (optional)<input type="email" autocomplete="email" maxlength="120" id="buyer-email" '+checkoutFieldState('buyer-email')+' value="'+esc(buyerEmail)+'">'+checkoutFieldError('buyer-email')+'</label><p class="small muted">Use sample contact details. This preview shows updates on the receipt.</p>'+
      (digital?'':'<div class="store-delivery-field"><span>Delivery location</span>'+locationTrigger(deliveryLocation?[deliveryArea,deliveryState].filter(Boolean).join(', '):'Choose delivery location')+'</div>'+checkoutFieldError('delivery-location'))+

      (digital?'':'<label>Use a sample address<input maxlength="140" id="address" '+checkoutFieldState('address')+' value="'+esc(address)+'" placeholder="12 Sample Street, Lagos">'+checkoutFieldError('address')+'</label>') +
      (unavailable.length?'<section class="store-return"><h3>Can’t deliver these items</h3><p>Choose another location or remove these items.</p>'+unavailable.map(item=>'<div class="store-delivery-conflict"><strong>'+esc(item.title)+'</strong>'+button('Remove item','remove-undeliverable:'+item.id)+'</div>').join('')+'</section>':'')+
      (unavailable.length||!digital&&!deliveryLocation?'<button type="button" class="button neutral" disabled>Review order</button>':button('Review order','review',true))+button('Back to cart','cart');
  } else if (screen === 'review') {
    body = '<h2>Review your order</h2><dl class="facts">' + items.map(o=>fact(o.title+' × '+cart[o.id],currency(reviewPrice(o)*cart[o.id]/100))).join('') + fact('Vendor',type==='vendor'?shop.name:supplier(items[0])) +
      (buyerName.trim()?fact('Buyer',buyerName):'')+(digital?fact('Delivery',items[0]?.format?items[0].format+' download':'PDF download'):fact('Delivery address',address)+fact('Delivery',currency(delivery)))+fact('Total',currency(subtotal+delivery))+'</dl><p>'+(digital?'Your file will be available from this receipt after demo payment. '+esc(items[0].licence):'Demo payment. The 48 hour return window starts when the order is delivered.')+'</p>' +
      button(attempt?'Check payment':'Confirm demo payment','pay',true)+(attempt?'':button('Back to details','address'));
  } else {
    const purchased = (receipt.lines || []).map(line=>fact(line.title+' × '+line.quantity,currency(line.unitKobo*line.quantity/100))).join('');
    body = '<h2>Demo order confirmed</h2><dl class="facts">'+fact('Order',receipt.id)+fact('Vendor',receipt.vendor)+purchased+
      (receipt.digital?fact('Delivery','Digital download'):Number.isInteger(receipt.deliveryKobo)?fact('Delivery',currency(receipt.deliveryKobo/100)):'')+fact('Paid',currency(receipt.total))+
      (receipt.digital?'':fact('Returns','Up to 48 hours after delivery'))+'</dl>'+(shopUnavailable?'':button('Continue shopping','catalogue')+(cartUnits()?button('Back to cart','cart'):''))+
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
 const target=event.target;
 if(!target.matches('[data-quantity-for]'))return;
 const value=target.value.trim();
 if(!/^\d+$/.test(value)){error='Enter a whole number for quantity.';render();return;}
 changeQuantity('set',target.dataset.quantityFor,target,value);
});
root.addEventListener('input',e=>{
  if(e.target.id==='store-search'){search=e.target.value;const position=e.target.selectionStart;render();const input=root.querySelector('#store-search');input.focus();if(position!==null)input.setSelectionRange(position,position);return;}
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
  if(action==='buyer-categories'){
    const options=['',...new Set(offers.filter(item=>shop.items.includes(item.id)).map(item=>item.category))];
    const dialog=buyerDialog('Filter by category','<div class="selection-list">'+options.map((value,index)=>'<button class="selection-option" type="button" data-category-option="'+index+'" aria-pressed="'+(category===value)+'">'+esc(value||'All categories')+'</button>').join('')+'</div>');
    dialog.querySelectorAll('[data-category-option]').forEach(control=>control.onclick=()=>{category=options[Number(control.dataset.categoryOption)];dialog.close();render();root.querySelector('[data-action="buyer-categories"]')?.focus();});return;
  }
  if(action==='buyer-location'){chooseLocation();return;}
  if(action==='checkout-group'){
    const offer=itemsInCart().find(product=>product.id===item);
    if(!offer)return;
    if(offer.kind!=='digital'&&!deliveryLocation){chooseLocation();return;}
    checkoutIds=itemsInCart().filter(product=>groupFor(product)===groupFor(offer)).map(product=>product.id);screen='address';persist();render();const heading=root.querySelector('h2');if(heading){heading.tabIndex=-1;heading.focus();}return;
  }
  if(action==='tracking'&&receipt){void showTracking();return;}
  if(action==='download'&&receipt?.digital){await downloadReceiptFile(target);return;}
  if(action==='remove-undeliverable'&&screen==='address'){
    const product=offers.find(offer=>offer.id===item);
    if(!product||!cart[item]||quoteDelivery([product],deliveryLocation)!==null)return;
    delete cart[item];delete checkoutErrors['delivery-location'];
    if(!checkoutItems().length)screen='cart';
    persist();render();
    const focus=root.querySelector('button[data-action^="remove-undeliverable:"]')||root.querySelector('button[data-action="review"],button[data-action="catalogue"]');
    focus?.focus();announcer.textContent=product.title+' removed from your cart.';return;
  }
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
    if (!digitalOnly(checkoutItems())&&!address.trim()) checkoutErrors.address='Enter a sample delivery address.';
    const items=checkoutItems();
    if(items.some(offer=>Array.isArray(offer.deliveryRates))&&quoteDelivery(items,deliveryLocation)===null){
      checkoutErrors['delivery-location']='Choose a location served by all items in your cart.';
    }
    const invalid=Object.keys(checkoutErrors)[0];
    if(invalid){render();root.querySelector('#'+invalid)?.focus();return;}
    {
      const selected=checkoutItems();
      reviewedDeliveryQuote=quoteDelivery(selected,deliveryLocation);
      reviewedPrices=Object.fromEntries(selected.map(offer=>[offer.id,currentPrice(offer)]));
      reviewedVersions=Object.fromEntries(selected.filter(offer=>offer.version).map(offer=>[offer.id,offer.version]));
      screen='review';
    }
  }
  else if (action==='pay' && screen==='review') {
    const items=checkoutItems();
    if (!items.length) return;
    attempt ??= crypto.randomUUID();persist();paying=true;
    const stopLoading=startButtonLoading(target);
    try {
      const response=await fetch('./api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({attempt,type,id,cart:Object.fromEntries(items.map(item=>[item.id,cart[item.id]])),prices:reviewedPrices,versions:reviewedVersions,buyerName,buyerPhone,buyerEmail,address,...(items.some(item=>Array.isArray(item.deliveryRates))?{deliveryLocation,deliveryQuote:reviewedDeliveryQuote}:{})})});
      if (response.status===409){
        const reason=await response.json();error=reason.error;attempt=null;reviewedPrices=undefined;reviewedVersions=undefined;screen='cart';
        if (reason.code==='cart_changed') {
          try { shop=await fetchShop(); if(trimCart()) error='Your cart was updated to match availability.'; }
          catch { refreshing=true; error='Your cart changed. Refresh prices to continue.'; }
        }
      }
      else if (!response.ok) throw Error();
      else {receipt=await response.json();for(const line of receipt.lines)delete cart[line.id];checkoutIds=null;attempt=null;reviewedPrices=undefined;reviewedVersions=undefined;screen='receipt';
        try {savePurchase(localStorage,type,id,receipt);} catch {}}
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
    if(!attempt&&requestedOrder&&!requestedReceipt){screen='catalogue';error='This receipt is not saved in this browser.';}
    persist(); render();
    if(screen==='receipt'&&requestedReceipt&&query.get('action')==='return')void showTracking({returnIntent:true});
    if(screen==='catalogue'&&!deliveryLocation&&shop.items.some(id=>offers.find(item=>item.id===id)?.kind!=='digital'))chooseLocation();
  } catch {
    if(receipt){
      shopUnavailable=true;shop={name:receipt.vendor,items:[]};screen='receipt';render();if(screen==='receipt'&&requestedReceipt&&query.get('action')==='return')void showTracking({returnIntent:true});return;
    }
    root.innerHTML='<h1>Shop unavailable</h1><p>Check the link and try again.</p><button class="button neutral" id="retry">Try again</button>';
    root.querySelector('#retry').onclick=load;
  }
}
load();
