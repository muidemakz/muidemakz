// Local catalogue data. Prices are integer kobo at the shop and order boundaries.
export const categories = ['Home', 'Accessories', 'Stationery', 'Fashion', 'Beauty', 'Electronics', 'Books', 'Food and drink', 'Digital resources'];
export const offers = [
  {id:'flask', title:'Vacuum flask · 500 ml · Black', category:'Home', price:5000, supplyKobo:500000, smartEarn:{marginKobo:250000,basePercent:20,threshold:100,upperPercent:25}},
  {id:'tote', title:'Canvas tote · Medium · Natural', category:'Accessories', price:4000, supplyKobo:400000, smartEarn:{marginKobo:160000,basePercent:20,threshold:100,upperPercent:25}},
  {id:'journal', title:'Dot grid notebook · A5 · Blue', category:'Stationery', price:3000, supplyKobo:300000},
  {id:'budget-planner',title:'Weekly budget planner · PDF',category:'Stationery',kind:'digital',price:2500,supplyKobo:250000,licence:'Personal use. Share the shop link instead of distributing the file.',smartEarn:{marginKobo:100000,basePercent:20,threshold:20,upperPercent:25}}
];
const demoCount=offers.length;
export const offerById=id=>offers.find(offer=>offer.id===id);
export function setPublishedOffers(entries){
  offers.splice(demoCount,offers.length-demoCount,...entries);
}
export const hasProfitSharing = offer => Boolean(offer?.smartEarn?.marginKobo>0);
export const currency = value => '₦' + value.toLocaleString('en-NG', {
  minimumFractionDigits:Number.isInteger(value)?0:2, maximumFractionDigits:2
});

// Keep the line total for up to 99 units per offer within safe integer precision.
const maxPriceKobo = Math.floor(Number.MAX_SAFE_INTEGER / (100 * demoCount));
export function validShopPrice(offer, kobo) {
  return Number.isSafeInteger(kobo) && kobo >= offer.supplyKobo && kobo <= maxPriceKobo;
}

export const CAMPAIGN_FEE=25;
export const MAX_CAMPAIGN_CREDITS=15;
export function campaignSplit(terms,quantity,previousUnits=0,feePercent=CAMPAIGN_FEE) {
  const baseUnits=terms.threshold ? Math.min(quantity,Math.max(0,terms.threshold-previousUnits)) : quantity;
  const upperUnits=quantity-baseUnits;
  const grossKobo=Math.round(terms.marginKobo*(baseUnits*terms.basePercent+upperUnits*(terms.upperPercent||0))/100);
  const cutKobo=Math.round(grossKobo*feePercent/100);
  const saleFeeKobo=10000;
  return {baseUnits,upperUnits,grossKobo,cutKobo,saleFeeKobo,resellerNetKobo:grossKobo-cutKobo-saleFeeKobo};
}

export function readShopPrice(raw) {
  const parts = /^(\d+)(?:\.(\d{1,2}))?$/.exec(raw.trim());
  if (!parts) return null;
  const kobo = Number(parts[1]) * 100 + Number((parts[2] || '').padEnd(2, '0'));
  return Number.isSafeInteger(kobo) && kobo <= maxPriceKobo ? kobo : null;
}

export function restoreShopItems(data,catalogue=offers) {
  const stored = Array.isArray(data?.items) ? data.items : [];
  const entries = catalogue.filter(offer => stored.includes(offer.id));
  return {
    items: entries.map(offer => offer.id),
    prices: Object.fromEntries(entries.map(offer => {
      const saved = data?.prices?.[offer.id];
      return [offer.id, validShopPrice(offer,saved) ? saved : offer.supplyKobo];
    }))
  };
}
