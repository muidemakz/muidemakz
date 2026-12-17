import {confetti} from './celebration-view.mjs';
import {icon3d} from './icon3d.mjs?v=3d7';
import {conversation} from './conversation.mjs';
import {chatComposer,conversationHeader,pendingChatAction,chatTyping,composerAttachment,composerButton,composerTools,photoPicker,resizeComposerField,submitComposerOnEnter,syncChatComposer,syncComposerLayout} from './chat-shell.mjs';
import {buyerVendorLabel,buyerVendorNumbers,privateBuyerReceipt} from './buyer-privacy.mjs';
import {buyerConversationHistory,readBuyerDraft,readBuyerMessages,readPurchases,saveBuyerCheckout,saveBuyerDraft,saveBuyerMessages,savePurchase,searchBuyerHistory} from './buyer-purchases.mjs';
import {regionsByState} from './delivery-regions.mjs';
import {readDeliveryLocation,quoteDelivery,checkoutGroups,checkoutDelivery} from './delivery-quote.mjs';
import {startButtonLoading,withActionProgress,showActionNotice,copyWithFeedback} from './button-feedback.mjs';
import {showLoading} from './flow-motion.mjs';
import {easeScroll,revealInThread} from './scroll-motion.mjs';
import {offers, currency,setPublishedOffers} from './shop-pricing.mjs';
import {commerceFilter,commerceSearch,optionRows,quantityStepper,resultCount,emptyState,payCard,escapeHTML as esc} from './ui-components.mjs';
import {productTile,offerArt} from './commerce-view.mjs';
import {renderIcon} from './icon-view.mjs';
import {paidOrderUpdate} from './order-chat-model.mjs';
import {buyerOrderDetails,buyerPaidTotal,orderTime,trackingTimeline} from './order-view.mjs';
import {returnLabels} from './order-status.mjs';
import {applyStorefrontTheme,storefrontName} from './storefront-brand.mjs';
import {startSelectPickers} from './select-picker.mjs';
startSelectPickers();

const root = document.getElementById('store');
const announcer = document.getElementById('store-announcer');
const query = new URLSearchParams(location.search);
const type = query.get('type');
const id = query.get('id');
const smartEarnPreview=type==='reseller'&&id==='smart-earn-preview';
const requestedOrder=query.get('order');
const resumeChat=query.get('chat')==='1';
const building = query.get('build') === '1';
const orderLink=query.get('link');
let closedOrderLink='';
let linkPaymentStatus='',linkPayment=null;
let linkedItems = query.get('items');
let linkRevision;
const key = 'kamso-buyer:' + type + ':' + id +
  (building ? ':builder' : requestedOrder ? ':order-view:'+requestedOrder : orderLink ? ':saved-link:'+orderLink : linkedItems !== null ? ':link:' + linkedItems : '');
