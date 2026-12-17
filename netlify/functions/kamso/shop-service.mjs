import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { hasProfitSharing, minShopPrice, offerById, offers, restoreShopItems, validShopPrice } from './shop-pricing.mjs';
import {sellerStatusUpdates} from './order-status.mjs';
import {deliveryFees} from './delivery-quote.mjs';
import {digitalCatalogue,maxCatalogueRequest} from './digital-catalogue.mjs';
import {previewDownload} from './digital-delivery.mjs';
import {orderStore} from './order-service.mjs';
import {createMonnifyCheckout} from './monnify-checkout.mjs';
import {createOrderAccounts,demoAccountProvider} from './order-accounts.mjs';
import {studioFormats} from './studio-credits.mjs';
import {waitingDays} from './reward-model.mjs';
import {logoMaxBytes,logoRequestLimit} from './storefront-brand.mjs';

export const demoVendors = {
  'studio-house': {name:'Studio House', items:['flask','tote']},
  'paper-room': {name:'Paper Room', items:['journal','budget-planner']}
};
export function createShopService(file,{origin,cookiePath="/api",supportToken,clock=Date.now,monnifyConfig,devTesting=false,listingReview=true,onSale,onBuyerReceived,onBuyerProblem,onDelivered,onReversed,feeRates}={}) {
  const db = new DatabaseSync(file);
  db.exec('CREATE TABLE IF NOT EXISTS shops (id TEXT PRIMARY KEY, owner TEXT UNIQUE, name TEXT, items TEXT)');
  db.exec('CREATE TABLE IF NOT EXISTS smart_earn_access (owner TEXT PRIMARY KEY, verified INTEGER NOT NULL, enrolled INTEGER NOT NULL)');
  db.exec('CREATE TABLE IF NOT EXISTS vendor_preview_shops (id TEXT PRIMARY KEY, owner TEXT UNIQUE, name TEXT NOT NULL)');
  const vendorColumns=db.prepare('PRAGMA table_info(vendor_preview_shops)').all();
  if(!vendorColumns.some(column=>column.name==='username'))db.exec('ALTER TABLE vendor_preview_shops ADD COLUMN username TEXT');
  db.exec('CREATE TABLE IF NOT EXISTS shop_brands (owner TEXT, role TEXT, name TEXT, color TEXT, logo TEXT, PRIMARY KEY(owner,role))');
  db.exec(`CREATE TABLE IF NOT EXISTS order_links (
    id TEXT PRIMARY KEY, owner TEXT NOT NULL, type TEXT NOT NULL, shop TEXT NOT NULL,
    items TEXT NOT NULL, titles TEXT NOT NULL, created INTEGER NOT NULL, opened INTEGER, paid INTEGER)`);
  const linkColumns=new Set(db.prepare('PRAGMA table_info(order_links)').all().map(column=>column.name));
  for(const column of ['checkout','deactivated']){
    if(!linkColumns.has(column))db.exec('ALTER TABLE order_links ADD COLUMN '+column+' INTEGER');
  }
  if(!linkColumns.has('views')){
    db.exec('ALTER TABLE order_links ADD COLUMN views INTEGER NOT NULL DEFAULT 0');
    db.exec('UPDATE order_links SET views=1 WHERE opened IS NOT NULL');
  }
  if(!linkColumns.has('revision'))db.exec('ALTER TABLE order_links ADD COLUMN revision INTEGER NOT NULL DEFAULT 1');
  const linkLifetime=24*60*60*1000;
  const vendorShopClosed=(type,id,linkId,cookie)=>type==='vendor'&&!linkId&&!Object.hasOwn(demoVendors,id)&&
    db.prepare('SELECT owner FROM vendor_preview_shops WHERE id=?').get(id)?.owner!==cookie;
  const linkState=(link,at=clock())=>link.paid!==null?'paid':link.deactivated!==null?'deactivated':at>=link.created+linkLifetime?'expired':'active';
  const findLink=(id,type,shop)=>db.prepare('SELECT * FROM order_links WHERE id=? AND type=? AND shop=?').get(id,type,shop);
  const brandFor=owner=>db.prepare(`SELECT name,color,logo FROM shop_brands WHERE owner=?
    ORDER BY CASE role WHEN 'shared' THEN 0 WHEN 'reseller' THEN 1 ELSE 2 END LIMIT 1`).get(owner||'');
  const catalogue=digitalCatalogue(db,{review:listingReview,clock});
  const lookup=(id,version)=>offerById(id)||catalogue.byId(id,version);
  const vendorPreview=owner=>db.prepare('SELECT id,name,username FROM vendor_preview_shops WHERE owner=?').get(owner||'');
  function storedItems(shop) {
    const contents = JSON.parse(shop.items);
    return {...restoreShopItems(Array.isArray(contents) ? {items:contents} : contents,[...offers,...catalogue.live()]),versions:contents.versions||{}};
  }
  function pendingItems({items,versions}){
    return items.filter(id=>{const version=lookup(id)?.version;return version&&versions[id]!==version;});
  }
  // Reseller shops that sell any of these products. Which comes first changes every day, so no shop is always on top.
  function shopsSelling(products,viewer){
    const wanted=new Set(products),day=Math.floor(clock()/86400000);
    const turn=id=>createHash('sha256').update(day+':'+id).digest('hex');
    return db.prepare('SELECT id,owner FROM shops').all().filter(row=>row.owner!==viewer).sort((a,b)=>turn(a.id)<turn(b.id)?-1:1).reduce((found,row)=>{
      if(found.length>=4)return found;
      const shop=getShop('reseller',row.id);
      const items=(shop?.items||[]).filter(id=>wanted.has(id)&&Number.isSafeInteger(shop.prices?.[id])&&lookup(id)&&lookup(id).stock!==0);
      if(items.length)found.push({id:row.id,name:brandFor(row.owner)?.name||shop.name,count:items.length,title:lookup(items[0]).title,priceKobo:Math.min(...items.map(id=>shop.prices[id]))});
      return found;
    },[]);
  }
  function getShop(type, id) {
    if (type === 'vendor' && Object.hasOwn(demoVendors,id)) return {type,id,...demoVendors[id]};
    if(type==='vendor'){
      const preview=db.prepare('SELECT id,name FROM vendor_preview_shops WHERE id=?').get(id);
      return preview?{type,id,name:preview.name,items:[...(devTesting?[]:demoVendors['studio-house'].items),...catalogue.byVendor(id).map(offer=>offer.id)],vendorAccount:id}:null;
    }
    if (type !== 'reseller') return null;
    const shop = db.prepare('SELECT id,name,items,owner FROM shops WHERE id=?').get(id);
    if(!shop)return null;
    const saved=storedItems(shop),pending=new Set(pendingItems(saved));
    const items=saved.items.filter(id=>!pending.has(id));
    const prices=Object.fromEntries(items.map(id=>[id,saved.prices[id]]));
    const originalPrices={};
    const campaign=orders.active(shop.owner);
    const offer=campaign&&lookup(campaign.product);
    const promotion=campaign?.status==='active'&&offer&&items.includes(offer.id)&&(offer.version||'')===campaign.offer_version?campaign:null;
    if(promotion){
      const price=offer.supplyKobo;
      if(price<prices[offer.id])originalPrices[offer.id]=prices[offer.id];
      prices[offer.id]=price;
    }
    return {id:shop.id,name:shop.name,type,items,prices,originalPrices,promotion};
  }
  const orders=orderStore(db,demoVendors,getShop,clock,lookup,catalogue.consumeStock,{
    check(input){
      const link=findLink(input.orderLink,input.type,input.id);
      const state=link?linkState(link):'unavailable';
      if(state!=='active')throw Object.assign(new RangeError('This order link is no longer available.'),{code:'order_link_'+state});
      if((input.linkRevision??1)!==link.revision)throw Object.assign(new RangeError('The seller updated this order link. Review the new cart.'),{code:'link_items_changed'});
    },
    pay(id,paid,attempt){
      db.prepare('UPDATE order_links SET opened=COALESCE(opened,?),checkout=COALESCE(checkout,?),paid=? WHERE id=?').run(paid,paid,paid,id);
      // This runs while the payment is being saved. A missing tracking link must never undo the order.
      try{const link=db.prepare('SELECT type,shop FROM order_links WHERE id=?').get(id);accounts.linkPaid({link:id,...link,attempt});}
      catch(error){console.error('Tracking link failed for order link',id,error.message);}
    }
  },{
    // Each paid order's shares go to the money service: who sold it, who supplied it, and Aksistant's fee.
    onPaid(saved,payment){
      if(!onSale)return;
      saved.forEach(({order,resellerShopId},index)=>{
        const resellerOwner=resellerShopId?db.prepare('SELECT owner FROM shops WHERE id=?').get(resellerShopId)?.owner:null;
        const vendorOwner=order.vendorAccount?db.prepare('SELECT owner FROM vendor_preview_shops WHERE id=?').get(order.vendorAccount)?.owner:null;
        // Each share is whole; Aksistant's fee on it is taken when it is released (see earnings.mjs).
        const split=order.split;
        const resellerKobo=split?split.grossKobo:0;
        const vendorKobo=split?split.vendorKobo:order.totalKobo;
        try{onSale({orderId:order.id,totalKobo:order.totalKobo,feeKobo:order.totalKobo-vendorKobo-resellerKobo,
          providerFeeKobo:index===0?payment.providerFeeKobo||0:0,method:order.paymentMethod,paidAt:order.paid,
          title:order.lines.map(line=>line.quantity+' × '+line.title).join(', '),digital:Boolean(order.digitalProduct),reference:order.paymentReference||'',
          shares:[{role:'vendor',owner:vendorOwner,amount:vendorKobo,fee:order.fees?.vendorFeeKobo||0},
            {role:'reseller',owner:resellerOwner,amount:resellerKobo,fee:order.fees?.resellerFeeKobo||0}]});}
        // The order stands even if the books could not be updated; the error is logged for the team.
        catch(error){console.error('Recording sale earnings failed for order',order.id,error.message);}
      });
    },
    onBuyerReceived:id=>onBuyerReceived?.(id),
    onBuyerProblem:(id,reason)=>onBuyerProblem?.(id,reason),
    // The seller marked it delivered (the hold starts) or cancelled it (everything goes back).
    onFulfillment:(id,status,at,order)=>{if(status==='delivered'){onDelivered?.(id,at);if(order?.orderAccount||order?.orderLink)accounts.delivered(order.orderAccount||order.orderLink);}if(status==='cancelled')onReversed?.(id,'Order cancelled');},
    onRefund:(id,reason)=>onReversed?.(id,reason),
    ...(feeRates?{feeRates}:{})
  });
  // Buyers pay through Monnify. On Dev without its sandbox keys checkout says it is unavailable; never a free order.
  // Only the local sandbox, which passes no Monnify config, simulates payment.
  const monnifyPay=monnifyConfig?createMonnifyCheckout(db,orders,{...monnifyConfig,origin,clock}):null;
  const payments=monnifyPay;
  // Account numbers for single orders. Off on Dev until Monnify's accounts are tested; the sandbox makes up numbers.
  const accounts=createOrderAccounts(db,orders,{getShop,lookup,clock,holdStock:catalogue.consumeStock,returnStock:catalogue.returnStock,
    supplierOf:offer=>offer.vendorId||Object.keys(demoVendors).find(key=>demoVendors[key].items.includes(offer.id)),
    provider:monnifyConfig||devTesting?null:demoAccountProvider()});
  const ownerShop=owner=>db.prepare('SELECT id,name,items FROM shops WHERE owner=?').get(owner||'');
  const access=owner=>db.prepare('SELECT verified,enrolled FROM smart_earn_access WHERE owner=?').get(owner||'');
  db.exec(`CREATE TABLE IF NOT EXISTS kamso_credit_events (
    owner TEXT NOT NULL, event TEXT NOT NULL, kind TEXT NOT NULL, day TEXT NOT NULL,
    amount INTEGER NOT NULL, PRIMARY KEY(owner,event))`);
  // One row per day a member unlocked their daily credit. It waits there until it is claimed.
  db.exec(`CREATE TABLE IF NOT EXISTS daily_credits (
    owner TEXT NOT NULL, day TEXT NOT NULL, claimed INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(owner,day));
    INSERT OR IGNORE INTO daily_credits SELECT owner,last_day,1 FROM earn_credits WHERE last_day<>'';`);
  // The first day the week view covers, so days before it are never shown as missed.
  if(!db.prepare('PRAGMA table_info(earn_credits)').all().some(column=>column.name==='daily_since'))
    db.exec("ALTER TABLE earn_credits ADD COLUMN daily_since TEXT NOT NULL DEFAULT ''");
  const dailyRecord=owner=>({since:db.prepare('SELECT daily_since FROM earn_credits WHERE owner=?').get(owner||'')?.daily_since||'',
    days:db.prepare('SELECT day,claimed FROM daily_credits WHERE owner=? ORDER BY day DESC LIMIT 90').all(owner||'').map(row=>({day:row.day,claimed:Boolean(row.claimed)}))});
  const unlockDaily=(owner,day)=>db.prepare('INSERT OR IGNORE INTO daily_credits(owner,day) VALUES(?,?)').run(owner,day);
  // Adds one credit for each unlocked day that is still waiting. Returns the days it paid for.
  function claimDaily(owner,today){
    db.exec('BEGIN IMMEDIATE');
    try{
      const days=waitingDays(dailyRecord(owner).days,today);
      for(const day of days)db.prepare('UPDATE daily_credits SET claimed=1 WHERE owner=? AND day=?').run(owner,day);
      if(days.length)db.prepare(`INSERT INTO earn_credits(owner,balance,last_day) VALUES(?,?,?)
        ON CONFLICT(owner) DO UPDATE SET balance=balance+excluded.balance,last_day=MAX(last_day,excluded.last_day)`).run(owner,days.length,days.at(-1));
      db.exec('COMMIT');return days;
    }catch(error){db.exec('ROLLBACK');throw error;}
  }
  const credits=owner=>db.prepare('SELECT balance,welcomed,last_day,studio_only FROM earn_credits WHERE owner=?').get(owner||'');
  const hasOwner=owner=>ownerShop(owner)||access(owner)||vendorPreview(owner)||credits(owner)||brandFor(owner,'reseller')||brandFor(owner,'vendor');
  const currentDay=()=>new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Africa/Lagos'}).format(new Date());
  function creditEvent(owner,event,kind,amount){
    db.exec('BEGIN IMMEDIATE');
    try{
      const day=currentDay();
      const previous=db.prepare('SELECT kind,amount FROM kamso_credit_events WHERE owner=? AND event=?').get(owner,event);
      if(previous){db.exec('COMMIT');return previous.kind===kind&&previous.amount===amount?'repeat':'conflict';}
      if(amount>0&&db.prepare('SELECT 1 FROM kamso_credit_events WHERE owner=? AND kind=? AND day=?').get(owner,kind,day)){
        db.exec('COMMIT');return 'limit';
      }
      db.prepare('INSERT INTO earn_credits(owner,balance) VALUES(?,0) ON CONFLICT(owner) DO NOTHING').run(owner);
      // Spending in Studio uses Studio-only (welcome) credits first.
      if(!db.prepare('UPDATE earn_credits SET balance=balance+?, studio_only=MAX(0,studio_only+MIN(?,0)) WHERE owner=? AND balance+?>=0').run(amount,amount,owner,amount).changes){
        db.exec('ROLLBACK');return 'insufficient';
      }
      db.prepare('INSERT INTO kamso_credit_events VALUES(?,?,?,?,?)').run(owner,event,kind,day,amount);
      db.exec('COMMIT');return 'applied';
    }catch(error){db.exec('ROLLBACK');throw error;}
  }
  const cookieHeader=owner=>({'Set-Cookie':'kamso_owner='+owner+'; HttpOnly; SameSite=Strict; Path='+cookiePath+'; Max-Age=31536000'+(origin?.startsWith('https://')?'; Secure':'')});
  function smartStatus(owner) {
    const eligibility=access(owner),shop=ownerShop(owner),campaigns=orders.campaignOverview(owner);
    const campaign=campaigns.find(item=>['active','paused'].includes(item.status))||null;
    return {verified:!devTesting&&Boolean(eligibility?.verified),...(devTesting?{testing:true}:{}),enrolled:Boolean(eligibility?.enrolled),
      credits:credits(owner)?.balance||0,
      // Credits that can lower a campaign fee: welcome credits are for Studio only.
      feeCredits:Math.max(0,(credits(owner)?.balance||0)-(credits(owner)?.studio_only||0)),
      welcomed:Boolean(credits(owner)?.welcomed),daily:dailyRecord(owner),
      items:shop?getShop('reseller',shop.id).items.filter(id=>hasProfitSharing(lookup(id))):[],
      pendingItems:shop?pendingItems(storedItems(shop)):[],
      campaign,campaigns};
  }
  const digest=value=>createHash('sha256').update(value).digest();
  const supportCredential=typeof supportToken==='string'&&supportToken.length>=24?digest('Bearer '+supportToken):null;
  // Dev has no identity checks yet. A signed-in tester may sell, and is never marked as verified.
  // A signed-in Dev account already has its own owner id (set by the server), even before it owns anything here.
  const ownerFor=(req,cookie)=>cookie&&(hasOwner(cookie)||req.kamsoTester===true)?cookie:randomUUID();
  const cleared=(req,owner)=>devTesting?req.kamsoTester===true:Boolean(access(owner)?.verified);
  const shopApi=async function(req,res,url) {
    const json = (status,body,headers={}) => {
      res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store',...headers});
      res.end(JSON.stringify(body));
    };
    const cookie=req.headers.cookie?.match(/(?:^|; )kamso_owner=([a-f0-9-]{36})(?:;|$)/)?.[1];
    accounts.sweep();
    const supportRoute=url.pathname==='/api/support-queue';
    if(supportRoute){
      if(!supportCredential)return json(404,{error:'Support queue is unavailable in this preview.'});
      if(!timingSafeEqual(digest(req.headers.authorization||''),supportCredential))
        return json(401,{error:'Enter the support access key.'});
      if(req.method==='GET'){
        try{return json(200,orders.supportCases(Object.fromEntries(url.searchParams)));}
        catch(error){if(error instanceof RangeError)return json(400,{error:error.message});throw error;}
      }
    }
    if (req.method === 'GET') {
      if(url.pathname==='/api/shop-brand')return json(200,brandFor(cookie,url.searchParams.get('role'))||null);
      if(url.pathname==='/api/shop'&&url.searchParams.get('view')==='order-links'){
        const type=url.searchParams.get('type');
        const links=db.prepare('SELECT id,type,shop,items,titles,created,opened,checkout,paid,deactivated,views,revision FROM order_links WHERE owner=? AND type=? ORDER BY created DESC').all(cookie||'',type);
        return json(200,links.map(link=>({...link,state:linkState(link),expires:link.created+linkLifetime,items:JSON.parse(link.items),titles:JSON.parse(link.titles)})));
      }
      if(url.pathname==='/api/shop'&&url.searchParams.get('view')==='order-accounts')
        return json(200,{enabled:accounts.enabled,simulated:accounts.simulated,accounts:accounts.list(cookie)});
      if(url.pathname==='/api/catalogue'&&url.searchParams.get('view')==='shops')
        return json(200,shopsSelling((url.searchParams.get('products')||'').split(',').slice(0,40),cookie));
      if(url.pathname==='/api/catalogue'&&url.searchParams.get('view')==='selling')return json(200,orders.sellingFast());
      if(url.pathname==='/api/catalogue')return json(200,catalogue.live());
      if (url.pathname==='/api/smart-earn') return json(200,smartStatus(cookie));
      if (url.pathname==='/api/orders') {
        if(url.searchParams.get('view')==='customers')return json(200,url.searchParams.get('role')==='vendor'?orders.customers(cookie,vendorPreview(cookie)?.id||''):orders.customers(cookie));
        const role=url.searchParams.get('role');
        if (!['reseller','vendor'].includes(role)) return json(400,{error:'Unknown demo role'});
        return json(200,orders.list(cookie,role,vendorPreview(cookie)?.id,{grouped:url.searchParams.get('grouped')==='1'}));
      }
      const type=url.searchParams.get('type'), id=url.searchParams.get('id');
      const shop=type==='campaign' ? orders.campaignShop(id) : getShop(type,id);
      if(!shop)return json(404,{error:'Shop unavailable'});
      const linkId=url.searchParams.get('link');
      // Vendors share their products through a reseller shop, so a vendor's own shop link no longer sells.
      // Order links and the vendor's own view of its products still work.
      if(vendorShopClosed(type,id,linkId,cookie))return json(410,{error:'This shop link is no longer available.',code:'vendor_shop_closed'});
      let link=linkId?findLink(linkId,type,id):null;
      let linkPaymentCheckFailed=false;
      if(link&&link.paid===null&&payments&&url.searchParams.get('refreshPayment')==='1'){
        try{await payments.refreshLink(linkId);}
        catch{linkPaymentCheckFailed=true;}
        link=findLink(linkId,type,id);
      }
      const linkStatus=linkId?(link?linkState(link):'unavailable'):null;
      const linkPaymentStatus=linkStatus==='active'?payments?.statusForLink(linkId):undefined;
      if(linkStatus==='active'&&link.owner!==cookie)db.prepare('UPDATE order_links SET opened=COALESCE(opened,?),views=views+? WHERE id=?').run(clock(),url.searchParams.get('pageView')==='1'?1:0,linkId);
      const {vendorAccount,promotion,resellerShopId,offers:campaignOffers,...visibleShop}=shop;
      const vendor=type==='vendor';
      const brandOwner=vendor?db.prepare('SELECT owner FROM vendor_preview_shops WHERE id=?').get(id)?.owner:
        db.prepare('SELECT owner FROM shops WHERE id=?').get(resellerShopId||id)?.owner;
      const username=vendor?vendorPreview(brandOwner)?.username:ownerShop(brandOwner)?.name;
      const branding=brandFor(brandOwner);
      const supplierGroups=new Map();
      const buyerOffers=(campaignOffers||shop.items.map(id=>lookup(id)).filter(Boolean)).map(offer=>{
        const {vendorName,vendorId,supplyKobo,smartEarn,...publicOffer}=offer;
        const supplier=vendorId||Object.keys(demoVendors).find(key=>demoVendors[key].items.includes(offer.id));
        if(!supplierGroups.has(supplier))supplierGroups.set(supplier,supplierGroups.size+1);
        return {...publicOffer,price:(visibleShop.prices?.[offer.id]??offer.price*100)/100,supplierGroup:supplierGroups.get(supplier)};
      });
      return json(200,{...visibleShop,...(vendor?{name:branding?.name||username||'Shop'}:{}),username,...(linkStatus?{orderLinkState:linkStatus}:{}),...(linkStatus==='active'?{linkedItems:JSON.parse(link.items),linkRevision:link.revision,linkPaymentStatus,...(linkPaymentStatus&&payments?.linkPayment?{linkPayment:payments.linkPayment(linkId)}:{})}:{}),...(linkPaymentCheckFailed?{linkPaymentCheckFailed}:{}),branding,promotedProduct:promotion?.product,offers:buyerOffers,...(payments?{paymentMode:payments.enabled?(payments.mode||'monnify-test'):'unavailable'}:{})});
    }
    if (req.method !== 'POST' || req.headers.origin !== (origin||'http://' + req.headers.host) ||
        !req.headers['content-type']?.startsWith('application/json')) return json(403,{error:'Request unavailable'});
    const limit=url.pathname==='/api/shop-brand'?logoRequestLimit:url.pathname==='/api/catalogue'?maxCatalogueRequest:url.pathname==='/api/fulfillment'?3*1024*1024:4096;
    let data='';
    for await (const part of req) {
      data += part;
      if (data.length>limit) return json(413,{error:'Shop is too large'});
    }
    let value;
    try { value=JSON.parse(data); } catch { return json(400,{error:'Invalid shop'}); }
    if(supportRoute){
      try{return json(200,orders.updateSupportCase(value));}
      catch(error){if(error instanceof RangeError)return json(409,{error:error.message});throw error;}
    }
    if(url.pathname==='/api/catalogue'){
      const vendor=vendorPreview(cookie);
      if(!vendor)return json(403,{error:devTesting?'Your vendor shop isn’t open yet. Go back and try again.':'Complete identity verification and open your vendor shop first.'});
      try{
        // Ordinary settings and withdrawing an existing listing are not a
        // sample-verification trigger. Publishing new/updated listings needs
        // already-established verification; order servicing is unaffected.
        if(value?.action==='withdraw'){catalogue.withdraw(vendor.id,value.id);return json(200,{withdrawn:true});}
        if(value?.action==='reviews')return json(200,{reviewing:catalogue.reviewing,listings:catalogue.reviewStates(vendor.id)});
        if(value?.action==='delivery-rates'){catalogue.saveDeliveryRates(vendor.id,value.groups);return json(200,{saved:true});}
        if(!cleared(req,cookie))return json(403,{error:devTesting?'Sign in and open your vendor shop first.':'Complete identity verification and open your vendor shop first.'});
        if(value?.action==='photos')return json(200,{updated:catalogue.setPhotos(vendor.id,value.photos),reviewing:catalogue.reviewing});
        // Credits lower one of the vendor's own published listings' fee for 7 days. Only a verified vendor gets here.
        if(value?.action==='credit-listing'){
          if(!catalogue.byVendor(vendor.id).some(offer=>offer.id===value.id))return json(404,{error:'Choose one of your published listings.'});
          try{
            const credit=orders.creditListing(cookie,value.id,value.credits);
            const left=credits(cookie);
            return json(200,{credit,creditsRemaining:left?.balance||0,feeCredits:Math.max(0,(left?.balance||0)-(left?.studio_only||0))});
          }catch(error){if(error instanceof RangeError)return json(409,{error:error.message});throw error;}
        }
        if(value?.action==='listing-credits')return json(200,{credits:catalogue.byVendor(vendor.id).map(offer=>orders.listingCredit(offer.id)).filter(Boolean)});
        if(value?.action==='publish'){
          const saved=await catalogue.publish(vendor,value);
          // The credit for listing a product comes when it goes live, so a listing staff turn down doesn’t earn one.
          if(saved.status!=='pending')creditEvent(cookie,'catalogue:'+saved.id,'catalogue',1);
          return json(200,saved);
        }
        return json(400,{error:'Unknown catalogue action.'});
      }catch(error){if(error instanceof RangeError)return json(409,{error:error.message});throw error;}
    }
    if(url.pathname==='/api/shop-brand'){
      const {role,name,color,logo}=value||{};
      if(!['vendor','reseller'].includes(role)||typeof name!=='string'||!name.trim()||name.trim().length>60||
         typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color)||typeof logo!=='string'||
         (logo&&(!/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(logo)||Buffer.from(logo.split(',')[1],'base64').length>logoMaxBytes))){
        return json(400,{error:'Check your shop name, color and logo.'});
      }
      const owner=ownerFor(req,cookie);
      db.prepare('INSERT INTO shop_brands VALUES(?,?,?,?,?) ON CONFLICT(owner,role) DO UPDATE SET name=excluded.name,color=excluded.color,logo=excluded.logo').run(owner,'shared',name.trim(),color,logo);
      return json(200,{name:name.trim(),color,logo},cookieHeader(owner));
    }
    if(url.pathname==='/api/vendor-preview'){
      if(typeof value?.name!=='string'||!value.name.trim())return json(400,{error:'Enter a shop name.'});
      const owner=ownerFor(req,cookie);
      const id=vendorPreview(owner)?.id||randomUUID();
      const username=typeof value.username==='string'&&/^[a-zA-Z0-9._]{2,24}$/.test(value.username)?value.username:null;
      db.prepare(`INSERT INTO vendor_preview_shops(id,owner,name,username) VALUES(?,?,?,?)
        ON CONFLICT(owner) DO UPDATE SET name=excluded.name,username=COALESCE(excluded.username,username)`)
        .run(id,owner,value.name.trim().slice(0,80),username);
      return json(200,{id},cookieHeader(owner));
    }
    if(url.pathname==='/api/shop'&&['create-order-link','edit-order-link'].includes(value?.action)){
      const {type,id,items}=value;
      const editing=value.action==='edit-order-link';
      // Vendors sell to customers as resellers, from their reseller shop. Links made before that rule keep working.
      if(type==='vendor'&&!editing)return json(403,{error:'Create this order from your reseller shop.',code:'reseller_shop_needed'});
      const owned=type==='vendor'?vendorPreview(cookie):type==='reseller'?ownerShop(cookie):null;
      if(!owned||owned.id!==id)return json(403,{error:'Shop access required.'});
      const shop=getShop(type,id);
      if(!Array.isArray(items)||!items.length||new Set(items.map(line=>line?.[0])).size!==items.length||
         items.some(line=>!Array.isArray(line)||line.length!==2||!shop.items.includes(line[0])||
           !Number.isInteger(line[1])||line[1]<1||line[1]>Math.min(99,lookup(line[0])?.stock??99))){
        return json(409,{error:'Review your selected products and stock.'});
      }
      const titles=items.map(([item])=>lookup(item).title);
      if(editing){
        const result=db.prepare('UPDATE order_links SET items=?,titles=?,revision=revision+1 WHERE id=? AND owner=? AND type=? AND shop=? AND revision=? AND paid IS NULL AND deactivated IS NULL AND created>?')
          .run(JSON.stringify(items),JSON.stringify(titles),value.link||'',cookie,type,id,Number(value.revision)||0,clock()-linkLifetime);
        if(!result.changes)return json(409,{error:'This link changed or is no longer active. Refresh Created orders and try again.'});
        return json(200,{id:value.link});
      }
      const linkId=randomUUID();
      db.prepare('INSERT INTO order_links(id,owner,type,shop,items,titles,created) VALUES(?,?,?,?,?,?,?)')
        .run(linkId,cookie,type,id,JSON.stringify(items),JSON.stringify(titles),clock());
      return json(201,{id:linkId});
    }
    if(url.pathname==='/api/shop'&&value?.action==='buyer-order'){
      try{return json(200,accounts.purchase(value.account,value.key));}
      catch(error){if(error instanceof RangeError)return json(404,{error:error.message});throw error;}
    }
    if(url.pathname==='/api/shop'&&['order-earnings','order-delivery-fee','review-order-account','create-order-account','cancel-order-account','simulate-order-account'].includes(value?.action)){
      const shop=ownerShop(cookie);
      if(!shop)return json(403,{error:'Shop access required.'});
      try{
        if(value.action==='order-earnings')return json(200,accounts.earnings(shop.id,value.items));
        if(value.action==='order-delivery-fee')return json(200,accounts.deliveryFee(shop.id,value));
        if(value.action==='review-order-account')return json(200,accounts.review(shop.id,value));
        if(value.action==='create-order-account')return json(201,await accounts.create(cookie,shop.id,value));
        if(value.action==='cancel-order-account')return json(200,accounts.cancel(cookie,value.account));
        return json(200,accounts.simulate(cookie,value.account));
      }catch(error){
        if(error instanceof RangeError)return json(409,{error:error.message,code:error.code,field:error.field});
        console.error('Order account failed:',error?.name||'Error',String(error?.message||'').slice(0,240));
        return json(503,{error:'Could not create the account number. Nothing was charged. Try again in a moment.'});
      }
    }
    if(url.pathname==='/api/shop'&&value?.action==='order-link-checkout'){
      const {type,id,link}=value;
      if(typeof link!=='string'||typeof type!=='string'||typeof id!=='string')return json(400,{error:'Order link unavailable.'});
      const started=clock();
      db.prepare('UPDATE order_links SET opened=COALESCE(opened,?),checkout=COALESCE(checkout,?) WHERE id=? AND type=? AND shop=? AND owner<>? AND paid IS NULL AND deactivated IS NULL AND created>?')
        .run(started,started,link,type,id,cookie||'',started-linkLifetime);
      return json(200,{saved:true});
    }
    if(url.pathname==='/api/shop'&&value?.action==='restart-link-payment'){
      const {type,id,link}=value;
      if(typeof link!=='string'||typeof type!=='string'||typeof id!=='string'||!payments?.restartLink)return json(400,{error:'Order link unavailable.'});
      const found=findLink(link,type,id);
      if(!found||linkState(found)!=='active')return json(409,{error:'This order link is no longer available.',code:'order_link_unavailable'});
      try{return json(200,await payments.restartLink(link));}
      catch(error){if(error instanceof RangeError)return json(409,{error:error.message,code:error.code});console.error('Payment restart failed:',error.message);return json(503,{error:'Could not check the payment. Try again in a moment.'});}
    }
    if(url.pathname==='/api/shop'&&value?.action==='deactivate-order-link'){
      if(typeof value.link!=='string')return json(400,{error:'Order link unavailable.'});
      const at=clock();
      const result=db.prepare('UPDATE order_links SET deactivated=? WHERE id=? AND owner=? AND paid IS NULL AND deactivated IS NULL AND created>?')
        .run(at,value.link,cookie||'',at-linkLifetime);
      return result.changes?json(200,{saved:true}):json(409,{error:'This link is no longer active or is unavailable.'});
    }
    if(url.pathname==='/api/fulfillment'){
      try {
        if(value?.action==='received')return json(200,orders.confirmReceived(value));
        if(value?.action==='lookup')return json(200,orders.publicOrder(value));
        if(value?.action==='track'){
          const tracked=orders.tracking(value);
          if(!tracked.digital||tracked.fulfillment?.status==='cancelled')return json(200,tracked);
          const product=orders.digitalDownload(value);
          const digitalDelivery=product.version?catalogue.deliveryFor(product.id,product.version):previewDownload(product.id)?{file:true}:null;
          return json(200,{...tracked,digitalDelivery});
        }
        if(value?.action==='download'){
          const product=orders.digitalDownload(value);
          const sample=!product.version&&previewDownload(product.id);
          const file=sample?{bytes:sample,mime:'application/pdf',name:'aksistant-weekly-budget-planner.pdf'}:catalogue.fileFor(product.id,product.version);
          if(!file)return json(404,{error:'Download unavailable.'});
          const encoded=encodeURIComponent(file.name).replaceAll("'",'%27');
          res.writeHead(200,{'Content-Type':file.mime,'Content-Disposition':"attachment; filename*=UTF-8''"+encoded,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
          res.end(file.bytes);return;
        }
        if(value?.action==='seller-support')return json(200,orders.sellerSupport(cookie,vendorPreview(cookie)?.id,value));
        if(value?.action==='request-support')return json(200,orders.requestSupport(value));
        if(value?.action==='request-return')return json(200,orders.requestReturn(value));
        // A reseller talks to both the vendor and the customer, so they can move delivery along too. Returns stay with the vendor.
        if(value?.action==='update'&&value.role==='reseller'){
          if(!sellerStatusUpdates)return json(403,{error:'Only the vendor can update delivery.'});
          if(!ownerShop(cookie))return json(403,{error:'Shop access required.'});
          orders.updateFulfillment('',value,cookie);
          return json(200,{updated:true});
        }
        const preview=vendorPreview(cookie);
        if(!preview||!['update','acknowledge-return','decide-return'].includes(value?.action))return json(403,{error:'Vendor access required.'});
        if(value.action==='acknowledge-return')return json(200,orders.acknowledgeReturn(preview.id,value));
        if(value.action==='decide-return')return json(200,orders.decideReturn(preview.id,value));
        orders.updateFulfillment(preview.id,value);
        return json(200,{updated:true});
      }catch(e){if(e instanceof RangeError)return json(409,{error:e.message});throw e;}
    }
    if(url.pathname==='/api/smart-earn'){
      if(value?.action==='studio-export'){
        const format=Object.hasOwn(studioFormats,value.format)?studioFormats[value.format]:null;
        if(!format||!/^[a-f0-9-]{36}$/i.test(value.exportId||''))return json(400,{error:'Choose an export format.'});
        const owned=value.role==='vendor'?catalogue.byVendor(vendorPreview(cookie)?.id||'').some(item=>item.id===value.product):
          value.role==='reseller'&&ownerShop(cookie)&&storedItems(ownerShop(cookie)).items.includes(value.product);
        if(!owned)return json(403,{error:'Publish this product in your shop before exporting.'});
        const result=creditEvent(cookie,'export:'+value.exportId,'studio:'+value.role+':'+value.product+':'+value.format,-format.cost);
        if(result==='insufficient')return json(409,{error:'You don’t have enough credits for this export.'});
        if(result==='conflict')return json(409,{error:'Start a new Studio export.'});
        return json(200,{credits:credits(cookie).balance});
      }
      if(value?.action==='demo-activity-credit'){
        if(devTesting)return json(403,{error:'This activity is not available in Dev yet.'});
        if(!['mobile','bills','transfer'].includes(value.kind)||typeof value.reference!=='string'||!/^[A-Z0-9-]{4,90}$/i.test(value.reference))return json(400,{error:'This activity does not earn a credit.'});
        const owner=ownerFor(req,cookie);
        const status=creditEvent(owner,'activity:'+value.reference,value.kind,1);
        return json(200,{awarded:status==='applied',credits:credits(owner)?.balance||0},cookieHeader(owner));
      }
      if(['welcome-credits','daily-unlock','daily-credit'].includes(value?.action)){
        const owner=ownerFor(req,cookie);
        const day=currentDay();
        let claimed=null;
        // A claim names today when today is unlocked. Without a day it only collects what is already waiting.
        if(value.action==='daily-unlock'&&value.day!==day||value.action==='daily-credit'&&value.day!==undefined&&value.day!==day)return json(409,{error:'The daily reward has reset. Unlock the new credit to continue.'});
        if(value.action==='welcome-credits'){
          db.prepare(`INSERT INTO earn_credits(owner,balance,welcomed,studio_only) VALUES(?,50,1,50)
            ON CONFLICT(owner) DO UPDATE SET balance=balance+50,studio_only=studio_only+50,welcomed=1 WHERE welcomed=0`).run(owner);
        }else{
          db.prepare('INSERT INTO earn_credits(owner,balance) VALUES(?,0) ON CONFLICT(owner) DO NOTHING').run(owner);
          if(value.day)unlockDaily(owner,day);
          // One credit a day. A repeat claim (another device, say) adds nothing, and the app is told so.
          if(value.action==='daily-credit')claimed=claimDaily(owner,day);
        }
        db.prepare("UPDATE earn_credits SET daily_since=? WHERE owner=? AND daily_since=''").run(day,owner);
        return json(200,{...smartStatus(owner),...(claimed?{added:claimed.length,claimedDays:claimed}:{})},cookieHeader(owner));
      }
      if(value?.action==='verify-sample'){
        if(devTesting)return json(403,{error:'Identity checks are not available in Dev yet.'});
        const owner=ownerFor(req,cookie);
        db.prepare('INSERT INTO smart_earn_access VALUES(?,1,0) ON CONFLICT(owner) DO UPDATE SET verified=1').run(owner);
        return json(200,smartStatus(owner),cookieHeader(owner));
      }
      if(value?.action==='enrol'){
        if(!cleared(req,cookie))return json(403,{error:devTesting?'Sign in first.':'Complete identity verification first.'});
        const owner=cookie||randomUUID();
        if(devTesting)db.prepare('INSERT INTO smart_earn_access VALUES(?,0,1) ON CONFLICT(owner) DO UPDATE SET enrolled=1').run(owner);
        else db.prepare('UPDATE smart_earn_access SET enrolled=1 WHERE owner=?').run(owner);
        return json(200,smartStatus(owner),cookieHeader(owner));
      }
      return json(400,{error:'Unknown Smart Earn action.'});
    }
    if(url.pathname==='/api/campaign'){
      if(value?.action==='manage'){
        if(typeof value.id!=='string'||typeof value.command!=='string')return json(400,{error:'Choose a campaign action.'});
        try{orders.manageCampaign(cookie,value.id,value.command);return json(200,smartStatus(cookie));}
        catch(error){if(error instanceof RangeError)return json(409,{error:error.message});throw error;}
      }
      const status=smartStatus(cookie);
      if(!cleared(req,cookie)||!status.enrolled)return json(403,{error:'Verify your identity and enrol in Smart Earn first.'});
      if(!status.items.includes(value?.product))return json(409,{error:'Choose a profit sharing product from My Shop.'});
    }
    if (url.pathname==='/api/orders' || url.pathname==='/api/campaign') {
      try {
        if(url.pathname==='/api/campaign')return json(200,{...orders.start(cookie,value?.product,value?.credits),creditsRemaining:credits(cookie)?.balance||0});
        if(payments){
          if(!payments.enabled)return json(503,{error:'Checkout is unavailable right now.'});
          return json(200,await payments.checkout(value,origin||'http://'+req.headers.host));
        }
        return json(200,orders.place(value));
      }
      catch(e){
        if(e instanceof RangeError)return json(409,{error:e.message,code:e.code});
        if(payments&&url.pathname==='/api/orders'){
          // The reason goes to the server log (no buyer details), so a failed checkout can be traced.
          console.error('Checkout failed:',e?.name||'Error',String(e?.message||'').slice(0,240));
          if(e?.notStarted)return json(503,{error:'We couldn’t start the payment, so you haven’t been charged. Try again in a moment.',code:'payment_not_started'});
          return json(503,{error:'Could not confirm the payment status. Check this payment again.'});
        }
        throw e;
      }
    }
    if (!Array.isArray(value?.items) || typeof value.name!=='string') return json(400,{error:'Invalid shop'});
    const name=value.name.trim().slice(0,32) || 'My';
    const known=ownerShop(cookie);
    const previous=known ? storedItems(known) : {items:[],prices:{},versions:{}};
    const prices={},versions={};
    const items=[...new Set(value.items)];
    for (const id of items) {
      const offer=lookup(id);
      if (!offer) return json(409,{error:'This offer cannot be added for resale.'});
      const accept=value.acceptOffer===id;
      if(accept&&(!offer.version||value.acceptVersion!==offer.version))return json(409,{error:'The listing changed again. Refresh and review the latest terms.'});
      if(offer.version){
        const accepted=accept||!previous.items.includes(id)?offer.version:previous.versions[id];
        if(accepted)versions[id]=accepted;
      }
      const price=value.prices?.[id] ?? previous.prices[id] ?? minShopPrice(offer);
      if (!validShopPrice(offer,price)&&(!offer.version||versions[id]===offer.version||price!==previous.prices[id])) return json(400,{error:'Check the shop price.'});
      prices[id]=price;
    }
    const owner=ownerFor(req,cookie);
    const id=known ? known.id : randomUUID();
    db.prepare('INSERT INTO shops(id,owner,name,items) VALUES(?,?,?,?) ON CONFLICT(owner) DO UPDATE SET name=excluded.name,items=excluded.items')
      .run(id,owner,name,JSON.stringify({items,prices,versions}));
    const added=items.find(item=>!previous.items.includes(item));
    if(added&&value.creditActivity==='add-product')creditEvent(owner,'resale:'+added,'catalogue',1);
    json(200,{id,type:'reseller'},cookieHeader(owner));
  };
  // Monnify webhooks arrive at the money service, which checks the signature and passes them on.
  shopApi.monnifyEvent=event=>monnifyPay?.enabled?monnifyPay.event(event):undefined;
  shopApi.admin={
    orders:()=>db.prepare('SELECT id,shop,record FROM orders').all().map(row=>{try{return {...JSON.parse(row.record),shopId:row.shop};}catch{return null;}}).filter(Boolean),
    checkouts:()=>monnifyPay?.admin.rows()||[],
    // Account numbers opened for single orders, paid or not.
    orderAccounts:()=>accounts.admin.rows(),
    buyerTexts:id=>accounts.admin.texts(id),
    // Payment links sellers made, paid or not. Prices are the shop's current ones until the link is paid.
    orderLinks:()=>db.prepare('SELECT * FROM order_links ORDER BY created DESC').all().map(link=>{
      const shop=getShop(link.type,link.shop),titles=JSON.parse(link.titles);
      return {id:link.id,shopName:shop?.name||'Shop',state:linkState(link),created:link.created,expires:link.created+linkLifetime,
        opened:link.opened,checkout:link.checkout,paid:link.paid,ended:link.deactivated,views:link.views,digital:JSON.parse(link.items).every(([id])=>lookup(id)?.kind==='digital'),
        lines:JSON.parse(link.items).map(([id,quantity],index)=>({id,title:titles[index]||lookup(id)?.title||id,quantity,unitKobo:shop?.prices?.[id]??lookup(id)?.supplyKobo??0}))};
    }),
    markAccountRefunded:id=>accounts.admin.markRefunded(id),
    checkCheckout:attempt=>monnifyPay?monnifyPay.admin.check(attempt):{ok:false,error:'Monnify checkout is not connected here.'},
    retryRefund:attempt=>monnifyPay?monnifyPay.admin.retryRefund(attempt):{ok:false,error:'Monnify checkout is not connected here.'},
    markRefunded:attempt=>monnifyPay?monnifyPay.admin.markRefunded(attempt):{ok:false,error:'Monnify checkout is not connected here.'},
    paymentsMode:monnifyPay?.enabled?'monnify-test':'simulated',
    // Aksistant Admin: a product's thumbnail, the same way the app picks one. The vendor's photo first, then Aksistant's own
    // demo product art; '' when there is neither, so admin shows a placeholder.
    productPhoto:(id,version)=>{
      const offer=(version&&lookup(id,version))||lookup(id);
      return offer?.photo||(offer&&!offer.version?'/assets/products/'+encodeURIComponent(offer.id)+'.jpg':'');
    },
    // Aksistant Admin: the support queue, and moving a ticket on. The note is the update the buyer sees.
    supportCases:params=>orders.supportCases(params),
    updateSupport:(orderId,status,note)=>{
      try{
        const record=JSON.parse(db.prepare('SELECT record FROM orders WHERE id=?').get(orderId)?.record||'null');
        return {ok:true,ticket:orders.updateSupportCase({order:orderId,status,note,revision:record?.supportTicket?.events?.length||0})};
      }catch(error){return {ok:false,error:error.message};}
    },
    // Aksistant Admin: listings waiting for staff, and what was decided.
    listingReviews:()=>{
      const shopsById=new Map(db.prepare('SELECT id,name,owner FROM vendor_preview_shops').all().map(row=>[row.id,row]));
      return catalogue.reviews().map(row=>({...row,vendorName:shopsById.get(row.vendor)?.name||'Vendor',vendorOwner:shopsById.get(row.vendor)?.owner||''}));
    },
    listingReview:id=>{
      const found=catalogue.reviewDetail(id);if(!found)return null;
      const shop=db.prepare('SELECT name,owner FROM vendor_preview_shops WHERE id=?').get(found.vendor);
      const view=offer=>offer&&{...offer,delivery:deliveryFees(offer)};
      return {...found,sent:view(found.sent),now:view(found.now),vendorName:shop?.name||'Vendor',vendorOwner:shop?.owner||''};
    },
    listingFile:id=>{const found=catalogue.reviewDetail(id);return found?.sent?.file?catalogue.fileFor(found.offer,found.version):null;},
    decideListing:input=>{
      try{
        const result=catalogue.decide(input),owner=db.prepare('SELECT owner FROM vendor_preview_shops WHERE id=?').get(result.vendor)?.owner;
        if(result.status==='approved'&&owner)creditEvent(owner,'catalogue:'+result.offer,'catalogue',1);
        return {ok:true,...result};
      }catch(error){if(error instanceof RangeError)return {ok:false,error:error.message};throw error;}
    },
    takeDownListing:(id,staff,reason)=>{
      try{return {ok:true,...catalogue.takeDown(id,staff,reason)};}
      catch(error){if(error instanceof RangeError)return {ok:false,error:error.message};throw error;}
    },
    // Aksistant Admin: everything for sale (Aksistant's demo products, outside Dev, and every vendor's published listing),
    // which reseller shops picked each one and at what price, and what it has sold. Read only.
    catalog:()=>{
      const vendorShops=new Map(db.prepare('SELECT id,name,owner FROM vendor_preview_shops').all().map(row=>[row.id,row]));
      const resellerShops=db.prepare('SELECT id,name,items,owner FROM shops').all().map(row=>{
        let saved;try{saved=JSON.parse(row.items||'[]');}catch{saved=[];}
        const items=Array.isArray(saved)?saved:Array.isArray(saved?.items)?saved.items:[];
        return {id:row.id,name:row.name||'Unnamed shop',owner:row.owner,items:items.filter(id=>typeof id==='string'),prices:(!Array.isArray(saved)&&saved?.prices)||{}};
      });
      const sold=new Map();
      for(const row of db.prepare('SELECT shop,record FROM orders').all()){
        let order;try{order=JSON.parse(row.record);}catch{continue;}
        for(const line of order?.lines||[]){
          const key=line.id+'|'+row.shop,quantity=Number(line.quantity)||0,amount=(Number(line.unitKobo)||0)*quantity;
          for(const k of [line.id,key]){const s=sold.get(k)||{units:0,salesKobo:0};s.units+=quantity;s.salesKobo+=amount;sold.set(k,s);}
        }
      }
      const demoVendor=id=>Object.entries(demoVendors).find(([,vendor])=>vendor.items.includes(id));
      const products=[...(devTesting?[]:offers.filter(offer=>!offer.version)),...catalogue.live()].map(offer=>{
        const vendorShop=offer.vendorId?vendorShops.get(offer.vendorId):null,demo=!offer.version&&demoVendor(offer.id);
        const picks=resellerShops.filter(shop=>shop.items.includes(offer.id)).map(shop=>({shopId:shop.id,shopName:shop.name,owner:shop.owner,
          priceKobo:Number.isSafeInteger(shop.prices[offer.id])?shop.prices[offer.id]:minShopPrice(offer),...(sold.get(offer.id+'|'+shop.id)||{units:0,salesKobo:0})}));
        return {id:offer.id,version:offer.version||'',title:offer.title,category:offer.category||'',kind:offer.kind||'physical',supplyKobo:offer.supplyKobo||0,
          ...(Number.isInteger(offer.stock)?{stock:offer.stock}:{}),photo:shopApi.admin.productPhoto(offer.id,offer.version),delivery:deliveryFees(offer),
          vendorShopId:offer.vendorId||'',vendorName:vendorShop?.name||offer.vendorName||(demo?demo[1].name:'Aksistant'),vendorOwner:vendorShop?.owner||'',demo:!offer.version,
          picks,...(sold.get(offer.id)||{units:0,salesKobo:0})};
      });
      return {products,resellerShops:resellerShops.map(({items,prices,...shop})=>({...shop,items}))};
    },
    // Aksistant Admin: every reseller shop and vendor shop, with listings, links and sales. Read only.
    shops:()=>{
      const paid=db.prepare('SELECT shop,record FROM orders').all().map(row=>{try{return {...JSON.parse(row.record),shopId:row.shop};}catch{return null;}}).filter(Boolean);
      const sales=list=>({orders:list.length,salesKobo:list.reduce((sum,order)=>sum+(order.totalKobo||0),0),lastSale:list.reduce((last,order)=>Math.max(last,order.paid||0),0)});
      const links=db.prepare('SELECT COUNT(*) AS made, COUNT(paid) AS paid FROM order_links WHERE owner=? AND type=?');
      const numbers=db.prepare("SELECT COUNT(*) AS made, COUNT(CASE WHEN state='paid' THEN 1 END) AS paid FROM order_accounts WHERE owner=? AND state NOT IN ('opening','failed')");
      // Orders a reseller created for customers: payment links and account numbers together.
      const created=owner=>{const a=links.get(owner,'reseller'),b=numbers.get(owner);return {made:a.made+b.made,paid:a.paid+b.paid};};
      const count=(sql,...args)=>{try{return db.prepare(sql).get(...args)?.n||0;}catch{return 0;}};
      const items=text=>{try{const saved=JSON.parse(text||'[]');const list=Array.isArray(saved)?saved:saved?.items;return Array.isArray(list)?list.length:0;}catch{return 0;}};
      return {
        resellers:db.prepare('SELECT id,name,items,owner FROM shops').all().map(row=>({id:row.id,name:row.name||'Unnamed shop',owner:row.owner,products:items(row.items),
          links:created(row.owner),campaigns:count('SELECT COUNT(*) AS n FROM campaigns WHERE shop=?',row.id),
          ...sales(paid.filter(order=>order.shopId===row.id))})),
        vendors:db.prepare('SELECT id,name,owner,username FROM vendor_preview_shops').all().map(row=>({id:row.id,name:row.name,owner:row.owner,username:row.username||'',
          listings:catalogue.byVendor(row.id).length,links:links.get(row.owner,'vendor'),
          ...sales(paid.filter(order=>order.vendorAccount===row.id)),
          openIssues:paid.filter(order=>order.vendorAccount===row.id&&(order.fulfillment?.status==='delivery-issue'||(order.returnRequest&&!order.returnRequest.decision))).length}))
      };
    }
  };
  // Everything buyers can see on the public website (public-catalogue.mjs strips it down). Aksistant's demo products show outside Dev.
  shopApi.liveOffers=()=>[...(devTesting?[]:offers.filter(offer=>!offer.version)),...catalogue.live()];
  shopApi.accounts=accounts;
  shopApi.close=()=>db.close();
  return shopApi;
}
