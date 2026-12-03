import {SERVICES} from './profile-model.mjs';
import {RULES,CATALOG,validate as validatePurchase,accountLookup} from './model.mjs';
import {providerAssets} from './provider-assets.mjs';
import {actionErrors,escapeHTML as esc,brandImage,pageHeader,providerChoices,textInput,activityRow,emptyState,pillTabs,secondaryOptions,numberActions,walletTile} from './ui-components.mjs';
import {transferRecipients,recentBanks} from './beneficiaries.mjs';
import {electricityLabel,electricityLookup,sampleElectricityId} from './bills-catalogue.mjs';
export const BRAND_FILES=providerAssets;
export const logo=name=>brandImage(name,{size:40});
export const logoMark=name=>brandImage(name,{size:28,className:'provider-logo provider-logo-sm'});
export const EXPLORE=[{id:'data',title:'Buy data and airtime',wide:true,logos:['MTN','Airtel']},{id:'electricity',title:'Electricity',subtitle:'Prepaid and postpaid',logos:['Ikeja Electric']},{id:'tv',title:'TV',subtitle:'Television subscriptions',icons:['Tv']},{id:'betting',title:'Betting',subtitle:'Betting wallet top-ups',icons:['Trophy']},{id:'other',title:'Other',subtitle:'Loans, investments, savings and more',icons:['Landmark','ShieldCheck','TrendingUp']}];
export function exploreGrid({Icon}){
  const tiles=EXPLORE.map(item=>{
    const art=item.logos?item.logos.map(logoMark).join(''):item.icons.map(icon=>`<span class="bento-icon">${Icon(icon)}</span>`).join('');
    return walletTile({...item,action:'wpage:'+item.id,art:art+(item.id==='data'?'<small>MTN & Airtel</small>':'')},Icon);
  });
  return '<div class="wallet-bento" aria-label="Explore services">'+tiles.join('')+'</div>';
}
export function walletActions({Icon,earnContent}){return `<div class="wallet-primary-actions"><button class="button wallet-primary" data-action="add-money">${Icon('Plus')}<span>Fund wallet</span></button><button class="button wallet-secondary" data-action="wpage:send">${Icon('Send')}<span>Send money</span></button></div>${earnContent??'<button class="option-row earn-entry" data-action="earn">Earn</button>'}`;}
export const serviceDefaults=id=>id==='data'?{seg:'airtime',provider:'MTN',phone:RULES.phone,amount:'',bundle:''}:id==='electricity'?{provider:'Ikeja Electric',electricityType:'prepaid',meter:'',amount:''}:id==='send'?{bank:'',account:'',amount:''}:{};
export function validateService(id,d,balance){const kind=id==='data'?(d.seg==='data'?'data':'airtime'):id==='electricity'?'electricity':'send';const plan=CATALOG.data.find(b=>b.id===d.bundle);const task={kind,amount:kind==='data'?String(plan?.amount||''):String(d.amount||''),provider:d.provider||'',phone:String(d.phone||'').replace(/\s/g,''),forWho:'other',meter:String(d.meter||'').replace(/\s/g,''),electricityType:d.electricityType,bank:d.bank||'',accountNumber:String(d.account||'').replace(/\s/g,''),accountStatus:accountLookup(d.bank,d.account).status,bundle:d.bundle||''};const errors=validatePurchase({balance},task);if(kind==='data'&&!plan)delete errors.amount;if(errors.accountNumber){errors.account=errors.accountNumber;delete errors.accountNumber;const lookup=accountLookup(task.bank,task.accountNumber);if(lookup.error)errors.account=lookup.error;}return errors;}
export function serviceMessage(id,d){
 if(id==='data')return d.seg==='data'
  ?`Buy ${d.provider} data for ${d.phone}`
  :`Buy ${d.provider} airtime for ${d.phone} for ${d.amount} naira`;
 if(id==='electricity')return `Pay ${d.provider} ${d.electricityType||'prepaid'} electricity for ${d.amount} naira`;
 if(id==='send')return `Send ${d.amount} naira to ${d.bank} account ${d.account} from my number ${RULES.phone}`;
 return '';
}