const supplier = item => item.supplierGroup??(['journal','budget-planner'].includes(item.id)?1:2);
let buyerSupplierGroups=new Map();
const supplierFor=item=>buyerSupplierGroups.get(item.id)??supplier(item);
const digitalOnly=items=>items.length>0&&items.every(item=>item.kind==='digital');
const bag=renderIcon('ShoppingBag');
const button = (label,action,primary=false) => '<button class="button ' + (primary?'neutral':'quiet') + '" data-action="' + action + '">' + esc(label) + '</button>';
const fact = (label,value) => '<div><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>';
// Buyers pay no fee on top: Monnify's fee is Aksistant's cost.
const checkoutFee=()=>0;
function orderPayCard(subtotal,delivery,count,digital){
  const goods=subtotal,carriage=digital?0:delivery,fee=checkoutFee(goods+carriage);
  return payCard({total:currency(goods+carriage+fee),rows:[['Order amount ('+count+(count===1?' item)':' items)'),currency(goods)],
    ...(digital?[]:[['Delivery',currency(carriage)]]),['Fees',currency(fee)]]});
}
const monnifyNote='You’ll pay by card or bank transfer on Monnify’s secure page. Test mode, so no real money moves.';
const hostedCheckout=()=>shop.paymentMode==='monnify-test';
const cartLimit=99;
let saved = {};
try { saved = JSON.parse(sessionStorage.getItem(key)) || {}; } catch {}
let savedDraft;
if(!building&&!requestedOrder)try{savedDraft=readBuyerDraft(localStorage,type,id,linkedItems,orderLink);}catch{}
if(!saved.cart&&savedDraft)saved.cart=Object.fromEntries(savedDraft.lines.map(line=>[line.id,line.quantity]));
let cart = Object.fromEntries(offers.filter(o => Number.isInteger(saved.cart?.[o.id]) && saved.cart[o.id]>0 && saved.cart[o.id]<=cartLimit).map(o=>[o.id,saved.cart[o.id]]));
let buyerMessages=savedDraft?.messages||[];
let buyerReplyPending=false;
let checkoutStarting=false;
let confirmedHere=saved.confirmedHere===true;
let buyerChatStarted=Boolean(orderLink)||linkedItems!==null||resumeChat||Boolean(saved.attempt)||saved.buyerChatStarted===true;
let openedChat=saved.openedChat===true;
let showResumedCart=resumeChat&&!requestedOrder;
let receiptMessageCount=0;
let celebratePayment=false;
let paymentFollowupStage=3;
let chatReturnScreen=['linked','address','review','receipt'].includes(saved.chatReturnScreen)?saved.chatReturnScreen:'';
let chatSearch=null,chatSearchIndex=0;
let buyerPhoto='', buyerDraft=typeof saved.buyerDraft==='string'?saved.buyerDraft:'', voiceState={};
const buyerVoice=conversation({
 onChange(next){
   voiceState=next;
   syncBuyerComposer();
 },
 onText(normalized,spoken){
   const form=root.querySelector('#message-form');
   if(!form)return;
   const dictating=voiceState.mode==='dictation';
   if(dictating)buyerVoice.stop();
   form.elements.message.value=dictating?spoken:normalized;
   buyerDraft=form.elements.message.value;
   if(dictating){form.elements.message.focus();syncBuyerComposer();resizeComposerField(form.elements.message);}else form.requestSubmit();
 }
});
const hasBuyerDraft=()=>Boolean(buyerDraft.trim()||buyerPhoto);
function syncBuyerComposer(){
  syncChatComposer(root,{voiceState,ready:hasBuyerDraft(),busy:buyerReplyPending,Icon:renderIcon});
}
function syncBuyerComposerLayout(){
  syncComposerLayout(root,{active:hasBuyerDraft()||buyerReplyPending||voiceState.active});
}
let checkoutIds=Array.isArray(saved.checkoutIds)?saved.checkoutIds:null;
let search=typeof saved.search==='string'?saved.search:'',category=typeof saved.category==='string'?saved.category:'';
let deliveryLocation=typeof saved.deliveryLocation==='string'?saved.deliveryLocation:'';
let address = typeof saved.address === 'string' ? saved.address : '';
let buyerPhone=typeof saved.buyerPhone==='string'?saved.buyerPhone:'';
let buyerEmail=typeof saved.buyerEmail==='string'?saved.buyerEmail:'';
let buyerName = typeof saved.buyerName === 'string' ? saved.buyerName : '';
let receipt = saved.receipt || null;
if (!receipt) {try {receipt=JSON.parse(localStorage.getItem(key+':last-receipt'));} catch {}}
receipt=privateBuyerReceipt(receipt);
let reviewedDeliveryQuote=saved.reviewedDeliveryQuote;
let requestedReceipt=null;
if(requestedOrder)try{requestedReceipt=readPurchases(localStorage).filter(purchase=>purchase.type===type&&purchase.shopId===id).flatMap(({receipt})=>[receipt,...receipt.orders||[]]).find(receipt=>receipt.id===requestedOrder)||null;}catch{}
if(requestedReceipt){
  receipt=requestedReceipt;
  confirmedHere=true;
  buyerChatStarted=true;
  buyerMessages=readBuyerMessages(localStorage,requestedReceipt.id);
}
if(confirmedHere&&receipt){
  if(!requestedReceipt)buyerMessages=readBuyerMessages(localStorage,receipt.id);
  receiptMessageCount=buyerMessages.length;
}
let reviewedLinkRevision=saved.reviewedLinkRevision??saved.linkRevision;
let attempt = saved.attempt || null, reviewedPrices = saved.reviewedPrices, reviewedVersions=saved.reviewedVersions, paying = false, paymentNotStarted = false;
let shop,shopUnavailable=false, refreshing = false, screen = attempt && Object.keys(cart).length?'review':requestedReceipt?'receipt':'catalogue', error = '';
let hostedPayment=query.get('payment'),hostedStatus='pending',hostedCheckoutUrl='';
const currentPrice = item => shop.prices?.[item.id] ?? item.price*100;
const reviewPrice = item => reviewedPrices?.[item.id] ?? currentPrice(item);
const fetchShop = async (countView=false,refreshPayment=false) => {
  if(smartEarnPreview)return {
    name:'Muidemakz',items:['flask','tote'],promotedProduct:'flask',
    prices:{flask:500000,tote:550000},originalPrices:{flask:750000}
  };
  const response=await fetch('./api/shop?'+new URLSearchParams({type,id,...(orderLink?{link:orderLink,...(countView?{pageView:'1'}:{}),...(refreshPayment?{refreshPayment:'1'}:{})}:{})}),{cache:'no-store'});
  if (!response.ok) throw Object.assign(Error(),{status:response.status});
  const result=await response.json();
  if(orderLink){
    closedOrderLink=result.orderLinkState==='active'?'':result.orderLinkState||'unavailable';
    linkPaymentStatus=result.linkPaymentStatus||'';linkPayment=result.linkPayment||null;
    linkedItems=closedOrderLink?null:JSON.stringify(result.linkedItems);
    linkRevision=result.linkRevision;
  }
  if(Array.isArray(result.offers)){
    buyerSupplierGroups=new Map(result.offers.map(offer=>[offer.id,offer.supplierGroup]));
    setPublishedOffers(result.offers.filter(offer=>offer.version));
  }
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
const shopName=()=>storefrontName(shop.branding?.name||shop.name);
function persistBuyerSession(){
  try{
    sessionStorage.setItem(key,JSON.stringify({screen:checkoutStarting?'address':screen,openedChat,chatReturnScreen,search,category,cart,buyerChatStarted,buyerDraft,address,deliveryLocation,checkoutIds,linkRevision,reviewedLinkRevision,buyerName,buyerPhone,buyerEmail,receipt,confirmedHere,attempt,reviewedPrices,reviewedVersions,reviewedDeliveryQuote}));
  }catch{}
}
function persist(){
  persistBuyerSession();
  if(building||!shop)return;
  const messages=buyerMessages.map(({question,answer,action,label})=>({question,answer,action,label}));
  try{
    if(confirmedHere&&receipt)saveBuyerMessages(localStorage,receipt.id,messages);
    if(!requestedOrder){
      const items=itemsInCart();
      const lines=items.map(item=>({id:item.id,title:item.title,quantity:cart[item.id]}));
      saveBuyerDraft(localStorage,{type,shopId:id,items:linkedItems,link:orderLink,name:shopName(),lines,
        total:items.reduce((sum,item)=>sum+currentPrice(item)*cart[item.id],0)/100
      },confirmedHere?[]:messages);
    }
  }catch{}
}
const cartUnits=()=>Object.values(cart).reduce((total,quantity)=>total+quantity,0);
const cartLabel=units=>`View cart, ${units} ${units===1?'item':'items'}`;
function purchaseControls(product) {
  const quantity=cart[product.id]||0;
  const title=esc(product.title);
  if(!quantity&&product.stock===0)return '<button type="button" class="product-control buyer-add" disabled>Sold out</button>';
  if(!quantity)return `<button type="button" class="product-control buyer-add" data-action="add:${product.id}" aria-label="Add ${title} to cart">Add to cart</button>`;
  return quantityStepper({title:product.title,quantity,minus:'minus:'+product.id,plus:'add:'+product.id,
    maximum:Math.min(cartLimit,product.stock??cartLimit),field:`<input class="buyer-quantity-input" inputmode="numeric" data-quantity-for="${esc(product.id)}" aria-label="Quantity for ${title}" value="${quantity}">`});
}
const groupsFor=items=>checkoutGroups([...items].sort((a,b)=>a.id.localeCompare(b.id)),shop.promotedProduct,supplierFor);
const vendorNumbersFor=groups=>buyerVendorNumbers(groups,group=>supplierFor(group[0]));
const deliveryFor=items=>checkoutDelivery(groupsFor(items),deliveryLocation);
const itemsInCart=()=>offers.filter(item=>cart[item.id]);
const checkoutItems=()=>itemsInCart().filter(item=>!checkoutIds||checkoutIds.includes(item.id));
function requestBuyerPayment(items){
  return fetch('./api/orders',{method:'POST',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json'},
    body:JSON.stringify({attempt,type,id,orderLink,linkRevision:reviewedLinkRevision??linkRevision,cart:Object.fromEntries(items.map(item=>[item.id,cart[item.id]])),
      prices:reviewedPrices,versions:reviewedVersions,buyerName,buyerPhone,buyerEmail,address,deliveryLocation,deliveryQuote:reviewedDeliveryQuote})});
}
function acceptBuyerPayment(value){
  receipt=privateBuyerReceipt({...value,...(type==='vendor'?{}:{storeName:shopName()})});
  for(const line of receipt.lines)delete cart[line.id];
  checkoutIds=null;reviewedPrices=undefined;reviewedVersions=undefined;screen='receipt';confirmedHere=true;
  try{savePurchase(localStorage,type,id,receipt);saveBuyerCheckout(localStorage,attempt,null);}catch{}
  attempt=null;
}
function rememberHostedPayment(){
  hostedPayment=attempt;
  query.set('payment',hostedPayment);
  query.set('chat','1');
  query.delete('checkout');
  history.replaceState(null,'','?'+query);
}
function finishHostedPayment(result){
  hostedStatus=result.paymentStatus;
  hostedCheckoutUrl=result.checkoutUrl||'';
  if(hostedStatus==='paid'){
    acceptBuyerPayment(result.receipt);
    buyerChatStarted=true;
    receiptMessageCount=buyerMessages.length;
    paymentFollowupStage=0;
    celebratePayment=true;
    stagePaymentFollowup(receipt.id);
    query.set('order',receipt.id);
  }else if(['failed','missing'].includes(hostedStatus)){
    try{saveBuyerCheckout(localStorage,hostedPayment||attempt,null);}catch{}
    attempt=null;
    buyerChatStarted=true;
    screen=checkoutItems().length?'address':'linked';
    error=hostedStatus==='failed'?'The payment failed. You can try again.':'No payment was found. Review your cart before trying again.';
  }else{
    screen='payment';
    return;
  }
  hostedPayment=null;
  for(const name of ['payment','reference','trxref'])query.delete(name);
  history.replaceState(null,'','?'+query);
}
function openHostedCheckout(url){
  const destination=new URL(url);
  if(destination.origin!=='https://sandbox.sdk.monnify.com'||destination.username||destination.password)throw Error();
  location.assign(destination.href);
}
async function checkHostedPayment(){
  screen='payment';
  attempt=hostedPayment;
  try{
    const response=await fetch('./api/orders',{method:'POST',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action:'payment-status',attempt:hostedPayment,type,id})});
    if(!response.ok)throw Error();
    finishHostedPayment(await response.json());
  }catch{error='Could not confirm payment yet. Check the same payment again.';}
}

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
function buyerDialog(title,body,actions=''){
  const dialog=document.createElement('dialog');
  dialog.className='store-tracking-sheet';
  dialog.setAttribute('aria-labelledby','store-dialog-title');
  dialog.innerHTML='<header><h2 id="store-dialog-title">'+esc(title)+'</h2><form method="dialog"><button type="submit" class="icon-button" aria-label="Close">'+renderIcon('X')+'</button></form></header><div class="store-tracking-body">'+body+'</div>'+
    (actions?'<footer class="sheet-footer">'+actions+'</footer>':'');
  wireBuyerSheet(dialog);
  document.body.append(dialog);dialog.showModal();return dialog;
}
function chooseLocation(afterSave){
  const [state='',region='']=readDeliveryLocation(deliveryLocation);
  const dialog=buyerDialog('Where should we deliver?','<form id="store-location-form" class="form-field"><label>State<select name="state" required data-search-title="Choose a state" data-search-noun="states"><option value="">Choose a state</option>'+Object.keys(regionsByState).map(value=>'<option '+(value===state?'selected':'')+'>'+esc(value)+'</option>').join('')+'</select></label><label>Area<select name="region" required></select></label><label>Phone number<input type="tel" autocomplete="tel" name="phone" maxlength="24" value="'+esc(buyerPhone)+'"></label><p class="store-field-error" role="alert"></p><button type="submit" class="button neutral">Save location</button></form>');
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
    buyerPhone=phone;deliveryLocation=JSON.stringify([form.elements.state.value,form.elements.region.value]);delete checkoutErrors['delivery-location'];persist();dialog.close();render();if(afterSave)afterSave();else root.querySelector('[data-action="buyer-location"]')?.focus();
  };
}
function locationTrigger(label){return '<button type="button" class="select-trigger store-location-trigger" data-action="buyer-location" aria-haspopup="dialog"><span>'+esc(label)+'</span>'+renderIcon('ChevronDown')+'</button>';}
function cartNotice(title,text,confirm){
  const dialog=buyerDialog(title,'<p>'+esc(text)+'</p><div class="store-dialog-actions"><form method="dialog"><button class="button quiet">Continue shopping</button></form>'+(confirm?'<button type="button" class="button neutral" data-confirm-add>Add to cart</button>':'')+'</div>');
  if(confirm)dialog.querySelector('[data-confirm-add]').onclick=()=>{dialog.close();confirm();};
}
function changeQuantity(action,item,target,value,afterChange) {
  const product=offers.find(offer=>offer.id===item);
  if(!product||!shop.items.includes(item))return;
  if(action==='add'&&!cart[item]&&!building&&!smartEarnPreview&&product.kind!=='digital'){
    if(!deliveryLocation){chooseLocation();return;}
    if(quoteDelivery([product],deliveryLocation)===null){
      cartNotice('Delivery unavailable','This product does not deliver to your selected area.');return;
    }
  }
  const before=cart[item]||0;
  const requested=action==='remove'?0:action==='set'?Number(value):before+(action==='add'?1:-1);
  const maximum=Math.min(cartLimit,product.stock??cartLimit);
  const quantity=Math.max(0,Math.min(maximum,requested));
  if(quantity===before){
    if(action==='set')target.value=String(before);
    if(requested>maximum){announcer.textContent='Maximum available for '+product.title+' is '+maximum+'.';}
    return;
  }
  if(quantity)cart[item]=quantity;
  else delete cart[item];
  persist();
  const message=action==='add'?'1 added to cart':requested>maximum?'Maximum available: '+maximum:quantity===0?'Removed from cart':`${quantity} in cart`;
  const noticeScope=target.closest('dialog')||document.body;
  const giveFeedback=()=>{
    if(action==='add')showActionNotice(message,{scope:noticeScope});
    else announcer.textContent=product.title+'. '+message+'.';
  };
  if(afterChange){afterChange();giveFeedback();return;}
  render();
  const tile=root.querySelector(`.buyer-product-tile[data-product-id="${CSS.escape(item)}"]`);
  const next=tile?.querySelector('.buyer-product-actions button:not(:disabled)')||root.querySelector(`[data-action="${action}:${item}"]`)||root.querySelector('[data-action="checkout"], .store-checkout h2');
  if(next?.matches('h2'))next.tabIndex=-1;
  next?.focus({preventScroll:true});
  giveFeedback();
}
const checkoutErrors={};
const checkoutFieldError=id=>`<small class="store-field-error" id="${id}-error" ${checkoutErrors[id]?'':'hidden'}>${esc(checkoutErrors[id]||'')}</small>`;
const checkoutFieldState=id=>`aria-invalid="${Boolean(checkoutErrors[id])}" aria-describedby="${id}-error"`;
function orderStatusContent(order){
  const timeline=trackingTimeline(order,renderIcon);
  const decision=order.returnRequest?.decision;
  if(decision)return timeline+`<section class="store-return"><h3>${decision.kind==='refund'?'Demo refund recorded':'Return declined'}</h3><p>${esc(decision.reason)}</p>${decision.kind==='refund'?'<p>'+currency(decision.amountKobo/100)+' · '+esc(decision.reference)+'</p>':''}<p>Case reference: ${esc(order.returnRequest.reference||'RET-'+order.id)}</p></section>`;
  if(order.returnRequest)return timeline+`<section class="store-return"><h3>Return requested</h3><p>${esc(returnLabels[order.returnRequest.reason]||'Other issue')}. ${order.returnRequest.reviewedAt!=null?'The vendor has acknowledged your request and is reviewing it.':'Your request is with the vendor.'}</p>${order.returnRequest.reference?`<p>Case reference: ${esc(order.returnRequest.reference)}</p>`:""}</section>`;
  if(!order.returnsEnabled)return timeline;
  if(order.fulfillment?.status==='delivered'&&Date.now()>=order.returnUntil)return timeline+'<section class="store-return"><h3>Returns</h3><p>The return window has closed. You can still open a support ticket.</p></section>';
  return timeline;
}
function buyerSupportUpdates(ticket,action){
  const updates=ticket.events||[];
  return '<section class="order-card store-return" data-buyer-ticket tabindex="-1"><h3>Support ticket</h3><dl class="facts">'+
    fact('Status',ticket.status)+fact('Reference',ticket.reference)+
    (Number.isFinite(ticket.at)?fact('Opened',orderTime(ticket.at)):'')+'</dl>'+
    (updates.length?'<ol class="order-timeline buyer-ticket-updates">'+updates.slice().reverse().map(event=>
      '<li><span>'+renderIcon('MessageCircle')+'</span><div><strong>'+esc(event.status)+'</strong><p>'+esc(event.note)+'</p><small>'+
      esc(orderTime(event.at))+' · '+esc(event.source)+'</small></div></li>').join('')+'</ol>':'')+(action?'<div class="store-tracking-actions">'+action+'</div>':'')+'</section>';
}
function trackingContent(order){
  // Once the buyer says the order arrived, a return is no longer offered.
  const canReturn=order.returnsEnabled&&!order.returnRequest&&!order.receivedAt&&order.fulfillment?.status!=='cancelled'&&
    !(order.fulfillment?.status==='delivered'&&Date.now()>=order.returnUntil);
  const reopen=order.supportTicket?.status==='Resolved';
  const help='<button class="button quiet store-tracking-help" type="button" data-return-screen="support">'+
    (reopen?'Reopen support ticket':'Get help with this order')+'</button>';
  const support=order.supportTicket?buyerSupportUpdates(order.supportTicket,reopen?help:''):'';
  const actions=(canReturn?'<button class="button quiet store-tracking-help" type="button" data-return-screen="request">Request a return</button>':'')+
    (!order.supportTicket?'<button class="button neutral" type="button" data-return-screen="support">Get help with this order</button>':'');
  // Only the buyer can say the order arrived. Doing so lets the seller get paid straight away.
  const received=order.receivedAt?'<section class="store-return" data-received tabindex="-1"><h3>Order received</h3><p>You confirmed this order arrived on '+esc(orderTime(order.receivedAt))+'.</p></section>':
    order.canConfirm?'<section class="store-return"><h3>Has your order arrived?</h3><p>Confirm once you have it. This lets the seller get paid.</p><p class="error" role="status"></p><div class="store-tracking-actions"><button class="button primary" type="button" data-confirm-received>I’ve received my order</button></div></section>':'';
  return orderStatusContent(order)+received+support+(actions?'<footer class="store-tracking-actions">'+actions+'</footer>':'');
}
function supportForm(order,reopen=false){
  return `<section class="store-return"><p>Order ${esc(order.id)}</p><form id="store-support-form">
    <label>Issue<select name="category" required><option value="">Choose an issue</option><option value="delivery">Delivery</option><option value="payment">Payment issue</option><option value="refund">Refund request or status</option><option value="product">Product</option><option value="other">Something else</option></select></label>
    <label>Describe the issue<textarea name="description" maxlength="500" rows="3" required></textarea></label>
    <label class="seller-digital-file store-support-upload"><span class="store-upload-icon" aria-hidden="true">${renderIcon('Image')}</span><span><strong>Add screenshots</strong><small id="store-evidence-help">Up to five images, 400 KB each.</small></span><span class="seller-photo-picker"><input name="evidence" type="file" accept="image/jpeg,image/png,image/webp" multiple aria-label="Choose screenshots" aria-describedby="store-evidence-help"><span>Choose files</span></span></label><ul data-evidence-list></ul><p class="error" role="status"></p><div class="store-tracking-actions"><button class="button quiet" type="button" data-return-screen="tracking">Back to tracking</button><button class="button primary" type="submit">${reopen?'Reopen ticket':'Create ticket'}</button></div></form></section>`;
}
function returnForm(order){
  return `<section class="store-return"><p>This request covers the entire order.</p><p class="small">Order ${esc(order.id)}</p><form id="store-return-form"><label>Reason<select name="reason" required><option value="">Choose a reason</option>${Object.entries(returnLabels).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></label>
    <label>Note (optional)<textarea name="note" maxlength="500" rows="3"></textarea></label>
    <p class="error" role="status"></p><button class="button primary" type="submit">Send request</button></form><button class="button quiet" type="button" data-return-screen="tracking">Back to tracking</button></section>`;
}
async function fetchBuyerTracking(order){
  if(!order.trackingKey)return order;
  const response=await fetch('./api/fulfillment',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:'track',id:order.id,key:order.trackingKey})});
  if(!response.ok)throw Error('Status unavailable');
  return response.json();
}
// Where the order is now, in words, for the chat.
async function orderUpdate(order){
  try{
    return paidOrderUpdate(await Promise.all((order.orders||[order]).map(async part=>({...part,...await fetchBuyerTracking(part)}))));
  }catch{return 'I couldn’t check your order just now. Try again in a moment.';}
}
const digitalParts=order=>(order.orders||[order]).filter(part=>part.digital);
function digitalDeliveryContent(order){
  return '<section class="order-card buyer-digital-delivery"><h2>Digital delivery</h2>'+
    '<p class="small muted">Access the digital items included in your order.</p>'+
    digitalParts(order).map(part=>'<div class="buyer-digital-item" data-delivery-part="'+esc(part.id)+'"><strong>'+
      esc(part.lines.map(line=>line.title).join(', '))+'</strong><div data-digital-delivery><p role="status">Checking availability…</p></div>'+
      '<p class="small" data-file-status role="status"></p></div>').join('')+'</section>';
}
function fillDigitalDelivery(container,order){
  for(const part of digitalParts(order)){
    const entry=container.querySelector('[data-delivery-part="'+CSS.escape(part.id)+'"]');
    if(entry)fillDigitalItem(entry,part);
  }
}
function fillDigitalItem(entry,order){
  const slot=entry.querySelector('[data-digital-delivery]');
  if(!slot)return;
  const help='<button class="button quiet" type="button" data-action="buyer-order-support">Get help with this order</button>';
  void fetchBuyerTracking(order).then(tracked=>{
    if(!slot.isConnected)return;
    const legacyFile=!Object.hasOwn(tracked,'digitalDelivery')&&order.lines.length===1&&order.lines[0].id==='budget-planner';
    const url=tracked.digitalDelivery?.url;
    slot.innerHTML=url?'<a class="button primary buyer-digital-action" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">Open product link</a>':
      tracked.digitalDelivery?.file||legacyFile?'<button class="button primary buyer-digital-action" type="button" data-action="open-paid-file">Download purchased file</button>':
      '<p>The digital product is unavailable.</p>'+help;
  }).catch(()=>{if(slot.isConnected)slot.innerHTML='<p>Could not check digital delivery.</p>'+help;});
  slot.addEventListener('click',event=>{
    const target=event.target.closest('button');
    if(!target)return;
    event.stopPropagation();
    if(target.dataset.action==='open-paid-file')void downloadPaidProduct(target,entry.querySelector('[data-file-status]'),order);
    else{
      const dialog=entry.closest('dialog');
      if(dialog){dialog.close();dialog.remove();}
      void showTracking({supportIntent:true,order});
    }
  });
}
function receiptDetails(order){
  return buyerOrderDetails(order,renderIcon)+(digitalParts(order).length?digitalDeliveryContent(order):'');
}
async function showTracking({returnIntent=false,supportIntent=false,order=receipt}={}) {
  if(document.querySelector('.store-tracking-sheet[open]'))return;
  const trackingTitle='Track order';
  if(order.orders){
    const picker=buyerDialog(trackingTitle,receiptActions(order));
    picker.addEventListener('click',event=>{
      const part=order.orders.find(item=>item.id===event.target.closest('[data-track-part]')?.dataset.trackPart);
      if(!part)return;
      picker.close();
      void showTracking({order:part,returnIntent,supportIntent});
    });
    return;
  }
  const dialog=document.createElement('dialog');
  dialog.className='store-tracking-sheet';
  dialog.setAttribute('aria-labelledby','store-track-title');
  dialog.innerHTML=`<header><h2 id="store-track-title">${trackingTitle}</h2>
    <form method="dialog"><button type="submit" class="icon-button" aria-label="Close tracking">${renderIcon('X')}</button></form></header>
    <div class="store-tracking-body"><p role="status">Checking order status…</p></div>`;
  wireBuyerSheet(dialog);
  document.body.append(dialog);
  dialog.showModal();
  const body=dialog.querySelector('.store-tracking-body');
  let latest=order;
  try{
    latest=await fetchBuyerTracking(order);
    body.innerHTML=trackingContent(latest);
    if(returnIntent&&body.querySelector('[data-return-screen="request"]')){dialog.querySelector('h2').textContent='Request a return';body.innerHTML=returnForm(order);body.querySelector('select')?.focus();}
    if(supportIntent&&body.querySelector('[data-return-screen="support"]')){dialog.querySelector('h2').textContent='Get help with this order';body.innerHTML=supportForm(order,latest.supportTicket?.status==='Resolved');body.querySelector('select')?.focus();}
  }catch{
    body.innerHTML='<p role="alert">Could not refresh order updates. Reopen this sheet to try again.</p>'+trackingTimeline(order,renderIcon);
  }
  const title=dialog.querySelector('h2');
  body.addEventListener('click',async event=>{
    const confirm=event.target.closest('[data-confirm-received]');
    if(confirm){
      if(confirm.disabled)return;
      const feedback=confirm.closest('section').querySelector('[role="status"]');
      const stop=startButtonLoading(confirm);
      try{
        const response=await fetch('./api/fulfillment',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({action:'received',id:order.id,key:order.trackingKey})});
        const result=await response.json();
        if(!response.ok){feedback.textContent=result.error||'Could not confirm. Try again.';return;}
        latest={...latest,receivedAt:result.receivedAt,canConfirm:false};
        body.innerHTML=trackingContent(latest);
        body.querySelector('[data-received]')?.focus();
      }catch{feedback.textContent='Could not confirm. Try again.';}
      finally{stop();}
      return;
    }
    const mode=event.target.closest('[data-return-screen]')?.dataset.returnScreen;
    if(!mode)return;
    if(mode==='ticket'){const ticket=body.querySelector('[data-buyer-ticket]');ticket?.focus();ticket?.scrollIntoView({block:'nearest'});return;}
    title.textContent=mode==='request'?'Request a return':mode==='support'?'Get help with this order':trackingTitle;
    body.innerHTML=mode==='request'?returnForm(order):mode==='support'?supportForm(order,latest.supportTicket?.status==='Resolved'):trackingContent(latest);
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
        body:JSON.stringify({action:support?'request-support':'request-return',...(support&&latest.supportTicket?.status==='Resolved'?{reopen:true}:{}),id:order.id,key:order.trackingKey,...payload})});
      const result=await response.json();
      if(!response.ok){feedback.textContent=result.error||'Could not send the request. Try again.';return;}
      const field=support?'supportTicket':'returnRequest';
      receipt=receipt.id===order.id?{...receipt,[field]:result}:
        {...receipt,orders:receipt.orders.map(part=>part.id===order.id?{...part,[field]:result}:part)};
      try{localStorage.setItem(key+':last-receipt',JSON.stringify(receipt));}catch{}
      latest={...latest,[field]:result};
      title.textContent=trackingTitle;
      body.innerHTML=trackingContent(latest);
      const confirmation=support ? [...body.querySelectorAll('.store-return h3')].at(-1) : body.querySelector('.store-return h3');
      confirmation.tabIndex=-1;confirmation.focus();
    }catch{feedback.textContent='Could not send the request. Try again.';}
    finally{stopLoading();}
  });
}
async function downloadPaidProduct(control,status,order){
  const stop=startButtonLoading(control);
  try{
    const response=await fetch('./api/fulfillment',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action:'download',id:order.id,key:order.trackingKey})});
    if(!response.ok)throw Error();
    const file=URL.createObjectURL(await response.blob());
    const link=document.createElement('a');link.href=file;
    const filename=response.headers.get('Content-Disposition')?.split("filename*=UTF-8''")[1];
    link.download=filename?decodeURIComponent(filename):'aksistant-purchase';
    link.click();setTimeout(()=>URL.revokeObjectURL(file),1000);
    status.textContent='Download started.';
  }catch{status.textContent='Could not download the product. Try again or get help with this order.';}
  finally{stop();}
}
async function shareBuyerReceipt(control){
  const order=receipt;
  const scope=control.closest('dialog')||document.body;
  const lines=order.lines.map(line=>line.quantity+' × '+line.title+' · '+currency(line.unitKobo*line.quantity/100));
  const text=['Aksistant order receipt',order.storeName||'Shop order',orderTime(order.paid),
    'Reference: '+order.id,'',...lines,
    ...(order.deliveryKobo?[ 'Delivery: '+currency(order.deliveryKobo/100) ]:[]),
    ...(order.paymentFeeKobo?['Payment fee: '+currency(order.paymentFeeKobo/100)]:[]),
    'Total paid: '+currency(buyerPaidTotal(order)),...(order.paymentMethod?['Payment method: '+order.paymentMethod]:[])].join('\n');
  if(!navigator.share){
    await copyWithFeedback(control,text,{success:'Receipt copied.',failure:'Could not copy the receipt. Try again.',scope});
    return;
  }
  try{
    await withActionProgress(control,'Sharing…',()=>navigator.share({title:'Aksistant order receipt',text}));
    showActionNotice('Receipt shared.',{scope});
  }catch(error){
    showActionNotice(error.name==='AbortError'?'Sharing cancelled.':'Could not share the receipt. Try again.',{scope,error:error.name!=='AbortError'});
  }
}
const joinBanner='<aside class="buyer-join"><span class="order-status-icon">'+renderIcon('ReceiptText')+'</span><div><strong>Track this order on Aksistant</strong><p>Keep your receipt, follow this order and shop again faster next time.</p><a class="button quiet" href="./index.html">Get started</a></div></aside>';
let linkedUpdate='';
function paymentFollowup(){
  const thankYou=paymentFollowupStage>=1?'<div class="message assistant"><div class="bubble"><p>'+esc(linkedUpdate||'Thank you for your order.')+'</p>'+
    (linkedUpdate?'<div class="buyer-order-actions">'+button('Track order','tracking',true)+'</div>':shopUnavailable?'':'<div class="buyer-order-actions">'+button('Continue shopping','catalogue')+'</div>')+'</div></div>':'';
  return thankYou+(paymentFollowupStage>=3?'<div class="message assistant">'+joinBanner+'</div>':buyerReplyPending?'':chatTyping());
}
function stagePaymentFollowup(orderId){
  for(const [stage,delay] of [[1,500],[3,1050]])setTimeout(()=>{
    if(receipt?.id!==orderId)return;
    paymentFollowupStage=stage;
    const slot=root.querySelector('[data-payment-followup]');
    if(!slot)return;
    const thread=slot.closest('.thread');
    const follow=thread.scrollHeight-thread.clientHeight-thread.scrollTop<100;
    slot.innerHTML=paymentFollowup();
    if(follow)easeScroll(thread,thread.scrollHeight);
  },delay);
}
function receiptActions(order) {
  return '<section class="buyer-fulfilment" aria-label="Delivery groups"><p class="buyer-fulfilment-intro">Your order has '+order.orders.length+' delivery groups. Choose which one to track.</p>'+
    order.orders.map(part=>'<button type="button" class="buyer-order-row" data-track-part="'+esc(part.id)+'"><span><strong>'+
      (part.digital?'Digital delivery':'Physical delivery')+'</strong><small>'+
      (part.vendorNumber?buyerVendorLabel(part.vendorNumber)+' · ':'')+esc(part.lines.map(line=>line.title).join(', '))+'</small></span>'+renderIcon('ChevronRight')+'</button>').join('')+'</section>';
}
function receiptButtons(){
  return '<button type="button" class="button quiet" data-action="share-buyer-receipt">Share receipt</button>'+
    '<button type="button" class="button primary" data-action="tracking">Track order</button>';
}
function openBuyerReceipt(){
  const dialog=buyerDialog('Order details',receiptDetails(receipt)+'<p data-receipt-status role="status"></p>',receiptButtons());
  dialog.classList.add('buyer-action-sheet');
  fillDigitalDelivery(dialog,receipt);
  dialog.querySelector('footer').addEventListener('click',event=>{
    const control=event.target.closest('[data-action]');
    if(!control)return;
    if(control.dataset.action==='share-buyer-receipt'){void shareBuyerReceipt(control);return;}
    dialog.close();void showTracking();
  });
}
function openLinkedOrder(){
  const action=query.get('action');
  if(['return','support','track'].includes(action))void showTracking({returnIntent:action==='return',supportIntent:action==='support'});
  else if(!resumeChat)openBuyerReceipt();
}

