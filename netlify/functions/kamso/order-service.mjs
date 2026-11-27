import {randomUUID} from 'node:crypto';
import {offerById, validShopPrice, hasProfitSharing, campaignSplit} from './shop-pricing.mjs';
import {fulfillmentChoices,orderStatus,returnLabels} from './order-status.mjs';

const day = 86400000;
const invalid = (message,code) => { throw Object.assign(new RangeError(message),{code}); };
const receipt = order => ({
  id:order.id, vendor:order.vendor, total:order.totalKobo / 100, paid:order.paid,
  returnUntil:order.returnUntil,
  lines:order.lines.map(({id,title,quantity,unitKobo})=>({id,title,quantity,unitKobo})),
  deliveryKobo:order.deliveryKobo,fulfillment:order.fulfillment,trackingKey:order.trackingKey,returnRequest:order.returnRequest
});
const shortText=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';

export function orderStore(db, vendors, getShop, clock = Date.now) {
  db.exec(`CREATE TABLE IF NOT EXISTS campaigns (
    id TEXT PRIMARY KEY, shop TEXT, product TEXT, started INTEGER, ends INTEGER, units INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY, attempt TEXT UNIQUE, request TEXT, shop TEXT, vendor TEXT, record TEXT);`);
  const ownerShop = owner => db.prepare('SELECT id,name FROM shops WHERE owner=?').get(owner || '');
  const campaign = id => db.prepare('SELECT * FROM campaigns WHERE id=?').get(id);
  function active(owner,at=clock()) {
    const shop=ownerShop(owner);
    return shop?db.prepare('SELECT * FROM campaigns WHERE shop=? AND ends>? ORDER BY started DESC LIMIT 1').get(shop.id,at):null;
  }
  function start(owner,product) {
    const shop=ownerShop(owner);
    if (!shop || !hasProfitSharing(offerById(product))) invalid('Choose an eligible offer in your shop account.');
    const now=clock();
    const current=active(owner,now);
    if (current && current.product !== product) invalid('Your existing campaign is still active.');
    if (current) return current;
    const id=randomUUID();
    db.prepare('INSERT INTO campaigns(id,shop,product,started,ends) VALUES(?,?,?,?,?)').run(id,shop.id,product,now,now+7*day);
    return campaign(id);
  }
  function campaignShop(id) {
    const c=campaign(id);
    if (!c || c.ends<=clock()) return null;
    const shop=getShop('reseller',c.shop);
    return shop && {type:'campaign',id,name:shop.name,items:[c.product]};
  }
  function place(input) {
    if (!input || !/^[a-f0-9-]{36}$/i.test(input.attempt || '') ||
        !['reseller','vendor','campaign'].includes(input.type) || typeof input.id!=='string' ||
        !input.cart || Array.isArray(input.cart) || typeof input.cart!=='object') invalid('Review your order and try again.');
    const lines=Object.entries(input.cart).sort(([a],[b])=>a.localeCompare(b)).map(([id,quantity])=>{
      const item=offerById(id);
      if (!item || !Number.isInteger(quantity) || quantity<1 || quantity>99) invalid('Check the item quantities in your cart.');
      return {id,title:item.title,quantity,unitKobo:item.price*100};
    });
    if (!lines.length) invalid('Your cart is empty.');
    const cartKey=[input.type,input.id,lines.map(l=>[l.id,l.quantity])];
    const reviewed=lines.map(l=>input.prices?.[l.id]);
    const fingerprint=JSON.stringify([...cartKey,reviewed]);
    db.exec('BEGIN IMMEDIATE');
    try {
      const previous=db.prepare('SELECT request,record FROM orders WHERE attempt=?').get(input.attempt);
      if (previous) {
        if (previous.request!==fingerprint && previous.request!==JSON.stringify(cartKey)) invalid('This payment attempt belongs to another cart.');
        db.exec('COMMIT');
        return receipt(JSON.parse(previous.record));
      }
      const c=input.type==='campaign' ? campaign(input.id) : null;
      const shop=input.type==='campaign' ? campaignShop(input.id) : getShop(input.type,input.id);
      if (!shop || lines.some(l=>!shop.items.includes(l.id))) invalid('An item or campaign is no longer available. Review your cart.','cart_changed');
      const vendor=Object.entries(vendors).find(([,v])=>lines.every(l=>v.items.includes(l.id)));
      if (!vendor) invalid('Each order must contain products from one vendor.');
      if (input.type==='reseller') {
        for (const line of lines) {
          const offer=offerById(line.id);
          line.supplyKobo=offer.supplyKobo;
          line.unitKobo=shop.prices?.[line.id] ?? offer.supplyKobo;
          if (!validShopPrice(offer,line.unitKobo)) invalid('This offer is no longer available. Review your cart.','cart_changed');
        }
      }
      if ((input.type==='reseller' || input.prices) && lines.some((l,i)=>l.unitKobo!==reviewed[i])) {
        invalid('A price changed. Review the updated total before confirming.','cart_changed');
      }
      const subtotal=lines.reduce((n,l)=>n+l.unitKobo*l.quantity,0);
      const paid=clock();
      const order={id:randomUUID(),channel:input.type,sourceId:input.id,vendor:shop.vendorAccount?shop.name:vendor[1].name,lines,paid,returnUntil:paid+2*day,
        deliveryKobo:50000,totalKobo:subtotal+50000,split:null,feePolicy:'Direct vendor demo sale',
        buyer:{name:shortText(input.buyerName,80),address:shortText(input.address,140)},
        paymentMethod:'Demo payment',trackingKey:randomUUID(),vendorAccount:shop.vendorAccount||null,
        fulfillment:{status:'awaiting-dispatch',events:[]}};
      const reseller=c?getShop('reseller',c.shop):input.type==='reseller'?shop:null;
      if(reseller)order.reseller={name:reseller.name};
      if (input.type==='reseller') {
        const grossKobo=lines.reduce((sum,line)=>sum+(line.unitKobo-line.supplyKobo)*line.quantity,0);
        order.feePolicy='Ordinary shop markup. Fees are pending.';
        order.split={grossKobo,resellerNetKobo:grossKobo,vendorKobo:order.totalKobo-grossKobo};
      }
      if (c) {
        const quantity=lines[0].quantity;
        const split=campaignSplit(offerById(c.product).smartEarn,quantity,c.units);
        order.feePolicy='Demo v7: 25% of commission plus ₦100 per order';
        order.split={...split,vendorKobo:order.totalKobo-split.grossKobo};
        db.prepare('UPDATE campaigns SET units=units+? WHERE id=?').run(quantity,c.id);
      }
      db.prepare('INSERT INTO orders VALUES(?,?,?,?,?,?)').run(order.id,input.attempt,fingerprint,c?.shop || (input.type==='reseller'?shop.id:null),vendor[0],JSON.stringify(order));
      db.exec('COMMIT');
      return receipt(order);
    } catch (e) {db.exec('ROLLBACK');throw e;}
  }
  function list(owner,role,vendorAccount) {
    if(role==='vendor'&&!vendorAccount)return [];
    const sql=role==='vendor'?"SELECT record FROM orders WHERE json_extract(record,'$.vendorAccount')=?":'SELECT record FROM orders WHERE shop=?';
    const scope=role==='vendor'?vendorAccount:ownerShop(owner)?.id || '';
    return db.prepare(sql+' ORDER BY rowid DESC').all(scope).map(r=>{
      const {trackingKey,vendorAccount,buyer,...publicOrder}=JSON.parse(r.record);
      return {...publicOrder,buyer:role==='vendor'?buyer:buyer?.name?{name:buyer.name}:undefined};
    });
  }
  function updateFulfillment(vendorAccount,input) {
    const id=shortText(input?.id,36),status=shortText(input?.status,24);
    const row=db.prepare("SELECT record FROM orders WHERE id=? AND json_extract(record,'$.vendorAccount')=?").get(id,vendorAccount);
    if(!row)invalid('Order unavailable.');
    const order=JSON.parse(row.record);
    const current=orderStatus(order);
    if(current===status)return;
    if(!fulfillmentChoices[current]?.includes(status))invalid('This status cannot follow the current delivery status.');
    const location=shortText(input.location,80);
    const event={status,at:clock(),source:'Vendor',...(location?{location}:{})};
    order.fulfillment={status,location,events:[...(order.fulfillment?.events||[]),event]};
    const updated=db.prepare('UPDATE orders SET record=? WHERE id=? AND record=?').run(JSON.stringify(order),id,row.record);
    if(!updated.changes)invalid('This order changed. Refresh before saving another update.');
  }
  function buyerOrder(input) {
    const row=db.prepare("SELECT id,record FROM orders WHERE id=? AND json_extract(record,'$.trackingKey')=?").get(shortText(input?.id,36),shortText(input?.key,36));
    if(!row)invalid('Tracking unavailable.');
    return row;
  }
  function tracking(input) {
    const {paid,fulfillment,returnUntil,returnRequest,vendorAccount}=JSON.parse(buyerOrder(input).record);
    return {paid,fulfillment,returnUntil,returnRequest,returnsEnabled:Boolean(vendorAccount)};
  }
  function requestReturn(input) {
    const row=buyerOrder(input);
    const order=JSON.parse(row.record);
    if(order.returnRequest)return order.returnRequest;
    if(!order.vendorAccount)invalid('Returns are not enabled for this shop yet.');
    const at=clock();
    if(at>=order.returnUntil)invalid('The return window has ended.');
    const reason=shortText(input.reason,24);
    if(!Object.hasOwn(returnLabels,reason))invalid('Choose a reason for the return.');
    if(orderStatus(order)==='cancelled')invalid('This order has been cancelled.');
    order.returnRequest={reason,note:shortText(input.note,500),at};
    const result=db.prepare('UPDATE orders SET record=? WHERE id=? AND record=?').run(JSON.stringify(order),row.id,row.record);
    if(!result.changes)invalid('The order changed. Reopen tracking and try again.');
    return order.returnRequest;
  }
  return {place,start,active,campaignShop,list,updateFulfillment,tracking,requestReturn};
}
