// The products the Catalogue shows. On a site that has the Aksistant server behind it (api/public-catalogue), they are the real ones.
// On a plain static host that address doesn't exist, so the sample products are shown instead, as before.
// The server sends no vendor details. The Try it free sheet still needs a vendor price to work out what the seller earns, so it is worked back from the lowest selling price.
import {catalogue as samples,register} from './try.mjs';
import {lowest} from './kamso.mjs';
const vendorFrom=low=>{let v=Math.floor(low/1.2);while(lowest(v)<low)v++;return v;};
const adapt=raw=>{
  const low=Math.ceil(raw.lowestKobo/100),vendor=vendorFrom(low);
  return {id:raw.id,name:raw.name,detail:raw.detail,kind:raw.category,vendor,earn:raw.leastEarnKobo/100,say:[raw.name,raw.detail].filter(Boolean).join(', ')+'.',
    digital:raw.digital,stock:raw.stock,areas:raw.areas,real:true,...(raw.photo?{pic:()=>'api/public-catalogue?photo='+encodeURIComponent(raw.id)}:{})};
};
// The sample products have no delivery places of their own: each one is treated as delivered anywhere in the state it is sent from.
const sample=p=>({...p,digital:!p.state,stock:'in',areas:p.state?[{state:p.state==='Abuja'?'Federal Capital Territory':p.state,regions:[],feeKobo:null}]:[]});
export async function load(){
  let reply;
  try{reply=await fetch('api/public-catalogue',{signal:AbortSignal.timeout(12000)});}catch{throw new Error('We couldn’t reach the catalogue. Check your connection and try again.');}
  const type=reply.headers.get('content-type')||'';
  if(reply.status===404||reply.status===405||(reply.ok&&!type.includes('json')))return {live:false,products:samples.map(sample)};
  if(!reply.ok)throw new Error('The catalogue isn’t loading right now. Try again in a moment.');
  const {products}=await reply.json(),list=products.map(adapt);
  register(list);
  return {live:true,products:list};
}
