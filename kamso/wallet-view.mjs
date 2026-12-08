import {SERVICES} from './profile-model.mjs';
import {RULES,CATALOG,LIVE,money,validate as validatePurchase,accountLookup} from './model.mjs';
import {providerAssets} from './provider-assets.mjs';
import {actionErrors,escapeHTML as esc,brandImage,pageHeader,providerChoices,textInput,activityRow,emptyState,pillTabs,secondaryOptions,numberActions,walletTile,payCard} from './ui-components.mjs';
import {transferRecipients,recentAccounts,sentToday,likelyBanks} from './beneficiaries.mjs';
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


const field=(name,title,value,errors,{placeholder='',inputmode='numeric',hint='',action='',below}={})=>`<div class="service-field form-field"><label for="service-${name}">${title}</label><div class="service-input-wrap">${textInput({attrs:`id="service-${name}" data-wpage="${name}" aria-label="${title}" aria-describedby="${below===undefined||errors[name]?`service-${name}-hint`:'transfer-lookup'}" ${name==='account'?'maxlength="10"':''}`,value,placeholder,inputmode,invalid:errors[name]})}${action}</div>${below===undefined||errors[name]?`<small id="service-${name}-hint" class="${errors[name]?'service-field-error':'service-field-hint'}" ${errors[name]?'role="alert"':''}>${esc(errors[name]||hint)}</small>`:''}${below??''}</div>`;

const shell=(title,body,ui,{subtitle='',footer='',backLabel,right=''}={})=>`<section class="page-view service-page">${pageHeader({title,subtitle,right,backLabel:backLabel||(ui.serviceReturn==='home'?'Back to Kamso':'Back to wallet'),className:'service-head'},ui)}<div class="service-body">${body}</div>${footer?`<footer class="floating-action-bar service-footer">${footer}</footer>`:''}</section>`;
export function transferRows(records,saved,tab,query,ui){const rows=tab==='recent'?recentAccounts(records,query.trim()?Infinity:7,query):transferRecipients(records,saved,tab,query);return rows.length?rows.map(r=>{
 const key=`${encodeURIComponent(r.bank)}:${r.account}`;
 const row=activityRow({action:`transfer-recipient:${key}`,title:r.name,subtitle:`${r.account} · ${r.bank}`,leading:`<span class="transaction-icon recipient-brand">${brandImage(r.bank)}</span>`,trailing:`<span class="recipient-select-icon">${ui.Icon('ChevronRight')}</span>`,className:'transfer-recipient-row',variant:'list'});
 if(tab!=='saved')return row;
 return `<div class="saved-beneficiary"><div class="beneficiary-front">${row}<button type="button" class="icon-button beneficiary-actions" data-action="beneficiary-actions" aria-label="Actions for ${esc(r.name)}" aria-expanded="false">${ui.Icon('MoreHorizontal')}</button></div><button type="button" class="beneficiary-delete" data-action="beneficiary-delete:${key}" aria-label="Delete beneficiary ${esc(r.name)}" disabled tabindex="-1" aria-hidden="true">Delete</button></div>`;
}).join(''):emptyState({icon:tab==='saved'?'Users':'Clock',title:query?'No matching recipients':tab==='saved'?'No beneficiaries yet':'No recent accounts yet',detail:query?'Try another name or account number.':tab==='saved'?'Saved recipients will appear here.':'Accounts you send to will appear here.'},ui);}

