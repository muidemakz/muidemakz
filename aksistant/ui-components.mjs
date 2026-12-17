import {icon3d} from './icon3d.mjs?v=3d7';
export const resellerEnrollmentSteps=['Agreement','Personal verification'];
export const vendorEnrollmentSteps=[...resellerEnrollmentSteps,'Business type','Business details','Business verification'];
import {providerAssets} from './provider-assets.mjs';
export const escapeHTML=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function stepProgress(current, labels, {compact=true}={}) {
  return `<section class="step-progress${compact?' step-progress-compact':''}" aria-label="Progress">${compact?'':`<p>Step ${current} of ${labels.length}</p>`}<ol>${labels.map((label,index)=>
    `<li ${index+1===current?'aria-current="step"':index+1<current?'data-complete':''}><span class="sr-only">${escapeHTML(label)}</span>${index+1<current?'<span class="sr-only">, complete</span>':''}</li>`).join('')}</ol></section>`;
}
export function walletTile({id,title,subtitle='',action='',wide=false,art='',detail=''},Icon) {
  const content=`<span class="bento-copy"><strong>${escapeHTML(title)}</strong>${subtitle?`<small>${escapeHTML(subtitle)}</small>`:''}</span>${detail}${art?`<span class="bento-art" aria-hidden="true">${art}</span>`:''}`;
  const className=`bento-card bento-${id}${wide?' wide':''}`;
  return action?`<button type="button" class="${className}" data-action="${escapeHTML(action)}">${content}<span class="bento-arrow" aria-hidden="true">${Icon('ChevronRight')}</span></button>`:
    `<div class="${className}">${content}</div>`;
}
export function resultCount(count,unit,plural=unit+'s') {
  return `<span class="result-count"><strong>${count}</strong> <span>${count===1?unit:plural}</span></span>`;
}
export function commerceSearch(scope,query,placeholder,Icon) {
  return `<label class="activity-search commerce-search">${Icon('Search')}
    <input id="commerce-search" type="search" data-commerce-search="${scope}" aria-label="${escapeHTML(placeholder)}" placeholder="${escapeHTML(placeholder)}" value="${escapeHTML(query)}">
    <button type="button" data-action="commerce-search-clear" aria-label="Clear search" ${query?'':'hidden'}>${Icon('X')}</button></label>`;
}
export function commerceFilter(label,description,action,Icon) {
  return `<button type="button" class="select-trigger order-source-button" data-action="${escapeHTML(action)}" aria-haspopup="dialog" aria-label="${escapeHTML(description)}"><span>${escapeHTML(label)}</span>${Icon('ChevronDown')}</button>`;
}
export function sheetFooterActions(actions,note=''){
  return `<div class="sheet-footer-group">${note}<div class="sheet-footer-controls">${actions}</div></div>`;
}
export function quantityStepper({title,quantity,minus,plus,maximum,field}){
  const label=escapeHTML(title);
  return `<div class="quantity-stepper buyer-quantity" role="group" aria-label="Quantity for ${label}">
    <button type="button" data-action="${escapeHTML(minus)}" aria-label="Remove one ${label}"><span aria-hidden="true">−</span></button>
    ${field??`<output>${quantity}</output>`}
    <button type="button" data-action="${escapeHTML(plus)}" aria-label="Add one ${label}" ${quantity>=maximum?'disabled':''}><span aria-hidden="true">+</span></button></div>`;
}
export function brandImage(name,{size=36,className='provider-logo'}={}){const file=providerAssets[name];return file?`<img class="${className}" src="./assets/providers/${file}.png" width="${size}" height="${size}" alt="" decoding="async">`:'';}
export function pageHeader({title,subtitle='',back='wpage-back',backLabel='Back to wallet',right='',className='',primary=false,progress=''}, {IB}){
  const backButton=back?IB(backLabel,back,'ArrowLeft'):'';
  const heading=`<div class="page-header-title"><h1>${escapeHTML(title)}</h1>${subtitle?`<p>${escapeHTML(subtitle)}</p>`:''}</div>`;
  const trailing=`<div class="page-header-trailing">${right}</div>`;
  if(progress)return `<header class="page-header page-header-with-progress ${className}"><div class="progress-controls">${backButton}${progress}${right?trailing:''}</div>${heading}</header>`;
  return `<header class="page-header ${className}${primary?' destination-header':''}">${primary?'':backButton||'<span aria-hidden="true"></span>'}${heading}${trailing}</header>`;
}
export function choiceThumbnail(value,key,{Icon}){if(providerAssets[value])return `<span class="option-thumbnail" aria-hidden="true">${brandImage(value)}</span>`;const icon=key==='forWho'?(value==='me'?'User':'Users'):key==='bundle'?'Wifi':'';return icon?`<span class="option-thumbnail option-icon" aria-hidden="true">${Icon(icon)}</span>`:'';}
export function optionRows(options,selected,action,{Icon,key}){return `<div class="selection-list" role="radiogroup">${options.map(([value,label])=>`<button type="button" class="selection-option" role="radio" aria-label="${escapeHTML(label)}" aria-checked="${selected===value}" data-value="${escapeHTML(value)}" data-action="${action}:${escapeHTML(value)}">${choiceThumbnail(value,key,{Icon})}<span>${escapeHTML(label)}</span><span class="choice-control" aria-hidden="true">${Icon('CircleCheck')}</span></button>`).join('')}</div>`;}
export function providerChoices(options,selected,action,{Icon},label='Select provider'){return `<section class="provider-group"><h2>${escapeHTML(label)}</h2><div class="provider-row" role="radiogroup" aria-label="${escapeHTML(label)}">${options.map(([value,name])=>`<button type="button" class="provider-choice ${selected===value?'selected':''}" role="radio" aria-label="${escapeHTML(name)}" aria-checked="${selected===value}" data-action="${action}:${escapeHTML(value)}"><span class="provider-choice-art">${brandImage(value,{size:48})}${selected===value?`<span class="provider-check" aria-hidden="true">${Icon('Check')}</span>`:''}</span><span>${escapeHTML(name.replace(/ Bank$/,''))}</span></button>`).join('')}</div></section>`;}

