import {categories, offers, offerById, hasProfitSharing, currency, readShopPrice, validShopPrice, restoreShopItems, campaignSplit} from './shop-pricing.mjs';
import {escapeHTML as esc, textInput, pillTabs,pageHeader,commerceSearch,secondaryOptions,resultCount} from './ui-components.mjs';
import {productTile} from './commerce-view.mjs';
import {orderTime as paidAt,orderPhoto,trackingTimeline,orderStatusBadge} from './order-view.mjs';
import {orderStatusLabels,orderStatus,fulfillmentChoices,returnLabels} from './order-status.mjs';
import {day} from './model.mjs';

export {categories, offers} from './shop-pricing.mjs';
export const storageKey = 'kamso-reseller-demo-v1';
const week = 7 * 24 * 60 * 60 * 1000;
export const earnPeriods=[['all','All time'],['today','Today'],['7d','Last 7 days'],['1m','Past month'],['3m','Last 3 months'],['6m','Last 6 months'],['1y','Last 12 months']];
export function earnPeriodStart(period,end) {
  if(period==='today')return end;
  if(period==='all')return '';
  const date=new Date(end+'T12:00:00Z');
  if(period==='7d')date.setUTCDate(date.getUTCDate()-6);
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
const orderGroup=order=>['delivered','cancelled'].includes(orderStatus(order))?orderStatus(order):'open';
const lagosDate=new Intl.DateTimeFormat('en-CA',{dateStyle:'short',timeZone:'Africa/Lagos'});
const matchesQuery=(query,...values)=>values.some(value=>String(value??'').toLowerCase().includes(query.trim().toLowerCase()));
export function restoreEarn(raw) {
  let data;
  try { data = JSON.parse(raw); } catch { data = null; }
  const chosen = categories.filter(name => Array.isArray(data?.categories) && data.categories.includes(name)).slice(0, 2);
  const {items:shop, prices} = restoreShopItems({items:data?.shop, prices:data?.prices});
  const campaign = data?.campaign;
  const valid = hasProfitSharing(offerById(campaign?.offer)) && Number.isSafeInteger(campaign?.start) && campaign.start > 0 && campaign.start < 8e15;
  return {categories:chosen, shop, prices, campaign: valid ? {offer:campaign.offer, start:campaign.start} : null};
}
export const activeCampaign = (state, now) => state.campaign && now < state.campaign.start + week ? state.campaign : null;
export function startCampaign(state, id, now) {
  const offer = offerById(id);
  if (!hasProfitSharing(offer) || !state.shop.includes(id) || activeCampaign(state, now)) return state;
  return {...state, campaign:{offer:id, start:now}};
}

export function createEarn({Button, Fact, Icon, IB, read, write, name, now = Date.now}) {
  let pending = [];
  let busy = false;
  let problem = '';
  let link = '';
  let history = [], resellerHistory=[], role = 'reseller';
  let priceDraft = null;
  let smartAccess=null,smartStep='',smartError='';
  async function loadSmartAccess(action) {
    const response=await fetch('./api/smart-earn',action?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action})}:undefined);
    if(!response.ok)throw Error('Smart Earn status unavailable');
    smartAccess=await response.json();
    return smartAccess;
  }
  async function refreshSmartAccess(){
    smartError='';
    try {await loadSmartAccess();}
    catch {smartError='Could not check Smart Earn access.';}
  }
  function campaignFor(state){
    if(!smartAccess)return activeCampaign(state,now());
    const campaign=smartAccess.campaign;
    return campaign?.ends>now()?{offer:campaign.product,start:campaign.started}:null;
  }
  const priceCheck = (offer, raw) => {
    const kobo=readShopPrice(raw);
    if (!raw.trim()) return {kobo:null, error:''};
    if (kobo===null) return {kobo:null, error:'Enter a price with up to two decimal places.'};
    if (!validShopPrice(offer,kobo)) return {kobo:null, error:'Enter at least '+currency(offer.supplyKobo/100)+'.'};
    return {kobo, error:''};
  };
  async function registerCampaign(product) {
    const response=await fetch('./api/campaign',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({product})});
    if (!response.ok) throw Error('Campaign unavailable');
    const campaign=await response.json();
    if(smartAccess)smartAccess={...smartAccess,campaign};
    return campaign;
  }
  async function publish({shop, prices}) {
    const response = await fetch('./api/shop',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:shop,prices,name:name()})});
    if (!response.ok) throw Error('Shop update failed');
    const published = await response.json();
    return new URL('./shop.html?type=reseller&id=' + encodeURIComponent(published.id),import.meta.url).href;
  }
  async function readOrders(role) {
    const response=await fetch('./api/orders?role='+role);
    if(!response.ok)throw Error('Orders unavailable');
    return response.json();
  }
  async function loadOrders(requestedRole,statsOnly=false,accept=()=>true) {
    const requested=requestedRole==='vendor'?'vendor':'reseller';
    const entries=await readOrders(requested);
    if(!accept())return;
    if(requested==='reseller')resellerHistory=entries;
    if(!statsOnly)role=requested;
    if(role===requested)history=entries;
  }
  async function vendorPreview(name){
    const response=await fetch('./api/vendor-preview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name})});
    if(!response.ok)throw Error('Preview link unavailable');
    const {id}=await response.json();
    link=new URL('./shop.html?'+new URLSearchParams({type:'vendor',id}),import.meta.url).href;
  }
  async function updateOrderStatus(id,status,location){
    const response=await fetch('./api/fulfillment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'update',id,status,location})});
    if(!response.ok){const body=await response.json();throw Error(body.error||'Could not update delivery status.');}
    await loadOrders('vendor');
  }
  const row = (title, detail, action, icon = 'ChevronRight', pressed, photo='') =>
    '<button class="option-row" data-action="' + action + '"' +
    (pressed === undefined ? '' : ' aria-pressed="' + pressed + '"') + '>' +
    (photo?'<span class="earn-offer"><img src="./assets/products/'+photo+'.jpg" width="46" height="46" alt=""><span>':'<span>')+
    title + '<small>' + detail + '</small></span>' + (photo?'</span>':'') + Icon(icon) + '</button>';
  const picturedRow = (offer, detail, action) => row(offer.title,detail,action,'ChevronRight',undefined,offer.id);
  const rows = (items, prefix) => items.map(item => picturedRow(item, currency(item.price) + ' · ' + item.category, prefix + item.id)).join('');
  const back = (label, destination) => Button(label, destination, 'quiet');
  const heading=(title,back='dock:wallet',right='')=>pageHeader({title,back,backLabel:'Back',right,className:'commerce-heading',primary:back===''},{IB});
  const amount=kobo=>currency(kobo/100);
  function orderSheet(kind,id){
    const order=history.find(entry=>entry.id===id);
    if(!order)return {title:'Order unavailable',body:'<p>Return to your orders and try again.</p>',actions:''};
    if(kind==='order-track')return {title:'Track order',body:trackingTimeline(order,Icon),actions:''};
    const choices=role==='vendor'?fulfillmentChoices[orderStatus(order)]||[]:[];
    return {title:'Update status',body:`<form id="order-status-form">
      <div class="form-field"><label for="order-new-status">Delivery status</label><select id="order-new-status" name="status" required>${choices.map(status=>`<option value="${status}">${orderStatusLabels[status]}</option>`).join('')}</select></div>
      <div class="form-field"><label for="order-location">Location (optional)</label><input id="order-location" name="location" maxlength="80" placeholder="e.g. Ikeja, Lagos"></div>
      <p class="field-error" role="alert" id="order-status-error"></p></form>`,
      actions:'<button class="button primary" type="submit" form="order-status-form">Save update</button>'};
  }
  function orderPage(id) {
    const order=history.find(entry=>entry.id===id);
    const header=heading('Order details','order-list');
    if (!order) return '<section class="commerce-page">'+header+'<p role="status">Order unavailable. Go back to your orders.</p></section>';
    const status=orderStatus(order);
    const lines=order.lines.map(line=>`<li><span class="order-line-photo">${orderPhoto(line,Icon)}</span><div><strong>${esc(line.title)}</strong><small>${esc(line.quantity)} × ${amount(line.unitKobo)}</small></div>
      <strong>${amount(line.quantity*line.unitKobo)}</strong></li>`).join('');
    const split=order.split;
    const earnings=!split?'':role==='vendor'?Fact('Vendor amount incl. delivery',amount(split.vendorKobo)):
      Fact(order.channel==='reseller'?'Gross shop earnings':'Gross commission',amount(split.grossKobo))+
      (Number.isInteger(split.cutKobo)?Fact('Kamso cut',amount(split.cutKobo)):'')+
      (Number.isInteger(split.saleFeeKobo)?Fact('Reseller sale fee',amount(split.saleFeeKobo)):'')+
      Fact('Pending earnings',amount(split.resellerNetKobo),true);
    return `<section class="commerce-page commerce-item-page order-detail-page">${header}
      <div class="order-detail-scroll"><div class="order-card order-status"><span class="order-status-icon" aria-hidden="true">${Icon('ReceiptText')}</span><div>
      <h2>Paid order</h2><p>${paidAt(order.paid)}</p></div>${orderStatusBadge(status)}</div>
      <section class="order-card"><h2>Items</h2><ul class="order-lines">${lines}</ul></section>
      <section class="order-card"><h2>Buyer payment</h2><dl>
      ${Fact('Payment method',order.paymentMethod||'Not recorded')}
      ${Fact('Items subtotal',amount(order.totalKobo-order.deliveryKobo))}
      ${Fact('Delivery',amount(order.deliveryKobo))}
      ${Fact('Total paid',amount(order.totalKobo),true)}</dl></section>
      ${earnings?`<section class="order-card"><h2>${role==='vendor'?'Sale proceeds':'Your earnings'}</h2><dl>${earnings}</dl></section>`:''}
      <section class="order-card"><h2>Buyer details</h2><dl>${Fact('Name',order.buyer?.name||'Not provided')}
      ${role==='vendor'&&order.buyer?.address?Fact('Delivery address',order.buyer.address):''}</dl></section>
      ${role==='vendor'&&order.returnRequest?`<section class="order-card"><h2>Return requested</h2><dl>
      ${Fact('Reason',returnLabels[order.returnRequest.reason]||'Other issue')}${Fact('Requested',paidAt(order.returnRequest.at))}
      ${order.returnRequest.note?Fact('Buyer note',order.returnRequest.note):''}</dl></section>`:''}
      <section class="order-card"><h2>Order information</h2><dl>
      ${Fact('Vendor',order.vendor)}${Fact('Source',order.channel==='campaign'?'Smart Earn campaign':order.channel==='reseller'?'Reseller shop':order.channel==='vendor'?'Vendor link':'Not recorded')}
      ${order.reseller?.name?Fact('Reseller',order.reseller.name):''}${Fact('Return window ends',paidAt(order.returnUntil))}${Fact('Order reference',order.id)}</dl></section></div>
      <footer class="floating-action-bar order-floating-actions"><div class="action-bar-buttons">${Button('Track order','order-track',role==='vendor'&&fulfillmentChoices[status]?'quiet':'primary','ArrowRight')}
      ${role==='vendor'&&fulfillmentChoices[status]?Button('Update status','order-update','primary'):''}</div></footer>
      </section>`;
  }
  function metrics(id, days, period='all') {
    const threshold=days?now()-days*86400000:0;
    const end=day(now());
    const start=earnPeriodStart(period,end);
    const orders=resellerHistory.filter(order=>{
      if(order.paid<threshold)return false;
      const date=period==='all'?'':day(order.paid);
      return period==='all'||date>=start&&date<=end;
    });
    const matching=orders.filter(o=>!id||o.lines.some(line=>line.id===id));
    return {
      orders:matching.length,
      units:matching.reduce((sum,o)=>sum+o.lines.reduce((n,line)=>n+(!id||line.id===id?line.quantity:0),0),0),
      sales:matching.reduce((sum,order)=>sum+order.lines.reduce((total,line)=>total+(!id||line.id===id?line.unitKobo*line.quantity:0),0),0)
    };
  }
  function dateControls(scope,periods,start,end){
    const formatDate=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'});
    const format=value=>formatDate.format(new Date(value+'T00:00:00Z'));
    const label=start&&end?(start===end?format(start):format(start)+' to '+format(end)):start?'From '+format(start):end?'Through '+format(end):'';
    return `<div class="order-date-tools">${periods}${IB('Filter by date range','date-filter:'+scope,'Calendar')}</div>
      ${label?`<button type="button" class="button quiet order-date-chip" data-action="date-filter-clear:${scope}" aria-label="Clear date range, ${label}">${label}${Icon('X')}</button>`:''}`;
  }
  function analyticsPage(status,{period,start,end}){
    const title=heading('Sales analytics');
    const periods=secondaryOptions([['7','7 days'],['30','30 days'],['all','All time']],period,'analytics-period','Sales period');
    if(status!=='ready')return `<section class="commerce-page">${title}<p role="status">${status==='error'?'Could not load sales.':'Loading sales…'}</p>
      ${status==='error'?Button('Try again','earn-sales'):''}</section>`;
    const threshold=period==='custom'?start:period==='all'?'':day(new Date(now()-(Number(period)-1)*86400000).toISOString());
    const orders=resellerHistory.filter(order=>{
      const date=day(new Date(order.paid).toISOString());
      return (!threshold||date>=threshold)&&(!end||date<=end);
    });
    let sales=0,units=0;
    const products=new Map();
    for(const order of orders){
      for(const line of order.lines){
        units+=line.quantity;
        sales+=line.unitKobo*line.quantity;
        const product=products.get(line.id)||{...line,units:0,sales:0};
        product.units+=line.quantity;
        product.sales+=line.unitKobo*line.quantity;
        products.set(line.id,product);
      }
    }
    const ranked=[...products.values()].sort((a,b)=>b.sales-a.sales);
    const max=ranked[0]?.sales||1;
    return `<section class="commerce-page sales-analytics">${title}${dateControls('sales',periods,start,end)}
      <section class="order-card sales-hero"><h2>Product sales</h2><strong>${amount(sales)}</strong>
      <p>Item revenue from paid orders, before fees and excluding delivery.</p></section>
      <div class="sales-kpis"><div class="order-card"><strong>${orders.length}</strong><p>Orders</p></div><div class="order-card"><strong>${units}</strong><p>Units sold</p></div></div>
      <section class="order-card"><h2>Sales by product</h2>${ranked.length?`<ul class="sales-products">${ranked.map(product=>
        `<li><span class="order-line-photo">${orderPhoto(product,Icon)}</span><div><strong>${esc(product.title)}</strong><small>${product.units} sold</small>
        <span class="sales-bar" aria-hidden="true"><i style="width:${product.sales/max*100}%"></i></span></div><strong>${amount(product.sales)}</strong></li>`).join('')}</ul>`:
        '<p>No paid sales in this period.</p>'}</section></section>`;
  }
  function smartPage() {
    const alert=smartError?`<p class="field-error" role="alert">${esc(smartError)}</p>`:'';
    const feature=(icon,title,text,actions='')=>`<div class="smart-feature">
      <span class="earn-banner-mark" aria-hidden="true">${Icon(icon)}</span><h2>${title}</h2><p>${text}</p>${alert}
      <div class="smart-feature-actions">${actions}</div></div>`;
    if (!smartAccess) return smartError?feature('CircleAlert','Smart Earn is unavailable','Check your connection and try again.',Button('Try again','earn-smart-check')):
      '<p class="muted" role="status">Checking Smart Earn access…</p>';
    if (smartAccess.campaign?.ends>now()) {
      const active=view('earn-product-campaign');
      return `<div class="commerce-empty"><h2>${active.title}</h2>${active.body}${Button('Share campaign','earn-campaign-link')}</div>`;
    }
    if (smartStep==='verify') return feature('ShieldCheck','Verify your identity','Complete the sample identity check to continue Smart Earn enrolment.',
      Button('Verify identity','earn-smart-verify'));
    if (!smartAccess.enrolled) return feature('TrendingUp','Earn a share of each eligible sale',
      'Choose a profit sharing product from My shop and promote it for seven days. Review your share and fees before you start.',
      Button('Enrol in Smart Earn','earn-smart-enrol'));
    return smartAccess.items.length?feature('TrendingUp','Start a campaign','Choose one eligible product from My shop. Review its campaign terms before starting.')+
      '<div class="commerce-orders">'+rows(smartAccess.items.map(offerById).filter(Boolean),'earn-review:')+'</div>':
      feature('ShoppingBag','Add a profit sharing product','Add an eligible offer to My shop, then return here to start your campaign.',Button('Browse catalogue','earn-profit-catalogue'));
  }
  function ordersWorkspace(loading,{query='',group='all',period='all',start='',end=''}={}) {
    const pending=loading==='loading';
    const refresh=`<button type="button" class="icon-button orders-refresh" data-action="orders-refresh" aria-label="Refresh orders" aria-disabled="${pending}">${Icon('RotateCcw')}</button>`;
    const header=heading('Orders','',refresh);
    const entries=history.filter(order=>{
      const date=lagosDate.format(order.paid);
      return period==='today'?date===lagosDate.format(now()):(!start||date>=start)&&(!end||date<=end);
    });
    const counts={all:entries.length,open:0,delivered:0,cancelled:0};
    for(const order of entries)counts[orderGroup(order)]++;
    const groups=[['all','All'],['open','Open'],['delivered','Delivered'],['cancelled','Cancelled']];
    const search=query.trim().replace(/^#/,'');
    const rows=entries.filter(order=>(group==='all'||orderGroup(order)===group)&&matchesQuery(search,order.id,order.vendor,...order.lines.map(line=>line.title)));
    const periods=secondaryOptions([['all','All time'],['today','Today']],period,'order-period','Order date','order-period');
    const controls=`<div class="order-list-tools"${pending?' inert':''}>${dateControls('orders',periods,start,end)}
      <div class="order-counts" role="group" aria-label="Order status">${groups.map(([id,label])=>
      `<button type="button" data-action="order-group:${id}" aria-pressed="${group===id}"><strong>${counts[id]}</strong><span>${label}</span></button>`).join('')}</div>
      ${commerceSearch('orders',query,'Search order ID or product',Icon)}</div>`;
    const list=rows.map(order=>{
      const status=orderStatus(order),first=order.lines[0],more=order.lines.length-1;
      const thumbnail=order.lines.find(line=>offerById(line.id));
      const quantity=order.lines.reduce((total,line)=>total+line.quantity,0);
      const initials=(order.reseller?.name||order.vendor||'Kamso').trim().split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase();
      return `<button type="button" class="order-index-row" data-action="earn-order:${esc(order.id)}">
        <span class="order-thumbnail"><span class="order-line-photo" aria-hidden="true">${thumbnail?orderPhoto(thumbnail,Icon):esc(initials||'K')}</span>
        ${quantity>1?`<small class="order-quantity"><span aria-hidden="true">${quantity}</span><span class="sr-only">${quantity} items</span></small>`:''}</span>
        <span class="order-index-main"><strong>${esc(first?.title||'Order')}${more?' + '+more+' more':''}</strong>
        <small title="${esc(order.id)}">#${esc(order.id.length>12?order.id.slice(0,8):order.id)} · ${esc(paidAt(order.paid))}</small></span>
        <span class="order-index-end"><strong>${amount(order.totalKobo)}</strong>${orderStatusBadge(status)}</span>${Icon('ChevronRight')}</button>`;
    }).join('');
    const skeleton=`<p class="sr-only" role="status">Loading orders</p><div class="order-skeleton" aria-hidden="true">${[1,2].map(()=>'<div><span class="skeleton-line"></span><span class="skeleton-line"></span><span class="skeleton-line"></span></div>').join('')}</div>`;
    const content=controls+(pending?skeleton:loading==='error'?'<p role="alert">Could not load orders. Refresh to try again.</p>':
      `<div id="commerce-results"><p class="commerce-result-count" role="status">${resultCount(rows.length,'order')}</p>
      ${list||`<div class="commerce-empty"><h2>${history.length?'No matching orders':'No orders yet'}</h2>
      <p>${history.length?'Try another status, date or search.':'Paid shop orders will appear here.'}</p></div>`}</div>`);
    return '<section class="commerce-page">'+header+'<div class="commerce-orders">'+content+'</div></section>';
  }
  function workspace(page, tab, loading='', item=null, salesState='', filter='all', profitOnly=false, browse={}) {
    const state=restoreEarn(read());
    if (page==='orders') return ordersWorkspace(loading,browse);
    if (page==='shop'&&!state.categories.length) return '<section class="commerce-page">'+heading('Shop','',IB('Switch role','earn-role-picker','Users'))+
      '<div class="commerce-empty">'+Icon('ShoppingBag')+'<h2>Set up your shop</h2><p>Choose up to two categories to start browsing offers.</p>'+Button('Choose categories','earn-join')+'</div></section>';
    if (item) {
      const offer=offerById(item);
      const [name,...variant]=offer.title.split(' · ');
      const image='./assets/products/'+offer.id+'.jpg';
      const saved=state.shop.includes(item);
      const campaign=campaignFor(state);
      const eligible=hasProfitSharing(offer);
      const campaignAction=campaign&&eligible&&saved?Button('View campaign','earn-product-campaign','quiet'):
        eligible&&saved?Button('Smart Earn','earn-product-review:'+item,'quiet'):'';
      const campaignNote=campaign&&eligible?(campaign.offer===item?'This product is in your active Smart Earn campaign.':'Another product is in your active Smart Earn campaign.'):
        eligible?(saved?'Promote this product in a 7 day Smart Earn campaign.':'Add this product to My shop to use it for Smart Earn.'):'Smart Earn is unavailable for this product.';
      const priceAction=Button(saved?'Edit price':'Add to shop',(saved?'earn-edit:':'earn-detail:')+item,'primary');
      const stats=salesState==='ready'?'<dl class="earn-item-stats">'+Fact('Units sold in 14 days',metrics(item,14).units)+Fact('All units sold',metrics(item).units)+'</dl>':
        '<p class="small muted">'+(salesState==='error'?'Shop sales are unavailable.':'Loading shop sales…')+'</p>';
      return '<section class="commerce-page commerce-item-page">'+heading('Product details','earn-item-back')+
        `<div class="commerce-item-scroll"><div class="product-photo product-detail-photo" style="--product-image:url('${image}')">
        <img src="${image}" alt="" width="640" height="640">
        <div class="product-detail-caption"><h2>${esc(name)}</h2>${variant.length?`<p>${esc(variant.join(' · '))}</p>`:''}</div></div><dl>`+Fact('Supply price',currency(offer.supplyKobo/100))+
        (saved?Fact('Your shop price',currency(state.prices[item]/100)):'')+'</dl>'+
        '<h2>Your shop sales</h2>'+stats +
        '</div>'+
        `<footer class="floating-action-bar product-detail-actions">
          <p class="action-bar-detail">${campaignNote}</p><div class="action-bar-buttons">${campaignAction}${priceAction}</div>
        </footer></section>`;
    }
    const catalogue=page==='catalogue';
    const campaigns=!catalogue&&tab==='smart';
    const tabs=catalogue?'':pillTabs([['shop','My shop'],['smart','Smart Earn']],tab,'earn-tab','Shop sections','shop-tabs');
    const floatingAdd=!catalogue&&!campaigns?`<div class="shop-catalogue-action">${Button('Add from catalogue','earn-open-catalogue','primary','Plus')}</div>`:'';
    const inventory=catalogue?(profitOnly?offers.filter(hasProfitSharing):offers):offers.filter(offer=>state.shop.includes(offer.id));
    const groups=categories.filter(category=>inventory.some(offer=>offer.category===category));
    const selected=groups.includes(filter)?filter:'all';
    const filters=groups.length?secondaryOptions([['all','All'],...groups.map(category=>[category,category])],selected,'earn-filter','Filter by category','category-filters'):'';
    const query=browse.query||'';
    const selection=inventory.filter(offer=>(selected==='all'||offer.category===selected)&&matchesQuery(query,offer.title,offer.category));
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
    return '<section class="commerce-page'+(floatingAdd?' shop-with-action':'')+'">'+heading(catalogue?'Catalogue':'Shop',catalogue?'earn-catalogue-back':'',catalogue?'':IB('Switch role','earn-role-picker','Users')+(tab==='shop'&&state.shop.length?IB('Share shop','earn-share','Share2'):''))+tabs+
      (campaigns?'<section class="shop-campaign">'+smartPage()+'</section>':
        inventory.length?
          profitFilter+commerceSearch(page,query,'Search products',Icon)+filters+
          `<div id="commerce-results"><p class="commerce-result-count" role="status">${resultCount(selection.length,'product')}</p>${
          tiles?'<div class="product-grid">'+tiles+'</div>':'<div class="commerce-empty"><h2>No matching products</h2><p>Try another name or category.</p></div>'}</div>`:
          '<div class="commerce-empty">'+Icon('ShoppingBag')+'<h2>Add your first product</h2><p>Choose an offer and set your shop price.</p></div>')+floatingAdd+'</section>';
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
    if (page === 'earn-link') return {title:'Share shop',body:'<label class="service-group">Shop link<input readonly type="url" value="' + link + '" onfocus="this.select()"></label>',
      actions:Button('Copy link','earn-copy') + '<a class="button quiet" href="' + link + '" target="_blank" rel="noopener">Open shop</a>'};
    if (page === 'earn-vendor') return {title:'Vendor shop',body:'<h2>Studio House</h2><p>Demo vendor · Home and accessories</p>',
      actions:Button('Share shop','earn-vendor-link') + back('Orders','earn-list:vendor') + back('Back','earn')};
    if (page === 'earn-join') return {title:'Choose your categories',
      body:'<p>Choose up to two categories for your shop.</p>' + categories.map(name =>
        '<button class="option-row category-choice" data-action="earn-toggle:'+name+'" aria-pressed="'+pending.includes(name)+'"><span>'+name+'</span><span class="choice-mark" aria-hidden="true">'+Icon('CircleCheck')+'</span></button>').join('')+'<small role="status" class="category-count">'+pending.length+' of 2 selected</small>',
      actions:Button('Continue', 'earn-save', 'neutral', '', !pending.length)};
    if (page === 'earn-shop') {
      const list = offers.filter(o => state.shop.includes(o.id));
      return {title:'My shop', body:list.length ? list.map(o=>picturedRow(o,currency(state.prices[o.id]/100)+' · '+o.category,'earn-edit:'+o.id)).join('') : '<p>Add your first product from the catalogue.</p>',
        actions:Button('Browse','earn-catalogue') + Button('Share shop','earn-share','quiet') + back('Orders','earn-list:reseller') + back('Back','earn')};
    }
    if (page === 'earn-catalogue') {
      const preferred = offers.filter(o => state.categories.includes(o.category));
      const catalogueRows = items => items.map(o=>picturedRow(o,currency(o.supplyKobo/100)+' supply price · '+(hasProfitSharing(o)?'Smart Earn available':'Shop pricing'),'earn-detail:'+o.id)).join('');
      return {title:'Catalogue',body:'<p>Your categories</p>' + catalogueRows(preferred) + '<p>Other categories</p>' +
        catalogueRows(offers.filter(o => !state.categories.includes(o.category))), actions:back('Back','earn-shop')};
    }
    if (page === 'earn-detail' && offer) {
      const saved = state.shop.includes(id);
      const draft=priceDraft?.id===id ? priceDraft : {raw:''};
      const checked=priceCheck(offer,draft.raw);
      const facts='<dl>'+Fact('Category',offer.category)+Fact('Vendor supply price',currency(offer.supplyKobo/100))+'</dl>';
      const remove=saved?back('Remove','earn-remove:'+id):'';
      const outside=!saved && !state.categories.includes(offer.category);
      const price=textInput({attrs:'id="earn-shop-price" maxlength="18" aria-describedby="earn-price-help earn-price-error"',value:draft.raw,inputmode:'decimal',placeholder:'0.00',invalid:!!checked.error});
      return {title:offer.title,body:facts+(outside?'<p>This offer is outside your selected categories. Continue to add it to your shop.</p>':'')+
        '<div class="form-field earn-price-field"><label for="earn-shop-price">Your shop price (₦)</label>'+price+
        '<small id="earn-price-help">Customers pay this item price on your shop link. Delivery is separate.</small>'+
        '<small id="earn-price-error" class="field-error" role="status">'+esc(checked.error)+'</small></div>'+
        '<dl class="earn-price-summary" aria-live="polite">'+Fact('Gross earnings per unit',checked.kobo===null?'Enter a price':currency((checked.kobo-offer.supplyKobo)/100),true)+'</dl>'+
        '<p class="small muted">Before any applicable fees.</p><p id="earn-save-status" role="status"></p>',
        actions:Button(saved?'Save price':'Add to shop','earn-change:'+id,'primary','',checked.kobo===null)+remove};
    }
    if (page === 'earn-smart' || page === 'earn-product-campaign') {
      if (active) {
        const product = offerById(active.offer);
        return {title:'Your campaign',body:'<h2>' + product.title + '</h2><dl>' + Fact('Ends',new Date(active.start + week).toLocaleString('en-NG')) +
          Fact('Net on a one unit base sale',currency(campaignSplit(product.smartEarn,1).resellerNetKobo/100)) + '</dl><p>Your pick stays active for seven days. You can choose again when it ends.</p>',actions:Button('Share campaign','earn-campaign-link')+back('Back',page==='earn-product-campaign'?'close':'earn')};
      }
      const eligible = offers.filter(o => hasProfitSharing(o)&&state.shop.includes(o.id));
      return {title:'Smart Earn',body:eligible.length ? '<p>Choose a product to promote for seven days.</p>' + rows(eligible,'earn-review:') :
        '<p>No campaign offers in your categories yet. You can still add products to your shop.</p>',actions:Button('Browse','earn-catalogue') + back('Back','earn')};
    }
    if ((page === 'earn-review' || page === 'earn-product-review') && hasProfitSharing(offer)) {
      const terms=offer.smartEarn;
      const split=campaignSplit(terms,1);
      const tier=terms.threshold?`After ${terms.threshold} units, your share rises to ${terms.upperPercent}% of the shared profit on each additional unit. `:'';
      return {title:'Review campaign',body:'<h2>' + offer.title + '</h2><dl>' + Fact('Sale price',currency(offer.price)) + Fact('Shared profit per unit',currency(terms.marginKobo/100)) +
        Fact('Your starting share ('+terms.basePercent+'%)',currency(split.grossKobo/100)) + Fact('Kamso fee (25% of share)',currency(split.cutKobo/100)) +
        Fact('Sale fee per completed order',currency(split.saleFeeKobo/100)) + Fact('Net on a one unit sale',currency(split.resellerNetKobo/100),true) + '</dl><p>'+tier+'The sale fee applies once per completed order. This demo campaign runs for seven days from now.</p>',actions:Button('Start campaign','earn-start:' + id)};
    }
    if (!state.categories.length) return {title:'Earn',body:'<h2>Start your reseller shop</h2><p>Pick products for your shop, then share a link with your customers.</p>',actions:Button('Choose categories','earn-join')};
    return {title:'Earn',body:row('My shop',state.shop.length + (state.shop.length === 1 ? ' product' : ' products'),'earn-shop','ShoppingBag') +
      row('Smart Earn',active ? 'View your active campaign' : 'Choose a weekly campaign','earn-smart','TrendingUp'),actions:back('Back','close')};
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
    sheet.querySelector('.earn-price-summary dd').textContent=checked.kobo===null?'Enter a price':currency((checked.kobo-offer.supplyKobo)/100);
    sheet.querySelector('[data-action^="earn-change:"]').disabled=checked.kobo===null;
  }
  async function act(action,id,open,report) {
    if (busy) return;
    const state = restoreEarn(read());
    if (['earn-detail','earn-edit'].includes(action) && offerById(id)) {
      const offer=offerById(id);
      priceDraft={id,raw:state.shop.includes(id)?String(state.prices[id]/100):String(offer.supplyKobo/100)};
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
    try {
      busy = true;
      if(['earn-smart-check','earn-smart-enrol','earn-smart-verify'].includes(action)){
        smartError='';
        try {
          if(action==='earn-smart-check')await loadSmartAccess();
          else if(action==='earn-smart-enrol'){
            const status=await loadSmartAccess();
            if(status.verified)await loadSmartAccess('enrol');
            else smartStep='verify';
          } else {
            await loadSmartAccess('verify-sample');
            await loadSmartAccess('enrol');
            smartStep='';
          }
        } catch {smartError='Could not complete this step. Try again.';}
        open('earn-smart-updated');return;
      }
      if(action==='earn-product-review'){
        await refreshSmartAccess();
        if(smartAccess?.campaign?.ends>now()){open('earn-product-campaign');return;}
        if(!smartAccess?.enrolled||!smartAccess.items.includes(id)){open('earn-smart');return;}
        open('earn-product-review',id);return;
      }
      if (action==='earn-list') {
        await loadOrders(id);open('earn-orders',id);return;
      }
      if (action==='earn-campaign-link') {
        const {campaign:c}=await loadSmartAccess();
        if(!c){open('earn-smart');return;}
        link=new URL('./shop.html?type=campaign&id='+c.id,import.meta.url).href;open('earn-link');return;
      }
      if (action === 'earn-share' || action === 'earn-vendor-link') {
        link = action === 'earn-share' ? await publish(state) : new URL('./shop.html?type=vendor&id=studio-house',import.meta.url).href;
        open('earn-link'); return;
      }
      if (action === 'earn-copy') { await navigator.clipboard.writeText(link); report('Shop link copied'); return; }
      if (action === 'earn-save' && pending.length) { write({...state,categories:[...pending]}); open('earn'); return; }
      if (action === 'earn-change' && priceDraft?.id===id && offerById(id)) {
        const {kobo}=priceCheck(offerById(id),priceDraft.raw);
        if (kobo===null) return;
        const next={...state,shop:[...new Set([...state.shop,id])],prices:{...state.prices,[id]:kobo}};
        const input=document.querySelector('#earn-shop-price');
        const status=document.querySelector('#earn-save-status');
        const save=document.querySelector('[data-action^="earn-change:"]');
        if (input) input.readOnly=true;
        if (status) status.textContent='Saving to your shop…';
        if (save) save.disabled=true;
        try { await publish(next); }
        catch {
          if (input) input.readOnly=false;
          if (save) save.disabled=false;
          if (status) status.textContent='Could not save the price. Check your connection and try again.';
          return;
        }
        write(next);
        report('Product saved to My shop.'); open('earn-price-saved'); return;
      }
      if (action === 'earn-remove' && state.shop.includes(id)) {
        const prices={...state.prices};
        delete prices[id];
        const next={...state,shop:state.shop.filter(key=>key!==id),prices};
        await publish(next);
        write(next);
        open('earn-shop'); return;
      }
      if (action === 'earn-start') {
        const current={...state,campaign:campaignFor(state)};
        if (startCampaign(current,id,now())!==current) {
          const c=await registerCampaign(id);write({...state,campaign:{offer:c.product,start:c.started}});
        }
        open('earn-smart'); return;
      }
    } catch {
      if (action === 'earn-copy') { document.querySelector('input[type="url"]')?.select(); report('Select and copy the shop link.'); return; }
      problem = 'Your change could not be saved. Check the connection and try again.';
      open('earn-error'); return;
    } finally { busy = false; }
    open(action,id);
  }
  return {view,act,updatePrice,workspace,loadOrders,readOrders,metrics,analyticsPage,orderPage,orderSheet,updateOrderStatus,vendorPreview,refreshSmartAccess,
    recordSampleVerification:()=>loadSmartAccess('verify-sample')};
}