function showBuyerHistory(){
  let history=[];
  try{history=buyerConversationHistory(localStorage);}catch{}
  const historyInvite='<aside class="buyer-join buyer-history-invite"><span class="order-status-icon" aria-hidden="true">'+renderIcon('ShoppingBag')+'</span><div><strong>Keep track of what you buy with Aksistant</strong><p>Create an account with the phone number you use at checkout to find this browser’s purchases under Orders.</p><a class="button primary" href="./index.html?signup=1">Create an Aksistant account</a></div></aside>';
  const dialog=buyerDialog('Conversation history',
    '<label class="history-search">'+renderIcon('Search')+'<input type="search" aria-label="Search conversations" placeholder="Search shops, items or messages" autofocus></label>'+
    '<p class="history-label" role="status"></p><div class="history-list"></div>'+historyInvite);
  dialog.classList.add('buyer-history-sheet','buyer-action-sheet');
  const input=dialog.querySelector('input');
  const results=dialog.querySelector('.history-list');
  const status=dialog.querySelector('.history-label');
  function update(){
    const matches=searchBuyerHistory(history,input.value);
    status.textContent=input.value.trim()?matches.length+' '+(matches.length===1?'conversation':'conversations')+' found':'Saved on this browser';
    results.innerHTML=matches.map(entry=>
      '<a class="history-item" href="'+esc(entry.href)+'"><span class="buyer-history-icon">'+renderIcon(entry.status==='Paid'?'CircleCheck':'ShoppingBag')+'</span>'+
      '<span class="buyer-history-copy"><strong>'+esc(entry.name)+'</strong><small>'+esc(entry.description)+'</small></span>'+
      '<span class="buyer-history-state"><strong>'+esc(currency(entry.total))+'</strong><small>'+entry.status+'</small></span>'+renderIcon('ChevronRight')+'</a>'
    ).join('')||(history.length?'<p>Try another shop, product or phrase.</p>':'<p>Your carts and paid orders will appear here as you shop.</p>');
  }
  input.addEventListener('input',update);
  update();
}
function searchConversation(step=0){
  const rows=[...root.querySelectorAll('.thread .message:not(.typing)')];
  const terms=(chatSearch||'').toLowerCase().trim().split(/\s+/).filter(Boolean);
  rows.forEach(row=>row.classList.remove('search-match','search-current'));
  const matches=terms.length?rows.filter(row=>{
    const text=(row.textContent+' '+(row.dataset.searchText||'')).toLowerCase();
    return terms.every(term=>text.includes(term));
  }):[];
  chatSearchIndex=step?(chatSearchIndex+step+matches.length)%Math.max(matches.length,1):0;
  matches.forEach(row=>row.classList.add('search-match'));
  const selected=matches[chatSearchIndex];
  if(selected){selected.classList.add('search-current');revealInThread(selected);}
  const count=root.querySelector('#buyer-chat-search-count');
  if(count)count.textContent=matches.length?(chatSearchIndex+1)+' of '+matches.length:terms.length?'No results':'';
}
const emptyCartMessage='Your cart is empty. Continue shopping to add items.';
function buyerChat(messages,showActions=false){
  const empty=!itemsInCart().length;
  return messages.map(({question,answer,action,label,photo},index)=>{
    if(empty&&action==='buyer-chat-cart'&&index===messages.length-1&&showActions){
      answer=emptyCartMessage;
      action='';
    }
    return '<div class="message user"><div class="bubble">'+(photo?'<img class="buyer-chat-photo" src="'+esc(photo)+'" alt="Attached photo">':'')+esc(question)+'</div></div>'+
    (answer?'<div class="message assistant"><div class="bubble"><p>'+esc(answer)+'</p>'+
    (index===messages.length-1&&showActions?'<div class="buyer-order-actions">'+button('Continue shopping','catalogue')+(action?(action==='join-kamso'?'':button(action==='buyer-updates'?'Track order':label,action==='buyer-updates'?'tracking':action,action!=='buyer-receipt')):'')+'</div>':'')+(index===messages.length-1&&showActions&&action==='join-kamso'?joinBanner:'')+'</div></div>':'')
  }).join('');
}
root.addEventListener('submit',event=>{
  if(event.target.id!=='message-form'||!buyerChatStarted)return;
  event.preventDefault();
  const question=event.target.elements.message.value.trim();
  if(buyerReplyPending||(!question&&!buyerPhoto))return;
  const items=itemsInCart();
  const paid=screen==='receipt'&&confirmedHere&&receipt;
  let reply={answer:'I can help with this order here. You can use the full Aksistant chat for payments, shopping and more.',action:'join-kamso'};
  if(/\b(history|past orders|previous orders|recent orders|order history)\b/i.test(question)){
    reply={answer:'You can reopen carts and paid orders from this browser, including conversations from other shops.',action:'buyer-history',label:'View conversation history'};
  }else if(/\b(receipt|paid|payment status|payment went through)\b/i.test(question)){
    reply=paid?{answer:'Your receipt is ready.',action:'buyer-receipt',label:'View receipt'}:
      {answer:'There’s no confirmed receipt for this order on this device.'};
  }else if(paid&&/\b(ticket|updates?)\b/i.test(question)){
    reply={answer:paid.orders?'Choose a delivery group to see its updates.':'Check the latest order and support updates here.',
      action:'tracking',label:'Track order'};
  }else if(paid&&/\b(return)\b/i.test(question)&&!paid.digital&&!paid.orders){
    reply={answer:'Open the return options for this order.',action:'buyer-order-return',label:'Return options'};
  }else if(paid&&/\b(help|support|problem|issue|return|refund)\b/i.test(question)){
    reply={answer:paid.orders?'Choose the delivery group you need help with.':'I can open support for this order.',
      action:paid.orders?'tracking':'buyer-order-support',label:paid.orders?'Track order':'Get order help'};
  }else if(paid&&/\bdownload\b/i.test(question)&&digitalParts(paid).length){
    reply={answer:'Your download is with your order details.',action:'buyer-receipt',label:'View order'};
  }else if(paid&&/\b(where|when|status|track\w*|deliver\w*|shipping|shipped|sent|arriv\w*|return|download)\b/i.test(question)){
    reply={update:orderUpdate(paid),action:'tracking',label:'Track order'};
  }else if(/\b(deliver\w*|shipping|address|location)\b/i.test(question)){
    reply=!items.length?{answer:emptyCartMessage}:digitalOnly(items)?
      {answer:'These products are delivered digitally. You can track delivery after checkout.',action:'buyer-chat-cart',label:'Review cart'}:
      {answer:'Choose where you want your order delivered to check availability and fees.',action:'buyer-location',label:deliveryLocation?'Change delivery area':'Choose delivery area'};
  }else if(/\b(pay|checkout|check out|buy)\b/i.test(question)){
    reply=items.length?{answer:'Review the items and any delivery fees before confirming payment.',action:'buyer-chat-cart',label:'Review cart'}:
      {answer:emptyCartMessage};
  }else if(/\b(my order|this order|your order|review order|cart|subtotal|total|price|cost)\b/i.test(question)&&paid){
    reply={answer:paid.lines.map(line=>line.quantity+' × '+line.title).join(', ')+'. Paid '+currency(paid.total)+'.',action:'buyer-receipt',label:'View receipt'};
  }else if(/\b(my order|this order|your order|review order|cart|subtotal|total|price|cost)\b/i.test(question)&&!items.length){
    reply={answer:emptyCartMessage};
  }else if(/\b(my order|this order|your order|review order|cart|subtotal|total|price|cost)\b/i.test(question)){
    const amount=items.reduce((sum,item)=>sum+currentPrice(item)*cart[item.id],0);
    reply={answer:items.map(item=>cart[item.id]+' × '+item.title).join(', ')+'. Items subtotal: '+currency(amount/100)+'.',action:'buyer-chat-cart',label:'Review cart'};
  }
  if(!question&&buyerPhoto)reply={answer:'Photo attached. Type what you’d like to check about this order.'};
  const message={question,photo:buyerPhoto};
  buyerMessages.push(message);showResumedCart=false;
  buyerDraft='';buyerPhoto='';buyerReplyPending=true;render();
  setTimeout(async ()=>{
    if(reply.update){const {update,...rest}=reply;reply={...rest,answer:await update};}
    Object.assign(message,reply);buyerReplyPending=false;persist();render();
    if(voiceState.active&&voiceState.mode==='conversation')buyerVoice.reply(reply.answer);
    else if(chatSearch===null)root.querySelector('#message')?.focus({preventScroll:true});
  },650);
});
const subtotalFor=(items, price=currentPrice)=>items.reduce((sum,item)=>sum+price(item)*cart[item.id],0);
function cartItems(items,{editable=false,removable=false,price=currentPrice,compact=false}={}){
  const groups=groupsFor(items);
  const vendorNumbers=vendorNumbersFor(groups);
  return groups.map((group,index)=>'<section class="store-order-group buyer-cart-group">'+(compact&&groups.length===1?'':'<header>'+(vendorNumbers[index]?'<strong>'+buyerVendorLabel(vendorNumbers[index])+'</strong>':'')+'<small>'+
    (digitalOnly(group)?'Digital download':'Physical delivery')+'</small></header>')+
    group.map(item=>'<div class="cart-line" data-cart-line="'+esc(item.id)+'">'+offerArt(item,52)+'<div><strong>'+esc(item.title)+'</strong><small data-cart-line-units>'+
      cart[item.id]+' × '+currency(price(item)/100)+'</small>'+
      (editable?'<div class="buyer-cart-quantity">'+purchaseControls(item)+'</div>':'')+'</div><div class="cart-line-trailing"><strong data-cart-line-total>'+
      currency(price(item)*cart[item.id]/100)+'</strong>'+(removable?'<button type="button" class="cart-remove" data-action="remove:'+esc(item.id)+'" aria-label="Remove '+esc(item.title)+' from cart">'+renderIcon('Trash2')+'</button>':'')+'</div>'+'</div>').join('')+'</section>'
  ).join('');
}
const cartSubtotal=items=>'<dl class="facts buyer-cart-subtotal">'+fact('Items subtotal',currency(subtotalFor(items)/100))+'</dl>';
function paymentStatusCard(status,description,actions){
  const paid=status==='paid',review=status==='review';
  const label=paid?'Paid':review?'Under review':'Pending';
  const title=paid?'Order paid':review?'Payment received. Order under review.':'Payment in progress';
  return '<section class="buyer-payment-status" data-status="'+status+'">'+(paid?icon3d('bag-tick',{size:'sm'}):'')+'<span class="buyer-payment-label">'+
    renderIcon(paid?'CircleCheck':'Clock')+label+'</span><h2>'+title+'</h2><p>'+description+
    '</p><div class="buyer-order-actions">'+actions+'</div></section>';
}
function sharedOrderMessage(name,showActions){
  if(closedOrderLink){
    if(closedOrderLink==='paid')return '<div class="message assistant"><div class="bubble">'+
      paymentStatusCard('paid','This order link has already been paid.',button('Continue shopping','catalogue',true))+'</div></div>';
    const explanation=closedOrderLink==='expired'?'This order link has expired.':'This order link is no longer available.';
    return '<div class="message assistant"><div class="bubble"><p>'+explanation+
      ' Ask '+esc(name)+' for a new link, or continue shopping.</p><div class="buyer-order-actions">'+
      button('Continue shopping','catalogue',true)+'</div></div></div>';
  }
  if(linkPaymentStatus&&!hostedPayment){
    const review=linkPaymentStatus==='review';
    // A stuck payment can be continued, or replaced once it has waited long enough. The server checks first, so nobody pays twice.
    const canRestart=!review&&linkPayment?.restartAt&&Date.now()>=linkPayment.restartAt;
    const restartTime=!review&&linkPayment?.restartAt&&!canRestart?new Date(linkPayment.restartAt).toLocaleTimeString('en-NG',{hour:'numeric',minute:'2-digit'}):'';
    const actions=review?button('Refresh status','link-payment-status',true):
      (linkPayment?.checkoutUrl?button('Continue payment','link-payment-continue',true)+button('Refresh status','link-payment-status'):button('Refresh status','link-payment-status',true))+
      (canRestart?button('Start a new payment','link-payment-restart'):'');
    return '<div class="message assistant"><div class="bubble">'+paymentStatusCard(linkPaymentStatus,
      review?'Your payment was received. Refresh to check whether your order is ready.':
        'A payment has already started for this order. If you closed the payment page, continue it. Refresh to check whether it went through.'+
        (canRestart?' Still stuck? Start a new payment. If the first one goes through later, it’s refunded automatically.':restartTime?' If it’s still pending at '+restartTime+', you can start a new payment.':''),
      actions)+'</div></div>';
  }
  const items=itemsInCart();
  return '<div class="message assistant"><div class="bubble"><p>'+
    (items.length?(linkedItems!==null?'Here’s the order '+esc(name)+' shared with you.':'Here’s your cart from '+esc(name)+'.'):emptyCartMessage)+
    '</p>'+(items.length?'<section class="buyer-chat-cart"><h2>Review cart</h2>'+cartItems(items,{editable:showActions})+cartSubtotal(items)+'</section>':'')+
    (showActions?'<div class="buyer-order-actions">'+button('Continue shopping','catalogue')+(!smartEarnPreview?(items.length?(refreshing?button('Refresh prices','refresh-prices',true):button('Checkout','buyer-checkout',true)):''):'')+'</div>':'')+'</div></div>';
}
function startCheckout(){
  if(closedOrderLink)return;
  if(linkPaymentStatus&&!attempt){buyerChatStarted=true;screen='linked';render();return;}
  if(smartEarnPreview){
    buyerChatStarted=true;screen='linked';showResumedCart=true;persist();render();return;
  }
  if(buyerReplyPending||!itemsInCart().length)return;
  if(requestedOrder){
    const destination=new URL('./shop.html',location.href);
    destination.search=new URLSearchParams({type,id,items:JSON.stringify(itemsInCart().map(item=>[item.id,cart[item.id]])),chat:'1',checkout:'1'});
    location.assign(destination);return;
  }
  if(confirmedHere){confirmedHere=false;buyerMessages=[];}
  showResumedCart=false;
  buyerChatStarted=true;
  if(linkedItems===null){
    const destination=new URL(location.href);
    destination.searchParams.set('chat','1');
    history.replaceState(null,'',destination);
  }
  screen='linked';
  checkoutIds=null;
  if(buyerMessages.at(-1)?.question!=='I want to check out')buyerMessages.push({question:'I want to check out'});
  checkoutStarting=true;buyerReplyPending=true;persist();render();
  setTimeout(()=>{
    checkoutStarting=false;buyerReplyPending=false;
    if(screen!=='linked')return;
    screen=itemsInCart().length?'address':'linked';
    if(screen==='linked')showResumedCart=true;
    persist();render();
    revealInThread(root.querySelector('.buyer-inline-checkout')?.closest('.message'));
  },650);
}
function storefrontProducts(available=offers.filter(offer=>shop.items.includes(offer.id))){
  const promotion=available.find(item=>item.id===shop.promotedProduct);
  const query=search.trim().toLowerCase();
  const choices=available.filter(item=>(!category||item.category===category)&&(!query||item.title.toLowerCase().includes(query)))
    .sort((a,b)=>Number(b.id===shop.promotedProduct)-Number(a.id===shop.promotedProduct));
  return (!query&&!category&&promotion?'<section class="store-promotion buyer-product-tile" data-product-id="'+esc(promotion.id)+'">'+offerArt(promotion,96)+'<div><span class="store-promotion-label">Running offer</span><h2>'+esc(promotion.title)+'</h2><p>'+currency(currentPrice(promotion)/100)+'</p>'+'<div class="buyer-product-actions">'+button('View product','buyer-product:'+promotion.id)+'</div></div></section>':'')+
    (choices.length?'<div class="product-grid">'+choices.map(offer=>productTile(offer,{priceKobo:currentPrice(offer),originalPriceKobo:shop.originalPrices?.[offer.id],purchaseControls:purchaseControls(offer),detailsAction:'buyer-product:'+offer.id})).join('')+'</div>':
    emptyState({icon:'ShoppingBag',title:'No products found',detail:'Try a different search or category.'},{Icon:renderIcon}));
}
function updateStoreSearch(){
  root.querySelector('#buyer-product-results').innerHTML=storefrontProducts();
  root.querySelector('[data-action="commerce-search-clear"]').hidden=!search;
}
function openCartReview(){
  if(!itemsInCart().length){announcer.textContent=emptyCartMessage;return;}
  const dialog=buyerDialog('Review cart','','<button type="button" class="button primary" data-cart-checkout>Checkout</button>');
  dialog.classList.add('buyer-cart-sheet','buyer-action-sheet','buyer-cart-review');
  const body=dialog.querySelector('.store-tracking-body');
  const checkout=dialog.querySelector('[data-cart-checkout]');
  const refresh=()=>{
    const items=itemsInCart();
    body.innerHTML=items.length?cartItems(items,{editable:true,removable:true})+cartSubtotal(items):'<div class="cart-empty">'+icon3d('cart',{size:'md'})+'<p>Your cart is empty.</p></div>';
    checkout.hidden=!items.length;
  };
  refresh();
  checkout.onclick=()=>{dialog.close();startCheckout();};
  dialog.addEventListener('click',event=>{
    const target=event.target.closest('.buyer-cart-quantity [data-action], .cart-remove');
    if(!target)return;
    const [action,item]=target.dataset.action.split(':');
    changeQuantity(action,item,target,undefined,()=>{
      render();refresh();
      const control=body.querySelector('[data-action="'+CSS.escape(target.dataset.action)+'"]:not(:disabled)');
      (control||body.querySelector('[data-quantity-for]')||dialog.querySelector('header button')).focus({preventScroll:true});
    });
  });
  dialog.addEventListener('input',({target})=>{
    if(!target.matches('[data-quantity-for]'))return;
    const value=target.value.trim(),item=target.dataset.quantityFor;
    if(!/^\d+$/.test(value)||Number(value)<1)return;
    changeQuantity('set',item,target,value,()=>{
      const product=itemsInCart().find(offer=>offer.id===item);
      const row=target.closest('[data-cart-line]'),quantity=cart[item],price=currentPrice(product);
      if(Number(target.value)!==quantity)target.value=quantity;
      row.querySelector('[data-cart-line-units]').textContent=quantity+' × '+currency(price/100);
      row.querySelector('[data-cart-line-total]').textContent=currency(price*quantity/100);
      row.querySelector('[data-action^="add:"]').disabled=quantity>=Math.min(cartLimit,product.stock??cartLimit);
      body.querySelector('.buyer-cart-subtotal dd').textContent=currency(subtotalFor(itemsInCart())/100);
      render();
    });
  });
  dialog.addEventListener('focusout',({target})=>{
    if(target.matches('[data-quantity-for]')&&target.value!==String(cart[target.dataset.quantityFor])){
      target.value=cart[target.dataset.quantityFor];
      announcer.textContent='Enter a whole number of at least one, or use Remove.';
    }
  });
}
let paymentReview=null;
// The order-paid card plays a short confetti burst the first time the buyer sees it,
// and again whenever it scrolls back into view (same as success cards in the app).
// Re-renders while it stays on screen don't replay it.
let paidObserver=null,paidInView=false,paidCardId='';
function watchPaidCelebration(thread){
  paidObserver?.disconnect();paidObserver=null;
  const card=thread.querySelector('.paid-event');
  const id=receipt?.id||'';
  if(id!==paidCardId){paidCardId=id;paidInView=false;}
  if(!card||!('IntersectionObserver' in window))return;
  paidObserver=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting&&!paidInView)playPaidConfetti(entry.target);
      paidInView=entry.isIntersecting;
    }
  },{root:thread,threshold:[.5]});
  paidObserver.observe(card);
}
function playPaidConfetti(card){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||card.querySelector('.confetti'))return;
  card.classList.add('just-acknowledged');
  card.insertAdjacentHTML('afterbegin',confetti());
  setTimeout(()=>{card.classList.remove('just-acknowledged');card.querySelector('.confetti')?.remove();},2400);
}
function render({scroll=true}={}) {
  const previousTop=root.querySelector('.thread')?.scrollTop;
  if(paymentReview){const previous=paymentReview;paymentReview=null;previous.close();}
  if(!hostedPayment&&!checkoutItems().length&&(['address','review'].includes(screen)||attempt)){
    screen='linked';
    checkoutIds=null;
    attempt=null;
    showResumedCart=true;
    persist();
  }
  const items=['address','review'].includes(screen)?checkoutItems():itemsInCart();
  const units=cartUnits();
  const price=screen==='review'?reviewPrice:currentPrice;
  const subtotal=subtotalFor(items,price)/100;
  const digital=digitalOnly(items);
  const [deliveryState='',deliveryArea='']=readDeliveryLocation(deliveryLocation);
  const unavailable=items.filter(item=>Array.isArray(item.deliveryRates)&&(item.deliveryRates.length===0||deliveryLocation&&quoteDelivery([item],deliveryLocation)===null));
  const fee=screen==='review'&&Number.isInteger(reviewedDeliveryQuote)?reviewedDeliveryQuote:deliveryFor(items);
  const delivery=(fee??0)/100;
  const reviewGroups=screen==='review'?groupsFor(items):[];
  const reviewVendors=vendorNumbersFor(reviewGroups);
  const name=shopName();
  applyStorefrontTheme(root,screen==='catalogue'?shop.branding?.color:undefined);
  let body;
  root.classList.toggle('buyer-storefront',screen==='catalogue');
  if(screen==='catalogue'){
    body=(building?'<p>Select products and quantities, then open the cart to create your link.</p>':locationTrigger(deliveryLocation?[deliveryArea,deliveryState].filter(Boolean).join(', '):'Set delivery location'))+
      '<div class="order-search-source buyer-store-filters">'+commerceSearch('store',search,'Search products',renderIcon)+
      commerceFilter(category||'Category','Filter by category, '+(category||'all categories'),'buyer-categories',renderIcon)+'</div>'+
      '<div id="buyer-product-results">'+storefrontProducts()+'</div>';
  } else if(screen==='linked'){
    body=sharedOrderMessage(name);
  } else if(screen==='cart'){
    body='<h2>Review cart</h2>'+(items.length?cartItems(items,{editable:true})+cartSubtotal(items)+
      (building?button('Create link','create-order-link',true):refreshing?button('Refresh prices','refresh-prices',true):button('Checkout','buyer-checkout',true)):'<div class="cart-empty">'+icon3d('cart',{size:'md'})+'<p>Your cart is empty.</p></div>')+button('Continue shopping','catalogue');
  } else if(screen==='address'){
    body=(digital?'<h2>Contact details</h2>':'<h2>Delivery details</h2>')+'<label>Full name (optional)<input maxlength="80" id="buyer-name" value="'+esc(buyerName)+'" placeholder="e.g. Ada Okafor"></label>'+
      '<label>Phone number<input type="tel" autocomplete="tel" maxlength="24" id="buyer-phone" '+checkoutFieldState('buyer-phone')+' value="'+esc(buyerPhone)+'">'+checkoutFieldError('buyer-phone')+'</label><label>'+ (hostedCheckout()||items.some(item=>item.kind==='digital')?'Email address':'Email (optional)') +'<input type="email" '+(hostedCheckout()||items.some(item=>item.kind==='digital')?'required ':'')+' autocomplete="email" maxlength="120" id="buyer-email" '+checkoutFieldState('buyer-email')+' value="'+esc(buyerEmail)+'">'+checkoutFieldError('buyer-email')+'</label>'+
      (digital?'':'<div class="store-delivery-field"><span>Delivery location</span>'+locationTrigger(deliveryLocation?[deliveryArea,deliveryState].filter(Boolean).join(', '):'Choose delivery location')+'</div>'+checkoutFieldError('delivery-location'))+
      (digital?'':'<label>Delivery address<input maxlength="140" id="address" autocomplete="street-address" '+checkoutFieldState('address')+' value="'+esc(address)+'" placeholder="Street address">'+checkoutFieldError('address')+'</label>')+
      (unavailable.length?'<section class="store-return"><h3>Can’t deliver these items</h3><p>Choose another location or remove these items.</p>'+unavailable.map(item=>'<div class="store-delivery-conflict"><strong>'+esc(item.title)+'</strong>'+button('Remove item','remove-undeliverable:'+item.id)+'</div>').join('')+'</section>':'')+
      (unavailable.length||!digital&&!deliveryLocation?'<button type="button" class="button neutral" disabled>Review order</button>':button('Review order','review',true))+button('Back to cart','buyer-chat-cart');
  } else if (screen === 'review') {
    body=''; // The order review is the sheet opened over the chat, below.
  } else if(screen==='payment'){
    const review=hostedStatus==='review';
    body=paymentStatusCard(review?'review':'pending',
      review?'Your payment was received. Refresh to check whether your order is ready.':'We’re waiting for your payment to be confirmed.',
      (!review&&hostedCheckoutUrl?button('Return to payment','payment-provider'):'')+button('Refresh status','payment-status',true));
  } else {
    body=receiptDetails(receipt)+receiptButtons()+'<p data-receipt-status role="status"></p>';
  }
  if(screen==='address'||screen==='review')buyerChatStarted=true; // Checkout always happens in the chat.
  const inChat=buyerChatStarted&&['linked','address','review','receipt','payment'].includes(screen);
  root.classList.toggle('buyer-chat-app',inChat);
  root.classList.toggle('app',inChat);
  if(inChat)root.dataset.view='chat';else delete root.dataset.view;
  if(inChat){
    openedChat=true;
    const hasSearchFocus=root.querySelector('#buyer-chat-search')===document.activeElement;
    const iconButton=(label,action,icon)=>'<button type="button" class="icon-button" aria-label="'+label+'" data-action="'+action+'">'+renderIcon(icon)+'</button>';
    const searchBar=chatSearch!==null?'<div class="chat-search-bar"><input id="buyer-chat-search" type="search" placeholder="Search this conversation" aria-label="Search this conversation" value="'+esc(chatSearch)+'"><small id="buyer-chat-search-count" role="status"></small>'+iconButton('Previous result','buyer-search-prev','ChevronUp')+iconButton('Next result','buyer-search-next','ChevronDown')+'</div>':'';
    const paidChat=screen==='receipt'&&confirmedHere&&receipt;
    const pending=attempt?pendingChatAction('Payment · Check status','buyer-resume',renderIcon):
      screen==='address'||screen==='review'?pendingChatAction('Checkout · Continue','buyer-resume',renderIcon):
      screen==='linked'&&cartUnits()?pendingChatAction('Cart · Review cart','buyer-chat-cart',renderIcon):'';
    const header=conversationHeader(iconButton('Back to shop','catalogue','ArrowLeft'),'<strong>Aksistant</strong>',iconButton('Search this conversation','buyer-search','Search')+iconButton('Conversation history','buyer-history','Clock'),searchBar+pending);
    const chips=(paidChat?['Where is my order?','Show my receipt','What’s in my order?']:['What’s in my order?','How does delivery work?','How do I pay?']).map(question=>
      '<button type="button" class="suggestion-chip" data-buyer-question="'+esc(question)+'">'+esc(question)+'</button>').join('');
    const formReply=screen==='address'?'<div class="message assistant"><div class="bubble"><p>'+
      (digital?'Where should I send the order details?':'Where should we deliver your order? Fill in your details below.')+
      '</p><div class="event-card purchase-card buyer-inline-checkout">'+body+'</div></div></div>':'';
    const paymentReply=screen==='payment'?'<div class="message assistant"><div class="bubble">'+body+'</div></div>':'';
    const receiptReply=paidChat?'<div class="message assistant" data-search-text="'+esc(receipt.lines.map(line=>line.title).join(' ')+' '+(receipt.storeName||'')+' '+receipt.id)+'"><div class="completed-payment"><button type="button" class="paid-event acknowledged" data-action="buyer-receipt" aria-label="View order receipt">'+renderIcon('CircleCheck')+'<span class="paid-copy"><strong>Order paid</strong><small>'+esc(orderTime(receipt.paid))+' · View receipt</small></span><strong>'+currency(buyerPaidTotal(receipt))+'</strong>'+renderIcon('ChevronRight')+'</button></div>'+
      '</div><div class="buyer-payment-followup" data-payment-followup>'+paymentFollowup()+'</div>':'';
    const activeReply=!buyerReplyPending&&['linked','receipt'].includes(screen);
    const orderCard=paidChat||screen==='payment'?'':sharedOrderMessage(name,screen==='linked'&&!buyerReplyPending&&(!buyerMessages.length||showResumedCart));
    const conversation=paidChat?buyerChat(buyerMessages.slice(0,receiptMessageCount))+receiptReply+buyerChat(buyerMessages.slice(receiptMessageCount),activeReply):
      showResumedCart?buyerChat(buyerMessages)+orderCard:orderCard+buyerChat(buyerMessages,activeReply);
    const content=conversation+(buyerReplyPending?chatTyping():'')+formReply+paymentReply+
      (error&&screen!=='review'?'<p role="alert">'+esc(error)+'</p>':'');
    root.innerHTML='<div class="app-stage">'+header+'<div class="screen chat"><section class="thread" aria-label="Conversation">'+content+'</section></div>'+
      chatComposer({chips,draft:buyerDraft,describedBy:buyerReplyPending?'typing-label':'',
        attachment:composerAttachment(buyerPhoto,renderIcon),tools:composerTools(renderIcon),
        cta:composerButton(voiceState,{ready:hasBuyerDraft(),busy:buyerReplyPending,Icon:renderIcon})
      })+'</div>';
    syncBuyerComposer();
    const thread=root.querySelector('.thread');
    thread.scrollTop=previousTop??thread.scrollHeight;
    if(scroll&&previousTop!==undefined)easeScroll(thread,thread.scrollHeight);
    watchPaidCelebration(thread);
    if(chatSearch!==null){
      searchConversation();
      if(hasSearchFocus)root.querySelector('#buyer-chat-search').focus({preventScroll:true});
    }
    if(screen==='review'){
      const separateSuppliers=reviewVendors.some(Boolean);
      const contact=[buyerName.trim(),buyerPhone,buyerEmail.trim()].filter(Boolean).join(' · ');
      const block=(label,value)=>'<div class="review-block"><small>'+label+'</small><span>'+esc(value)+'</span></div>';
      const summary=orderPayCard(subtotal,delivery,units,digital)+
        (digital?'':block('Deliver to',[address,deliveryArea,deliveryState].filter(Boolean).join(', ')))+block('Contact',contact)+
        (separateSuppliers&&!digital?'<p class="small muted">Vendors deliver separately. You can track each delivery after payment.</p>':'')+
        '<p class="small muted">'+(attempt?'Check the same payment before trying again.':shop.paymentMode==='monnify-test'?monnifyNote:shop.paymentMode==='unavailable'?'Checkout is temporarily unavailable.':'This checkout simulates payment.')+'</p>'+
        (error?'<p role="alert">'+esc(error)+'</p>':'');
      const actions=(attempt?'':button('Edit details','address'))+'<button type="button" class="button primary" data-action="pay">'+
        (attempt?'Check payment':'Continue to payment')+'</button>';
      const dialog=buyerDialog('Review your order',summary,actions);
      dialog.classList.add('buyer-cart-sheet','buyer-payment-review','buyer-action-sheet');
      paymentReview=dialog;
      const exit=()=>{if(paymentReview!==dialog)return;paymentReview=null;screen='address';render();};
      dialog.addEventListener('cancel',event=>{if(attempt||paying)event.preventDefault();});
      dialog.addEventListener('submit',event=>{if(attempt||paying)event.preventDefault();});
      dialog.addEventListener('close',()=>{if(attempt||paying){if(paymentReview===dialog){paymentReview=null;render();}}else exit();});
    }
    return;
  }
  root.innerHTML = '<header class="store-header"><div class="store-top"><span class="store-brand">'+(shop.branding?.logo?'<img src="'+esc(shop.branding.logo)+'" alt="'+esc(name)+' logo">':esc(shop.username||'Aksistant'))+'</span>'+
    (screen==='catalogue'?'<button type="button" class="store-cart" data-action="cart" aria-label="'+cartLabel(units)+'">'+bag+'<span>Cart</span><strong>'+units+'</strong></button>':'')+
    (screen==='receipt'&&!openedChat?'<button type="button" class="icon-button buyer-order-back" data-action="buyer-order-back" aria-label="Back">'+renderIcon('ArrowLeft')+'</button>':'')+'</div><h1>'+esc(screen==='catalogue'?name:screen==='receipt'?'Order details':screen==='linked'?'Chat with Aksistant':building?'Create order link':'Checkout')+'</h1>'+
    (screen==='catalogue'?'<p>'+resultCount(shop.items.length,'product')+(smartEarnPreview?' · Smart Earn preview':'')+'</p>'+(smartEarnPreview?button('Back to chat','buyer-preview-chat'):openedChat&&!attempt?button('Back to chat','linked'):''):'')+
    '</header><section class="'+(screen==='catalogue'?'store-products':'store-checkout')+'">'+body+
    (error?'<p role="alert">'+esc(error)+'</p>':'')+(openedChat&&!attempt&&screen!=='catalogue'?button('Back to chat','linked'):'')+'</section>'+(screen==='catalogue'?'<span class="store-powered">Powered by Aksistant</span>':'');
  if(screen==='receipt')fillDigitalDelivery(root,receipt);
}
root.addEventListener('change',event=>{
 const target=event.target;
 if(!target.matches('[data-quantity-for]'))return;
 const value=target.value.trim();
 if(!/^\d+$/.test(value)){error='Enter a whole number for quantity.';render();return;}
 changeQuantity('set',target.dataset.quantityFor,target,value);
});
root.addEventListener('input',e=>{
  if(e.target.id==='buyer-chat-search'){chatSearch=e.target.value;searchConversation();return;}
  if(e.target.id==='message'){
    buyerDraft=e.target.value;
    if(buyerVoice.active)buyerVoice.stop();
    syncBuyerComposer();
    resizeComposerField(e.target);
    return;
  }
  if(e.target.matches('[data-commerce-search="store"]')){search=e.target.value;updateStoreSearch();return;}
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
root.addEventListener('focusin',event=>{if(event.target.closest('.compose-area'))syncBuyerComposerLayout();});
root.addEventListener('focusout',event=>{if(event.target.closest('.compose-area'))setTimeout(syncBuyerComposerLayout,0);});
root.addEventListener('keydown',e=>{
  if(e.target.id!=='buyer-chat-search')return;
  if(e.key==='Enter'){e.preventDefault();searchConversation(e.shiftKey?-1:1);}
  if(e.key==='Escape'){e.preventDefault();root.querySelector('[data-action="buyer-search"]')?.click();}
});
document.addEventListener('keydown',submitComposerOnEnter);
document.addEventListener('click',async e=>{
  if(!root.contains(e.target)&&!paymentReview?.contains(e.target))return;
  const suggestion=e.target.closest('[data-buyer-question]');
  if(suggestion){
    const form=root.querySelector('#message-form');
    form.elements.message.value=suggestion.dataset.buyerQuestion;
    form.requestSubmit();
    return;
  }
  const card=e.target.closest('.product-tile.buyer-product-tile');
  const cartControl=e.target.closest('.buyer-product-actions button[data-action]');
  const target=card
    ? cartControl||(e.target.closest('.buyer-product-actions input')?null:card.querySelector('.product-image-link'))
    : e.target.closest('[data-action]');
  if (!target || paying) return;
  const [action,item]=target.dataset.action.split(':'); const previousScreen=screen;
  if(orderLink&&action==='catalogue'&&(closedOrderLink||confirmedHere)){
    location.assign('./shop.html?'+new URLSearchParams({type,id}));
    return;
  }
  if(smartEarnPreview&&action==='buyer-preview-chat'){startCheckout();return;}
  if(smartEarnPreview&&action==='pay')return;
  if(attempt&&!['pay','payment-status','payment-provider'].includes(action)){announcer.textContent='Check the current payment before changing the order.';return;}
  error='';
  if(action==='buyer-order-back'){if(history.length>1)history.back();else location.assign('./index.html');return;}
  if(action==='buyer-history'){showBuyerHistory();return;}
  if(action==='buyer-search'){
    const thread=root.querySelector('.thread');
    const top=thread.scrollTop;
    chatSearch=chatSearch===null?'':null;
    render();
    root.querySelector('.thread').scrollTop=top;
    root.querySelector(chatSearch===null?'[data-action="buyer-search"]':'#buyer-chat-search')?.focus({preventScroll:true});
    return;
  }
  if(action==='buyer-search-next'||action==='buyer-search-prev'){
    searchConversation(action==='buyer-search-next'?1:-1);
    return;
  }
  if(action==='buyer-receipt'&&receipt){
    openBuyerReceipt();
    return;
  }
  if(action==='voice-start'){buyerVoice.start();return;}
  if(action==='voice-end'){buyerVoice.stop();root.querySelector('#message')?.focus();return;}
  if(action==='voice-retry'){buyerVoice.listen();return;}
  if(action==='dictate'){
    if(buyerVoice.active&&voiceState.mode==='dictation')buyerVoice.stop();else buyerVoice.start('dictation');
    return;
  }
  if(action==='attach'){
    const dialog=buyerDialog('Attach a photo',photoPicker(renderIcon),'<form method="dialog"><button type="submit" class="button quiet">Cancel</button></form>');
    dialog.classList.add('buyer-action-sheet','buyer-attachment-sheet');
    const fields=dialog.querySelectorAll('input[type="file"]');
    dialog.addEventListener('click',event=>{
      const action=event.target.closest('button[data-action]')?.dataset.action;
      if(action==='attach-camera')fields[0].click();
      if(action==='attach-library')fields[1].click();
    });
    dialog.addEventListener('change',event=>{
      const file=event.target.files?.[0];if(!file)return;
      if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>4000000){announcer.textContent='Choose a JPG, PNG or WebP under 4 MB.';return;}
      if(buyerPhoto)URL.revokeObjectURL(buyerPhoto);
      buyerPhoto=URL.createObjectURL(file);dialog.close();render({scroll:false});
    });
    dialog.addEventListener('close',()=>root.querySelector('#message')?.focus({preventScroll:true}));
    return;
  }
  if(action==='clear-attachment'){URL.revokeObjectURL(buyerPhoto);buyerPhoto='';render({scroll:false});root.querySelector('#message')?.focus();return;}
  if(action==='buyer-resume'){
    if(screen==='review')render();
    else revealInThread(root.querySelector(screen==='payment'?'.buyer-payment-status':'.buyer-inline-checkout'));
    return;
  }
  if(action==='buyer-chat-cart'){
    if(!itemsInCart().length)announcer.textContent=emptyCartMessage;
    buyerChatStarted=true;screen='linked';showResumedCart=true;checkoutIds=null;persist();render();return;
  }
  if(action==='buyer-checkout'){startCheckout();return;}
  if(action==='cart'&&!building){openCartReview();return;}
  if(action==='commerce-search-clear'){
    search='';const field=root.querySelector('[data-commerce-search="store"]');field.value='';updateStoreSearch();field.focus();return;
  }
  if(action==='create-order-link'&&building){
    const items=itemsInCart();
    if(!items.length)return;
    paying=true;
    let trackedId;
    try{
      trackedId=await withActionProgress(target,'Creating link…',async()=>{
        const response=await fetch('./api/shop',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
          action:'create-order-link',type,id,items:items.map(product=>[product.id,cart[product.id]])
        })});
        const result=await response.json();
        if(!response.ok)throw Error(result.error||'Could not create the order link.');
        return result.id;
      });
    }catch(reason){
      error=reason.message;render();return;
    }finally{paying=false;}
    const url=new URL(location.href);
    url.searchParams.delete('build');
    url.searchParams.delete('items');
    url.searchParams.set('chat','1');
    url.searchParams.set('link',trackedId);
    const dialog=buyerDialog('Share order link','<section class="receipt-summary"><p>The buyer can review this cart in chat. The link expires after 24 hours or closes when paid.</p></section><label class="form-field">Order link<input readonly type="url" value="'+esc(url.href)+'"></label><p role="status"></p>',
      '<button type="button" class="button quiet" data-copy-order-link>Copy link</button><button type="button" class="button primary" data-share-order-link>Share link</button>');
    dialog.classList.add('buyer-action-sheet');
    const input=dialog.querySelector('input');
    const copyOptions={scope:dialog,success:'Order link copied.',failure:'Copy the selected link to share it.',onFailure:()=>{input.focus();input.select();}};
    dialog.querySelector('[data-copy-order-link]').onclick=event=>void copyWithFeedback(event.currentTarget,url.href,copyOptions);
    dialog.querySelector('[data-share-order-link]').onclick=async event=>{
      const control=event.currentTarget;
      if(!navigator.share){await copyWithFeedback(control,'Your order is ready. Review your items and pay with Aksistant: '+url.href,{...copyOptions,success:'Link copied for sharing.'});return;}
      try{
        await withActionProgress(control,'Sharing…',()=>navigator.share({title:'Aksistant order link',text:'Your order is ready. Use this link to review your items and pay securely with Aksistant.',url:url.href}));
        showActionNotice('Link shared.',{scope:dialog});
      }catch(error){
        showActionNotice(error.name==='AbortError'?'Sharing cancelled.':'Use Copy link to share this order.',{scope:dialog,error:error.name!=='AbortError'});
      }
    };
    showActionNotice('Order link created.',{scope:dialog});
    return;
  }
  if(action==='buyer-product'){
    const product=offers.find(offer=>offer.id===item&&shop.items.includes(item));
    if(!product)return;
    const dialog=buyerDialog('Product details','<div class="buyer-product-detail-layout"><div class="buyer-detail-art">'+offerArt(product)+'</div><div class="buyer-product-detail-copy"><h3>'+
      esc(product.title)+'</h3><strong class="buyer-product-detail-price">'+currency(currentPrice(product)/100)+'</strong>'+
      (product.description?'<p>'+esc(product.description)+'</p>':'')+
      '<div class="buyer-product-actions" data-product-modal-controls>'+purchaseControls(product)+'</div></div></div>');
    dialog.classList.add('buyer-product-detail','buyer-action-sheet');
    if(screen==='catalogue')applyStorefrontTheme(dialog,shop.branding?.color);
    const controls=dialog.querySelector('[data-product-modal-controls]');
    const labelQuantityField=()=>controls.querySelector('[data-quantity-for]')?.setAttribute('title','Press Enter to apply quantity');
    labelQuantityField();
    const update=(action,target,value)=>changeQuantity(action,item,target,value,()=>{
      render();controls.innerHTML=purchaseControls(product);
      labelQuantityField();
      const next=action==='set'?controls.querySelector('[data-quantity-for]'):
        controls.querySelector('[data-action="'+CSS.escape(target.dataset.action)+'"]:not(:disabled)');
      (next||controls.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
    });
    controls.addEventListener('click',event=>{
      const target=event.target.closest('[data-action]');if(target)update(target.dataset.action.split(':')[0],target);
    });
    controls.addEventListener('keydown',event=>{
      if(event.key!=='Enter'||!event.target.matches('[data-quantity-for]'))return;
      event.preventDefault();
      const value=event.target.value.trim();
      if(/^\d+$/.test(value))update('set',event.target,value);
      else event.target.value=String(cart[item]||0);
    });
    controls.addEventListener('focusout',event=>{
      if(event.target.matches('[data-quantity-for]'))event.target.value=String(cart[item]||0);
    });
    return;
  }
  if(action==='buyer-categories'){
    const options=['',...new Set(offers.filter(item=>shop.items.includes(item.id)).map(item=>item.category).filter(Boolean))];
    const dialog=buyerDialog('Product category',optionRows(options.map((value,index)=>[String(index),value||'All categories']),
      String(options.indexOf(category)),'select-category',{Icon:renderIcon,key:'category'}));
    dialog.querySelectorAll('[role="radio"]').forEach(control=>control.onclick=()=>{
      category=options[Number(control.dataset.value)];dialog.close();render();root.querySelector('[data-action="buyer-categories"]')?.focus();
    });return;
  }
  if(action==='buyer-location'){
    chooseLocation(openedChat&&screen!=='catalogue'?()=>{
      const area=readDeliveryLocation(deliveryLocation).reverse().join(', ');
      buyerMessages.push({question:'Deliver to '+area});
      buyerReplyPending=true;render();
      setTimeout(()=>{
        const fee=deliveryFor(itemsInCart());
        Object.assign(buyerMessages.at(-1),{answer:fee===null?'Some items can’t be delivered to '+area+'. Choose another area or update your cart.':
          'Delivery to '+area+' is available. Delivery fee: '+currency(fee/100)+'.',action:'buyer-chat-cart',label:'Review cart'});
        buyerReplyPending=false;persist();render();
      },650);
    }:undefined);return;
  }
  if(['tracking','buyer-order-support','buyer-order-return','buyer-updates'].includes(action)&&receipt){void showTracking({supportIntent:action==='buyer-order-support',returnIntent:action==='buyer-order-return'});return;}
  if(action==='share-buyer-receipt'&&receipt){await shareBuyerReceipt(target);return;}
  if(action==='remove-undeliverable'&&screen==='address'){
    const product=offers.find(offer=>offer.id===item);
    if(!product||!cart[item]||quoteDelivery([product],deliveryLocation)!==null)return;
    delete cart[item];delete checkoutErrors['delivery-location'];
    if(!checkoutItems().length){screen='linked';showResumedCart=true;}
    persist();render();
    const focus=root.querySelector('button[data-action^="remove-undeliverable:"]')||root.querySelector('button[data-action="review"],button[data-action="catalogue"]');
    focus?.focus();announcer.textContent=product.title+' removed from your cart.';return;
  }
  if(action==='add'||action==='minus'){changeQuantity(action,item,target);return;}
  if (action==='refresh-prices') {
    paying=true;
    try {
      shop=await withActionProgress(target,'Refreshing prices…',fetchShop);
      refreshing=false;
      if(trimCart())error='Your cart was updated to match availability.';
      showActionNotice('Prices refreshed.');
    }catch{
      error='Could not refresh prices. Try again.';
      showActionNotice(error,{error:true});
    }finally{paying=false;}
  }
  else if (action==='review') {
    if(screen!=='address')return;
    if(!checkoutItems().length){render();return;}
    if (!/^(?:\+?234|0)[789]\d{9}$/.test(buyerPhone.replace(/[\s()-]/g,'')))checkoutErrors['buyer-phone']='Enter a Nigerian mobile number.';
    const needsEmail=hostedCheckout()||checkoutItems().some(item=>item.kind==='digital');
    if((needsEmail||buyerEmail.trim())&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail.trim()))
      checkoutErrors['buyer-email']=hostedCheckout()?'Enter an email address for your payment receipt.':needsEmail?'Enter an email for digital delivery.':'Enter a valid email or leave it blank.';
    if (!digitalOnly(checkoutItems())&&!address.trim()) checkoutErrors.address='Enter the delivery address.';
    const items=checkoutItems();
    if(deliveryFor(items)===null){
      checkoutErrors['delivery-location']='Choose a location served by all items in your cart.';
    }
    const invalid=Object.keys(checkoutErrors)[0];
    if(invalid){render();root.querySelector('#'+invalid)?.focus();return;}
    {
      const selected=checkoutItems();
      reviewedLinkRevision=linkRevision;
      reviewedDeliveryQuote=deliveryFor(selected);
      reviewedPrices=Object.fromEntries(selected.map(offer=>[offer.id,currentPrice(offer)]));
      reviewedVersions=Object.fromEntries(selected.filter(offer=>offer.version).map(offer=>[offer.id,offer.version]));
      screen='review';
    }
  }
  else if(action==='payment-status'&&hostedPayment){
    paying=true;
    try{
      await withActionProgress(target,'Checking payment…',checkHostedPayment);
      if(!error)announcer.textContent=hostedStatus==='paid'?'Payment confirmed. Your order is ready.':'Payment status refreshed.';
    }finally{paying=false;}
  }
  else if(action==='link-payment-status'&&orderLink){
    paying=true;
    try{
      shop=await withActionProgress(target,'Refreshing status…',()=>fetchShop(false,true));
      if(shop.linkPaymentCheckFailed)throw Error();
      announcer.textContent=closedOrderLink==='paid'?'Payment confirmed.':'Order status refreshed.';
    }catch{error='Could not refresh the order status. Try again.';}
    finally{paying=false;}
  }
  else if(action==='link-payment-continue'&&orderLink&&linkPayment?.checkoutUrl){
    try{openHostedCheckout(linkPayment.checkoutUrl);return;}catch{error='Could not open the payment page. Refresh and try again.';}
  }
  else if(action==='link-payment-restart'&&orderLink){
    paying=true;
    try{
      const response=await withActionProgress(target,'Checking payment…',()=>fetch('./api/shop',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action:'restart-link-payment',type,id,link:orderLink})}));
      const reply=await response.json().catch(()=>({}));
      if(!response.ok)error=reply.error||'Could not check the payment. Try again in a moment.';
      shop=await fetchShop(false,true);
      if(response.ok){attempt=null;persist();announcer.textContent='You can pay for this order again.';}
    }catch{error='Could not check the payment. Try again in a moment.';}
    finally{paying=false;}
  }
  else if(action==='payment-provider'&&hostedPayment&&hostedCheckoutUrl){
    openHostedCheckout(hostedCheckoutUrl);return;
  }
  else if (action==='pay' && screen==='review') {
    const items=checkoutItems();
    if (!items.length){render();return;}
    // The same attempt is kept after a payment that never started, so trying again opens the payment page.
    const checkingPayment=Boolean(attempt)&&!paymentNotStarted;
    paymentNotStarted=false;
    attempt ??= crypto.randomUUID();persist();paying=true;
    const paymentAttempt=attempt;
    const remember=status=>{
      try{saveBuyerCheckout(localStorage,paymentAttempt,status?{status,phone:buyerPhone,type,shopId:id,name:shopName(),
        total:(subtotalFor(items,reviewPrice)+(reviewedDeliveryQuote||0))/100,
        lines:items.map(item=>({id:item.id,title:item.title,quantity:cart[item.id]}))}:null);}catch{}
    };
    remember('Payment pending');
    if(orderLink)void fetch('./api/shop',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action:'order-link-checkout',type,id,link:orderLink})}).catch(()=>{});
    try {
      const response=await withActionProgress(target,checkingPayment?'Checking payment…':'Processing payment…',()=>requestBuyerPayment(items));
      if (response.status===409){
        const reason=await response.json();
        attempt=null;reviewedPrices=undefined;reviewedVersions=undefined;screen='linked';showResumedCart=true;
        if(reason.code==='payment_in_progress'){
          remember(null);linkPaymentStatus='pending';
          try{shop=await fetchShop(false,true);}catch{}
        }else if(reason.code==='buyer_email_required'){
          remember(null);screen='address';checkoutErrors['buyer-email']=reason.error;
        }else if(reason.code==='link_items_changed'){
          remember(null);
          try{shop=await fetchShop();cart=Object.fromEntries(shop.linkedItems||[]);checkoutIds=null;trimCart();error=reason.error;}
          catch{error='The seller updated this link. Refresh the page to review the new cart.';}
        }else if(reason.code?.startsWith('order_link_')){
          remember(null);
          closedOrderLink=reason.code.slice('order_link_'.length);
          cart={};buyerMessages=[];checkoutIds=null;
        }else{
          remember('Payment incomplete');
          error=reason.error;
        }
        if (reason.code==='cart_changed') {
          try { shop=await fetchShop(); if(trimCart()) error='Your cart was updated to match availability.'; }
          catch { refreshing=true; error='Your cart changed. Refresh prices to continue.'; }
        }
      }
      else if (!response.ok){
        // When the server says the payment never started, show that and keep the cart, instead of the uncertain message.
        const reason=await response.json().catch(()=>({}));
        if(reason.code!=='payment_not_started')throw Error();
        remember(null);paymentNotStarted=true;error=reason.error;
      }
      else {
        const result=await response.json();
        if(result.paymentStatus){
          rememberHostedPayment();
          if(result.paymentStatus==='pending'&&result.checkoutUrl&&!checkingPayment){
            persist();
            openHostedCheckout(result.checkoutUrl);return;
          }
          finishHostedPayment(result);
        }else{
          acceptBuyerPayment(result);
          receiptMessageCount=buyerMessages.length;paymentFollowupStage=0;celebratePayment=true;stagePaymentFollowup(receipt.id);
        }
      }
    } catch {error='Payment status is uncertain. Check payment to retrieve this same order.';}
    finally {paying=false;}
  } else if(action==='linked'&&buyerChatStarted){
    screen=attempt?'review':chatReturnScreen||(confirmedHere&&receipt&&!cartUnits()?'receipt':'linked');
    if(screen==='linked')showResumedCart=true;
  } else if(['catalogue','address','cart','review'].includes(action)||receipt&&action==='receipt'){
    if(action==='catalogue'&&openedChat&&previousScreen!=='catalogue'){chatReturnScreen=previousScreen;if(buyerVoice.active)buyerVoice.stop();}
    screen=action;
  }
  persist(); render();
  if(celebratePayment){
    celebratePayment=false;
    const card=root.querySelector('.paid-event');
    revealInThread(card?.closest('.message'));
    setTimeout(()=>{card?.classList.remove('just-acknowledged');card?.querySelector('.confetti')?.remove();},2400);
  }
  if (screen!==previousScreen) {
    showLoading(root.querySelector('.store-products,.store-checkout'),screen==='catalogue'?'Updating products':'Loading order information',{twoColumns:screen==='catalogue'});
    const heading=root.querySelector(screen==='catalogue'?'h1':'h2');
    if(heading){heading.tabIndex=-1;heading.focus();}
  }
  if (error) root.querySelector('[role="alert"]')?.scrollIntoView({block:'nearest'});
});
async function load() {
  try {
    shop=await fetchShop(true,!hostedPayment&&!requestedReceipt);
    shopUnavailable=false;
    if(saved.cart)cart=Object.fromEntries(offers.filter(o=>Number.isInteger(saved.cart[o.id])&&saved.cart[o.id]>0&&saved.cart[o.id]<=cartLimit).map(o=>[o.id,saved.cart[o.id]]));
    if(hostedPayment){
      await checkHostedPayment();
      persist();render();return;
    }
    if(requestedReceipt){
      if(query.get('update')==='1')linkedUpdate='Hi '+(receipt.buyer?.name||'').split(/\s+/)[0]+'. '+await orderUpdate(receipt);
      screen='receipt';render();openLinkedOrder();return;
    }
    if(closedOrderLink){
      if(attempt&&closedOrderLink==='paid'&&checkoutItems().length){
        try{
          const response=await requestBuyerPayment(checkoutItems());
          if(response.ok){
            const result=await response.json();
            if(result.paymentStatus){rememberHostedPayment();finishHostedPayment(result);}
            else acceptBuyerPayment(result);
            persist();render();return;
          }
        }catch{
          closedOrderLink='';screen='review';error='Could not check your payment. Try checking again.';render();return;
        }
        try{saveBuyerCheckout(localStorage,attempt,null);}catch{}
      }
      cart={};saved.cart=null;attempt=null;checkoutIds=null;buyerMessages=[];confirmedHere=false;screen='linked';
      persist();render();return;
    }
    const revised=orderLink&&!attempt&&linkRevision>(saved.linkRevision??1);
    if(revised){cart={};checkoutIds=null;saved.screen='linked';error='The seller updated your cart. Review the new items before paying.';}
    if(linkedItems!==null&&(!saved.cart||revised)&&!requestedReceipt){
      let selection=[];
      try{selection=JSON.parse(linkedItems);}catch{}
      if(Array.isArray(selection)){
        const quantities=new Map(selection.filter(line=>Array.isArray(line)&&line.length===2));
        for(const product of offers.filter(offer=>shop.items.includes(offer.id))){
          const quantity=quantities.get(product.id);
          if(Number.isInteger(quantity)&&quantity>0&&quantity<=cartLimit)cart[product.id]=quantity;
        }
        if(Object.keys(cart).length<quantities.size)error='Some items in this link are unavailable.';
      }
    }
    if(!attempt&&trimCart())error='Your cart was updated to match availability.';
    if(attempt&&checkoutItems().length)screen='review';
    else if(linkPaymentStatus){buyerChatStarted=true;screen='linked';}
    else if(saved.screen==='catalogue'||saved.screen==='cart'||saved.screen==='linked'&&buyerChatStarted)screen=saved.screen;
    else if(['address','review'].includes(saved.screen)&&checkoutItems().length)screen=saved.screen;
    else if(saved.screen==='receipt'&&receipt)screen='receipt';
    else if(buyerChatStarted&&!requestedReceipt)screen=confirmedHere&&receipt&&!cartUnits()?'receipt':'linked';
    saved.cart=null;
    if(!attempt&&requestedOrder&&!requestedReceipt){screen='catalogue';error='This receipt is not saved in this browser.';}
    persist(); render();
    if(screen==='linked'&&resumeChat&&query.has('checkout')){
      const next=itemsInCart().length;
      if(next){
        query.delete('checkout');history.replaceState(null,'','?'+query);
        startCheckout();
      }
    }
    if(screen==='receipt'&&requestedReceipt)openLinkedOrder();
    if(!saved.screen&&!building&&!smartEarnPreview&&screen==='catalogue'&&!deliveryLocation&&shop.items.some(id=>offers.find(item=>item.id===id)?.kind!=='digital'))chooseLocation();
  } catch(failure) {
    if(failure?.status===410&&!hostedPayment&&!receipt){
      root.innerHTML='<h1>This shop link is no longer available</h1><p>Ask the seller for their new shop link.</p>';
      return;
    }
    if(hostedPayment){
      shopUnavailable=true;shop={name:'Aksistant',items:[]};await checkHostedPayment();persist();render();return;
    }
    if(receipt){
      shopUnavailable=true;shop={name:receipt.storeName||'Shop',items:[]};screen='receipt';render();if(requestedReceipt)openLinkedOrder();return;
    }
    root.innerHTML='<h1>Shop unavailable</h1><p>Check the link and try again.</p><button class="button neutral" id="retry">Try again</button>';
    root.querySelector('#retry').onclick=load;
  }
}
window.addEventListener('pagehide',()=>{if(shop)persistBuyerSession();});
document.addEventListener('visibilitychange',async ()=>{
  if(document.hidden||!shop||paying||buyerReplyPending)return;
  if(!hostedPayment&&!(orderLink&&screen==='linked'&&linkPaymentStatus))return;
  paying=true;
  try{
    const before=hostedPayment?hostedStatus:closedOrderLink||linkPaymentStatus;
    if(hostedPayment)await checkHostedPayment();
    else shop=await fetchShop(false,true);
    const after=hostedPayment?hostedStatus:closedOrderLink||linkPaymentStatus;
    if(before!==after||screen==='receipt'){persist();render();}
  }catch{}finally{paying=false;}
});
load();
