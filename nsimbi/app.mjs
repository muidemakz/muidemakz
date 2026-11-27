import {vendorShopPage,vendorShopTabs} from './vendor-shop-view.mjs';
import {createEarn,restoreEarn,earnPeriods,storageKey as earnKey} from './earn.mjs';
import {restoreEnrollment,enrolled,acceptEnrollment,enrollmentKey,earnBanner,enrollmentPage} from './earn-enrollment.mjs';
import {categories,offerById} from './shop-pricing.mjs';
import {electricityLabel,electricityLookup,sampleElectricityId} from './bills-catalogue.mjs';
import {walletDock,walletViews} from './commerce-view.mjs';
import {rewardReturnSheet} from './reward-view.mjs';
import * as R from './reward-model.mjs';
import {actionErrors,actionErrorContent,optionRows,providerChoices,choiceThumbnail,textInput,activityRow,emptyState,numberActions,pillTabs} from './ui-components.mjs';
import {BENEFICIARY_STORE,restoreBeneficiaries,saveBeneficiary} from './beneficiaries.mjs';
import {beneficiarySwipe} from './beneficiary-swipe.mjs';
import {signIn} from './sign-in.mjs';
import {recipientOptions} from './recipient-data.mjs';
import {conversation} from './conversation.mjs';
import {mountStage,wirePull} from './pull-motion.mjs';
import {easeScroll,revealInThread} from './scroll-motion.mjs';
import {documentSvg,documentName,documentText} from './share-document.mjs';
import {pngFromSvg} from './document-image.mjs';
import * as P from './profile-model.mjs';
import {profilePage,avatarHTML} from './profile-view.mjs';
import {vendorEntry,vendorPage} from './vendor-view.mjs';
import {vendorKey,restoreVendor,sellerTypes,validateSeller,validateListing,submitSample,readSampleOutcome,emptyListing,hasListingChanges,saveListing} from './vendor-model.mjs';
import * as H from './transaction-history.mjs';
import {historyScreen,historyResults,historyFilterTags,filtersBody,updateFilterControls} from './history-view.mjs';
import {walletActions,exploreGrid,servicePage,serviceDefaults,validateService,serviceMessage,servicePatch,transferRows} from './wallet-view.mjs';
import * as M from './model.mjs';
import {createPdf,createReceiptPdf,createAccountPdf,downloadPdf} from './statement-pdf.mjs';
import {renderIcon as Icon} from './icon-view.mjs';
const app=document.querySelector('#app'),overlay=document.querySelector('#overlay'),announcer=document.querySelector('#announcer');
const beneficiaryGestures=beneficiarySwipe(app);
const STORE='kamso-concept-v3';const FLAW_FEE=(()=>{try{return new URLSearchParams(location.search).get('flaw')==='fee'?150000:0;}catch{return 0;}})();const DEMO_PAY=(()=>{try{return new URLSearchParams(location.search).get('demo')==='1';}catch{return false;}})();
const stored=k=>{try{return localStorage.getItem(k);}catch{return null;}};
let profile=P.restoreProfile(stored(P.PROFILE_STORE)),profileTab='overview',profileReturn='home',profileName='',profileError='';
let vendor=restoreVendor(stored(vendorKey)),vendorStage='',vendorErrors={};
function saveVendor(next) {
  try { localStorage.setItem(vendorKey,JSON.stringify(next)); }
  catch { announce('Your changes could not be saved. Keep this tab open to continue.');return false; }
  vendor=next;
  return true;
}
function showVendor(stage,errors={}) {
  const same=vendorStage===stage && profileTab==='vendor';
  vendorStage=stage;
  vendorErrors=errors;
  profileTab='vendor';
  render({scroll:!same});
  const invalid=app.querySelector('.seller-layout [aria-invalid="true"]');
  const heading=app.querySelector('.seller-layout h1');
  if (invalid) invalid.focus();
  else if (heading) {
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
  }
}
app.addEventListener('click',e=>{
  const [action,id]=e.target.closest('button[data-action]')?.dataset.action?.split(':')||[];
  if (view!=='profile') return;
  if (profileTab==='vendor' && action==='profile-overview') {
    if(earnProfileReturn){returnToEarn();e.stopPropagation();return;}
    profileTab='overview';
    render();
    app.querySelector('[data-action="vendor-open"]')?.focus();
    e.stopPropagation();
    return;
  }
  if (!action?.startsWith('vendor-')) return;
  if (action==='vendor-open') {
    showVendor(vendor.status==='draft'?vendor.step:'workspace');
    return;
  }
  if (profileTab!=='vendor') return;
  if (action==='vendor-review' && vendor.status==='pending') {
    saveVendor(readSampleOutcome(vendor));
    showVendor('workspace');
    announce(vendor.status==='approved'?'Sample verification approved.':'A correction is required.');
  } else if (vendor.status==='draft' && ['vendor-type','vendor-details'].includes(action)) {
    const step=action.slice(7);
    saveVendor({...vendor,step});
    showVendor(step);
  } else if(action==='vendor-new-listing'&&vendor.status!=='draft'&&!hasListingChanges(vendor)){
    if(saveVendor({...vendor,listing:emptyListing(),listingId:''}))showVendor('listing');
  } else if(action==='vendor-view-listing'&&vendor.status!=='draft'&&!hasListingChanges(vendor)){
    const listing=vendor.listings.find(item=>item.id===id);
    if(listing&&saveVendor({...vendor,listing,listingId:id}))showVendor('preview');
  } else if(action==='vendor-save'&&vendorStage==='preview'){
    const next=saveListing(vendor,vendor.listingId||crypto.randomUUID());
    if(next!==vendor&&saveVendor(next)){showVendor('workspace');announce('Listing saved.');}
  } else if(action==='vendor-remove-photo'&&vendorStage==='listing'){
    if(saveVendor({...vendor,listing:{...vendor.listing,photo:''}}))refreshListingPhoto();
  } else if (vendor.status!=='draft' && ['vendor-workspace','vendor-listing'].includes(action)) {
    showVendor(action.slice(7));
  } else if (action==='vendor-evidence' && vendor.status==='correction') {
    showVendor('evidence');
  }
});
function refreshListingPhoto() {
  const {photo,...errors}=vendorErrors;
  vendorErrors=errors;
  render({scroll:false});
  app.querySelector('#seller-photo')?.focus({preventScroll:true});
}
app.addEventListener('change',async e=>{
  const input=e.target;
  if(input.id!=='seller-photo'||!input.files?.length)return;
  const file=input.files[0];
  const error=app.querySelector('#seller-photo-error');
  const submit=app.querySelector('[form="vendor-form-listing"]');
  error.textContent='';
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15*1024*1024){
    error.textContent='Choose a JPEG, PNG or WebP up to 15 MB.';
    input.value='';
    return;
  }
  input.disabled=true;
  submit.disabled=true;
  let bitmap;
  try {
    bitmap=await createImageBitmap(file);
    const canvas=document.createElement('canvas');
    let size=720;
    let photo='';
    while(size>=240){
      const scale=Math.min(1,size/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      photo=canvas.toDataURL('image/webp',.78);
      if(photo.length<=150000)break;
      size=Math.floor(size*.72);
    }
    if(!input.isConnected)return;
    if(photo.length>150000)throw Error('Photo too large after resizing');
    if(saveVendor({...vendor,listing:{...vendor.listing,photo}}))refreshListingPhoto();
    else error.textContent='This browser could not save the photo.';
  } catch {
    if(input.isConnected)error.textContent='Could not read this photo. Try a different image.';
  } finally {
    bitmap?.close();
    if(input.isConnected){input.value='';input.disabled=false;submit.disabled=false;}
  }
});
app.addEventListener('input',e=>{
  const form=e.target.form?.dataset.vendorForm;
  const group=form==='details'?'fields':form==='listing'?'listing':'';
  const key=e.target.name;
  if (group && Object.hasOwn(vendor[group],key)) {
        const value=key==='profitSharing'?(e.target.checked?'on':''):e.target.value;
    if(saveVendor({...vendor,[group]:{...vendor[group],[key]:value}})&&key==='profitSharing'){
      e.target.form.querySelector('.seller-profit-fields').hidden=!e.target.checked;
    }
    const errorId=e.target.getAttribute('aria-describedby');
    if (errorId) {
      e.target.removeAttribute('aria-describedby');
      e.target.setAttribute('aria-invalid','false');
      document.getElementById(errorId)?.remove();
    }
  }
});
app.addEventListener('submit',e=>{
  const form=e.target.dataset.vendorForm;
  if (!form) return;
  e.preventDefault();
  if (profileTab!=='vendor' || form!==vendorStage) return;
  const data=new FormData(e.target);
  if (form==='type' && vendor.status==='draft') {
    const type=data.get('type');
    if (!sellerTypes.some(item=>item.id===type)) return;
    saveVendor({...vendor,type,step:'details'});
    showVendor('details');
  } else if (form==='details' && vendor.status==='draft') {
    const fields={name:data.get('name'),entity:data.get('entity')||'',category:data.get('category')};
    const next={...vendor,fields};
    const errors=validateSeller(next);
    if (Object.keys(errors).length) return showVendor('details',errors);
    saveVendor({...next,step:'evidence'});
    showVendor('evidence');
  } else if (form==='evidence') {
    const next=submitSample(vendor,data.get('sample'));
    if (next===vendor) return;
    saveVendor(next);
    showVendor('workspace');
    announce('Sample verification submitted.');
  } else if (form==='listing' && vendor.status!=='draft') {
    const listing={...Object.fromEntries(data),profitSharing:data.has('profitSharing')?'on':'',photo:vendor.listing.photo};
    const errors=validateListing(listing);
    if (Object.keys(errors).length) return showVendor('listing',errors);
    if(saveVendor({...vendor,listing}))showVendor('preview');
  }
});
let state=M.restore(stored(STORE)),view='home',sheet=null,drawer=false,draft='',hidden=profile.hideBalance,theme=stored('kamso-concept-theme')||profile.theme,typing=false,checking=null,interrupt=false,failNext=false,refreshing=false,focusReturn=null,addMoneyDismissed=false,attachment=null;
let voiceState={active:false,phase:'idle',detail:''};
const walletGreeting='Kamso here. What payment can I help you with?';
const voice=conversation({
  onChange:next=>{voiceState=next;syncVoice();syncWalletVoice();},
  onText:(request,transcript)=>{
    if(voiceState.mode==='dictation'){
      draft=(draft.trim()?draft.trim()+' ':'')+request;
      voice.stop();
      const field=app.querySelector('#message');
      if(field){field.value=draft;field.focus();}
      syncVoice();
      return;
    }
    if(voiceState.mode==='wallet'){
      if(sheet?.kind!=='wallet-voice') return;
      startWalletChat();
      voice.continueInChat();
    }
    send(transcript,request);
  }
});
function startWalletChat(){
  clearTimeout(closeTimer);
  sheet=null;
  drawer=false;
  state=M.newChat(state);
  view='chat';
  draft='';
  attachment=null;
}
function syncWalletVoice(){
  const panel=overlay.querySelector('.wallet-voice-status');
  if(!panel) return;
  const phase=voiceState.active?voiceState.phase:'connecting';
  const changed=panel.dataset.phase!==phase;
  panel.dataset.phase=phase;
  const title={
    connecting:'Connecting microphone',greeting:'Kamso is speaking',listening:'Listening',
    thinking:'Opening your chat',error:'Voice needs attention',unavailable:'Voice unavailable',paused:'Voice paused'
  }[phase]||'Talk to Kamso';
  if(changed) panel.querySelector('strong').textContent=title;
  panel.querySelector('small').textContent=voiceState.detail||walletGreeting;
  const retry=overlay.querySelector('[data-action="wallet-voice-retry"]');
  retry.hidden=!['error','paused'].includes(phase);
  if(retry.hidden&&document.activeElement===retry) panel.closest('[role="dialog"]').focus({preventScroll:true});
  if(changed&&['error','unavailable'].includes(phase)) announce(voiceState.detail);
}
function voiceButton(){const active=voiceState.active&&voiceState.mode!=='dictation',busy=active&&['connecting','listening','thinking','speaking'].includes(voiceState.phase);return `<button id="composer-cta" type="${!active&&draft.trim()?'submit':'button'}" class="send ${!draft.trim()?'conversation-cta':''}" ${active?'data-action="voice-retry"':!draft.trim()?'data-action="voice-start"':''} aria-label="${active?'Listen again':draft.trim()?'Send message':'Start conversation'}" ${typing||busy?'disabled':''}>${Icon(!active&&draft.trim()?'ArrowUp':'Activity')}</button>`;}
function voiceStatus(){return `<div class="conversation-session" data-phase="${voiceState.phase}" ${voiceState.active&&voiceState.mode!=='dictation'?'':'hidden'}><div class="voice-status" role="status"><span class="voice-orb" aria-hidden="true"></span><span><strong>${({connecting:'Connecting',listening:'Listening',thinking:'Thinking',speaking:'Kamso is speaking',error:'Microphone unavailable',unavailable:'Voice unavailable',paused:'Voice paused'})[voiceState.phase]||'Conversation mode'}</strong><small>${esc(voiceState.detail)}</small></span></div><div class="voice-session-actions"><span>Voice · Demo assistant</span><button type="button" data-action="voice-end">${Icon('MessageSquare')}Back to typing</button></div><p class="voice-disclosure">Speech uses your browser’s voice service. Payments still need your on-screen approval.</p></div>`;}
function syncVoice(){const form=app.querySelector('#message-form');if(!form)return;form.classList.toggle('voice-active',voiceState.active&&voiceState.mode!=='dictation');form.querySelector('.conversation-session')?.remove();form.insertAdjacentHTML('afterbegin',voiceStatus());const field=form.querySelector('#message');field.hidden=voiceState.active&&voiceState.mode!=='dictation';const mic=form.querySelector('.dictation-button');if(mic){const recording=voiceState.active&&voiceState.mode==='dictation';mic.setAttribute('aria-label',recording?'Stop voice typing':'Voice typing');mic.setAttribute('aria-pressed',String(recording));mic.classList.toggle('recording',recording);mic.disabled=false;}form.querySelector('.dictation-feedback')?.remove();if(voiceState.active&&voiceState.mode==='dictation')form.insertAdjacentHTML('afterbegin',`<div class="dictation-feedback" role="status">${esc(voiceState.detail||'Listening for dictation…')}</div>`);form.querySelector('#composer-cta')?.remove();form.insertAdjacentHTML('beforeend',voiceButton());syncComposerState();}
function voiceAnswer(){const chat=M.current(state),t=M.activeTask(state),entry=chat.messages.findLast(m=>m.role==='assistant'&&m.text),last=entry?M.chatMessageText(chat,entry):'Your details are updated.';if(!t||!['draft','review'].includes(t.status))return last;if(!t.forWho&&t.kind!=='send'&&t.kind!=='electricity')return 'Is this for you or someone else?';if(t.kind==='send')return last+' Choose your bank and verify the account on the purchase card before review.';if(t.kind==='electricity'&&!t.meter)return 'What is your '+electricityLabel(t.electricityType).toLowerCase()+'?';if(t.forWho==='other'&&!t.phone)return 'What mobile number should I use?';if(!t.provider)return 'Which provider would you like?';if(!t.amount)return 'How much would you like to purchase in naira?';if(M.CATALOG[t.kind]&&!t.bundle)return t.kind==='data'?'Choose a data plan for your network on the purchase card.':'The demo offers 30 minutes for 300 naira. Would you like 30 minutes?';return 'Your purchase details are filled in. Check the card and tap Review purchase when you are ready. You will approve payment on screen.';}
const namePalette=['#141b5e','#5b21b6','#155e75','#701a75'];let nameColor=0;
let unlocked=false,signInUI=null;try{unlocked=sessionStorage.getItem('kamso-demo-unlocked')==='yes';}catch{}
function lockApp(){voice.stop();unlocked=false;signInUI?.dispose();signInUI=null;sheet=null;drawer=false;view='home';try{sessionStorage.removeItem('kamso-demo-unlocked');}catch{}render();}
let range=M.rangeFor('This month'),rangeError='',pdfFile=null;
let closeTimer=null;
const statementShareFiles=new Map();
let txFilters=H.emptyFilters(),txDraft=null,txLimit=20,walletScroll=0;
let activePurchaseId=null;
let walletPayment=null,serviceReturn='wallet';
let serviceId='',serviceDraft={},serviceErrors={};let recipientTab='saved',recipientQuery='',savedBeneficiaries=restoreBeneficiaries(stored(BENEFICIARY_STORE)),serviceLookupEpoch=0;
const historyUI=()=>({Button,Icon,IB,txRow:t=>txRow(t,true)});
function updateHistoryResults(){const page=app.querySelector('.activity-body,.profile-page'),top=page?.scrollTop||0;const results=app.querySelector('#transaction-results');if(results)results.innerHTML=historyResults(state.transactions,txFilters,txLimit,historyUI());const clear=app.querySelector('[data-action=tx-search-clear]');if(clear)clear.hidden=!txFilters.query;if(page)page.scrollTop=top;}
function editTransactionFilters(action,id) {
  const current=sheet;
  if(current?.kind!=='tx-filters'||current.applying)return;
  const panel=overlay.querySelector('[data-sheet-kind="tx-filters"]');
  if(!panel)return;
  if(action==='tx-draft-order')txDraft.sort=id;
  if(action==='tx-toggle'){
    const [key,value]=id.split(':');
    txDraft[key]=txDraft[key].includes(value)?txDraft[key].filter(item=>item!==value):[...txDraft[key],value];
  }
  if(action==='tx-date'){
    current.datePreset=id;
    Object.assign(txDraft,H.presetRange(id));
  }
  if(action==='tx-draft-reset'){
    current.datePreset='all';
    txDraft={...H.emptyFilters(),tab:txFilters.tab,query:txFilters.query,sort:txFilters.sort};
  }
  const error=action==='tx-apply'?H.filterError(txDraft):'';
  updateFilterControls(panel,txDraft,current.datePreset,error);
  if(action!=='tx-apply'||error)return;

  current.applying=true;
  panel.querySelector('.sheet-body').inert=true;
  const apply=panel.querySelector('[data-action="tx-apply"]');
  apply.setAttribute('aria-disabled','true');
  apply.setAttribute('aria-busy','true');
  apply.querySelector('span').textContent='Applying…';
  announce('Applying filters.');
  panel.querySelector('[data-action="tx-draft-reset"]').setAttribute('aria-disabled','true');
  const next=structuredClone(txDraft);
  later(()=>{
    if(sheet!==current||overlay.firstElementChild?.classList.contains('leaving'))return;
    txFilters=next;
    txLimit=20;
    close(()=>{
      const trigger=app.querySelector('[data-action="tx-filters"]');
      if(!trigger)return;
      const count=H.filterCount(txFilters);
      trigger.classList.toggle('has-filters',count>0);
      trigger.setAttribute('aria-label',count?`Filter transactions (${count} active)`:'Filter transactions');
      const badge=trigger.querySelector('.activity-filter-count');
      badge.textContent=count||'';
      badge.hidden=!count;
      app.querySelector('.transaction-filter-tags').innerHTML=historyFilterTags(txFilters,Button);
      updateHistoryResults();
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        app.querySelector('#transaction-results').animate?.([{opacity:.78},{opacity:1}],{duration:150,easing:'ease-out'});
      }
    });
  },220);
}

