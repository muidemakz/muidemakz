import {evidenceRows,vendorEvidenceDraft} from './verification-evidence.mjs';
import {deliveryStates,evidenceFor,sellerTypes,hasListingChanges,hasHigherShare,listingSent,listingPending,listingReviewNote,listingChecks} from './vendor-model.mjs';
import {areaChecklist,splitAreas} from './vendor-delivery-view.mjs';
import {categoryLabel,FEE_RATES,feeKobo} from './shop-pricing.mjs';
import {standIn} from './stand-ins.mjs';
// What the vendor keeps per unit after Aksistant's fee. Delivery fees are never charged.
export function vendorFeeNote(price){
  const kobo=Math.round(Number(String(price??'').replace(/[,\s₦]/g,''))*100);
  if(!Number.isSafeInteger(kobo)||kobo<=0)return 'Aksistant’s fee is '+FEE_RATES.vendorPercent+'% of each sale, never on delivery. No sale, no fee.';
  const fee=feeKobo(kobo,FEE_RATES.vendorPercent),naira=k=>(k/100).toLocaleString('en-NG',{style:'currency',currency:'NGN'});
  return 'Aksistant fee ('+FEE_RATES.vendorPercent+'%): '+naira(fee)+' per unit. You receive '+naira(kobo-fee)+'. Never charged on delivery.';
}
const feeNote=data=>'<p class="small muted" data-vendor-fee aria-live="polite">'+vendorFeeNote(data.price)+'</p>';
import {escapeHTML as esc,pageHeader,stepProgress,vendorEnrollmentSteps} from './ui-components.mjs';

export function vendorEntry(state) {
  if (state.status === 'approved') return ['Manage business','View your verification and inventory'];
  if (state.status === 'correction') return ['Fix seller verification','Review the requested correction'];
  if (state.status === 'pending') return ['Seller verification','Check your application status'];
  if (state.type) return ['Continue seller setup','Pick up where you left off'];
  return ['Sell on Aksistant','List and fulfil products as a vendor'];
}

const money = value => Number(value).toLocaleString('en-NG', {style:'currency', currency:'NGN'});
const facts = items => `<dl class="seller-facts">${items.map(([label,value]) =>
  `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;

