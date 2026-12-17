export function customerSummaries(orders){
  const customers=new Map();
  for(const order of orders.slice().sort((a,b)=>a.paid-b.paid)){
    if(order.fulfillment?.status!=='delivered'||order.returnRequest?.decision?.kind==='refund')continue;
    const buyer=order.buyer||{};
    const digits=String(buyer.phone||'').replace(/\D/g,'');
    const phone=/^(?:234|0)[789]\d{9}$/.test(digits)?digits.slice(-10):'';
    const email=String(buyer.email||'').trim().toLowerCase();
    const name=String(buyer.name||'').trim();
    const location=String(buyer.deliveryLocation||'').trim();
    const key=phone?'phone:'+phone:email?'email:'+email:'order:'+order.id;
    const customer=customers.get(key)||{id:order.id,name:'',locations:[],lastOrder:0,orders:0,units:0,products:[]};
    if(name)customer.name=name;
    if(location)customer.locations=[...customer.locations.filter(previous=>previous!==location),location];
    customer.lastOrder=order.paid;
    customer.orders++;
    for(const line of order.lines){
      customer.units+=line.quantity;
      const product=customer.products.find(item=>item.id===line.id);
      if(product)product.units+=line.quantity;
      else customer.products.push({id:line.id,title:line.title,units:line.quantity});
    }
    customers.set(key,customer);
  }
  return [...customers.values()].sort((a,b)=>b.lastOrder-a.lastOrder);
}