let displayedBalance=state.balance,balanceFrame=0,balanceDurationNext=200;
let rewardTapTimer=null;let rewardUnlocking=false,rewardClaiming=false,rewardAudio=null,rewardSound=stored('kamso-reward-sound')!=='false';
let rewardReminders=R.restoreReminders(stored(R.REMINDER_STORE));
const seenMessages=new Set(state.chats.flatMap(c=>c.messages.map(m=>m.id)));
let successObservedChat=null;let successObserver=null;const successVisible=new Set();const successPlayed=new Map();
const timers=new Set(),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Button=(label,action,variant='neutral',icon='',disabled=false)=>`<button class="button ${variant}" data-action="${action}" ${label==='Back'?'data-sheet-back':''} ${disabled?'disabled':''}>${icon?Icon(icon):''}<span>${esc(label)}</span></button>`;
const IB=(label,action,icon)=>`<button class="icon-button" aria-label="${label}" data-action="${action}">${Icon(icon)}</button>`;
const Fact=(label,value,total=false)=>`<div class="fact${total?' total':''}"><dt>${label}</dt><dd>${esc(value)}</dd></div>`;
const earn = createEarn({Button,Fact,Icon,IB,read:()=>stored(earnKey),write:value=>localStorage.setItem(earnKey,JSON.stringify(value)),name:()=>profile.username});
let shopTab='shop',shopItem=null,shopListScroll=0,earnStage='',earnStats='',earnProfileReturn=false,ordersState='',ordersRequest=0;
const shopFilters={shop:'all',catalogue:'all'};
const commerceQueries={shop:'',catalogue:'',orders:''};
const orderFilters={group:'all',period:'all',start:'',end:''};
let catalogueProfitOnly=false,catalogueFromSmart=false;
let selectedOrder='',ordersRole='reseller';
const analyticsFilters={period:'all',start:'',end:''};
let access=restoreEnrollment(stored(enrollmentKey));
const eligibleFor=role=>role==='vendor'?vendor.status==='approved':profile.tier>=3;
const hasEarnAccess=role=>enrolled(access,role,eligibleFor(role));
function rememberAccess(next){
  try{localStorage.setItem(enrollmentKey,JSON.stringify(next));}
  catch{announce('Earn setup could not be saved. Try again.');return false;}
  access=next;
  return true;
}
let earnPeriod='all',earnPeriodChanging=false,earnPeriodTimer;
function earnInfo(){
  return {role:access.role,active:hasEarnAccess(access.role),status:earnStats,
    eligible:eligibleFor(access.role),profileTier:profile.tier,reviewState:vendor.status,
    metrics:earn.metrics(undefined,undefined,earnPeriod),period:earnPeriod,changingPeriod:earnPeriodChanging,shopCount:restoreEarn(stored(earnKey)).shop.length,listing:vendor.listings.length>0||hasListingChanges(vendor),listingCount:vendor.listings.length,listingDraft:hasListingChanges(vendor)};
}
function updateEarnBanner(){
  const banner=app.querySelector('.earn-summary, .earn-banner');
  if(!banner)return;
  const focused=banner.contains(document.activeElement)?document.activeElement.dataset.action:'';
  banner.outerHTML=earnBanner(earnInfo(),Icon);
  if(focused)app.querySelector(`.earn-summary [data-action="${focused}"], button.earn-banner`)?.focus({preventScroll:true});
}
function refreshEarnStats(){
  if(!hasEarnAccess('reseller')||earnStats==='loading')return;
  earnStats='loading';
  void earn.loadOrders('reseller',true).then(()=>earnStats='ready',()=>earnStats='error').then(()=>{
    if(view==='wallet'&&!sheet){
      updateEarnBanner();
    }else if(view==='analytics'&&!sheet){
      render({scroll:false});focusShopHeading();
    }else if((view==='shop'||view==='catalogue')&&!sheet&&(shopItem||earnStage)){
      const main=app.querySelector('.commerce-page');
      if(main){
        const focused=main.contains(document.activeElement);
        const action=document.activeElement?.dataset.action;
        const scroll=main.querySelector('.commerce-item-scroll')?.scrollTop||0;
        main.outerHTML=shopWorkspace();
        const replacement=app.querySelector('.commerce-item-scroll');
        if(replacement)replacement.scrollTop=scroll;
        if(focused){
          const control=[...app.querySelectorAll('.commerce-page [data-action]')].find(el=>el.dataset.action===action);
          if(control)control.focus({preventScroll:true});else focusShopHeading();
        }
      }
    }
  });
}
let vendorShopTab='inventory',vendorShopOrders=[],vendorShopStatus='',vendorShopRequest=0;
function isVendorShop(){return view==='shop'&&access.role==='vendor'&&earnStage==='setup'&&hasEarnAccess('vendor');}
function refreshVendorShop(){
  const request=++vendorShopRequest;
  vendorShopStatus='loading';
  void earn.readOrders('vendor').then(orders=>{
    if(request!==vendorShopRequest)return;
    vendorShopOrders=orders;
    vendorShopStatus='ready';
  },()=>{
    if(request===vendorShopRequest)vendorShopStatus='error';
  }).then(()=>{
    if(request!==vendorShopRequest||!isVendorShop()||vendorShopTab==='inventory')return;
    const current=app.querySelector('.vendor-shop-content');
    const next=document.createElement('template');
    next.innerHTML=shopWorkspace();
    current?.replaceChildren(...next.content.querySelector('.vendor-shop-content').childNodes);
  });
}
function shopWorkspace(){
  if(isVendorShop())return vendorShopPage({vendor,tab:vendorShopTab,orders:vendorShopOrders,status:vendorShopStatus,draft:hasListingChanges(vendor)},{Icon,IB,Button});
  return view==='shop'&&earnStage?enrollmentPage({...earnInfo(),stage:earnStage},{Icon,Button,IB}):
    earn.workspace(view,shopTab,ordersState,shopItem,earnStats,shopFilters[view],catalogueProfitOnly,{query:commerceQueries[view]});
}
function orderWorkspace(){
  return selectedOrder?earn.orderPage(selectedOrder):
    earn.workspace('orders','',ordersState,null,'','all',false,{...orderFilters,query:commerceQueries.orders});
}
function updateCommerceSearch(scope,query){
  commerceQueries[scope]=query;
  const template=document.createElement('template');
  template.innerHTML=scope==='orders'?orderWorkspace():shopWorkspace();
  const next=template.content.querySelector('#commerce-results');
  const current=app.querySelector('#commerce-results');
  if(next&&current){
    current.replaceChildren(...next.childNodes);
    app.querySelector('[data-action="commerce-search-clear"]').hidden=!query;
  }
}
function refreshSmartEarn(){
  void earn.refreshSmartAccess().then(()=>{
    if(view==='shop'&&shopTab==='smart'&&!earnStage&&!sheet){
      const action=document.activeElement?.dataset.action;
      render({scroll:false});
      if(action)app.querySelector(`[data-action="${action}"]`)?.focus({preventScroll:true});
    }
  });
}
function focusShopHeading(){
  const heading=app.querySelector('.commerce-heading h1');
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
}
function showShopStage(stage=''){
  if(view==='wallet')walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;
  view='shop';earnStage=stage;shopItem=null;
  sheet=null;drawer=false;render();focusShopHeading();
  refreshEarnStats();
}
function returnToEarn(){
  earnProfileReturn=false;
  if(profileReturn==='wallet'){showWalletDestination('wallet');return;}
  showWalletDestination('shop');
}
function showWalletDestination(target,requestedRole,openOrderId='') {
  if (view==='wallet') walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;
  if (target==='shop') {
    shopTab='shop';shopItem=null;
    earnStage=access.role==='reseller'&&hasEarnAccess('reseller')?'':access.role?'setup':'roles';
  }
  if (target==='orders') {
    ordersRole=requestedRole||(view==='orders'?ordersRole:access.role==='vendor'&&hasEarnAccess('vendor')?'vendor':'reseller');
    selectedOrder='';ordersState='loading';
  }
  view=target;
  sheet=null;
  drawer=false;
  render();
  if (target==='wallet') app.querySelector('.wallet-view').scrollTop=walletScroll;
  if (target==='wallet'||target==='shop') refreshEarnStats();
  if(isVendorShop()&&vendorShopTab!=='inventory')refreshVendorShop();
  app.querySelector('[aria-current="page"]')?.focus({preventScroll:true});
  if (target==='orders') {
    const request=++ordersRequest;
    const showResult=status=>{
      if(request!==ordersRequest) return;
      ordersState=status;
      if (view==='orders'&&!selectedOrder) {
        if(!status&&openOrderId)selectedOrder=openOrderId;
        if(sheet){
          const screen=app.querySelector('.screen.orders');
          const scrollTop=screen.querySelector('.commerce-page').scrollTop;
          screen.innerHTML=orderWorkspace();
          screen.querySelector('.commerce-page').scrollTop=scrollTop;
          syncHeader();
          return;
        }
        const focusAction=document.activeElement?.dataset.action;
        render({scroll:false});
        if (['orders-refresh','dock:orders'].includes(focusAction))app.querySelector(`[data-action="${focusAction}"]`)?.focus({preventScroll:true});
      }
    };
    const minimum=new Promise(resolve=>setTimeout(resolve,400));
    const status=earn.loadOrders(ordersRole,false,()=>request===ordersRequest).then(()=>'',()=>'error');
    void Promise.all([minimum,status]).then(([,next])=>showResult(next));
  }
}
function openEarnDestination(kind,id) {
  if (kind==='earn-smart-updated') {
    if(view==='shop'&&shopTab==='smart'&&!sheet){render({scroll:false});focusShopHeading();}
  } else if (kind==='earn-price-saved'||(kind==='earn-smart'&&sheet?.kind==='earn-product-review')) {
    const action=kind==='earn-price-saved'?'earn-edit:'+shopItem:'earn-product-campaign';
    close(()=>{
      render({scroll:false});
      (app.querySelector(`[data-action="${action}"]`)||app.querySelector('.commerce-heading h1'))?.focus({preventScroll:true});
    });
  } else if (kind==='earn-catalogue'||kind==='earn-profit-catalogue') {
    const showCatalogue=()=>{
      if(view==='wallet')walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;
      catalogueFromSmart=kind==='earn-profit-catalogue';
      catalogueProfitOnly=catalogueFromSmart;
      if(catalogueFromSmart)shopFilters.catalogue='all';
      if(catalogueFromSmart)commerceQueries.catalogue='';
      view='catalogue';shopItem=null;earnStage='';render();focusShopHeading();
    };
    if (sheet) close(showCatalogue); else showCatalogue();
  } else if (['earn','earn-shop','earn-smart'].includes(kind)) {
    shopTab=kind==='earn-smart'?'smart':'shop';
    const showShop=()=>{
      showShopStage(hasEarnAccess('reseller')?'':'setup');
      if(shopTab==='smart')refreshSmartEarn();
    };
    if (sheet) close(showShop); else showShop();
  } else if (kind==='earn-orders') {
    const showOrders=()=>{
      ++ordersRequest;
      view='orders';ordersState='';selectedOrder='';
      renderOrderDestination();
    };
    if (sheet) close(showOrders); else showOrders();
  } else open(kind,id);
}
function renderOrderDestination() {
  render();
  const title=app.querySelector('.commerce-heading h1');
  title?.setAttribute('tabindex','-1');
  title?.focus({preventScroll:true});
}
async function saveOrderStatus(form){
  const current=sheet;
  if(current?.kind!=='order-update'||current.saving)return;
  const data=new FormData(form);
  const button=overlay.querySelector('[form="order-status-form"]');
  current.saving=true;
  button.disabled=true;
  button.textContent='Saving…';
  try{
    await earn.updateOrderStatus(current.id,data.get('status'),data.get('location'));
    if(sheet===current)close(()=>{
      render({scroll:false});
      app.querySelector('[data-action="order-update"], [data-action="order-track"]')?.focus({preventScroll:true});
      announce('Order status updated.');
    });
  }catch(error){
    if(sheet===current){
      form.querySelector('#order-status-error').textContent=error.message||'Could not save the update.';
      current.saving=false;button.disabled=false;button.textContent='Save update';
    }
  }
}
function arrangeSheetActions(){
  const footer=overlay.querySelector('.sheet-footer');
  if(!footer)return;
  const back=footer.querySelector('[data-sheet-back]');
  if(back)footer.prepend(back);
  for(const primary of footer.querySelectorAll('.button:not(.quiet):not([data-sheet-back])'))footer.append(primary);
}
overlay.addEventListener('input',e=>{if(e.target.id==='earn-shop-price')earn.updatePrice(e.target);});
const label=t=>M.TITLES[t.kind],amount=t=>'₦'+M.money(Math.round(Number(t.amount||0)*100));
const balance=()=>hidden?'••••••':'<span class="cur">₦</span><span data-balance-text>'+M.money(state.balance)+'</span>';
const bigBalance=()=>{if(hidden)return '<span class="whole">••••</span>';const [whole,dec]=M.money(displayedBalance).split('.');return '<span class="cur">₦</span><span class="whole">'+whole+'</span>'+'<span class="dec" '+(dec?'':'hidden')+'>'+(dec?'.'+dec:'')+'</span>';};
const status=t=>t.status==='draft'?(Object.keys(M.validate(state,t)).length?'Needs details':'Ready to review'):({draft:'Needs details',review:'Awaiting approval',processing:'Processing',uncertain:'Check status',paid:'Paid',failed:'Failed',skipped:'Skipped',cancelled:'Cancelled'})[t.status];
function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn();},ms);timers.add(id);}
function save(){try{localStorage.setItem(STORE,JSON.stringify(state));localStorage.setItem('kamso-concept-theme',theme);}catch{announce('Demo history could not be saved.');}}
function announce(text){announcer.textContent=text;}
function updateProfile(patch,{refresh=true}={}){const focusAction=document.activeElement?.dataset?.action;profile=P.restoreProfile(JSON.stringify({...profile,...patch}));try{localStorage.setItem(P.PROFILE_STORE,JSON.stringify(profile));}catch{announce('Profile changes could not be saved.');}if('hideBalance' in patch)hidden=profile.hideBalance;if('theme' in patch){theme=profile.theme;save();}if(!refresh)return;render({scroll:false});if(focusAction)[...document.querySelectorAll('[data-action]')].find(el=>el.dataset.action===focusAction&&!el.closest('[inert]'))?.focus({preventScroll:true});}
function walletRoleControl(){
  return access.role?`<button type="button" class="earn-role-switch" data-action="earn-role-picker" aria-haspopup="dialog" aria-label="Switch role, currently ${access.role}">${access.role==='vendor'?'Vendor':'Reseller'}${Icon('ChevronDown')}</button>`:'';
}
function Header({balance=false,notifications=true}={}){if(view==='chat')return '<header class="header chat-top">'+IB('Back to dashboard','home','ArrowLeft')+'<div class="header-balance">'+BalanceControl(true)+'</div><div class="header-actions">'+IB('Search this conversation','chat-search','Search')+IB('More options','chat-more','MoreHorizontal')+'</div></header>'; if(view==='wallet')return `<header class="page-header destination-header wallet-header"><button class="wallet-avatar" data-action="profile" aria-label="Profile">${avatarHTML(profile)}</button><div class="wallet-welcome"><strong>Hello, ${esc(profile.username)} <span aria-hidden="true">👋</span></strong><small>${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'Africa/Lagos'})}</small></div><div class="wallet-header-actions">${walletRoleControl()}${notificationButton()}</div></header>`;return `<header class="header${balance?' chat-top':''}${view==='home'?' dashboard-header':''}">${IB('Chat history','history','Menu')}${balance?`<div class="header-balance">${BalanceControl(true)}</div>`:`<button class="wordmark" data-action="home">${view==='wallet'?'Wallet':'Kamso'}</button>`}<div class="header-actions">${notifications?notificationButton():''}${IB('Profile','profile','User')}</div></header>`;}
const walletMark=()=>`<span class="wallet-mark" aria-hidden="true">${Icon('Wallet')}</span>`;
function BalanceControl(compact=false,showLabel=false,combined=false){const identity=`<span class="balance-identity">${walletMark()}${showLabel?'<span>Wallet balance</span>':'<span class="sr-only">Wallet balance</span>'}</span>`;return `<div class="balance-control ${compact?'inline':'hero'}${combined?' home-balance-combined':''}">${combined?'':identity}<div class="mini-balance">${combined?identity:''}<div class="chat-balance-amount"><strong>${bigBalance()}</strong>${IB(hidden?'Show balance':'Hide balance','balance',hidden?'EyeOff':'Eye')}</div></div></div>`;}
const HOME_QUICK=[['Send money','Send'],['Pay bills','ReceiptText'],['Buy airtime','Phone'],['Buy data','Wifi']];
const chipIcon=t=>/statement|month|today|bill/i.test(t)?'ReceiptText':/balance/i.test(t)?'Eye':/back/i.test(t)?'ArrowRight':/send/i.test(t)?'Send':/data/i.test(t)?'Wifi':'Phone';
function Composer(){const home=view==='home';const chips=home?HOME_QUICK.map(([t,i])=>`<button class="suggestion-chip" ${t==='Send money'?'data-action="wpage:send"':'data-prompt="'+esc(t)+'"'}>${Icon(i)}${esc(t)}</button>`).join('')+`<button class="suggestion-chip" data-action="add-money">${Icon('Plus')}Add money</button>`:M.suggestions(state).map(text=>`<button class="suggestion-chip" data-prompt="${esc(text)}">${Icon(chipIcon(text))}${esc(text)}</button>`).join('');return `<footer class="compose-area is-rest"><div class="suggestions" aria-label="${home?'Quick actions':'Suggestions'}">${chips}</div>${attachment?`<div class="attachment-preview"><img src="${attachment.url}" alt="Attached photo"><button class="attachment-remove" data-action="clear-attachment" aria-label="Remove photo">${Icon('X')}</button></div>`:''}<form id="message-form" class="composer">${voiceStatus()}<label class="sr-only" for="message">Message Kamso</label><textarea id="message" rows="1" placeholder="Message Kamso…" ${typing?'aria-describedby="typing-label"':''}>${esc(draft)}</textarea><button type="button" class="composer-tool" data-action="attach" aria-label="Add a photo">${Icon('Plus')}</button><button type="button" class="dictation-button" data-action="dictate" aria-label="Voice typing" aria-pressed="false">${Icon('Mic')}</button>${voiceButton()}</form><button class="wallet-link" data-action="wallet" aria-label="Open wallet mode. Swipe or tap.">${Icon('ChevronUp')}Swipe for wallet mode</button></footer>`;}
function patchService(focusAction=''){if(view!=='service')return;const body=app.querySelector('.service-body'),top=body?.scrollTop||0,template=document.createElement('template');template.innerHTML=servicePage(serviceId,serviceDraft,serviceErrors,{Icon,IB,Button,records:state.transactions,saved:savedBeneficiaries,recipientTab,recipientQuery,serviceReturn,balanceControl:BalanceControl(true,true)});const next=template.content.querySelector('.service-body');if(body&&next){body.replaceChildren(...next.childNodes);body.scrollTop=top;}const footer=app.querySelector('.service-footer'),nextFooter=template.content.querySelector('.service-footer');if(footer&&nextFooter)footer.replaceChildren(...nextFooter.childNodes);syncHeader();if(focusAction)[...app.querySelectorAll('[data-action]')].find(el=>el.dataset.action===focusAction)?.focus({preventScroll:true});}
function checkServiceAccount(){if(view!=='service'||serviceId!=='send'||!serviceDraft.bank||!/^\d{10}$/.test(serviceDraft.account||''))return;const token=++serviceLookupEpoch,lookupKey=serviceDraft.bank+'|'+serviceDraft.account;serviceDraft.lookupPhase='checking';const slot=app.querySelector('#transfer-lookup');if(slot)slot.innerHTML='<div class="account-lookup" aria-busy="true"><span class="skeleton-line"></span><small>Checking demo account…</small></div>';later(()=>{if(token!==serviceLookupEpoch||view!=='service'||serviceId!=='send'||lookupKey!==serviceDraft.bank+'|'+serviceDraft.account)return;serviceDraft.lookupPhase='done';const template=document.createElement('template');template.innerHTML=servicePage('send',serviceDraft,serviceErrors,{Icon,IB,Button,records:state.transactions,saved:savedBeneficiaries,recipientTab,recipientQuery,balanceControl:BalanceControl(true,true)});const current=app.querySelector('#transfer-lookup');if(current)current.replaceChildren(...template.content.querySelector('#transfer-lookup').childNodes);},450);}
document.addEventListener('focusout',e=>{if(e.target?.dataset?.wpage==='account')checkServiceAccount();});
function returnFromService(){view=serviceReturn;render();const wallet=app.querySelector('.wallet-view');if(wallet)wallet.scrollTop=walletScroll;app.querySelector('[data-action="wpage:'+serviceId+'"]')?.focus({preventScroll:true});}
function runService(){const outstanding=walletPayment?.id?M.findTask(state,walletPayment.id):null;if(outstanding&&['processing','uncertain'].includes(outstanding.status)){sheet={kind:outstanding.status==='processing'?'processing':'pending',id:outstanding.id};renderOverlay();return;}const errors=validateService(serviceId,serviceDraft,state.balance);if(serviceId==='electricity'&&!errors.meter&&serviceDraft.verifiedBill!==String(serviceDraft.meter).replace(/\s/g,''))errors.meter='Verify the '+(serviceDraft.electricityType==='postpaid'?'account':'meter')+' before review.';serviceErrors=errors;if(Object.keys(errors).length){patchService();if(serviceId==='send')app.querySelector('.service-body').scrollTop=0;app.querySelector('[data-error-scope="service"]')?.focus({preventScroll:true});return;}const prompt=serviceMessage(serviceId,serviceDraft),patch=servicePatch(serviceId,serviceDraft),before=new Set(M.current(state).tasks.map(t=>t.id));let task=walletPayment?.serviceId===serviceId?M.findTask(state,walletPayment.id):null;if(!task||!['draft','review'].includes(task.status)){state=M.sendUser(state,prompt);state=M.reply(state,prompt);task=M.current(state).tasks.find(t=>!before.has(t.id));}if(task&&patch){state=M.updateTask(state,task.id,patch);if(serviceId==='electricity')state=M.verifyMeter(state,task.id);else if(serviceId==='send')state=M.verifyAccount(state,task.id);}if(task)state=M.review(state,task.id);activePurchaseId=task?.id||null;walletPayment=task?{id:task.id,serviceId}:null;draft='';sheet=task&&M.findTask(state,task.id).status==='review'?{kind:'review',id:task.id}:null;save();render();announce('Check your final payment details before approval.');}
function ResumeTasks(){const tasks=state.chats.flatMap(c=>c.tasks).filter(t=>!['paid','skipped','failed','cancelled'].includes(t.status));if(!tasks.length)return '';return '<div class="resume-carousel'+(tasks.length>1?' has-many':'')+'" role="list" aria-label="Unfinished payments">'+tasks.map(t=>'<button class="resume-task resume-improved" role="listitem" data-action="queue:'+t.id+'"><span class="resume-icon">'+Icon('ArrowUpRight')+'</span><span><strong>Continue '+label(t).toLowerCase()+'</strong><small>'+status(t)+' · '+(t.amount?amount(t):'Add the remaining details')+'</small></span><span class="resume-go">'+Icon('ChevronRight')+'</span></button>').join('')+'</div>';}

