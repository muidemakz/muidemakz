
import {icon3d} from './icon3d.mjs?v=3d7';
import {escapeHTML as esc,pageHeader,pillTabs,resultCount,emptyState,commerceSearch,dateRangeControls,secondaryOptions} from './ui-components.mjs';
import {earnPeriodStart,vendorActivityPeriods} from './earn.mjs?v=chat-activity-1';
import {day} from './model.mjs';
import {currency} from './shop-pricing.mjs';
import {standIn} from './stand-ins.mjs';
import {listingBadges,listingChecks} from './vendor-model.mjs';
import {orderStatusBadge,orderTime} from './order-view.mjs';
import {orderStatus,returnLabels,vendorProceeds} from './order-status.mjs';

export const vendorInventoryTypes=[['all','All types'],['physical','Physical'],['digital','Digital']];
export const vendorProductTabs=[['listings','Your listings'],['resold','Resold products']];
export const vendorShopTabs=[['inventory','Inventory'],['combined','My Shop'],['sales','Sales'],['smart','Smart Earn'],['links','Created orders'],['customers','Customers'],['returns','Returns']];

export function vendorShopPage({unverified=false,setupBanner='',vendor,tab,orders,status,draft,roleControl,profileControl='',resellerOffers=null,productTab='listings',query='',type='all',dates={period:'all',start:'',end:''},canConnect=false,linksContent='',customerContent=''},{Icon,IB,Button}){
  const title=pageHeader({title:'Shop',primary:true,className:'commerce-heading',
    right:roleControl+IB('Share preview shop','vendor-preview-link','Share2')+profileControl},{IB});
  const tabs=pillTabs(vendorShopTabs.filter(([id])=>id!=='combined'||resellerOffers!==null),tab,'vendor-shop-tab','Vendor shop sections','shop-tabs');
  if(tab==='links')return `<section class="commerce-page vendor-shop shop-with-action">${title}${tabs}${linksContent}</section>`;
  if(tab==='customers')return `<section class="commerce-page vendor-shop">${title}${tabs}${customerContent}</section>`;
  const titleByChannel={reseller:'Reseller shops',campaign:'Smart Earn',vendor:'Direct shop'};
  const listings=vendor.listings;
  const search=query.trim().replace(/^#/,'').toLowerCase();
  const matches=(...fields)=>fields.some(field=>String(field??'').toLowerCase().includes(search));
  const filterListings=listings.filter(item=>(type==='all'||type===(item.kind==='digital'?'digital':'physical'))&&matches(item.title,item.variant));
  const today=day(Date.now());
  const recorded=orders.filter(order=>{
    const at=tab==='returns'?order.returnRequest?.at:order.paid;
    if(!at)return false;
    const date=day(at);
    const start=dates.period==='custom'?dates.start:earnPeriodStart(dates.period,today);
    const end=dates.period==='custom'?dates.end:dates.period==='all'?'':today;
    return (!start||date>=start)&&(!end||date<=end);
  });
  const filterOrders=(entries)=>entries.filter(order=>matches(order.id,order.returnRequest?.reference,order.returnRequest?.decision?.reference,order.vendor,order.reseller?.name,order.buyer?.name,...order.lines.map(line=>line.title)));
  const activeFilter=Boolean(search||dates.start||dates.end||dates.period!=='all');
  const subtotal=rows=>rows.reduce((sum,order)=>{
    const share=vendorProceeds(order);
    return sum+(share?.remaining?Math.max(0,share.remaining-order.deliveryKobo):0);
  },0);
  const metrics=(rows,label)=>`<div class="vendor-shop-metric"><span>${label}</span><strong>${currency(subtotal(rows)/100)}</strong><small>${resultCount(rows.length,'order')}</small></div>`;
  const orderList=(rows,returns=false)=>`<div class="vendor-shop-list">${rows.map(order=>{
    const heading=order.lines[0]?.title||'Order';
    const buyer=order.reseller?.name||titleByChannel[order.channel]||'Shop order';
    const request=order.returnRequest;
    const refunded=request?.decision?.kind==='refund';
    const returnStatus=refunded?'Demo refund recorded':request?.decision?'Declined':request?.reviewedAt!=null?'Under review':'Requested';
    const returnStyle=refunded?'delivered':request?.decision?'cancelled':request?.reviewedAt!=null?'in-transit':'delivery-issue';
    return `<button type="button" class="vendor-shop-row" data-action="vendor-shop-order:${esc(order.id)}">
      <span class="vendor-shop-icon" aria-hidden="true">${Icon(returns?'RotateCcw':'ReceiptText')}</span>
      <span class="vendor-shop-row-copy"><strong>${esc(heading)}</strong>
        <small>${returns?esc(returnLabels[request.reason]||'Return request'):esc(buyer)} · ${esc(orderTime(returns?order.returnRequest.at:order.paid))}</small></span>
      <span class="vendor-shop-row-value">${returns||refunded?'<span class="order-state" data-status="'+returnStyle+'">'+returnStatus+'</span>':orderStatusBadge(orderStatus(order))}</span>${Icon('ChevronRight')}
    </button>`;
  }).join('')}</div>`;
  const empty=(title,detail,icon,art='')=>emptyState({title,detail,icon,art:art&&icon3d(art,{size:'md'})},{Icon});
  let content;
  if(tab==='combined'){
    const own=listings.filter(item=>item.publication&&matches(item.title,item.variant));
    const resale=(resellerOffers||[]).filter(item=>matches(item.title,item.variant,item.category));
    const combinedSection=(title,items,row)=>`<section class="vendor-shop-section"><header><h2>${title}</h2><p>${resultCount(items.length,'product')}</p></header>${items.length?`<div class="vendor-shop-list">${items.map(row).join('')}</div>`:empty(search?'No matching products':'No products yet',search?'Try another search.':title==='Your listings'?'Published products appear here.':'Products added from Catalogue appear here.','ShoppingBag')}</section>`;
    const combinedRow=(item,action,price,photo)=>`<button type="button" class="vendor-shop-row" data-action="${action}:${esc(item.id)}"><span class="seller-photo-thumb">${photo?`<img src="${esc(photo)}" alt="">`:standIn(item,46)}</span><span class="vendor-shop-row-copy"><strong>${esc(item.title)}</strong><small>${esc(item.variant||item.category||'')}</small></span><span class="vendor-shop-row-value">${currency(price)}</span>${Icon('ChevronRight')}</button>`;
    content=productTab==='resold'
      ?combinedSection('Resold products',resale,item=>combinedRow(item,'earn-item',item.shopPrice,item.photo))
      :combinedSection('Your listings',own,item=>combinedRow(item,'vendor-shop-listing',Number(item.price),item.photo));
  }else if(tab==='inventory'){
    content=`<section class="vendor-shop-section">
      <header><div><h2>Listings</h2><p>${resultCount(filterListings.length,'listing')}</p></div>
        ${Button('Add listing','earn-vendor-listing','primary','Plus')}</header>
      ${filterListings.length?`<div class="vendor-shop-list">${filterListings.map(item=>`<button type="button" class="vendor-shop-row" data-action="vendor-shop-listing:${esc(item.id)}">
        <span class="seller-photo-thumb">${item.photo?`<img src="${esc(item.photo)}" alt="">`:standIn(item,46)}</span>
        <span class="vendor-shop-row-copy"><strong>${esc(item.title)}</strong><small>${esc(item.variant)} · ${item.kind==='digital'?'Digital download':item.stock===''?'Stock not tracked':resultCount(Number(item.stock)||0,'unit')+' in stock'}</small>
        ${listingBadges(item).map(([label,status])=>`<span class="order-state" data-status="${status}">${label}</span>`).join(' ')}
        ${item.profitSharing==='on'?'<span class="order-state">Smart Earn enabled</span>':''}</span>
        <span class="vendor-shop-row-value">${currency(Number(item.price))}</span>${Icon('ChevronRight')}
      </button>`).join('')}</div>`:listings.length?empty('No matching listings','Try another search or product type.','Search'):empty('No listings yet','Add your first physical or digital product.','ShoppingBag','shopfront')}
      <p class="small muted">${listingChecks.on?'Send a saved listing for review. Once it’s approved, resellers see it in Catalogue.':'Publish saved listings to make them available to resellers in Catalogue.'}</p>
    </section>`;
  }else if(status!=='ready'){
    content=status==='error'?empty('Could not load shop activity','Try refreshing your orders.','CircleAlert')+Button('Retry','vendor-shop-refresh','quiet'):
      '<p class="sr-only" role="status">Loading shop activity</p><div class="order-skeleton" aria-hidden="true"><div><span class="skeleton-line"></span><span class="skeleton-line"></span><span class="skeleton-line"></span></div></div>';
  }else if(tab==='sales'){
    const reseller=recorded.filter(order=>order.channel==='reseller');
    const rows=filterOrders(recorded);
    const campaign=recorded.filter(order=>order.channel==='campaign');
    const deliveries=recorded.reduce((sum,order)=>sum+(vendorProceeds(order)?.remaining?order.deliveryKobo:0),0);
    const proceeds=recorded.reduce((totals,order)=>{
      const share=vendorProceeds(order);
      if(!share){totals.missing++;return totals;}
      totals.original+=share.original;
      totals.reversed+=share.reversed;
      return totals;
    },{original:0,reversed:0,missing:0});
    content=`<div class="vendor-shop-metrics">${metrics(reseller,'Reseller proceeds')}${metrics(recorded.filter(order=>order.channel==='vendor'),'Direct proceeds')}${metrics(campaign,'Smart Earn proceeds')}</div>
      <section class="vendor-shop-section"><h2>Sales reconciliation</h2>
      <dl class="vendor-reconciliation">
        <div><dt>Product proceeds after refunds</dt><dd>${currency(subtotal(recorded)/100)}</dd></div>
        <div><dt>Delivery fees after refunds</dt><dd>${currency(deliveries/100)}</dd></div>
        <div><dt>Total vendor proceeds after refunds</dt><dd>${currency((proceeds.original-proceeds.reversed)/100)}</dd></div>
      </dl><p class="small muted">Includes delivery and uses the split recorded at checkout. These amounts are for preview reconciliation.${proceeds.missing?' Orders without a recorded split are excluded.':''}</p></section>
      <section class="vendor-shop-section"><header><h2>Paid orders</h2><p>${resultCount(rows.length,'order')}</p></header>
      ${rows.length?orderList(rows):activeFilter?empty('No matching orders','Try another date or search.','Search'):empty('No paid orders yet','Orders from your preview shop will appear here after payment.','ReceiptText','box')}
      <p class="small muted">Reseller sales appear here once their catalogue offers are linked to your vendor account.</p></section>`;
  }else if(tab==='smart'){
    const eligible=listings.filter(item=>item.profitSharing==='on');
    const attributed=recorded.filter(order=>order.channel==='campaign');
    const rows=filterOrders(attributed);
    content=`<div class="vendor-shop-metrics"><div class="vendor-shop-metric"><span>Profit sharing enabled</span><strong>${eligible.length}</strong><small>${eligible.length===1?'listing':'listings'}</small></div>${metrics(attributed,'Campaign sales')}</div>
      <section class="vendor-shop-section"><h2>Campaign orders</h2>${rows.length?orderList(rows):activeFilter?empty('No matching campaign orders','Try another date or search.','Search'):
      empty('No campaign orders yet','Campaign orders appear after a published offer is linked to your vendor account.','TrendingUp')}</section>`;
  }else{
    const requests=filterOrders(recorded);
    content=`<section class="vendor-shop-section"><header><h2>Return requests</h2><p>${resultCount(requests.length,'request')}</p></header>
      ${requests.length?orderList(requests,true):activeFilter?empty('No matching returns','Try another date or search.','Search'):empty('No return requests yet','Buyer requests from the order receipt will appear here.','RotateCcw','box-return')}
      <p class="small muted">Open a request to see the buyer’s reason, decision and any refund reference.</p></section>`;
  }
  const scope='vendor-'+tab;
  const inventory=tab==='inventory';
  const typeFilters=secondaryOptions(vendorInventoryTypes,type,'vendor-inventory-type','Listing type');
  const datePresets=secondaryOptions(vendorActivityPeriods,dates.period,'vendor-shop-period','Activity date');
  const verification=unverified?'<p class="small muted">Not verified · Dev testing</p>'+setupBanner:setupBanner&&['draft','approved'].includes(vendor.status)?setupBanner:vendor.status==='approved'?'':`<button type="button" class="earn-verify-nudge vendor-verify-nudge" data-action="vendor-verify">
    <span class="earn-verify-mark" aria-hidden="true">${Icon('ShieldCheck')}</span>
    <span><strong>${vendor.status==='draft'?'Finish verification to publish':'Verification is under review'}</strong><small>${vendor.status==='draft'?'Prepare listings now. Publishing opens after approval.':'Saved drafts stay available while the review completes.'}</small></span>${Icon('ChevronRight')}</button>`;
  return `<section class="commerce-page vendor-shop">${title}${verification}
    ${tabs}
    <div class="vendor-shop-tools">
    ${inventory||tab==='combined'?'':dateRangeControls(scope,datePresets,dates,{IB,Icon})}
    ${tab==='combined'?secondaryOptions(vendorProductTabs,productTab,'vendor-product-tab','Shop product type','order-period'):''}
    ${commerceSearch(scope,query,inventory?'Search listings':tab==='combined'?'Search products':tab==='returns'?'Search returns':'Search orders',Icon)}
    ${inventory?typeFilters:''}
    <div class="vendor-inventory-actions">${inventory?Button('Delivery settings','vendor-delivery-settings','quiet','MapPin'):''}
    ${inventory&&listings.length?Button('Publishing settings','vendor-manage-publication','quiet','Settings2'):''}</div></div>
    <div class="vendor-shop-content" id="commerce-results">${content}</div></section>`;
}

