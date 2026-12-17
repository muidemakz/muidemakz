// Products, prices and fees copied from the app (apps/mobile/shop-pricing.mjs). Prices in naira.
import {icons} from './assets/icons.mjs';
import {iconsax} from './assets/iconsax.mjs';
export const products=[
  {id:'flask',name:'Vacuum flask',detail:'500 ml, black',vendor:5000},
  {id:'tote',name:'Canvas tote',detail:'Medium, natural',vendor:4000},
  {id:'journal',name:'Dot grid notebook',detail:'A5, blue',vendor:3000},
  {id:'budget-planner',name:'Weekly budget planner',detail:'PDF download',vendor:2500}
];
export const MIN_MARKUP=20,SELLER_FEE=15,VENDOR_FEE=5;
export const lowest=vendor=>Math.ceil(vendor*(100+MIN_MARKUP)/100);
export function split(vendor,price){
  const markup=price-vendor,fee=Math.round(markup*SELLER_FEE/100);
  return {markup,fee,earn:markup-fee,vendorGets:vendor-Math.round(vendor*VENDOR_FEE/100)};
}
export const naira=value=>'₦'+value.toLocaleString('en-NG');
let n=0;
export function icon(name){
  if(Object.hasOwn(iconsax,name)){
    const [box,content]=iconsax[name],tail='-w'+(++n);
    return `<span class="icon" aria-hidden="true"><svg viewBox="${box}" style="stroke:none">${content.replace(/(id="|url\(#)([\w-]+)/g,(_,a,b)=>a+b+tail)}</svg></span>`;
  }
  return `<span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24">${(icons[name]||[]).map(([tag,a])=>`<${tag} ${Object.entries(a).map(([k,v])=>`${k}="${v}"`).join(' ')}/>`).join('')}</svg></span>`;
}
for(const spot of document.querySelectorAll('[data-icon]'))spot.outerHTML=icon(spot.dataset.icon);
