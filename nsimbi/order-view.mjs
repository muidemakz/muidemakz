import {offerById} from './shop-pricing.mjs';
import {escapeHTML as esc} from './ui-components.mjs';
import {orderStatusLabels,orderStatus} from './order-status.mjs';

export const orderTime=time=>new Date(time).toLocaleString('en-NG',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Lagos'});
export function orderPhoto(line,Icon) {
  const offer=offerById(line?.id);
  return offer?.photo?`<img src="${esc(offer.photo)}" width="44" height="44" alt="" loading="lazy">`:
    offer?.version?`<span aria-hidden="true">${Icon(offer.kind==='digital'?'FileText':'Image')}</span>`:offer?`<img src="./assets/products/${offer.id}.jpg" width="44" height="44" alt="" loading="lazy">`:`<span aria-hidden="true">${Icon('Image')}</span>`;
}
export function orderStatusBadge(status){
  return `<span class="order-state" data-status="${status}">${orderStatusLabels[status]}</span>`;
}
const trackingSummary={
  'awaiting-dispatch':['Order paid','The vendor has yet to record dispatch.'],
  'in-transit':['On its way','The vendor has dispatched your order.'],
  'delivery-issue':['Delivery needs attention','The vendor reported a delivery issue.'],
  delivered:['Order delivered','The vendor marked this order as delivered.'],
  cancelled:['Order cancelled','This order is no longer scheduled for delivery.']
};
const trackingIcon={'payment':'ReceiptText','awaiting-dispatch':'Clock','in-transit':'ArrowRight','delivery-issue':'CircleAlert',delivered:'Check',cancelled:'X'};

export function trackingTimeline(order,Icon) {
  const status=orderStatus(order);
  const events=[{label:'Payment confirmed',status:'payment',at:order.paid},...(order.fulfillment?.events||[]).filter(event=>Object.hasOwn(orderStatusLabels,event.status)&&Number.isFinite(event.at))
    .map(event=>({...event,label:orderStatusLabels[event.status]}))];
  const [headline,description]=trackingSummary[status];
  const location=order.fulfillment?.location;
  return `<section class="tracking-hero" data-status="${status}">
    ${orderStatusBadge(status)}<h3>${headline}</h3><p>${description}</p>
    ${location?`<p class="tracking-location">Last reported in ${esc(location)}</p>`:''}</section>
    <ol class="order-timeline">${events.map(event=>`<li data-status="${event.status}"><span aria-hidden="true">${Icon(trackingIcon[event.status])}</span><div><strong>${event.label}</strong>
    <p>${esc(orderTime(event.at))}${event.source?' · '+esc(event.source):''}${event.location?' · '+esc(event.location):''}</p></div></li>`).join('')}</ol>`;
}
