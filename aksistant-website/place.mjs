// Where the customer is. One choice, remembered in this browser, used by the Catalogue and by "Try it free".
// delivery-regions.mjs is a copy of the app's list (build-share.cjs refreshes it), so the website offers the same 37 states and 774 areas.
import {regionsByState} from './delivery-regions.mjs';
import {naira} from './kamso.mjs';
export const states=Object.keys(regionsByState);
export const stateLabel=state=>state==='Federal Capital Territory'?'Abuja (FCT)':state;
export const nameOf=place=>place?(place.region?place.region+', ':'')+stateLabel(place.state):'';
const KEY='kamso-place';
export const clean=value=>{const state=states.includes(value?.state)?value.state:'';return state?{state,region:regionsByState[state].includes(value.region)?value.region:''}:null;};
export const read=()=>{try{return clean(JSON.parse(localStorage.getItem(KEY)));}catch{return null;}};
export const save=place=>{try{place?localStorage.setItem(KEY,JSON.stringify(place)):localStorage.removeItem(KEY);}catch{}document.dispatchEvent(new Event('kamso-place'));};

// Can this product be delivered there? Digital products always can. With only a state chosen, any area in it counts.
export const reaches=(product,place)=>product.digital||!place||product.areas.some(rate=>rate.state===place.state&&(!place.region||!rate.regions.length||rate.regions.includes(place.region)));
// The delivery fee there, in naira, or null when it isn't known. `from` is true when only a state is chosen and its areas cost different amounts.
export function feeTo(product,place){
  if(product.digital||!place)return null;
  const rates=product.areas.filter(rate=>rate.state===place.state&&reaches(product,{state:place.state,region:place.region})&&rate.feeKobo!=null);
  if(!rates.length)return null;
  const exact=place.region&&rates.find(rate=>rate.regions.includes(place.region)),pick=exact||rates.find(rate=>!rate.regions.length);
  if(pick||rates.length===1)return {fee:(pick||rates[0]).feeKobo/100,from:false};
  return {fee:Math.min(...rates.map(rate=>rate.feeKobo))/100,from:true};
}
export const feeText=(product,place)=>{const f=feeTo(product,place);return f?(f.from?'from ':'')+naira(f.fee):'';};
