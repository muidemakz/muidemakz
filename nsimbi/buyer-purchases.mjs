import {privateBuyerReceipt} from './buyer-privacy.mjs';

const prefix='kamso-buyer:';
const shopKey=(type,id)=>prefix+type+':'+id;
const validReceipt=receipt=>Boolean(receipt?.id&&(receipt?.trackingKey||receipt?.orders?.length&&receipt.orders.every(validReceipt))&&Number.isFinite(receipt.paid)&&Number.isFinite(receipt.total)&&Array.isArray(receipt.lines));
const draftPrefix='kamso-buyer-draft:';
const draftKey=(type,shopId,items,link)=>draftPrefix+JSON.stringify(link?[type,shopId,{link}]:[type,shopId,items]);
const messagesKey=order=>prefix+'messages:'+order;
const checkoutPrefix=prefix+'checkout:';
const buyerNumber=phone=>typeof phone==='string'&&/^(?:\+?234|0)[789]\d{9}$/.test(phone.replace(/[\s()-]/g,''))?phone.replace(/\D/g,'').slice(-10):'';
const validDraft=draft=>Array.isArray(draft?.lines)&&draft.lines.length&&draft.lines.every(line=>
  typeof line?.id==='string'&&typeof line.title==='string'&&Number.isInteger(line.quantity)&&line.quantity>0);
const validMessages=messages=>Array.isArray(messages)?messages.filter(message=>typeof message?.question==='string'):[];

export function saveBuyerDraft(storage,{type,shopId,items,link,name,lines,total},messages){
  const key=draftKey(type,shopId,items,link);
  if(!lines.length){storage.removeItem(key);return;}
  storage.setItem(key,JSON.stringify({type,shopId,items,link,name,lines,total,messages,updated:Date.now()}));
}

export function readBuyerDraft(storage,type,shopId,items,link){
  try{
    const draft=JSON.parse(storage.getItem(draftKey(type,shopId,items,link)));
    return validDraft(draft)?{...draft,messages:validMessages(draft.messages)}:null;
  }catch{return null;}
}

export function saveBuyerMessages(storage,order,messages){
  storage.setItem(messagesKey(order),JSON.stringify(messages));
}

export function readBuyerMessages(storage,order){
  try{return validMessages(JSON.parse(storage.getItem(messagesKey(order))));}catch{return [];}
}

export function buyerConversationHistory(storage){
  const drafts=[];
  for(let index=0;index<storage.length;index++){
    const key=storage.key(index);
    if(!key?.startsWith(draftPrefix))continue;
    try{
      const draft=JSON.parse(storage.getItem(key));
      if(!validDraft(draft))continue;
      const params=new URLSearchParams({type:draft.type,id:draft.shopId,chat:'1'});
      if(draft.link)params.set('link',draft.link);
      else if(draft.items!==null)params.set('items',draft.items);
      const name=privateBuyerReceipt({storeName:draft.name}).storeName||'Shop';
      drafts.push({...draft,name,messages:validMessages(draft.messages),href:'./shop.html?'+params,status:'Cart'});
    }catch{}
  }
  const paid=readPurchases(storage).map(({type,shopId,receipt})=>({
    name:receipt.storeName||'Shop order',lines:receipt.lines,total:receipt.total,updated:receipt.paid,
    order:receipt.id,status:'Paid',messages:readBuyerMessages(storage,receipt.id),
    href:purchaseLink(type,shopId,receipt.id)+'&chat=1'
  }));
  return [...drafts,...paid].sort((a,b)=>b.updated-a.updated);
}

export function searchBuyerHistory(history,query){
  const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return history.flatMap(entry=>{
    const details=[...entry.lines.map(line=>line.title),...(entry.messages||[]).flatMap(message=>[message.question,message.answer])].filter(Boolean);
    const text=[entry.name,entry.order,entry.status,...details].join(' ').toLowerCase();
    if(!terms.every(term=>text.includes(term)))return [];
    const description=terms.length?details.find(detail=>terms.every(term=>detail.toLowerCase().includes(term)))||details.find(detail=>terms.some(term=>detail.toLowerCase().includes(term))):null;
    return [{...entry,description:description||entry.lines.map(line=>line.title).join(', ')}];
  });
}

export function savePurchase(storage,type,id,receipt){
  const base=shopKey(type,id);
  storage.setItem(base+':receipt:'+receipt.id,JSON.stringify(privateBuyerReceipt(receipt)));
  storage.setItem(base+':last-receipt',JSON.stringify(privateBuyerReceipt(receipt)));
}

export function readPurchases(storage){
  const purchases=new Map();
  for(let index=0;index<storage.length;index++){
    const key=storage.key(index);
    const parts=key?.startsWith(prefix)?key.slice(prefix.length).split(':'):[];
    const [type,shopId,kind]=parts;
    if(!['vendor','reseller','campaign'].includes(type)||!shopId||!['receipt','last-receipt'].includes(kind))continue;
    try{
      const receipt=JSON.parse(storage.getItem(key));
      if(validReceipt(receipt))purchases.set(receipt.id,{type,shopId,receipt:privateBuyerReceipt(receipt)});
    }catch{}
  }
  return [...purchases.values()].sort((a,b)=>b.receipt.paid-a.receipt.paid);
}

export function saveBuyerCheckout(storage,id,checkout){
  const key=checkoutPrefix+id;
  if(checkout)storage.setItem(key,JSON.stringify({...checkout,id,updated:Date.now(),phone:buyerNumber(checkout.phone)}));
  else storage.removeItem(key);
}

export function boughtHistory(storage,phone){
  const number=buyerNumber(phone);
  if(!number)return [];
  const purchases=readPurchases(storage).filter(({receipt})=>buyerNumber(receipt.buyer?.phone)===number);
  const attempts=[];
  for(let index=0;index<storage.length;index++){
    const key=storage.key(index);
    if(!key?.startsWith(checkoutPrefix))continue;
    try{
      const entry=JSON.parse(storage.getItem(key));
      if(entry.phone===number&&validDraft(entry)&&Number.isFinite(entry.updated)&&Number.isFinite(entry.total)){
        attempts.push({checkout:entry,receipt:{id:entry.id,lines:entry.lines,total:entry.total,storeName:privateBuyerReceipt({storeName:entry.name}).storeName},date:entry.updated});
      }
    }catch{}
  }
  return [...purchases.map(item=>({...item,date:item.receipt.paid})),...attempts].sort((a,b)=>b.date-a.date);
}

export function purchaseLink(type,shopId,order,returnIntent=false){
  return './shop.html?'+new URLSearchParams({type,id:shopId,order,...(returnIntent===true?{action:'return'}:returnIntent==='support'?{action:'support'}:{})});
}
