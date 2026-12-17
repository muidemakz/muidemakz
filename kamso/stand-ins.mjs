// The quiet picture shown when a product has no photo: one drawing per category, the same in the app, shops, Admin and the website.
// To use 3D pictures later, replace the files in assets/stand-ins/ (keep them square).
import {categories} from './shop-pricing.mjs';

// Small pictures are drawn closer in, so the shape still reads at list size.
export const standInSrc=(category,small=false)=>'/assets/stand-ins/'+(categories.includes(category)?category:'Other').toLowerCase().replaceAll(' ','-')+'.svg'+(small?'#svgView(viewBox(-22,-22,244,244))':'');
export const standIn=(item,size=640)=>`<img class="stand-in" src=".${standInSrc(item?.category,size<=112)}" alt="" width="${size}" height="${size}" loading="lazy">`;
