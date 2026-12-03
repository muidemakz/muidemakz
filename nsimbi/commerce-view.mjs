import {deliveryCoverage} from './delivery-quote.mjs';
import {escapeHTML as esc} from './ui-components.mjs';
import {currency} from './shop-pricing.mjs';

export const walletViews = ['wallet','shop','orders','transactions'];

export function walletGestureTooltip(){
  return `<p id="wallet-gesture-hint" class="wallet-gesture-hint" data-wallet-gesture-hint role="status">
    <svg class="wallet-hint-outline" viewBox="0 0 240 48" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="wallet-hint-colors" x1="0" y1="0" x2="1" y2="0">
          <stop class="wallet-hint-edge" offset="0"/>
          <stop class="wallet-hint-violet" offset=".45"/>
          <stop class="wallet-hint-teal" offset=".62"/>
          <stop class="wallet-hint-edge" offset="1"/>
        </linearGradient>
        <linearGradient id="wallet-hint-flow" href="#wallet-hint-colors">
          <animateTransform attributeName="gradientTransform" type="rotate" from="0 .5 .5" to="360 .5 .5" dur="2.2s" repeatCount="indefinite"/>
        </linearGradient>
      </defs>
      <path d="M15 1 H225 Q239 1 239 15 V27 Q239 41 225 41 H222 L217 46 Q216 47 215 46 L210 41 H15 Q1 41 1 27 V15 Q1 1 15 1 Z" vector-effect="non-scaling-stroke"/>
    </svg>
    <span>Hold and drag up to switch to chat.</span>
  </p>`;
}

export function walletDock(current, Icon, showHint=false) {
  const destinations = [
    ['wallet','Home','House','Wallet home'],
    ['shop','Shop','ShoppingBag'],
    ['orders','Orders','FileText'],
    ['transactions','Transactions','ReceiptText']
  ];
  const tabs = destinations.map(([id,label,icon,accessible]) =>
    `<button type="button" data-action="dock:${id}" ${accessible?`aria-label="${accessible}"`:''} ${current===id?'aria-current="page"':''}>${Icon(icon)}<span>${label}</span></button>`).join('');
  return `<div class="wallet-dock"><nav class="wallet-destinations" aria-label="Wallet navigation">${tabs}</nav>${showHint?walletGestureTooltip():''}<button type="button" class="kamso-dock-button conversation-cta" data-action="wallet-voice" aria-label="Start voice with Kamso" aria-keyshortcuts="ArrowUp" ${showHint?'aria-describedby="wallet-gesture-hint"':''} title="Tap for voice. Swipe up or press Up Arrow for Chat Home." aria-haspopup="dialog">${Icon('Activity')}</button></div>`;
}

export const offerArt=(offer,size=640)=>offer.photo?`<img src="${esc(offer.photo)}" alt="" width="${size}" height="${size}" loading="lazy">`:offer.version?`<span class="offer-file-art" aria-hidden="true"><span>${esc(offer.format||'Product')}</span></span>`:`<img src="./assets/products/${esc(offer.id)}.jpg" alt="" width="${size}" height="${size}" loading="lazy">`;

export function productTile(offer, {priceKobo, originalPriceKobo, priceLabel='', action, actionLabel, profitSharing=false, purchaseControls=null,detailsAction=null}) {
  const discount=originalPriceKobo>priceKobo?Math.floor(100*(originalPriceKobo-priceKobo)/originalPriceKobo):0;
  const [name,...variant] = offer.title.split(' · ');
  const controls=purchaseControls===null?
    `<button type="button" class="product-control" data-action="${esc(action)}" aria-label="${esc(actionLabel+' '+offer.title)}">${esc(actionLabel)}</button>`:'';
  return `<article class="product-tile${purchaseControls===null?'':' buyer-product-tile'}" data-product-id="${esc(offer.id)}">
    <div class="product-photo product-photo--${offer.id}">${detailsAction?`<button type="button" class="product-image-link" data-action="${esc(detailsAction)}" aria-label="View ${esc(offer.title)}">${offerArt(offer)}</button>`:offerArt(offer)}${offer.stock===0?'<span class="product-profit-tag product-stock-tag">Out of stock</span>':originalPriceKobo>priceKobo?'<span class="product-profit-tag buyer-offer-tag">'+(discount?discount+'% off':'Offer')+'</span>':profitSharing?'<span class="product-profit-tag">Profit sharing</span>':''}${offer.kind==='digital'?'<span class="product-digital-tag">Digital download</span>':''}</div>
    <div class="product-copy"><h2>${esc(name)}</h2><p>${esc(variant.join(' · '))}</p>
    ${offer.kind==='digital'?'':'<small class="product-coverage">Delivery: '+esc(deliveryCoverage(offer))+'</small>'}
    <div class="product-sale"><div>${priceLabel?`<small>${esc(priceLabel)}</small>`:''}<span class="product-prices"><strong>${currency(priceKobo/100)}</strong>${originalPriceKobo>priceKobo?'<s>'+currency(originalPriceKobo/100)+'</s>':''}</span></div>
      ${controls}
    </div>${purchaseControls===null?'':`<div class="buyer-product-actions">${purchaseControls}</div><p class="buyer-product-feedback" aria-hidden="true"></p>`}</div>
  </article>`;
}
