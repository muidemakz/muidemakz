import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { hasProfitSharing, offerById, restoreShopItems, validShopPrice } from './shop-pricing.mjs';
import {orderStore} from './order-service.mjs';

export const demoVendors = {
  'studio-house': {name:'Studio House', items:['flask','tote']},
  'paper-room': {name:'Paper Room', items:['journal']}
};
export function createShopService(file,{origin,cookiePath="/api"}={}) {
  const db = new DatabaseSync(file);
  db.exec('CREATE TABLE IF NOT EXISTS shops (id TEXT PRIMARY KEY, owner TEXT UNIQUE, name TEXT, items TEXT)');
  db.exec('CREATE TABLE IF NOT EXISTS smart_earn_access (owner TEXT PRIMARY KEY, verified INTEGER NOT NULL, enrolled INTEGER NOT NULL)');
  db.exec('CREATE TABLE IF NOT EXISTS vendor_preview_shops (id TEXT PRIMARY KEY, owner TEXT UNIQUE, name TEXT NOT NULL)');
  const vendorPreview=owner=>db.prepare('SELECT id,name FROM vendor_preview_shops WHERE owner=?').get(owner||'');
  function storedItems(shop) {
    const contents = JSON.parse(shop.items);
    return restoreShopItems(Array.isArray(contents) ? {items:contents} : contents);
  }
  function getShop(type, id) {
    if (type === 'vendor' && Object.hasOwn(demoVendors,id)) return {type,id,...demoVendors[id]};
    if(type==='vendor'){
      const preview=db.prepare('SELECT id,name FROM vendor_preview_shops WHERE id=?').get(id);
      return preview?{type,id,name:preview.name,items:demoVendors['studio-house'].items,vendorAccount:id}:null;
    }
    if (type !== 'reseller') return null;
    const shop = db.prepare('SELECT id,name,items FROM shops WHERE id=?').get(id);
    return shop ? {id:shop.id,name:shop.name,type,...storedItems(shop)} : null;
  }
  const orders=orderStore(db,demoVendors,getShop);
  const ownerShop=owner=>db.prepare('SELECT id,items FROM shops WHERE owner=?').get(owner||'');
  const access=owner=>db.prepare('SELECT verified,enrolled FROM smart_earn_access WHERE owner=?').get(owner||'');
  const cookieHeader=owner=>({'Set-Cookie':'kamso_owner='+owner+'; HttpOnly; SameSite=Strict; Path='+cookiePath+'; Max-Age=31536000'+(origin?.startsWith('https://')?'; Secure':'')});
  function smartStatus(owner) {
    const eligibility=access(owner), shop=ownerShop(owner), campaign=orders.active(owner);
    return {verified:Boolean(eligibility?.verified),enrolled:Boolean(eligibility?.enrolled),
      items:shop?storedItems(shop).items.filter(id=>hasProfitSharing(offerById(id))):[],
      campaign:campaign?{id:campaign.id,product:campaign.product,started:campaign.started,ends:campaign.ends}:null};
  }
  const shopApi=async function(req,res,url) {
    const json = (status,body,headers={}) => {
      res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store',...headers});
      res.end(JSON.stringify(body));
    };
    const cookie=req.headers.cookie?.match(/(?:^|; )kamso_owner=([a-f0-9-]{36})(?:;|$)/)?.[1];
    if (req.method === 'GET') {
      if (url.pathname==='/api/smart-earn') return json(200,smartStatus(cookie));
      if (url.pathname==='/api/orders') {
        const role=url.searchParams.get('role');
        if (!['reseller','vendor'].includes(role)) return json(400,{error:'Unknown demo role'});
        return json(200,orders.list(cookie,role,vendorPreview(cookie)?.id));
      }
      const type=url.searchParams.get('type'), id=url.searchParams.get('id');
      const shop=type==='campaign' ? orders.campaignShop(id) : getShop(type,id);
      if(!shop)return json(404,{error:'Shop unavailable'});
      const {vendorAccount,...visibleShop}=shop;
      return json(200,visibleShop);
    }
    if (req.method !== 'POST' || req.headers.origin !== (origin||'http://' + req.headers.host) ||
        !req.headers['content-type']?.startsWith('application/json')) return json(403,{error:'Request unavailable'});
    let data='';
    for await (const part of req) {
      data += part;
      if (data.length>4096) return json(413,{error:'Shop is too large'});
    }
    let value;
    try { value=JSON.parse(data); } catch { return json(400,{error:'Invalid shop'}); }
    if(url.pathname==='/api/vendor-preview'){
      if(typeof value?.name!=='string'||!value.name.trim())return json(400,{error:'Enter a shop name.'});
      const owner=ownerShop(cookie)||access(cookie)||vendorPreview(cookie)?cookie:randomUUID();
      const id=vendorPreview(owner)?.id||randomUUID();
      db.prepare('INSERT INTO vendor_preview_shops VALUES(?,?,?) ON CONFLICT(owner) DO UPDATE SET name=excluded.name').run(id,owner,value.name.trim().slice(0,80));
      return json(200,{id},cookieHeader(owner));
    }
    if(url.pathname==='/api/fulfillment'){
      try {
        if(value?.action==='track')return json(200,orders.tracking(value));
        if(value?.action==='request-return')return json(200,orders.requestReturn(value));
        const preview=vendorPreview(cookie);
        if(!preview||value?.action!=='update')return json(403,{error:'Vendor access required.'});
        orders.updateFulfillment(preview.id,value);
        return json(200,{updated:true});
      }catch(e){if(e instanceof RangeError)return json(409,{error:e.message});throw e;}
    }
    if(url.pathname==='/api/smart-earn'){
      if(value?.action==='verify-sample'){
        const owner=ownerShop(cookie)||access(cookie)||vendorPreview(cookie)?cookie:randomUUID();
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
      const status=smartStatus(cookie);
      if(!status.verified||!status.enrolled)return json(403,{error:'Verify your identity and enrol in Smart Earn first.'});
      if(!status.items.includes(value?.product))return json(409,{error:'Choose a profit sharing product from My shop.'});
    }
    if (url.pathname==='/api/orders' || url.pathname==='/api/campaign') {
      try {return json(200,url.pathname==='/api/orders'?orders.place(value):orders.start(cookie,value?.product));}
      catch(e){if(e instanceof RangeError) return json(409,{error:e.message,code:e.code});throw e;}
    }
    if (!Array.isArray(value?.items) || typeof value.name!=='string') return json(400,{error:'Invalid shop'});
    const name=value.name.trim().slice(0,32) || 'My';
    const known=ownerShop(cookie);
    const previous=known ? storedItems(known) : {prices:{}};
    const prices={};
    const items=[...new Set(value.items)];
    for (const id of items) {
      const offer=offerById(id);
      if (!offer) return json(409,{error:'This offer cannot be added for resale.'});
      const price=value.prices?.[id] ?? previous.prices[id] ?? offer.supplyKobo;
      if (!validShopPrice(offer,price)) return json(400,{error:'Check the shop price.'});
      prices[id]=price;
    }
    const owner=known||access(cookie)||vendorPreview(cookie) ? cookie : randomUUID();
    const id=known ? known.id : randomUUID();
    db.prepare('INSERT INTO shops(id,owner,name,items) VALUES(?,?,?,?) ON CONFLICT(owner) DO UPDATE SET name=excluded.name,items=excluded.items')
      .run(id,owner,name,JSON.stringify({items,prices}));
    json(200,{id,type:'reseller'},cookieHeader(owner));
  };
  shopApi.close=()=>db.close();
  return shopApi;
}
