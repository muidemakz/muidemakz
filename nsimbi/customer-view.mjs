import {escapeHTML as esc,emptyState,pageHeader} from './ui-components.mjs';
import {offerArt} from './commerce-view.mjs';
import {offerById} from './shop-pricing.mjs';
import {orderTime} from './order-view.mjs';

const name=customer=>customer.name||'Guest customer';
const avatar=(customer,Icon)=>'<span class="customer-avatar" aria-hidden="true">'+(customer.name?esc(customer.name.split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase()):Icon('User'))+'</span>';

export function customerResults(customers,status,{query,location},{Icon,Button}){
 const search=query.trim().toLowerCase();
 const matching=customers.filter(customer=>(!location||customer.locations.includes(location))&&
  (!search||[name(customer),...customer.locations].join(' ').toLowerCase().includes(search)));
 if(status==='loading')return '<p role="status">Loading customers…</p>';
 if(status==='error')return emptyState({icon:'CircleAlert',title:'Customers could not load',detail:'Try again to refresh your customer list.',action:Button('Try again','customers-retry','quiet')},{Icon});
 if(!matching.length)return emptyState({icon:'User',title:customers.length?'No matching customers':'No customers yet',detail:customers.length?'Try another name or location.':'Customers appear here after their first order is completed.'},{Icon});
 return '<div class="order-card">'+matching.map(customer=>'<button type="button" class="customer-row" data-action="customer-detail:'+esc(customer.id)+'">'+avatar(customer,Icon)+'<span><strong>'+esc(name(customer))+'</strong><small>'+esc(customer.locations.at(-1)||'Location unavailable')+' · '+customer.orders+' '+(customer.orders===1?'order':'orders')+'</small></span>'+Icon('ChevronRight')+'</button>').join('')+'</div>';
}

export function customerList(customers,status,filters,ui){
 const locations=[...new Set(customers.flatMap(customer=>customer.locations))].sort();
 return '<div class="customer-filters"><label class="form-field">Search customers<input id="customer-search" type="search" value="'+esc(filters.query)+'" placeholder="Name or location"></label><label class="form-field">Location<select id="customer-location"><option value="">All locations</option>'+locations.map(location=>'<option '+(filters.location===location?'selected':'')+'>'+esc(location)+'</option>').join('')+'</select></label></div><div id="customer-results">'+customerResults(customers,status,filters,ui)+'</div>';
}

export function customerDetail(customer,status,{Icon,IB,Fact}){
 return '<section class="commerce-page commerce-item-page">'+pageHeader({title:'Customer details',back:'customer-back',backLabel:'Back to customers',className:'commerce-heading'},{IB})+'<div class="commerce-item-scroll customer-detail">'+
  (!customer?(status==='loading'?'<p role="status">Loading customer…</p>':emptyState({icon:'User',title:'Customer unavailable',detail:'Return to Customers and try again.'},{Icon})):
  '<section class="order-card customer-detail-hero">'+avatar(customer,Icon)+'<h2>'+esc(name(customer))+'</h2>'+(customer.locations.length?'<p>'+esc(customer.locations.join(' · '))+'</p>':'')+'</section>'+
  '<section class="order-card"><h2>Purchase activity</h2><dl>'+Fact('Completed orders',customer.orders)+Fact('Items bought',customer.units)+Fact('Last order',orderTime(customer.lastOrder))+'</dl></section>'+
  '<section class="order-card"><h2>Products bought</h2>'+customer.products.map(product=>'<div class="customer-row"><span class="customer-product-image">'+offerArt(offerById(product.id)||{id:product.id,version:true},40)+'</span><span><strong>'+esc(product.title)+'</strong><small>'+product.units+' bought</small></span></div>').join('')+'</section>')+'</div></section>';
}
