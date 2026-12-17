import {escapeHTML as esc,pageHeader,resellerEnrollmentSteps,stepProgress,vendorEnrollmentSteps,walletTile} from './ui-components.mjs';
import {icon3d} from './icon3d.mjs?v=3d7';
import {currency} from './shop-pricing.mjs';
import {earnPeriods} from './earn.mjs';
import {SELLER_AGREEMENT} from './legal.mjs';

// The agreement is accepted before verification. Verification is checked at
// live action gates (publishing, campaigns, payouts) rather than at entry.
const termsVersion=SELLER_AGREEMENT;
export const enrollmentKey='kamso-earn-enrollment';

// Agreement text, versioned with the acceptance record. Each entry is one
// numbered section. Bump SELLER_AGREEMENT in legal.mjs whenever the wording changes so sellers
// are asked to accept again. Draft for legal review before live launch.
const section=(title,...clauses)=>'<h3>'+title+'</h3>'+clauses.map(clause=>'<p>'+clause+'</p>').join('');
const parties=role=>section('Who this agreement is between',
  'This agreement is between you (the '+role+') and the operator of Aksistant (“Aksistant”). It starts when you accept it and continues until you or Aksistant ends it. Aksistant’s general Terms of Use and Privacy Notice also apply. Where they conflict with this agreement on your '+role+' activity, this agreement applies.');
const eligibility=(...extra)=>section('Eligibility and verification',
  'You must be at least 18, able to enter a binding contract, and give true, current information. If you act for a business, you confirm you are authorised to bind it.',
  'You may set up before verification. Selling for real money and receiving payouts require the identity, business and payout account checks that Aksistant and the law require. Keep your account and PIN secure; you are responsible for activity you allow through them.',...extra);
const tax=section('Taxes and records',
  'You are responsible for registering for, declaring and paying the taxes that apply to your earnings. Aksistant may deduct or report tax where the law requires it, and will show any deduction. Keep accurate sales records.');
const data=(...extra)=>section('Customer data and privacy',
  'Use customer information only to complete the order, support the customer or meet a legal duty. Do not sell it, share it, or use it for marketing without the customer’s lawful consent. Follow the Nigeria Data Protection Act 2023 and keep the information secure.',
  'Tell Aksistant without delay, and no later than 24 hours after you become aware, of any loss, misuse or unauthorised access to customer information, so that required notices can be made in time.',...extra);
const conduct=section('Prohibited conduct',
  'Do not sell counterfeit, stolen, unsafe, illegal or restricted items; mislead customers; post false reviews or orders; take Aksistant customers or payments off Aksistant to avoid its fees or protections; launder money; or interfere with the service.');
const consumer=section('Customer rights',
  'Nothing in this agreement, in a shop policy or in a listing removes a right a customer has under the Federal Competition and Consumer Protection Act 2018 or other law. Do not state “no refund” or “no return” where the law gives the customer a remedy.');
const ending=section('Suspension and ending the agreement',
  'You may end this agreement at any time from your account or through Aksistant support. Aksistant may end it on 14 days’ written notice.',
  'Aksistant may restrict, suspend or end your role immediately where there is reasonable evidence of fraud, a serious breach, a safety or legal risk, or a lawful order. Except where the law or an investigation prevents it, Aksistant will tell you the reason and how to appeal.',
  'Ending the agreement does not cancel duties on orders already paid. Money properly due to you is still paid after open orders, return periods, disputes and lawful deductions are settled.');
const liability=section('Responsibility and liability',
  'Each party is responsible for loss it causes by breaking this agreement, breaking the law, or acting negligently or dishonestly. You will cover reasonable costs and claims that arise from your products, content or conduct. Aksistant will cover reasonable costs and claims that arise from its own breach or misuse of money or data in its control.',
  'Neither party is liable for indirect or unforeseeable loss, or for delay caused by events beyond reasonable control. Aksistant does not promise any level of sales or earnings, or uninterrupted service. Nothing here limits liability for fraud, death, personal injury, or any liability the law does not allow to be limited.');
