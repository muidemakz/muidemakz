import {escapeHTML as esc,pageHeader,stepProgress,vendorEnrollmentSteps,walletTile} from './ui-components.mjs';
import {currency} from './shop-pricing.mjs';
import {earnPeriods} from './earn.mjs';

const termsVersion=1;
export const enrollmentKey='kamso-earn-enrollment';
const validRole=role=>role==='reseller'||role==='vendor';
export function restoreEnrollment(raw){
  let saved;
  try{saved=JSON.parse(raw);}catch{}
  return {
    role:validRole(saved?.role)?saved.role:'',
    reseller:saved?.reseller===termsVersion?termsVersion:null,
    vendor:saved?.vendor===termsVersion?termsVersion:null
  };
}
export function enrolled(access,role,eligible){
  return validRole(role)&&Boolean(eligible)&&access[role]===termsVersion;
}
export function acceptEnrollment(access,role,eligible,consent){
  return validRole(role)&&eligible&&consent?{...access,role,[role]:termsVersion}:access;
}
export function earnBanner({role,active,status,metrics,listingCount,listingDraft,vendorSales,shopCount=0,period='all',changingPeriod=false},Icon){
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
    action:vendor?'vendor-order-list':'dock:orders'
  };
  const shortcut={id:'earn-shop',title:'My shop',action:'earn-shop',detail:metric(shopCount,shopCount===1?'item':'items')};
  const sales={id:'earn-main',wide:true,title:'Sales',subtitle:'Product proceeds',detail:vendorSales===null||changingPeriod?skeleton('Updating sales'):metric(currency(vendorSales/100)),action:'earn-vendor-sales'};
  const inventory={...main,id:'earn-vendor-inventory',action:'earn-vendor-inventory'};
  const tiles=(vendor?'<div class="vendor-wallet-sales wide">'+walletTile(sales,Icon)+periodControl+'</div>'+[inventory,orders].map(tile=>walletTile(tile,Icon)).join(''):[main,orders,shortcut].map(tile=>walletTile(tile,Icon)).join(''));
  return `<section class="wallet-section earn-summary" aria-labelledby="wallet-earn-title">
    <div class="wallet-section-head"><h2 id="wallet-earn-title">Earn</h2> <button type="button" class="section-link" data-action="${vendor?'earn-vendor-sales':'earn-sales'}">Overview${Icon('ChevronRight')}</button></div>
    <div class="wallet-bento earn-bento">${tiles}</div></section>`;
}
export function enrollmentPage({role,stage,eligible,profileTier,reviewState,businessStage,businessType,active,metrics,status,listing,hasActiveRole,canSwitch}, {Icon,Button,IB}){
  const vendor=role==='vendor';
  const back=stage==='success'?'dock:shop':['roles','intro'].includes(stage)?'earn-roles':stage==='setup'?(hasActiveRole?'dock:shop':'earn-roles'):'earn-setup';
  let title,body;
  if(stage==='success'){
    title='Earn setup complete';
    body=`<div class="earn-enrollment-success"><div class="earn-success-icon" aria-hidden="true">${Icon('CircleCheck')}</div>
      <h2>You’re now a ${role}</h2>
      <p>${vendor?'Use Shop to add listings, track reseller sales and manage orders and returns.':'Choose products from the catalogue, set your shop price and share your shop link to start selling.'}</p>
      <div class="earn-success-links">${vendor?Button('Add a listing','earn-vendor-listing','quiet','Plus'):Button('Manage categories','earn-join','quiet','SlidersHorizontal')}
      ${!canSwitch?Button(vendor?'Set up as a reseller':'Set up as a vendor','earn-add-role','quiet'):''}</div></div>
      <footer class="floating-action-bar earn-success-actions">${Button('Browse catalogue','earn-success-catalogue','primary','ArrowRight')}</footer>`;
  }else if(stage==='roles'){
    title='Earn with Kamso';
    body='<p>Choose how you want to earn. You can set up the other role later.</p>'+
      '<div class="profile-group earn-role-list">'+
      [['reseller','Reseller','Choose products from the catalogue, set a shop price and sell through your link.','ShoppingBag'],['vendor','Vendor','Set up your business, list stock and supply products to resellers.','Landmark']].map(([id,name,description,icon])=>
        `<button class="profile-row" data-action="earn-role:${id}"><span class="profile-row-icon">${Icon(icon)}</span><span><strong>${name}</strong><small>${description}</small></span>${Icon('ChevronRight')}</button>`).join('')+'</div>';
  }else if(stage==='agreement'){
    title=vendor?'Vendor agreement':'Reseller agreement';
    body='<p>Review what you’re agreeing to in this prototype.</p><article class="earn-terms"><ul class="earn-agreement">'+
      (vendor?'<li>Keep supply prices, variants and stock accurate.</li><li>Fulfil paid orders and respond to returns.</li>':'<li>Set your own shop price. Earnings depend on the agreed vendor supply price and any applicable fees.</li><li>Explain the product and purchase terms to customers.</li>')+
      '<li><strong>Payments and fees.</strong> Review the price and any applicable fees before listing an offer or starting a campaign. Earnings depend on the recorded order and the applicable terms.</li><li><strong>Returns and disputes.</strong> Use the order case reference when reporting an issue. Keep order records so the request can be reviewed. A refund may reverse earnings on that order.</li><li><strong>Customer information.</strong> Use buyer details only to fulfil an order or resolve its support request. Keep those details private.</li><li><strong>Preview terms.</strong> Sales, refunds and payouts are simulated for testing.</li></ul></article><form id="earn-agreement"><label><input name="accept" type="checkbox" required><span>I accept the '+role+' agreement</span></label><footer class="earn-agreement-action"><button type="submit" class="button primary" disabled>Accept and enrol</button></footer></form>';
  }else if(active){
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
    const step=(icon,label,status,detail,action='')=>'<li data-check-status="'+status+'"><span aria-hidden="true">'+Icon(icon)+'</span><div><strong>'+label+'</strong><small>'+detail+'</small></div><span class="verification-pill" data-status="'+status+'">'+status+'</span>'+action+'</li>';
    const businessStatus=businessReady?'Completed':!personalReady?'Locked':({pending:'Pending',correction:'Needs correction'})[reviewState]||'Ongoing';
    const businessStep=businessStage==='details'?'business details':businessStage==='evidence'?'supporting evidence':'business type';
    body='<div class="earn-setup-content earn-role-overview"><img src="./assets/onboarding/username-welcome.png" alt="" width="160" height="96"><h2>Your setup checklist</h2><p>See what’s complete and pick up where you left off.</p><ol class="earn-requirements">'+
      step('ShieldCheck','1. Personal verification',personalReady?'Completed':'Ongoing',personalReady?'Your checks are complete':'Next: Tier '+(profileTier+1)+(profileTier===1?' · Identity':' · Enhanced'))+
      (vendor?step('Landmark','2. Business verification',businessStatus,businessReady?'Your business is verified':!personalReady?'Complete personal verification first':reviewState==='pending'?'Application submitted':reviewState==='correction'?'Review the requested correction':'Next: '+businessStep,
        personalReady&&reviewState==='draft'&&businessType?'<div class="earn-draft-actions">'+Button('Business type','earn-business-edit:type','quiet')+Button('Details','earn-business-edit:details','quiet')+(businessStage==='evidence'?Button('Evidence','earn-business-edit:evidence','quiet'):'')+'</div>':'')+
        step('FileText','3. Vendor agreement',eligible?'Ongoing':'Locked',eligible?'Next: review and accept the agreement':'Complete business verification first'):
        step('FileText','2. Reseller agreement',eligible?'Ready':'Locked',eligible?'Review seller responsibilities':'Complete personal verification first'))+
      '</ol><div class="earn-setup-action">'+Button('Continue',eligible?'earn-agreement':'earn-verify','primary','ArrowRight')+'</div></div>';

  }
  const progress=stage==='setup'||active||['roles','intro'].includes(stage)?'':(vendor?stepProgress(stage==='agreement'||eligible?5:profileTier>=3?2:1,vendorEnrollmentSteps):stepProgress(stage==='agreement'||eligible?2:1,['Verification','Agreement']));
  return '<section class="commerce-page earn-page'+(!active&&stage!=='success'?' earn-onboarding':'')+(!active&&['intro','setup','agreement'].includes(stage)?' earn-setup-page':'')+'"><div class="earn-page-top">'+pageHeader({title,back,backLabel:'Back',primary:vendor&&active&&stage==='setup',right:'',className:'commerce-heading'},{IB})+progress+'</div>'+body+'</section>';
}
