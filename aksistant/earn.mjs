import {deliveryFees} from './delivery-quote.mjs';
import {icon3d} from './icon3d.mjs?v=3d7';
import {readDigitalFile,saveDigitalFile} from './digital-listing-files.mjs';
import {confirmationSheet} from './onboarding-view.mjs';
import {campaignCard,campaignDetails,campaignIsOpen,campaignManageSheet,campaignQuickSheet,initialDraft,productVideo} from './campaign-view.mjs';
import {categories, offers, offerById, hasProfitSharing, currency, readShopPrice, validShopPrice, minShopPrice, markupMessage, MIN_MARKUP_PERCENT, markupPrice, validMarkup, restoreShopItems, campaignSplit, CAMPAIGN_FEE, MAX_CAMPAIGN_CREDITS, FEE_RATES, feeKobo} from './shop-pricing.mjs';
// Markup, Aksistant's reseller fee and what is left, for one unit at the typed price.
const unitBreakdown=(offer,kobo)=>{if(kobo===null)return null;const markup=kobo-offer.supplyKobo,fee=feeKobo(markup,FEE_RATES.resellerPercent);return {markup,fee,net:markup-fee};};
import {escapeHTML as esc, textInput, pillTabs,pageHeader,commerceSearch,commerceFilter,dateRangeControls,secondaryOptions,resultCount,emptyState} from './ui-components.mjs';
import {productTile,offerArt} from './commerce-view.mjs';
import {orderTime as paidAt,orderPhoto,trackingTimeline,orderStatusBadge} from './order-view.mjs';
import {sellerStatusUpdates,orderStatusLabels,orderStatus,fulfillmentChoices,returnLabels,vendorProceeds} from './order-status.mjs';
import {startButtonLoading} from './button-feedback.mjs';
import {day} from './model.mjs';
import {linkShareSheet} from './order-link-view.mjs';

export {categories, offers} from './shop-pricing.mjs';
export const storageKey = 'kamso-reseller-demo-v1';
const week = 7 * 24 * 60 * 60 * 1000;
export const earnPeriods=[['all','All time'],['today','Today'],['7d','Last 7 days'],['1m','Past month'],['3m','Last 3 months'],['6m','Last 6 months'],['1y','Last 12 months']];
export const vendorActivityPeriods=[['today','Today'],['7d','7 days'],['1m','1 month'],['3m','3 months'],['6m','6 months'],['1y','1 year'],['all','All time']];
export const orderPeriods=vendorActivityPeriods.filter(([key])=>key!=='3m');
export function earnPeriodStart(period,end) {
  if(period==='today')return end;
  if(period==='all')return '';
  const date=new Date(end+'T12:00:00Z');
  if(['7d','7','30'].includes(period))date.setUTCDate(date.getUTCDate()-(period==='30'?29:6));
  else {
    const months={ '1m':1,'3m':3,'6m':6,'1y':12 }[period];
    const dayOfMonth=date.getUTCDate();
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth()-months);
    const lastDay=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();
    date.setUTCDate(Math.min(dayOfMonth,lastDay));
  }
  return date.toISOString().slice(0,10);
}
export const orderChannels=[['all','All sources'],['campaign','Smart Earn'],['reseller','Reseller shop'],['vendor','Direct shop']];
const channelLabels=Object.fromEntries(orderChannels);
const orderSkeleton=()=>'<div class="order-skeleton" aria-hidden="true">'+('<div><span class="skeleton-line"></span><span class="skeleton-line"></span><span class="skeleton-line"></span></div>').repeat(2)+'</div>';
const pendingShape=className=>'<span class="skeleton-line '+className+'"></span>';
const catalogueSkeleton=()=>'<div class="pending-catalogue" aria-hidden="true">'+('<div>'+pendingShape('pending-photo')+pendingShape('pending-title')+pendingShape('pending-value')+'</div>').repeat(4)+'</div>';
const summarySkeleton=detail=>'<div class="pending-summary" aria-hidden="true">'+
 '<div class="pending-lead">'+pendingShape('pending-title')+pendingShape('pending-value')+'</div>'+
 (detail?orderSkeleton():'<div class="pending-metrics">'+pendingShape('pending-metric')+pendingShape('pending-metric')+'</div>')+
 '<div class="pending-section">'+(pendingShape('pending-title')+pendingShape('pending-value')).repeat(2)+'</div></div>';

const orderGroup=order=>['delivered','cancelled'].includes(orderStatus(order))?orderStatus(order):'open';
const lagosDate=new Intl.DateTimeFormat('en-CA',{dateStyle:'short',timeZone:'Africa/Lagos'});
const matchesQuery=(query,...values)=>values.some(value=>String(value??'').toLowerCase().includes(query.trim().toLowerCase()));
export const ownOffers=vendorId=>offers.filter(offer=>offer.vendorId===vendorId);
export function restoreEarn(raw) {
  let data;
  try { data = JSON.parse(raw); } catch { data = null; }
  const chosen = categories.filter(name => Array.isArray(data?.categories) && data.categories.includes(name)).slice(0, 2);
  const {items:shop, prices} = restoreShopItems({items:data?.shop, prices:data?.prices});
  const campaign = data?.campaign;
  const valid = hasProfitSharing(offerById(campaign?.offer)) && Number.isSafeInteger(campaign?.start) && campaign.start > 0 && campaign.start < 8e15;
  const restored={categories:chosen, shop, prices, campaign: valid ? {offer:campaign.offer, start:campaign.start} : null};
  // A vendor selling its own products as a reseller: one markup, and new products join automatically
  // unless the vendor took them out of the shop.
  const markup=data?.markup;
  if(typeof markup?.vendor==='string'&&markup.vendor&&validMarkup(markup.percent)){
    const skipped=Array.isArray(data.skipped)?data.skipped.filter(id=>typeof id==='string'):[];
    for(const offer of ownOffers(markup.vendor))if(!restored.shop.includes(offer.id)&&!skipped.includes(offer.id)){
      restored.shop.push(offer.id);restored.prices[offer.id]=markupPrice(offer,markup.percent);
    }
    Object.assign(restored,{markup:{vendor:markup.vendor,percent:markup.percent},skipped});
  }
  return restored;
}
export const activeCampaign = (state, now) => state.campaign && now < state.campaign.start + week ? state.campaign : null;
export function startCampaign(state, id, now) {
  const offer = offerById(id);
  if (!hasProfitSharing(offer) || !state.shop.includes(id) || activeCampaign(state, now)) return state;
  return {...state, campaign:{offer:id, start:now}};
}

