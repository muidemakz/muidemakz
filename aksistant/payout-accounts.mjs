import {escapeHTML as esc,pageHeader,textInput,brandImage,optionRows} from './ui-components.mjs';
import {icon3d} from './icon3d.mjs?v=3d3';
import {previewCode,verificationCodeBody,verificationSubmit,bindVerificationCode} from './preview-verification.mjs';
import {sendPhoneCode,phoneToken} from './firebase-phone.mjs';
import {moneyApi} from './money-client.mjs';
import {confirmationSheet} from './onboarding-view.mjs?v=confirmation-sheets';

// Payout accounts: where earnings are withdrawn to. Each must be in the member's verified (BVN) name.
// Up to three, one default; a new account waits 24 hours (except the first); every change needs the
// payment PIN and an SMS code. Dev uses Monnify through the server; the design sandbox keeps sample
// accounts on this device and runs the same screens.
export const PAYOUT_LIMIT=3;
const WAIT=24*3600_000;
const STORE='kamso-preview-payouts-v1';
const SAMPLE_BANKS=['Access Bank','First Bank','GTBank','Kuda Microfinance Bank','Moniepoint Microfinance Bank','OPay','PalmPay','United Bank for Africa','Wema Bank','Zenith Bank']
 .map((name,index)=>({name,code:String(100+index)}));
const masked=number=>'••••'+String(number).slice(-4);
const nameParts=value=>String(value||'').normalize('NFKD').replace(/[^\p{L}\s]/gu,' ').toLowerCase().split(/\s+/).filter(Boolean);
const matches=(accountName,legalName)=>{const legal=nameParts(legalName),have=new Set(nameParts(accountName));return legal.length>=2&&[legal[0],legal.at(-1)].every(part=>have.has(part));};
const readyIn=at=>{const hours=Math.ceil((at-Date.now())/3600_000);return hours<=1?'Ready within the hour':'Ready in '+hours+' hours';};

