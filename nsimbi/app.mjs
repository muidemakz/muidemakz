import {scannedTransfer,recipientNamesDiffer} from './scan-transfer.mjs';
import {customerList,customerDetail,customerResults} from './customer-view.mjs';
import {deviceAuthAvailable,deviceAuthSettings,updateDeviceAuth,verifyDeviceAuth} from './preview-device-auth.mjs';
import {readNavigation,saveNavigation,clearNavigation} from './navigation-session.mjs';
import {readPurchases,purchaseLink} from './buyer-purchases.mjs';
import {deliveryGroups,deliveryPage,deliveryAddPage,deliveryGroupSheet} from './vendor-delivery-view.mjs';
import {fundingSources,evidenceGuidance,evidenceRows,evidenceFields,tierEvidenceDraft,vendorEvidenceDraft} from './verification-evidence.mjs';
import {orderStatus,orderStatusLabels,vendorProceeds} from './order-status.mjs';
import {hasPreviewPin,verifyPreviewPin} from './preview-pin.mjs';
import {publicAccount,readPreviewAccount,matchPreviewAccount,isEmail,validUsername,verifyPreviewEmail} from './preview-account.mjs';
import {previewCode,verificationCodeBody,verificationSubmit,bindVerificationCode} from './preview-verification.mjs';
import {TOUR_KEY,tourView,nextTourStep,micPhrases,micPhraseMatches} from './onboarding-view.mjs?v=chat-tour-1';
import {vendorShopPage,vendorShopTabs,vendorInventoryTypes} from './vendor-shop-view.mjs?v=chat-activity-1';
import {createEarn,restoreEarn,earnPeriods,earnPeriodStart,orderPeriods,vendorActivityPeriods,orderChannels,storageKey as earnKey} from './earn.mjs?v=chat-activity-1';
import {restoreEnrollment,enrolled,acceptEnrollment,enrollmentKey,earnBanner,enrollmentPage} from './earn-enrollment.mjs?v=5';
import {categories,offerById} from './shop-pricing.mjs';
import {electricityLabel,electricityLookup,sampleElectricityId} from './bills-catalogue.mjs';
import {walletDock,walletViews} from './commerce-view.mjs?v=chat-activity-1';
import {rewardReturnSheet} from './reward-view.mjs?v=2';
import * as R from './reward-model.mjs';
import {actionErrors,actionErrorContent,optionRows,providerChoices,choiceThumbnail,textInput,activityRow,emptyState,numberActions,pillTabs,pageHeader,commerceSearch,secondaryOptions} from './ui-components.mjs';
import {BENEFICIARY_STORE,restoreBeneficiaries,saveBeneficiary} from './beneficiaries.mjs';
import {beneficiarySwipe} from './beneficiary-swipe.mjs';
import {startButtonLoading} from './button-feedback.mjs';
import {signIn} from './sign-in.mjs?v=3';
import {demoContacts,recipientOptions} from './recipient-data.mjs';
import {conversation} from './conversation.mjs';
import {previewDelay,showLoading,tabPositions,moveTabIndicator,keepLoading} from './flow-motion.mjs';
import {mountStage,wirePull} from './pull-motion.mjs';
import {easeScroll,revealInThread} from './scroll-motion.mjs';
import {documentSvg,documentName,documentText} from './share-document.mjs';
import {pngFromSvg} from './document-image.mjs';
import * as P from './profile-model.mjs';
import {profilePage,avatarHTML} from './profile-view.mjs';
import {vendorEntry,vendorPage} from './vendor-view.mjs';
import {refreshCatalogue,catalogueAction,encodeCatalogueFile} from './catalogue-client.mjs';
import {inspectDigitalFile,saveDigitalFile,readDigitalFile,removeDigitalFile} from './digital-listing-files.mjs';
import {vendorKey,restoreVendor,sellerTypes,deliveryStates,cleanDelivery,validateDelivery,hasDeliveryOverride,evidenceFor,digitalFormats,validateSeller,validateListing,submitSample,readSampleOutcome,emptyListing,hasListingChanges,saveListing} from './vendor-model.mjs';
import * as H from './transaction-history.mjs';
import {historyScreen,historyResults,historyFilterTags,filtersBody,updateFilterControls} from './history-view.mjs';
import {walletActions,exploreGrid,servicePage,serviceDefaults,validateService,serviceMessage,servicePatch,transferRows} from './wallet-view.mjs';
import * as M from './model.mjs?v=chat-recipient-stages-1';
import {createPdf,createReceiptPdf,createAccountPdf,downloadPdf} from './statement-pdf.mjs';
import {renderIcon as Icon} from './icon-view.mjs';
const app=document.querySelector('#app'),overlay=document.querySelector('#overlay'),announcer=document.querySelector('#announcer');
const beneficiaryGestures=beneficiarySwipe(app);
const STORE='kamso-concept-v3';const FLAW_FEE=(()=>{try{return new URLSearchParams(location.search).get('flaw')==='fee'?150000:0;}catch{return 0;}})();
const scenarioPrompts={W01:'Buy airtime',W02:'Buy data for my sister',W03:'Buy a voice bundle',W04:'Buy airtime, data and a voice bundle',W05:'Pay my electricity bill',W06:'Send ₦5,000 to this account',W07:'Request ₦2,000 from someone',W08:'What is my balance?',W09:'How do I fund my wallet?',W12:'Check the payment I just made',W14:'Show my saved recipients',W17:'Withdraw my shop earnings',O02:'View an order',W11:'Get my statement',W13:'Buy ₦100 airtime for me',X01:'Buy ₦100 airtime for someone else',X02:'Buy airtime for Tunde'};
const scenarioId=new URLSearchParams(location.search).get('chatScenario');
const scenarioMode=Object.hasOwn(scenarioPrompts,scenarioId);
const scenarioActions=new Set('review edit pay scenario-cancel close copy copy-account share-account document-copy document-download document-apps document-back provider-inline chat-bill-type choose select filter recipient verify-account verify-phone verify-meter cancel skip auth-digit auth-delete auth-confirm auth-biometric prompt balance resume attach scan-pay scan-manual scan-open-camera scan-capture scan-sample scan-dismiss success-done success-receipt receipt queue focus range generate-statement check chat-beneficiaries chat-beneficiary-page chat-beneficiary-pick chat-phone-contact chat-device-contacts chat-saved-list chat-order-list chat-order-page chat-order-pick chat-full-order chat-withdraw chat-fund-wallet chat-quick request-confirm'.split(' '));
const stored=k=>{if(scenarioMode)return null;try{return localStorage.getItem(k);}catch{return null;}};
let walletGestureHint=false,walletGestureTimer,walletGestureRepeat,walletDockPresent=false,walletGesturePending=false;
const savedPreviewAccount=scenarioMode?null:readPreviewAccount();
let previewAccount=savedPreviewAccount?publicAccount(savedPreviewAccount):null;
let profile=P.restoreProfile(stored(P.PROFILE_STORE),previewAccount),profileTab='overview',profileReturn='home',profileName='',profileError='';
let publishedCatalogueStatus='';
let vendor=restoreVendor(stored(vendorKey)),vendorStage='',vendorErrors={},vendorListingFromEarn=false;
function loadPublishedCatalogue(){
  if(!publishedCatalogueStatus)publishedCatalogueStatus='loading';
  const previous=publishedCatalogueStatus;
  return refreshCatalogue().then(changed=>{
    publishedCatalogueStatus='ready';
    return changed;
  },()=>{
    if(publishedCatalogueStatus!=='ready')publishedCatalogueStatus='error';
    return false;
  }).then(changed=>{
    if((changed||previous!==publishedCatalogueStatus)&&!sheet&&(view==='catalogue'||(view==='shop'&&access.role==='reseller'&&!shopItem&&!earnStage))){
      const current=app.querySelector('.commerce-page');
      if(current){
        const position=current.scrollTop,focus=document.activeElement;
        const search=focus?.id==='commerce-search'&&current.contains(focus);
        current.outerHTML=shopWorkspace();
        const replacement=app.querySelector('.commerce-page');
        if(replacement)replacement.scrollTop=position;
        if(search)replacement?.querySelector('#commerce-search')?.focus({preventScroll:true});
        handleRenderedFlow(tabPositions(app));
      }
    }
  });
}
function needsListingDelivery(listing){
  if(!listing||listing.kind==='digital')return false;
  const delivery=hasDeliveryOverride(listing)?listing:vendor.deliveryDefaults;
  return Object.keys(validateDelivery(cleanDelivery(delivery))).length>0;
}
let deliverySettingsReturn=null;
async function publishVendorListings(changes,control){
  const pending=sheet;
  if(!changes.length||pending.saving||changes.some(({listing,publish})=>publish&&needsListingDelivery(listing)))return;
  const status=overlay.querySelector('[data-publication-status]');
  const choices=overlay.querySelectorAll('[data-publication-choice]');
  pending.saving=true;
  const stopLoading=startButtonLoading(control);
  for(const choice of choices)choice.disabled=true;
  status.textContent='Updating Catalogue…';
  let completed=0;
  try{
    await earn.recordSampleVerification();
    await earn.vendorPreview(vendor.type==='group'?vendor.fields.entity:vendor.fields.name);
    for(const {listing,publish} of changes){
      let publication='';
      if(publish){
        const delivery=listing.kind==='digital'||hasDeliveryOverride(listing)?{}:vendor.deliveryDefaults;
        const publishedListing={...listing,...delivery,deliveryOverride:hasDeliveryOverride(listing)};
        if(needsListingDelivery(listing))throw Error('Set a delivery location and fee before publishing '+listing.title+'.');
        const request={action:'publish',draft:listing.id,category:vendor.fields.category,listing:publishedListing};
        if(listing.kind!=='digital'&&!hasDeliveryOverride(listing)&&vendor.deliveryGroups?.length)request.deliveryGroups=vendor.deliveryGroups;
        if(listing.kind==='digital'){
          const file=await readDigitalFile(listing.digitalFileId);
          if(!file)throw Error('Attach the product file to '+listing.title+' before publishing.');
          request.file=await encodeCatalogueFile(file);
        }
        publication=(await catalogueAction(request)).id;
      }else await catalogueAction({action:'withdraw',id:listing.publication});
      const listings=vendor.listings.map(item=>item.id===listing.id?{...item,publication}:item);
      const draft=vendor.listingId===listing.id?{...vendor.listing,publication}:vendor.listing;
      if(!saveVendor({...vendor,listings,listing:draft}))throw Error('Could not save the catalogue status in this browser.');
      completed++;
      const choice=Array.from(choices).find(item=>item.dataset.publicationChoice===listing.id);
      if(choice){
        choice.defaultChecked=publish;
        choice.previousElementSibling.querySelector('small').textContent=(listing.kind==='digital'?'Digital':'Physical')+' · '+(publish?'Published':'Unpublished');
      }
    }
    if(sheet===pending)close(()=>{
      render({scroll:false});
      announce(changes.length===1?(changes[0].publish?'Listing published.':'Listing unpublished.'):'Catalogue updated.');
    });
  }catch(error){
    if(status.isConnected)status.textContent=(completed?completed+' of '+changes.length+' listings updated. ':'')+(error.message||'Could not update Catalogue.');
  }finally{
    if(completed){
      void loadPublishedCatalogue();
      if(isVendorShop()&&vendorShopTab==='inventory')updateCommerceSearch('vendor-inventory',commerceQueries['vendor-inventory']);
    }
    pending.saving=false;
    stopLoading();
    for(const choice of choices){const listing=vendor.listings.find(item=>item.id===choice.dataset.publicationChoice);choice.disabled=Boolean(listing&&!listing.publication&&needsListingDelivery(listing));}
  }
}
let savingDeliveryGroups=false;
async function saveDeliveryGroups(groups){
 if(savingDeliveryGroups)return;
 savingDeliveryGroups=true;
 const alert=document.querySelector('#vendor-delivery-group-form [role=alert]');
 try {
   await earn.recordSampleVerification();
   await earn.vendorPreview(vendor.type==='group'?vendor.fields.entity:vendor.fields.name);
   await catalogueAction({action:'delivery-rates',groups});
 }catch(error){
   if(alert)alert.textContent=error.message||'Could not save delivery settings.';
   else announce('Could not save delivery settings.');
   return;
 }finally{savingDeliveryGroups=false;}
 void loadPublishedCatalogue();

 const first=groups[0];
 const deliveryDefaults=first?cleanDelivery({...first,coverage:first.regions.join(', ')}):cleanDelivery(null);
 if(saveVendor({...vendor,deliveryGroups:groups,deliveryDefaults})){
   if(vendorDeliveryDraft){vendorDeliveryDraft=null;render({scroll:false});}
   else close(()=>render({scroll:false}));
 }else document.querySelector('#vendor-delivery-group-form [role=alert]').textContent='Could not save delivery settings.';
}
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
  if(action==='vendor-sample-registration'&&vendorStage==='details'&&vendor.status==='draft'&&['business','group'].includes(vendor.type)){
    const fields={...vendor.fields,name:vendor.type==='group'?'Sample Trading Group Limited':'Sample Trading Limited',entity:vendor.type==='group'?'Sample Retail Limited':''};
    const category=app.querySelector('#vendor-form-details [name=category]')?.value;
    if(category)fields.category=category;
    if(saveVendor({...vendor,fields}))showVendor('details');
    return;
  }
  if (action==='vendor-review' && vendor.status==='pending') {
    saveVendor(readSampleOutcome(vendor));
    if(vendor.status==='correction')vendorEvidenceDraft.delete(evidenceFor(vendor.type).at(-1));
    showVendor('workspace');
    open('verification-result',vendor.status==='approved'?'approved':'failed');
  } else if (vendor.status==='draft' && ['vendor-type','vendor-details'].includes(action)) {
    const step=action.slice(7);
    saveVendor({...vendor,step});
    showVendor(step);
  } else if(action==='vendor-new-back'&&vendorStage==='listing'){
    if(hasListingChanges(vendor))open('vendor-new-exit');else leaveVendorListing();
  } else if(action==='vendor-edit-back'&&vendorStage==='listing'&&vendor.listingId){
    if(hasListingChanges(vendor))open('vendor-discard-edit',vendor.listingId);
    else leaveVendorListing();
  } else if(action==='vendor-preview-back'&&vendorStage==='preview'){
    leaveVendorListing();
  } else if(action==='vendor-digital-format'&&vendorStage==='listing'&&vendor.listing.kind==='digital'){
    open(action);
  } else if(action==='vendor-digital-download'&&vendorStage==='preview'&&vendor.listing.kind==='digital'){
    void downloadPreviewDigitalFile(e.target.closest('[data-action]'));
  } else if(action==='vendor-save'&&vendorStage==='preview'){
    saveCurrentVendorListing(vendor.listing);
  } else if(action==='vendor-remove-photo'&&vendorStage==='listing'){
    if(saveVendor({...vendor,listing:{...vendor.listing,photo:''}}))refreshListingPhoto();
  } else if (vendor.status!=='draft' && ['vendor-workspace','vendor-listing'].includes(action)) {
    showVendor(action.slice(7));
  } else if (action==='vendor-evidence' && vendor.status==='correction') {
    showVendor('evidence');
  }
});
function leaveVendorListing(){
  if(vendorListingFromEarn&&earnProfileReturn){
    vendorListingFromEarn=false;returnToEarn();return;
  }
  showVendor('workspace');
}
function saveCurrentVendorListing(listing){
  const id=vendor.listingId||crypto.randomUUID();
  const previousFile=vendor.listings.find(item=>item.id===id)?.digitalFileId;
  const next=saveListing({...vendor,listing},id);
  const saved=next.listings.find(item=>item.id===id);
  if(saved&&next.listings!==vendor.listings&&saveVendor({...next,listing:saved,listingId:id})){
    discardUnusedDigitalFile(previousFile);
    showVendor('preview');announce('Listing saved.');
  }
}
function discardUnusedDigitalFile(id){
  if(id&&vendor.listing.digitalFileId!==id&&vendor.unfinishedListing?.digitalFileId!==id&&!vendor.listings.some(item=>item.digitalFileId===id)){
    void removeDigitalFile(id).catch(()=>{});
  }
}
async function downloadPreviewDigitalFile(control){
  const stopLoading=startButtonLoading(control);
  const {digitalFileId,fileName}=vendor.listing;
  const status=app.querySelector('[data-digital-download-status]');
  try{
    const blob=await readDigitalFile(digitalFileId);
    if(!blob)throw Error('File unavailable');
    if(!status?.isConnected)return;
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=url;
    link.download=fileName;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch{
    if(status?.isConnected)status.textContent='This file is unavailable. Go back and attach it again.';
  }finally{stopLoading();}
}
app.addEventListener('change',async event=>{
  const input=event.target;
  if(input.id!=='seller-digital-file'||!input.files?.length)return;
  const file=input.files[0],id=crypto.randomUUID();
  const status=app.querySelector('#seller-digital-status');
  const submit=app.querySelector('[form="vendor-form-listing"]');
  input.disabled=true;
  if(submit)submit.disabled=true;
  status.textContent='Saving file…';
  try{
    const metadata=await inspectDigitalFile(file);
    await saveDigitalFile(id,file.slice(0,file.size,metadata.type));
    if(!input.isConnected){discardUnusedDigitalFile(id);return;}
    const previous=vendor.listing.digitalFileId;
    if(!saveVendor({...vendor,listing:{...vendor.listing,digitalFileId:id,fileName:metadata.name}})){
      discardUnusedDigitalFile(id);
      throw Error('Could not save the file in this browser.');
    }
    discardUnusedDigitalFile(previous);
    const {fileName,...errors}=vendorErrors;
    showVendor('listing',errors);
    app.querySelector('#seller-digital-file')?.focus({preventScroll:true});
    announce('File attached.');
  }catch(error){
    if(status.isConnected)status.textContent=error.message||'Could not save the file.';
  }finally{
    if(input.isConnected){input.value='';input.disabled=false;if(submit)submit.disabled=false;}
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
    const toggle=key==='profitSharing'||key==='higherShare';
    const value=toggle?(e.target.checked?'on':key==='higherShare'?'off':''):e.target.value;
    if(saveVendor({...vendor,[group]:{...vendor[group],[key]:value}})&&toggle){
      const selector=key==='profitSharing'?'.seller-profit-fields':'#seller-higher-share-fields';
      const fields=e.target.form.querySelector(selector);
      fields.hidden=!e.target.checked;
      if(key==='higherShare')fields.disabled=fields.hidden;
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
    if(type!==vendor.type)vendorEvidenceDraft.clear();
    saveVendor({...vendor,type,step:type===vendor.type&&vendor.step==='evidence'?'evidence':'details',fields:type===vendor.type?vendor.fields:{name:'',entity:'',category:vendor.fields.category}});
    showVendor('details');
  } else if (form==='details' && vendor.status==='draft') {
    const fields={name:data.get('name'),entity:data.get('entity')||'',category:data.get('category')};
    const next={...vendor,fields};
    const errors=validateSeller(next);
    if (Object.keys(errors).length) return showVendor('details',errors);
    saveVendor({...next,step:'evidence'});
    showVendor('evidence');
  } else if (form==='evidence') {
    if(!evidenceFor(vendor.type).every((item,index,items)=>vendor.status==='correction'&&index<items.length-1||vendorEvidenceDraft.has(item))){e.target.querySelector('[data-evidence-error]').textContent='Add the required evidence before submitting.';return;}
    const next=submitSample(vendor,data.get('sample'));
    if (next===vendor) return;
    if(!saveVendor(next))return;
    showVendor('workspace');
    open('verification-checking');const reviewSheet=sheet;
    later(()=>{if(sheet===reviewSheet)open('verification-result','pending');},650);
  } else if (form==='listing' && vendor.status!=='draft') {
    const listing={...vendor.listing,...Object.fromEntries(data),profitSharing:data.has('profitSharing')?'on':'',higherShare:data.has('higherShare')?'on':'off'};
    if(listing.higherShare==='off'){listing.higherShare='';listing.threshold='';listing.upperPercent='';}
    const errors=validateListing(listing);
    if (Object.keys(errors).length) return showVendor('listing',errors);
    if(vendor.listingId)saveCurrentVendorListing(listing);
    else if(saveVendor({...vendor,listing}))showVendor('preview');
  }
});
let state=M.restore(stored(STORE)),view='home',sheet=null,drawer=false,draft='',hidden=profile.hideBalance,theme=stored('kamso-concept-theme')||profile.theme,typing=false,checking=null,interrupt=false,failNext=false,refreshing=false,focusReturn=null,addMoneyDismissed=false,attachment=null;
let tierReview=null;
const completedTierChecks=new Map();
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
function voiceAnswer(){const chat=M.current(state),t=M.activeTask(state),entry=chat.messages.findLast(m=>m.role==='assistant'&&m.text),last=entry?M.chatMessageText(chat,entry):'Your details are updated.';if(entry?.kind==='smart-earn-report'||!t||!['draft','review'].includes(t.status))return last;if(!t.forWho&&t.kind!=='send'&&t.kind!=='electricity')return 'Is this for you or someone else?';if(t.kind==='request')return last;if(t.kind==='send')return last+' Choose your bank and verify the account on the purchase card before review.';if(t.kind==='electricity'&&!t.meter)return 'What is your '+electricityLabel(t.electricityType).toLowerCase()+'?';if(t.forWho==='other'&&!t.phone)return 'What mobile number should I use?';if(!t.provider)return 'Which provider would you like?';if(!t.amount)return 'How much would you like to purchase in naira?';if(M.CATALOG[t.kind]&&!t.bundle)return t.kind==='data'?'Choose a data plan for your network on the purchase card.':'The demo offers 30 minutes for 300 naira. Would you like 30 minutes?';return 'Your purchase details are filled in. Check the card and tap Review purchase when you are ready. You will approve payment on screen.';}
const namePalette=['#141b5e','#5b21b6','#155e75','#701a75'];let nameColor=0;
let unlocked=scenarioMode,signInUI=null;try{unlocked=scenarioMode||sessionStorage.getItem('kamso-demo-unlocked')==='yes';}catch{}
function lockApp(){delayedChatCards.clear();stopScanCamera();stopTourMic();homeCommerce=null;homeCommercePending=null;voice.stop();unlocked=false;signInUI?.dispose();signInUI=null;sheet=null;drawer=false;view='home';try{sessionStorage.removeItem('kamso-demo-unlocked');clearNavigation(sessionStorage);}catch{}render();}
let range=M.rangeFor('This month'),rangeError='',pdfFile=null;
let closeTimer=null;
const statementShareFiles=new Map();
let txFilters=H.emptyFilters(),txDraft=null,txLimit=20,walletScroll=0;
let activePurchaseId=null;
let walletPayment=null,serviceReturn='wallet';
let serviceId='',serviceDraft={},serviceErrors={};let recipientTab='saved',recipientQuery='',savedBeneficiaries=restoreBeneficiaries(stored(BENEFICIARY_STORE)),serviceLookupEpoch=0;
const historyUI=()=>({Button,Icon,IB,txRow:t=>txRow(t,true)});
function updateHistoryResults({feedback=true}={}){const page=app.querySelector('.activity-body,.profile-page'),top=page?.scrollTop||0;const results=app.querySelector('#transaction-results');if(results){keepLoading(results,()=>{results.innerHTML=historyResults(state.transactions,txFilters,txLimit,historyUI());});if(feedback)showLoading(results,'Updating transactions');}const clear=app.querySelector('[data-action=tx-search-clear]');if(clear)clear.hidden=!txFilters.query;if(page)page.scrollTop=top;}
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
let customerRecords=[],customerStatus='',customerId='',customerRequest=0;
const customerFilters={query:'',location:''};
let shopTab='shop',shopItem=null,shopListScroll=0,earnStage='',earnStats='',earnProfileReturn=false,ordersState='',ordersRequest=0;
const shopFilters={shop:'all',catalogue:'all'};
const vendorDates=Object.fromEntries(['sales','smart','returns'].map(tab=>['vendor-'+tab,{period:'all',start:'',end:''}]));
const productKinds={shop:'all',catalogue:'all'};
const commerceQueries={shop:'',catalogue:'',orders:'',...Object.fromEntries(vendorShopTabs.map(([tab])=>['vendor-'+tab,'']))};
function dateFiltersFor(scope){return scope==='sales'?analyticsFilters:scope==='orders'?orderFilters:vendorDates[scope];}
let ordersSide='',boughtOrderPeriod='all';
const orderFilters={group:'all',period:'all',start:'',end:'',channel:'all'};
let catalogueProfitOnly=false,catalogueFromSmart=false,catalogueFromSuccess=false;
let campaignDetailId='';
let selectedOrder='',ordersRole='reseller',orderOrigin=null,orderDetailPending=false,chatSetupOrigin=null;
const analyticsFilters={period:'all',start:'',end:''};
const accountEnrollmentKey=()=>previewAccount?.phone?enrollmentKey+':'+previewAccount.phone:enrollmentKey;
let access=restoreEnrollment(stored(accountEnrollmentKey()));
const eligibleFor=role=>profile.tier>=3&&(role==='reseller'||(role==='vendor'&&vendor.status==='approved'));
const hasEarnAccess=role=>enrolled(access,role,eligibleFor(role));
const canSwitchEarnRole=()=>hasEarnAccess('reseller')&&hasEarnAccess('vendor');
const otherEarnRole=()=>access.role==='vendor'?'reseller':'vendor';
let setupRole=access.role;
function rememberAccess(next){
  try{localStorage.setItem(accountEnrollmentKey(),JSON.stringify(next));}
  catch{announce('Earn setup could not be saved. Try again.');return false;}
  access=next;
  return true;
}
let earnPeriod='all',earnPeriodChanging=false,earnPeriodTimer;
function earnInfo(role=access.role){
  return {role,active:hasEarnAccess(role),canSwitch:canSwitchEarnRole(),status:earnStats,
    eligible:eligibleFor(role),profileTier:profile.tier,reviewState:vendor.status,businessStage:vendor.step,businessType:vendor.type,
    vendorSales:vendorShopStatus==='ready'?vendorShopOrders.reduce((sum,order)=>{
      const date=M.day(order.paid),today=M.day(Date.now());
      if(orderStatus(order)==='cancelled'||date<earnPeriodStart(earnPeriod,today)||date>today)return sum;
      return sum+Math.max(0,(vendorProceeds(order)?.remaining||0)-order.deliveryKobo);
    },0):null,
    metrics:earn.metrics(undefined,undefined,earnPeriod),period:earnPeriod,changingPeriod:earnPeriodChanging,shopCount:restoreEarn(stored(earnKey)).shop.length,listing:vendor.listings.length>0||hasListingChanges(vendor),listingCount:vendor.listings.length,listingDraft:hasListingChanges(vendor)};
}
function updateEarnBanner(){
  const banner=app.querySelector('[data-wallet-earn]');
  if(!banner)return;
  const focused=banner.contains(document.activeElement)?document.activeElement.dataset.action:'';
  banner.innerHTML=earnBanner(earnInfo(),Icon);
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
    }else if((view==='shop'||view==='catalogue')&&!sheet&&!isVendorShop()&&(shopItem||earnStage)){
      const main=app.querySelector('.commerce-page');
      if(main){
        const focused=main.contains(document.activeElement);
        const action=document.activeElement?.dataset.action;
        const scroll=main.querySelector('.commerce-item-scroll')?.scrollTop||0;
        main.outerHTML=shopWorkspace();
        handleRenderedFlow(tabPositions(app));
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
let vendorShopTab='inventory',vendorInventoryType='all',vendorShopOrders=[],vendorShopStatus='',vendorShopRequest=0;
function isVendorShop(){return view==='shop'&&access.role==='vendor'&&earnStage==='setup'&&setupRole==='vendor'&&hasEarnAccess('vendor');}
function refreshVendorShop(){
  const request=++vendorShopRequest;
  const retain=vendorShopStatus==='ready';
  if(!retain)vendorShopStatus='loading';
  const minimum=retain?Promise.resolve():new Promise(resolve=>setTimeout(resolve,previewDelay));
  return Promise.all([earn.readOrders('vendor'),minimum]).then(([orders])=>{
    if(request!==vendorShopRequest)return;
    vendorShopOrders=orders;
    vendorShopStatus='ready';
  },()=>{
    if(request===vendorShopRequest&&!retain)vendorShopStatus='error';
  }).then(()=>{
    if(request!==vendorShopRequest)return;
    if(view==='wallet'&&access.role==='vendor'&&!sheet){updateEarnBanner();return;}
    if(!isVendorShop()||vendorShopTab==='inventory'||vendorDeliveryOpen)return;
    const current=app.querySelector('.vendor-shop-content');
    const next=document.createElement('template');
    next.innerHTML=shopWorkspace();
    if(current)keepLoading(current,()=>current.replaceChildren(...next.content.querySelector('.vendor-shop-content').childNodes));
  });
}
let vendorDeliveryOpen=false,vendorDeliveryDraft=null;
async function loadCustomers(){
  const request=++customerRequest;
  customerStatus='loading';
  if(view==='shop'&&shopTab==='customers')render({scroll:false});
  try{
    const response=await fetch('./api/orders?view=customers');
    if(!response.ok)throw Error('Customers unavailable');
    const records=await response.json();
    if(request!==customerRequest)return;
    customerRecords=records;customerStatus='ready';
  }catch{if(request===customerRequest)customerStatus='error';}
  if(request===customerRequest&&view==='shop'&&shopTab==='customers'&&!sheet)render({scroll:false});
}
function updateCustomerResults(){
  const results=app.querySelector('#customer-results');
  if(results)results.innerHTML=customerResults(customerRecords,customerStatus,customerFilters,{Icon,Button});
}
function shopWorkspace(){
  if(vendorDeliveryOpen&&hasEarnAccess('vendor'))return vendorDeliveryDraft?deliveryAddPage(vendorDeliveryDraft,{IB,Button}):deliveryPage(deliveryGroups(vendor),{IB,Button,Icon});
  if(view==='shop'&&shopTab==='customers'&&hasEarnAccess('reseller')&&customerId)return customerDetail(customerRecords.find(item=>item.id===customerId),customerStatus,{Icon,IB,Fact});
  if(view==='shop'&&campaignDetailId)return earn.campaignPage(campaignDetailId);
  if(isVendorShop()&&!shopItem){
    const scope='vendor-'+vendorShopTab;
    return vendorShopPage({vendor,tab:vendorShopTab,orders:vendorShopOrders,status:vendorShopStatus,draft:hasListingChanges(vendor),roleControl:shopRoleControl(),resellerOffers:hasEarnAccess('reseller')?earn.savedShopOffers():null,query:commerceQueries[scope],type:vendorInventoryType,dates:vendorDates[scope]},{Icon,IB,Button});
  }
  return view==='shop'&&earnStage&&!shopItem?enrollmentPage({...earnInfo(earnStage==='success'?access.role:setupRole),stage:earnStage,hasActiveRole:hasEarnAccess(access.role)},{Icon,Button,IB}):
    earn.workspace(view,shopTab,ordersState,shopItem,earnStats,shopFilters[view],catalogueProfitOnly,{query:commerceQueries[view],catalogueStatus:publishedCatalogueStatus,productKind:productKinds[view],roleControl:shopRoleControl(),readOnly:access.role==='vendor',customerContent:shopTab==='customers'?customerList(customerRecords,customerStatus,customerFilters,{Icon,Button}):''});
}
function savedBuyerPurchases(){try{return readPurchases(localStorage);}catch{return [];}}
function chatBuyerPurchases(message){
  const purchases=savedBuyerPurchases();
  return '<div class="bubble"><p>'+esc(message.text)+'</p>'+(purchases.length?purchases.slice(0,3).map(({type,shopId,receipt})=>'<a class="buyer-order-row" href="'+esc(purchaseLink(type,shopId,receipt.id,message.returnIntent))+'"><span>'+esc(receipt.lines[0]?.title||'Order')+'</span>'+Icon('ChevronRight')+'</a>').join(''):'<p class="small muted">No purchases are saved in this browser.</p>')+Button('View Bought orders','chat-bought-orders','quiet')+'</div>';
}
function boughtOrders(purchases){
  const query=commerceQueries.orders.trim().toLowerCase().replace(/^#/,'');
  const today=M.day(Date.now());
  const matching=purchases.filter(({receipt})=>{
    const date=M.day(receipt.paid);
    const matches=[receipt.id,receipt.vendor,...receipt.lines.map(line=>line.title)].some(value=>String(value??'').toLowerCase().includes(query));
    return matches&&(boughtOrderPeriod==='all'||date>=earnPeriodStart(boughtOrderPeriod,today)&&date<=today);
  });
  return '<div id="commerce-results">'+(matching.length?'<div class="order-card">'+matching.map(({type,shopId,receipt})=>'<a class="buyer-order-row" href="'+esc(purchaseLink(type,shopId,receipt.id))+'"><span><strong>'+esc(receipt.lines[0]?.title||'Order')+'</strong><small>'+esc(receipt.vendor||'Shop')+' · #'+esc(receipt.id.slice(0,8))+' · '+esc(M.day(receipt.paid))+'</small></span><strong>₦'+M.money(Math.round(receipt.total*100))+'</strong>'+Icon('ChevronRight')+'</a>').join('')+'</div>':
    emptyState({icon:'ShoppingBag',title:purchases.length?'No matching purchases':'No purchases saved yet',detail:purchases.length?'Try another search or date.':'Orders placed through a Kamso shop in this browser appear here.'},{Icon}))+'</div>';
}
function orderWorkspace(){
  if(selectedOrder)return earn.orderPage(selectedOrder,{pending:orderDetailPending});
  const canSell=hasEarnAccess('reseller')||hasEarnAccess('vendor');
  const side=canSell?(ordersSide||'sold'):'bought';
  const tabs=canSell?pillTabs([['sold','Sold'],['bought','Bought']],side,'orders-side','Order type','order-side-tabs'):'';
  if(side==='sold')return earn.workspace('orders','',ordersState,null,'','all',false,{...orderFilters,query:commerceQueries.orders,canEarn:canSell,orderSideTabs:tabs});
  return '<section class="commerce-page buyer-orders">'+pageHeader({title:'Orders',primary:true,className:'commerce-heading'},{IB})+tabs+
    secondaryOptions([['today','Today'],['7d','7 days'],['1m','1 month'],['all','All time']],boughtOrderPeriod,'bought-order-period','Purchase date','buyer-order-period')+
    commerceSearch('orders',commerceQueries.orders,'Search order ID, shop or product',Icon)+boughtOrders(savedBuyerPurchases())+'</section>';
}
function updateCommerceSearch(scope,query){
  commerceQueries[scope]=query;
  const template=document.createElement('template');
  template.innerHTML=scope==='orders'?orderWorkspace():shopWorkspace();
  const next=template.content.querySelector('#commerce-results');
  const current=app.querySelector('#commerce-results');
  if(next&&current){
    keepLoading(current,()=>current.replaceChildren(...next.childNodes));
    app.querySelector('[data-action="commerce-search-clear"]').hidden=!query;
    showLoading(current,'Updating results');
  }
}
function refreshSmartEarn(){
  void earn.refreshSmartAccess().then(()=>{
    if(view==='shop'&&shopTab==='smart'&&!earnStage&&!sheet){
      const panel=app.querySelector('.shop-campaign');
      if(panel){
        const next=document.createElement('template');
        next.innerHTML=shopWorkspace();
        keepLoading(panel,()=>panel.replaceChildren(...next.content.querySelector('.shop-campaign').childNodes));
        return;
      }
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
  view='shop';earnStage=stage;shopItem=null;campaignDetailId='';
  sheet=null;drawer=false;render();focusShopHeading();
  refreshEarnStats();
}
function returnToEarn(){
  earnProfileReturn=false;
  if(profileReturn==='shop'&&(!hasEarnAccess(setupRole)||setupRole!==access.role)){showShopStage('setup');return;}
  if(profileReturn==='wallet'){showWalletDestination('wallet');return;}
  showWalletDestination('shop');
}
function showWalletDestination(target,requestedRole) {
  deliverySettingsReturn=null;vendorDeliveryOpen=false;vendorDeliveryDraft=null;
  orderOrigin=null;orderDetailPending=false;
  if (view==='wallet') walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;
  if (target==='shop') {
    setupRole=access.role;
    shopTab='shop';shopItem=null;campaignDetailId='';customerId='';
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
  if(target==='shop'||target==='orders')void loadPublishedCatalogue();
  if(target==='wallet')void ensureWelcomeCredits().then(()=>{if(view==='wallet'&&!sheet)render({scroll:false});},()=>{});
  if(target==='shop'&&access.role==='reseller'&&hasEarnAccess('reseller'))void earn.refreshSmartAccess().then(()=>{
    if(view==='shop'&&!earnStage&&!sheet&&!shopItem)render({scroll:false});
  });
  if(target==='wallet'&&access.role==='vendor'&&hasEarnAccess('vendor'))refreshVendorShop();
  if(isVendorShop()&&!['inventory','combined'].includes(vendorShopTab))refreshVendorShop();
  app.querySelector('[aria-current="page"]')?.focus({preventScroll:true});
  if (target==='orders'&&(hasEarnAccess('reseller')||hasEarnAccess('vendor'))) {
    const request=++ordersRequest;
    const showResult=status=>{
      if(request!==ordersRequest) return;
      ordersState=status;
      if (view==='orders'&&!selectedOrder&&ordersSide!=='bought'&&(hasEarnAccess('reseller')||hasEarnAccess('vendor'))) {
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
    const minimum=new Promise(resolve=>setTimeout(resolve,previewDelay));
    const status=earn.loadOrders(ordersRole,false,()=>request===ordersRequest).then(()=>'',()=>'error');
    void Promise.all([minimum,status]).then(([,next])=>showResult(next));
  }
}
function openEarnDestination(kind,id) {
  if(['earn-catalogue','earn-profit-catalogue','earn-success-catalogue'].includes(kind)&&access.role==='reseller'&&!restoreEarn(stored(earnKey)).categories.length){
    void earn.act('earn-join','',(page)=>open(page,undefined,{catalogueDestination:kind}),announce);return;
  }
  if (kind==='earn-smart-updated') {
    if(view==='shop'&&shopTab==='smart'&&!sheet){render({scroll:false});focusShopHeading();}
  } else if (kind==='earn-price-saved'||(kind==='earn-smart'&&sheet?.kind==='earn-product-review')) {
    const action=kind==='earn-price-saved'?'earn-edit:'+shopItem:'earn-product-campaign';
    close(()=>{
      render({scroll:false});
      (app.querySelector(`[data-action="${action}"]`)||app.querySelector('.commerce-heading h1'))?.focus({preventScroll:true});
    });
  } else if (kind==='earn-product-campaign') {
    const show=()=>{showShopStage();shopTab='smart';campaignDetailId=earn.currentCampaignId();render();focusShopHeading();refreshSmartEarn();};
    if(sheet)close(show);else show();
  } else if (kind==='earn-categories-saved') {
    const destination=sheet?.catalogueDestination;
    close(()=>{if(destination){openEarnDestination(destination);return;}render({scroll:false});app.querySelector('[data-action="earn-join"]')?.focus({preventScroll:true});announce('Categories saved.');});
  } else if (['earn-catalogue','earn-profit-catalogue','earn-success-catalogue'].includes(kind)) {
    const showCatalogue=()=>{
      if(view==='wallet')walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;
      catalogueFromSmart=kind==='earn-profit-catalogue';
      catalogueFromSuccess=kind==='earn-success-catalogue';
      catalogueProfitOnly=catalogueFromSmart;
      shopFilters.catalogue='all';
      productKinds.catalogue='all';
      commerceQueries.catalogue='';
      view='catalogue';shopItem=null;earnStage='';render();focusShopHeading();void loadPublishedCatalogue();
    };
    if (sheet) close(showCatalogue); else showCatalogue();
  } else if (['earn','earn-shop','earn-smart','earn-campaign-started'].includes(kind)) {
    shopTab=['earn-smart','earn-campaign-started'].includes(kind)?'smart':'shop';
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
  const stopLoading=startButtonLoading(button);
  try{
    const updated=await earn.updateOrderStatus(current.id,data.get('status'),data.get('location'));
    if(sheet===current&&orderOrigin)vendorShopOrders=updated;
    if(sheet===current)close(()=>{
      render({scroll:false});
      app.querySelector('[data-action="order-update"], [data-action="order-track"]')?.focus({preventScroll:true});
      announce('Order status updated.');
    });
  }catch(error){
    if(sheet===current){
      form.querySelector('#order-status-error').textContent=error.message||'Could not save the update.';
    }
  }finally{current.saving=false;stopLoading();}
}
function arrangeSheetActions(){
  const footer=overlay.querySelector('.sheet-footer');
  if(!footer)return;
  const back=footer.querySelector('[data-sheet-back]');
  if(back)footer.prepend(back);
  for(const primary of footer.querySelectorAll('.button:not(.quiet):not([data-sheet-back])'))footer.append(primary);
}
overlay.addEventListener('input',e=>{if(e.target.id==='earn-shop-price')earn.updatePrice(e.target);if(e.target.id==='campaign-credits')earn.updateCampaignCredits(e.target,sheet?.id);});
const label=t=>M.TITLES[t.kind],amount=t=>'₦'+M.money(Math.round(Number(t.amount||0)*100));
const balance=()=>hidden?'••••••':'<span class="cur">₦</span><span data-balance-text>'+M.money(state.balance)+'</span>';
const bigBalance=()=>{if(hidden)return '<span class="whole">••••</span>';const [whole,dec]=M.money(displayedBalance).split('.');return '<span class="cur">₦</span><span class="whole">'+whole+'</span>'+'<span class="dec" '+(dec?'':'hidden')+'>'+(dec?'.'+dec:'')+'</span>';};
const status=t=>t.status==='draft'?(Object.keys(M.validate(state,t)).length?'Needs details':'Ready to review'):({draft:'Needs details',review:'Awaiting approval',processing:'Processing',uncertain:'Check status',paid:'Paid',failed:'Failed',skipped:'Skipped',cancelled:'Cancelled'})[t.status];
function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn();},ms);timers.add(id);}
function save(){if(scenarioMode)return;try{localStorage.setItem(STORE,JSON.stringify(state));localStorage.setItem('kamso-concept-theme',theme);}catch{announce('Demo history could not be saved.');}}
function announce(text){announcer.textContent=text;}
function updateProfile(patch,{refresh=true}={}){const focusAction=document.activeElement?.dataset?.action;profile=P.restoreProfile(JSON.stringify({...profile,...patch}),previewAccount);try{localStorage.setItem(P.PROFILE_STORE,JSON.stringify(profile));}catch{announce('Profile changes could not be saved.');}if('hideBalance' in patch)hidden=profile.hideBalance;if('theme' in patch){theme=profile.theme;save();}if(!refresh)return;render({scroll:false});if(focusAction)[...document.querySelectorAll('[data-action]')].find(el=>el.dataset.action===focusAction&&!el.closest('[inert]'))?.focus({preventScroll:true});}
function walletRoleControl(){
  return canSwitchEarnRole()?`<button type="button" class="earn-role-switch" data-action="earn-role-picker" aria-haspopup="dialog" aria-label="Switch role, currently ${access.role}">${access.role==='vendor'?'Vendor':'Reseller'}${Icon('ChevronDown')}</button>`:'';
}
function shopRoleControl(){
  return canSwitchEarnRole()?IB('Switch role','earn-role-picker','Users'):
    hasEarnAccess(access.role)?IB('Add role','earn-add-role','UsersRound'):'';
}
function Header({balance=false,notifications=true}={}){if(view==='chat')return '<header class="header chat-top">'+IB('Back to dashboard','home','ArrowLeft')+'<div class="header-balance">'+BalanceControl(true)+'</div><div class="header-actions">'+IB('Search this conversation','chat-search','Search')+IB('More options','chat-more','MoreHorizontal')+'</div></header>'; if(view==='wallet')return `<header class="page-header destination-header wallet-header"><button class="wallet-avatar" data-action="profile" aria-label="Profile">${avatarHTML(profile)}</button><div class="wallet-welcome"><strong>Hello, ${esc(profile.username)} <span aria-hidden="true">👋</span></strong><small>${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'Africa/Lagos'})}</small></div><div class="wallet-header-actions">${walletRoleControl()}${notificationButton()}</div></header>`;return `<header class="header${balance?' chat-top':''}${view==='home'?' dashboard-header':''}">${IB('Chat history','history','Menu')}${balance?`<div class="header-balance">${BalanceControl(true)}</div>`:`<button class="wordmark" data-action="home">${view==='wallet'?'Wallet':'Kamso'}</button>`}<div class="header-actions">${notifications?notificationButton():''}${IB('Profile','profile','User')}</div></header>`;}
const walletMark=()=>`<span class="wallet-mark" aria-hidden="true">${Icon('Wallet')}</span>`;
function BalanceControl(compact=false,showLabel=false,combined=false){const identity=`<span class="balance-identity">${walletMark()}${showLabel?'<span>Wallet balance</span>':'<span class="sr-only">Wallet balance</span>'}</span>`;return `<div class="balance-control ${compact?'inline':'hero'}${combined?' home-balance-combined':''}">${combined?'':identity}<div class="mini-balance">${combined?identity:''}<div class="chat-balance-amount"><strong>${bigBalance()}</strong>${IB(hidden?'Show balance':'Hide balance','balance',hidden?'EyeOff':'Eye')}</div></div></div>`;}
const HOME_QUICK=[['Send money','Send'],['Pay bills','ReceiptText'],['Buy airtime','Phone'],['Buy data','Wifi']];
const chipIcon=t=>/statement|month|today|bill/i.test(t)?'ReceiptText':/balance/i.test(t)?'Eye':/back/i.test(t)?'ArrowRight':/send/i.test(t)?'Send':/data/i.test(t)?'Wifi':'Phone';
function Composer(){const home=view==='home';const quickActions={'Choose from beneficiaries':'chat-beneficiaries','Choose phone contact':'chat-phone-contact','Review details':'review','Choose bank':'chat-quick','Use sample account':'chat-quick','Verify account':'verify-account','Check status':'check'};const focused=focusTaskId();const chips=home?HOME_QUICK.map(([t,i])=>`<button class="suggestion-chip" ${'data-prompt="'+esc(t)+'"'}>${Icon(i)}${esc(t)}</button>`).join('')+`<button class="suggestion-chip" data-prompt="How do I fund my wallet?">${Icon('Plus')}Fund wallet</button>`:(waitsForChatRecipient(M.findTask(state,focused))?[]:M.suggestions(state,focused)).map(text=>`<button class="suggestion-chip" ${quickActions[text]?'data-action="'+quickActions[text]+':'+esc(focused||'')+'"':'data-prompt="'+esc(text)+'"'}>${Icon(chipIcon(text))}${esc(text)}</button>`).join('');return `<footer class="compose-area is-rest"><div class="suggestions" aria-label="${home?'Quick actions':'Suggestions'}">${chips}</div>${attachment?`<div class="attachment-preview"><img src="${attachment.url}" alt="Attached photo"><button class="attachment-remove" data-action="clear-attachment" aria-label="Remove photo">${Icon('X')}</button></div>`:''}<form id="message-form" class="composer">${voiceStatus()}<label class="sr-only" for="message">Message Kamso</label><textarea id="message" rows="1" placeholder="Message Kamso…" ${typing?'aria-describedby="typing-label"':''}>${esc(draft)}</textarea><button type="button" class="composer-tool" data-action="attach" aria-label="Add a photo">${Icon('Plus')}</button><button type="button" class="dictation-button" data-action="dictate" aria-label="Voice typing" aria-pressed="false">${Icon('Mic')}</button>${voiceButton()}</form><button class="wallet-link" data-action="wallet" aria-label="Tap or swipe up for wallet mode">${Icon('ChevronUp')}Tap or swipe up for wallet mode</button></footer>`;}
function patchService(focusAction=''){if(view!=='service')return;const previousTabs=tabPositions(app);const body=app.querySelector('.service-body'),top=body?.scrollTop||0,template=document.createElement('template');template.innerHTML=servicePage(serviceId,serviceDraft,serviceErrors,{Icon,IB,Button,records:state.transactions,saved:savedBeneficiaries,recipientTab,recipientQuery,serviceReturn,balanceControl:BalanceControl(true,true)});const next=template.content.querySelector('.service-body');if(body&&next){body.replaceChildren(...next.childNodes);body.scrollTop=top;}const footer=app.querySelector('.service-footer'),nextFooter=template.content.querySelector('.service-footer');if(footer&&nextFooter)footer.replaceChildren(...nextFooter.childNodes);syncHeader();moveTabIndicator(app,previousTabs);if(/^(wpage-seg|wpage-bill-type|transfer-tab):/.test(focusAction)){showLoading(app.querySelector(focusAction.startsWith('transfer-tab:')?'#transfer-recipient-results':'.service-tab-content'),'Updating options');}if(focusAction)[...app.querySelectorAll('[data-action]')].find(el=>el.dataset.action===focusAction)?.focus({preventScroll:true});}
function checkServiceAccount(){if(view!=='service'||serviceId!=='send'||!serviceDraft.bank||!/^\d{10}$/.test(serviceDraft.account||''))return;const token=++serviceLookupEpoch,lookupKey=serviceDraft.bank+'|'+serviceDraft.account;serviceDraft.lookupPhase='checking';const slot=app.querySelector('#transfer-lookup');if(slot)slot.innerHTML='<div class="account-lookup" aria-busy="true"><span class="skeleton-line"></span><small>Checking demo account…</small></div>';later(()=>{if(token!==serviceLookupEpoch||view!=='service'||serviceId!=='send'||lookupKey!==serviceDraft.bank+'|'+serviceDraft.account)return;serviceDraft.lookupPhase='done';const template=document.createElement('template');template.innerHTML=servicePage('send',serviceDraft,serviceErrors,{Icon,IB,Button,records:state.transactions,saved:savedBeneficiaries,recipientTab,recipientQuery,balanceControl:BalanceControl(true,true)});const current=app.querySelector('#transfer-lookup');if(current)current.replaceChildren(...template.content.querySelector('#transfer-lookup').childNodes);},450);}
document.addEventListener('focusout',e=>{if(e.target?.dataset?.wpage==='account')checkServiceAccount();});
function returnFromService(){view=serviceReturn;render();const wallet=app.querySelector('.wallet-view');if(wallet)wallet.scrollTop=walletScroll;app.querySelector('[data-action="wpage:'+serviceId+'"]')?.focus({preventScroll:true});}
function runService(){const outstanding=walletPayment?.id?M.findTask(state,walletPayment.id):null;if(outstanding&&['processing','uncertain'].includes(outstanding.status)){sheet={kind:outstanding.status==='processing'?'processing':'pending',id:outstanding.id};renderOverlay();return;}const errors=validateService(serviceId,serviceDraft,state.balance);if(serviceId==='electricity'&&!errors.meter&&serviceDraft.verifiedBill!==String(serviceDraft.meter).replace(/\s/g,''))errors.meter='Verify the '+(serviceDraft.electricityType==='postpaid'?'account':'meter')+' before review.';serviceErrors=errors;if(Object.keys(errors).length){patchService();if(serviceId==='send')app.querySelector('.service-body').scrollTop=0;app.querySelector('[data-error-scope="service"]')?.focus({preventScroll:true});return;}const prompt=serviceMessage(serviceId,serviceDraft),patch=servicePatch(serviceId,serviceDraft),before=new Set(M.current(state).tasks.map(t=>t.id));let task=walletPayment?.serviceId===serviceId?M.findTask(state,walletPayment.id):null;if(!task||!['draft','review'].includes(task.status)){state=M.sendUser(state,prompt);state=M.reply(state,prompt);task=M.current(state).tasks.find(t=>!before.has(t.id));}if(task&&patch){state=M.updateTask(state,task.id,patch);if(serviceId==='electricity')state=M.verifyMeter(state,task.id);else if(serviceId==='send')state=M.verifyAccount(state,task.id);}if(task)state=M.review(state,task.id);activePurchaseId=task?.id||null;walletPayment=task?{id:task.id,serviceId}:null;draft='';sheet=task&&M.findTask(state,task.id).status==='review'?{kind:'review',id:task.id}:null;save();render();announce('Check your final payment details before approval.');}
const emailVerificationPending=()=>previewAccount?.emailVerified===false;
let homeCommerce=null,homeCommercePending=null;
const commerceRoles=()=>['reseller','vendor'].filter(hasEarnAccess);
const commerceScope=()=>[accountEnrollmentKey(),...commerceRoles()].join('|');
async function refreshHomeCommerce(){
  const roles=commerceRoles(),scope=commerceScope();
  if(!roles.length||homeCommercePending?.scope===scope||homeCommerce?.scope===scope&&Date.now()-homeCommerce.at<10000)return;
  const pending={scope};
  homeCommercePending=pending;
  const results=await Promise.allSettled(roles.map(role=>earn.readOrders(role)));
  if(homeCommercePending!==pending)return;
  homeCommercePending=null;
  if(!unlocked||commerceScope()!==scope)return;
  const previous=JSON.stringify(activityEntries());
  const oldRows=homeCommerce?.scope===scope?homeCommerce.rows:[];
  homeCommerce={scope,at:Date.now(),rows:results.flatMap((result,index)=>result.status==='fulfilled'?result.value.map(order=>({role:roles[index],order})):oldRows.filter(row=>row.role===roles[index]))};
  if(view==='home'&&!sheet&&!drawer&&previous!==JSON.stringify(activityEntries())){
    const carousel=app.querySelector('.resume-carousel');
    const offset=carousel?.scrollLeft||0;
    if(carousel)carousel.outerHTML=ResumeTasks();
    else app.querySelector('#reward-notice')?.insertAdjacentHTML('beforebegin',ResumeTasks());
    const updated=app.querySelector('.resume-carousel');
    if(updated)updated.scrollLeft=offset;
  }
}
function activityEntries(){
  const updates=new Map();
  if(homeCommerce?.scope===commerceScope()){
    for(const {role,order} of homeCommerce.rows){
      const product=order.lines[0]?.title||'Order',reference='#'+order.id.slice(0,8);
      const detail=product+' · '+reference;
      const key='order:'+order.id;
      updates.set(key,{key,id:order.id,role,title:orderStatus(order)==='delivered'?'Order delivered':'Order received',icon:'ShoppingBag',at:order.paid,detail:detail+' · '+orderStatusLabels[orderStatus(order)]});
      if(order.returnRequest){
        const decision=order.returnRequest.decision,returnKey='return:'+order.id;
        updates.set(returnKey,{key:returnKey,id:order.id,role,title:decision?.kind==='refund'?'Order refunded':'Return request',icon:'RotateCcw',at:decision?.at||order.returnRequest.at||order.paid,detail});
      }
    }
  }
  if(profile.paymentUpdates)for(const tx of state.transactions){
    if(tx.direction!=='in'||tx.status!=='paid'||tx.kind==='reward')continue;
    const key='transfer:'+tx.reference;
    updates.set(key,{key,receipt:tx.reference,title:'Money received',icon:'ArrowDownLeft',at:tx.updatedAt||tx.at,detail:'₦'+M.money(tx.total)+' · '+tx.name+' · '+tx.reference});
  }
  return [...updates.values()].sort((a,b)=>(Date.parse(b.at)||0)-(Date.parse(a.at)||0));
}
function activityRows(query=''){
  const terms=query.trim().toLowerCase().split(/\s+/);
  const rows=activityEntries().filter(entry=>terms.every(term=>(entry.title+' '+entry.detail).toLowerCase().includes(term)));
  return rows.length?rows.map(entry=>'<button class="update-row" data-action="chat-activity:'+esc(entry.key)+'">'+Icon(entry.icon)+'<span>'+esc(entry.title)+'<small>'+esc(entry.detail)+'</small></span>'+Icon('ChevronRight')+'</button>').join(''):'<div class="empty"><h2>'+(query.trim()?'No matching activity':'No activity yet')+'</h2><p>'+(query.trim()?'Try another product, name or reference.':'Orders and incoming money will appear here.')+'</p></div>';
}
function chatCommerceSummary(message){
  const entries=message.activityKey?activityEntries():[];
  const rows=message.scope===commerceScope()&&Array.isArray(message.entries)?message.entries.filter(row=>row.key==='email'?true:row.receipt?Boolean(M.findRecord(state,row.receipt)):hasEarnAccess(row.role)).map(row=>entries.find(entry=>entry.key===row.key)||row):[];
  return '<div class="bubble"><p>'+esc(rows.length?message.text:'This update is unavailable for the current account.')+'</p>'+rows.map(row=>'<div class="buyer-order-row"><span><strong>'+esc(row.title)+'</strong><small>'+esc(row.detail)+'</small></span>'+(row.key==='email'?(emailVerificationPending()?Button(previewAccount.email?'Verify email':'Add email','preview-email','quiet'):'<span>Email verified</span>'):Button(row.receipt?'View receipt':'View order',row.receipt?'receipt:'+esc(row.receipt):'chat-commerce-order:'+row.role+':'+esc(row.id),'quiet'))+'</div>').join('')+'</div>';
}
function openActivityChat(key){
  const entry=key==='email'&&emailVerificationPending()?{key,title:previewAccount.email?'Verify email':'Add your email',detail:'Verify an email address to use it for sign in.'}:activityEntries().find(row=>row.key===key);
  if(!entry)return;
  const scope=commerceScope();
  const existing=state.chats.find(chat=>chat.messages.some(message=>message.activityKey===key&&message.scope===scope));
  state=existing?M.selectChat(state,existing.id):M.replyCommerceSummary(
    M.sendUser(M.newChat(state),'Show '+entry.title.toLowerCase()),'Here’s the activity from your account.',scope,[entry],key);
  sheet=null;drawer=false;activePurchaseId=null;walletPayment=null;
  view='chat';save();render();
}
async function openChatCommerceOrder(role,orderId){
  if(!['reseller','vendor'].includes(role)||!hasEarnAccess(role))return;
  const sourceChat=state.current,scope=commerceScope();
  try{
    const orders=await earn.readOrders(role);
    if(!unlocked||view!=='chat'||state.current!==sourceChat||commerceScope()!==scope)return;
    if(!orders.some(order=>order.id===orderId)){announce('This order is no longer available.');return;}
    earn.useOrderHistory(role,orders);
    ordersRole=role;selectedOrder=orderId;orderOrigin={id:orderId,chat:sourceChat};
    view='orders';renderOrderDestination();
  }catch{announce('Could not open this order. Try again.');}
}
function sampleChatOrders(){
  return Array.from({length:25},(_,i)=>({id:'SAMPLE'+String(101+i),role:'sample',date:Date.now()-i*86400000,status:i?'Delivered':'Awaiting dispatch',items:i%2?[{title:'Dot grid notebook',quantity:1,art:'journal'}]:[{title:'Vacuum flask',quantity:2,art:'flask'}]}));
}
function chatOrderSnapshot(order,role,link=''){
  const status=orderStatusLabels[orderStatus(order)]||'Order received';
  return {id:order.id,role,date:order.paid,status,link,items:(order.lines||[]).map(line=>({title:line.title||'Item',quantity:Number(line.quantity)||1,photo:typeof line.photo==='string'&&/^(?:https?:\/\/|data:image\/(?:png|jpeg|webp);base64,)/i.test(line.photo)?line.photo:'',art:['flask','journal','tote','budget-planner'].includes(line.id)?line.id:''}))};
}
async function getChatOrders(){
  if(scenarioMode)return sampleChatOrders();
  const roles=commerceRoles(),orders=new Map();
  const sources=await Promise.allSettled(roles.map(role=>earn.readOrders(role)));
  if(roles.length&&sources.every(source=>source.status==='rejected')&&!savedBuyerPurchases().length)throw Error('Orders unavailable');
  for(const [index,result] of sources.entries())if(result.status==='fulfilled')for(const order of result.value)orders.set(order.id,chatOrderSnapshot(order,roles[index]));
  for(const {type,shopId,receipt} of savedBuyerPurchases())if(!orders.has(receipt.id))orders.set(receipt.id,chatOrderSnapshot(receipt,'buyer',purchaseLink(type,shopId,receipt.id)));
  return [...orders.values()].sort((a,b)=>new Date(b.date)-new Date(a.date));
}
function chatOrderResults(){
  if(sheet.loading)return '<p role="status">Loading orders…</p>';
  if(sheet.error)return '<p role="alert">Could not load orders. Try again.</p>'+Button('Retry','chat-order-list','quiet');
  const query=(sheet.query||'').toLowerCase().trim().replace(/^#/,'');
  const rows=sheet.orders.map((order,i)=>({order,i})).filter(({order})=>[order.id,order.status,...order.items.map(item=>item.title)].some(value=>value.toLowerCase().includes(query)));
  const first=sheet.offset||0,last=Math.min(first+10,rows.length);
  if(!rows.length)return '<p role="status">'+(query?'No matching orders.':'There are no orders to show yet.')+'</p>';
  return '<p role="status">Showing '+(first+1)+' to '+last+' of '+rows.length+'</p>'+rows.slice(first,last).map(({order,i})=>'<button class="update-row" data-action="chat-order-pick:'+i+'">'+Icon('ShoppingBag')+'<span>'+esc(order.items[0]?.title||'Order')+'<small>#'+esc(order.id.slice(0,12))+' · '+esc(order.status)+'</small></span>'+Icon('ChevronRight')+'</button>').join('')+'<div class="period-choices">'+(first?Button('Previous 10','chat-order-page:'+(first-10),'quiet'):'')+(last<rows.length?Button('Next 10','chat-order-page:'+last,'quiet'):'')+'</div>';
}
async function showChatOrderPicker(reference=''){
  const source=state.current,scope=commerceScope();
  open('chat-order-list',undefined,{loading:true,query:reference});
  const active=sheet;
  try{
    const orders=await getChatOrders();
    if(sheet!==active||state.current!==source||commerceScope()!==scope)return;
    const matches=reference?orders.filter(order=>order.id.toLowerCase().startsWith(reference.toLowerCase())):[];
    if(matches.length===1){selectChatOrder(matches[0]);return;}
    Object.assign(active,{orders,loading:false});
  }catch{if(sheet!==active)return;Object.assign(active,{loading:false,error:true});}
  if(sheet===active)renderOverlay({animate:false});
}
function selectChatOrder(order){
  state=M.replyOrderCard(state,order,commerceScope());
  sheet=null;save();render();
}
function chatFlowReply(m){
  const body=text=>'<div class="bubble">'+text+'</div>';
  if(m.kind==='request-created')return body('<p>Sample request created for <strong>'+esc(m.recipient)+'</strong> for <strong>₦'+M.money(m.amountKobo)+'</strong>.</p><p>No request was sent to the recipient.</p>');
  if(m.kind==='order-picker')return body('<p>'+esc(m.text)+'</p>'+Button('See order list','chat-order-list:'+(m.reference||''),'quiet'));
  if(m.kind==='saved-recipients')return body('<p>'+esc(m.text)+'</p><div class="period-choices">'+Button('Choose beneficiary','chat-saved-list:bank','quiet')+Button('Choose phone contact','chat-saved-list:phone','quiet')+'</div>');
  if(m.kind==='earnings-withdraw')return body(scenarioMode?'<p>Available to withdraw <strong>₦8,000</strong></p><p>On hold <strong>₦4,500</strong></p>'+Button('Withdraw ₦8,000','chat-withdraw','neutral'):'<p>'+esc(m.text)+'</p>'+Button('View earnings','chat-live-earnings','quiet'));
  if(m.kind==='setup-checklist'){
    const item=(label,done)=>'<div class="statement-row"><span>'+label+'</span><strong>'+(done?'Completed':'To do')+'</strong></div>';
    if(m.setup==='personal')return body('<p>Personal verification</p>'+P.TIERS.map(tier=>item('Tier '+tier.id,profile.tier>=tier.id)).join('')+(profile.tier<3?Button('Start next tier','chat-setup:personal','quiet'):''));
    return body('<p>'+ (m.setup==='vendor'?'Vendor':'Reseller')+' setup</p>'+item('Personal verification',profile.tier>=3)+(m.setup==='vendor'?item('Business verification',vendor.status==='approved'):'')+item('Seller agreement',hasEarnAccess(m.setup))+item('Shop access',hasEarnAccess(m.setup))+Button('Continue','chat-setup:'+m.setup,'quiet'));
  }
  const order=m.order;
  if(!order||m.scope!==commerceScope())return body('<p>This order is unavailable for the current account.</p>');
  const count=order.items.reduce((total,item)=>total+item.quantity,0);
  const items=order.items.slice(0,4).map(item=>'<div class="chat-order-item">'+(item.photo||item.art?'<img width="36" height="36" alt="" src="'+esc(item.photo||'./assets/products/'+item.art+'.jpg')+'">':Icon('ShoppingBag'))+'<span>'+esc(item.title)+' × '+item.quantity+'</span></div>').join('');
  const full=order.role==='buyer'?'<a class="button quiet" href="'+esc(order.link)+'">View full order</a>':Button('View full order','chat-full-order:'+m.id,'quiet');
  return body('<div class="order-card"><strong>Order #'+esc(order.id.slice(0,12))+'</strong><p>'+count+' '+(count===1?'item':'items')+' · '+esc(order.status)+'</p>'+items+full+'</div>');
}
function ResumeTasks(){
  const cards=[];
  const card=(action,title,detail,icon,className='')=>'<button class="resume-task resume-improved '+className+'" data-action="'+action+'"><span class="resume-icon">'+Icon(icon)+'</span><span><strong>'+esc(title)+'</strong><small>'+esc(detail)+'</small></span><span class="resume-go">'+Icon('ChevronRight')+'</span></button>';
  const updates=activityEntries();
  for(const entry of updates.slice(0,7))cards.push(card('chat-activity:'+esc(entry.key),entry.title,entry.detail,entry.icon));
  if(updates.length>7)cards.push(card('chat-activity-all','See all activity',updates.length+' updates','FileText','activity-see-all'));
  for(const conversation of state.chats){
    const remaining=conversation.tasks.filter(task=>!['paid','skipped','failed','cancelled','requested'].includes(task.status));
    for(const task of remaining)cards.push(card('queue:'+task.id,'Continue '+label(task).toLowerCase(),status(task)+' · '+(task.amount?amount(task):'Add the remaining details'),'ArrowUpRight'));
    if(!remaining.length&&(conversation.waiting||conversation.clarification))cards.push(card('chat:'+conversation.id,'Continue chat',conversation.title,'MessageCircle'));
  }
  if(emailVerificationPending())cards.push(card('chat-activity:email',previewAccount.email?'Email verification pending':'Add your email',previewAccount.email?'Confirm your email address':'Verify it to use it for sign in','Mail','chat-earn-entry'));
  if(!hasEarnAccess(access.role))cards.push(card('earn','Earn with Kamso','Sell products or supply resellers','TrendingUp','chat-earn-entry'));
  return cards.length?'<div class="resume-carousel" role="group" aria-label="Pick up or get started">'+cards.join('')+'</div>':'';
}

function Home(){const reward=R.rewardStatus(state);return '<section class="home-hero">'+BalanceControl(false,false,true)+'</section><h1 class="home-question"><span id="reward-hint" class="reward-hint" role="status">'+rewardHint()+'</span><span class="greet">Hi <span class="reward-name-wrap" style="--reward-progress:'+(reward.claimed?0:reward.taps/R.REWARD_TAPS)+'"><span class="reward-glow" aria-hidden="true"></span>'+(!reward.claimed&&!reward.unlocked?'<span class="reward-discovery" aria-hidden="true">Keep tapping<br>here for a reward'+Icon('ArrowDownLeft')+'</span>':'')+'<button id="name-reward-trigger" type="button" class="name-tag dashboard-name" data-action="name-colour" aria-label="'+esc(profile.username)+', '+(reward.claimed?'view your next reward and reminder':reward.unlocked?'receive your daily demo reward':'keep tapping here for a daily reward')+'" style="--badge-color:'+namePalette[nameColor]+'">'+esc(profile.username)+'</button></span></span><span class="home-prompt">What would you like to do today?</span></h1>'+ResumeTasks()+'<div id="reward-notice" class="reward-notice" role="status"></div>';}

function field(t,key,title,type='text',options=null,hint=''){const error=t.errors?.[key],id=t.id+'-'+key;const statusKey=key==='accountNumber'?'accountStatus':key+'Status';const status=t[statusKey]||'unverified';const info=t[key==='accountNumber'?'accountName':key+'Name']||'';const verifyError=t[key==='accountNumber'?'accountError':key+'Error']||'';const ok=status==='verified',bad=status==='invalid'||status==='not-found';const attrs='id="'+id+'" data-task="'+t.id+'" data-field="'+key+'" aria-describedby="'+id+'-hint"';const control=options?'<button type="button" class="select-trigger" aria-haspopup="dialog" aria-label="'+title+': '+esc(options.find(o=>o[0]===t[key])?.[1]||'Choose')+'" data-action="choose:'+t.id+':'+key+'"><span class="selected-option-label">'+(t[key]?optionThumbnail(t[key],key):'')+esc(options.find(o=>o[0]===t[key])?.[1]||'Choose')+'</span>'+Icon('ChevronDown')+'</button>':textInput({attrs,value:t[key],inputmode:type==='number'?'decimal':type==='tel'?'numeric':'text',invalid:error||bad});const note=ok?'<small id="'+id+'-hint" data-hint="'+esc(hint)+'" class="field-status ok">'+Icon('CircleCheck')+'<span>'+esc(info||'Verified')+'</span></small>':bad?'<small id="'+id+'-hint" data-hint="'+esc(hint)+'" class="field-status bad">'+Icon('CircleAlert')+'<span>'+esc(error||verifyError||'Could not verify this number.')+'</span></small>':'<small id="'+id+'-hint" data-hint="'+esc(hint)+'" class="'+(error?'field-error':'muted')+'">'+esc(error||hint)+'</small>';return '<div class="form-field'+(ok?' is-verified':'')+'"><label '+(options?'':'for="'+id+'"')+'>'+title+'</label>'+(options?control:['accountNumber','meter'].includes(key)?'<div class="number-field-control">'+control+numberActions(t[key],key,t.id,{Icon})+'</div>':control)+note+'</div>';}
function optionsFor(t,key){return key==='bank'?M.BANKS.map(bank=>[bank,bank]):key==='forWho'?[['me','For me'],['other','Someone else']]:key==='provider'?(t.kind==='electricity'?[['Ikeja Electric','Ikeja Electric']]:[['MTN','MTN'],['Airtel','Airtel']]):M.CATALOG[t.kind]?.filter(b=>!b.provider||b.provider===t.provider).map(b=>[b.id,b.name+' · '+b.terms+' · ₦'+b.amount])||[];}
const optionThumbnail=(value,key)=>choiceThumbnail(value,key,{Icon});

const CONFETTI_COLORS=['#5b21b6','#a78bfa','#f0abfc','#34d399','#fbbf24','#60a5fa'];
function confetti(){let out='';for(let i=0;i<20;i++){const left=(i*5.3+3)%96,delay=((i%7)*0.11).toFixed(2),color=CONFETTI_COLORS[i%CONFETTI_COLORS.length],rot=(i*53)%360;out+='<span style="left:'+left+'%;--d:'+delay+'s;--c:'+color+';--r:'+rot+'deg"></span>';}return '<div class="confetti" aria-hidden="true">'+out+'</div>';}
function ProviderChoices(t){return '<section class="inline-providers">'+providerChoices(optionsFor(t,'provider'),t.provider,'provider-inline:'+t.id,{Icon},t.kind==='electricity'?'Electricity provider':'Select provider')+'<button class="provider-list-link" data-action="choose:'+t.id+':provider" aria-label="'+(t.kind==='electricity'?'Electricity provider':'Network')+': '+esc(t.provider||'Choose')+'">View list '+Icon('ChevronDown')+'</button>'+(t.errors?.provider?'<small class="field-error">'+esc(t.errors.provider)+'</small>':'')+'</section>';}

function Fields(t){let html='';if(t.kind==='request'){html+=t.recipientName?'<p class="small muted">'+esc(t.recipientName)+'</p>':'';html+=field(t,'phone','Mobile number','tel',null,'Enter the number of the person you’re requesting from.');html+='<div class="period-choices">'+Button('Choose from beneficiaries','chat-beneficiaries:'+t.id,'quiet')+Button('Choose phone contact','chat-phone-contact:'+t.id,'quiet')+'</div>';}else if(t.kind==='send'){if(t.recipientName)html+='<p class="small muted">'+esc(t.recipientName)+' · '+esc(t.contactPhone||'')+'</p>';html+='<div class="period-choices">'+Button('Choose from beneficiaries','chat-beneficiaries:'+t.id,'quiet')+Button('Choose phone contact','chat-phone-contact:'+t.id,'quiet')+'</div>';html+=field(t,'bank','Bank institution','text',optionsFor(t,'bank'));html+=field(t,'accountNumber','Account number','tel',null,'Sample accounts: 1234567890 (Tunde) or 2345678901 (Ada).');}else{html+=ProviderChoices(t);if(t.kind!=='electricity')html+='<div class="recipient-choice">'+Button(t.forWho==='me'?'For me':t.forWho==='other'?'Someone else':'Who is this for?','choose:'+t.id+':forWho','quiet','ChevronDown')+'</div>'+field(t,'phone','Mobile number','tel',null,t.errors.forWho||'Nigerian mobile number')+(t.forWho==='other'?'<div class="period-choices">'+Button('Choose from beneficiaries','chat-beneficiaries:'+t.id,'quiet')+Button('Choose phone contact','chat-phone-contact:'+t.id,'quiet')+'</div>':'');if(t.kind==='electricity'){const type=t.electricityType||'prepaid';html+=pillTabs([['prepaid','Prepaid'],['postpaid','Postpaid']],type,'chat-bill-type:'+t.id,'Billing type')+field(t,'meter',electricityLabel(type),'tel',null,'Sample: '+sampleElectricityId[type]+'.');}if(M.CATALOG[t.kind])html+=field(t,'bundle','Choose a bundle','text',optionsFor(t,'bundle'),'Recorded demo offers.');}html+=field(t,'amount','Amount (₦)','number',null,'Demo minimum ₦'+M.money(M.RULES.minimum[t.kind]*100)+'.');if(t.errors?.service)html+='<p class="field-error">'+t.errors.service+'</p>';return html;}
function batchPosition(t){const group=t.batchId?M.current(state).tasks.filter(x=>x.batchId===t.batchId):[];return group.length>1?`${group.findIndex(x=>x.id===t.id)+1} of ${group.length}`:'';}
function transactionCaption(t){const position=batchPosition(t);return position?'Transaction '+position:'Transaction details';}
function scanMismatch(t){return t.kind==='send'&&t.accountStatus==='verified'&&!t.scanMismatchDismissed&&recipientNamesDiffer(t.withdrawName||t.scannedName,t.accountName);}
function Purchase(t){if(!t)return '';const c=M.current(state),index=c.tasks.indexOf(t),next=c.tasks[index+1],canSkip=c.tasks.filter(x=>['draft','review'].includes(x.status)).length>1||t.queueSize>1||!!t.batchId;if(t.status==='draft'&&!t.forWho&&!['send','electricity'].includes(t.kind))return '<article class="event-card purchase-card" data-card="'+t.id+'"><div class="event-meta"><span>'+transactionCaption(t)+'</span><span class="badge draft">Needs your choice</span></div><h2>'+label(t)+'</h2><p>Is this for you or someone else?</p><div class="period-choices">'+Button('For me','recipient:'+t.id+':me','quiet')+Button('Someone else','recipient:'+t.id+':other','quiet')+'</div><div class="card-actions">'+Button(canSkip?'Skip':'Cancel',(canSkip?'skip:':'cancel:')+t.id,'quiet')+'</div></article>';if(t.status==='paid')return '<div class="completed-payment"><button class="paid-event '+(t.successDismissed?'acknowledged':'unacknowledged')+'" data-celebration-id="'+t.id+'" data-queue-task="'+t.id+'" data-action="receipt:'+t.reference+'" aria-label="View '+label(t).toLowerCase()+' receipt">'+Icon('CircleCheck')+'<span class="paid-copy"><strong>'+(t.kind==='send'?'Money sent':label(t)+' purchased')+'</strong><small>'+M.time(t.receipt.updatedAt||t.receipt.at)+' · View receipt</small></span><strong>'+amount(t)+'</strong>'+Icon('ChevronRight')+'</button>'+IB(M.repeatLabel(t),'repeat:'+t.id,'RotateCcw')+'</div>';
  if(t.status==='failed')return '<article class="event-card" data-queue-task="'+t.id+'"><span class="badge failed">Failed</span><h2>'+label(t)+'</h2><p>'+esc(t.receipt?.reason||'The purchase could not be completed.')+'</p><p class="small muted">No debit made.</p>'+Button('Receipt','receipt:'+t.receipt.reference,'quiet','ReceiptText')+IB('Try again','repeat:'+t.id,'RotateCcw')+'</article>';
  if(['skipped','cancelled'].includes(t.status))return `<div class="skip-event" data-queue-task="${t.id}">${Icon('X')}<div><strong>${label(t)} ${t.status}</strong><small>No debit made</small></div>${IB('Try again','repeat:'+t.id,'RotateCcw')}</div>`;
  return `<article class="event-card purchase-card" data-card="${t.id}"><div class="event-meta"><span>${transactionCaption(t)}</span><span class="badge ${t.status}">${status(t)}</span></div><h2>${M.CATALOG[t.kind]?.find(b=>b.id===t.bundle)?.name||label(t)}</h2>${t.status==='processing'?`<div class="payment-loading skeleton-block" role="status"><div class="skeleton-line short"></div><div class="skeleton-line"></div><div class="skeleton-line medium"></div><strong>Confirming your demo purchase…</strong><p>Keep chatting. We’ll update this purchase here.</p></div>${Button('View receipt',`receipt:${t.reference}`,'quiet','ReceiptText')}`:t.status==='uncertain'?`<p>The confirmation was interrupted. Check the status before making another payment.</p>${Button(checking===t.id?'Checking status…':'Check demo status',`check:${t.id}`,'neutral','RotateCcw',checking===t.id)}${Button('View receipt',`receipt:${t.reference}`,'quiet','ReceiptText')}`:`<div class="purchase-fields">${Fields(t)}</div>${scanMismatch(t)?'<div class="terms"><div><strong>Recipient name differs</strong><p>'+(t.withdrawName?'Your Kamso account name is '+esc(t.withdrawName):'The image says '+esc(t.scannedName))+'. The bank returned '+esc(t.accountName)+'.</p>'+Button('Dismiss','scan-dismiss:'+t.id,'quiet')+'</div></div>':''}${t.bundle?`<div class="terms">${Icon('Clock')}<p>${M.CATALOG[t.kind].find(b=>b.id===t.bundle)?.terms||''}</p></div>`:''}<div class="card-actions">${Button(checking===t.id?'Checking details…':t.kind==='request'?'Review request':'Review purchase',`review:${t.id}`,'neutral',checking===t.id?'LoaderCircle':'ArrowRight',!!checking||scanMismatch(t))}${Button(canSkip?'Skip':'Cancel',`${canSkip?'skip':'cancel'}:${t.id}`,'quiet')}</div>${actionErrors(t.errors,{Icon},t.id)}`}</article>${next&&!['paid','skipped'].includes(next.status)?`<p class="next-purchase">${Icon(next.kind==='data'?'Wifi':'Clock')}${label(next)} next · ${next.amount?'details prefilled':'needs details'}</p>`:''}`;
}
const WAITING=['draft','review','processing','uncertain'];
function focusTaskId(){const t=activePurchaseId?M.findTask(state,activePurchaseId):null;return t&&WAITING.includes(t.status)?t.id:M.activeTask(state)?.id;}
function QueuedPurchase(t){const pending=t.status==='processing';return `<div class="queued-card${pending?' processing':''}" data-queue-task="${t.id}"><span class="queued-mark" aria-hidden="true">${Icon(pending?'LoaderCircle':'Clock')}</span><span class="queued-copy"><strong>${label(t)}${t.amount?' · '+amount(t):''}</strong><small>${batchPosition(t)?batchPosition(t)+' · ':''}${pending?'Confirming purchase…':status(t)+(t.amount?'':' · details still needed')}</small></span><button class="queued-do" data-action="focus:${t.id}" aria-label="Continue ${label(t)} now">Do this instead</button></div>`;}
function purchaseMessage(m){const t=M.findTask(state,m.taskId);if(!t)return '';return WAITING.includes(t.status)&&t.id!==focusTaskId()?QueuedPurchase(t):Purchase(t);}
function Statement(m){const d=m.statement;return `<article class="event-card"><div class="event-meta"><span>Account information</span><span class="badge paid">Ready</span></div><div class="document-title">${Icon('ReceiptText')}<div><h2>Statement of account</h2><p class="small muted">${d.period}</p></div></div><dl>${Fact('Money In','₦'+M.money(d.in||0))}${Fact('Money Out','₦'+M.money(d.out||0))}${Fact('Closing balance','₦'+M.money(d.closing),true)}</dl><div class="card-actions">${Button('View statement',`pdf:${m.id}`,'neutral','ReceiptText')}${Button(statementShareFiles.get(m.id)?.file?'Share':statementShareFiles.get(m.id)?.error?'Retry PDF':'Preparing PDF…',`share:${m.id}`,'quiet','Share2',!statementShareFiles.get(m.id)?.file&&!statementShareFiles.get(m.id)?.error)}</div><p class="small muted">${d.rows.length} completed demo ${d.rows.length===1?'transaction':'transactions'}</p></article>`;}
function Queue(){const all=M.current(state).tasks;if(all.length<2)return '';const tasks=all.filter(t=>!t.dismissed&&!['paid','skipped','cancelled'].includes(t.status));if(!tasks.length)return '';return '<section class="queue-strip" aria-label="Purchase queue">'+'<div class="queue-items">'+tasks.map(t=>'<div class="queue-pill '+t.status+'"><button class="queue-open" data-action="queue:'+t.id+'"><strong>'+label(t)+'</strong><small>'+(t.amount?amount(t):'Amount needed')+'</small><span class="queue-status">'+status(t)+'</span></button><button class="queue-dismiss" data-action="dismiss:'+t.id+'" aria-label="Dismiss '+label(t)+' from the queue">'+Icon('X')+'</button></div>').join('')+'</div></section>';}
let chatSearchIndex=0;
function searchChat(query,step=0){const q=query.trim().toLowerCase(),rows=[...app.querySelectorAll('.thread [data-message-id],.active-purchase-stack .purchase-card,.active-purchase-stack .queued-card')];rows.forEach(r=>r.classList.remove('search-match','search-current'));const matches=q?rows.filter(r=>(r.textContent+' '+[...r.querySelectorAll('input')].map(i=>i.value).join(' ')).toLowerCase().includes(q)):[];chatSearchIndex=step?(chatSearchIndex+step+matches.length)%Math.max(matches.length,1):0;matches.forEach(r=>r.classList.add('search-match'));const selected=matches[chatSearchIndex];if(selected){selected.classList.add('search-current');revealInThread(selected);}const count=app.querySelector('#chat-search-count');if(count)count.textContent=matches.length?(chatSearchIndex+1)+' of '+matches.length:q?'No results':'';}
const delayedChatCards=new Set();
function waitsForChatRecipient(task){
  return task?.status==='draft'&&['airtime','data','voice','request'].includes(task.kind)&&(!task.forWho||task.forWho==='other'&&!task.phone);
}
function stageChatCard(id){
  const task=M.findTask(state,id);
  if(!task||waitsForChatRecipient(task)||delayedChatCards.has(id))return;
  const chat=state.current,account=previewAccount;
  delayedChatCards.add(id);
  later(()=>{
    if(!delayedChatCards.delete(id))return;
    if(unlocked&&view==='chat'&&state.current===chat&&previewAccount===account){
      render({scroll:false});scrollToCard(id);
    }
  },1800);
}
function chatRecipientActions(message){
  if(message?.role!=='assistant'||!message.taskId)return '';
  const task=M.findTask(state,message.taskId);
  if(!waitsForChatRecipient(task)||focusTaskId()!==task.id||
     M.current(state).messages.findLast(m=>m.role==='assistant'&&m.taskId===task.id&&m.text)?.id!==message.id)return '';
  const actions=task.forWho==='other'?
    Button('Choose from beneficiaries','chat-beneficiaries:'+task.id,'quiet')+Button('Choose phone contact','chat-phone-contact:'+task.id,'quiet'):
    Button('Choose who it’s for','choose:'+task.id+':forWho','quiet');
  return '<div class="period-choices">'+actions+'</div>';
}
function ChatHeader(){const task=M.activeTask(state),queue=Queue();return '<div class="conversation-header">'+Header({balance:true,notifications:false})+(queue|| (task?'<button class="pending-strip" data-action="resume">'+Icon('Clock')+'<span>'+label(task)+' · '+status(task)+'</span>'+Icon('ArrowRight')+'</button>':''))+'</div>';}
function chatBalanceValue(m){
 if(m.kind==='balance-summary')return Number.isFinite(m.balanceKobo)?m.balanceKobo:null;
 const legacy=m.role==='assistant'&&m.kind==='text'&&m.text?.match(/^Your demo balance is ₦([\d,]+(?:\.\d{1,2})?)\./);
 return legacy?Math.round(Number(legacy[1].replaceAll(',',''))*100):null;
}
function chatPaymentReply(m){
 const balance=chatBalanceValue(m);
 if(balance!==null)return '<div class="bubble"><p>Demo balance</p><strong class="chat-reply-balance">'+(hidden?'••••••':'₦'+M.money(balance))+'</strong><p>Only confirmed demo purchases are deducted.</p></div>';
 if(m.kind==='payment-cancelled')return '<div class="bubble"><strong class="chat-cancel-label">Payment cancelled</strong><p>Your wallet was not charged.</p></div>';
 if(m.kind==='funding-help')return '<div class="bubble"><p>Use these sample receiving details to preview wallet funding.</p>'+fundAccountCard()+'</div>';
 const record=m.reference&&M.findRecord(state,m.reference);
 if(!record)return '<div class="bubble"><p>'+esc(m.text)+'</p></div>';
 const statusLabel={paid:'Successful',failed:'Failed',processing:'Processing',uncertain:'Status uncertain'}[record.status]||'Pending';
 const task=M.findTask(state,record.id);
 return '<div class="bubble"><p>'+esc(m.text)+'</p><div class="order-card"><strong>'+esc(record.name)+'</strong><dl>'+Fact('Amount','₦'+M.money(record.total))+Fact('Status',statusLabel)+Fact('Reference',record.reference)+'</dl><div class="period-choices">'+(task?.status==='uncertain'?Button('Check status','check:'+task.id,'quiet'):'')+Button('View receipt','receipt:'+record.reference,'quiet')+'</div></div></div>';
}
function fundAccountCard(sample=scenarioMode){
 const number=sample?M.RULES.phone:profile.phone,name=sample?'Sample account':profile.name;
 return '<section class="fund-account-card"><div class="fund-account-heading">'+walletMark()+'<span><strong>Kamso Wallet</strong><small>NGN · Nigeria</small></span></div><div class="fund-account-details"><span><small>'+esc(name)+' · Demo receiving number</small><strong>'+esc(number)+'</strong></span>'+IB('Copy receiving number','copy-account','Copy')+IB('Share wallet details','share-account','Share2')+'</div></section>';
}
function Chat(){const waiting=M.current(state).tasks.filter(t=>WAITING.includes(t.status)),unfinished=waiting.filter(task=>!waitsForChatRecipient(task)&&!delayedChatCards.has(task.id)),selected=unfinished.find(task=>task.id===focusTaskId())?.id||unfinished[0]?.id;return `<section class="thread" data-chat-id="${state.current}" aria-label="Conversation">${M.current(state).messages.filter((m,i,all)=>m.kind!=='purchase'||(!waiting.some(t=>t.id===m.taskId)&&all.slice(i+1).every(x=>x.taskId!==m.taskId))).map(m=>`<div data-message-id="${m.id}" class="message ${m.role} ${seenMessages.has(m.id)?'':'entering'} ${m.role==='assistant'&&m.id===M.current(state).messages.filter(item=>item.role==='assistant').at(-1)?.id?'latest':''}"><div class="sender"><time datetime="${m.at}">${M.time(m.at)}</time>${m.role==='user'?'<strong>You</strong>':''}</div>${m.kind==='clarification'?'<div class="bubble"><p>'+esc(m.text)+'</p><div class="period-choices">'+(m.options||[]).map(o=>Button(o,'prompt:'+o,'quiet')).join('')+'</div></div>':m.kind==='pending-actions'?pendingShortcuts(m):m.kind==='purchase'?purchaseMessage(m):m.kind==='statement'?Statement(m):m.kind==='buyer-purchases'?chatBuyerPurchases(m):m.kind==='commerce-summary'?chatCommerceSummary(m):['order-picker','order-card-summary','request-created','saved-recipients','earnings-withdraw','setup-checklist'].includes(m.kind)?chatFlowReply(m):(['funding-help','balance-summary','payment-cancelled','transaction-status'].includes(m.kind)||chatBalanceValue(m)!==null)?chatPaymentReply(m):m.kind==='image'?`<div class="bubble photo"><img src="${m.src}" alt="${esc(m.text)}" loading="lazy"></div>`:`<div class="bubble"><p>${esc(M.chatMessageText(M.current(state),m))}</p>${chatRecipientActions(m)}${m.kind==='period'&&M.current(state).waiting==='period'&&m.id===M.current(state).messages.filter(item=>item.kind==='period').at(-1)?.id?`<div class="period-choices">${Button('This month','prompt:This month','quiet')}${Button('Today','prompt:Today','quiet')}${Button('Select range','range','quiet')}</div>`:''}</div>`}${['text','clarification','period','payment-cancelled','transaction-status','funding-help','commerce-summary','buyer-purchases','smart-earn-report'].includes(m.kind)&&chatBalanceValue(m)===null&&m.text?'<button class="copy-message" data-action="copy:'+m.id+'">'+Icon('Copy')+'Copy</button>':''}</div>`).join('')}${unfinished.length?`<section class="active-purchase-stack" aria-label="Active transactions"><div class="active-stack-heading"><strong>Active transactions</strong><span>${unfinished.length} waiting</span></div>${[...unfinished.filter(t=>t.id===selected),...unfinished.filter(t=>t.id!==selected)].map(t=>t.id===selected?Purchase(t):QueuedPurchase(t)).join('')}</section>`:''}${typing||waiting.some(task=>delayedChatCards.has(task.id))?`<div class="message assistant typing" id="typing-label" role="status"><div class="reply-skeleton"><div class="skeleton-line"></div><div class="skeleton-line medium"></div><span class="sr-only">Kamso is responding</span></div></div>`:''}</section>`;}
function greeting(){const h=Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hour12:false,timeZone:'Africa/Lagos'}).format(new Date()));return h<12?'Good morning':h<17?'Good afternoon':'Good evening';}
const WALLET_SHORTCUTS=[['Invest','TrendingUp'],['Save','ShieldCheck'],['Buy goods','ShoppingBag'],['Loans','Landmark'],['Invoices','FileText'],['Sell','Smartphone'],['Statement','ReceiptText'],['Support','CircleHelp']];
function txRow(t,detailed=false,variant='page'){return activityRow({action:'receipt:'+t.reference,title:t.name,subtitle:detailed?(t.kind==='send'&&t.accountName?t.accountName:t.recipient)+(t.provider?' · '+t.provider:''):'',meta:'<time>'+M.time(t.at)+'</time><span class="tx-status '+t.status+'">'+(t.status==='paid'?'Success':t.status==='failed'?'Failed':t.status==='uncertain'?'Status uncertain':'Processing')+'</span>',leading:'<span class="transaction-icon '+t.status+'">'+Icon(t.status==='paid'?(t.direction==='in'?'ArrowDownLeft':'ArrowUpRight'):t.status==='failed'?'CircleAlert':'Clock')+'</span>',trailing:'<strong class="tx-amount">'+(t.status==='paid'?(t.direction==='in'?'+':'−'):'')+'₦'+M.money(t.total)+'</strong>',variant});}

function creditsTile(){const balance=earn.creditBalance();return balance===null?'':'<div class="wallet-credit-pill">'+Icon('Coins')+'<span>'+balance+' '+(balance===1?'credit':'credits')+' available</span>'+IB('About Smart Earn credits','earn-credits','Info')+'</div>';}
function walletPrompts(){
  const email=emailVerificationPending()?'<button class="earn-banner email-verification-banner" data-action="preview-email"><span class="earn-banner-mark">'+Icon('Mail')+'</span><span><strong>'+(previewAccount.email?'Verify your email':'Add your email')+'</strong><small>Use it to sign in</small></span>'+Icon('ChevronRight')+'</button>':'';
  return hasEarnAccess(access.role)?email+'<div data-wallet-earn>'+earnBanner(earnInfo(),Icon)+'</div>':
    '<div class="wallet-prompt-rail" aria-label="Account actions">'+email+'<div data-wallet-earn>'+earnBanner(earnInfo(),Icon)+'</div></div>';
}
function Wallet(){const paid=state.transactions.filter(t=>t.status==='paid'),spent=paid.reduce((sum,t)=>sum+t.total,0),received=paid.filter(t=>t.direction==='in').reduce((sum,t)=>sum+t.total,0),today=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}),recent=state.transactions.slice(-5).reverse();return '<section class="wallet-view wallet-redesign">'

+'<section class="wallet-hero" aria-labelledby="wallet-balance-title"><h2 id="wallet-balance-title">Wallet balance</h2>'+BalanceControl(false,false,true)+creditsTile()+'</section>'
+walletActions({Icon,earnContent:walletPrompts()})
+'<section class="wallet-section"><div class="wallet-section-head"><h2>Explore</h2></div>'+exploreGrid({Icon})+'</section>'
+'<section class="wallet-section"><div class="wallet-section-head"><h2>Transactions</h2><button class="section-link" data-action="transactions">View all'+Icon('ChevronRight')+'</button></div>'+(recent.length?'<div class="wallet-tx-list">'+recent.map(t=>txRow(t,true)).join('')+'</div>':emptyState({icon:'ReceiptText',title:'No transactions yet',detail:'Submitted payments appear here, including pending and failed attempts.'},{Icon}))+'</section>'
+'</section>';}
function Refresh(){return refreshing?'<div class="refresh-status" role="status">'+Icon('LoaderCircle')+'Refreshing your transactions…</div>':'';}
function refresh(){if(refreshing)return;refreshing=true;render({scroll:false});later(()=>{refreshing=false;render({scroll:false});announce('Demo transactions refreshed. No payment was repeated.');},650);}
let navigationFlow=null;
function handleRenderedFlow(previousTabs){
  moveTabIndicator(app,previousTabs);
  let key=[view],selector,label='Loading content';
  if(view==='orders'){
    key.push(selectedOrder||JSON.stringify(orderFilters));
    selector=selectedOrder?'.order-detail-scroll, .commerce-item-scroll':'#commerce-results';
    label=selectedOrder?'Loading order details':'Updating orders';
  }else if(view==='shop'||view==='catalogue'){
    const vendorTab=isVendorShop()?vendorShopTab:'';
    key.push(earnStage,shopTab,shopItem,campaignDetailId,vendorTab,shopFilters[view],productKinds[view],catalogueProfitOnly);
    if(vendorTab&&vendorDates['vendor-'+vendorTab])key.push(JSON.stringify(vendorDates['vendor-'+vendorTab]));
    selector=campaignDetailId||shopItem?'.commerce-item-scroll':vendorTab?'#commerce-results':shopTab==='smart'&&view==='shop'?'.shop-campaign':'#commerce-results, .commerce-page > .system-empty';
    label=vendorTab==='inventory'?'Loading listings':'Updating shop';
  }else if(view==='analytics'){
    key.push(JSON.stringify(analyticsFilters));selector='.sales-analytics-results';label='Updating sales';
  }else if(view==='transactions'){
    key.push(JSON.stringify(txFilters));selector='#transaction-results';label='Updating transactions';
  }else if(view==='service'){
    key.push(serviceId);selector='.service-tab-content, .service-body';label='Loading service options';
  }else if(view==='profile'){
    key.push(profileTab,vendorStage);selector='.profile-page';label='Loading profile';
  }else if(view==='chat'){
    key.push(state.current);selector='.thread';label='Loading conversation';
  }else if(view==='wallet'){
    selector='.wallet-view > .wallet-section';label='Loading wallet';
  }
  const route=JSON.stringify(key),now=performance.now();
  const target=selector?app.querySelector(selector):null;
  const previous=navigationFlow;
  const changed=previous?.route!==route;
  const active=target&&!sheet&&!target.querySelector('.order-skeleton, .pending-summary, .pending-catalogue, [aria-busy=true]');
  const deadline=changed&&active&&previous?now+previewDelay:previous?.route===route?previous.deadline:0;
  navigationFlow={route,deadline,target};
  if(active&&deadline>now&&(changed||previous.target!==target))showLoading(target,label,{duration:deadline-now});
}
function render({scroll=true}={}){const previousTabs=tabPositions(app);if(unlocked&&view==='home')void refreshHomeCommerce();if(!unlocked){hideWalletGestureHint();walletDockPresent=false;clearInterval(walletGestureRepeat);navigationFlow=null;overlay.innerHTML='';app.inert=false;if(!signInUI)signInUI=signIn(app,{Icon,onUnlock:account=>{if(account){previewAccount=account;profile=P.restoreProfile(stored(P.PROFILE_STORE),previewAccount);access=restoreEnrollment(stored(accountEnrollmentKey()));setupRole=access.role;}unlocked=true;try{sessionStorage.setItem('kamso-demo-unlocked','yes');}catch{}signInUI?.dispose();signInUI=null;render();beginEntryFollowUp();app.classList.add('dashboard-arrival');later(()=>app.classList.remove('dashboard-arrival'),1100);}});return;}const scrollers=[...app.querySelectorAll('.queue-items,.suggestions,.resume-carousel,.wallet-view,.screen.home,.activity-body,.profile-page,.service-body,.commerce-page')].map(el=>({selector:'.'+['queue-items','suggestions','resume-carousel','wallet-view','home','activity-body','profile-page','service-body','commerce-page'].find(c=>el.classList.contains(c)),left:el.scrollLeft,top:el.scrollTop}));const previousThread=app.querySelector('.thread'),old=previousThread?.dataset.chatId===state.current?previousThread.scrollTop:undefined;document.documentElement.dataset.theme=theme;app.dataset.view=view;const walletPage=walletViews.includes(view)||['catalogue','analytics'].includes(view);const walletDetail=Boolean(tierReview)||['catalogue','analytics'].includes(view)||(view==='shop'&&Boolean(shopItem||campaignDetailId||customerId&&shopTab==='customers'||vendorDeliveryOpen||(earnStage&&!isVendorShop())))||(view==='orders'&&Boolean(selectedOrder));app.toggleAttribute('data-wallet-detail',walletDetail);app.innerHTML=`${['profile','transactions','service','shop','catalogue','orders','analytics'].includes(view)?'':(view==='chat'?ChatHeader():Header())}${Refresh()}<div class="screen ${view}">${tierReview?tierReviewPage():view==='home'?Home():view==='wallet'?Wallet():['shop','catalogue','orders'].includes(view)?(view!=='orders'?shopWorkspace():orderWorkspace()):view==='analytics'?earn.analyticsPage(earnStats,analyticsFilters):view==='transactions'?historyScreen(state.transactions,txFilters,txLimit,historyUI()):view==='profile'?(profileTab==='vendor'?vendorPage(vendor,vendorStage,vendorErrors,{Icon,IB,Button,fromEarn:earnProfileReturn,earned:hasEarnAccess('vendor'),verifiedName:profile.name,previewBack:vendorListingFromEarn?'vendor-preview-back':'vendor-workspace'}):profilePage(profile,profileTab,theme,{Icon,IB,Button},vendorEntry(vendor))):view==='service'?servicePage(serviceId,serviceDraft,serviceErrors,{Icon,IB,Button,records:state.transactions,saved:savedBeneficiaries,recipientTab,recipientQuery,serviceReturn,balanceControl:BalanceControl(true,true)}):Chat()}</div>${walletPage?(walletDetail?'':walletDock(view,Icon,walletGestureHint)):['profile','service'].includes(view)?'':Composer()}`;syncVoice();mountStage(app);handleRenderedFlow(previousTabs);const thread=app.querySelector('.thread');if(thread){thread.scrollTop=old??thread.scrollHeight;if(scroll&&old!==undefined)easeScroll(thread,thread.scrollHeight);}if(!scroll)for(const pos of scrollers){const el=app.querySelector(pos.selector);if(el){el.scrollLeft=pos.left;el.scrollTop=pos.top;}}renderOverlay();wireWallet();wireRefresh();syncScrollers();syncHeader(thread?.scrollTop||app.querySelector('.screen')?.scrollTop||0);syncComposerState();animateBalance();warmStatementShares();M.current(state).messages.forEach(m=>seenMessages.add(m.id));}
function paintBalance(value){if(hidden)return;const [whole,dec]=M.money(value).split('.');app.querySelectorAll('.mini-balance .whole').forEach(el=>el.textContent=whole);app.querySelectorAll('.mini-balance .dec').forEach(el=>{el.textContent=dec?'.'+dec:'';el.hidden=!dec;});app.querySelectorAll('[data-balance-text]').forEach(el=>el.textContent=M.money(value));}
function animateBalance(){cancelAnimationFrame(balanceFrame);const start=displayedBalance,end=state.balance,duration=balanceDurationNext;balanceDurationNext=200;if(hidden||start===end||matchMedia('(prefers-reduced-motion: reduce)').matches){displayedBalance=end;paintBalance(end);return;}paintBalance(start);const began=performance.now();function frame(now){const t=Math.min(1,(now-began)/duration);displayedBalance=Math.round(start+(end-start)*(1-Math.pow(1-t,3)));paintBalance(displayedBalance);if(t<1)balanceFrame=requestAnimationFrame(frame);else displayedBalance=end;}balanceFrame=requestAnimationFrame(frame);}

function syncScrollers(){app.querySelectorAll('.queue-items,.suggestions').forEach(row=>{row.classList.toggle('overflowing',row.scrollWidth>row.clientWidth+2);row.classList.toggle('at-end',row.scrollLeft+row.clientWidth>=row.scrollWidth-2);});}
function syncHeader(){
  const primaryScroller=app.querySelector('.thread,.wallet-view,.screen.home');
  app.querySelector('.header')?.classList.toggle('scrolled',(primaryScroller?.scrollTop||0)>4);
  for(const header of app.querySelectorAll('.page-header')){
    const layout=header.closest('.service-page,.profile-layout,.transactions-page,.commerce-page');
    const scroller=layout?.querySelector('.service-body,.profile-page,.activity-body,.commerce-item-scroll,.order-detail-scroll')||layout||app.querySelector('.wallet-view');
    const scrolled=(scroller?.scrollTop||0)>3;
    header.classList.toggle('is-scrolled',scrolled);
    header.closest('.earn-page-top')?.classList.toggle('is-scrolled',scrolled);
  }
}

function composerExpanded(){const area=app.querySelector('.compose-area');return !!area&&(!!String(draft||'').trim()||!!attachment||typing||voiceState.active||document.activeElement?.id==='message');}
function syncComposerState(){const area=app.querySelector('.compose-area');if(!area)return;area.classList.toggle('is-rest',!composerExpanded());}
function refreshChatSuggestions(){if(view!=='chat')return;const suggestions=app.querySelector('.suggestions');if(suggestions){const left=suggestions.scrollLeft,holder=document.createElement('template');holder.innerHTML=Composer();const updated=holder.content.querySelector('.suggestions');if(updated){suggestions.replaceChildren(...updated.childNodes);suggestions.scrollLeft=left;}}}
function patchPurchase(id){const task=M.findTask(state,id);if(!task)return;const thread=app.querySelector('.thread'),top=thread?.scrollTop;const template=document.createElement('template');template.innerHTML=Purchase(task);const card=app.querySelector('[data-card="'+id+'"]');if(card){const updated=template.content.querySelector('[data-card]');if(updated){card.className=updated.className;card.replaceChildren(...updated.childNodes);}}else{const choice=[...app.querySelectorAll('[data-action]')].find(el=>el.dataset.action.startsWith('recipient:'+id+':')),bubble=choice?.closest('.bubble');if(bubble)bubble.replaceWith(template.content);}
 const queue=app.querySelector('[data-action="queue:'+id+'"]');if(queue){const small=queue.querySelector('small'),statusLabel=queue.querySelector('.queue-status');if(small)small.textContent=task.amount?amount(task):'Amount needed';if(statusLabel)statusLabel.textContent=status(task);}
 const pending=app.querySelector('.pending-strip span');if(pending&&M.activeTask(state)?.id===id)pending.textContent=label(task)+' · '+status(task);
 refreshChatSuggestions();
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
let welcomeCreditRequest=null;
function ensureWelcomeCredits(){
  if(!welcomeCreditRequest)welcomeCreditRequest=earn.grantWelcome().finally(()=>{welcomeCreditRequest=null;});
  return welcomeCreditRequest.catch(error=>{if(sheet?.kind==='welcome-tour'||sheet?.kind==='earn-credits')throw error;});
}
function grantWelcome(control){
  const stopLoading=startButtonLoading(control);
  const active=sheet;
  const feedback=(reward,text)=>{
    if(sheet!==active||active.step!=='welcome')return;
    active.reward=reward;
    const notice=overlay.querySelector('[data-tour-credit]');
    const retry=overlay.querySelector('[data-action="welcome-claim"]');
    if(notice)notice.textContent=text;
    if(retry)retry.hidden=reward!=='failed';
    else if(reward==='failed')overlay.querySelector('.sheet-footer')?.insertAdjacentHTML('afterbegin',Button('Claim credits','welcome-claim','quiet'));
  };
  feedback('loading','Setting up your welcome credits…');
  void ensureWelcomeCredits().then(()=>feedback('ready','Your 5 welcome credits are ready. Use them toward a Smart Earn campaign fee.'),()=>feedback('failed','Your welcome credits are available to claim.')).finally(stopLoading);
}
const welcomeTourKey=()=>previewAccount?.phone?TOUR_KEY+':'+previewAccount.phone:TOUR_KEY;
function beginEntryFollowUp(){
  if(previewAccount&&!profile.usernamePromptDone){open('signup-username');return;}
  if(!stored(welcomeTourKey()))beginWelcome();
  else void ensureWelcomeCredits();
}
function finishPreviewEmail(){
  try{
    const verified=verifyPreviewEmail(sheet?.email||previewAccount?.email);
    if(!verified)throw Error('Could not save verification.');
    previewAccount=verified;
    updateProfile({}, {refresh:false});render({scroll:false});open('preview-email-complete');
  }catch{
    const status=overlay.querySelector('#verification-code-error');
    if(status)status.textContent='Could not save verification. Try again.';
  }
}
function finishSignupUsername(username){
  const patch={username:username||'Newcomer',usernamePromptDone:true};
  close(()=>{updateProfile(patch,{refresh:false});render({scroll:false});if(!stored(welcomeTourKey()))beginWelcome();});
}
function loadTourBody(){if(!matchMedia('(prefers-reduced-motion: reduce)').matches)showLoading(overlay.querySelector('.sheet-body'),'Loading welcome tour',{duration:350,controls:true});}
let tourMicSession=null;
function stopTourMic(){
  const session=tourMicSession;
  tourMicSession=null;
  if(!session)return;
  clearTimeout(session.timeout);
  session.adapter.stop();
}
const tourMicrophone=conversation({
  onChange({phase,detail}){
    const session=tourMicSession;
    if(!session||sheet!==session.sheet)return;
    const mic=sheet.mic;
    if(phase==='connecting'||phase==='listening'){
      mic.phase=phase;
      mic.status=phase==='connecting'?'Opening your microphone…':'Listening. Say the phrase above.';
      const status=overlay.querySelector('[data-mic-status]');
      if(status)status.textContent=mic.status;
      if(phase==='listening'&&detail&&!detail.startsWith('Listening.')){
        mic.transcript=detail;
        const transcript=overlay.querySelector('[data-mic-transcript]');
        if(transcript)transcript.textContent='Hearing “'+detail+'”';
      }
    }else if(['error','paused','unavailable'].includes(phase)){
      stopTourMic();
      Object.assign(mic,{phase:'error',status:detail});
      renderOverlay({animate:false});
    }
  },
  onText(_normalised,transcript){
    const session=tourMicSession;
    if(!session||sheet!==session.sheet)return;
    stopTourMic();
    const mic=sheet.mic,matched=micPhraseMatches(micPhrases[mic.index],transcript);
    if(matched)mic.index++;
    Object.assign(mic,{transcript,phase:matched?'matched':'error',status:matched?'Phrase recognised.':'That sounded different. Try the phrase again.'});
    renderOverlay({animate:false});
  }
});
function startTourMic(){
  if(tourMicSession)return;
  const mic=sheet.mic??={index:0};
  if(mic.index>=micPhrases.length)return;
  Object.assign(mic,{phase:'connecting',status:'Opening your microphone…',transcript:''});
  renderOverlay({animate:false});
  tourMicSession={sheet,adapter:tourMicrophone,timeout:setTimeout(()=>{
    if(tourMicSession?.sheet!==sheet)return;
    stopTourMic();
    Object.assign(mic,{phase:'error',status:'No clear phrase was heard. Try again or skip.'});
    renderOverlay({animate:false});
  },15000)};
  tourMicrophone.start('mic-test');
}
function finishTourMic(){
  stopTourMic();
  const tour={...sheet,step:'finish',mic:undefined};
  if(previewAccount?.signInMethod==='passcode'&&deviceAuthAvailable())open('device-auth',undefined,{onboarding:true,returnTour:tour});
  else{sheet=tour;renderOverlay();}
}
function beginWelcome(){
  sheet={kind:'welcome-tour',step:'welcome',reward:'loading'};renderOverlay();loadTourBody();grantWelcome();
}
const completion=(title,detail,actions)=>({inlineTitle:true,body:'<div class="success-state kamso-completion"><div class="success-badge">'+Icon('Check')+'</div>'+'<h2 id="sheet-title">'+title+'</h2><p>'+detail+'</p></div>',actions});
function openTierReview(id){
  if(!P.TIERS.some(item=>item.id===id))return;
  tierReview={id,sample:false,phase:'ready',completed:completedTierChecks.get(id)||new Set()};
  render();
}
function tierReviewPage(){
  const tier=P.TIERS.find(item=>item.id===tierReview.id);
  const locked=tier.id>profile.tier+1;
  const nextCheck=tier.checks.find(item=>!tierReview.completed.has(item)&&!tierEvidenceDraft.has(item));
  const ready=!nextCheck;
  return '<section class="commerce-page commerce-item-page verification-page">'+pageHeader({title:'Verification requirements',back:'tier-review-back',className:'commerce-heading'},{IB})+
    '<div class="commerce-item-scroll"><h2>Tier '+tier.id+' · '+esc(tier.name)+'</h2><p>'+esc(tier.summary)+'</p><section class="order-card verification-checks">'+evidenceRows(tier.checks,tierEvidenceDraft,'tier',{Icon,escape:esc,state:locked?'locked':tier.id<=profile.tier?'approved':tierReview.phase==='checking'?'pending':'',completed:tierReview.completed,correction:tierReview.correction})+'</section>'+
    (!locked&&tier.id>profile.tier&&tierReview.phase!=='checking'?'<p>Next: '+esc(nextCheck||'submit verification')+'</p>':'')+
    (locked?'<p>Complete the previous tier first.</p></div>':tier.id<=profile.tier?'</div>':'<label class="profile-sample-choice"><input id="tier-sample" type="checkbox" '+(tierReview.sample?'checked':'')+(tierReview.phase==='checking'?' disabled':'')+'> Use fictional details and sample files</label>'+(!locked&&tierReview.phase==='ready'?'<label class="form-field">Sandbox review outcome<select id="tier-review-outcome"><option value="">Pass all checks</option>'+tier.checks.filter(item=>!tierReview.completed.has(item)).map(item=>'<option value="'+esc(item)+'">Request correction: '+esc(item)+'</option>').join('')+'</select></label>':'')+'</div><footer class="floating-action-bar">'+
    Button(tierReview.phase==='checking'?'Checking…':'Submit verification','profile-run-verification','primary','ShieldCheck',!ready||!tierReview.sample||tierReview.phase==='checking')+'</footer>')+'</section>';
}
let scanStream=null;
function stopScanCamera(){
  scanStream?.getTracks().forEach(track=>track.stop());
  scanStream=null;
}
function applyScannedTransfer(fields={}){
  stopScanCamera();
  const active=M.current(state).tasks.findLast(task=>task.kind==='send'&&['draft','review'].includes(task.status));
  if(!active){
    state=M.sendUser(state,'Scan to pay');
    state=M.reply(state,'Send money');
  }
  const task=active||M.current(state).tasks.at(-1);
  if(!task||task.kind!=='send'){sheet=null;render();return;}
  const patch={};
  for(const key of ['bank','accountNumber','scannedName'])if(fields[key])patch[key]=fields[key];
  state=M.updateTask(state,task.id,patch);
  if(patch.bank&&patch.accountNumber)state=M.verifyAccount(state,task.id);
  view='chat';sheet=null;save();render();scrollToCard(task.id);
}
function startScanCamera(){
  open('scan-pay');
  const active=sheet;
  void (async()=>{
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});
      const video=overlay.querySelector('#scan-pay-video');
      if(sheet!==active||!video){stream.getTracks().forEach(track=>track.stop());return;}
      scanStream=stream;video.srcObject=stream;
      await video.play();
      if(sheet!==active)return;
      overlay.querySelector('[data-action="scan-capture"]').disabled=false;
      overlay.querySelector('#scan-pay-status').textContent='Position the bank details inside the camera frame.';
    }catch{
      if(sheet!==active)return;
      stopScanCamera();
      overlay.querySelector('#scan-pay-status').textContent='Camera unavailable. You can still enter the account details manually.';
    }
  })();
}
async function captureScan(button){
  const active=sheet,video=overlay.querySelector('#scan-pay-video');
  if(active?.kind!=='scan-pay'||!video?.videoWidth)return;
  button.disabled=true;
  const canvas=document.createElement('canvas');canvas.width=video.videoWidth;canvas.height=video.videoHeight;
  canvas.getContext('2d').drawImage(video,0,0);
  stopScanCamera();
  if(typeof window.TextDetector!=='function'){
    overlay.querySelector('#scan-pay-status').textContent='This browser cannot read text from photos. Check the captured image and enter the details manually.';
    video.replaceWith(canvas);return;
  }
  try{
    const results=await new window.TextDetector().detect(canvas);
    if(sheet!==active)return;
    const fields=scannedTransfer(results.map(result=>result.rawValue).join('\n'),M.BANKS);
    if(fields.accountNumber||fields.bank){applyScannedTransfer(fields);return;}
    overlay.querySelector('#scan-pay-status').textContent='No single account was recognised. Check the image or enter the details manually.';
  }catch{
    if(sheet!==active)return;
    overlay.querySelector('#scan-pay-status').textContent='The image could not be read. Enter the details manually.';
  }
  video.replaceWith(canvas);
}
const phoneContactStorageKey=()=>previewAccount?.phone?'kamso-selected-contacts:'+previewAccount.phone:null;
function phoneBeneficiaries(){
  const recent=recipientOptions(state.transactions,'phone','recent');
  if(scenarioMode){
    const names=['Wonder','Kemi Yusuf','Chidi Obi','Fatima Musa','Lara Ade','Bisi James','Ada Nwosu','Ife Bello','Uche Okoro','Mary Ayo','John Ojo','Hauwa Sani','Efe Udo','Bola James','Tola Umeh','Nike Ade','Ola John','Emi Musa','Dele Bello','Nneka Obi','Amaka Kalu'];
    return [...demoContacts,...names.map((name,index)=>({name,number:'08060001'+String(index).padStart(3,'0')}))];
  }
  let selected=[];
  const key=phoneContactStorageKey();
  try{if(key)selected=JSON.parse(stored(key)||'[]');}catch{}
  return [...new Map([...recent,...(Array.isArray(selected)?selected:[])].filter(row=>row?.number).map(row=>[row.number,row])).values()];
}
function selectChatPhone(id,contact,saveContact=false){
  const task=M.findTask(state,id);
  if(!task||!['draft','review'].includes(task.status))return;
  const raw=String(contact.number||'').replace(/[^\d+]/g,'');
  const number=raw.replace(/^\+?234/,'0');
  if(!/^0[789][01]\d{8}$/.test(number)){announce('Choose a Nigerian mobile number or enter it manually.');return;}
  const name=String(contact.name||number).trim().slice(0,80);
  const key=phoneContactStorageKey();
  if(saveContact&&key&&!scenarioMode){
    let existing=[];
    try{existing=JSON.parse(stored(key)||'[]');}catch{}
    try{localStorage.setItem(key,JSON.stringify([...(Array.isArray(existing)?existing:[]).filter(row=>row.number!==number),{name,number}]));}catch{}
  }
  if(task.kind!=='request')state=M.sendUser(state,'Use '+name);
  state=M.updateTask(state,id,{phone:number,recipientName:name,...(contact.provider?{provider:contact.provider}:{})});
  if(task.kind!=='request')state=M.replyNote(state,'Recipient selected. '+(task.kind!=='request'&&!contact.provider&&!task.provider?'Which network should I use?':task.amount?'Check the amount and details below.':'How much would you like to use?'));
  activePurchaseId=id;stageChatCard(id);sheet=null;save();render();scrollToCard(id);
}
async function chooseDevicePhone(id){
  const picker=navigator.contacts;
  if(!picker||typeof picker.select!=='function'){
    open('chat-contact-unavailable',id);return;
  }
  const task=M.findTask(state,id),chatId=state.current;
  try{
    const choice=(await picker.select(['name','tel'],{multiple:false}))[0];
    if(!choice||!unlocked||state.current!==chatId||M.findTask(state,id)?.status!==task?.status)return;
    const numbers=[...new Set(choice.tel||[])];
    const contacts=numbers.map(number=>({name:choice.name?.[0]||number,number}));
    if(contacts.length===1)applyChatBeneficiary(id,contacts[0],true);
    else if(contacts.length>1)open('chat-beneficiaries',id,{contacts,phoneBook:true,fromDevice:true});
  }catch{if(unlocked&&state.current===chatId)open('chat-contact-unavailable',id);}
}
function chatBeneficiaryResults(){
  const query=(sheet.query||'').trim().toLowerCase();
  const terms=query.split(/\s+/);
  const entries=sheet.contacts.map((row,id)=>({row,id})).filter(({row})=>terms.every(term=>[row.name,row.number,row.account,row.bank].some(value=>String(value||'').toLowerCase().includes(term))));
  const first=sheet.offset||0,last=Math.min(first+10,entries.length);
  const rows=entries.slice(first,last).map(({row,id})=>'<button type="button" class="update-row" data-action="chat-beneficiary-pick:'+id+'">'+Icon(row.account?'Landmark':'User')+'<span>'+esc(row.name||row.number||row.account)+'<small>'+esc([row.number||row.account,row.bank].filter(Boolean).join(' · '))+'</small></span>'+Icon('ChevronRight')+'</button>').join('');
  return (entries.length?'<p role="status">Showing '+(first+1)+' to '+last+' of '+entries.length+'</p>'+rows:'<p role="status">'+(query?'No matching contacts or beneficiaries.':'No saved entries yet. You can enter the details in chat.')+'</p>')+
    '<div class="period-choices">'+(first?Button('Previous 10','chat-beneficiary-page:'+(first-10),'quiet'):'')+(last<entries.length?Button('Next 10','chat-beneficiary-page:'+last,'quiet'):'')+'</div>';
}
function chatBeneficiarySheet(){
  const title=sheet.phoneBook?(sheet.contacts.length>1?'Choose a phone contact':'Choose a mobile number'):'Choose from beneficiaries';
  return {title,body:'<label class="activity-search">'+Icon('Search')+'<input id="chat-beneficiary-search" type="search" placeholder="Search all '+(sheet.phoneBook?'contacts':'beneficiaries')+'" aria-label="Search '+(sheet.phoneBook?'contacts':'beneficiaries')+'" value="'+esc(sheet.query||'')+'"></label><div id="chat-beneficiary-results">'+chatBeneficiaryResults()+'</div>',
    actions:sheet.phoneBook&&!scenarioMode&&!sheet.viewOnly?Button('Open device contacts','chat-device-contacts:'+sheet.id,'quiet'):''};
}
function sendBeneficiaries(){
  if(!scenarioMode)return savedBeneficiaries;
  const names=phoneBeneficiaries();
  return names.map((row,index)=>({name:row.name,bank:M.BANKS[index%M.BANKS.length],account:index===0?'1234567890':String(1234567890+index)}));
}
function applyChatBeneficiary(id,row,saveContact){
  const task=M.findTask(state,id);
  if(task?.kind!=='send'){selectChatPhone(id,row,saveContact);return;}
  if(!['draft','review'].includes(task.status))return;
  const name=row.name||row.number||row.account;
  state=M.sendUser(state,'Use '+name);
  if(row.account){
    state=M.verifyAccount(M.updateTask(state,id,{bank:row.bank,accountNumber:row.account,recipientName:''}),id);
    state=M.replyNote(state,M.findTask(state,id).accountStatus==='verified'?'I’ve filled in the verified bank details. Review the amount before sending.':'I’ve filled in the bank details. Verify the recipient before sending.');
  }else{
    state=M.updateTask(state,id,{recipientName:name,contactPhone:row.number,accountNumber:'',bank:''});
    state=M.replyNote(state,'I’ve selected '+name+'. What bank and account number should I use for the transfer?');
  }
  activePurchaseId=id;sheet=null;save();render();scrollToCard(id);
}
function overlayData(){
 if(sheet?.kind==='chat-sample-order')return {title:'Order #'+esc(sheet.order.id),body:'<p>'+esc(sheet.order.status)+'</p>'+sheet.order.items.map(item=>Fact(item.title,String(item.quantity))).join(''),actions:Button('Back to chat','close','quiet')};
 if(sheet?.kind==='chat-order-list')return {title:'Choose an order',body:'<label class="activity-search">'+Icon('Search')+'<input type="search" id="chat-order-search" placeholder="Search all orders" aria-label="Search orders" value="'+esc(sheet.query||'')+'"></label><div id="chat-order-results">'+chatOrderResults()+'</div>'};
 if(sheet?.kind==="chat-beneficiaries")return chatBeneficiarySheet();
 if(sheet?.kind==="chat-contact-unavailable")return {title:"Phone contacts unavailable",body:"<p>This browser cannot open your contacts. Enter the mobile number in chat or choose a saved beneficiary.</p>",actions:Button("Choose from beneficiaries","chat-beneficiaries:"+sheet.id,"quiet")+Button("Back to chat","close","primary")};
 if(sheet?.kind==="scan-pay")return {title:"Scan to pay",body:'<div class="scan-pay-frame"><video id="scan-pay-video" autoplay muted playsinline aria-label="Camera viewfinder"></video></div><p id="scan-pay-status" role="status">'+(scenarioMode?'Use a sample image or open your camera.':'Opening the camera…')+'</p><p class="small muted">Your image stays on this device. You’ll verify the recipient and review before paying.</p>',actions:Button("Enter manually","scan-manual","quiet")+(scenarioMode?Button("Use sample image","scan-sample","quiet")+Button("Open camera","scan-open-camera","quiet"):"")+Button("Capture","scan-capture","primary","Camera",true)};
 if(sheet?.kind==='vendor-category')return {title:'Choose a category',body:'<label class="selection-search">'+Icon('Search')+'<input id="option-search" type="search" placeholder="Search categories" aria-label="Search categories"></label>'+optionRows(categories.map(category=>[category,category]),sheet.category,'vendor-category-select',{Icon})+'<p class="selection-empty" hidden>No categories match your search.</p>',actions:''};
 if(sheet?.kind==='vendor-delivery-group')return deliveryGroupSheet(sheet.group,sheet.state,{Button,fee:sheet.fee});
 if(sheet?.kind==='verification-evidence'){
   const {item,scope}=sheet;
   const draft=(scope==='vendor'?vendorEvidenceDraft:tierEvidenceDraft).get(item);
   const fields=evidenceFields(item);
   if(sheet.directorChallenge)return {title:'Verify director phone',body:verificationCodeBody(sheet.directorChallenge,sheet.director.directorPhone.slice(0,4)+'••••'+sheet.director.directorPhone.slice(-3),{split:true}),actions:verificationSubmit('Verify and save')};
   return {title:esc(item),body:'<p>'+esc(evidenceGuidance(item))+'</p><p class="small muted">Design sandbox: use sample details and files.</p><form id="verification-evidence-form">'+
     (fields.documentType?'<div class="form-field"><label for="verification-document-type">Document type</label><select id="verification-document-type" name="documentType" required><option value="">Choose a document</option>'+['Passport','Driver’s licence','National identity card'].map(type=>'<option'+(draft?.documentType===type?' selected':'')+'>'+type+'</option>').join('')+'</select></div><p class="small muted">Use a clear image of the photo page or card. Preview checks are simulated.</p>':'')+
     (fields.address?'<div class="form-field"><label for="verification-evidence-note">Residential address</label><textarea class="text-input evidence-address" id="verification-evidence-note" name="details" rows="3" maxlength="300" required>'+esc(draft?.details||'')+'</textarea></div>':'')+
     (fields.source?'<div class="form-field"><label for="evidence-source">Source of funds</label><select id="evidence-source" name="source" required><option value="">Choose a source</option>'+fundingSources.map(source=>'<option'+(draft?.source===source?' selected':'')+'>'+source+'</option>').join('')+'</select></div><div class="form-field" id="evidence-other" '+(draft?.source==='Other'?'':'hidden')+'><label for="evidence-other-input">Describe the source</label><input id="evidence-other-input" name="details" maxlength="120" value="'+esc(draft?.details||'')+'"></div>':'')+
     (fields.director?'<div class="form-field"><label for="director-role">Who is the director?</label><select id="director-role" name="directorRole" required><option value="">Choose an option</option>'+['Me','Someone else'].map(role=>'<option'+(draft?.directorRole===role?' selected':'')+'>'+role+'</option>').join('')+'</select></div>'+[['directorName','Director name','text'],['directorEmail','Email address','email'],['directorPhone','Phone number','tel']].map(([key,label,type])=>'<div class="form-field"><label for="'+key+'">'+label+'</label><input id="'+key+'" name="'+key+'" type="'+type+'" maxlength="120" required value="'+esc(draft?.[key]||'')+'"></div>').join(''):'')+
     (fields.file?'<label class="seller-digital-file evidence-upload" for="verification-evidence-file"><span class="profile-row-icon">'+Icon('FileText')+'</span><div><strong id="evidence-file-name">'+esc(draft?.file?.name||'Supporting document')+'</strong><small>PDF, JPG or PNG, up to 10 MB</small></div><span class="seller-photo-picker"><input id="verification-evidence-file" name="document" type="file" accept="application/pdf,image/jpeg,image/png" aria-label="Choose supporting document"><span>Choose file</span></span></label>':'')+
     '<p class="field-error" role="alert"></p></form>',actions:'<button type="submit" form="verification-evidence-form" class="button primary">Save evidence</button>'};
 }
 if(sheet?.kind==='earn-credits'){
   const balance=earn.creditBalance();
   return {title:'Smart Earn credits',body:'<div class="credit-explainer"><span class="credit-emblem">'+Icon('Coins')+'</span><strong>'+(balance===null?'Checking your balance…':balance+' '+(balance===1?'credit':'credits')+' available')+'</strong><p>Each credit lowers the Smart Earn campaign fee by one percentage point. Use up to 15 when starting a campaign.</p></div><h3>How to earn credits</h3><div class="credit-earn-row">'+Icon('Gift')+'<div><strong>Claim your daily gift</strong><p>Open Rewards and tap the gift to claim your daily credit.</p></div></div><div class="credit-earn-row">'+Icon('Sparkles')+'<div><strong>Join Kamso</strong><p>Get five welcome credits when you first set up your account.</p></div></div>'+(sheet.error?'<p role="alert">Credits are unavailable right now. Reopen this sheet to try again.</p>':''),actions:Button('Done','close','primary')};
 }

 if(sheet?.kind==='earn-complete')return access.role==='reseller'?completion('Welcome to Earn with Kamso','Browse products to resell, set your prices and share your shop.',Button('Go to Shop','earn-complete-shop','quiet')+Button('Browse catalogue','earn-complete-catalogue','primary')):completion('You’re now a vendor','Add listings and manage sales from Shop.',Button('Done','close','primary'));
 if(sheet?.kind==='verification-checking')return {inlineTitle:true,body:'<div class="credit-explainer" role="status"><h2 id="sheet-title">Checking your verification</h2><span class="credit-emblem">'+Icon('ShieldCheck')+'</span><p>We’re reviewing the details and documents you submitted. You’ll see which checks passed and whether anything needs attention.</p><progress aria-label="Verification in progress"></progress></div>',actions:''};
 if(sheet?.kind==='verification-result'&&sheet.id==='approved')return completion('Business verified','Your sample business checks are complete.',Button('Close','close','quiet')+(earnProfileReturn?Button('Next verification','verification-agreement','primary'):''));
 if(sheet?.kind==='verification-result')return {title:sheet.id==='pending'?'Review pending':'Verification needs attention',body:'<div class="verification-result"><p>'+ (sheet.id==='pending'?'Your sample application is ready for review.':esc(sheet.reason||'The check could not finish. Close this message and try again.'))+'</p></div>',actions:Button('Close','close','primary')};
 if(sheet?.kind==='preview-email-complete')return completion('Email verified','You can now use your email address to sign in.',Button('Done','close','primary'));
 if(sheet?.kind==='profile-verify'&&sheet.phase==='complete')return completion('Verification complete','Your preview account is now Tier '+profile.tier+'.',Button('Close','close','quiet')+(profile.tier<3||view==='shop'?Button('Next verification','verification-next','primary'):''));

 if(sheet?.kind==='earn-choose-role')return {
   inlineTitle:true,
   body:'<div class="signup-username-welcome earn-role-welcome"><img src="./assets/onboarding/username-welcome.png" alt="" width="220" height="132"><h2 id="sheet-title">Earn with Kamso</h2><p>Choose how you’d like to earn. You can add the other role later.</p></div><div class="earn-choice-list">'+
     [['reseller','Reseller','Pick products from the catalogue, set your shop price and sell through your link.','ShoppingBag'],['vendor','Vendor','Publish your products, supply resellers and fulfil orders.','Warehouse']].map(([role,name,description,icon])=>
       '<button class="earn-choice" data-action="earn-choose:'+role+'"><span class="profile-row-icon" aria-hidden="true">'+Icon(icon)+'</span><span><strong>'+name+'</strong><small>'+description+'</small>'+(access.role===role?'<small class="earn-choice-resume">Resume setup</small>':'')+'</span>'+Icon('ChevronRight')+'</button>').join('')+'</div>'
 };
 if(sheet?.kind==='earn-role-intro'){
   const vendorRole=sheet.id==='vendor';
   return {title:vendorRole?'Add a vendor role':'Add a reseller role',
     body:'<p>'+(vendorRole?'Supply products to resellers and manage stock, fulfilment and returns.':'Choose products from the catalogue, set your shop price and sell through your link.')+'</p>'+
       '<p>'+(vendorRole?'You’ll verify your business, choose a product category and accept the vendor agreement.':'Your identity is already verified. Review the reseller agreement, then choose the categories you want to sell.')+'</p>',
     actions:Button('Continue','earn-add-role-continue','primary','ArrowRight')};
 }
 if(sheet?.kind==='earn-campaign-manage')return earn.campaignSheet(sheet.id,sheet.command);
 if(sheet?.kind==='preview-email'){
   const email=sheet.email||previewAccount?.email||'';
   const at=email.lastIndexOf('@');
   const maskedEmail=at>0?email.slice(0,at>2?2:0)+'••••'+email.slice(at):'••••';
   return sheet.challenge?{title:'Verify your email',body:verificationCodeBody(sheet.challenge,maskedEmail),actions:verificationSubmit('Verify email')}:
     {title:email?'Verify your email':'Add your email',body:email?'<p>Confirm <strong>'+esc(maskedEmail)+'</strong> to use it to sign in.</p>':'<div class="entry-field"><label for="preview-email-address">Email address</label><input id="preview-email-address" type="email" autocomplete="email" maxlength="120"><p class="entry-error" role="alert" id="preview-email-error"></p></div>',actions:Button('Send verification code','preview-email-send','primary')};
 }
 if(sheet?.kind==='signup-username')return {title:'You’re in, '+esc(previewAccount?.firstName||previewAccount?.name?.split(/\s+/)[0]||'Newcomer')+'!',
   body:'<div class="signup-username-welcome"><img src="./assets/onboarding/username-welcome.png" alt="" aria-hidden="true" width="220" height="132"><span class="signup-tier">Tier 1 active in preview</span><h3>Let’s give you a username</h3><p>Pick the name you’ll see when Kamso says hi. You can change it anytime in Profile.</p></div><form id="signup-username-form"><label for="signup-username">Username</label><input id="signup-username" name="username" autocomplete="username" autocapitalize="none" maxlength="24" aria-describedby="signup-username-error" placeholder="Your username"><p id="signup-username-error" class="field-error" role="alert"></p></form>',
   actions:Button('Skip for now','signup-username-skip','quiet')+'<button type="submit" form="signup-username-form" class="button primary">Save username</button>'};
 if(sheet?.kind==='welcome-tour')return tourView(sheet.step,sheet.reward,{Icon,Button},sheet.mic);
 if(sheet?.kind==='vendor-new-exit')return {title:'Save this draft?',body:'<p>Save your progress to finish this listing later.</p>',actions:Button('Exit without saving','vendor-drop-draft','quiet')+Button('Save draft','vendor-keep-draft','primary')};
 if(sheet?.kind==='vendor-replace-draft')return {title:'Replace unfinished draft?',body:'<p>Starting a new listing will replace the current unfinished draft.</p>',actions:Button('Keep draft','close','quiet')+Button('Start new listing','vendor-start-new:'+sheet.id,'primary')};
 if(sheet?.kind==='vendor-listing-kind')return {title:'Add a listing',
   body:'<div class="selection-list">'+[
    ['physical','Physical product','Set stock and delivery for an item you ship.','ShoppingBag'],
    ['digital','Digital product','Attach a PDF or ZIP for an ebook, guide or template.','FileText']
   ].map(([id,label,detail,icon])=>`<button type="button" class="option-row" data-action="vendor-select-listing-kind:${id}">
      <span class="profile-row-icon">${Icon(icon)}</span><span><strong>${label}</strong><small>${detail}</small></span>${Icon('ChevronRight')}
    </button>`).join('')+((vendor.unfinishedListing||hasListingChanges(vendor)&&!vendor.listingId)?Button('Resume unfinished draft','vendor-resume-draft','quiet'):'')+'</div>'};
 if(sheet?.kind==='vendor-publication'){
   const listing=vendor.listings.find(item=>item.id===sheet.id);
   const withdraw=sheet.command==='withdraw';
   const digital=listing?.kind==='digital';
   const blocked=!withdraw&&needsListingDelivery(listing);
   return {title:withdraw?'Unpublish this listing?':listing?.publication?'Publish listing update?':'Publish to Catalogue?',
     body:'<p>'+ (withdraw?'The listing will be removed from Catalogue and any active Smart Earn campaigns will close. Existing orders stay available.':digital?'Resellers will see this listing, its licence and its support email in Catalogue. Buyers can download the file after demo payment.':'Resellers will see this listing, its available stock and its delivery terms in Catalogue.')+'</p>'+(blocked?'<p class="field-error" role="status">Set a delivery location and fee before publishing this listing.</p>':'')+'<p class="field-error" data-publication-status role="status"></p>',
     actions:(blocked?Button('Set up delivery','vendor-publication-delivery','quiet','MapPin'):'')+Button(withdraw?'Unpublish':'Publish listing','vendor-publication-confirm','primary','',blocked)};
 }
 if(sheet?.kind==='vendor-manage-publication')return {
   title:'Publishing settings',
   body:`<p>Check the listings you want in Catalogue. Uncheck a listing to take it down. Active Smart Earn campaigns for removed listings will close.</p>
    <div class="selection-list vendor-publication-list">${vendor.listings.map(item=>`<label class="option-row">
      <span><strong>${esc(item.title)}</strong><small>${item.kind==='digital'?'Digital':'Physical'} · ${item.publication?'Published':'Unpublished'}${!item.publication&&needsListingDelivery(item)?' · Set up delivery':''}</small></span>
      <input type="checkbox" data-publication-choice="${esc(item.id)}" ${item.publication?'checked':needsListingDelivery(item)?'disabled':''}>
    </label>`).join('')}</div><p class="field-error" data-publication-status role="status"></p>`,
   actions:(vendor.listings.some(item=>!item.publication&&needsListingDelivery(item))?Button('Set up delivery','vendor-publication-delivery','quiet','MapPin'):'')+Button('Apply changes','vendor-publication-apply','primary','',true)};
 if(sheet?.kind==='vendor-discard-edit')return {title:'Discard listing changes?',body:'<p>Go back to your inventory and keep the last saved version of this listing.</p><p class="field-error" data-discard-edit-error role="alert"></p>',
   actions:Button('Keep editing','close','quiet')+Button('Discard changes','vendor-discard-edit-confirm','primary')};
 if(sheet?.kind==='vendor-digital-format'){
   const selected=digitalFormats.find(([id,label])=>vendor.listing.variant===label||vendor.listing.variant.toLowerCase()===id)?.[0];
   return {title:'Choose a file format',body:optionRows(digitalFormats,selected,'vendor-set-format',{Icon,key:'format'})};
 }
 if(sheet?.kind==='vendor-remove-confirm'){
   const listing=vendor.listings.find(item=>item.id===sheet.id);
   return {title:'Remove this listing?',body:'<p><strong>'+esc(listing?.title||'This product')+'</strong> will be removed from your saved inventory.</p><p>Existing orders stay in your history.</p><p class="field-error" data-remove-listing-error role="status"></p>',actions:Button('Remove listing','vendor-remove-confirm:'+sheet.id,'primary')};
 }
 if(sheet?.kind==='wallet-voice')return {
   title:'Talk to Kamso',
   body:'<div class="wallet-voice-status"><div class="voice-status"><span class="voice-orb" aria-hidden="true"></span><span><strong role="status"></strong><small></small></span></div></div><p class="voice-disclosure">Speech uses your browser’s voice service. You’ll review any payment before it goes through.</p>',
   actions:Button('Try again','wallet-voice-retry')+Button('Type instead','wallet-voice-type','quiet')
 };
 if(sheet?.kind==='role-picker')return {title:'Switch Earn role',body:optionRows([['reseller','Reseller'],['vendor','Vendor']],access.role,'earn-select-role',{Icon,key:'role'})};
 if(sheet?.kind==='earn-period')return {title:'Earn period',body:optionRows(earnPeriods,earnPeriod,'earn-period-select',{Icon,key:'period'})};
 if(sheet?.kind==='date-filter'){
   const filters=dateFiltersFor(sheet.id);
   const field=(key,label)=>`<label class="form-field"><span>${label}</span><input type="date" data-order-date="${key}" value="${esc(filters[key])}"></label>`;
   const single=filters.start&&filters.start===filters.end;
   return {title:({'sales':'Sales date range','vendor-sales':'Sales date range','vendor-smart':'Smart Earn date range','vendor-returns':'Return request date range'})[sheet.id]||'Order date range',
     body:`<label class="date-filter-single"><input type="checkbox" data-action="date-filter-single" ${single?'checked':''}> Single date</label>
     <div class="history-date-fields">${field('start',single?'Date':'Start date')}${field('end','End date')}</div><p class="field-error" data-order-date-error role="status"></p>`,
     actions:Button('Apply','date-filter-apply','primary')};
 }
 if(sheet?.kind==='order-source')return {title:'Order source',body:optionRows(orderChannels,orderFilters.channel,'order-source-select',{Icon,key:'order-source'})};
 if(sheet?.kind==='seller-order-help')return {title:'Get help with this order',body:'<p class="small muted">Kamso support reviews requests. A refund requires review.</p><form id="seller-order-help-form"><div class="form-field"><label for="seller-help-category">Issue</label><select id="seller-help-category" name="category" required><option value="">Choose an issue</option><option value="delivery">Delivery</option><option value="payment">Payment issue</option><option value="refund">Refund request or status</option><option value="product">Product</option><option value="other">Something else</option></select></div><div class="form-field"><label for="seller-help-description">Describe the issue</label><textarea class="evidence-address" id="seller-help-description" name="description" maxlength="500" required></textarea></div><p class="field-error" role="alert"></p></form>',actions:Button('Back','seller-order-help-back','quiet')+'<button type="submit" form="seller-order-help-form" class="button primary">Create ticket</button>'};
 if(sheet?.kind==='seller-order-help-complete')return completion('Ticket created','Reference '+esc(sheet.id)+'. Your request is ready for support review in this preview.',Button('Done','close','primary'));
 if(['order-track','order-update','order-return-decision'].includes(sheet?.kind))return earn.orderSheet(sheet.kind,sheet.id);
 if(sheet?.kind.startsWith('earn'))return earn.view(sheet.kind,sheet.id);
 if(sheet?.kind==='beneficiary-delete'){const recipient=sheet.id;return {title:'Delete beneficiary?',body:'<p>Remove <strong>'+esc(recipient.name)+'</strong> from your saved beneficiaries?</p><p class="small muted">'+esc(recipient.account)+' · '+esc(recipient.bank)+'</p><p class="small muted">Your transaction history will stay available.</p>'+(sheet.error?'<p role="alert">'+esc(sheet.error)+'</p>':''),actions:Button('Keep','close','quiet')+Button('Delete','beneficiary-delete-confirm','beneficiary-danger')};}

 if(sheet?.kind==='reward-next')return rewardReturnSheet(state,rewardReminders,{Icon,Button},sheet.reminderError,undefined,sheet.id==='claimed');
 if(sheet?.kind==='chat-more')return {title:'Conversation options',body:Button('All conversations','history','quiet','MessageCircle')+Button('Profile & settings','profile','quiet','User'),actions:''};
  if(sheet?.kind==='reward')return {title:'Daily credit unlocked',
   body:'<div class="reward-popup permanent-celebration">'+confetti()+'<span class="reward-gift" aria-hidden="true">'+Icon('Gift')+'</span><h2>1 Kamso credit</h2><p>Use credits on your next Smart Earn campaign.</p><p class="field-error" data-reward-error role="status"></p></div>',
   actions:Button(rewardClaiming?'Claiming…':'Claim credit','reward-receive','primary','Gift',rewardClaiming)};

 if(sheet?.kind==='wallet-bank')return {title:'Choose bank',body:'<label class="selection-search">'+Icon('Search')+'<input id="option-search" type="search" aria-label="Search banks" placeholder="Search banks"></label>'+optionRows(M.BANKS.map(b=>[b,b]),serviceDraft.bank,'wallet-bank-select',{Icon})+'<p class="selection-empty muted small" hidden>No matching banks.</p>',actions:''};

 if(sheet?.kind==='recipients'){const rows=recipientOptions(state.transactions,sheet.key,sheet.source),phone=sheet.key==='phone';return {title:phone?'Choose recipient':sheet.key==='meter'?'Recent meters':'Recent accounts',body:(phone?pillTabs([['contacts','Contacts'],['recent','Recent']],sheet.source,'recipient-tab','Recipient source','recipient-tabs'):'')+'<label class="selection-search">'+Icon('Search')+'<input id="recipient-search" type="search" aria-label="Search recipients" placeholder="Search name or number"></label><div class="recipient-list">'+rows.map((r,i)=>'<button class="recipient-list-row" data-action="recipient-pick:'+i+'"><span class="recipient-avatar">'+Icon(phone?'User':sheet.key==='meter'?'Zap':'Landmark')+'</span><span><strong>'+esc(r.name)+'</strong><small>'+esc(r.number)+(r.provider?' · '+esc(r.provider):'')+'</small></span>'+Icon('ChevronRight')+'</button>').join('')+'</div><p class="recipient-search-empty small muted" '+(rows.length?'hidden':'')+'>No '+(sheet.source==='contacts'?'matching contacts':'recent recipients')+'. You can type the number directly.</p>'+(sheet.source==='contacts'?'<p class="small muted">Demo contacts. Your phone address book is not accessed.</p>':''),actions:''};}

 if(sheet?.kind==='document-share'){const receipt=sheet.documentKind==='receipt',ready=!!sheet.pdf&&(!receipt||!!sheet.png);return {title:sheet.format?'Download receipt':'Share',body:sheet.format?'<p>Choose your receipt format.</p><div class="share-format-options">'+Button('PDF','document-download:pdf','quiet','ReceiptText',!sheet.pdf)+Button('PNG','document-download:png','quiet','Image',!sheet.png)+'</div>':'<div class="document-share-preview" aria-label="Document preview">'+sheet.document.svg+'</div><p class="document-share-caption">'+(receipt?'Receipt image · Download as PDF or PNG':sheet.documentKind==='statement'?'Statement of account · PDF':'Account details · PDF')+'</p>'+Button('Share','document-apps','neutral','Share2',!ready)+'<p class="small muted share-apps-note">Choose an available app in your device’s share menu.</p>'+(!ready&&!sheet.error?'<div class="share-file-loading" role="status">Preparing your files…</div>':'')+(sheet.notice?'<p class="share-feedback" role="status">'+esc(sheet.notice)+'</p>':'')+(sheet.error?'<p class="field-error" role="alert">'+esc(sheet.error)+'</p>':''),actions:sheet.format?Button('Back','document-back','quiet','ArrowLeft'):Button('Download','document-download','neutral','Download',!sheet.pdf)+Button('Copy','document-copy','quiet','Copy',receipt&&!sheet.png)};}

 if(sheet?.kind==='profile-avatar')return {title:'Your profile picture',body:'<div class="profile-sheet avatar-studio"><div class="avatar-preview"><span class="avatar-preview-ring"><span class="profile-avatar">'+avatarHTML(profile)+'</span></span><div class="avatar-preview-copy"><span class="avatar-kicker">Avatar studio · 10 looks</span><strong>Choose your look</strong><p>Pick a character, surprise yourself, or upload a photo.</p></div></div><div class="avatar-picker" role="group" aria-label="Choose an avatar">'+P.AVATARS.map(a=>'<button class="avatar-choice '+(profile.avatar?.id===a.id?'selected':'')+'" data-action="avatar:'+a.id+'" aria-label="'+a.label+'" aria-pressed="'+(profile.avatar?.id===a.id)+'"><span class="avatar-choice-face" role="img" aria-label="'+a.label+'">'+a.emoji+'</span></button>').join('')+'</div><div class="avatar-actions">'+Button('Surprise me','avatar-shuffle','quiet','RotateCcw')+Button('Upload photo','profile-avatar-upload','quiet','Image')+'</div>'+Button('Use initials','profile-avatar-reset','quiet','User')+'</div>',actions:Button('Done','close','neutral')};
 if(sheet?.kind==='profile-details')return {title:'Personal details',body:'<div class="form-field"><label for="profile-name">Username</label><input id="profile-name" autocomplete="username" maxlength="24" aria-invalid="'+!!profileError+'" aria-describedby="profile-name-error" value="'+esc(profileName)+'"></div>'+Fact('Account name',profile.name)+Fact('Account email',profile.email)+Fact('Mobile number',profile.phone)+'<p class="small muted">Sample account details. Email and phone changes would require verification.</p>'+'<p class="field-error" id="profile-name-error" role="alert" '+(profileError?'':'hidden')+'>'+profileError+'</p>',actions:Button('Save','profile-save','neutral')};
 if(sheet?.kind==='device-auth'){
   const settings=sheet.preferences||deviceAuthSettings(previewAccount?.phone);
   if(sheet.confirming){
     const cells=Array.from({length:6},(_,i)=>'<input type="password" inputmode="numeric" autocomplete="off" maxlength="1" data-passcode-cell aria-label="Passcode digit '+(i+1)+' of 6">').join('');
     return {title:'Confirm your passcode',body:'<p>Enter your six digit sign-in passcode to save these choices.</p><form id="device-auth-form"><div class="entry-code-cells" role="group" aria-label="Sign-in passcode">'+cells+'</div><p role="alert" class="field-error"></p></form>',actions:Button('Back','device-auth-back','quiet')+'<button type="submit" form="device-auth-form" class="button primary">Confirm</button>'};
   }
   const row=(key,label,detail)=>'<label class="profile-row"><input type="checkbox" name="'+key+'" '+(settings[key]?'checked':'')+'><span class="biometric-check" aria-hidden="true">'+Icon('Check')+'</span><span class="profile-row-copy"><strong>'+label+'</strong><small>'+detail+'</small></span></label>';
   return {title:'Use biometrics',body:'<p>Choose where to use device verification. Your passcode and payment PIN will still be available.</p><form id="device-auth-form"><div class="profile-group seller-choices biometric-choices">'+row('signIn','Sign in','Unlock Kamso on this device.')+row('payments','Approve payments','Confirm a payment using device verification.')+'</div><p role="alert" class="field-error"></p></form>',actions:Button(sheet.onboarding?'Skip for now':'Cancel','close','quiet')+'<button type="submit" form="device-auth-form" class="button primary">'+(sheet.onboarding?'Save choices':'Continue')+'</button>'};
 }
 if(sheet?.kind==='profile-security')return {title:'Security & privacy',body:(previewAccount?.signInMethod==='passcode'?Button('Manage biometrics','device-auth-settings','quiet','ScanFace'):'')+profileSwitch('Hide balance by default','Keep the wallet balance private when you reopen the app.','hideBalance',profile.hideBalance)+'<div class="profile-info-block"><h3>Payment approval</h3><p>Your preview PIN works in this browser. Device biometric approval is pending.</p></div><div class="profile-info-block"><h3>Your data</h3><p>Demo preferences and history are saved on this device.</p></div>',actions:''};
 if(sheet?.kind==='profile-notifications')return {title:'Notifications',body:profileSwitch('Payment updates','Show your in-app transaction updates.','paymentUpdates',profile.paymentUpdates)+profileSwitch('Product news','Save your preference for product announcements.','productNews',profile.productNews)+'<p class="small muted">Preferences are saved on this device. Push delivery is not connected in this demo.</p>',actions:''};
 if(sheet?.kind==='profile-support')return {title:'Help & support',body:'<div class="profile-info-block"><h3>Where is my receipt?</h3><p>Open any submitted transaction in Wallet or Transactions to view its receipt and status.</p></div><div class="profile-info-block"><h3>A payment is pending</h3><p>Check its status before trying again. A pending receipt is not a successful payment confirmation.</p></div><div class="profile-info-block"><h3>Need account support?</h3><p>Live customer support is not connected in this demo.</p></div>',actions:''};
 if(sheet?.kind==='profile-about')return {title:'About Kamso',body:'<h2>Everyday payments and selling</h2><p>Pay bills, send money and earn by sharing products from your shop.</p>'+Fact('Market','Nigeria')+Fact('Currency','Nigerian naira (₦)')+'<p class="small muted">Accounts, verification and payments are simulated.</p>',actions:''};
 if(sheet?.kind==='service'){const service=P.SERVICES.find(s=>s.id===sheet.id);return {title:service?.title||'Explore',body:'<span class="badge">Service preview</span><h2>'+service.title+'</h2><p>'+service.description+'</p><h3>What you would review</h3><ul class="service-details">'+service.details.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul><p class="small muted">This service is not connected in the demo.</p>',actions:''};}

 if(sheet?.kind==='tx-help')return {title:'About transaction',body:'<p class="sheet-lead">This list shows every payment your demo account has attempted, newest first.</p><ul class="activity-help-list"><li><strong>Transactions</strong> shows everything you sent or paid.</li><li><strong>Bills</strong> narrows the list to airtime, data, voice and electricity.</li><li><strong>Requests</strong> is where money you ask for will appear.</li></ul><p class="small muted">Search by name, number or reference. The filter button adds dates, types, status and amount. Pending and failed attempts stay here without debiting your balance.</p>',actions:Button('Got it','close')};
 if(sheet?.kind==='tx-filters')return {title:'Filter transactions',body:filtersBody(txDraft),actions:Button('Clear','tx-draft-reset','quiet')+Button('Apply','tx-apply','neutral')};
 if(sheet?.kind==='tx-sort')return {title:'Sort transactions',body:H.SORTS.map(([id,label])=>Button(label,'tx-order:'+id,'quiet',txFilters.sort===id?'CircleCheck':'')).join(''),actions:''};const t=sheet?.id?M.findTask(state,sheet.id):null;
 if(['account','add-money'].includes(sheet?.kind))return {title:sheet.kind==='add-money'?'Fund wallet':'Wallet details',body:fundAccountCard()+'<p class="fund-account-note">Sample receiving details for the preview.</p>',actions:''};

 if(sheet?.kind==='auth'&&t){
   if(!scenarioMode&&!hasPreviewPin())return {title:'Set up your preview PIN',body:'<p>Create a PIN on the welcome screen before approving payments.</p>',actions:Button('Set up PIN','lock-app','primary')};
   if(sheet.step==='checking')return {title:'Confirm payment',body:`<div class="auth-checking" role="status">${Icon('Lock')}<strong>Confirming demo payment…</strong></div>`};
   const key=(digit)=>`<button type="button" class="pin-key" data-action="auth-digit:${digit}">${digit}</button>`;
   return {title:'Confirm payment',body:`<div class="payment-pin">
     <p>Enter your 4 digit payment PIN.</p>
     <div class="entry-code-cells payment-code-cells" data-pin-count="0" aria-label="0 of 4 digits entered" role="status">${'<i aria-hidden="true"></i>'.repeat(4)}</div>
     <div class="payment-pin-keys" role="group" aria-label="PIN keypad">
       ${[1,2,3,4,5,6,7,8,9].map(key).join('')}
       ${(scenarioMode||deviceAuthAvailable()&&deviceAuthSettings(previewAccount?.phone).payments)?'<button type="button" class="pin-key pin-utility" data-action="auth-biometric" aria-label="Use biometrics">'+Icon('ScanFace')+'</button>':'<span aria-hidden="true"></span>'}
       ${key(0)}
       <button type="button" class="pin-key pin-utility" data-action="auth-delete" aria-label="Delete last digit">${Icon('Backspace')}</button>
     </div><p class="small muted" data-pin-feedback role="status">${esc(sheet.pinMessage||(scenarioMode?'Try sample PIN 1234 or simulated biometrics.':'Enter the PIN you set for this browser preview.'))}</p></div>`,
     actions:(scenarioMode?Button('Cancel payment','scenario-cancel','quiet'):'')+Button('Confirm PIN','auth-confirm','primary','Check',true)};
 }
 if(sheet?.kind==='processing'&&t)return {title:'Processing payment',body:'<div class="success-state processing-state" role="status"><div class="processing-ring">'+Icon('LoaderCircle')+'</div><h2>Processing your payment…</h2><strong class="success-amount">'+amount(t)+'</strong><p>'+label(t)+'</p><p class="small muted">This will only take a moment.</p></div>',actions:''};

 if(sheet?.kind==='pending'&&t)return {title:'Payment pending',body:'<div class="success-state"><h2>Awaiting confirmation</h2><strong class="success-amount">'+amount(t)+'</strong><p class="small muted">Check the status before trying this payment again.</p></div>',actions:Button(checking===t.id?'Checking…':'Check status','check:'+t.id,'neutral','RotateCcw',!!checking)+Button('Receipt','receipt:'+t.reference,'quiet','ReceiptText')};
 if(sheet?.kind==='success'&&t)return {title:'Transaction successful',body:'<div class="success-state permanent-celebration">'+confetti()+'<div class="success-badge">'+Icon('Check')+'</div><h2>Transaction successful.</h2><strong class="success-amount">'+amount(t)+'</strong><p>'+label(t)+'</p><p class="small muted">Your payment has gone through in the demo.</p></div>'+beneficiarySuccess(t),actions:Button('Done','success-done:'+t.id,'neutral','Check')+Button('Receipt','success-receipt:'+t.id,'quiet','ReceiptText')};
 if(sheet?.kind==='failed'&&t)return {title:'Payment failed',body:`<div class="success-state failed"><div class="success-badge">${Icon('X')}</div><strong class="success-amount">${amount(t)}</strong><p class="muted small">${esc(t.receipt?.reason||'The purchase could not be completed.')}</p><p class="small muted">No money left your account.</p></div>`,actions:Button('Try again','retry:'+t.id,'neutral','RotateCcw')+Button('Close','success-done','quiet')};
 if(sheet?.kind==='soon')return {title:esc(sheet.id||'Coming soon'),body:'<p class="muted">This concept starts with payments. '+esc(sheet.id||'This feature')+' is part of the wider product direction: investments, savings, buy goods, loans, invoices and selling.</p>',actions:Button('Got it','close','quiet')};
 if(sheet?.kind==='attach')return {title:'Attach a photo',body:'<div class="attach-options">'+Button('Scan to pay','scan-pay','quiet','Camera')+Button('Camera','attach-camera','quiet','Camera')+Button('Photo library','attach-library','quiet','Image')+'</div><p class="small muted">Photos stay on this device. Nothing is uploaded.</p><input id="file-camera" type="file" accept="image/*" capture="environment" hidden><input id="file-library" type="file" accept="image/*" hidden>',actions:Button('Cancel','close','quiet')};
 if(sheet?.kind==='range')return {title:'Statement date range',body:'<p class="muted">Choose the first and last day to include.</p><div class="form-field"><label for="range-start">Start date</label><input id="range-start" type="date" value="'+range.start+'" max="'+M.day(new Date().toISOString())+'"></div><div class="form-field"><label for="range-end">End date</label><input id="range-end" type="date" value="'+range.end+'" max="'+M.day(new Date().toISOString())+'"></div><p class="field-error" role="alert">'+rangeError+'</p>',actions:Button('Generate PDF','generate-statement','neutral','ReceiptText')};

 if(sheet?.kind==='pdf-loading')return {title:'Preparing statement',body:'<div class="payment-loading" role="status">'+Icon('LoaderCircle')+'Generating your PDF…</div>',actions:Button('Cancel','close','quiet')};
 if(sheet?.kind==='choose'&&t&&sheet.key==='forWho'){
   const rows=[['me','For me','Use my mobile number.'],['other','Someone else','Choose a contact or enter their number.']];
   return {title:'Who is this for?',body:'<p>Select an option below to continue.</p><div class="profile-group seller-choices recipient-type-choices" role="group" aria-label="Who is this for?">'+rows.map(([id,label,detail])=>'<button type="button" class="profile-row" aria-pressed="'+(t.forWho===id)+'" data-action="recipient:'+t.id+':'+id+'"><span class="recipient-type-radio" aria-hidden="true"></span><span class="profile-row-copy"><strong>'+label+'</strong><small>'+detail+'</small></span></button>').join('')+'</div>',actions:Button('Cancel','close','quiet')};
 }
 if(sheet?.kind==='choose'&&t){const opts=optionsFor(t,sheet.key),title=sheet.key==='bank'?'Choose bank institution':sheet.key==='forWho'?'Who is this for?':sheet.key==='provider'?(t.kind==='electricity'?'Electricity provider':'Choose network'):'Choose a bundle',isProvider=sheet.key==='provider';const list=optionRows(opts,t[sheet.key],'select:'+t.id+':'+sheet.key,{Icon,key:sheet.key});return {title,body:('<label class="selection-search">'+Icon('Search')+'<input type="search" aria-label="Search options" placeholder="Search '+(isProvider?'providers':'options')+'" id="option-search"></label>'+(sheet.key==='bundle'?'<div class="selection-filters">'+Button('All offers','filter:all','quiet')+Button('Within balance','filter:affordable','quiet')+'</div>':'')+list+'<p class="selection-empty muted small" hidden>No matching options. Try another search.</p>')+'<p class="small muted">'+(isProvider?'Providers shown for this Nigeria demo.':'Your choice updates the purchase details.')+'</p>',actions:Button('Cancel','close','quiet')};}
 if(sheet?.kind==='review'&&t?.kind==='request')return {title:'Review money request',body:'<dl>'+Fact('From',t.recipientName||t.phone)+Fact('Mobile number',t.phone)+Fact('Amount','₦'+M.money(t.quote.amount))+'</dl><p>This creates a sample request. No money is sent or debited.</p>',actions:Button('Edit details','edit:'+t.id,'quiet')+Button('Create sample request','request-confirm:'+t.id,'primary')};
 if(sheet?.kind==='review'&&t){const recipient=t.kind==='send'?t.accountName:t.kind==='electricity'?(t.meterName||(t.electricityType==='postpaid'?'Postpaid account':'Prepaid meter')):t.forWho==='me'?'My number':'Someone else';return {title:'Final review',body:'<div class="review-hero"><p>'+label(t)+' · '+esc(t.bank||t.provider)+'</p><strong>'+amount(t)+'</strong></div><dl>'+Fact('Recipient',recipient)+Fact(t.kind==='send'?'Account number':t.kind==='electricity'?electricityLabel(t.electricityType):'Mobile number',t.kind==='send'?t.accountNumber:t.kind==='electricity'?t.meter:t.phone)+Fact(t.kind==='send'?'Bank institution':'Network / provider',t.bank||t.provider)+(t.kind==='data'?Fact('Data plan',M.CATALOG.data.find(plan=>plan.id===t.bundle)?.name||''):'' )+Fact('Paying from','My Wallet · '+M.RULES.phone)+Fact('Purchase amount',amount(t))+Fact('Fee','₦'+M.money(t.quote.fee+FLAW_FEE))+Fact('Total debit','₦'+M.money(t.quote.total+FLAW_FEE),true)+Fact('Available balance','₦'+M.money(state.balance))+Fact('Balance after payment','₦'+M.money(state.balance-t.quote.total-FLAW_FEE))+'</dl>'+(t.quote.terms?'<div class="terms">'+Icon('Clock')+'<p>'+t.quote.terms+'</p></div>':'')+'<p class="small muted">Confirm the recipient and details. Approval and payment are simulated.</p>',actions:Button('Edit details','edit:'+t.id,'quiet')+Button('Continue','pay:'+t.id,'neutral')};}
 if(sheet?.kind==='receipt'){const rec=M.findRecord(state,sheet.id);if(!rec)return {title:'Transaction details',body:'<p>No transaction has been submitted yet.</p>',actions:Button('Done','close')};const outcome=rec.status||'paid';return {title:'Transaction receipt',body:'<div class="receipt-summary"><span class="badge '+outcome+'">'+(outcome==='paid'?'Success':outcome==='failed'?'Failed':'Pending')+'</span><h2 class="sheet-product">₦'+M.money(rec.total)+'</h2><p>'+esc(rec.name)+'</p></div><dl>'+Fact('Recipient',rec.recipient)+Fact('Provider',rec.provider)+(rec.electricityType?Fact('Billing type',rec.electricityType==='postpaid'?'Postpaid':'Prepaid'):'')+(rec.sampleToken?Fact('Sample meter token',rec.sampleToken):'')+(rec.bundleName?Fact('Plan',rec.bundleName)+Fact('Validity',rec.bundleTerms):'')+Fact('Reference',rec.reference)+Fact('Time',M.time(rec.at))+Fact(rec.direction==='in'?'Amount credited':'Amount debited',outcome==='paid'?'₦'+M.money(rec.total):outcome==='failed'?'₦0':'Awaiting confirmation',true)+'</dl>'+(rec.reason?'<p class="field-error">'+esc(rec.reason)+'</p>':'')+'<p class="small muted">'+(outcome==='paid'?(rec.direction==='in'?'Sample credit receipt.':'Sample payment receipt.'):'Transaction record. This is not a successful payment confirmation.')+'</p>',actions:(rec.sampleToken?Button('Copy token','copy-bill-token:'+rec.reference,'quiet','Copy'):'')+Button('Share','share-receipt:'+sheet.id,'neutral','Send')};}
 if(sheet?.kind==='wallet')return {title:'Your wallet',body:`<p class="muted">My Wallet · NGN demo account</p><h2 class="sheet-product">${balance()}</h2><p class="small muted">Completed purchases across your demo conversations.</p>${state.transactions.length?state.transactions.map(t=>txRow(t,true,'modal')).join(''):'<div class="empty"><h2>No purchases yet</h2><p>Confirmed purchases will appear here.</p></div>'}`,actions:Button('Get statement','statement-prompt','neutral','ReceiptText')};
 if(sheet?.kind==="chat-activity-all")return {title:"Activity",body:'<label class="activity-search">'+Icon("Search")+'<input type="search" id="chat-activity-search" placeholder="Search activity" aria-label="Search activity"></label><div id="chat-activity-results" aria-live="polite">'+activityRows()+'</div>',actions:""};
 if(sheet?.kind==='updates'&&!profile.paymentUpdates&&!rewardReminders.notifications.length)return {title:'Notifications',body:'<h2>Payment updates are paused</h2><p>You can turn them back on in Profile.</p>',actions:Button('Preferences','profile-notifications','neutral')};
 if(sheet?.kind==='updates')return {title:'Notifications',body:`${rewardReminders.notifications.slice().reverse().map(n=>`<button class="update-row" data-action="reward-notification:${esc(n.id)}">${Icon('Gift')}<span>${esc(n.title)}<small>${esc(n.text)}</small></span></button>`).join('')}${profile.paymentUpdates&&state.transactions.length?state.transactions.slice().reverse().map(t=>`<button class="update-row" data-action="receipt:${t.id}">${Icon(t.status==='paid'?'CircleCheck':t.status==='failed'?'CircleAlert':'Clock')}<span>${esc(t.name)} ${t.status==='paid'?(t.direction==='in'?'received':t.kind==='send'?'sent':'purchased'):t.status==='failed'?'failed':'pending'}<small>${M.time(t.at)} · Tap to view receipt</small></span></button>`).join(''):!rewardReminders.notifications.length?'<div class="empty"><h2>You’re all caught up</h2><p>Confirmed purchase updates will appear here.</p></div>':''}<p class="small muted">In-app demo updates. Carrier messages and push delivery are not connected.</p>`,actions:Button('Done','close')};
 if(sheet?.kind==='settings')return {title:'Demo settings',body:`<button class="option-row" data-action="theme" role="switch" aria-checked="${theme==='dark'}"><span>Dark mode</span><span class="switch ${theme==='dark'?'on':''}"></span></button><button class="option-row" data-action="interrupt" role="switch" aria-checked="${interrupt}"><span>Interrupt demo payments<small>Explore status recovery</small></span><span class="switch ${interrupt?'on':''}"></span></button><button class="option-row" data-action="fail-next" role="switch" aria-checked="${failNext}"><span>Fail demo payments<small>Keep a failed transaction receipt</small></span><span class="switch ${failNext?'on':''}"></span></button><p class="small muted">Nigeria and naira (₦). Fictional account. Minimum amounts and meter validation are prototype rules, not current provider requirements.</p>`,actions:Button('Reset demo','reset','quiet')};
 return {title:sheet?.kind==='add-money'?'Fund wallet':'My Wallet',body:'<h2>Your demo account</h2><p>No wallet account is connected. Wallet funding is simulated.</p>',actions:Button('Done','close')};
}
let disposeEmailChallenge;
function renderOverlay({animate=true}={}){disposeEmailChallenge?.();disposeEmailChallenge=null;successObserver?.disconnect();if(sheet?.kind==='pdf'&&pdfFile){app.inert=true;overlay.innerHTML='<div class="overlay"><section class="pdf-viewer" role="dialog" aria-modal="true" aria-label="Statement PDF"><header>'+IB('Close PDF','close','X')+'<strong>Statement PDF</strong>'+Button('Download','download-pdf','quiet','Download')+'</header><iframe title="Statement PDF document" src="'+pdfFile.uri+'"></iframe></section></div>';overlay.querySelector('[role=dialog]').focus();return;}if(drawer){app.inert=true;overlay.innerHTML=`<div class="drawer-overlay"><button class="scrim" data-action="close" aria-label="Close chat history"></button><aside class="history-drawer" role="dialog" aria-modal="true" aria-labelledby="history-title" tabindex="-1"><header><h2 id="history-title" class="drawer-brand">Kamso</h2>${IB('Close','close','X')}</header>${Button('New conversation','new-chat','neutral','Plus')}<label class="history-search">${Icon('Search')}<input id="history-search" type="search" aria-label="Search conversations" placeholder="Search conversations"></label><button class="drawer-home" data-action="home">${Icon('House')}Dashboard</button><p class="history-label">Recent chats</p><div class="history-list">${state.chats.map(c=>`<button class="history-item ${c.id===state.current?'selected':''}" data-action="chat:${c.id}">${Icon('MessageCircle')}<span>${esc(c.title)}<small>${M.time(c.createdAt)}</small></span></button>`).join('')}</div><footer>${Button('Profile & settings','profile','quiet','User')}</footer></aside></div>`;overlay.querySelector('[role=dialog]').focus();return;}
 if(!sheet){overlay.innerHTML='';app.inert=false;watchSuccessMessages();return;}const d=overlayData();app.inert=true;overlay.innerHTML=`<div class="overlay"><button class="scrim" aria-label="Close sheet" tabindex="-1" data-action="close"></button><button class="sheet-grab" aria-label="Drag down or tap to close" tabindex="-1" data-action="close"><span></span></button><section class="sheet${animate?'':' sheet-still'}" data-sheet-surface="inset" data-sheet-kind="${esc(sheet.kind)}" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">${d.inlineTitle?'':`<header class="sheet-header"><div class="sheet-heading"><h2 id="sheet-title">${d.title}</h2>${d.subtitle?'<p class="sheet-subtitle">'+d.subtitle+'</p>':''}</div>${IB('Close','close','X')}</header>`}<div class="sheet-body">${d.body}</div>${d.actions?'<footer class="sheet-footer">'+d.actions+'</footer>':''}</section></div>`;overlay.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=search])').forEach(el=>el.classList.add('text-input'));overlay.querySelector('[role=dialog]').focus({preventScroll:true});arrangeSheetActions();if(sheet.kind==='preview-email'&&sheet.challenge)disposeEmailChallenge=bindVerificationCode(overlay,sheet.challenge,finishPreviewEmail);if(sheet.directorChallenge)disposeEmailChallenge=bindVerificationCode(overlay,sheet.directorChallenge,()=>{vendorEvidenceDraft.set(sheet.item,{...sheet.director,file:sheet.evidenceFile,phoneVerified:true});close(()=>render({scroll:false}));});if(sheet.kind==='wallet-voice')syncWalletVoice();let y;const h=overlay.querySelector('.sheet-grab');h.addEventListener('pointerdown',e=>{y=e.clientY;h.setPointerCapture(e.pointerId);});h.addEventListener('pointerup',e=>{if(e.clientY-y>60)close();});}
function open(kind,id,details={}){if(['earn-review','earn-product-review'].includes(kind))earn.resetCampaignCredits();if(voice.active)voice.stop();clearTimeout(closeTimer);if(app.contains(document.activeElement))focusReturn=document.activeElement?.dataset?.action;drawer=false;sheet={kind,id,...details};renderOverlay();}
function returnToSetupChat(text){
 const origin=chatSetupOrigin;chatSetupOrigin=null;if(!origin)return;
 tierReview=null;earnProfileReturn=false;sheet=null;view='chat';state=M.selectChat(state,origin.chat);state=M.replyNote(state,text);save();render();
}
function close(after=null){if(chatSetupOrigin&&sheet?.kind==='profile-verify'&&sheet.phase==='complete'){returnToSetupChat('Tier '+profile.tier+' verification completed.');return;}if(chatSetupOrigin&&earnProfileReturn&&sheet?.kind==='verification-result'&&['approved','pending'].includes(sheet.id)){returnToSetupChat(sheet.id==='approved'?'Business verification completed.':'Your business verification is pending review.');return;}if(sheet?.kind==='scan-pay')stopScanCamera();if(sheet?.kind==='device-auth'&&sheet.returnTour){sheet=sheet.returnTour;renderOverlay();after?.();return;}if(sheet?.kind==='verification-checking')return;if(!after&&sheet?.kind==='signup-username'){finishSignupUsername('');return;}if(!after&&sheet?.kind==='welcome-tour'){if(sheet.step!=='mic'&&sheet.step!=='finish'){sheet.step='mic';renderOverlay();return;}if(sheet.step==='mic'){finishTourMic();return;}try{localStorage.setItem(welcomeTourKey(),'done');}catch{}}if(sheet?.kind==='wallet-voice')voice.stop();if(rewardClaiming&&sheet?.kind==='reward'&&!after)return;after??=()=>{};if(sheet?.kind==='success'){dismissSuccess(sheet.id);after();return;}const returnSheet=['document-share','verification-evidence'].includes(sheet?.kind)?sheet.returnSheet:null;const done=()=>{const refreshSetup=view==='shop'&&sheet?.kind==='profile-verify'&&sheet.phase==='complete';const businessComplete=earnProfileReturn&&sheet?.kind==='verification-result'&&['approved','pending'].includes(sheet.id);if(view==='shop'&&sheet?.kind==='profile-verify')earnProfileReturn=false;sheet=returnSheet;drawer=false;if(refreshSetup||businessComplete){earnProfileReturn=false;showShopStage(refreshSetup&&setupRole==='reseller'&&eligibleFor('reseller')&&!hasEarnAccess('reseller')?'agreement':'setup');after();return;}renderOverlay();if(walletDockPresent&&walletGesturePending)showWalletGestureHint();[...app.querySelectorAll('[data-action]')].find(e=>e.dataset.action===focusReturn)?.focus({preventScroll:true});after();};if(matchMedia('(prefers-reduced-motion: reduce)').matches){done();return;}overlay.firstElementChild?.classList.add('leaving');clearTimeout(closeTimer);closeTimer=setTimeout(done,160);}
function hideWalletGestureHint(){
  walletGestureHint=false;
  clearTimeout(walletGestureTimer);
  walletGestureTimer=null;
  app.querySelector('[data-wallet-gesture-hint]')?.remove();
  app.querySelector('.kamso-dock-button')?.removeAttribute('aria-describedby');
}
function showWalletGestureHint(){
  const button=app.querySelector('.kamso-dock-button');
  if(!button||sheet||drawer||document.hidden||button.matches(':active'))return;
  hideWalletGestureHint();
  walletGesturePending=false;
  walletGestureHint=true;
  const hint=document.createElement('p');
  hint.id='wallet-gesture-hint';
  hint.className='wallet-gesture-hint';
  hint.dataset.walletGestureHint='';
  hint.setAttribute('role','status');
  hint.textContent='Hold and drag up to switch to chat.';
  button.before(hint);
  button.setAttribute('aria-describedby',hint.id);
  walletGestureTimer=setTimeout(hideWalletGestureHint,5000);
}
function wireWallet(){
  if(scenarioMode)return;
  const button=app.querySelector('.kamso-dock-button');
  const toWallet=()=>{voice.stop();showWalletDestination('wallet');};
  const toChat=()=>{hideWalletGestureHint();voice.stop();sheet=null;drawer=false;view='home';render();};
  wirePull(app,app.querySelector('.wallet-link'),toWallet,{tap:true});
  wirePull(app,button,toChat);
  if(!button){
    walletDockPresent=false;
    hideWalletGestureHint();
    clearInterval(walletGestureRepeat);
    return;
  }
  if(walletDockPresent)return;
  walletDockPresent=true;
  walletGesturePending=true;
  showWalletGestureHint();
  walletGestureRepeat=setInterval(showWalletGestureHint,90000);
}

function wireRefresh(){const el=app.querySelector('.thread,.wallet-view,.screen.home,.activity-body');if(!el)return;let y=null;const start=cy=>{y=el.scrollTop<=0?cy:null;};const finish=cy=>{if(y!==null&&cy-y>65)refresh();y=null;};el.addEventListener('touchstart',e=>{if(!e.target.closest('input,textarea,button'))start(e.touches[0].clientY);},{passive:true});el.addEventListener('touchmove',e=>{if(y!==null&&e.touches[0].clientY-y>12)e.preventDefault();},{passive:false});el.addEventListener('touchend',e=>finish(e.changedTouches[0].clientY));}
function beneficiarySuccess(t){if(t.kind!=='send')return '';const saved=savedBeneficiaries.find(r=>r.account===t.accountNumber&&r.bank===t.bank);return '<section class="beneficiary-success"><label class="beneficiary-toggle"><span>Save as a beneficiary<small>Find this recipient faster next time.</small></span><input type="checkbox" role="switch" data-success-save="'+t.id+'" '+(saved?'checked':'')+'></label><div class="beneficiary-nickname" '+(saved?'':'hidden')+'><label for="beneficiary-nickname">Beneficiary name (optional)</label><input id="beneficiary-nickname" data-beneficiary-name="'+t.id+'" value="'+esc(saved?.name||'')+'" placeholder="'+esc(t.accountName)+'" maxlength="60"><small>Leave blank to use '+esc(t.accountName)+'.</small></div></section>';}
function persistBeneficiary(t,name,enabled){if(scenarioMode||!t||t.status!=='paid')return;savedBeneficiaries=enabled?saveBeneficiary(savedBeneficiaries,{name:name.trim()||t.accountName,account:t.accountNumber,bank:t.bank}):savedBeneficiaries.filter(r=>r.account!==t.accountNumber||r.bank!==t.bank);try{localStorage.setItem(BENEFICIARY_STORE,JSON.stringify(savedBeneficiaries));}catch{}}
function completePayment(id){const task=M.findTask(state,id);if(!task||task.status!=='review')return;state=M.approve(state,id);save();sheet={kind:'processing',id};render({scroll:false});renderOverlay();if(M.findTask(state,id).status!=='processing')return;later(()=>{state=failNext?M.fail(state,id):M.settle(state,id,interrupt);save();const done=M.findTask(state,id);sheet=done.status==='paid'?{kind:'success',id}:done.status==='failed'?{kind:'failed',id}:walletPayment?.id===id?{kind:'pending',id}:null;render({scroll:false});if(done.status==='uncertain')scrollToCard(id);announce(done.status==='paid'?'Transaction successful.':done.status==='failed'?'Payment failed.':'Payment is pending confirmation.');},2400);}
function finishAuthentication(id){if(sheet?.kind!=='auth'||sheet.id!==id||sheet.step!=='checking')return;completePayment(id);}
function dismissSuccess(id){const task=M.findTask(state,id);if(task?.status==='paid'){state=M.acknowledgeSuccess(state,id);save();}sheet=null;if(walletPayment?.id===id){walletPayment=null;returnFromService();return;}render({scroll:false});const next=M.current(state).tasks.find(t=>['draft','review'].includes(t.status));scrollToCard(next?.id||id);}

async function smartEarnMonthReport(query){
  if(!hasEarnAccess('reseller'))return 'Complete reseller setup in Earn with Kamso to view your Smart Earn report.';
  const end=M.day(Date.now());
  const period=/\b30 days\b/i.test(query)?'30':'1m';
  const start=earnPeriodStart(period,end);
  try{
    const orders=await earn.loadOrders('reseller',true,()=>false);
    const totals=earn.metrics(undefined,undefined,period,'campaign',orders,end);
    const earnings=new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN'}).format(totals.earnings/100);
    const range=start+' to '+end;
    if(!totals.orders)return 'No Smart Earn orders in this preview from '+range+'.';
    return 'Smart Earn report for '+range+' (Lagos time). '+earnings+' in net earnings. '+totals.earnedUnits+' units sold and '+totals.orders+' recorded orders. These figures come from preview orders.';
  }catch{return 'I couldn’t load your Smart Earn report. Ask for it again to retry.';}
}
function send(text,request){if(request===undefined&&/^(select range|choose dates|date range)$/i.test(text.trim())){rangeError='';open('range');return;}if((!text.trim()&&!attachment)||typing)return;const focused=focusTaskId();const chat=state.current;const originAccount=previewAccount;const caption=text.trim()||'Please look at this photo.';if(attachment){state=M.attachPhoto(state,attachment.url,attachment.name);attachment=null;}state=M.sendUser(state,caption);draft='';view='chat';typing=true;save();render();later(async()=>{const query=request??caption;const report=!scenarioMode&&M.smartEarnMonthRequest(query)?await smartEarnMonthReport(query):null;if(!unlocked||previewAccount!==originAccount||!state.chats.some(item=>item.id===chat)){typing=false;return;}const selected=state.current;state=M.selectChat(state,chat);const previousIds=new Set(M.current(state).tasks.map(t=>t.id));const recipientWasMissing=waitsForChatRecipient(M.findTask(state,focused));state=report===null?M.reply(state,query,phoneBeneficiaries(),focused):M.replySmartEarnReport(state,report);const reply=M.current(state).messages.at(-1);const firstNew=M.current(state).tasks.find(t=>!previousIds.has(t.id));state=M.selectChat(state,selected);typing=false;if(selected===chat){activePurchaseId=firstNew?.id||focused||null;for(const task of M.current(state).tasks){const newTask=!previousIds.has(task.id);if(newTask||task.id===activePurchaseId&&recipientWasMissing)stageChatCard(task.id);}}save();render();if(selected===chat&&reply?.kind==='order-picker'&&reply.reference)void showChatOrderPicker(reply.reference);const question=app.querySelector('.message.assistant.entering .period-choices');if(firstNew&&selected===chat)scrollToCard(firstNew.id);else revealInThread(question?.closest('.message'));announce('Kamso replied.');if(voice.active&&voiceState.mode==='conversation'&&voiceState.phase==='thinking'&&selected===chat&&view==='chat')voice.reply(voiceAnswer());},650);}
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
document.addEventListener('change',e=>{
 if(e.target.id!=='vendor-group-state')return;
 const fee=e.target.form.elements.fee.value;
 if(vendorDeliveryDraft){vendorDeliveryDraft={state:e.target.value,fee};render({scroll:false});app.querySelector('#vendor-group-state')?.focus();}
 else if(sheet?.kind==='vendor-delivery-group'){sheet.state=e.target.value;sheet.group=sheet.group?{...sheet.group,regions:[],delivery:fee}:null;sheet.fee=fee;renderOverlay({animate:false});overlay.querySelector('#vendor-group-state')?.focus();}
});
document.addEventListener('input',e=>{
 const breakdown=e.target.form?.querySelector('[data-profit-breakdown]');
 if(breakdown){const data=new FormData(e.target.form);const margin=Number(data.get('sharedMargin'));const percent=Number(data.get('basePercent')); const reseller=Math.round(margin*percent)/100;breakdown.textContent=margin>0&&percent>0&&percent<=100?'You get '+'₦'+(margin-reseller).toLocaleString('en-NG')+' ('+(100-percent)+'%). Reseller gets '+'₦'+reseller.toLocaleString('en-NG')+' ('+percent+'%), before fees.':'';}
 const input=e.target;
 if(input.matches('#earn-agreement input[name=accept]'))input.form.querySelector('[type=submit]').disabled=!input.checked;
 if(input.matches('[data-category-search]'))for(const choice of overlay.querySelectorAll('.category-choice'))choice.hidden=!choice.textContent.toLowerCase().includes(input.value.trim().toLowerCase());
});
document.addEventListener('submit',e=>{
 if(e.target.id==='vendor-delivery-group-form'&&(sheet?.kind==='vendor-delivery-group'||vendorDeliveryDraft)&&isVendorShop()){
   e.preventDefault();
   const data=new FormData(e.target);
   const regions=[...new Set([...data.getAll('region'),...String(data.get('extra')).split(',').map(s=>s.trim()).filter(Boolean)])];
   const group={id:sheet?.group?.id||crypto.randomUUID(),deliveryState:data.get('state'),delivery:data.get('fee').trim(),regions};
   const other=deliveryGroups(vendor).filter(item=>item.id!==group.id);
   const invalid=Object.values(validateDelivery(group))[0]||(other.some(item=>item.deliveryState===group.deliveryState&&(!item.regions.length||!regions.length||item.regions.some(region=>regions.some(value=>value.toLowerCase()===region.toLowerCase()))))?'This area already has a delivery rate for the selected state.':'');
   if(invalid){e.target.querySelector('[role=alert]').textContent=invalid;return;}
   const groups=deliveryGroups(vendor).some(item=>item.id===group.id)?deliveryGroups(vendor).map(item=>item.id===group.id?group:item):[...other,group];
   saveDeliveryGroups(groups);
   return;
 }
 if(e.target.id==='verification-evidence-form'&&sheet?.kind==='verification-evidence'){
   e.preventDefault();
   const form=e.target;
   const draft=sheet.scope==='vendor'?vendorEvidenceDraft:tierEvidenceDraft;
   const fields=evidenceFields(sheet.item);
   const details=form.elements.details?.value.trim()||'';
   const documentType=form.elements.documentType?.value||'';
   const file=form.elements.document?.files[0]||draft.get(sheet.item)?.file;
   const error=form.querySelector('[role=alert]');
   const source=form.elements.source?.value||'';
   if(fields.source&&!fundingSources.includes(source)){error.textContent='Choose a source of funds.';return;}
   if(fields.documentType&&!documentType){error.textContent='Choose a document type.';return;}
   if((fields.address||source==='Other')&&!details){error.textContent='Enter sample details.';return;}
   if(fields.file&&(!file||!file.size||file.size>10*1024*1024||!/\.(pdf|jpe?g|png)$/i.test(file.name))){error.textContent='Choose a sample PDF, JPG or PNG up to 10 MB.';return;}
   if(fields.director){
     const director=Object.fromEntries(['directorRole','directorName','directorEmail','directorPhone'].map(key=>[key,form.elements[key].value.trim()]));
     director.directorPhone=director.directorPhone.replace(/[\s()-]/g,'');
     if(!director.directorName||!isEmail(director.directorEmail)||!/^(?:\+?234|0)[789]\d{9}$/.test(director.directorPhone)){error.textContent='Enter a name, valid email and Nigerian phone number.';return;}
     Object.assign(sheet,{director,evidenceFile:file,directorChallenge:previewCode()});renderOverlay({animate:false});return;
   }
   draft.set(sheet.item,{details:source&&source!=='Other'?'':details,file,documentType,source});
   const vendorScope=sheet.scope==='vendor';
   const sample=vendorScope?app.querySelector('#vendor-form-evidence input[name=sample]:checked')?.value:null;
   close(()=>{
     if(vendorScope){
       render({scroll:false});
       const selected=[...app.querySelectorAll('#vendor-form-evidence input[name=sample]')].find(input=>input.value===sample);
       if(selected)selected.checked=true;
     }
     if(!vendorScope)render({scroll:false});
     announce('Evidence added.');
   });
   return;
 }
if(e.target.id==='seller-order-help-form'&&sheet?.kind==='seller-order-help'){
  e.preventDefault();const active=sheet;
  if(active.saving)return;
  const form=e.target,feedback=form.querySelector('[role="alert"]');
  active.saving=true;const stop=startButtonLoading(overlay.querySelector('[form="seller-order-help-form"]'));
  void fetch('./api/fulfillment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(form)),action:'seller-support',role:ordersRole,id:active.id})}).then(async response=>{
    const ticket=await response.json();
    if(!response.ok)throw Error(ticket.error||'Could not create ticket.');
    if(sheet===active){open('seller-order-help-complete',ticket.reference);void earn.loadOrders(ordersRole).catch(()=>{});}
  }).catch(error=>{if(sheet===active)feedback.textContent=error.message;}).finally(()=>{active.saving=false;stop();});return;
}
if(e.target.id==='device-auth-form'&&sheet?.kind==='device-auth'){
  e.preventDefault();
  const active=sheet,form=e.target,feedback=form.querySelector('[role=alert]');
  if(active.saving)return;
  active.saving=true;const stop=startButtonLoading(overlay.querySelector('[form="device-auth-form"]'));
  const data=new FormData(form),phone=previewAccount.phone;
  if(!active.confirming){
    active.preferences={signIn:data.has('signIn'),payments:data.has('payments')};
    if(!active.onboarding){active.saving=false;stop();active.confirming=true;renderOverlay({animate:false});overlay.querySelector('[data-passcode-cell]')?.focus();return;}
  }
  void (async()=>{
    try{
      if(!active.onboarding&&!await matchPreviewAccount(phone,[...form.querySelectorAll('[data-passcode-cell]')].map(cell=>cell.value).join(''))){feedback.textContent='That passcode didn’t match.';return;}
      if(sheet!==active)return;
      await updateDeviceAuth(phone,active.preferences);
      if(sheet===active)close(()=>announce('Biometric preferences saved.'));
    }catch(error){if(sheet===active)feedback.textContent=error.name==='NotAllowedError'?'Device setup was cancelled or timed out. Try again.':error.message;}
    finally{form.querySelectorAll('[data-passcode-cell]').forEach(cell=>cell.value='');active.saving=false;stop();}
  })();return;
}
if(e.target.id==='signup-username-form'&&sheet?.kind==='signup-username'){e.preventDefault();const input=e.target.elements.username;const username=input.value.trim();if(!validUsername(username)){input.setAttribute('aria-invalid','true');e.target.querySelector('[role=alert]').textContent='Use 2 to 24 letters, numbers, dots or underscores.';input.focus();return;}finishSignupUsername(username);return;}if(e.target.id==='order-return-form'){
  e.preventDefault();
  const active=sheet;
  if(active?.kind!=='order-return-decision'||active.saving)return;
  const data=new FormData(e.target);
  const error=e.target.querySelector('#order-return-error');
  active.saving=true;
  const stopLoading=startButtonLoading(overlay.querySelector('[form="order-return-form"]'));
  void earn.updateOrderStatus(active.id,undefined,undefined,'decide-return',{decision:data.get('decision'),reason:data.get('reason')}).then(updated=>{
    if(orderOrigin)vendorShopOrders=updated;
    if(sheet===active)close(()=>{render({scroll:false});announce('Return decision recorded.');});
  },problem=>{if(sheet===active)error.textContent=problem.message||'Could not save the decision.';}).finally(()=>{active.saving=false;stopLoading();});
  return;
}if(e.target.id==='order-status-form'){e.preventDefault();void saveOrderStatus(e.target);return;}if(e.target.id==='earn-agreement'){e.preventDefault();if(view!=='shop'||earnStage!=='agreement'||hasEarnAccess(setupRole))return;const next=acceptEnrollment(access,setupRole,eligibleFor(setupRole),new FormData(e.target).has('accept'));if(next!==access&&rememberAccess(next)){if(chatSetupOrigin?.role===setupRole){returnToSetupChat('Agreement accepted. Your '+setupRole+' setup is complete.');return;}showWalletDestination('shop');open('earn-complete');}return;}if(e.target.id==='message-form'){e.preventDefault();send(draft);}});
function syncActionErrors(scope){const slot=[...app.querySelectorAll('.action-errors')].find(el=>el.dataset.errorScope===scope);if(!slot||slot.dataset.validationActive!=='true')return;const task=scope==='service'?null:M.findTask(state,scope);const errors=scope==='service'?validateService(serviceId,serviceDraft,state.balance):task?M.validate(state,task):{};slot.innerHTML=actionErrorContent(errors,{Icon});}
function syncFieldStatus(id,key){const t=M.findTask(state,id);if(!t)return;const input=app.querySelector('[data-task="'+id+'"][data-field="'+key+'"]');if(!input)return;const wrap=input.closest('.form-field');const small=wrap?.querySelector('small');if(!wrap||!small)return;const statusKey=key==='accountNumber'?'accountStatus':key+'Status';const st=t[statusKey]||'unverified';const info=t[key==='accountNumber'?'accountName':key+'Name']||'';const err=(t.errors&&t.errors[key])||t[key==='accountNumber'?'accountError':key+'Error']||'';const ok=st==='verified',bad=st==='invalid'||st==='not-found';wrap.classList.toggle('is-verified',ok);input.setAttribute('aria-invalid',String(bad));if(ok){small.className='field-status ok';small.innerHTML=Icon('CircleCheck')+'<span>'+esc(info||'Verified')+'</span>';}else if(bad){small.className='field-status bad';small.innerHTML=Icon('CircleAlert')+'<span>'+esc(err||'Could not verify this number.')+'</span>';}else{small.className=(t.errors&&t.errors[key])?'field-error':'muted';small.textContent=(t.errors&&t.errors[key])||small.dataset.hint||'';}}
function verifyField(id,key){const t=M.findTask(state,id);if(!t)return;if(key==='accountNumber')state=M.verifyAccount(state,id);else if(key==='phone')state=M.verifyPhone(state,id);else if(key==='meter')state=M.verifyMeter(state,id);save();syncFieldStatus(id,key);syncActionErrors(id);}
document.addEventListener('focusout',e=>{const el=e.target;if(el&&el.dataset&&el.dataset.task&&['accountNumber','phone','meter'].includes(el.dataset.field))verifyField(el.dataset.task,el.dataset.field);});
document.addEventListener('focusin',e=>{if(e.target?.closest?.('.compose-area'))syncComposerState();});
document.addEventListener('focusout',e=>{if(e.target?.closest?.('.compose-area'))later(syncComposerState,0);});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.dataset&&e.target.dataset.task&&['accountNumber','phone','meter'].includes(e.target.dataset.field)){e.preventDefault();verifyField(e.target.dataset.task,e.target.dataset.field);}});
overlay.addEventListener('input',event=>{
  if(event.target.id==='chat-activity-search')overlay.querySelector('#chat-activity-results').innerHTML=activityRows(event.target.value);
});
overlay.addEventListener('input',event=>{const cell=event.target;if(!cell.matches('[data-passcode-cell]'))return;cell.value=cell.value.replace(/\D/g,'').slice(-1);if(cell.value)cell.nextElementSibling?.focus();});
overlay.addEventListener('keydown',event=>{if(event.key==='Backspace'&&event.target.matches('[data-passcode-cell]')&&!event.target.value)event.target.previousElementSibling?.focus();});
overlay.addEventListener('paste',event=>{if(!event.target.matches('[data-passcode-cell]'))return;const values=event.clipboardData.getData('text').replace(/\D/g,'').slice(0,6);if(!values)return;event.preventDefault();const cells=[...overlay.querySelectorAll('[data-passcode-cell]')];cells.forEach((cell,i)=>cell.value=values[i]||'');cells[Math.min(values.length,5)].focus();});
document.addEventListener('input',e=>{if(e.target.id==='customer-search'){customerFilters.query=e.target.value;updateCustomerResults();return;}const searchScope=isVendorShop()?'vendor-'+vendorShopTab:view;if(e.target.dataset.commerceSearch===searchScope&&Object.hasOwn(commerceQueries,searchScope)){updateCommerceSearch(searchScope,e.target.value);return;}if(e.target.id==='chat-search-input'){searchChat(e.target.value);return;}if(e.target.dataset.successSave){const t=M.findTask(state,e.target.dataset.successSave),box=overlay.querySelector('.beneficiary-nickname');if(box)box.hidden=!e.target.checked;persistBeneficiary(t,overlay.querySelector('#beneficiary-nickname')?.value||'',e.target.checked);return;}if(e.target.dataset.beneficiaryName){persistBeneficiary(M.findTask(state,e.target.dataset.beneficiaryName),e.target.value,true);return;}if(e.target.matches('input[data-wpage],input[data-task]')){const input=e.target,key=input.dataset.field||input.dataset.wpage,scope=input.dataset.task||'service',slot=input.parentElement.querySelector('[data-number-actions]');if(slot)slot.outerHTML=numberActions(input.value,key==='account'?'accountNumber':key,scope,{Icon},true);}if(e.target.id==='profile-name'){profileName=e.target.value;profileError='';e.target.setAttribute('aria-invalid','false');const error=overlay.querySelector('#profile-name-error');if(error){error.hidden=true;error.textContent='';}return;}if(e.target.id==='transaction-search'){txFilters.query=e.target.value;txLimit=20;updateHistoryResults();return;}if(/^tx-(start|end|min|max)$/.test(e.target.id)&&sheet?.kind==='tx-filters'){txDraft[e.target.id.slice(3)]=e.target.value;editTransactionFilters('tx-field');return;}if(e.target.id==='range-start')range.start=e.target.value;if(e.target.id==='range-end')range.end=e.target.value;if(e.target.id==='message'){draft=e.target.value;if(voice.active)voice.stop();syncVoice();syncComposerState();e.target.style.height='auto';e.target.style.height=Math.min(e.target.scrollHeight,128)+'px';}
if(e.target.dataset&&e.target.dataset.wpage){serviceDraft[e.target.dataset.wpage]=e.target.value;if(e.target.dataset.wpage==='meter'&&serviceId==='electricity'){serviceDraft.verifiedBill='';serviceDraft.billError='';e.target.closest('.service-field')?.querySelector('[role=alert]')?.replaceChildren();if(serviceDraft.electricityType==='postpaid')serviceDraft.amount='';for(const selector of ['#bill-lookup-result','#bill-payment'])app.querySelector(selector)?.replaceChildren();}if(['account','bank'].includes(e.target.dataset.wpage)){serviceLookupEpoch++;serviceDraft.lookupPhase='';const status=app.querySelector('#transfer-lookup');if(status)status.innerHTML='';}if(serviceErrors[e.target.dataset.wpage]){delete serviceErrors[e.target.dataset.wpage];e.target.closest('.service-field')?.querySelector('.service-field-error')?.remove();e.target.setAttribute('aria-invalid','false');}syncActionErrors('service');return;}if(e.target.id==='transfer-recipient-search'){recipientQuery=e.target.value;app.querySelector('#transfer-recipient-results').innerHTML=transferRows(state.transactions,savedBeneficiaries,recipientTab,recipientQuery,{Icon});return;}if(e.target.id==='chat-order-search'&&sheet?.kind==='chat-order-list'&&!sheet.loading){sheet.query=e.target.value;sheet.offset=0;overlay.querySelector('#chat-order-results').innerHTML=chatOrderResults();return;}if(e.target.id==='chat-beneficiary-search'&&sheet?.kind==='chat-beneficiaries'){sheet.query=e.target.value;sheet.offset=0;overlay.querySelector('#chat-beneficiary-results').innerHTML=chatBeneficiaryResults();return;}if(e.target.id==='recipient-search'){const query=e.target.value.toLowerCase();overlay.querySelectorAll('.recipient-list-row').forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(query));const empty=overlay.querySelector('.recipient-search-empty');if(empty)empty.hidden=[...overlay.querySelectorAll('.recipient-list-row')].some(el=>!el.hidden);return;}if(e.target.id==='option-search'){const q=e.target.value.toLowerCase();overlay.querySelectorAll('.selection-option').forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(q));const empty=overlay.querySelector('.selection-empty');if(empty)empty.hidden=[...overlay.querySelectorAll('.selection-option')].some(row=>!row.hidden);}if(e.target.id==='history-search'){const query=e.target.value.toLowerCase();overlay.querySelectorAll('.history-item').forEach(row=>{const chat=state.chats.find(c=>row.dataset.action==='chat:'+c.id);const content=JSON.stringify(chat||{}).toLowerCase();row.hidden=!content.includes(query);const snippet=row.querySelector('small');if(snippet&&chat){const match=chat.messages.find(m=>m.text?.toLowerCase().includes(query));snippet.textContent=query&&match?match.text.slice(0,110):M.time(chat.createdAt);}});}if(e.target.dataset.task){state=M.updateTask(state,e.target.dataset.task,{[e.target.dataset.field]:e.target.value});save();if(['accountNumber','phone','meter'].includes(e.target.dataset.field))syncFieldStatus(e.target.dataset.task,e.target.dataset.field);syncActionErrors(e.target.dataset.task);refreshChatSuggestions();}});
overlay.addEventListener('change',event=>{
  if(!event.target.matches('[data-publication-choice]')||sheet?.kind!=='vendor-manage-publication'||sheet.saving)return;
  const changed=Array.from(overlay.querySelectorAll('[data-publication-choice]')).some(choice=>choice.checked!==choice.defaultChecked);
  overlay.querySelector('[data-action="vendor-publication-apply"]').disabled=!changed;
});
app.addEventListener('input',event=>{
  const field=event.target.dataset.studioField;
  if(campaignDetailId&&field)earn.updateStudioField(campaignDetailId,field,event.target.value);
});
app.addEventListener('change',event=>{
  if(campaignDetailId&&event.target.hasAttribute('data-studio-file'))earn.showStudioFile(campaignDetailId,event.target.files[0]);
});
document.addEventListener('change',e=>{if(e.target.id==='customer-location'){customerFilters.location=e.target.value;updateCustomerResults();return;}if(e.target.id==='tier-sample'&&tierReview){tierReview.sample=e.target.checked;app.querySelector('[data-action="profile-run-verification"]').disabled=!tierReview.sample||!P.TIERS.find(tier=>tier.id===tierReview.id).checks.every(item=>tierReview.completed.has(item)||tierEvidenceDraft.has(item));}if(e.target.id==='evidence-source'){const other=overlay.querySelector('#evidence-other');other.hidden=e.target.value!=='Other';other.querySelector('input').required=!other.hidden;}if(e.target.id==='verification-evidence-file'&&e.target.files[0])overlay.querySelector('#evidence-file-name').textContent=e.target.files[0].name;if(e.target.id==='file-camera'||e.target.id==='file-library'){const f=e.target.files?.[0];if(!f)return;const reader=new FileReader();reader.onload=()=>{attachment={url:reader.result,name:f.name||'Photo'};close(()=>{render({scroll:false});app.querySelector('#message')?.focus({preventScroll:true});});announce('Photo added to your message.');};reader.onerror=()=>announce('That photo could not be read.');reader.readAsDataURL(f);return;}if(e.target.dataset.task){state=M.updateTask(state,e.target.dataset.task,{[e.target.dataset.field]:e.target.value});save();if(e.target.tagName==='SELECT')render({scroll:false});}});
document.addEventListener('scroll',e=>{const t=e.target;if(!(t instanceof Element))return;if(t.classList.contains('queue-items')||t.classList.contains('suggestions'))syncScrollers();if(t.matches('.thread,.screen,.service-body,.profile-page,.activity-body,.wallet-view,.commerce-page,.commerce-item-scroll,.order-detail-scroll'))syncHeader();},true);
document.addEventListener('click',e=>{const prompt=e.target.closest('[data-prompt]');if(prompt){quick(prompt.dataset.prompt);return;}const target=e.target.closest('[data-action]');if(!target)return;const [action,...rest]=target.dataset.action.split(':'),id=rest.join(':');
if(action==='chat-order-list'){void showChatOrderPicker(id);return;}
if(action==='chat-order-page'&&sheet?.kind==='chat-order-list'){sheet.offset=Math.max(0,Number(id)||0);renderOverlay({animate:false});return;}
if(action==='chat-order-pick'&&sheet?.kind==='chat-order-list'){const order=sheet.orders?.[Number(id)];if(order)selectChatOrder(order);return;}
if(action==='chat-full-order'){
  const entry=M.current(state).messages.find(m=>m.id===id&&m.kind==='order-card-summary'&&m.scope===commerceScope());
  if(entry?.order?.role==='sample'&&scenarioMode)open('chat-sample-order',undefined,{order:entry.order});
  else if(entry)void openChatCommerceOrder(entry.order.role,entry.order.id);
  return;
}
if(action==='chat-saved-list'){open('chat-beneficiaries',undefined,{contacts:id==='bank'?sendBeneficiaries():phoneBeneficiaries(),offset:0,phoneBook:id==='phone',viewOnly:true});return;}
if(action==='chat-withdraw'&&scenarioMode){
  const existing=M.current(state).tasks.find(task=>task.withdrawName&&WAITING.includes(task.status));
  if(existing){activePurchaseId=existing.id;render();scrollToCard(existing.id);return;}
  state=M.reply(state,'Send ₦8,000 to my bank account');
  const task=M.current(state).tasks.at(-1);
  if(task?.kind==='send'){
    state=M.verifyAccount(M.updateTask(state,task.id,{bank:'Access Bank',accountNumber:'1234567890',scannedName:'Tunde Adeyemi',withdrawName:'Tunde Adeyemi'}),task.id);
    activePurchaseId=task.id;render();scrollToCard(task.id);
  }
  return;
}
if(!scenarioMode&&action==='chat-setup'){
  if(id==='personal'){if(profile.tier<3){chatSetupOrigin={chat:state.current,role:id};openTierReview(profile.tier+1);}return;}
  if(!['reseller','vendor'].includes(id))return;
  chatSetupOrigin={chat:state.current,role:id};setupRole=id;showShopStage('setup');
  if(profile.tier<3||id==='vendor'&&vendor.status!=='approved')app.querySelector('[data-action="earn-verify"]')?.click();
  else if(eligibleFor(id)&&!hasEarnAccess(id))showShopStage('agreement');
  return;
}
if(!scenarioMode&&action==='chat-live-earnings'){showWalletDestination('wallet');return;}
if(action==='chat-quick'){const task=M.findTask(state,id);if(task?.kind!=='send'||!['draft','review'].includes(task.status))return;if(!task.bank)open('choose',id,{key:'bank'});else if(!task.accountNumber){state=M.verifyAccount(M.updateTask(state,id,{accountNumber:'1234567890'}),id);save();patchPurchase(id);}return;}
if(scenarioMode&&!scenarioActions.has(action))return;
if(action==='profile-overview'&&earnProfileReturn&&view==='profile'){returnToEarn();return;}
if(action==='earn-return'&&earnProfileReturn){
  if(view==='profile'&&profileTab==='vendor'&&vendorStage==='details'&&vendor.status==='draft'){
    const form=app.querySelector('#vendor-form-details');
    if(form){const data=new FormData(form);saveVendor({...vendor,fields:{name:data.get('name'),entity:data.get('entity')||'',category:data.get('category')}});}
  }
  returnToEarn();return;
}
if(action==='earn'){
  if(!hasEarnAccess(access.role)){open('earn-choose-role');return;}
  showWalletDestination('shop');return;
}
if(action==='earn-choose'&&sheet?.kind==='earn-choose-role'&&['reseller','vendor'].includes(id)){
  if(rememberAccess({...access,role:id}))close(()=>{setupRole=id;showShopStage('setup');});
  return;
}
if(action==='earn-period'&&view==='wallet'&&hasEarnAccess(access.role)){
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
if(action==='earn-vendor-inventory'&&hasEarnAccess('vendor')){vendorShopTab='inventory';showWalletDestination('shop');return;}
if(action==='earn-vendor-sales'&&hasEarnAccess('vendor')){vendorShopTab='sales';Object.assign(vendorDates['vendor-sales'],{period:earnPeriod,start:'',end:''});showWalletDestination('shop');return;}
if(action==='earn-sales'&&hasEarnAccess('reseller')){
  if(view==='wallet')walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;
  view='analytics';render();focusShopHeading();refreshEarnStats();return;
}
if(view==='analytics'&&action==='analytics-period'&&['today','7','30','all'].includes(id)){
  Object.assign(analyticsFilters,{period:id,start:'',end:''});render({scroll:false});app.querySelector(`[data-action="analytics-period:${id}"]`)?.focus({preventScroll:true});return;
}
if(action==='earn-role-picker'&&canSwitchEarnRole()&&['wallet','shop','profile'].includes(view)){
  open('role-picker');return;
}
if(action==='earn-select-role'&&sheet?.kind==='role-picker'&&canSwitchEarnRole()&&hasEarnAccess(id)){
  if(access.role===id){close();return;}
  if(!rememberAccess({...access,role:id}))return;
  const fromWallet=view==='wallet';
  close(()=>{
    if(fromWallet&&hasEarnAccess(id))showWalletDestination('wallet');
    else showWalletDestination('shop');
  });return;
}
if(action==='vendor-category'&&vendorStage==='details'){
  open('vendor-category',undefined,{category:app.querySelector('#vendor-form-details [name=category]')?.value});return;
}
if(action==='vendor-category-select'&&sheet?.kind==='vendor-category'&&categories.includes(id)){
  const form=app.querySelector('#vendor-form-details');
  form.elements.category.value=id;
  const trigger=form.querySelector('#seller-category');
  trigger.querySelector('span').textContent=id;trigger.setAttribute('aria-invalid','false');
  form.querySelector('#seller-error-category')?.remove();close(()=>trigger.focus());return;
}
if(action==='evidence-edit'){
  const [scope,index]=id.split(':');
  const parent=sheet;
  const requirements=scope==='vendor'&&profileTab==='vendor'&&vendorStage==='evidence'?evidenceFor(vendor.type):
    scope==='tier'&&tierReview?.phase==='ready'&&tierReview.id===profile.tier+1?P.TIERS.find(tier=>tier.id===tierReview.id)?.checks:null;
  const item=requirements?.[Number(index)];
  if(scope==='tier'&&tierReview?.completed.has(item))return;
  if(scope==='vendor'&&vendor.status==='correction'&&item!==requirements?.at(-1))return;
  if(item)open('verification-evidence',undefined,{item,scope,returnSheet:parent});
  return;
}
if(action==='earn-roles'){showWalletDestination('wallet');open('earn-choose-role');return;}
if(action==='earn-setup'){showShopStage('setup');return;}
if(action==='earn-add-role'&&view==='shop'&&hasEarnAccess(access.role)&&!canSwitchEarnRole()){
  open('earn-role-intro',otherEarnRole());return;
}
if(action==='earn-add-role-continue'&&sheet?.kind==='earn-role-intro'&&view==='shop'&&!canSwitchEarnRole()){
  const role=sheet.id;
  close(()=>{setupRole=role;showShopStage('setup');});return;
}
if(action==='earn-role'&&earnStage==='roles'&&['reseller','vendor'].includes(id)){if(rememberAccess({...access,role:id})){setupRole=id;showShopStage('setup');}return;}
if(action==='preview-email'&&emailVerificationPending()){open('preview-email');return;}
if(action==='preview-email-send'&&sheet?.kind==='preview-email'&&!sheet.challenge){
  const field=overlay.querySelector('#preview-email-address');
  if(field){
    const email=field.value.trim().toLowerCase();
    if(!isEmail(email)){overlay.querySelector('#preview-email-error').textContent='Enter a valid email address.';field.focus();return;}
    sheet.email=email;
  }
  sheet.challenge=previewCode();renderOverlay({animate:false});overlay.querySelector('#verification-code')?.focus({preventScroll:true});return;
}
if(action==='signup-username-skip'&&sheet?.kind==='signup-username'){finishSignupUsername('');return;}
if(action==='earn-credits'){
  open('earn-credits');const active=sheet;
  void ensureWelcomeCredits().then(()=>{if(sheet===active)renderOverlay({animate:false});},()=>{if(sheet===active){active.error=true;renderOverlay({animate:false});}});
  return;
}
if(action==='welcome-claim'&&sheet?.kind==='welcome-tour'){grantWelcome(target);return;}
if(action.startsWith('tour-')&&sheet?.kind==='welcome-tour'){
  if(action==='tour-mic'){startTourMic();return;}
  if(action==='tour-done'||action==='tour-fund'){
    try{localStorage.setItem(welcomeTourKey(),'done');}catch{}
    close(()=>{if(action==='tour-fund')open('add-money');});return;
  }
  if(action==='tour-finish'){finishTourMic();return;}
  if(action==='tour-skip')sheet.step='mic';
  if(action==='tour-next')sheet.step=nextTourStep(sheet.step);
  renderOverlay();loadTourBody();return;
}
if(action==='earn-agreement'&&eligibleFor(setupRole)){showShopStage('agreement');return;}
if(action==='earn-business-edit'&&earnStage==='setup'&&setupRole==='vendor'&&profile.tier>=3&&vendor.status==='draft'&&vendor.type){
  if(!['type','details','evidence'].includes(id)||(id==='evidence'&&vendor.step!=='evidence'))return;
  earnProfileReturn=true;profileReturn='shop';view='profile';showVendor(id);return;
}
if(action==='earn-verify'){
  if(profile.tier<3){
    earnProfileReturn=true;
    openTierReview(profile.tier+1);return;
  }
  earnProfileReturn=true;profileReturn='shop';view='profile';
  if(setupRole==='vendor'&&profile.tier>=3)showVendor(vendor.status==='draft'?vendor.step:'workspace');
  else {profileTab='tiers';render();}
  return;
}
if(action==='vendor-shop-tab'&&isVendorShop()&&vendorShopTabs.some(([key])=>key===id)&&(id!=='combined'||hasEarnAccess('reseller'))){
  vendorShopTab=id;
  if(!['inventory','combined'].includes(id)&&vendorShopStatus!=='loading')refreshVendorShop();
  render({scroll:false});
  app.querySelector(`[data-action="vendor-shop-tab:${id}"]`)?.focus({preventScroll:true});
  return;
}
if(action==='vendor-inventory-type'&&isVendorShop()&&vendorShopTab==='inventory'&&vendorInventoryTypes.some(([type])=>type===id)){
  vendorInventoryType=id;updateCommerceSearch('vendor-inventory',commerceQueries['vendor-inventory']);
  for(const item of app.querySelectorAll('[data-action^="vendor-inventory-type:"]'))item.setAttribute('aria-pressed',String(item.dataset.action==='vendor-inventory-type:'+id));
  return;
}
if(action==='vendor-shop-period'&&isVendorShop()&&vendorActivityPeriods.some(([key])=>key===id)){
  const filters=vendorDates['vendor-'+vendorShopTab];
  if(!filters)return;
  Object.assign(filters,{period:id,start:'',end:''});render({scroll:false});
  app.querySelector(`[data-action="vendor-shop-period:${id}"]`)?.focus({preventScroll:true});return;
}
if(action==='vendor-shop-refresh'&&isVendorShop()){
  refreshVendorShop();render({scroll:false});return;
}
if(action==='vendor-shop-order'&&isVendorShop()&&vendorShopOrders.some(order=>order.id===id)){
  const origin={tab:vendorShopTab,id,scroll:app.querySelector('.commerce-page')?.scrollTop||0};
  ++ordersRequest;
  ++vendorShopRequest;
  earn.useOrderHistory('vendor',vendorShopOrders);
  orderOrigin=origin;orderDetailPending=true;ordersRole='vendor';selectedOrder=id;view='orders';
  renderOrderDestination();
  later(()=>{if(view==='orders'&&orderOrigin===origin){orderDetailPending=false;renderOrderDestination();}},previewDelay);
  return;
}
if(['vendor-keep-draft','vendor-drop-draft'].includes(action)&&sheet?.kind==='vendor-new-exit'){
  if(action==='vendor-drop-draft'){
    const file=vendor.listing.digitalFileId;
    if(!saveVendor({...vendor,listing:emptyListing(),listingId:''}))return;
    discardUnusedDigitalFile(file);
  }
  close(leaveVendorListing);return;
}
if(action==='vendor-resume-draft'&&sheet?.kind==='vendor-listing-kind'&&hasEarnAccess('vendor')){
  if(vendor.unfinishedListing&&!saveVendor({...vendor,listing:vendor.unfinishedListing,listingId:'',unfinishedListing:undefined}))return;
  close(()=>{vendorListingFromEarn=true;earnProfileReturn=true;profileReturn=view==='wallet'?'wallet':'shop';view='profile';showVendor('listing');});return;
}
if(((action==='vendor-select-listing-kind'&&sheet?.kind==='vendor-listing-kind')||(action==='vendor-start-new'&&sheet?.kind==='vendor-replace-draft'))&&hasEarnAccess('vendor')&&['physical','digital'].includes(id)){
  if(action==='vendor-select-listing-kind'&&(vendor.unfinishedListing||!vendor.listingId&&hasListingChanges(vendor))){open('vendor-replace-draft',id);return;}
  const previousFile=vendor.unfinishedListing?.digitalFileId||vendor.listing.digitalFileId;
  if(saveVendor({...vendor,unfinishedListing:undefined,listing:emptyListing(id),listingId:''})){
    discardUnusedDigitalFile(previousFile);
    close(()=>{
      vendorListingFromEarn=true;earnProfileReturn=true;profileReturn=view==='wallet'?'wallet':'shop';
      view='profile';showVendor('listing');
    });
  }
  return;
}
if(action==='vendor-discard-edit-confirm'&&sheet?.kind==='vendor-discard-edit'&&vendorStage==='listing'){
  const saved=vendor.listings.find(item=>item.id===sheet.id);
  const file=vendor.listing.digitalFileId;
  if(saved&&saveVendor({...vendor,listing:saved,listingId:saved.id})){discardUnusedDigitalFile(file);close(leaveVendorListing);}
  else overlay.querySelector('[data-discard-edit-error]').textContent='Could not discard the changes. Try again.';
  return;
}
if(action==='vendor-set-format'&&sheet?.kind==='vendor-digital-format'&&vendorStage==='listing'){
  const choice=digitalFormats.find(([key])=>key===id);
  if(choice&&saveVendor({...vendor,listing:{...vendor.listing,variant:choice[1]}})){
    const {variant,...errors}=vendorErrors;
    close(()=>{showVendor('listing',errors);app.querySelector('#seller-variant')?.focus({preventScroll:true});});
  }
  return;
}
if(['vendor-publish-listing','vendor-withdraw-listing'].includes(action)&&view==='profile'&&profileTab==='vendor'&&vendorStage==='preview'&&hasEarnAccess('vendor')&&vendor.listingId&&!hasListingChanges(vendor)){
  open('vendor-publication',vendor.listingId,{command:action==='vendor-withdraw-listing'?'withdraw':'publish'});
  return;
}
if(action==='vendor-publication-delivery'&&['vendor-publication','vendor-manage-publication'].includes(sheet?.kind)&&hasEarnAccess('vendor')){
  const publication=sheet;
  const originView=view;
  close(()=>{
    deliverySettingsReturn=()=>{view=originView;sheet=publication;render();};
    view='shop';vendorDeliveryOpen=true;render();focusShopHeading();
  });return;
}
if(action==='vendor-delivery-settings'&&isVendorShop()){vendorDeliveryOpen=true;render();return;}
if(action==='vendor-delivery-back'&&vendorDeliveryOpen){vendorDeliveryOpen=false;const back=deliverySettingsReturn;deliverySettingsReturn=null;if(back)back();else render();return;}
if(action==='vendor-delivery-add-back'&&vendorDeliveryDraft){vendorDeliveryDraft=null;render();return;}
if(action==='vendor-delivery-group'&&vendorDeliveryOpen){
 if(!id){vendorDeliveryDraft={state:'',fee:''};render();focusShopHeading();return;}
 const group=deliveryGroups(vendor).find(item=>item.id===id);
 open(action,id,{group,state:group?.deliveryState||''});return;
}
if(action==='vendor-delivery-remove'&&sheet?.kind==='vendor-delivery-group'&&sheet.group){
 saveDeliveryGroups(deliveryGroups(vendor).filter(item=>item.id!==sheet.group.id));return;
}
if(action==='vendor-manage-publication'&&isVendorShop()&&vendor.listings.length){open(action);return;}
if(action==='vendor-publication-confirm'&&sheet?.kind==='vendor-publication'&&hasEarnAccess('vendor')){
  const listing=vendor.listings.find(item=>item.id===sheet.id);
  if(listing)void publishVendorListings([{listing,publish:sheet.command!=='withdraw'}],target);
  return;
}
if(action==='vendor-publication-apply'&&sheet?.kind==='vendor-manage-publication'&&hasEarnAccess('vendor')){
  const changes=Array.from(overlay.querySelectorAll('[data-publication-choice]'),choice=>{
    const listing=vendor.listings.find(item=>item.id===choice.dataset.publicationChoice);
    return listing&&Boolean(listing.publication)!==choice.checked?{listing,publish:choice.checked}:null;
  }).filter(Boolean);
  void publishVendorListings(changes,target);
  return;
}
if(action==='catalogue-retry'&&['catalogue','shop'].includes(view)){void loadPublishedCatalogue().finally(startButtonLoading(target));return;}
if(action==='vendor-remove-listing'&&view==='profile'&&profileTab==='vendor'&&vendorStage==='preview'&&vendor.listingId&&!vendor.listing.publication){open('vendor-remove-confirm',vendor.listingId);return;}
if(action==='vendor-remove-confirm'&&sheet?.kind==='vendor-remove-confirm'&&sheet.id===id&&vendor.listingId===id){
  const file=vendor.listings.find(listing=>listing.id===id)?.digitalFileId;
  const draftFile=vendor.listing.digitalFileId;
  const listings=vendor.listings.filter(listing=>listing.id!==id);
  if(saveVendor({...vendor,listings,listing:emptyListing(),listingId:''})){discardUnusedDigitalFile(file);if(file!==draftFile)discardUnusedDigitalFile(draftFile);close(()=>{leaveVendorListing();announce('Listing removed.');});}
  else overlay.querySelector('[data-remove-listing-error]').textContent='Could not remove the listing. Try again.';
  return;
}
if(action==='vendor-shop-listing'&&isVendorShop()){
  const listing=vendor.listings.find(item=>item.id===id);
  if(!listing)return;
  if(vendor.listingId&&hasListingChanges(vendor)){announce('Save or discard your listing edits first.');return;}
  const unfinishedListing=!vendor.listingId&&hasListingChanges(vendor)?vendor.listing:vendor.unfinishedListing;
  if(saveVendor({...vendor,unfinishedListing,listing,listingId:id})){
    vendorListingFromEarn=true;earnProfileReturn=true;profileReturn='shop';view='profile';showVendor('preview');
  }
  return;
}
if(['earn-vendor-manage','earn-vendor-listing'].includes(action)&&hasEarnAccess('vendor')){
  if(view==='wallet')walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;
  const adding=action==='earn-vendor-listing';
  if(adding){open('vendor-listing-kind');return;}
  vendorListingFromEarn=adding;earnProfileReturn=true;profileReturn=view==='wallet'?'wallet':'shop';
  view='profile';showVendor(adding?'listing':'workspace');return;
}
if(action==='earn-complete-shop'&&sheet?.kind==='earn-complete'){close(()=>showWalletDestination('shop'));return;}
if(action==='earn-complete-catalogue'&&sheet?.kind==='earn-complete'){openEarnDestination('earn-success-catalogue');return;}
if(action==='earn-success-catalogue'&&view==='shop'&&earnStage==='success'&&hasEarnAccess(access.role)){openEarnDestination(action);return;}
if(['earn-open-catalogue','earn-profit-catalogue'].includes(action)&&hasEarnAccess('reseller')){
  if(action==='earn-profit-catalogue'&&view==='shop'){
    const workspace=target.closest('.shop-campaign');
    if(workspace){
      workspace.setAttribute('aria-busy','true');
      workspace.innerHTML='<p role="status">Finding products with profit sharing…</p><span class="skeleton-line"></span><span class="skeleton-line"></span>';
      later(()=>{if(workspace.isConnected&&view==='shop')openEarnDestination(action);},400);
      return;
    }
  }
  openEarnDestination(action==='earn-profit-catalogue'?action:'earn-catalogue');return;
}
if(action==='earn-catalogue-back'&&view==='catalogue'){
  if(catalogueFromSuccess){showWalletDestination('shop');return;}
  if(catalogueFromSmart){openEarnDestination('earn-smart');return;}
  showShopStage();app.querySelector('[data-action="earn-open-catalogue"]')?.focus({preventScroll:true});return;
}
if(action==='earn-toggle-profit'&&view==='catalogue'){
  catalogueProfitOnly=!catalogueProfitOnly;
  render({scroll:false});
  app.querySelector('[data-action="earn-toggle-profit"]')?.focus({preventScroll:true});return;
}
if(action==='earn-product-kind'&&Object.hasOwn(productKinds,view)&&['all','physical','digital'].includes(id)){
  if(productKinds[view]===id)return;
  productKinds[view]=id;render({scroll:false});
  app.querySelector(`[data-action="earn-product-kind:${id}"]`)?.focus({preventScroll:true});return;
}
if(action==='earn-filter'&&Object.hasOwn(shopFilters,view)&&(id==='all'||categories.includes(id))){
  shopFilters[view]=id;render({scroll:false});app.querySelector('[data-action="earn-filter:'+id+'"]')?.focus({preventScroll:true});return;
}
if(action==='commerce-search-clear'){
  const field=app.querySelector('#commerce-search');
  if(field){field.value='';updateCommerceSearch(field.dataset.commerceSearch,'');field.focus({preventScroll:true});}
  return;
}
if(action==='date-filter'||action==='date-filter-clear'){
  const filters=dateFiltersFor(id);
  if(!filters||(id==='sales'&&view!=='analytics')||(id==='orders'&&(view!=='orders'||selectedOrder))||
    (id.startsWith('vendor-')&&(!isVendorShop()||id!=='vendor-'+vendorShopTab)))return;
  if(action==='date-filter'){open('date-filter',id);return;}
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
  const scope=sheet.id,filters=dateFiltersFor(scope);
  Object.assign(filters,{start,end,period:start||end?'custom':'all'});
  close(()=>{render({scroll:false});app.querySelector('[data-action="date-filter:'+scope+'"]')?.focus();});return;
}
if(action==='order-source'&&view==='orders'&&!selectedOrder){open('order-source');return;}
if(action==='chat-activity-all'){open('chat-activity-all');return;}
if(action==='chat-activity'){openActivityChat(id);return;}
if(action==='chat-commerce-order'){const [role,orderId]=id.split(':');void openChatCommerceOrder(role,orderId);return;}
if(action==='chat-bought-orders'){ordersSide='bought';commerceQueries.orders='';showWalletDestination('orders');return;}
if(action==='bought-order-period'&&view==='orders'&&['all','today','7d','1m'].includes(id)){boughtOrderPeriod=id;render({scroll:false});app.querySelector('[data-action="bought-order-period:'+id+'"]')?.focus({preventScroll:true});return;}
if(action==='orders-side'&&view==='orders'&&['bought','sold'].includes(id)){ordersSide=id;commerceQueries.orders='';selectedOrder='';render({scroll:false});app.querySelector('[data-action="orders-side:'+id+'"]')?.focus();return;}
if(action==='order-source-select'&&sheet?.kind==='order-source'&&orderChannels.some(([key])=>key===id)){
  orderFilters.channel=id;close(()=>{render({scroll:false});app.querySelector('[data-action="order-source"]')?.focus({preventScroll:true});});return;
}
if(view==='orders'&&!selectedOrder&&(
  action==='order-group'&&['all','open','delivered','cancelled'].includes(id)||
  action==='order-period'&&orderPeriods.some(([key])=>key===id)
)){
  if(action==='order-group')orderFilters.group=id;
  else Object.assign(orderFilters,{period:id,start:'',end:''});
  render({scroll:false});
  app.querySelector(`[data-action="${action}:${id}"]`)?.focus({preventScroll:true});return;
}
if(action==='earn-campaign-detail'&&view==='shop'&&shopTab==='smart'&&earn.campaignRecord(id)){
  campaignDetailId=id;render();focusShopHeading();refreshSmartEarn();return;
}
if(action==='earn-campaign-back'&&view==='shop'&&campaignDetailId){
  const previous=campaignDetailId;
  campaignDetailId='';render();
  app.querySelector(`[data-action="earn-campaign-detail:${previous}"]`)?.focus({preventScroll:true});
  return;
}
if(action==='earn-campaign-manage'&&view==='shop'&&campaignDetailId===id){
  open(action,id);return;
}
if(action==='earn-campaign-command'&&sheet?.kind==='earn-campaign-manage'){
  sheet.command=id;renderOverlay({animate:false});return;
}
if(action==='earn-campaign-apply'&&sheet?.kind==='earn-campaign-manage'){
  const pending=sheet;
  const stopLoading=startButtonLoading(target);
  const status=overlay.querySelector('[data-campaign-error]');
  if(status)status.textContent='Updating campaign…';
  void earn.manageCampaign(pending.id,pending.command).then(()=>{
    if(sheet!==pending){if(view==='shop'&&shopTab==='smart'&&!sheet)render({scroll:false});return;}
    close(()=>{render({scroll:false});focusShopHeading();announce('Campaign updated.');});
  },error=>{
    if(sheet!==pending)return;
    if(status)status.textContent=error.message;
  }).finally(stopLoading);
  return;
}
if(action==='earn-product-campaign'&&hasEarnAccess('reseller')&&(!id||earn.campaignRecord(earn.currentCampaignId())?.product===id)){
  if(earn.currentCampaignId())openEarnDestination(action);
  else openEarnDestination('earn-smart');
  return;
}
if(action==='earn-studio-video'&&campaignDetailId){void earn.previewSavedVideo(campaignDetailId,id);return;}
if(action==='earn-studio-create'&&campaignDetailId){void earn.makeStudioVideo(campaignDetailId);return;}
if(action==='earn-studio-copy'&&campaignDetailId){void earn.copyStudioCaption(campaignDetailId);return;}
if(action==='earn-campaign-tab'&&view==='shop'&&shopTab==='smart'&&['available','past'].includes(id)){
  earn.setCampaignTab(id);render({scroll:false});app.querySelector('[data-action="earn-campaign-tab:'+id+'"]')?.focus();return;
}
if(action==='customer-detail'&&view==='shop'&&shopTab==='customers'&&hasEarnAccess('reseller')&&customerRecords.some(item=>item.id===id)){customerId=id;render();focusShopHeading();return;}
if(action==='customer-back'&&shopTab==='customers'){const previous=customerId;customerId='';render();app.querySelector('[data-action="customer-detail:'+previous+'"]')?.focus();return;}
if(action==='customers-retry'&&shopTab==='customers'&&hasEarnAccess('reseller')){void loadCustomers();return;}
if(action==='earn-tab'&&hasEarnAccess('reseller')&&['shop','smart','customers'].includes(id)){
  shopTab=id;shopItem=null;campaignDetailId='';customerId='';if(id==='customers'){void loadCustomers();app.querySelector('[data-action="earn-tab:customers"]')?.focus();return;}render();app.querySelector('[data-action="earn-tab:'+id+'"]')?.focus();
  if(id==='smart')refreshSmartEarn();
  return;
}
if(action==='earn-item'&&hasEarnAccess(access.role)&&offerById(id)){
  shopListScroll=app.querySelector('.commerce-page')?.scrollTop||0;
  shopItem=id;render();focusShopHeading();refreshEarnStats();
  if(view==='shop')void earn.refreshSmartAccess().then(()=>{if(view==='shop'&&shopItem===id&&!sheet)render({scroll:false});});
  return;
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
if(action==='dock'&&walletViews.includes(id)){
  if(view!==id&&id==='shop'){
    earn.setCampaignTab('available');shopTab='shop';vendorShopTab='inventory';vendorInventoryType='all';shopFilters.shop='all';shopListScroll=0;
    for(const key of ['shop','vendor-inventory','vendor-sales','vendor-returns'])commerceQueries[key]='';
    for(const dates of Object.values(vendorDates))Object.assign(dates,{period:'all',start:'',end:''});
  }
  if(view!==id&&id==='orders'){
    commerceQueries.orders='';Object.assign(orderFilters,{group:'all',period:'all',start:'',end:'',channel:'all'});
  }
  if(view!==id&&id==='transactions'){txFilters=H.emptyFilters();txLimit=20;}
  if(id==='orders'){ordersSide='';commerceQueries.orders='';boughtOrderPeriod='all';}
  showWalletDestination(id);return;
}
if(view==='orders'&&ordersRole==='vendor'&&selectedOrder&&action==='order-return-decision'){open(action,selectedOrder);return;}
if(view==='orders'&&ordersRole==='vendor'&&selectedOrder&&action==='order-return-acknowledge'){
  if(target.disabled)return;
  const id=selectedOrder;
  const stopLoading=startButtonLoading(target);
  void earn.updateOrderStatus(id,undefined,undefined,'acknowledge-return').then(updated=>{
    if(orderOrigin)vendorShopOrders=updated;
    if(view==='orders'&&selectedOrder===id){render({scroll:false});announce('Return request acknowledged.');}
  },error=>{
    const feedback=target.parentElement?.querySelector('[data-return-review-error]');
    if(feedback)feedback.textContent=error.message||'Could not acknowledge the return.';
  }).finally(stopLoading);
  return;
}
if(action==='seller-order-help'&&sheet?.kind==='order-track'&&selectedOrder){open('seller-order-help',selectedOrder);return;}
if(action==='seller-order-help-back'&&sheet?.kind==='seller-order-help'&&selectedOrder){open('order-track',selectedOrder);return;}
if(view==='orders'&&['earn-order','order-list','order-track','order-update'].includes(action)){
  if(selectedOrder&&(action==='order-track'||(action==='order-update'&&ordersRole==='vendor'))){open(action,selectedOrder);return;}
  if(action==='earn-order')selectedOrder=id;
  if(action==='order-list'){
    if(orderOrigin){
      const previous=orderOrigin;
      if(previous.chat){state=M.selectChat(state,previous.chat);selectedOrder='';orderOrigin=null;view='chat';save();render();return;}
      vendorShopTab=previous.tab;
      showWalletDestination('shop');
      app.querySelector('.commerce-page')?.scrollTo({top:previous.scroll});
      app.querySelector(`[data-action="vendor-shop-order:${previous.id}"]`)?.focus({preventScroll:true});
      return;
    }
    selectedOrder='';
  }
  renderOrderDestination();return;
}
if(action==='vendor-order-list'&&vendor.status==='approved'){showWalletDestination('orders','vendor');return;}
if(action==='vendor-preview-link'&&vendor.status==='approved'){
  const stopLoading=startButtonLoading(target);
  void earn.vendorPreview(vendor.type==='group'?vendor.fields.entity:vendor.fields.name)
    .then(()=>{open('earn-link');if(isVendorShop())refreshVendorShop();},()=>announce('Could not create the preview shop link.')).finally(stopLoading);
  return;
}
if(action==='copy-bill-token'){const token=M.findRecord(state,id)?.sampleToken;if(token)navigator.clipboard.writeText(token.replaceAll(' ','')).then(()=>announce('Sample token copied.')).catch(()=>announce('Copy is unavailable. Select the token on the receipt.'));return;}
if(action==='wallet-voice' && (walletViews.includes(view)||view==='catalogue') && !sheet){
  if(typing){announce('Wait for Kamso to finish replying, then try voice again.');return;}
  hideWalletGestureHint();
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
  if((access.role!=='reseller'||!hasEarnAccess('reseller'))&&!(action==='earn-copy'&&vendor.status==='approved'&&sheet?.kind==='earn-link')){showShopStage(access.role?'setup':'roles');return;}
  void earn.act(action,id,openEarnDestination,announce,target);return;
}
if(['profile','history','new-chat','review','pay','choose','attach','account','updates','transactions'].includes(action)&&voice.active)voice.stop();
if(action==='dictate'){if(voice.active&&voiceState.mode==='dictation')voice.stop();else voice.start('dictation');return;}
if(action==='profile-avatar'){open('profile-avatar');return;}if(action==='avatar'||action==='avatar-shuffle'){const choices=P.AVATARS.filter(a=>a.id!==profile.avatar?.id),selected=action==='avatar'?P.AVATARS.find(a=>a.id===id):choices[Math.floor(Math.random()*choices.length)];if(selected)updateAvatar({kind:'emoji',id:selected.id});return;}if(action==='profile-avatar-reset'){updateAvatar('');close();return;}if(action==='profile-avatar-upload'){const input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';input.onchange=()=>{const file=input.files?.[0];if(!file)return;if(file.size>1400000){announce('Choose an image smaller than 1.4 MB.');return;}const reader=new FileReader();reader.onload=()=>{updateAvatar(reader.result);close();};reader.readAsDataURL(file);};input.click();return;}if(action==='chat-search'){const existing=app.querySelector('.chat-search-bar');if(existing){existing.remove();searchChat('');return;}app.querySelector('.conversation-header').insertAdjacentHTML('beforeend','<div class="chat-search-bar"><input id="chat-search-input" type="search" placeholder="Search this conversation" aria-label="Search this conversation"><small id="chat-search-count" role="status"></small>'+IB('Previous result','chat-search-prev','ChevronUp')+IB('Next result','chat-search-next','ChevronDown')+'</div>');app.querySelector('#chat-search-input').focus();return;}if(action==='chat-search-next'||action==='chat-search-prev'){searchChat(app.querySelector('#chat-search-input')?.value||'',action==='chat-search-next'?1:-1);return;}if(action==='chat-more'){open('chat-more');return;}if(action==='reward-remind'){setRewardReminder(target);return;}if(action==='reward-return-start'){close(()=>{updateRewardHint();app.querySelector('.dashboard-name')?.focus({preventScroll:true});announce('Tap your name to unlock today’s reward.');});return;}if(action==='reward-notification'){view='home';sheet=null;render();open('reward-next');return;}if(action==='updates'){if(rewardReminders.notifications.some(n=>!n.read)){rewardReminders={...rewardReminders,notifications:rewardReminders.notifications.map(n=>({...n,read:true}))};persistRewardReminders(rewardReminders);syncNotificationButton();}open('updates');return;}if(action==='reward-receive'){receiveDailyReward(target);return;}if(action==='reward-sound'){rewardSound=!rewardSound;try{localStorage.setItem('kamso-reward-sound',String(rewardSound));}catch{}const next=document.createElement('template');next.innerHTML=overlayData().body;const sound=next.content.querySelector('.reward-sound');if(sound){target.innerHTML=sound.innerHTML;target.setAttribute('aria-pressed',sound.getAttribute('aria-pressed'));}return;}if(action==='name-colour'){if(rewardUnlocking||rewardClaiming||sheet?.kind==='reward')return;tapDailyReward();nameColor=(nameColor+1)%namePalette.length;target.style.setProperty('--badge-color',namePalette[nameColor]);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)target.animate([{transform:'scale(1)',borderRadius:'14px'},{transform:'scale(1.045)',borderRadius:'19px',offset:.5},{transform:'scale(1)',borderRadius:'14px'}],{duration:400,easing:'cubic-bezier(.22,1,.36,1)'});return;}
if(action==='repeat'||action==='success-repeat'||action==='retry'){if(action==='success-repeat'){state=M.acknowledgeSuccess(state,id);sheet=null;}state=M.repeatPurchase(state,id);activePurchaseId=M.current(state).tasks.at(-1)?.id;walletPayment=null;view='chat';sheet=null;save();render();scrollToCard(activePurchaseId);return;}if(action==='number-clear'||action==='number-recent'||action==='number-contact'){const [scope,key]=id.split(':');if(action==='number-clear'){if(scope==='service'){serviceDraft[key==='accountNumber'?'account':key]='';serviceDraft.lookupPhase='';patchService();}else{state=M.updateTask(state,scope,{[key]:''});save();patchPurchase(scope);}const input=scope==='service'?app.querySelector('[data-wpage="'+(key==='accountNumber'?'account':key)+'"]'):app.querySelector('[data-task="'+scope+'"][data-field="'+key+'"]');input?.focus({preventScroll:true});return;}open('recipients',scope);sheet.key=key;sheet.source=action==='number-contact'?'contacts':'recent';renderOverlay();return;}if(action==='lock-app'){lockApp();return;}
if(action==='recipient-list'){const [taskId,key,source]=id.split(':');open('recipients',taskId);sheet.key=key;sheet.source=source;renderOverlay();return;}
if(action==='recipient-tab'&&sheet?.kind==='recipients'){
  if(sheet.source===id)return;
  const previousTabs=tabPositions(overlay);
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
  input.dispatchEvent(new Event('input',{bubbles:true}));moveTabIndicator(overlay,previousTabs);showLoading(replacement,'Updating recipients');return;
}
if(action==='recipient-pick'){const row=recipientOptions(state.transactions,sheet.key,sheet.source)[Number(id)];if(!row)return;if(sheet.id==='service'){const key=sheet.key;serviceDraft[key==='accountNumber'?'account':key]=row.number;if(key==='accountNumber')serviceDraft.bank=row.provider;else if(['MTN','Airtel'].includes(row.provider))serviceDraft.provider=row.provider;close(()=>{patchService();highlightFilled(key==='accountNumber'?'account':key);});return;}const taskId=sheet.id,key=sheet.key,fields={[key]:row.number};if(key==='phone'&&['MTN','Airtel'].includes(row.provider))fields.provider=row.provider;if(key==='accountNumber'&&M.BANKS.includes(row.provider))fields.bank=row.provider;state=M.updateTask(state,taskId,fields);save();close(()=>{patchPurchase(taskId);highlightFilled(key,taskId);});return;}
if(action==='chat-bill-type'){const [taskId,type]=id.split(':');if(!['prepaid','postpaid'].includes(type)||((M.findTask(state,taskId)?.electricityType||'prepaid')===type))return;state=M.updateTask(state,taskId,{electricityType:type,meter:'',amount:''});save();patchPurchase(taskId);app.querySelector('[data-action="chat-bill-type:'+taskId+':'+type+'"]')?.focus();return;}
if(action==='provider-inline'){const [taskId,value]=id.split(':');state=M.updateTask(state,taskId,{provider:value});save();patchPurchase(taskId);app.querySelector('[data-action="provider-inline:'+taskId+':'+value+'"]')?.focus({preventScroll:true});return;}
if(action==='voice-start'){voice.start();return;}if(action==='voice-end'){voice.stop();app.querySelector('#message')?.focus();return;}if(action==='voice-retry'){voice.listen();return;}

if(action==='share-account'){openDocumentShare('account',{name:scenarioMode?'Sample account':profile.name,phone:scenarioMode?M.RULES.phone:profile.phone,provider:'Kamso Wallet · Nigeria'});return;}if(action==='document-copy'){documentShareAction('copy');return;}if(action==='document-download'){documentShareAction('download',id);return;}if(action==='document-apps'){documentShareAction('apps');return;}if(action==='document-back'){sheet.format=false;renderOverlay();return;}if(action==='transactions'){walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;view='transactions';sheet=null;render();return;}
if(action==='wpage'){serviceReturn=view==='home'?'home':'wallet';if(view==='wallet')walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;if(id==='transactions'){view='transactions';sheet=null;render();return;}walletPayment=null;serviceId=id;serviceDraft=serviceDefaults(id);serviceErrors={};recipientTab='saved';recipientQuery='';view='service';sheet=null;render();const heading=app.querySelector('.service-head h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}return;}
if(action==='wpage-back'){returnFromService();return;}
if(action==='wpage-provider'){if(serviceDraft.provider!==id){serviceDraft.bundle='';serviceDraft.verifiedBill='';}serviceDraft.provider=id;serviceErrors={};patchService('wpage-provider:'+id);return;}
if(action==='wpage-bank'){serviceDraft.bank=id;serviceDraft.lookupPhase='';serviceErrors={};patchService('wpage-bank:'+id);checkServiceAccount();return;}
if(action==='wpage-bank-toggle'){open('wallet-bank');return;}
if(action==='wallet-bank-select'){serviceDraft.bank=id;serviceDraft.lookupPhase='';serviceErrors={};close(()=>{patchService('wpage-bank-toggle');checkServiceAccount();});return;}
if(action==='transfer-paste'){if(!navigator.clipboard?.readText){announce('Paste is unavailable. Type the account number.');return;}navigator.clipboard.readText().then(text=>{serviceDraft.account=text.replace(/\s/g,'');serviceDraft.lookupPhase='';patchService('transfer-paste');checkServiceAccount();}).catch(()=>announce('Paste is unavailable. Type the account number.'));return;}
if(action==='transfer-tab'){if(recipientTab===id)return;recipientTab=id;patchService('transfer-tab:'+id);return;}
if(action==='beneficiary-actions'){beneficiaryGestures.toggle(target.closest('.saved-beneficiary'));return;}
if(action==='beneficiary-delete'){const [bank,account]=id.split(':');const recipient=savedBeneficiaries.find(r=>r.bank===decodeURIComponent(bank)&&r.account===account);if(!recipient)return;open('beneficiary-delete',{...recipient});return;}
if(action==='beneficiary-delete-confirm'){if(sheet?.kind!=='beneficiary-delete')return;const recipient=sheet.id,next=savedBeneficiaries.filter(r=>r.account!==recipient.account||r.bank!==recipient.bank);try{localStorage.setItem(BENEFICIARY_STORE,JSON.stringify(next));}catch{sheet.error='Could not delete this beneficiary. Please try again.';renderOverlay();return;}savedBeneficiaries=next;close(()=>{patchService();app.querySelector('#transfer-recipient-search')?.focus({preventScroll:true});announce(recipient.name+' removed from saved beneficiaries.');});return;}

if(action==='transfer-recipient'){const [bank,account]=id.split(':');serviceDraft.bank=decodeURIComponent(bank);serviceDraft.account=account;serviceDraft.lookupPhase='';serviceErrors={};patchService();checkServiceAccount();highlightFilled('account');return;}
if(action==='service-contacts'){open('recipients','service');sheet.key='phone';sheet.source='contacts';renderOverlay();return;}
if(action==='wpage-bill-type'){if(!['prepaid','postpaid'].includes(id)||id===serviceDraft.electricityType)return;Object.assign(serviceDraft,{electricityType:id,meter:'',amount:'',verifiedBill:'',billError:''});serviceErrors={};patchService('wpage-bill-type:'+id);return;}
if(action==='wpage-bill-lookup'){const identifier=String(serviceDraft.meter||'').replace(/\s/g,'');const bill=electricityLookup(serviceDraft.provider,serviceDraft.electricityType,identifier);serviceDraft.verifiedBill=bill.error?'':identifier;serviceErrors={};serviceDraft.billError=bill.error||'';if(bill.due!==undefined)serviceDraft.amount=String(bill.due);patchService('wpage-bill-lookup');if(!bill.error)announce(bill.name);return;}
if(action==='wpage-seg'){if(serviceDraft.seg===id)return;serviceDraft.seg=id;serviceErrors={};patchService('wpage-seg:'+id);return;}
if(action==='wpage-bundle'){serviceDraft.bundle=id;serviceErrors={};patchService('wpage-bundle:'+id);return;}
if(action==='wpage-amount'){serviceDraft.amount=id;serviceErrors={};render({scroll:false});return;}
if(action==='wpage-continue'){runService();return;}if(action==='tx-back'){view='wallet';render();app.querySelector('.wallet-view').scrollTop=walletScroll;return;}if(action==='tx-search-clear'){txFilters.query='';app.querySelector('#transaction-search').value='';txLimit=20;updateHistoryResults();app.querySelector('#transaction-search').focus();return;}if(action==='tx-filters'){txDraft=structuredClone(txFilters);open('tx-filters');return;}if(action==='tx-sort'){open('tx-sort');return;}if(action==='tx-tab'){if(txFilters.tab===id)return;txFilters.tab=id;txLimit=20;render({scroll:false});app.querySelector('.activity-body')?.scrollTo({top:0});app.querySelector(`[data-action="tx-tab:${id}"]`)?.focus({preventScroll:true});return;}if(action==='tx-help'){open('tx-help');return;}if(['tx-draft-order','tx-toggle','tx-date','tx-draft-reset','tx-apply'].includes(action)){editTransactionFilters(action,id);return;}if(action==='tx-order'){txFilters.sort=id;close(()=>render({scroll:false}));return;}if(action==='tx-clear'){if(id==='dates'){txFilters.start='';txFilters.end='';}else if(id==='amount'){txFilters.min='';txFilters.max='';}else if(id==='all')txFilters={...H.emptyFilters(),tab:txFilters.tab,query:txFilters.query,sort:txFilters.sort};else txFilters[id]=[];txLimit=20;render({scroll:false});return;}if(action==='tx-reset'){txFilters={...H.emptyFilters(),tab:txFilters.tab};txLimit=20;render({scroll:false});return;}if(action==='tx-more'){txLimit+=20;updateHistoryResults();return;}
if(action==='profile'){if(view!=='profile')profileReturn=view;view='profile';profileTab='overview';sheet=null;drawer=false;render();return;}if(action==='profile-back'){view=profileReturn;render();return;}if(action==='profile-overview'){profileTab='overview';render();return;}if(action==='profile-tiers'){sheet=null;profileTab='tiers';view='profile';render();return;}if(action==='profile-details'){profileName=profile.username;profileError='';open('profile-details');return;}if(action==='profile-save'){if(!/^[a-zA-Z0-9._]{2,24}$/.test(profileName.trim())){profileError='Use 2 to 24 letters, numbers, dots or underscores.';const field=overlay.querySelector('#profile-name');field.setAttribute('aria-invalid','true');const error=overlay.querySelector('#profile-name-error');error.hidden=false;error.textContent=profileError;field.focus();return;}sheet=null;updateProfile({username:profileName.trim()});return;}if(action==='profile-toggle'){if(id==='theme')updateProfile({theme:theme==='dark'?'light':'dark'});else if(['hideBalance','paymentUpdates','productNews'].includes(id)){
  updateProfile({[id]:!profile[id]},{refresh:false});
  target.setAttribute('aria-checked',String(profile[id]));
  target.querySelector('.switch')?.classList.toggle('on',profile[id]);
}return;}if(['profile-security','profile-notifications','profile-support','profile-about'].includes(action)){open(action);return;}if(action==='profile-verify'){openTierReview(Number(id));return;}
if(action==='tier-review-back'){if(chatSetupOrigin){returnToSetupChat('Verification is still in progress. You can continue when you’re ready.');return;}tierReview=null;earnProfileReturn=false;render();return;}
if(action==='verification-agreement'&&sheet?.id==='approved'&&earnProfileReturn){close(()=>{if(eligibleFor(setupRole))showShopStage('agreement');});return;}
if(action==='verification-next'&&sheet?.kind==='profile-verify'&&sheet.phase==='complete'){
  if(chatSetupOrigin&&profile.tier<3){sheet=null;openTierReview(profile.tier+1);return;}
  close(()=>{
    if(profile.tier<3)openTierReview(profile.tier+1);
    else if(view==='shop'&&eligibleFor(setupRole))showShopStage('agreement');
    else if(view==='shop')app.querySelector('[data-action="earn-verify"]')?.click();
  });return;
}
if(action==='profile-run-verification'){
  const review=tierReview;
  if(!review?.sample||review.phase!=='ready'||review.id!==profile.tier+1||!P.TIERS.find(tier=>tier.id===review.id).checks.every(item=>review.completed.has(item)||tierEvidenceDraft.has(item)))return;
  const rejected=app.querySelector('#tier-review-outcome')?.value;
  review.phase='checking';sheet={kind:'verification-checking'};render({scroll:false});
  later(async()=>{
    if(tierReview!==review)return;
    if(rejected){
      for(const item of P.TIERS.find(tier=>tier.id===review.id).checks)if(item!==rejected)review.completed.add(item);
      completedTierChecks.set(review.id,review.completed);tierEvidenceDraft.delete(rejected);review.correction=rejected;review.phase='ready';
      open('verification-result','failed',{reason:rejected+': the sample evidence could not be confirmed. Replace it with a clear document showing the requested information.'});render({scroll:false});return;
    }
    try{if(review.id===3)await earn.recordSampleVerification();}
    catch{if(tierReview===review){review.phase='ready';open('verification-result','failed');}return;}
    if(tierReview!==review)return;
    tierReview=null;sheet={kind:'profile-verify',phase:'complete',id:review.id};
    updateProfile({tier:review.id});
  },650);return;
}if(action==='service'){open('service',id);return;}
if(action==='scan-pay'){if(scenarioMode)open('scan-pay');else startScanCamera();return;}if(action==='scan-open-camera'&&sheet?.kind==='scan-pay'){startScanCamera();return;}if(action==='scan-manual'&&sheet?.kind==='scan-pay'){applyScannedTransfer();return;}if(action==='scan-sample'&&scenarioMode&&sheet?.kind==='scan-pay'){applyScannedTransfer({bank:'Access Bank',accountNumber:'1234567890',scannedName:'Ada Okafor'});return;}if(action==='scan-capture'){void captureScan(target);return;}if(action==='scan-dismiss'){const task=M.findTask(state,id);if(!task||!scanMismatch(task))return;state=M.updateTask(state,id,{scanMismatchDismissed:true});state=M.verifyAccount(state,id);save();render({scroll:false});scrollToCard(id);return;}if(action==='request-confirm'&&sheet?.kind==='review'&&sheet.id===id){state=M.completeRequest(state,id);sheet=null;save();render();return;}if(action==='chat-beneficiaries'){const task=M.findTask(state,id);if(task)open('chat-beneficiaries',id,{contacts:task.kind==='send'?sendBeneficiaries():phoneBeneficiaries(),offset:0});return;}if(action==='chat-beneficiary-page'&&sheet?.kind==='chat-beneficiaries'){const offset=Number(id);if(Number.isInteger(offset)&&offset>=0&&offset<sheet.contacts.length){sheet.offset=offset;renderOverlay({animate:false});overlay.querySelector('.sheet-body')?.scrollTo(0,0);}return;}if(action==='chat-beneficiary-pick'&&sheet?.kind==='chat-beneficiaries'){const row=sheet.contacts[Number(id)];if(row&&sheet.viewOnly){const value=row.account||row.number;state=M.replyNote(state,row.name+' · '+[row.bank,value].filter(Boolean).join(' · '));sheet=null;save();render();}else if(row)applyChatBeneficiary(sheet.id,row,sheet.fromDevice);return;}if(action==='chat-phone-contact'){if(M.findTask(state,id))open('chat-beneficiaries',id,{contacts:phoneBeneficiaries(),offset:0,phoneBook:true});return;}if(action==='chat-device-contacts'){void chooseDevicePhone(id);return;}if(action==='chat-fund-wallet'){open('add-money');return;}if(action==='copy-account'){navigator.clipboard.writeText(scenarioMode?M.RULES.phone:profile.phone).then(()=>announce('Receiving number copied.')).catch(()=>announce('Select the receiving number to copy.'));return;}if(action==='dismiss-add-money'){addMoneyDismissed=true;render({scroll:false});announce('Fund wallet prompt dismissed.');return;}if(action==='soon'){open('soon',id);return;}if(action==='attach'){open('attach');return;}if(action==='attach-camera'){overlay.querySelector('#file-camera')?.click();return;}if(action==='attach-library'){overlay.querySelector('#file-library')?.click();return;}if(action==='clear-attachment'){attachment=null;render({scroll:false});return;}if(action==='range'){rangeError='';open('range');return;}if(action==='generate-statement'){rangeError=M.rangeError(range.start,range.end);if(rangeError){renderOverlay();return;}state=M.makeStatement(state,range.start,range.end);save();sheet=null;view='chat';render();preparePdf(M.current(state).messages.at(-1).id);return;}if(action==='pdf'||action==='statement'){preparePdf(id);return;}if(action==='download-pdf'){if(pdfFile)downloadPdf(pdfFile);return;}if(action==='share'){shareStatement(id);return;}if(action==='dismiss'){state=M.dismissTask(state,id);save();render({scroll:false});announce('Removed from the purchase queue.');return;}if(action==='focus'||action==='queue'){promotePurchase(id);return;}if(action==='close'){close();return;}if(action==='wallet'||(action==='chat'&&!id)){sheet=null;drawer=false;view=action;render();return;}if(action==='refresh'){refresh();return;}if(action==='wallet-statement'){send('Get statement');return;}if(action==='choose'){const [taskId,key]=id.split(':');sheet={kind:'choose',id:taskId,key};renderOverlay();return;}if(action==='select'){const [taskId,key,value]=id.split(':');state=M.updateTask(state,taskId,{[key]:value});if(key==='bank'&&M.findTask(state,taskId)?.kind==='send'&&/^\d{10}$/.test(String(M.findTask(state,taskId)?.accountNumber||'')))state=M.verifyAccount(state,taskId);save();close(()=>{patchPurchase(taskId);app.querySelector('[data-action="choose:'+taskId+':'+key+'"]')?.focus({preventScroll:true});});return;}if(action==='filter'){overlay.querySelectorAll('.selection-option').forEach(row=>{const task=M.findTask(state,sheet.id),offer=M.CATALOG[task.kind]?.find(b=>b.id===row.dataset.value);row.hidden=id==='affordable'&&offer?.amount*100>state.balance;});return;}if(action==='recipient'){const [taskId,who]=id.split(':');const task=M.findTask(state,taskId);if(!task||!['draft','review'].includes(task.status)||!['me','other'].includes(who))return;state=M.sendUser(state,who==='me'?'For me':'Someone else');state=M.chooseRecipient(state,taskId,who);activePurchaseId=taskId;sheet=null;if(who==='other')state=M.replyNote(state,'What name are they saved under, or what mobile number should I use?',taskId);else{state=M.replyNote(state,'I’ll use your mobile number. Getting your purchase details ready.',taskId);stageChatCard(taskId);}save();render({scroll:false});scrollToCard(taskId);return;}if(action==='fail-next'){failNext=!failNext;renderOverlay();return;}if(action==='home'){chatSetupOrigin=null;if(voice.active)voice.stop();sheet=null;drawer=false;view='home';render();return;}if(action==='history'){focusReturn='history';drawer=true;renderOverlay();return;}if(action==='new-chat'){state=M.newChat(state);drawer=false;view='chat';save();render();return;}if(action==='chat'){state=M.selectChat(state,id);activePurchaseId=null;walletPayment=null;drawer=false;view='chat';save();render();requestAnimationFrame(()=>{const thread=app.querySelector('.thread');if(thread)easeScroll(thread,thread.scrollHeight);});return;}if(action==='theme'){updateProfile({theme:theme==='light'?'dark':'light'});return;}if(action==='balance'){hidden=!hidden;const values=M.current(state).messages.map(chatBalanceValue).filter(value=>value!==null);app.querySelectorAll('.chat-reply-balance').forEach((el,i)=>{el.textContent=hidden?'••••••':'₦'+M.money(values[i]);});for(const mini of app.querySelectorAll('.mini-balance')){mini.querySelector('strong').innerHTML=bigBalance();const button=mini.querySelector('.icon-button');button.setAttribute('aria-label',hidden?'Show balance':'Hide balance');button.innerHTML=Icon(hidden?'EyeOff':'Eye');}for(const el of app.querySelectorAll('.home-hero .balance-value,.wallet-overview .balance-value'))el.innerHTML=bigBalance()+IB(hidden?'Show balance':'Hide balance','balance',hidden?'EyeOff':'Eye');return;}if(action==='resume'){view='chat';render();const t=M.activeTask(state);scrollToCard(t?.id);return;}
if(action==='prompt'){send(id);return;}if(action==='statement-prompt'){close(()=>send('Get statement'));return;}
if(action==='review'&&!checking&&M.findTask(state,id)){checking=id;render({scroll:false});later(()=>{state=M.review(state,id);checking=null;save();const t=M.findTask(state,id);if(t.status==='review'){sheet={kind:'review',id};render({scroll:false});}else{render({scroll:false});const feedback=app.querySelector(`[data-card="${id}"] .action-errors`);feedback?.focus({preventScroll:true});revealInThread(feedback);announce('Check the details below Review purchase.');}},400);return;}
if(action==='edit'){state=M.updateTask(state,id,{});if(walletPayment?.id===id){close(()=>{patchService();app.querySelector('.service-body input')?.focus({preventScroll:true});});return;}close(()=>{render({scroll:false});app.querySelector(`[data-card="${id}"] input`)?.focus();});return;}
if(action==='scenario-cancel'&&scenarioMode&&['auth','review'].includes(sheet?.kind)){state=M.cancel(state,sheet.id);sheet=null;render();return;}
if(action==='pay'){const t=M.findTask(state,id);if(!t||t.status!=='review')return;sheet={kind:'auth',id,step:'pin'};renderOverlay();return;}
if(action==='lock-app'){lockApp();return;}
if(action==='device-auth-back'&&sheet?.kind==='device-auth'&&!sheet.saving){sheet.confirming=false;renderOverlay({animate:false});return;}
if(action==='device-auth-settings'&&previewAccount?.signInMethod==='passcode'){open('device-auth');return;}
if(action==='auth-biometric'&&sheet?.kind==='auth'&&sheet.step==='pin'){
  if(scenarioMode){completePayment(sheet.id);return;}
  const active=sheet,feedback=overlay.querySelector('[data-pin-feedback]');
  if(active.checkingPin)return;
  if(!deviceAuthSettings(previewAccount?.phone).payments){feedback.textContent='Enable biometric payment approval in Security & privacy, or use your PIN.';return;}
  active.checkingPin=true;
  void verifyDeviceAuth(previewAccount.phone,'payments').then(ok=>{
    if(sheet!==active)return;
    if(ok)completePayment(active.id);else feedback.textContent='Device verification failed. Use your PIN.';
  }).catch(()=>{if(sheet===active)feedback.textContent='Device verification was interrupted. Use your PIN or try again.';}).finally(()=>{active.checkingPin=false;});
  return;
}
if(action==='auth-digit'||action==='auth-delete'){
  if(sheet?.kind!=='auth'||sheet.step!=='pin'||sheet.checkingPin)return;
  const pin=sheet.pin||'';
  if(action==='auth-delete')sheet.pin=pin.slice(0,-1);
  else if(/^\d$/.test(id)&&pin.length<4)sheet.pin=pin+id;
  else return;
  const dots=overlay.querySelector('.payment-code-cells');
  dots.dataset.pinCount=sheet.pin.length;
  dots.setAttribute('aria-label',sheet.pin.length+' of 4 digits entered');
  overlay.querySelector('[data-action="auth-confirm"]').disabled=sheet.pin.length!==4;
  return;
}
if(action==='auth-confirm'){
  if(sheet?.kind!=='auth'||sheet.step!=='pin'||sheet.pin?.length!==4||sheet.checkingPin)return;
  const active=sheet;
  active.checkingPin=true;
  const stopLoading=startButtonLoading(target);
  const feedback=overlay.querySelector('[data-pin-feedback]');
  feedback.textContent='Checking PIN…';
  void (scenarioMode?Promise.resolve(active.pin==='1234'):verifyPreviewPin(active.pin)).then(ok=>{
    if(sheet!==active)return;
    if(!ok){
      active.pin='';active.pinMessage='That PIN didn’t match. Try again.';active.checkingPin=false;
      const dots=overlay.querySelector('.payment-code-cells');dots.dataset.pinCount='0';dots.setAttribute('aria-label','0 of 4 digits entered');
      feedback.textContent=active.pinMessage;overlay.querySelector('[data-action="auth-digit:1"]')?.focus();
      return;
    }
    const {id}=active;sheet={kind:'auth',id,step:'checking'};renderOverlay();
    const pending=sheet;later(()=>{if(sheet===pending)finishAuthentication(id);},650);
  },()=>{if(sheet===active){active.checkingPin=false;feedback.textContent='Could not check your PIN. Try again.';}}).finally(()=>{stopLoading();if(sheet===active&&active.pin.length!==4)target.disabled=true;});
  return;
}
if(action==='submit-payment'){completePayment(id);return;}if(action==='success-done'){dismissSuccess(id||sheet?.id);return;}if(action==='success-receipt'){dismissSuccess(id);open('receipt',M.findTask(state,id).reference);return;}
if(action==='success-track'){sheet=null;renderOverlay();render({scroll:true});scrollToCard(id);announce('Tracking this transaction.');return;}
if(action==='check'&&!checking){checking=id;render({scroll:false});later(()=>{state=M.settle(state,id);checking=null;if(walletPayment?.id===id&&M.findTask(state,id)?.status==='paid')sheet={kind:'success',id};save();render({scroll:false});announce('Demo status confirmed.');},800);return;}
if(action==='cancel'){state=M.cancel(state,id);sheet=null;save();render({scroll:false});return;}if(action==='verify-account'){if(checking)return;checking=id;render({scroll:false});scrollToCard(id);later(()=>{state=M.verifyAccount(state,id);checking=null;save();render({scroll:false});scrollToCard(id);},600);return;}if(action==='copy'){const chat=M.current(state),message=chat.messages.find(m=>m.id===id),text=message&&M.chatMessageText(chat,message);if(text)navigator.clipboard.writeText(text).then(()=>announce('Message copied.')).catch(()=>announce('Select the message text to copy.'));return;}if(action==='share-receipt'){shareReceipt(id);return;}if(action==='skip'){state=M.skip(state,id);save();render({scroll:false});scrollToCard(focusTaskId());return;}if(action==='interrupt'){interrupt=!interrupt;renderOverlay();return;}if(action==='reset'){for(const timer of timers)clearTimeout(timer);timers.clear();state=M.fresh();sheet=null;drawer=false;typing=false;checking=null;view='home';save();render();return;}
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
const navigationAccount=()=>previewAccount?.phone||'legacy';
const navigationScroll=['.thread','.commerce-page','.commerce-item-scroll','.order-detail-scroll','.profile-page','.wallet-view','.service-body','.activity-body'];
function rememberNavigation(){if(scenarioMode)return;
  if(!unlocked)return;
  const scroll=Object.fromEntries(navigationScroll.map(selector=>[selector,app.querySelector(selector)?.scrollTop||0]));
  try{saveNavigation(sessionStorage,navigationAccount(),{
    view,shopTab,shopItem,customerId,earnStage,setupRole,vendorShopTab,vendorInventoryType,vendorDates,analyticsFilters,shopFilters,productKinds,
    catalogueProfitOnly,catalogueFromSmart,catalogueFromSuccess,campaignDetailId,selectedOrder,orderOrigin,ordersRole,ordersSide,orderFilters,
    profileTab,profileReturn,vendorStage,earnProfileReturn,vendorListingFromEarn,vendorDeliveryOpen,serviceId,serviceReturn,txFilters,scroll
  });}catch{}
}
function restoreNavigation(){if(scenarioMode)return null;
  if(!unlocked)return null;
  let saved;
  try{saved=readNavigation(sessionStorage,navigationAccount());}catch{}
  if(!saved)return null;
  view=saved.view;
  if(['analytics','catalogue'].includes(view)&&!hasEarnAccess('reseller'))view='wallet';
  shopTab=['smart','customers'].includes(saved.shopTab)&&hasEarnAccess('reseller')?saved.shopTab:'shop';
  customerId=shopTab==='customers'&&typeof saved.customerId==='string'?saved.customerId:'';
  if(shopTab==='customers')customerStatus='loading';
  shopItem=typeof saved.shopItem==='string'?saved.shopItem:null;
  setupRole=['vendor','reseller'].includes(saved.setupRole)?saved.setupRole:access.role;
  earnStage=['setup','agreement','roles','intro'].includes(saved.earnStage)?saved.earnStage:'';
  if(earnStage==='agreement'&&(!eligibleFor(setupRole)||hasEarnAccess(setupRole)))earnStage='setup';
  vendorShopTab=vendorShopTabs.some(([id])=>id===saved.vendorShopTab)&&(saved.vendorShopTab!=='combined'||hasEarnAccess('reseller'))?saved.vendorShopTab:'inventory';
  vendorInventoryType=vendorInventoryTypes.some(([id])=>id===saved.vendorInventoryType)?saved.vendorInventoryType:'all';
  for(const [key,filters] of Object.entries(vendorDates))Object.assign(filters,saved.vendorDates?.[key]);
  Object.assign(analyticsFilters,saved.analyticsFilters);
  Object.assign(orderFilters,saved.orderFilters);
  Object.assign(shopFilters,saved.shopFilters);
  Object.assign(productKinds,saved.productKinds);
  catalogueProfitOnly=Boolean(saved.catalogueProfitOnly);
  catalogueFromSmart=Boolean(saved.catalogueFromSmart);
  catalogueFromSuccess=Boolean(saved.catalogueFromSuccess);
  campaignDetailId=typeof saved.campaignDetailId==='string'?saved.campaignDetailId:'';
  ordersRole=saved.ordersRole==='vendor'&&hasEarnAccess('vendor')?'vendor':'reseller';
  ordersSide=['bought','sold'].includes(saved.ordersSide)?saved.ordersSide:'';
  selectedOrder=hasEarnAccess(ordersRole)&&typeof saved.selectedOrder==='string'?saved.selectedOrder:'';
  orderOrigin=selectedOrder&&saved.orderOrigin?.id===selectedOrder?saved.orderOrigin:null;
  orderDetailPending=view==='orders'&&Boolean(selectedOrder);
  if(view==='orders')ordersState='loading';
  profileTab=['overview','tiers','vendor'].includes(saved.profileTab)?saved.profileTab:'overview';
  profileReturn=['home','chat','wallet','shop'].includes(saved.profileReturn)?saved.profileReturn:'home';
  vendorStage=['type','details','evidence','listing','preview','workspace'].includes(saved.vendorStage)?saved.vendorStage:'';
  if(profileTab==='vendor'&&!vendorStage)profileTab='overview';
  earnProfileReturn=Boolean(saved.earnProfileReturn);
  vendorListingFromEarn=Boolean(saved.vendorListingFromEarn);
  vendorDeliveryOpen=Boolean(saved.vendorDeliveryOpen)&&hasEarnAccess('vendor');
  serviceId=['data','electricity','send','tv','betting','other'].includes(saved.serviceId)?saved.serviceId:'';
  serviceReturn=saved.serviceReturn==='home'?'home':'wallet';
  if(view==='service'){if(serviceId)serviceDraft=serviceDefaults(serviceId);else view='wallet';}
  Object.assign(txFilters,saved.txFilters);
  return saved;
}
function restoreNavigationScroll(saved){
  for(const selector of navigationScroll){
    const element=app.querySelector(selector);
    if(element&&Number.isFinite(saved?.scroll?.[selector]))element.scrollTop=saved.scroll[selector];
  }
}
window.addEventListener('pagehide',rememberNavigation);
document.addEventListener('visibilitychange',()=>{if(document.hidden)rememberNavigation();});
if(scenarioMode){view='chat';document.body.classList.add('chat-scenario-mode');}
const resumedNavigation=restoreNavigation();
render();
restoreNavigationScroll(resumedNavigation);
const initialView=view;
void loadPublishedCatalogue().then(()=>{if(view===initialView)restoreNavigationScroll(resumedNavigation);});
if(resumedNavigation){
  const resumedView=view;
  if(view==='orders'){
    const request=++ordersRequest;
    void earn.loadOrders(ordersRole,false,()=>request===ordersRequest).then(()=>'',()=>'error').then(status=>{
      if(view!==resumedView||request!==ordersRequest)return;
      ordersState=status;orderDetailPending=false;render({scroll:false});restoreNavigationScroll(resumedNavigation);
    });
  }
  if(view==='shop'&&shopTab==='customers')void loadCustomers();
  if(isVendorShop()&&!['inventory','combined'].includes(vendorShopTab))void refreshVendorShop().then(()=>{if(view===resumedView)restoreNavigationScroll(resumedNavigation);});
  if(view==='analytics'||view==='wallet'||view==='shop')refreshEarnStats();
  if(view==='shop'&&hasEarnAccess('reseller'))void earn.refreshSmartAccess().then(()=>{if(view===resumedView&&!sheet){render({scroll:false});restoreNavigationScroll(resumedNavigation);}});
  if(view==='wallet')void ensureWelcomeCredits().then(()=>{if(view===resumedView&&!sheet)render({scroll:false});});
}
if(scenarioMode){if(scenarioId==='W12'){state=M.reply(state,'Buy ₦100 MTN airtime for me');const task=M.activeTask(state);state=M.settle(M.approve(M.review(state,task.id),task.id),task.id);state=M.acknowledgeSuccess(state,task.id);}send(scenarioPrompts[scenarioId]);}
else if(unlocked&&(!resumedNavigation||view==='home'))beginEntryFollowUp();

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
document.addEventListener('visibilitychange',()=>{
  if(document.hidden||!unlocked||sheet||!['shop','catalogue'].includes(view)||access.role!=='reseller'||!hasEarnAccess('reseller'))return;
  const initialView=view;
  const page=app.querySelector('.commerce-page');
  const originalItem=shopItem;
  void Promise.all([loadPublishedCatalogue(),earn.refreshSmartAccess()]).then(()=>{
    if(view!==initialView||shopItem!==originalItem||sheet)return;
    const current=app.querySelector('.commerce-page')||page;
    const scroll=current?.querySelector('.commerce-item-scroll')?.scrollTop;
    render({scroll:false});
    if(Number.isFinite(scroll))app.querySelector('.commerce-item-scroll')?.scrollTo({top:scroll});
  });
});

function rewardHint(){const r=R.rewardStatus(state);return r.claimed?'':r.unlocked?'Your reward is ready. Tap your name to receive it.':r.taps>0?Math.floor(r.taps/R.REWARD_TAPS*100)+'% unlocked':'';}
function updateRewardHint(){const r=R.rewardStatus(state);app.querySelector('.reward-name-wrap')?.classList.toggle('is-tapping',r.taps>0&&!r.unlocked);if(r.claimed||r.unlocked)app.querySelector('.reward-discovery')?.remove();const hint=app.querySelector('#reward-hint');if(hint)hint.textContent=rewardHint();app.querySelector('.reward-name-wrap')?.style.setProperty('--reward-progress',r.claimed?0:r.taps/R.REWARD_TAPS);}
function rewardTone(celebrate=false){if(!rewardSound)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;rewardAudio??=new Audio();rewardAudio.resume().catch(()=>{});const tones=celebrate?[523.25,659.25,783.99]:[360+R.rewardStatus(state).taps*65];tones.forEach((frequency,i)=>{const oscillator=rewardAudio.createOscillator(),gain=rewardAudio.createGain(),at=rewardAudio.currentTime+i*.085;oscillator.type='sine';oscillator.frequency.value=frequency;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.035,at+.008);gain.gain.exponentialRampToValueAtTime(.001,at+(celebrate ? .28 : .065));oscillator.connect(gain);gain.connect(rewardAudio.destination);oscillator.start(at);oscillator.stop(at+(celebrate ? .3 : .075));});}catch{}}
function tapDailyReward(){if(rewardUnlocking||rewardClaiming)return;const before=R.rewardStatus(state);if(before.claimed){open('reward-next');return;}if(before.unlocked){openReward();return;}state=R.tapReward(state);save();updateRewardHint();rewardTone();clearTimeout(rewardTapTimer);rewardTapTimer=setTimeout(updateRewardHint,R.REWARD_PAUSE+1);if(!R.rewardStatus(state).unlocked)return;clearTimeout(rewardTapTimer);rewardUnlocking=true;rewardTone(true);later(()=>{rewardUnlocking=false;if(view==='home')openReward();},matchMedia('(prefers-reduced-motion: reduce)').matches?0:850);}
function openReward(){const r=R.rewardStatus(state);if(r.claimed||!r.unlocked)return;sheet={kind:'reward',day:r.day};renderOverlay();}
async function receiveDailyReward(button){
  if(rewardClaiming||sheet?.kind!=='reward')return;
  const active=sheet;
  const checked=R.claimReward(M.restore(stored(STORE)),active.day);
  if(!R.rewardStatus(checked).claimed){announce('Unlock today’s credit before claiming it.');return;}
  rewardClaiming=true;
  const stopLoading=startButtonLoading(button);
  try{
    await earn.grantDaily(active.day);
    const latest=M.restore(stored(STORE));
    const next=R.claimReward(latest,active.day);
    localStorage.setItem(STORE,JSON.stringify(next));state=next;
    announce('1 credit added for Smart Earn.');
    if(sheet===active)close(()=>{render({scroll:false});if(view==='home')open('reward-next','claimed');});
  }catch{
    const error=overlay.querySelector('[data-reward-error]');
    if(sheet===active&&error)error.textContent='Could not claim your credit. Try again.';
  }finally{rewardClaiming=false;stopLoading();}
}

function promotePurchase(id){const currentChat=state.current,positions=new Map([...app.querySelectorAll('.active-purchase-stack [data-card],.active-purchase-stack [data-queue-task]')].map(el=>[el.dataset.card||el.dataset.queueTask,el.getBoundingClientRect().top]));const owner=state.chats.find(c=>c.tasks.some(t=>t.id===id));if(!owner)return;state=M.selectChat(state,owner.id);if(M.findTask(state,id)?.dismissed){state=JSON.parse(JSON.stringify(state));M.findTask(state,id).dismissed=false;}activePurchaseId=id;view='chat';save();render({scroll:false});const target=app.querySelector('[data-card="'+id+'"]')||app.querySelector('[data-queue-task="'+id+'"]');const thread=target?.closest('.thread');if(target)target.style.animation='none';const destination=target&&thread?target.getBoundingClientRect().top-thread.getBoundingClientRect().top+thread.scrollTop-16:null;if(owner.id===currentChat&&!matchMedia('(prefers-reduced-motion: reduce)').matches){for(const el of app.querySelectorAll('.active-purchase-stack [data-card],.active-purchase-stack [data-queue-task]')){el.style.animation='none';const before=positions.get(el.dataset.card||el.dataset.queueTask),after=el.getBoundingClientRect().top;if(before!==undefined&&Math.abs(before-after)>1)el.animate([{transform:`translateY(${before-after}px)`,opacity:.65},{transform:'translateY(0)',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.7,.2,1)'});}}if(target&&thread)easeScroll(thread,destination);}

function notificationButton(){const unread=rewardReminders.notifications.filter(n=>!n.read).length;return IB(unread?'Notifications, '+unread+' unread':'Notifications','updates','Bell').replace('class="icon-button"','class="icon-button notification-button"').replace('</button>',(unread?'<span class="notification-count" aria-hidden="true">'+unread+'</span>':'')+'</button>');}
function syncNotificationButton(){for(const button of app.querySelectorAll('[data-action="updates"]')){const template=document.createElement('template');template.innerHTML=notificationButton();button.replaceWith(template.content.firstElementChild);}}
function persistRewardReminders(next){try{localStorage.setItem(R.REMINDER_STORE,JSON.stringify(next));return true;}catch{return false;}}
function setRewardReminder(button){if(sheet?.kind!=='reward-next'||R.rewardReturnInfo(state,rewardReminders).ready)return;button.disabled=true;button.setAttribute('aria-busy','true');const next=R.scheduleReminder(R.restoreReminders(stored(R.REMINDER_STORE)));if(persistRewardReminders(next)){rewardReminders=next;sheet.reminderError='';renderOverlay({animate:false});overlay.querySelector('.sheet-footer [data-action="close"]')?.focus({preventScroll:true});announce('Reminder set. You’ll get an in-app notification when your next reward is ready.');}else{sheet.reminderError='storage';renderOverlay({animate:false});overlay.querySelector('[data-action="reward-remind"]')?.focus({preventScroll:true});}}
function tickRewardReturn(){if(document.hidden)return;const next=R.deliverReminders(rewardReminders,state);if(next!==rewardReminders&&persistRewardReminders(next)){const hasNew=next.notifications.length>rewardReminders.notifications.length;rewardReminders=next;syncNotificationButton();if(hasNew)announce('Your daily reward is ready. Open Notifications to see it.');}if(sheet?.kind!=='reward-next')return;const info=R.rewardReturnInfo(state,rewardReminders);if(info.ready){if(overlay.querySelector('[role="timer"]')){renderOverlay({animate:false});announce('Your next reward is ready.');}return;}const values={Hours:info.hours,Minutes:info.minutes,Seconds:info.secondsPart};for(const el of overlay.querySelectorAll('[data-reward-time]')){const value=values[el.dataset.rewardTime];if(el.textContent!==value){el.textContent=value;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{opacity:.45},{opacity:1}],{duration:160,easing:'ease-out'});}}overlay.querySelector('[role="timer"]')?.setAttribute('aria-label',info.hours+' hours '+info.minutes+' minutes '+info.secondsPart+' seconds');}
setInterval(tickRewardReturn,1000);
setInterval(()=>{if(unlocked&&view==='home'&&!document.hidden&&!sheet&&!drawer)void refreshHomeCommerce();},30000);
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
