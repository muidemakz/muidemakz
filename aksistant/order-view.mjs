import {buyerVendorLabel,privateBuyerReceipt} from './buyer-privacy.mjs';
import {currency,offerById} from './shop-pricing.mjs';
import {escapeHTML as esc} from './ui-components.mjs';
import {standIn} from './stand-ins.mjs';
import {orderStatusLabels,orderStatus} from './order-status.mjs';

export const orderTime=time=>new Date(time).toLocaleString('en-NG',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Lagos'});
export const buyerPaidTotal=order=>order.total+(order.paymentFeeKobo||0)/100;
export function orderPhoto(line) {
  const offer=offerById(line?.id);
  return offer?.photo?`<img src="${esc(offer.photo)}" width="44" height="44" alt="" loading="lazy">`:
    offer&&!offer.version?`<img src="./assets/products/${offer.id}.jpg" width="44" height="44" alt="" loading="lazy">`:standIn(offer||line,44);
}
export function orderStatusBadge(status){
  return `<span class="order-state" data-status="${status}">${orderStatusLabels[status]}</span>`;
}
const trackingSummary={
  'awaiting-dispatch':['Order paid','The vendor has yet to record dispatch.'],
  'in-transit':['On its way','{who} has dispatched your order.'],
  'delivery-issue':['Delivery needs attention','{who} reported a delivery issue.'],
  delivered:['Order delivered','{who} marked this order as delivered.'],
  cancelled:['Order cancelled','This order is no longer scheduled for delivery.']
};
const trackingIcon={'payment':'ReceiptText','awaiting-dispatch':'Clock','in-transit':'ArrowRight','delivery-issue':'CircleAlert',delivered:'Check',cancelled:'X'};

export function trackingTimeline(order,Icon) {
  const status=orderStatus(order);
  const events=[{label:'Payment confirmed',status:'payment',at:order.paid},...(order.fulfillment?.events||[]).filter(event=>Object.hasOwn(orderStatusLabels,event.status)&&Number.isFinite(event.at))
    .map(event=>({...event,label:orderStatusLabels[event.status]}))];
  const [headline,description]=order.digital&&status==='delivered'?['Delivered digitally','Digital fulfilment is complete. You can get help with this order below.']:trackingSummary[status];
  // Vendors and resellers can both update delivery. Buyers only ever see the reseller as their seller.
  const who=['Reseller','Seller'].includes(order.fulfillment?.events?.at(-1)?.source)?'The seller':'The vendor';
  const location=order.fulfillment?.location;
  return `<section class="tracking-hero" data-status="${status}">
    ${order.digital&&status==='delivered'?'<span class="order-state" data-status="delivered">Delivered digitally</span>':orderStatusBadge(status)}<h3>${headline}</h3><p>${description.replace('{who}',who)}</p>
    ${location?`<p class="tracking-location">Last reported in ${esc(location)}</p>`:''}</section>
    <ol class="order-timeline">${events.map(event=>`<li data-status="${event.status}"><span aria-hidden="true">${Icon(trackingIcon[event.status])}</span><div><strong>${event.label}</strong>
    <p>${esc(orderTime(event.at))}${event.source?' · '+esc(event.source):''}${event.location?' · '+esc(event.location):''}</p></div></li>`).join('')}</ol>`;
}

export function buyerOrderDetails(receipt,Icon) {
  const order=privateBuyerReceipt(receipt);
  const money=kobo=>currency(kobo/100);
  const fact=(label,value)=>'<div class="fact"><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>';
  const section=(title,rows)=>rows?'<section class="order-card"><h2>'+title+'</h2><dl>'+rows+'</dl></section>':'';
  const groups=order.orders||[order];
  const buyer=order.buyer||{};
  const delivery=order.deliveryKobo||0;
  return '<div class="buyer-order-details"><div class="order-card order-status"><span class="order-status-icon">'+Icon('ReceiptText')+'</span><div><h2>Order paid</h2><p>'+esc(orderTime(order.paid))+'</p></div>'+
    (order.orders?'':orderStatusBadge(orderStatus(order)))+'</div>'+
    '<section class="order-card"><h2>Items</h2>'+groups.map(group=>(order.orders?'<h3>'+(group.vendorNumber?buyerVendorLabel(group.vendorNumber)+' · ':'')+(group.digital?'Digital download':'Physical delivery')+'</h3>':'')+
      '<ul class="order-lines">'+group.lines.map(line=>'<li><span class="order-line-photo">'+orderPhoto(line,Icon)+'</span><div><strong>'+esc(line.title)+'</strong><small>'+
        line.quantity+' × '+money(line.unitKobo)+'</small></div><strong>'+money(line.quantity*line.unitKobo)+'</strong></li>').join('')+'</ul>').join('')+'</section>'+
    section('Buyer payment',fact('Items subtotal',currency(order.total-delivery/100))+
      groups.filter(group=>!group.digital&&Number.isInteger(group.deliveryKobo)).map(group=>fact(group.vendorNumber?buyerVendorLabel(group.vendorNumber)+' delivery':'Delivery',money(group.deliveryKobo))).join('')+
      (order.paymentFeeKobo?fact('Payment fee',money(order.paymentFeeKobo)):'')+
      fact('Total paid',currency(buyerPaidTotal(order)))+(order.paymentMethod?fact('Payment method',order.paymentMethod):''))+
    section('Delivery details',(buyer.deliveryLocation?fact('Area',buyer.deliveryLocation):'')+(buyer.address?fact('Address',buyer.address):'')+
      (order.digital?fact('Fulfilment','Digital download'):''))+
    section('Buyer details',[['Name',buyer.name],['Phone',buyer.phone],['Email',buyer.email]].filter(([,value])=>value).map(([label,value])=>fact(label,value)).join(''))+
    section('Order information',(order.storeName?fact('Shop',order.storeName):'')+fact('Order reference',order.id))+'</div>';
}