export function createPayouts({live,phone,legalName,tier,render,renderOverlay,open,close,announce,Icon,IB,Button,verifyPin}){
 let accounts=null,banks=null,loadError='',draft=null;
 const sampleRead=()=>{try{const list=JSON.parse(localStorage.getItem(STORE));return Array.isArray(list)?list:[];}catch{return [];}};
 const sampleWrite=list=>{try{localStorage.setItem(STORE,JSON.stringify(list));}catch{}accounts=list;};

 async function load(){
  loadError='';
  if(!live()){accounts=sampleRead();return;}
  try{accounts=(await moneyApi.payoutAccounts()).accounts;}catch(error){loadError=error.message;accounts=accounts||[];}
 }
 async function loadBanks(){
  if(banks)return banks;
  banks=live()?(await moneyApi.payoutBanks()).banks:SAMPLE_BANKS;
  return banks;
 }
 // Sample answers: any 10 digits match the verified name, except two numbers kept for the error cases.
 async function lookup(bank,number){
  if(live())return moneyApi.payoutLookup({bankCode:bank.code,accountNumber:number});
  await new Promise(resolve=>setTimeout(resolve,500));
  if(number==='1111111111')throw Error('No account matched this number at this bank. Check both and try again.');
  const accountName=number==='0000000000'?'CHINEDU EZE':String(legalName()||'').toUpperCase();
  return {accountName,nameMatch:matches(accountName,legalName())};
 }
 const isDev=()=>live();

 // Overview row in Profile.
 function summary(){
  const main=accounts?.find(account=>account.isDefault);
  return main?main.bankName+' '+masked(main.accountNumber)+' · Default':'Where your earnings are paid';
 }

 function listPage(){
  const header=pageHeader({title:'Payout accounts',back:'profile-overview',backLabel:'Back to profile',className:'profile-page-title'},{IB});
  if(tier()<1)return '<section class="profile-layout">'+header+'<div class="profile-page"><div class="earn-setup-content earn-role-overview">'+icon3d('bank-lock',{size:'md'})+
   '<h2>Verify your identity first</h2><p>Payout accounts must be in your verified name. Complete Tier 1 with your BVN and a selfie, then add an account.</p>'+
   '<div class="earn-setup-action">'+Button('Continue verification','profile-verify:1','primary','ArrowRight')+'</div></div></div></section>';
  if(!accounts)return '<section class="profile-layout">'+header+'<div class="profile-page"><p class="muted" role="status">Loading your payout accounts…</p></div></section>';
  const row=account=>{
   const waiting=account.readyAt>Date.now();
   const status=account.isDefault?'<span class="verification-pill" data-status="Completed">Default</span>':
    waiting?'<span class="verification-pill" data-status="Pending">'+readyIn(account.readyAt)+'</span>':'';
   return '<button class="profile-row" data-action="payout-manage:'+esc(account.id)+'"><span class="profile-row-icon">'+brandImage(account.bankName,{size:28})+'</span>'+
    '<span class="profile-row-copy"><strong>'+esc(account.bankName)+' '+masked(account.accountNumber)+'</strong><small>'+esc(account.accountName)+
    (account.nameMatch===false?' · Name differs from your BVN (Dev only)':'')+'</small></span>'+status+Icon('ChevronRight')+'</button>';
  };
  const full=accounts.length>=PAYOUT_LIMIT;
  return '<section class="profile-layout">'+header+'<div class="profile-page">'+
   '<p class="payout-intro">Withdrawals go to your default account. Each account must be in your verified name, <strong>'+esc(legalName())+'</strong>.</p>'+
   (loadError?'<p class="field-error" role="alert">'+esc(loadError)+'</p>':'')+
   (accounts.length?'<section class="profile-section payout-list"><div class="profile-group">'+accounts.map(row).join('')+'</div></section>':
    '<div class="profile-notice">'+icon3d('bank',{size:'xs'})+'<p>No payout account yet. Add one to withdraw your earnings.</p></div>')+
   '<div class="earn-setup-action">'+Button(full?'Up to 3 accounts':'Add payout account','payout-add','primary','Plus',full)+'</div>'+
   '<p class="small muted">New accounts can be used 24 hours after you add them. Adding, removing or changing your default needs your payment PIN and an SMS code.</p>'+
   (isDev()?'':'<div class="profile-notice">'+Icon('CircleHelp')+'<p>Sample accounts in this preview. Use 0000000000 to see a name that doesn’t match, or 1111111111 for an account that isn’t found.</p></div>')+
   '</div></section>';
 }

 function addPage(){
  const d=draft||{};
  const lookupRow=d.checking?'<p class="service-field-hint" role="status">Checking the account…</p>':
   d.error?'<p class="service-field-error" role="alert">'+esc(d.error)+'</p>':
   d.accountName?'<div class="entry-verification-steps payout-name"><p><strong>Account name</strong><span>'+esc(d.accountName)+'</span></p>'+
    '<p><strong>Your verified name</strong><span>'+esc(legalName())+'</span></p></div>'+
    (d.nameMatch?'<p class="service-field-hint">The names match.</p>':
     isDev()?'<p class="service-field-error" role="alert">The names don’t match. Live Aksistant refuses this account; Dev allows it because Monnify’s and Dojah’s test people differ.</p>':
     '<p class="service-field-error" role="alert">This account is in the name '+esc(d.accountName)+'. Add an account in your verified name, '+esc(legalName())+'.</p>'):'';
  const ready=d.accountName&&(d.nameMatch||isDev())&&!d.checking;
  return '<section class="profile-layout">'+pageHeader({title:'Add payout account',back:'payout-list',backLabel:'Back to payout accounts',className:'profile-page-title'},{IB})+
   '<div class="profile-page payout-add">'+
   '<div class="service-field"><span>Bank</span><button type="button" class="select-trigger bank-picker-trigger" data-action="payout-bank" aria-haspopup="dialog" aria-label="Bank: '+esc(d.bank?.name||'Choose')+'">'+
    '<span class="selected-option-label">'+(d.bank?'<span class="option-thumbnail">'+brandImage(d.bank.name,{size:28})+'</span>':'')+esc(d.bank?.name||'Choose bank')+'</span>'+Icon('ChevronDown')+'</button></div>'+
   '<div class="service-field form-field"><label for="payout-number">Account number</label><div class="service-input-wrap">'+
    textInput({attrs:'id="payout-number" data-payout-number maxlength="10" aria-describedby="payout-lookup"',value:d.number||'',placeholder:'10 digit account number',inputmode:'numeric',invalid:Boolean(d.error)})+'</div></div>'+
   '<div id="payout-lookup">'+lookupRow+'</div>'+
   '<div class="earn-setup-action">'+Button('Continue','payout-continue','primary','ArrowRight',!ready)+'</div></div></section>';
 }

 // Confirm sheet: payment PIN, then the SMS code, then the change is made.
 function confirmSheet(sheet){
  const what=sheet.op==='add'?'Add '+sheet.label:sheet.op==='default'?'Make '+sheet.label+' your default':'Remove '+sheet.label;
  if(sheet.step==='working')return {title:'Confirm change',body:'<div class="auth-checking" role="status">'+Icon('Lock')+'<strong>Saving your payout account…</strong></div>'};
  if(sheet.step==='code'){
   return {title:'Enter the SMS code',body:'<div class="payment-pin"><div class="payment-pin-summary"><span>'+esc(what)+'</span></div></div>'+
    verificationCodeBody(sheet.challenge,String(phone()).slice(0,4)+'******'+String(phone()).slice(-4),{split:true})+
    (sheet.error?'<p class="field-error" role="alert">'+esc(sheet.error)+'</p>':''),
    actions:Button('Cancel','close','quiet')+verificationSubmit('Confirm')};
  }
  const key=digit=>'<button type="button" class="pin-key" data-action="payout-digit:'+digit+'">'+digit+'</button>';
  return {title:'Confirm with your PIN',body:'<div class="payment-pin"><div class="payment-pin-summary"><span>'+esc(what)+'</span></div>'+
   '<p>Enter your 4 digit payment PIN. We’ll then send a code to your phone.</p>'+
   '<div class="entry-code-cells payment-code-cells" data-pin-count="'+(sheet.pin||'').length+'" aria-label="'+(sheet.pin||'').length+' of 4 digits entered" role="status">'+'<i aria-hidden="true"></i>'.repeat(4)+'</div>'+
   '<div class="payment-pin-keys" role="group" aria-label="PIN keypad">'+[1,2,3,4,5,6,7,8,9].map(key).join('')+'<span aria-hidden="true"></span>'+key(0)+
   '<button type="button" class="pin-key" data-action="payout-digit:delete" aria-label="Delete PIN digit">'+Icon('Backspace')+'</button></div>'+
   '<p class="entry-error" data-pin-feedback role="alert">'+esc(sheet.message||'')+'</p></div>',actions:Button('Cancel','close','quiet')};
 }
 function manageSheet(sheet){
  const account=accounts?.find(item=>item.id===sheet.id);
  if(!account)return {title:'Payout account',body:'<p>This account is no longer on your list.</p>',actions:Button('Close','close','quiet')};
  const waiting=account.readyAt>Date.now();
  const status=account.isDefault?'<span class="verification-pill" data-status="Completed">Default</span>':
   waiting?'<span class="verification-pill" data-status="Pending">'+readyIn(account.readyAt)+'</span>':'<span class="verification-pill" data-status="Ready">Ready</span>';
  // The same account card as Wallet details, on a plain surface because this is the member's own bank, not Aksistant.
  return {title:'Payout account',body:'<section class="fund-account-card payout-card"><div class="fund-account-heading"><span class="option-thumbnail">'+brandImage(account.bankName,{size:36})+'</span>'+
   '<span><strong>'+esc(account.bankName)+'</strong><small>'+esc(account.accountName)+'</small></span>'+status+'</div>'+
   // Hidden like the list until the member asks to see it.
   '<div class="fund-account-details"><span><small>Account number</small><strong>'+(sheet.reveal?esc(account.accountNumber):'••••••'+esc(String(account.accountNumber).slice(-4)))+'</strong></span>'+
   IB(sheet.reveal?'Hide account number':'Show account number','payout-reveal',sheet.reveal?'EyeOff':'Eye')+'</div></section>'+
   '<p class="payout-card-note">'+(waiting?'New accounts can be used 24 hours after they’re added.':account.isDefault?'Withdrawals go to this account.':'Make this your default to send withdrawals here.')+'</p>',
   actions:(account.isDefault||waiting?'':Button('Make default','payout-op:default','quiet'))+Button('Remove','payout-op:remove','beneficiary-danger')};
 }

 function removeWarning(sheet){
  const account=accounts?.find(item=>item.id===sheet.id);
  if(!account)return manageSheet(sheet);
  const next=account.isDefault&&accounts.find(item=>item.id!==account.id&&item.readyAt<=Date.now());
  const effect=!account.isDefault?'Withdrawals won’t be affected.':next?'Withdrawals will go to '+next.bankName+' '+masked(next.accountNumber)+' instead.':
   'You won’t be able to withdraw until you add another payout account.';
  return confirmationSheet({title:'Remove payout account?',icon:'Trash2',message:'Remove '+account.bankName+' '+masked(account.accountNumber)+' from your payout accounts? '+effect,
   details:[account.accountName,'If you add it again later, it may take 24 hours before you can use it.'],
   actions:Button('Keep','close','quiet')+Button('Remove','payout-remove-go','beneficiary-danger')},Icon);
 }
 async function startCode(sheet){
  sheet.step='code';sheet.error='';
  if(live()){
   sheet.challenge={remote:true,issued:Date.now()};
   try{await sendPhoneCode(phone());}catch(error){sheet.error=error.message;}
  }else sheet.challenge=previewCode();
  renderOverlay();
  bindCode(sheet);
 }
 function bindCode(sheet){
  const container=document.querySelector('.sheet');
  if(!container)return;
  bindVerificationCode(container,sheet.challenge,token=>void finish(sheet,token),live()?{
   send:()=>sendPhoneCode(phone()),verify:code=>phoneToken({phone:phone()},code),onError:error=>error.message
  }:undefined);
 }
 async function finish(sheet,smsToken){
  sheet.step='working';renderOverlay();
  try{
   if(live()){
    // A PIN approval lasts two minutes and covers one change, so it is renewed right before the change.
    if(!await verifyPin(sheet.pinValue))throw Error('Enter your payment PIN again.');
    const body={smsToken,...(sheet.op==='add'?{bankCode:sheet.bank.code,bankName:sheet.bank.name,accountNumber:sheet.number}:{id:sheet.id})};
    accounts=(await (sheet.op==='add'?moneyApi.payoutAdd(body):sheet.op==='default'?moneyApi.payoutDefault(body):moneyApi.payoutRemove(body))).accounts;
   }else{
    let list=sampleRead();
    const now=Date.now();
    if(sheet.op==='add')list.push({id:'sample_'+now,bankName:sheet.bank.name,accountNumber:sheet.number,accountName:sheet.accountName,nameMatch:true,isDefault:!list.length,addedAt:now,readyAt:list.length?now+WAIT:now});
    if(sheet.op==='default')list=list.map(item=>({...item,isDefault:item.id===sheet.id}));
    if(sheet.op==='remove'){
     const removed=list.find(item=>item.id===sheet.id);
     list=list.filter(item=>item.id!==sheet.id);
     if(removed?.isDefault){const next=list.find(item=>item.readyAt<=now);if(next)next.isDefault=true;}
    }
    sampleWrite(list);
   }
  }catch(error){
   sheet.step='pin';sheet.pin='';sheet.message=error.message;renderOverlay();return;
  }
  const done=sheet.op==='add'?'Payout account added':sheet.op==='default'?'Default account changed':'Payout account removed';
  const detail=sheet.op==='add'?(accounts.length>1?'You can use it 24 hours from now.':'Withdrawals will go to this account.'):sheet.op==='default'?'Withdrawals now go to '+sheet.label+'.':sheet.label+' is no longer on your list.';
  draft=null;
  open('payout-done',null,{title:done,detail});
  announce(done+'.');
 }

 function action(name,id,sheet){
  if(name==='profile-payouts'){void load().then(render);return 'payouts';}
  if(name==='payout-list'){draft=null;return 'payouts';}
  if(name==='payout-add'){
   if(tier()<1||(accounts||[]).length>=PAYOUT_LIMIT)return true;
   draft={};void loadBanks().catch(error=>{draft={...draft,error:error.message};render({scroll:false});});return 'payout-add';
  }
  if(name==='payout-bank'){void loadBanks().then(()=>open('payout-bank'),error=>{draft={...draft,error:error.message};render({scroll:false});});return true;}
  if(name==='payout-bank-select'){const bank=banks?.find(item=>item.code===id);if(bank){draft={...draft,bank,accountName:'',error:''};close(()=>{render({scroll:false});check();});}return true;}
  if(name==='payout-continue'){
   if(!draft?.accountName)return true;
   open('payout-confirm',null,{op:'add',step:'pin',pin:'',bank:draft.bank,number:draft.number,accountName:draft.accountName,label:draft.bank.name+' '+masked(draft.number)});return true;
  }
  if(name==='payout-manage'){open('payout-manage',id);return true;}
  if(name==='payout-reveal'&&sheet?.kind==='payout-manage'){sheet.reveal=!sheet.reveal;renderOverlay();return true;}
  if(name==='payout-op'&&sheet?.kind==='payout-manage'){
   const account=accounts?.find(item=>item.id===sheet.id);
   // Removing is destructive, so it gets a warning first; making an account the default goes straight to the PIN.
   if(account&&id==='remove'){open('payout-remove-warn',account.id);return true;}
   if(account)open('payout-confirm',null,{op:id,step:'pin',pin:'',id:account.id,label:account.bankName+' '+masked(account.accountNumber)});return true;
  }
  if(name==='payout-remove-go'&&sheet?.kind==='payout-remove-warn'){
   const account=accounts?.find(item=>item.id===sheet.id);
   if(account)open('payout-confirm',null,{op:'remove',step:'pin',pin:'',id:account.id,label:account.bankName+' '+masked(account.accountNumber)});return true;
  }
  if(name==='payout-digit'&&sheet?.kind==='payout-confirm'&&sheet.step==='pin'&&!sheet.checking){
   const pin=sheet.pin||'';
   sheet.pin=id==='delete'?pin.slice(0,-1):/^\d$/.test(id)&&pin.length<4?pin+id:pin;
   const dots=document.querySelector('.payment-code-cells');
   if(dots){dots.dataset.pinCount=String(sheet.pin.length);dots.setAttribute('aria-label',sheet.pin.length+' of 4 digits entered');}
   if(sheet.pin.length===4){
    sheet.checking=true;
    const feedback=document.querySelector('[data-pin-feedback]');
    if(feedback)feedback.textContent='Checking PIN…';
    void verifyPin(sheet.pin).then(ok=>{
     sheet.checking=false;
     if(!ok){sheet.pin='';sheet.message='That PIN didn’t match. Try again.';renderOverlay();return;}
     sheet.pinValue=sheet.pin;void startCode(sheet);
    },()=>{sheet.checking=false;sheet.pin='';sheet.message='We couldn’t check your PIN. Try again.';renderOverlay();});
   }
   return true;
  }
  return false;
 }
 // Account number typed: look the account up once it has 10 digits.
 function input(target){
  if(!target.matches?.('[data-payout-number]'))return false;
  target.value=target.value.replace(/\D/g,'').slice(0,10);
  draft={...draft,number:target.value,accountName:'',nameMatch:false,error:''};
  if(target.value.length===10)check();
  else{const slot=document.querySelector('#payout-lookup');if(slot)slot.innerHTML='';syncContinue();}
  return true;
 }
 let epoch=0;
 function check(){
  if(!draft?.bank||!/^\d{10}$/.test(draft.number||''))return;
  const mine=++epoch;
  draft.checking=true;patch();
  void lookup(draft.bank,draft.number).then(found=>{if(mine!==epoch)return;Object.assign(draft,{checking:false,accountName:found.accountName,nameMatch:found.nameMatch,error:''});patch();},
   error=>{if(mine!==epoch)return;Object.assign(draft,{checking:false,accountName:'',error:error.message});patch();});
 }
 // Patch the result row in place so typing is not interrupted.
 function patch(){
  const holder=document.createElement('div');holder.innerHTML=addPage();
  const slot=document.querySelector('#payout-lookup');
  if(slot)slot.innerHTML=holder.querySelector('#payout-lookup').innerHTML;
  syncContinue(holder);
 }
 function syncContinue(holder){
  const fresh=(holder||(()=>{const h=document.createElement('div');h.innerHTML=addPage();return h;})()).querySelector('[data-action="payout-continue"]');
  const current=document.querySelector('[data-action="payout-continue"]');
  if(fresh&&current)current.disabled=fresh.disabled;
 }

 function sheetView(sheet){
  if(sheet.kind==='payout-bank')return {title:'Choose bank',body:'<label class="selection-search">'+Icon('Search')+'<input id="option-search" type="search" aria-label="Search banks" placeholder="Search banks"></label>'+
   optionRows((banks||[]).map(bank=>[bank.code,bank.name]),draft?.bank?.code,'payout-bank-select',{Icon})+'<p class="selection-empty muted small" hidden>No matching banks.</p>',actions:''};
  if(sheet.kind==='payout-confirm')return confirmSheet(sheet);
  if(sheet.kind==='payout-manage')return manageSheet(sheet);
  if(sheet.kind==='payout-remove-warn')return removeWarning(sheet);
  if(sheet.kind==='payout-done')return {title:sheet.title,body:'<div class="success-state kamso-completion"><div class="success-badge">'+Icon('Check')+'</div><h2>'+esc(sheet.title)+'</h2><p>'+esc(sheet.detail)+'</p></div>',
   actions:Button('Done','payout-done-close','primary')};
  return null;
 }
 return {load,summary,listPage,addPage,sheetView,action,input,afterOverlay:sheet=>{if(sheet?.kind==='payout-confirm'&&sheet.step==='code')bindCode(sheet);}};
}
