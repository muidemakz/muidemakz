import {offerArt} from './commerce-view.mjs';
import {currency} from './shop-pricing.mjs';
import {commerceFilter,commerceSearch,emptyState,escapeHTML as esc,optionRows,quantityStepper,secondaryOptions,sheetFooterActions} from './ui-components.mjs';
import {guidedSheetIntro} from './onboarding-view.mjs';
import {customerOrderSheet,orderAccountCard,orderAccountLabels} from './customer-order-view.mjs';

export function orderLinkInventory(shop){
  const listed=new Set(shop.items);
  return shop.offers.filter(item=>listed.has(item.id)).map(item=>({
    ...item,kind:item.kind==='digital'?'digital':'physical',priceKobo:shop.prices?.[item.id]??item.price*100,
    maximum:Math.min(99,item.stock??99),promoted:shop.promotedProduct===item.id
  }));
}

export function buyerOrderLink(shopLink,selected,trackedId){
  const url=new URL(shopLink);
  url.searchParams.delete('build');
  url.searchParams.set('chat','1');
  if(trackedId){url.searchParams.set('link',trackedId);url.searchParams.delete('items');}
  else url.searchParams.set('items',JSON.stringify([...selected]));
  return url.href;
}

export function orderLinkRows({items,query,category,selected},Icon){
  const match=query.trim().toLowerCase();
  const visible=items.filter(item=>(!category||category===item.category)&&
    (!match||[item.title,item.category,item.variant].join(' ').toLowerCase().includes(match)));
  return visible.length?visible.map(item=>{
    const id=esc(item.id);
    const quantity=selected.get(item.id);
    return `<div class="order-link-product">
      <label class="selection-option order-link-check">
        ${offerArt(item,44)}<span><strong>${esc(item.title)}</strong><small>${currency(item.priceKobo/100)}${item.promoted?' · Smart Earn offer':''}${item.maximum===0?' · Sold out':''}</small></span>
        <input type="checkbox" data-order-link-item="${id}" ${quantity?'checked':''} ${item.maximum===0?'disabled':''}><span class="choice-control" aria-hidden="true">${Icon('Check')}</span>
      </label>
      ${quantity?`<div class="order-link-quantity">${quantityStepper({title:item.title,quantity,minus:'order-link-minus:'+item.id,plus:'order-link-plus:'+item.id,maximum:item.maximum})}</div>`:''}
    </div>`;
  }).join(''):'<p>No products match. Try a different search or category.</p>';
}

export function orderLinkTotal({items,selected}){
  let units=0,total=0,delivery=false;
  for(const item of items){
    const quantity=selected.get(item.id)||0;
    units+=quantity;
    total+=quantity*item.priceKobo;
    if(quantity&&item.kind==='physical')delivery=true;
  }
  return units+' '+(units===1?'item':'items')+' · '+currency(total/100)+(delivery?' + delivery':'');
}
// What the seller keeps, shown only to them. It is worked out on the server (order-accounts.mjs).
export const orderEarnings=kobo=>Number.isFinite(kobo)?'You earn '+currency(kobo/100)+' after Aksistant’s fee':'';
export const orderLinkFooter=sheet=>orderLinkTotal(sheet)+(sheet.selected.size&&orderEarnings(sheet.earnKobo)?'<br><strong>'+orderEarnings(sheet.earnKobo)+'</strong>':'');

export function linkShareSheet(url,{Icon,Button},{order=false}={}){
  const campaign=!order&&new URL(url,location.href).searchParams.get('type')==='campaign';
  const title=order?'Share order link':campaign?'Share campaign':'Share shop';
  const rows=order?[
    ['ShoppingBag','Buyers review the cart','The buyer opens Aksistant chat, adds their details and sees the total with delivery before paying.'],
    ['Clock','Available for 24 hours','The link closes once it is paid, expires, or you deactivate it.']
  ]:[
    campaign?['TrendingUp','Share the offer','Buyers can open the product and shop at the offer price while your campaign runs.']:['ShoppingBag','Browse your storefront','Customers can explore your products and build their own cart.']
  ];
  return {title,inlineTitle:true,
    body:guidedSheetIntro({title,description:order?'Send a prepared cart to your buyer.':'',icon:'Share2',heading:order?'How the link works':'',rows},Icon)+
      `<label class="form-field">${order?'Order':campaign?'Campaign':'Shop'} link<input type="url" ${order?'data-created-order-link':'data-shop-share-link'} readonly value="${esc(url)}"></label>
      <p class="small muted link-share-result" data-order-link-status role="status"></p>${order?'':`<a class="entry-text-action link-share-visit" href="${esc(url)}" target="_blank" rel="noopener">${campaign?'View offer':'Visit shop'}</a>`}`,
    actions:sheetFooterActions(Button('Copy link',order?'order-link-copy':'earn-copy','quiet')+Button('Share link',order?'order-link-share':'shop-link-share','primary','Share2'))};
}