const changes=section('Changes to this agreement',
  'Aksistant will give at least 14 days’ notice of material changes, unless a legal or security reason requires them sooner, and will ask you to accept the new version. If you do not agree, you may end the agreement before the change applies. Changes do not alter the terms of orders already paid.');
const disputes=section('Complaints, disputes and governing law',
  'Raise a complaint with Aksistant support first, quoting any order reference. Aksistant will acknowledge it and work to resolve it fairly. If it is not resolved within 30 days, either party may use mediation or the Nigerian courts. This does not stop anyone from contacting the Federal Competition and Consumer Protection Commission, the Nigeria Data Protection Commission or another regulator.',
  'This agreement is governed by the laws of the Federal Republic of Nigeria. If one part cannot be enforced, the rest continues.');

const resellerAgreement=[
  parties('reseller'),
  section('Your role',
    'You run your own Aksistant shop as an independent seller. You are not Aksistant’s employee, partner or agent. You choose products from the catalogue, set your shop price and promote them. The vendor supplies and fulfils the products it lists, unless the listing says otherwise.'),
  eligibility(),
  section('Listings and pricing',
    'You may set any shop price at least 20% above the vendor’s supply price. Show customers the full price and any delivery charge before payment.',
    'Describe products truthfully. Do not change what a product is, promise stock, delivery or warranty the vendor has not offered, or claim an endorsement you do not have. Use vendor images and text only to sell that product on or through Aksistant.',
    'When a vendor changes a listing, it may be paused in your shop until you review and accept the new terms.'),
  section('Payments, earnings and payouts',
    'Customers pay through Aksistant checkout. Joining and listing are free; Aksistant charges only when a sale completes. Your earnings on a sale are your shop price less the vendor’s supply price, or your Smart Earn share. Aksistant’s fee is 15% of those earnings, and you are paid the rest. Delivery charges are not your earnings unless you provide the delivery.',
    'The fee is taken when your earnings are released, not at payment. If an order is refunded or cancelled before release, the fee is cancelled as well. The fee includes any VAT Aksistant owes on it; Aksistant does not add VAT on top.',
    'Earnings on physical orders stay on hold until 48 hours after delivery; digital orders until 48 hours after payment. An open return, dispute or fraud review keeps the affected amount on hold. Aksistant may recover refunds or chargebacks caused by an order from that order’s earnings or later earnings, and will show each deduction.'),
  section('Smart Earn campaigns',
    'Campaigns are optional. Before you start one, Aksistant shows the campaign price, the shared profit, your share, the Aksistant fee and the end date. Those shown terms apply to that campaign. Estimates are not a promise of earnings.',
    'When you start a campaign you may spend Aksistant credits. Each credit lowers the 15% fee by one percentage point for that campaign, down to 10%. Credits apply only to Smart Earn campaigns, not to sales at your own shop price. They must belong to your verified account, and welcome credits can be used only for Studio.'),
  section('Orders you create for customers',
    'You may create an order for a customer and send them a payment link or an account number. Check the products, quantities and delivery details with the customer first.',
    'A payment link lasts 24 hours and does not reserve stock. An account number is for one order and one exact amount. Aksistant holds the price and stock for 24 hours. A payment that is late or for a different amount does not place the order. Aksistant will review it and return the money where it is due.',
    'Only send payment details created in Aksistant. Do not ask the customer to pay you directly for an Aksistant order.'),
  section('Orders, returns and support',
    'Answer customers promptly and honestly, pass problems to the vendor, and help resolve them. The vendor handles fulfilment and return decisions for items it supplies. You are responsible for refunds and loss caused by your own false statement, pricing error or promise. A refund or cancellation removes your earnings on the refunded amount.'),
  consumer,
  section('What you can expect from Aksistant and vendors',
    'Aksistant will show you the supply price, applicable fees, order status, holds and deductions; keep a record of your sales; and give you a way to question a deduction or decision. Vendors are required to keep supply price, stock and delivery information accurate and to honour paid orders on the terms shown at checkout.'),
  data('Enter a customer’s name, phone number, address or email only when they have asked you to create the order and know you are giving their details to Aksistant and the vendor for payment, delivery and support.'),
  conduct,tax,ending,liability,changes,disputes
];
const vendorAgreement=[
  parties('vendor'),
  section('Your role',
    'You supply goods, digital products or services through Aksistant to resellers’ customers. To sell to your own customers, you use your own reseller shop and accept the reseller agreement. You are an independent business, not Aksistant’s employee, partner or agent. You remain responsible for what you supply.'),
  eligibility('Listings are published to the catalogue only after the required personal and business verification and listing review.'),
  section('Listings, prices and rights',
    'You set your supply price, variants, stock, delivery areas, delivery fee and estimates, and any profit-sharing offer. Resellers set their own shop price at least 20% above your supply price. Keep every detail accurate and current.',
    'You confirm you own or are licensed to sell each item and its content. You give Aksistant and resellers permission to display your listing text, images and brand to sell your products on or through Aksistant. That permission ends when the listing is removed, except for records of past orders.',
    'Changes apply to new orders only. Paid orders keep the price and terms shown at checkout.'),
  section('Payments, fees and payouts',
    'Aksistant collects payment from customers. Joining and listing are free; Aksistant charges only when a sale completes. Aksistant’s fee is 5% of your supply price for the goods sold. It is never charged on delivery fees. You receive the supply proceeds and any delivery fee due to you, less that fee and any profit share you offered.',
    'The fee is taken when your proceeds are released, not at payment. If an order is refunded or cancelled before release, the fee is cancelled as well. The fee includes any VAT Aksistant owes on it; Aksistant does not add VAT on top. VAT on the goods you sell, if you are registered for it, is yours to account for.',
    'You may spend Aksistant credits on a listing. Each credit lowers that listing’s fee by one percentage point for 7 days, down to 3%. Credits must belong to your verified account, and welcome credits can be used only for Studio.',
    'Proceeds from physical orders stay on hold until 48 hours after delivery; digital orders until 48 hours after payment. An open return, dispute or fraud review keeps the affected amount on hold. Payouts require completed verification and a valid account in your or your business’s name. Aksistant may recover refunds or chargebacks caused by an order from that order’s proceeds or later proceeds, and will show each deduction.'),
  section('Fulfilment',
    'Accept responsibility for every paid order. Dispatch or deliver within the time shown, to the recipient and address on the order, and update the status honestly. Tell the customer and reseller promptly about delay or lack of stock; where you cannot fulfil, the order must be cancelled and refunded.',
    'Digital files and licences must work as described and be free of harmful code.'),
  section('Returns, refunds and warranties',
    'State your return policy clearly. Customers may report a physical order problem within 48 hours after delivery; this window does not shorten any longer right given by law or by your warranty.',
    'Acknowledge each return, decide it fairly with a written reason, and refund where the item is defective, unsafe, not as described, wrong, not delivered, or where the law otherwise requires. You bear the cost of returns caused by those faults.'),
  consumer,
  section('Resellers and what you can expect',
    'Resellers may not change your supply price, stock or delivery terms, and are responsible for their own false statements, pricing errors and promises. Aksistant will show you each order, the proceeds, holds and deductions; will not change your supply price without you; and will give you a way to question a deduction, return outcome or listing decision.'),
  data('Resellers see only the customer details needed to support their sale.'),
  conduct,tax,ending,liability,changes,disputes
];
export const agreementFor=vendor=>vendor?vendorAgreement:resellerAgreement;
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
    return `<button class="earn-banner" data-action="earn"><span class="earn-banner-mark">${Icon('TrendingUp')}</span><span><strong>Earn with Aksistant</strong><small>${role?'Continue your '+role+' setup':'Resell products or supply them as a vendor'}</small></span>${Icon('ChevronRight')}</button>`;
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
    subtitle:vendor?'Saved in Aksistant':status==='error'?'Earnings unavailable':'',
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
export const roleChoices=[['reseller','Reseller','Sell products at your price. Aksistant takes 15% of what you earn.','ShoppingBag'],['vendor','Vendor','List products for resellers. Aksistant takes 5% per sale.','Warehouse']];
// The fee rules in four lines, shown before the agreement so nobody finds them only in the small print.
export function feeSummary(vendor,Icon){
  const rows=[['Gift','Free to join and list','No monthly or listing charges.'],
    ['Coins',vendor?'5% of your supply price':'15% of what you earn',vendor?'Never charged on delivery fees.':'Your markup, or your Smart Earn share.'],
    ['Clock','Only when a sale completes','Taken when your money is released. Refunded orders pay no fee.'],
    ['Sparkles','Credits lower it',vendor?'One point per credit for 7 days on a listing, down to 3%.':'One point per credit on a Smart Earn campaign, down to 10%.']];
  return '<section class="earn-fee-summary" aria-labelledby="earn-fee-title"><h3 id="earn-fee-title">How Aksistant fees work</h3>'+rows.map(([icon,title,detail])=>'<div class="credit-earn-row">'+Icon(icon)+'<div><strong>'+title+'</strong><p>'+detail+'</p></div></div>').join('')+'<p class="small muted">Fees include any VAT Aksistant owes. Aksistant does not add VAT on top.</p></section>';
}
export function roleRows(action,note,Icon){
  return '<div class="earn-choice-list">'+roleChoices.map(([id,name,description,icon])=>{
    const extra=note(id);
    return '<button type="button" class="earn-choice" data-action="'+action+':'+id+'"><span class="profile-row-icon" aria-hidden="true">'+Icon(icon)+'</span><span><strong>'+name+'</strong><small>'+description+'</small>'+(extra?'<small class="earn-choice-resume">'+extra+'</small>':'')+'</span>'+Icon('ChevronRight')+'</button>';
  }).join('')+'</div>';
}
// The Shop tab before there is a shop to show.
function roleEntryPage(role,{Icon}){
  return '<section class="commerce-page earn-page earn-shop-entry"><div class="earn-page-top"><header class="page-header earn-entry-title"><h1 tabindex="-1">Shop</h1></header></div><div class="signup-username-welcome earn-role-welcome">'+icon3d('shopfront')+'<h2>Earn with Aksistant</h2><p>Choose how you’d like to earn. You can add the other role later.</p></div>'+
    roleRows('earn-role',id=>role===id?'Resume setup':'',Icon)+'</section>';
}
// One list of setup steps, used by both the shop banner and the setup page.
// Verification is needed for payments; branding is optional and last.
export function setupSteps({role,agreed,acceptedAt='',eligible,shopEmpty=true,brandingDone=false,unverified=false,devChecks=false,profileTier=1,reviewState='draft',businessStage='type'}){
  const vendor=role==='vendor';
  const personal=profileTier>=3;
  const product=Boolean(agreed&&!shopEmpty);
  const brand=Boolean(agreed&&brandingDone);
  const open=done=>done?'done':agreed?'todo':'locked';
  const steps=[
    {id:'agreement',title:vendor?'Vendor agreement':'Reseller agreement',state:agreed?'done':'todo',action:'earn-agreement',icon:'FileText',
      detail:agreed?(acceptedAt?'Accepted on '+acceptedAt:'Accepted for this account'):'Review the terms to open your shop',cta:vendor?'Review vendor agreement':'Review reseller agreement'},
    {id:'product',title:vendor?'First listing':'First product',state:open(product),action:agreed?(vendor?'earn-vendor-listing':'earn-open-catalogue'):'',icon:'ShoppingBag',
      detail:product?(vendor?'Your first listing is saved':'Your shop has products'):vendor?'Add what you want to supply':'Add from the catalogue',cta:vendor?'Add a listing':'Browse catalogue'},
    {id:'identity',title:'Personal verification',state:agreed&&(eligible||personal)?'done':open(false),action:agreed&&!eligible&&!personal?'earn-verify-next':'',icon:'ShieldCheck',
      detail:agreed&&(eligible||personal)?'Your identity checks are complete':'Needed for payments · Next: Tier '+(profileTier+1)+(profileTier===1?' · Identity':' · Enhanced'),cta:'Verify your identity'}
  ];
  if(vendor){
    const approved=reviewState==='approved';
    const locked=!agreed||!personal;
    const state=approved?'done':locked?'locked':reviewState==='pending'?'review':reviewState==='correction'?'fix':'todo';
    const part=businessStage==='details'?'business details':businessStage==='evidence'?'supporting evidence':'business type';
    steps.push({id:'business',title:'Business verification',state,action:!approved&&!locked?'earn-verify-next':'',icon:'Landmark',cta:'Verify your business',
      detail:approved?'Your business is verified':!agreed?'Accept the agreement first':!personal?'Complete personal verification first':state==='review'?'Application submitted':state==='fix'?'Review the requested correction':'Needed before publishing · Next: '+part});
  }
  steps.push({id:'branding',title:'Branding',state:open(brand),optional:true,action:agreed?'earn-brand':'',icon:'Image',
    detail:brand?'You can change it from Profile':'Name, colour and logo. Optional',cta:'Add branding'});
  // No identity checks are connected: say so instead of showing them as done or waiting on the seller.
  if(unverified)for(const step of steps)if(['identity','business'].includes(step.id))Object.assign(step,{state:'locked',action:'',detail:'Not available in Dev yet'});
  // Dev with Dojah connected: personal verification is the real Tier 1 check (BVN and selfie), started from here.
  // Business checks come later, so they are left out of the list instead of blocking it.
  if(devChecks){
   const identity=steps.find(step=>step.id==='identity'),tier1=profileTier>=1;
   Object.assign(identity,{state:tier1?'done':agreed?'todo':'locked',action:agreed&&!tier1?'account-setup:wallet':'',
    detail:tier1?'Tier 1 complete: BVN and selfie':agreed?'Needed for payments · BVN and selfie':'Accept the agreement first'});
   steps.splice(steps.findIndex(step=>step.id==='business'),steps.some(step=>step.id==='business')?1:0);
  }
  const next=steps.find(step=>step.state==='todo'&&['identity','business'].includes(step.id))||steps.find(step=>step.state==='todo');
  if(next)next.state='next';
  return steps;
}
export function setupBanner(info,Icon){
  const steps=setupSteps(info);
  const done=steps.filter(step=>step.state==='done').length;
  if(!info.agreed||done===steps.length)return '';
  const next=steps.find(step=>step.state==='next');
  const waiting=!next&&steps.some(step=>step.state==='review');
  const text=next?'Next: '+next.title.toLowerCase()+(next.optional?' (optional)':''):waiting?'Verification is under review':'Check what is left';
  return '<button type="button" class="earn-verify-nudge shop-setup-banner" data-action="earn-checklist"><span class="earn-verify-mark" aria-hidden="true">'+Icon('ShieldCheck')+'</span><span><strong>Finish your setup</strong><small>'+done+' of '+steps.length+' done · '+text+'</small></span>'+Icon('ChevronRight')+'</button>';
}
export function enrollmentPage({role,stage:requested,eligible,agreed,acceptedAt='',profileTier,reviewState,businessStage,businessType,active,metrics,status,listing,hasActiveRole,canSwitch,verificationChecklist=false,unverified=false,devChecks=false,shopEmpty=true,brandingDone=false}, {Icon,Button,IB}){
  const vendor=role==='vendor';
  // 'checklist' is the same setup page, opened from the shop banner.
  const fromShop=requested==='checklist';
  const stage=fromShop?'setup':requested;
  if(stage==='roles')return roleEntryPage(role,{Icon});
  const back=(verificationChecklist||fromShop)&&stage==='setup'?'earn-verification-back':stage==='success'?'dock:shop':['roles','intro','agreement'].includes(stage)?'earn-roles':stage==='setup'?(hasActiveRole?'dock:shop':'earn-roles'):'earn-setup';
  let title,body;
  if(stage==='success'){
    title='Earn setup complete';
    body=`<div class="earn-enrollment-success"><div class="earn-success-icon" aria-hidden="true">${Icon('CircleCheck')}</div>
      <h2>You’re now a ${role}</h2>
      <p>${vendor?'Use Shop to add listings, track reseller sales and manage orders and returns.':'Choose products from the catalogue, set your shop price and share your shop link to start selling.'}</p>
      <div class="earn-success-links">${vendor?Button('Add a listing','earn-vendor-listing','quiet','Plus'):Button('Manage categories','earn-join','quiet','SlidersHorizontal')}
      ${!canSwitch?Button(vendor?'Set up as a reseller':'Set up as a vendor','earn-role-picker','quiet'):''}</div></div>
      <footer class="floating-action-bar earn-success-actions">${Button('Browse catalogue','earn-success-catalogue','primary','ArrowRight')}</footer>`;
  }else if(stage==='agreement'){
    title=vendor?'Vendor agreement':'Reseller agreement';
    const terms='<article class="earn-terms"><ol class="earn-agreement">'+
      agreementFor(vendor).map(item=>'<li>'+item+'</li>').join('')+
      '</ol></article>';
    body='<p>Review what you’re agreeing to. You can prepare your '+(vendor?'listings and catalogue connection':'shop and categories')+' after this. Identity and business checks are required before live selling.</p>'+feeSummary(vendor,Icon)+terms+
      (agreed?`<p class="earn-agreement-note">${Icon('CircleCheck')} Accepted${acceptedAt?' on '+esc(acceptedAt):' for this account'}.</p><footer class="earn-agreement-action">${Button('Back to setup','earn-checklist','primary','ArrowRight')}</footer>`:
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
    const steps=setupSteps({role,agreed,acceptedAt,eligible,unverified,devChecks,shopEmpty,brandingDone,profileTier,reviewState,businessStage});
    const next=steps.find(item=>item.state==='next');
    const complete=steps.every(item=>item.state==='done');
    const pill=item=>item.state==='done'?'Completed':item.state==='locked'?'Locked':item.state==='review'?'Pending':item.state==='fix'?'Needs correction':item.optional?'Optional':['identity','business'].includes(item.id)?'Ongoing':'Ready';
    const row=(item,index)=>{
      const status=pill(item);
      // An unfinished row opens its step. A finished one is greyed out and cannot be reopened here.
      const link=item.action&&item.state!=='done'?'<button type="button" class="earn-row-link" data-action="'+item.action+'" aria-label="Open '+item.title.toLowerCase()+'"></button>':'';
      return '<li data-step="'+item.id+'" data-check-status="'+status+'"><span aria-hidden="true">'+Icon(item.icon)+'</span><div><strong>'+(index+1)+'. '+item.title+'</strong><small>'+item.detail+'</small></div><span class="verification-pill" data-status="'+status+'">'+status+'</span>'+link+'</li>';
    };
    body='<div class="earn-setup-content earn-role-overview setup-flow">'+icon3d('clipboard',{size:'md'})+'<h2>Your setup checklist</h2><p>'+(!agreed?'Accept the agreement to open your shop.':complete?'Your setup is complete.':'Your shop is open. Finish these when you’re ready.')+'</p><ol class="earn-requirements">'+steps.map(row).join('')+'</ol>'+
      (next?.id==='branding'?'<div class="earn-setup-secondary">'+Button('Skip branding','earn-brand-skip','quiet')+'</div>':'')+
      '<div class="earn-setup-action">'+Button(next?next.cta:'Open my shop',next?next.action:'earn-checklist-shop','primary','ArrowRight')+'</div></div>';

  }
  const progress=stage!=='agreement'||agreed?'':stepProgress(1,vendor?vendorEnrollmentSteps:resellerEnrollmentSteps);
  return '<section class="commerce-page earn-page'+(!active&&stage!=='success'?' earn-onboarding':'')+((!active||verificationChecklist)&&['intro','setup','agreement'].includes(stage)?' earn-setup-page':'')+'"><div class="earn-page-top">'+pageHeader({title,back,backLabel:'Back',primary:vendor&&active&&stage==='setup'&&!verificationChecklist&&!fromShop,progress,className:'commerce-heading'},{IB})+'</div>'+body+'</section>';
}
