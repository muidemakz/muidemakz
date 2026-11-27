
import {escapeHTML as esc,pageHeader,pillTabs,resultCount,emptyState} from './ui-components.mjs';
import {currency} from './shop-pricing.mjs';
import {orderStatusBadge,orderTime} from './order-view.mjs';
import {orderStatus,returnLabels} from './order-status.mjs';

export const vendorShopTabs=[['inventory','Inventory'],['sales','Sales'],['smart','Smart Earn'],['returns','Returns']];

export function vendorShopPage({vendor,tab,orders,status,draft},{Icon,IB,Button}){
  const title=pageHeader({title:'Shop',primary:true,className:'commerce-heading',
    right:IB('Switch role','earn-role-picker','Users')},{IB});
  const titleByChannel={reseller:'Reseller shops',campaign:'Smart Earn',vendor:'Direct shop'};
  const listings=vendor.listings;
  const subtotal=rows=>rows.reduce((sum,order)=>sum+order.lines.reduce((total,line)=>total+line.quantity*line.unitKobo,0),0);
  const metrics=(rows,label)=>`<div class="vendor-shop-metric"><span>${label}</span><strong>${currency(subtotal(rows)/100)}</strong><small>${resultCount(rows.length,'order')}</small></div>`;
  const orderList=(rows,returns=false)=>`<div class="vendor-shop-list">${rows.map(order=>{
    const heading=order.lines[0]?.title||'Order';
    const buyer=order.reseller?.name||titleByChannel[order.channel]||'Shop order';
    return `<button type="button" class="vendor-shop-row" data-action="vendor-shop-order:${esc(order.id)}">
      <span class="vendor-shop-icon" aria-hidden="true">${Icon(returns?'RotateCcw':'ReceiptText')}</span>
      <span class="vendor-shop-row-copy"><strong>${esc(heading)}</strong>
        <small>${returns?esc(returnLabels[order.returnRequest.reason]||'Return request'):esc(buyer)} · ${esc(orderTime(returns?order.returnRequest.at:order.paid))}</small></span>
      <span class="vendor-shop-row-value">${returns?'<span class="order-state" data-status="delivery-issue">Requested</span>':orderStatusBadge(orderStatus(order))}</span>${Icon('ChevronRight')}
    </button>`;
  }).join('')}</div>`;
  const empty=(title,detail,icon)=>emptyState({title,detail,icon},{Icon});
  let content;
  if(tab==='inventory'){
    content=`<section class="vendor-shop-section">
      <header><div><h2>Listings</h2><p>${resultCount(listings.length,'listing')}</p></div>
        ${Button(draft?'Continue draft':'Add listing','earn-vendor-listing','primary',draft?'ArrowRight':'Plus')}</header>
      ${listings.length?`<div class="vendor-shop-list">${listings.map(item=>`<button type="button" class="vendor-shop-row" data-action="vendor-shop-listing:${esc(item.id)}">
        <span class="seller-photo-thumb">${item.photo?`<img src="${esc(item.photo)}" alt="">`:Icon('Image')}</span>
        <span class="vendor-shop-row-copy"><strong>${esc(item.title)}</strong><small>${esc(item.variant)} · ${resultCount(Number(item.stock)||0,'unit')} in stock</small>
        ${item.profitSharing==='on'?'<span class="order-state">Smart Earn enabled</span>':''}</span>
        <span class="vendor-shop-row-value">${currency(Number(item.price))}</span>${Icon('ChevronRight')}
      </button>`).join('')}</div>`:empty('No listings yet','Add your first product with its price, stock and delivery details.','ShoppingBag')}
      <p class="small muted">Saved listings stay in this browser while catalogue publishing is being built.</p>
    </section><div class="vendor-shop-shortcuts">${Button('Manage business','earn-vendor-manage','quiet')}${Button('Share preview shop','vendor-preview-link','quiet','Share2')}</div>`;
  }else if(status!=='ready'){
    content=status==='error'?empty('Could not load shop activity','Try refreshing your orders.','CircleAlert')+Button('Retry','vendor-shop-refresh','quiet'):
      '<p class="sr-only" role="status">Loading shop activity</p><div class="order-skeleton" aria-hidden="true"><div><span class="skeleton-line"></span><span class="skeleton-line"></span><span class="skeleton-line"></span></div></div>';
  }else if(tab==='sales'){
    const reseller=orders.filter(order=>order.channel==='reseller');
    content=`<div class="vendor-shop-metrics">${metrics(reseller,'Reseller sales')}${metrics(orders.filter(order=>order.channel==='vendor'),'Direct sales')}</div>
      <section class="vendor-shop-section"><header><h2>Paid orders</h2>${Button('View orders','vendor-order-list','quiet')}</header>
      ${orders.length?orderList(orders):empty('No paid orders yet','Orders from your preview shop will appear here after payment.','ReceiptText')}
      <p class="small muted">Reseller sales appear here once their catalogue offers are linked to your vendor account.</p></section>`;
  }else if(tab==='smart'){
    const eligible=listings.filter(item=>item.profitSharing==='on');
    const attributed=orders.filter(order=>order.channel==='campaign');
    content=`<div class="vendor-shop-metrics"><div class="vendor-shop-metric"><span>Profit sharing enabled</span><strong>${eligible.length}</strong><small>${eligible.length===1?'listing':'listings'}</small></div>${metrics(attributed,'Campaign sales')}</div>
      <section class="vendor-shop-section"><h2>Campaign orders</h2>${attributed.length?orderList(attributed):
      empty('No campaign orders yet','Campaign orders appear after a published offer is linked to your vendor account.','TrendingUp')}</section>`;
  }else{
    const requests=orders.filter(order=>order.returnRequest);
    content=`<section class="vendor-shop-section"><header><h2>Return requests</h2><p>${resultCount(requests.length,'request')}</p></header>
      ${requests.length?orderList(requests,true):empty('No return requests yet','Buyer requests from the order receipt will appear here.','RotateCcw')}
      <p class="small muted">Review the reason on the order. Refunds and return decisions are handled separately.</p></section>`;
  }
  return `<section class="commerce-page vendor-shop">${title}
    ${pillTabs(vendorShopTabs,tab,'vendor-shop-tab','Vendor shop sections','shop-tabs')}
    <div class="vendor-shop-content">${content}</div></section>`;
}
