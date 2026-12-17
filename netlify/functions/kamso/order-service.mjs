import {customerSummaries} from './customer-summary.mjs';
import {regionsByState} from './delivery-regions.mjs';
import {checkoutGroups,deliveryLocations,quoteDelivery,readDeliveryLocation} from './delivery-quote.mjs';
import {randomUUID} from 'node:crypto';
import {offerById, validShopPrice, minShopPrice, hasProfitSharing, campaignSplit, MAX_CAMPAIGN_CREDITS, feeRates, feeKobo, creditedResellerPercent, creditedVendorPercent, MAX_LISTING_CREDITS, LISTING_CREDIT_DAYS} from './shop-pricing.mjs';
import {fulfillmentChoices,orderStatus,returnLabels,supportIssueLabels,supportTransitions} from './order-status.mjs';

import {buyerVendorNumbers,privateBuyerReceipt} from './buyer-privacy.mjs';

const day = 86400000;

const invalid = (message,code) => { throw Object.assign(new RangeError(message),{code}); };
const receipt = order => ({
  id:order.id, ...(order.reseller?.name?{storeName:order.reseller.name}:{}), total:order.totalKobo / 100, paid:order.paid,
  returnUntil:order.returnUntil,
  ...(order.paymentFeeKobo?{paymentFeeKobo:order.paymentFeeKobo}:{}),
  lines:order.lines.map(({id,title,quantity,unitKobo})=>({id,title,quantity,unitKobo})),
  buyer:order.buyer,paymentMethod:order.paymentMethod,deliveryKobo:order.deliveryKobo,fulfillment:order.fulfillment,trackingKey:order.trackingKey,...(order.returnRequest?{returnRequest:order.returnRequest}:{}),digital:Boolean(order.digitalProduct)
});
const shortText=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';

