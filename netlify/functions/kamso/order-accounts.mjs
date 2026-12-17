import {randomInt,randomUUID} from 'node:crypto';
import {checkoutDelivery,checkoutGroups,quoteDelivery} from './delivery-quote.mjs';

// Account-number orders. A reseller enters a customer's order, and Aksistant opens a bank account number for exactly
// that amount. Price and stock are held until the customer pays, the account expires, or the reseller cancels.
// When the money arrives the order is placed the same way as any other paid order, so fees, the 48-hour hold,
// returns and the books are unchanged.
//
// Only the sandbox provider exists so far: it makes up an account number and the seller can simulate the transfer.
// Dev stays off (no provider) until Monnify's expiry, late payment and wrong amount behaviour has been tested.

export const accountLifetime=24*60*60*1000;
const openingLimit=2*60*1000;
const attemptPattern=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const phonePattern=/^(?:\+?234|0)[789]\d{9}$/;
const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const refuse=(message,code,field)=>{throw Object.assign(new RangeError(message),{code,field});};
const text=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';

// 999 is no bank's prefix, so a sandbox number can't be mistaken for a real account.
export const demoAccountProvider=()=>({simulated:true,method:'Demo bank transfer',
  open:async({shopName})=>({bank:'Demo Bank',number:'999'+String(randomInt(10**7)).padStart(7,'0'),name:('Aksistant / '+shopName).slice(0,60)})});

