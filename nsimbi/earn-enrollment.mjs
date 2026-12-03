import {escapeHTML as esc,pageHeader,stepProgress,walletTile} from './ui-components.mjs';
import {currency} from './shop-pricing.mjs';
import {earnPeriods} from './earn.mjs';

// The agreement is accepted before verification. Verification is checked at
// live action gates (publishing, campaigns, payouts) rather than at entry.
const termsVersion=2;
export const enrollmentKey='kamso-earn-enrollment';

// Real agreement copy, versioned with the acceptance record. These terms state
// actual obligations; the prototype note only records that this build uses
// sample data and simulated payments, it is not a placeholder for the contract.
const resellerAgreement=[
  '<strong>Role and eligibility.</strong> You confirm you can enter this agreement, are authorised to run the shop, and will keep your account, contact and verification details accurate. You must follow applicable consumer, advertising, data-protection and tax law.',
  '<strong>Shop pricing and listings.</strong> You set your own shop price. You must not misrepresent products, inflate availability, claim product endorsement, or sell items you have no right to resell. Keep titles, variants, photos, prices, stock and delivery information accurate, and update them promptly.',
  '<strong>Kamso catalogue.</strong> You may resell Kamso catalogue items at your shop price above the stated vendor supply price unless stated otherwise. Vendor terms, delivery terms and profit-sharing terms set by the vendor still apply and cannot be overridden.',
  '<strong>Payments, fees and earnings.</strong> Customers pay through Kamso checkout. Your earnings are your shop price minus the recorded vendor supply price and any applicable fees, payouts are released only after the relevant checks and holds clear, and you are responsible for your own taxes. Disclose all costs to customers.',
  '<strong>Customer orders and support.</strong> Sell accurate products, deliver to the ordered recipient, and support customer queries in good faith. Do not use customer data for any other purpose, and do not move customers or payments off Kamso to avoid its protections.',
  '<strong>Returns, refunds and disputes.</strong> Honour your stated return and refund policy. A refund or cancellation can reverse your earnings on that order. Keep order records, use the order case reference for disputes, and cooperate in good faith to resolve them.',
  '<strong>Verification, suspension and termination.</strong> Identity checks are required before live selling and payouts; some actions need completed checks. Kamso may pause, suspend or end your role for fraud, breach, risk, legal requirement, or protecting users.',
  '<strong>Prototype status.</strong> This preview uses sample data and simulated payments; no real money, payout, refund or order occurs here. Production terms will apply in the live product.'
];
const vendorAgreement=[
  '<strong>Role and eligibility.</strong> You confirm you can enter this agreement, are authorised to supply and receive payment for the goods or services, and will keep business, contact and verification details accurate. You must follow applicable consumer, advertising, data-protection and tax law.',
  '<strong>Listing accuracy.</strong> Supply prices, variants, descriptions, images, stock, digital files, licence terms and delivery estimates must be accurate. Do not list counterfeit, illegal, restricted, misleading or unauthorised items, or inflate stock or availability. Keep listings current.',
  '<strong>Catalogue publication.</strong> You can prepare listings after accepting this agreement. A listing is published to resellers only after required verification and review. Resellers set their own shop price and profit-sharing terms within the vendor terms you set; you cannot set a reseller’s shop price.',
  '<strong>Payments, fees and payouts.</strong> Kamso collects payment from the customer; you receive the recorded vendor supply proceeds less applicable fees, after checks and holds clear. Payouts require completed verification and a valid payout method. You are responsible for your own taxes.',
  '<strong>Order fulfilment.</strong> Fulfil paid orders accurately and promptly, ship or deliver digital items as stated, and communicate delays. Keep records and cooperate on fulfilment. Resellers cannot alter your supply price, stock or delivery terms.',
  '<strong>Returns, refunds and disputes.</strong> Respond to return, refund and dispute requests in good faith and honour your stated policy. Refunds or cancellations can reverse your proceeds on that order. Keep order and fulfilment records and use the order case reference.',
  '<strong>Customer data.</strong> Use buyer details only to fulfil the order or resolve its support request. Keep buyer details private, do not reuse them for marketing, and process them lawfully.',
  '<strong>Verification, suspension and termination.</strong> Personal identity and business verification are required before publishing and payouts; corrections may be requested. Kamso may pause, suspend or end your role for fraud, breach, risk, legal requirement, or protecting users.',
  '<strong>Prototype status.</strong> This preview uses sample data and simulated payments; no real money, payout, refund or order occurs here. Production terms will apply in the live product.'
];
const agreementFor=vendor=>vendor?vendorAgreement:resellerAgreement;
const validRole=role=>role==='reseller'||role==='vendor';
function restoreAcceptance(value){
  if(typeof value==='number')return null;
  if(!value||typeof value!=='object'||value.version!==termsVersion)return null;
  return {version:termsVersion,acceptedAt:typeof value.acceptedAt==='string'?value.acceptedAt:''};
}
function restorePreviousConsent(value){
  if(typeof value==='number'&&value>0)return {version:value,acceptedAt:''};
  if(!value||typeof value!=='object')return null;
  const version=typeof value.version==='number'&&value.version>0?value.version:null;
  if(version===null&&typeof value.acceptedAt!=='string')return null;
  return {version,acceptedAt:typeof value.acceptedAt==='string'?value.acceptedAt:''};
}
export function restoreEnrollment(raw){
  let saved;
  try{saved=JSON.parse(raw);}catch{}
  const previous=saved?.previousConsent||{};
  return {
    role:validRole(saved?.role)?saved.role:'',
    reseller:restoreAcceptance(saved?.reseller),
    vendor:restoreAcceptance(saved?.vendor),
    // Previous consent is preserved separately; it never counts as accepting
    // the current version. No auto-acceptance happens on restore.
    previousConsent:{
      reseller:restorePreviousConsent(previous.reseller??saved?.reseller),
      vendor:restorePreviousConsent(previous.vendor??saved?.vendor)
    }
  };
}
export function enrolled(access,role){
  return validRole(role)&&Boolean(access?.[role]);
}
export function acceptedOn(access,role){
  const at=enrolled(access,role)?access[role]?.acceptedAt:'';
  if(!at)return '';
  const date=new Date(at);
  return Number.isNaN(date.valueOf())?'':date.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
}
export function acceptEnrollment(access,role,consent,{at=new Date().toISOString()}={}){
  if(!validRole(role)||!consent||enrolled(access,role))return access;
  return {...access,role,[role]:{version:termsVersion,acceptedAt:at}};
}
export function earnBanner({role,active,verified,status,metrics,listingCount,listingDraft,vendorSales,shopCount=0,period='all',changingPeriod=false},Icon,{showNudge=true,shortcuts=''}={}){
  if(!active){
    return `<button class="earn-banner" data-action="earn"><span class="earn-banner-mark">${Icon('TrendingUp')}</span><span><strong>Earn with Kamso</strong><small>${role?'Continue your '+role+' setup':'Resell products or supply them as a vendor'}</small></span>${Icon('ChevronRight')}</button>`;
  }
  const vendor=role==='vendor';
  const ready=status==='ready'&&!changingPeriod;
  const loading=status!=='error'&&!ready;
  const periodLabel=earnPeriods.find(([value])=>value===period)[1];
  const skeleton=(label)=>`<span class="earn-metric-skeleton skeleton-line" role="status" aria-label="${label}"></span>`;
  const periodControl=`<button class="earn-period-trigger" type="button" data-action="earn-period" aria-haspopup="dialog" aria-label="Filter Earn period, ${periodLabel}">${periodLabel}${Icon('ChevronDown')}</button>`;
  const metric=(value,unit='')=>`<span class="earn-tile-metric">${esc(value)}${unit?` <small>${esc(unit)}</small>`:''}</span>`;
  const main={
    id:'earn-main',wide:!vendor,title:vendor?'Inventory':'Earnings',
    subtitle:vendor?'Saved in Kamso':status==='error'?'Earnings unavailable':'',
    action:'',
    detail:vendor?metric(listingCount,listingCount===1?'item':'items'):(ready?metric(currency(metrics.earnings/100))+'<span class="earn-tile-caption">'+metrics.earnedUnits+' '+(metrics.earnedUnits===1?'unit':'units')+' sold</span>':loading?skeleton('Updating earnings'):'')+periodControl
  };
  const orders={
    id:'earn-orders',title:'Orders',subtitle:vendor?'View vendor orders':status==='error'?'Count unavailable':'',
    detail:vendor?'':ready?metric(metrics.orders,metrics.orders===1?'order':'orders'):loading?skeleton('Updating order count'):'',
    action:vendor?(verified?'vendor-order-list':'earn-verify'):'dock:orders'
  };
  const shortcut={id:'earn-shop',title:'My Shop',action:'earn-shop',detail:metric(shopCount,shopCount===1?'item':'items')};
  const sales={id:'earn-main',wide:true,title:'Sales',subtitle:'Product proceeds',detail:vendorSales===null||changingPeriod?skeleton('Updating sales'):metric(currency(vendorSales/100)),action:'earn-vendor-sales'};
  const inventory={...main,id:'earn-vendor-inventory',action:'earn-vendor-inventory'};
  const tiles=(vendor?'<div class="vendor-wallet-sales wide">'+walletTile(sales,Icon)+periodControl+'</div>'+[inventory,orders].map(tile=>walletTile(tile,Icon)).join(''):[main,orders,shortcut].map(tile=>walletTile(tile,Icon)).join(''));
  const nudge=showNudge&&!verified?`<button type="button" class="earn-verify-nudge" data-action="${vendor?'earn-verify':'earn-setup'}">
    <span class="earn-verify-mark" aria-hidden="true">${Icon('ShieldCheck')}</span>
    <span><strong>${vendor?'Finish business verification':'Verify your identity'}</strong><small>${vendor?'Required before you can publish listings.':'Required before you can take live orders.'}</small></span>${Icon('ChevronRight')}
  </button>`:'';
  return `<section class="wallet-section earn-summary" aria-labelledby="wallet-earn-title">
    <div class="wallet-section-head"><h2 id="wallet-earn-title">Earn</h2> <button type="button" class="section-link" data-action="${vendor?'earn-vendor-sales':'earn-sales'}">Overview${Icon('ChevronRight')}</button></div>
    ${nudge}<div class="wallet-bento earn-bento">${tiles}${shortcuts?`<div class="wallet-earn-shortcuts ${vendor?'':'wallet-earn-shortcuts-pair'}" role="group" aria-label="Seller shortcuts">${shortcuts}</div>`:''}</div></section>`;
}
export function enrollmentPage({role,stage,eligible,agreed,acceptedAt='',profileTier,reviewState,businessStage,businessType,active,metrics,status,listing,hasActiveRole,canSwitch,verificationChecklist=false}, {Icon,Button,IB}){
  const vendor=role==='vendor';
  const back=verificationChecklist&&stage==='setup'?'earn-verification-back':stage==='success'?'dock:shop':['roles','intro','agreement'].includes(stage)?'earn-roles':stage==='setup'?(hasActiveRole?'dock:shop':'earn-roles'):'earn-setup';
  let title,body;
  if(stage==='success'){
    title='Earn setup complete';
    body=`<div class="earn-enrollment-success"><div class="earn-success-icon" aria-hidden="true">${Icon('CircleCheck')}</div>
      <h2>You’re now a ${role}</h2>
      <p>${vendor?'Use Shop to add listings, track reseller sales and manage orders and returns.':'Choose products from the catalogue, set your shop price and share your shop link to start selling.'}</p>
      <div class="earn-success-links">${vendor?Button('Add a listing','earn-vendor-listing','quiet','Plus'):Button('Manage categories','earn-join','quiet','SlidersHorizontal')}
      ${!canSwitch?Button(vendor?'Set up as a reseller':'Set up as a vendor','earn-role-picker','quiet'):''}</div></div>
      <footer class="floating-action-bar earn-success-actions">${Button('Browse catalogue','earn-success-catalogue','primary','ArrowRight')}</footer>`;
  }else if(stage==='roles'){
    title='Earn with Kamso';
    body='<p>Choose how you want to earn. You can review the role agreement first and set up the other role later.</p>'+
      '<div class="profile-group earn-role-list">'+
      [['reseller','Reseller','Choose products from the catalogue, set a shop price and sell through your link.','ShoppingBag'],['vendor','Vendor','Set up your business, list stock and supply products to resellers.','Landmark']].map(([id,name,description,icon])=>
        `<button class="profile-row" data-action="earn-role:${id}"><span class="profile-row-icon">${Icon(icon)}</span><span><strong>${name}</strong><small>${description}</small></span>${Icon('ChevronRight')}</button>`).join('')+'</div>';
  }else if(stage==='agreement'){
    title=vendor?'Vendor agreement':'Reseller agreement';
    const terms='<article class="earn-terms"><ol class="earn-agreement">'+
      agreementFor(vendor).map(item=>'<li>'+item+'</li>').join('')+
      '</ol></article>';
    body='<p>Review what you’re agreeing to. You can prepare your '+(vendor?'listings and catalogue connection':'shop and categories')+' after this. Identity and business checks are required before live selling.</p>'+terms+
      (agreed?`<p class="earn-agreement-note">${Icon('CircleCheck')} Accepted${acceptedAt?' on '+esc(acceptedAt):' for this account'}.</p><footer class="earn-agreement-action">${Button('Back to setup','earn-setup','primary','ArrowRight')}</footer>`:
        '<form id="earn-agreement"><label><input name="accept" type="checkbox" required><span>I accept the '+role+' agreement</span></label><footer class="earn-agreement-action"><button type="submit" class="button primary" disabled>Accept and continue</button></footer></form>');
  }else if(active&&stage!=='setup'){
    title=vendor?'Shop':'Earn overview';
    const details=vendor?'<p>Your listing stays a draft until catalogue publication is available.</p>':
      status==='ready'?'<p>'+metrics.orders+' '+(metrics.orders===1?'order':'orders')+' and '+metrics.units+' '+(metrics.units===1?'unit':'units')+' sold across recorded shop sales.</p>':'<p>'+ (status==='error'?'Shop performance could not load.':'Loading shop performance…')+'</p>';
    body='<div class="commerce-empty"><h2>'+(vendor?'Inventory':status==='ready'?currency(metrics.sales/100)+' in product sales':'Shop performance')+'</h2>'+details+
      Button(vendor?(listing?'Manage listing':'Add listing'):'Open my shop',vendor?'earn-vendor-manage':'earn-shop')+
      (!vendor?Button('View orders','dock:orders','quiet'):'')+'</div>'+'';
  }else{
    title=vendor?'Set up as a vendor':'Set up as a reseller';
    const personalReady=profileTier>=3;
    const businessReady=reviewState==='approved';
    const liveReady=personalReady&&(!vendor||businessReady);
    const step=(icon,label,status,detail,action='')=>'<li data-check-status="'+status+'"><span aria-hidden="true">'+Icon(icon)+'</span><div><strong>'+label+'</strong><small>'+detail+'</small></div><span class="verification-pill" data-status="'+status+'">'+status+'</span>'+action+'</li>';
    const businessStatus=businessReady?'Completed':!agreed?'Locked':!personalReady?'Locked':({pending:'Pending',correction:'Needs correction'})[reviewState]||'Ongoing';
    const businessStep=businessStage==='details'?'business details':businessStage==='evidence'?'supporting evidence':'business type';
    const nextAction=!agreed?'earn-agreement':!liveReady?'earn-verify-next':'earn-checklist-shop';
    const nextLabel=!agreed?(vendor?'Review vendor agreement':'Review reseller agreement'):!liveReady?'Continue verification':'Open my shop';
    body='<div class="earn-setup-content earn-role-overview"><img src="./assets/onboarding/username-welcome.png" alt="" width="160" height="96"><h2>Your setup checklist</h2><p>'+(liveReady?'Your setup is complete. Open your shop to get started.':verificationChecklist?'Follow these steps to complete verification.':'Accept the agreement, then verify when you’re ready. You can prepare your '+(vendor?'listings':'shop')+' in the meantime.')+'</p><ol class="earn-requirements">'+
      step('FileText',vendor?'1. Vendor agreement':'1. Reseller agreement',agreed?'Completed':'Ready',agreed?(acceptedAt?'Accepted on '+acceptedAt:'Accepted for this account'):'Review the terms to unlock setup')+
      step('ShieldCheck',vendor?'2. Personal verification':'2. Personal verification',personalReady?'Completed':!agreed?'Locked':'Ongoing',personalReady?'Your identity checks are complete':!agreed?'Accept the agreement first':'Required before live selling · Next: Tier '+(profileTier+1)+(profileTier===1?' · Identity':' · Enhanced'))+
      (vendor?step('Landmark','3. Business verification',businessStatus,businessReady?'Your business is verified':!agreed?'Accept the agreement first':!personalReady?'Complete personal verification first':reviewState==='pending'?'Application submitted':reviewState==='correction'?'Review the requested correction':'Required before publishing · Next: '+businessStep,
        personalReady&&reviewState==='draft'&&businessType?'<div class="earn-draft-actions">'+Button('Business type','earn-business-edit:type','quiet')+Button('Details','earn-business-edit:details','quiet')+(businessStage==='evidence'?Button('Evidence','earn-business-edit:evidence','quiet'):'')+'</div>':''):'')+
      '</ol><div class="earn-setup-secondary">'+(agreed&&!liveReady&&!verificationChecklist?Button(vendor?'Add a listing':'Browse catalogue',vendor?'earn-vendor-listing':'earn-open-catalogue','quiet',vendor?'Plus':'ShoppingBag'):'')+(agreed&&!verificationChecklist?Button('View agreement','earn-agreement','quiet','FileText'):'')+'</div><div class="earn-setup-action">'+Button(nextLabel,nextAction,'primary','ArrowRight')+'</div></div>';

  }
  const progress=stage!=='agreement'?'':stepProgress(1,vendor?['Agreement','Identity','Business verification']:['Agreement','Identity']);
  return '<section class="commerce-page earn-page'+(!active&&stage!=='success'?' earn-onboarding':'')+((!active||verificationChecklist)&&['intro','setup','agreement'].includes(stage)?' earn-setup-page':'')+'"><div class="earn-page-top">'+pageHeader({title,back,backLabel:'Back',primary:vendor&&active&&stage==='setup'&&!verificationChecklist,right:'',className:'commerce-heading'},{IB})+progress+'</div>'+body+'</section>';
}
