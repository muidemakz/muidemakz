import {deliveryCoverage} from './delivery-quote.mjs';
import {escapeHTML as esc} from './ui-components.mjs';
import {currency} from './shop-pricing.mjs';

export const walletViews = ['wallet','shop','orders','transactions'];

export function walletDock(current, Icon, showHint=false) {
  const destinations = [
    ['wallet','Home','House','Wallet home'],
    ['shop','Shop','ShoppingBag'],
    ['orders','Orders','FileText'],
    ['transactions','Transactions','ReceiptText']
  ];
  const tabs = destinations.map(([id,label,icon,accessible]) =>
    `<button type="button" data-action="dock:${id}" ${accessible?`aria-label="${accessible}"`:''} ${current===id?'aria-current="page"':''}>${Icon(icon)}<span>${label}</span></button>`).join('');
  return `<div class="wallet-dock"><nav class="wallet-destinations" aria-label="Wallet navigation">${tabs}</nav>${showHint?`<p id="wallet-gesture-hint" class="wallet-gesture-hint" data-wallet-gesture-hint role="status">Swipe up on the voice button to return to Chat Home.</p>`:''}<button type="button" class="kamso-dock-button conversation-cta" data-action="wallet-voice" aria-label="Start voice with Kamso" aria-keyshortcuts="ArrowUp" ${showHint?'aria-describedby="wallet-gesture-hint"':''} title="Tap for voice. Swipe up or press Up Arrow for Chat Home." aria-haspopup="dialog">${Icon('Activity')}</button></div>`;
}

export const offerArt=(offer,size=640)=>offer.photo?`<img src="${esc(offer.photo)}" alt="" width="${size}" height="${size}" loading="lazy">`:offer.version?`<span class="offer-file-art" aria-hidden="true"><span>${esc(offer.format||'Product')}</span></span>`:`<img src="./assets/products/${esc(offer.id)}.jpg" alt="" width="${size}" height="${size}" loading="lazy">`;

export function productTile(offer, {priceKobo, originalPriceKobo, priceLabel='', action, actionLabel, profitSharing=false, purchaseControls=null}) {
  const discount=originalPriceKobo>priceKobo?Math.floor(100*(originalPriceKobo-priceKobo)/originalPriceKobo):0;
  const [name,...variant] = offer.title.split(' · ');
  const controls=purchaseControls===null?
    `<button type="button" class="product-control" data-action="${esc(action)}" aria-label="${esc(actionLabel+' '+offer.title)}">${esc(actionLabel)}</button>`:'';
  return `<article class="product-tile${purchaseControls===null?'':' buyer-product-tile'}" data-product-id="${esc(offer.id)}">
    <div class="product-photo product-photo--${offer.id}">${offerArt(offer)}${offer.stock===0?'<span class="product-profit-tag product-stock-tag">Out of stock</span>':originalPriceKobo>priceKobo?'<span class="product-profit-tag buyer-offer-tag">'+(discount?discount+'% off':'Offer')+'</span>':profitSharing?'<span class="product-profit-tag">Profit sharing</span>':''}${offer.kind==='digital'?'<span class="product-digital-tag">Digital download</span>':''}</div>
    <div class="product-copy"><h2>${esc(name)}</h2><p>${esc(variant.join(' · '))}</p>
    ${offer.kind==='digital'?'':'<small class="product-coverage">Delivery: '+esc(deliveryCoverage(offer))+'</small>'}
    <div class="product-sale"><div>${priceLabel?`<small>${esc(priceLabel)}</small>`:''}${originalPriceKobo>priceKobo?'<s>'+currency(originalPriceKobo/100)+'</s> ':''}<strong>${currency(priceKobo/100)}</strong></div>
      ${controls}
    </div>${purchaseControls===null?'':`<div class="buyer-product-actions">${purchaseControls}</div><p class="buyer-product-feedback" aria-hidden="true"></p>`}</div>
  </article>`;
}