export function servicePatch(id,d){
 if(id==='data')return d.seg==='data'
  ?{provider:d.provider,bundle:d.bundle,phone:String(d.phone||'').replace(/\s/g,''),forWho:String(d.phone||'').replace(/\s/g,'')===RULES.phone?'me':'other'}
  :{provider:d.provider,amount:String(d.amount),phone:String(d.phone||'').replace(/\s/g,''),forWho:String(d.phone||'').replace(/\s/g,'')===RULES.phone?'me':'other'};
 if(id==='electricity')return {provider:d.provider,meter:String(d.meter).replace(/\s/g,''),amount:String(d.amount),electricityType:d.electricityType||'prepaid'};
 if(id==='send')return {bank:d.bank,accountNumber:String(d.account).replace(/\s/g,''),amount:String(d.amount),phone:RULES.phone,forWho:'me'};
 return {};
}


const field=(name,title,value,errors,{placeholder='',inputmode='numeric',hint='',action=''}={})=>`<div class="service-field form-field"><label for="service-${name}">${title}</label><div class="service-input-wrap">${textInput({attrs:`id="service-${name}" data-wpage="${name}" aria-label="${title}" aria-describedby="service-${name}-hint" ${name==='account'?'maxlength="10"':''}`,value,placeholder,inputmode,invalid:errors[name]})}${action}</div><small id="service-${name}-hint" class="${errors[name]?'service-field-error':'service-field-hint'}" ${errors[name]?'role="alert"':''}>${esc(errors[name]||hint)}</small></div>`;

const shell=(title,body,ui,{subtitle='',footer='',backLabel}={})=>`<section class="page-view service-page">${pageHeader({title,subtitle,backLabel:backLabel||(ui.serviceReturn==='home'?'Back to Kamso':'Back to wallet'),className:'service-head'},ui)}<div class="service-body">${body}</div>${footer?`<footer class="floating-action-bar service-footer">${footer}</footer>`:''}</section>`;
export function transferRows(records,saved,tab,query,ui){const rows=transferRecipients(records,saved,tab,query);return rows.length?rows.map(r=>{
 const key=`${encodeURIComponent(r.bank)}:${r.account}`;
 const row=activityRow({action:`transfer-recipient:${key}`,title:r.name,subtitle:`${r.account} · ${r.bank}`,leading:`<span class="transaction-icon recipient-brand">${brandImage(r.bank)}</span>`,trailing:`<span class="recipient-select-icon">${ui.Icon('ChevronRight')}</span>`,className:'transfer-recipient-row',variant:'list'});
 if(tab!=='saved')return row;
 return `<div class="saved-beneficiary"><div class="beneficiary-front">${row}<button type="button" class="icon-button beneficiary-actions" data-action="beneficiary-actions" aria-label="Actions for ${esc(r.name)}" aria-expanded="false">${ui.Icon('MoreHorizontal')}</button></div><button type="button" class="beneficiary-delete" data-action="beneficiary-delete:${key}" aria-label="Delete beneficiary ${esc(r.name)}" disabled tabindex="-1" aria-hidden="true">Delete</button></div>`;
}).join(''):emptyState({icon:tab==='saved'?'Users':'Clock',title:query?'No matching recipients':tab==='saved'?'No beneficiaries yet':'No contacts yet',detail:query?'Try another name or account number.':tab==='saved'?'Saved recipients will appear here.':'People you have paid in this demo will appear here. Enter an account above to get started.'},ui);}

