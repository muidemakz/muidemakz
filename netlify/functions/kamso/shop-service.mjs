import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { hasProfitSharing, offerById, offers, restoreShopItems, validShopPrice } from './shop-pricing.mjs';
import {digitalCatalogue,maxCatalogueRequest} from './digital-catalogue.mjs';
import {previewDownload} from './digital-delivery.mjs';
import {orderStore} from './order-service.mjs';
import {studioFormats} from './studio-credits.mjs';
import {logoMaxBytes,logoRequestLimit} from './storefront-brand.mjs';

export const demoVendors = {
  'studio-house': {name:'Studio House', items:['flask','tote']},
  'paper-room': {name:'Paper Room', items:['journal','budget-planner']}
};
export function createShopService(file,{origin,cookiePath="/api",supportToken,clock=Date.now}={}) {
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
  const linkState=(link,at=clock())=>link.paid!==null?'paid':link.deactivated!==null?'deactivated':at>=link.created+linkLifetime?'expired':'active';
  const findLink=(id,type,shop)=>db.prepare('SELECT * FROM order_links WHERE id=? AND type=? AND shop=?').get(id,type,shop);
  const brandFor=owner=>db.prepare(`SELECT name,color,logo FROM shop_brands WHERE owner=?
    ORDER BY CASE role WHEN 'shared' THEN 0 WHEN 'reseller' THEN 1 ELSE 2 END LIMIT 1`).get(owner||'');
  const catalogue=digitalCatalogue(db);
  const lookup=(id,version)=>offerById(id)||catalogue.byId(id,version);
  const vendorPreview=owner=>db.prepare('SELECT id,name,username FROM vendor_preview_shops WHERE owner=?').get(owner||'');
  function storedItems(shop) {
    const contents = JSON.parse(shop.items);
    return {...restoreShopItems(Array.isArray(contents) ? {items:contents} : contents,[...offers,...catalogue.live()]),versions:contents.versions||{}};
  }
  function pendingItems({items,versions}){
    return items.filter(id=>{const version=lookup(id)?.version;return version&&versions[id]!==version;});
  }
  function getShop(type, id) {
    if (type === 'vendor' && Object.hasOwn(demoVendors,id)) return {type,id,...demoVendors[id]};
    if(type==='vendor'){
      const preview=db.prepare('SELECT id,name FROM vendor_preview_shops WHERE id=?').get(id);
      return preview?{type,id,name:preview.name,items:[...demoVendors['studio-house'].items,...catalogue.byVendor(id).map(offer=>offer.id)],vendorAccount:id}:null;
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
    pay(id,paid){
      db.prepare('UPDATE order_links SET opened=COALESCE(opened,?),checkout=COALESCE(checkout,?),paid=? WHERE id=?').run(paid,paid,paid,id);
    }
  });
  const ownerShop=owner=>db.prepare('SELECT id,name,items FROM shops WHERE owner=?').get(owner||'');
  const access=owner=>db.prepare('SELECT verified,enrolled FROM smart_earn_access WHERE owner=?').get(owner||'');
  db.exec(`CREATE TABLE IF NOT EXISTS kamso_credit_events (
    owner TEXT NOT NULL, event TEXT NOT NULL, kind TEXT NOT NULL, day TEXT NOT NULL,
    amount INTEGER NOT NULL, PRIMARY KEY(owner,event))`);
  const credits=owner=>db.prepare('SELECT balance,welcomed,last_day FROM earn_credits WHERE owner=?').get(owner||'');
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
      if(!db.prepare('UPDATE earn_credits SET balance=balance+? WHERE owner=? AND balance+?>=0').run(amount,owner,amount).changes){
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
    return {verified:Boolean(eligibility?.verified),enrolled:Boolean(eligibility?.enrolled),
      credits:credits(owner)?.balance||0,
      welcomed:Boolean(credits(owner)?.welcomed),
      items:shop?getShop('reseller',shop.id).items.filter(id=>hasProfitSharing(lookup(id))):[],
      pendingItems:shop?pendingItems(storedItems(shop)):[],
      campaign,campaigns};
  }
  const digest=value=>createHash('sha256').update(value).digest();
  const supportCredential=typeof supportToken==='string'&&supportToken.length>=24?digest('Bearer '+supportToken):null;
  const shopApi=async function(req,res,url) {
    const json = (status,body,headers={}) => {
      res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store',...headers});
      res.end(JSON.stringify(body));
    };
    const cookie=req.headers.cookie?.match(/(?:^|; )kamso_owner=([a-f0-9-]{36})(?:;|$)/)?.[1];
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
      if(url.pathname==='/api/catalogue')return json(200,catalogue.live());
      if (url.pathname==='/api/smart-earn') return json(200,smartStatus(cookie));
      if (url.pathname==='/api/orders') {
        if(url.searchParams.get('view')==='customers')return json(200,orders.customers(cookie));
        const role=url.searchParams.get('role');
        if (!['reseller','vendor'].includes(role)) return json(400,{error:'Unknown demo role'});
        return json(200,orders.list(cookie,role,vendorPreview(cookie)?.id,{grouped:url.searchParams.get('grouped')==='1'}));
      }
      const type=url.searchParams.get('type'), id=url.searchParams.get('id');
      const shop=type==='campaign' ? orders.campaignShop(id) : getShop(type,id);
      if(!shop)return json(404,{error:'Shop unavailable'});
      const linkId=url.searchParams.get('link');
      const link=linkId?findLink(linkId,type,id):null;
      const linkStatus=linkId?(link?linkState(link):'unavailable'):null;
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
      return json(200,{...visibleShop,...(vendor?{name:branding?.name||username||'Shop'}:{}),username,...(linkStatus?{orderLinkState:linkStatus}:{}),...(linkStatus==='active'?{linkedItems:JSON.parse(link.items),linkRevision:link.revision}:{}),branding,promotedProduct:promotion?.product,offers:buyerOffers});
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
      if(!vendor)return json(403,{error:'Complete sample identity verification and open your vendor shop first.'});
      try{
        // Ordinary settings and withdrawing an existing listing are not a
        // sample-verification trigger. Publishing new/updated listings needs
        // already-established verification; order servicing is unaffected.
        if(value?.action==='withdraw'){catalogue.withdraw(vendor.id,value.id);return json(200,{withdrawn:true});}
        if(value?.action==='delivery-rates'){catalogue.saveDeliveryRates(vendor.id,value.groups);return json(200,{saved:true});}
        if(!access(cookie)?.verified)return json(403,{error:'Complete sample identity verification and open your vendor shop first.'});
        if(value?.action==='publish'){
          const saved=await catalogue.publish(vendor,value);
          creditEvent(cookie,'catalogue:'+saved.id,'catalogue',1);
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
      const owner=hasOwner(cookie)?cookie:randomUUID();
      db.prepare('INSERT INTO shop_brands VALUES(?,?,?,?,?) ON CONFLICT(owner,role) DO UPDATE SET name=excluded.name,color=excluded.color,logo=excluded.logo').run(owner,'shared',name.trim(),color,logo);
      return json(200,{name:name.trim(),color,logo},cookieHeader(owner));
    }
    if(url.pathname==='/api/vendor-preview'){
      if(typeof value?.name!=='string'||!value.name.trim())return json(400,{error:'Enter a shop name.'});
      const owner=hasOwner(cookie)?cookie:randomUUID();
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
        if(!result.changes)return json(409,{error:'This link changed or is no longer active. Refresh Order links and try again.'});
        return json(200,{id:value.link});
      }
      const linkId=randomUUID();
      db.prepare('INSERT INTO order_links(id,owner,type,shop,items,titles,created) VALUES(?,?,?,?,?,?,?)')
        .run(linkId,cookie,type,id,JSON.stringify(items),JSON.stringify(titles),clock());
      return json(201,{id:linkId});
    }
    if(url.pathname==='/api/shop'&&value?.action==='order-link-checkout'){
      const {type,id,link}=value;
      if(typeof link!=='string'||typeof type!=='string'||typeof id!=='string')return json(400,{error:'Order link unavailable.'});
      const started=clock();
      db.prepare('UPDATE order_links SET opened=COALESCE(opened,?),checkout=COALESCE(checkout,?) WHERE id=? AND type=? AND shop=? AND owner<>? AND paid IS NULL AND deactivated IS NULL AND created>?')
        .run(started,started,link,type,id,cookie||'',started-linkLifetime);
      return json(200,{saved:true});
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
          const file=sample?{bytes:sample,mime:'application/pdf',name:'kamso-weekly-budget-planner.pdf'}:catalogue.fileFor(product.id,product.version);
          if(!file)return json(404,{error:'Download unavailable.'});
          const encoded=encodeURIComponent(file.name).replaceAll("'",'%27');
          res.writeHead(200,{'Content-Type':file.mime,'Content-Disposition':"attachment; filename*=UTF-8''"+encoded,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
          res.end(file.bytes);return;
        }
        if(value?.action==='seller-support')return json(200,orders.sellerSupport(cookie,vendorPreview(cookie)?.id,value));
        if(value?.action==='request-support')return json(200,orders.requestSupport(value));
        if(value?.action==='request-return')return json(200,orders.requestReturn(value));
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
        if(!['mobile','bills','transfer'].includes(value.kind)||typeof value.reference!=='string'||!/^[A-Z0-9-]{4,90}$/i.test(value.reference))return json(400,{error:'This activity does not earn a credit.'});
        const owner=hasOwner(cookie)?cookie:randomUUID();
        const status=creditEvent(owner,'activity:'+value.reference,value.kind,1);
        return json(200,{awarded:status==='applied',credits:credits(owner)?.balance||0},cookieHeader(owner));
      }
      if(value?.action==='welcome-credits'||value?.action==='daily-credit'){
        const owner=hasOwner(cookie)?cookie:randomUUID();
        const day=currentDay();
        if(value.action==='daily-credit'&&value.day!==day)return json(409,{error:'The daily reward has reset. Unlock the new credit to continue.'});
        if(value.action==='welcome-credits'){
          db.prepare(`INSERT INTO earn_credits(owner,balance,welcomed) VALUES(?,50,1)
            ON CONFLICT(owner) DO UPDATE SET balance=balance+50,welcomed=1 WHERE welcomed=0`).run(owner);
        }else{
          db.prepare(`INSERT INTO earn_credits(owner,balance,last_day) VALUES(?,1,?)
            ON CONFLICT(owner) DO UPDATE SET balance=balance+1,last_day=excluded.last_day WHERE last_day<>excluded.last_day`).run(owner,day);
        }
        return json(200,smartStatus(owner),cookieHeader(owner));
      }
      if(value?.action==='verify-sample'){
        const owner=hasOwner(cookie)?cookie:randomUUID();
        db.prepare('INSERT INTO smart_earn_access VALUES(?,1,0) ON CONFLICT(owner) DO UPDATE SET verified=1').run(owner);
        return json(200,smartStatus(owner),cookieHeader(owner));
      }
      if(value?.action==='enrol'){
        if(!access(cookie)?.verified)return json(403,{error:'Complete identity verification first.'});
        db.prepare('UPDATE smart_earn_access SET enrolled=1 WHERE owner=?').run(cookie);
        return json(200,smartStatus(cookie));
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
      if(!status.verified||!status.enrolled)return json(403,{error:'Verify your identity and enrol in Smart Earn first.'});
      if(!status.items.includes(value?.product))return json(409,{error:'Choose a profit sharing product from My Shop.'});
    }
    if (url.pathname==='/api/orders' || url.pathname==='/api/campaign') {
      try {
        if(url.pathname==='/api/campaign')return json(200,{...orders.start(cookie,value?.product,value?.credits),creditsRemaining:credits(cookie)?.balance||0});
        return json(200,orders.place(value));
      }
      catch(e){if(e instanceof RangeError) return json(409,{error:e.message,code:e.code});throw e;}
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
      const price=value.prices?.[id] ?? previous.prices[id] ?? offer.supplyKobo;
      if (!validShopPrice(offer,price)&&(!offer.version||versions[id]===offer.version||price!==previous.prices[id])) return json(400,{error:'Check the shop price.'});
      prices[id]=price;
    }
    const owner=hasOwner(cookie)?cookie:randomUUID();
    const id=known ? known.id : randomUUID();
    db.prepare('INSERT INTO shops(id,owner,name,items) VALUES(?,?,?,?) ON CONFLICT(owner) DO UPDATE SET name=excluded.name,items=excluded.items')
      .run(id,owner,name,JSON.stringify({items,prices,versions}));
    const added=items.find(item=>!previous.items.includes(item));
    if(added&&value.creditActivity==='add-product')creditEvent(owner,'resale:'+added,'catalogue',1);
    json(200,{id,type:'reseller'},cookieHeader(owner));
  };
  shopApi.close=()=>db.close();
  return shopApi;
}
