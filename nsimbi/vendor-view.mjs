import {categories} from './earn.mjs';
import {deliveryStates,evidenceFor,sellerTypes,hasListingChanges} from './vendor-model.mjs';
import {escapeHTML as esc,pageHeader,stepProgress,resultCount} from './ui-components.mjs';

export function vendorEntry(state) {
  if (state.status === 'approved') return ['Manage business','View your verification and inventory'];
  if (state.status === 'correction') return ['Fix seller verification','Review the requested correction'];
  if (state.status === 'pending') return ['Seller verification','Check your application status'];
  if (state.type) return ['Continue seller setup','Pick up where you left off'];
  return ['Sell on Kamso','List and fulfil products as a vendor'];
}

const money = value => Number(value).toLocaleString('en-NG', {style:'currency', currency:'NGN'});
const facts = items => `<dl class="seller-facts">${items.map(([label,value]) =>
  `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;

export function vendorPage(state, stage, errors, {Icon, IB, Button,fromEarn=false,earned=false}) {
  const type = sellerTypes.find(item => item.id === state.type);
  const seller = state.type === 'group' ? state.fields.entity : state.fields.name;
  let formFooter='';
  const field = (key, label, data, {mode='text',max=80,placeholder=''}={}) => `<div class="form-field">
    <label for="seller-${key}">${label}</label>
    <input id="seller-${key}" name="${key}" maxlength="${max}" inputmode="${mode}" value="${esc(data[key])}" placeholder="${placeholder}" autocomplete="off" aria-invalid="${!!errors[key]}" ${errors[key]?`aria-describedby="seller-error-${key}"`:''}>
    ${errors[key]?`<small id="seller-error-${key}" class="seller-error">${esc(errors[key])}</small>`:''}</div>`;
  const choices = (name, items, selected) => `<div class="profile-group seller-choices">${items.map(item => `<label class="profile-row">
    <input type="radio" name="${name}" value="${item.id}" ${item.id===selected?'checked':''} required>
    <span class="profile-row-copy"><strong>${item.label}</strong><small>${item.detail}</small></span>
  </label>`).join('')}</div>`;
  const form = (name, content, label) => {
    const id='vendor-form-'+name;
    formFooter=`<footer class="floating-action-bar"><div class="action-bar-buttons"><button class="button primary" type="submit" form="${id}"><span>${label}</span>${Icon('ArrowRight')}</button></div></footer>`;
    return `<form id="${id}" class="seller-form" data-vendor-form="${name}">${content}</form>`;
  };
  const notice = (text, icon='Info') => `<div class="profile-notice seller-notice">${Icon(icon)}<p>${esc(text)}</p></div>`;
  const card = (heading, content, icon) => `<section class="tier-card seller-card"><h2>${icon?Icon(icon):''}${heading}</h2>${content}</section>`;
  const photo = (listing,alt='') => listing.photo
    ? `<img src="${esc(listing.photo)}" alt="${esc(alt)}">`
    : `<span aria-hidden="true">${Icon('Image')}</span>`;
  let title, back = 'profile-overview', body;
  const saved=!!state.listingId&&!hasListingChanges(state);
  if (stage === 'type') {
    title = 'Sell on Kamso';
    body = `<p class="profile-lead">Choose who will sell the products and receive payouts.</p>` +
      form('type',choices('type',sellerTypes,state.type),'Continue');
  } else if (stage === 'details') {
    title = state.type === 'group' ? 'Company details' : 'Seller details';
    back = 'vendor-type';
    body = form('details',`<p class="profile-lead">${state.type === 'group' ? 'Start with the parent and the first company that will receive money from sales.' : esc(type.label)}</p>
      ${notice('Use sample details for this preview. Your draft stays in this browser.')}
      ${field('name',state.type==='group'?'Parent company legal name':'Legal name',state.fields)}
      ${state.type==='group'?field('entity','Selling company legal name',state.fields):''}
      <div class="form-field"><label for="seller-category">First product category</label><select id="seller-category" name="category" aria-invalid="${!!errors.category}" ${errors.category?'aria-describedby="seller-error-category"':''}>
      <option value="">Choose a category</option>${categories.map(category=>`<option ${state.fields.category===category?'selected':''}>${category}</option>`).join('')}
      </select>${errors.category?`<small id="seller-error-category" class="seller-error">${esc(errors.category)}</small>`:''}</div>`,'Review requirements');
  } else if (stage === 'evidence') {
    title = 'Verification requirements';
    back = state.status === 'correction' ? 'vendor-workspace' : 'vendor-details';
    const evidence = `<ul class="seller-evidence">${evidenceFor(state.type).map(item=>`<li>${Icon('FileText')}<span>${esc(item)}</span></li>`).join('')}</ul>`;
    body = `<div class="seller-verification-intro"><span aria-hidden="true">${Icon('ShieldCheck')}</span><p>Review the checks for ${esc(seller)} before submitting your application.</p></div>` +
      card('What you’ll need',evidence) +
      form('evidence',`<fieldset><legend>Try a sample review</legend><p class="profile-lead">Use a sample to see the review experience. Document uploads will use the verification partner.</p>
      ${choices('sample',[{id:'match',label:'Matching details',detail:'See how approval works.'},{id:'mismatch',label:'Name mismatch',detail:'See how to correct an application.'}], state.status==='correction'?'':state.sample)}</fieldset>`,'Submit sample');
  } else if (stage === 'listing') {
    title = 'Physical listing';
    back = 'vendor-workspace';
    body = form('listing',`<div class="seller-photo-field"><div class="seller-photo-thumb">${photo(state.listing,'Selected product photo')}</div>
      <div class="seller-photo-controls"><strong>Product photo</strong><small>JPEG, PNG or WebP</small>
      <div class="seller-photo-actions"><label class="seller-photo-picker"><input id="seller-photo" type="file" accept="image/jpeg,image/png,image/webp"><span>${state.listing.photo?'Replace photo':'Add photo'}</span></label>
      ${state.listing.photo?`<button class="icon-button" type="button" aria-label="Remove photo" data-action="vendor-remove-photo">${Icon('X')}</button>`:''}</div></div></div>
      <p class="seller-error" id="seller-photo-error" role="alert">${esc(errors.photo)}</p>
      ${field('title','Product name',state.listing,{max:100,placeholder:'Vacuum flask'})}
      ${field('variant','Exact variant',state.listing,{placeholder:'500 ml, black'})}
      ${field('price','Supply price (₦)',state.listing,{mode:'decimal',max:12,placeholder:'5000.00'})}
      ${field('stock','Units in stock',state.listing,{mode:'numeric',max:6,placeholder:'12'})}
      <div class="form-field"><label for="seller-deliveryState">Delivery state</label><select id="seller-deliveryState" name="deliveryState" aria-invalid="${!!errors.deliveryState}" ${errors.deliveryState?'aria-describedby="seller-deliveryState-error"':''}>
      <option value="">Choose a state or FCT</option>${deliveryStates.map(name=>`<option value="${name}" ${state.listing.deliveryState===name?'selected':''}>${name}</option>`).join('')}
      </select>${errors.deliveryState?`<small class="seller-error" id="seller-deliveryState-error">${esc(errors.deliveryState)}</small>`:''}</div>
      ${field('coverage','Delivery area',state.listing,{placeholder:'Lagos Mainland'})}
      ${field('delivery','Delivery fee (₦)',state.listing,{mode:'decimal',max:12,placeholder:'1500.00'})}
      <section class="seller-profit">
        <label class="seller-profit-toggle"><span><strong>Profit sharing</strong><small>Let resellers run Smart Earn campaigns for this product.</small></span>
          <input type="checkbox" name="profitSharing" value="on" ${state.listing.profitSharing==='on'?'checked':''}></label>
        <div class="seller-profit-fields" ${state.listing.profitSharing==='on'?'':'hidden'}>
          ${field('sharedMargin','Profit to share per unit (₦)',state.listing,{mode:'decimal',max:12,placeholder:'2500'})}
          ${field('basePercent','Reseller’s starting share (%)',state.listing,{mode:'numeric',max:3,placeholder:'20'})}
          <p class="seller-profit-note">Optional. Increase the share after a campaign sells a set number of units.</p>
          ${field('threshold','Units at the starting share',state.listing,{mode:'numeric',max:6,placeholder:'100'})}
          ${field('upperPercent','Reseller’s share on later units (%)',state.listing,{mode:'numeric',max:3,placeholder:'25'})}
        </div>
      </section>
      `, 'Preview listing');
  } else if (stage === 'preview') {
    title = 'Listing preview';
    back = 'vendor-listing';
    const listing = state.listing;
    body = `<div class="seller-preview-photo${listing.photo?'':' empty-photo'}">${photo(listing,listing.title)}${listing.photo?'':'<span>No product photo</span>'}</div>` +
      card(esc(listing.title), `<p>${esc(listing.variant)}</p>` + facts([
      ['Seller',seller],['Supply price',money(listing.price)],['Availability',Number(listing.stock) ? listing.stock + ' in stock' : 'Sold out'],
      ['Delivery state',listing.deliveryState],['Delivery area',listing.coverage],['Delivery fee',money(listing.delivery)]
    ])) + card('Smart Earn',listing.profitSharing==='on'?facts([
      ['Profit shared per unit',money(listing.sharedMargin)],
      ['Reseller’s starting share',listing.basePercent+'%'],
      ...(listing.threshold?[['Units at the starting share',listing.threshold],['Share on later units',listing.upperPercent+'%']]:[])
    ]):'<p>Profit sharing is off.</p>') + notice(saved?'Saved in your local inventory.':'Save to add these details to your local inventory.');
  } else {
    title = 'Manage business';
    const verification = {
      pending:['Review pending','Your sample application is ready for review.','Clock','Check sample review','vendor-review'],
      correction:['Correction needed','The sample payout account name differs from the seller’s legal name. Retry with matching evidence.','CircleAlert','Replace sample evidence','vendor-evidence'],
      approved:['Verification complete','Your sample verification was approved.','CircleCheck']
    }[state.status];
    const hasDraft=hasListingChanges(state);
    const listings=state.listings.map(item=>`<li><button type="button" class="saved-listing" data-action="vendor-view-listing:${esc(item.id)}" ${hasDraft?'disabled':''}>
      <span class="seller-photo-thumb">${photo(item)}</span><span class="saved-listing-copy"><strong>${esc(item.title)}</strong>
      <small>${esc(item.deliveryState)} · ${Number(item.stock)?esc(item.stock)+' in stock':'Sold out'}</small></span>
      <span class="saved-listing-price">${money(item.price)}</span>${Icon('ChevronRight')}</button></li>`).join('');
    const nextAction=verification[3]?Button(verification[3],verification[4],'quiet','ArrowRight'):
      fromEarn&&!earned?Button('Continue to agreement','earn-return','primary','ArrowRight'):'';
    const listingAction=Button(hasDraft?'Continue draft':'Add listing',hasDraft?'vendor-listing':'vendor-new-listing','primary',hasDraft?'ArrowRight':'Plus');
    body = `<section class="seller-business-card"><div class="seller-identity">
      <span class="profile-row-icon">${Icon('ShoppingBag')}</span><div><h2>${esc(seller)}</h2><p>${esc(type.label)}</p></div>
      </div><div class="seller-business-status" data-status="${state.status}">${Icon(verification[2])}<span>${verification[0]}</span></div>
      ${nextAction?`<div class="seller-business-next"><p>${verification[1]}</p>${nextAction}</div>`:''}
      ${state.status==='approved'?`<div class="seller-business-next seller-order-links"><p>Try fulfilment with orders placed through your preview shop link.</p>
      <div>${Button('View orders','vendor-order-list','quiet')}${Button('Share preview shop','vendor-preview-link','quiet')}</div></div>`:''}</section>
      <section class="seller-inventory"><header><div><h2>Inventory</h2>${listings?`<p>${resultCount(state.listings.length,'listing')}</p>`:''}</div>
      ${listings?listingAction:''}</header>
      ${hasDraft&&listings?'<p class="seller-inventory-hint">Finish your draft to open another listing.</p>':''}
      ${listings?`<ul>${listings}</ul>`:`<div class="seller-empty-inventory"><span class="profile-row-icon">${Icon('Image')}</span>
      <h3>${hasDraft?'Listing in progress':'No listings yet'}</h3><p>${hasDraft?'Pick up where you left off.':'Add a product with a photo, stock and delivery details.'}</p>${listingAction}</div>`}
      </section>`;
  }
  const setupStep=['type','details','evidence'].indexOf(stage)+1;
  const progress=setupStep?stepProgress(setupStep,['Business type','Details','Evidence']):
    (stage==='listing'||(stage==='preview'&&!saved))?stepProgress(stage==='listing'?1:2,['Listing details','Review and save']):'';
  return `<section class="profile-layout seller-layout">${pageHeader({title,back,backLabel:back==='profile-overview'&&!fromEarn?'Back to profile':'Back',right:stage==='workspace'&&fromEarn?IB('Switch role','earn-role-picker','Users'):'',className:'profile-page-title'},{IB})}
    ${progress?`<div class="seller-progress-rail">${progress}</div>`:''}
    <div class="profile-page seller-page">${body}</div>${stage==='preview'?'<footer class="floating-action-bar"><div class="action-bar-buttons">'+Button('Edit','vendor-listing',saved?'primary':'quiet')+(saved?'':Button('Save listing','vendor-save'))+'</div></footer>':formFooter}</section>`;
}
