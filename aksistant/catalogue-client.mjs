import {setPublishedOffers} from './shop-pricing.mjs';

let inFlight,lastVersion;
// What sold most lately, best first. Ids only: the numbers stay private to the sellers.
let selling=[];
export const sellingFast=()=>selling;
export function refreshSelling(){
 return fetch('./api/catalogue?view=selling').then(async response=>{
  const ids=response.ok?await response.json():[];
  const changed=Array.isArray(ids)&&ids.join()!==selling.join();
  if(changed)selling=ids.filter(id=>typeof id==='string');
  return changed;
 }).catch(()=>false);
}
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
// Reseller shops that sell any of these products, for someone looking to buy.
export async function shopsSelling(products){
 if(!products.length)return [];
 const response=await fetch('./api/catalogue?view=shops&products='+encodeURIComponent(products.join()));
 const shops=response.ok?await response.json():[];
 return Array.isArray(shops)?shops:[];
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