export function textInput({attrs='',value='',placeholder='',inputmode='text',type='text',invalid=false}){return `<input class="text-input" ${attrs} type="${type}" inputmode="${inputmode}" value="${escapeHTML(value)}" placeholder="${escapeHTML(placeholder)}" aria-invalid="${!!invalid}" autocomplete="off" enterkeyhint="${inputmode==='text'?'done':'next'}">`;}
export function activityRow({action,title,subtitle='',meta='',trailing='',leading='',variant='page',className=''}){return `<button class="receipt-row activity-row ${className}" data-row-variant="${variant}" data-action="${escapeHTML(action)}">${leading}<span class="tx-main"><strong>${escapeHTML(title)}</strong>${subtitle?`<span class="tx-recipient">${escapeHTML(subtitle)}</span>`:''}${meta?`<small>${meta}</small>`:''}</span>${trailing}</button>`;}
const EMPTY_ART={ShoppingBag:'bag',ReceiptText:'receipt',Share2:'share',User:'people',Users:'people',Search:'search',TrendingUp:'chart',Clock:'clock',MessageCircle:'chat',CircleAlert:'alert',CircleCheck:'shield-tick',MapPin:'box',Gift:'gift',Coins:'coins'};
const emptyArt=(icon,Icon)=>EMPTY_ART[icon]?icon3d(EMPTY_ART[icon],{size:'md'}):`<span class="empty-icon" aria-hidden="true">${Icon(icon)}</span>`;
export function emptyState({icon,title,detail,action='',art=''},{Icon}){return `<div class="empty system-empty">${art||emptyArt(icon,Icon)}<h2>${escapeHTML(title)}</h2><p>${escapeHTML(detail)}</p>${action}</div>`;}

export function pillTabs(options,selected,action,label,className=''){return `<div class="service-seg ${className}" role="tablist" aria-label="${escapeHTML(label)}">${options.map(([value,title])=>`<button role="tab" class="${value===selected?'active':''}" aria-selected="${value===selected}" data-action="${action}:${escapeHTML(value)}">${escapeHTML(title)}</button>`).join('')}</div>`;}

