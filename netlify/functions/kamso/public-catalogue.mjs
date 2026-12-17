import {minShopPrice,feeKobo,FEE_RATES} from './shop-pricing.mjs';
import {categoryLabel} from './shop-pricing.mjs';
import {regionsByState} from './delivery-regions.mjs';

// What anyone on the website may see about a product. No vendor name, vendor id or vendor price.
// The lowest selling price is public, so someone who knows the 20% rule could still work out the vendor's price. That was accepted.
const photoPattern=/^data:(image\/(?:webp|png|jpeg));base64,([A-Za-z0-9+/]+=*)$/;
export const stockStatus=offer=>offer.kind==='digital'||!Number.isInteger(offer.stock)?'in':offer.stock<=0?'out':offer.stock<=5?'low':'in';

// Where a product can be delivered, with the fee for each place. Digital products have no places and are always available.
export function publicAreas(offer){
 if(offer.kind==='digital')return [];
 if(Array.isArray(offer.deliveryRates))return offer.deliveryRates.filter(rate=>Object.hasOwn(regionsByState,rate.state)).map(({state,regions,feeKobo:fee})=>({state,regions:[...regions],feeKobo:fee}));
 if(Object.hasOwn(regionsByState,offer.deliveryState))return [{state:offer.deliveryState,regions:[],feeKobo:offer.deliveryKobo??50000}];
 return [];
}

export function publicProduct(offer){
 const [name,...rest]=String(offer.title||'').split(' · '),lowest=minShopPrice(offer),markup=lowest-offer.supplyKobo;
 return {id:offer.id,name:name.trim(),detail:rest.join(' · ').trim(),category:categoryLabel(offer)||'Other',digital:offer.kind==='digital',
  photo:Boolean(offer.photo),stock:stockStatus(offer),lowestKobo:lowest,leastEarnKobo:markup-feeKobo(markup,FEE_RATES.resellerPercent),areas:publicAreas(offer)};
}
export const publicCatalogue=offers=>offers.map(publicProduct);

// The product's photo as picture bytes, or null.
export function photoOf(offer){
 const match=photoPattern.exec(offer?.photo||'');
 return match?{mime:match[1],bytes:Buffer.from(match[2],'base64')}:null;
}
