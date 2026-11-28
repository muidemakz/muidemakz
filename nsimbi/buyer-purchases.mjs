const prefix='kamso-buyer:';
const shopKey=(type,id)=>prefix+type+':'+id;
const validReceipt=receipt=>Boolean(receipt?.id&&receipt?.trackingKey&&Number.isFinite(receipt.paid)&&Number.isFinite(receipt.total)&&Array.isArray(receipt.lines));

export function savePurchase(storage,type,id,receipt){
  const base=shopKey(type,id);
  storage.setItem(base+':receipt:'+receipt.id,JSON.stringify(receipt));
  storage.setItem(base+':last-receipt',JSON.stringify(receipt));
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
      if(validReceipt(receipt))purchases.set(receipt.id,{type,shopId,receipt});
    }catch{}
  }
  return [...purchases.values()].sort((a,b)=>b.receipt.paid-a.receipt.paid);
}

export function purchaseLink(type,shopId,order,returnIntent=false){
  return './shop.html?'+new URLSearchParams({type,id:shopId,order,...(returnIntent?{action:'return'}:{})});
}
