import {customerSummaries} from './customer-summary.mjs';
import {regionsByState} from './delivery-regions.mjs';
import {deliveryLocations,quoteDelivery,readDeliveryLocation} from './delivery-quote.mjs';
import {randomUUID} from 'node:crypto';
import {offerById, validShopPrice, hasProfitSharing, campaignSplit, CAMPAIGN_FEE, MAX_CAMPAIGN_CREDITS} from './shop-pricing.mjs';
import {fulfillmentChoices,orderStatus,returnLabels} from './order-status.mjs';

const day = 86400000;
const invalid = (message,code) => { throw Object.assign(new RangeError(message),{code}); };
const receipt = order => ({
  id:order.id, vendor:order.vendor, total:order.totalKobo / 100, paid:order.paid,
  returnUntil:order.returnUntil,
  lines:order.lines.map(({id,title,quantity,unitKobo})=>({id,title,quantity,unitKobo})),
  deliveryKobo:order.deliveryKobo,fulfillment:order.fulfillment,trackingKey:order.trackingKey,returnRequest:order.returnRequest,digital:Boolean(order.digitalProduct)
});
const shortText=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';

export function orderStore(db, vendors, getShop, clock = Date.now, lookup=offerById, consumeStock=()=>true) {
  db.exec(`CREATE TABLE IF NOT EXISTS campaigns (
    id TEXT PRIMARY KEY, shop TEXT, product TEXT, started INTEGER, ends INTEGER, units INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY, attempt TEXT UNIQUE, request TEXT, shop TEXT, vendor TEXT, record TEXT);
    CREATE TABLE IF NOT EXISTS earn_credits (owner TEXT PRIMARY KEY, balance INTEGER NOT NULL DEFAULT 0, welcomed INTEGER NOT NULL DEFAULT 0, last_day TEXT NOT NULL DEFAULT '');`);
  const campaignColumns=new Set(db.prepare('PRAGMA table_info(campaigns)').all().map(column=>column.name));
  for(const [column,definition] of [['fee_percent','INTEGER NOT NULL DEFAULT 25'],['status',"TEXT NOT NULL DEFAULT 'active'"],['extended','INTEGER NOT NULL DEFAULT 0'],['offer_version',"TEXT NOT NULL DEFAULT ''"]]){
    if(!campaignColumns.has(column))db.exec('ALTER TABLE campaigns ADD COLUMN '+column+' '+definition);
  }
  const ownerShop = owner => db.prepare('SELECT id,name FROM shops WHERE owner=?').get(owner || '');
  const campaign = id => db.prepare('SELECT * FROM campaigns WHERE id=?').get(id);
  function active(owner,at=clock()) {
    const shop=ownerShop(owner);
    return shop?db.prepare("SELECT * FROM campaigns WHERE shop=? AND ends>? AND status IN ('active','paused') ORDER BY started DESC LIMIT 1").get(shop.id,at):null;
  }
  function start(owner,product,credits=0) {
    if(!Number.isInteger(credits)||credits<0||credits>MAX_CAMPAIGN_CREDITS)invalid('Use up to 15 credits per campaign.');
    db.exec('BEGIN IMMEDIATE');
    try{
      const shop=ownerShop(owner);
      const offer=lookup(product);
      if (!shop || !hasProfitSharing(offer)) invalid('Choose an eligible offer in your shop account.');
      const now=clock();
      const current=active(owner,now);
      if (current && current.product !== product) invalid('Your existing campaign is still active.');
      if(current){db.exec('COMMIT');return current;}
      if(credits&&!db.prepare('UPDATE earn_credits SET balance=balance-? WHERE owner=? AND balance>=?').run(credits,owner,credits).changes){
        invalid('You do not have enough credits.');
      }
      const id=randomUUID();
      db.prepare('INSERT INTO campaigns(id,shop,product,started,ends,fee_percent,offer_version) VALUES(?,?,?,?,?,?,?)')
        .run(id,shop.id,product,now,now+7*day,CAMPAIGN_FEE-credits,offer.version||'');
      db.exec('COMMIT');
      return campaign(id);
    }catch(error){db.exec('ROLLBACK');throw error;}
  }
  function campaignOverview(owner) {
    const shop=ownerShop(owner);
    if(!shop)return [];
    const metrics=new Map();
    const sales=db.prepare("SELECT record FROM orders WHERE shop=? AND json_extract(record,'$.channel')='campaign'").all(shop.id);
    for(const row of sales){
      const order=JSON.parse(row.record);
      if(orderStatus(order)==='cancelled')continue;
      const total=metrics.get(order.sourceId)||{orders:0,revenueKobo:0,earningsKobo:0};
      total.orders++;
      total.revenueKobo+=order.totalKobo-order.deliveryKobo;
      total.earningsKobo+=order.split?.resellerNetKobo||0;
      metrics.set(order.sourceId,total);
    }
    const now=clock();
    return db.prepare('SELECT id,product,started,ends,units,fee_percent,status,extended,offer_version FROM campaigns WHERE shop=? ORDER BY started DESC,rowid DESC').all(shop.id)
      .map(item=>({...item,offer:lookup(item.product,item.offer_version)||null,status:item.status!=='cancelled'&&item.ends<=now?'ended':item.status,
        ...(metrics.get(item.id)||{orders:0,revenueKobo:0,earningsKobo:0})}));
  }
  function manageCampaign(owner,id,command) {
    const shop=ownerShop(owner);
    const current=campaign(id||'');
    if(!shop||!current||current.shop!==shop.id)invalid('Campaign unavailable.');
    const at=clock();
    if(!['pause','resume','extend','cancel'].includes(command))invalid('Choose a campaign action.');
    if(current.status==='cancelled'&&command==='cancel')return;
    if(current.status==='cancelled'||current.ends<=at)invalid('This campaign has ended.');
    if(command==='extend'&&current.extended)invalid('This campaign has already been extended.');
    const status={pause:'paused',resume:'active',cancel:'cancelled'}[command]||current.status;
    const change=db.prepare("UPDATE campaigns SET status=?,ends=?,extended=? WHERE id=? AND shop=? AND status=? AND ends=? AND ends>? AND extended=?")
      .run(status,current.ends+(command==='extend'?7*day:0),command==='extend'?1:current.extended,id,shop.id,current.status,current.ends,at,current.extended);
    if(!change.changes)invalid('The campaign changed. Refresh and try again.');
  }
  function campaignShop(id) {
    const c=campaign(id);
    if (!c || c.status!=='active' || c.ends<=clock()) return null;
    const shop=getShop('reseller',c.shop);
    const offer=lookup(c.product)&&lookup(c.product,c.offer_version);
    return shop?.items.includes(c.product)&&offer&&(offer.version||'')===(lookup(c.product)?.version||'')?{type:'campaign',id,name:shop.name,items:[c.product],offers:[offer]}:null;
  }
  function place(input) {
    if (!input || !/^[a-f0-9-]{36}$/i.test(input.attempt || '') ||
        !['reseller','vendor','campaign'].includes(input.type) || typeof input.id!=='string' ||
        !input.cart || Array.isArray(input.cart) || typeof input.cart!=='object') invalid('Review your order and try again.');
    const lines=Object.entries(input.cart).sort(([a],[b])=>a.localeCompare(b)).map(([id,quantity])=>{
      if (!Number.isInteger(quantity) || quantity<1 || quantity>99) invalid('Check the item quantities in your cart.');
      return {id,quantity};
    });
    if (!lines.length) invalid('Your cart is empty.');
    const cartKey=[input.type,input.id,lines.map(l=>[l.id,l.quantity])];
    const reviewed=lines.map(l=>input.prices?.[l.id]);
    const versions=lines.map(line=>input.versions?.[line.id]);
    const fingerprint=JSON.stringify(versions.some(Boolean)?[...cartKey,reviewed,versions]:[...cartKey,reviewed]);
    const deliveryLocation=shortText(input.deliveryLocation,160);
    const paymentFingerprint=deliveryLocation?JSON.stringify([fingerprint,deliveryLocation,input.deliveryQuote]):fingerprint;
    db.exec('BEGIN IMMEDIATE');
    try {
      const previous=db.prepare('SELECT request,record FROM orders WHERE attempt=?').get(input.attempt);
      if (previous) {
        if (previous.request!==paymentFingerprint && previous.request!==JSON.stringify(cartKey)) invalid('This payment attempt belongs to another cart.');
        db.exec('COMMIT');
        return receipt(JSON.parse(previous.record));
      }
      const shop=input.type==='campaign' ? campaignShop(input.id) : getShop(input.type,input.id);
      const promo=shop?.promotion;
      const includesPromo=promo&&lines.some(line=>line.id===promo.product);
      if(includesPromo&&lines.length!==1)invalid('Check out the Smart Earn offer separately to use its campaign price.','cart_changed');
      const c=input.type==='campaign'?campaign(input.id):includesPromo?promo:null;
      if (!shop || lines.some(l=>!shop.items.includes(l.id))) invalid('An item or campaign is no longer available. Review your cart.','cart_changed');
      const cartOffers=new Map(lines.map(line=>[line.id,lookup(line.id,c?.offer_version)]));
      if([...cartOffers.values()].some(offer=>!offer))invalid('This listing is unavailable.','cart_changed');
      for(const line of lines){
        const offer=cartOffers.get(line.id);
        line.title=offer.title;
        line.unitKobo=Math.round(offer.price*100);
      }
      const first=cartOffers.get(lines[0].id);
      const digital=[...cartOffers.values()].some(offer=>offer.kind==='digital');
      if(digital&&(lines.length!==1||lines[0].quantity!==1||first.kind!=='digital'))invalid('Buy one digital download per order.');
      const demoVendor=Object.entries(vendors).find(([,v])=>lines.every(l=>v.items.includes(l.id)));
      const vendorId=first.vendorId||demoVendor?.[0];
      if(!vendorId||[...cartOffers].some(([id,offer])=>(offer.vendorId||Object.keys(vendors).find(key=>vendors[key].items.includes(id)))!==vendorId))invalid('Each order must contain products from one vendor.');
      if (input.type==='reseller') {
        for (const line of lines) {
          const offer=cartOffers.get(line.id);
          line.supplyKobo=offer.supplyKobo;
          line.unitKobo=shop.prices?.[line.id] ?? offer.supplyKobo;
          if (!validShopPrice(offer,line.unitKobo)) invalid('This offer is no longer available. Review your cart.','cart_changed');
        }
      }
      if(lines.some((line,index)=>{const offer=cartOffers.get(line.id);return offer.version&&offer.version!==versions[index];}))
        invalid('The listing changed. Review the updated terms before confirming.','cart_changed');
      if ((input.type==='reseller' || input.prices) && lines.some((l,i)=>l.unitKobo!==reviewed[i])) {
        invalid('A price changed. Review the updated total before confirming.','cart_changed');
      }
      const subtotal=lines.reduce((n,l)=>n+l.unitKobo*l.quantity,0);
      const deliveryKobo=quoteDelivery([...cartOffers.values()],deliveryLocation);
      const [state,region]=readDeliveryLocation(deliveryLocation);
      const location=Object.hasOwn(regionsByState,state)&&regionsByState[state].includes(region)?{state,region}:deliveryLocations([...cartOffers.values()]).find(([key])=>key===deliveryLocation)?.[1];
      if(deliveryKobo===null || (deliveryLocation && !location))invalid('Choose a delivery location served by every item in your cart.','cart_changed');
      if(deliveryLocation && input.deliveryQuote!==deliveryKobo)invalid('The delivery fee changed. Review your order again.','cart_changed');
      const paid=clock();
      const order={id:randomUUID(),channel:c?'campaign':input.type,sourceId:c?.id||input.id,vendor:first.vendorName||(shop.vendorAccount?shop.name:demoVendor[1].name),lines,paid,returnUntil:digital?null:paid+2*day,
        ...(digital?{digitalProduct:lines[0].id,digitalVersion:first.version||''}:{}),deliveryKobo,totalKobo:subtotal+deliveryKobo,split:null,feePolicy:'Direct vendor demo sale',
        buyer:{name:shortText(input.buyerName,80),phone:shortText(input.buyerPhone,24),email:shortText(input.buyerEmail,120),address:digital?'':shortText(input.address,140),...(location?{deliveryLocation:[location.region,location.state].filter(Boolean).join(', ')}: {})},
        paymentMethod:'Demo payment',trackingKey:randomUUID(),vendorAccount:first.vendorId||shop.vendorAccount||null,
        fulfillment:digital?{status:'delivered',events:[{status:'delivered',at:paid,source:'Kamso'}]}:{status:'awaiting-dispatch',events:[]}};
      const reseller=c?getShop('reseller',c.shop):input.type==='reseller'?shop:null;
      if(reseller)order.reseller={name:reseller.name};
      if (input.type==='reseller') {
        const grossKobo=lines.reduce((sum,line)=>sum+(line.unitKobo-line.supplyKobo)*line.quantity,0);
        order.feePolicy='Ordinary shop markup. Fees are pending.';
        order.split={grossKobo,resellerNetKobo:grossKobo,vendorKobo:order.totalKobo-grossKobo};
      }
      if (c) {
        const quantity=lines[0].quantity;
        const split=campaignSplit(first.smartEarn,quantity,c.units,c.fee_percent);
        order.feePolicy='Preview: '+c.fee_percent+'% of commission';
        order.split={...split,vendorKobo:order.totalKobo-split.grossKobo};
        db.prepare('UPDATE campaigns SET units=units+? WHERE id=?').run(quantity,c.id);
      }
      for(const line of lines){
        if(Number.isInteger(cartOffers.get(line.id).stock)&&!consumeStock(line.id,line.quantity))
          invalid('Stock changed. Review the available quantities.','cart_changed');
      }
      db.prepare('INSERT INTO orders VALUES(?,?,?,?,?,?)').run(order.id,input.attempt,paymentFingerprint,c?.shop || (input.type==='reseller'?shop.id:null),vendorId,JSON.stringify(order));
      db.exec('COMMIT');
      return receipt(order);
    } catch (e) {db.exec('ROLLBACK');throw e;}
  }
  function customers(owner){
    const id=ownerShop(owner)?.id;
    if(!id)return [];
    const rows=db.prepare('SELECT record FROM orders WHERE shop=?').all(id);
    return customerSummaries(rows.map(row=>JSON.parse(row.record)));
  }
  function list(owner,role,vendorAccount) {
    if(role==='vendor'&&!vendorAccount)return [];
    const sql=role==='vendor'?"SELECT record FROM orders WHERE json_extract(record,'$.vendorAccount')=?":'SELECT record FROM orders WHERE shop=?';
    const scope=role==='vendor'?vendorAccount:ownerShop(owner)?.id || '';
    return db.prepare(sql+' ORDER BY rowid DESC').all(scope).map(r=>{
      const {trackingKey,vendorAccount,buyer,supportTicket,supportDescription,supportAttachments,sellerSupport,...publicOrder}=JSON.parse(r.record);
      const result={...publicOrder,sellerSupportTicket:sellerSupport?.[role]?.ticket,buyer:role==='vendor'?buyer:buyer?.name?{name:buyer.name}:undefined};
      if(role==='vendor'&&result.channel!=='vendor'){
        const vendorKobo=result.split?.vendorKobo;
        result.totalKobo=vendorKobo??null;
        result.lines=result.lines.map(({unitKobo,supplyKobo,...line})=>line);
        result.split=Number.isInteger(vendorKobo)?{vendorKobo}:null;
        if(result.returnRequest?.decision?.kind==='refund')result.returnRequest.decision.amountKobo=vendorKobo??null;
      }
      return result;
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
    if(status==='delivered')order.returnUntil=event.at+2*day;
    const updated=db.prepare('UPDATE orders SET record=? WHERE id=? AND record=?').run(JSON.stringify(order),id,row.record);
    if(!updated.changes)invalid('This order changed. Refresh before saving another update.');
  }
  function acknowledgeReturn(vendorAccount,input) {return updateReturn(vendorAccount,input,false);}
  function decideReturn(vendorAccount,input) {return updateReturn(vendorAccount,input,true);}
  function vendorReturn(order) {
    const request = order.returnRequest;
    if (order.channel === 'vendor' || request.decision?.kind !== 'refund') return request;
    return {...request,decision:{...request.decision,amountKobo:order.split?.vendorKobo??null}};
  }
  function updateReturn(vendorAccount,input,deciding) {
    const id=shortText(input?.id,36);
    const row=db.prepare("SELECT record FROM orders WHERE id=? AND json_extract(record,'$.vendorAccount')=?").get(id,vendorAccount);
    if(!row)invalid('Order unavailable.');
    const order=JSON.parse(row.record);
    if(!order.returnRequest)invalid('Return request unavailable.');
    const request=order.returnRequest;
    if(deciding){
      const decision=input?.decision;
      if(!['refund','decline'].includes(decision))invalid('Choose a return decision.');
      const reason=shortText(input.reason,500);
      if(!reason)invalid('Enter an explanation for the buyer.');
      if(request.decision){
        if(request.decision.kind===decision&&request.decision.reason===reason)return vendorReturn(order);
        invalid('This return has already been decided.');
      }
      if(request.reviewedAt==null)invalid('Acknowledge the return before recording a decision.');
      request.decision={kind:decision,reason,at:clock(),...(decision==='refund'?{amountKobo:order.totalKobo,reference:'REF-'+id}:{})};
    }else{
      if(request.reviewedAt!=null)return vendorReturn(order);
      request.reviewedAt=clock();
    }
    const updated=db.prepare('UPDATE orders SET record=? WHERE id=? AND record=?').run(JSON.stringify(order),id,row.record);
    if(!updated.changes)invalid('The order changed. Refresh and try again.');
    return vendorReturn(order);
  }
  function buyerOrder(input) {
    const row=db.prepare("SELECT id,record FROM orders WHERE id=? AND json_extract(record,'$.trackingKey')=?").get(shortText(input?.id,36),shortText(input?.key,36));
    if(!row)invalid('Tracking unavailable.');
    return row;
  }
  function requestSupport(input) {
    const row=buyerOrder(input);
    const order=JSON.parse(row.record);
    if(order.supportTicket)return order.supportTicket;
    const category=shortText(input.category,24),description=shortText(input.description,500);
    if(!['delivery','payment','refund','product','other'].includes(category)||!description)invalid('Choose an issue and enter a description.');
    order.supportTicket={reference:'SUP-'+row.id,status:'Open',category,at:clock()};
    const attachments=input.attachments??[];
    if(!Array.isArray(attachments)||attachments.length>5||attachments.some(file=>{
      if(!file||typeof file.name!=='string'||typeof file.data!=='string'||file.data.length>546136||!/^[A-Za-z0-9+/]+={0,2}$/.test(file.data))return true;
      const bytes=Buffer.from(file.data,'base64');
      if(bytes.length>409600)return true;
      if(file.type==='image/jpeg')return bytes[0]!==255||bytes[1]!==216||bytes[2]!==255;
      if(file.type==='image/png')return bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a';
      return file.type!=='image/webp'||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP';
    }))invalid('Choose up to five valid screenshots.');
    order.supportDescription=description;
    order.supportAttachments=attachments.map(({name,type,data})=>({name:shortText(name,160),type,data}));
    const saved=db.prepare('UPDATE orders SET record=? WHERE id=? AND record=?').run(JSON.stringify(order),row.id,row.record);
    if(!saved.changes)invalid('The order changed. Reopen tracking and try again.');
    return order.supportTicket;
  }
  function sellerSupport(owner,vendorAccount,input){
    const role=input?.role,id=shortText(input?.id,36);
    const scope=role==='vendor'?vendorAccount:role==='reseller'?ownerShop(owner)?.id:null;
    if(!scope)invalid('Order unavailable.');
    const sql=role==='vendor'?"SELECT record FROM orders WHERE id=? AND json_extract(record,'$.vendorAccount')=?":'SELECT record FROM orders WHERE id=? AND shop=?';
    const row=db.prepare(sql).get(id,scope);
    if(!row)invalid('Order unavailable.');
    const order=JSON.parse(row.record);
    const category=shortText(input.category,24),description=shortText(input.description,500);
    if(!['delivery','payment','refund','product','other'].includes(category)||!description)invalid('Choose an issue and describe what happened.');
    order.sellerSupport??={};
    if(order.sellerSupport[role])return order.sellerSupport[role].ticket;
    const ticket={reference:'SUP-'+randomUUID(),status:'Open',category,at:clock()};
    order.sellerSupport[role]={ticket,description};
    if(!db.prepare('UPDATE orders SET record=? WHERE id=? AND record=?').run(JSON.stringify(order),id,row.record).changes)invalid('The order changed. Reopen it and try again.');
    return ticket;
  }
  function tracking(input) {
    const {paid,fulfillment,returnUntil,returnRequest,supportTicket,vendorAccount,digitalProduct}=JSON.parse(buyerOrder(input).record);
    return {paid,fulfillment,returnUntil,returnRequest,supportTicket,digital:Boolean(digitalProduct),returnsEnabled:Boolean(vendorAccount&&!digitalProduct)};
  }
  function digitalDownload(input){
    const order=JSON.parse(buyerOrder(input).record);
    if(!order.digitalProduct||orderStatus(order)==='cancelled')invalid('Download unavailable.');
    return {id:order.digitalProduct,version:order.digitalVersion||''};
  }
  function requestReturn(input) {
    const row=buyerOrder(input);
    const order=JSON.parse(row.record);
    if(order.returnRequest)return order.returnRequest;
    if(!order.vendorAccount||order.digitalProduct)invalid('Returns are not available for this order.');
    const at=clock();
    if(orderStatus(order)==='delivered'&&at>=order.returnUntil)invalid('The return window has ended.');
    const reason=shortText(input.reason,24);
    if(!Object.hasOwn(returnLabels,reason))invalid('Choose a reason for the return.');
    if(orderStatus(order)==='cancelled')invalid('This order has been cancelled.');
    order.returnRequest={reference:"RET-"+row.id,reason,note:shortText(input.note,500),at};
    const result=db.prepare('UPDATE orders SET record=? WHERE id=? AND record=?').run(JSON.stringify(order),row.id,row.record);
    if(!result.changes)invalid('The order changed. Reopen tracking and try again.');
    return order.returnRequest;
  }
  return {place,start,active,campaignOverview,manageCampaign,campaignShop,list,customers,updateFulfillment,tracking,digitalDownload,requestReturn,requestSupport,sellerSupport,acknowledgeReturn,decideReturn};
}
