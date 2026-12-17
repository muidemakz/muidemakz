// Sellers (resellers) moving delivery along is built but switched off: marking an order delivered starts the 48 hours
// to their own payout, so it waits until delivery can be proven. Vendors update delivery; sellers follow it.
export const sellerStatusUpdates=false;
export const returnLabels={
  'not-received':'Order not received',
  damaged:'Damaged item',
  incorrect:'Incorrect item',
  other:'Other issue'
};
export const orderStatusLabels={
  'awaiting-dispatch':'Awaiting dispatch','in-transit':'In transit','delivery-issue':'Delivery issue',
  delivered:'Delivered',cancelled:'Cancelled'
};
export const orderStatus=order=>Object.hasOwn(orderStatusLabels,order.fulfillment?.status)?order.fulfillment.status:'awaiting-dispatch';
export const fulfillmentChoices={
  'awaiting-dispatch':['in-transit'],'in-transit':['delivered','delivery-issue'],'delivery-issue':['in-transit','delivered']
};
export function vendorProceeds(order){
  const original=order.split?.vendorKobo??(order.channel==='vendor'?order.totalKobo:null);
  if(!Number.isSafeInteger(original))return null;
  const reversed=order.returnRequest?.decision?.kind==='refund'?original:0;
  return {original,reversed,remaining:original-reversed};
}

export const supportIssueLabels={delivery:'Delivery',payment:'Payment',refund:'Refund',product:'Product',other:'Something else'};
export const supportTransitions={Open:['In review'],'In review':['Resolved'],Resolved:['In review']};
