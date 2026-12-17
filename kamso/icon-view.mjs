import {icons} from './assets/icons.mjs';
import {iconsax} from './assets/iconsax.mjs';
import {escapeHTML} from './ui-components.mjs';

let nextIconId=0;

export function renderIcon(name) {
  if(Object.hasOwn(iconsax,name)){
    const [viewBox,content]=iconsax[name];
    const suffix=content.includes(' id=')?'-kamso-'+(++nextIconId):'';
    const markup=suffix?content.replace(/(id="|url\(#)([\w-]+)/g,(_match,prefix,id)=>prefix+id+suffix):content;
    return `<svg viewBox="${viewBox}" aria-hidden="true" data-icon-family="iconsax" style="stroke:none">${markup}</svg>`;
  }
  const glyph=Object.hasOwn(icons,name)?icons[name]:icons.MessageCircle;
  const markup=glyph.map(([tag,attrs])=>`<${tag} ${Object.entries(attrs).map(([key,value])=>`${key}="${escapeHTML(value)}"`).join(' ')}></${tag}>`).join('');
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${markup}</svg>`;
}