function Home(){const reward=R.rewardStatus(state);return '<section class="home-hero">'+BalanceControl(false,false,true)+'</section><h1 class="home-question"><span class="greet">Hi <span class="reward-name-wrap" style="--reward-progress:'+(reward.claimed?0:reward.taps/R.REWARD_TAPS)+'"><span class="reward-glow" aria-hidden="true"></span>'+(!reward.claimed&&!reward.unlocked?'<span class="reward-discovery" aria-hidden="true">Tap here for<br>a reward'+Icon('ArrowDownLeft')+'</span>':'')+'<button id="name-reward-trigger" type="button" class="name-tag dashboard-name" data-action="name-colour" aria-label="'+esc(profile.username)+', '+(reward.claimed?'view your next reward and reminder':reward.unlocked?'receive your daily demo reward':'tap to discover a daily demo reward')+'" style="--badge-color:'+namePalette[nameColor]+'">'+esc(profile.username)+'</button></span></span><span id="reward-hint" class="reward-hint" role="status">'+rewardHint()+'</span><span class="home-prompt">What would you like to do today?</span></h1>'+ResumeTasks()+'<div id="reward-notice" class="reward-notice" role="status"></div>';}

function field(t,key,title,type='text',options=null,hint=''){const error=t.errors?.[key],id=t.id+'-'+key;const statusKey=key==='accountNumber'?'accountStatus':key+'Status';const status=t[statusKey]||'unverified';const info=t[key==='accountNumber'?'accountName':key+'Name']||'';const verifyError=t[key==='accountNumber'?'accountError':key+'Error']||'';const ok=status==='verified',bad=status==='invalid'||status==='not-found';const attrs='id="'+id+'" data-task="'+t.id+'" data-field="'+key+'" aria-describedby="'+id+'-hint"';const control=options?'<button type="button" class="select-trigger" aria-haspopup="dialog" aria-label="'+title+': '+esc(options.find(o=>o[0]===t[key])?.[1]||'Choose')+'" data-action="choose:'+t.id+':'+key+'"><span class="selected-option-label">'+(t[key]?optionThumbnail(t[key],key):'')+esc(options.find(o=>o[0]===t[key])?.[1]||'Choose')+'</span>'+Icon('ChevronDown')+'</button>':textInput({attrs,value:t[key],inputmode:type==='number'?'decimal':type==='tel'?'numeric':'text',invalid:error||bad});const note=ok?'<small id="'+id+'-hint" data-hint="'+esc(hint)+'" class="field-status ok">'+Icon('CircleCheck')+'<span>'+esc(info||'Verified')+'</span></small>':bad?'<small id="'+id+'-hint" data-hint="'+esc(hint)+'" class="field-status bad">'+Icon('CircleAlert')+'<span>'+esc(error||verifyError||'Could not verify this number.')+'</span></small>':'<small id="'+id+'-hint" data-hint="'+esc(hint)+'" class="'+(error?'field-error':'muted')+'">'+esc(error||hint)+'</small>';return '<div class="form-field'+(ok?' is-verified':'')+'"><label '+(options?'':'for="'+id+'"')+'>'+title+'</label>'+(options?control:['phone','accountNumber','meter'].includes(key)?'<div class="number-field-control">'+control+numberActions(t[key],key,t.id,{Icon})+'</div>':control)+note+'</div>';}
function optionsFor(t,key){return key==='bank'?M.BANKS.map(bank=>[bank,bank]):key==='forWho'?[['me','For me'],['other','Someone else']]:key==='provider'?(t.kind==='electricity'?[['Ikeja Electric','Ikeja Electric']]:[['MTN','MTN'],['Airtel','Airtel']]):M.CATALOG[t.kind]?.filter(b=>!b.provider||b.provider===t.provider).map(b=>[b.id,b.name+' · '+b.terms+' · ₦'+b.amount])||[];}
const optionThumbnail=(value,key)=>choiceThumbnail(value,key,{Icon});

const CONFETTI_COLORS=['#5b21b6','#a78bfa','#f0abfc','#34d399','#fbbf24','#60a5fa'];
function confetti(){let out='';for(let i=0;i<20;i++){const left=(i*5.3+3)%96,delay=((i%7)*0.11).toFixed(2),color=CONFETTI_COLORS[i%CONFETTI_COLORS.length],rot=(i*53)%360;out+='<span style="left:'+left+'%;--d:'+delay+'s;--c:'+color+';--r:'+rot+'deg"></span>';}return '<div class="confetti" aria-hidden="true">'+out+'</div>';}
function ProviderChoices(t){return '<section class="inline-providers">'+providerChoices(optionsFor(t,'provider'),t.provider,'provider-inline:'+t.id,{Icon},t.kind==='electricity'?'Electricity provider':'Select provider')+'<button class="provider-list-link" data-action="choose:'+t.id+':provider" aria-label="'+(t.kind==='electricity'?'Electricity provider':'Network')+': '+esc(t.provider||'Choose')+'">View list '+Icon('ChevronDown')+'</button>'+(t.errors?.provider?'<small class="field-error">'+esc(t.errors.provider)+'</small>':'')+'</section>';}

function Fields(t){let html='';if(t.kind==='send'){html+=field(t,'bank','Bank institution','text',optionsFor(t,'bank'));html+=field(t,'accountNumber','Account number','tel',null,'Test account: 1234567890. This is not a live bank lookup.');}else{html+=ProviderChoices(t);if(t.kind!=='electricity')html+='<div class="recipient-choice">'+Button(t.forWho==='me'?'For me':t.forWho==='other'?'Someone else':'Who is this for?','choose:'+t.id+':forWho','quiet','ChevronDown')+'</div>'+field(t,'phone','Mobile number','tel',null,t.errors.forWho||'Nigerian mobile number');if(t.kind==='electricity'){const type=t.electricityType||'prepaid';html+=pillTabs([['prepaid','Prepaid'],['postpaid','Postpaid']],type,'chat-bill-type:'+t.id,'Billing type')+field(t,'meter',electricityLabel(type),'tel',null,'Sample: '+sampleElectricityId[type]+'.');}if(M.CATALOG[t.kind])html+=field(t,'bundle','Choose a bundle','text',optionsFor(t,'bundle'),'Recorded demo offers.');}html+=field(t,'amount','Amount (₦)','number',null,'Demo minimum ₦'+M.money(M.RULES.minimum[t.kind]*100)+'.');if(t.errors?.service)html+='<p class="field-error">'+t.errors.service+'</p>';return html;}
function batchPosition(t){const group=t.batchId?M.current(state).tasks.filter(x=>x.batchId===t.batchId):[];return group.length>1?`${group.findIndex(x=>x.id===t.id)+1} of ${group.length}`:'';}
function transactionCaption(t){const position=batchPosition(t);return position?'Transaction '+position:'Transaction details';}
function Purchase(t){if(!t)return '';const c=M.current(state),index=c.tasks.indexOf(t),next=c.tasks[index+1],canSkip=c.tasks.filter(x=>['draft','review'].includes(x.status)).length>1||t.queueSize>1||!!t.batchId;if(t.status==='draft'&&!t.forWho&&!['send','electricity'].includes(t.kind))return '<article class="event-card purchase-card" data-card="'+t.id+'"><div class="event-meta"><span>'+transactionCaption(t)+'</span><span class="badge draft">Needs your choice</span></div><h2>'+label(t)+'</h2><p>Is this for you or someone else?</p><div class="period-choices">'+Button('For me','recipient:'+t.id+':me','quiet')+Button('Someone else','recipient:'+t.id+':other','quiet')+'</div><div class="card-actions">'+Button(canSkip?'Skip':'Cancel',(canSkip?'skip:':'cancel:')+t.id,'quiet')+'</div></article>';if(t.status==='paid')return '<div class="completed-payment"><button class="paid-event '+(t.successDismissed?'acknowledged':'unacknowledged')+'" data-celebration-id="'+t.id+'" data-queue-task="'+t.id+'" data-action="receipt:'+t.reference+'" aria-label="View '+label(t).toLowerCase()+' receipt">'+Icon('CircleCheck')+'<span class="paid-copy"><strong>'+(t.kind==='send'?'Money sent':label(t)+' purchased')+'</strong><small>'+M.time(t.receipt.updatedAt||t.receipt.at)+' · View receipt</small></span><strong>'+amount(t)+'</strong>'+Icon('ChevronRight')+'</button>'+IB(M.repeatLabel(t),'repeat:'+t.id,'RotateCcw')+'</div>';
  if(t.status==='failed')return '<article class="event-card" data-queue-task="'+t.id+'"><span class="badge failed">Failed</span><h2>'+label(t)+'</h2><p>'+esc(t.receipt?.reason||'The purchase could not be completed.')+'</p><p class="small muted">No debit made.</p>'+Button('Receipt','receipt:'+t.receipt.reference,'quiet','ReceiptText')+IB('Try again','repeat:'+t.id,'RotateCcw')+'</article>';
  if(['skipped','cancelled'].includes(t.status))return `<div class="skip-event" data-queue-task="${t.id}">${Icon('X')}<div><strong>${label(t)} ${t.status}</strong><small>No debit made</small></div>${IB('Try again','repeat:'+t.id,'RotateCcw')}</div>`;
  return `<article class="event-card purchase-card" data-card="${t.id}"><div class="event-meta"><span>${transactionCaption(t)}</span><span class="badge ${t.status}">${status(t)}</span></div><h2>${M.CATALOG[t.kind]?.find(b=>b.id===t.bundle)?.name||label(t)}</h2>${t.status==='processing'?`<div class="payment-loading skeleton-block" role="status"><div class="skeleton-line short"></div><div class="skeleton-line"></div><div class="skeleton-line medium"></div><strong>Confirming your demo purchase…</strong><p>Keep chatting. We’ll update this purchase here.</p></div>${Button('View receipt',`receipt:${t.reference}`,'quiet','ReceiptText')}`:t.status==='uncertain'?`<p>The confirmation was interrupted. Check the status before making another payment.</p>${Button(checking===t.id?'Checking status…':'Check demo status',`check:${t.id}`,'neutral','RotateCcw',checking===t.id)}${Button('View receipt',`receipt:${t.reference}`,'quiet','ReceiptText')}`:`<div class="purchase-fields">${Fields(t)}</div>${t.bundle?`<div class="terms">${Icon('Clock')}<p>${M.CATALOG[t.kind].find(b=>b.id===t.bundle)?.terms||''}</p></div>`:''}<div class="card-actions">${Button(checking===t.id?'Checking details…':'Review purchase',`review:${t.id}`,'neutral',checking===t.id?'LoaderCircle':'ArrowRight',!!checking)}${Button(canSkip?'Skip':'Cancel',`${canSkip?'skip':'cancel'}:${t.id}`,'quiet')}</div>${actionErrors(t.errors,{Icon},t.id)}`}</article>${next&&!['paid','skipped'].includes(next.status)?`<p class="next-purchase">${Icon(next.kind==='data'?'Wifi':'Clock')}${label(next)} next · ${next.amount?'details prefilled':'needs details'}</p>`:''}`;
}
const WAITING=['draft','review','processing','uncertain'];
function focusTaskId(){const t=activePurchaseId?M.findTask(state,activePurchaseId):null;return t&&WAITING.includes(t.status)?t.id:M.activeTask(state)?.id;}
function QueuedPurchase(t){const pending=t.status==='processing';return `<div class="queued-card${pending?' processing':''}" data-queue-task="${t.id}"><span class="queued-mark" aria-hidden="true">${Icon(pending?'LoaderCircle':'Clock')}</span><span class="queued-copy"><strong>${label(t)}${t.amount?' · '+amount(t):''}</strong><small>${batchPosition(t)?batchPosition(t)+' · ':''}${pending?'Confirming purchase…':status(t)+(t.amount?'':' · details still needed')}</small></span><button class="queued-do" data-action="focus:${t.id}" aria-label="Continue ${label(t)} now">Do this instead</button></div>`;}
function purchaseMessage(m){const t=M.findTask(state,m.taskId);if(!t)return '';return WAITING.includes(t.status)&&t.id!==focusTaskId()?QueuedPurchase(t):Purchase(t);}
function Statement(m){const d=m.statement;return `<article class="event-card"><div class="event-meta"><span>Account information</span><span class="badge paid">Ready</span></div><div class="document-title">${Icon('ReceiptText')}<div><h2>Statement of account</h2><p class="small muted">${d.period}</p></div></div><dl>${Fact('Money In','₦'+M.money(d.in||0))}${Fact('Money Out','₦'+M.money(d.out||0))}${Fact('Closing balance','₦'+M.money(d.closing),true)}</dl><div class="card-actions">${Button('View statement',`pdf:${m.id}`,'neutral','ReceiptText')}${Button(statementShareFiles.get(m.id)?.file?'Share':statementShareFiles.get(m.id)?.error?'Retry PDF':'Preparing PDF…',`share:${m.id}`,'quiet','Share2',!statementShareFiles.get(m.id)?.file&&!statementShareFiles.get(m.id)?.error)}</div><p class="small muted">${d.rows.length} completed demo ${d.rows.length===1?'transaction':'transactions'}</p></article>`;}
function Queue(){const all=M.current(state).tasks;if(all.length<2)return '';const tasks=all.filter(t=>!t.dismissed&&!['paid','skipped','cancelled'].includes(t.status));if(!tasks.length)return '';return '<section class="queue-strip" aria-label="Purchase queue">'+'<div class="queue-items">'+tasks.map(t=>'<div class="queue-pill '+t.status+'"><button class="queue-open" data-action="queue:'+t.id+'"><strong>'+label(t)+'</strong><small>'+(t.amount?amount(t):'Amount needed')+'</small><span class="queue-status">'+status(t)+'</span></button><button class="queue-dismiss" data-action="dismiss:'+t.id+'" aria-label="Dismiss '+label(t)+' from the queue">'+Icon('X')+'</button></div>').join('')+'</div></section>';}
let chatSearchIndex=0;
function searchChat(query,step=0){const q=query.trim().toLowerCase(),rows=[...app.querySelectorAll('.thread [data-message-id],.active-purchase-stack .purchase-card,.active-purchase-stack .queued-card')];rows.forEach(r=>r.classList.remove('search-match','search-current'));const matches=q?rows.filter(r=>(r.textContent+' '+[...r.querySelectorAll('input')].map(i=>i.value).join(' ')).toLowerCase().includes(q)):[];chatSearchIndex=step?(chatSearchIndex+step+matches.length)%Math.max(matches.length,1):0;matches.forEach(r=>r.classList.add('search-match'));const selected=matches[chatSearchIndex];if(selected){selected.classList.add('search-current');revealInThread(selected);}const count=app.querySelector('#chat-search-count');if(count)count.textContent=matches.length?(chatSearchIndex+1)+' of '+matches.length:q?'No results':'';}
function ChatHeader(){const task=M.activeTask(state),queue=Queue();return '<div class="conversation-header">'+Header({balance:true,notifications:false})+(queue|| (task?'<button class="pending-strip" data-action="resume">'+Icon('Clock')+'<span>'+label(task)+' · '+status(task)+'</span>'+Icon('ArrowRight')+'</button>':''))+'</div>';}
function Chat(){const unfinished=M.current(state).tasks.filter(t=>WAITING.includes(t.status)),selected=focusTaskId();return `<section class="thread" data-chat-id="${state.current}" aria-label="Conversation">${M.current(state).messages.filter((m,i,all)=>m.kind!=='purchase'||(!unfinished.some(t=>t.id===m.taskId)&&all.slice(i+1).every(x=>x.taskId!==m.taskId))).map(m=>`<div data-message-id="${m.id}" class="message ${m.role} ${seenMessages.has(m.id)?'':'entering'} ${m.role==='assistant'&&m.id===M.current(state).messages.filter(item=>item.role==='assistant').at(-1)?.id?'latest':''}"><div class="sender"><time datetime="${m.at}">${M.time(m.at)}</time>${m.role==='user'?'<strong>You</strong>':''}</div>${m.kind==='clarification'?'<div class="bubble"><p>'+esc(m.text)+'</p><div class="period-choices">'+(m.options||[]).map(o=>Button(o,'prompt:'+o,'quiet')).join('')+'</div></div>':m.kind==='pending-actions'?pendingShortcuts(m):m.kind==='purchase'?purchaseMessage(m):m.kind==='statement'?Statement(m):m.kind==='image'?`<div class="bubble photo"><img src="${m.src}" alt="${esc(m.text)}" loading="lazy"></div>`:`<div class="bubble"><p>${esc(M.chatMessageText(M.current(state),m))}</p>${m.taskId&&m.text.includes('Is it for you or someone else?')&&['draft','review'].includes(M.findTask(state,m.taskId)?.status)&&!M.findTask(state,m.taskId)?.forWho&&M.findTask(state,m.taskId)?.kind!=='send'?'<div class="period-choices">'+Button('For me','recipient:'+(m.taskId||M.activeTask(state)?.id)+':me','quiet')+Button('Someone else','recipient:'+(m.taskId||M.activeTask(state)?.id)+':other','quiet')+'</div>':''}${m.kind==='period'&&M.current(state).waiting==='period'&&m.id===M.current(state).messages.filter(item=>item.kind==='period').at(-1)?.id?`<div class="period-choices">${Button('This month','prompt:This month','quiet')}${Button('Today','prompt:Today','quiet')}${Button('Select range','range','quiet')}</div>`:''}</div>`}${m.role==='user'&&m.kind==='text'?'<button class="copy-message" data-action="copy:'+m.id+'">'+Icon('Copy')+'Copy</button>':''}</div>`).join('')}${unfinished.length?`<section class="active-purchase-stack" aria-label="Active transactions"><div class="active-stack-heading"><strong>Active transactions</strong><span>${unfinished.length} waiting</span></div>${[...unfinished.filter(t=>t.id===selected),...unfinished.filter(t=>t.id!==selected)].map(t=>t.id===selected?Purchase(t):QueuedPurchase(t)).join('')}</section>`:''}${typing?`<div class="message assistant typing" id="typing-label" role="status"><div class="reply-skeleton"><div class="skeleton-line"></div><div class="skeleton-line medium"></div><span class="sr-only">Kamso is responding</span></div></div>`:''}</section>`;}
function greeting(){const h=Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hour12:false,timeZone:'Africa/Lagos'}).format(new Date()));return h<12?'Good morning':h<17?'Good afternoon':'Good evening';}
const WALLET_SHORTCUTS=[['Invest','TrendingUp'],['Save','ShieldCheck'],['Buy goods','ShoppingBag'],['Loans','Landmark'],['Invoices','FileText'],['Sell','Smartphone'],['Statement','ReceiptText'],['Support','CircleHelp']];
function txRow(t,detailed=false,variant='page'){return activityRow({action:'receipt:'+t.reference,title:t.name,subtitle:detailed?(t.kind==='send'&&t.accountName?t.accountName:t.recipient)+(t.provider?' · '+t.provider:''):'',meta:'<time>'+M.time(t.at)+'</time><span class="tx-status '+t.status+'">'+(t.status==='paid'?'Success':t.status==='failed'?'Failed':t.status==='uncertain'?'Status uncertain':'Processing')+'</span>',leading:'<span class="transaction-icon '+t.status+'">'+Icon(t.status==='paid'?(t.direction==='in'?'ArrowDownLeft':'ArrowUpRight'):t.status==='failed'?'CircleAlert':'Clock')+'</span>',trailing:'<strong class="tx-amount">'+(t.status==='paid'?(t.direction==='in'?'+':'−'):'')+'₦'+M.money(t.total)+'</strong>',variant});}

function Wallet(){const paid=state.transactions.filter(t=>t.status==='paid'),spent=paid.reduce((sum,t)=>sum+t.total,0),received=paid.filter(t=>t.direction==='in').reduce((sum,t)=>sum+t.total,0),today=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}),recent=state.transactions.slice(-5).reverse();return '<section class="wallet-view wallet-redesign">'

