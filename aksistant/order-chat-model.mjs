import {orderStatus} from './order-status.mjs';

// Where a paid order is now, in words. Vendors deliver separately, so an order from several gets a line for each.
const progress=part=>{
  const status=orderStatus(part);
  if(status==='cancelled')return 'cancelled';
  if(part.digital)return 'ready to download';
  return {'in-transit':'on its way',delivered:'marked as delivered','delivery-issue':'delayed by a delivery problem'}[status]||'paid, and the vendor hasn’t sent it out yet';
};
export function paidOrderUpdate(parts){
  if(parts.length===1)return 'Your order is '+progress(parts[0])+'.';
  return 'Your order comes in '+parts.length+' parts. '+parts.map(part=>part.lines.map(line=>line.title).join(', ')+': '+progress(part)+'.').join(' ');
}
// An order ID on its own or inside a sentence.
export const orderIdIn=text=>String(text||'').toLowerCase().match(/(?:^|[\s#])([a-f0-9]{8}-[a-f0-9-]{3,27})(?![a-z0-9-])/)?.[1]||'';