export function createOrderAccounts(db,orders,{getShop,lookup,supplierOf,holdStock,returnStock,provider=null,clock=Date.now,lifetime=accountLifetime}){
  db.exec(`CREATE TABLE IF NOT EXISTS order_accounts (
    id TEXT PRIMARY KEY, owner TEXT NOT NULL, shop TEXT NOT NULL, shop_name TEXT NOT NULL, request TEXT NOT NULL, locked TEXT NOT NULL,
    lines TEXT NOT NULL, amount INTEGER NOT NULL, delivery INTEGER NOT NULL, state TEXT NOT NULL,
    bank TEXT, number TEXT, name TEXT, created INTEGER NOT NULL, expires INTEGER NOT NULL,
    ended INTEGER, paid INTEGER, paid_kobo INTEGER, order_id TEXT, buyer_key TEXT NOT NULL, note TEXT NOT NULL DEFAULT '');
  CREATE INDEX IF NOT EXISTS order_accounts_owner ON order_accounts(owner, created DESC);
  CREATE INDEX IF NOT EXISTS order_accounts_open ON order_accounts(state, expires);
  CREATE TABLE IF NOT EXISTS buyer_texts (account TEXT NOT NULL, kind TEXT NOT NULL, body TEXT NOT NULL, at INTEGER NOT NULL,
    state TEXT NOT NULL, PRIMARY KEY(account,kind));
  CREATE TABLE IF NOT EXISTS link_buyers (link TEXT PRIMARY KEY, type TEXT NOT NULL, shop TEXT NOT NULL, attempt TEXT NOT NULL, buyer_key TEXT NOT NULL);`);
  const find=id=>db.prepare('SELECT * FROM order_accounts WHERE id=?').get(typeof id==='string'?id:'');
  const move=db.prepare('UPDATE order_accounts SET state=?,ended=?,note=? WHERE id=? AND state=?');
  function inTransaction(work){
    if(db.isTransaction)return work();
    db.exec('BEGIN IMMEDIATE');
    try{const result=work();db.exec('COMMIT');return result;}catch(error){db.exec('ROLLBACK');throw error;}
  }

  // One delivery fee for each vendor: the highest fee among that vendor's items for the customer's area.
  const deliveryParts=(groups,location)=>groups.filter(group=>group[0].kind!=='digital').map(group=>
    ({items:group.map(offer=>offer.title),vendor:group[0].vendorName||'',feeKobo:quoteDelivery(group,location)}));
  const withoutVendor=parts=>parts.map(({items,feeKobo})=>({items,feeKobo}));
  // The fee for an area as soon as the seller picks it, before the rest of the customer's details.
  function deliveryFee(shopId,input){
    const shop=getShop('reseller',shopId),ids=input?.items;
    if(!shop||!Array.isArray(ids)||!ids.length||ids.length>30||ids.some(id=>!shop.items.includes(id)))refuse('Review your selected products.','items');
    const offers=ids.map(id=>lookup(id)||refuse('A product is no longer available.','items'));
    const location=JSON.stringify([text(input.state,40),text(input.region,60)]);
    const blocked=offers.find(offer=>quoteDelivery([offer],location)===null);
    if(blocked)refuse(blocked.title+' isn’t delivered to this area. Choose another area or remove it.','customer','region');
    const deliveries=withoutVendor(deliveryParts(checkoutGroups(offers,shop.promotion?.product,supplierOf),location));
    return {deliveries,deliveryKobo:deliveries.reduce((sum,part)=>sum+part.feeKobo,0)};
  }
  // What the seller keeps after Aksistant's fee. Only ever sent to the seller.
  function earnings(shopId,items){
    const shop=getShop('reseller',shopId);
    if(!shop||!Array.isArray(items)||!items.length||items.length>30||new Set(items.map(line=>line?.[0])).size!==items.length||
      items.some(line=>!Array.isArray(line)||line.length!==2||!shop.items.includes(line[0])||!Number.isInteger(line[1])||line[1]<1||line[1]>99))
      refuse('Review your selected products and quantities.','items');
    return {earnKobo:orders.sellerEarnings(shop,items,supplierOf)};
  }
  // Everything that decides the price, worked out on the server from the shop as it is now.
  function prepare(shopId,input){
    const shop=getShop('reseller',shopId);
    if(!shop)refuse('Your shop is unavailable.');
    const items=input?.items;
    if(!Array.isArray(items)||!items.length||items.length>30||new Set(items.map(line=>line?.[0])).size!==items.length||
      items.some(line=>!Array.isArray(line)||line.length!==2||!shop.items.includes(line[0])||!Number.isInteger(line[1])||line[1]<1||line[1]>99))
      refuse('Review your selected products and quantities.','items');
    const offers=items.map(([id])=>{const offer=lookup(id);if(!offer)refuse('A product is no longer available.','items');const {photo,...kept}=offer;return kept;});
    offers.forEach((offer,index)=>{if(Number.isInteger(offer.stock)&&items[index][1]>offer.stock)refuse(offer.title+' doesn’t have enough stock.','items');});
    const digital=offers.every(offer=>offer.kind==='digital');
    const customer={name:text(input.customer?.name,80),phone:text(input.customer?.phone,24).replace(/[\s()-]/g,''),email:text(input.customer?.email,120),
      address:digital?'':text(input.customer?.address,140),state:digital?'':text(input.customer?.state,40),region:digital?'':text(input.customer?.region,60)};
    if(customer.name.length<2)refuse('Enter the customer’s name.','customer','name');
    if(!phonePattern.test(customer.phone))refuse('Enter a Nigerian mobile number.','customer','phone');
    if(!digital&&!customer.state)refuse('Choose the state to deliver to.','customer','state');
    if(!digital&&!customer.region)refuse('Choose the area to deliver to.','customer','region');
    if(!digital&&customer.address.length<5)refuse('Enter the delivery address.','customer','address');
    if(customer.email&&!emailPattern.test(customer.email))refuse('Check the email address, or leave it blank.','customer','email');
    const deliveryLocation=digital?'':JSON.stringify([customer.state,customer.region]);
    const blocked=offers.find(offer=>quoteDelivery([offer],deliveryLocation)===null);
    if(blocked)refuse(blocked.title+' isn’t delivered to this area. Choose another area or remove it.','customer','region');
    const groups=checkoutGroups(offers,shop.promotion?.product,supplierOf);
    const request={type:'reseller',id:shopId,cart:Object.fromEntries(items),prices:Object.fromEntries(items.map(([id])=>[id,shop.prices[id]])),
      versions:Object.fromEntries(offers.map(offer=>[offer.id,offer.version])),buyerName:customer.name,buyerPhone:customer.phone,buyerEmail:customer.email,
      address:customer.address,deliveryLocation,deliveryQuote:checkoutDelivery(groups,deliveryLocation)};
    const locked={shop,offers:Object.fromEntries(offers.map(offer=>[offer.id,offer]))};
    const quote=orders.quote({...request,attempt:randomUUID()},{locked});
    return {shop,request,locked,customer,digital,amount:Math.round(quote.total*100),delivery:quote.deliveryKobo||0,deliveries:deliveryParts(groups,deliveryLocation),
      lines:quote.lines.map(({id,title,quantity,unitKobo})=>({id,title,quantity,unitKobo}))};
  }
  const review=(shopId,input)=>{const {lines,amount,delivery,deliveries,customer,digital}=prepare(shopId,input);return {lines,totalKobo:amount,deliveryKobo:delivery,deliveries:withoutVendor(deliveries),customer,digital,...earnings(shopId,input.items)};};

  const stockLines=row=>{const locked=JSON.parse(row.locked);return JSON.parse(row.lines).filter(line=>Number.isInteger(locked.offers[line.id]?.stock));};
  // Ends an unpaid account and puts the held stock back, once.
  function end(row,state,note='',at=clock()){
    return inTransaction(()=>{
      if(!move.run(state,at,note,row.id,row.state).changes)return false;
      for(const line of stockLines(row))returnStock(line.id,line.quantity);
      return true;
    });
  }
  function sweep(){
    const now=clock();
    for(const row of db.prepare("SELECT * FROM order_accounts WHERE state='awaiting' AND expires<=? LIMIT 200").all(now)){
      // The order was placed but the server stopped before saying so here.
      const placed=orders.receiptFor(row.id);
      if(placed)db.prepare("UPDATE order_accounts SET state='paid',paid=?,paid_kobo=amount,order_id=? WHERE id=?").run(placed.paid,placed.id,row.id);
      else end(row,'expired','',row.expires);
    }
    // The provider never answered (for example the server restarted), so nothing was shared with a customer.
    for(const row of db.prepare("SELECT * FROM order_accounts WHERE state='opening' AND created<=? LIMIT 200").all(now-openingLimit))end(row,'failed','The account number was not created.');
  }

  function partsOf(row){
    const {shop,offers}=JSON.parse(row.locked);
    return deliveryParts(checkoutGroups(Object.values(offers),shop.promotion?.product,supplierOf),JSON.parse(row.request).deliveryLocation);
  }
  function view(row){
    const request=JSON.parse(row.request),[state='',region='']=request.deliveryLocation?JSON.parse(request.deliveryLocation):[];
    return {id:row.id,shop:row.shop,shopName:row.shop_name,state:row.state,lines:JSON.parse(row.lines),totalKobo:row.amount,deliveryKobo:row.delivery,deliveries:withoutVendor(partsOf(row)),
      customer:{name:request.buyerName,phone:request.buyerPhone,email:request.buyerEmail,address:request.address,area:[region,state].filter(Boolean).join(', ')},
      bank:row.bank,number:row.number,name:row.name,created:row.created,expires:row.expires,...(row.ended?{ended:row.ended}:{}),...(row.paid?{paid:row.paid}:{}),...(row.order_id?{orderId:row.order_id}:{})};
  }
  async function create(owner,shopId,input){
    if(!provider)refuse('Account numbers are not available yet.','accounts_off');
    if(!attemptPattern.test(input?.attempt||''))refuse('Review the order and try again.');
    const repeat=find(input.attempt);
    if(repeat){if(repeat.owner!==owner)refuse('Review the order and try again.');if(['opening','failed'].includes(repeat.state))refuse('The account number is still being created. Try again in a moment.');return view(repeat);}
    const order=prepare(shopId,input);
    // What the seller reviewed must be what the customer is asked to pay.
    if(input.totalKobo!==order.amount)refuse('A price or delivery fee changed. Review the order again.','order_changed');
    const now=clock();
    inTransaction(()=>{
      for(const line of order.lines)if(Number.isInteger(order.locked.offers[line.id].stock)&&!holdStock(line.id,line.quantity))refuse(line.title+' doesn’t have enough stock.','items');
      db.prepare('INSERT INTO order_accounts(id,owner,shop,shop_name,request,locked,lines,amount,delivery,state,created,expires,buyer_key) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)')
        .run(input.attempt,owner,shopId,order.shop.name,JSON.stringify(order.request),JSON.stringify(order.locked),JSON.stringify(order.lines),order.amount,order.delivery,'opening',now,now+lifetime,randomUUID());
    });
    let account;
    try{account=await provider.open({reference:'kamso-account-'+input.attempt,amountKobo:order.amount,customer:order.customer,shopName:order.shop.name,expires:now+lifetime});}
    catch(error){end(find(input.attempt),'failed','The account number was not created.');throw error;}
    db.prepare("UPDATE order_accounts SET state='awaiting',bank=?,number=?,name=? WHERE id=? AND state='opening'").run(account.bank,account.number,account.name,input.attempt);
    return view(find(input.attempt));
  }
  function cancel(owner,id){
    const row=find(id);
    if(!row||row.owner!==owner)refuse('This order is unavailable.');
    if(row.state==='cancelled')return view(row);
    if(row.state!=='awaiting'||!end(row,'cancelled'))refuse('This order can no longer be cancelled. Refresh to see its status.');
    return view(find(id));
  }

  // Money arrived in an account. Asked twice, it answers the same. A payment that can't become an order (the account
  // had ended, or the amount is wrong) is kept for the team to send back; it never creates an order by itself.
  function settle(id,{amountKobo,paidAt=clock(),providerFeeKobo=0,reference=''}={}){
    const row=find(id);
    if(!row)return null;
    if(['paid','late','refunded'].includes(row.state))return view(row);
    const at=Math.min(paidAt,clock());
    const keep=note=>{
      const open=['awaiting','opening'].includes(row.state);
      if(open)end(row,'late',note,at);
      db.prepare("UPDATE order_accounts SET state='late',paid=?,paid_kobo=?,note=? WHERE id=?").run(at,Number.isSafeInteger(amountKobo)?amountKobo:0,note,id);
      return view(find(id));
    };
    if(row.state!=='awaiting')return keep(row.state==='cancelled'?'Paid after the seller cancelled':'Paid after the account expired');
    if(at>=row.expires)return keep('Paid after the account expired');
    if(amountKobo!==row.amount)return keep('The amount paid doesn’t match the order');
    let receipt;
    try{
      receipt=orders.place({...JSON.parse(row.request),attempt:row.id},false,'',{amountKobo:row.amount,feeKobo:0,providerFeeKobo,paidAt:at,
        method:provider?.method||'Bank transfer',reference:reference||'kamso-account-'+row.id,orderAccount:row.id,locked:JSON.parse(row.locked)});
    }catch(error){
      if(!(error instanceof RangeError))throw error;
      return keep('The order could not be placed: '+error.message);
    }
    db.prepare("UPDATE order_accounts SET state='paid',paid=?,paid_kobo=?,order_id=? WHERE id=?").run(at,amountKobo,receipt.id,id);
    addText(id,'paid');
    return view(find(id));
  }
  const simulate=(owner,id)=>{
    const row=find(id);
    if(!provider?.simulated||!row||row.owner!==owner)refuse('This order is unavailable.');
    if(row.state!=='awaiting')refuse('This account number is no longer open.');
    return settle(id,{amountKobo:row.amount});
  };

  // The texts Aksistant sends the customer itself, so they can follow the order and report a problem without going
  // through the seller. Sending isn't connected, so they are only recorded. {link} opens the order in chat:
  // chat.html?order=<account or link id>#<buyer key>. Only the customer is sent it, never the seller.
  const textBody={
    paid:row=>'Aksistant: your payment of ₦'+(row.amount/100).toLocaleString('en-NG')+' to '+row.shop_name+' was received. Track your order: {link}',
    delivered:row=>'Aksistant: '+row.shop_name+' says your order was delivered. Not received it, or something wrong? Tell us within 48 hours: {link}'
  };
  function linkBuyer(link){
    const row=db.prepare('SELECT * FROM link_buyers WHERE link=?').get(typeof link==='string'?link:'');
    const receipt=row&&orders.receiptFor(row.attempt);
    return receipt?{...row,receipt,shop_name:receipt.storeName||getShop(row.type,row.shop)?.name||'the seller',amount:Math.round(receipt.total*100)}:null;
  }
  // A customer who paid through an order link gets the same texts and private link, under the link's own ID.
  function linkPaid({link,type,shop,attempt}){
    db.prepare('INSERT OR IGNORE INTO link_buyers VALUES(?,?,?,?,?)').run(link,type,shop,attempt,randomUUID());
    addText(link,'paid');
  }
  function addText(id,kind){
    const row=find(id)||linkBuyer(id);
    if(row)db.prepare('INSERT OR IGNORE INTO buyer_texts VALUES(?,?,?,?,?)').run(id,kind,textBody[kind](row),clock(),'not-sent');
  }
  // order.orderAccount says which account paid for it.
  function delivered(id){addText(id,'delivered');}

  // The customer's private link: the receipt, as if they had paid in this browser.
  function purchase(id,key){
    const paidLink=linkBuyer(id);
    if(paidLink&&key&&paidLink.buyer_key===key)return {type:paidLink.type,shopId:paidLink.shop,receipt:paidLink.receipt};
    const row=find(id);
    if(!row||!key||row.buyer_key!==key||row.state!=='paid')refuse('This order link is unavailable.');
    return {type:'reseller',shopId:row.shop,receipt:orders.receiptFor(row.id)};
  }
  const list=owner=>{sweep();return db.prepare("SELECT * FROM order_accounts WHERE owner=? AND state NOT IN ('opening','failed') ORDER BY created DESC LIMIT 200").all(owner||'').map(view);};
  const textsFor=id=>db.prepare('SELECT kind,body,at,state FROM buyer_texts WHERE account=? ORDER BY at').all(id);
  const admin={
    texts:textsFor,
    rows(){
      sweep();
      const texts=Map.groupBy(db.prepare('SELECT * FROM buyer_texts ORDER BY at').all(),row=>row.account);
      return db.prepare('SELECT * FROM order_accounts ORDER BY created DESC').all().map(row=>({...view(row),deliveries:partsOf(row),owner:row.owner,note:row.note,paidKobo:row.paid_kobo||0,buyerKey:row.buyer_key,
        texts:(texts.get(row.id)||[]).map(({kind,body,at,state})=>({kind,body,at,state}))}));
    },
    markRefunded(id){
      return db.prepare("UPDATE order_accounts SET state='refunded' WHERE id=? AND state='late'").run(id).changes?{ok:true,state:'refunded'}:{ok:false,error:'This payment has no refund waiting.'};
    }
  };
  return {enabled:Boolean(provider),simulated:Boolean(provider?.simulated),review,earnings,deliveryFee,create,linkPaid,cancel,settle,simulate,sweep,list,purchase,delivered,admin};
}