export function createEarn({Button, Fact, Icon, IB, read, write, name, now = Date.now}) {
  const breakdownFacts=b=>Fact('Your markup',b?currency(b.markup/100):'Enter a price')+Fact('Aksistant fee ('+FEE_RATES.resellerPercent+'%)',b?'−'+currency(b.fee/100):'—')+Fact('You earn per unit',b?currency(b.net/100):'—',true);
  let pending = [];
  let busy = false;
  let problem = '';
  let link = '';
  let history = [], resellerHistory=[], role = 'reseller';
  let priceDraft = null;
  let smartAccess=null,campaignTab='available',smartError='',selectedCredits=0;
  const studioDrafts=new Map();
  let studioVideo=null,studioBuild=null;
  let asked=0,answered=0;
  async function loadSmartAccess(action,details={}) {
    const turn=++asked;
    const response=await fetch('./api/smart-earn',action?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...details})}:undefined);
    if(response.status===404)throw Error('This preview server does not support Smart Earn. Open the updated preview on port 4327.');
    if(!response.ok)throw Error('Could not check Smart Earn access. Try again.');
    const result=await response.json();
    // A slow, older answer never replaces a newer one, so a balance can't slip back.
    if(turn>answered){answered=turn;smartAccess=result;}
    return result;
  }
  async function refreshSmartAccess(){
    smartError='';
    try {await loadSmartAccess();}
    catch {smartError='Could not check Smart Earn access.';}
  }
  function campaignFor(state){
    if(!smartAccess)return activeCampaign(state,now());
    const campaign=smartAccess.campaign;
    return campaignIsOpen(campaign)&&campaign.ends>now()?{id:campaign.id,offer:campaign.product,start:campaign.started,ends:campaign.ends,feePercent:campaign.fee_percent}:null;
  }
  const campaignRecord=id=>smartAccess?.campaigns?.find(item=>item.id===id);
  const studioKey=id=>'kamso-campaign-studio:'+id;
  function studioDraft(item){
    if(studioDrafts.has(item.id))return studioDrafts.get(item.id);
    const draft=initialDraft(item,name());
    try{
      const saved=JSON.parse(localStorage.getItem(studioKey(item.id)));
      for(const key of Object.keys(draft))if(typeof saved?.[key]==='string')draft[key]=saved[key];
    }catch{}
    studioDrafts.set(item.id,draft);
    return draft;
  }
  function updateStudioField(id,field,value){
    const item=campaignRecord(id);
    if(!item)return;
    const draft=studioDraft(item);
    if(!Object.hasOwn(draft,field))return;
    draft[field]=value;
    try{localStorage.setItem(studioKey(id),JSON.stringify(draft));}catch{}
  }
  function studioSection(id){
    const section=document.querySelector('[data-campaign-studio]');
    return section?.dataset.campaignStudio===id?section:null;
  }
  function studioStatus(id,message){
    const status=studioSection(id)?.querySelector('[data-studio-status]');
    if(status)status.textContent=message;
  }
  function setStudioVideo(id,file,generated){
    const slot=studioSection(id)?.querySelector('[data-studio-video]');
    if(!slot)return;
    if(studioVideo)URL.revokeObjectURL(studioVideo.url);
    const url=URL.createObjectURL(file);
    const extension=file.type.startsWith('video/mp4')?'mp4':'webm';
    studioVideo={id,url,generated,extension};
    slot.innerHTML=`<video controls playsinline src="${url}"></video>${generated?`<a class="button quiet" href="${url}" download="aksistant-campaign.${extension}">Download video</a>`:''}`;
  }
  function showStudioFile(id,file){
    if(!file)return;
    if(!file.type.startsWith('video/')){studioStatus(id,'Choose a supported video file.');return;}
    setStudioVideo(id,file,false);
    studioStatus(id,'Video ready to preview.');
  }
  const studioVideos=id=>{
    try{const saved=JSON.parse(localStorage.getItem(studioKey(id)+':videos'));return Array.isArray(saved)?saved.filter(item=>typeof item?.key==='string').slice(0,5):[];}
    catch{return [];}
  };
  async function previewSavedVideo(id,key){
    if(!studioVideos(id).some(item=>item.key===key))return;
    try{const blob=await readDigitalFile(key);if(blob)setStudioVideo(id,blob,true);else studioStatus(id,'This video is unavailable in this browser.');}
    catch{studioStatus(id,'Could not open the saved video.');}
  }
  async function makeStudioVideo(id){
    const item=campaignRecord(id);
    const offer=item?.offer||offerById(item?.product);
    if(!offer||studioBuild||!campaignIsOpen(item))return;
    const saved=studioVideos(id);
    if(saved.length>=5){studioStatus(id,'You’ve created five videos for this campaign.');return;}
    const button=studioSection(id)?.querySelector('[data-action=earn-studio-create]');
    studioBuild=id;
    const stopLoading=startButtonLoading(button);
    studioStatus(id,'Creating a five second product video…');
    try{
      const response=await fetch('./api/shop-brand');
      if(!response.ok)throw Error('Could not load your branding. Try again.');
      const brand=await response.json();
      const blob=await productVideo(offer,studioDraft(item).headline||offer.title,brand);
      const key='campaign-video:'+crypto.randomUUID();
      await saveDigitalFile(key,blob);
      localStorage.setItem(studioKey(id)+':videos',JSON.stringify([...saved,{key}]));
      const archive=studioSection(id)?.querySelector('[data-studio-archive]');
      if(archive)archive.innerHTML=studioArchive(id);
      setStudioVideo(id,blob,true);
      studioStatus(id,'Video ready to preview and download.');
    }catch(error){studioStatus(id,error.message||'Could not create the video.');}
    finally{studioBuild=null;stopLoading();}
  }
  async function copyStudioCaption(id){
    const item=campaignRecord(id);
    if(!item)return;
    try{await navigator.clipboard.writeText(studioDraft(item).caption);studioStatus(id,'Caption copied.');}
    catch{studioSection(id)?.querySelector('[data-studio-field=caption]')?.select();studioStatus(id,'Select and copy your caption.');}
  }
  async function manageCampaign(id,command){
    const response=await fetch('./api/campaign',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'manage',id,command})});
    const result=await response.json();
    if(!response.ok)throw Error(result.error||'Could not update the campaign.');
    smartAccess=result;
  }
  const studioArchive=id=>studioVideos(id).map((item,index)=>Button('Video '+(index+1),'earn-studio-video:'+item.key,'quiet','Play')).join('');
  const campaignPage=id=>{
    const item=campaignRecord(id);
    return campaignDetails(item,item?studioDraft(item):{},studioVideo?.id===id?studioVideo:null,{Icon,IB,Button,Fact},studioArchive(id));
  };
  const priceCheck = (offer, raw) => {
    const kobo=readShopPrice(raw);
    if (!raw.trim()) return {kobo:null, error:''};
    if (kobo===null) return {kobo:null, error:'Enter a price with up to two decimal places.'};
    if (!validShopPrice(offer,kobo)) return {kobo:null, error:markupMessage(offer)};
    return {kobo, error:''};
  };
  async function registerCampaign(product,credits) {
    const response=await fetch('./api/campaign',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({product,credits})});
    if(!response.ok){const error=await response.json();throw Error(error.error||'Campaign unavailable');}
    const campaign=await response.json();
    if(smartAccess)smartAccess={...smartAccess,campaign,credits:campaign.creditsRemaining??smartAccess.credits,feeCredits:Math.max(0,(smartAccess.feeCredits??smartAccess.credits??0)-(credits||0))};
    return campaign;
  }
  async function publish({shop, prices},acceptance={}) {
    const response = await fetch('./api/shop',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:shop,prices,name:name(),...acceptance})});
    if (!response.ok) throw Error('Shop update failed');
    const published = await response.json();
    return new URL('./shop.html?type=reseller&id=' + encodeURIComponent(published.id),import.meta.url).href;
  }
  // A vendor shares its own products through a reseller shop: every product gets one markup.
  async function resellOwn(vendorId,percent){
    if(!validMarkup(percent))throw Error('Your markup starts from '+MIN_MARKUP_PERCENT+'%.');
    const state=restoreEarn(read());
    const own=ownOffers(vendorId);
    if(!own.length)throw Error('Publish a product to your inventory first.');
    const prices={...state.prices};
    for(const offer of own)prices[offer.id]=markupPrice(offer,percent);
    const next={...state,shop:[...new Set([...state.shop,...own.map(offer=>offer.id)])],prices,markup:{vendor:vendorId,percent},skipped:[],
      categories:state.categories.length?state.categories:[...new Set(own.map(offer=>offer.category))].filter(name=>categories.includes(name)).slice(0,2)};
    link=await publish(next);
    write(next);
    return {link,count:own.length};
  }
  // Products the vendor publishes later join its reseller shop at the same markup.
  async function syncOwnProducts(){
    const raw=read();
    const state=restoreEarn(raw);
    let saved;try{saved=JSON.parse(raw);}catch{}
    if(!state.markup||!Array.isArray(saved?.shop)||state.shop.every(id=>saved.shop.includes(id)))return;
    link=await publish(state);
    write(state);
  }
  async function readOrders(role,grouped=true) {
    const response=await fetch('./api/orders?'+new URLSearchParams({role,grouped:grouped?'1':'0'}));
    if(!response.ok)throw Error('Orders unavailable');
    const entries=await response.json().catch(()=>null);
    if(!Array.isArray(entries))throw Error('Could not load orders. Refresh to try again.');
    return entries;
  }
  function useOrderHistory(requested,entries,statsOnly=false){
    if(requested==='reseller')resellerHistory=entries.flatMap(order=>order.parts||[order]);
    if(!statsOnly)role=requested;
    if(role===requested)history=entries;
  }
  async function loadOrders(requestedRole,statsOnly=false,accept=()=>true) {
    const requested=requestedRole==='vendor'?'vendor':'reseller';
    const entries=await readOrders(requested);
    if(accept())useOrderHistory(requested,entries,statsOnly);
    return entries;
  }
  async function vendorPreview(name,username){
    const response=await fetch('./api/vendor-preview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,username})});
    if(!response.ok)throw Error('Preview link unavailable');
    const {id}=await response.json();
    link=new URL('./shop.html?'+new URLSearchParams({type:'vendor',id}),import.meta.url).href;
    return link;
  }
  async function updateOrderStatus(id,status,location,action='update',details={}){
    const response=await fetch('./api/fulfillment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id,status,location,...(action==='update'?{role}:{}),...details})});
    if(response.status===404)throw Error('Delivery updates are unavailable on this preview server. Open Aksistant on port 4327.');
    const body=await response.json().catch(()=>null);
    if(!response.ok)throw Error(typeof body?.error==='string'&&body.error?body.error:'Could not save the order update. Try again.');
    if(!body||typeof body!=='object'||Array.isArray(body))throw Error('The server did not confirm the update. Refresh the order before trying again.');
    try{return await loadOrders(action==='update'?role:'vendor');}
    catch{throw Error('Update saved. Refresh Orders to see the latest status.');}
  }
  const row = (title, detail, action, icon = 'ChevronRight', pressed, photo='') =>
    '<button class="option-row" data-action="' + action + '"' +
    (pressed === undefined ? '' : ' aria-pressed="' + pressed + '"') + '>' +
    (photo?'<span class="earn-offer"><img src="./assets/products/'+photo+'.jpg" width="46" height="46" alt=""><span>':'<span>')+
    title + '<small>' + detail + '</small></span>' + (photo?'</span>':'') + Icon(icon) + '</button>';
  const picturedRow=(offer,detail,action)=>offer.version?`<button class="option-row" data-action="${esc(action)}"><span class="earn-offer">${offerArt(offer,46)}<span>${esc(offer.title)}<small>${esc(detail)}</small></span></span>${Icon('ChevronRight')}</button>`:row(offer.title,detail,action,'ChevronRight',undefined,offer.id);
  const rows = (items, prefix) => items.map(item => picturedRow(item, currency(item.price) + ' · ' + item.category, prefix + item.id)).join('');
  const back = (label, destination) => Button(label, destination, 'quiet');
  const heading=(title,back='dock:wallet',right='')=>pageHeader({title,back,backLabel:'Back',right,className:'commerce-heading',primary:back===''},{IB});
  const amount=kobo=>currency(kobo/100);
  const paidBy=order=>order.orderAccount?'Account number':order.paymentMethod||'Not recorded';
  function orderSheet(kind,id){
    const order=history.find(entry=>entry.id===id)||history.flatMap(entry=>entry.parts||[]).find(entry=>entry.id===id);
    if(!order)return {title:'Order unavailable',body:'<p>Return to your orders and try again.</p>',actions:''};
    if(kind==='order-return-decision'){
      if(order.returnRequest?.reviewedAt==null||order.returnRequest.decision)return {title:'Return decision unavailable',body:'<p>Refresh the order to see its current status.</p>',actions:''};
      return {title:'Decide return request',body:`<form id="order-return-form"><div class="form-field"><label for="return-decision">Decision</label><select id="return-decision" name="decision" required><option value="">Choose a decision</option><option value="refund">Record full demo refund · ${amount(order.totalKobo)}</option><option value="decline">Decline request</option></select></div><div class="form-field"><label for="return-decision-reason">Explanation for the buyer</label><textarea id="return-decision-reason" name="reason" maxlength="500" required></textarea></div><p id="order-return-error" class="field-error" role="alert"></p></form>`,actions:'<button class="button primary" type="submit" form="order-return-form">Save decision</button>'};
    }
    if(kind==='order-track')return {title:'Track order',body:trackingTimeline(order,Icon)+(order.sellerSupportTicket?'<p class="small muted">Support ticket '+esc(order.sellerSupportTicket.reference)+' is open.</p>':''),actions:order.sellerSupportTicket?'':Button('Get help with this order','seller-order-help','quiet')};
    const choices=fulfillmentChoices[orderStatus(order)]||[];
    return {title:'Update status',body:`<form id="order-status-form">
      <div class="form-field"><label for="order-new-status">Delivery status</label><select id="order-new-status" name="status" required>${choices.map(status=>`<option value="${status}">${orderStatusLabels[status]}</option>`).join('')}</select></div>
      <div class="form-field"><label for="order-location">Location (optional)</label><input id="order-location" name="location" maxlength="80" placeholder="e.g. Ikeja, Lagos"></div>
      ${choices.includes('delivered')?'<p class="small muted">Only mark it delivered once the customer has it. They then have 48 hours to report a problem before earnings are released, and it can’t be changed back.</p>':''}
      <p class="field-error" role="alert" id="order-status-error"></p></form>`,
      actions:'<button class="button primary" type="submit" form="order-status-form">Save update</button>'};
  }
  const parentOrderId=id=>history.find(order=>order.parts?.some(part=>part.id===id))?.id;
  function orderPage(id,{pending=false}={}) {
    const order=history.find(entry=>entry.id===id)||history.flatMap(entry=>entry.parts||[]).find(entry=>entry.id===id);
    const parent=parentOrderId(id);
    const header=heading(parent?'Fulfilment details':'Order details',parent?'earn-order:'+parent:'order-list');
    if(pending)return '<section class="commerce-page commerce-item-page">'+header+'<p class="sr-only" role="status">Loading order details</p><div class="commerce-item-scroll order-detail-skeleton">'+summarySkeleton(true)+'</div></section>';
    if (!order) return '<section class="commerce-page">'+header+'<p role="status">Order unavailable. Go back to your orders.</p></section>';
    const status=orderStatus(order);
    const hiddenRetail=role==='vendor'&&(order.channel!=='vendor'||order.parts?.some(part=>part.channel!=='vendor'));
    const lines=order.lines.map(line=>`<li><span class="order-line-photo">${orderPhoto(line,Icon)}</span><div><strong>${esc(line.title)}</strong><small>${hiddenRetail?esc(line.quantity)+' units':esc(line.quantity)+' × '+amount(line.unitKobo)}</small></div>
      ${hiddenRetail?'':'<strong>'+amount(line.quantity*line.unitKobo)+'</strong>'}</li>`).join('');
    const split=order.split;
    const share=vendorProceeds(order);
    const refunded=order.returnRequest?.decision?.kind==='refund';
    const vendorFee=Number.isInteger(order.fees?.vendorFeeKobo)?order.fees.vendorFeeKobo:null;
    const earnings=role==='vendor'?(share?Fact('Product proceeds',amount(share.original-order.deliveryKobo))+Fact('Delivery fees',amount(order.deliveryKobo))+
      (vendorFee!==null&&!refunded?Fact('Aksistant fee ('+order.fees.vendorPercent+'%, at release)','−'+amount(vendorFee))+Fact('You receive',amount(share.original-vendorFee),true):'')+
      (refunded?Fact('Reversed by demo refund',amount(share.reversed))+Fact('Vendor share after refund',amount(share.remaining),true):''):''):!split?'':
      Fact(order.channel==='reseller'?'Gross shop earnings':'Gross commission',amount(split.grossKobo))+
      (Number.isInteger(split.cutKobo)?Fact('Aksistant fee'+(order.fees?.resellerPercent?' ('+order.fees.resellerPercent+'%)':''),'−'+amount(split.cutKobo)):'')+
      (refunded?Fact('Original reseller share',amount(split.resellerNetKobo))+Fact('Reseller share after refund',amount(0),true):Fact('Pending earnings',amount(split.resellerNetKobo),true));
    const buyerFacts=[['Name',order.buyer?.name],['Phone',order.buyer?.phone],['Email',order.buyer?.email],
      ...(role==='vendor'?[['Delivery address',order.buyer?.address],['Delivery location',order.buyer?.deliveryLocation]]:[])];
    const buyerDetails=buyerFacts.filter(([,value])=>value).map(([label,value])=>Fact(label,value)).join('');
    if(order.parts){
      const fulfilments=order.parts.map(part=>`<button type="button" class="option-row" data-action="earn-order:${esc(part.id)}">
        <span class="fulfilment-group-copy"><span class="fulfilment-group-heading"><strong>${part.digitalProduct?'Digital delivery':'Physical delivery'}</strong>${orderStatusBadge(orderStatus(part))}</span>
        <small>${esc(part.lines.map(line=>line.title).join(', '))}</small></span>
        ${Icon('ChevronRight')}</button>`).join('');
      const sellerOnly=role==='vendor'&&order.parts.some(part=>part.channel!=='vendor');
      return `<section class="commerce-page commerce-item-page order-detail-page">${header}<div class="order-detail-scroll">
        <div class="order-card order-status"><span class="order-status-icon" aria-hidden="true">${Icon('ReceiptText')}</span><div><h2>Paid order</h2><p>${paidAt(order.paid)}</p></div>${orderStatusBadge(status)}</div>
        <section class="order-card"><h2>Items</h2><ul class="order-lines">${lines}</ul></section>
        ${sellerOnly||order.totalKobo===null?'':`<section class="order-card"><h2>Buyer payment</h2><dl>${Fact('Payment method',paidBy(order.parts[0]))}${Fact('Total paid',amount(order.totalKobo),true)}</dl></section>`}
        <section class="order-card"><h2>Buyer details</h2>${buyerDetails?`<dl>${buyerDetails}</dl>`:'<p class="small muted">Buyer details were not recorded for this order.</p>'}</section>
        <section class="order-card grouped-order-fulfilments"><h2>Fulfilment</h2><p class="small muted">Open a delivery group to track its items.</p>${fulfilments}</section>
        <section class="order-card"><h2>Order information</h2><dl>${Fact('Order reference',order.id)}</dl></section></div></section>`;
    }
    const canUpdate=fulfillmentChoices[status]&&(role==='vendor'||sellerStatusUpdates);
    return `<section class="commerce-page commerce-item-page order-detail-page">${header}
      <div class="order-detail-scroll"><div class="order-card order-status"><span class="order-status-icon" aria-hidden="true">${Icon('ReceiptText')}</span><div>
      <h2>Paid order</h2><p>${paidAt(order.paid)}</p></div>${order.digitalProduct?'<span class="order-state" data-status="delivered">Delivered digitally</span>':orderStatusBadge(status)}</div>
      <section class="order-card"><h2>Items</h2><ul class="order-lines">${lines}</ul></section>
      ${hiddenRetail?'':`<section class="order-card"><h2>Buyer payment</h2><dl>
      ${Fact('Payment method',paidBy(order))}
      ${Fact('Items subtotal',amount(order.totalKobo-order.deliveryKobo))}
      ${order.digitalProduct?Fact('Delivery','Digital download'):Fact('Delivery',amount(order.deliveryKobo))}
      ${Fact('Total paid',amount(order.totalKobo),true)}</dl></section>`}
      ${earnings?`<section class="order-card"><h2>${role==='vendor'?'Sale proceeds':'Your earnings'}</h2><dl>${earnings}</dl></section>`:''}
      <section class="order-card"><h2>Buyer details</h2>${buyerDetails?`<dl>${buyerDetails}</dl>`:'<p class="small muted">Buyer details were not recorded for this order.</p>'}</section>
      ${role==='vendor'&&order.returnRequest?`<section class="order-card"><h2>Return requested</h2><dl>
      ${order.returnRequest.reference?Fact('Case reference',order.returnRequest.reference):''}${Fact('Reason',returnLabels[order.returnRequest.reason]||'Other issue')}${Fact('Requested',paidAt(order.returnRequest.at))}
      ${order.returnRequest.note?Fact('Buyer note',order.returnRequest.note):''}${Fact('Status',order.returnRequest.decision?order.returnRequest.decision.kind==='refund'?'Demo refund recorded':'Declined':order.returnRequest.reviewedAt!=null?'Under review':'Awaiting review')}</dl>${order.returnRequest.decision?'<p>'+esc(order.returnRequest.decision.reason)+'</p>'+(order.returnRequest.decision.kind==='refund'?'<dl>'+Fact('Demo refund',amount(order.returnRequest.decision.amountKobo))+Fact('Refund reference',order.returnRequest.decision.reference)+'</dl>':''):order.returnRequest.reviewedAt!=null?Button('Record decision','order-return-decision','quiet'):Button('Acknowledge return','order-return-acknowledge','quiet')+'<p class="field-error" data-return-review-error role="alert"></p>'}</section>`:''}
      <section class="order-card"><h2>Order information</h2><dl>
      ${Fact('Vendor',order.vendor)}${Fact('Source',order.channel==='campaign'?'Smart Earn campaign':order.channel==='reseller'?'Reseller shop':order.channel==='vendor'?'Vendor link':'Not recorded')}
      ${order.reseller?.name?Fact('Reseller',order.reseller.name):''}${order.digitalProduct?'':status==='delivered'?Fact('Return window ends',paidAt(order.returnUntil)):Fact('Return window','48 hours after delivery')}${Fact(parent?'Fulfilment reference':'Order reference',order.id)}</dl></section></div>
      <footer class="order-action-footer"><div class="floating-action-bar order-floating-actions"><div class="action-bar-buttons">${Button('Track order','order-track',canUpdate?'quiet':'primary','ArrowRight')}
      ${canUpdate?Button('Update status','order-update','primary'):''}</div></div></footer>
      </section>`;
  }
  function metrics(id, days, period='all', channel='', entries=resellerHistory, end=day(now())) {
    const threshold=days?now()-days*86400000:0;
    const start=earnPeriodStart(period,end);
    const orders=entries.filter(order=>{
      if(channel&&order.channel!==channel)return false;
      if(order.paid<threshold)return false;
      const date=period==='all'?'':day(order.paid);
      return period==='all'||date>=start&&date<=end;
    });
    const matching=orders.filter(o=>!id||o.lines.some(line=>line.id===id));
    const kept=matching.filter(order=>order.returnRequest?.decision?.kind!=='refund'&&orderStatus(order)!=='cancelled');
    return {
      orders:matching.length,
      earnings:kept.reduce((sum,order)=>sum+(order.split?.resellerNetKobo??0),0),
      earnedUnits:kept.reduce((sum,order)=>sum+order.lines.reduce((total,line)=>total+(!id||line.id===id?line.quantity:0),0),0),
      units:matching.reduce((sum,o)=>sum+o.lines.reduce((n,line)=>n+(!id||line.id===id?line.quantity:0),0),0),
      sales:matching.reduce((sum,order)=>sum+order.lines.reduce((total,line)=>total+(!id||line.id===id?line.unitKobo*line.quantity:0),0),0)
    };
  }
  function analyticsPage(status,{period,start,end}){
    const title=heading('Sales analytics');
    const periods=secondaryOptions([['today','Today'],['7','7 days'],['30','30 days'],['all','All time']],period,'analytics-period','Sales period');
    if(status!=='ready')return `<section class="commerce-page">${title}<p role="status">${status==='error'?'Could not load sales.':'Loading sales…'}</p>
      ${status==='error'?Button('Try again','earn-sales'):summarySkeleton(false)}</section>`;
    const today=day(now());
    const threshold=period==='custom'?start:earnPeriodStart(period,today);
    const lastDate=period==='today'?today:end;
    const orders=resellerHistory.filter(order=>{
      const date=day(new Date(order.paid).toISOString());
      return (!threshold||date>=threshold)&&(!lastDate||date<=lastDate);
    });
    let sales=0,units=0,held=0,eligible=0;
    const products=new Map();
    for(const order of orders){
      const reversed=order.returnRequest?.decision?.kind==='refund';
      const earnings=reversed?0:order.split?.resellerNetKobo||0;
      const delivery=order.fulfillment?.events?.find(event=>event.status==='delivered');
      const returnWindow=48*60*60*1000;
      const releaseAt=order.digitalProduct?order.paid+returnWindow:delivery&&delivery.at+returnWindow;
      const returnOpen=order.returnRequest&&!order.returnRequest.decision;
      if(releaseAt&&releaseAt<=now()&&!returnOpen)eligible+=earnings;else held+=earnings;
      for(const line of order.lines){
        units+=line.quantity;
        sales+=line.unitKobo*line.quantity;
        const product=products.get(line.id)||{...line,units:0,sales:0,earnings:0};
        product.units+=line.quantity;
        product.sales+=line.unitKobo*line.quantity;
        if(!reversed)product.earnings+=order.channel==='campaign'?earnings:Number.isInteger(line.supplyKobo)?(line.unitKobo-line.supplyKobo)*line.quantity:0;
        products.set(line.id,product);
      }
    }
    const ranked=[...products.values()].sort((a,b)=>b.sales-a.sales);
    const max=ranked[0]?.sales||1;
    return `<section class="commerce-page sales-analytics">${title}${dateRangeControls('sales',periods,{start,end},{IB,Icon})}<div class="sales-analytics-results">
      <section class="order-card sales-hero"><h2>Product sales</h2><strong>${amount(sales)}</strong>
      <p>Item revenue from paid orders, before fees and excluding delivery.</p></section>
      <section class="order-card"><h2>Your earnings</h2><dl>${Fact('Net earnings',amount(held+eligible))}${Fact('On hold',amount(held))}${Fact('Eligible for payout',amount(eligible),true)}</dl><p class="small muted">Physical orders become eligible 48 hours after delivery. Open return requests keep earnings on hold. Wallet transfers and withdrawals are unavailable in this preview.</p></section>
      <div class="sales-kpis"><div class="order-card"><strong>${orders.length}</strong><p>Orders</p></div><div class="order-card"><strong>${units}</strong><p>Units sold</p></div></div>
      <section class="order-card"><h2>Sales by product</h2>${ranked.length?`<ul class="sales-products">${ranked.map(product=>
        `<li><span class="order-line-photo">${orderPhoto(product,Icon)}</span><div><strong>${esc(product.title)}</strong><small>${product.units} sold</small>
        <span class="sales-bar" aria-hidden="true"><i style="width:${product.sales/max*100}%"></i></span></div><div><strong>${amount(product.sales)}</strong><small>${amount(product.earnings)} earnings</small></div></li>`).join('')}</ul>`:
        '<p>No paid sales in this period.</p>'}</section></div></section>`;
  }
  function smartPage() {
    const alert=smartError?`<p class="field-error" role="alert">${esc(smartError)}</p>`:'';
    const feature=(icon,title,text,actions='')=>`<div class="smart-feature">
      <span class="earn-banner-mark" aria-hidden="true">${Icon(icon)}</span><h2>${title}</h2><p>${text}</p>${alert}
      <div class="smart-feature-actions">${actions}</div></div>`;
    if (!smartAccess) return smartError?feature('CircleAlert','Smart Earn is unavailable','Check your connection and try again.',Button('Try again','earn-smart-check')):
      '<p class="muted" role="status">Checking Smart Earn access…</p>';
    const tabs=secondaryOptions([['available','Available'],['past','Past']],campaignTab,'earn-campaign-tab','Campaigns');
    if(!smartAccess.verified&&!smartAccess.testing)return tabs+feature('ShieldCheck','Verify your identity','Smart Earn campaigns need identity verification. Your shop work stays saved.',Button('Continue verification','earn-verify','primary','ArrowRight'));
    const previous=(smartAccess.campaigns||[]).filter(item=>!campaignIsOpen(item));
    const history=previous.length?'<section class="campaign-history"><h2>Past campaigns</h2>'+previous.map(item=>campaignCard(item,{Icon},true)).join('')+'</section>':'';
    if(campaignTab==='past')return tabs+(history||feature('TrendingUp','No past campaigns','Completed and cancelled campaigns will appear here.'));
    if(campaignIsOpen(smartAccess.campaign))return tabs+'<section class="campaign-history"><h2>Active campaign</h2>'+campaignCard(smartAccess.campaign,{Icon})+'</section><section class="campaign-history"><h2>Available products</h2><p class="muted">You can start another campaign when your current campaign ends.</p></section>';
    return tabs+(smartAccess.items.length?feature('TrendingUp','Start a campaign','Choose one eligible product from My Shop. Review its campaign terms before starting.')+
      '<div class="commerce-orders">'+rows(smartAccess.items.map(offerById).filter(Boolean),'earn-review:')+'</div>':
      feature('ShoppingBag','Add a profit sharing product','Add an eligible offer to My Shop, then return here to start your campaign.',Button('Browse catalogue','earn-profit-catalogue')));
  }
  function ordersWorkspace(loading,{query='',group='all',period='all',start='',end='',channel='all',canEarn=true,orderSideTabs='',profileControl=''}={}) {
    const pending=loading==='loading';
    const refresh=`<button type="button" class="icon-button orders-refresh" data-action="orders-refresh" aria-label="Refresh orders" aria-disabled="${pending}" aria-busy="${pending}">${Icon('RotateCcw')}</button>`;
    const header=heading('Orders','',refresh+profileControl);
    const entries=history.filter(order=>{
      if(channel!=='all'&&order.channel!==channel&&!order.parts?.some(part=>part.channel===channel))return false;
      const date=lagosDate.format(order.paid);
      const today=lagosDate.format(now());
      const from=period==='custom'?start:earnPeriodStart(period,today);
      const to=period==='custom'?end:period==='all'?'':today;
      return (!from||date>=from)&&(!to||date<=to);
    });
    const counts={all:entries.length,open:0,delivered:0,cancelled:0};
    for(const order of entries)counts[orderGroup(order)]++;
    const groups=[['all','All'],['open','Open'],['delivered','Delivered'],['cancelled','Cancelled']];
    const search=query.trim().replace(/^#/,'');
    const rows=entries.filter(order=>(group==='all'||orderGroup(order)===group)&&matchesQuery(search,order.id,order.vendor,...order.lines.map(line=>line.title)));
    const periods=secondaryOptions(orderPeriods,period,'order-period','Order date','order-period');
    const controls=`<div class="order-list-tools"${pending?' inert':''}>${dateRangeControls('orders',periods,{start,end},{IB,Icon})}
      <div class="order-counts" role="group" aria-label="Order status">${groups.map(([id,label])=>
      `<button type="button" data-action="order-group:${id}" aria-pressed="${group===id}"><strong>${counts[id]}</strong><span>${label}</span></button>`).join('')}</div>
      <div class="order-search-source">${commerceSearch('orders',query,'Search order ID or product',Icon)}
      <button type="button" class="select-trigger order-source-button" data-action="order-source" aria-haspopup="dialog" aria-label="Filter by order source, ${channelLabels[channel]}"><span>${channel==='all'?'Source':channelLabels[channel]}</span>${Icon('ChevronDown')}</button></div></div>`;
    const list=rows.map(order=>{
      const status=orderStatus(order),first=order.lines[0],more=order.lines.length-1;
      const thumbnail=order.lines.find(line=>offerById(line.id));
      const quantity=order.lines.reduce((total,line)=>total+line.quantity,0);
      const initials=(order.reseller?.name||order.vendor||'Aksistant').trim().split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase();
      return `<button type="button" class="order-index-row" data-action="earn-order:${esc(order.id)}">
        <span class="order-thumbnail"><span class="order-line-photo" aria-hidden="true">${thumbnail?orderPhoto(thumbnail,Icon):esc(initials||'K')}</span>
        ${quantity>1?`<small class="order-quantity"><span aria-hidden="true">${quantity}</span><span class="sr-only">${quantity} items</span></small>`:''}</span>
        <span class="order-index-main"><strong>${esc(first?.title||'Order')}${more?' + '+more+' more':''}</strong>
        <small title="${esc(order.id)}">#${esc(order.id.length>12?order.id.slice(0,8):order.id)} · ${esc(paidAt(order.paid))}</small></span>
        <span class="order-index-end"><strong>${amount(order.totalKobo)}</strong>${orderStatusBadge(status)}</span>${Icon('ChevronRight')}</button>`;
    }).join('');
    const skeleton='<p class="sr-only" role="status">Loading orders</p>'+orderSkeleton();
    const content=controls+(pending?skeleton:loading==='error'?'<p role="alert">Could not load orders. Refresh to try again.</p>':
      `<div id="commerce-results"><p class="commerce-result-count" role="status">${resultCount(rows.length,'order')}</p>
      ${list||emptyState({icon:'ReceiptText',art:!history.length&&canEarn?icon3d('box',{size:'md'}):'',title:history.length?'No matching orders':canEarn?'No orders yet':'Sell with Aksistant',detail:history.length?'Try a different source, status, date or search.':canEarn?'Paid shop orders will appear here.':'Set up Earn to sell through your shop and track paid orders here.',action:!history.length&&!canEarn?Button('Get started','earn','primary'):''},{Icon})}</div>`);
    return '<section class="commerce-page">'+header+orderSideTabs+'<div class="commerce-orders">'+content+'</div></section>';
  }
  function workspace(page, tab, loading='', item=null, salesState='', filter='all', profitOnly=false, browse={}) {
    const state=restoreEarn(read());
    if (page==='orders') return ordersWorkspace(loading,browse);
    const readOnly=page==='catalogue'&&browse.readOnly;
    const workspaceHeader=heading(page==='catalogue'?'Catalogue':'Shop',page==='catalogue'?'earn-catalogue-back':'',page==='shop'?browse.profileControl||'':'');
    if(!item&&browse.catalogueStatus==='loading')return '<section class="commerce-page">'+workspaceHeader+catalogueSkeleton()+'</section>';
    if(!item&&browse.catalogueStatus==='error')return '<section class="commerce-page">'+workspaceHeader+'<p>Could not load the catalogue.</p>'+Button('Try again','catalogue-retry','quiet')+'</section>';
    if (item) {
      const offer=offerById(item);
      if(!offer)return '<section class="commerce-page">'+heading('Product details','earn-item-back')+'<p>This product is no longer in Catalogue.</p></section>';
      const [name,...variant]=offer.title.split(' · ');
      const image=offer.version?'':'./assets/products/'+offer.id+'.jpg';
      const saved=!readOnly&&state.shop.includes(item);
      const campaign=campaignFor(state);
      const pending=saved&&smartAccess?.pendingItems?.includes(item);
      const eligible=hasProfitSharing(offer);
      const campaignAction=pending?'':campaign?.offer===item&&eligible&&saved?Button('View campaign','earn-product-campaign:'+item,'quiet'):
        !campaign&&eligible&&saved?Button('Smart Earn','earn-product-review:'+item,'quiet'):'';
      const campaignNote=campaign&&eligible?(campaign.offer===item?'This product is in your active Smart Earn campaign.':'Another product is in your active Smart Earn campaign.'):
        eligible?(saved?'Start a campaign to use the campaign price. Until then, buyers see your regular shop price.':'Add this product to My Shop to use it for Smart Earn.'):'Smart Earn is unavailable for this product.';
      const priceAction=Button(saved?'Edit price':'Add to my shop',(saved?'earn-edit:':'earn-detail:')+item,'primary');
      const digital=offer.kind==='digital'?'<section class="order-card"><h2>Digital download</h2><p>Download available from the paid receipt.</p><p>'+esc(offer.licence)+'</p>'+(offer.support?'<p>Support: '+esc(offer.support)+'</p>':'')+'</section>':'';
      const delivery=offer.kind==='physical'?'<section class="order-card"><h2>Availability</h2><dl>'+Fact('Stock',offer.stock==null?'Stock not tracked':offer.stock?offer.stock+(offer.stock===1?' unit':' units'):'Sold out')+'</dl></section><section class="order-card"><h2>Delivery fees</h2>'+(deliveryFees(offer).length?'<dl>'+deliveryFees(offer).map(rate=>Fact(esc(rate.place),currency(rate.feeKobo/100))).join('')+'</dl><p class="small muted">The vendor sets these. The customer pays the fee for their area.</p>':'<p>The vendor has no delivery area yet.</p>')+'</section>':'';
      const stats=salesState==='ready'?'<dl class="earn-item-stats">'+Fact('Units sold in 14 days',metrics(item,14).units)+Fact('All units sold',metrics(item).units)+'</dl>':
        '<p class="small muted">'+(salesState==='error'?'Shop sales are unavailable.':'Loading shop sales…')+'</p>';
      const orderAction=saved&&!pending&&!readOnly&&offer.stock!==0?Button('Create order','customer-order-new:'+item,'quiet'):'';
      return '<section class="commerce-page commerce-item-page product-details-page">'+heading('Product details','earn-item-back')+
        `<div class="commerce-item-scroll"><div class="product-photo product-detail-photo" style="--product-image:url('${image}')">
        ${offerArt(offer)}
        <div class="product-detail-caption"><h2>${esc(name)}</h2>${variant.length?`<p>${esc(variant.join(' · '))}</p>`:''}</div></div><dl>`+Fact('Supply price',currency(offer.supplyKobo/100))+
        (saved?Fact('Your shop price',currency(state.prices[item]/100)):'')+(saved&&eligible&&campaign?.offer===item?Fact('Active campaign price',currency(offer.price)):'')+'</dl>'+
        (pending?'<section class="order-card"><h2>Vendor update</h2><p>This listing is paused in your shop until you accept the updated terms.</p>'+Button('Review updated terms','earn-updated-offer:'+item,'quiet')+'</section>':'')+digital+delivery+(eligible&&saved&&!pending?'<section class="order-card smart-feature smart-product-callout"><span class="smart-product-symbol" aria-hidden="true">'+Icon('TrendingUp')+'</span><div><h2>Smart Earn available</h2><p>'+campaignNote+'</p>'+campaignAction+'</div></section>':'')+(readOnly?'':'<h2>Your shop sales</h2>'+stats)+(saved?'<section class="order-card studio-entry"><h2>UGC Studio</h2><p>Use credits to make a flyer or product video with your branding.</p>'+Button('Open UGC Studio','product-studio:reseller:'+item,'quiet','Sparkles')+'</section>':'') +
        '</div>'+
        (readOnly?'':`<footer class="floating-action-bar product-detail-actions">
          <div class="action-bar-buttons">${orderAction}${priceAction}</div>
        </footer>`)+'</section>';
    }
    const catalogue=page==='catalogue';
    const campaigns=!catalogue&&tab==='smart';
    const tabs=catalogue?'':pillTabs([['shop','My Shop'],['smart','Smart Earn'],['links','Created orders'],['customers','Customers']],tab,'earn-tab','Shop sections','shop-tabs');
    if(!catalogue&&tab==='links')return '<section class="commerce-page shop-with-action">'+heading('Shop','',(browse.roleControl||'')+(browse.profileControl||''))+(browse.setupBanner||'')+tabs+(browse.linksContent||'')+'</section>';
    if(!catalogue&&tab==='customers')return '<section class="commerce-page">'+heading('Shop','',(browse.roleControl||'')+(browse.profileControl||''))+(browse.setupBanner||'')+tabs+(browse.customerContent||'')+'</section>';
    const floatingAdd=!catalogue&&!campaigns?`<div class="shop-catalogue-action">${Button('Add from catalogue','earn-open-catalogue','primary','Plus')}</div>`:'';
    const inventory=catalogue?(profitOnly?offers.filter(hasProfitSharing):offers):offers.filter(offer=>state.shop.includes(offer.id));
    const preferred=readOnly?[]:state.categories;
    const groups=categories.filter(category=>inventory.some(offer=>offer.category===category));
    const selected=groups.includes(filter)?filter:'all';
    const filters=groups.length?secondaryOptions([['all','All'],...groups.map(category=>[category,category])],selected,'earn-filter','Filter by category','category-filters'):'';
    const query=browse.query||'';
    const productKind=browse.productKind||'all';
    const typeLabel={all:'All types',physical:'Physical',digital:'Digital'}[productKind];
    const typeFilter=commerceFilter(productKind==='all'?'Type':typeLabel,'Filter by product type, '+typeLabel,'earn-product-type',Icon);
    const selection=inventory.filter(offer=>(selected==='all'||offer.category===selected)&&(productKind==='all'||(offer.kind||'physical')===productKind)&&matchesQuery(query,offer.title,offer.category));
    if(catalogue)selection.sort((first,second)=>Number(preferred.includes(second.category))-Number(preferred.includes(first.category)));
    const tiles=selection.map(offer=>productTile(offer,{
      priceKobo:catalogue?offer.supplyKobo:state.prices[offer.id],
      priceLabel:catalogue?'Supply price':'Shop price',
      action:'earn-item:'+offer.id,
      actionLabel:'View',
      profitSharing:hasProfitSharing(offer)
    })).join('');
    const profitFilter=catalogue?`<div class="catalogue-profit-filter">
      <p>Products with a Profit sharing label can be used for Smart Earn.</p>
      <button type="button" class="button quiet" data-action="earn-toggle-profit" aria-pressed="${profitOnly}">Profit sharing only</button></div>`:'';
    const preferences=!catalogue&&!campaigns?`<div class="shop-category-preferences"><small>${preferred.length?esc(preferred.join(' · ')):'Choose what you’d like to sell'}</small>${Button(preferred.length?'Manage categories':'Choose categories','earn-join','quiet')}</div>`:'';
    const updates=!catalogue&&!campaigns?(smartAccess?.pendingItems||[]).map(offerById).filter(Boolean):[];
    const updateNotice=updates.length?`<section class="order-card shop-listing-updates"><h2>Listings paused</h2><p>Review vendor updates to make these products available again.</p>${updates.map(offer=>Button('Review '+offer.title,'earn-updated-offer:'+offer.id,'quiet')).join('')}</section>`:'';
    return '<section class="commerce-page'+(floatingAdd?' shop-with-action':'')+'">'+heading(catalogue?'Catalogue':'Shop',catalogue?'earn-catalogue-back':'',catalogue?'':(browse.roleControl||'')+(tab==='shop'&&state.shop.length?Button('Share shop','earn-share','quiet','Share2'):'')+(browse.profileControl||'')) +(catalogue?'':browse.setupBanner||'')+tabs+preferences+updateNotice+
      (campaigns?'<section class="shop-campaign">'+smartPage()+'</section>':
        inventory.length?
          profitFilter+'<div class="order-search-source">'+commerceSearch(page,query,'Search products',Icon)+typeFilter+'</div>'+filters+
          `<div id="commerce-results"><p class="commerce-result-count" role="status">${resultCount(selection.length,'product')}</p>${
          tiles?'<div class="product-grid">'+tiles+'</div>':emptyState({icon:'Search',title:'No matching products',detail:'Try another name, product type or category.'},{Icon})}</div>`:
          emptyState({icon:'ShoppingBag',title:'Add your first product',detail:'Choose an offer, set your price, then share your shop link.'},{Icon}))+floatingAdd+'</section>';
  }
  function smartOfferHeader(offer,detail){
    return '<section class="smart-feature smart-offer-header"><div class="smart-offer-thumbnail">'+offerArt(offer,64)+'</div><div><h2>'+esc(offer.title)+'</h2><p>'+esc(detail)+'</p></div></section>';
  }
  function view(page, id) {
    const state = restoreEarn(read());
    const active=campaignFor(state);
    const offer = offerById(id);
    if (page==='earn-orders') return {title:role==='vendor'?'Demo vendor orders':'Shop orders',
      body:history.length?history.map(o=>{
        const first=o.lines[0];
        const remaining=o.lines.length-1;
        return row(esc(first?.title||'Order')+(remaining?' + '+remaining+' more':''),amount(o.totalKobo)+' · '+new Date(o.paid).toLocaleDateString('en-NG'),'earn-order:'+esc(o.id));
      }).join(''):'<p>No paid orders yet.</p>',
      actions:back('Refresh','earn-list:'+role)+back('Back',role==='vendor'?'earn-vendor':'earn-shop')};
    if (page === 'earn-error') return {title:'Could not finish',body:'<p role="alert">' + problem + '</p>',actions:back('Back','earn')};
    if (page === 'earn-link') return linkShareSheet(link,{Icon,Button});
    if (page === 'earn-vendor') return {title:'Vendor shop',body:'<h2>Studio House</h2><p>Demo vendor · Home and accessories</p>',
      actions:Button('Share shop','earn-vendor-link') + back('Orders','earn-list:vendor') + back('Back','earn')};
    if (page === 'earn-join') return {title:state.categories.length?'Manage categories':'Choose your categories',
      body:'<p>Select up to two categories to open Catalogue. Your selections appear first.</p><label class="activity-search"><input type="search" data-category-search aria-label="Search categories" placeholder="Search categories"></label>' + categories.map(name =>
        '<button class="option-row category-choice" data-action="earn-toggle:'+name+'" aria-pressed="'+pending.includes(name)+'"'+(!pending.includes(name)&&pending.length===2?' disabled':'')+'><span>'+name+'</span><span class="choice-mark" aria-hidden="true">'+Icon('CircleCheck')+'</span></button>').join(''),
      actions:'<small role="status" class="category-count sheet-action-detail">'+pending.length+' of 2 selected</small>'+Button(state.categories.length?'Save categories':'Continue','earn-save','primary','',!pending.length)};
    if (page === 'earn-shop') {
      const list = offers.filter(o => state.shop.includes(o.id));
      return {title:'My Shop', body:list.length ? list.map(o=>picturedRow(o,currency(state.prices[o.id]/100)+' · '+o.category,'earn-edit:'+o.id)).join('') : '<p>Add your first product from the catalogue.</p>',
        actions:Button('Browse','earn-catalogue') + Button('Share shop','earn-share','quiet') + back('Orders','earn-list:reseller') + back('Back','earn')};
    }
    if (page === 'earn-catalogue') {
      const preferred = offers.filter(o => state.categories.includes(o.category));
      const catalogueRows = items => items.map(o=>picturedRow(o,currency(o.supplyKobo/100)+' supply price · '+(hasProfitSharing(o)?'Smart Earn available':'Shop pricing'),'earn-detail:'+o.id)).join('');
      return {title:'Catalogue',body:'<p>Your categories</p>' + catalogueRows(preferred) + '<p>Other categories</p>' +
        catalogueRows(offers.filter(o => !state.categories.includes(o.category))), actions:back('Back','earn-shop')};
    }
    if(page==='earn-remove-review'&&offer){
      const active=campaignFor(state)?.offer===id;
      return confirmationSheet({title:'Remove from My Shop?',icon:'Trash2',message:offer.title+' will no longer appear on your shop link.',
        details:['Existing orders stay in your history.'+(active?' Your active Smart Earn campaign stays available until it ends.':'')],
        status:'<p class="field-error" id="earn-remove-error" role="status"></p>',
        actions:Button('Cancel','close','quiet')+Button('Remove product','earn-remove:'+id,'primary')},Icon);
    }
    if (page === 'earn-detail' && offer) {
      const saved = state.shop.includes(id);
      const draft=priceDraft?.id===id ? priceDraft : {raw:''};
      const checked=priceCheck(offer,draft.raw);
      const facts='<div class="earn-price-source"><span>'+esc(offer.category)+'</span><dl>'+Fact('Supply price',currency(offer.supplyKobo/100))+'</dl></div>';
      const remove=saved?back('Remove from my shop','earn-remove-review:'+id):'';
      const outside=!saved && !state.categories.includes(offer.category);
      const price=textInput({attrs:'id="earn-shop-price" maxlength="18" aria-describedby="earn-price-help earn-price-error"',value:draft.raw,inputmode:'decimal',placeholder:'0.00',invalid:!!checked.error});
      return {title:saved?'Edit shop price':'Set your shop price',subtitle:esc(offer.title),body:facts+(outside?'<p class="earn-price-context">Outside your preferred categories</p>':'')+
        '<div class="form-field earn-price-field"><label for="earn-shop-price">Your shop price (₦)</label>'+price+
        '<small id="earn-price-help">The price customers see in your shop. Your markup starts from '+MIN_MARKUP_PERCENT+'% ('+currency(minShopPrice(offer)/100)+').</small>'+
        '<small id="earn-price-error" class="field-error" role="status">'+esc(checked.error)+'</small></div>'+
        '<dl class="earn-price-summary" aria-live="polite">'+breakdownFacts(unitBreakdown(offer,checked.kobo))+'</dl>'+
        '<p class="small muted">Aksistant charges only when a sale completes. Delivery is separate.</p><p id="earn-save-status" role="status"></p>',
        actions:Button(saved?'Save price':'Add to my shop','earn-change:'+id,'primary','',checked.kobo===null)+remove};
    }
    if (page === 'earn-smart' || page === 'earn-product-campaign') {
      if (active) {
        const product = offerById(active.offer);
        if(!product)return {title:'Your campaign',body:'<p>This product is unavailable.</p>',actions:back('Back','close')};
        return campaignQuickSheet(product,{end:active.ends||active.start+week,paused:campaignRecord(active.id)?.status==='paused',estimate:currency(campaignSplit(product.smartEarn,1,0,active.feePercent??CAMPAIGN_FEE).resellerNetKobo/100),backAction:page==='earn-product-campaign'?'close':'earn'}, {Icon,Button});
      }
      const eligible = offers.filter(o => hasProfitSharing(o)&&state.shop.includes(o.id));
      return {title:'Smart Earn',body:eligible.length ? '<p>Choose a product to promote for seven days.</p>' + rows(eligible,'earn-review:') :
        '<p>No campaign offers in your categories yet. You can still add products to your shop.</p>',actions:Button('Browse','earn-catalogue') + back('Back','earn')};
    }
    if(page==='earn-updated-offer'&&offer?.version){
      const price=Math.max(state.prices[id]||0,minShopPrice(offer));
      return {title:'Review updated listing',body:'<h2>'+esc(offer.title)+'</h2><p>The vendor updated this listing. It is paused in your shop until you approve the current terms.</p><dl>'+Fact('Supply price',amount(offer.supplyKobo))+Fact('Your shop price',amount(price))+Fact('Profit sharing',hasProfitSharing(offer)?'Available':'Unavailable')+(hasProfitSharing(offer)?Fact('Smart Earn campaign price',currency(offer.price))+Fact('Shared profit per unit',amount(offer.smartEarn.marginKobo))+Fact('Starting share',offer.smartEarn.basePercent+'%'):'')+'</dl><p class="field-error" id="updated-offer-error" role="alert"></p>',actions:Button('Accept update','earn-accept-update:'+id+':'+offer.version)};
    }
    if(page==='earn-offer-intro'&&hasProfitSharing(offer)){
      const terms=offer.smartEarn;
      return {title:'Smart Earn offer',body:smartOfferHeader(offer,'Promote this product for seven days to help bring more buyers to your shop.')+'<dl>'+Fact('Campaign price in your shop',currency(offer.price))+Fact('Vendor profit available to share',currency(terms.marginKobo/100))+Fact('Your percentage of the profit',terms.basePercent+'%'+(terms.threshold>0&&terms.upperPercent>terms.basePercent?' – '+terms.upperPercent+'%':''))+'</dl>',actions:'<p class="small muted sheet-footer-note">Review your estimated earnings and fees before starting.</p>'+Button('Review offer','earn-confirm-offer:'+id,'primary')};
    }
    if ((page === 'earn-review' || page === 'earn-product-review') && hasProfitSharing(offer)) {
      const terms=offer.smartEarn;
      const fee=CAMPAIGN_FEE-selectedCredits;
      const split=campaignSplit(terms,1,0,fee);
      const usable=smartAccess?.feeCredits??smartAccess?.credits??0;
      const cap=Math.min(usable,MAX_CAMPAIGN_CREDITS);
      const tier=terms.threshold?`After ${terms.threshold} units, your share rises to ${terms.upperPercent}% of the shared profit on each additional unit. `:'';
      return {title:'Review campaign',body:smartOfferHeader(offer,'See what you could earn on a completed sale.')+'<dl>' + Fact('Sale price',currency(offer.price)) + Fact('Shared profit per unit',currency(terms.marginKobo/100)) +
        Fact('Your starting share ('+terms.basePercent+'%)',currency(split.grossKobo/100)) + '<div class="fact"><dt data-credit-fee-label>Aksistant fee ('+fee+'% of share)</dt><dd data-credit-fee>'+currency(split.cutKobo/100)+'</dd></div>' +
        '<div class="fact total"><dt>Net on a one unit sale</dt><dd data-credit-net>'+currency(split.resellerNetKobo/100)+'</dd></div>' + '</dl><p>'+tier+'This campaign runs for seven days.</p>'+
        `<div class="form-field"><label for="campaign-credits">Use credits</label>
        <select id="campaign-credits" ${cap?'':'disabled'}>${Array.from({length:cap+1},(_,n)=>`<option value="${n}">${n} ${n===1?'credit':'credits'}</option>`).join('')}</select>
        <small>${usable} available for fees. Each credit takes one point off the Aksistant fee, down to ${CAMPAIGN_FEE-MAX_CAMPAIGN_CREDITS}%. Welcome credits are for Studio.</small></div>
        <p class="field-error" id="campaign-error" role="status"></p>`,actions:Button('Start campaign','earn-start:' + id)};
    }
    if (!state.categories.length) return {title:'Earn',body:'<h2>Start your reseller shop</h2><p>Pick products for your shop, then share a link with your customers.</p>',actions:Button('Choose categories','earn-join')};
    return {title:'Earn',body:row('My Shop',state.shop.length + (state.shop.length === 1 ? ' product' : ' products'),'earn-shop','ShoppingBag') +
      row('Smart Earn',active ? 'View your active campaign' : 'Choose a weekly campaign','earn-smart','TrendingUp'),actions:back('Back','close')};
  }
  function updateCampaignCredits(input,id){
    const offer=offerById(id),panel=input.closest('.sheet');
    const count=Number(input.value);
    if(!offer?.smartEarn||!Number.isInteger(count)||count<0||count>Math.min(smartAccess?.feeCredits??smartAccess?.credits??0,MAX_CAMPAIGN_CREDITS))return;
    selectedCredits=count;
    const fee=CAMPAIGN_FEE-count,split=campaignSplit(offer.smartEarn,1,0,fee);
    panel.querySelector('[data-credit-fee-label]').textContent='Aksistant fee ('+fee+'% of share)';
    panel.querySelector('[data-credit-fee]').textContent=currency(split.cutKobo/100);
    panel.querySelector('[data-credit-net]').textContent=currency(split.resellerNetKobo/100);
    panel.querySelector('#campaign-error').textContent='';
  }
  function updatePrice(input) {
    if (!priceDraft || busy) return;
    priceDraft.raw=input.value;
    const offer=offerById(priceDraft.id);
    const checked=priceCheck(offer,input.value);
    const sheet=input.closest('.sheet');
    input.setAttribute('aria-invalid',String(!!checked.error));
    sheet.querySelector('#earn-price-error').textContent=checked.error;
    sheet.querySelector('#earn-save-status').textContent='';
    sheet.querySelector('.earn-price-summary').innerHTML=breakdownFacts(unitBreakdown(offer,checked.kobo));
    sheet.querySelector('[data-action^="earn-change:"]').disabled=checked.kobo===null;
  }
  async function act(action,id,open,report,control) {
    if (busy) return;
    const [acceptId,acceptedVersion]=action==='earn-accept-update'?id.split(':'):[];
    if(acceptId)id=acceptId;
    const state = restoreEarn(read());
    if(action==='earn-remove-review'&&state.shop.includes(id)){open(action,id);return;}
    if (['earn-detail','earn-edit'].includes(action) && offerById(id)) {
      const offer=offerById(id);
      priceDraft={id,raw:state.shop.includes(id)?String(state.prices[id]/100):String(minShopPrice(offer)/100)};
      open('earn-detail',id);
      return;
    }
    if (action === 'earn-join') pending = [...state.categories];
    if (action === 'earn-toggle') {
      if (pending.includes(id)) pending = pending.filter(name => name !== id);
      else if (categories.includes(id) && pending.length < 2) pending.push(id);
      const sheet=document.querySelector('[data-sheet-kind="earn-join"]');
      if (!sheet) return;
      for (const choice of sheet.querySelectorAll('.category-choice')) {
        const selected=pending.includes(choice.dataset.action.slice('earn-toggle:'.length));
        choice.setAttribute('aria-pressed',String(selected));
        choice.disabled=!selected && pending.length===2;
      }
      sheet.querySelector('.category-count').textContent=pending.length+' of 2 selected';
      sheet.querySelector('[data-action="earn-save"]').disabled=!pending.length;
      return;
    }
    const asyncActions=['earn-smart-check','earn-product-review','earn-review','earn-list','earn-campaign-link','earn-share','earn-copy','earn-change','earn-remove','earn-start'];
    const stopLoading=startButtonLoading((asyncActions.includes(action)||action==='earn-accept-update')?control:null);
    try {
      busy = true;
      if(action==='earn-smart-check'){
        await refreshSmartAccess();open('earn-smart-updated');return;
      }
      if(action==='earn-accept-update'&&state.shop.includes(id)){
        const current=offerById(id);
        if(!current?.version||!acceptedVersion)return;
        const next={...state,prices:{...state.prices,[id]:Math.max(state.prices[id]||0,minShopPrice(current))}};
        try{await publish(next,{acceptOffer:id,acceptVersion:acceptedVersion});}
        catch{const error=document.querySelector('#updated-offer-error');if(error)error.textContent='Could not accept these terms. Refresh and try again.';return;}
        write(next);await refreshSmartAccess();open('earn-price-saved');report(hasProfitSharing(current)?'Update accepted. Smart Earn is available for this product.':'Listing is available in your shop again.');return;
      }
      if(action==='earn-confirm-offer'){open('earn-review',id);return;}
      if(action==='earn-product-review'||action==='earn-review'){
        let status=await loadSmartAccess();
        if(campaignIsOpen(status.campaign)){
          if(status.campaign.product===id)open('earn-product-campaign',id);
          else report('End the current campaign before starting one for this product.');
          return;
        }
        if(!status.verified&&!status.testing)status=await loadSmartAccess('verify-sample');
        if(!status.enrolled)status=await loadSmartAccess('enrol');
        if(!status.items.includes(id)){report('This product is no longer eligible for Smart Earn.');return;}
        open('earn-offer-intro',id);return;
      }
      if (action==='earn-list') {
        await loadOrders(id);open('earn-orders',id);return;
      }
      if (action==='earn-campaign-link') {
        const {campaign:c}=await loadSmartAccess();
        if(!c||c.status!=='active'||(id&&id!==c.id)){report('This campaign link is unavailable.');return;}
        link=await publish(state);open('earn-link');return;
      }
      if (action === 'earn-share' || action === 'earn-vendor-link') {
        link = action === 'earn-share' ? await publish(state) : new URL('./shop.html?type=vendor&id=studio-house',import.meta.url).href;
        open('earn-link'); return;
      }
      if (action === 'earn-copy') { await navigator.clipboard.writeText(link); report('Shop link copied. Send it to a customer to start selling.'); return; }
      if (action === 'earn-save' && pending.length) { write({...state,categories:[...pending]}); open('earn-categories-saved'); return; }
      if (action === 'earn-change' && priceDraft?.id===id && offerById(id)) {
        const {kobo}=priceCheck(offerById(id),priceDraft.raw);
        if (kobo===null) return;
        const next={...state,shop:[...new Set([...state.shop,id])],prices:{...state.prices,[id]:kobo},...(state.skipped?{skipped:state.skipped.filter(key=>key!==id)}:{})};
        const input=document.querySelector('#earn-shop-price');
        const status=document.querySelector('#earn-save-status');
        if (input) input.readOnly=true;
        if (status) status.textContent='Saving to your shop…';
        try { await publish(next,state.shop.includes(id)?{}:{creditActivity:'add-product'}); }
        catch {
          if (input) input.readOnly=false;
          if (status) status.textContent='Could not save the price. Check your connection and try again.';
          return;
        }
        write(next);
        report('Product saved to My Shop.'); open('earn-price-saved'); return;
      }
      if (action === 'earn-remove' && state.shop.includes(id)) {
        const prices={...state.prices};
        delete prices[id];
        const next={...state,shop:state.shop.filter(key=>key!==id),prices,...(state.markup&&offerById(id)?.vendorId===state.markup.vendor?{skipped:[...new Set([...(state.skipped||[]),id])]}:{})};
        await publish(next);
        write(next);
        open('earn-shop'); return;
      }
      if (action === 'earn-start') {
        const current={...state,campaign:campaignFor(state)};
        if (startCampaign(current,id,now())!==current) {
          const c=await registerCampaign(id,selectedCredits);write({...state,campaign:{offer:c.product,start:c.started}});
        }
        open('earn-campaign-started'); return;
      }
    } catch(error) {
      if(action==='earn-review'||action==='earn-product-review'){report(error.message||'Could not load the Smart Earn offer.');return;}
      if(action==='earn-start'||action==='earn-remove'){
        const message=document.querySelector(action==='earn-start'?'#campaign-error':'#earn-remove-error');
        if(message)message.textContent=action==='earn-start'?error.message:'Could not remove the product. Try again.';
        return;
      }
      if (action === 'earn-copy') { document.querySelector('input[type="url"]')?.select(); report('Select and copy the shop link.'); return; }
      problem = 'Your change could not be saved. Check the connection and try again.';
      open('earn-error'); return;
    } finally { busy = false;stopLoading(); }
    open(action,id);
  }
  return {resellOwn,syncOwnProducts,markupFor:()=>restoreEarn(read()).markup||null,shareUrl:()=>link,prepareOrderLink:()=>publish(restoreEarn(read())),savedShopOffers:()=>{const state=restoreEarn(read());return state.shop.flatMap(id=>{const offer=offerById(id);return offer?[{...offer,shopPrice:state.prices[id]/100}]:[];});},creditBalance:()=>smartAccess?.credits??null,setCampaignTab:tab=>{campaignTab=tab;},view,act,updatePrice,workspace,loadOrders,readOrders,useOrderHistory,metrics,updateCampaignCredits,grantWelcome:()=>loadSmartAccess('welcome-credits'),rewardRecord:()=>smartAccess?.daily??null,unlockDaily:day=>loadSmartAccess('daily-unlock',{day}),claimDaily:day=>loadSmartAccess('daily-credit',day?{day}:{}),resetCampaignCredits:()=>{selectedCredits=0;},analyticsPage,orderPage,orderSheet,updateOrderStatus,vendorPreview,refreshSmartAccess,
    recordSampleVerification:()=>loadSmartAccess('verify-sample'),campaignPage,campaignRecord,manageCampaign,currentCampaignId:()=>smartAccess?.campaign?.id,
    campaignSheet:(id,command)=>campaignManageSheet(campaignRecord(id),command,{Button,Icon}),
    showStudioFile,updateStudioField,makeStudioVideo,copyStudioCaption,previewSavedVideo};
}