export function orderStore(db, vendors, getShop, clock = Date.now, findOffer=offerById, consumeStock=()=>true, orderLinks, hooks={}) {
  const lookup=findOffer;
  // The fee rates in force now; each order saves its own copy.
  const rates=()=>hooks.feeRates?.()||feeRates();
  // Orders paid by a real payment are announced after they are saved, once per checkout.
  let paidOrders=[];
  db.exec(`CREATE TABLE IF NOT EXISTS campaigns (
    id TEXT PRIMARY KEY, shop TEXT, product TEXT, started INTEGER, ends INTEGER, units INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY, attempt TEXT UNIQUE, request TEXT, shop TEXT, vendor TEXT, record TEXT);
    CREATE TABLE IF NOT EXISTS checkout_payments (attempt TEXT PRIMARY KEY, request TEXT NOT NULL, receipt TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS buyer_account_orders (
      order_id TEXT PRIMARY KEY, account_id TEXT NOT NULL, paid INTEGER NOT NULL, type TEXT NOT NULL, shop_id TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS buyer_account_orders_by_account ON buyer_account_orders (account_id, paid DESC);
    CREATE TABLE IF NOT EXISTS earn_credits (owner TEXT PRIMARY KEY, balance INTEGER NOT NULL DEFAULT 0, welcomed INTEGER NOT NULL DEFAULT 0, last_day TEXT NOT NULL DEFAULT '');`);
  // A vendor's credits lower one listing's fee for 7 days. One row per listing; a new spend replaces an ended one.
  db.exec('CREATE TABLE IF NOT EXISTS listing_fee_credits (product TEXT PRIMARY KEY, owner TEXT NOT NULL, credits INTEGER NOT NULL, percent INTEGER NOT NULL, started INTEGER NOT NULL, ends INTEGER NOT NULL)');
  // Welcome credits are for Studio only: they never lower a fee.
  if(!db.prepare('PRAGMA table_info(earn_credits)').all().some(column=>column.name==='studio_only'))
    db.exec('ALTER TABLE earn_credits ADD COLUMN studio_only INTEGER NOT NULL DEFAULT 0');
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
    if(!Number.isInteger(credits)||credits<0||credits>MAX_CAMPAIGN_CREDITS)invalid('Use up to '+MAX_CAMPAIGN_CREDITS+' credits per campaign.');
    db.exec('BEGIN IMMEDIATE');
    try{
      const shop=ownerShop(owner);
      const offer=lookup(product);
      if (!shop || !hasProfitSharing(offer)) invalid('Choose an eligible offer in your shop account.');
      const now=clock();
      const current=active(owner,now);
      if (current && current.product !== product) invalid('Your existing campaign is still active.');
      if(current){db.exec('COMMIT');return current;}
      if(credits&&!db.prepare('UPDATE earn_credits SET balance=balance-? WHERE owner=? AND balance-studio_only>=?').run(credits,owner,credits).changes){
        invalid('You do not have enough credits.');
      }
      const id=randomUUID();
      db.prepare('INSERT INTO campaigns(id,shop,product,started,ends,fee_percent,offer_version) VALUES(?,?,?,?,?,?,?)')
        .run(id,shop.id,product,now,now+7*day,creditedResellerPercent(rates(),credits),offer.version||'');
      db.exec('COMMIT');
      return campaign(id);
    }catch(error){db.exec('ROLLBACK');throw error;}
  }
  const listingCredit=(product,at=clock())=>db.prepare('SELECT * FROM listing_fee_credits WHERE product=? AND ends>?').get(product||'',at)||null;
  // The caller has checked that owner is the listing's verified vendor.
  function creditListing(owner,product,credits){
    if(!Number.isInteger(credits)||credits<1||credits>MAX_LISTING_CREDITS)invalid('Use 1 to '+MAX_LISTING_CREDITS+' credits on a listing.');
    db.exec('BEGIN IMMEDIATE');
    try{
      const now=clock(),current=listingCredit(product,now);
      if(current)invalid('This listing already has a lower fee until '+new Date(current.ends).toISOString().slice(0,10)+'.');
      if(!db.prepare('UPDATE earn_credits SET balance=balance-? WHERE owner=? AND balance-studio_only>=?').run(credits,owner,credits).changes)
        invalid('You do not have enough credits.');
      const percent=creditedVendorPercent(rates(),credits);
      db.prepare('INSERT INTO listing_fee_credits VALUES(?,?,?,?,?,?) ON CONFLICT(product) DO UPDATE SET owner=excluded.owner,credits=excluded.credits,percent=excluded.percent,started=excluded.started,ends=excluded.ends')
        .run(product,owner,credits,percent,now,now+LISTING_CREDIT_DAYS*day);
      db.exec('COMMIT');
      return listingCredit(product,now);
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
    return shop?.items.includes(c.product)&&offer&&(offer.version||'')===(lookup(c.product)?.version||'')?{type:'campaign',id,name:shop.name,resellerShopId:c.shop,items:[c.product],offers:[offer]}:null;
  }
  // accountId comes from a verified server session, outside the checkout body.
  function place(input, nested=false, accountId='', payment=null, quoteOnly=false) {
    if(nested)return placeOrder(input,true,accountId,payment,quoteOnly);
    paidOrders=[];
    const result=placeOrder(input,false,accountId,payment,quoteOnly);
    const saved=paidOrders;
    paidOrders=[];
    if(payment&&!quoteOnly&&saved.length)hooks.onPaid?.(saved,payment);
    return result;
  }
  function placeOrder(input, nested=false, accountId='', payment=null, quoteOnly=false) {
    // An account-number order was priced, and its stock held, when the account was opened (order-accounts.mjs).
    const locked=payment?.locked||null;
    const lookup=locked?id=>locked.offers[id]:findOffer;
    if (!input || !/^[a-f0-9-]{36}$/i.test(input.attempt || '') ||
        !['reseller','vendor','campaign'].includes(input.type) || typeof input.id!=='string' ||
        !input.cart || Array.isArray(input.cart) || typeof input.cart!=='object') invalid('Review your order and try again.');
    const lines=Object.entries(input.cart).sort(([a],[b])=>a.localeCompare(b)).map(([id,quantity])=>{
      if (!Number.isInteger(quantity) || quantity<1 || quantity>99) invalid('Check the item quantities in your cart.');
      return {id,quantity};
    });
    if (!lines.length) invalid('Your cart is empty.');
    const cartKey=[input.type,input.id,lines.map(l=>[l.id,l.quantity])];
    if(input.orderLink)cartKey.push(input.orderLink);
    const reviewed=lines.map(l=>input.prices?.[l.id]);
    const versions=lines.map(line=>input.versions?.[line.id]);
    const fingerprint=JSON.stringify(versions.some(Boolean)?[...cartKey,reviewed,versions]:[...cartKey,reviewed]);
    const deliveryLocation=shortText(input.deliveryLocation,160);
    const paymentFingerprint=deliveryLocation?JSON.stringify([fingerprint,deliveryLocation,input.deliveryQuote]):fingerprint;
    const finish=()=>{if(!nested)db.exec(quoteOnly?'ROLLBACK':'COMMIT');};
    const requirePaidAmount=amount=>{
      if(!nested&&payment&&!quoteOnly&&amount!==payment.amountKobo)invalid('The checkout total changed after payment.','cart_changed');
    };
    const linkAccount=paid=>{
      if(!nested&&accountId)db.prepare('INSERT INTO buyer_account_orders VALUES(?,?,?,?,?)').run(paid.id,accountId,paid.paid,input.type,input.id);
    };
    if(!nested)db.exec('BEGIN IMMEDIATE');
    try {
      const checkout=db.prepare('SELECT request,receipt FROM checkout_payments WHERE attempt=?').get(input.attempt);
      if(checkout){
        if(checkout.request!==paymentFingerprint)invalid('This payment attempt belongs to another cart.');
        if(payment&&JSON.parse(checkout.receipt).paymentMethod==='Demo payment')invalid('This checkout reference has already been used.');
        finish();
        return privateBuyerReceipt(JSON.parse(checkout.receipt));
      }
      const previous=db.prepare('SELECT request,record FROM orders WHERE attempt=?').get(input.attempt);
      if (previous) {
        if (previous.request!==paymentFingerprint && previous.request!==JSON.stringify(cartKey)) invalid('This payment attempt belongs to another cart.');
        if(payment&&JSON.parse(previous.record).paymentMethod==='Demo payment')invalid('This checkout reference has already been used.');
        finish();
        return receipt(JSON.parse(previous.record));
      }
      if(!nested&&input.orderLink){
        if(!orderLinks)invalid('This order link is unavailable.');
        orderLinks.check(input);
      }
      const shop=locked?locked.shop:input.type==='campaign' ? campaignShop(input.id) : getShop(input.type,input.id);
      const promo=shop?.promotion;
      const includesPromo=promo&&lines.some(line=>line.id===promo.product);
      const c=input.type==='campaign'?campaign(input.id):includesPromo?(locked&&campaign(promo.id)||promo):null;
      if (!shop || lines.some(l=>!shop.items.includes(l.id))) invalid('An item or campaign is no longer available. Review your cart.','cart_changed');
      if(!nested&&lines.length>1){
        const selected=lines.map(line=>lookup(line.id));
        if(selected.some(offer=>!offer))invalid('This listing is unavailable.','cart_changed');
        const supplierFor=offer=>offer.vendorId||Object.keys(vendors).find(key=>vendors[key].items.includes(offer.id));
        const groups=checkoutGroups(selected,promo?.product,supplierFor);
        if(groups.length>1){
          const vendorNumbers=buyerVendorNumbers(groups,group=>supplierFor(group[0]));
          const orders=groups.map((group,index)=>{
            const ids=new Set(group.map(offer=>offer.id));
            const cart=Object.fromEntries(lines.filter(line=>ids.has(line.id)).map(line=>[line.id,line.quantity]));
            const part=placeOrder({...input,attempt:randomUUID(),cart,deliveryQuote:quoteDelivery(group,deliveryLocation)},true,'',payment,quoteOnly);
            return vendorNumbers[index]?{...part,vendorNumber:vendorNumbers[index]}:part;
          });
          const deliveryKobo=orders.reduce((sum,order)=>sum+order.deliveryKobo,0);
          if(deliveryLocation&&input.deliveryQuote!==deliveryKobo)invalid('The delivery fee changed. Review your order again.','cart_changed');
          const combined={id:randomUUID(),...(input.type==='vendor'?{}:{storeName:shop.name}),orders,lines:orders.flatMap(order=>order.lines),paid:orders[0].paid,
            total:orders.reduce((sum,order)=>sum+Math.round(order.total*100),0)/100,deliveryKobo,
            buyer:orders.find(order=>!order.digital)?.buyer||orders[0].buyer,paymentMethod:orders[0].paymentMethod,
            ...(!nested&&payment?.feeKobo?{paymentFeeKobo:payment.feeKobo}:{})};
          requirePaidAmount(Math.round(combined.total*100));
          db.prepare('INSERT INTO checkout_payments VALUES(?,?,?)').run(input.attempt,paymentFingerprint,JSON.stringify(combined));
          linkAccount(combined);
          if(input.orderLink)orderLinks.pay(input.orderLink,combined.paid,input.attempt);
          finish();
          return combined;
        }
      }
      const cartOffers=new Map(lines.map(line=>[line.id,lookup(line.id,c?.offer_version)]));
      if([...cartOffers.values()].some(offer=>!offer))invalid('This listing is unavailable.','cart_changed');
      for(const line of lines){
        const offer=cartOffers.get(line.id);
        line.title=offer.title;
        line.unitKobo=Math.round(offer.price*100);
      }
      const first=cartOffers.get(lines[0].id);
      const digital=[...cartOffers.values()].some(offer=>offer.kind==='digital');
      if(digital&&(lines.length!==1||first.kind!=='digital'))invalid('Digital files require separate fulfilment orders.');
      const demoVendor=Object.entries(vendors).find(([,v])=>lines.every(l=>v.items.includes(l.id)));
      const vendorId=first.vendorId||demoVendor?.[0];
      if(!vendorId||[...cartOffers].some(([id,offer])=>(offer.vendorId||Object.keys(vendors).find(key=>vendors[key].items.includes(id)))!==vendorId))invalid('Each order must contain products from one vendor.');
      if (input.type==='reseller') {
        for (const line of lines) {
          const offer=cartOffers.get(line.id);
          line.supplyKobo=offer.supplyKobo;
          // A live Smart Earn campaign sells at the vendor's campaign price; the reseller markup floor applies to regular prices.
          const campaignLine=includesPromo&&promo.product===line.id;
          line.unitKobo=campaignLine?(shop.prices?.[line.id] ?? offer.supplyKobo):Math.max(shop.prices?.[line.id] ?? 0,minShopPrice(offer));
          if (campaignLine?line.unitKobo<offer.supplyKobo:!validShopPrice(offer,line.unitKobo)) invalid('This offer is no longer available. Review your cart.','cart_changed');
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
      if(deliveryKobo===null || (!digital && deliveryLocation && !location))invalid('Choose a delivery location served by every item in your cart.','cart_changed');
      if(deliveryLocation && input.deliveryQuote!==deliveryKobo)invalid('The delivery fee changed. Review your order again.','cart_changed');
      requirePaidAmount(subtotal+deliveryKobo);
      const paid=payment?.paidAt??clock();
      const order={id:randomUUID(),channel:c?'campaign':input.type,sourceId:c?.id||input.id,vendor:first.vendorName||(shop.vendorAccount?shop.name:demoVendor[1].name),lines,paid,returnUntil:digital?null:paid+2*day,
        ...(digital?{digitalProduct:lines[0].id,digitalVersion:first.version||''}:{}),deliveryKobo,totalKobo:subtotal+deliveryKobo,split:null,feePolicy:'Direct vendor demo sale',
        buyer:{name:shortText(input.buyerName,80),phone:shortText(input.buyerPhone,24),email:shortText(input.buyerEmail,120),address:digital?'':shortText(input.address,140),...(!digital&&location?{deliveryLocation:[location.region,location.state].filter(Boolean).join(', ')}: {})},
        paymentMethod:payment?(payment.method||'Monnify'):'Demo payment',trackingKey:randomUUID(),vendorAccount:first.vendorId||shop.vendorAccount||null,
        ...(!nested&&payment?.feeKobo?{paymentFeeKobo:payment.feeKobo}:{}),
        fulfillment:digital?{status:'delivered',events:[{status:'delivered',at:paid,source:'Aksistant'}]}:{status:'awaiting-dispatch',events:[]}};
      const reseller=c?getShop('reseller',c.shop):input.type==='reseller'?shop:null;
      if(reseller)order.reseller={name:reseller.name};
      // Aksistant's fees, saved with the order: the vendor pays on the vendor's price (goods, not delivery) and the
      // reseller pays on what they earn. Both are taken only when the money is released.
      const rate=rates();
      if (input.type==='reseller') {
        const grossKobo=lines.reduce((sum,line)=>sum+(line.unitKobo-line.supplyKobo)*line.quantity,0);
        const cutKobo=feeKobo(grossKobo,rate.resellerPercent);
        order.feePolicy='Markup sale: '+rate.vendorPercent+'% of the vendor price, '+rate.resellerPercent+'% of the reseller markup';
        order.split={grossKobo,cutKobo,resellerNetKobo:grossKobo-cutKobo,vendorKobo:order.totalKobo-grossKobo};
        order.fees={type:'markup',vendorPriceKobo:subtotal-grossKobo,resellerEarningsKobo:grossKobo,vendorPercent:rate.vendorPercent,resellerPercent:rate.resellerPercent};
      }
      if (c) {
        const quantity=lines[0].quantity;
        // Campaigns started under the old 25% fee move to the reseller rate; credits never lift a fee above it.
        const percent=Math.min(c.fee_percent,rate.resellerPercent);
        const split=campaignSplit(first.smartEarn,quantity,c.units,percent);
        order.feePolicy='Smart Earn sale: '+rate.vendorPercent+'% of the vendor price, '+percent+'% of the reseller share';
        order.split={...split,vendorKobo:order.totalKobo-split.grossKobo};
        order.fees={type:'smart_earn',vendorPriceKobo:subtotal,resellerEarningsKobo:split.grossKobo,vendorPercent:rate.vendorPercent,resellerPercent:percent};
        db.prepare('UPDATE campaigns SET units=units+? WHERE id=?').run(quantity,c.id);
      }
      if(!order.fees){
        order.feePolicy='Vendor sale: '+rate.vendorPercent+'% of the vendor price';
        order.fees={type:'vendor',vendorPriceKobo:subtotal,resellerEarningsKobo:0,vendorPercent:rate.vendorPercent,resellerPercent:0};
      }
      // The vendor fee is worked out per line, so a listing with credits pays its lower rate. Markup sales pay on the
      // supply price; vendor and campaign sales on the price the buyer paid for the goods.
      const linePercent=line=>Math.min(rate.vendorPercent,listingCredit(line.id,paid)?.percent??rate.vendorPercent);
      const lineBase=line=>(order.fees.type==='markup'?line.supplyKobo:line.unitKobo)*line.quantity;
      order.fees.vendorFeeKobo=lines.reduce((sum,line)=>sum+feeKobo(lineBase(line),linePercent(line)),0);
      const percents=[...new Set(lines.map(linePercent))];
      if(percents.length===1&&percents[0]<rate.vendorPercent){order.fees.vendorPercent=percents[0];order.fees.vendorCredit=true;}
      order.fees.resellerFeeKobo=order.split?.cutKobo||0;
      if(order.split)order.split.vendorFeeKobo=order.fees.vendorFeeKobo;
      if(payment?.orderAccount)order.orderAccount=payment.orderAccount;
      if(input.orderLink)order.orderLink=input.orderLink;
      if(payment?.reference)order.paymentReference=String(payment.reference).slice(0,80);
      for(const line of lines){
        if(!locked&&Number.isInteger(cartOffers.get(line.id).stock)&&!consumeStock(line.id,line.quantity))
          invalid('Stock changed. Review the available quantities.','cart_changed');
      }
      db.prepare('INSERT INTO orders VALUES(?,?,?,?,?,?)').run(order.id,input.attempt,paymentFingerprint,c?.shop || (input.type==='reseller'?shop.id:null),vendorId,JSON.stringify(order));
      if(payment&&!quoteOnly)paidOrders.push({order,resellerShopId:c?.shop||(input.type==='reseller'?shop.id:null)});
      linkAccount(order);
      if(!nested&&input.orderLink)orderLinks.pay(input.orderLink,order.paid,input.attempt);
      finish();
      return receipt(order);
    } catch (e) {if(!nested)db.exec('ROLLBACK');throw e;}
  }
  function bought(accountId){
    if(!accountId)return [];
    const rows=db.prepare(`SELECT ownership.type, ownership.shop_id, orders.record, checkout_payments.receipt
      FROM buyer_account_orders AS ownership
      LEFT JOIN orders ON orders.id=ownership.order_id
      LEFT JOIN checkout_payments ON json_extract(checkout_payments.receipt,'$.id')=ownership.order_id
      WHERE ownership.account_id=? ORDER BY ownership.paid DESC, ownership.order_id`).all(accountId);
    return rows.map(row=>({type:row.type,shopId:row.shop_id,
      receipt:row.record?receipt(JSON.parse(row.record)):privateBuyerReceipt(JSON.parse(row.receipt))}));
  }
  // A reseller's customers come from their shop; a vendor's from orders placed in the vendor's own shop.
  function customers(owner,vendorShop){
    const id=vendorShop===undefined?ownerShop(owner)?.id:vendorShop;
    if(!id)return [];
    // Reseller buyers stay with the reseller, so a vendor sees only direct orders (no reseller shop).
    const rows=vendorShop===undefined?db.prepare('SELECT record FROM orders WHERE shop=?').all(id):db.prepare('SELECT record FROM orders WHERE vendor=? AND shop IS NULL').all(id);
    return customerSummaries(rows.map(row=>JSON.parse(row.record)));
  }
  // Products that sold at least 3 in the last 30 days, best first.
  function sellingFast({days=30,least=3,most=20}={}) {
    const since=Date.now()-days*86400000,units=new Map();
    for(const row of db.prepare('SELECT record FROM orders ORDER BY rowid DESC LIMIT 5000').all()){
      const order=JSON.parse(row.record);
      if(!(order.paid>=since)||orderStatus(order)==='cancelled')continue;
      for(const line of order.lines||[])units.set(line.id,(units.get(line.id)||0)+(Number(line.quantity)||0));
    }
    return [...units].filter(([,count])=>count>=least).sort((a,b)=>b[1]-a[1]).slice(0,most).map(([id])=>id);
  }
  function list(owner,role,vendorAccount,{grouped=false}={}) {
    if(role==='vendor'&&!vendorAccount)return [];
    const sql=role==='vendor'?"SELECT record FROM orders WHERE json_extract(record,'$.vendorAccount')=?":'SELECT record FROM orders WHERE shop=?';
    const scope=role==='vendor'?vendorAccount:ownerShop(owner)?.id || '';
    const orders=db.prepare(sql+' ORDER BY rowid DESC').all(scope).map(r=>{
      const {trackingKey,vendorAccount,buyer,supportTicket,supportDescription,supportAttachments,sellerSupport,...publicOrder}=JSON.parse(r.record);
      const resellerBuyer=buyer&&{name:buyer.name,phone:buyer.phone,email:buyer.email};
      const result={...publicOrder,sellerSupportTicket:sellerSupport?.[role]?.ticket,buyer:role==='vendor'?buyer:resellerBuyer};
      if(role==='vendor'&&result.channel!=='vendor'){
        const vendorKobo=result.split?.vendorKobo;
        result.totalKobo=vendorKobo??null;
        result.lines=result.lines.map(({unitKobo,supplyKobo,...line})=>line);
        result.split=Number.isInteger(vendorKobo)?{vendorKobo}:null;
        if(result.returnRequest?.decision?.kind==='refund')result.returnRequest.decision.amountKobo=vendorKobo??null;
      }
      return result;
    });
    if(!grouped||!orders.length)return orders;
    const partsById=new Map(orders.map(order=>[order.id,order]));
    const groupedByPart=new Map();
    const checkouts=db.prepare(`SELECT json_extract(receipt,'$.id') AS id, json_extract(receipt,'$.orders') AS parts
      FROM checkout_payments WHERE json_type(receipt,'$.orders')='array'`).all();
    for(const checkout of checkouts){
      const parts=JSON.parse(checkout.parts).map(part=>partsById.get(part.id)).filter(Boolean);
      if(!parts.length)continue;
      const statuses=parts.map(orderStatus);
      const open=statuses.find(status=>status==='delivery-issue')||statuses.find(status=>status==='in-transit')||statuses.find(status=>status==='awaiting-dispatch');
      const status=open||(statuses.includes('delivered')?'delivered':'cancelled');
      const summary={id:checkout.id,parts,channel:parts.some(part=>part.channel==='reseller')?'reseller':parts[0].channel,
        paid:parts[0].paid,buyer:parts.find(part=>!part.digitalProduct)?.buyer||parts[0].buyer,
        paymentMethod:parts[0].paymentMethod,deliveryKobo:parts.reduce((sum,part)=>sum+(part.deliveryKobo??0),0),
        totalKobo:parts.every(part=>Number.isInteger(part.totalKobo))?parts.reduce((sum,part)=>sum+part.totalKobo,0):null,
        lines:parts.flatMap(part=>part.lines),fulfillment:{status}};
      for(const part of parts)groupedByPart.set(part.id,summary);
    }
    return [...new Set(orders.map(order=>groupedByPart.get(order.id)||order))];
  }
  // The vendor who supplies the order and the reseller who sold it can both move it along; each update says who made it.
  function updateFulfillment(vendorAccount,input,resellerOwner='') {
    const id=shortText(input?.id,36),status=shortText(input?.status,24);
    const row=resellerOwner?db.prepare('SELECT record FROM orders WHERE id=? AND shop=?').get(id,ownerShop(resellerOwner)?.id||''):
      db.prepare("SELECT record FROM orders WHERE id=? AND json_extract(record,'$.vendorAccount')=?").get(id,vendorAccount);
    if(!row)invalid('Order unavailable.');
    const order=JSON.parse(row.record);
    const current=orderStatus(order);
    if(current===status)return;
    if(!fulfillmentChoices[current]?.includes(status))invalid('This status cannot follow the current delivery status.');
    const location=shortText(input.location,80);
    const event={status,at:clock(),source:resellerOwner?'Reseller':'Vendor',...(location?{location}:{})};
    order.fulfillment={status,location,events:[...(order.fulfillment?.events||[]),event]};
    if(status==='delivered')order.returnUntil=event.at+2*day;
    const updated=db.prepare('UPDATE orders SET record=? WHERE id=? AND record=?').run(JSON.stringify(order),id,row.record);
    if(!updated.changes)invalid('This order changed. Refresh before saving another update.');
    // Delivery starts the 48-hour hold; a cancelled order gives every share and fee back.
    hooks.onFulfillment?.(id,status,event.at,order);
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
    if(deciding&&request.decision?.kind==='refund')hooks.onRefund?.(id,'Return refunded');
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
    const previousTicket=order.supportTicket;
    if(previousTicket&&!(input.reopen===true&&previousTicket.status==='Resolved'))return previousTicket;
    const category=shortText(input.category,24),description=shortText(input.description,500);
    if(!Object.hasOwn(supportIssueLabels,category)||!description)invalid('Choose an issue and enter a description.');
    const at=clock();
    order.supportTicket=previousTicket?{...previousTicket,status:'Open',category,updatedAt:at,
      events:[...(previousTicket.events||[]),{status:'Open',previousStatus:'Resolved',at,source:'Buyer',note:'The buyer reopened this ticket.'}]}:
      {reference:'SUP-'+row.id,status:'Open',category,at};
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
    hooks.onBuyerProblem?.(row.id,'Buyer asked for help');
    return order.supportTicket;
  }
  function supportCases({query='',status='',offset=0}={}) {
    if(status&&!Object.hasOwn(supportTransitions,status))invalid('Unknown ticket status.');
    const search=shortText(query,100).toLowerCase();
    const start=Math.max(0,Math.min(100000,Number.parseInt(offset,10)||0));
    const rows=db.prepare(`SELECT record FROM orders
      WHERE json_type(record,'$.supportTicket')='object'
      AND (?='' OR json_extract(record,'$.supportTicket.status')=?)
      AND (?='' OR instr(lower(id || ' ' || coalesce(json_extract(record,'$.vendor'),'') || ' ' ||
        coalesce(json_extract(record,'$.supportTicket.reference'),'')),?)>0)
      ORDER BY coalesce(json_extract(record,'$.supportTicket.updatedAt'),json_extract(record,'$.supportTicket.at')) DESC, id
      LIMIT 26 OFFSET ?`).all(status,status,search,search,start);
    return {cases:rows.slice(0,25).map(({record})=>{
      const {id,vendor,lines,supportTicket,supportDescription,supportAttachments}=JSON.parse(record);
      return {order:id,vendor,items:lines.map(({title,quantity})=>({title,quantity})),
        ticket:supportTicket,description:supportDescription,attachmentCount:supportAttachments?.length||0};
    }),next:rows.length>25?start+25:null};
  }
  function updateSupportCase(input) {
    const id=shortText(input?.order,36);
    const row=db.prepare('SELECT record FROM orders WHERE id=?').get(id);
    const order=row&&JSON.parse(row.record);
    const ticket=order?.supportTicket;
    if(!ticket)invalid('Support ticket unavailable.');
    const events=ticket.events||[];
    if(input.revision!==events.length)invalid('This ticket changed. Refresh it before saving.');
    if(!Object.hasOwn(supportTransitions,ticket.status)||!supportTransitions[ticket.status].includes(input.status))
      invalid('This status does not follow the current ticket status.');
    const note=shortText(input.note,500);
    if(!note)invalid('Write an update for the buyer.');
    const at=clock();
    order.supportTicket={...ticket,status:input.status,updatedAt:at,
      events:[...events,{status:input.status,previousStatus:ticket.status,note,at,source:'Aksistant support'}]};
    const saved=db.prepare('UPDATE orders SET record=? WHERE id=? AND record=?').run(JSON.stringify(order),id,row.record);
    if(!saved.changes)invalid('This ticket changed. Refresh it before saving.');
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
    if(!Object.hasOwn(supportIssueLabels,category)||!description)invalid('Choose an issue and describe what happened.');
    order.sellerSupport??={};
    if(order.sellerSupport[role])return order.sellerSupport[role].ticket;
    const ticket={reference:'SUP-'+randomUUID(),status:'Open',category,at:clock()};
    order.sellerSupport[role]={ticket,description};
    if(!db.prepare('UPDATE orders SET record=? WHERE id=? AND record=?').run(JSON.stringify(order),id,row.record).changes)invalid('The order changed. Reopen it and try again.');
    return ticket;
  }
  function tracking(input) {
    const {paid,fulfillment,returnUntil,returnRequest,supportTicket,vendorAccount,digitalProduct,receivedAt,paymentMethod}=JSON.parse(buyerOrder(input).record);
    for(const event of fulfillment?.events||[])if(event.source==='Reseller')event.source='Seller';
    return {paid,fulfillment,returnUntil,returnRequest,supportTicket,digital:Boolean(digitalProduct),returnsEnabled:Boolean(vendorAccount&&!digitalProduct),
      ...(receivedAt?{receivedAt}:{}),canConfirm:paymentMethod!=='Demo payment'&&!receivedAt&&!returnRequest&&orderStatus({fulfillment})!=='cancelled'};
  }
  // Anyone with an order ID can see what a receipt shows: items, prices and where the order is. The buyer's details and
  // the key that confirms, returns or downloads stay out of it. The app shortens IDs to 12 characters, so those work too.
  const publicReceipt=record=>{const {buyer,trackingKey,returnRequest,paymentMethod,fulfillment,...shown}=receipt(record);return {...shown,fulfillment:{status:orderStatus(record)}};};
  function publicOrder(input){
    const id=shortText(input?.id,36).replace(/^#/,'').toLowerCase();
    if(!/^[a-f0-9-]{12,36}$/.test(id))invalid('Enter the full order ID from your receipt.');
    const pattern=id+'%';
    const found=[...db.prepare('SELECT record FROM orders WHERE id LIKE ? LIMIT 2').all(pattern).map(row=>publicReceipt(JSON.parse(row.record))),
      ...db.prepare("SELECT receipt FROM checkout_payments WHERE json_type(receipt,'$.orders')='array' AND json_extract(receipt,'$.id') LIKE ? LIMIT 2").all(pattern).map(row=>{
        const {buyer,trackingKey,paymentMethod,orders,...shown}=JSON.parse(row.receipt);
        return {...shown,orders:orders.map(part=>{
          const current=db.prepare('SELECT record FROM orders WHERE id=?').get(part.id);
          return {...(part.vendor?{vendor:part.vendor}:{}),...(part.vendorNumber?{vendorNumber:part.vendorNumber}:{}),...publicReceipt(current?JSON.parse(current.record):part)};
        })};
      })];
    if(found.length!==1)invalid('I can’t find an order with that ID. Check it and try again.');
    return privateBuyerReceipt(found[0]);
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
    if(order.receivedAt)invalid('You confirmed this order arrived, so a return can’t be requested. Get help with this order instead.');
    const reason=shortText(input.reason,24);
    if(!Object.hasOwn(returnLabels,reason))invalid('Choose a reason for the return.');
    if(orderStatus(order)==='cancelled')invalid('This order has been cancelled.');
    order.returnRequest={reference:"RET-"+row.id,reason,note:shortText(input.note,500),at};
    const result=db.prepare('UPDATE orders SET record=? WHERE id=? AND record=?').run(JSON.stringify(order),row.id,row.record);
    if(!result.changes)invalid('The order changed. Reopen tracking and try again.');
    hooks.onBuyerProblem?.(row.id,'Return requested');
    return order.returnRequest;
  }
  // Only the buyer, holding the private tracking link, can say the order arrived. That releases the earnings.
  function confirmReceived(input) {
    const row=buyerOrder(input);
    const order=JSON.parse(row.record);
    if(order.receivedAt)return {receivedAt:order.receivedAt};
    if(order.paymentMethod==='Demo payment')invalid('This order was not paid through Aksistant.');
    if(order.returnRequest)invalid('A return is open for this order.');
    if(orderStatus(order)==='cancelled')invalid('This order has been cancelled.');
    order.receivedAt=clock();
    if(!db.prepare('UPDATE orders SET record=? WHERE id=? AND record=?').run(JSON.stringify(order),row.id,row.record).changes)invalid('The order changed. Reopen tracking and try again.');
    hooks.onBuyerReceived?.(row.id);
    return {receivedAt:order.receivedAt};
  }
  // What the reseller keeps from a cart after Aksistant's fee, worked out per order the same way as at payment.
  function sellerEarnings(shop,items,supplierOf){
    const promo=shop.promotion,rate=rates(),quantity=new Map(items);
    const offers=items.map(([id])=>lookup(id)||invalid('A product is no longer available.'));
    return checkoutGroups(offers,promo?.product,supplierOf).reduce((sum,group)=>{
      const [first]=group;
      if(promo&&first.id===promo.product)
        return sum+campaignSplit(first.smartEarn,quantity.get(first.id),promo.units,Math.min(promo.fee_percent,rate.resellerPercent)).resellerNetKobo;
      const grossKobo=group.reduce((total,offer)=>total+(Math.max(shop.prices?.[offer.id]??0,minShopPrice(offer))-offer.supplyKobo)*quantity.get(offer.id),0);
      return sum+grossKobo-feeKobo(grossKobo,rate.resellerPercent);
    },0);
  }
  // The buyer's receipt for a payment attempt, whether it became one order or several.
  function receiptFor(attempt){
    const checkout=db.prepare('SELECT receipt FROM checkout_payments WHERE attempt=?').get(attempt);
    if(checkout)return privateBuyerReceipt(JSON.parse(checkout.receipt));
    const order=db.prepare('SELECT record FROM orders WHERE attempt=?').get(attempt);
    return order?receipt(JSON.parse(order.record)):null;
  }
  return {place,receiptFor,sellerEarnings,publicOrder,sellingFast,quote:(input,held=null)=>place(input,false,'',held,true),start,creditListing,listingCredit,active,campaignOverview,manageCampaign,campaignShop,list,bought,customers,updateFulfillment,tracking,digitalDownload,requestReturn,confirmReceived,requestSupport,supportCases,updateSupportCase,sellerSupport,acknowledgeReturn,decideReturn};
}