+'<section class="wallet-hero">'+BalanceControl(false,true)+'</section>'
+walletActions({Icon,earnContent:earnBanner(earnInfo(),Icon)})
+'<section class="wallet-section"><div class="wallet-section-head"><h2>Explore</h2></div>'+exploreGrid({Icon})+'</section>'
+'<section class="wallet-section"><div class="wallet-section-head"><h2>Transactions</h2><button class="section-link" data-action="transactions">View all'+Icon('ChevronRight')+'</button></div>'+(recent.length?'<div class="wallet-tx-list">'+recent.map(t=>txRow(t,true)).join('')+'</div>':emptyState({icon:'ReceiptText',title:'No transactions yet',detail:'Submitted payments appear here, including pending and failed attempts.'},{Icon}))+'</section>'
+'</section>';}
function Refresh(){return refreshing?'<div class="refresh-status" role="status">'+Icon('LoaderCircle')+'Refreshing your transactions…</div>':'';}
function refresh(){if(refreshing)return;refreshing=true;render({scroll:false});later(()=>{refreshing=false;render({scroll:false});announce('Demo transactions refreshed. No payment was repeated.');},650);}
function render({scroll=true}={}){if(!unlocked){overlay.innerHTML='';app.inert=false;if(!signInUI)signInUI=signIn(app,{name:profile.username,Icon,onUsername:username=>updateProfile({username}),onUnlock:()=>{unlocked=true;try{sessionStorage.setItem('kamso-demo-unlocked','yes');}catch{}signInUI?.dispose();signInUI=null;render();app.classList.add('dashboard-arrival');later(()=>app.classList.remove('dashboard-arrival'),1100);}});return;}const scrollers=[...app.querySelectorAll('.queue-items,.suggestions,.resume-carousel,.wallet-view,.screen.home,.activity-body,.profile-page,.service-body,.commerce-page')].map(el=>({selector:'.'+['queue-items','suggestions','resume-carousel','wallet-view','home','activity-body','profile-page','service-body','commerce-page'].find(c=>el.classList.contains(c)),left:el.scrollLeft,top:el.scrollTop}));const previousThread=app.querySelector('.thread'),old=previousThread?.dataset.chatId===state.current?previousThread.scrollTop:undefined;document.documentElement.dataset.theme=theme;app.dataset.view=view;const walletPage=walletViews.includes(view)||['catalogue','analytics'].includes(view);const walletDetail=['catalogue','analytics'].includes(view)||(view==='shop'&&Boolean(shopItem||(earnStage&&!(earnStage==='setup'&&access.role==='vendor'&&hasEarnAccess('vendor')))))||(view==='orders'&&Boolean(selectedOrder));app.toggleAttribute('data-wallet-detail',walletDetail);app.innerHTML=`${['profile','transactions','service','shop','catalogue','orders','analytics'].includes(view)?'':(view==='chat'?ChatHeader():Header())}${Refresh()}<div class="screen ${view}">${view==='home'?Home():view==='wallet'?Wallet():['shop','catalogue','orders'].includes(view)?(view!=='orders'?shopWorkspace():orderWorkspace()):view==='analytics'?earn.analyticsPage(earnStats,analyticsFilters):view==='transactions'?historyScreen(state.transactions,txFilters,txLimit,historyUI()):view==='profile'?(profileTab==='vendor'?vendorPage(vendor,vendorStage,vendorErrors,{Icon,IB,Button,fromEarn:earnProfileReturn,earned:hasEarnAccess('vendor')}):profilePage(profile,profileTab,theme,{Icon,IB,Button},vendorEntry(vendor))):view==='service'?servicePage(serviceId,serviceDraft,serviceErrors,{Icon,IB,Button,records:state.transactions,saved:savedBeneficiaries,recipientTab,recipientQuery,serviceReturn,balanceControl:BalanceControl(true,true)}):Chat()}</div>${walletPage?(walletDetail?'':walletDock(view,Icon)):['profile','service'].includes(view)?'':Composer()}`;syncVoice();mountStage(app);const thread=app.querySelector('.thread');if(thread){thread.scrollTop=old??thread.scrollHeight;if(scroll&&old!==undefined)easeScroll(thread,thread.scrollHeight);}if(!scroll)for(const pos of scrollers){const el=app.querySelector(pos.selector);if(el){el.scrollLeft=pos.left;el.scrollTop=pos.top;}}renderOverlay();wireWallet();wireRefresh();syncScrollers();syncHeader(thread?.scrollTop||app.querySelector('.screen')?.scrollTop||0);syncComposerState();animateBalance();warmStatementShares();M.current(state).messages.forEach(m=>seenMessages.add(m.id));}
function paintBalance(value){if(hidden)return;const [whole,dec]=M.money(value).split('.');app.querySelectorAll('.mini-balance .whole').forEach(el=>el.textContent=whole);app.querySelectorAll('.mini-balance .dec').forEach(el=>{el.textContent=dec?'.'+dec:'';el.hidden=!dec;});app.querySelectorAll('[data-balance-text]').forEach(el=>el.textContent=M.money(value));}
function animateBalance(){cancelAnimationFrame(balanceFrame);const start=displayedBalance,end=state.balance,duration=balanceDurationNext;balanceDurationNext=200;if(hidden||start===end||matchMedia('(prefers-reduced-motion: reduce)').matches){displayedBalance=end;paintBalance(end);return;}paintBalance(start);const began=performance.now();function frame(now){const t=Math.min(1,(now-began)/duration);displayedBalance=Math.round(start+(end-start)*(1-Math.pow(1-t,3)));paintBalance(displayedBalance);if(t<1)balanceFrame=requestAnimationFrame(frame);else displayedBalance=end;}balanceFrame=requestAnimationFrame(frame);}

function syncScrollers(){app.querySelectorAll('.queue-items,.suggestions').forEach(row=>{row.classList.toggle('overflowing',row.scrollWidth>row.clientWidth+2);row.classList.toggle('at-end',row.scrollLeft+row.clientWidth>=row.scrollWidth-2);});}
function syncHeader(top){app.querySelector('.header')?.classList.toggle('scrolled',(top||0)>4);for(const header of app.querySelectorAll('.page-header')){const parent=header.closest('.service-page,.profile-layout,.transactions-page'),scroller=parent?.querySelector('.service-body,.profile-page,.activity-body')||header.closest('.commerce-page')||app.querySelector('.wallet-view');header.classList.toggle('is-scrolled',(scroller?.scrollTop||0)>3);}}

function composerExpanded(){const area=app.querySelector('.compose-area');return !!area&&(!!String(draft||'').trim()||!!attachment||typing||voiceState.active||document.activeElement?.id==='message');}
function syncComposerState(){const area=app.querySelector('.compose-area');if(!area)return;area.classList.toggle('is-rest',!composerExpanded());}
function patchPurchase(id){const task=M.findTask(state,id);if(!task)return;const thread=app.querySelector('.thread'),top=thread?.scrollTop;const template=document.createElement('template');template.innerHTML=Purchase(task);const card=app.querySelector('[data-card="'+id+'"]');if(card){const updated=template.content.querySelector('[data-card]');if(updated){card.className=updated.className;card.replaceChildren(...updated.childNodes);}}else{const choice=[...app.querySelectorAll('[data-action]')].find(el=>el.dataset.action.startsWith('recipient:'+id+':')),bubble=choice?.closest('.bubble');if(bubble)bubble.replaceWith(template.content);}
 const queue=app.querySelector('[data-action="queue:'+id+'"]');if(queue){const small=queue.querySelector('small'),statusLabel=queue.querySelector('.queue-status');if(small)small.textContent=task.amount?amount(task):'Amount needed';if(statusLabel)statusLabel.textContent=status(task);}
 const pending=app.querySelector('.pending-strip span');if(pending&&M.activeTask(state)?.id===id)pending.textContent=label(task)+' · '+status(task);
 const suggestions=app.querySelector('.suggestions');if(suggestions){const left=suggestions.scrollLeft,holder=document.createElement('template');holder.innerHTML=Composer();const updated=holder.content.querySelector('.suggestions');if(updated){suggestions.replaceChildren(...updated.childNodes);suggestions.scrollLeft=left;}}
 if(thread&&top!==undefined)thread.scrollTop=top;announce('Purchase details updated.');}
function scrollToCard(id){const el=app.querySelector('[data-card="'+id+'"]')||app.querySelector('[data-queue-task="'+id+'"]');revealInThread(el);}

