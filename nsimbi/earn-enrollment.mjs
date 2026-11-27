import {escapeHTML as esc,pageHeader,stepProgress,walletTile} from './ui-components.mjs';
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
export function earnBanner({role,active,status,metrics,listingCount,listingDraft,shopCount=0,period='all',changingPeriod=false},Icon){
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
    id:'earn-main',wide:true,title:vendor?'Inventory':'Product sales',
    subtitle:vendor?'Saved in Kamso':status==='error'?'Sales unavailable':'',
    action:'',
    detail:vendor?metric(listingCount,listingCount===1?'item':'items'):(ready?metric(currency(metrics.sales/100)):loading?skeleton('Updating sales'):'')+periodControl
  };
  const orders={
    id:'earn-orders',title:'Orders',subtitle:vendor?'Available after publication':status==='error'?'Count unavailable':'',
    detail:vendor?'':ready?metric(metrics.orders,metrics.orders===1?'order':'orders'):loading?skeleton('Updating order count'):'',
    action:vendor?'':'dock:orders'
  };
  const shortcut=vendor?
    {id:'earn-shop',title:listingDraft?'Continue draft':'Add listing',action:'earn-vendor-listing'}:
    {id:'earn-shop',title:'My shop',action:'earn-shop',detail:metric(shopCount,shopCount===1?'item':'items')};
  const tiles=[main,orders,shortcut].map(tile=>walletTile(tile,Icon)).join('');
  return `<section class="wallet-section earn-summary" aria-labelledby="wallet-earn-title">
    <div class="wallet-section-head"><h2 id="wallet-earn-title">Earn</h2> <button type="button" class="section-link" data-action="${vendor?'earn-vendor-manage':'earn-sales'}">Overview${Icon('ChevronRight')}</button></div>
    <div class="wallet-bento earn-bento">${tiles}</div></section>`;
}
export function enrollmentPage({role,stage,eligible,profileTier,reviewState,active,metrics,status,listing}, {Icon,Button,IB}){
  const vendor=role==='vendor';
  const back=stage==='roles'||(active&&stage==='setup')?'dock:wallet':stage==='setup'?'earn-roles':'earn-setup';
  let title,body;
  if(stage==='roles'){
    title='Earn with Kamso';
    body='<p>Choose how you want to earn. You can set up the other role later.</p>'+
      '<div class="profile-group earn-role-list">'+
      [['reseller','Reseller','Choose products from the catalogue, set a shop price and sell through your link.','ShoppingBag'],['vendor','Vendor','Set up your business, list stock and supply products to resellers.','Landmark']].map(([id,name,description,icon])=>
        `<button class="profile-row" data-action="earn-role:${id}"><span class="profile-row-icon">${Icon(icon)}</span><span><strong>${name}</strong><small>${description}</small></span>${Icon('ChevronRight')}</button>`).join('')+'</div>';
  }else if(stage==='agreement'){
    title=vendor?'Vendor agreement':'Reseller agreement';
    body='<p>Review what you’re agreeing to in this prototype.</p><ul class="earn-agreement">'+
      (vendor?'<li>Keep supply prices, variants and stock accurate.</li><li>Fulfil paid orders and respond to returns.</li>':'<li>Set your own shop price. Earnings depend on the agreed vendor supply price and any applicable fees.</li><li>Explain the product and purchase terms to customers.</li>')+
      '<li>Sales and payouts in this preview are simulated.</li></ul><form id="earn-agreement"><label><input name="accept" type="checkbox" required><span>I accept the '+role+' agreement</span></label><button type="submit" class="button">Accept and enrol</button></form>';
  }else if(active){
    title=vendor?'Shop':'Earn overview';
    const details=vendor?'<p>Your listing stays a draft until catalogue publication is available.</p>':
      status==='ready'?'<p>'+metrics.orders+' '+(metrics.orders===1?'order':'orders')+' and '+metrics.units+' '+(metrics.units===1?'unit':'units')+' sold across recorded shop sales.</p>':'<p>'+ (status==='error'?'Shop performance could not load.':'Loading shop performance…')+'</p>';
    body='<div class="commerce-empty"><h2>'+(vendor?'Inventory':status==='ready'?currency(metrics.sales/100)+' in product sales':'Shop performance')+'</h2>'+details+
      Button(vendor?(listing?'Manage listing':'Add listing'):'Open my shop',vendor?'earn-vendor-manage':'earn-shop')+
      (!vendor?Button('View orders','dock:orders','quiet'):'')+'</div>'+'';
  }else{
    title=vendor?'Set up as a vendor':'Set up as a reseller';
    const identity=eligible?'Complete':vendor?
      ({draft:'To do',pending:'In review',correction:'Needs a correction'})[reviewState]||'To do':
      'Tier '+profileTier+' of 3 complete';
    body='<ol class="earn-steps"><li><div><strong>'+ (vendor?'Business verification':'Identity verification')+'</strong><small>'+esc(identity)+'</small></div>'+
      (!eligible?Button(vendor?'Verify business':'Verify identity','earn-verify','quiet'):'')+'</li>'+
      '<li><div><strong>Earn agreement</strong><small>'+(eligible?'Ready to review':'Available after verification')+'</small></div>'+
      (eligible?Button('Review','earn-agreement','quiet'):'')+'</li></ol>';
  }
  const progress=active?'':stepProgress(stage==='roles'?1:stage==='agreement'||eligible?3:2,['Role','Verification','Agreement']);
  return '<section class="commerce-page earn-page"><div class="earn-page-top">'+pageHeader({title,back,backLabel:'Back',primary:vendor&&active&&stage==='setup',right:stage==='setup'?IB('Switch role','earn-role-picker','Users'):'',className:'commerce-heading'},{IB})+progress+'</div>'+body+'</section>';
}