export function vendorPage(state, stage, errors, {Icon, IB, Button,fromEarn=false,earned=false,verifiedName='',previewBack='vendor-workspace'}) {
  const type = sellerTypes.find(item => item.id === state.type);
  const seller = state.type === 'group' ? state.fields.entity : state.fields.name;
  let formFooter='';
  const field = (key, label, data, {mode='text',max=80,placeholder=''}={}) => `<div class="form-field">
    <label for="seller-${key}">${label}</label>
    <input id="seller-${key}" name="${key}" maxlength="${max}" inputmode="${mode}" value="${esc(data[key])}" placeholder="${placeholder}" autocomplete="off" aria-invalid="${!!errors[key]}" ${errors[key]?`aria-describedby="seller-error-${key}"`:''}>
    ${errors[key]?`<small id="seller-error-${key}" class="seller-error">${esc(errors[key])}</small>`:''}</div>`;
  const photoField=listing=>`<div class="seller-photo-field"><div class="seller-photo-thumb">${photo(listing,'Selected product photo',72)}</div>
      <div class="seller-photo-controls"><strong>Product photo</strong><small>JPEG, PNG or WebP, up to 15 MB. We resize it for you.</small>
      <div class="seller-photo-actions"><label class="seller-photo-picker"><input id="seller-photo" type="file" accept="image/jpeg,image/png,image/webp"><span>${listing.photo?'Replace photo':'Add photo'}</span></label>
      ${listing.photo?`<button class="icon-button" type="button" aria-label="Remove photo" data-action="vendor-remove-photo">${Icon('X')}</button>`:''}</div></div></div>
      <p class="seller-error" id="seller-photo-error" role="alert">${esc(errors.photo)}</p>`;
  const choices = (name, items, selected) => `<div class="profile-group seller-choices">${items.map(item => `<label class="profile-row">
    <input type="radio" name="${name}" value="${item.id}" ${item.id===selected?'checked':''} required>
    <span class="profile-row-copy"><strong>${item.label}</strong><small>${item.detail}</small></span><span class="choice-control" aria-hidden="true">${Icon('CircleCheck')}</span>
  </label>`).join('')}</div>`;
  const form = (name, content, label, disabled=false) => {
    const id='vendor-form-'+name;
    formFooter=`<footer class="floating-action-bar"><div class="action-bar-buttons"><button class="button primary" type="submit" form="${id}" ${disabled?'disabled':''}><span>${label}</span>${Icon('ArrowRight')}</button></div></footer>`;
    return `<form id="${id}" class="seller-form" data-vendor-form="${name}">${content}</form>`;
  };
  const notice = (text, icon='Info') => `<div class="profile-notice seller-notice">${Icon(icon)}<p>${esc(text)}</p></div>`;
  const card = (heading, content, icon) => `<section class="tier-card seller-card"><h2>${icon?Icon(icon):''}${heading}</h2>${content}</section>`;
  const photo = (listing,alt='',size=640) => listing.photo
    ? `<img src="${esc(listing.photo)}" alt="${esc(alt)}">`
    : standIn(listing,size);
  const profitFields=listing=>`      <section class="seller-profit">
        <label class="seller-profit-toggle"><span><strong>Profit sharing</strong><small>Let resellers run Smart Earn campaigns for this product.</small></span>
          <input type="checkbox" name="profitSharing" role="switch" value="on" ${listing.profitSharing==='on'?'checked':''}></label>
        <div class="seller-profit-fields" ${listing.profitSharing==='on'?'':'hidden'}>
          <p class="small muted">Resellers can promote this item at your supply price for seven days. You share a portion of the profit you set on each campaign sale, and regular sales keep their usual terms.</p>
          ${field('sharedMargin','Profit to share per unit (₦)',listing,{mode:'decimal',max:12,placeholder:'2500'})}
          ${field('basePercent','Reseller’s starting share (%)',listing,{mode:'numeric',max:3,placeholder:'20'})}<p class="small muted" data-profit-breakdown aria-live="polite"></p>
          <label class="seller-profit-toggle seller-higher-share"><span><strong>Increase share after a sales threshold</strong><small>Set a higher share for later units.</small></span><input type="checkbox" name="higherShare" role="switch" aria-controls="seller-higher-share-fields" ${hasHigherShare(listing)?'checked':''}></label>
          <fieldset id="seller-higher-share-fields" ${hasHigherShare(listing)?'':'hidden disabled'}>
          ${field('threshold','Units at the starting share',listing,{mode:'numeric',max:6,placeholder:'100'})}
          ${field('upperPercent','Reseller’s share on later units (%)',listing,{mode:'numeric',max:3,placeholder:'25'})}</fieldset>
        </div>
      </section>
`;
  const categoryField=listing=>'<div class="form-field"><label for="seller-category">Category</label><input type="hidden" name="category" value="'+esc(listing.category||'')+'"><button type="button" id="seller-category" class="select-trigger seller-format-field" data-action="vendor-category" aria-haspopup="dialog" aria-invalid="'+!!errors.category+'"><span>'+esc(listing.category||'Choose a category')+'</span>'+Icon('ChevronDown')+'</button>'+(errors.category?'<small class="seller-error" id="seller-error-category">'+esc(errors.category)+'</small>':'')+'</div>'+
    // Shown when the seller picks Other: they name the category in their own words.
    '<div class="form-field seller-category-other"'+(listing.category==='Other'?'':' hidden')+'><label for="seller-categoryOther">Category name</label>'+
    '<input id="seller-categoryOther" name="categoryOther" maxlength="32" value="'+esc(listing.categoryOther||'')+'" placeholder="Gift hampers" autocomplete="off" aria-invalid="'+!!errors.categoryOther+'"'+(errors.categoryOther?' aria-describedby="seller-error-categoryOther"':'')+'>'+
    (errors.categoryOther?'<small id="seller-error-categoryOther" class="seller-error">'+esc(errors.categoryOther)+'</small>':'')+'</div>';
  let title, back = 'profile-overview', body;
  const editing=Boolean(state.listingId);
  const saved=editing&&!hasListingChanges(state);
  const listingCTA=editing?'Save listing':'Preview listing';
  if (stage === 'type') {
    title = 'Sell on Aksistant';
    body = `<h2 class="seller-section-title">Choose business type</h2><p class="profile-lead">Choose who will sell the products and receive payouts.</p>` +
      form('type',choices('type',sellerTypes,''),'Continue');
  } else if (stage === 'details') {
    title = state.type === 'group' ? 'Company details' : 'Seller details';
    back = 'vendor-type';
    const registered=state.type!=='individual';
    const readName=(id,label,value)=>'<div class="form-field"><label for="seller-'+id+'">'+label+'</label><input id="seller-'+id+'" name="'+id+'" readonly value="'+esc(value)+'"></div>';
    const nameFields=readName('name',registered?(state.type==='group'?'Parent company legal name':'Registered business name'):'Verified legal name',registered?state.fields.name:verifiedName||state.fields.name)+
      (state.type==='group'?readName('entity','Selling company legal name',state.fields.entity):'')+
      (registered?'<p class="profile-lead">The legal name comes from the business record. Use a fictional record in this preview.</p>'+Button('Load sample registration','vendor-sample-registration','quiet','FileText'):'')+
      (errors.name||errors.entity?'<p class="seller-error" role="alert">Load the registration record before continuing.</p>':'');
    body = form('details',`<h2 class="seller-section-title">Business details</h2><p class="profile-lead">${state.type === 'group' ? 'Start with the parent and the first company that will receive money from sales.' : esc(type.label)}</p>
      ${notice('Use sample details for this preview. Your draft stays in this browser.')}
      ${nameFields}
      <div class="form-field"><label for="seller-category">First product category</label><input type="hidden" name="category" value="${esc(state.fields.category)}"><button type="button" id="seller-category" class="select-trigger seller-format-field" data-action="vendor-category" aria-haspopup="dialog" aria-invalid="${!!errors.category}"><span>${esc(state.fields.category||'Choose a category')}</span>${Icon('ChevronDown')}</button>${errors.category?`<small id="seller-error-category" class="seller-error">${esc(errors.category)}</small>`:''}</div>`,'Review requirements');
  } else if (stage === 'evidence') {
    title = 'Verification requirements';
    back = state.status === 'correction' ? 'vendor-workspace' : 'vendor-details';
    const evidence=evidenceRows(evidenceFor(state.type),vendorEvidenceDraft,'vendor',{Icon,escape:esc,state:state.status});
    body = `<div class="seller-verification-intro"><span aria-hidden="true">${Icon('ShieldCheck')}</span><p>Review the checks for ${esc(seller)} before submitting your application.</p></div>` +
      card('What you’ll need',evidence) +
      form('evidence',`<p class="field-error" data-evidence-error role="alert"></p><fieldset><legend>Try a sample review</legend><p class="profile-lead">Use fictional details and sample files. This preview checks attachments locally and simulates the review.</p>
      ${choices('sample',[{id:'match',label:'Matching details',detail:'See how approval works.'},{id:'mismatch',label:'Name mismatch',detail:'See how to correct an application.'}], state.status==='correction'?'':state.sample)}</fieldset>`,'Submit application',!evidenceFor(state.type).every((item,index,items)=>state.status==='correction'&&index<items.length-1||vendorEvidenceDraft.has(item)));
  } else if(stage==='listing'&&state.listing.kind==='digital'){
    const listing=state.listing;
    title=editing?'Edit digital listing':'Digital listing';
    back=editing?'vendor-edit-back':'vendor-new-back';
    body=form('listing',`
      ${photoField(listing)}
      ${field('title','Product name',listing,{max:100,placeholder:'Budget planner'})}
      ${categoryField(listing)}
      <div class="form-field"><label for="seller-variant">Format (optional)</label><button type="button" id="seller-variant" class="select-trigger seller-format-field" data-action="vendor-digital-format" aria-haspopup="dialog" aria-invalid="${Boolean(errors.variant)}"><span class="selected-option-label">${esc(listing.variant||'Use attached file format')}</span>${Icon('ChevronDown')}</button>${errors.variant?`<small class="seller-error">${esc(errors.variant)}</small>`:''}</div>
      ${field('price','Supply price (₦)',listing,{mode:'decimal',max:12,placeholder:'5000.00'})}${feeNote(listing)}
      <div class="form-field"><label for="seller-licence">Licence terms</label><textarea id="seller-licence" name="licence" rows="3" maxlength="600" aria-invalid="${Boolean(errors.licence)}" ${errors.licence?'aria-describedby="seller-error-licence"':''}>${esc(listing.licence)}</textarea>${errors.licence?`<small id="seller-error-licence" class="seller-error">${esc(errors.licence)}</small>`:''}</div>
      ${field('support','Support email',listing,{mode:'email',max:120,placeholder:'support@example.com'})}
      ${field('digitalUrl','Delivery link (optional)',listing,{max:2048,placeholder:'https://…'})}
      <p class="small muted">Add a link or attach a file. If you enter a link, buyers receive it after payment.</p>
      <div class="seller-digital-file"><span class="profile-row-icon">${Icon('FileText')}</span>
      <div><strong>${listing.fileName?esc(listing.fileName):'Product file'}</strong><small>PDF or ZIP, up to 10 MB</small></div>
      <label class="seller-photo-picker"><input id="seller-digital-file" type="file" accept=".pdf,.zip" aria-label="${listing.fileName?'Replace file':'Choose file'}" aria-describedby="seller-digital-status"><span>${listing.fileName?'Replace':'Choose file'}</span></label></div>
      <p class="seller-error" id="seller-digital-status" role="status">${esc(errors.fileName||'')}</p>
      ${profitFields(listing)}
      ${notice('Use a sample file. This draft and file are saved in this browser.')}
    `,listingCTA);
  } else if (stage === 'listing') {
    title=editing?'Edit physical listing':'Physical listing';
    back=editing?'vendor-edit-back':'vendor-new-back';
    body = form('listing',`${photoField(state.listing)}
      ${field('title','Product name',state.listing,{max:100,placeholder:'Vacuum flask'})}
      ${categoryField(state.listing)}
      ${field('variant','Variant (optional)',state.listing,{placeholder:'500 ml, black'})}
      ${field('price','Supply price (₦)',state.listing,{mode:'decimal',max:12,placeholder:'5000.00'})}${feeNote(state.listing)}
      ${field('stock','Units in stock (optional)',state.listing,{mode:'numeric',max:6,placeholder:'12'})}
      <details class="order-card" data-delivery-override ${state.listing.deliveryState||errors.deliveryState||errors.delivery?'open':''}><summary class="seller-delivery-toggle">Extra delivery for this product (optional)<span aria-hidden="true"></span></summary><p class="small muted">Your shop’s delivery locations still apply. Add a place only this product goes to, or a different fee for it here.</p><div class="form-field"><label for="seller-deliveryState">Delivery state</label><select id="seller-deliveryState" name="deliveryState" data-search-title="Choose a state" data-search-noun="states" aria-invalid="${!!errors.deliveryState}" ${errors.deliveryState?'aria-describedby="seller-deliveryState-error"':''}>
      <option value="">Choose a state</option>${deliveryStates.map(name=>`<option value="${name}" ${state.listing.deliveryState===name?'selected':''}>${name}</option>`).join('')}
      </select>${errors.deliveryState?`<small class="seller-error" id="seller-deliveryState-error">${esc(errors.deliveryState)}</small>`:''}</div>
      <input type="hidden" name="coverage" value="${esc(state.listing.coverage||'')}"><div data-listing-areas>${areaChecklist(state.listing.deliveryState,splitAreas(state.listing.coverage),{legend:'Delivery areas (optional)',attribute:'data-listing-area',extras:true})}</div>
      ${field('delivery','Delivery fee (₦)',state.listing,{mode:'decimal',max:12,placeholder:'1500.00'})}
      </details>
      ${profitFields(state.listing)}
      `,listingCTA);
  } else if(stage==='preview'&&state.listing.kind==='digital'){
    title=saved?'Digital listing details':'Digital listing preview';
    back=saved?previewBack:'vendor-listing';
    const listing=state.listing;
    body=(listing.photo?'<div class="seller-preview-photo">'+photo(listing,listing.title)+'</div>':'')+card(esc(listing.title),'<p>'+esc(listing.variant)+'</p>'+facts([...(listing.category?[['Category',categoryLabel(listing)]]:[]),['Supply price',money(listing.price)],['Delivery','File download'],['File',listing.fileName],['Support',listing.support]]), 'FileText')+
      card('Licence terms','<p>'+esc(listing.licence)+'</p>')+
      card('Smart Earn',listing.profitSharing==='on'?facts([['Profit shared per unit',money(listing.sharedMargin)],['Reseller’s starting share',listing.basePercent+'%'],...(hasHigherShare(listing)?[['Units at the starting share',listing.threshold],['Share on later units',listing.upperPercent+'%']]:[])]):'<p>Profit sharing is off.</p>')+
      '<p class="small muted" data-digital-download-status role="status"></p>'+Button('Check file','vendor-digital-download','quiet','Download')+
      notice(saved?(listing.publication?'Published in Catalogue. Updates stay in your draft until published.':listingPending(listing)?'Sent for review. Updates stay in your draft until you send them.':listingChecks.on?'Saved in your inventory. Send it for review to sell it.':'Save the file here, then publish it to the preview catalogue.'): 'Review the file and licence before saving.');
  } else if (stage === 'preview') {
    title=saved?'Physical listing details':'Listing preview';
    back = saved?previewBack:'vendor-listing';
    const listing = state.listing;
    body = `<div class="seller-preview-photo">${photo(listing,listing.title)}${listing.photo?'':Button('Add photo','vendor-listing','quiet','Plus')}</div>` +
      card(esc(listing.title), `<p>${esc(listing.variant)}</p>` + facts([
      ['Seller',seller],...(listing.category?[['Category',categoryLabel(listing)]]:[]),['Supply price',money(listing.price)],['Availability',listing.stock===''?'Stock not tracked':Number(listing.stock)?listing.stock+' in stock':'Sold out'],
      ['Delivery',listing.deliveryState?'Shop settings, plus the extra below':'Shop settings'],
      ...(listing.deliveryState?[['Extra delivery state',listing.deliveryState],...(listing.coverage?[['Extra delivery area',listing.coverage]]:[]),['Extra delivery fee',money(listing.delivery)]]:[])
    ])) + card('Smart Earn',listing.profitSharing==='on'?facts([
      ['Profit shared per unit',money(listing.sharedMargin)],
      ['Reseller’s starting share',listing.basePercent+'%'],
      ...(hasHigherShare(listing)&&listing.threshold?[['Units at the starting share',listing.threshold],['Share on later units',listing.upperPercent+'%']]:[])
    ]):'<p>Profit sharing is off.</p>') + notice(saved?(listing.publication?'Published in Catalogue. Publish again to share your saved updates.':listingPending(listing)?'Sent for review. Updates stay in your draft until you send them.':listingChecks.on?'Saved in your inventory. Send it for review to make it available to resellers.':'Saved in your inventory. Publish to make it available to resellers.'):'Save to add these details to your inventory.');
  } else {
    title = 'Manage business';
    const verification = {
      pending:['Review pending','Your sample application is ready for review.','Clock','Check sample review','vendor-review'],
      correction:['Correction needed','The sample payout account name differs from the seller’s legal name. Retry with matching evidence.','CircleAlert','Replace sample evidence','vendor-evidence'],
      approved:['Verification complete','Your sample verification was approved.','CircleCheck']
    }[state.status];
    const nextAction=verification[3]?Button(verification[3],verification[4],'quiet','ArrowRight'):
      fromEarn&&!earned?Button('Continue to agreement','earn-return','primary','ArrowRight'):'';
    body = `<section class="seller-business-card"><div class="seller-identity">
      <span class="profile-row-icon">${Icon('ShoppingBag')}</span><div><h2>${esc(seller)}</h2><p>${esc(type.label)}</p></div>
      </div><div class="seller-business-status" data-status="${state.status}">${Icon(verification[2])}<span>${verification[0]}</span></div>
      ${nextAction?`<div class="seller-business-next"><p>${verification[1]}</p>${nextAction}</div>`:''}</section>
      ${card('Registration details',facts([
        [state.type==='group'?'Selling company':state.type==='business'?'Registered business name':'Legal name',seller],
        ...(state.type==='group'?[['Parent company',state.fields.name]]:[]),
        ['Business type',type.label],['First product category',state.fields.category],['Verification',verification[0]]
      ]),'Landmark')}
      ${card('Verification checks',evidenceRows(evidenceFor(state.type),vendorEvidenceDraft,'vendor',{Icon,escape:esc,state:state.status==='correction'?'locked':state.status}))}`;
  }
  const published=Boolean(state.listing.publication);
  if(stage==='preview'&&saved&&earned&&published&&state.listing.publication)body+=card('Aksistant fee','<p>'+FEE_RATES.vendorPercent+'% of each sale, taken when your money is released. Use earned credits to lower it, one point per credit, down to '+FEE_RATES.vendorFloorPercent+'% for 7 days.</p>'+Button('Lower fee with credits','vendor-fee-credits:'+state.listing.publication,'quiet','Coins'));
  if(stage==='preview'&&saved&&earned&&published)body+=card('UGC Studio','<p>Use credits to make a flyer or product video with your branding.</p>'+Button('Open UGC Studio','product-studio:vendor:'+state.listingId,'quiet','Sparkles'));
  const reviewNote=stage==='preview'&&saved&&listingReviewNote(state.listing);
  if(reviewNote)body=`<section class="listing-review-note" data-status="${state.listing.review.status}">${Icon(reviewNote.icon)}<div><h2>${esc(reviewNote.title)}</h2><p>${esc(reviewNote.text)}</p>${reviewNote.next?'<p class="small">'+esc(reviewNote.next)+'</p>':''}</div></section>`+body;
  const publicationActions=saved&&earned?Button(published?'Publish update':listingPending(state.listing)?'Send update':listingChecks.on?'Send for review':'Publish listing','vendor-publish-listing','primary'):'';
  const secondaryAction=saved?(published?Button('Unpublish','vendor-withdraw-listing','quiet'):listingSent(state.listing)?Button('Take back','vendor-withdraw-listing','quiet'):Button('Remove','vendor-remove-listing','quiet')):'';
  const setupStep=['type','details','evidence'].indexOf(stage)+1;
  if(stage==='workspace'&&state.status==='approved')body+=Button('Storefront branding','shop-brand:vendor','quiet','ShoppingBag');
  const enrollmentStep=setupStep||(stage==='workspace'&&fromEarn&&!earned?3:0);
  const progress=enrollmentStep?fromEarn?stepProgress(enrollmentStep+2,vendorEnrollmentSteps):stepProgress(enrollmentStep,['Business type','Details','Evidence']):
    (!editing&&(stage==='listing'||stage==='preview'))?stepProgress(stage==='listing'?1:2,['Listing details','Review and save']):'';
  return `<section class="profile-layout seller-layout">${pageHeader({title,back:fromEarn&&!earned&&enrollmentStep&&back==='profile-overview'?'earn-return':back,backLabel:back==='profile-overview'&&!fromEarn?'Back to profile':'Back',progress,className:(setupStep?'verification-steps-header ':'')+'profile-page-title'},{IB})}
    <div class="profile-page seller-page">${body}</div>${stage==='preview'?'<footer class="floating-action-bar"><div class="action-bar-buttons">'+secondaryAction+Button('Edit','vendor-listing',saved&&!publicationActions?'primary':'quiet')+(saved?publicationActions:Button('Save listing','vendor-save'))+'</div></footer>':formFooter}</section>`;
}