function updateAvatar(avatar){
  updateProfile({avatar},{refresh:false});
  for(const preview of document.querySelectorAll('.profile-avatar,.wallet-avatar'))preview.innerHTML=avatarHTML(profile);
  for(const choice of overlay.querySelectorAll('.avatar-choice')){
    const selected=choice.dataset.action==='avatar:'+profile.avatar?.id;
    choice.classList.toggle('selected',selected);
    choice.setAttribute('aria-pressed',String(selected));
  }
}
function profileSwitch(title,detail,key,on){return '<button class="option-row" role="switch" aria-checked="'+on+'" data-action="profile-toggle:'+key+'"><span>'+title+'<small>'+detail+'</small></span><span class="switch '+(on?'on':'')+'" aria-hidden="true"></span></button>';}
function overlayData(){
 if(sheet?.kind==='wallet-voice')return {
   title:'Talk to Kamso',
   body:'<div class="wallet-voice-status"><div class="voice-status"><span class="voice-orb" aria-hidden="true"></span><span><strong role="status"></strong><small></small></span></div></div><p class="voice-disclosure">Speech uses your browser’s voice service. You’ll review any payment before it goes through.</p>',
   actions:Button('Try again','wallet-voice-retry')+Button('Type instead','wallet-voice-type','quiet')
 };
 if(sheet?.kind==='role-picker')return {title:'Switch Earn role',body:optionRows([['reseller','Reseller'],['vendor','Vendor']],access.role,'earn-select-role',{Icon,key:'role'})};
 if(sheet?.kind==='earn-period')return {title:'Earn period',body:optionRows(earnPeriods,earnPeriod,'earn-period-select',{Icon,key:'period'})};
 if(sheet?.kind==='date-filter'){
   const filters=sheet.id==='sales'?analyticsFilters:orderFilters;
   const field=(key,label)=>`<label class="form-field"><span>${label}</span><input type="date" data-order-date="${key}" value="${esc(filters[key])}"></label>`;
   const single=filters.start&&filters.start===filters.end;
   return {title:sheet.id==='sales'?'Sales date range':'Order date range',
     body:`<label class="date-filter-single"><input type="checkbox" data-action="date-filter-single" ${single?'checked':''}> Single date</label>
     <div class="history-date-fields">${field('start',single?'Date':'Start date')}${field('end','End date')}</div><p class="field-error" data-order-date-error role="status"></p>`,
     actions:Button('Apply','date-filter-apply','primary')};
 }
 if(['order-track','order-update'].includes(sheet?.kind))return earn.orderSheet(sheet.kind,sheet.id);
 if(sheet?.kind.startsWith('earn'))return earn.view(sheet.kind,sheet.id);
 if(sheet?.kind==='beneficiary-delete'){const recipient=sheet.id;return {title:'Delete beneficiary?',body:'<p>Remove <strong>'+esc(recipient.name)+'</strong> from your saved beneficiaries?</p><p class="small muted">'+esc(recipient.account)+' · '+esc(recipient.bank)+'</p><p class="small muted">Your transaction history will stay available.</p>'+(sheet.error?'<p role="alert">'+esc(sheet.error)+'</p>':''),actions:Button('Keep','close','quiet')+Button('Delete','beneficiary-delete-confirm','beneficiary-danger')};}

 if(sheet?.kind==='reward-next')return rewardReturnSheet(state,rewardReminders,{Icon,Button},sheet.reminderError);
 if(sheet?.kind==='chat-more')return {title:'Conversation options',body:Button('All conversations','history','quiet','MessageCircle')+Button('Profile & settings','profile','quiet','User'),actions:''};
 if(sheet?.kind==='reward')return {title:'You unlocked ₦100! 🎉',body:'<div class="reward-popup permanent-celebration">'+confetti()+'<span class="reward-gift" aria-hidden="true">'+Icon('Gift')+'</span><p class="reward-eyebrow">Daily reward</p><strong class="reward-unlocked-value"><small>₦</small>100</strong><p>Your reward is ready.</p><p class="small muted">Demo reward. Simulated wallet credit.</p><button class="reward-sound" aria-pressed="'+rewardSound+'" data-action="reward-sound">'+Icon('Volume2')+(rewardSound?'Sound on':'Sound off')+'</button></div>',actions:Button(rewardClaiming?'Receiving…':'Receive ₦100','reward-receive','neutral','Gift',rewardClaiming)};

 if(sheet?.kind==='wallet-bank')return {title:'Choose bank',body:'<label class="selection-search">'+Icon('Search')+'<input id="option-search" type="search" aria-label="Search banks" placeholder="Search banks"></label>'+optionRows(M.BANKS.map(b=>[b,b]),serviceDraft.bank,'wallet-bank-select',{Icon})+'<p class="selection-empty muted small" hidden>No matching banks.</p>',actions:''};

 if(sheet?.kind==='recipients'){const rows=recipientOptions(state.transactions,sheet.key,sheet.source),phone=sheet.key==='phone';return {title:phone?'Choose recipient':sheet.key==='meter'?'Recent meters':'Recent accounts',body:(phone?pillTabs([['contacts','Contacts'],['recent','Recent']],sheet.source,'recipient-tab','Recipient source','recipient-tabs'):'')+'<label class="selection-search">'+Icon('Search')+'<input id="recipient-search" type="search" aria-label="Search recipients" placeholder="Search name or number"></label><div class="recipient-list">'+rows.map((r,i)=>'<button class="recipient-list-row" data-action="recipient-pick:'+i+'"><span class="recipient-avatar">'+Icon(phone?'User':sheet.key==='meter'?'Zap':'Landmark')+'</span><span><strong>'+esc(r.name)+'</strong><small>'+esc(r.number)+(r.provider?' · '+esc(r.provider):'')+'</small></span>'+Icon('ChevronRight')+'</button>').join('')+'</div><p class="recipient-search-empty small muted" '+(rows.length?'hidden':'')+'>No '+(sheet.source==='contacts'?'matching contacts':'recent recipients')+'. You can type the number directly.</p>'+(sheet.source==='contacts'?'<p class="small muted">Demo contacts. Your phone address book is not accessed.</p>':''),actions:''};}

 if(sheet?.kind==='document-share'){const receipt=sheet.documentKind==='receipt',ready=!!sheet.pdf&&(!receipt||!!sheet.png);return {title:sheet.format?'Download receipt':'Share',body:sheet.format?'<p>Choose your receipt format.</p><div class="share-format-options">'+Button('PDF','document-download:pdf','quiet','ReceiptText',!sheet.pdf)+Button('PNG','document-download:png','quiet','Image',!sheet.png)+'</div>':'<div class="document-share-preview" aria-label="Document preview">'+sheet.document.svg+'</div><p class="document-share-caption">'+(receipt?'Receipt image · Download as PDF or PNG':sheet.documentKind==='statement'?'Statement of account · PDF':'Account details · PDF')+'</p>'+Button('Share','document-apps','neutral','Share2',!ready)+'<p class="small muted share-apps-note">Choose an available app in your device’s share menu.</p>'+(!ready&&!sheet.error?'<div class="share-file-loading" role="status">Preparing your files…</div>':'')+(sheet.notice?'<p class="share-feedback" role="status">'+esc(sheet.notice)+'</p>':'')+(sheet.error?'<p class="field-error" role="alert">'+esc(sheet.error)+'</p>':''),actions:sheet.format?Button('Back','document-back','quiet','ArrowLeft'):Button('Download','document-download','neutral','Download',!sheet.pdf)+Button('Copy','document-copy','quiet','Copy',receipt&&!sheet.png)};}

 if(sheet?.kind==='profile-avatar')return {title:'Your profile picture',body:'<div class="profile-sheet avatar-studio"><div class="avatar-preview"><span class="avatar-preview-ring"><span class="profile-avatar">'+avatarHTML(profile)+'</span></span><div class="avatar-preview-copy"><span class="avatar-kicker">Avatar studio · 10 looks</span><strong>Choose your look</strong><p>Pick a character, surprise yourself, or upload a photo.</p></div></div><div class="avatar-picker" role="group" aria-label="Choose an avatar">'+P.AVATARS.map(a=>'<button class="avatar-choice '+(profile.avatar?.id===a.id?'selected':'')+'" data-action="avatar:'+a.id+'" aria-label="'+a.label+'" aria-pressed="'+(profile.avatar?.id===a.id)+'"><span class="avatar-choice-face" role="img" aria-label="'+a.label+'">'+a.emoji+'</span></button>').join('')+'</div><div class="avatar-actions">'+Button('Surprise me','avatar-shuffle','quiet','RotateCcw')+Button('Upload photo','profile-avatar-upload','quiet','Image')+'</div>'+Button('Use initials','profile-avatar-reset','quiet','User')+'</div>',actions:Button('Done','close','neutral')};
 if(sheet?.kind==='profile-details')return {title:'Personal details',body:'<div class="form-field"><label for="profile-name">Username</label><input id="profile-name" autocomplete="username" maxlength="24" aria-invalid="'+!!profileError+'" aria-describedby="profile-name-error" value="'+esc(profileName)+'"></div>'+Fact('Account name',profile.name)+Fact('Account email',profile.email)+Fact('Mobile number',profile.phone)+'<p class="small muted">Sample account details. Email and phone changes would require verification.</p>'+'<p class="field-error" id="profile-name-error" role="alert" '+(profileError?'':'hidden')+'>'+profileError+'</p>',actions:Button('Save','profile-save','neutral')};
 if(sheet?.kind==='profile-security')return {title:'Security & privacy',body:profileSwitch('Hide balance by default','Keep the wallet balance private when you reopen the app.','hideBalance',profile.hideBalance)+'<div class="profile-info-block"><h3>Payment approval</h3><p>PIN and biometric approval are simulated in this demo.</p></div><div class="profile-info-block"><h3>Your data</h3><p>Demo preferences and history are saved on this device.</p></div>',actions:''};
 if(sheet?.kind==='profile-notifications')return {title:'Notifications',body:profileSwitch('Payment updates','Show your in-app transaction updates.','paymentUpdates',profile.paymentUpdates)+profileSwitch('Product news','Save your preference for product announcements.','productNews',profile.productNews)+'<p class="small muted">Preferences are saved on this device. Push delivery is not connected in this demo.</p>',actions:''};
 if(sheet?.kind==='profile-support')return {title:'Help & support',body:'<div class="profile-info-block"><h3>Where is my receipt?</h3><p>Open any submitted transaction in Wallet or Transactions to view its receipt and status.</p></div><div class="profile-info-block"><h3>A payment is pending</h3><p>Check its status before trying again. A pending receipt is not a successful payment confirmation.</p></div><div class="profile-info-block"><h3>Need account support?</h3><p>Live customer support is not connected in this demo.</p></div>',actions:''};
 if(sheet?.kind==='profile-about')return {title:'About Kamso',body:'<h2>Everyday payments and selling</h2><p>Pay bills, send money and earn by sharing products from your shop.</p>'+Fact('Market','Nigeria')+Fact('Currency','Nigerian naira (₦)')+'<p class="small muted">Accounts, verification and payments are simulated.</p>',actions:''};
 if(sheet?.kind==='service'){const service=P.SERVICES.find(s=>s.id===sheet.id);return {title:service?.title||'Explore',body:'<span class="badge">Service preview</span><h2>'+service.title+'</h2><p>'+service.description+'</p><h3>What you would review</h3><ul class="service-details">'+service.details.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul><p class="small muted">This service is not connected in the demo.</p>',actions:''};}
 if(sheet?.kind==='profile-verify'){const tier=P.TIERS.find(t=>t.id===Number(sheet.id)),locked=profile.tier<tier.id-1;return {title:'Tier '+tier.id+' · '+tier.name,body:sheet.phase==='checking'?'<div class="reply-skeleton" role="status"><div class="skeleton-line"></div><div class="skeleton-line medium"></div><strong>Checking sample details…</strong></div>':sheet.phase==='complete'?'<div class="profile-verification-result" role="status">'+Icon('CircleCheck')+'<h2>Demo verification complete</h2><p>Your sample account is now Tier '+profile.tier+'. No identity document was collected or verified.</p></div>':'<p>'+tier.summary+'</p><ul class="service-details">'+tier.checks.map(item=>'<li>'+item+'</li>').join('')+'</ul><p class="small muted">Illustrative requirements only. Use sample details, not a real identity document.</p>'+(sheet.error?'<p class="field-error" role="alert">'+esc(sheet.error)+'</p>':'')+(locked?'<p>Complete Tier '+(tier.id-1)+' first.</p>':'<button class="profile-sample-choice" role="checkbox" aria-checked="'+!!sheet.sample+'" data-action="profile-sample">'+Icon(sheet.sample?'CircleCheck':'CircleHelp')+'Use sample details</button>'),actions:(!locked&&sheet.phase!=='complete'?Button(sheet.phase==='checking'?'Checking…':'Verify sample','profile-run-verification','neutral','ShieldCheck',!sheet.sample||sheet.phase==='checking'):'')};}

 if(sheet?.kind==='tx-help')return {title:'About transaction',body:'<p class="sheet-lead">This list shows every payment your demo account has attempted, newest first.</p><ul class="activity-help-list"><li><strong>Transactions</strong> shows everything you sent or paid.</li><li><strong>Bills</strong> narrows the list to airtime, data, voice and electricity.</li><li><strong>Requests</strong> is where money you ask for will appear.</li></ul><p class="small muted">Search by name, number or reference. The filter button adds dates, types, status and amount. Pending and failed attempts stay here without debiting your balance.</p>',actions:Button('Got it','close')};
 if(sheet?.kind==='tx-filters')return {title:'Filter transactions',body:filtersBody(txDraft),actions:Button('Clear','tx-draft-reset','quiet')+Button('Apply','tx-apply','neutral')};
 if(sheet?.kind==='tx-sort')return {title:'Sort transactions',body:H.SORTS.map(([id,label])=>Button(label,'tx-order:'+id,'quiet',txFilters.sort===id?'CircleCheck':'')).join(''),actions:''};const t=sheet?.id?M.findTask(state,sheet.id):null;
 if(['account','add-money'].includes(sheet?.kind))return {title:sheet.kind==='add-money'?'Add money':'Wallet details',body:`<section class="fund-account-card"><div class="fund-account-heading">${walletMark()}<span><strong>Kamso Wallet</strong><small>NGN · Nigeria</small></span></div><div class="fund-account-details"><span><small>${esc(profile.name)} · Demo receiving number</small><strong>${esc(profile.phone)}</strong></span>${IB('Copy receiving number','copy-account','Copy')}${IB('Share wallet details','share-account','Share2')}</div></section><p class="fund-account-note">Sample receiving details for the preview.</p>`,actions:''};

 if(sheet?.kind==='auth'&&t){
   if(sheet.step==='checking')return {title:'Confirm payment',body:`<div class="auth-checking" role="status">${Icon('Lock')}<strong>Confirming demo payment…</strong></div>`};
   const key=(digit)=>`<button type="button" class="pin-key" data-action="auth-digit:${digit}">${digit}</button>`;
   return {title:'Confirm payment',body:`<div class="payment-pin">
     <p>Enter your 4 digit payment PIN.</p>
     <div class="payment-pin-dots" data-pin-count="0" aria-label="0 of 4 digits entered" role="status">${'<i aria-hidden="true"></i>'.repeat(4)}</div>
     <div class="payment-pin-keys" role="group" aria-label="PIN keypad">
       ${[1,2,3,4,5,6,7,8,9].map(key).join('')}
       <button type="button" class="pin-key pin-utility" data-action="auth-biometric" aria-label="Use biometrics">${Icon('ScanFace')}</button>
       ${key(0)}
       <button type="button" class="pin-key pin-utility" data-action="auth-delete" aria-label="Delete last digit">${Icon('Backspace')}</button>
     </div><p class="small muted" data-pin-feedback role="status">Preview PIN. Any four digits work.</p></div>`,
     actions:Button('Confirm PIN','auth-confirm','primary','Check',true)};
 }
 if(sheet?.kind==='processing'&&t)return {title:'Processing payment',body:'<div class="success-state processing-state" role="status"><div class="processing-ring">'+Icon('LoaderCircle')+'</div><h2>Processing your payment…</h2><strong class="success-amount">'+amount(t)+'</strong><p>'+label(t)+'</p><p class="small muted">This will only take a moment.</p></div>',actions:''};

 if(sheet?.kind==='pending'&&t)return {title:'Payment pending',body:'<div class="success-state"><h2>Awaiting confirmation</h2><strong class="success-amount">'+amount(t)+'</strong><p class="small muted">Check the status before trying this payment again.</p></div>',actions:Button(checking===t.id?'Checking…':'Check status','check:'+t.id,'neutral','RotateCcw',!!checking)+Button('Receipt','receipt:'+t.reference,'quiet','ReceiptText')};
 if(sheet?.kind==='success'&&t)return {title:'Transaction successful',body:'<div class="success-state permanent-celebration">'+confetti()+'<div class="success-badge">'+Icon('Check')+'</div><h2>Transaction successful.</h2><strong class="success-amount">'+amount(t)+'</strong><p>'+label(t)+'</p><p class="small muted">Your payment has gone through in the demo.</p></div>'+beneficiarySuccess(t),actions:Button('Done','success-done:'+t.id,'neutral','Check')+Button('Receipt','success-receipt:'+t.id,'quiet','ReceiptText')};
 if(sheet?.kind==='failed'&&t)return {title:'Payment failed',body:`<div class="success-state failed"><div class="success-badge">${Icon('X')}</div><strong class="success-amount">${amount(t)}</strong><p class="muted small">${esc(t.receipt?.reason||'The purchase could not be completed.')}</p><p class="small muted">No money left your account.</p></div>`,actions:Button('Try again','retry:'+t.id,'neutral','RotateCcw')+Button('Close','success-done','quiet')};
 if(sheet?.kind==='soon')return {title:esc(sheet.id||'Coming soon'),body:'<p class="muted">This concept starts with payments. '+esc(sheet.id||'This feature')+' is part of the wider product direction: investments, savings, buy goods, loans, invoices and selling.</p>',actions:Button('Got it','close','quiet')};
 if(sheet?.kind==='attach')return {title:'Attach a photo',body:'<div class="attach-options">'+Button('Camera','attach-camera','quiet','Camera')+Button('Photo library','attach-library','quiet','Image')+'</div><p class="small muted">Photos stay on this device. Nothing is uploaded.</p><input id="file-camera" type="file" accept="image/*" capture="environment" hidden><input id="file-library" type="file" accept="image/*" hidden>',actions:Button('Cancel','close','quiet')};
 if(sheet?.kind==='range')return {title:'Statement date range',body:'<p class="muted">Choose the first and last day to include.</p><div class="form-field"><label for="range-start">Start date</label><input id="range-start" type="date" value="'+range.start+'" max="'+M.day(new Date().toISOString())+'"></div><div class="form-field"><label for="range-end">End date</label><input id="range-end" type="date" value="'+range.end+'" max="'+M.day(new Date().toISOString())+'"></div><p class="field-error" role="alert">'+rangeError+'</p>',actions:Button('Generate PDF','generate-statement','neutral','ReceiptText')};

 if(sheet?.kind==='pdf-loading')return {title:'Preparing statement',body:'<div class="payment-loading" role="status">'+Icon('LoaderCircle')+'Generating your PDF…</div>',actions:Button('Cancel','close','quiet')};
 if(sheet?.kind==='choose'&&t){const opts=optionsFor(t,sheet.key),title=sheet.key==='bank'?'Choose bank institution':sheet.key==='forWho'?'Who is this for?':sheet.key==='provider'?(t.kind==='electricity'?'Electricity provider':'Choose network'):'Choose a bundle',isProvider=sheet.key==='provider';const list=optionRows(opts,t[sheet.key],'select:'+t.id+':'+sheet.key,{Icon,key:sheet.key});return {title,body:('<label class="selection-search">'+Icon('Search')+'<input type="search" aria-label="Search options" placeholder="Search '+(isProvider?'providers':'options')+'" id="option-search"></label>'+(sheet.key==='bundle'?'<div class="selection-filters">'+Button('All offers','filter:all','quiet')+Button('Within balance','filter:affordable','quiet')+'</div>':'')+list+'<p class="selection-empty muted small" hidden>No matching options. Try another search.</p>')+'<p class="small muted">'+(isProvider?'Providers shown for this Nigeria demo.':'Your choice updates the purchase details.')+'</p>',actions:Button('Cancel','close','quiet')};}
 if(sheet?.kind==='review'&&t){const recipient=t.kind==='send'?t.accountName:t.kind==='electricity'?(t.meterName||(t.electricityType==='postpaid'?'Postpaid account':'Prepaid meter')):t.forWho==='me'?'My number':'Someone else';return {title:'Final review',body:'<div class="review-hero"><p>'+label(t)+' · '+esc(t.bank||t.provider)+'</p><strong>'+amount(t)+'</strong></div><dl>'+Fact('Recipient',recipient)+Fact(t.kind==='send'?'Account number':t.kind==='electricity'?electricityLabel(t.electricityType):'Mobile number',t.kind==='send'?t.accountNumber:t.kind==='electricity'?t.meter:t.phone)+Fact(t.kind==='send'?'Bank institution':'Network / provider',t.bank||t.provider)+(t.kind==='data'?Fact('Data plan',M.CATALOG.data.find(plan=>plan.id===t.bundle)?.name||''):'' )+Fact('Paying from','My Wallet · '+M.RULES.phone)+Fact('Purchase amount',amount(t))+Fact('Fee','₦'+M.money(t.quote.fee+FLAW_FEE))+Fact('Total debit','₦'+M.money(t.quote.total+FLAW_FEE),true)+Fact('Available balance','₦'+M.money(state.balance))+Fact('Balance after payment','₦'+M.money(state.balance-t.quote.total-FLAW_FEE))+'</dl>'+(t.quote.terms?'<div class="terms">'+Icon('Clock')+'<p>'+t.quote.terms+'</p></div>':'')+'<p class="small muted">Confirm the recipient and details. Approval and payment are simulated.</p>',actions:Button('Edit details','edit:'+t.id,'quiet')+Button('Continue','pay:'+t.id,'neutral')};}
 if(sheet?.kind==='receipt'){const rec=M.findRecord(state,sheet.id);if(!rec)return {title:'Transaction details',body:'<p>No transaction has been submitted yet.</p>',actions:Button('Done','close')};const outcome=rec.status||'paid';return {title:'Transaction receipt',body:'<div class="receipt-summary"><span class="badge '+outcome+'">'+(outcome==='paid'?'Success':outcome==='failed'?'Failed':'Pending')+'</span><h2 class="sheet-product">₦'+M.money(rec.total)+'</h2><p>'+esc(rec.name)+'</p></div><dl>'+Fact('Recipient',rec.recipient)+Fact('Provider',rec.provider)+(rec.electricityType?Fact('Billing type',rec.electricityType==='postpaid'?'Postpaid':'Prepaid'):'')+(rec.sampleToken?Fact('Sample meter token',rec.sampleToken):'')+(rec.bundleName?Fact('Plan',rec.bundleName)+Fact('Validity',rec.bundleTerms):'')+Fact('Reference',rec.reference)+Fact('Time',M.time(rec.at))+Fact(rec.direction==='in'?'Amount credited':'Amount debited',outcome==='paid'?'₦'+M.money(rec.total):outcome==='failed'?'₦0':'Awaiting confirmation',true)+'</dl>'+(rec.reason?'<p class="field-error">'+esc(rec.reason)+'</p>':'')+'<p class="small muted">'+(outcome==='paid'?(rec.direction==='in'?'Sample credit receipt.':'Sample payment receipt.'):'Transaction record. This is not a successful payment confirmation.')+'</p>',actions:(rec.sampleToken?Button('Copy token','copy-bill-token:'+rec.reference,'quiet','Copy'):'')+Button('Share','share-receipt:'+sheet.id,'neutral','Send')};}
 if(sheet?.kind==='wallet')return {title:'Your wallet',body:`<p class="muted">My Wallet · NGN demo account</p><h2 class="sheet-product">${balance()}</h2><p class="small muted">Completed purchases across your demo conversations.</p>${state.transactions.length?state.transactions.map(t=>txRow(t,true,'modal')).join(''):'<div class="empty"><h2>No purchases yet</h2><p>Confirmed purchases will appear here.</p></div>'}`,actions:Button('Get statement','statement-prompt','neutral','ReceiptText')};
 if(sheet?.kind==='updates'&&!profile.paymentUpdates&&!rewardReminders.notifications.length)return {title:'Notifications',body:'<h2>Payment updates are paused</h2><p>You can turn them back on in Profile.</p>',actions:Button('Preferences','profile-notifications','neutral')};
 if(sheet?.kind==='updates')return {title:'Notifications',body:`${rewardReminders.notifications.slice().reverse().map(n=>`<button class="update-row" data-action="reward-notification:${esc(n.id)}">${Icon('Gift')}<span>${esc(n.title)}<small>${esc(n.text)}</small></span></button>`).join('')}${profile.paymentUpdates&&state.transactions.length?state.transactions.slice().reverse().map(t=>`<button class="update-row" data-action="receipt:${t.id}">${Icon(t.status==='paid'?'CircleCheck':t.status==='failed'?'CircleAlert':'Clock')}<span>${esc(t.name)} ${t.status==='paid'?(t.direction==='in'?'received':t.kind==='send'?'sent':'purchased'):t.status==='failed'?'failed':'pending'}<small>${M.time(t.at)} · Tap to view receipt</small></span></button>`).join(''):!rewardReminders.notifications.length?'<div class="empty"><h2>You’re all caught up</h2><p>Confirmed purchase updates will appear here.</p></div>':''}<p class="small muted">In-app demo updates. Carrier messages and push delivery are not connected.</p>`,actions:Button('Done','close')};
 if(sheet?.kind==='settings')return {title:'Demo settings',body:`<button class="option-row" data-action="theme" role="switch" aria-checked="${theme==='dark'}"><span>Dark mode</span><span class="switch ${theme==='dark'?'on':''}"></span></button><button class="option-row" data-action="interrupt" role="switch" aria-checked="${interrupt}"><span>Interrupt demo payments<small>Explore status recovery</small></span><span class="switch ${interrupt?'on':''}"></span></button><button class="option-row" data-action="fail-next" role="switch" aria-checked="${failNext}"><span>Fail demo payments<small>Keep a failed transaction receipt</small></span><span class="switch ${failNext?'on':''}"></span></button><p class="small muted">Nigeria and naira (₦). Fictional account. Minimum amounts and meter validation are prototype rules, not current provider requirements.</p>`,actions:Button('Reset demo','reset','quiet')};
 return {title:sheet?.kind==='add-money'?'Add money':'My Wallet',body:'<h2>Your demo account</h2><p>No wallet account is connected. Adding money is outside this prototype.</p>',actions:Button('Done','close')};
}
function renderOverlay({animate=true}={}){successObserver?.disconnect();if(sheet?.kind==='pdf'&&pdfFile){app.inert=true;overlay.innerHTML='<div class="overlay"><section class="pdf-viewer" role="dialog" aria-modal="true" aria-label="Statement PDF"><header>'+IB('Close PDF','close','X')+'<strong>Statement PDF</strong>'+Button('Download','download-pdf','quiet','Download')+'</header><iframe title="Statement PDF document" src="'+pdfFile.uri+'"></iframe></section></div>';overlay.querySelector('[role=dialog]').focus();return;}if(drawer){app.inert=true;overlay.innerHTML=`<div class="drawer-overlay"><button class="scrim" data-action="close" aria-label="Close chat history"></button><aside class="history-drawer" role="dialog" aria-modal="true" aria-labelledby="history-title" tabindex="-1"><header><h2 id="history-title" class="drawer-brand">Kamso</h2>${IB('Close','close','X')}</header>${Button('New conversation','new-chat','neutral','Plus')}<label class="history-search">${Icon('Search')}<input id="history-search" type="search" aria-label="Search conversations" placeholder="Search conversations"></label><button class="drawer-home" data-action="home">${Icon('House')}Dashboard</button><p class="history-label">Recent chats</p><div class="history-list">${state.chats.map(c=>`<button class="history-item ${c.id===state.current?'selected':''}" data-action="chat:${c.id}">${Icon('MessageCircle')}<span>${esc(c.title)}<small>${M.time(c.createdAt)}</small></span></button>`).join('')}</div><footer>${Button('Profile & settings','profile','quiet','User')}</footer></aside></div>`;overlay.querySelector('[role=dialog]').focus();return;}
 if(!sheet){overlay.innerHTML='';app.inert=false;watchSuccessMessages();return;}const d=overlayData();app.inert=true;overlay.innerHTML=`<div class="overlay"><button class="scrim" aria-label="Close sheet" tabindex="-1" data-action="close"></button><button class="sheet-grab" aria-label="Drag down or tap to close" tabindex="-1" data-action="close"><span></span></button><section class="sheet${animate?'':' sheet-still'}" data-sheet-surface="inset" data-sheet-kind="${esc(sheet.kind)}" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1"><header class="sheet-header"><div class="sheet-heading"><h2 id="sheet-title">${d.title}</h2>${d.subtitle?'<p class="sheet-subtitle">'+d.subtitle+'</p>':''}</div>${IB('Close','close','X')}</header><div class="sheet-body">${d.body}</div>${d.actions?'<footer class="sheet-footer">'+d.actions+'</footer>':''}</section></div>`;overlay.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=search])').forEach(el=>el.classList.add('text-input'));overlay.querySelector('[role=dialog]').focus({preventScroll:true});arrangeSheetActions();if(sheet.kind==='wallet-voice')syncWalletVoice();let y;const h=overlay.querySelector('.sheet-grab');h.addEventListener('pointerdown',e=>{y=e.clientY;h.setPointerCapture(e.pointerId);});h.addEventListener('pointerup',e=>{if(e.clientY-y>60)close();});}
function open(kind,id){if(voice.active)voice.stop();clearTimeout(closeTimer);if(app.contains(document.activeElement))focusReturn=document.activeElement?.dataset?.action;drawer=false;sheet={kind,id};renderOverlay();}
function close(after=null){if(sheet?.kind==='wallet-voice')voice.stop();if(rewardClaiming&&sheet?.kind==='reward'&&!after)return;after??=()=>{};if(sheet?.kind==='success'){dismissSuccess(sheet.id);after();return;}const returnSheet=sheet?.kind==='document-share'?sheet.returnSheet:null;const done=()=>{sheet=returnSheet;drawer=false;renderOverlay();[...app.querySelectorAll('[data-action]')].find(e=>e.dataset.action===focusReturn)?.focus({preventScroll:true});after();};if(matchMedia('(prefers-reduced-motion: reduce)').matches){done();return;}overlay.firstElementChild?.classList.add('leaving');clearTimeout(closeTimer);closeTimer=setTimeout(done,160);}
function wireWallet(){wirePull(app,()=>{view='wallet';sheet=null;voice.stop();render();refreshEarnStats();});}

function wireRefresh(){const el=app.querySelector('.thread,.wallet-view,.screen.home,.activity-body');if(!el)return;let y=null;const start=cy=>{y=el.scrollTop<=0?cy:null;};const finish=cy=>{if(y!==null&&cy-y>65)refresh();y=null;};el.addEventListener('touchstart',e=>{if(!e.target.closest('input,textarea,button'))start(e.touches[0].clientY);},{passive:true});el.addEventListener('touchmove',e=>{if(y!==null&&e.touches[0].clientY-y>12)e.preventDefault();},{passive:false});el.addEventListener('touchend',e=>finish(e.changedTouches[0].clientY));}
function beneficiarySuccess(t){if(t.kind!=='send')return '';const saved=savedBeneficiaries.find(r=>r.account===t.accountNumber&&r.bank===t.bank);return '<section class="beneficiary-success"><label class="beneficiary-toggle"><span>Save as a beneficiary<small>Find this recipient faster next time.</small></span><input type="checkbox" role="switch" data-success-save="'+t.id+'" '+(saved?'checked':'')+'></label><div class="beneficiary-nickname" '+(saved?'':'hidden')+'><label for="beneficiary-nickname">Beneficiary name (optional)</label><input id="beneficiary-nickname" data-beneficiary-name="'+t.id+'" value="'+esc(saved?.name||'')+'" placeholder="'+esc(t.accountName)+'" maxlength="60"><small>Leave blank to use '+esc(t.accountName)+'.</small></div></section>';}
function persistBeneficiary(t,name,enabled){if(!t||t.status!=='paid')return;savedBeneficiaries=enabled?saveBeneficiary(savedBeneficiaries,{name:name.trim()||t.accountName,account:t.accountNumber,bank:t.bank}):savedBeneficiaries.filter(r=>r.account!==t.accountNumber||r.bank!==t.bank);try{localStorage.setItem(BENEFICIARY_STORE,JSON.stringify(savedBeneficiaries));}catch{}}
function completePayment(id){const task=M.findTask(state,id);if(!task||task.status!=='review')return;state=M.approve(state,id);save();sheet={kind:'processing',id};render({scroll:false});renderOverlay();if(M.findTask(state,id).status!=='processing')return;later(()=>{state=failNext?M.fail(state,id):M.settle(state,id,interrupt);save();const done=M.findTask(state,id);sheet=done.status==='paid'?{kind:'success',id}:done.status==='failed'?{kind:'failed',id}:walletPayment?.id===id?{kind:'pending',id}:null;render({scroll:false});if(done.status==='uncertain')scrollToCard(id);announce(done.status==='paid'?'Transaction successful.':done.status==='failed'?'Payment failed.':'Payment is pending confirmation.');},2400);}
function finishAuthentication(id){if(sheet?.kind!=='auth'||sheet.id!==id||sheet.step!=='checking')return;completePayment(id);}
function dismissSuccess(id){const task=M.findTask(state,id);if(task?.status==='paid'){state=M.acknowledgeSuccess(state,id);save();}sheet=null;if(walletPayment?.id===id){walletPayment=null;returnFromService();return;}render({scroll:false});const next=M.current(state).tasks.find(t=>['draft','review'].includes(t.status));scrollToCard(next?.id||id);}

function send(text,request){if(request===undefined&&/^(select range|choose dates|date range)$/i.test(text.trim())){rangeError='';open('range');return;}if((!text.trim()&&!attachment)||typing)return;activePurchaseId=null;const chat=state.current;const caption=text.trim()||'Please look at this photo.';if(attachment){state=M.attachPhoto(state,attachment.url,attachment.name);attachment=null;}state=M.sendUser(state,caption);draft='';view='chat';typing=true;save();render();later(()=>{const selected=state.current;state=M.selectChat(state,chat);const previousIds=new Set(M.current(state).tasks.map(t=>t.id));state=M.reply(state,request??caption);const firstNew=M.current(state).tasks.find(t=>!previousIds.has(t.id));state=M.selectChat(state,selected);typing=false;if(selected===chat&&firstNew)activePurchaseId=firstNew.id;save();render();const question=app.querySelector('.message.assistant.entering .period-choices');if(firstNew&&selected===chat)scrollToCard(firstNew.id);else revealInThread(question?.closest('.message'));announce('Kamso replied.');if(voice.active&&voiceState.mode==='conversation'&&voiceState.phase==='thinking'&&selected===chat&&view==='chat')voice.reply(voiceAnswer());},650);}
function quick(text){if(text==='Select range'){rangeError='';open('range');return;}if(text==='Try three purchases')send('Buy airtime for 100 naira and the cheapest voice and data bundles for me');else send(text);}
async function preparePdf(id){const d=M.current(state).messages.find(m=>m.id===id)?.statement;if(!d)return;open('pdf-loading');try{pdfFile=await createPdf(d);sheet={kind:'pdf',id};renderOverlay();}catch(error){sheet=null;renderOverlay();announce('PDF could not be generated. Please try again.');console.error(error);}}
function warmStatementShares(){for(const m of M.current(state).messages.filter(m=>m.statement)){const key=JSON.stringify(m.statement);if(statementShareFiles.get(m.id)?.key===key)continue;const entry={key,file:null,error:null};statementShareFiles.set(m.id,entry);updateStatementShareButton(m.id);createPdf(m.statement).then(file=>{entry.file=file;updateStatementShareButton(m.id);}).catch(()=>{entry.error='PDF could not be prepared. Tap Retry PDF to try again.';updateStatementShareButton(m.id);});}}
function updateStatementShareButton(id){const entry=statementShareFiles.get(id),button=[...app.querySelectorAll('[data-action]')].find(el=>el.dataset.action==='share:'+id);if(!button||!entry)return;button.disabled=!entry.file&&!entry.error;button.querySelector('span').textContent=entry.file?'Share':entry.error?'Retry PDF':'Preparing PDF…';}
function syncDocumentShare(){
  const panel=overlay.querySelector('[data-sheet-kind="document-share"]');
  if(!panel)return;
  const next=overlayData(),template=document.createElement('template');
  template.innerHTML=next.body+next.actions;
  const actions=[...template.content.querySelectorAll('button[data-action]')];
  for(const button of panel.querySelectorAll('button[data-action]')){
    const replacement=actions.find(element=>element.dataset.action===button.dataset.action);
    if(replacement)button.disabled=replacement.disabled;
  }
  const body=panel.querySelector('.sheet-body');
  body.querySelectorAll('.share-file-loading,.share-feedback,.field-error').forEach(element=>element.remove());
  body.append(...template.content.querySelectorAll('.share-file-loading,.share-feedback,.field-error'));
}
async function openDocumentShare(kind,data,pdf){const previous=sheet,document=documentSvg(kind,data),active={returnSheet:previous,kind:'document-share',documentKind:kind,data,document,pdf:pdf||null,png:null,error:'',notice:'',format:false};sheet=active;drawer=false;renderOverlay();try{if(!active.pdf)active.pdf=await(kind==='receipt'?createReceiptPdf(data):kind==='statement'?createPdf(data):createAccountPdf(data));if(sheet===active)syncDocumentShare();if(kind==='receipt'){active.png=await pngFromSvg(document,new URL('./assets/PlusJakartaSans.ttf',import.meta.url));if(sheet===active)syncDocumentShare();}}catch(error){if(sheet===active){active.error='The file could not be prepared. Please try again.';syncDocumentShare();}}}
function shareStatement(id){const d=M.current(state).messages.find(m=>m.id===id)?.statement;if(d)openDocumentShare('statement',d,statementShareFiles.get(id)?.file);}
function shareReceipt(id){const rec=M.findRecord(state,id);if(rec)openDocumentShare('receipt',rec);}
async function documentShareAction(action,format){if(sheet?.kind!=='document-share')return;const active=sheet,wasFormat=active.format;active.error='';active.notice='';try{if(action==='copy'){if(active.documentKind==='receipt'){if(!active.png)return;if(!navigator.clipboard?.write||!window.ClipboardItem)throw new Error('Image copying is unavailable. Use Download and choose PNG.');await navigator.clipboard.write([new ClipboardItem({'image/png':active.png.blob})]);active.notice='Image copied';}else{await navigator.clipboard.writeText(documentText(active.documentKind,active.data));active.notice='Details copied';}}else if(action==='download'){if(active.documentKind==='receipt'&&!format){active.format=true;renderOverlay();return;}const selected=format||'pdf',asset=selected==='png'?active.png:active.pdf;if(!asset)return;const a=document.createElement('a');a.href=selected==='png'?asset.uri:URL.createObjectURL(new Blob([asset.bytes],{type:'application/pdf'}));a.download=documentName(active.documentKind,active.data)+'.'+selected;a.click();active.notice=selected.toUpperCase()+' download started';active.format=false;}else if(action==='apps'){const image=active.documentKind==='receipt',asset=image?active.png:active.pdf;if(!asset)return;const file=new File([image?asset.blob:asset.bytes],documentName(active.documentKind,active.data)+(image?'.png':'.pdf'),{type:image?'image/png':'application/pdf'});if(navigator.canShare?.({files:[file]})&&navigator.share)await navigator.share({files:[file],title:'Kamso '+(image?'receipt':'document')});else active.error='App sharing is unavailable in this browser. Use Download to save your copy.';}}catch(error){if(error.name!=='AbortError')active.error=error.message?.includes('Image copying')?error.message:'This action could not complete. Please try again.';}if(sheet===active){if(wasFormat!==active.format)renderOverlay();else syncDocumentShare();}}
document.addEventListener('submit',e=>{if(e.target.id==='order-status-form'){e.preventDefault();void saveOrderStatus(e.target);return;}if(e.target.id==='earn-agreement'){e.preventDefault();const next=acceptEnrollment(access,access.role,eligibleFor(access.role),new FormData(e.target).has('accept'));if(next!==access&&rememberAccess(next))showShopStage('setup');return;}if(e.target.id==='message-form'){e.preventDefault();send(draft);}});
function syncActionErrors(scope){const slot=[...app.querySelectorAll('.action-errors')].find(el=>el.dataset.errorScope===scope);if(!slot||slot.dataset.validationActive!=='true')return;const task=scope==='service'?null:M.findTask(state,scope);const errors=scope==='service'?validateService(serviceId,serviceDraft,state.balance):task?M.validate(state,task):{};slot.innerHTML=actionErrorContent(errors,{Icon});}
function syncFieldStatus(id,key){const t=M.findTask(state,id);if(!t)return;const input=app.querySelector('[data-task="'+id+'"][data-field="'+key+'"]');if(!input)return;const wrap=input.closest('.form-field');const small=wrap?.querySelector('small');if(!wrap||!small)return;const statusKey=key==='accountNumber'?'accountStatus':key+'Status';const st=t[statusKey]||'unverified';const info=t[key==='accountNumber'?'accountName':key+'Name']||'';const err=(t.errors&&t.errors[key])||t[key==='accountNumber'?'accountError':key+'Error']||'';const ok=st==='verified',bad=st==='invalid'||st==='not-found';wrap.classList.toggle('is-verified',ok);input.setAttribute('aria-invalid',String(bad));if(ok){small.className='field-status ok';small.innerHTML=Icon('CircleCheck')+'<span>'+esc(info||'Verified')+'</span>';}else if(bad){small.className='field-status bad';small.innerHTML=Icon('CircleAlert')+'<span>'+esc(err||'Could not verify this number.')+'</span>';}else{small.className=(t.errors&&t.errors[key])?'field-error':'muted';small.textContent=(t.errors&&t.errors[key])||small.dataset.hint||'';}}
function verifyField(id,key){const t=M.findTask(state,id);if(!t)return;if(key==='accountNumber')state=M.verifyAccount(state,id);else if(key==='phone')state=M.verifyPhone(state,id);else if(key==='meter')state=M.verifyMeter(state,id);save();syncFieldStatus(id,key);syncActionErrors(id);}
document.addEventListener('focusout',e=>{const el=e.target;if(el&&el.dataset&&el.dataset.task&&['accountNumber','phone','meter'].includes(el.dataset.field))verifyField(el.dataset.task,el.dataset.field);});
document.addEventListener('focusin',e=>{if(e.target?.closest?.('.compose-area'))syncComposerState();});
document.addEventListener('focusout',e=>{if(e.target?.closest?.('.compose-area'))later(syncComposerState,0);});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.dataset&&e.target.dataset.task&&['accountNumber','phone','meter'].includes(e.target.dataset.field)){e.preventDefault();verifyField(e.target.dataset.task,e.target.dataset.field);}});
document.addEventListener('input',e=>{if(e.target.dataset.commerceSearch===view&&Object.hasOwn(commerceQueries,view)){updateCommerceSearch(view,e.target.value);return;}if(e.target.id==='chat-search-input'){searchChat(e.target.value);return;}if(e.target.dataset.successSave){const t=M.findTask(state,e.target.dataset.successSave),box=overlay.querySelector('.beneficiary-nickname');if(box)box.hidden=!e.target.checked;persistBeneficiary(t,overlay.querySelector('#beneficiary-nickname')?.value||'',e.target.checked);return;}if(e.target.dataset.beneficiaryName){persistBeneficiary(M.findTask(state,e.target.dataset.beneficiaryName),e.target.value,true);return;}if(e.target.matches('input[data-wpage],input[data-task]')){const input=e.target,key=input.dataset.field||input.dataset.wpage,scope=input.dataset.task||'service',slot=input.parentElement.querySelector('[data-number-actions]');if(slot)slot.outerHTML=numberActions(input.value,key==='account'?'accountNumber':key,scope,{Icon},true);}if(e.target.id==='profile-name'){profileName=e.target.value;profileError='';e.target.setAttribute('aria-invalid','false');const error=overlay.querySelector('#profile-name-error');if(error){error.hidden=true;error.textContent='';}return;}if(e.target.id==='transaction-search'){txFilters.query=e.target.value;txLimit=20;updateHistoryResults();return;}if(/^tx-(start|end|min|max)$/.test(e.target.id)&&sheet?.kind==='tx-filters'){txDraft[e.target.id.slice(3)]=e.target.value;editTransactionFilters('tx-field');return;}if(e.target.id==='range-start')range.start=e.target.value;if(e.target.id==='range-end')range.end=e.target.value;if(e.target.id==='message'){draft=e.target.value;if(voice.active)voice.stop();syncVoice();syncComposerState();e.target.style.height='auto';e.target.style.height=Math.min(e.target.scrollHeight,128)+'px';}
if(e.target.dataset&&e.target.dataset.wpage){serviceDraft[e.target.dataset.wpage]=e.target.value;if(e.target.dataset.wpage==='meter'&&serviceId==='electricity'){serviceDraft.verifiedBill='';serviceDraft.billError='';e.target.closest('.service-field')?.querySelector('[role=alert]')?.replaceChildren();if(serviceDraft.electricityType==='postpaid')serviceDraft.amount='';for(const selector of ['#bill-lookup-result','#bill-payment'])app.querySelector(selector)?.replaceChildren();}if(['account','bank'].includes(e.target.dataset.wpage)){serviceLookupEpoch++;serviceDraft.lookupPhase='';const status=app.querySelector('#transfer-lookup');if(status)status.innerHTML='';}if(serviceErrors[e.target.dataset.wpage]){delete serviceErrors[e.target.dataset.wpage];e.target.closest('.service-field')?.querySelector('.service-field-error')?.remove();e.target.setAttribute('aria-invalid','false');}syncActionErrors('service');return;}if(e.target.id==='transfer-recipient-search'){recipientQuery=e.target.value;app.querySelector('#transfer-recipient-results').innerHTML=transferRows(state.transactions,savedBeneficiaries,recipientTab,recipientQuery,{Icon});return;}if(e.target.id==='recipient-search'){const query=e.target.value.toLowerCase();overlay.querySelectorAll('.recipient-list-row').forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(query));const empty=overlay.querySelector('.recipient-search-empty');if(empty)empty.hidden=[...overlay.querySelectorAll('.recipient-list-row')].some(el=>!el.hidden);return;}if(e.target.id==='option-search'){const q=e.target.value.toLowerCase();overlay.querySelectorAll('.selection-option').forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(q));const empty=overlay.querySelector('.selection-empty');if(empty)empty.hidden=[...overlay.querySelectorAll('.selection-option')].some(row=>!row.hidden);}if(e.target.id==='history-search'){const query=e.target.value.toLowerCase();overlay.querySelectorAll('.history-item').forEach(row=>{const chat=state.chats.find(c=>row.dataset.action==='chat:'+c.id);const content=JSON.stringify(chat||{}).toLowerCase();row.hidden=!content.includes(query);const snippet=row.querySelector('small');if(snippet&&chat){const match=chat.messages.find(m=>m.text?.toLowerCase().includes(query));snippet.textContent=query&&match?match.text.slice(0,110):M.time(chat.createdAt);}});}if(e.target.dataset.task){state=M.updateTask(state,e.target.dataset.task,{[e.target.dataset.field]:e.target.value});save();if(['accountNumber','phone','meter'].includes(e.target.dataset.field))syncFieldStatus(e.target.dataset.task,e.target.dataset.field);syncActionErrors(e.target.dataset.task);}});
document.addEventListener('change',e=>{if(e.target.id==='file-camera'||e.target.id==='file-library'){const f=e.target.files?.[0];if(!f)return;const reader=new FileReader();reader.onload=()=>{attachment={url:reader.result,name:f.name||'Photo'};close(()=>{render({scroll:false});app.querySelector('#message')?.focus({preventScroll:true});});announce('Photo added to your message.');};reader.onerror=()=>announce('That photo could not be read.');reader.readAsDataURL(f);return;}if(e.target.dataset.task){state=M.updateTask(state,e.target.dataset.task,{[e.target.dataset.field]:e.target.value});save();if(e.target.tagName==='SELECT')render({scroll:false});}});
document.addEventListener('scroll',e=>{const t=e.target;if(!(t instanceof Element))return;if(t.classList.contains('queue-items')||t.classList.contains('suggestions'))syncScrollers();if(t.matches('.thread,.screen,.service-body,.profile-page,.activity-body,.wallet-view,.commerce-page'))syncHeader(t.scrollTop);},true);
document.addEventListener('click',e=>{const prompt=e.target.closest('[data-prompt]');if(prompt){quick(prompt.dataset.prompt);return;}const target=e.target.closest('[data-action]');if(!target)return;const [action,...rest]=target.dataset.action.split(':'),id=rest.join(':');
if(action==='profile-overview'&&earnProfileReturn&&view==='profile'){returnToEarn();return;}
if(action==='earn-return'&&earnProfileReturn){returnToEarn();return;}
if(action==='earn'){showShopStage(access.role?'setup':'roles');return;}
if(action==='earn-period'&&view==='wallet'&&access.role==='reseller'&&hasEarnAccess('reseller')){
  open('earn-period');return;
}
if(action==='earn-period-select'&&sheet?.kind==='earn-period'&&earnPeriods.some(([value])=>value===id)){
  if(earnPeriod===id){close();return;}
  close(()=>{
    earnPeriod=id;
    earnPeriodChanging=true;
    clearTimeout(earnPeriodTimer);
    updateEarnBanner();
    earnPeriodTimer=later(()=>{
      earnPeriodChanging=false;
      updateEarnBanner();
      if(earnStats==='ready'&&view==='wallet')announce('Sales and orders updated.');
    },420);
  });return;
}
if(action==='earn-sales'&&hasEarnAccess('reseller')){
  if(view==='wallet')walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;
  view='analytics';render();focusShopHeading();refreshEarnStats();return;
}
if(view==='analytics'&&action==='analytics-period'&&['7','30','all'].includes(id)){
  Object.assign(analyticsFilters,{period:id,start:'',end:''});render({scroll:false});app.querySelector(`[data-action="analytics-period:${id}"]`)?.focus({preventScroll:true});return;
}
if(action==='earn-role-picker'&&['wallet','shop','profile'].includes(view)){
  open('role-picker');return;
}
if(action==='earn-select-role'&&sheet?.kind==='role-picker'&&['reseller','vendor'].includes(id)){
  if(access.role===id){close();return;}
  if(!rememberAccess({...access,role:id}))return;
  const fromWallet=view==='wallet';
  close(()=>{
    if(fromWallet&&hasEarnAccess(id))showWalletDestination('wallet');
    else showWalletDestination('shop');
  });return;
}
if(action==='earn-roles'||action==='earn-setup'){showShopStage(action==='earn-roles'?'roles':'setup');return;}
if(action==='earn-role'&&['reseller','vendor'].includes(id)){if(rememberAccess({...access,role:id}))showWalletDestination('shop');return;}
if(action==='earn-agreement'&&eligibleFor(access.role)){showShopStage('agreement');return;}
if(action==='earn-verify'){
  earnProfileReturn=true;profileReturn='shop';view='profile';
  if(access.role==='vendor')showVendor(vendor.status==='draft'?vendor.step:'workspace');
  else {profileTab='tiers';render();}
  return;
}
if(action==='vendor-shop-tab'&&isVendorShop()&&vendorShopTabs.some(([key])=>key===id)){
  vendorShopTab=id;
  if(id!=='inventory'&&vendorShopStatus!=='loading')refreshVendorShop();
  render({scroll:false});
  app.querySelector(`[data-action="vendor-shop-tab:${id}"]`)?.focus({preventScroll:true});
  return;
}
if(action==='vendor-shop-refresh'&&isVendorShop()){
  refreshVendorShop();render({scroll:false});return;
}
if(action==='vendor-shop-order'&&isVendorShop()&&vendorShopOrders.some(order=>order.id===id)){
  showWalletDestination('orders','vendor',id);return;
}
if(action==='vendor-shop-listing'&&isVendorShop()){
  const listing=vendor.listings.find(item=>item.id===id);
  if(!listing)return;
  if(hasListingChanges(vendor)){announce('Finish your draft before editing another listing.');return;}
  if(saveVendor({...vendor,listing,listingId:id})){
    earnProfileReturn=true;profileReturn='shop';view='profile';showVendor('preview');
  }
  return;
}
if(['earn-vendor-manage','earn-vendor-listing'].includes(action)&&hasEarnAccess('vendor')){
  if(view==='wallet')walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;
  if(action==='earn-vendor-listing'&&!hasListingChanges(vendor)&&!saveVendor({...vendor,listing:emptyListing(),listingId:''}))return;
  earnProfileReturn=true;profileReturn=view==='wallet'?'wallet':'shop';
  view='profile';showVendor(action==='earn-vendor-listing'?'listing':'workspace');return;
}
if(['earn-open-catalogue','earn-profit-catalogue'].includes(action)&&hasEarnAccess('reseller')){
  openEarnDestination(action==='earn-profit-catalogue'?action:'earn-catalogue');return;
}
if(action==='earn-catalogue-back'&&view==='catalogue'){
  if(catalogueFromSmart){openEarnDestination('earn-smart');return;}
  showShopStage();app.querySelector('[data-action="earn-open-catalogue"]')?.focus({preventScroll:true});return;
}
if(action==='earn-toggle-profit'&&view==='catalogue'){
  catalogueProfitOnly=!catalogueProfitOnly;
  render({scroll:false});
  app.querySelector('[data-action="earn-toggle-profit"]')?.focus({preventScroll:true});return;
}
if(action==='earn-filter'&&Object.hasOwn(shopFilters,view)&&(id==='all'||categories.includes(id))){
  shopFilters[view]=id;render({scroll:false});app.querySelector('[data-action="earn-filter:'+id+'"]')?.focus({preventScroll:true});return;
}
if(action==='commerce-search-clear'&&Object.hasOwn(commerceQueries,view)){
  const field=app.querySelector('#commerce-search');
  if(field){field.value='';updateCommerceSearch(view,'');field.focus({preventScroll:true});}
  return;
}
if(action==='date-filter'||action==='date-filter-clear'){
  if((id==='sales'&&view!=='analytics')||(id==='orders'&&(view!=='orders'||selectedOrder)))return;
  if(!['sales','orders'].includes(id))return;
  if(action==='date-filter'){open('date-filter',id);return;}
  const filters=id==='sales'?analyticsFilters:orderFilters;
  Object.assign(filters,{period:'all',start:'',end:''});
  render({scroll:false});app.querySelector('[data-action="date-filter:'+id+'"]')?.focus();return;
}
if(action==='date-filter-single'&&sheet?.kind==='date-filter'){
  const single=overlay.querySelector('[data-action="date-filter-single"]').checked;
  overlay.querySelector('[data-order-date="start"]').previousElementSibling.textContent=single?'Date':'Start date';
  overlay.querySelector('[data-order-date-error]').textContent='';return;
}
if(action==='date-filter-apply'&&sheet?.kind==='date-filter'){
  const start=overlay.querySelector('[data-order-date="start"]').value;
  const single=overlay.querySelector('[data-action="date-filter-single"]').checked;
  const end=single?start:overlay.querySelector('[data-order-date="end"]').value;
  if(single&&!start){overlay.querySelector('[data-order-date-error]').textContent='Choose a date.';return;}
  if(start&&end&&start>end){overlay.querySelector('[data-order-date-error]').textContent='End date must be on or after the start date.';return;}
  const scope=sheet.id,filters=scope==='sales'?analyticsFilters:orderFilters;
  Object.assign(filters,{start,end,period:start||end?'custom':'all'});
  close(()=>{render({scroll:false});app.querySelector('[data-action="date-filter:'+scope+'"]')?.focus();});return;
}
if(view==='orders'&&!selectedOrder&&(
  action==='order-group'&&['all','open','delivered','cancelled'].includes(id)||
  action==='order-period'&&['all','today'].includes(id)
)){
  if(action==='order-group')orderFilters.group=id;
  else Object.assign(orderFilters,{period:id,start:'',end:''});
  render({scroll:false});
  app.querySelector(`[data-action="${action}:${id}"]`)?.focus({preventScroll:true});return;
}
if(action==='earn-tab'&&hasEarnAccess('reseller')&&['shop','smart'].includes(id)){
  shopTab=id;shopItem=null;render();app.querySelector('[data-action="earn-tab:'+id+'"]')?.focus();
  if(id==='smart')refreshSmartEarn();
  return;
}
if(action==='earn-item'&&hasEarnAccess('reseller')&&offerById(id)){
  shopListScroll=app.querySelector('.commerce-page')?.scrollTop||0;
  shopItem=id;render();focusShopHeading();refreshEarnStats();return;
}
if(action==='earn-item-back'&&shopItem){
  const previous=shopItem;shopItem=null;render();
  app.querySelector('.commerce-page')?.scrollTo({top:shopListScroll});
  app.querySelector('[data-action="earn-item:'+previous+'"]')?.focus({preventScroll:true});return;
}
if(action==='orders-refresh'&&view==='orders'&&!selectedOrder){
  if(ordersState!=='loading'){
    showWalletDestination('orders');
    app.querySelector('[data-action="orders-refresh"]')?.focus({preventScroll:true});
  }
  return;
}
if(action==='dock' && walletViews.includes(id)){showWalletDestination(id);return;}
if(view==='orders'&&['earn-order','order-list','order-track','order-update'].includes(action)){
  if(selectedOrder&&(action==='order-track'||(action==='order-update'&&ordersRole==='vendor'))){open(action,selectedOrder);return;}
  if(action==='earn-order')selectedOrder=id;
  if(action==='order-list')selectedOrder='';
  renderOrderDestination();return;
}
if(action==='vendor-order-list'&&vendor.status==='approved'){showWalletDestination('orders','vendor');return;}
if(action==='vendor-preview-link'&&vendor.status==='approved'){
  void earn.vendorPreview(vendor.type==='group'?vendor.fields.entity:vendor.fields.name)
    .then(()=>{open('earn-link');if(isVendorShop())refreshVendorShop();},()=>announce('Could not create the preview shop link.'));return;
}
if(action==='copy-bill-token'){const token=M.findRecord(state,id)?.sampleToken;if(token)navigator.clipboard.writeText(token.replaceAll(' ','')).then(()=>announce('Sample token copied.')).catch(()=>announce('Copy is unavailable. Select the token on the receipt.'));return;}
if(action==='wallet-voice' && (walletViews.includes(view)||view==='catalogue') && !sheet){
  if(typing){announce('Wait for Kamso to finish replying, then try voice again.');return;}
  open('wallet-voice');
  voice.start('wallet',walletGreeting);
  return;
}
if(action==='wallet-voice-retry' && sheet?.kind==='wallet-voice'){voice.listen();return;}
if(action==='wallet-voice-type' && sheet?.kind==='wallet-voice'){
  voice.stop();
  startWalletChat();
  save();
  render();
  app.querySelector('#message')?.focus();
  return;
}
if(action.startsWith('earn')){
  if(!hasEarnAccess('reseller')&&!(action==='earn-copy'&&vendor.status==='approved'&&sheet?.kind==='earn-link')){showShopStage(access.role?'setup':'roles');return;}
  void earn.act(action,id,openEarnDestination,announce);return;
}
if(['profile','history','new-chat','review','pay','choose','attach','account','updates','transactions'].includes(action)&&voice.active)voice.stop();
if(action==='dictate'){if(voice.active&&voiceState.mode==='dictation')voice.stop();else voice.start('dictation');return;}
if(action==='profile-avatar'){open('profile-avatar');return;}if(action==='avatar'||action==='avatar-shuffle'){const choices=P.AVATARS.filter(a=>a.id!==profile.avatar?.id),selected=action==='avatar'?P.AVATARS.find(a=>a.id===id):choices[Math.floor(Math.random()*choices.length)];if(selected)updateAvatar({kind:'emoji',id:selected.id});return;}if(action==='profile-avatar-reset'){updateAvatar('');close();return;}if(action==='profile-avatar-upload'){const input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';input.onchange=()=>{const file=input.files?.[0];if(!file)return;if(file.size>1400000){announce('Choose an image smaller than 1.4 MB.');return;}const reader=new FileReader();reader.onload=()=>{updateAvatar(reader.result);close();};reader.readAsDataURL(file);};input.click();return;}if(action==='chat-search'){const existing=app.querySelector('.chat-search-bar');if(existing){existing.remove();searchChat('');return;}app.querySelector('.conversation-header').insertAdjacentHTML('beforeend','<div class="chat-search-bar"><input id="chat-search-input" type="search" placeholder="Search this conversation" aria-label="Search this conversation"><small id="chat-search-count" role="status"></small>'+IB('Previous result','chat-search-prev','ChevronUp')+IB('Next result','chat-search-next','ChevronDown')+'</div>');app.querySelector('#chat-search-input').focus();return;}if(action==='chat-search-next'||action==='chat-search-prev'){searchChat(app.querySelector('#chat-search-input')?.value||'',action==='chat-search-next'?1:-1);return;}if(action==='chat-more'){open('chat-more');return;}if(action==='reward-remind'){setRewardReminder(target);return;}if(action==='reward-return-start'){close(()=>{updateRewardHint();app.querySelector('.dashboard-name')?.focus({preventScroll:true});announce('Tap your name to unlock today’s reward.');});return;}if(action==='reward-notification'){view='home';sheet=null;render();open('reward-next');return;}if(action==='updates'){if(rewardReminders.notifications.some(n=>!n.read)){rewardReminders={...rewardReminders,notifications:rewardReminders.notifications.map(n=>({...n,read:true}))};persistRewardReminders(rewardReminders);syncNotificationButton();}open('updates');return;}if(action==='reward-receive'){receiveDailyReward(target);return;}if(action==='reward-sound'){rewardSound=!rewardSound;try{localStorage.setItem('kamso-reward-sound',String(rewardSound));}catch{}const next=document.createElement('template');next.innerHTML=overlayData().body;const sound=next.content.querySelector('.reward-sound');if(sound){target.innerHTML=sound.innerHTML;target.setAttribute('aria-pressed',sound.getAttribute('aria-pressed'));}return;}if(action==='name-colour'){if(rewardUnlocking||rewardClaiming||sheet?.kind==='reward')return;tapDailyReward();nameColor=(nameColor+1)%namePalette.length;target.style.setProperty('--badge-color',namePalette[nameColor]);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)target.animate([{transform:'scale(1)',borderRadius:'14px'},{transform:'scale(1.045)',borderRadius:'19px',offset:.5},{transform:'scale(1)',borderRadius:'14px'}],{duration:400,easing:'cubic-bezier(.22,1,.36,1)'});return;}
if(action==='repeat'||action==='success-repeat'||action==='retry'){if(action==='success-repeat'){state=M.acknowledgeSuccess(state,id);sheet=null;}state=M.repeatPurchase(state,id);activePurchaseId=M.current(state).tasks.at(-1)?.id;walletPayment=null;view='chat';sheet=null;save();render();scrollToCard(activePurchaseId);return;}if(action==='number-clear'||action==='number-recent'||action==='number-contact'){const [scope,key]=id.split(':');if(action==='number-clear'){if(scope==='service'){serviceDraft[key==='accountNumber'?'account':key]='';serviceDraft.lookupPhase='';patchService();}else{state=M.updateTask(state,scope,{[key]:''});save();patchPurchase(scope);}const input=scope==='service'?app.querySelector('[data-wpage="'+(key==='accountNumber'?'account':key)+'"]'):app.querySelector('[data-task="'+scope+'"][data-field="'+key+'"]');input?.focus({preventScroll:true});return;}open('recipients',scope);sheet.key=key;sheet.source=action==='number-contact'?'contacts':'recent';renderOverlay();return;}if(action==='lock-app'){lockApp();return;}
if(action==='recipient-list'){const [taskId,key,source]=id.split(':');open('recipients',taskId);sheet.key=key;sheet.source=source;renderOverlay();return;}
if(action==='recipient-tab'&&sheet?.kind==='recipients'){
  if(sheet.source===id)return;
  sheet.source=id;
  const panel=overlay.querySelector('.sheet-body');
  const input=panel.querySelector('#recipient-search');
  const next=document.createElement('template');next.innerHTML=overlayData().body;
  const current=panel.querySelector('.recipient-list');
  const replacement=next.content.querySelector('.recipient-list');
  const following=[];for(let node=replacement.nextSibling;node;node=node.nextSibling)following.push(node);
  while(current.nextSibling)current.nextSibling.remove();
  current.replaceWith(replacement,...following);
  for(const tab of panel.querySelectorAll('[data-action^="recipient-tab:"]')){
    const selected=tab===target;
    tab.classList.toggle('active',selected);
    tab.setAttribute('aria-selected',String(selected));
  }
  input.dispatchEvent(new Event('input',{bubbles:true}));return;
}
if(action==='recipient-pick'){const row=recipientOptions(state.transactions,sheet.key,sheet.source)[Number(id)];if(!row)return;if(sheet.id==='service'){const key=sheet.key;serviceDraft[key==='accountNumber'?'account':key]=row.number;if(key==='accountNumber')serviceDraft.bank=row.provider;else if(['MTN','Airtel'].includes(row.provider))serviceDraft.provider=row.provider;close(()=>{patchService();highlightFilled(key==='accountNumber'?'account':key);});return;}const taskId=sheet.id,key=sheet.key,fields={[key]:row.number};if(key==='phone'&&['MTN','Airtel'].includes(row.provider))fields.provider=row.provider;if(key==='accountNumber'&&M.BANKS.includes(row.provider))fields.bank=row.provider;state=M.updateTask(state,taskId,fields);save();close(()=>{patchPurchase(taskId);highlightFilled(key,taskId);});return;}
if(action==='chat-bill-type'){const [taskId,type]=id.split(':');if(!['prepaid','postpaid'].includes(type)||((M.findTask(state,taskId)?.electricityType||'prepaid')===type))return;state=M.updateTask(state,taskId,{electricityType:type,meter:'',amount:''});save();patchPurchase(taskId);app.querySelector('[data-action="chat-bill-type:'+taskId+':'+type+'"]')?.focus();return;}
if(action==='provider-inline'){const [taskId,value]=id.split(':');state=M.updateTask(state,taskId,{provider:value});save();patchPurchase(taskId);app.querySelector('[data-action="provider-inline:'+taskId+':'+value+'"]')?.focus({preventScroll:true});return;}
if(action==='voice-start'){voice.start();return;}if(action==='voice-end'){voice.stop();app.querySelector('#message')?.focus();return;}if(action==='voice-retry'){voice.listen();return;}

if(action==='share-account'){openDocumentShare('account',{name:profile.name,phone:profile.phone,provider:'Kamso Wallet · Nigeria'});return;}if(action==='document-copy'){documentShareAction('copy');return;}if(action==='document-download'){documentShareAction('download',id);return;}if(action==='document-apps'){documentShareAction('apps');return;}if(action==='document-back'){sheet.format=false;renderOverlay();return;}if(action==='transactions'){walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;view='transactions';sheet=null;render();return;}
if(action==='wpage'){serviceReturn=view==='home'?'home':'wallet';if(view==='wallet')walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;if(id==='transactions'){view='transactions';sheet=null;render();return;}walletPayment=null;serviceId=id;serviceDraft=serviceDefaults(id);serviceErrors={};recipientTab='saved';recipientQuery='';view='service';sheet=null;render();const heading=app.querySelector('.service-head h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}return;}
if(action==='wpage-back'){returnFromService();return;}
if(action==='wpage-provider'){if(serviceDraft.provider!==id){serviceDraft.bundle='';serviceDraft.verifiedBill='';}serviceDraft.provider=id;serviceErrors={};patchService('wpage-provider:'+id);return;}
if(action==='wpage-bank'){serviceDraft.bank=id;serviceDraft.lookupPhase='';serviceErrors={};patchService('wpage-bank:'+id);checkServiceAccount();return;}
if(action==='wpage-bank-toggle'){open('wallet-bank');return;}
if(action==='wallet-bank-select'){serviceDraft.bank=id;serviceDraft.lookupPhase='';serviceErrors={};close(()=>{patchService('wpage-bank-toggle');checkServiceAccount();});return;}
if(action==='transfer-paste'){if(!navigator.clipboard?.readText){announce('Paste is unavailable. Type the account number.');return;}navigator.clipboard.readText().then(text=>{serviceDraft.account=text.replace(/\s/g,'');serviceDraft.lookupPhase='';patchService('transfer-paste');checkServiceAccount();}).catch(()=>announce('Paste is unavailable. Type the account number.'));return;}
if(action==='transfer-tab'){recipientTab=id;patchService('transfer-tab:'+id);return;}
if(action==='beneficiary-actions'){beneficiaryGestures.toggle(target.closest('.saved-beneficiary'));return;}
if(action==='beneficiary-delete'){const [bank,account]=id.split(':');const recipient=savedBeneficiaries.find(r=>r.bank===decodeURIComponent(bank)&&r.account===account);if(!recipient)return;open('beneficiary-delete',{...recipient});return;}
if(action==='beneficiary-delete-confirm'){if(sheet?.kind!=='beneficiary-delete')return;const recipient=sheet.id,next=savedBeneficiaries.filter(r=>r.account!==recipient.account||r.bank!==recipient.bank);try{localStorage.setItem(BENEFICIARY_STORE,JSON.stringify(next));}catch{sheet.error='Could not delete this beneficiary. Please try again.';renderOverlay();return;}savedBeneficiaries=next;close(()=>{patchService();app.querySelector('#transfer-recipient-search')?.focus({preventScroll:true});announce(recipient.name+' removed from saved beneficiaries.');});return;}

if(action==='transfer-recipient'){const [bank,account]=id.split(':');serviceDraft.bank=decodeURIComponent(bank);serviceDraft.account=account;serviceDraft.lookupPhase='';serviceErrors={};patchService();checkServiceAccount();highlightFilled('account');return;}
if(action==='service-contacts'){open('recipients','service');sheet.key='phone';sheet.source='contacts';renderOverlay();return;}
if(action==='wpage-bill-type'){if(!['prepaid','postpaid'].includes(id)||id===serviceDraft.electricityType)return;Object.assign(serviceDraft,{electricityType:id,meter:'',amount:'',verifiedBill:'',billError:''});serviceErrors={};patchService('wpage-bill-type:'+id);return;}
if(action==='wpage-bill-lookup'){const identifier=String(serviceDraft.meter||'').replace(/\s/g,'');const bill=electricityLookup(serviceDraft.provider,serviceDraft.electricityType,identifier);serviceDraft.verifiedBill=bill.error?'':identifier;serviceErrors={};serviceDraft.billError=bill.error||'';if(bill.due!==undefined)serviceDraft.amount=String(bill.due);patchService('wpage-bill-lookup');if(!bill.error)announce(bill.name);return;}
if(action==='wpage-seg'){serviceDraft.seg=id;serviceErrors={};patchService('wpage-seg:'+id);return;}
if(action==='wpage-bundle'){serviceDraft.bundle=id;serviceErrors={};patchService('wpage-bundle:'+id);return;}
if(action==='wpage-amount'){serviceDraft.amount=id;serviceErrors={};render({scroll:false});return;}
if(action==='wpage-continue'){runService();return;}if(action==='tx-back'){view='wallet';render();app.querySelector('.wallet-view').scrollTop=walletScroll;return;}if(action==='tx-search-clear'){txFilters.query='';app.querySelector('#transaction-search').value='';txLimit=20;updateHistoryResults();app.querySelector('#transaction-search').focus();return;}if(action==='tx-filters'){txDraft=structuredClone(txFilters);open('tx-filters');return;}if(action==='tx-sort'){open('tx-sort');return;}if(action==='tx-tab'){txFilters.tab=id;txLimit=20;render({scroll:false});app.querySelector('.activity-body')?.scrollTo({top:0});return;}if(action==='tx-help'){open('tx-help');return;}if(['tx-draft-order','tx-toggle','tx-date','tx-draft-reset','tx-apply'].includes(action)){editTransactionFilters(action,id);return;}if(action==='tx-order'){txFilters.sort=id;close(()=>render({scroll:false}));return;}if(action==='tx-clear'){if(id==='dates'){txFilters.start='';txFilters.end='';}else if(id==='amount'){txFilters.min='';txFilters.max='';}else if(id==='all')txFilters={...H.emptyFilters(),tab:txFilters.tab,query:txFilters.query,sort:txFilters.sort};else txFilters[id]=[];txLimit=20;render({scroll:false});return;}if(action==='tx-reset'){txFilters={...H.emptyFilters(),tab:txFilters.tab};txLimit=20;render({scroll:false});return;}if(action==='tx-more'){txLimit+=20;updateHistoryResults();return;}
if(action==='profile'){if(view!=='profile')profileReturn=view;view='profile';profileTab='overview';sheet=null;drawer=false;render();return;}if(action==='profile-back'){view=profileReturn;render();return;}if(action==='profile-overview'){profileTab='overview';render();return;}if(action==='profile-tiers'){sheet=null;profileTab='tiers';view='profile';render();return;}if(action==='profile-details'){profileName=profile.username;profileError='';open('profile-details');return;}if(action==='profile-save'){if(!/^[a-zA-Z0-9._]{2,24}$/.test(profileName.trim())){profileError='Use 2 to 24 letters, numbers, dots or underscores.';const field=overlay.querySelector('#profile-name');field.setAttribute('aria-invalid','true');const error=overlay.querySelector('#profile-name-error');error.hidden=false;error.textContent=profileError;field.focus();return;}sheet=null;updateProfile({username:profileName.trim()});return;}if(action==='profile-toggle'){if(id==='theme')updateProfile({theme:theme==='dark'?'light':'dark'});else if(['hideBalance','paymentUpdates','productNews'].includes(id)){
  updateProfile({[id]:!profile[id]},{refresh:false});
  target.setAttribute('aria-checked',String(profile[id]));
  target.querySelector('.switch')?.classList.toggle('on',profile[id]);
}return;}if(['profile-security','profile-notifications','profile-support','profile-about'].includes(action)){open(action);return;}if(action==='profile-verify'){sheet={kind:'profile-verify',id:Number(id),sample:false,phase:'ready'};renderOverlay();return;}if(action==='profile-sample'&&sheet?.kind==='profile-verify'){
  sheet.sample=!sheet.sample;
  target.setAttribute('aria-checked',String(sheet.sample));
  target.querySelector('svg')?.remove();
  target.insertAdjacentHTML('afterbegin',Icon(sheet.sample?'CircleCheck':'CircleHelp'));
  overlay.querySelector('[data-action="profile-run-verification"]').disabled=!sheet.sample;
  return;
}if(action==='profile-run-verification'){if(!sheet?.sample||sheet.phase==='checking'||Number(sheet.id)!==profile.tier+1)return;sheet.phase='checking';const active=sheet;renderOverlay();later(async()=>{if(sheet!==active)return;const tier=Number(active.id);try{if(tier===3)await earn.recordSampleVerification();}catch{if(sheet===active){active.phase='';active.error='Could not record sample verification. Try again.';renderOverlay();}return;}if(sheet!==active)return;active.phase='complete';updateProfile({tier});},1000);return;}if(action==='service'){open('service',id);return;}
if(action==='copy-account'){navigator.clipboard.writeText(profile.phone).then(()=>announce('Receiving number copied.')).catch(()=>announce('Select the receiving number to copy.'));return;}if(action==='dismiss-add-money'){addMoneyDismissed=true;render({scroll:false});announce('Add money prompt dismissed.');return;}if(action==='soon'){open('soon',id);return;}if(action==='attach'){open('attach');return;}if(action==='attach-camera'){overlay.querySelector('#file-camera')?.click();return;}if(action==='attach-library'){overlay.querySelector('#file-library')?.click();return;}if(action==='clear-attachment'){attachment=null;render({scroll:false});return;}if(action==='range'){rangeError='';open('range');return;}if(action==='generate-statement'){rangeError=M.rangeError(range.start,range.end);if(rangeError){renderOverlay();return;}state=M.makeStatement(state,range.start,range.end);save();sheet=null;view='chat';render();preparePdf(M.current(state).messages.at(-1).id);return;}if(action==='pdf'||action==='statement'){preparePdf(id);return;}if(action==='download-pdf'){if(pdfFile)downloadPdf(pdfFile);return;}if(action==='share'){shareStatement(id);return;}if(action==='dismiss'){state=M.dismissTask(state,id);save();render({scroll:false});announce('Removed from the purchase queue.');return;}if(action==='focus'||action==='queue'){promotePurchase(id);return;}if(action==='close'){close();return;}if(action==='wallet'||(action==='chat'&&!id)){sheet=null;drawer=false;view=action;render();return;}if(action==='refresh'){refresh();return;}if(action==='wallet-statement'){send('Get statement');return;}if(action==='choose'){const [taskId,key]=id.split(':');sheet={kind:'choose',id:taskId,key};renderOverlay();return;}if(action==='select'){const [taskId,key,value]=id.split(':');state=M.updateTask(state,taskId,{[key]:value});if(key==='bank'&&M.findTask(state,taskId)?.kind==='send'&&/^\d{10}$/.test(String(M.findTask(state,taskId)?.accountNumber||'')))state=M.verifyAccount(state,taskId);save();close(()=>{patchPurchase(taskId);app.querySelector('[data-action="choose:'+taskId+':'+key+'"]')?.focus({preventScroll:true});});return;}if(action==='filter'){overlay.querySelectorAll('.selection-option').forEach(row=>{const task=M.findTask(state,sheet.id),offer=M.CATALOG[task.kind]?.find(b=>b.id===row.dataset.value);row.hidden=id==='affordable'&&offer?.amount*100>state.balance;});return;}if(action==='recipient'){const [taskId,who]=id.split(':');state=M.chooseRecipient(state,taskId,who);save();patchPurchase(taskId);return;}if(action==='fail-next'){failNext=!failNext;renderOverlay();return;}if(action==='home'){if(voice.active)voice.stop();sheet=null;drawer=false;view='home';render();return;}if(action==='history'){focusReturn='history';drawer=true;renderOverlay();return;}if(action==='new-chat'){state=M.newChat(state);drawer=false;view='chat';save();render();return;}if(action==='chat'){state=M.selectChat(state,id);activePurchaseId=null;walletPayment=null;drawer=false;view='chat';save();render();requestAnimationFrame(()=>{const thread=app.querySelector('.thread');if(thread)easeScroll(thread,thread.scrollHeight);});return;}if(action==='theme'){updateProfile({theme:theme==='light'?'dark':'light'});return;}if(action==='balance'){hidden=!hidden;for(const mini of app.querySelectorAll('.mini-balance')){mini.querySelector('strong').innerHTML=bigBalance();const button=mini.querySelector('.icon-button');button.setAttribute('aria-label',hidden?'Show balance':'Hide balance');button.innerHTML=Icon(hidden?'EyeOff':'Eye');}for(const el of app.querySelectorAll('.home-hero .balance-value,.wallet-overview .balance-value'))el.innerHTML=bigBalance()+IB(hidden?'Show balance':'Hide balance','balance',hidden?'EyeOff':'Eye');return;}if(action==='resume'){view='chat';render();const t=M.activeTask(state);scrollToCard(t?.id);return;}
if(action==='prompt'){send(id);return;}if(action==='statement-prompt'){close(()=>send('Get statement'));return;}
if(action==='review'&&!checking){checking=id;render({scroll:false});later(()=>{state=M.review(state,id);checking=null;save();const t=M.findTask(state,id);if(t.status==='review'){sheet={kind:'review',id};render({scroll:false});}else{render({scroll:false});const feedback=app.querySelector(`[data-card="${id}"] .action-errors`);feedback?.focus({preventScroll:true});revealInThread(feedback);announce('Check the details below Review purchase.');}},400);return;}
if(action==='edit'){state=M.updateTask(state,id,{});if(walletPayment?.id===id){close(()=>{patchService();app.querySelector('.service-body input')?.focus({preventScroll:true});});return;}close(()=>{render({scroll:false});app.querySelector(`[data-card="${id}"] input`)?.focus();});return;}
if(action==='pay'){const t=M.findTask(state,id);if(!t||t.status!=='review')return;if(DEMO_PAY){sheet={kind:'auth',id,step:'checking'};renderOverlay();later(()=>finishAuthentication(id),650);return;}sheet={kind:'auth',id,step:'pin'};renderOverlay();return;}
if(action==='auth-biometric'&&sheet?.kind==='auth'&&sheet.step==='pin'){
  overlay.querySelector('[data-pin-feedback]').textContent='Biometric approval is unavailable in this preview. Use your PIN.';return;
}
if(action==='auth-digit'||action==='auth-delete'){
  if(sheet?.kind!=='auth'||sheet.step!=='pin')return;
  const pin=sheet.pin||'';
  if(action==='auth-delete')sheet.pin=pin.slice(0,-1);
  else if(/^\d$/.test(id)&&pin.length<4)sheet.pin=pin+id;
  else return;
  const dots=overlay.querySelector('.payment-pin-dots');
  dots.dataset.pinCount=sheet.pin.length;
  dots.setAttribute('aria-label',sheet.pin.length+' of 4 digits entered');
  overlay.querySelector('[data-action="auth-confirm"]').disabled=sheet.pin.length!==4;
  return;
}
if(action==='auth-confirm'){
  if(sheet?.kind!=='auth'||sheet.step!=='pin'||sheet.pin?.length!==4)return;
  const {id}=sheet;sheet={kind:'auth',id,step:'checking'};renderOverlay();
  const pending=sheet;later(()=>{if(sheet===pending)finishAuthentication(id);},650);return;
}
if(action==='submit-payment'){completePayment(id);return;}if(action==='success-done'){dismissSuccess(id||sheet?.id);return;}if(action==='success-receipt'){dismissSuccess(id);open('receipt',M.findTask(state,id).reference);return;}
if(action==='success-track'){sheet=null;renderOverlay();render({scroll:true});scrollToCard(id);announce('Tracking this transaction.');return;}
if(action==='check'&&!checking){checking=id;render({scroll:false});later(()=>{state=M.settle(state,id);checking=null;if(walletPayment?.id===id&&M.findTask(state,id)?.status==='paid')sheet={kind:'success',id};save();render({scroll:false});announce('Demo status confirmed.');},800);return;}
if(action==='cancel'){state=M.cancel(state,id);sheet=null;save();render({scroll:false});return;}if(action==='verify-account'){if(checking)return;checking=id;render({scroll:false});scrollToCard(id);later(()=>{state=M.verifyAccount(state,id);checking=null;save();render({scroll:false});scrollToCard(id);},600);return;}if(action==='copy'){const text=M.current(state).messages.find(m=>m.id===id)?.text;if(text)navigator.clipboard.writeText(text).then(()=>announce('Message copied.')).catch(()=>announce('Select the message text to copy.'));return;}if(action==='share-receipt'){shareReceipt(id);return;}if(action==='skip'){state=M.skip(state,id);save();render({scroll:false});scrollToCard(focusTaskId());return;}if(action==='interrupt'){interrupt=!interrupt;renderOverlay();return;}if(action==='reset'){for(const timer of timers)clearTimeout(timer);timers.clear();state=M.fresh();sheet=null;drawer=false;typing=false;checking=null;view='home';save();render();return;}
if(['wallet','updates','account','add-money','settings','receipt','statement'].includes(action))open(action,id);
});
document.addEventListener('keydown',e=>{if(!sheet&&!drawer)return;if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){const dialog=overlay.querySelector('[role=dialog]');const els=[...dialog.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(el=>el.tabIndex>=0&&!el.matches(':disabled')&&el.getClientRects().length),first=els[0],last=els.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement.getAttribute('role')==='dialog')){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}});
const pendingSuccess=M.current(state).tasks.find(t=>t.status==='paid'&&t.successDismissed===false);if(pendingSuccess)sheet={kind:'success',id:pendingSuccess.id};

// In an installed app the phone back control should leave the prototype. It
// never steps back through in-app screens such as Profile, Wallet or a sheet.
(function wireBackExit(){
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  if(!standalone)return;
  try{history.pushState({kamsoExitGuard:true},'',location.href);}catch{return;}
  addEventListener('popstate',()=>{
    if(history.state?.kamsoExitGuard)return;
    try{window.close();}catch{}
    setTimeout(()=>{if(!document.hidden)location.replace('about:blank');},40);
  });
})();
render();

// A completed message celebrates only on its first unobscured appearance.
function watchSuccessMessages(){
 successObserver?.disconnect();if(view!=='chat'||successObservedChat!==state.current){successVisible.clear();successObservedChat=view==='chat'?state.current:null;}
 const thread=app.querySelector('.thread');
 if(view!=='chat'||sheet||drawer||document.hidden||!thread)return;
 successObserver=new IntersectionObserver(entries=>{
  if(sheet||drawer||app.inert||document.hidden)return;
  for(const entry of entries){
   const key=entry.target.dataset.celebrationId;if(!entry.isIntersecting||entry.intersectionRatio<.5){successVisible.delete(key);continue;}if(successVisible.has(key))continue;successVisible.add(key);
   const el=entry.target,id=el.dataset.celebrationId,t=M.findTask(state,id);
   if(t?.status!=='paid'||!t.successDismissed)continue;if(Date.now()-(successPlayed.get(id)||0)<2400)continue;successPlayed.set(id,Date.now());
   state=M.markSuccessSeen(state,id);save();
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)continue;
   el.classList.add('just-acknowledged');el.insertAdjacentHTML('afterbegin',confetti());
   later(()=>{el.classList.remove('just-acknowledged');el.querySelector('.confetti')?.remove();},2400);
  }
 },{root:thread,threshold:[.5]});
 for(const el of thread.querySelectorAll('[data-celebration-id]')){const t=M.findTask(state,el.dataset.celebrationId);if(t?.successDismissed)successObserver.observe(el);}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)watchSuccessMessages();});

