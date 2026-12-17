import {escapeHTML as esc} from './ui-components.mjs';

export const logoMaxBytes=500000;
export const logoRequestLimit=4*Math.ceil(logoMaxBytes/3)+4096;
export const logoMimeTypes=['image/jpeg','image/png','image/webp'];
export const storefrontColors=[
  ['Purple','#5b21b6'],['Red','#b42332'],['Orange','#a94612'],['Yellow','#806000'],
  ['Green','#257044'],['Teal','#166c68'],['Blue','#2458a6'],['Navy','#243662'],
  ['Pink','#aa315f'],['Brown','#744630'],['Grey','#555b69'],['Black','#252529']
];
const validHex=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);
const swatch=color=>`<span class="brand-swatch" style="--swatch:${color}" aria-hidden="true"></span>`;

export function storefrontColorPicker(value,Icon){
  const color=validHex(value)?value.toLowerCase():storefrontColors[0][1];
  const saved=storefrontColors.find(([,hex])=>hex===color);
  const options=saved?storefrontColors:[['Saved color',color],...storefrontColors];
  return `<fieldset class="brand-color-field"><legend>Primary color</legend>
    <div class="brand-color-options">${options.map(([label,hex])=>
      `<label class="brand-color-choice" title="${label}"><input type="radio" name="color" value="${hex}" aria-label="${label}" ${hex===color?'checked':''}>${swatch(hex)}<span class="brand-color-check" aria-hidden="true">${Icon('Check')}</span></label>`).join('')}</div></fieldset>`;
}

export function storefrontLogoPicker(logo,Icon){
  return filePicker({id:'storefront-logo',label:'Brand logo (optional)',title:logo?'Current logo':'Upload a logo',help:'JPG, PNG or WebP. Maximum file size 500 KB.',accept:logoMimeTypes.join(','),name:'logo',icon:'Image'},Icon);
}

export function filePicker({id,label,title,help,accept,name='',attrs='',icon='FileText'},Icon){
  return `<div class="form-field"><span id="${id}-label">${esc(label)}</span>
    <label class="seller-digital-file" for="${id}"><span class="profile-row-icon">${Icon(icon)}</span>
    <span><strong id="${id}-name">${esc(title)}</strong><small id="${id}-help">${esc(help)}</small></span>
    <span class="seller-photo-picker"><input type="file" ${name?`name="${esc(name)}"`:''} id="${id}" accept="${esc(accept)}" ${attrs} aria-labelledby="${id}-label" aria-describedby="${id}-help"><span>Choose file</span></span></label></div>`;
}

export const storefrontName=value=>{
  const name=String(value??'').trim()||'Aksistant';
  return /\bstorefront$/i.test(name)?name:name+' Storefront';
};

export function applyStorefrontTheme(element,color){
  const properties=['--shop-brand-color','--action','--on-action','--focus','--sent','--sent-text','--tint','--canvas'];
  if(!validHex(color)){
    properties.forEach(property=>element.style.removeProperty(property));
    return;
  }
  const rgb=color.slice(1).match(/../g).map(value=>parseInt(value,16)/255);
  const luminance=rgb.map(channel=>channel<=0.04045?channel/12.92:((channel+0.055)/1.055)**2.4)
    .reduce((sum,channel,index)=>sum+channel*[0.2126,0.7152,0.0722][index],0);
  const action=luminance<=0.183?color:`color-mix(in srgb,${color} 42%,#191c20)`;
  for(const [key,value] of Object.entries({
    '--shop-brand-color':action,'--action':action,'--on-action':'#fff','--focus':action,
    '--sent':action,'--sent-text':'#fff','--tint':`color-mix(in srgb,${color} 12%,#fff)`,
    '--canvas':`color-mix(in srgb,${color} 5%,#fff)`
  }))element.style.setProperty(key,value);
}
