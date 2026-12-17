import {setPublishedOffers} from './shop-pricing.mjs';

let inFlight,lastVersion;
export function refreshCatalogue(){
 if(!inFlight)inFlight=fetch('./api/catalogue').then(async response=>{
  if(!response.ok)throw Error('Could not refresh Catalogue.');
  const entries=await response.json();
  const current=JSON.stringify(entries.map(offer=>[offer.id,offer.version,offer.stock,offer.deliveryRates,offer.photo?.length,offer.photo?.slice(-24)]));
  if(current===lastVersion)return false;
  lastVersion=current;
  setPublishedOffers(entries);
  return true;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
export async function catalogueAction(value){
 const response=await fetch('./api/catalogue',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(value)});
 const result=await response.json().catch(()=>null);
 if(!result)throw Error('Catalogue publishing is unavailable on this preview server.');
 if(!response.ok)throw Error(result.error||'Could not update the catalogue.');
 return result;
}
export async function encodeCatalogueFile(blob){
 const bytes=new Uint8Array(await blob.arrayBuffer());
 const chunks=[];
 for(let offset=0;offset<bytes.length;offset+=16384)chunks.push(String.fromCharCode(...bytes.subarray(offset,offset+16384)));
 return btoa(chunks.join(''));
}