function rewardHint(){const r=R.rewardStatus(state);return r.claimed?'':r.unlocked?'Your reward is ready. Tap your name to receive it.':r.taps>0?'Keep tapping · '+Math.floor(r.taps/R.REWARD_TAPS*100)+'%':'';}
function updateRewardHint(){const r=R.rewardStatus(state);app.querySelector('.reward-name-wrap')?.classList.toggle('is-tapping',r.taps>0&&!r.unlocked);if(r.claimed||r.unlocked)app.querySelector('.reward-discovery')?.remove();const hint=app.querySelector('#reward-hint');if(hint)hint.textContent=rewardHint();app.querySelector('.reward-name-wrap')?.style.setProperty('--reward-progress',r.claimed?0:r.taps/R.REWARD_TAPS);}
function rewardTone(celebrate=false){if(!rewardSound)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;rewardAudio??=new Audio();rewardAudio.resume().catch(()=>{});const tones=celebrate?[523.25,659.25,783.99]:[360+R.rewardStatus(state).taps*65];tones.forEach((frequency,i)=>{const oscillator=rewardAudio.createOscillator(),gain=rewardAudio.createGain(),at=rewardAudio.currentTime+i*.085;oscillator.type='sine';oscillator.frequency.value=frequency;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.035,at+.008);gain.gain.exponentialRampToValueAtTime(.001,at+(celebrate ? .28 : .065));oscillator.connect(gain);gain.connect(rewardAudio.destination);oscillator.start(at);oscillator.stop(at+(celebrate ? .3 : .075));});}catch{}}
function rewardBalancePulse(){const balance=app.querySelector('.home-hero .mini-balance');if(!balance)return;balance.classList.remove('reward-highlight');void balance.offsetWidth;balance.classList.add('reward-highlight');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)balance.animate([{transform:'scale(1)'},{transform:'scale(1.065)',offset:.4},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'});later(()=>balance.classList.remove('reward-highlight'),600);}
async function flyRewardGlow(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const source=app.querySelector('.dashboard-name')?.getBoundingClientRect(),dest=app.querySelector('.home-hero .mini-balance')?.getBoundingClientRect();if(!source||!dest)return;const orb=document.createElement('span');orb.className='reward-traveller';orb.setAttribute('aria-hidden','true');document.body.append(orb);const animation=orb.animate([{transform:`translate(${source.x+source.width/2-20}px,${source.y+source.height/2-20}px) scale(.65)`,opacity:1},{transform:`translate(${dest.x+dest.width/2-20}px,${dest.y+dest.height/2-20}px) scale(1.2)`,opacity:.1}],{duration:950,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});try{await animation.finished;}finally{orb.remove();}}
async function tapDailyReward(){if(rewardUnlocking||rewardClaiming)return;const before=R.rewardStatus(state);if(before.claimed){open('reward-next');return;}if(before.unlocked){openReward();return;}state=R.tapReward(state);save();updateRewardHint();rewardTone();clearTimeout(rewardTapTimer);rewardTapTimer=setTimeout(updateRewardHint,R.REWARD_PAUSE+1);if(!R.rewardStatus(state).unlocked)return;clearTimeout(rewardTapTimer);rewardUnlocking=true;await flyRewardGlow();rewardBalancePulse();rewardTone(true);later(()=>{rewardUnlocking=false;if(view==='home')openReward();},matchMedia('(prefers-reduced-motion: reduce)').matches?0:850);}
function openReward(){const r=R.rewardStatus(state);if(r.claimed||!r.unlocked)return;open('reward');sheet.day=r.day;renderOverlay();}
function rewardCreditLabel(){if(hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const dest=app.querySelector('.home-hero .mini-balance')?.getBoundingClientRect();if(!dest)return;const label=document.createElement('span');label.className='reward-credit-label';label.textContent='+₦100';label.setAttribute('aria-hidden','true');document.body.append(label);label.animate([{transform:`translate(${dest.x+dest.width/2-46}px,${dest.bottom+45}px)`,opacity:0},{opacity:1,offset:.15},{transform:`translate(${dest.x+dest.width/2-46}px,${dest.y}px)`,opacity:0}],{duration:800,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'}).finished.finally(()=>label.remove());}
function receiveDailyReward(button){if(rewardClaiming||sheet?.kind!=='reward')return;const day=sheet.day;rewardClaiming=true;overlay.querySelectorAll('button').forEach(el=>el.disabled=true);button.setAttribute('aria-busy','true');close(()=>{const credit=()=>{const latest=M.restore(stored(STORE)),next=R.claimReward(latest,day);if(next===latest){rewardClaiming=false;state=latest;render({scroll:false});announce(R.rewardStatus(state).claimed?'Next reward available tomorrow.':'A new day has started. Tap your name to unlock today’s reward.');return;}try{localStorage.setItem(STORE,JSON.stringify(next));}catch{rewardClaiming=false;announce('Your reward could not be saved. Please try again.');return;}displayedBalance=latest.balance;state=next;balanceDurationNext=800;render({scroll:false});rewardCreditLabel();later(()=>{rewardClaiming=false;rewardBalancePulse();const notice=app.querySelector('#reward-notice');if(notice)notice.innerHTML='';announce('₦100 added to your wallet.');later(()=>{if(view==='home'&&!sheet)open('reward-next');},600);},matchMedia('(prefers-reduced-motion: reduce)').matches?0:800);};if(navigator.locks?.request)navigator.locks.request('kamso-daily-reward',credit).catch(()=>{rewardClaiming=false;announce('Your reward could not be received. Please try again.');});else credit();});}

function promotePurchase(id){const currentChat=state.current,positions=new Map([...app.querySelectorAll('.active-purchase-stack [data-card],.active-purchase-stack [data-queue-task]')].map(el=>[el.dataset.card||el.dataset.queueTask,el.getBoundingClientRect().top]));const owner=state.chats.find(c=>c.tasks.some(t=>t.id===id));if(!owner)return;state=M.selectChat(state,owner.id);if(M.findTask(state,id)?.dismissed){state=JSON.parse(JSON.stringify(state));M.findTask(state,id).dismissed=false;}activePurchaseId=id;view='chat';save();render({scroll:false});const target=app.querySelector('[data-card="'+id+'"]')||app.querySelector('[data-queue-task="'+id+'"]');const thread=target?.closest('.thread');if(target)target.style.animation='none';const destination=target&&thread?target.getBoundingClientRect().top-thread.getBoundingClientRect().top+thread.scrollTop-16:null;if(owner.id===currentChat&&!matchMedia('(prefers-reduced-motion: reduce)').matches){for(const el of app.querySelectorAll('.active-purchase-stack [data-card],.active-purchase-stack [data-queue-task]')){el.style.animation='none';const before=positions.get(el.dataset.card||el.dataset.queueTask),after=el.getBoundingClientRect().top;if(before!==undefined&&Math.abs(before-after)>1)el.animate([{transform:`translateY(${before-after}px)`,opacity:.65},{transform:'translateY(0)',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.7,.2,1)'});}}if(target&&thread)easeScroll(thread,destination);}

function notificationButton(){const unread=rewardReminders.notifications.filter(n=>!n.read).length;return IB(unread?'Notifications, '+unread+' unread':'Notifications','updates','Bell').replace('class="icon-button"','class="icon-button notification-button"').replace('</button>',(unread?'<span class="notification-count" aria-hidden="true">'+unread+'</span>':'')+'</button>');}
function syncNotificationButton(){for(const button of app.querySelectorAll('[data-action="updates"]')){const template=document.createElement('template');template.innerHTML=notificationButton();button.replaceWith(template.content.firstElementChild);}}
function persistRewardReminders(next){try{localStorage.setItem(R.REMINDER_STORE,JSON.stringify(next));return true;}catch{return false;}}
function setRewardReminder(button){if(sheet?.kind!=='reward-next'||R.rewardReturnInfo(state,rewardReminders).ready)return;button.disabled=true;button.setAttribute('aria-busy','true');const next=R.scheduleReminder(R.restoreReminders(stored(R.REMINDER_STORE)));if(persistRewardReminders(next)){rewardReminders=next;sheet.reminderError='';renderOverlay({animate:false});overlay.querySelector('.sheet-footer [data-action="close"]')?.focus({preventScroll:true});announce('Reminder set. You’ll get an in-app notification when your next reward is ready.');}else{sheet.reminderError='storage';renderOverlay({animate:false});overlay.querySelector('[data-action="reward-remind"]')?.focus({preventScroll:true});}}
function tickRewardReturn(){if(document.hidden)return;const next=R.deliverReminders(rewardReminders,state);if(next!==rewardReminders&&persistRewardReminders(next)){const hasNew=next.notifications.length>rewardReminders.notifications.length;rewardReminders=next;syncNotificationButton();if(hasNew)announce('Your daily reward is ready. Open Notifications to see it.');}if(sheet?.kind!=='reward-next')return;const info=R.rewardReturnInfo(state,rewardReminders);if(info.ready){if(overlay.querySelector('[role="timer"]')){renderOverlay({animate:false});announce('Your next reward is ready.');}return;}const values={Hours:info.hours,Minutes:info.minutes,Seconds:info.secondsPart};for(const el of overlay.querySelectorAll('[data-reward-time]')){const value=values[el.dataset.rewardTime];if(el.textContent!==value){el.textContent=value;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{opacity:.45},{opacity:1}],{duration:160,easing:'ease-out'});}}overlay.querySelector('[role="timer"]')?.setAttribute('aria-label',info.hours+' hours '+info.minutes+' minutes '+info.secondsPart+' seconds');}
setInterval(tickRewardReturn,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tickRewardReturn();});
tickRewardReturn();

function highlightFilled(key,taskId=''){const input=taskId?app.querySelector(`[data-task="${taskId}"][data-field="${key}"]`):app.querySelector(`[data-wpage="${key}"]`);if(!input)return;const scroller=input.closest('.service-body,.thread'),box=input.closest('.form-field');if(scroller)easeScroll(scroller,input.getBoundingClientRect().top-scroller.getBoundingClientRect().top+scroller.scrollTop-40);box?.classList.add('filled-highlight');later(()=>box?.classList.remove('filled-highlight'),2000);}

function pendingShortcuts(message){const tasks=(message.taskIds||[]).map(id=>M.findTask(state,id)).filter(t=>t&&WAITING.includes(t.status));return '<div class="bubble pending-shortcuts"><p>'+esc(tasks.length?message.text:'These items are no longer pending.')+'</p>'+(tasks.length?'<div>'+tasks.map(t=>Button(label(t)+(t.amount?' · '+amount(t):''),'queue:'+t.id,'quiet')).join('')+'</div>':'')+'</div>';}

overlay.addEventListener('keydown',event=>{
  if(sheet?.kind!=='auth'||sheet.step!=='pin'||event.altKey||event.ctrlKey||event.metaKey)return;
  const action=/^\d$/.test(event.key)?'auth-digit:'+event.key:event.key==='Backspace'?'auth-delete':'';
  if(!action)return;
  event.preventDefault();
  overlay.querySelector('[data-action="'+action+'"]')?.click();
});