export function secondaryOptions(options,selected,action,label,className=''){
  return `<div class="secondary-options ${className}" role="group" aria-label="${escapeHTML(label)}">${options.map(([value,title])=>
    `<button type="button" aria-pressed="${value===selected}" data-action="${action}:${escapeHTML(value)}">${escapeHTML(title)}</button>`).join('')}</div>`;
}

export function numberActions(value,key,scope,{Icon},editing=false){const button=(label,action,icon)=>`<button type="button" class="icon-button" aria-label="${label}" data-action="${action}">${Icon(icon)}</button>`;return `<div class="number-field-actions" data-number-actions>${editing&&String(value||'').length?button('Clear '+key,'number-clear:'+scope+':'+key,'X'):button('Recent recipients','number-recent:'+scope+':'+key,'Clock')+(key==='phone'?button('Choose contact','number-contact:'+scope+':'+key,'Users'):'')}</div>`;}

export function actionErrorContent(errors,{Icon}){const messages=[...new Set(Object.values(errors||{}).filter(Boolean))];return messages.length?`<div class="action-error-copy">${Icon('CircleAlert')}<div><strong>Check these details to continue</strong><ul>${messages.map(message=>`<li>${escapeHTML(message)}</li>`).join('')}</ul></div></div>`:'';}
export function actionErrors(errors,ui,scope=''){return `<div class="action-errors field-error" data-error-scope="${escapeHTML(scope)}" data-validation-active="${Object.values(errors||{}).some(Boolean)}" role="status" aria-live="polite" aria-atomic="true" tabindex="-1">${actionErrorContent(errors,ui)}</div>`;}

export function dateRangeControls(scope,periods,{start,end},{IB,Icon}){
    const formatDate=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'});
    const format=value=>formatDate.format(new Date(value+'T00:00:00Z'));
    const label=start&&end?(start===end?format(start):format(start)+' to '+format(end)):start?'From '+format(start):end?'Through '+format(end):'';
    return `<div class="order-date-tools">${periods}${IB('Filter by date range','date-filter:'+scope,'Calendar')}</div>
      ${label?`<button type="button" class="button quiet order-date-chip" data-action="date-filter-clear:${scope}" aria-label="Clear date range, ${label}">${label}${Icon('X')}</button>`:''}`;
  }
// Everything leaving the wallet comes first in size, with what makes it up inside the same card.
export function payCard({total,rows,to}){
 const who=to?'<div class="pay-to"><span class="option-thumbnail">'+to.mark+'</span><div><b>'+escapeHTML(to.name)+'</b><small>'+escapeHTML(to.detail)+'</small></div></div>':'';
 return '<div class="review-hero pay-card">'+who+'<p>Total to pay</p><strong>'+escapeHTML(total)+'</strong><div class="pay-breakdown">'+rows.map(([label,value])=>'<div><span>'+escapeHTML(label)+'</span><b>'+escapeHTML(value)+'</b></div>').join('')+'</div></div>';
}

// The answer bubble's face, shown on the gold chat button. Two night eyes that blink; motion is in polish.css.
export const mascotFace=()=>'<svg class="mascot-face" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><g class="mascot-arm arm-time"><path d="M36.5 28Q43.5 26 43.5 19" fill="none" stroke="#16082e" stroke-width="3.4" stroke-linecap="round"/><circle cx="43.5" cy="15.5" r="3.7" fill="#fff" stroke="#16082e" stroke-width="1.7"/><rect x="41.6" y="19" width="3.8" height="2" rx=".9" fill="#ff7456"/></g><g class="mascot-arm arm-wave"><path d="M36.5 28Q43.5 26 43.5 19" fill="none" stroke="#16082e" stroke-width="3.4" stroke-linecap="round"/><circle cx="43.5" cy="15.5" r="3.7" fill="#fff" stroke="#16082e" stroke-width="1.7"/></g><g class="mascot-eyes"><g class="mascot-look"><g class="mascot-look2"><ellipse class="mascot-eye" cx="14.5" cy="19.5" rx="3" ry="5.3"/><ellipse class="mascot-eye" cx="25.5" cy="19.5" rx="3" ry="5.3"/></g></g></g></svg>';
