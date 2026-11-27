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