export function orderLinkSheet(sheet,{Icon,Button,IB}){
  if(sheet.step)return customerOrderSheet(sheet,{Icon,Button,IB});
  // The pop-up closes with its own close button, so there is no Back; only the category list has one.
  const title=sheet.editing?'Edit order link':'Create order';
  if(sheet.error)return {title,body:'<p role="alert">Could not load your published products. Try again.</p>',actions:Button('Try again','order-link-load','primary')};
  if(!sheet.items)return {title,body:'<p role="status">Loading products…</p>',actions:''};
  if(sheet.url)return linkShareSheet(sheet.url,{Icon,Button},{order:true});
  // Nothing published, or everything sold out: say so plainly instead of an empty list.
  const inStock=sheet.items.some(item=>item.maximum>0);
  if(!inStock)return {title,body:emptyState({icon:'ShoppingBag',title:sheet.items.length?'Everything is out of stock':'Nothing in stock yet',
    detail:sheet.items.length?'Restock a product in your inventory to add it to an order.':'Publish products in your shop first. They appear here once they’re in the Catalogue.'},{Icon}),actions:''};
  const categories=[...new Set(sheet.items.map(item=>item.category).filter(Boolean))].sort();
  if(sheet.choosingCategory)return {title:'Choose a category',body:optionRows([['','All categories'],...categories.map(category=>[category,category])],sheet.category,'order-link-category',{Icon}),actions:Button('Back','order-link-category-back','quiet')};
  return {
    title,
    body:sheet.items.length?(sheet.editing?'<p>Update the products and quantities. The buyer will use the same link.</p>':'<p>Choose what the customer is buying.</p>')+
      `<div class="order-search-source order-link-filters">${commerceSearch('order-link',sheet.query,'Search products',Icon)}
      ${commerceFilter(sheet.category||'Category','Filter products by category','order-link-categories',Icon)}</div>
      <div data-order-link-rows>${orderLinkRows(sheet,Icon)}</div><p data-order-link-error role="alert"></p>`:'<p>Publish products in My Shop before creating an order.</p>',
    actions:sheetFooterActions(sheet.order?Button('Continue','customer-order-step:method','primary','',!sheet.selected.size):Button(sheet.editing?(sheet.creating?'Saving order link…':'Save order link'):(sheet.creating?'Creating link…':'Create link'),'order-link-create','primary','',sheet.creating||!sheet.selected.size),
      `<p class="small muted sheet-footer-note" data-order-link-total role="status">${orderLinkFooter(sheet)}</p>`)
  };
}

const productWords=text=>text.toLowerCase().match(/[\p{L}\d]+/gu)?.map(word=>word.replace(/s$/, ''))||[];
const smallNumbers=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function spokenQuantity(words,index){
  if(/^\d+$/.test(words[index]))return {value:Number(words[index]),length:1};
  const single=smallNumbers.indexOf(words[index]);
  if(single>=0)return {value:single,length:1};
  const ten=tens.indexOf(words[index]);
  if(ten>=2){
    const units=smallNumbers.indexOf(words[index+1]);
    return units>0&&units<10?{value:ten*10+units,length:2}:{value:ten*10,length:1};
  }
  return {value:1,length:0};
}
export function matchOrderLinkItems(query,items){
  const words=productWords(query);
  const selected=new Map(), unavailable=[];
  for(let index=0;index<words.length;index++){
    const {value:quantity,length}=spokenQuantity(words,index);
    const start=index+length;
    const matches=items.filter(({title})=>{
      const name=productWords(title.split(' · ')[0]);
      return name.length&&name.every((word,offset)=>word===words[start+offset]);
    });
    if(matches.length===1){
      const item=matches[0];
      const previous=selected.get(item.id)||0;
      if(quantity>0&&quantity+previous<=item.maximum)selected.set(item.id,quantity+previous);
      else unavailable.push(item.title);
      index=start+productWords(item.title.split(' · ')[0]).length-1;
    }else if(length&&words[start]){
      const next=words.indexOf('and',start);
      unavailable.push(words.slice(start,next===-1?undefined:next).join(' '));
      index=start-1;
    }
  }
  return {selected,unavailable};
}

export const orderLinkStatus=link=>link.state==='expired'?'Expired':link.state==='deactivated'?'Deactivated':link.paid?'Paid':link.checkout?'Checkout started':link.views?'Viewed':'Active';

