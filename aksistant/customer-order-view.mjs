import {deliveryLocations} from './delivery-quote.mjs';
import {regionsByState} from './delivery-regions.mjs';
import {currency} from './shop-pricing.mjs';
import {orderEarnings} from './order-link-view.mjs';
import {emptyState,escapeHTML as esc,payCard,sheetFooterActions} from './ui-components.mjs';

// The steps after a reseller picks products for a customer: how the customer pays, who they are, a last look, and
// the account number to share. Every step renders inside the same sheet.

const money=kobo=>currency(kobo/100);
const when=value=>new Date(value).toLocaleString('en-NG',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Lagos'});
export const orderAccountLabels={awaiting:'Awaiting payment',paid:'Paid',expired:'Expired',cancelled:'Cancelled',late:'Payment under review',refunded:'Payment returned'};
const closedNote={
  expired:'The customer didn’t pay in time, so this account number is closed. Create a new order if they still want it.',
  cancelled:'You cancelled this order, so this account number is closed.',
  late:'Money arrived after this account closed, or the amount was different. Aksistant is checking it, and no order was placed.',
  refunded:'Aksistant returned this payment to the customer. No order was placed.'
};
export const orderedItems=lines=>lines.map(line=>line.quantity+' × '+line.title).join(', ');

export function orderAccountMessage(account,simulated=false){
  const first=account.customer.name.split(/\s+/)[0];
  return 'Hi '+first+', here is your order:\n'+account.lines.map(line=>line.quantity+' × '+line.title).join('\n')+
    (account.deliveryKobo?'\nDelivery: '+money(account.deliveryKobo):'')+
    '\n\nPay exactly '+money(account.totalKobo)+' to:\n'+account.bank+'\n'+account.number+'\n'+account.name+
    '\n\nPay before '+when(account.expires)+'. This account number is only for this order.'+
    (simulated?'\n\nThis is a test account. Please don’t send real money.':'');
}

// Only places every selected item can be delivered to.
export function orderAreas(items){
  const physical=items.filter(item=>item.kind!=='digital');
  if(!physical.some(item=>Array.isArray(item.deliveryRates)))return regionsByState;
  const areas={};
  for(const [,{state,region}] of deliveryLocations(physical)){
    const names=areas[state]||=new Set();
    for(const name of region?[region]:regionsByState[state]||[])names.add(name);
  }
  return Object.fromEntries(Object.entries(areas).sort(([a],[b])=>a.localeCompare(b)).map(([state,names])=>[state,[...names].sort()]));
}

// Only the seller sees this, so it says so.
const earnNote=kobo=>orderEarnings(kobo)?'<p class="small muted" data-order-earnings><strong>'+orderEarnings(kobo)+'.</strong> The customer doesn’t see this.</p>':'';
const itemList=lines=>'<ul class="chat-order-link-items">'+lines.map(line=>'<li><span>'+line.quantity+' × '+esc(line.title)+'</span><strong>'+money(line.unitKobo*line.quantity)+'</strong></li>').join('')+'</ul>';
// Products from different vendors are delivered separately, so each delivery shows its own fee.
const deliverySplit=({deliveries=[]})=>deliveries.length<2?'':'<section class="order-card"><h2>Delivery fees</h2><ul class="chat-order-link-items">'+
  deliveries.map(part=>'<li><span>'+esc(part.items.join(', '))+'</span><strong>'+money(part.feeKobo)+'</strong></li>').join('')+'</ul><p class="small muted">These come from different vendors, so each one is delivered separately.</p></section>';
const deliveryNote=({delivery,customer})=>!customer.region||delivery?.area!==customer.state+'|'+customer.region?'':
  'Delivery to '+customer.region+': '+money(delivery.deliveryKobo)+(delivery.deliveries.length>1?' for '+delivery.deliveries.length+' deliveries':'');
const choice=(value,selected,title,detail,Icon)=>`<button type="button" class="selection-option customer-order-method" role="radio" aria-checked="${selected===value}" data-action="customer-order-method:${value}">
  ${Icon(value==='link'?'Link':'Landmark')}<span><strong>${title}</strong><small>${detail}</small></span><span class="choice-control" aria-hidden="true">${Icon('CircleCheck')}</span></button>`;

function methodStep(sheet,{Icon,Button}){
  const physical=sheet.items.some(item=>sheet.selected.has(item.id)&&item.kind==='physical');
  return {title:'How will they pay?',body:'<div class="selection-list" role="radiogroup" aria-label="How the customer pays">'+
      choice('link',sheet.method,'Payment link','The customer opens the link, adds their own details and pays.'+(physical?' Delivery is added for their area.':''),Icon)+
      choice('account',sheet.method,'Account number','You enter their details and send an account number for the exact amount.',Icon)+
      '</div>'+earnNote(sheet.earnKobo)+'<p data-order-link-error role="alert"></p>',
    actions:sheetFooterActions(Button('Edit products','customer-order-step:items','quiet')+Button(sheet.method==='account'?'Continue':'Create link','customer-order-continue','primary'))};
}

function customerStep(sheet,{Button}){
  const chosen=sheet.items.filter(item=>sheet.selected.has(item.id)),digital=chosen.every(item=>item.kind==='digital');
  const customer=sheet.customer,errors=sheet.errors||{},areas=digital?{}:orderAreas(chosen);
  const invalid=name=>errors[name]?` aria-invalid="true" aria-describedby="customer-${name}-error"`:'';
  const error=name=>`<p class="field-error" id="customer-${name}-error" role="alert">${esc(errors[name]||'')}</p>`;
  const input=(name,label,attributes)=>`<div class="form-field"><label for="customer-${name}">${label}</label><input id="customer-${name}" name="${name}" value="${esc(customer[name]||'')}" ${attributes}${invalid(name)}>${error(name)}</div>`;
  const select=(name,label,options,empty,disabled,search)=>`<div class="form-field"><label for="customer-${name}">${label}</label><select id="customer-${name}" name="${name}" ${disabled?'disabled':''} ${search}${invalid(name)}><option value="">${empty}</option>${options.map(value=>`<option ${value===customer[name]?'selected':''}>${esc(value)}</option>`).join('')}</select>${error(name)}</div>`;
  const nowhere=!digital&&!Object.keys(areas).length;
  return {title:'Customer details',body:nowhere?'<p role="alert">These products can’t be delivered to the same place. Remove one, then try again.</p>':
    '<form id="customer-order-form" novalidate>'+
      input('name','Name','autocomplete="off" maxlength="80"')+
      input('phone','Phone number','type="tel" inputmode="tel" autocomplete="off" maxlength="24" placeholder="0803 000 0000"')+
      (digital?'':select('state','State',Object.keys(areas),'Choose a state',false,'data-search-title="Choose a state" data-search-noun="states"')+
        select('region','Area',areas[customer.state]||[],'Choose an area',!customer.state,'data-search-title="Choose an area" data-search-noun="areas"')+
        '<p class="small muted" data-order-delivery role="status">'+esc(deliveryNote(sheet))+'</p>'+
        input('address','Delivery address','autocomplete="off" maxlength="140" placeholder="House number and street"'))+
      input('email',digital?'Email (recommended)':'Email (optional)','type="email" inputmode="email" autocomplete="off" maxlength="120"')+
      '<p class="field-error" data-order-link-error role="alert"></p></form>',
    actions:sheetFooterActions(Button('Back','customer-order-step:method','quiet')+(nowhere?'':'<button class="button primary" type="submit" form="customer-order-form">Review order</button>'))};
}

function reviewStep(sheet,{Button}){
  const {lines,totalKobo,deliveryKobo,customer,digital}=sheet.review;
  const units=lines.reduce((sum,line)=>sum+line.quantity,0);
  return {title:'Review order',body:payCard({total:money(totalKobo),rows:[[units+(units===1?' item':' items'),money(totalKobo-deliveryKobo)],...(digital?[]:[['Delivery',money(deliveryKobo)]])]})+
      '<section class="order-card"><h2>Items</h2>'+itemList(lines)+'</section>'+deliverySplit(sheet.review)+
      '<section class="order-card"><h2>Customer</h2><p><strong>'+esc(customer.name)+'</strong><br>'+esc(customer.phone)+(customer.email?'<br>'+esc(customer.email):'')+
        (digital?'':'<br>'+esc([customer.address,customer.region,customer.state].filter(Boolean).join(', ')))+'</p></section>'+
      earnNote(sheet.review.earnKobo)+'<p class="small muted">'+(digital?'The price is':'The price and stock are')+' held for 24 hours while you wait for the payment.</p><p class="field-error" data-order-link-error role="alert">'+esc(sheet.notice||'')+'</p>',
    actions:sheetFooterActions(Button('Edit details','customer-order-step:customer','quiet')+Button('Create account number','customer-order-create','primary'))};
}

function accountStep(sheet,{Icon,IB,Button}){
  const account=sheet.account,open=account.state==='awaiting';
  if(account.state==='paid')return {title:'Order paid',body:emptyState({icon:'CircleCheck',title:money(account.totalKobo)+' received',
      detail:account.customer.name+' paid for '+orderedItems(account.lines)+(account.customer.address?'. The order is in Orders, ready to be sent.':'. You can find it in Orders.')},{Icon}),
    actions:sheetFooterActions(Button('View order','customer-order-view:'+account.orderId,'primary'))};
  return {title:open?'Account number':orderAccountLabels[account.state],body:(open?
      '<section class="fund-account-card"><div class="fund-account-heading"><span><strong>'+money(account.totalKobo)+'</strong><small>Only for '+esc(account.customer.name)+'’s order</small></span></div>'+
      '<dl class="fund-account-rows"><div><dt>Bank</dt><dd>'+esc(account.bank)+'</dd></div><div><dt>Account name</dt><dd>'+esc(account.name)+'</dd></div></dl>'+
      '<div class="fund-account-details"><span><small>Account number</small><strong>'+esc(account.number)+'</strong></span>'+IB('Copy account number','customer-order-copy-number','Copy')+'</div></section>'+
      '<p class="small muted" role="status">Waiting for payment. The customer must send the exact amount before '+esc(when(account.expires))+'.</p>':
      '<p>'+esc(closedNote[account.state])+'</p>')+
      '<section class="order-card"><h2>Order</h2>'+itemList(account.lines)+(account.deliveryKobo?'<p class="small muted">Delivery '+money(account.deliveryKobo)+'</p>':'')+'</section>'+deliverySplit(account)+
      (open&&sheet.simulated?'<section class="order-card"><h2>Sandbox only</h2><p>No real money moves here. Use this to see what happens when the customer pays.</p>'+Button('Simulate payment','customer-order-simulate','quiet')+'</section>':'')+
      '<p class="field-error" data-order-link-error role="alert"></p>',
    actions:open?sheetFooterActions(Button('Copy details','customer-order-copy','quiet')+Button('Share','customer-order-share','primary','Share2')):''};
}

export function customerOrderSheet(sheet,ui){
  return {method:methodStep,customer:customerStep,review:reviewStep,account:accountStep}[sheet.step](sheet,ui);
}

export function orderAccountCard(account,{Button}){
  const open=account.state==='awaiting';
  return `<section class="order-card"><div class="order-links-card-heading"><h2>${esc(orderedItems(account.lines))}</h2>
    <span class="order-state" ${account.state==='paid'?'data-status="payment"':''}>${orderAccountLabels[account.state]}</span></div>
    <p>${esc(account.customer.name)} · ${money(account.totalKobo)}</p><p>Account number ${esc(account.number)} · ${esc(account.bank)}</p>
    <p>${account.state==='paid'?'Paid '+esc(when(account.paid)):open?'Expires '+esc(when(account.expires)):'Created '+esc(when(account.created))}</p>
    <div class="period-choices">${open?Button('View account number','customer-order-open:'+account.id,'quiet')+Button('Cancel order','customer-order-cancel:'+account.id,'quiet'):
      account.state==='paid'?Button('View order','customer-order-view:'+account.orderId,'quiet'):Button('View details','customer-order-open:'+account.id,'quiet')}</div></section>`;
}
