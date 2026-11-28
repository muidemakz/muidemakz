import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { hasProfitSharing, offerById, offers, restoreShopItems, validShopPrice } from './shop-pricing.mjs';
import {digitalCatalogue,maxCatalogueRequest} from './digital-catalogue.mjs';
import {previewDownload} from './digital-delivery.mjs';
import {orderStore} from './order-service.mjs';

export const demoVendors = {
  'studio-house': {name:'Studio House', items:['flask','tote']},
  'paper-room': {name:'Paper Room', items:['journal','budget-planner']}
};
export function createShopService(file,{origin,cookiePath="/api"}={}) {
  const db = new DatabaseSync(file);
  db.exec('CREATE TABLE IF NOT EXISTS shops (id TEXT PRIMARY KEY, owner TEXT UNIQUE, name TEXT, items TEXT)');
  db.exec('CREATE TABLE IF NOT EXISTS smart_earn_access (owner TEXT PRIMARY KEY, verified INTEGER NOT NULL, enrolled INTEGER NOT NULL)');
  db.exec('CREATE TABLE IF NOT EXISTS vendor_preview_shops (id TEXT PRIMARY KEY, owner TEXT UNIQUE, name TEXT NOT NULL)');
  const catalogue=digitalCatalogue(db);
  const lookup=(id,version)=>offerById(id)||catalogue.byId(id,version);
  const vendorPreview=owner=>db.prepare('SELECT id,name FROM vendor_preview_shops WHERE owner=?').get(owner||'');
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
  const orders=orderStore(db,demoVendors,getShop,Date.now,lookup,catalogue.consumeStock);
  const ownerShop=owner=>db.prepare('SELECT id,items FROM shops WHERE owner=?').get(owner||'');
  const access=owner=>db.prepare('SELECT verified,enrolled FROM smart_earn_access WHERE owner=?').get(owner||'');
  const credits=owner=>db.prepare('SELECT balance,welcomed,last_day FROM earn_credits WHERE owner=?').get(owner||'');
  const hasOwner=owner=>ownerShop(owner)||access(owner)||vendorPreview(owner)||credits(owner);
  const currentDay=()=>new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Africa/Lagos'}).format(new Date());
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
  const shopApi=async function(req,res,url) {
    const json = (status,body,headers={}) => {
      res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store',...headers});
      res.end(JSON.stringify(body));
    };
    const cookie=req.headers.cookie?.match(/(?:^|; )kamso_owner=([a-f0-9-]{36})(?:;|$)/)?.[1];
    if (req.method === 'GET') {
      if(url.pathname==='/api/catalogue')return json(200,catalogue.live());
      if (url.pathname==='/api/smart-earn') return json(200,smartStatus(cookie));
      if (url.pathname==='/api/orders') {
        if(url.searchParams.get('view')==='customers')return json(200,orders.customers(cookie));
        const role=url.searchParams.get('role');
        if (!['reseller','vendor'].includes(role)) return json(400,{error:'Unknown demo role'});
        return json(200,orders.list(cookie,role,vendorPreview(cookie)?.id));
      }
      const type=url.searchParams.get('type'), id=url.searchParams.get('id');
      const shop=type==='campaign' ? orders.campaignShop(id) : getShop(type,id);
      if(!shop)return json(404,{error:'Shop unavailable'});
      const {vendorAccount,promotion,...visibleShop}=shop;
      return json(200,{...visibleShop,promotedProduct:promotion?.product,offers:shop.offers||shop.items.map(id=>lookup(id)).filter(Boolean)});
    }
    if (req.method !== 'POST' || req.headers.origin !== (origin||'http://' + req.headers.host) ||
        !req.headers['content-type']?.startsWith('application/json')) return json(403,{error:'Request unavailable'});
    const limit=url.pathname==='/api/catalogue'?maxCatalogueRequest:url.pathname==='/api/fulfillment'?3*1024*1024:4096;
    let data='';
    for await (const part of req) {
      data += part;
      if (data.length>limit) return json(413,{error:'Shop is too large'});
    }
    let value;
    try { value=JSON.parse(data); } catch { return json(400,{error:'Invalid shop'}); }
    if(url.pathname==='/api/catalogue'){
      const vendor=vendorPreview(cookie);
      if(!vendor||!access(cookie)?.verified)return json(403,{error:'Complete sample identity verification and open your vendor shop first.'});
      try{
        if(value?.action==='delivery-rates'){catalogue.saveDeliveryRates(vendor.id,value.groups);return json(200,{saved:true});}
        if(value?.action==='publish')return json(200,await catalogue.publish(vendor,value));
        if(value?.action==='withdraw'){catalogue.withdraw(vendor.id,value.id);return json(200,{withdrawn:true});}
        return json(400,{error:'Unknown catalogue action.'});
      }catch(error){if(error instanceof RangeError)return json(409,{error:error.message});throw error;}
    }
    if(url.pathname==='/api/vendor-preview'){
      if(typeof value?.name!=='string'||!value.name.trim())return json(400,{error:'Enter a shop name.'});
      const owner=hasOwner(cookie)?cookie:randomUUID();
      const id=vendorPreview(owner)?.id||randomUUID();
      db.prepare('INSERT INTO vendor_preview_shops VALUES(?,?,?) ON CONFLICT(owner) DO UPDATE SET name=excluded.name').run(id,owner,value.name.trim().slice(0,80));
      return json(200,{id},cookieHeader(owner));
    }
    if(url.pathname==='/api/fulfillment'){
      try {
        if(value?.action==='track')return json(200,orders.tracking(value));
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
      if(value?.action==='welcome-credits'||value?.action==='daily-credit'){
        const owner=hasOwner(cookie)?cookie:randomUUID();
        const day=currentDay();
        if(value.action==='daily-credit'&&value.day!==day)return json(409,{error:'The daily reward has reset. Unlock the new credit to continue.'});
        if(value.action==='welcome-credits'){
          db.prepare(`INSERT INTO earn_credits(owner,balance,welcomed) VALUES(?,5,1)
            ON CONFLICT(owner) DO UPDATE SET balance=balance+5,welcomed=1 WHERE welcomed=0`).run(owner);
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
      if(!status.items.includes(value?.product))return json(409,{error:'Choose a profit sharing product from My shop.'});
    }
    if (url.pathname==='/api/orders' || url.pathname==='/api/campaign') {
      try {return json(200,url.pathname==='/api/orders'?orders.place(value):{...orders.start(cookie,value?.product,value?.credits),creditsRemaining:credits(cookie)?.balance||0});}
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
    json(200,{id,type:'reseller'},cookieHeader(owner));
  };
  shopApi.close=()=>db.close();
  return shopApi;
}