export function orderLinkChatStatus(link){
  if(!link)return {label:'Link status',value:'Status unavailable',detail:'Refresh to check for buyer activity.',tone:'muted',icon:'CircleHelp'};
  const state=link.state;
  const [tone,icon]=state==='paid'?['success','CircleCheck']:
    state==='expired'?['muted','Clock']:
    state==='deactivated'?['muted','Lock']:
    link.checkout?['warning','Clock']:
    link.views?['default','Eye']:['default','Activity'];
  const views=link.views||0;
  return {label:'Link status',value:orderLinkStatus(link),detail:views+' buyer '+(views===1?'view':'views'),tone,icon};
}

export function orderLinkReview(items,selected){
  return `<ul class="chat-order-link-items">${items.filter(item=>selected.has(item.id)).map(item=>
    `<li><span>${selected.get(item.id)} × ${esc(item.title)}</span><strong>${currency(item.priceKobo*selected.get(item.id)/100)}</strong></li>`).join('')}</ul><p class="small muted">${orderLinkTotal({items,selected})}</p>`;
}

const accountStatuses={active:['awaiting'],archived:['cancelled','late','refunded']};
export const orderLinkStatuses=(tab,accounts=false)=>[['','All statuses'],...[...(tab==='active'?['Active','Viewed','Checkout started']:['Paid','Expired','Deactivated']),...(accounts?accountStatuses[tab].map(state=>orderAccountLabels[state]):[])].map(status=>[status,status])];

export function savedOrderLinksView(result,tab,{Button,Icon,query='',status='',accounts=null}){
  // Where account numbers are available, a reseller's orders waiting for payment sit beside their links.
  const create=Button('Create order','order-links-new','primary','Plus');
  const header=secondaryOptions([['active','Active'],['archived','Archived']],tab,'order-links-tab','Created orders')+
    '<div class="order-search-source order-links-actions">'+commerceSearch('order-links',query,'Search created orders',Icon)+
    commerceFilter(status||'Status',status?'Filter by status, '+status:'Filter by status','order-links-filter',Icon)+'</div>';
  const footer=`</div><div class="shop-catalogue-action">${create}</div>`;
  const start=header+'<div id="order-links-results" aria-live="polite">';
  if(result==='loading')return start+'<p role="status">Loading created orders…</p>'+footer;
  if(!Array.isArray(result))return start+'<p role="alert">Could not load created orders.</p>'+footer;
  const term=query.trim().toLowerCase();
  const links=result.filter(link=>(tab==='active')===(link.state==='active')&&
    (!status||orderLinkStatus(link)===status)&&
    (!term||[link.id,...link.titles].some(value=>value.toLowerCase().includes(term))));
  const orders=(accounts?.accounts||[]).filter(account=>(tab==='active')===(account.state==='awaiting')&&
    (!status||orderAccountLabels[account.state]===status)&&
    (!term||[account.id,account.number||'',account.customer.name,...account.lines.map(line=>line.title)].some(value=>value.toLowerCase().includes(term))));
  const date=value=>new Date(value).toLocaleString('en-NG',{timeZone:'Africa/Lagos'});
  return start+
    (links.length||orders.length?[...orders,...links].sort((a,b)=>b.created-a.created).map(link=>{
      if(link.customer)return orderAccountCard(link,{Button});
      const path=new URL('./shop.html',location.href);
      path.search=new URLSearchParams({type:link.type,id:link.shop,link:link.id,chat:'1'});
      const status=orderLinkStatus(link);
      return `<section class="order-card"><div class="order-links-card-heading"><h2>${esc(link.titles.map((title,index)=>link.items[index][1]+' × '+title).join(', '))}</h2>
        <span class="order-state" ${link.paid?'data-status="payment"':''}>${status}</span></div><p>Created ${esc(date(link.created))}</p>
        <p>Buyer views ${Number(link.views||0)}</p>${link.checkout?'<p>Checkout started '+esc(date(link.checkout))+'</p>':''}${link.paid?'<p>Paid '+esc(date(link.paid))+'</p>':''}
        ${link.state==='active'?'<p>Expires '+esc(date(link.expires))+'</p><div class="period-choices">'+Button('Edit order link','order-links-edit:'+link.id,'quiet')+Button('Deactivate','order-links-deactivate:'+link.id,'quiet')+Button('Copy link','order-links-copy:'+link.id,'quiet')+Button('Share link','order-links-share:'+link.id,'quiet')+`<a class="button quiet" href="${esc(path.href)}" target="_blank" rel="noopener">Open link</a></div>`:''}</section>`;
    }).join(''):term||status?'<p class="order-links-empty">No created orders match your search or filter.</p>':
      emptyState({icon:'Share2',...(tab==='active'?{title:'No orders waiting',detail:'Links and account numbers you create for customers appear here until they’re paid.'}:{title:'Nothing archived yet',detail:'Paid, expired and cancelled ones appear here.'})},{Icon}))+footer;
}