const stepBars=step=>'<span class="send-steps" role="img" aria-label="Step '+step+' of 2"><i class="on"></i><i'+(step===2?' class="on"':'')+'></i></span>';
// Tier and what is left of today's limit, as one bar that opens the limits.
function limitRow(limit,ui){
 if(!limit)return '';
 const capped=limit.daily!==null,left=capped?'₦'+naira(limit.left)+' left today':'No set daily send limit',total=capped?'of ₦'+naira(limit.daily):'';
 return '<button type="button" class="send-limit" data-action="profile-tiers" aria-label="Tier '+ui.tier.id+' '+esc(ui.tier.name)+', '+left+(total?' '+total:'')+', view limits"><span class="send-tier">Tier '+ui.tier.id+'</span><span class="send-meter">'+(capped?'<span class="send-meter-line" aria-hidden="true"><b style="width:'+Math.round(limit.left/limit.daily*100)+'%"></b></span>':'')+'<small><strong>'+left+'</strong><span>'+total+'</span></small></span>'+ui.Icon('ChevronRight')+'</button>';
}
const shortBank=name=>name.replace(/\s*\(.*\)|\s+(Digital Services Limited|Microfinance Bank|MFB|of Nigeria|Bank)\b/gi,'').trim();
// Icons for the banks a complete account number most likely belongs to; tapping one fills the bank field.
export function likelyBankRow(d,ui){
 const banks=likelyBanks(d.account,{banks:ui.banks,codes:ui.bankCodes,records:ui.records,saved:ui.saved});
 return banks.length?'<div class="likely-banks" role="group" aria-label="Likely banks"><span>Likely banks</span><div class="likely-row">'+banks.map(bank=>'<button type="button" class="likely-bank" data-action="wpage-bank:'+esc(bank)+'" aria-pressed="'+(d.bank===bank)+'" aria-label="'+esc(bank)+'"><span class="likely-mark">'+(brandImage(bank,{size:34})||esc(shortBank(bank).slice(0,2).toUpperCase()))+'</span><small>'+esc(shortBank(bank))+'</small></button>').join('')+'</div></div>':'';
}
// The last look before PIN: who it is for, the total leaving the wallet, and what is left after.
export function purchaseReview(t,{Icon,balance,extraFee=0,live=false}){
 const plan=CATALOG[t.kind]?.find(item=>item.id===t.bundle),provider=t.provider||plan?.provider||'MTN',brand=t.kind==='send'?t.bank:provider;
 const fee=t.quote.fee+extraFee,total=t.quote.total+extraFee,naira=minor=>'₦'+money(minor);
 const own=t.forWho==='me',terms=String(t.quote.terms||'').replace(/\.$/,'');
 const type=t.electricityType==='postpaid'?'Postpaid':'Prepaid';
 const [item,name,detail]=t.kind==='send'?['Amount sent',t.accountName,t.bank+' · '+t.accountNumber]
  :t.kind==='electricity'?[type+' electricity',t.meterName||type+' meter',provider+' · '+electricityLabel(t.electricityType)+' '+t.meter]
  :[provider+' '+(t.kind==='airtime'?'airtime':t.kind==='data'?(plan?.name||'')+' data':plan?.name||'bundle'),t.recipientName||t.phone,[t.recipientName?t.phone:own?'My number':'Someone else',terms].filter(Boolean).join(' · ')];
 return payCard({total:naira(total),rows:[[item,naira(t.quote.amount)],['Fee',naira(fee)]],to:{mark:brandImage(brand,{size:36})||Icon('Wallet'),name:name||'',detail}})+
  '<dl><div class="fact"><dt>Wallet balance after</dt><dd>'+naira(balance-total)+'</dd></div></dl>'+
  '<p class="small muted review-note">'+(live?'Test payment. No real money moves.':'Demo payment. No real money moves.')+'</p>';
}
// Shown under the account number until the bank's answer takes its place. Dev has no sample account.
export const accountHint=()=>LIVE.on?'':'<small class="service-field-hint">Demo account: 1234567890.</small>';
export function servicePage(id,d,errors,ui={}){const {Icon,IB,Button,records=[],saved=[],recipientTab='recent',recipientQuery='',balanceControl=''}=ui;const numberField=(name,title,value,errors,opts={})=>field(name,title,value,errors,{...opts,action:numberActions(value,name==='account'?'accountNumber':name,'service',{Icon})});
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
 const lookup=accountLookup(d.bank,d.account),lookupHtml=d.lookupPhase==='checking'||lookup.status==='checking'?`<div class="account-lookup" aria-busy="true"><span class="skeleton-line"></span><small>${LIVE.on?'Checking account…':'Checking demo account…'}</small></div>`:d.lookupPhase==='done'?`<div class="account-lookup ${lookup.status==='verified'?'verified':'invalid'}" role="status">${Icon(lookup.status==='verified'?'CircleCheck':'CircleAlert')}<span>${esc(lookup.name||lookup.error)}</span></div>`:'';
 const limit=sendLimit(records,ui.tier);
 const wallet='<section class="send-wallet" aria-label="Wallet and limits">'+balanceControl+limitRow(limit,ui)+'</section>';
 if(d.step==='amount'){
  const state=sendAmountState(d,ui);
  const chips=[1000,2000,5000,10000,20000].map(value=>'<button type="button" class="amount-chip" data-action="wpage-amount:'+value+'" aria-pressed="'+(Number(d.amount)===value)+'">₦'+value.toLocaleString('en-NG')+'</button>').join('');
  const shown=amountDisplay(d.amount),error=errors.amount||state.message;
  const keys=['1','2','3','4','5','6','7','8','9','.','0','del'].map(key=>'<button type="button" data-action="wpage-key:'+key+'" aria-label="'+(key==='del'?'Delete digit':key==='.'?'Decimal point':key)+'">'+(key==='del'?Icon('Backspace'):key)+'</button>').join('');
  return shell('Enter amount',actionErrors(errors,ui,'service')+
   '<section class="send-recipient" aria-label="Recipient"><span class="option-thumbnail">'+brandImage(d.bank,{size:36})+'</span><div><small>Sending to</small><strong>'+esc(lookup.name||'')+'</strong><span>'+esc(d.bank)+' · '+esc(d.account)+'</span></div><button type="button" class="send-change" data-action="wpage-back">Change</button></section>'+
   '<section class="amount-focus"><label for="service-amount">How much?</label><div class="amount-entry"><span aria-hidden="true">₦</span><input id="service-amount" data-wpage="amount" inputmode="none" autocomplete="off" maxlength="12" placeholder="0" aria-describedby="send-amount-status" aria-invalid="'+Boolean(error)+'" style="width:'+amountWidth(shown)+'" value="'+esc(shown)+'"></div><p id="send-amount-status" role="status">'+esc(error)+'</p></section>'+
   '<div class="amount-chips" role="group" aria-label="Quick amounts">'+chips+'</div>'+wallet+
   '<div class="amount-keypad" role="group" aria-label="Amount keypad">'+keys+'</div>',
   ui,{backLabel:'Back to recipient',footer:sendCta('Continue',state.ok),right:stepBars(2)});
 }
 return shell('Send money',actionErrors(errors,ui,'service')+wallet+numberField('account','Account number',d.account,errors,{placeholder:'10 digit account number',below:'<div id="transfer-lookup">'+(lookupHtml||(errors.account?'':accountHint()))+'</div>'})+`<div id="transfer-likely">${likelyBankRow(d,ui)}</div><div class="service-field"><span>Bank institution</span><button type="button" class="select-trigger bank-picker-trigger" data-action="wpage-bank-toggle" aria-haspopup="dialog" aria-label="Bank institution: ${esc(d.bank||'Choose')}"><span class="selected-option-label">${d.bank?`<span class="option-thumbnail">${brandImage(d.bank,{size:28})}</span>`:''}${esc(d.bank||'Choose bank')}</span>${Icon('ChevronDown')}</button>${errors.bank?`<small class="service-field-error">${esc(errors.bank)}</small>`:''}</div>`+`${secondaryOptions([['recent','Recent'],['saved','Beneficiaries']],recipientTab,'transfer-tab','Recipient list','transfer-recipient-tabs')}<label class="recipient-search-field">${Icon('Search')}<input id="transfer-recipient-search" aria-label="Search recipients" placeholder="Search name or account number" value="${esc(recipientQuery)}"></label><div id="transfer-recipient-results">${transferRows(records,saved,recipientTab,recipientQuery,ui)}</div><p class="service-note">${LIVE.on?'Check the name before you send.':'Demo bank lookup.'} You review and approve with your PIN before any money moves.</p>`,ui,{footer:sendCta('Enter amount',recipientReady(d)),right:stepBars(1)});
}
// The amount is typed on the in-app keypad: digits grouped for reading, stored plain.
export const amountDisplay=raw=>{const [whole,...rest]=String(raw||'').split('.');return whole.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(rest.length?'.'+rest.join('.'):'');};
export const amountWidth=shown=>Math.max(1,[...shown].reduce((total,c)=>total+(c===','||c==='.'?.45:1),0))+.2+'ch';
export function amountKey(raw,key){
 const current=String(raw||'');
 if(key==='del')return current.slice(0,-1);
 if(key==='.')return current.includes('.')?current:(current||'0')+'.';
 if(!/^\d$/.test(key))return current;
 const [whole,decimals]=current.split('.');
 if(decimals!==undefined)return decimals.length>=2?current:current+key;
 if(whole==='0')return key;
 return whole.length>=7?current:current+key;
}
const naira=value=>value.toLocaleString('en-NG',{maximumFractionDigits:2});
const sendCta=(label,ready)=>'<button type="button" class="button primary" data-action="wpage-continue"'+(ready?'':' disabled')+'><span>'+label+'</span></button>';
export function sendLimit(records,tier){if(!tier)return null;if(tier.sendDaily===null)return {daily:null,used:0,left:Infinity};const used=sentToday(records)/100;return {daily:tier.sendDaily,used,left:Math.max(0,tier.sendDaily-used)};}
// Step one is complete only once the bank has confirmed the account name.
export function recipientReady(d){return d.lookupPhase==='done'&&accountLookup(d.bank,d.account).status==='verified';}
export function sendAmountState(d,ui){
 const value=Number(d.amount),limit=sendLimit(ui.records||[],ui.tier);
 if(!String(d.amount||'').trim())return {ok:false,message:''};
 if(!/^\d+(\.\d{1,2})?$/.test(String(d.amount))||!(value>0))return {ok:false,message:'Use a valid amount.'};
 if(value<100)return {ok:false,message:'The minimum is ₦100.'};
 if(ui.available!==undefined&&value*100>ui.available)return {ok:false,message:'That is more than your wallet balance.'};
 if(limit&&value>limit.left)return {ok:false,message:'That is above your ₦'+naira(limit.daily)+' daily limit. Upgrade your tier to send more.'};
 return {ok:true,message:''};
}