export function servicePage(id,d,errors,ui={}){const {Icon,IB,Button,records=[],saved=[],recipientTab='saved',recipientQuery='',balanceControl=''}=ui;const numberField=(name,title,value,errors,opts={})=>field(name,title,value,errors,{...opts,action:numberActions(value,name==='account'?'accountNumber':name,'service',{Icon})});
 if(id==='other')return shell('Other',`<div class="service-list">${SERVICES.filter(item=>['loans','save','invest'].includes(item.id)).map(item=>`<div class="service-list-row"><span class="service-list-icon">${Icon(item.icon)}</span><span class="service-list-copy"><strong>${item.title}</strong><small>${item.summary}</small></span><span class="service-tag">Coming soon</span></div>`).join('')}${['Buy gift cards','Sell gift cards','Buy crypto','Sell crypto'].map(title=>`<div class="service-list-row"><span class="service-list-icon">${Icon('Wallet')}</span><span class="service-list-copy"><strong>${title}</strong></span><span class="service-tag">Coming soon</span></div>`).join('')}</div>`,ui,{footer:Button('Back to wallet','wpage-back','quiet')});
 if(['other','tv','betting'].includes(id)){const titles={other:'Other',tv:'TV',betting:'Betting'},icon={other:'Landmark',tv:'Tv',betting:'Trophy'};return shell(titles[id],`<div class="service-preview"><span class="service-preview-icon">${Icon(icon[id])}</span><h2>Coming soon</h2><p>${id==='other'?'Explore loans, savings and investments.':id==='tv'?'Television subscription payments.':'Betting wallet top-ups.'} This service is not connected in the demo.</p></div>`,ui,{footer:Button('Back to wallet','wpage-back','quiet')});}
 if(id==='data'){
  const options=[['MTN','MTN'],['Airtel','Airtel']];
  const data=d.seg==='data';
  const network=providerChoices(options,d.provider,'wpage-provider',ui,'Select provider');
  const tabs=pillTabs([['airtime','Airtime'],['data','Data']],d.seg,'wpage-seg','What to buy');
  const phone=numberField('phone','Phone number',d.phone,errors,{placeholder:'08030000204',hint:data?'Choose the number’s current network.':''});
  const plans=CATALOG.data.filter(plan=>plan.provider===d.provider).map(plan=>
    '<button class="bundle-option '+(d.bundle===plan.id?'selected':'')+'" data-action="wpage-bundle:'+plan.id+'" aria-pressed="'+(d.bundle===plan.id)+'"><span><strong>'+plan.name+'</strong><small>'+plan.terms+'</small></span><strong>₦'+plan.amount.toLocaleString('en-NG')+'</strong>'+(d.bundle===plan.id?Icon('CircleCheck'):'')+'</button>').join('');
  const purchase=data?'<section class="service-group data-plan-list"><h2>Data plans</h2><p class="service-note">Sample plans · One time purchase</p>'+plans+'</section>':field('amount','Amount (₦)',d.amount,errors,{placeholder:'100',hint:'Minimum ₦100.'});
  return shell('Data & Airtime',tabs+'<div class="service-tab-content">'+network+phone+purchase+'</div>',ui,{footer:Button('Continue','wpage-continue')+actionErrors(errors,ui,'service')});
 }
 if(id==='electricity'){
  const type=d.electricityType||'prepaid', idLabel=electricityLabel(type);
  const verified=d.verifiedBill&&d.verifiedBill===String(d.meter||'').replace(/\s/g,'');
  const bill=verified?electricityLookup(d.provider,type,d.verifiedBill):null;
  const tabs=pillTabs([['prepaid','Prepaid'],['postpaid','Postpaid']],type,'wpage-bill-type','Billing type');
  const disco=providerChoices([['Ikeja Electric','Ikeja Electric']],d.provider,'wpage-provider',ui,'Electricity provider');
  const idField=type==='prepaid'?numberField:field;
  const identifier=idField('meter',idLabel,d.meter,{...errors,meter:d.billError||errors.meter},{placeholder:sampleElectricityId[type],hint:'Sample '+idLabel.toLowerCase()+': '+sampleElectricityId[type]+'.'});
  const confirmed=bill&&!bill.error?
    '<div class="verified-account">'+Icon('CircleCheck')+'<span>'+esc(bill.name)+'</span></div>':'';
  const payment=type==='postpaid'?(bill?.due?'<div class="service-group"><h2>Amount due</h2><strong>₦'+bill.due.toLocaleString('en-NG')+'</strong><p class="service-note">Full payment for this sample bill.</p></div>':''):
    field('amount','Amount (₦)',d.amount,errors,{placeholder:'1000',hint:'Minimum ₦1,000 for this sample meter.'});
  return shell('Electricity',tabs+'<div class="service-tab-content">'+disco+identifier+'<div class="bill-lookup">'+Button('Verify '+(type==='postpaid'?'account':'meter'),'wpage-bill-lookup','quiet')+
    '<div id="bill-lookup-result">'+confirmed+'</div></div><div id="bill-payment">' + (confirmed?payment:'') + '</div></div>',
    ui,{footer:Button('Continue','wpage-continue')+actionErrors(errors,ui,'service')});
 }
 const lookup=accountLookup(d.bank,d.account),lookupHtml=d.lookupPhase==='checking'?`<div class="account-lookup" aria-busy="true"><span class="skeleton-line"></span><small>Checking demo account…</small></div>`:d.lookupPhase==='done'?`<div class="account-lookup ${lookup.status==='verified'?'verified':'invalid'}" role="status">${Icon(lookup.status==='verified'?'CircleCheck':'CircleAlert')}<span>${esc(lookup.name||lookup.error)}</span></div>`:'';
 const amount=field('amount','Amount (₦)',d.amount,errors,{placeholder:'100',inputmode:'decimal',hint:'Minimum ₦100.'});
 const access=ui.sendPreview?'<div class="send-preview-balance">'+balanceControl+
   '<span class="send-preview-tier">Tier '+ui.tier.id+' · '+esc(ui.tier.name)+'</span></div>'+
   '<p class="service-note">'+(ui.hideBalance?'You can send up to your available wallet balance in this preview.':'Available to send in this preview: ₦'+(ui.available/100).toLocaleString('en-NG',{maximumFractionDigits:2})+'.')+'</p>':balanceControl;
 if(ui.sendPreview&&d.step==='amount')return shell('Enter amount',actionErrors(errors,ui,'service')+access+
   '<section class="service-group send-preview-recipient" aria-label="Recipient"><span class="option-thumbnail">'+brandImage(d.bank,{size:36})+'</span><div><small>Sending to</small><strong>'+esc(lookup.name)+'</strong><small>'+esc(d.bank)+' · '+esc(d.account)+'</small></div></section>'+
   amount,ui,{backLabel:'Back to recipient',footer:Button('Review transfer','wpage-continue','primary')});
 const banks=recentBanks(records),bankRow=banks.length?providerChoices(banks.map(name=>[name,name]),d.bank,'wpage-bank',ui,'Recent banks'):'<section class="provider-group"><h2>Recent banks</h2><p class="service-note">Your recent banks will appear here after a transfer.</p></section>';
 return shell('Send money',actionErrors(errors,ui,'service')+access+bankRow+numberField('account','Account number',d.account,errors,{placeholder:'10 digit account number',hint:'Demo account: 1234567890.'})+`<div class="service-field"><span>Bank institution</span><button type="button" class="select-trigger bank-picker-trigger" data-action="wpage-bank-toggle" aria-haspopup="dialog" aria-label="Bank institution: ${esc(d.bank||'Choose')}"><span class="selected-option-label">${d.bank?`<span class="option-thumbnail">${brandImage(d.bank,{size:28})}</span>`:''}${esc(d.bank||'Choose bank')}</span>${Icon('ChevronDown')}</button>${errors.bank?`<small class="service-field-error">${esc(errors.bank)}</small>`:''}</div><div id="transfer-lookup">${lookupHtml}</div>`+(ui.sendPreview?'':amount)+`${secondaryOptions([['saved','Beneficiaries'],['recent','My contacts']],recipientTab,'transfer-tab','Recipient list','transfer-recipient-tabs')}<label class="recipient-search-field">${Icon('Search')}<input id="transfer-recipient-search" aria-label="Search recipients" placeholder="Search name or account number" value="${esc(recipientQuery)}"></label><div id="transfer-recipient-results">${transferRows(records,saved,recipientTab,recipientQuery,ui)}</div><p class="service-note">Demo bank lookup. Review the recipient and amount before you approve payment.</p>`,ui,{footer:Button(ui.sendPreview?'Next':'Review transfer','wpage-continue','primary')});
}
