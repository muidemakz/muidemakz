import {escapeHTML as esc} from './ui-components.mjs';
import {currency} from './shop-pricing.mjs';

export const walletViews = ['wallet','shop','orders','transactions'];

export function walletDock(current, Icon) {
  const destinations = [
    ['wallet','Home','House','Wallet home'],
    ['shop','Shop','ShoppingBag'],
    ['orders','Orders','FileText'],
    ['transactions','Transactions','ReceiptText']
  ];
  const tabs = destinations.map(([id,label,icon,accessible]) =>
    `<button type="button" data-action="dock:${id}" ${accessible?`aria-label="${accessible}"`:''} ${current===id?'aria-current="page"':''}>${Icon(icon)}<span>${label}</span></button>`).join('');
  return `<div class="wallet-dock"><nav class="wallet-destinations" aria-label="Wallet navigation">${tabs}</nav><button type="button" class="kamso-dock-button conversation-cta" data-action="wallet-voice" aria-label="Start voice with Kamso" aria-haspopup="dialog">${Icon('Activity')}</button></div>`;
}

export function productTile(offer, {priceKobo, priceLabel='', action, actionLabel, profitSharing=false, purchaseControls=null}) {
  const [name,...variant] = offer.title.split(' · ');
  const controls=purchaseControls===null?
    `<button type="button" class="product-control" data-action="${esc(action)}" aria-label="${esc(actionLabel+' '+offer.title)}">${esc(actionLabel)}</button>`:'';
  return `<article class="product-tile${purchaseControls===null?'':' buyer-product-tile'}" data-product-id="${esc(offer.id)}">
    <div class="product-photo product-photo--${offer.id}"><img src="./assets/products/${offer.id}.jpg" alt="" width="640" height="640" loading="lazy">${profitSharing?'<span class="product-profit-tag">Profit sharing</span>':''}</div>
    <div class="product-copy"><h2>${esc(name)}</h2><p>${esc(variant.join(' · '))}</p>
    <div class="product-sale"><div>${priceLabel?`<small>${esc(priceLabel)}</small>`:''}<strong>${currency(priceKobo/100)}</strong></div>
      ${controls}
    </div>${purchaseControls===null?'':`<div class="buyer-product-actions">${purchaseControls}</div><p class="buyer-product-feedback" aria-hidden="true"></p>`}</div>
  </article>`;
}
