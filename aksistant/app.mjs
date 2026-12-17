import {buyerOrderDetails,trackingTimeline} from './order-view.mjs';
import {icon3d,panelArt} from './icon3d.mjs?v=3d7';
import {confetti} from './celebration-view.mjs';
import {brandLogo} from './brand.mjs';
import {chatComposer,chatStatusBanner,conversationHeader,pendingChatAction,composerAttachment,composerButton,composerTools,photoPicker,resizeComposerField,submitComposerOnEnter,syncChatComposer,syncComposerLayout} from './chat-shell.mjs';
import {scannedTransfer,recipientNamesDiffer} from './scan-transfer.mjs';
import {customerList,customerDetail,customerResults} from './customer-view.mjs?v=location-filter';
import {deviceAuthAvailable,deviceAuthSettings,updateDeviceAuth,verifyDeviceAuth} from './preview-device-auth.mjs';
import {readNavigation,saveNavigation,clearNavigation} from './navigation-session.mjs';
import {boughtHistory,readPurchases,purchaseLink} from './buyer-purchases.mjs';
import {deliveryGroups,deliveryPage,deliveryAddPage,deliveryGroupSheet,areaChecklist} from './vendor-delivery-view.mjs';
import {fundingSources,evidenceGuidance,evidenceFields,evidenceDocumentTypes,tierEvidenceDraft,vendorEvidenceDraft} from './verification-evidence.mjs';
import {filePicker,logoMaxBytes,logoMimeTypes,storefrontColorPicker,storefrontLogoPicker} from './storefront-brand.mjs';
import {paidOrderUpdate} from './order-chat-model.mjs';
import {suggestionsFor} from './chat-suggestions.mjs';
import {orderAccountCard,orderAccountMessage} from './customer-order-view.mjs';
import {buyerOrderLink,matchOrderLinkItems,orderLinkInventory,orderLinkChatStatus,orderLinkReview,orderLinkRows,orderLinkSheet,orderLinkStatuses,orderLinkFooter,savedOrderLinksView} from './order-link-view.mjs';
import {orderStatus,orderStatusLabels,vendorProceeds} from './order-status.mjs';
import {hasPreviewPin,verifyPreviewPin,savePin} from './preview-pin.mjs';
import {publicAccount,readPreviewAccount,matchPreviewAccount,updatePreviewAccount,isEmail,validUsername,verifyPreviewEmail} from './preview-account.mjs';
import {previewCode,verificationCodeBody,verificationSubmit,bindVerificationCode} from './preview-verification.mjs';
import {TOUR_KEY,tourView,micPhrases,micPhraseMatches,contextualTourSteps,welcomePanel,guidedSheetIntro,confirmationSheet} from './onboarding-view.mjs?v=confirmation-sheets';
import {vendorShopPage,vendorShopTabs,vendorInventoryTypes,vendorProductTabs} from './vendor-shop-view.mjs?v=shop-setup-banner';
import {createEarn,restoreEarn,ownOffers,earnPeriods,earnPeriodStart,orderPeriods,vendorActivityPeriods,orderChannels,storageKey as earnKey} from './earn.mjs?v=dec7';
import {restoreEnrollment,enrolled,acceptEnrollment,acceptedOn,enrollmentKey,earnBanner,enrollmentPage,roleRows,setupBanner,agreementFor} from './earn-enrollment.mjs?v=terms2';
import {productAnswer,outsiderAnswer,askedProducts,stateNames} from './chat-products.mjs';
import {categories,categoryLabel,offerById,offers,hasProfitSharing,validShopPrice,minShopPrice,markupMessage,markupPrice,validMarkup,MIN_MARKUP_PERCENT,FEE_RATES,currency as naira} from './shop-pricing.mjs';
import {electricityLabel,electricityLookup,sampleElectricityId,useMeterLookup} from './bills-catalogue.mjs';
import {walletDock,walletGestureTooltip,walletViews,offerArt} from './commerce-view.mjs?v=tooltip-outline';
import {standIn} from './stand-ins.mjs';
import {nextCreditText,rewardSheet} from './reward-view.mjs?v=week1';
import * as R from './reward-model.mjs';
import {actionErrors,actionErrorContent,optionRows,providerChoices,choiceThumbnail,textInput,activityRow,emptyState,numberActions,pillTabs,pageHeader,commerceSearch,secondaryOptions,sheetFooterActions} from './ui-components.mjs';
import {BENEFICIARY_STORE,restoreBeneficiaries,saveBeneficiary} from './beneficiaries.mjs';
import {beneficiarySwipe} from './beneficiary-swipe.mjs';
import {startButtonLoading,withActionProgress,showActionNotice,copyWithFeedback} from './button-feedback.mjs';
import {productFlyer,productVideo} from './campaign-view.mjs';
import {studioFormats} from './studio-credits.mjs';
import {bindDigitPair,digitField,signIn,syncDigitDots,toggleDigits} from './sign-in.mjs?v=tone3';
import {accountRequest,integratedAccountAuth} from './firebase-phone.mjs';
import {TERMS,termsOutdated} from './legal.mjs';
import {termsSheet,termsUpdatedSheet,legalPage,deleteAccountSheet} from './legal-view.mjs';
import {connected,devMode,devProfile,devState,devVendor,unavailableNotices,unavailableReason} from './dev-mode.mjs';
import {checksApi,lookupOnce,moneyApi} from './money-client.mjs';
import {startUsage,countSearch} from './usage-client.mjs';
import {leaveAccountData,loadAccountData} from './account-sync.mjs';
import {useAccountPin} from './preview-pin.mjs';
import {demoContacts,recipientOptions} from './recipient-data.mjs';
import {conversation} from './conversation.mjs';
import {previewDelay,showLoading,tabPositions,moveTabIndicator,keepLoading} from './flow-motion.mjs';
import {mountStage,wirePull} from './pull-motion.mjs';
import {easeScroll,revealInThread} from './scroll-motion.mjs';
import {documentSvg,documentName,documentText} from './share-document.mjs?v=fund-card';
import {pngFromSvg} from './document-image.mjs';
import * as P from './profile-model.mjs';
import {profilePage,avatarHTML} from './profile-view.mjs?v=terms1';
import {createPayouts} from './payout-accounts.mjs';
import {vendorEntry,vendorPage,vendorFeeNote} from './vendor-view.mjs?v=vendor-fee';
import {refreshCatalogue,refreshSelling,sellingFast,shopsSelling,catalogueAction,encodeCatalogueFile} from './catalogue-client.mjs';
import {inspectDigitalFile,saveDigitalFile,readDigitalFile,readDigitalFiles,removeDigitalFile} from './digital-listing-files.mjs';
import {vendorKey,deliveryStates,restoreVendor,shopLinkName,sellerTypes,cleanDelivery,validateDelivery,hasDeliveryOverride,evidenceFor,digitalFormats,validateSeller,validateListing,submitSample,readSampleOutcome,emptyListing,hasListingChanges,saveListing,listingSent,listingPending,listingBadges,listingChecks} from './vendor-model.mjs';
import {defaultInventoryMapping,inventoryColumns,inventoryRowChange,photoKey,previewInventoryImport,readInventoryCsv} from './vendor-inventory-import.mjs';
import {vendorConnectionsSheet} from './vendor-connections-view.mjs';
import * as H from './transaction-history.mjs';
import {historyScreen,historyResults,historyFilterTags,filtersBody,updateFilterControls} from './history-view.mjs?v=profile-controls';
import {walletActions,exploreGrid,servicePage,serviceDefaults,validateService,serviceMessage,servicePatch,transferRows,recipientReady,sendAmountState,amountDisplay,amountWidth,amountKey,likelyBankRow,accountHint,purchaseReview} from './wallet-view.mjs';
import {chatShortcutOptions,chatShortcutSelection,chatShortcutPills,chatShortcutMore,chatShortcutSheet} from './chat-quick-actions.mjs';
import * as M from './model.mjs?v=chat-recipient-progress';
import {createPdf,createReceiptPdf,createAccountPdf,downloadPdf} from './statement-pdf.mjs';
import {renderIcon as Icon} from './icon-view.mjs';
import {startSelectPickers} from './select-picker.mjs';
startSelectPickers();
const app=document.querySelector('#app'),overlay=document.querySelector('#overlay'),announcer=document.querySelector('#announcer');
const beneficiaryGestures=beneficiarySwipe(app);
const STORE='kamso-concept-v3';const FLAW_FEE=(()=>{try{return new URLSearchParams(location.search).get('flaw')==='fee'?150000:0;}catch{return 0;}})();
const scenarioPrompts={W01:'Buy ₦100 airtime for me',W02:'Buy data for my sister',W03:'Buy a voice bundle',W04:'Buy airtime, data and a voice bundle',W05:'Pay my electricity bill',W06:'Send ₦5,000 to this account',W07:'Request ₦2,000 from someone',W08:'What is my balance?',W09:'How do I fund my wallet?',W10:'Show my transactions or receipt',W12:'Check the payment I just made',W14:'Show my saved recipients',W15:'Pay for DStv, top up a betting wallet or buy a gift card',W16:'Save money, invest, borrow, buy or sell crypto',W17:'Withdraw my shop earnings',O02:'View an order',W11:'Get my statement for this month',W13:'Continue my airtime purchase',X01:'Buy ₦100 airtime for someone else',X02:'Buy airtime for Tunde',A06:'I want to add my email',A07:'Manage my PIN, passcode, privacy or notifications',A09:'Get account help',O05:'Return my order, get help or download my purchase',O06:'Show orders I bought',R01:'Show my shop or share it',R02:'Find products I can resell',R03:'Show profit sharing products',V01:'Show my inventory',N04:'I want to add my email'};
const scenarioId=new URLSearchParams(location.search).get('chatScenario');
const scenarioMode=Object.hasOwn(scenarioPrompts,scenarioId);
const scenarioActions=new Set('profile profile-back profile-details profile-save profile-avatar review edit pay scenario-cancel close copy copy-account share-account document-copy document-download document-apps document-back provider-inline chat-bill-type choose select filter recipient verify-account verify-phone verify-meter cancel skip auth-digit auth-delete auth-confirm auth-biometric prompt balance resume attach scan-pay scan-manual scan-open-camera scan-capture scan-sample scan-dismiss success-done success-receipt receipt start-queued-purchase chat-transaction-history chat-bought-orders sample-bought-order bought-order-detail bought-order-back sample-order-action sample-order-form-back sample-order-download chat-history-back bought-order-period commerce-search-clear tx-search-clear tx-filters tx-sort tx-tab tx-help tx-draft-order tx-toggle tx-date tx-draft-reset tx-apply tx-order tx-clear tx-reset tx-more profile-security profile-notifications profile-support queue focus range generate-statement pdf download-pdf share check chat-beneficiaries chat-beneficiary-page chat-beneficiary-pick chat-phone-contact chat-device-contacts chat-saved-list chat-order-list chat-order-page chat-order-pick chat-full-order chat-withdraw chat-fund-wallet chat-quick request-confirm'.split(' '));
const stored=k=>{if(scenarioMode)return null;try{return localStorage.getItem(k);}catch{return null;}};
let walletGestureHint=false,walletGestureTimer,walletGestureRepeat,walletDockPresent=false,walletGesturePending=false;
const savedPreviewAccount=scenarioMode||integratedAccountAuth?null:readPreviewAccount();
const integratedSession=integratedAccountAuth&&!scenarioMode?
 await accountRequest('session').catch(()=>null):null;
let accountDataFailed=false;
if(integratedSession){useAccountPin(integratedSession);await loadAccountData(integratedSession.phone).catch(()=>{accountDataFailed=true;});}
let previewAccount=integratedSession||(savedPreviewAccount?publicAccount(savedPreviewAccount):null);
let profile=(p=>devMode?devProfile(p):p)(P.restoreProfile(stored(P.PROFILE_STORE),previewAccount)),profileTab='overview',profileReturn='home',profileName='',profileError='';
// Payout accounts in Profile. Dev asks Monnify through the server; the sandbox keeps sample accounts.
// Paused: members withdraw by sending from the wallet. Set to true to show Payout accounts in Profile again.
const PAYOUTS_ON=false;
const payouts=createPayouts({live:()=>devMode&&connected.has('funding'),phone:()=>previewAccount?.phone||profile.phone,
  legalName:()=>profile.name,tier:()=>profile.tier,render:options=>render(options),renderOverlay:options=>renderOverlay(options),
  open:(kind,id,details)=>open(kind,id,details),close:after=>close(after),announce:text=>announce(text),
  Icon,IB:(...args)=>IB(...args),Button:(...args)=>Button(...args),verifyPin:pin=>verifyPreviewPin(pin)});
if(PAYOUTS_ON)void payouts.load();
let publishedCatalogueStatus='';
let vendor=(v=>devMode?devVendor(v):v)(restoreVendor(stored(vendorKey))),vendorStage='',vendorErrors={},vendorListingFromEarn=false;
function loadPublishedCatalogue(){
  if(!publishedCatalogueStatus)publishedCatalogueStatus='loading';
  const previous=publishedCatalogueStatus;
  return refreshCatalogue().then(changed=>{
    publishedCatalogueStatus='ready';
    void syncListingReviews();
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
// What Aksistant decided about each listing. The server knows; this browser keeps a copy so the status shows at once.
async function syncListingReviews(){
  if(!vendor.listings.some(item=>item.publication||item.review)||sheet?.saving)return;
  let result;
  try{result=await catalogueAction({action:'reviews'});}catch{return;}
  listingChecks.on=result.reviewing!==false;
  const states=new Map((result.listings||[]).map(item=>[item.draft,item]));
  const apply=(item,id)=>{
    const found=states.get(id);
    return found?{...item,publication:found.published?found.id:'',review:found.review?{id:found.id,...found.review}:null}:item;
  };
  const listings=vendor.listings.map(item=>apply(item,item.id)),state=items=>JSON.stringify(items.map(item=>[item.publication,item.review]));
  if(sheet?.saving||state(listings)===state(vendor.listings))return;
  if(!saveVendor({...vendor,listings,listing:vendor.listingId?apply(vendor.listing,vendor.listingId):vendor.listing}))return;
  syncNotificationButton();
  if(sheet)return;
  if(isVendorShop()&&vendorShopTab==='inventory')updateCommerceSearch('vendor-inventory',commerceQueries['vendor-inventory']);
  else if(view==='profile'&&profileTab==='vendor'&&vendorStage==='preview')render({scroll:false});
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
  let completed=0,inReview=0;
  try{
    // Do not invoke sample verification from the publish action. Withdrawing
    // an existing listing must remain possible even if verification lapses;
    // only new publication/modification requires verified status.
    if(changes.some(change=>change.publish)&&(!eligibleFor('vendor')||publishNeedsVerification()))throw Error('Verify your identity (BVN and selfie) before publishing. Your drafts stay saved.');
    await earn.vendorPreview(shopLinkName(vendor,profile.username),profile.username);
    for(const {listing,publish} of changes){
      let publication='',review=null;
      if(publish){
        const delivery=listing.kind==='digital'||hasDeliveryOverride(listing)?{}:vendor.deliveryDefaults;
        const publishedListing={...listing,...delivery,deliveryOverride:hasDeliveryOverride(listing)};
        if(needsListingDelivery(listing))throw Error('Set a delivery location and fee before publishing '+listing.title+'.');
        const request={action:'publish',draft:listing.id,category:listing.category||vendor.fields.category,...(listing.category==='Other'?{categoryOther:listing.categoryOther}:{}),listing:publishedListing};
        if(listing.kind!=='digital'&&!hasDeliveryOverride(listing)&&vendor.deliveryGroups?.length)request.deliveryGroups=vendor.deliveryGroups;
        if(listing.kind==='digital'&&!listing.digitalUrl){
          const file=await readDigitalFile(listing.digitalFileId);
          if(!file)throw Error('Attach the product file to '+listing.title+' before publishing.');
          request.file=await encodeCatalogueFile(file);
        }
        const sent=await catalogueAction(request);
        if(sent.status==='pending'){publication=listing.publication;review={id:sent.id,status:'pending',reason:'',at:Date.now()};}
        else publication=sent.id;
      }else await catalogueAction({action:'withdraw',id:listingSent(listing)});
      const listings=vendor.listings.map(item=>item.id===listing.id?{...item,publication,review}:item);
      const draft=vendor.listingId===listing.id?{...vendor.listing,publication,review}:vendor.listing;
      if(!saveVendor({...vendor,listings,listing:draft}))throw Error('Could not save the catalogue status in this browser.');
      completed++;if(listingPending({review}))inReview++;
      const choice=Array.from(choices).find(item=>item.dataset.publicationChoice===listing.id);
      if(choice){
        choice.defaultChecked=publish;
        choice.previousElementSibling.querySelector('small').textContent=(listing.kind==='digital'?'Digital':'Physical')+' · '+listingBadges({publication,review}).map(([label])=>label).join(' · ');
      }
    }
    if(sheet===pending)close(()=>{
      render({scroll:false});
      announce(changes.length===1?(!changes[0].publish?(changes[0].listing.publication?'Listing unpublished.':'Listing taken back.'):inReview?'Sent for review. We’ll let you know here.':'Listing published.'):inReview?inReview+' of '+changes.length+' sent for review.':'Catalogue updated.');
    });
  }catch(error){
    if(status.isConnected)status.textContent=(completed?completed+' of '+changes.length+' listings updated. ':'')+(error.message||'Could not update Catalogue.');
  }finally{
    if(completed){
      void loadPublishedCatalogue().then(()=>earn.syncOwnProducts()).catch(()=>{});
      if(isVendorShop()&&vendorShopTab==='inventory')updateCommerceSearch('vendor-inventory',commerceQueries['vendor-inventory']);
    }
    pending.saving=false;
    stopLoading();
    for(const choice of choices){const listing=vendor.listings.find(item=>item.id===choice.dataset.publicationChoice);choice.disabled=Boolean(listing&&!listingSent(listing)&&needsListingDelivery(listing));}
  }
}
let savingDeliveryGroups=false;
async function saveDeliveryGroups(groups){
 if(savingDeliveryGroups)return;
 savingDeliveryGroups=true;
 const alert=document.querySelector('#vendor-delivery-group-form [role=alert]');
 try {
   await earn.vendorPreview(shopLinkName(vendor,profile.username),profile.username);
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
    if(!hasEarnAccess('vendor')){setupRole='vendor';showShopStage('agreement');agreementReturn='vendor';return;}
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
    const form=vendorStage==='details'?app.querySelector('#vendor-form-details'):null;
    const data=form?new FormData(form):null;
    const fields=data?{name:data.get('name'),entity:data.get('entity')||'',category:data.get('category')}:vendor.fields;
    if(saveVendor({...vendor,step,fields}))showVendor(step);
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
  } else if (['vendor-workspace','vendor-listing'].includes(action)&&(vendor.status!=='draft'||action==='vendor-listing')) {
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
    showVendor('preview');showActionNotice('Listing saved.');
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
    error.textContent=file.size>15*1024*1024?'This photo is over 15 MB. Choose a smaller one.':'Choose a JPEG, PNG or WebP photo. This file type isn’t supported.';
    input.value='';
    return;
  }
  input.disabled=true;
  submit.disabled=true;
  try {
    const photo=await productPhoto(file);
    if(!input.isConnected)return;
    if(saveVendor({...vendor,listing:{...vendor.listing,photo}}))refreshListingPhoto();
    else error.textContent='This browser could not save the photo.';
  } catch {
    if(input.isConnected)error.textContent='This photo couldn’t be opened on this device. Take a screenshot of it or choose another JPEG, PNG or WebP photo.';
  } finally {
    if(input.isConnected){input.value='';input.disabled=false;submit.disabled=false;}
  }
});
// A listing's own delivery areas follow its state and are kept in the coverage field.
app.addEventListener('change',e=>{
  const input=e.target;
  if(!input.matches('#seller-deliveryState,[data-listing-area]'))return;
  const form=input.form;
  if(input.id==='seller-deliveryState')form.querySelector('[data-listing-areas]').innerHTML=areaChecklist(input.value,[],{legend:'Delivery areas (optional)',attribute:'data-listing-area',extras:true});
  const coverage=form.elements.coverage;
  coverage.value=[...form.querySelectorAll('[data-listing-area]:checked')].map(box=>box.value).join(', ');
  coverage.dispatchEvent(new Event('input',{bubbles:true}));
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
  } else if (form==='listing') {
    const listing={...vendor.listing,...Object.fromEntries(data),profitSharing:data.has('profitSharing')?'on':'',higherShare:data.has('higherShare')?'on':'off'};
    if(listing.higherShare==='off'){listing.higherShare='';listing.threshold='';listing.upperPercent='';}
    if(listing.profitSharing!=='on'){listing.sharedMargin='';listing.basePercent='';listing.higherShare='';listing.threshold='';listing.upperPercent='';}
    if(e.target.querySelector('[data-delivery-override]')?.open===false)Object.assign(listing,{deliveryState:'',coverage:'',delivery:''});
    const errors=validateListing(listing);
    if(!categories.includes(listing.category))errors.category='Choose a product category.';
    if(listing.category==='Other'&&!String(listing.categoryOther||'').trim())errors.categoryOther='Name the category.';
    if(listing.category!=='Other')listing.categoryOther='';
    if (Object.keys(errors).length) return showVendor('listing',errors);
    if(vendor.listingId)saveCurrentVendorListing(listing);
    else if(saveVendor({...vendor,listing}))showVendor('preview');
  }
});
let state=(s=>devMode?devState(s):s)(M.restore(stored(STORE),{ledger:devMode})),view='home',sheet=null,drawer=false,draft='',hidden=profile.hideBalance,theme=stored('kamso-concept-theme')||profile.theme,typing=false,checking=null,interrupt=false,failNext=false,refreshing=false,focusReturn=null,attachment=null;
let tierReview=null;
const completedTierChecks=new Map();
let voiceState={active:false,phase:'idle',detail:''};
const walletGreeting='Aksistant here. What payment can I help you with?';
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
    connecting:'Connecting microphone',greeting:'Aksistant is speaking',listening:'Listening',
    thinking:'Opening your chat',error:'Voice needs attention',unavailable:'Voice unavailable',paused:'Voice paused'
  }[phase]||'Talk to Aksistant';
  if(changed) panel.querySelector('strong').textContent=title;
  panel.querySelector('small').textContent=voiceState.detail||walletGreeting;
  const retry=overlay.querySelector('[data-action="wallet-voice-retry"]');
  retry.hidden=!['error','paused'].includes(phase);
  if(retry.hidden&&document.activeElement===retry) panel.closest('[role="dialog"]').focus({preventScroll:true});
  if(changed&&['error','unavailable'].includes(phase)) announce(voiceState.detail);
}
function syncVoice(){syncChatComposer(app,{voiceState,ready:Boolean(draft.trim()||attachment),busy:typing,Icon});}
function voiceAnswer(){const chat=M.current(state),t=M.activeTask(state),entry=chat.messages.findLast(m=>m.role==='assistant'&&m.text),last=entry?M.chatMessageText(chat,entry):'Your details are updated.';if(entry?.kind==='smart-earn-report'||!t||!['draft','review'].includes(t.status))return last;if(!t.forWho&&t.kind!=='send'&&t.kind!=='electricity')return 'Is this for you or someone else?';if(t.kind==='request')return last;if(t.kind==='send')return last+' Choose your bank and verify the account on the purchase card before review.';if(t.kind==='electricity'&&!t.meter)return 'What is your '+electricityLabel(t.electricityType).toLowerCase()+'?';if(t.forWho==='other'&&!t.phone)return 'What mobile number should I use?';if(!t.provider)return 'Which provider would you like?';if(!t.amount)return 'How much would you like to purchase in naira?';if(M.CATALOG[t.kind]&&!t.bundle)return t.kind==='data'?'Choose a data plan for your network on the purchase card.':'The demo offers 30 minutes for 300 naira. Would you like 30 minutes?';return 'Your purchase details are filled in. Check the card and tap Review purchase when you are ready. You will approve payment on screen.';}
const namePalette=['#ffb31f','#2b1150','#155e75','#701a75'];let nameColor=0;
const nameInk=()=>namePalette[nameColor]==='#ffb31f'?'#16082e':'#fff';
// A signed-in session still asks for the passcode when Aksistant is reopened; the unlock lasts until the tab is closed.
const sessionUnlocked=()=>{try{return sessionStorage.getItem('kamso-demo-unlocked')==='yes';}catch{return false;}};
let unlocked=scenarioMode||Boolean(integratedSession)&&sessionUnlocked(),signInUI=null;
if(!integratedAccountAuth){try{unlocked=scenarioMode||sessionStorage.getItem('kamso-demo-unlocked')==='yes';}catch{}}
// After the passcode, home loads in with the skeleton and the arrival motion instead of appearing at once.
function arriveAfterSignIn(){
 app.classList.add('dashboard-arrival');later(()=>app.classList.remove('dashboard-arrival'),1100);
 showLoading(app.querySelector('.screen'),'Loading Aksistant',{duration:650});
}
async function lockApp(){
 if(integratedAccountAuth&&!scenarioMode){
  await leaveAccountData();
  try{await accountRequest('logout',{});}catch{announce('Could not sign out. Try again.');return;}
  // Signed out: the next sign in starts in chat. Marking the app locked stops the page saving where it was as it reloads.
  unlocked=false;
  try{sessionStorage.removeItem('kamso-demo-unlocked');clearNavigation(sessionStorage);}catch{}
  location.reload();return;
 }
 pendingReplyMessages.clear();pendingRecipientActions.clear();delayedChatCards.clear();chatCardLoading.clear();stopScanCamera();stopTourMic();tourState=null;stopTrackingTour();homeCommerce=null;homeCommercePending=null;voice.stop();unlocked=false;signInUI?.dispose();signInUI=null;sheet=null;drawer=false;view='home';try{sessionStorage.removeItem('kamso-demo-unlocked');clearNavigation(sessionStorage);}catch{}render();
}
let range=M.rangeFor('This month'),rangeError='',pdfFile=null;
let closeTimer=null;
const statementShareFiles=new Map();
let txFilters=H.emptyFilters(),txDraft=null,txLimit=20,walletScroll=0;
let activePurchaseId=null;

let walletPayment=null,serviceReturn='wallet';
const bankCodes=new Map();
let serviceId='',serviceDraft={},serviceErrors={};let recipientTab='recent',recipientQuery='',savedBeneficiaries=restoreBeneficiaries(stored(BENEFICIARY_STORE)),serviceLookupEpoch=0;
const historyUI=()=>({Button,Icon,IB,profileControl:profileAvatarButton(),back:chatHistoryOrigin?.destination==='transactions'?'chat-history-back':'',txRow:t=>txRow(t,true)});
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
let verificationChecklistReturn=null;
let shopTab='shop',shopItem=null,shopListScroll=0,earnStage='',earnChecklist=false,earnStats='',earnProfileReturn=false,ordersState='',ordersRequest=0;
const shopFilters={shop:'all',catalogue:'all'};
const vendorDates=Object.fromEntries(['sales','smart','returns'].map(tab=>['vendor-'+tab,{period:'all',start:'',end:''}]));
const productKinds={shop:'all',catalogue:'all'};
const commerceQueries={shop:'',catalogue:'',orders:'',...Object.fromEntries(vendorShopTabs.map(([tab])=>['vendor-'+tab,'']))};
function dateFiltersFor(scope){return scope==='sales'?analyticsFilters:scope==='orders'?orderFilters:vendorDates[scope];}
let ordersSide='',boughtOrderPeriod='all',selectedBuyerPurchase=null;
const orderFilters={group:'all',period:'all',start:'',end:'',channel:'all'};
let catalogueProfitOnly=false,catalogueFromSmart=false,catalogueFromSuccess=false,catalogueFromChecklist=false;
let campaignDetailId='';
let selectedOrder='',ordersRole='reseller',orderOrigin=null,orderDetailPending=false,chatSetupOrigin=null,agreementReturn=null,chatProductFlow=null;
const analyticsFilters={period:'all',start:'',end:''};
const accountEnrollmentKey=()=>previewAccount?.phone?enrollmentKey+':'+previewAccount.phone:enrollmentKey;
let access=restoreEnrollment(stored(accountEnrollmentKey()));
// Anyone signed up can join as a reseller or vendor (Tier 0). Verification only gates getting paid.
const eligibleFor=role=>['reseller','vendor'].includes(role);
const tierReady=()=>profile.tier>=1;
const vendorCleared=()=>devMode||vendor.status==='approved';
const hasEarnAccess=role=>enrolled(access,role,eligibleFor(role));
const canManageVendorConnections=()=>unlocked&&!scenarioMode&&hasEarnAccess('vendor')&&eligibleFor('vendor');
const canSwitchEarnRole=()=>hasEarnAccess('reseller')&&hasEarnAccess('vendor');
let setupRole=access.role;
function rememberAccess(next){
  try{localStorage.setItem(accountEnrollmentKey(),JSON.stringify(next));}
  catch{announce('Earn setup could not be saved. Try again.');return false;}
  access=next;
  return true;
}
let earnPeriod='all',earnPeriodChanging=false,earnPeriodTimer;
function earnInfo(role=access.role){
  return {role,active:hasEarnAccess(role),agreed:hasEarnAccess(role),acceptedAt:acceptedOn(access,role),verified:eligibleFor(role),unverified:devMode&&!connected.has('checks'),devChecks:devMode&&connected.has('checks'),canSwitch:canSwitchEarnRole(),status:earnStats,
    eligible:eligibleFor(role),profileTier:profile.tier,reviewState:vendor.status,businessStage:vendor.step,businessType:vendor.type,
    vendorSales:vendorShopStatus==='ready'?vendorShopOrders.reduce((sum,order)=>{
      const date=M.day(order.paid),today=M.day(Date.now());
      if(orderStatus(order)==='cancelled'||date<earnPeriodStart(earnPeriod,today)||date>today)return sum;
      return sum+Math.max(0,(vendorProceeds(order)?.remaining||0)-order.deliveryKobo);
    },0):null,
    metrics:earn.metrics(undefined,undefined,earnPeriod),shopEmpty:role==='vendor'?!vendor.listings.length&&!hasListingChanges(vendor):resellerShopEmpty(),brandingDone:hasEarnAccess(role)&&!brandingPending(role),period:earnPeriod,changingPeriod:earnPeriodChanging,shopCount:restoreEarn(stored(earnKey)).shop.length,listing:vendor.listings.length>0||hasListingChanges(vendor),listingCount:vendor.listings.length,listingDraft:hasListingChanges(vendor)};
}
function updateEarnBanner(){
  const banner=app.querySelector('[data-wallet-earn]');
  if(!banner)return;
  const focused=banner.contains(document.activeElement)?document.activeElement.dataset.action:'';
  banner.innerHTML=walletEarnSummary(earnInfo());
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
let vendorShopTab='inventory',vendorProductTab='listings',vendorInventoryType='all',vendorShopOrders=[],vendorShopStatus='',vendorShopRequest=0;
function isVendorShop(){return view==='shop'&&access.role==='vendor'&&earnStage==='setup'&&setupRole==='vendor'&&hasEarnAccess('vendor')&&!earnChecklist;}
function refreshVendorShop(){
  const request=++vendorShopRequest;
  const retain=vendorShopStatus==='ready';
  if(!retain)vendorShopStatus='loading';
  const minimum=retain?Promise.resolve():new Promise(resolve=>setTimeout(resolve,previewDelay));
  return Promise.all([earn.readOrders('vendor',false),minimum]).then(([orders])=>{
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
// Resellers and vendors both have a Customers tab. A vendor's customers are people who bought from their own shop.
const customersTabOpen=()=>view==='shop'&&(isVendorShop()?vendorShopTab==='customers':shopTab==='customers');
async function loadCustomers(){
  const request=++customerRequest;
  customerStatus='loading';
  if(customersTabOpen())render({scroll:false});
  try{
    const response=await fetch('./api/orders?view=customers'+(isVendorShop()?'&role=vendor':''));
    if(!response.ok)throw Error('Customers unavailable');
    const records=await response.json();
    if(request!==customerRequest)return;
    customerRecords=records;customerStatus='ready';
  }catch{if(request===customerRequest)customerStatus='error';}
  if(request===customerRequest&&customersTabOpen()&&!sheet)render({scroll:false});
}
function updateCustomerResults(){
  const results=app.querySelector('#customer-results');
  if(results)results.innerHTML=customerResults(customerRecords,customerStatus,customerFilters,{Icon,Button});
}
function isChatOrderLinks(){
  return view==='shop'&&Boolean(chatSellerOrigin)&&hasEarnAccess(activeSellerRole())&&(isVendorShop()?vendorShopTab:shopTab)==='links';
}
function shopWorkspace(){
  const refreshLinks=IB('Refresh created orders','order-links-refresh','RotateCcw');
  const orderLinks=(role)=>savedOrderLinksView(savedOrderLinks[role],orderLinkTab,{Button,Icon,query:orderLinkQuery,status:orderLinkFilter,accounts:orderAccounts});
  if(isChatOrderLinks())return '<section class="commerce-page shop-with-action chat-order-links-page">'+
    pageHeader({title:'Created orders',back:'chat-seller-return',backLabel:'Back to chat',right:refreshLinks,className:'commerce-heading'},{IB})+
    orderLinks(activeSellerRole())+'</section>';
  if(vendorDeliveryOpen&&hasEarnAccess('vendor'))return vendorDeliveryDraft?deliveryAddPage(vendorDeliveryDraft,{IB,Button}):deliveryPage(deliveryGroups(vendor),{IB,Button,Icon});
  if(customersTabOpen()&&(isVendorShop()||hasEarnAccess('reseller'))&&customerId)return customerDetail(customerRecords.find(item=>item.id===customerId),customerStatus,{Icon,IB,Fact});
  if(view==='shop'&&campaignDetailId)return earn.campaignPage(campaignDetailId);
  if(view==='shop'&&earnStage==='setup'&&!earnChecklist&&hasEarnAccess(access.role)&&hasEarnAccess(setupRole)){
    setupRole=access.role;
    if(access.role==='reseller')earnStage='';
  }
  if(isVendorShop()&&!shopItem){
    const scope='vendor-'+vendorShopTab;
    return vendorShopPage({unverified:devMode,setupBanner:setupBanner(earnInfo('vendor'),Icon),vendor,tab:vendorShopTab,productTab:vendorProductTab,orders:vendorShopOrders,status:vendorShopStatus,draft:hasListingChanges(vendor),roleControl:(chatSellerOrigin?IB('Back to chat','chat-seller-return','ArrowLeft'):'')+(vendorShopTab==='links'?refreshLinks:'')+shopRoleControl(),profileControl:profileAvatarButton(),resellerOffers:hasEarnAccess('reseller')?earn.savedShopOffers():null,query:commerceQueries[scope],type:vendorInventoryType,dates:vendorDates[scope],canConnect:canManageVendorConnections(),linksContent:vendorShopTab==='links'?orderLinks('vendor'):'',customerContent:vendorShopTab==='customers'?customerList(customerRecords,customerStatus,customerFilters,{Icon,Button}):''},{Icon,IB,Button});
  }
  return view==='shop'&&earnStage&&!shopItem?enrollmentPage({...earnInfo(earnStage==='success'?access.role:setupRole),stage:earnStage,verificationChecklist:earnChecklist,hasActiveRole:hasEarnAccess(access.role)},{Icon,Button,IB}):
    earn.workspace(view,shopTab,ordersState,shopItem,earnStats,shopFilters[view],catalogueProfitOnly,{setupBanner:view==='shop'&&hasEarnAccess('reseller')&&access.role==='reseller'?setupBanner(earnInfo('reseller'),Icon):'',query:commerceQueries[view],catalogueStatus:publishedCatalogueStatus,productKind:productKinds[view],roleControl:(chatSellerOrigin?IB('Back to chat','chat-seller-return','ArrowLeft'):'')+(shopTab==='links'?refreshLinks:'')+shopRoleControl(),profileControl:profileAvatarButton(),readOnly:access.role==='vendor',linksContent:shopTab==='links'?orderLinks('reseller'):'',customerContent:shopTab==='customers'?customerList(customerRecords,customerStatus,customerFilters,{Icon,Button}):''});
}
function savedBuyerPurchases(includeAttempts=false){if(scenarioMode)return ['O05','O06'].includes(scenarioId)?sampleChatOrders().slice(0,3).map((sampleOrder,index)=>{const order=scenarioId==='O05'&&index===2?{...sampleOrder,digital:true,items:[{title:'Weekly budget planner',quantity:1,art:'budget-planner'}]}:sampleOrder;return ({sample:true,order,receipt:{id:order.id,paid:order.date,storeName:'Sample shop',total:[15500,3000,9500][index],lines:order.items}}); }):[];try{const records=previewAccount?boughtHistory(localStorage,previewAccount.phone):readPurchases(localStorage);return includeAttempts?records:records.filter(item=>!item.checkout);}catch{return [];}}
function boughtPurchaseAction(purchase,label,returnIntent=false){
  const {type,shopId,receipt,sample}=purchase;
  const line=receipt.lines[0],art=offerById(line?.art||line?.id);
  const content=offerArt(art||{version:true},36)+'<span><strong>'+esc(label)+'</strong><small>#'+esc(receipt.id)+(receipt.digital||purchase.order?.digital?' · Digital download':'')+'</small></span>'+Icon('ChevronRight');
  return sample?'<button type="button" class="buyer-order-row" data-action="sample-bought-order:'+esc(receipt.id)+'">'+content+'</button>':'<a class="buyer-order-row" href="'+esc(purchaseLink(type,shopId,receipt.id,returnIntent))+'">'+content+'</a>';
}
function chatBuyerPurchases(message){
  const purchases=savedBuyerPurchases();
  return '<div class="bubble"><p>'+esc(message.text)+'</p>'+(purchases.length?purchases.slice(0,3).map(purchase=>boughtPurchaseAction(purchase,purchase.receipt.lines[0]?.title||'Order',message.purchaseIntent==='support'?'support':message.returnIntent)).join(''):'<p class="small muted">No purchases are saved in this browser.</p>')+Button('View Bought orders','chat-bought-orders','quiet')+'</div>';
}
function boughtOrders(purchases){
  const query=commerceQueries.orders.trim().toLowerCase().replace(/^#/,'');
  const today=M.day(Date.now());
  const matching=purchases.filter(({receipt,date:recorded})=>{
    const date=M.day(recorded??receipt.paid);
    const matches=[receipt.id,receipt.storeName,...receipt.lines.map(line=>line.title)].some(value=>String(value??'').toLowerCase().includes(query));
    return matches&&(boughtOrderPeriod==='all'||date>=earnPeriodStart(boughtOrderPeriod,today)&&date<=today);
  });
  if(!matching.length)return '<div id="commerce-results">'+emptyState({icon:'ShoppingBag',title:purchases.length?'No matching purchases':'No purchases saved yet',detail:purchases.length?'Try another search or date.':'Purchases and payment attempts using your Aksistant phone number appear here.'},{Icon})+'</div>';
  const dates=Map.groupBy(matching,({receipt,date})=>M.day(date??receipt.paid));
  return '<div id="commerce-results" class="bought-order-list">'+[...dates].sort(([a],[b])=>b.localeCompare(a)).map(([date,orders])=>
    '<section><h2 class="bought-order-date">'+new Intl.DateTimeFormat('en-NG',{dateStyle:'long',timeZone:'Africa/Lagos'}).format(new Date(date+'T12:00:00Z'))+'</h2><div class="order-card">'+orders.map(({receipt,checkout})=>{
      const tag='button';
      const target='type="button" data-action="bought-order-detail:'+esc(receipt.id)+'"';
      const products=receipt.lines.length;
      const units=receipt.lines.reduce((total,line)=>total+(Number(line.quantity||line.qty)||1),0);
      const title=(receipt.lines[0]?.title||'Order')+(products>1?' + '+(products-1)+' more':'');
      return '<'+tag+' class="buyer-order-row bought-order-row" '+target+'><span><strong>'+esc(title)+'</strong><small>#'+esc(receipt.id)+' · '+products+' '+(products===1?'product':'products')+' · '+units+' '+(units===1?'unit':'units')+'</small><small>'+esc(receipt.storeName||'Shop')+(checkout?' · '+esc(checkout.status):'')+'</small></span><strong>₦'+M.money(Math.round(receipt.total*100))+'</strong>'+Icon('ChevronRight')+'</'+tag+'>';
    }).join('')+'</div></section>').join('')+'</div>';

}
async function loadBuyerTracking(id){
  const pending=sheet;
  const receipt=selectedBuyerPurchase?.receipt;
  const parts=receipt?.orders||(receipt?[receipt]:[]);
  let failed=false;
  const tracked=await Promise.all(parts.map(async part=>{
    if(!part.trackingKey)return part;
    try{
      const response=await fetch('./api/fulfillment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'track',id:part.id,key:part.trackingKey})});
      if(!response.ok)throw Error();
      return {...part,...await response.json(),trackingKey:part.trackingKey};
    }catch{failed=true;return part;}
  }));
  if(sheet!==pending||pending.id!==id)return;
  Object.assign(pending,{loading:false,parts:tracked,failed});
  renderOverlay();
}
function orderWorkspace(){
  if(selectedBuyerPurchase){
    const {receipt,type,shopId,sample,order,checkout}=selectedBuyerPurchase;
    if(checkout)return '<section class="commerce-page order-detail-page">'+pageHeader({title:'Checkout details',back:'bought-order-back',backLabel:'Back to Orders',className:'commerce-heading'},{IB})+
      '<section class="order-card"><h2>'+esc(checkout.status)+'</h2><p>'+esc(checkout.name)+'</p><ul class="chat-order-link-items">'+checkout.lines.map(line=>'<li>'+line.quantity+' × '+esc(line.title)+'</li>').join('')+
      '</ul><p>Total ₦'+M.money(Math.round(checkout.total*100))+'</p><p>'+ (checkout.status==='Payment pending'?'Return to your original checkout to check the payment.':'Review the cart in your original checkout before trying again.')+'</p></section></section>';
    const details=sample?{...receipt,digital:order.digital,fulfillment:{status:order.status==='Delivered'?'delivered':'awaiting-dispatch'},
      lines:receipt.lines.map(line=>({...line,id:line.art,unitKobo:Math.round(receipt.total*100/line.quantity)}))}:receipt;
    const actions=sample?Button('View order actions','sample-bought-order:'+receipt.id,'primary','ArrowRight'):
      Button('Track order','bought-order-track:'+receipt.id,'primary','ArrowRight');
    return '<section class="commerce-page commerce-item-page order-detail-page">'+pageHeader({title:'Order details',back:'bought-order-back',backLabel:'Back to Orders',className:'commerce-heading'},{IB})+
      '<div class="order-detail-scroll">'+buyerOrderDetails(details,Icon)+'</div><footer class="order-action-footer"><div class="floating-action-bar order-floating-actions"><div class="action-bar-buttons">'+actions+'</div></div></footer></section>';
  }
  if(selectedOrder)return earn.orderPage(selectedOrder,{pending:orderDetailPending});
  const canSell=hasEarnAccess('reseller')||hasEarnAccess('vendor');
  const side=canSell?(ordersSide||'sold'):'bought';
  const tabs=canSell?pillTabs([['sold','Sold'],['bought','Bought']],side,'orders-side','Order type','order-side-tabs'):'';
  if(side==='sold')return earn.workspace('orders','',ordersState,null,'','all',false,{...orderFilters,query:commerceQueries.orders,canEarn:canSell,orderSideTabs:tabs,profileControl:profileAvatarButton()});
  return '<section class="commerce-page buyer-orders">'+pageHeader({title:'Orders',primary:chatHistoryOrigin?.destination!=='orders',back:chatHistoryOrigin?.destination==='orders'?'chat-history-back':'',backLabel:'Back to chat',right:profileAvatarButton(),className:'commerce-heading'},{IB})+tabs+
    secondaryOptions([['today','Today'],['7d','7 days'],['1m','1 month'],['all','All time']],boughtOrderPeriod,'bought-order-period','Purchase date','buyer-order-period')+
    commerceSearch('orders',commerceQueries.orders,'Search order ID, shop or product',Icon)+boughtOrders(savedBuyerPurchases(true))+'</section>';
}
function updateCommerceSearch(scope,query){
  if(scope==='order-links'){updateOrderLinkSearch(query);return;}
  if(scope==='customers'){customerFilters.query=query;updateCustomerResults();app.querySelector('[data-action="commerce-search-clear"]').hidden=!query;return;}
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
function showShopStage(stage='',{checklist=false}={}){
  if(view==='wallet')walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;
  view='shop';earnStage=stage;earnChecklist=checklist;shopItem=null;campaignDetailId='';agreementReturn=null;
  sheet=null;drawer=false;render();focusShopHeading();
  refreshEarnStats();
}
async function openShopBrand(role){
  if(!['reseller','vendor'].includes(role))return;
  const previous=sheet;
  try{
    const response=await fetch('./api/shop-brand?'+new URLSearchParams({role}));
    if(!response.ok)throw Error();
    const brand=await response.json();
    if(sheet!==previous)return;
    open('shop-brand',role,{brand:brand||{name:role==='vendor'?(vendor.fields.entity||vendor.fields.name||profile.username):profile.username,color:'#5b21b6',logo:''}});
    showLoading(overlay.querySelector('.sheet-body'),'Loading branding',{controls:true});
  }catch{announce('Could not load storefront branding. Try again.');}
}
// What brings you to Aksistant (asked after the passcode): resellers and vendors land on home like
// everyone else, and their first get-started card is "Become a reseller" or "Become a vendor".
function purposeRoles(){
  let chosen=[];
  try{chosen=JSON.parse(localStorage.getItem('kamso-purpose')||'[]');}catch{}
  return [chosen.includes('resell')&&'reseller',chosen.includes('vendor')&&'vendor'].filter(role=>role&&!hasEarnAccess(role));
}
function startRoleEntry(role){
  // One shared role-entry decision: benefits are shown by callers; unaccepted
  // roles open the agreement first; accepted roles resume at their destination.
  setupRole=role;
  if(role==='vendor'&&hasEarnAccess(role)&&chatSetupOrigin?.connections){
    if(canManageVendorConnections()){
      returnToSetupChat('Vendor setup is complete. You can connect a store or import stock.');
      open('vendor-connections');
    }else openNextVendorVerification();
    return;
  }
  if(hasEarnAccess(role)){showWalletDestination('shop');return;}
  showShopStage('agreement');
}
function openNextVendorVerification(){
  if(devMode){showUnavailable('checks');return;}
  setupRole='vendor';
  if(!tierReady()){
    earnProfileReturn=true;
    openTierReview(profile.tier+1);
    return;
  }
  earnProfileReturn=true;profileReturn='shop';view='profile';
  showVendor(vendor.status==='draft'?vendor.step:'workspace');
}
function returnToEarn(){
  earnProfileReturn=false;
  if(profileReturn==='chat'){vendorListingFromEarn=false;view='chat';render();return;}
  if(profileReturn==='shop'&&earnStage==='checklist'&&hasEarnAccess(setupRole)){vendorListingFromEarn=false;showShopStage('checklist');return;}
  if(profileReturn==='shop'&&(!hasEarnAccess(setupRole)||setupRole!==access.role)){showShopStage('setup');return;}
  if(profileReturn==='wallet'){showWalletDestination('wallet');return;}
  showWalletDestination('shop');
}
function resellerShopEmpty(){
  const saved=restoreEarn(stored(earnKey));
  return !saved.shop.length&&!saved.campaign&&!earn.metrics(undefined,undefined,'all').orders;
}
const brandStepKey=role=>'kamso-brand-step-'+role+(previewAccount?.phone?':'+previewAccount.phone:'');
function setBrandStep(role,value){try{localStorage.setItem(brandStepKey(role),value);}catch{}}
// Only accounts that joined through this setup carry a pending branding step; existing shops are left alone.
const brandingPending=role=>stored(brandStepKey(role))==='pending';
function showWalletDestination(target,requestedRole,{notifyRefresh=false}={}) {
  chatSellerOrigin=null;
  selectedBuyerPurchase=null;
  deliverySettingsReturn=null;vendorDeliveryOpen=false;vendorDeliveryDraft=null;
  orderOrigin=null;orderDetailPending=false;
  if (view==='wallet') walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;
  chatCatalogueOrigin=null;
  if(chatHistoryOrigin?.destination!==target)chatHistoryOrigin=null;
  if (target==='shop') {
    setupRole=access.role;
    shopTab='shop';shopItem=null;campaignDetailId='';customerId='';
    earnStage=!hasEarnAccess(access.role)?'roles':access.role==='reseller'?'':'setup';earnChecklist=false;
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
  if(isVendorShop()&&vendorShopTab==='links')void refreshOrderLinks('vendor');else if(isVendorShop()&&!['inventory','combined'].includes(vendorShopTab))refreshVendorShop();
  if(view==='shop'&&!isVendorShop()&&shopTab==='links')void refreshOrderLinks('reseller');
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
        if(notifyRefresh)showActionNotice(status==='error'?'Could not refresh orders. Try again.':'Orders refreshed.',{error:status==='error'});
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
      catalogueFromChecklist=view==='shop'&&earnStage==='checklist';
      catalogueProfitOnly=catalogueFromSmart;
      shopFilters.catalogue='all';
      productKinds.catalogue='all';
      commerceQueries.catalogue='';
      view='catalogue';shopItem=null;earnStage='';earnChecklist=false;render();focusShopHeading();void loadPublishedCatalogue();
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
// Side menu: one row of icon shortcuts to the main pages (no labels on screen; names for hover and screen readers).
// No current-page highlight: the menu opens from chat Home or a chat, so it would only ever mark Home.
// New-orders dot: shows when an order was paid after the member last opened Orders.
const ORDERS_SEEN_KEY='kamso-orders-seen';
let menuNewOrders=false;
function markOrdersSeen(){menuNewOrders=false;try{localStorage.setItem(ORDERS_SEEN_KEY,String(Date.now()));}catch{}}
async function refreshMenuOrders(){
  const roles=['reseller',...(hasEarnAccess('vendor')?['vendor']:[])];
  try{
    const lists=await Promise.all(roles.map(role=>fetch('./api/orders?'+new URLSearchParams({role,grouped:'0'})).then(r=>r.ok?r.json():[]).catch(()=>[])));
    const latest=Math.max(0,...lists.flat().map(order=>Number(order?.paid)||0));
    let seen=0;try{seen=Number(localStorage.getItem(ORDERS_SEEN_KEY))||0;}catch{}
    // First check on this device sets the starting point, so older orders don't show as new.
    if(!seen){markOrdersSeen();return;}
    menuNewOrders=view!=='orders'&&latest>seen;
    const button=overlay.querySelector('.menu-shortcuts [data-action="dock:orders"]');
    if(button){button.querySelector('.menu-dot').hidden=!menuNewOrders;button.setAttribute('aria-label','Orders'+(menuNewOrders?', new orders':''));}
  }catch{}
}
function menuShortcuts(){
  const items=[['home','home','ChatBubble','Chat home'],['dock:wallet','wallet','Wallet','Wallet'],['dock:shop','shop','ShoppingBag','Shop'],['dock:orders','orders','FileText','Orders'],['dock:transactions','transactions','ReceiptText','Transactions']];
  return '<nav aria-label="Go to"><ul class="menu-shortcuts">'+items.map(([action,,icon,label])=>'<li><button type="button" data-action="'+action+'" aria-label="'+label+(action==='dock:orders'&&menuNewOrders?', new orders':'')+'" title="'+label+'">'+Icon(icon)+(action==='dock:orders'?'<span class="menu-dot" aria-hidden="true"'+(menuNewOrders?'':' hidden')+'></span>':'')+'</button></li>').join('')+'</ul></nav>';
}
function menuAccount(){
  const name=profile.username&&profile.username!=='Newcomer'?profile.username:(profile.name||'Your account');
  const verified=profile.tier>=1,digits=String(profile.phone||'').replace(/\D/g,''),lastFour=digits.length>=4?digits.slice(-4):'';
  return '<button class="menu-account" type="button" data-action="profile" aria-label="Profile and settings for '+esc(name)+'"><span class="menu-avatar" aria-hidden="true">'+avatarHTML(profile)+'</span><span class="menu-who"><strong>'+esc(name)+'</strong><small>'+(lastFour?'••• '+lastFour+' · ':'')+'Profile &amp; settings</small><span class="menu-tier'+(verified?'':' is-pending')+'">'+(verified?Icon('Check'):'')+esc(P.tierLabel(profile.tier))+'</span></span>'+Icon('ChevronRight')+'</button>';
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
    finishActivityAction('order:'+current.id,updated);
    if(sheet===current&&orderOrigin&&ordersRole==='vendor')vendorShopOrders=updated.flatMap(order=>order.parts||[order]);
    if(sheet===current)close(()=>{
      render({scroll:false});
      app.querySelector('[data-action="order-update"], [data-action="order-track"]')?.focus({preventScroll:true});
      showActionNotice('Order status updated.');
    });
  }catch(error){
    if(sheet===current){
      form.querySelector('#order-status-error').textContent=error.message||'Could not save the update.';
    }
  }finally{current.saving=false;stopLoading();}
}
function arrangeSheetActions(){
  const footer=overlay.querySelector('.sheet-footer');
  if(!footer||footer.querySelector(':scope > .sheet-footer-group'))return;
  const back=footer.querySelector('[data-sheet-back]');
  if(back)footer.prepend(back);
  for(const primary of footer.querySelectorAll('.button:not(.quiet):not([data-sheet-back])'))footer.append(primary);
}
overlay.addEventListener('input',e=>{if(e.target.id==='vendor-resell-percent'&&sheet?.kind==='vendor-resell'){sheet.percent=e.target.value;sheet.error='';const preview=overlay.querySelector('[data-resell-preview]');if(preview)preview.innerHTML=resellPreview(sheet);const slot=overlay.querySelector('[data-resell-error]');if(slot)slot.textContent='';return;}if(e.target.matches('[data-product-studio-headline]')&&sheet?.kind==='product-studio')sheet.headline=e.target.value;if(e.target.id==='earn-shop-price')earn.updatePrice(e.target);if(e.target.id==='campaign-credits')earn.updateCampaignCredits(e.target,sheet?.id);});
const label=t=>M.TITLES[t.kind],amount=t=>'₦'+M.money(Math.round(Number(t.amount||0)*100));
const balance=()=>hidden?'••••••':'<span class="cur">₦</span><span data-balance-text>'+M.money(state.balance)+'</span>';
const bigBalance=()=>{if(hidden)return '<span class="whole">••••</span>';const [whole,dec]=M.money(displayedBalance).split('.');return '<span class="cur">₦</span><span class="whole">'+whole+'</span>'+'<span class="dec" '+(dec?'':'hidden')+'>'+(dec?'.'+dec:'')+'</span>';};
const status=t=>t.status==='draft'?(Object.keys(M.validate(state,t)).length?'Needs details':'Ready to review'):({draft:'Needs details',review:'Awaiting approval',processing:'Processing',uncertain:'Check status',paid:'Paid',failed:'Failed',skipped:'Skipped',cancelled:'Cancelled'})[t.status];
function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn();},ms);timers.add(id);}
function save(){if(scenarioMode)return;try{localStorage.setItem(STORE,JSON.stringify(state));localStorage.setItem('kamso-concept-theme',theme);}catch{announce('Demo history could not be saved.');}}
function announce(text){announcer.textContent=text;}
function updateProfile(patch,{refresh=true}={}){const focusAction=document.activeElement?.dataset?.action;profile=P.restoreProfile(JSON.stringify({...profile,...patch}),previewAccount);try{localStorage.setItem(P.PROFILE_STORE,JSON.stringify(profile));}catch{announce('Profile changes could not be saved.');}if('hideBalance' in patch)hidden=profile.hideBalance;if('theme' in patch){theme=profile.theme;save();}if(!refresh)return;render({scroll:false});if(focusAction)[...document.querySelectorAll('[data-action]')].find(el=>el.dataset.action===focusAction&&!el.closest('[inert]'))?.focus({preventScroll:true});}
function walletRoleControl(){
  return hasEarnAccess(access.role)?`<button type="button" class="earn-role-switch" data-action="earn-role-picker" aria-haspopup="dialog" aria-label="Switch role, currently ${access.role}">${access.role==='vendor'?'Vendor':'Reseller'}${Icon('ChevronDown')}</button>`:'';
}
function shopRoleControl(){
  return hasEarnAccess(access.role)?IB('Switch role','earn-role-picker','Users'):'';
}
function profileAvatarButton(){return '<button type="button" class="wallet-avatar" data-action="profile" aria-label="Profile">'+(profile.avatar?avatarHTML(profile):Icon('User'))+'</button>';}
function Header({balance=false,notifications=true}={}){if(view==='chat')return '<header class="header chat-top">'+IB('Back to dashboard','home','ArrowLeft')+'<div class="header-balance">'+BalanceControl(true)+'</div><div class="header-actions">'+IB('Search this conversation','chat-search','Search')+IB('More options','chat-more','MoreHorizontal')+'</div></header>'; if(view==='wallet')return `<header class="page-header destination-header wallet-header">${profileAvatarButton()}<div class="wallet-welcome"><strong>Hello, ${esc(profile.username)} <span aria-hidden="true">👋</span></strong><small>${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'Africa/Lagos'})}</small></div><div class="wallet-header-actions">${walletRoleControl()}${notificationButton()}</div></header>`;return `<header class="header${balance?' chat-top':''}${view==='home'?' dashboard-header':''}">${IB('Chat history','history','Menu')}${balance?`<div class="header-balance">${BalanceControl(true)}</div>`:`<button class="wordmark" data-action="home">${view==='wallet'?'Wallet':brandLogo()}</button>`}<div class="header-actions">${notifications?notificationButton():''}${profileAvatarButton()}</div></header>`;}
const walletMark=()=>`<span class="wallet-mark" aria-hidden="true">${Icon('Wallet')}</span>`;
function BalanceControl(compact=false,showLabel=false,combined=false){const identity=`<span class="balance-identity">${walletMark()}${showLabel?'<span>Wallet balance</span>':'<span class="sr-only">Wallet balance</span>'}</span>`;return `<div class="balance-control ${compact?'inline':'hero'}${combined?' home-balance-combined':''}">${combined?'':identity}<div class="mini-balance">${combined?identity:''}<div class="chat-balance-amount"><strong>${bigBalance()}</strong>${IB(hidden?'Show balance':'Hide balance','balance',hidden?'EyeOff':'Eye')}</div></div></div>`;}
const chipIcon=t=>/statement|month|today|bill/i.test(t)?'ReceiptText':/balance/i.test(t)?'Eye':/back/i.test(t)?'ArrowRight':/send/i.test(t)?'Send':/data/i.test(t)?'Wifi':'Phone';
function sellerChatChips(){
  if(scenarioMode||!hasEarnAccess(access.role))return '';
  const choices=[['Create order','ShoppingBag'],['Share store link','Share2'],
    access.role==='vendor'?['Add a listing','Plus']:['Start Smart Earn','TrendingUp'],['Show my created orders','Clock']];
  return choices.map(([label,icon])=>'<button type="button" class="suggestion-chip" data-prompt="'+esc(label)+'">'+Icon(icon)+esc(label)+'</button>').join('');
}
function Composer(){const home=view==='home';const quickActions={'Choose from beneficiaries':'chat-beneficiaries','Choose phone contact':'chat-phone-contact','Review details':'review','Choose bank':'chat-quick','Use sample account':'chat-quick','Verify account':'verify-account','Check status':'check'};const focused=focusTaskId();const task=M.findTask(state,focused);const chips=home?homeQuickActions():(waitsForChatRecipient(M.findTask(state,focused))?[]:M.suggestions(state,focused)).filter(text=>!(task?.kind==='send'&&text==='Choose from beneficiaries')&&!(task?.forWho==='other'&&!task.phone&&['airtime','data'].includes(task.kind)&&['Choose from beneficiaries','Choose phone contact'].includes(text))).map(text=>`<button class="suggestion-chip" ${quickActions[text]?'data-action="'+quickActions[text]+':'+esc(focused||'')+'"':'data-prompt="'+esc(text)+'"'}>${Icon(chipIcon(text))}${esc(text)}</button>`).join('');return chatComposer({
  chips:chips+(!home&&!task?sellerChatChips():''),suggestionsLabel:home?'Quick actions':'Suggestions',suggestionsEnd:home?chatShortcutMore(Icon):'',draft,describedBy:typing?'typing-label':'',
  attachment:composerAttachment(attachment?.url,Icon),
  tools:composerTools(Icon),
  cta:composerButton(voiceState,{ready:Boolean(draft.trim()||attachment),busy:typing,Icon}),
  wallet:'<button class="wallet-link" data-action="wallet" aria-label="Tap or swipe up for wallet mode">'+Icon('ChevronUp')+'Tap or swipe up for wallet mode</button>'
 });}
function serviceUI(){
  return {Icon,IB,Button,records:state.transactions,saved:savedBeneficiaries,recipientTab,recipientQuery,
    serviceReturn,balanceControl:BalanceControl(true,true),banks:M.BANKS,bankCodes,
    tier:P.TIERS.find(tier=>tier.id===profile.tier),available:state.balance,hideBalance:hidden};
}
function patchService(focusAction=''){if(view!=='service')return;const previousTabs=tabPositions(app);const body=app.querySelector('.service-body'),top=body?.scrollTop||0,likelyLeft=body?.querySelector('.likely-row')?.scrollLeft||0,template=document.createElement('template');template.innerHTML=servicePage(serviceId,serviceDraft,serviceErrors,serviceUI());const next=template.content.querySelector('.service-body');if(body&&next){body.replaceChildren(...next.childNodes);body.scrollTop=top;const likely=body.querySelector('.likely-row');if(likely)likely.scrollLeft=likelyLeft;}const footer=app.querySelector('.service-footer'),nextFooter=template.content.querySelector('.service-footer');if(footer&&nextFooter)footer.replaceChildren(...nextFooter.childNodes);syncHeader();moveTabIndicator(app,previousTabs);if(/^(wpage-seg|wpage-bill-type|transfer-tab):/.test(focusAction)){showLoading(app.querySelector(focusAction.startsWith('transfer-tab:')?'#transfer-recipient-results':'.service-tab-content'),'Updating options');}if(focusAction)[...app.querySelectorAll('[data-action]')].find(el=>el.dataset.action===focusAction)?.focus({preventScroll:true});}
function checkServiceAccount(){if(view!=='service'||serviceId!=='send'||!serviceDraft.bank||!/^\d{10}$/.test(serviceDraft.account||''))return;const token=++serviceLookupEpoch,lookupKey=serviceDraft.bank+'|'+serviceDraft.account;serviceDraft.lookupPhase='checking';const slot=app.querySelector('#transfer-lookup');if(slot)slot.innerHTML='<div class="account-lookup" aria-busy="true"><span class="skeleton-line"></span><small>'+(devMode?'Checking account…':'Checking demo account…')+'</small></div>';later(()=>{if(token!==serviceLookupEpoch||view!=='service'||serviceId!=='send'||lookupKey!==serviceDraft.bank+'|'+serviceDraft.account)return;serviceDraft.lookupPhase='done';const template=document.createElement('template');template.innerHTML=servicePage('send',serviceDraft,serviceErrors,{Icon,IB,Button,records:state.transactions,saved:savedBeneficiaries,recipientTab,recipientQuery,balanceControl:BalanceControl(true,true)});const current=app.querySelector('#transfer-lookup');if(current)current.replaceChildren(...template.content.querySelector('#transfer-lookup').childNodes);syncSendStep();},450);}
document.addEventListener('focusout',e=>{if(e.target?.dataset?.wpage==='account'&&serviceDraft?.lookupPhase!=='done')checkServiceAccount();});
function showSendAmount(){
  const input=app.querySelector('#service-amount');if(!input)return;
  const shown=amountDisplay(serviceDraft.amount);input.value=shown;input.style.width=amountWidth(shown);
}
// Keeps Next and Continue off until the account is confirmed and the amount is allowed.
function syncSendStep(){
  if(view!=='service'||serviceId!=='send')return;
  const cta=app.querySelector('.service-footer [data-action="wpage-continue"]');
  if(serviceDraft.step==='amount'){
    const status=sendAmountState(serviceDraft,serviceUI()),note=app.querySelector('#send-amount-status');
    if(note)note.textContent=status.message;app.querySelector('#service-amount')?.setAttribute('aria-invalid',String(Boolean(status.message)));if(cta)cta.disabled=!status.ok;
    app.querySelectorAll('.amount-chip').forEach(chip=>chip.setAttribute('aria-pressed',String(Number(chip.dataset.action.split(':')[1])===Number(serviceDraft.amount))));
  }else if(cta)cta.disabled=!recipientReady(serviceDraft);
}
function returnFromService({finished=false}={}){
  if(!finished&&serviceId==='send'&&serviceDraft.step==='amount'){
    serviceDraft.step='recipient';serviceErrors={};render();
    app.querySelector('#service-account')?.focus({preventScroll:true});return;
  }
  view=serviceReturn;render();const wallet=app.querySelector('.wallet-view');if(wallet)wallet.scrollTop=walletScroll;app.querySelector('[data-action="wpage:'+serviceId+'"]')?.focus({preventScroll:true});}
function runService(){const outstanding=walletPayment?.id?M.findTask(state,walletPayment.id):null;if(outstanding&&['processing','uncertain'].includes(outstanding.status)){sheet={kind:outstanding.status==='processing'?'processing':'pending',id:outstanding.id};renderOverlay();return;}const errors=validateService(serviceId,serviceDraft,state.balance);
const selectingRecipient=serviceId==='send'&&serviceDraft.step!=='amount';
if(selectingRecipient&&!recipientReady(serviceDraft))return;
if(serviceId==='send'&&serviceDraft.step==='amount'&&!sendAmountState(serviceDraft,serviceUI()).ok)return;
if(selectingRecipient)delete errors.amount;
if(serviceId==='electricity'&&!errors.meter&&serviceDraft.verifiedBill!==String(serviceDraft.meter).replace(/\s/g,''))errors.meter='Verify the '+(serviceDraft.electricityType==='postpaid'?'account':'meter')+' before review.';serviceErrors=errors;if(Object.keys(errors).length){patchService();if(serviceId==='send')app.querySelector('.service-body').scrollTop=0;app.querySelector('[data-error-scope="service"]')?.focus({preventScroll:true});return;}
if(selectingRecipient){
  serviceDraft.step='amount';render();
  app.querySelector('#service-amount')?.focus({preventScroll:true});return;
}
const prompt=serviceMessage(serviceId,serviceDraft),patch=servicePatch(serviceId,serviceDraft),before=new Set(M.current(state).tasks.map(t=>t.id));let task=walletPayment?.serviceId===serviceId?M.findTask(state,walletPayment.id):null;if(!task||!['draft','review'].includes(task.status)){state=M.sendUser(state,prompt);state=M.reply(state,prompt);task=M.current(state).tasks.find(t=>!before.has(t.id));}if(task&&patch){state=M.updateTask(state,task.id,patch);if(serviceId==='electricity')state=M.verifyMeter(state,task.id);else if(serviceId==='send')state=M.verifyAccount(state,task.id);}if(task)state=M.review(state,task.id);activePurchaseId=task?.id||null;walletPayment=task?{id:task.id,serviceId}:null;draft='';sheet=task&&M.findTask(state,task.id).status==='review'?{kind:'review',id:task.id}:null;save();render();announce('Check your final payment details before approval.');}
const emailVerificationPending=()=>!devMode&&previewAccount?.emailVerified===false;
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
  if(previous===JSON.stringify(activityEntries()))return;
  syncNotificationButton();
  if(sheet?.kind==='updates')renderOverlay({animate:false});
  if(view==='home'&&!sheet&&!drawer){
    refreshResumeTasks();
  }
}
function refreshResumeTasks(){
  const carousel=app.querySelector('.resume-carousel');
  const offset=carousel?.scrollLeft||0;
  if(carousel)carousel.outerHTML=ResumeTasks();
  else app.querySelector('#reward-notice')?.insertAdjacentHTML('beforebegin',ResumeTasks());
  const updated=app.querySelector('.resume-carousel');
  if(updated)updated.scrollLeft=offset;
}
function activityEntries(){
  const updates=new Map();
  if(profile.orderUpdates&&homeCommerce?.scope===commerceScope()){
    for(const {role,order} of homeCommerce.rows){
      const product=order.lines[0]?.title||'Order',reference='#'+order.id.slice(0,8);
      const detail=product+' · '+reference;
      const key='order:'+order.id;
      updates.set(key,{key,id:order.id,role,actionable:role==='vendor'&&['awaiting-dispatch','delivery-issue'].includes(orderStatus(order)),title:orderStatus(order)==='delivered'?'Order delivered':'Order received',icon:'ShoppingBag',at:order.paid,detail:detail+' · '+orderStatusLabels[orderStatus(order)]});
      if(order.returnRequest){
        const decision=order.returnRequest.decision,returnKey='return:'+order.id;
        updates.set(returnKey,{key:returnKey,id:order.id,role,actionable:role==='vendor'&&!decision,title:decision?.kind==='refund'?'Order refunded':'Return request',icon:'RotateCcw',at:decision?.at||order.returnRequest.at||order.paid,detail});
      }
    }
  }
  if(profile.paymentUpdates)for(const tx of state.transactions){
    if(tx.direction!=='in'||tx.status!=='paid'||tx.kind==='reward')continue;
    const key='transfer:'+tx.reference;
    updates.set(key,{key,receipt:tx.reference,title:'Money received',icon:'ArrowDownLeft',at:tx.updatedAt||tx.at,detail:'₦'+M.money(tx.total)+' · '+tx.name+' · '+tx.reference});
  }
    const viewed=new Map(viewedActivity().map((revision,index)=>[revision,index]));
  const timestamp=value=>typeof value==='number'?value:Date.parse(value)||0;
  return [...updates.values()].sort((a,b)=>(viewed.get(activityRevision(b))??-1)-(viewed.get(activityRevision(a))??-1)||timestamp(b.at)-timestamp(a.at));
}
const activityStorageKey=()=>accountEnrollmentKey()+':viewed-activity';
const activityRevision=entry=>JSON.stringify([entry.key,entry.at,entry.title,entry.detail]);
function viewedActivity(){
  try{
    const entries=JSON.parse(stored(activityStorageKey())||'[]');
    return Array.isArray(entries)?entries:[];
  }catch{return [];}
}
const notificationStorageKey=()=>accountEnrollmentKey()+':read-notifications';
function notificationEntries(){
  let saved=[];
  try{saved=JSON.parse(stored(notificationStorageKey())||'[]');}catch{}
  const read=new Set(Array.isArray(saved)?saved:[]);
  const viewed=new Set(viewedActivity());
  const orders=profile.orderUpdates?activityEntries().filter(entry=>entry.role).map(entry=>{
    const revision=activityRevision(entry);
    return {key:'activity:'+revision,read:viewed.has(revision),action:'chat-activity:'+entry.key,icon:entry.icon,title:entry.title,detail:entry.detail};
  }):[];
  const payments=profile.paymentUpdates?state.transactions.slice().reverse().map(t=>({
    key:'payment:'+JSON.stringify([t.id,t.status,t.updatedAt||t.at]),action:'receipt:'+t.id,
    icon:t.status==='paid'?'CircleCheck':t.status==='failed'?'CircleAlert':'Clock',
    title:t.name+' '+(t.status==='paid'?(t.direction==='in'?'received':t.kind==='send'?'sent':'purchased'):t.status==='failed'?'failed':'pending'),
    detail:M.time(t.at)+' · View receipt',
  })):[];
  const rewards=profile.rewardUpdates?rewardReminders.notifications.slice().reverse().map(n=>({
    key:'reward:'+n.id,read:n.read,action:'reward-notification:'+n.id,icon:'Gift',title:n.title,detail:n.text,
  })):[];
  // Decisions on the vendor's own listings always show: each one means they can sell, or have something to fix.
  const decided={approved:['CircleCheck',' is live','Approved. Resellers can add it now.'],changes:['CircleAlert',' needs changes',''],rejected:['CircleAlert',' wasn’t accepted',''],removed:['CircleAlert',' was taken down','']};
  const listings=vendor.listings.filter(item=>decided[item.review?.status]).sort((a,b)=>b.review.at-a.review.at).map(item=>{
    const [icon,title,detail]=decided[item.review.status];
    return {key:'listing:'+item.id+':'+item.review.status+':'+item.review.at,action:'listing-review:'+item.id,icon,title:item.title+title,detail:detail||item.review.reason};
  });
  return [...listings,...orders,...payments,...rewards].map(entry=>({...entry,read:Boolean(entry.read||read.has(entry.key))}));
}
function markNotificationsRead(keys){
  if(!keys.length)return false;
  try{
    const previous=JSON.parse(stored(notificationStorageKey())||'[]');
    localStorage.setItem(notificationStorageKey(),JSON.stringify([...new Set([...(Array.isArray(previous)?previous:[]),...keys])]));
  }catch{announce('Could not save your notification read status. Try again.');return false;}
  syncNotificationButton();
  return true;
}
function markActivityViewed(entry){
  try{
    const revision=activityRevision(entry);
    const entries=viewedActivity().filter(value=>value!==revision);
    localStorage.setItem(activityStorageKey(),JSON.stringify([...entries,revision].slice(-500)));
  }catch{}
}
function finishActivityAction(key,orders){
  if(!homeCommerce||homeCommerce.scope!==commerceScope()||!Array.isArray(orders))return;
  const updated=orders.find(order=>order.id===key.slice(key.indexOf(':')+1));
  if(!updated)return;
  homeCommerce.rows=homeCommerce.rows.map(row=>row.order.id===updated.id?{...row,order:updated}:row);
  const entry=activityEntries().find(item=>item.key===key);
  if(entry)markActivityViewed(entry);
}
function activityRows(query=''){
  const terms=query.trim().toLowerCase().split(/\s+/);
  const rows=activityEntries().filter(entry=>terms.every(term=>(entry.title+' '+entry.detail).toLowerCase().includes(term)));
  return rows.length?rows.map(entry=>'<button class="update-row" data-action="chat-activity:'+esc(entry.key)+'">'+Icon(entry.icon)+'<span>'+esc(entry.title)+'<small>'+esc(entry.detail)+'</small></span>'+Icon('ChevronRight')+'</button>').join(''):'<div class="empty"><h2>'+(query.trim()?'No matching activity':'No activity yet')+'</h2><p>'+(query.trim()?'Try another product, name or reference.':'Orders and incoming money will appear here.')+'</p></div>';
}
function chatCommerceSummary(message){
  const entries=message.activityKey?activityEntries():[];
  const rows=message.scope===commerceScope()&&Array.isArray(message.entries)?message.entries.filter(row=>row.key==='email'?true:row.receipt?Boolean(M.findRecord(state,row.receipt)):hasEarnAccess(row.role)).map(row=>entries.find(entry=>entry.key===row.key)||row):[];
  // In the activity list, an item stays after its receipt or order is opened, dimmed so the rest stand out.
  const seen=message.activityKey==='list'?new Set(viewedActivity()):null;
  return '<div class="bubble'+(seen?' activity-list':'')+'"><p>'+esc(rows.length?message.text:'This update is unavailable for the current account.')+'</p>'+rows.map(row=>'<div class="buyer-order-row'+(seen?.has(activityRevision(row))?' is-viewed':'')+'"'+(seen&&row.key!=='email'?' data-activity-row="'+esc(row.key)+'"':'')+'><span><strong>'+esc(row.title)+'</strong><small>'+esc(row.detail)+'</small></span>'+(row.key==='email'?(emailVerificationPending()?Button(previewAccount.email?'Verify email':'Add email','chat-email','quiet'):'<span>Email verified</span>'):Button(row.receipt?'View receipt':'View order',row.receipt?'receipt:'+esc(row.receipt):'chat-commerce-order:'+row.role+':'+esc(row.id),'quiet'))+'</div>').join('')+'</div>';
}
function openActivityChat(key){
  if(key==='email'){openEmailChat();return;}
  const entry=key==='email'&&emailVerificationPending()?{key,title:previewAccount.email?'Verify email':'Add your email',detail:'Verify an email address to use it for sign in.'}:activityEntries().find(row=>row.key===key);
  if(!entry)return;
  {
    // One list of every new update, newest first, each with its own View receipt or View order.
    // An item is marked as seen when that button is used, not when the list opens.
    const seen=new Set(viewedActivity());
    const list=[entry,...activityEntries().filter(item=>item.key!==key&&(item.actionable||!seen.has(activityRevision(item))))].slice(0,12);
    const scope=commerceScope();
    const existing=state.chats.find(chat=>chat.messages.some(message=>message.activityKey==='list'&&message.scope===scope));
    if(existing){
      state=M.selectChat(state,existing.id);
      const summary=M.current(state).messages.findLast(message=>message.activityKey==='list'&&message.scope===scope);
      const shown=new Set(summary.entries.map(row=>row.key));
      summary.entries=[...list.filter(row=>!shown.has(row.key)),...summary.entries].slice(0,30);
    }else state=M.replyCommerceSummary(M.sendUser(M.newChat(state),'Show my activity'),'Here’s the activity from your account.',scope,list,'list');
  }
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
  return {id:order.id,role,date:order.paid,status,link,items:(order.lines||[]).map(line=>({title:line.title||'Item',quantity:Number(line.quantity)||1,category:offerById(line.id)?.category||'',photo:typeof line.photo==='string'&&/^(?:https?:\/\/|data:image\/(?:png|jpeg|webp);base64,)/i.test(line.photo)?line.photo:'',art:['flask','journal','tote','budget-planner'].includes(line.id)?line.id:''}))};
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
async function lookupOrder(id){
  try{
    const response=await fetch('./api/fulfillment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'lookup',id})});
    return response.ok?await response.json():null;
  }catch{return null;}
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
    // Not one of their own: the order ID still shows its status and receipt.
    if(reference&&!matches.length&&!scenarioMode){
      const found=await lookupOrder(reference);
      if(sheet!==active||state.current!==source||commerceScope()!==scope)return;
      if(found){selectChatOrder({...chatOrderSnapshot(found,'lookup'),receipt:found});return;}
    }
    Object.assign(active,{orders,loading:false});
  }catch{if(sheet!==active)return;Object.assign(active,{loading:false,error:true});}
  if(sheet===active)renderOverlay({animate:false});
}
function selectChatOrder(order){
  state=M.replyOrderCard(state,order,commerceScope());
  sheet=null;save();render();
}
const sampleShopPrices=new Map();
function chatProductList(destination){
  if(!scenarioMode&&!hasEarnAccess(destination==='inventory'?'vendor':'reseller'))return [];
  const records=scenarioMode?offers.filter(item=>['flask','tote','journal','budget-planner'].includes(item.id))
    :destination==='inventory'?vendor.listings
    :destination==='shop'?earn.savedShopOffers():offers;
  return records.filter(item=>destination!=='profit'||hasProfitSharing(item)).map(item=>({
    ...item,...(scenarioMode&&destination==='inventory'&&item.id==='flask'?{stock:12}:{}),priceKobo:destination==='inventory'&&!scenarioMode?Math.round(Number(item.price)*100):
      destination==='shop'&&(sampleShopPrices.has(item.id)||item.shopPrice!=null)?(sampleShopPrices.get(item.id)??Math.round(item.shopPrice*100)):item.supplyKobo
  }));
}
// Where a reseller's customers live, or where a buyer wants delivery: null until they choose, [] for all of Nigeria. Saved with their account.
const statesKey=use=>use==='buy'?'kamso-buying-states':'kamso-selling-states';
function savedStates(use){
  try{const saved=JSON.parse(stored(statesKey(use)));return Array.isArray(saved)?saved.filter(name=>deliveryStates.includes(name)):null;}catch{return null;}
}
// Shops found for a set of products, or undefined while still looking.
const shopsFound=new Map();
function nearbyShops(products){
  const key=products.join(),saved=shopsFound.get(key);
  if(saved&&(saved.loading||Date.now()-saved.at<120000))return saved.shops;
  const entry={loading:true,at:Date.now(),shops:saved?.shops};shopsFound.set(key,entry);
  void shopsSelling(products).catch(()=>[]).then(shops=>{
    Object.assign(entry,{loading:false,at:Date.now(),shops});
    if(unlocked&&view==='chat'&&!sheet)render({scroll:false});
  });
  return entry.shops;
}
function sellerChatReply(action){
  const active=activeSellerRole();
  const role=action==='listing'?'vendor':action==='smart-start'?'reseller':active;
  const setup=()=>'<p>Complete '+role+' setup to use this feature.</p>'+Button('Continue '+role+' setup','chat-setup:'+role,'quiet');
  if(!hasEarnAccess(role))return scenarioMode?'':setup();
  if(action==='share'&&role==='vendor'&&!vendorCleared()&&!scenarioMode)return '<p>Complete vendor verification to share your shop link.</p>'+Button('Continue vendor setup','chat-setup:vendor','quiet');
  const details={
    listing:['Choose how to add your products.','Add a listing','earn-vendor-listing'],
    share:['Share your storefront so buyers can browse your products and build a cart.','Share store link',role==='vendor'?'vendor-preview-link':'earn-share'],
    links:['See the links and account numbers you made for customers, and which ones are paid.','View created orders','chat-seller-workspace:links'],
    role:['Choose a seller role or see what you’ll need to set one up.','Switch Earn role','earn-role-picker'],
    smart:['Open Smart Earn to review your campaigns and available actions.','Open Smart Earn','chat-seller-workspace:smart'],
    'smart-start':['Choose a product from My Shop to review its Smart Earn offer.','Choose a product','chat-smart-products'],
    branding:['Update the name, color and logo shared by your storefronts and campaign creatives.','Edit branding','shop-brand:'+role]
  }[action];
  if(!details)return '';
  const [message,label,destination]=details;
  return '<p>'+esc(message)+'</p>'+Button(label,destination,'quiet');
}
function chatFlowReply(m){
  const body=text=>'<div class="bubble">'+text+'</div>';
  if(m.kind==='service-alternatives'){
    const {text,alternatives}=suggestionsFor(m,{reseller:scenarioMode||hasEarnAccess('reseller'),vendor:scenarioMode||hasEarnAccess('vendor')});
    return body('<p>'+esc(text)+'</p><div class="period-choices">'+alternatives.map(label=>Button(label,'prompt:'+label,'quiet')).join('')+'</div>');
  }
  if(m.kind==='role-entry'){
    if(hasEarnAccess(m.role))return body('<p>You’re already a '+m.role+'.</p>'+(scenarioMode?'':Button(m.role==='vendor'?'Open Inventory':'Browse Catalogue','chat-shop-nav:'+(m.role==='vendor'?'inventory':'catalogue'),'quiet')));
    return body('<p>'+(m.role==='vendor'?'As a vendor, you list your products and resellers sell them for you. It’s free to join, and Aksistant takes 5% of your supply price when a sale completes. You’ll need to verify your business before you can share your shop.':
      'As a reseller, you pick products from vendors, set your own price and share your shop link. You don’t buy stock first. It’s free to join, and Aksistant takes 15% of what you earn when a sale completes. You’ll need to verify your identity before you can withdraw.')+'</p>'+
      (scenarioMode?'':Button('Become a '+m.role,'chat-setup:'+m.role,'quiet')));
  }
  if(m.kind==='seller-action')return body(sellerChatReply(m.action));
  if(m.kind==='vendor-setup-progress')return body('<p>'+esc(m.text)+'</p>'+
    (canManageVendorConnections()?Button('Connect store','vendor-connections','quiet'):
      Button('Continue verification','chat-setup:connections','quiet')));
  if(m.kind==='inventory-connections')return canManageVendorConnections()?
    body('<p>'+esc(m.text)+'</p>'+Button('Open Connections','vendor-connections','quiet')):
    body('<p>Complete vendor verification and accept the vendor agreement to import stock or open Connections.</p>'+
      (scenarioMode?'':Button('Continue vendor setup','chat-setup:connections','quiet')));
  if(m.kind==='request-created')return body('<p>Sample request created for <strong>'+esc(m.recipient)+'</strong> for <strong>₦'+M.money(m.amountKobo)+'</strong>.</p><p>No request was sent to the recipient.</p>');
  if(m.kind==='order-picker')return body('<p>'+esc(m.text)+'</p>'+Button('See order list','chat-order-list:'+(m.reference||''),'quiet'));
  if(m.kind==='product-search'){
    // Only resellers pick products from vendors. Everyone else is told why, and shown the way in.
    if(!scenarioMode&&!hasEarnAccess('reseller')){
      const vendor=hasEarnAccess('vendor'),saved=savedStates('buy'),states=m.states||saved||[];
      const join=Button('Become a reseller','chat-product-join:'+m.id,'quiet');
      if(m.selling||vendor)return body('<p>'+esc(outsiderAnswer(m.item,{selling:m.selling,vendor,plug:m.plug}).text)+'</p><div class="period-choices">'+join+'</div>');
      const shops=nearbyShops(askedProducts(m.item,{states})),answer=outsiderAnswer(m.item,{plug:m.plug,states,shops:shops?.length??null});
      return body('<p>'+esc(answer.text)+'</p>'+(shops||[]).map(shop=>'<a class="buyer-order-row chat-product-row" href="./shop.html?type=reseller&id='+encodeURIComponent(shop.id)+'" target="_blank" rel="noopener"><span><strong>'+esc(shop.name)+'</strong><small>'+esc(shop.title)+(shop.count>1?' and '+(shop.count-1)+' more':'')+'</small><small>From '+naira(shop.priceKobo/100)+'</small></span>'+Icon('ChevronRight')+'</a>').join('')+
        '<p class="small muted">'+(m.states||saved?'':'Choose your state to see shops that deliver to you. ')+esc(answer.invite)+'</p><div class="period-choices">'+(m.states?'':Button(saved?.length?'Change state':'Choose your state','selling-states:buy','quiet'))+join+'</div>');
    }
    const saved=savedStates(),states=m.states||saved||[];
    const inShop=new Set(scenarioMode?[]:earn.savedShopOffers().map(offer=>offer.id));
    const answer=productAnswer(m.item,{states,selling:sellingFast(),inShop});
    const rows=items=>items.map(item=>'<button type="button" class="buyer-order-row chat-product-row" data-action="chat-product-preview:search:'+esc(item.id)+'">'+offerArt(item,36)+'<span><strong>'+esc(item.title)+'</strong>'+
      (inShop.has(item.id)?'<small>In your shop</small>':'<small>Vendor price '+naira(item.supplyKobo/100)+'</small><small>Sell from '+naira(minShopPrice(item)/100)+'</small>')+'</span>'+Icon('ChevronRight')+'</button>').join('');
    const where=scenarioMode?'':m.states?'':saved?'<p class="small muted">'+(saved.length?'Showing what’s delivered to '+esc(stateNames(saved))+'.':'Showing products for all of Nigeria.')+'</p>':'<p class="small muted">Where do your customers live? I’ll show only what can be delivered there.</p>';
    return body('<p>'+esc(answer.text)+'</p>'+answer.groups.map(group=>(group.title?'<h3 class="chat-product-group">'+esc(group.title)+'</h3>':'')+rows(group.items)).join('')+where+
      (scenarioMode?'':'<div class="period-choices">'+(m.states?'':Button(saved?'Change states':'Choose states','selling-states','quiet'))+Button('Browse Catalogue','chat-shop-nav:catalogue','quiet')+'</div>'));
  }
  if(m.kind==='shop-navigation'){
    const role=m.destination==='inventory'?'vendor':'reseller';
    const labels={shop:'Open My Shop',inventory:'Open Inventory',catalogue:'Browse Catalogue',profit:'Browse profit sharing offers'};
    if(!Object.hasOwn(labels,m.destination))return body('<p>'+esc(m.text)+'</p>');
    const allowed=hasEarnAccess(role);
    if(!allowed&&!scenarioMode&&['catalogue','profit'].includes(m.destination))return body('<p>The Catalogue is for resellers. Become one to see vendors’ products and sell them at your own price.</p>'+Button('Become a reseller','chat-setup:reseller','quiet'));
    if(!allowed&&!scenarioMode)return body('<p>'+esc('Complete '+role+' setup to use this feature.')+'</p>'+Button('Continue '+role+' setup','chat-setup:'+role,'quiet'));
    const items=chatProductList(m.destination);
    const cards=items.slice(0,4).map(item=>'<button type="button" class="buyer-order-row chat-product-row" data-action="chat-product-preview:'+m.destination+':'+esc(item.id)+'">'+offerArt(item,36)+'<span><strong>'+esc(item.title)+'</strong><small>₦'+M.money(item.priceKobo)+'</small><small>Stock: '+(Number.isFinite(item.stock)?item.stock:'—')+'</small></span>'+Icon('ChevronRight')+'</button>').join('');
    return body('<p>'+esc(m.text)+'</p>'+(cards||'<p class="small muted">No products to show yet.</p>')+
      (scenarioMode||!allowed?'':Button(labels[m.destination],'chat-shop-nav:'+m.destination,'quiet')));
  }
  if(m.kind==='account-options'){
    const labels={security:'Security & privacy',notifications:'Notifications',support:'Help & support'};
    return body('<p>'+esc(m.text)+'</p><div class="period-choices">'+(m.actions||[]).filter(action=>Object.hasOwn(labels,action)).map(action=>Button(labels[action],'profile-'+action,'quiet')).join('')+'</div>');
  }
  if(m.kind==='saved-recipients')return body('<p>'+esc(m.text)+'</p><div class="period-choices">'+Button('Choose beneficiary','chat-saved-list:bank','quiet')+Button('Choose phone contact','chat-saved-list:phone','quiet')+'</div>');
  if(m.kind==='earnings-withdraw')return body(scenarioMode?'<p>Available to withdraw <strong>₦8,000</strong></p><p>On hold <strong>₦4,500</strong></p>'+Button('Withdraw ₦8,000','chat-withdraw','neutral'):'<p>'+esc(m.text)+'</p>'+Button('View earnings','chat-live-earnings','quiet'));
  if(m.kind==='setup-checklist'){
    const item=(label,done)=>'<div class="statement-row"><span>'+label+'</span><strong>'+(done?'Completed':'To do')+'</strong></div>';
    if(m.setup==='personal')return body('<p>Personal verification</p>'+P.TIERS.filter(tier=>tier.id>0).map(tier=>item('Tier '+tier.id,profile.tier>=tier.id)).join('')+(!tierReady()?Button('Start next tier','chat-setup:personal','quiet'):''));
    return body('<p>'+ (m.setup==='vendor'?'Vendor':'Reseller')+' setup</p>'+item('Personal verification',profile.tier>=1)+(m.setup==='vendor'?item('Business verification',vendor.status==='approved'):'')+item('Seller agreement',hasEarnAccess(m.setup))+item('Shop access',hasEarnAccess(m.setup))+Button('Continue','chat-setup:'+m.setup,'quiet'));
  }
  const order=m.order;
  if(!order||m.scope!==commerceScope())return body('<p>This order is unavailable for the current account.</p>');
  const count=order.items.reduce((total,item)=>total+item.quantity,0);
  const items=order.items.slice(0,4).map(item=>'<div class="chat-order-item">'+(item.photo||item.art?'<img width="36" height="36" alt="" src="'+esc(item.photo||'./assets/products/'+item.art+'.jpg')+'">':standIn(item,36))+'<span>'+esc(item.title)+' × '+item.quantity+'</span></div>').join('');
  const full=order.role==='buyer'?'<a class="button quiet" href="'+esc(order.link)+'">View full order</a>':Button('View full order','chat-full-order:'+m.id,'quiet');
  return body('<div class="order-card"><strong>Order #'+esc(order.id.slice(0,12))+'</strong><p>'+count+' '+(count===1?'item':'items')+(order.receipt?'':' · '+esc(order.status))+'</p>'+(order.receipt?'<p>'+esc(paidOrderUpdate(order.receipt.orders||[order.receipt]))+'</p>':'')+items+full+'</div>');
}
function ResumeTasks(){
  const cards=[],today=R.rewardDay(),waiting=scenarioMode?[]:R.waitingDays(rewardRecord().days,today);
  const card=(action,title,detail,icon,className='',art='')=>'<button class="resume-task resume-improved '+className+'" data-action="'+action+'"><span class="resume-icon">'+(art||Icon(icon))+'</span><span><strong>'+esc(title)+'</strong><small>'+esc(detail)+'</small></span><span class="resume-go">'+Icon('ChevronRight')+'</span></button>';
  if(waiting.length)cards.push(card('reward-open','Claim '+waiting.length+(waiting.length===1?' credit':' credits'),'From '+R.rewardDayList(waiting,today),'Gift','chat-earn-entry',icon3d('gift',{size:'xs'})));
  const seenActivity=new Set(viewedActivity());
  const updates=activityEntries().filter(entry=>entry.actionable||!seenActivity.has(activityRevision(entry)));
  for(const entry of updates.slice(0,7))cards.push(card('chat-activity:'+esc(entry.key),entry.title,entry.detail,entry.icon));
  if(updates.length>7)cards.push(card('chat-activity-all','See all activity',updates.length+' updates','FileText','activity-see-all'));
  for(const conversation of state.chats){
    const remaining=conversation.tasks.filter(task=>!['paid','skipped','failed','cancelled','requested'].includes(task.status));
    for(const task of remaining)cards.push(card('queue:'+task.id,'Continue '+label(task).toLowerCase(),status(task)+' · '+(task.amount?amount(task):'Add the remaining details'),'ArrowUpRight'));
    if(!remaining.length&&(conversation.waiting||conversation.clarification))cards.push(card('chat:'+conversation.id,'Continue chat',conversation.title,'MessageCircle'));
  }
  const roles=purposeRoles();
  for(const role of roles)cards.push(role==='reseller'?card('become-role:reseller','Become a reseller','Sell vendors’ products with your markup','TrendingUp','chat-earn-entry',icon3d('chart',{size:'xs'})):card('become-role:vendor','Become a vendor','List your products for resellers to sell','ShoppingBag','chat-earn-entry',icon3d('bag',{size:'xs'})));
  if(emailVerificationPending())cards.push(card('chat-email',previewAccount.email?'Email verification pending':'Add your email',previewAccount.email?'Confirm your email address':'Verify it to use it for sign in','Mail','chat-earn-entry'));
  const paymentSteps=pendingPaymentSetup();
  if(paymentSteps.length){
    const detail=paymentSteps.length===2?'Activate your wallet and set a payment PIN':paymentSteps[0]==='wallet'?'Activate your wallet':'Set your payment PIN';
    cards.push(card('finish-payment-setup','Finish payment setup',detail,'Wallet','chat-earn-entry'));
  }
  if(!roles.length&&!hasEarnAccess(access.role))cards.push(card('earn','Earn with Aksistant','Sell products or supply resellers','TrendingUp','chat-earn-entry'));
  return cards.length?'<div class="resume-carousel" role="group" aria-label="Pick up or get started">'+cards.join('')+'</div>':'';
}

function Home(){const reward=R.rewardStatus(state);return '<section class="home-hero">'+BalanceControl(false,false,true)+'</section><h1 class="home-question"><span id="reward-hint" class="reward-hint" role="status">'+rewardHint()+'</span><span class="greet">Hi <span class="reward-name-wrap" style="--reward-progress:'+(reward.claimed?0:reward.taps/R.REWARD_TAPS)+'"><span class="reward-glow" aria-hidden="true"></span>'+(!reward.claimed&&!reward.unlocked?rewardPointer(reward.taps):'')+'<button id="name-reward-trigger" type="button" class="name-tag dashboard-name" data-action="name-colour" aria-label="'+esc(profile.username)+', '+(reward.claimed?'view your next reward and reminder':reward.unlocked?'receive your daily demo reward':'keep tapping here for a daily reward')+'" style="--badge-color:'+namePalette[nameColor]+';--badge-ink:'+nameInk()+'">'+esc(profile.username)+'</button></span></span><span class="home-prompt">What would you like to do today?</span></h1>'+ResumeTasks()+'<div id="reward-notice" class="reward-notice" role="status"></div>';}

function field(t,key,title,type='text',options=null,hint=''){const error=t.errors?.[key],id=t.id+'-'+key;const statusKey=key==='accountNumber'?'accountStatus':key+'Status';const status=t[statusKey]||'unverified';const info=t[key==='accountNumber'?'accountName':key+'Name']||'';const verifyError=t[key==='accountNumber'?'accountError':key+'Error']||'';const ok=status==='verified',bad=status==='invalid'||status==='not-found';const attrs='id="'+id+'" data-task="'+t.id+'" data-field="'+key+'" aria-describedby="'+id+'-hint"';const disabled=key==='bundle'&&!t.provider;const phonePicker=key==='phone'&&['airtime','data','voice','request'].includes(t.kind);const control=options?'<button type="button" class="select-trigger" '+(disabled?'disabled ':'')+'aria-haspopup="dialog" aria-label="'+title+': '+esc(options.find(o=>o[0]===t[key])?.[1]||'Choose')+'" data-action="choose:'+t.id+':'+key+'"><span class="selected-option-label">'+(t[key]?optionThumbnail(t[key],key):'')+esc(options.find(o=>o[0]===t[key])?.[1]||'Choose')+'</span>'+Icon('ChevronDown')+'</button>':textInput({attrs,value:t[key],inputmode:type==='number'?'decimal':type==='tel'?'numeric':'text',invalid:error||bad});const note=ok?'<small id="'+id+'-hint" data-hint="'+esc(hint)+'" class="field-status ok">'+Icon('CircleCheck')+'<span>'+esc(info||'Verified')+'</span></small>':bad?'<small id="'+id+'-hint" data-hint="'+esc(hint)+'" class="field-status bad">'+Icon('CircleAlert')+'<span>'+esc(error||verifyError||'Could not verify this number.')+'</span></small>':'<small id="'+id+'-hint" data-hint="'+esc(hint)+'" class="'+(error?'field-error':'muted')+'">'+esc(error||hint)+'</small>';return '<div class="form-field'+(ok?' is-verified':'')+'"><label '+(options?'':'for="'+id+'"')+'>'+title+'</label>'+(options?control:(phonePicker||['accountNumber','meter'].includes(key))?'<div class="number-field-control">'+control+(phonePicker?'<div class="number-field-actions" role="group" aria-label="Choose a mobile number">'+IB('Choose a recent number or beneficiary','chat-beneficiaries:'+t.id,'Clock')+(t.kind==='request'?'':IB('Choose phone contact','chat-phone-contact:'+t.id,'Users'))+'</div>':(t.kind==='send'&&key==='accountNumber'?'<div class="number-field-actions">'+IB('Choose a beneficiary','chat-beneficiaries:'+t.id,'Clock')+'</div>':numberActions(t[key],key,t.id,{Icon})))+'</div>':control)+note+'</div>';}
function optionsFor(t,key){return key==='bank'?M.BANKS.map(bank=>[bank,bank]):key==='forWho'?[['me','For me'],['other','Someone else']]:key==='provider'?(t.kind==='electricity'?[['Ikeja Electric','Ikeja Electric']]:M.mobileNetworks(t.kind).map(network=>[network,network])):M.CATALOG[t.kind]?.filter(b=>(b.provider||'MTN')===t.provider).map(b=>[b.id,b.name+' · '+b.terms+' · ₦'+M.money(b.amount*100)])||[];}
const optionThumbnail=(value,key)=>choiceThumbnail(value,key,{Icon});


function ProviderChoices(t){return '<section class="inline-providers">'+providerChoices(optionsFor(t,'provider'),t.provider,'provider-inline:'+t.id,{Icon},t.kind==='electricity'?'Electricity provider':'Select provider')+'<button class="provider-list-link" data-action="choose:'+t.id+':provider" aria-label="'+(t.kind==='electricity'?'Electricity provider':'Network')+': '+esc(t.provider||'Choose')+'">View list '+Icon('ChevronDown')+'</button>'+(t.errors?.provider?'<small class="field-error">'+esc(t.errors.provider)+'</small>':'')+'</section>';}

function Fields(t){let html='';if(t.kind==='request'){html+=t.recipientName?'<p class="small muted">'+esc(t.recipientName)+'</p>':'';html+=field(t,'phone','Mobile number','tel',null,'Enter the number of the person you’re requesting from.');}else if(t.kind==='send'){if(t.recipientName)html+='<p class="small muted">'+esc(t.recipientName)+' · '+esc(t.contactPhone||'')+'</p>';html+=field(t,'bank','Bank institution','text',optionsFor(t,'bank'));html+=field(t,'accountNumber','Account number','tel',null,devMode?'':'Sample accounts: 1234567890 (Tunde) or 2345678901 (Ada).');}else{html+=ProviderChoices(t);if(t.kind!=='electricity')html+=field(t,'phone','Mobile number','tel',null,t.errors.forWho||'Nigerian mobile number');if(t.kind==='electricity'){const type=t.electricityType||'prepaid';html+=pillTabs([['prepaid','Prepaid'],['postpaid','Postpaid']],type,'chat-bill-type:'+t.id,'Billing type')+field(t,'meter',electricityLabel(type),'tel',null,devMode?'':'Sample: '+sampleElectricityId[type]+'.');}if(M.CATALOG[t.kind])html+=field(t,'bundle','Choose a bundle','text',optionsFor(t,'bundle'),t.provider?'':'Select a provider to see available bundles.');}if(!M.CATALOG[t.kind])html+=field(t,'amount','Amount (₦)','number',null,(devMode?'Minimum ₦':'Demo minimum ₦')+M.money(M.RULES.minimum[t.kind]*100)+'.');if(t.errors?.service)html+='<p class="field-error">'+t.errors.service+'</p>';return html;}
function batchPosition(t){const group=t.batchId?M.current(state).tasks.filter(x=>x.batchId===t.batchId):[];return group.length>1?`${group.findIndex(x=>x.id===t.id)+1} of ${group.length}`:'';}
function transactionCaption(t){const position=batchPosition(t);return position?'Transaction '+position:'Transaction details';}
function scanMismatch(t){return t.kind==='send'&&t.accountStatus==='verified'&&!t.scanMismatchDismissed&&recipientNamesDiffer(t.withdrawName||t.scannedName,t.accountName);}
function Purchase(t){if(!t)return '';const c=M.current(state),index=c.tasks.indexOf(t),next=c.tasks[index+1],canSkip=c.tasks.filter(x=>['draft','review'].includes(x.status)).length>1||t.queueSize>1||!!t.batchId;if(t.status==='draft'&&!t.forWho&&!['send','electricity'].includes(t.kind))return '<article class="event-card purchase-card" data-card="'+t.id+'"><div class="event-meta"><span>'+transactionCaption(t)+'</span><span class="badge draft">Needs your choice</span></div><h2>'+label(t)+'</h2><p>Is this for you or someone else?</p><div class="period-choices">'+Button('For me','recipient:'+t.id+':me','quiet')+Button('Someone else','recipient:'+t.id+':other','quiet')+'</div><div class="card-actions">'+Button(canSkip?'Skip':'Cancel',(canSkip?'skip:':'cancel:')+t.id,'quiet')+'</div></article>';if(t.status==='paid')return '<div class="completed-payment"><button class="paid-event '+(t.successDismissed?'acknowledged':'unacknowledged')+'" data-celebration-id="'+t.id+'" data-queue-task="'+t.id+'" data-action="receipt:'+t.reference+'" aria-label="View '+label(t).toLowerCase()+' receipt">'+Icon('CircleCheck')+'<span class="paid-copy"><strong>'+(t.kind==='send'?'Money sent':label(t)+' purchased')+'</strong><small>'+M.time(t.receipt.updatedAt||t.receipt.at)+' · View receipt</small></span><strong>'+amount(t)+'</strong>'+Icon('ChevronRight')+'</button>'+IB(M.repeatLabel(t),'repeat:'+t.id,'RotateCcw')+'</div>';
  if(t.status==='failed')return '<article class="event-card" data-queue-task="'+t.id+'"><span class="badge failed">Failed</span><h2>'+label(t)+'</h2><p>'+esc(t.receipt?.reason||'The purchase could not be completed.')+'</p><p class="small muted">No debit made.</p>'+Button('Receipt','receipt:'+t.receipt.reference,'quiet','ReceiptText')+IB('Try again','repeat:'+t.id,'RotateCcw')+'</article>';
  if(['skipped','cancelled'].includes(t.status))return `<div class="skip-event" data-queue-task="${t.id}">${Icon('X')}<div><strong>${label(t)} ${t.status}</strong><small>No debit made</small></div>${IB('Try again','repeat:'+t.id,'RotateCcw')}</div>`;
  return `<article class="event-card purchase-card" data-card="${t.id}"><div class="event-meta"><span>${transactionCaption(t)}</span><span class="badge ${t.status}">${status(t)}</span></div><h2>${M.CATALOG[t.kind]?.find(b=>b.id===t.bundle)?.name||label(t)}</h2>${t.status==='processing'?`<div class="payment-loading skeleton-block" role="status"><div class="skeleton-line short"></div><div class="skeleton-line"></div><div class="skeleton-line medium"></div><strong>Confirming your demo purchase…</strong><p>Keep chatting. We’ll update this purchase here.</p></div>${Button('View receipt',`receipt:${t.reference}`,'quiet','ReceiptText')}`:t.status==='uncertain'?`<p>The confirmation was interrupted. Check the status before making another payment.</p>${Button(checking===t.id?'Checking status…':devMode?'Check status':'Check demo status',`check:${t.id}`,'neutral','RotateCcw',checking===t.id)}${Button('View receipt',`receipt:${t.reference}`,'quiet','ReceiptText')}`:`<div class="purchase-fields">${Fields(t)}</div>${scanMismatch(t)?'<div class="terms name-warning" role="status">'+Icon('CircleAlert')+'<div><strong>Recipient name differs</strong><p>'+(t.withdrawName?'Your Aksistant account name is '+esc(t.withdrawName):'The image says '+esc(t.scannedName))+'. The bank returned '+esc(t.accountName)+'.</p>'+Button('Dismiss','scan-dismiss:'+t.id,'quiet')+'</div></div>':''}${t.bundle?`<div class="terms">${Icon('Clock')}<p>${M.CATALOG[t.kind].find(b=>b.id===t.bundle)?.terms||''}</p></div>`:''}<div class="card-actions">${Button(canSkip?'Skip':'Cancel',`${canSkip?'skip':'cancel'}:${t.id}`,'quiet')}${Button(checking===t.id?'Checking details…':t.kind==='request'?'Review request':'Review purchase',`review:${t.id}`,'neutral',checking===t.id?'LoaderCircle':'ArrowRight',!!checking||scanMismatch(t))}</div>${actionErrors(t.errors,{Icon},t.id)}`}</article>${next&&!['paid','skipped'].includes(next.status)?`<p class="next-purchase">${Icon(next.kind==='data'?'Wifi':'Clock')}${label(next)} next · ${next.amount?'details prefilled':'needs details'}</p>`:''}`;
}
const WAITING=['draft','review','processing','uncertain'];
function focusTaskId(){const t=activePurchaseId?M.findTask(state,activePurchaseId):null;return t&&!t.awaitingStart&&WAITING.includes(t.status)?t.id:M.activeTask(state)?.id;}
function QueuedPurchase(t){const pending=t.status==='processing';return `<div class="queued-card${pending?' processing':''}" data-queue-task="${t.id}"><span class="queued-mark" aria-hidden="true">${Icon(pending?'LoaderCircle':'Clock')}</span><span class="queued-copy"><strong>${label(t)}${t.amount?' · '+amount(t):''}</strong><small>${batchPosition(t)?batchPosition(t)+' · ':''}${pending?'Confirming purchase…':status(t)+(t.amount?'':' · details still needed')}</small></span><button class="queued-do" data-action="focus:${t.id}" aria-label="Continue ${label(t)} now">Do this instead</button></div>`;}
function purchaseMessage(m){const t=M.findTask(state,m.taskId);if(!t)return '';return WAITING.includes(t.status)&&t.id!==focusTaskId()?QueuedPurchase(t):Purchase(t);}
function Statement(m){const d=m.statement;return `<article class="event-card"><div class="event-meta"><span>Account information</span><span class="badge paid">Ready</span></div><div class="document-title">${Icon('ReceiptText')}<div><h2>Statement of account</h2><p class="small muted">${d.period}</p></div></div><dl>${Fact('Money In','₦'+M.money(d.in||0))}${Fact('Money Out','₦'+M.money(d.out||0))}${Fact('Closing balance','₦'+M.money(d.closing),true)}</dl><div class="card-actions">${Button('View statement',`pdf:${m.id}`,'neutral','ReceiptText')}${Button(statementShareFiles.get(m.id)?.file?'Share':statementShareFiles.get(m.id)?.error?'Retry PDF':'Preparing PDF…',`share:${m.id}`,'quiet','Share2',!statementShareFiles.get(m.id)?.file&&!statementShareFiles.get(m.id)?.error)}</div><p class="small muted">${d.rows.length} completed demo ${d.rows.length===1?'transaction':'transactions'}</p></article>`;}
function Queue(){const all=M.current(state).tasks;if(all.length<2)return '';const tasks=all.filter(t=>!t.awaitingStart&&!t.dismissed&&!['paid','skipped','cancelled'].includes(t.status));if(!tasks.length)return '';return '<section class="queue-strip" aria-label="Purchase queue">'+'<div class="queue-items">'+tasks.map(t=>'<div class="queue-pill '+t.status+'"><button class="queue-open" data-action="queue:'+t.id+'"><strong>'+label(t)+'</strong><small>'+(t.amount?amount(t):'Amount needed')+'</small><span class="queue-status">'+status(t)+'</span></button><button class="queue-dismiss" data-action="dismiss:'+t.id+'" aria-label="Dismiss '+label(t)+' from the queue">'+Icon('X')+'</button></div>').join('')+'</div></section>';}
let chatSearchIndex=0;
function searchChat(query,step=0){const q=query.trim().toLowerCase(),rows=[...app.querySelectorAll('.thread [data-message-id],.active-purchase-stack .purchase-card,.active-purchase-stack .queued-card')];rows.forEach(r=>r.classList.remove('search-match','search-current'));const matches=q?rows.filter(r=>(r.textContent+' '+[...r.querySelectorAll('input')].map(i=>i.value).join(' ')).toLowerCase().includes(q)):[];chatSearchIndex=step?(chatSearchIndex+step+matches.length)%Math.max(matches.length,1):0;matches.forEach(r=>r.classList.add('search-match'));const selected=matches[chatSearchIndex];if(selected){selected.classList.add('search-current');revealInThread(selected);}const count=app.querySelector('#chat-search-count');if(count)count.textContent=matches.length?(chatSearchIndex+1)+' of '+matches.length:q?'No results':'';}
const delayedChatCards=new Set();
const chatCardLoading=new Set();
const pendingReplyMessages=new Set();
const pendingRecipientActions=new Set();
function waitsForChatRecipient(task){
  if(task?.status!=='draft')return false;
  if(task.kind==='electricity')return task.askBillRecipient&&!task.forWho&&!task.meter;
  return ['airtime','data','voice','request'].includes(task.kind)&&(!task.forWho||task.forWho==='other'&&!task.phone&&!['airtime','data'].includes(task.kind));
}
function stageChatCard(id,{delay=0}={}){
  const task=M.findTask(state,id);
  if(!task||task.awaitingStart||waitsForChatRecipient(task)||delayedChatCards.has(id))return;
  const chat=state.current,account=previewAccount;
  delayedChatCards.add(id);
  later(()=>{
    if(!delayedChatCards.has(id))return;
    chatCardLoading.add(id);
    if(unlocked&&view==='chat'&&state.current===chat&&previewAccount===account)render({scroll:false});
  },delay+280);
  later(()=>{
    chatCardLoading.delete(id);
    if(!delayedChatCards.delete(id))return;
    if(unlocked&&view==='chat'&&state.current===chat&&previewAccount===account){
      render({scroll:false});scrollToCard(id);
    }
  },delay+820);
}
function chatRecipientActions(message){
  if(typing||pendingRecipientActions.has(message?.id)||message?.role!=='assistant'||!message.taskId)return '';
  const task=M.findTask(state,message.taskId);
  if(!waitsForChatRecipient(task)||focusTaskId()!==task.id||
     M.current(state).messages.findLast(m=>m.role==='assistant'&&m.taskId===task.id&&m.text)?.id!==message.id)return '';
  const actions=task.forWho==='other'?
    Button('Choose from beneficiaries','chat-beneficiaries:'+task.id,'quiet')+(task.kind==='request'?'':Button('Choose phone contact','chat-phone-contact:'+task.id,'quiet')):
    Button('For me','recipient:'+task.id+':me','quiet')+Button('For someone else','recipient:'+task.id+':other','quiet');
  return '<div class="period-choices">'+actions+'</div>';
}
function ChatHeader(){
 const task=M.activeTask(state),queue=Queue();
 const pending=task?pendingChatAction(label(task)+' · '+status(task),'resume',Icon):'';
 return conversationHeader(IB('Back to dashboard','home','ArrowLeft'),BalanceControl(true),
   IB('Search this conversation','chat-search','Search')+IB('More options','chat-more','MoreHorizontal'),queue||pending);
}
function chatBalanceValue(m){
 if(m.kind==='balance-summary')return Number.isFinite(m.balanceKobo)?m.balanceKobo:null;
 const legacy=m.role==='assistant'&&m.kind==='text'&&m.text?.match(/^Your demo balance is ₦([\d,]+(?:\.\d{1,2})?)\./);
 return legacy?Math.round(Number(legacy[1].replaceAll(',',''))*100):null;
}
function chatPaymentReply(m){
 const balance=chatBalanceValue(m);
 if(balance!==null)return '<div class="bubble"><p>Demo balance</p><strong class="chat-reply-balance">'+(hidden?'••••••':'₦'+M.money(balance))+'</strong><p>Only confirmed demo purchases are deducted.</p></div>';
 if(m.kind==='payment-cancelled')return '<div class="bubble">'+chatStatusBanner({label:'Payment status',value:'Cancelled',detail:'Your wallet was not charged.',tone:'muted',icon:'CircleAlert'},Icon)+'</div>';
 if(m.kind==='funding-help'&&needsWalletActivation())return '<div class="bubble"><p>Verify your identity to activate your wallet and get your account number. It takes your BVN and a selfie.</p>'+Button('Start verification','account-setup:wallet','primary','ShieldCheck')+'</div>';
 if(m.kind==='funding-help')return '<div class="bubble"><p>'+(devMode?(connected.has('funding')?'Add money by bank transfer to your test account.':'Adding money is not connected yet.'):'Send money from your bank app to these details to fund your wallet.')+'</p>'+fundAccountCard()+'</div>';
 const history=m.kind==='transaction-history'?Button('View transactions','chat-transaction-history','quiet'):'';
 const record=m.reference&&M.findRecord(state,m.reference);
 if(!record)return '<div class="bubble"><p>'+esc(m.text)+'</p>'+history+'</div>';
 const statusLabel={paid:'Successful',failed:'Failed',processing:'Processing',uncertain:'Status uncertain'}[record.status]||'Pending';
 const task=M.findTask(state,record.id);
 if(m.kind==='transaction-status'&&record.status==='paid'&&task?.status==='paid')return Purchase(task);
 const tone=record.status==='paid'?'success':record.status==='failed'?'warning':'default';
 const icon=record.status==='paid'?'CircleCheck':record.status==='failed'?'CircleAlert':'Clock';
 return '<div class="bubble"><p>'+esc(m.text)+'</p><div class="order-card"><strong>'+esc(record.name)+'</strong>'+
   chatStatusBanner({label:'Payment status',value:statusLabel,tone,icon},Icon)+'<dl>'+Fact('Amount','₦'+M.money(record.total))+Fact('Reference',record.reference)+'</dl><div class="period-choices">'+(task?.status==='uncertain'?Button(checking===task.id?'Checking status…':'Check status','check:'+task.id,'quiet',checking===task.id?'LoaderCircle':'',checking===task.id):'')+Button('View receipt','receipt:'+record.reference,'quiet')+history+'</div></div></div>';
}
// Shown in the Fund wallet pop-up before activation, in the same style as the sign up offer.
function fundActivationPanel(){
 return '<section class="fund-hero"><div class="offer-hero" aria-hidden="true"><span class="offer-hero-ring">'+Icon('Wallet')+'</span><span class="offer-hero-chip offer-hero-chip-a">'+Icon('ArrowDownLeft')+'</span><span class="offer-hero-chip offer-hero-chip-b">'+Icon('Landmark')+'</span></div><h3>Activate your wallet</h3><p>Verify your identity with your BVN and a selfie. Then you get your own account number to top up from any Nigerian bank.</p></section><ul class="offer-benefits">'+['Fund by bank transfer','Pay bills and send money','Approve every payment with your PIN'].map(item=>'<li><span aria-hidden="true">'+Icon('Check')+'</span>'+item+'</li>').join('')+'</ul>';
}
// Where a member sends money to fund their wallet: bank, account name and account number, like any bank transfer.
// Dev shows the provider's test account; the sandbox shows sample details in the same shape.
function fundingDetails(sample=scenarioMode){
 if(devMode){const account=moneySummary?.funding;return account?{bank:account.bank,name:account.accountName,number:account.accountNumber}:null;}
 const phone=String(sample?M.RULES.phone:profile.phone||'').replace(/D/g,'');
 return {bank:'Moniepoint Microfinance Bank',name:sample?'Sample account':profile.name,number:phone.slice(-10).padStart(10,'0')};
}
function fundAccountCard(sample=scenarioMode,{inline=true}={}){
 if(devMode&&!connected.has('funding'))return '<p class="small muted">'+esc(unavailableNotices.money)+'</p>';
 const details=fundingDetails(sample);
 const heading='<div class="fund-account-heading">'+walletMark()+'<span><strong>Aksistant Wallet</strong><small>Transfer from any Nigerian bank app</small></span></div>';
 if(!details)return '<section class="fund-account-card">'+heading+'<div class="fund-account-details"><span><small>Test account · no number yet</small></span></div></section>'+(inline?Button('Get account number','dev-funding-account','quiet'):'');
 return '<section class="fund-account-card">'+heading+'<dl class="fund-account-rows"><div><dt>Bank</dt><dd>'+esc(details.bank)+'</dd></div><div><dt>Account name</dt><dd>'+esc(details.name)+'</dd></div></dl>'+
  '<div class="fund-account-details"><span><small>Account number</small><strong>'+esc(details.number)+'</strong></span>'+IB('Copy account number','copy-account','Copy')+'</div></section>'+
  (inline?'<div class="fund-account-actions">'+Button('Share details','share-account','quiet','Share2')+'</div>':'');
}
function queuedPurchaseChoices(){
  const active=M.activeTask(state);
  if(active&&(active.status!=='draft'||!active.batchId))return '';
  const queued=M.current(state).tasks.filter(task=>task.awaitingStart&&task.status==='draft'&&(!active||active.batchId===task.batchId));
  if(!queued.length)return '';
  const choices=queued.map(task=>Button((active?'Buy ':'Start with ')+(task.kind==='voice'?'call minutes':label(task).toLowerCase()),'start-queued-purchase:'+task.id,'quiet')).join('');
  return '<div class="message assistant"><div class="bubble">'+(active?'<p>Do these instead</p>':'')+'<div class="period-choices">'+choices+'</div></div></div>';
}
function Chat(){const statusReferences=new Set(M.current(state).messages.filter(m=>m.kind==='transaction-status'&&m.reference).map(m=>m.reference));const waiting=M.current(state).tasks.filter(t=>!t.awaitingStart&&WAITING.includes(t.status)),unfinished=waiting.filter(task=>!statusReferences.has(task.reference)&&!waitsForChatRecipient(task)&&!delayedChatCards.has(task.id)),selected=unfinished.find(task=>task.id===focusTaskId())?.id||unfinished[0]?.id;return `<section class="thread" data-chat-id="${state.current}" aria-label="Conversation">${M.current(state).messages.filter((m,i,all)=>!pendingReplyMessages.has(m.id)&&(m.kind!=='purchase'||(!statusReferences.has(M.findTask(state,m.taskId)?.reference)&&!waiting.some(t=>t.id===m.taskId)&&all.slice(i+1).every(x=>x.taskId!==m.taskId)))).map(m=>`<div data-message-id="${m.id}" class="message ${m.role} ${seenMessages.has(m.id)?'':'entering'} ${m.role==='assistant'&&m.id===M.current(state).messages.filter(item=>item.role==='assistant').at(-1)?.id?'latest':''}"><div class="sender"><time datetime="${m.at}">${M.time(m.at)}</time>${m.role==='user'?'<strong>You</strong>':''}</div>${m.kind==='clarification'?'<div class="bubble"><p>'+esc(m.text)+'</p><div class="period-choices">'+(m.options||[]).map(o=>Button(o,'prompt:'+o,'quiet')).join('')+'</div></div>':m.kind==='pending-actions'?pendingShortcuts(m):m.kind==='purchase'?purchaseMessage(m):m.kind==='statement'?Statement(m):m.kind==='seller-order-link'?chatOrderLink(m):m.kind==='buyer-purchases'?chatBuyerPurchases(m):m.kind==='commerce-summary'?chatCommerceSummary(m):m.kind==='email-request'?chatEmailRequest(m):['service-alternatives','role-entry','order-picker','order-card-summary','request-created','saved-recipients','earnings-withdraw','setup-checklist','account-options','shop-navigation','product-search','inventory-connections','vendor-setup-progress','seller-action'].includes(m.kind)?chatFlowReply(m):(['funding-help','balance-summary','payment-cancelled','transaction-status','transaction-history'].includes(m.kind)||chatBalanceValue(m)!==null)?chatPaymentReply(m):m.kind==='image'?`<div class="bubble photo"><img src="${m.src}" alt="${esc(m.text)}" loading="lazy"></div>`:`<div class="bubble"><p>${esc(M.chatMessageText(M.current(state),m))}</p>${chatRecipientActions(m)}${m.kind==='period'&&M.current(state).waiting==='period'&&m.id===M.current(state).messages.filter(item=>item.kind==='period').at(-1)?.id?`<div class="period-choices">${Button('This month','prompt:This month','quiet')}${Button('Today','prompt:Today','quiet')}${Button('Select range','range','quiet')}</div>`:''}</div>`}${['text','clarification','period','payment-cancelled','transaction-status','funding-help','commerce-summary','buyer-purchases','smart-earn-report'].includes(m.kind)&&chatBalanceValue(m)===null&&m.text?'<button class="copy-message" data-action="copy:'+m.id+'">'+Icon('Copy')+'Copy</button>':''}</div>`).join('')}${unfinished.length?`<section class="active-purchase-stack" aria-label="Active transactions"><div class="active-stack-heading"><strong>Active transactions</strong><span>${unfinished.length} waiting</span></div>${[...unfinished.filter(t=>t.id===selected),...unfinished.filter(t=>t.id!==selected)].map(t=>t.id===selected?Purchase(t):QueuedPurchase(t)).join('')}</section>`:''}${queuedPurchaseChoices()}${typing||waiting.some(task=>chatCardLoading.has(task.id))?`<div class="message assistant typing" id="typing-label" role="status"><div class="reply-skeleton"><div class="skeleton-line"></div><div class="skeleton-line medium"></div><small>${typing?'Aksistant is responding…':'Getting your transaction details ready…'}</small></div></div>`:''}</section>`;}
function greeting(){const h=Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hour12:false,timeZone:'Africa/Lagos'}).format(new Date()));return h<12?'Good morning':h<17?'Good afternoon':'Good evening';}
const WALLET_SHORTCUTS=[['Invest','TrendingUp'],['Save','ShieldCheck'],['Buy goods','ShoppingBag'],['Loans','Landmark'],['Invoices','FileText'],['Sell','Smartphone'],['Statement','ReceiptText'],['Support','CircleHelp']];
function txRow(t,detailed=false,variant='page'){return activityRow({action:'receipt:'+t.reference,title:t.name,subtitle:detailed?(t.kind==='send'&&t.accountName?t.accountName:t.recipient)+(t.provider?' · '+t.provider:''):'',meta:'<time>'+M.time(t.at)+'</time><span class="tx-status '+t.status+'">'+(t.status==='paid'?'Success':t.status==='failed'?'Failed':t.status==='uncertain'?'Status uncertain':'Processing')+'</span>',leading:'<span class="transaction-icon '+t.status+'">'+Icon(t.status==='paid'?(t.direction==='in'?'ArrowDownLeft':'ArrowUpRight'):t.status==='failed'?'CircleAlert':'Clock')+'</span>',trailing:'<strong class="tx-amount">'+(t.status==='paid'?(t.direction==='in'?'+':'−'):'')+'₦'+M.money(t.total)+'</strong>',variant});}

// Shop sale earnings that are not in the balance yet: released when the buyer confirms delivery or the hold ends.
function earningsTile(){const waiting=moneySummary?.earnings;const total=(waiting?.pending||0)+(waiting?.onHold||0);if(!total)return '';return '<div class="wallet-credit-pill wallet-earnings-pill">'+Icon('Clock')+'<span>'+(hidden?'₦••••':'₦'+M.money(total))+' from sales on the way</span></div>';}
function creditsTile(){const balance=earn.creditBalance();return balance===null?'':'<div class="wallet-credit-pill">'+Icon('Coins')+'<span>'+balance+' '+(balance===1?'credit':'credits')+' available</span>'+IB('About Aksistant credits','earn-credits','Info')+'</div>';}
function walletEarnSummary(info){
  const share=Button('Share store link',info.role==='vendor'?'vendor-preview-link':'earn-share','quiet','Share2');
  const shortcuts=info.role==='vendor'
    ? Button('Add listing','earn-vendor-listing','quiet','Plus')+share+Button('Create order','order-links-new','quiet','ShoppingBag')
    : Button('Create order','order-links-new','quiet','ShoppingBag')+share;
  return earnBanner(info,Icon,{showNudge:false,shortcuts});
}
function walletPrompts(){
  const email=emailVerificationPending()?'<button class="earn-banner email-verification-banner" data-action="preview-email"><span class="earn-banner-mark">'+Icon('Mail')+'</span><span><strong>'+(previewAccount.email?'Verify your email':'Add your email')+'</strong><small>Use it to sign in</small></span>'+Icon('ChevronRight')+'</button>':'';
  const info=earnInfo();
  // Shared horizontal account-action rail above Earn; email first. The full
  // Earn summary stays outside the rail and keeps its own rendering target.
  const verification=info.active&&!info.verified?'<button type="button" class="earn-banner" data-action="'+(info.role==='vendor'?'earn-verify':'earn-setup')+'"><span class="earn-banner-mark" aria-hidden="true">'+Icon('ShieldCheck')+'</span><span><strong>Verify your account</strong><small>'+(info.role==='vendor'?'Required before you can publish listings.':'Required before you can take live orders.')+'</small></span>'+Icon('ChevronRight')+'</button>':'';
  const invitation=info.active?'':earnBanner(info,Icon);
  const rail=email||verification||invitation?'<div class="wallet-prompt-rail" aria-label="Account actions">'+email+verification+invitation+'</div>':'';
  return rail+(info.active?'<div data-wallet-earn>'+walletEarnSummary(info)+'</div>':'');
}
const chatShortcutRole=()=>hasEarnAccess(access.role)?access.role:'';
const sellerHasShop=role=>role==='vendor'?vendorCleared()&&vendor.listings.some(item=>item.publication):role==='reseller'&&earn.savedShopOffers().length>0;
const chatShortcutKey=role=>'kamso-chat-shortcuts:'+accountEnrollmentKey()+':'+(role||'personal');
function homeQuickActions(){
  const role=chatShortcutRole(),hasShop=sellerHasShop(role);
  return chatShortcutPills(role,hasShop,chatShortcutSelection(stored(chatShortcutKey(role)),role,hasShop),Icon);
}
function Wallet(){const paid=state.transactions.filter(t=>t.status==='paid'),spent=paid.reduce((sum,t)=>sum+t.total,0),received=paid.filter(t=>t.direction==='in').reduce((sum,t)=>sum+t.total,0),today=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}),recent=state.transactions.slice(-5).reverse();return '<section class="wallet-view wallet-redesign">'

+'<section class="wallet-hero" aria-labelledby="wallet-balance-title"><h2 id="wallet-balance-title">Wallet balance</h2>'+BalanceControl(false,false,true)+creditsTile()+earningsTile()+'</section>'
+walletActions({Icon,earnContent:walletPrompts()})
+'<section class="wallet-section"><div class="wallet-section-head"><h2>Explore</h2></div>'+exploreGrid({Icon})+'</section>'
+'<section class="wallet-section"><div class="wallet-section-head"><h2>Transactions</h2><button class="section-link" data-action="transactions">View all'+Icon('ChevronRight')+'</button></div>'+(recent.length?'<div class="wallet-tx-list">'+recent.map(t=>txRow(t,true)).join('')+'</div>':emptyState({icon:'ReceiptText',title:'No transactions yet',detail:'Submitted payments appear here, including pending and failed attempts.'},{Icon}))+'</section>'
+'</section>';}
function Refresh(){return refreshing?'<div class="refresh-status" role="status">'+Icon('LoaderCircle')+'Refreshing your transactions…</div>':'';}
function refresh(){if(refreshing)return;refreshing=true;render({scroll:false});later(()=>{refreshing=false;render({scroll:false});showActionNotice('Transactions refreshed.');},650);}
let navigationFlow=null;
let chatCatalogueOrigin=null,chatHistoryOrigin=null,chatSellerOrigin=null,chatSellerScroll=0;
// Shop tabs and date filters swipe sideways. A redraw keeps where they were and keeps the selected one in view.
const swipeRows=[['.shop-tabs','[aria-selected=true]'],['.order-date-tools>.secondary-options','[aria-pressed=true]']];
const swipeOffsets=new Map();
document.addEventListener('scroll',event=>{const found=swipeRows.find(([row])=>event.target.matches?.(row));if(found)swipeOffsets.set(found[0],event.target.scrollLeft);},true);
function showSelectedInRows(){
 for(const [selector,chosen] of swipeRows){
  const row=app.querySelector(selector),selected=row?.querySelector(chosen);
  if(!selected)continue;
  row.scrollLeft=swipeOffsets.get(selector)||0;
  const view=row.getBoundingClientRect(),item=selected.getBoundingClientRect();
  if(item.left<view.left)row.scrollLeft-=view.left-item.left+3;
  else if(item.right>view.right)row.scrollLeft+=item.right-view.right+3;
 }
}
function handleRenderedFlow(previousTabs){
 showSelectedInRows();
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
  if(view==='shop'&&tierReview){
    key.push('tier',tierReview.id);selector='.verification-page .earn-setup-content';label='Loading verification';
  }else if(view==='shop'&&earnStage==='checklist'){
    selector='.setup-flow';label='Loading your setup';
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
function render({scroll=true}={}){if(accountSetupUI)return;if(view==='orders')markOrdersSeen();const previousTabs=tabPositions(app);if(unlocked&&view==='home')void refreshHomeCommerce();if(!unlocked){hideWalletGestureHint();walletDockPresent=false;clearInterval(walletGestureRepeat);navigationFlow=null;overlay.innerHTML='';app.inert=false;if(!signInUI)signInUI=signIn(app,{Icon,beginSignup:new URLSearchParams(location.search).get('signup')==='1',returning:previewAccount?.phone?{phone:previewAccount.phone,username:profile.username,badgeColor:namePalette[nameColor],badgeInk:nameInk()}:null,onSwitchAccount:()=>void lockApp(),onUnlock:account=>{if(integratedAccountAuth&&account){try{sessionStorage.setItem('kamso-demo-unlocked','yes');sessionStorage.setItem('kamso-arrival','yes');}catch{}showLoading(app.querySelector('.sign-in'),'Signing you in',{duration:8000,controls:true});location.reload();return;}if(account){previewAccount=account;profile=P.restoreProfile(stored(P.PROFILE_STORE),previewAccount);if(account.walletActivated&&profile.tier<1)updateProfile({tier:1,...(account.name?{name:account.name}:{})},{refresh:false});access=restoreEnrollment(stored(accountEnrollmentKey()));setupRole=access.role;}unlocked=true;try{sessionStorage.setItem('kamso-demo-unlocked','yes');}catch{}signInUI?.dispose();signInUI=null;render();beginEntryFollowUp();arriveAfterSignIn();}});return;}const scrollers=[...app.querySelectorAll('.queue-items,.suggestions,.resume-carousel,.wallet-view,.screen.home,.activity-body,.profile-page,.service-body,.commerce-page')].map(el=>({selector:'.'+['queue-items','suggestions','resume-carousel','wallet-view','home','activity-body','profile-page','service-body','commerce-page'].find(c=>el.classList.contains(c)),left:el.scrollLeft,top:el.scrollTop}));const previousThread=app.querySelector('.thread'),old=previousThread?.dataset.chatId===state.current?previousThread.scrollTop:undefined;document.documentElement.dataset.theme=theme;app.dataset.view=view;const walletPage=walletViews.includes(view)||['catalogue','analytics'].includes(view);const walletDetail=Boolean(tierReview)||isChatOrderLinks()||['catalogue','analytics'].includes(view)||(view==='shop'&&Boolean(earnChecklist||shopItem||campaignDetailId||customerId&&shopTab==='customers'||vendorDeliveryOpen||(earnStage&&earnStage!=='roles'&&!isVendorShop())))||(view==='orders'&&Boolean(selectedOrder||selectedBuyerPurchase));app.toggleAttribute('data-wallet-detail',walletDetail);app.innerHTML=`${['profile','transactions','service','shop','catalogue','orders','analytics'].includes(view)?'':(view==='chat'?ChatHeader():Header())}${Refresh()}<div class="screen ${view}">${tierReview?tierReviewPage():view==='home'?Home():view==='wallet'?Wallet():['shop','catalogue','orders'].includes(view)?(view!=='orders'?shopWorkspace():orderWorkspace()):view==='analytics'?earn.analyticsPage(earnStats,analyticsFilters):view==='transactions'?historyScreen(state.transactions,txFilters,txLimit,historyUI()):view==='profile'?(profileTab==='vendor'?vendorPage(vendor,vendorStage,vendorErrors,{Icon,IB,Button,fromEarn:earnProfileReturn,earned:hasEarnAccess('vendor'),verifiedName:profile.name,previewBack:vendorListingFromEarn?'vendor-preview-back':'vendor-workspace'}):profileTab==='legal'?legalPage({agreements:previewAccount?.agreements,reseller:acceptedOn(access,'reseller'),vendor:acceptedOn(access,'vendor'),deletionRequestedAt:previewAccount?.deletionRequestedAt},{Icon,IB}):profileTab==='payouts'?payouts.listPage():profileTab==='payout-add'?payouts.addPage():profilePage(profile,profileTab,theme,{Icon,IB,Button},vendorEntry(vendor),['reseller','vendor'].filter(role=>enrolled(access,role)),PAYOUTS_ON?payouts.summary():null,!devMode)):view==='service'?servicePage(serviceId,serviceDraft,serviceErrors,serviceUI()):Chat()}</div>${walletPage?(walletDetail?'':walletDock(view,Icon,walletGestureHint)):['profile','service'].includes(view)?'':Composer()}`;syncVoice();mountStage(app);handleRenderedFlow(previousTabs);const thread=app.querySelector('.thread');if(thread){thread.scrollTop=old??thread.scrollHeight;if(scroll&&old!==undefined)easeScroll(thread,thread.scrollHeight);}if(!scroll)for(const pos of scrollers){const el=app.querySelector(pos.selector);if(el){el.scrollLeft=pos.left;el.scrollTop=pos.top;}}renderOverlay();bindInlineEmailCode();wireWallet();wireRefresh();syncScrollers();syncHeader(thread?.scrollTop||app.querySelector('.screen')?.scrollTop||0);syncComposerState();animateBalance();warmStatementShares();M.current(state).messages.forEach(m=>{if(!pendingReplyMessages.has(m.id))seenMessages.add(m.id);});}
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

function syncComposerState(){syncComposerLayout(app,{active:draft.trim()||attachment||typing||voiceState.active});}
function refreshChatSuggestions(){if(view!=='chat')return;const suggestions=app.querySelector('.suggestions');if(suggestions){const left=suggestions.scrollLeft,holder=document.createElement('template');holder.innerHTML=Composer();const updated=holder.content.querySelector('.suggestions');if(updated){suggestions.replaceChildren(...updated.childNodes);suggestions.scrollLeft=left;}}}
function patchPurchase(id){const task=M.findTask(state,id);if(!task)return;const thread=app.querySelector('.thread'),top=thread?.scrollTop;const template=document.createElement('template');template.innerHTML=Purchase(task);const card=app.querySelector('[data-card="'+id+'"]');if(card){const updated=template.content.querySelector('[data-card]');if(updated){card.className=updated.className;card.replaceChildren(...updated.childNodes);}}else{const choice=[...app.querySelectorAll('[data-action]')].find(el=>el.dataset.action.startsWith('recipient:'+id+':')),bubble=choice?.closest('.bubble');if(bubble)bubble.replaceWith(template.content);}
 const queue=app.querySelector('[data-action="queue:'+id+'"]');if(queue){const small=queue.querySelector('small'),statusLabel=queue.querySelector('.queue-status');if(small)small.textContent=task.amount?amount(task):'Amount needed';if(statusLabel)statusLabel.textContent=status(task);}
 const pending=app.querySelector('.pending-strip span');if(pending&&M.activeTask(state)?.id===id)pending.textContent=label(task)+' · '+status(task);
 refreshChatSuggestions();
 if(thread&&top!==undefined)thread.scrollTop=top;announce('Purchase details updated.');}
function scrollToCard(id){const el=app.querySelector('[data-card="'+id+'"]')||app.querySelector('[data-queue-task="'+id+'"]');revealInThread(el);}

function updateAvatar(avatar){
  const next=P.restoreProfile(JSON.stringify({...profile,avatar}),previewAccount);
  try{localStorage.setItem(P.PROFILE_STORE,JSON.stringify(next));}
  catch{return false;}
  profile=next;
  for(const preview of document.querySelectorAll('.profile-avatar,.wallet-avatar')){
    const edit=preview.querySelector('.profile-photo-edit');
    preview.innerHTML=preview.matches('.wallet-avatar')&&!profile.avatar?Icon('User'):avatarHTML(profile);
    if(edit)preview.append(edit);
  }
  for(const choice of overlay.querySelectorAll('.avatar-choice')){
    const selected=choice.dataset.action==='avatar:'+profile.avatar?.id;
    choice.classList.toggle('selected',selected);
    choice.setAttribute('aria-pressed',String(selected));
  }
  return true;
}
function avatarFeedback(message,error=false){
  const status=overlay.querySelector('[data-avatar-status]');
  if(!status)return;
  status.dataset.error=String(error);
  status.textContent=message;
}
function chooseProfilePhoto(target){
  const active=sheet;
  if(active.uploadingPhoto)return;
  const input=document.createElement('input');
  input.type='file';
  input.accept='image/png,image/jpeg,image/webp';
  input.onchange=async()=>{
    const file=input.files?.[0];
    if(!file||sheet!==active||active.uploadingPhoto)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024){
      avatarFeedback('Choose a JPG, PNG or WebP image up to 10 MB.',true);
      return;
    }
    active.uploadingPhoto=true;
    const stop=startButtonLoading(target);
    avatarFeedback('Saving your photo…');
    let bitmap;
    try{
      bitmap=await createImageBitmap(file);
      if(sheet!==active)return;
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=384;
      const side=Math.min(bitmap.width,bitmap.height);
      canvas.getContext('2d').drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,384,384);
      if(!updateAvatar(canvas.toDataURL('image/webp',.86))){
        avatarFeedback('This browser couldn’t save your photo. Your profile picture is unchanged.',true);
        return;
      }
      avatarFeedback('Profile photo saved on this device.');
    }catch{
      if(sheet===active)avatarFeedback('Couldn’t open this image. Choose another photo.',true);
    }finally{
      bitmap?.close();
      active.uploadingPhoto=false;
      stop();
    }
  };
  input.click();
}
function profileSwitch(title,detail,key,on){return '<button class="option-row" role="switch" aria-checked="'+on+'" data-action="profile-toggle:'+key+'"><span>'+title+'<small>'+detail+'</small></span><span class="switch '+(on?'on':'')+'" aria-hidden="true"></span></button>';}
let welcomeCreditRequest=null;
function ensureWelcomeCredits(){
  if(!welcomeCreditRequest)welcomeCreditRequest=earn.grantWelcome().then(syncRewards).finally(()=>{welcomeCreditRequest=null;});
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
    if(notice){notice.textContent=text;notice.hidden=reward==='ready';}
    if(retry)retry.hidden=reward!=='failed';
    else if(reward==='failed')overlay.querySelector('.sheet-footer')?.insertAdjacentHTML('afterbegin',Button('Claim credits','welcome-claim','quiet'));
  };
  feedback('loading','Setting up your welcome credits…');
  void ensureWelcomeCredits().then(()=>feedback('ready',''),()=>feedback('failed','Your welcome credits are available to claim.')).finally(stopLoading);
}
const welcomeTourKey=()=>previewAccount?.phone?TOUR_KEY+':'+previewAccount.phone:TOUR_KEY;
// Members who haven't agreed to the current terms see them once per visit before anything else.
function needsTerms(){
  if(!previewAccount||scenarioMode||!termsOutdated(previewAccount.agreements))return false;
  if(Date.now()>=TERMS.effectiveAt||!previewAccount.agreements?.terms)return true;
  try{return sessionStorage.getItem('kamso-terms-later')!==TERMS.version;}catch{return true;}
}
async function agreeToTerms(control){
  const stop=startButtonLoading(control);
  try{
    if(integratedAccountAuth){const saved=await accountRequest('agree',{doc:'terms',version:TERMS.version});previewAccount={...previewAccount,agreements:saved.agreements};}
    else{const updated=updatePreviewAccount(previewAccount.phone,{agreements:{terms:{version:TERMS.version,at:Date.now()}}});if(!updated)throw Error('Could not save your answer in this browser.');previewAccount=updated;}
    sheet=null;renderOverlay();announce('Thanks. You’ve agreed to Aksistant’s terms.');beginEntryFollowUp();
  }catch(error){announce(error.message||'Could not save your answer. Try again.');}
  finally{stop();}
}
function beginEntryFollowUp(){
  if(needsTerms()){open('terms-updated');return;}
  if(previewAccount&&!profile.usernamePromptDone){open('signup-username');return;}
  if(!stored(welcomeTourKey()))beginWelcome();
  else void ensureWelcomeCredits();
}
const emailInlineChallenges=new Map();
function maskEmail(email){
  const at=String(email||'').lastIndexOf('@');
  return at>0?email.slice(0,at>2?2:0)+'••••'+email.slice(at):'••••';
}
function ensureEmailInlineChallenge(m){
  let challenge=emailInlineChallenges.get(m.id);
  if(!challenge){challenge=previewCode();emailInlineChallenges.set(m.id,challenge);}
  return challenge;
}
function inlineEmailMessage(id){return M.current(state).messages.find(m=>m.id===id);}

function chatEmailRequest(m){
  if(devMode)return '<div class="bubble"><p>Email verification is not available in Dev yet.</p></div>';
  const flow=m.emailFlow||{step:'address',email:'',error:''};
  const id=esc(m.id);
  if(flow.step==='done'||(!scenarioMode&&!!previewAccount?.email&&previewAccount.emailVerified===true)){
    const email=flow.email||previewAccount?.email||'';
    return '<div class="paid-event acknowledged email-paid-event">'+Icon('CircleCheck')+'<span class="paid-copy"><strong>Email verified</strong><small>'+esc(email||'Your email')+' is now linked to your Aksistant account. You can use it to sign in.</small></span></div>';
  }
  if(flow.step==='skipped')return '<div class="bubble"><p>'+esc(m.text)+'</p><p class="small muted">No email was added. You can start again from the email prompt.</p></div>';
  if(flow.step==='code'){
    const challenge=ensureEmailInlineChallenge(m);
    return '<div class="bubble chat-email-bubble" data-inline-email-code="'+id+'">'+verificationCodeBody(challenge,maskEmail(flow.email),{split:true})+'<div class="chat-email-actions"><button type="button" class="button quiet" data-action="email-inline-change:'+id+'"><span>Change email</span></button><button type="submit" class="button primary" form="verification-code-form"><span>Submit</span></button></div></div>';
  }
  const current=flow.email||previewAccount?.email||'';
  const profileLink=scenarioId==='A06'?'<div class="period-choices">'+Button('Open profile','profile','quiet')+'</div>':'';
  return '<div class="bubble chat-email-bubble"><p>'+esc(m.text)+'</p>'+profileLink+'<form class="chat-email-form" data-email-inline-form data-message-id="'+id+'" novalidate><div class="entry-field"><label for="email-inline-'+id+'">Email address</label><input id="email-inline-'+id+'" type="email" autocomplete="email" maxlength="120" value="'+esc(current)+'" aria-describedby="email-inline-error-'+id+'"></div><p class="entry-error" id="email-inline-error-'+id+'" role="alert">'+esc(flow.error||'')+'</p><div class="chat-email-actions"><button type="button" class="button quiet" data-action="email-inline-skip:'+id+'"><span>Skip</span></button><button type="submit" class="button primary"><span>Verify email</span></button></div></form></div>';
}
function submitInlineEmailAddress(form){
  const m=inlineEmailMessage(form.dataset.messageId);
  if(!m||m.kind!=='email-request'||m.emailFlow?.step==='code')return;
  const input=form.querySelector('input[type=email]'),error=form.querySelector('[role=alert]');
  const email=input.value.trim().toLowerCase();
  if(!isEmail(email)){
    m.emailFlow={...(m.emailFlow||{step:'address'}),error:'Enter a valid email address.'};
    error.textContent=m.emailFlow.error;input.setAttribute('aria-invalid','true');input.focus();return;
  }
  input.removeAttribute('aria-invalid');
  m.emailFlow={step:'code',email,error:''};
  emailInlineChallenges.set(m.id,previewCode());
  save();render({scroll:false});
  later(()=>app.querySelector('[data-inline-email-code="'+m.id+'"] [data-code-digit]')?.focus({preventScroll:true}),60);
  announce('Verification code sent.');
}
function skipInlineEmail(m){
  m.emailFlow={step:'skipped',email:m.emailFlow?.email||'',error:''};
  emailInlineChallenges.delete(m.id);
  save();render({scroll:false});
  announce('Email setup skipped. You can add your email later.');
}
function changeInlineEmail(m){
  m.emailFlow={step:'address',email:m.emailFlow?.email||'',error:''};
  emailInlineChallenges.delete(m.id);
  save();render({scroll:false});
  later(()=>app.querySelector('[data-email-inline-form] input[type=email]')?.focus({preventScroll:true}),60);
}
function celebrateInlineEmail(id){
  const card=app.querySelector('[data-message-id="'+id+'"] .email-paid-event');
  if(!card)return;
  card.classList.add('just-acknowledged');
  card.insertAdjacentHTML('afterbegin',confetti());
  later(()=>{card.classList.remove('just-acknowledged');card.querySelector('.confetti')?.remove();},2400);
}
function finishInlineEmail(m){
  const email=m.emailFlow?.email;
  if(scenarioMode){
    m.emailFlow={step:'done',email};m.text='Email verified.';
    emailInlineChallenges.delete(m.id);render({scroll:false});celebrateInlineEmail(m.id);announce('Email verified.');return;
  }
  try{
    const verified=verifyPreviewEmail(email);
    if(!verified)throw Error('Could not save verification.');
    previewAccount=verified;
    updateProfile({}, {refresh:false});
    m.emailFlow={step:'done',email};
    m.text='Email verified.';
    emailInlineChallenges.delete(m.id);
    save();render({scroll:false});
    announce('Email verified.');
  }catch{
    m.emailFlow={...(m.emailFlow||{step:'code'}),error:'Could not save verification. Try again.'};
    const card=app.querySelector('[data-inline-email-code="'+m.id+'"]');
    const error=card?.querySelector('#verification-code-error');
    if(error)error.textContent=m.emailFlow.error;
  }
}
function bindInlineEmailCode(){
  const card=app.querySelector('[data-inline-email-code]');
  if(!card)return;
  const m=inlineEmailMessage(card.dataset.inlineEmailCode);
  if(!m||m.emailFlow?.step!=='code')return;
  bindVerificationCode(card,ensureEmailInlineChallenge(m),()=>finishInlineEmail(m));
}
function openEmailChat(){
  const openChat=state.chats.find(chat=>chat.messages.some(m=>m.kind==='email-request'&&['address','code'].includes(m.emailFlow?.step)));
  if(openChat)state=M.selectChat(state,openChat.id);
  else state=M.replyEmailRequest(M.sendUser(M.newChat(state),'I want to add my email.'));
  sheet=null;drawer=false;activePurchaseId=null;walletPayment=null;view='chat';save();render();
  const card=app.querySelector('[data-inline-email-code],[data-email-inline-form]');
  card?.scrollIntoView({block:'center'});
  if(card&&!card.matches('[data-inline-email-code]'))later(()=>card.querySelector('input[type=email]')?.focus({preventScroll:true}),60);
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
      Object.assign(mic,{phase:'error',status:phase==='paused'&&session.lastFinal?'That sounded different. Try the full phrase again.':detail});
      renderOverlay({animate:false});
    }
  },
  onText(_normalised,transcript){
    const session=tourMicSession;
    if(!session||sheet!==session.sheet)return;
    const mic=sheet.mic;
    if(!micPhraseMatches(micPhrases[mic.index],transcript)){
      session.lastFinal=transcript;
      mic.transcript=transcript;
      const display=overlay.querySelector('[data-mic-transcript]');
      if(display)display.textContent='Heard “'+transcript+'”';
      return;
    }
    stopTourMic();
    mic.index++;
    Object.assign(mic,{transcript,phase:'matched',status:'Phrase recognised.'});
    renderOverlay({animate:false});
    overlay.querySelector(`[data-action="${mic.index===micPhrases.length?'tour-finish':'tour-mic'}"]`)?.focus({preventScroll:true});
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
    const heard=tourMicSession.lastFinal;
    stopTourMic();
    Object.assign(mic,{phase:'error',status:heard?'That sounded different. Try the full phrase again.':'No clear phrase was heard. Try again or skip.'});
    renderOverlay({animate:false});
  },15000)};
  tourMicrophone.start('mic-test');
}
function finishTourMic(){
  stopTourMic();
  try{localStorage.setItem(micCheckKey,'done');}catch{}
  close(sheet?.resume||null);
}
let tourState=null,tourReposition=null;
function markTourDone(){try{localStorage.setItem(welcomeTourKey(),'done');}catch{}}
function showTourOffer(){
  sheet={kind:'welcome-tour',step:'offer'};
  renderOverlay();
}
const savedOrderLinks={vendor:[],reseller:[]};
// A reseller's account-number orders. Off until the server says account numbers are available.
let orderAccounts={enabled:false,simulated:false,accounts:[]};
let orderLinkTab='active',orderLinkQuery='',orderLinkFilter='';
function updateOrderLinkSearch(query){
  orderLinkQuery=query;
  const template=document.createElement('template');
  template.innerHTML=savedOrderLinksView(savedOrderLinks[activeSellerRole()],orderLinkTab,{Button,Icon,query,status:orderLinkFilter,accounts:orderAccounts});
  app.querySelector('#order-links-results')?.replaceChildren(...template.content.querySelector('#order-links-results').childNodes);
  const clear=app.querySelector('[data-action="commerce-search-clear"]');
  if(clear)clear.hidden=!query;
}
const activeSellerRole=()=>access.role==='vendor'?'vendor':'reseller';
async function loadOrderAccounts(){
  const response=await fetch('./api/shop?view=order-accounts',{signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error('Could not load your account numbers.');
  const result=await response.json();
  if(Array.isArray(result?.accounts))orderAccounts=result;
  return orderAccounts;
}
async function orderAccountRequest(action,details){
  const response=await fetch('./api/shop',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...details})});
  const result=await response.json().catch(()=>null);
  if(!response.ok||!result)throw Object.assign(Error(result?.error||'Something went wrong. Try again.'),{code:result?.code,field:result?.field});
  return result;
}
const creatingChatLinks=new Set(), refreshingOrderLinkLists=new Set();
async function refreshOrderLinks(role=activeSellerRole(),renderView=true){
  if(!hasEarnAccess(role))return false;
  let refreshed=false;
  try{
    const load=async type=>{
      if(!hasEarnAccess(type))return [];
      const response=await fetch('./api/shop?view=order-links&type='+type,{signal:AbortSignal.timeout(12000)});
      if(!response.ok)throw Error();
      return response.json();
    };
    // A vendor's orders are made in their reseller shop, so their list holds those and any older vendor links.
    const [reseller,older]=await Promise.all([load('reseller'),load('vendor')]);
    savedOrderLinks.reseller=reseller;savedOrderLinks.vendor=[...reseller,...older];
    if(hasEarnAccess('reseller'))await loadOrderAccounts();
    refreshed=true;
  }catch{if(!Array.isArray(savedOrderLinks[role]))savedOrderLinks[role]=null;}
  if(renderView&&!sheet&&unlocked&&(view==='chat'||view==='shop'&&(activeSellerRole()==='vendor'?vendorShopTab:shopTab)==='links'))render({scroll:false});
  return refreshed;
}
async function refreshOrderLinksWithFeedback(role,target){
  if(refreshingOrderLinkLists.has(role))return;
  const fromChat=view==='chat',chat=state.current;
  refreshingOrderLinkLists.add(role);
  try{
    const refreshed=await withActionProgress(target,'Refreshing…',()=>refreshOrderLinks(role,false));
    if(!unlocked)return;
    if(!sheet&&(fromChat&&view==='chat'&&state.current===chat||!fromChat&&view==='shop'&&role===activeSellerRole()&&(role==='vendor'?vendorShopTab:shopTab)==='links')){
      const action=target.dataset.action;
      render({scroll:false});
      app.querySelector('[data-action="'+CSS.escape(action)+'"]')?.focus({preventScroll:true});
      showActionNotice(refreshed?(fromChat?'Link status refreshed.':'Created orders refreshed.'):'Could not refresh created orders. Try again.',{error:!refreshed});
    }
  }finally{refreshingOrderLinkLists.delete(role);}
}
function refreshChatOrderLinks(){
  const roles=new Set(M.current(state).messages.filter(message=>message.orderLink?.shareUrl).map(message=>message.orderLink.role));
  for(const role of roles)if(['vendor','reseller'].includes(role))void refreshOrderLinks(role);
}
// Orders are always made in the reseller shop. A vendor sets one up, with their markup, before the first order.
const sellsAsReseller=()=>hasEarnAccess('reseller')&&(activeSellerRole()==='reseller'||Boolean(earn.markupFor()));
function createOrder(target){
  const role=activeSellerRole();
  if(!hasEarnAccess(role)||role==='vendor'&&!vendorCleared()){announce('Complete seller setup to create an order.');return;}
  if(!sellsAsReseller()){openVendorResell(target,true);return;}
  void withActionProgress(target,'Loading products…',()=>earn.prepareOrderLink())
    .then(url=>loadOrderLinkProducts(url,null,true,null,true),()=>showActionNotice('Could not open your shop products. Try again.',{error:true}));
}
function openVendorResell(target,forOrder=false){
  const stopLoading=startButtonLoading(target);
  void earn.vendorPreview(shopLinkName(vendor,profile.username),profile.username)
    .then(url=>{const vendorId=new URL(url).searchParams.get('id');const saved=earn.markupFor();
      open('vendor-resell',undefined,{vendorId,forOrder,percent:String(saved?.vendor===vendorId?saved.percent:MIN_MARKUP_PERCENT),error:''});},
      ()=>announce('Could not open your shop. Try again.')).finally(stopLoading);
}
// What the seller keeps from the products picked so far.
async function loadOrderEarnings(active){
  active.earnKobo=null;
  const items=[...active.selected],turn=active.earnTurn=(active.earnTurn||0)+1;
  if(!items.length||new URL(active.shareUrl).searchParams.get('type')!=='reseller')return;
  await new Promise(done=>setTimeout(done,200));
  if(active.earnTurn!==turn)return;
  try{
    const {earnKobo}=await orderAccountRequest('order-earnings',{items});
    if(sheet!==active||active.earnTurn!==turn)return;
    active.earnKobo=earnKobo;
    const total=overlay.querySelector('[data-order-link-total]');
    if(total)total.innerHTML=orderLinkFooter(active);
    else if(active.step==='method')renderOverlay({animate:false});
  }catch{}
}
async function orderLinkProducts(shareUrl){
  const response=await fetch('./api/shop'+new URL(shareUrl).search);
  if(!response.ok)throw Error('Products unavailable.');
  return orderLinkInventory(await response.json());
}
async function loadOrderLinkProducts(shareUrl=earn.shareUrl(),draft=null,fromList=false,editing=null,order=false,step=''){
  if(!shareUrl)return;
  open('order-link',undefined,{shareUrl,query:'',category:'',selected:new Map(draft?.selected),chatMessage:draft?.id,fromList,editing,order,customer:{}});
  const active=sheet;
  try{
    if(order)active.order=(await loadOrderAccounts()).enabled;
    active.simulated=orderAccounts.simulated;
    active.items=await orderLinkProducts(shareUrl);
    // The product they started from comes first.
    if(order)active.items.sort((a,b)=>Number(active.selected.has(b.id))-Number(active.selected.has(a.id)));
    for(const [id,quantity] of active.selected){
      if(!active.items.some(item=>item.id===id&&quantity<=item.maximum))active.selected.delete(id);
    }
  }catch{active.error=true;}
  if(sheet!==active)return;
  if(!active.error)void loadOrderEarnings(active);
  if(step&&active.order&&!active.error&&active.selected.size)showOrderStep(step);
  else renderOverlay({animate:false});
}
function refreshOrderLinkProducts(){
  overlay.querySelector('[data-order-link-rows]').innerHTML=orderLinkRows(sheet,Icon);
  overlay.querySelector('[data-action="commerce-search-clear"]').hidden=!sheet.query;
}
function updateOrderLinkSelection(id,quantity,focus){
  const item=sheet.items.find(item=>item.id===id);
  if(!item||item.maximum<1)return;
  if(quantity>0)sheet.selected.set(id,Math.min(item.maximum,quantity));
  else sheet.selected.delete(id);
  refreshOrderLinkProducts();
  const selector='[data-order-link-item="'+CSS.escape(id)+'"]';
  (focus&&overlay.querySelector('[data-action="'+CSS.escape(focus)+'"]:not(:disabled)')||overlay.querySelector(selector))?.focus({preventScroll:true});
  void loadOrderEarnings(sheet);
  overlay.querySelector('[data-order-link-total]').innerHTML=orderLinkFooter(sheet);
  overlay.querySelector('[data-action="'+(sheet.order?'customer-order-step:method':'order-link-create')+'"]').disabled=!sheet.selected.size;
}
function showOrderStep(step){
  if(step==='method')sheet.method||='link';
  sheet.step=step==='items'?'':step;
  renderOverlay({animate:false});
  overlay.querySelector('#sheet-title')?.focus?.({preventScroll:true});
}
function orderStepError(active,message){
  const status=sheet===active&&overlay.querySelector('[data-order-link-error]');
  if(status)status.textContent=message;
}
const customerOrderInput=active=>({items:[...active.selected],customer:active.customer});
// The vendor's fee for this area, shown as soon as the area is picked.
async function loadOrderDelivery(active){
  const {state,region}=active.customer,current=()=>sheet===active&&active.step==='customer'&&active.customer.state===state&&active.customer.region===region;
  active.delivery=null;
  if(region)try{
    const fee=await orderAccountRequest('order-delivery-fee',{items:[...active.selected.keys()],state,region});
    if(!current())return;
    active.delivery={...fee,area:state+'|'+region};
  }catch(error){
    if(!current())return;
    if(error.field)active.errors={...active.errors,[error.field]:error.message};
  }
  const focused=document.activeElement?.id;
  renderOverlay({animate:false});
  if(focused)overlay.querySelector('#'+CSS.escape(focused))?.focus?.({preventScroll:true});
}
async function reviewCustomerOrder(active,target,notice=''){
  if(active.busy)return;
  active.busy=true;active.errors={};
  try{
    const review=await withActionProgress(target,'Checking…',()=>orderAccountRequest('review-order-account',customerOrderInput(active)));
    if(sheet!==active)return;
    Object.assign(active,{review,notice,attempt:crypto.randomUUID()});
    showOrderStep('review');
  }catch(error){
    if(sheet!==active)return;
    if(error.field)active.errors={[error.field]:error.message};
    if(active.step!=='customer'||error.field)showOrderStep('customer');
    if(error.field)overlay.querySelector('#customer-'+error.field)?.focus();
    else orderStepError(active,error.message);
  }finally{active.busy=false;}
}
async function createCustomerAccount(active,target){
  if(active.busy)return;
  active.busy=true;
  let changed=false;
  try{
    const account=await withActionProgress(target,'Creating account number…',()=>orderAccountRequest('create-order-account',{...customerOrderInput(active),attempt:active.attempt,totalKobo:active.review.totalKobo}));
    void refreshOrderLinks('reseller',false);
    if(!orderAccounts.accounts.some(item=>item.id===account.id))orderAccounts={...orderAccounts,accounts:[account,...orderAccounts.accounts]};
    if(active.chatMessage){state=M.completeOrderLink(state,active.chatMessage,{account:account.id},[...active.selected]);save();if(view==='chat')render({scroll:false});}
    if(sheet!==active)return;
    active.account=account;
    showOrderStep('account');
    showActionNotice('Account number created.');
    watchOrderAccount(active);
  }catch(error){
    changed=error.code==='order_changed';
    if(!changed)orderStepError(active,error.message);
  }finally{active.busy=false;}
  if(changed&&sheet===active)await reviewCustomerOrder(active,target,'A price or delivery fee changed. Check the new total.');
}
// While the account number is on screen, check whether the customer has paid.
function watchOrderAccount(active){
  later(async()=>{
    if(sheet!==active||active.account?.state!=='awaiting')return;
    if(!document.hidden)try{
      const latest=(await loadOrderAccounts()).accounts.find(account=>account.id===active.account.id);
      if(sheet!==active)return;
      if(latest&&latest.state!==active.account.state){active.account=latest;if(view==='chat')render({scroll:false});showOrderStep('account');}
    }catch{}
    watchOrderAccount(active);
  },10000);
}
function openOrderAccount(id){
  const account=orderAccounts.accounts.find(item=>item.id===id);
  if(!account)return;
  open('order-link',undefined,{step:'account',account,simulated:orderAccounts.simulated,selected:new Map(),fromList:true});
  watchOrderAccount(sheet);
}
async function shareOrderAccount(account,target){
  const text=orderAccountMessage(account,orderAccounts.simulated);
  if(!navigator.share){await copyWithFeedback(target,text,{success:'Payment details copied for sharing.',failure:'Could not copy the details. Copy the account number instead.'});return;}
  try{
    await withActionProgress(target,'Sharing…',()=>navigator.share({title:'Payment details',text}));
    showActionNotice('Payment details shared.');
  }catch(error){
    showActionNotice(error.name==='AbortError'?'Sharing cancelled.':'Sharing is unavailable. Use Copy details to share them.',{error:error.name!=='AbortError'});
  }
}
async function viewPaidOrder(id){
  try{
    const orders=await earn.readOrders('reseller');
    if(!orders.some(order=>order.id===id))throw Error();
    earn.useOrderHistory('reseller',orders);
    sheet=null;renderOverlay();
    ++ordersRequest;
    ordersRole='reseller';ordersState='';ordersSide='sold';selectedOrder=id;orderOrigin=null;orderDetailPending=false;view='orders';
    renderOrderDestination();
  }catch{showActionNotice('Could not open this order. Try again from Orders.',{error:true});}
}
async function customerOrderAction(action,id,target){
  if(action==='customer-order-open'){openOrderAccount(id);return;}
  if(action==='customer-order-view'){void viewPaidOrder(id);return;}
  if(action==='customer-order-cancel'){
    if(orderAccounts.accounts.some(account=>account.id===id&&account.state==='awaiting'))open('order-account-cancel',id);
    return;
  }
  if(action==='customer-order-cancel-confirm'&&sheet?.kind==='order-account-cancel'){
    const active=sheet,stop=startButtonLoading(target);
    try{
      await orderAccountRequest('cancel-order-account',{account:active.id});
      await refreshOrderLinks('reseller',false);
      if(sheet===active)close(()=>{render({scroll:false});showActionNotice('Order cancelled and moved to Archived.');});
    }catch(error){orderStepError(active,error.message);}
    finally{stop();}
    return;
  }
  const active=sheet;
  if(active?.kind!=='order-link')return;
  if(action==='customer-order-step'&&['items','method','customer'].includes(id)&&!active.busy&&active.selected.size){showOrderStep(id);return;}
  if(action==='customer-order-method'&&['link','account'].includes(id)){active.method=id;renderOverlay({animate:false});overlay.querySelector('[data-action="customer-order-method:'+id+'"]')?.focus({preventScroll:true});return;}
  if(action==='customer-order-continue'){
    if(active.method==='account')showOrderStep('customer');
    else{await finishOrderLink(active,target);}
    return;
  }
  if(action==='customer-order-create'&&active.review){await createCustomerAccount(active,target);return;}
  if(!active.account)return;
  if(action==='customer-order-copy-number')await copyWithFeedback(target,active.account.number,{success:'Account number copied.',failure:'Could not copy the account number.'});
  if(action==='customer-order-copy')await copyWithFeedback(target,orderAccountMessage(active.account,orderAccounts.simulated||active.simulated),{success:'Payment details copied.',failure:'Could not copy the details.'});
  if(action==='customer-order-share')await shareOrderAccount(active.account,target);
  if(action==='customer-order-simulate'&&!active.busy){
    active.busy=true;
    try{
      const account=await withActionProgress(target,'Paying…',()=>orderAccountRequest('simulate-order-account',{account:active.account.id}));
      void refreshOrderLinks('reseller',false).then(()=>{if(view==='chat')render({scroll:false});});void earn.loadOrders('reseller',true).catch(()=>{});
      if(sheet===active){active.account=account;showOrderStep('account');}
    }catch(error){orderStepError(active,error.message);}
    finally{active.busy=false;}
  }
}
async function createTrackedOrderLink(shareUrl,selected,editing){
  const params=new URL(shareUrl).searchParams;
  const response=await fetch('./api/shop',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:editing?'edit-order-link':'create-order-link',type:params.get('type'),id:params.get('id'),items:[...selected],...(editing?{link:editing.id,revision:editing.revision}:{})})});
  const result=await response.json();
  if(!response.ok)throw Error(result.error||'Could not create the link.');
  return {id:result.id,url:buyerOrderLink(shareUrl,selected,result.id),role:params.get('type')};
}
async function shareOrderLink(url,title='Aksistant order link',target){
  if(!url)return;
  const text=new URL(url,location.href).searchParams.get('type')==='campaign'?'Take a look at this offer on Aksistant.':
    title==='Aksistant storefront'?'Browse my storefront on Aksistant. Pick what you like and check out when you’re ready.':
    'Your order is ready. Use this link to review your items and pay with Aksistant.';
  if(!navigator.share){
    await copyWithFeedback(target,text+'\n'+url,{success:'Message and link copied for sharing.',failure:'Could not copy the link. Try Copy link.'});
    return;
  }
  try{
    await withActionProgress(target,'Sharing…',()=>navigator.share({title,text,url}));
    showActionNotice('Link shared.');
  }catch(error){
    showActionNotice(error.name==='AbortError'?'Sharing cancelled.':'Sharing is unavailable. Use Copy link to share it.',{error:error.name!=='AbortError'});
  }
}
async function deactivateOrderLink(active,target){
  const stop=startButtonLoading(target);
  try{
    const response=await fetch('./api/shop',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action:'deactivate-order-link',link:active.id})});
    if(!response.ok)throw Error((await response.json()).error||'Could not deactivate the link.');
    await refreshOrderLinks(active.role,false);
    orderLinkTab='archived';orderLinkFilter='';
    if(sheet===active)sheet=null;
    render({scroll:false});
    app.querySelector('[data-action="order-links-tab:archived"]')?.focus();
    showActionNotice('Order link deactivated and archived.');
  }catch(error){
    const status=overlay.querySelector('[data-link-deactivate-error]');
    if(sheet===active&&status)status.textContent=error.message;
  }finally{stop();}
}
async function copyTrackedLink(url,target){
  await copyWithFeedback(target,url,{success:'Order link copied.',failure:'Copy the selected link to share it.',onFailure:()=>{
    open('order-link',undefined,{url,selected:new Map()});
    const field=overlay.querySelector('[data-created-order-link]');
    field?.focus();field?.select();
  }});
}
// "Create an order" is for sellers; everyone else means their own purchases.
const chatOrderLinkRequest=text=>hasEarnAccess(activeSellerRole())&&/\b(?:create|start|new)\s+(?:an?\s+|new\s+)*order\b(?!\s+(?:id|status)\b)/i.test(text)||/\b(?:create|make|generate|build|send|need|want)\b.*\b(?:order|payment) link\b|^(?:order|payment) link\b/i.test(text);
async function draftChatOrderLink(query,role){
  if(!hasEarnAccess(role)||role==='vendor'&&!vendorCleared())return {role,setup:true,text:'Complete seller setup to create orders from your shop.'};
  if(!sellsAsReseller())return {role,pricing:true,text:'You sell to customers through your reseller shop. Set your selling price first, then create the order.'};
  try{
    const shareUrl=await earn.prepareOrderLink();
    await loadOrderAccounts().catch(()=>{});
    const inventory=await orderLinkProducts(shareUrl);
    const {selected,unavailable}=matchOrderLinkItems(query,inventory);
    return {role:'reseller',shareUrl,items:inventory.map(({id,title,priceKobo,kind})=>({id,title,priceKobo,kind})),selected:[...selected],
      text:unavailable.length?'Review your selection. Check the product or quantity for '+unavailable.join(', ')+'.':selected.size?'Check the products and quantities for this order.':'Choose what the customer is buying.'};
  }catch{return {text:'Could not load your shop products. Try asking again.'};}
}
function chatOrderLink(message){
  const draft=message.orderLink;
  if(!draft.shareUrl)return '<div class="bubble"><p>'+esc(draft.text)+'</p>'+
    (draft.setup?Button('Continue '+draft.role+' setup','chat-setup:'+draft.role,'quiet'):draft.pricing?Button('Set selling price','order-links-new','quiet'):'')+'</div>';
  if(draft.created?.account){
    const account=orderAccounts.accounts.find(item=>item.id===draft.created.account);
    return '<div class="bubble"><p>Order created</p>'+(account?orderAccountCard(account,{Button}):orderLinkReview(draft.items,new Map(draft.selected)))+'</div>';
  }
  const tracked=savedOrderLinks[draft.role]?.find(link=>link.id===draft.created?.id);
  const creating=creatingChatLinks.has(message.id);
  return '<div class="bubble"><p>'+esc(draft.created?'Order link created':draft.text)+'</p>'+
    (draft.created?chatStatusBanner(orderLinkChatStatus(tracked),Icon):'')+orderLinkReview(draft.items,new Map(draft.selected))+
    (draft.created?'<div class="period-choices">'+
      Button('Refresh status','chat-order-link-refresh:'+message.id,'quiet')+(tracked?.state==='active'?Button('Copy link','chat-order-link-copy:'+message.id,'quiet')+Button('Share link','chat-order-link-share:'+message.id,'primary','Share2'):'')+'</div>':
      '<div class="period-choices">'+Button('Edit products','chat-order-link-edit:'+message.id,'quiet','',creating)+
      Button(creating?'Creating link…':orderAccounts.enabled?'Continue':'Create link','chat-order-link-create:'+message.id,'primary','',creating||!draft.selected.length)+'</div><p data-chat-order-link-error role="alert"></p>')+'</div>';
}
async function finishOrderLink(active,target){
  const messageId=active.chatMessage,account=previewAccount;
  if(active.creating||!active.selected.size||creatingChatLinks.has(messageId))return;
  active.creating=true;
  const edit=target.closest('.bubble')?.querySelector('[data-action^="chat-order-link-edit:"]');
  const editor=target.closest('.sheet')?.querySelector('.sheet-body');
  if(editor)editor.inert=true;
  if(messageId)creatingChatLinks.add(messageId);
  if(edit)edit.disabled=true;
  try{
    const selected=new Map(active.selected);
    const created=await withActionProgress(target,active.editing?'Saving order link…':'Creating order link…',async()=>{
      const result=await createTrackedOrderLink(active.shareUrl,selected,active.editing);
      if(unlocked&&account===previewAccount)await refreshOrderLinks(result.role,false);
      return result;
    });
    if(!unlocked||account!==previewAccount)return;
    if(active.chatMessage){
      state=M.completeOrderLink(state,messageId,created,[...selected]);
      if(sheet===active)sheet=null;
      save();
      render({scroll:false});
      const result=app.querySelector('[data-message-id="'+CSS.escape(messageId)+'"]');
      if(view==='chat'&&result&&!sheet){
        revealInThread(result);
        result.querySelector('[data-action^="chat-order-link-share"], [data-action^="chat-order-link-refresh"]')?.focus({preventScroll:true});
        showActionNotice('Order link created.');
      }
    }else if(active.editing){
      state=M.syncEditedOrderLink(state,active.editing.id,active.items,[...selected]);save();
      if(sheet===active)close(()=>{render({scroll:false});showActionNotice('Order link updated.');});
    }else if(sheet===active){
      active.url=created.url;active.step='';
      renderOverlay({animate:false});
      showActionNotice('Order link created.');
    }
  }catch(error){
    creatingChatLinks.delete(messageId);
    const visible=messageId&&!sheet&&app.querySelector('[data-message-id="'+CSS.escape(messageId)+'"]');
    const status=visible?visible.querySelector('[data-chat-order-link-error]'):
      sheet===active?overlay.querySelector('[data-order-link-error]'):null;
    const reason=error.message||'Could not create the order link. Try again.';
    if(visible&&(!target.isConnected||!edit?.isConnected)){
      render({scroll:false});
      const current=app.querySelector('[data-message-id="'+CSS.escape(messageId)+'"] [data-chat-order-link-error]');
      if(current)current.textContent=reason;
    }else if(status)status.textContent=reason;
    showActionNotice(reason,{error:true});
  }finally{
    active.creating=false;
    if(messageId)creatingChatLinks.delete(messageId);
    if(edit)edit.disabled=false;
    if(editor)editor.inert=false;
  }
}
let accountSetupUI=null;
function pendingPaymentSetup(){
  if(!previewAccount||scenarioMode)return [];
  // Shown until Tier 1 is done. Dev can only offer it when Dojah is connected.
  const wallet=devMode?connected.has('checks')&&!walletActive():!previewAccount.walletActivated;
  return [...(wallet?['wallet']:[]),...(hasPreviewPin()?[]:['pin'])];
}
// In Dev the wallet is active once the server holds a confirmed BVN and selfie match (Tier 1).
const walletActive=()=>devMode?profile.tier>=1:Boolean(previewAccount?.walletActivated);
// Funding needs Tier 1 first, so Fund wallet and the chat lead to verification instead of an account number.
// Dev with Dojah connected: publishing to the Catalogue waits for the vendor's Tier 1 check.
const publishNeedsVerification=()=>devMode&&connected.has('checks')&&!walletActive();
const needsWalletActivation=()=>!scenarioMode&&Boolean(previewAccount)&&(devMode?connected.has('checks')&&!walletActive():!previewAccount.walletActivated);
function startAccountSetup(kind){
  if(!unlocked||scenarioMode||!previewAccount||accountSetupUI)return;
  if(kind==='wallet'&&devMode&&!connected.has('checks')){showUnavailable('checks');return;}
  if(kind==='wallet'?walletActive():kind!=='pin'||hasPreviewPin())return;
  const returnSheet=sheet;
  sheet=null;
  voice.stop();
  renderOverlay();
  accountSetupUI=signIn(app,{Icon,setupAccount:previewAccount,setupKind:kind,onUnlock:updated=>{
    accountSetupUI.dispose();
    accountSetupUI=null;
    previewAccount=updated;
    if(kind==='wallet'&&updated.walletActivated&&profile.tier<1)updateProfile({tier:1,...(updated.name?{name:updated.name}:{})});
    sheet=returnSheet;
    render({scroll:false});
  }});
  app.querySelector('[data-entry-heading]')?.focus({preventScroll:true});
}
function startContextualTour(){
  stopTourMic();
  sheet=null;drawer=false;
  tourState={index:0};
  showTourStep();
}
function showTourStep(){
  if(!tourState)return;
  const step=contextualTourSteps[tourState.index];
  if(!step){finishContextualTour();return;}
  sheet=null;drawer=false;
  if(step.view==='wallet'&&view!=='wallet'){showWalletDestination('wallet');return;}
  if(step.view==='home'&&view!=='home'){view='home';}
  render();
}
function finishContextualTour(completed=true){
  markTourDone();
  tourState=null;
  stopTrackingTour();
  app.inert=false;
  overlay.innerHTML='';
  view='home';
  sheet={kind:'welcome-tour',step:'finish'};
  render({scroll:false});
  if(completed)announce('Tour complete.');
}
function advanceTour(delta){
  if(!tourState)return;
  const next=tourState.index+delta;
  if(next<0)return;
  if(next>=contextualTourSteps.length){finishContextualTour();return;}
  tourState.index=next;
  showTourStep();
}
function skipTour(){
  if(!tourState)return;
  markTourDone();
  tourState=null;
  stopTrackingTour();
  app.inert=false;
  overlay.innerHTML='';
  view='home';
  render({scroll:false});
  announce('Tour skipped. You can explore Aksistant your way.');
}
function renderTourOverlay(){
  if(!tourState)return;
  const step=contextualTourSteps[tourState.index];
  if(!step)return;
  app.inert=true;
  trackTourViewport();
  const total=contextualTourSteps.length;
  const last=tourState.index===total-1;
  const previous=overlay.querySelector('.tour-callout');
  if(!previous)overlay.innerHTML=`<div class="tour-layer" data-tour-layer>
    <div class="tour-hole" data-tour-hole aria-hidden="true"></div>
    <section class="tour-callout" role="dialog" aria-modal="true" aria-labelledby="tour-title" tabindex="-1"></section>
  </div>`;
  const callout=overlay.querySelector('.tour-callout');
  const oldIndex=callout.dataset.step;
  if(oldIndex===String(tourState.index)){positionTourCallout();return;}
  callout.dataset.step=tourState.index;
  callout.innerHTML=`
      <header class="tour-callout-head"><span class="tour-step">Step ${tourState.index+1} of ${total}</span></header>
      <h2 id="tour-title">${esc(step.title)}</h2>
      <p>${esc(step.guidance)}</p>
      <footer class="tour-callout-actions">
        <button type="button" class="button quiet" data-action="tour-skip">Skip tour</button>
        <span class="tour-advance">
          ${tourState.index? '<button type="button" class="button quiet" data-action="tour-back">Back</button>':''}
          <button type="button" class="button primary" data-action="tour-advance">${last?'Done':'Next'}</button>
        </span>
      </footer>`;
  if(!previous)callout.style.visibility='hidden';
  positionTourCallout();
  if(previous&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const direction=tourState.index>Number(oldIndex)?1:-1;
    for(const child of callout.children)child.animate([
      {opacity:.4,translate:(direction*8)+'px 0'},{opacity:1,translate:'0 0'}
    ],{duration:180,easing:'ease-out'});
  }
  callout.focus({preventScroll:true});
}
function stopTrackingTour(){
  if(!tourReposition)return;
  removeEventListener('resize',tourReposition);
  removeEventListener('scroll',tourReposition,true);
  tourReposition=null;
}
function trackTourViewport(){
  if(tourReposition)return;
  tourReposition=()=>{
    if(tourState){positionTourCallout();return;}
    removeEventListener('resize',tourReposition);
    removeEventListener('scroll',tourReposition,true);
    tourReposition=null;
  };
  addEventListener('resize',tourReposition);
  addEventListener('scroll',tourReposition,true);
}
function positionTourCallout(retry=0){
  if(!tourState)return;
  const step=contextualTourSteps[tourState.index];
  const hole=overlay.querySelector('[data-tour-hole]');
  const callout=overlay.querySelector('.tour-callout');
  if(!step||!hole||!callout)return;
  const targets=[...app.querySelectorAll(step.target)];
  const target=targets.find(element=>element.getClientRects().length);
  const rect=target?.getBoundingClientRect();
  if(!target||!target.getClientRects().length||!rect||rect.width<2||rect.height<2){
    if(retry<14){setTimeout(()=>positionTourCallout(retry+1),80);return;}
    hole.hidden=true;
    callout.parentElement.classList.add('tour-unanchored');
    callout.style.transform='translate('+Math.max(14,(innerWidth-callout.offsetWidth)/2)+'px,'+Math.max(14,(innerHeight-callout.offsetHeight)/2)+'px)';
    callout.style.visibility='';
    return;
  }
  if((rect.bottom<4||rect.top>innerHeight-4||targets.length>1&&rect.top<6)&&retry<14){
    target.scrollIntoView({block:'center',inline:'nearest',behavior:'auto'});
    setTimeout(()=>positionTourCallout(retry+1),80);
    return;
  }
  const pad=8;
  const top=Math.max(6,rect.top-pad);
  const left=Math.max(6,rect.left-pad);
  const width=Math.min(innerWidth-12,rect.width+pad*2);
  const height=Math.min(innerHeight-12,rect.height+pad*2);
  hole.hidden=false;
  callout.parentElement.classList.remove('tour-unanchored');
  Object.assign(hole.style,{top:top+'px',left:left+'px',width:width+'px',height:height+'px'});
  const cw=callout.offsetWidth||Math.min(360,innerWidth-28);
  const ch=callout.offsetHeight||200;
  const gap=14, margin=14;
  let y=rect.bottom+gap;
  if(y+ch>innerHeight-margin)y=rect.top-gap-ch;
  if(y<margin)y=Math.min(innerHeight-margin-ch,Math.max(margin,rect.bottom+gap));
  y=Math.max(margin,y);
  let x=rect.left+rect.width/2-cw/2;
  x=Math.max(margin,Math.min(innerWidth-margin-cw,x));
  callout.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;
  callout.style.visibility='';
}
function beginWelcome(){
  // One welcome only. Credits are added quietly and the microphone check waits for the first voice use.
  void ensureWelcomeCredits().catch(()=>{});
  showTourOffer();
}
const micCheckKey='kamso-mic-check-v1';
function afterMicCheck(run){
  if(scenarioMode||stored(micCheckKey)==='done'){run();return;}
  sheet={kind:'welcome-tour',step:'mic',resume:run};renderOverlay();
}
const completion=(title,detail,actions)=>({inlineTitle:true,body:'<div class="success-state kamso-completion"><div class="success-badge">'+Icon('Check')+'</div>'+'<h2 id="sheet-title">'+title+'</h2><p>'+detail+'</p></div>',actions});
function openTierReview(id){
  // Tier 1 is wallet activation: BVN, selfie and "Is this you?". Dev has no real Tier 2 or 3 checks yet.
  if(id===1){startAccountSetup('wallet');return;}
  if(devMode){showUnavailable('checks');return;}
  if(!P.TIERS.some(item=>item.id===id))return;
  tierReview={id,sample:false,phase:'ready',completed:completedTierChecks.get(id)||new Set()};
  render();
}
function inlinePicker(id,name,label,placeholder,values,selected){
  return '<div class="form-field"><span id="'+id+'-label">'+label+'</span><details class="inline-picker"><summary class="select-trigger" id="'+id+'" aria-describedby="'+id+'-label"><span data-picked>'+esc(selected||placeholder)+'</span>'+Icon('ChevronDown')+'</summary><div class="selection-list" role="radiogroup" aria-labelledby="'+id+'-label">'+
    values.map(value=>'<label class="selection-option"><input type="radio" name="'+name+'" value="'+esc(value)+'" '+(selected===value?'checked':'')+'><span>'+esc(value)+'</span><span class="choice-control" aria-hidden="true">'+Icon('CircleCheck')+'</span></label>').join('')+'</div></details></div>';
}
document.addEventListener('change',event=>{
  const picker=event.target.closest?.('.inline-picker');
  if(picker)picker.querySelector('[data-picked]').textContent=event.target.value;
});
// A tap closes the list; arrow keys can still move through it.
document.addEventListener('click',event=>{
  const row=event.target.closest?.('.inline-picker label');
  if(row&&event.target.tagName!=='INPUT')setTimeout(()=>{row.closest('details').open=false;},0);
});
function tierReviewPage(){
  const tier=P.TIERS.find(item=>item.id===tierReview.id);
  const locked=tier.id>profile.tier+1;
  const done=tier.id<=profile.tier;
  const checking=tierReview.phase==='checking';
  const open=!locked&&!done;
  const missing=tier.checks.findIndex(item=>!tierReview.completed.has(item)&&!tierEvidenceDraft.has(item));
  const ready=missing<0;
  const detail={'BVN':['ShieldCheck','Your legal name and date of birth come from it'],'Selfie check':['User','Matches your face to your BVN photo'],'NIN':['ShieldCheck','Must match your BVN name and face'],'Residential address':['House','A recent proof of where you live'],'Source of funds':['Wallet','Where the money you use comes from']};
  const rows=tier.checks.map((item,index)=>{
    const complete=done||tierReview.completed.has(item);
    const status=complete?'Completed':locked?'Locked':checking?'Pending':tierReview.correction===item&&!tierEvidenceDraft.has(item)?'Needs correction':tierEvidenceDraft.has(item)?'Ready':'Ongoing';
    const label=status==='Ongoing'?'Needed':status==='Ready'?'Added':status;
    const editable=open&&!complete&&!checking;
    const [icon,hint]=detail[item]||['FileText','A supporting document'];
    return '<li data-check-status="'+status+'"><span aria-hidden="true">'+Icon(icon)+'</span><div><strong>'+esc(item)+'</strong><small>'+hint+'</small></div><span class="verification-pill" data-status="'+status+'">'+label+'</span>'+(editable?'<button type="button" class="earn-row-link" data-action="evidence-edit:tier:'+index+'" aria-label="'+(tierEvidenceDraft.has(item)?'Change ':'Add ')+esc(item)+'"></button>':'')+'</li>';
  }).join('');
  const intro=locked?'Complete the previous tier first.':done?'This tier is complete.':devMode?'Enter your BVN or NIN and your name exactly as it appears there.':checking?'We’re checking what you sent.':ready?'Everything is added. Submit when you’re ready.':tier.checks.length===1?'One document is all we need.':'Add both documents, then submit.';
  const sandbox=open&&ready?'<label class="tier-sandbox"><input id="tier-sample" type="checkbox" '+(tierReview.sample?'checked':'')+(checking?' disabled':'')+'><span>Use fictional details and sample files</span></label>'+(tierReview.phase==='ready'?'<details class="tier-sandbox-options"><summary>Sandbox options</summary><label class="form-field">Review outcome<select id="tier-review-outcome"><option value="">Pass all checks</option>'+tier.checks.filter(item=>!tierReview.completed.has(item)).map(item=>'<option value="'+esc(item)+'">Request correction: '+esc(item)+'</option>').join('')+'</select></label></details>':''):'';
  const action=!open?'':!ready&&!checking?Button('Add '+tier.checks[missing].charAt(0).toLowerCase()+tier.checks[missing].slice(1),'evidence-edit:tier:'+missing,'primary','ArrowRight'):Button(checking?'Checking…':'Submit verification','profile-run-verification','primary','ShieldCheck',!tierReview.sample||checking);
  return '<section class="commerce-page earn-page earn-setup-page verification-page">'+pageHeader({title:'Verification',back:'tier-review-back',className:'commerce-heading'},{IB})+
    '<div class="earn-setup-content earn-role-overview"><span class="setup-emblem" aria-hidden="true">'+Icon('ShieldCheck')+'</span><h2>'+esc(tier.summary)+'</h2><p>Tier '+tier.id+' of '+P.TOP_TIER+'. '+intro+'</p><ol class="earn-requirements">'+rows+'</ol>'+
    (open?'<div class="earn-setup-action">'+sandbox+action+'</div>':'')+'</div></section>';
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
    if(devMode)return [];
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
  if(typing)return;
  activePurchaseId=id;sheet=null;
  send('Use '+name,undefined,()=>{
    const next=M.updateTask(state,id,{phone:number,recipientName:name,...(contact.provider?{provider:contact.provider}:{})});
    return M.replyNote(next,task.kind==='request'?'Recipient selected. Enter the amount to request.':
      'Recipient selected. '+(!contact.provider&&!task.provider?'Which network should I use?':task.amount?'Check the amount and details below.':'How much would you like to use?'),id);
  });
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
  if(typing||!['draft','review'].includes(task.status))return;
  const name=row.name||row.number||row.account;
  activePurchaseId=id;sheet=null;
  send('Use '+name,undefined,()=>{
    if(row.account){
      const next=M.verifyAccount(M.updateTask(state,id,{bank:row.bank,accountNumber:row.account,recipientName:''}),id);
      return M.replyNote(next,M.findTask(next,id).accountStatus==='verified'?'I’ve filled in the verified bank details. Review the amount before sending.':'I’ve filled in the bank details. Verify the recipient before sending.',id);
    }
    const next=M.updateTask(state,id,{recipientName:name,contactPhone:row.number,accountNumber:'',bank:''});
    return M.replyNote(next,'I’ve selected '+name+'. What bank and account number should I use for the transfer?',id);
  });
}
function productStudioSheet(active){
  const pending=active.pendingExport?'<section class="order-card studio-format"><div><strong>Finish saved export</strong><small>'+studioFormats[active.pendingExport.format].label+'</small></div>'+
    Button('Resume','studio-resume','primary','',active.busy)+'</section>':'';
  const options=Object.entries(studioFormats).map(([id,format])=>'<div class="order-card studio-format"><div><strong>'+format.label+'</strong><small>'+format.cost+' '+(format.cost===1?'credit':'credits')+'</small></div>'+
    Button('Create','studio-generate:'+id,'quiet',id==='flyer'?'Image':'Play',active.busy||Boolean(active.pendingExport)||active.balance===null||active.balance<format.cost)+'</div>').join('');
  const result=active.url?'<section class="order-card studio-result"><h3>'+studioFormats[active.format].label+'</h3>'+
    (active.format==='flyer'?'<img src="'+esc(active.url)+'" alt="Your product flyer">':'<video src="'+esc(active.url)+'" controls playsinline></video>')+
    '<div class="period-choices"><a class="button quiet" href="'+esc(active.url)+'" download="'+esc(active.file.name)+'">Download</a>'+Button('Share','studio-share','primary','Share2')+'</div></section>':'';
  return {title:'UGC Studio',body:'<div class="studio-intro"><strong>'+esc(active.offer.title)+'</strong><p>'+
    (active.balance===null?'Checking credits…':active.balance+' '+(active.balance===1?'credit':'credits')+' available')+
    '</p></div><label class="form-field">Headline<input data-product-studio-headline maxlength="70" value="'+esc(active.headline)+'"></label>'+
    pending+options+result+'<p class="small muted" data-product-studio-status role="status">'+esc(active.status||'')+'</p>',actions:Button('Done','close','quiet')};
}
async function studioCredit(body){
  const response=await fetch('./api/smart-earn',{signal:AbortSignal.timeout(12000),...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
  const result=await response.json();
  if(!response.ok)throw Error(result.error||'Credits are unavailable. Try again.');
  return result;
}
const studioExportPrefix=active=>'studio-export:'+encodeURIComponent(accountEnrollmentKey())+':'+active.role+':'+active.offer.id+':';
function displayStudioExport(active,asset){
  if(active.url)URL.revokeObjectURL(active.url);
  const {format,blob}=asset;
  const extension=format==='flyer'?'png':blob.type.startsWith('video/mp4')?'mp4':'webm';
  active.file=new File([blob],'aksistant-'+format+'.'+extension,{type:blob.type});
  active.url=URL.createObjectURL(active.file);active.format=format;
}
async function restoreStudioSheet(active){
  const [balance,files]=await Promise.allSettled([studioCredit(),readDigitalFiles(active.exportPrefix)]);
  if(sheet!==active)return;
  if(balance.status==='fulfilled')active.balance=balance.value.credits;
  else active.status='Could not load credits. Close Studio and try again.';
  if(files.status==='fulfilled'){
    const records=files.value.filter(asset=>asset?.blob instanceof Blob&&Object.hasOwn(studioFormats,asset.format)).sort((a,b)=>b.created-a.created);
    const latest=records.find(asset=>asset.ready);
    if(latest)displayStudioExport(active,latest);
    active.pendingExport=records.find(asset=>!asset.ready);
    if(active.pendingExport)active.status='Your file is saved. Resume to finish updating credits.';
  }
  renderOverlay({animate:false});
}
async function exportStudioProduct(active,format,target){
  const preset=studioFormats[format],headline=active.headline.trim()||active.offer.title;
  const previous=active.pendingExport;
  if(active.busy||(!previous&&(active.balance===null||active.balance<preset.cost)))return;
  if(previous&&previous.format!==format)return;
  active.busy=true;
  const pending=previous||{format,headline,id:crypto.randomUUID(),created:Date.now(),ready:false};
  const fileKey=active.exportPrefix+pending.id;
  const panel=target.closest('.sheet');
  const status=panel?.querySelector('[data-product-studio-status]');
  const options=panel?.querySelectorAll('[data-action^="studio-generate:"], [data-action="studio-resume"]');
  for(const option of options||[])option.disabled=true;
  if(status)status.textContent=previous?'Resuming your saved export…':format==='flyer'?'Creating your flyer…':'Creating your video…';
  try{
    await withActionProgress(target,previous?'Finishing…':'Creating…',async()=>{
      if(!pending.blob){
        const brandResponse=await fetch('./api/shop-brand');
        if(!brandResponse.ok)throw Error('Could not load your branding. Try again.');
        const brand=await brandResponse.json();
        pending.blob=await (format==='flyer'?productFlyer(active.offer,headline,brand):productVideo(active.offer,headline,brand,preset.duration));
        await saveDigitalFile(fileKey,pending);
      }
      active.pendingExport=pending;
      if(sheet!==active)return;
      active.charging=true;
      if(status)status.textContent='Saving your export and updating credits…';
      const response=await studioCredit({action:'studio-export',role:active.role,product:active.offer.id,format,exportId:pending.id});
      active.balance=response.credits;
      await saveDigitalFile(fileKey,{...pending,ready:true});
      displayStudioExport(active,pending);
      const records=await readDigitalFiles(active.exportPrefix).catch(()=>[]);
      active.pendingExport=records.filter(asset=>!asset.ready&&asset.id!==pending.id).sort((a,b)=>b.created-a.created)[0];
      active.status='Ready to share or download.';
      void Promise.allSettled(records.filter(asset=>asset.ready&&asset.created<pending.created).map(asset=>removeDigitalFile(active.exportPrefix+asset.id)));
      void earn.refreshSmartAccess();
    });
  }catch(error){active.status=error.message||'Could not create this export.';}
  finally{
    active.busy=false;active.charging=false;
    if(sheet===active)renderOverlay({animate:false});
    else if(active.url)URL.revokeObjectURL(active.url);
  }
}
async function shareStudioExport(active,target){
  const text='Take a look at '+active.offer.title+'.';
  const files=[active.file];
  if(!navigator.canShare?.({files})||!navigator.share){
    showActionNotice('Download the file to share it from this device.');return;
  }
  try{
    await withActionProgress(target,'Sharing…',()=>navigator.share({title:active.offer.title,text,files}));
    showActionNotice('Creative shared.');
  }catch(error){
    showActionNotice(error.name==='AbortError'?'Sharing cancelled.':'Could not share. Download the file instead.',{error:error.name!=='AbortError'});
  }
}
async function awardDemoActivity(task){
  if(scenarioMode||task?.status!=='paid'||!task.reference)return;
  const kind={airtime:'mobile',data:'mobile',voice:'mobile',electricity:'bills',send:'transfer'}[task.kind];
  if(!kind)return;
  try{
    const result=await studioCredit({action:'demo-activity-credit',kind,reference:task.reference});
    await earn.refreshSmartAccess();
    if(result.awarded)showActionNotice('You earned 1 Aksistant credit.');
  }catch{}
}
function overlayData(){
 if(sheet?.kind?.startsWith('payout-')){const payoutSheet=payouts.sheetView(sheet);if(payoutSheet)return payoutSheet;}
 if(sheet?.kind==='product-studio')return productStudioSheet(sheet);

 if(sheet?.kind==='chat-smart-products'){
   const items=chatProductList('shop').filter(item=>hasProfitSharing(item)&&!item.paused);
   return {title:'Choose a Smart Earn product',body:items.length?items.map(item=>
     '<button type="button" class="buyer-order-row chat-product-row" data-action="chat-product-preview:shop:'+esc(item.id)+'">'+offerArt(item,36)+'<span><strong>'+esc(item.title)+'</strong></span>'+Icon('ChevronRight')+'</button>').join(''):
     '<p>Add a product with profit sharing to My Shop to start a campaign.</p>',
     actions:Button('Back to chat','close','quiet')+(!items.length?Button('Browse catalogue','chat-shop-nav:profit','primary'):'')};
 }
 if(sheet?.kind==='selling-states'){
   const buying=sheet.use==='buy',chosen=savedStates(sheet.use)||[];
   return {title:buying?'Where should it be delivered?':'Where do your customers live?',body:'<form id="selling-states-form" class="area-checklist"><p class="selling-states-note">'+(buying?'Chat will show shops that deliver there.':'Chat will show products that can be delivered there.')+' Leave them all empty for all of Nigeria.</p><label class="selection-search">'+Icon('Search')+'<input type="search" data-checklist-search placeholder="Search states" aria-label="Search states"></label><div class="selection-list area-list">'+
     deliveryStates.map(name=>'<label class="selection-option"><input type="checkbox" name="state" value="'+esc(name)+'"'+(chosen.includes(name)?' checked':'')+'><span>'+esc(name)+'</span><span class="choice-control" aria-hidden="true">'+Icon('CircleCheck')+'</span></label>').join('')+
     '</div><p class="selection-empty" hidden>No states match your search.</p></form>',
     actions:Button('Cancel','close','quiet')+'<button type="submit" class="button primary" form="selling-states-form">Save</button>'};
 }
 if(sheet?.kind==='chat-shortcuts')return chatShortcutSheet(sheet.role,sheet.hasShop,sheet.selection,{Icon,Button});
 if(sheet?.kind==='chat-sample-product-action'){
   const {item,mode}=sheet;
   const add=mode==='add';
   return {title:add?'Set your shop price':'Review Smart Earn offer',
     body:'<p>'+esc(item.title)+'</p><form id="chat-sample-product-form">'+(add?
     '<label class="form-field">Shop price (₦)<input name="price" inputmode="decimal" value="'+minShopPrice(item)/100+'" required></label>':
     '<p>Review the shared profit of ₦'+M.money(item.smartEarn.marginKobo)+' per unit and the seven day campaign duration.</p><label><input type="checkbox" required> I accept the sample campaign terms</label>')+
     '<p role="alert" data-sample-product-error></p></form>',
     actions:Button('Cancel','close','quiet')+'<button type="submit" class="button primary" form="chat-sample-product-form">'+(add?'Add to My Shop':'Accept offer')+'</button>'};
 }
 if(sheet?.kind==='chat-product-preview'){
   const {item,destination}=sheet;
   const added=destination==='shop'||sampleShopPrices.has(item.id)||(!scenarioMode&&earn.savedShopOffers().some(offer=>offer.id===item.id));
   const actions=(destination!=='inventory'&&!added?Button('Add to My Shop','chat-product-start:add','primary'):'')+
     (['shop','profit'].includes(destination)&&hasProfitSharing(item)?Button('Smart Earn','chat-product-start:smart',added?'primary':'neutral'):'');
   return {title:item.title,body:'<div class="chat-product-preview-art">'+offerArt(item,180)+'</div><dl>'+(destination==='search'?Fact('Vendor price','₦'+M.money(item.priceKobo))+Fact('Sell from','₦'+M.money(minShopPrice(item))):Fact('Price','₦'+M.money(item.priceKobo)))+
     (item.category?Fact('Category',item.category):'')+Fact('Stock',Number.isFinite(item.stock)?String(item.stock):'—')+(hasProfitSharing(item)?Fact('Profit sharing','Available'):'')+'</dl>'+
     (!scenarioMode&&added&&destination!=='inventory'?'<section class="order-card studio-entry"><h3>UGC Studio</h3><p>Create a flyer or video with your branding.</p>'+Button('Open UGC Studio','product-studio:reseller:'+item.id,'quiet','Sparkles')+'</section>':'') ,
     actions:sheetFooterActions((sheet.fromSmartPicker?Button('Back','chat-smart-products','quiet'):Button('Back to chat','close','quiet'))+actions)};
 }
 if(sheet?.kind==='chat-sample-order'){
   const order=sheet.order;
   const orderActions=scenarioId==='O05'?'<div class="period-choices">'+
     (!order.digital&&order.status==='Delivered'?Button('Request a return','sample-order-action:return','quiet'):'')+
     Button('Get help','sample-order-action:support','quiet')+
     (order.digital?Button('Download sample file','sample-order-download','neutral'):'')+'</div>':'';
   return {title:'Order #'+esc(order.id),body:'<p>'+esc(order.status)+'</p>'+order.items.map(item=>Fact(item.title,String(item.quantity))).join('')+orderActions,actions:Button('Back to chat','close','quiet')};
 }
 if(sheet?.kind==='chat-sample-order-form'){
   const returning=sheet.mode==='return';
   return {title:returning?'Request a return':'Get help with this order',body:'<p>Order #'+esc(sheet.order.id)+'</p><form id="sample-buyer-order-form"><label class="form-field">'+
     (returning?'Reason for return':'Describe the issue')+'<textarea name="description" rows="3" maxlength="500" required></textarea></label></form>',
     actions:Button('Cancel','sample-order-form-back','quiet')+'<button class="button primary" type="submit" form="sample-buyer-order-form">'+(returning?'Send sample return':'Create sample ticket')+'</button>'};
 }
 if(sheet?.kind==='chat-order-receipt')return {title:'Order details',body:buyerOrderDetails(sheet.receipt,Icon),actions:''};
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
   const knownAddress=typeof profile.residentialAddress==='string'?profile.residentialAddress.trim():'';
   const documents=evidenceDocumentTypes(item);
   if(sheet.directorChallenge)return {title:'Verify director phone',body:verificationCodeBody(sheet.directorChallenge,sheet.director.directorPhone.slice(0,4)+'••••'+sheet.director.directorPhone.slice(-3),{split:true}),actions:verificationSubmit('Verify and save')};
   return {title:esc(item),body:'<p>'+esc(evidenceGuidance(item))+'</p><p class="small muted">Design sandbox: use sample details and files.</p><form id="verification-evidence-form">'+
     (fields.documentType?inlinePicker('verification-document-type','documentType',fields.address?'Proof of address':'Document type','Choose a document',documents,draft?.documentType):'')+
     (fields.address?(knownAddress?'<p><strong>Residential address on file</strong><br>'+esc(knownAddress)+'</p>':'<div class="form-field"><label for="verification-evidence-note">Residential address</label><textarea class="text-input evidence-address" id="verification-evidence-note" name="details" rows="3" maxlength="300" required>'+esc(draft?.details||'')+'</textarea></div>'):'')+
     (fields.source?inlinePicker('evidence-source','source','Source of funds','Choose a source',fundingSources,draft?.source)+'<div class="form-field" id="evidence-other" '+(draft?.source==='Other'?'':'hidden')+'><label for="evidence-other-input">Describe the source</label><input id="evidence-other-input" name="details" maxlength="120" value="'+esc(draft?.details||'')+'"></div>':'')+
     (fields.director?inlinePicker('director-role','directorRole','Who is the director?','Choose an option',['Me','Someone else'],draft?.directorRole)+[['directorName','Director name','text'],['directorEmail','Email address','email'],['directorPhone','Phone number','tel']].map(([key,label,type])=>'<div class="form-field"><label for="'+key+'">'+label+'</label><input id="'+key+'" name="'+key+'" type="'+type+'" maxlength="120" required value="'+esc(draft?.[key]||'')+'"></div>').join(''):'')+
     (fields.file?'<label class="seller-digital-file evidence-upload" for="verification-evidence-file"><span class="profile-row-icon">'+Icon('FileText')+'</span><div><strong id="evidence-file-name">'+esc(draft?.file?.name||draft?.documentType||'Supporting document')+'</strong><small>PDF, JPG or PNG, up to 10 MB</small></div><span class="seller-photo-picker"><input id="verification-evidence-file" name="document" type="file" accept="application/pdf,image/jpeg,image/png" aria-label="Choose supporting document" '+(fields.address&&!draft?.documentType?'disabled':'')+'><span>Choose file</span></span></label>':'')+
     '<p class="field-error" role="alert"></p></form>',actions:'<button type="submit" form="verification-evidence-form" class="button primary">Save evidence</button>'};
 }
 if(sheet?.kind==='earn-credits'){
   const balance=earn.creditBalance();
   return {title:'Aksistant credits',body:'<div class="credit-explainer">'+panelArt('Coins',Icon)+'<strong>'+(balance===null?'Checking your balance…':balance+' '+(balance===1?'credit':'credits')+' available')+'</strong><p>Use credits to make product creatives in Studio, or to lower your selling fee by one percentage point per credit: Smart Earn from 15% to 10%, vendor listings from 5% to 3%. Welcome credits are for Studio only.</p></div><h3>How to earn credits</h3><div class="credit-earn-row">'+Icon('Coins')+'<div><strong>'+(devMode?'Add a product':'Use Aksistant')+'</strong><p>'+(devMode?'Earn one credit a day when you add a product to your shop.':'Earn one credit per day for each qualifying activity: mobile top up, bill payment, transfer or adding a product.')+'</p></div></div><div class="credit-earn-row">'+Icon('Gift')+'<div><strong>Claim your daily credit</strong><p>Keep tapping your name on Home to unlock one credit a day. Unlocked credits wait '+R.REWARD_KEEP_DAYS+' days.</p></div></div><div class="credit-earn-row">'+Icon('Sparkles')+'<div><strong>Join Aksistant</strong><p>Get 50 welcome credits when you first set up your account.</p></div></div>'+(sheet.error?'<p role="alert">Credits are unavailable right now. Reopen this sheet to try again.</p>':''),actions:Button('See this week','reward-open','quiet')+Button('Done','close','primary')};
 }

 if(sheet?.kind==='earn-complete'){
  const vendorRole=access.role==='vendor';
  const title=vendorRole?'You are now a vendor':'You are now a reseller';
  const detail='Your shop is open. Verification is only needed before you get paid.';
  // Keep the backdrop visible while requiring a next step.
  const rendered=completion(title,detail,
    (vendorRole?Button('Add a listing','earn-complete-listing','primary'):Button('Browse catalogue','earn-complete-catalogue','primary'))+Button('Open shop','earn-complete-shop','quiet'));
  return {...rendered,noClose:true};
 }
 if(sheet?.kind==='verification-checking')return {inlineTitle:true,body:'<div class="credit-explainer" role="status"><h2 id="sheet-title">Checking your verification</h2>'+panelArt('ShieldCheck',Icon)+'<p>We’re reviewing the details and documents you submitted. You’ll see which checks passed and whether anything needs attention.</p><progress aria-label="Verification in progress"></progress></div>',actions:''};
 if(sheet?.kind==='verification-result'&&sheet.id==='approved')return completion('Business verified','Your sample business checks are complete.',Button('Close','close','quiet')+(earnProfileReturn?Button('Next verification','verification-agreement','primary'):''));
 if(sheet?.kind==='verification-result'){
   const pending=sheet.id==='pending';
   return confirmationSheet({title:pending?'Review pending':'Verification needs attention',icon:pending?'Clock':'CircleAlert',message:pending?'Your sample application is ready for review.':sheet.reason||'The check could not finish. Close this message and try again.',actions:Button('Close','close','primary')},Icon);
 }
 if(sheet?.kind==='dev-unavailable')return {title:'Not available in Dev yet',body:emptyState({icon:'Clock',title:'Not connected yet',detail:unavailableNotices[sheet.id]},{Icon}),actions:Button('Close','close','primary')};
 if(sheet?.kind==='preview-email-complete')return completion('Email verified','You can now use your email address to sign in.',Button('Done','close','primary'));
 if(sheet?.kind==='profile-verify'&&sheet.phase==='complete')return completion('Verification complete','Your '+(devMode?'':'preview ')+'account is now Tier '+profile.tier+'.',Button('Close','close','quiet')+(!tierReady()||view==='shop'?Button('Next verification','verification-next','primary'):''));

 if(sheet?.kind==='earn-campaign-manage')return earn.campaignSheet(sheet.id,sheet.command);
 if(sheet?.kind==='preview-email'){
   const email=sheet.email||previewAccount?.email||'';
   const maskedEmail=maskEmail(email);
   return sheet.challenge?{title:'Verify your email',body:verificationCodeBody(sheet.challenge,maskedEmail,{split:true}),actions:verificationSubmit('Verify email')}:
     {title:email?'Verify your email':'Add your email',body:email?'<p>Confirm <strong>'+esc(maskedEmail)+'</strong> to use it to sign in.</p>':'<div class="entry-field"><label for="preview-email-address">Email address</label><input id="preview-email-address" type="email" autocomplete="email" maxlength="120"><p class="entry-error" role="alert" id="preview-email-error"></p></div>',actions:Button('Send verification code','preview-email-send','primary')};
 }
 if(sheet?.kind==='smart-earn-intro')return {inlineTitle:true,
   body:'<div class="offer-copy smart-earn-intro"><div class="offer-hero" aria-hidden="true"><span class="offer-hero-ring">'+Icon('TrendingUp')+'</span><span class="offer-hero-chip offer-hero-chip-a">'+Icon('ShoppingBag')+'</span><span class="offer-hero-chip offer-hero-chip-b">'+Icon('Coins')+'</span></div><h2 id="sheet-title">What is Smart Earn?</h2><p>Some vendors share their profit to get their products sold faster. Smart Earn lets you promote one of those products and earn part of that profit on every sale.</p></div>'+
    '<ol class="smart-earn-steps">'+[
     ['Pick a product','Choose one in your shop with a Profit sharing label.'],
     ['Run a seven day campaign','Buyers see the campaign price in your shop and on your link.'],
     ['Earn on every sale','You get your share of the vendor’s profit. Aksistant keeps 15% of your share. Credits can lower it to 10%.']
    ].map(([title,detail],index)=>'<li><span>'+(index+1)+'</span><div><strong>'+title+'</strong><small>'+detail+'</small></div></li>').join('')+'</ol>'+
    '<p class="small muted">You’ll see the exact price, profit and your share for each product before you start.</p>',
   actions:Button('Not now','close','quiet')+Button('Continue','smart-earn-intro-continue','primary')};
 if(sheet?.kind==='signup-username')return {inlineTitle:true,
   body:welcomePanel('Welcome to Aksistant!','What should we call you? Pick a name that feels like you. If you sell, it can be your business name too.',
     icon3d('badge-at'),
     {Icon,rows:[]})+'<form id="signup-username-form"><label for="signup-username">Username or business name</label><input id="signup-username" name="username" autocomplete="username" autocapitalize="none" maxlength="24" aria-describedby="signup-username-hint signup-username-error" placeholder="e.g. tunde or AdasKitchen"><small id="signup-username-hint" class="muted">2 to 24 letters, numbers, dots or underscores. No spaces.</small><p id="signup-username-error" class="field-error" role="alert"></p></form>',
   actions:Button('Skip for now','signup-username-skip','quiet')+'<button type="submit" form="signup-username-form" class="button primary">Save username</button>'};
 if(sheet?.kind==='welcome-tour')return tourView(sheet.step,sheet.reward,{Icon,Button},sheet.mic,previewAccount?{walletActivated:previewAccount.walletActivated,pinSet:hasPreviewPin(),tierLabel:P.tierLabel(profile.tier)}:{});
 if(sheet?.kind==='vendor-new-exit')return confirmationSheet({title:'Save this draft?',icon:'FileText',message:'Save your progress to finish this listing later.',actions:Button('Exit without saving','vendor-drop-draft','quiet')+Button('Save draft','vendor-keep-draft','primary')},Icon);
 if(sheet?.kind==='vendor-replace-draft')return confirmationSheet({title:'Replace unfinished draft?',icon:'FileText',message:'Starting a new listing will replace the current unfinished draft.',actions:Button('Keep draft','close','quiet')+Button('Start new listing','vendor-start-new:'+sheet.id,'primary')},Icon);;
 if(sheet?.kind==='vendor-listing-kind')return {title:'Add a listing',
   body:'<div class="selection-list">'+[
    ['physical','Physical product','Set stock and delivery for an item you ship.','ShoppingBag'],
    ['digital','Digital product','Attach a PDF or ZIP for an ebook, guide or template.','FileText']
   ].map(([id,label,detail,icon])=>`<button type="button" class="option-row" data-action="vendor-select-listing-kind:${id}">
      <span class="profile-row-icon">${Icon(icon)}</span><span><strong>${label}</strong><small>${detail}</small></span>${Icon('ChevronRight')}
    </button>`).join('')+`<button type="button" class="option-row" data-action="vendor-connections">
      <span class="profile-row-icon">${Icon('ShoppingBag')}</span><span><strong>${devMode?'Import from a CSV file':'Connect your store or import CSV'}</strong><small>${devMode?'Add several products at once from a spreadsheet.':'Add inventory from Shopify, Bumpa or a CSV file.'}</small></span>${Icon('ChevronRight')}
    </button>`+((vendor.unfinishedListing||hasListingChanges(vendor)&&!vendor.listingId)?Button('Resume unfinished draft','vendor-resume-draft','quiet'):'')+'</div>'};
 if(sheet?.kind==='vendor-fee-credits'){
   const max=FEE_RATES.vendorPercent-FEE_RATES.vendorFloorPercent,n=sheet.credits||1;
   return {title:'Lower this listing’s fee',body:'<p>Each credit takes one point off Aksistant’s '+FEE_RATES.vendorPercent+'% fee on this listing for 7 days. Welcome credits are for Studio and can’t be used here.</p><div class="form-field"><label for="vendor-fee-credits">Credits to use</label><select id="vendor-fee-credits">'+Array.from({length:max},(_,i)=>'<option value="'+(i+1)+'"'+(i+1===n?' selected':'')+'>'+(i+1)+' '+(i?'credits':'credit')+' · fee '+(FEE_RATES.vendorPercent-i-1)+'%</option>').join('')+'</select></div><p class="field-error" role="alert">'+esc(sheet.error||'')+'</p>',
     actions:Button('Cancel','close','quiet')+Button(sheet.busy?'Applying…':'Use credits','vendor-fee-credits-apply','primary','',Boolean(sheet.busy))};
 }
 if(sheet?.kind==='vendor-publication'){
   const listing=vendor.listings.find(item=>item.id===sheet.id);
   const withdraw=sheet.command==='withdraw';
   // Not verified yet: say why publishing is unavailable and offer the check, instead of an error after tapping Publish.
   if(!withdraw&&publishNeedsVerification())return confirmationSheet({title:'Verify your identity to publish',icon:'ShieldCheck',
     message:'Your identity check isn’t done yet, so this listing can’t go to the Catalogue. It takes your BVN and a selfie. Your listing stays saved as a draft.',
     status:needsListingDelivery(listing)?'<p class="small muted" role="note"><strong>Tip:</strong> this listing also needs a delivery location and fee before it can be published. You can add them in Delivery settings while you verify.</p>':'',actions:Button('Not now','close','quiet')+Button('Start verification','account-setup:wallet','primary','ShieldCheck')},Icon);
   const digital=listing?.kind==='digital';
   const blocked=!withdraw&&needsListingDelivery(listing);
   return confirmationSheet({title:withdraw?(listing?.publication?'Unpublish this listing?':'Take this listing back?'):listing?.publication?'Publish listing update?':listingChecks.on?'Send for review?':'Publish to Catalogue?',icon:'ShoppingBag',
     message:withdraw&&!listing?.publication?'It leaves the review queue and stays in your inventory as a draft.':!withdraw&&listingChecks.on?(listing?.publication?'Price, stock and delivery changes go live now. A new title, photo, category or description is checked first, and the current version stays up until then.':'We check each new listing before it goes live. We’ll let you know here when it’s approved, or if something needs to change.'):withdraw?'The listing will be removed from Catalogue and any active Smart Earn campaigns will close. Existing orders stay available.':digital?'Resellers will see this listing, its licence and its support email in Catalogue. Buyers can download the file after demo payment.':'Resellers will see this listing, its available stock and its delivery terms in Catalogue.',
     status:(blocked?'<p class="field-error" role="status">Set a delivery location and fee before publishing this listing.</p>':'')+'<p class="field-error" data-publication-status role="status"></p>',
     actions:(blocked?Button('Set up delivery','vendor-publication-delivery','quiet','MapPin'):Button('Cancel','close','quiet'))+Button(withdraw?(listing?.publication?'Unpublish':'Take back'):listing?.publication?'Publish update':listingChecks.on?'Send for review':'Publish listing','vendor-publication-confirm','primary','',blocked)},Icon);
 }
 if(sheet?.kind==='vendor-connections')return vendorConnectionsSheet(sheet,{Button,Fact,Icon});
 if(sheet?.kind==='order-link')return orderLinkSheet(sheet,{Icon,Button,IB});
 if(sheet?.kind==='order-account-cancel')return confirmationSheet({title:'Cancel this order?',icon:'CircleAlert',
   message:'The account number closes and the stock goes back on sale. If the customer is about to pay, tell them first.',
   status:'<p class="field-error" data-order-link-error role="alert"></p>',
   actions:Button('Keep order','close','quiet')+Button('Cancel order','customer-order-cancel-confirm','beneficiary-danger')},Icon);
 if(sheet?.kind==='order-link-deactivate')return confirmationSheet({title:'Deactivate order link?',icon:'CircleAlert',
   message:'The buyer will need a new link to pay for this cart. The deactivated link moves to Archived.',
   status:'<p class="field-error" data-link-deactivate-error role="alert"></p>',
   actions:Button('Cancel','close','quiet')+Button('Deactivate link','order-links-deactivate-confirm','primary')},Icon);
 if(sheet?.kind==='vendor-inventory-import'){
   const rows=sheet.rows||[];
   const ready=rows.filter(item=>!item.errors.length),withPhoto=ready.filter(item=>sheet.photos?.has(item.photo)).length;
   const owned=ready.filter(item=>item.existing).length;
   const saving=inventorySaving(sheet);
   const rowNote=item=>item.errors.length?'Row '+item.row+' · '+item.errors.join(' '):
     item.existing?[item.listing.sku,inventoryRowChange(item,sheet.photos)?(item.existing.photo?'Photo will be replaced':'Photo will be added'):'Already in your inventory'].filter(Boolean).join(' · '):
     [item.listing.sku,item.listing.stock+' in stock',item.listing.category==='Other'?item.listing.categoryOther:item.listing.category,sheet.photos?.has(item.photo)?'Photo added':''].filter(Boolean).join(' · ');
   return {title:'Import inventory',
     body:`<ul class="import-points"><li>Up to 100 physical products, priced in naira.</li><li>Match your columns, then choose the rows to import.</li><li>They’re saved as drafts to check before publishing.</li></ul>
       ${filePicker({id:'inventory-csv',label:'Inventory CSV',title:sheet.csv?sheet.filename:'Upload inventory',help:'CSV · Maximum file size 256 KB.',accept:'.csv,text/csv',attrs:'data-inventory-csv'},Icon)}
       ${sheet.csv?filePicker({id:'inventory-photos',label:'Product photos (optional)',title:sheet.photoStatus||'Add product photos',help:'A CSV can’t hold pictures, so add them here. Each photo goes to the product whose SKU (or photo column) matches its file name, for example FD-RICE-50.jpg.',accept:'image/jpeg,image/png,image/webp',attrs:'data-inventory-photos multiple',icon:'Image'},Icon)+(sheet.photos?.size?'<p class="small muted" role="status">'+withPhoto+' of '+ready.length+' products have a photo.</p>':''):''}
       ${owned?'<p class="small muted">'+(owned===1?'1 product is':owned+' products are')+' already in your inventory. Only the photo will change. Price, stock and delivery stay the same.</p>':''}
       <a href="data:text/csv;charset=utf-8,sku%2Ctitle%2Cvariant%2Cprice%2Cstock%2Ccategory%2Cphoto%0A" download="aksistant-inventory.csv">Download CSV template</a>
       <p role="status">${esc(sheet.error||sheet.filename||'')}</p>
       ${sheet.csv?'<fieldset class="form-field"><legend>Match your CSV columns</legend>'+inventoryColumns.map(field=>
         `<label>${field==='sku'?'SKU':field[0].toUpperCase()+field.slice(1)}
         <select data-inventory-column="${field}"><option value="-1">Choose a column</option>${sheet.csv.headers.map((header,index)=>
           `<option value="${index}" ${sheet.mapping[field]===index?'selected':''}>${esc(header)} (column ${index+1})</option>`).join('')}</select></label>`).join('')+'</fieldset>':''}
       ${rows.map(item=>`<label class="option-row"><span><strong>${esc((item.existing||item.listing).title||'Row '+item.row)}</strong>
       <small>${esc(rowNote(item))}</small></span>
       <input type="checkbox" data-inventory-row="${item.row}" ${!inventoryRowChange(item,sheet.photos)?'disabled':sheet.excludedRows?.has(item.row)?'':'checked'}></label>`).join('')}`,
     actions:sheetFooterActions(Button(sheet.returnSheet?'Back':'Cancel','close','quiet')+Button(saving.label,'vendor-inventory-save','primary','',!saving.any))};
 }
 if(sheet?.kind==='vendor-manage-publication'){
   // Listings with no delivery location can't be ticked, so say how many and why, with the way to fix it.
   const blocked=vendor.listings.filter(item=>!listingSent(item)&&needsListingDelivery(item)).length;
   const tickable=vendor.listings.filter(item=>listingSent(item)||!needsListingDelivery(item));
   return {
   title:'Publishing settings',
   body:`<p>Check the listings you want in Catalogue. ${listingChecks.on?'New ones are reviewed before they go live. ':''}Uncheck a listing to take it down. Active Smart Earn campaigns for removed listings will close.</p>
    ${blocked?`<div class="publication-delivery-note" role="note">${Icon('MapPin')}<span><strong>${blocked===1?'1 listing can’t':blocked+' listings can’t'} be published yet</strong><small>Add a delivery location and fee in Delivery settings, then come back to publish ${blocked===1?'it':'them'}.</small></span></div>`:''}
    ${vendor.listings.length>1&&tickable.length?`<div class="publication-select-all">${Button(tickable.every(item=>listingSent(item))?'Unselect all':'Select all','vendor-publication-select-all','quiet')}</div>`:''}
    <div class="selection-list vendor-publication-list">${vendor.listings.map(item=>`<label class="option-row">
      <span><strong>${esc(item.title)}</strong><small>${item.kind==='digital'?'Digital':'Physical'} · ${listingBadges(item).map(([label])=>label).join(' · ')}</small>${!listingSent(item)&&needsListingDelivery(item)?'<span class="badge publication-needs-delivery">Needs delivery</span>':''}</span>
      <input type="checkbox" data-publication-choice="${esc(item.id)}" ${listingSent(item)?'checked':needsListingDelivery(item)?'disabled':''}>
    </label>`).join('')}</div><p class="field-error" data-publication-status role="status"></p>`,
   actions:(blocked?Button('Delivery settings','vendor-publication-delivery','quiet','MapPin'):'')+Button('Apply changes','vendor-publication-apply','primary','',true)};
 }
 if(sheet?.kind==='vendor-discard-edit')return confirmationSheet({title:'Discard listing changes?',icon:'FileText',
   message:'Go back to your inventory and keep the last saved version of this listing.',status:'<p class="field-error" data-discard-edit-error role="alert"></p>',
   actions:Button('Keep editing','close','quiet')+Button('Discard changes','vendor-discard-edit-confirm','primary')},Icon);
 if(sheet?.kind==='vendor-digital-format'){
   const selected=digitalFormats.find(([id,label])=>vendor.listing.variant===label||vendor.listing.variant.toLowerCase()===id)?.[0];
   return {title:'Choose a file format',body:optionRows(digitalFormats,selected,'vendor-set-format',{Icon,key:'format'})};
 }
 if(sheet?.kind==='vendor-remove-confirm'){
   const listing=vendor.listings.find(item=>item.id===sheet.id);
   return confirmationSheet({title:'Remove this listing?',icon:'Trash2',message:(listing?.title||'This product')+' will be removed from your saved inventory.',
     details:['Existing orders stay in your history.'],status:'<p class="field-error" data-remove-listing-error role="status"></p>',
     actions:Button('Cancel','close','quiet')+Button('Remove listing','vendor-remove-confirm:'+sheet.id,'primary')},Icon);
 }
 if(sheet?.kind==='wallet-voice')return {
   title:'Talk to Aksistant',
   body:'<div class="wallet-voice-status"><div class="voice-status"><span class="voice-orb" aria-hidden="true"></span><span><strong role="status"></strong><small></small></span></div></div><p class="voice-disclosure">Speech uses your browser’s voice service. You’ll review any payment before it goes through.</p>',
   actions:Button('Try again','wallet-voice-retry')+Button('Type instead','wallet-voice-type','quiet')
 };
 if(sheet?.kind==='role-picker'){
   return {title:'Switch Earn role',inlineTitle:true,
     body:guidedSheetIntro({title:'Switch Earn role',description:'Choose which role you want to use.',icon:'Users',heading:'',rows:[]},Icon)+
       roleRows('earn-select-role',role=>hasEarnAccess(role)?access.role===role?'Current role':'Ready to switch':'Not set up yet',Icon),
     actions:Button('Cancel','close','quiet')};
 }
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
 if(sheet?.kind==='earn-product-type')return {title:'Product type',body:optionRows([['all','All types'],['physical','Physical'],['digital','Digital']],productKinds[view],'earn-product-kind',{Icon,key:'product-type'})};
 if(sheet?.kind==='customer-location'){
   const locations=[...new Set(customerRecords.flatMap(customer=>customer.locations))].sort();
   return {title:'Location',body:optionRows([['','All locations'],...locations.map(location=>[location,location])],customerFilters.location,'customer-location-select',{Icon,key:'location'})};
 }
 if(sheet?.kind==='order-links-filter')return {title:'Order link status',body:optionRows(orderLinkStatuses(orderLinkTab,orderAccounts.enabled),orderLinkFilter,'order-links-filter-select',{Icon,key:'order-link-status'})};
 if(sheet?.kind==='order-source')return {title:'Order source',body:optionRows(orderChannels,orderFilters.channel,'order-source-select',{Icon,key:'order-source'})};
 if(sheet?.kind==='seller-order-help')return {title:'Get help with this order',body:'<p class="small muted">Aksistant support reviews requests. A refund requires review.</p><form id="seller-order-help-form"><div class="form-field"><label for="seller-help-category">Issue</label><select id="seller-help-category" name="category" required><option value="">Choose an issue</option><option value="delivery">Delivery</option><option value="payment">Payment issue</option><option value="refund">Refund request or status</option><option value="product">Product</option><option value="other">Something else</option></select></div><div class="form-field"><label for="seller-help-description">Describe the issue</label><textarea class="evidence-address" id="seller-help-description" name="description" maxlength="500" required></textarea></div><p class="field-error" role="alert"></p></form>',actions:Button('Back','seller-order-help-back','quiet')+'<button type="submit" form="seller-order-help-form" class="button primary">Create ticket</button>'};
 if(sheet?.kind==='seller-order-help-complete')return completion('Ticket created','Reference '+esc(sheet.id)+'. Your request is ready for support review in this preview.',Button('Done','close','primary'));
 if(['order-track','order-update','order-return-decision'].includes(sheet?.kind))return earn.orderSheet(sheet.kind,sheet.id);
 if(sheet?.kind==='bought-order-track'){
   if(sheet.loading)return {title:'Track order',body:'<p role="status">Checking order status…</p>'};
   const parts=sheet.parts||[];
   const single=parts.length===1?parts[0]:null;
   const status=single?.fulfillment?.status;
   const canReturn=single&&single.returnsEnabled&&!single.returnRequest&&!single.receivedAt&&status!=='cancelled'&&!(status==='delivered'&&Date.now()>=single.returnUntil);
   const received=single?.receivedAt?'<section class="order-card"><h3>Order received</h3><p>You confirmed this order arrived on '+esc(new Date(single.receivedAt).toLocaleString('en-NG',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Lagos'}))+'.</p></section>':
     single?.canConfirm?'<p class="small muted">Has your order arrived? Confirm once you have it. This lets the seller get paid.</p>':'';
   return {title:'Track order',
     body:(sheet.failed?'<p role="alert">Could not refresh order updates. Try again in a moment.</p>':'')+
       parts.map(part=>(parts.length>1?'<h3>'+esc(part.lines.map(line=>line.title).join(', '))+'</h3>':'')+trackingTimeline(part,Icon)).join('')+
       (single?.returnRequest?'<section class="order-card"><h3>'+(single.returnRequest.decision?single.returnRequest.decision.kind==='refund'?'Refund recorded':'Return declined':'Return requested')+'</h3><p>Case reference: '+esc(single.returnRequest.reference||'RET-'+single.id)+'</p></section>':'')+
       received+'<p class="field-error" role="status">'+esc(sheet.error||'')+'</p>',
     actions:(single?.canConfirm&&!single.receivedAt?Button('I’ve received my order','bought-order-received','primary'):'')+
       (canReturn?Button('Request a return','bought-order-return','quiet'):'')+Button('Get help with this order','bought-order-help','quiet')};
 }
 if(sheet?.kind.startsWith('earn'))return earn.view(sheet.kind,sheet.id);
 if(sheet?.kind==='beneficiary-delete'){
   const recipient=sheet.id;
   return confirmationSheet({title:'Delete beneficiary?',icon:'Trash2',message:'Remove '+recipient.name+' from your saved beneficiaries?',
     details:[recipient.account+' · '+recipient.bank,'Your transaction history will stay available.'],
     status:sheet.error?'<p class="field-error" role="alert">'+esc(sheet.error)+'</p>':'',
     actions:Button('Keep','close','quiet')+Button('Delete','beneficiary-delete-confirm','beneficiary-danger')},Icon);
 }

 if(sheet?.kind==='vendor-resell')return {title:sheet.forOrder?'Set your selling price':'Share your shop',
   body:'<p>Your inventory supplies resellers. To '+(sheet.forOrder?'sell to a customer':'share a shop link')+', you sell your products as a reseller, with one markup on everything.</p>'+
    '<div class="form-field"><label for="vendor-resell-percent">Markup on every product (%)</label><input id="vendor-resell-percent" inputmode="numeric" maxlength="3" value="'+esc(sheet.percent)+'" aria-describedby="vendor-resell-help">'+
    '<small id="vendor-resell-help">Starts from '+MIN_MARKUP_PERCENT+'%. Prices round up to the next ₦100.</small></div>'+
    '<div class="resell-preview" data-resell-preview aria-live="polite">'+resellPreview(sheet)+'</div>'+
    (hasEarnAccess('reseller')?'':'<label class="resell-consent"><input type="checkbox" id="vendor-resell-consent"><span>I accept the reseller agreement</span></label>')+
    '<p class="field-error" data-resell-error role="alert">'+esc(sheet.error)+'</p>',
   actions:(sheet.forOrder?Button('Continue','vendor-resell-confirm','primary'):Button('Create shop link','vendor-resell-confirm','primary','Share2'))};
 if(sheet?.kind==='chat-more')return {title:'Conversation options',body:Button('All conversations','history','quiet','MessageCircle')+Button('Profile & settings','profile','quiet','User'),actions:''};
  if(sheet?.kind==='reward')return rewardSheet({wallet:state,reminders:rewardReminders,...rewardRecord(),balance:earn.creditBalance(),claimed:sheet.claimed,busy:rewardClaiming,error:sheet.error,reminderError:sheet.reminderError},{Icon,Button});

 if(sheet?.kind==='wallet-bank')return {title:'Choose bank',body:'<label class="selection-search">'+Icon('Search')+'<input id="option-search" type="search" aria-label="Search banks" placeholder="Search banks"></label>'+optionRows(M.BANKS.map(b=>[b,b]),serviceDraft.bank,'wallet-bank-select',{Icon})+'<p class="selection-empty muted small" hidden>No matching banks.</p>',actions:''};

 if(sheet?.kind==='recipients'){const rows=recipientOptions(state.transactions,sheet.key,sheet.source),phone=sheet.key==='phone';return {title:phone?'Choose recipient':sheet.key==='meter'?'Recent meters':'Recent accounts',body:(phone?pillTabs([['contacts','Contacts'],['recent','Recent']],sheet.source,'recipient-tab','Recipient source','recipient-tabs'):'')+'<label class="selection-search">'+Icon('Search')+'<input id="recipient-search" type="search" aria-label="Search recipients" placeholder="Search name or number"></label><div class="recipient-list">'+rows.map((r,i)=>'<button class="recipient-list-row" data-action="recipient-pick:'+i+'"><span class="recipient-avatar">'+Icon(phone?'User':sheet.key==='meter'?'Zap':'Landmark')+'</span><span><strong>'+esc(r.name)+'</strong><small>'+esc(r.number)+(r.provider?' · '+esc(r.provider):'')+'</small></span>'+Icon('ChevronRight')+'</button>').join('')+'</div><p class="recipient-search-empty small muted" '+(rows.length?'hidden':'')+'>No '+(sheet.source==='contacts'?'matching contacts':'recent recipients')+'. You can type the number directly.</p>'+(sheet.source==='contacts'?'<p class="small muted">Demo contacts. Your phone address book is not accessed.</p>':''),actions:''};}

 if(sheet?.kind==='document-share'){const receipt=sheet.documentKind==='receipt',ready=!!sheet.pdf&&(!receipt||!!sheet.png);return {title:sheet.format?'Download receipt':'Share',body:sheet.format?'<p>Choose your receipt format.</p><div class="share-format-options">'+Button('PDF','document-download:pdf','quiet','ReceiptText',!sheet.pdf)+Button('PNG','document-download:png','quiet','Image',!sheet.png)+'</div>':'<div class="document-share-preview" aria-label="Document preview">'+sheet.document.svg+'</div><p class="document-share-caption">'+(receipt?'Receipt · Image':sheet.documentKind==='statement'?'Statement of account · PDF':'Account details · PDF')+'</p>'+(!ready&&!sheet.error?'<div class="share-file-loading" role="status">Preparing your files…</div>':'')+(sheet.notice?'<p class="share-feedback" role="status">'+esc(sheet.notice)+'</p>':'')+(sheet.error?'<p class="field-error" role="alert">'+esc(sheet.error)+'</p>':''),actions:sheet.format?Button('Back','document-back','quiet','ArrowLeft'):(receipt?'':Button('Copy','document-copy','quiet','Copy'))+Button('Share','document-apps','primary','Share2',!ready)};}

 if(sheet?.kind==='profile-avatar')return {title:'Your profile picture',body:'<div class="profile-sheet avatar-studio"><div class="avatar-preview"><span class="avatar-preview-ring"><span class="profile-avatar">'+avatarHTML(profile)+'</span></span><div class="avatar-preview-copy"><span class="avatar-kicker">Avatar studio · 10 looks</span><strong>Choose your look</strong><p>Pick a character, surprise yourself, or upload a photo.</p></div></div><div class="avatar-picker" role="group" aria-label="Choose an avatar">'+P.AVATARS.map(a=>'<button class="avatar-choice '+(profile.avatar?.id===a.id?'selected':'')+'" data-action="avatar:'+a.id+'" aria-label="'+a.label+'" aria-pressed="'+(profile.avatar?.id===a.id)+'"><span class="avatar-choice-face" role="img" aria-label="'+a.label+'">'+a.emoji+'</span></button>').join('')+'</div><div class="avatar-actions">'+Button('Surprise me','avatar-shuffle','quiet','RotateCcw')+Button('Upload photo','profile-avatar-upload','quiet','Image')+'</div>'+Button('Use initials','profile-avatar-reset','quiet','User')+'<p data-avatar-status class="avatar-upload-status" role="status" aria-live="polite">'+(typeof profile.avatar==='string'&&profile.avatar?'Your saved profile photo.':'')+'</p></div>',actions:Button('Done','close','neutral')};
 if(sheet?.kind==='profile-details')return {title:'Personal details',body:'<div class="form-field"><label for="profile-name">Username</label><input id="profile-name" autocomplete="username" maxlength="24" aria-invalid="'+!!profileError+'" aria-describedby="profile-name-error" value="'+esc(profileName)+'"></div>'+Fact('Account name',profile.name)+Fact('Account email',P.maskContactEmail(profile.email))+Fact('Mobile number',P.maskContactPhone(profile.phone))+'<p class="small muted">Sample account details. Email and phone changes would require verification.</p>'+'<p class="field-error" id="profile-name-error" role="alert" '+(profileError?'':'hidden')+'>'+profileError+'</p>',actions:Button('Save','profile-save','neutral')};
 if(sheet?.kind==='device-auth'){
   const settings=sheet.preferences||deviceAuthSettings(previewAccount?.phone);
   if(sheet.confirming){
     const cells=Array.from({length:6},(_,i)=>'<input type="password" inputmode="numeric" autocomplete="off" maxlength="1" data-passcode-cell aria-label="Passcode digit '+(i+1)+' of 6">').join('');
     return {title:'Confirm your passcode',body:'<p>Enter your six digit sign-in passcode to save these choices.</p><form id="device-auth-form"><div class="entry-code-cells" role="group" aria-label="Sign-in passcode">'+cells+'</div><p role="alert" class="field-error"></p></form>',actions:Button('Back','device-auth-back','quiet')+'<button type="submit" form="device-auth-form" class="button primary">Confirm</button>'};
   }
   const row=(key,label,detail)=>'<label class="profile-row biometric-row"><input type="checkbox" name="'+key+'" '+(settings[key]?'checked':'')+'><span class="profile-row-copy"><strong>'+label+'</strong><small>'+detail+'</small></span><span class="switch '+(settings[key]?'on':'')+'" aria-hidden="true"></span></label>';
   const description='Choose where to use biometrics to verify or make payments.';
   return {title:'Use biometrics',inlineTitle:sheet.onboarding,body:(sheet.onboarding?welcomePanel('Use biometrics',description,panelArt('ScanFace',Icon),{Icon,rows:[]}):'<p>'+description+'</p>')+'<form id="device-auth-form"><div class="profile-group seller-choices biometric-choices">'+row('signIn','Sign in','Unlock Aksistant on this device.')+row('payments','Approve payments','Confirm a payment using device verification.')+'</div><p role="alert" class="field-error"></p></form>',actions:Button(sheet.onboarding?'Skip for now':'Cancel','close','quiet')+'<button type="submit" form="device-auth-form" class="button primary">'+(sheet.onboarding?'Save choices':'Continue')+'</button>'};
 }
 if(sheet?.kind==='shop-brand'){
   const {brand,id:role}=sheet;
   return {title:'Branding',body:'<p>This would use the same name, color and logo across your storefronts and campaign creatives.</p><form id="shop-brand-form" class="form-field">'+
    '<label>Brand name<input name="name" maxlength="60" required value="'+esc(brand.name)+'"></label>'+
    storefrontColorPicker(brand.color,Icon)+storefrontLogoPicker(brand.logo,Icon)+
    (brand.logo?'<label class="brand-remove-logo"><input type="checkbox" name="removeLogo"><span>Remove existing logo</span></label>':'')+
    '<p role="alert" class="field-error"></p></form>',
    actions:Button('Cancel','close','quiet')+
      '<button type="submit" form="shop-brand-form" class="button primary">Save branding</button>'};
 }
 if(sheet?.kind==='profile-security')return {title:'Security & privacy',body:
   '<h3 class="sheet-section-label">Privacy</h3><div class="profile-group sheet-switches">'+profileSwitch('Hide balance by default','Keep your wallet balance hidden when you reopen Aksistant.','hideBalance',profile.hideBalance)+'</div>'+
   '<div class="profile-info-block"><h3>Sign in and payment approval</h3><p>'+(hasPreviewPin()?'Payment PIN is set.':'You can set a payment PIN before your first payment.')+'</p>'+
   (previewAccount&&!hasPreviewPin()?Button('Set payment PIN','account-setup:pin','quiet','Lock'):'')+
   (previewAccount?.signInMethod==='passcode'?Button('Manage biometrics','device-auth-settings','quiet','ScanFace'):'')+
   '</div>',actions:Button('Lock app','lock-app','quiet','Lock')+Button('Done','close','primary')};
 if(sheet?.kind==='profile-notifications')return {title:'Notifications',body:'<div class="profile-group sheet-switches">'+
   profileSwitch('Payments','Money received, transfers and payment status.','paymentUpdates',profile.paymentUpdates)+
   profileSwitch('Shop orders','New orders, delivery updates and return requests.','orderUpdates',profile.orderUpdates)+
   profileSwitch('Rewards','Reminders when your daily gift is ready.','rewardUpdates',profile.rewardUpdates)+
   '</div><p class="small muted">These preferences apply to updates inside Aksistant on this device.</p>',actions:Button('Done','close','primary')};
 if(sheet?.kind==='profile-support')return {title:'Help & support',body:'<div class="profile-info-block"><h3>Where is my receipt?</h3><p>Open any submitted transaction in Wallet or Transactions to view its receipt and status.</p></div><div class="profile-info-block"><h3>A payment is pending</h3><p>Check its status before trying again. A pending receipt is not a successful payment confirmation.</p></div><div class="profile-info-block"><h3>Need account support?</h3><p>Live customer support is not connected in this demo.</p></div>',actions:''};
 if(sheet?.kind==='terms'){const terms=termsSheet(sheet.id,Icon);return {...terms,actions:sheet.returnTo?Button('Back','terms-back','quiet'):''};}
 if(sheet?.kind==='terms-updated')return termsUpdatedSheet({first:!previewAccount?.agreements?.terms,canWait:Boolean(previewAccount?.agreements?.terms)&&Date.now()<TERMS.effectiveAt},{Icon,Button});
 if(sheet?.kind==='account-delete')return deleteAccountSheet({Icon,Button});
 if(sheet?.kind==='legal-agreement'){const vendorRole=sheet.id==='vendor',on=acceptedOn(access,sheet.id);
  return {title:vendorRole?'Vendor agreement':'Reseller agreement',subtitle:on?'Accepted '+on:'Not accepted',body:'<article class="earn-terms"><ol class="earn-agreement">'+agreementFor(vendorRole).map(item=>'<li>'+item+'</li>').join('')+'</ol></article>'};}
 if(sheet?.kind==='profile-about')return {title:'About Aksistant',body:'<h2>Everyday payments and selling</h2><p>Pay bills, send money and earn by sharing products from your shop.</p>'+Fact('Market','Nigeria')+Fact('Currency','Nigerian naira (₦)')+'<p class="small muted">'+(devMode?'Test build. Payments run only through provider test systems; no real money moves.':'Accounts, verification and payments are simulated.')+'</p>',actions:scenarioMode?'':Button('Take a tour','tour-replay','quiet')};
 if(sheet?.kind==='service'){const service=P.SERVICES.find(s=>s.id===sheet.id);return {title:service?.title||'Explore',body:'<span class="badge">Service preview</span><h2>'+service.title+'</h2><p>'+service.description+'</p><h3>What you would review</h3><ul class="service-details">'+service.details.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul><p class="small muted">This service is not connected in the demo.</p>',actions:''};}

 if(sheet?.kind==='tx-help')return {title:'About transaction',body:'<p class="sheet-lead">This list shows every payment your '+(devMode?'':'demo ')+'account has attempted, newest first.</p><ul class="activity-help-list"><li><strong>Transactions</strong> shows everything you sent or paid.</li><li><strong>Bills</strong> narrows the list to airtime, data, voice and electricity.</li><li><strong>Requests</strong> is where money you ask for will appear.</li></ul><p class="small muted">Search by name, number or reference. The filter button adds dates, types, status and amount. Pending and failed attempts stay here without debiting your balance.</p>',actions:Button('Got it','close')};
 if(sheet?.kind==='tx-filters')return {title:'Filter transactions',body:filtersBody(txDraft),actions:Button('Clear','tx-draft-reset','quiet')+Button('Apply','tx-apply','neutral')};
 if(sheet?.kind==='tx-sort')return {title:'Sort transactions',body:H.SORTS.map(([id,label])=>Button(label,'tx-order:'+id,'quiet',txFilters.sort===id?'CircleCheck':'')).join(''),actions:''};const t=sheet?.id?M.findTask(state,sheet.id):null;
 if(['account','add-money'].includes(sheet?.kind)){
   const needsWallet=needsWalletActivation();
   const needsPin=previewAccount&&!hasPreviewPin();
   return {title:sheet.kind==='add-money'?'Fund wallet':'Wallet details',
     body:needsWallet?fundActivationPanel():fundAccountCard(scenarioMode,{inline:false})+(sheet.fundingError?'<p class="field-error" role="alert">'+esc(sheet.fundingError)+'</p>':'')+(devMode?(moneySummary?.funding?'<p class="fund-account-note">Test account. Money sent to it in the provider’s test mode shows here once it’s confirmed.</p>':''):'<p class="fund-account-note">Sample details for the preview. Don’t send real money.</p>'),
     actions:(needsPin?Button('Set payment PIN','account-setup:pin','quiet'):'')+
       (needsWallet?Button('Start verification','account-setup:wallet','primary','ShieldCheck'):'')+
       (!needsWallet&&fundingDetails(scenarioMode)&&(!devMode||connected.has('funding'))?Button('Share details','share-account','primary','Share2'):'')+
       (!needsWallet&&devMode&&connected.has('funding')&&!moneySummary?.funding?Button('Get account number','dev-funding-account','primary'):'')};
 }

 if(sheet?.kind==='pin-setup'&&t){
   const ready=sheet.pin?.length===4&&sheet.pin===sheet.confirm;
   return {title:'Set a payment PIN',body:`<div class="payment-pin">
      <div class="payment-pin-summary">
        <span>${esc([label(t), t.kind==='send'?t.bank:t.provider].filter(Boolean).join(' · '))}</span>
        <strong>${amount(t)}</strong>
      </div>
      <p>Choose four digits to approve payments. It is separate from your sign in passcode.</p>
      <form id="pin-setup-form" class="entry-form" novalidate>${digitField(Icon,'sheet-pin','Payment PIN','off',4,sheet.pin||'')+digitField(Icon,'sheet-confirm-pin','Confirm PIN','off',4,sheet.confirm||'')}<p class="entry-error" data-pin-feedback role="alert">${esc(sheet.pinMessage||'')}</p></form></div>`,
      actions:Button('Cancel payment','close','quiet')+Button('Set payment PIN','pin-setup-save','primary',undefined,!ready)};
 }
 if(sheet?.kind==='auth'&&t){
   if(!scenarioMode&&!hasPreviewPin())return {title:'Payment PIN needed',body:'<p>Set a four digit payment PIN before approving this payment.</p>',actions:Button('Cancel','close','quiet')+Button('Set payment PIN','pin-setup-open:'+t.id,'primary')};
   if(sheet.step==='checking')return {title:'Confirm payment',body:`<div class="auth-checking" role="status">${Icon('Lock')}<strong>Confirming demo payment…</strong></div>`};
   const key=(digit)=>`<button type="button" class="pin-key" data-action="auth-digit:${digit}">${digit}</button>`;
   return {title:'Confirm payment',body:`<div class="payment-pin">
     <div class="payment-pin-summary">
       <span>${esc([label(t), t.kind==='send'?t.bank:t.provider].filter(Boolean).join(' · '))}</span>
       <strong>${amount(t)}</strong>
     </div>
     <p>Enter your 4 digit payment PIN. It submits after the fourth digit.</p>
     <div class="entry-code-cells payment-code-cells" data-pin-count="0" aria-label="0 of 4 digits entered" role="status">${'<i aria-hidden="true"></i>'.repeat(4)}</div>
     <div class="payment-pin-keys" role="group" aria-label="PIN keypad">
       ${[1,2,3,4,5,6,7,8,9].map(key).join('')}
       ${(scenarioMode||deviceAuthAvailable()&&deviceAuthSettings(previewAccount?.phone).payments)?'<button type="button" class="pin-key pin-utility" data-action="auth-biometric" aria-label="Use biometrics">'+Icon('ScanFace')+'</button>':'<span aria-hidden="true"></span>'}
       ${key(0)}
       <button type="button" class="pin-key pin-utility" data-action="auth-delete" aria-label="Delete last digit">${Icon('Backspace')}</button>
     </div><p class="small muted" data-pin-feedback role="status">${esc(sheet.pinMessage||(scenarioMode?'Try sample PIN 1234 or simulated biometrics.':(devMode?'Enter your payment PIN.':'Enter the PIN you set for this browser preview.')))}</p></div>`,
     actions:(scenarioMode?Button('Cancel payment','scenario-cancel','quiet'):Button('Cancel','close','quiet'))};
 }
 if(sheet?.kind==='processing'&&t)return {title:'Processing payment',body:'<div class="success-state processing-state" role="status"><div class="processing-ring">'+Icon('LoaderCircle')+'</div><h2>Processing your payment…</h2><strong class="success-amount">'+amount(t)+'</strong><p>'+label(t)+'</p><p class="small muted">This will only take a moment.</p></div>',actions:''};

 if(sheet?.kind==='pending'&&t)return {title:'Payment pending',body:'<div class="success-state"><h2>Awaiting confirmation</h2><strong class="success-amount">'+amount(t)+'</strong><p class="small muted">Check the status before trying this payment again.</p></div>',actions:Button(checking===t.id?'Checking…':'Check status','check:'+t.id,'neutral','RotateCcw',!!checking)+Button('Receipt','receipt:'+t.reference,'quiet','ReceiptText')};
 if(sheet?.kind==='success'&&t)return {title:'Transaction successful',body:'<div class="success-state permanent-celebration">'+confetti()+icon3d('coin-tick')+'<h2>Transaction successful.</h2><strong class="success-amount">'+amount(t)+'</strong><p>'+label(t)+'</p><p class="small muted">'+(devMode?'Confirmed by the provider’s test system.':'Your payment has gone through in the demo.')+'</p></div>'+beneficiarySuccess(t),actions:Button('Done','success-done:'+t.id,'neutral','Check')+Button('Receipt','success-receipt:'+t.id,'quiet','ReceiptText')};
 if(sheet?.kind==='failed'&&t)return {title:'Payment failed',body:`<div class="success-state failed"><div class="success-badge">${Icon('X')}</div><strong class="success-amount">${amount(t)}</strong><p class="muted small">${esc(t.receipt?.reason||'The purchase could not be completed.')}</p><p class="small muted">No money left your account.</p></div>`,actions:Button('Try again','retry:'+t.id,'neutral','RotateCcw')+Button('Close','success-done','quiet')};
 if(sheet?.kind==='soon')return {title:esc(sheet.id||'Coming soon'),body:'<p class="muted">This concept starts with payments. '+esc(sheet.id||'This feature')+' is part of the wider product direction: investments, savings, buy goods, loans, invoices and selling.</p>',actions:Button('Got it','close','quiet')};
 if(sheet?.kind==='attach')return {title:'Attach a photo',body:photoPicker(Icon,{scan:true}),actions:Button('Cancel','close','quiet')};
 if(sheet?.kind==='range')return {title:'Statement date range',body:'<p class="muted">Choose the first and last day to include.</p><div class="form-field"><label for="range-start">Start date</label><input id="range-start" type="date" value="'+range.start+'" max="'+M.day(new Date().toISOString())+'"></div><div class="form-field"><label for="range-end">End date</label><input id="range-end" type="date" value="'+range.end+'" max="'+M.day(new Date().toISOString())+'"></div><p class="field-error" role="alert">'+rangeError+'</p>',actions:Button('Generate PDF','generate-statement','neutral','ReceiptText')};

 if(sheet?.kind==='pdf-loading')return {title:'Preparing statement',body:'<div class="payment-loading" role="status">'+Icon('LoaderCircle')+'Generating your PDF…</div>',actions:Button('Cancel','close','quiet')};
 if(sheet?.kind==='choose'&&t&&sheet.key==='forWho'){
   const rows=[['me','For me','Use my mobile number.'],['other','Someone else','Choose a contact or enter their number.']];
   return {title:'Who is this for?',body:'<p>Select an option below to continue.</p><div class="profile-group seller-choices recipient-type-choices" role="group" aria-label="Who is this for?">'+rows.map(([id,label,detail])=>'<button type="button" class="profile-row" aria-pressed="'+(t.forWho===id)+'" data-action="recipient:'+t.id+':'+id+'"><span class="recipient-type-radio" aria-hidden="true"></span><span class="profile-row-copy"><strong>'+label+'</strong><small>'+detail+'</small></span></button>').join('')+'</div>',actions:Button('Cancel','close','quiet')};
 }
 if(sheet?.kind==='choose'&&t){const opts=optionsFor(t,sheet.key),title=sheet.key==='bank'?'Choose bank institution':sheet.key==='forWho'?'Who is this for?':sheet.key==='provider'?(t.kind==='electricity'?'Electricity provider':'Choose network'):'Choose a bundle',isProvider=sheet.key==='provider';const list=optionRows(opts,t[sheet.key],'select:'+t.id+':'+sheet.key,{Icon,key:sheet.key});return {title,body:('<label class="selection-search">'+Icon('Search')+'<input type="search" aria-label="Search options" placeholder="Search '+(isProvider?'providers':'options')+'" id="option-search"></label>'+(sheet.key==='bundle'?secondaryOptions([['all','All offers'],['affordable','Within balance']],'all','filter','Bundle offers','bundle-offer-tabs'):'')+list+' <p class="selection-empty muted small" '+(opts.length?'hidden':'')+'>'+(sheet.key==='bundle'?'This provider has no bundles available.':'No matching options. Try another search.')+'</p>')+'<p class="small muted">'+(isProvider?'Providers shown for this Nigeria demo.':'Your choice updates the purchase details.')+'</p>',actions:Button('Cancel','close','quiet')};}
 if(sheet?.kind==='review'&&t?.kind==='request')return {title:'Review money request',body:'<dl>'+Fact('From',t.recipientName||t.phone)+Fact('Mobile number',t.phone)+Fact('Amount','₦'+M.money(t.quote.amount))+'</dl><p>This creates a sample request. No money is sent or debited.</p>',actions:Button('Edit details','edit:'+t.id,'quiet')+Button('Create sample request','request-confirm:'+t.id,'primary')};
 if(sheet?.kind==='review'&&t){return {title:'Final review',body:purchaseReview(t,{Icon,balance:state.balance,extraFee:FLAW_FEE,live:devMode}),actions:Button('Edit details','edit:'+t.id,'quiet')+Button('Continue','pay:'+t.id,'neutral')};}
 if(sheet?.kind==='receipt'){const rec=M.findRecord(state,sheet.id);if(!rec)return {title:'Transaction details',body:'<p>No transaction has been submitted yet.</p>',actions:Button('Done','close')};const outcome=rec.status||'paid';return {title:'Transaction receipt',body:'<div class="receipt-summary"><span class="badge '+outcome+'">'+(outcome==='paid'?'Success':outcome==='failed'?'Failed':'Pending')+'</span><h2 class="sheet-product">₦'+M.money(rec.total)+'</h2><p>'+esc(rec.name)+'</p></div><dl>'+Fact('Recipient',rec.recipient)+Fact('Provider',rec.provider)+(rec.electricityType?Fact('Billing type',rec.electricityType==='postpaid'?'Postpaid':'Prepaid'):'')+(rec.sampleToken?Fact(devMode?'Meter token':'Sample meter token',rec.sampleToken):'')+(rec.bundleName?Fact('Plan',rec.bundleName)+Fact('Validity',rec.bundleTerms):'')+Fact('Reference',rec.reference)+Fact('Time',M.time(rec.at))+Fact(rec.direction==='in'?'Amount credited':'Amount debited',outcome==='paid'?'₦'+M.money(rec.total):outcome==='failed'?'₦0':'Awaiting confirmation',true)+'</dl>'+(rec.reason?'<p class="field-error">'+esc(rec.reason)+'</p>':'')+'<p class="small muted">'+(outcome==='paid'?(devMode?'Provider test receipt.':rec.direction==='in'?'Sample credit receipt.':'Sample payment receipt.'):'Transaction record. This is not a successful payment confirmation.')+'</p>',actions:(rec.sampleToken?Button('Copy token','copy-bill-token:'+rec.reference,'quiet','Copy'):'')+Button('Share','share-receipt:'+sheet.id,'neutral','Send')};}
 if(sheet?.kind==='wallet')return {title:'Your wallet',body:`<p class="muted">My Wallet · NGN ${devMode?'test':'demo'} account</p><h2 class="sheet-product">${balance()}</h2><p class="small muted">Completed purchases across your demo conversations.</p>${state.transactions.length?state.transactions.map(t=>txRow(t,true,'modal')).join(''):'<div class="empty"><h2>No purchases yet</h2><p>Confirmed purchases will appear here.</p></div>'}`,actions:Button('Get statement','statement-prompt','neutral','ReceiptText')};
 if(sheet?.kind==="chat-activity-all")return {title:"Activity",body:'<label class="activity-search">'+Icon("Search")+'<input type="search" id="chat-activity-search" placeholder="Search activity" aria-label="Search activity"></label><div id="chat-activity-results" aria-live="polite">'+activityRows()+'</div>',actions:""};
 if(sheet?.kind==='updates'){
   const entries=notificationEntries();
   const unread=entries.filter(entry=>!entry.read).length;
   const controls=entries.length?'<div class="notification-controls"><span class="small muted">'+unread+' unread</span>'+Button('Mark all as read','notifications-read-all','quiet',undefined,!unread)+'</div>':'';
   const rows=entries.map(entry=>`<button type="button" class="update-row notification-row" data-read="${entry.read}" data-notification-key="${esc(entry.key)}" data-action="${esc(entry.action)}">${Icon(entry.icon)}<span class="notification-copy"><strong>${esc(entry.title)}</strong><small>${esc(entry.detail)}</small><span class="sr-only">${entry.read?'Read':'Unread'}</span></span>${entry.read?'':'<span class="notification-unread" aria-hidden="true"></span>'}</button>`);
   return {title:'Notifications',body:controls+(rows.join('')||'<div class="empty"><h2>No updates to show</h2><p>Manage which updates appear in your notification preferences.</p></div>'),actions:Button('Preferences','profile-notifications','quiet','Settings')+Button('Done','close','primary')};
 }
 if(sheet?.kind==='settings')return {title:'Demo settings',body:`<button class="option-row" data-action="theme" role="switch" aria-checked="${theme==='dark'}"><span>Dark mode</span><span class="switch ${theme==='dark'?'on':''}"></span></button><button class="option-row" data-action="interrupt" role="switch" aria-checked="${interrupt}"><span>Interrupt demo payments<small>Explore status recovery</small></span><span class="switch ${interrupt?'on':''}"></span></button><button class="option-row" data-action="fail-next" role="switch" aria-checked="${failNext}"><span>Fail demo payments<small>Keep a failed transaction receipt</small></span><span class="switch ${failNext?'on':''}"></span></button><p class="small muted">Nigeria and naira (₦). Fictional account. Minimum amounts and meter validation are prototype rules, not current provider requirements.</p>`,actions:Button('Reset demo','reset','quiet')};
 return {title:sheet?.kind==='add-money'?'Fund wallet':'My Wallet',body:'<h2>Your demo account</h2><p>No wallet account is connected. Wallet funding is simulated.</p>',actions:Button('Done','close')};
}
let disposeEmailChallenge;
// A sheet slides up only when nothing was open. Updating the open sheet happens in place, and moving to
// the next step of a flow (another sheet replacing this one) fades the new content in without the slide.
let renderedSheet=null;
function renderOverlay({animate=true}={}){if(tourState&&!sheet){renderTourOverlay();return;}disposeEmailChallenge?.();disposeEmailChallenge=null;successObserver?.disconnect();if(sheet?.kind==='pdf'&&pdfFile){app.inert=true;overlay.innerHTML='<div class="overlay"><section class="pdf-viewer" role="dialog" aria-modal="true" aria-label="Statement PDF"><header>'+IB('Close PDF','close','X')+'<strong>Statement PDF</strong>'+Button('Download','download-pdf','quiet','Download')+'</header><iframe title="Statement PDF document" src="'+pdfFile.uri+'"></iframe></section></div>';overlay.querySelector('[role=dialog]').focus();return;}if(drawer){app.inert=true;overlay.innerHTML=`<div class="drawer-overlay"><button class="scrim" data-action="close" aria-label="Close chat history"></button><aside class="history-drawer menu-v2" role="dialog" aria-modal="true" aria-labelledby="history-title" tabindex="-1"><header><h2 id="history-title" class="drawer-brand">${brandLogo()}</h2>${IB('Close','close','X')}</header><button class="button quiet menu-new" type="button" data-action="new-chat">${Icon('Plus')}<span>New chat</span></button>${menuShortcuts()}<label class="history-search">${Icon('Search')}<input id="history-search" type="search" aria-label="Search chats" placeholder="Search chats"></label><p class="history-label">Recent chats</p><div class="history-list">${state.chats.map(c=>`<button class="history-item ${c.id===state.current?'selected':''}" data-action="chat:${c.id}">${Icon('MessageCircle')}<span>${esc(c.title)}<small>${M.time(c.createdAt)}</small></span></button>`).join('')}</div><footer>${menuAccount()}</footer></aside></div>`;overlay.querySelector('[role=dialog]').focus();return;}
 if(!sheet){renderedSheet=null;overlay.innerHTML='';app.inert=false;watchSuccessMessages();return;}const shown=overlay.querySelector('.overlay>.sheet');const motion=!animate||sheet===renderedSheet?' sheet-still':shown?' sheet-swap':'';renderedSheet=sheet;const d=overlayData();app.inert=true;const noClose=d.noClose||false;overlay.innerHTML=`<div class="overlay${motion?' overlay-still':''}">${noClose?'<div class="scrim" aria-hidden="true"></div>':`<button class="scrim" aria-label="Close sheet" tabindex="-1" data-action="close"></button><button class="sheet-grab" aria-label="Drag down or tap to close" tabindex="-1" data-action="close"><span></span></button>`}<section class="sheet${motion}" data-sheet-surface="inset" data-sheet-kind="${esc(sheet.kind)}" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">${d.inlineTitle||noClose?'':`<header class="sheet-header"><div class="sheet-heading"><h2 id="sheet-title">${d.title}</h2>${d.subtitle?'<p class="sheet-subtitle">'+d.subtitle+'</p>':''}</div>${IB('Close','close','X')}</header>`}<div class="sheet-body">${d.body}</div>${d.actions?'<footer class="sheet-footer">'+d.actions+'</footer>':''}</section></div>`;overlay.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=search])').forEach(el=>el.classList.add('text-input'));overlay.querySelector('[role=dialog]').focus({preventScroll:true});arrangeSheetActions();if(sheet.kind==='preview-email'&&sheet.challenge)disposeEmailChallenge=bindVerificationCode(overlay,sheet.challenge,finishPreviewEmail);if(sheet.directorChallenge)disposeEmailChallenge=bindVerificationCode(overlay,sheet.directorChallenge,()=>{vendorEvidenceDraft.set(sheet.item,{...sheet.director,file:sheet.evidenceFile,phoneVerified:true});close(()=>render({scroll:false}));});if(sheet.kind==='wallet-voice')syncWalletVoice();let y;const h=overlay.querySelector('.sheet-grab');if(h){h.addEventListener('pointerdown',e=>{y=e.clientY;h.setPointerCapture(e.pointerId);});h.addEventListener('pointerup',e=>{if(e.clientY-y>60)close();});}}
function lookupServiceBill(){const identifier=String(serviceDraft.meter||'').replace(/\s/g,'');const bill=electricityLookup(serviceDraft.provider,serviceDraft.electricityType,identifier);serviceDraft.verifiedBill=bill.error?'':identifier;serviceErrors={};serviceDraft.billPending=Boolean(bill.pending);serviceDraft.billError=bill.error||'';if(bill.due!==undefined)serviceDraft.amount=String(bill.due);patchService('wpage-bill-lookup');if(!bill.error)announce(bill.name);}
function showUnavailable(reason){open('dev-unavailable',reason);}
// Integration Dev wallet. Money, banks, plans and names come from the server and its provider sandboxes.
let moneySummary=null;
const liveService=kind=>kind==='send'?'transfers':['airtime','data','electricity'].includes(kind)?'bills':'';
function recheckLookups(){
  for(const task of M.current(state).tasks){
    if(task.kind==='electricity'&&task.meterStatus==='checking')state=M.verifyMeter(state,task.id);
    if(task.kind==='send'&&task.accountStatus==='checking')state=M.verifyAccount(state,task.id);
  }
  if(serviceDraft?.billPending)try{lookupServiceBill();}catch{}
  if(view==='service'&&serviceId==='send')checkServiceAccount();
  save();render({scroll:false});
}
async function syncMoney(){
  // A passed identity check lives on the server, so Tier 2 survives a reload.
  if(devMode&&previewAccount&&connected.has('checks'))try{
    const checks=await checksApi.status();
    if(checks.identity?.status==='verified'&&profile.tier<1){updateProfile({tier:1});}
  }catch{}
  if(!previewAccount||!['funding','bills','transfers'].some(name=>connected.has(name)))return;
  try{moneySummary=await moneyApi.summary();state=M.syncLedger(state,moneySummary);save();}catch{}
}
async function startLiveMoney(){
  M.LIVE.on=true;
  if(previewAccount?.phone)M.RULES.phone='0'+String(previewAccount.phone).slice(-10);
  if(connected.has('bills'))useMeterLookup((provider,type,id)=>{
    const found=lookupOnce('meter:'+provider+':'+type+':'+id,()=>moneyApi.meter({provider,type,meter:id}),recheckLookups);
    return found?(found.error?{error:found.error}:{name:found.name}):{pending:true,error:'Checking the meter…'};
  });
  if(connected.has('transfers'))M.LIVE.accountLookup=(bank,account)=>{
    if(!/^\d{10}$/.test(String(account||'')))return {status:'invalid',name:'',error:'Use a 10-digit account number.'};
    const code=bankCodes.get(bank);
    if(!code)return {status:'unverified',name:'',error:'Choose a bank institution.'};
    const found=lookupOnce('account:'+code+':'+account,()=>moneyApi.resolve({bankCode:code,accountNumber:account}),recheckLookups);
    return !found?{status:'checking',name:'',error:'Checking the account…'}:found.error?{status:'not-found',name:'',error:found.error}:{status:'verified',name:found.accountName,error:''};
  };
  await syncMoney();
  if(connected.has('transfers'))moneyApi.banks().then(({banks})=>{for(const bank of banks)bankCodes.set(bank.name,bank.code);M.BANKS.splice(0,M.BANKS.length,...banks.map(bank=>bank.name));},()=>{});
  if(connected.has('bills'))Promise.all(['MTN','Airtel','Glo','9mobile'].map(network=>moneyApi.plans(network).then(result=>result.plans,()=>[]))).then(lists=>{M.CATALOG.data=lists.flat();render({scroll:false});});
  const refresh=()=>void syncMoney().then(()=>render({scroll:false}));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  // Money sent to the test account arrives by webhook, so an open funding sheet checks again.
  setInterval(()=>{if(['add-money','account'].includes(sheet?.kind)&&!document.hidden)refresh();},15000);
}
async function completeLivePayment(id){
  const task=M.findTask(state,id);
  if(!task||task.status!=='review')return;
  if(!connected.has(liveService(task.kind))){sheet=null;showUnavailable('money');return;}
  state=M.approve(state,id);save();sheet={kind:'processing',id};render({scroll:false});renderOverlay();
  const t=M.findTask(state,id);
  if(t.status!=='processing')return;
  try{
    const result=t.kind==='send'?await moneyApi.send({bankCode:bankCodes.get(t.bank),bankName:t.bank,accountNumber:t.accountNumber,amount:t.amount}):
      await moneyApi.pay({kind:t.kind,provider:t.provider,phone:t.kind==='electricity'?M.RULES.phone:t.phone,amount:t.amount,plan:t.bundle,meter:t.meter,electricityType:t.electricityType,meterName:t.meterName});
    state=M.applyLive(state,id,result.transaction,result.balance);
  }catch(error){state=M.fail(state,id,error.message);}
  save();
  const done=M.findTask(state,id);
  sheet=done.status==='paid'?{kind:'success',id}:done.status==='failed'?{kind:'failed',id}:walletPayment?.id===id?{kind:'pending',id}:null;
  render({scroll:false});
  if(done.status==='uncertain')scrollToCard(id);
  announce(done.status==='paid'?'Transaction successful.':done.status==='failed'?'Payment failed.':'Payment is pending confirmation.');
}
// The two PIN fields in the payment sheet. Values are kept on the sheet so a redraw keeps them.
document.addEventListener('input',event=>{
  const form=event.target.closest?.('#pin-setup-form');
  if(!form||sheet?.kind!=='pin-setup')return;
  syncDigitDots(event.target);
  const [first,second]=form.querySelectorAll('[data-passcode-dots]');
  if(!form.dataset.bound){form.dataset.bound='true';bindDigitPair(form,{cta:overlay.querySelector('[data-action="pin-setup-save"]'),message:form.querySelector('[data-pin-feedback]')});if(first.value.length===4&&event.target===first)second.focus({preventScroll:true});}
  sheet.pin=first.value;sheet.confirm=second.value;sheet.pinMessage='';
});
document.addEventListener('click',event=>{
  const toggle=event.target.closest?.('#pin-setup-form [data-password-toggle]');
  if(toggle)toggleDigits(Icon,toggle);
});
document.addEventListener('submit',event=>{
  if(event.target.id!=='pin-setup-form')return;
  event.preventDefault();savePaymentPin(sheet);
});
// Caught before any other handler, so an unconnected action never starts.
if(devMode)document.addEventListener('click',event=>{
  const reason=unlocked&&unavailableReason(event.target.closest?.('[data-action]')?.dataset.action);
  if(!reason)return;
  event.preventDefault();event.stopImmediatePropagation();showUnavailable(reason);
},true);
// The first time anyone opens anything Smart Earn, a short explainer comes first; Continue opens what they tapped.
const SMART_EARN_SHEETS=['earn-offer-intro','earn-review','earn-product-review','earn-smart','chat-smart-products'];
const smartEarnIntroSeen=()=>{try{return localStorage.getItem('kamso-smart-earn-intro')==='seen';}catch{return true;}};
function open(kind,id,details={}){if(SMART_EARN_SHEETS.includes(kind)&&!smartEarnIntroSeen()){open('smart-earn-intro',undefined,{next:{kind,id,details}});return;}if(['earn-review','earn-product-review'].includes(kind))earn.resetCampaignCredits();if(voice.active)voice.stop();clearTimeout(closeTimer);if(app.contains(document.activeElement))focusReturn=document.activeElement?.dataset?.action;drawer=false;sheet={kind,id,...details};renderOverlay();}
function openChatProductDestination(kind,id){
  if(view!=='chat'||chatProductFlow?.chat!==state.current)return;
  if(['earn-price-saved','earn-campaign-started'].includes(kind)){
    chatProductFlow=null;
    close(()=>{state=M.replyNote(state,kind==='earn-price-saved'?'Product added to My Shop.':'Your Smart Earn campaign is active.');save();render();});
    return;
  }
  open(kind,id);
}
function returnToSetupChat(text){
 const origin=chatSetupOrigin;chatSetupOrigin=null;if(!origin)return;
 tierReview=null;earnProfileReturn=false;sheet=null;view='chat';state=M.selectChat(state,origin.chat);
 state=origin.role==='vendor'?M.replyVendorSetup(state,text):M.replyNote(state,text);
 // They joined to find something to sell, so answer that now.
 if(origin.search&&hasEarnAccess('reseller'))state=M.replyProducts(state,origin.search);
 save();render();
 // They joined from a product, so bring them back to it.
 const product=origin.product&&hasEarnAccess('reseller')&&chatProductList(origin.product.destination).find(item=>item.id===origin.product.id);
 if(product)open('chat-product-preview',undefined,{item:product,destination:origin.product.destination});
}
function close(after=null){if(sheet?.kind==='product-studio'&&sheet.charging)return;if(sheet?.kind==='product-studio'&&sheet.url)URL.revokeObjectURL(sheet.url);if(chatSetupOrigin&&sheet?.kind==='profile-verify'&&sheet.phase==='complete'){returnToSetupChat('Tier '+profile.tier+' verification completed.');return;}if(chatSetupOrigin&&earnProfileReturn&&sheet?.kind==='verification-result'&&['approved','pending'].includes(sheet.id)){returnToSetupChat(sheet.id==='approved'?'Business verification completed.':'Your business verification is pending review.');return;}if(sheet?.kind==='scan-pay')stopScanCamera();if(sheet?.kind==='device-auth'&&sheet.returnTour){const returnTour=sheet.returnTour;sheet=returnTour;renderOverlay();after?.();return;}if(sheet?.kind==='verification-checking')return;if(!after&&sheet?.kind==='signup-username'){finishSignupUsername('');return;}if(!after&&sheet?.kind==='welcome-tour'){if(sheet.step==='welcome'){sheet.step='mic';renderOverlay();return;}if(sheet.step==='mic')stopTourMic();else try{localStorage.setItem(welcomeTourKey(),'done');}catch{}}if(sheet?.kind==='wallet-voice')voice.stop();if(rewardClaiming&&sheet?.kind==='reward'&&!after)return;after??=()=>{};if(sheet?.kind==='success'){dismissSuccess(sheet.id);after();return;}const returnSheet=['verification-evidence','vendor-inventory-import'].includes(sheet?.kind)?sheet.returnSheet:null;const done=()=>{const refreshSetup=view==='shop'&&sheet?.kind==='profile-verify'&&sheet.phase==='complete';const businessComplete=earnProfileReturn&&sheet?.kind==='verification-result'&&['approved','pending'].includes(sheet.id);if(view==='shop'&&sheet?.kind==='profile-verify')earnProfileReturn=false;sheet=returnSheet;drawer=false;if(refreshSetup||businessComplete){earnProfileReturn=false;if(earnStage==='checklist'&&hasEarnAccess(setupRole)){showShopStage('checklist');}else if(setupRole===access.role&&hasEarnAccess(setupRole)){showWalletDestination('shop');}else{showShopStage(refreshSetup&&setupRole==='reseller'&&eligibleFor('reseller')&&!hasEarnAccess('reseller')?'agreement':'setup');}after();return;}renderOverlay();if(walletDockPresent&&walletGesturePending)showWalletGestureHint();[...app.querySelectorAll('[data-action]')].find(e=>e.dataset.action===focusReturn)?.focus({preventScroll:true});after();};if(matchMedia('(prefers-reduced-motion: reduce)').matches){done();return;}overlay.firstElementChild?.classList.add('leaving');clearTimeout(closeTimer);closeTimer=setTimeout(done,160);}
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
  button.insertAdjacentHTML('beforebegin',walletGestureTooltip());
  button.setAttribute('aria-describedby','wallet-gesture-hint');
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

// Pull to refresh in chat and wallet: the page follows the finger, a label says "Release to refresh"
// once letting go will refresh, then the balance, activity and shop updates are fetched again.
let pullBusy=false;
async function refreshNow(){
  const started=Date.now();
  await Promise.allSettled([syncMoney(),view==='home'?refreshHomeCommerce():null]);
  const wait=650-(Date.now()-started);
  if(wait>0)await new Promise(resolve=>setTimeout(resolve,wait));
}
function wireRefresh(){
  const el=app.querySelector('.thread,.wallet-view,.screen.home,.activity-body');if(!el)return;
  const threshold=64,max=110,hold=52,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let startY=null,pull=0,indicator=null;
  const show=()=>{
    if(indicator)return;
    const parent=el.parentElement;
    if(getComputedStyle(parent).position==='static')parent.style.position='relative';
    indicator=document.createElement('div');
    indicator.className='pull-indicator';
    indicator.setAttribute('role','status');
    indicator.innerHTML=Icon('ArrowUp')+'<span>Pull to refresh</span>';
    indicator.style.top=el.offsetTop+'px';
    el.before(indicator);
  };
  const set=(distance,animate=false)=>{
    pull=distance;
    const motion=animate&&!still?'transform .28s cubic-bezier(.22,1,.36,1)':'none';
    el.style.transition=motion;
    el.style.transform=distance?'translateY('+distance+'px)':'';
    if(!indicator)return;
    indicator.style.transition=motion==='none'?'none':motion+',opacity .28s';
    indicator.style.opacity=String(Math.min(1,distance/threshold));
    indicator.style.transform='translate(-50%,'+Math.max(0,distance/2-14)+'px)';
    const ready=distance>=threshold;
    if(!indicator.classList.contains('busy')&&ready!==indicator.classList.contains('ready')){
      indicator.classList.toggle('ready',ready);
      indicator.querySelector('span').textContent=ready?'Release to refresh':'Pull to refresh';
    }
  };
  const reset=()=>{
    set(0,true);
    const gone=indicator;indicator=null;
    later(()=>{gone?.remove();if(!pull){el.style.transform='';el.style.transition='';}},300);
  };
  el.addEventListener('touchstart',e=>{startY=!pullBusy&&el.scrollTop<=0&&!e.target.closest('input,textarea,button,select')?e.touches[0].clientY:null;},{passive:true});
  el.addEventListener('touchmove',e=>{
    if(startY===null)return;
    const delta=e.touches[0].clientY-startY;
    if(delta<=0){if(pull)set(0);return;}
    if(el.scrollTop>0){startY=null;if(pull)reset();return;}
    e.preventDefault();
    show();
    set(Math.min(max,delta*.5));
  },{passive:false});
  const release=async()=>{
    if(startY===null)return;
    startY=null;
    if(pull<threshold){reset();return;}
    pullBusy=true;
    indicator.classList.remove('ready');
    indicator.classList.add('busy');
    indicator.innerHTML=Icon('LoaderCircle')+'<span>Refreshing…</span>';
    set(hold,true);
    try{await refreshNow();}
    finally{
      pullBusy=false;
      if(el.isConnected){reset();later(()=>{render({scroll:false});showActionNotice('Up to date.');},300);}
      else{indicator?.remove();indicator=null;}
    }
  };
  el.addEventListener('touchend',release);
  el.addEventListener('touchcancel',()=>{if(startY!==null){startY=null;reset();}});
}
function beneficiarySuccess(t){if(t.kind!=='send')return '';const saved=savedBeneficiaries.find(r=>r.account===t.accountNumber&&r.bank===t.bank);return '<section class="beneficiary-success"><label class="beneficiary-toggle"><span>Save as a beneficiary<small>Find this recipient faster next time.</small></span><input type="checkbox" role="switch" data-success-save="'+t.id+'" '+(saved?'checked':'')+'></label><div class="beneficiary-nickname" '+(saved?'':'hidden')+'><label for="beneficiary-nickname">Beneficiary name (optional)</label><input id="beneficiary-nickname" data-beneficiary-name="'+t.id+'" value="'+esc(saved?.name||'')+'" placeholder="'+esc(t.accountName)+'" maxlength="60"><small>Leave blank to use '+esc(t.accountName)+'.</small></div></section>';}
function persistBeneficiary(t,name,enabled){if(scenarioMode||!t||t.status!=='paid')return;savedBeneficiaries=enabled?saveBeneficiary(savedBeneficiaries,{name:name.trim()||t.accountName,account:t.accountNumber,bank:t.bank}):savedBeneficiaries.filter(r=>r.account!==t.accountNumber||r.bank!==t.bank);try{localStorage.setItem(BENEFICIARY_STORE,JSON.stringify(savedBeneficiaries));}catch{}}
function completePayment(id){if(devMode){void completeLivePayment(id);return;}const task=M.findTask(state,id);if(!task||task.status!=='review')return;state=M.approve(state,id);save();sheet={kind:'processing',id};render({scroll:false});renderOverlay();if(M.findTask(state,id).status!=='processing')return;later(()=>{state=failNext?M.fail(state,id):M.settle(state,id,interrupt);save();const done=M.findTask(state,id);if(done.status==='paid')void awardDemoActivity(done);sheet=done.status==='paid'?{kind:'success',id}:done.status==='failed'?{kind:'failed',id}:walletPayment?.id===id?{kind:'pending',id}:null;render({scroll:false});if(done.status==='uncertain')scrollToCard(id);announce(done.status==='paid'?'Transaction successful.':done.status==='failed'?'Payment failed.':'Payment is pending confirmation.');},2400);}
function finishAuthentication(id){if(sheet?.kind!=='auth'||sheet.id!==id||sheet.step!=='checking')return;completePayment(id);}
function updatePinDots(dots,count){
  if(!dots)return;
  dots.dataset.pinCount=String(count);
  dots.setAttribute('aria-label',count+' of 4 digits entered');
}
function submitPaymentPin(active){
  if(!active||active.checkingPin||sheet!==active||active.pin?.length!==4)return;
  active.checkingPin=true;
  const feedback=overlay.querySelector('[data-pin-feedback]');
  if(feedback)feedback.textContent='Checking PIN…';
  void (scenarioMode?Promise.resolve(active.pin==='1234'):verifyPreviewPin(active.pin)).then(ok=>{
    if(sheet!==active)return;
    if(!ok){
      active.pin='';active.pinMessage='That PIN didn’t match. Try again.';active.checkingPin=false;
      updatePinDots(overlay.querySelector('.payment-code-cells'),0);
      if(feedback)feedback.textContent=active.pinMessage;
      overlay.querySelector('[data-action="auth-digit:1"]')?.focus();
      return;
    }
    const {id}=active;sheet={kind:'auth',id,step:'checking'};renderOverlay();
    const pending=sheet;later(()=>{if(sheet===pending)finishAuthentication(id);},650);
  },()=>{
    if(sheet!==active)return;
    active.pin='';active.pinMessage='We couldn’t confirm your PIN. Check your connection, then check the payment status before trying again.';active.checkingPin=false;
    updatePinDots(overlay.querySelector('.payment-code-cells'),0);
    if(feedback)feedback.textContent=active.pinMessage;
  });
}
function savePaymentPin(active){
  if(!active||active.kind!=='pin-setup'||active.checkingPin||sheet!==active||active.pin?.length!==4||active.pin!==active.confirm)return;
  active.checkingPin=true;
  const feedback=overlay.querySelector('[data-pin-feedback]');
  if(feedback)feedback.textContent='Saving your PIN…';
  void savePin(active.pin,previewAccount).then(updated=>{
    if(sheet!==active)return;
    if(!updated)throw Error('Could not save your PIN. Try again.');
    previewAccount=updated;
    const id=active.id;
    sheet=null;render({scroll:false});
    open('review',id);
    announce('Payment PIN set. Review and approve your payment.');
  }).catch(error=>{
    if(sheet!==active)return;
    active.checkingPin=false;
    if(feedback)feedback.textContent=devMode?error.message:'Could not save your PIN. Try again.';
  });
}
function dismissSuccess(id){const task=M.findTask(state,id);if(task?.status==='paid'){state=M.acknowledgeSuccess(state,id);save();}sheet=null;if(walletPayment?.id===id){walletPayment=null;returnFromService({finished:true});return;}render({scroll:false});const next=M.current(state).tasks.find(t=>['draft','review'].includes(t.status));scrollToCard(next?.id||id);}

async function smartEarnMonthReport(query){
  if(!hasEarnAccess('reseller'))return 'Complete reseller setup in Earn with Aksistant to view your Smart Earn report.';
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
function send(text,request,applyReply){
  if(request===undefined&&/^(select range|choose dates|date range)$/i.test(text.trim())){
    rangeError='';open('range');return;
  }
  if((!text.trim()&&!attachment)||typing)return;
  const focused=focusTaskId(),chat=state.current,account=previewAccount;
  const caption=text.trim()||'Please look at this photo.';
  if(attachment){
    state=M.attachPhoto(state,attachment.url,attachment.name);
    attachment=null;
  }
  state=M.sendUser(state,caption);
  draft='';view='chat';typing=true;save();render();

  later(async()=>{
    const query=request??caption;
    const orderLink=!applyReply&&!scenarioMode&&chatOrderLinkRequest(query)?await draftChatOrderLink(query,activeSellerRole()):null;
    const report=!applyReply&&!orderLink&&!scenarioMode&&M.smartEarnMonthRequest(query)?await smartEarnMonthReport(query):null;
    if(!unlocked||previewAccount!==account||!state.chats.some(item=>item.id===chat)){
      typing=false;return;
    }
    const selected=state.current;
    state=M.selectChat(state,chat);
    const previous=M.current(state);
    const previousTasks=new Map(previous.tasks.map(task=>[task.id,task]));
    const messageCount=previous.messages.length;
    state=applyReply?applyReply():orderLink?M.replyOrderLink(state,orderLink):report===null?M.reply(state,query,phoneBeneficiaries(),focused):M.replySmartEarnReport(state,report);
    const current=M.current(state);
    const looked=scenarioMode||applyReply?null:current.messages.slice(messageCount).find(message=>message.kind==='product-search');
    if(looked)countSearch({item:looked.item,states:looked.states||savedStates(hasEarnAccess('reseller')?'sell':'buy')||[]});
    // The answer shows what is in the Catalogue now, so check for anything new while it is being read.
    if(current.messages.slice(messageCount).some(message=>message.kind==='product-search'))void Promise.all([refreshCatalogue().catch(()=>false),refreshSelling()]).then(changed=>{
      if(changed.some(Boolean)&&unlocked&&state.current===chat&&view==='chat'&&!sheet)render({scroll:false});
    });
    const replies=current.messages.slice(messageCount).filter(message=>message.role==='assistant'&&message.kind!=='purchase');
    const changedTasks=current.tasks.filter(task=>!previousTasks.has(task.id)||
      task.id===focused&&(applyReply||JSON.stringify(task)!==JSON.stringify(previousTasks.get(task.id))));
    const stillReading=()=>unlocked&&previewAccount===account&&state.current===chat&&view==='chat';
    state=M.selectChat(state,selected);
    if(selected!==chat){
      typing=false;save();render();return;
    }

    activePurchaseId=current.tasks.find(task=>!previousTasks.has(task.id))?.id||focused||null;
    const spacing=650;
    for(const message of replies)pendingReplyMessages.add(message.id);
    const actionableReply=replies.findLast(message=>waitsForChatRecipient(current.tasks.find(task=>task.id===message.taskId)));
    if(actionableReply)pendingRecipientActions.add(actionableReply.id);
    const cardDelay=Math.max(0,replies.length-1)*spacing;
    changedTasks.forEach((task,index)=>stageChatCard(task.id,{delay:cardDelay+index*820}));
    const showReply=index=>{
      const message=replies[index];
      if(message)pendingReplyMessages.delete(message.id);
      const more=index+1<replies.length;
      typing=more;
      if(stillReading()){
        render({scroll:false});
        if(message)revealInThread(app.querySelector('[data-message-id="'+CSS.escape(message.id)+'"]'));
      }
      if(more){later(()=>showReply(index+1),spacing);return;}
      if(actionableReply)later(()=>{
        pendingRecipientActions.delete(actionableReply.id);
        if(stillReading())render({scroll:false});
      },400);
      if(!stillReading())return;
      if(message?.kind==='order-picker'&&message.reference)later(()=>{
        if(stillReading())void showChatOrderPicker(message.reference);
      },450);
      announce('Aksistant replied.');
      if(voice.active&&voiceState.mode==='conversation'&&voiceState.phase==='thinking')voice.reply(voiceAnswer());
    };
    save();
    showReply(0);
  },650);
}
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
async function documentShareAction(action,format,target){if(sheet?.kind!=='document-share')return;const active=sheet,wasFormat=active.format;active.error='';active.notice='';try{if(action==='copy'){if(active.documentKind==='receipt'){if(!active.png)return;if(!navigator.clipboard?.write||!window.ClipboardItem)throw new Error('Image copying is unavailable. Use Download and choose PNG.');await withActionProgress(target,'Copying…',()=>navigator.clipboard.write([new ClipboardItem({'image/png':active.png.blob})]));active.notice='Image copied';}else{await withActionProgress(target,'Copying…',()=>navigator.clipboard.writeText(documentText(active.documentKind,active.data)));active.notice='Details copied';}}else if(action==='download'){if(active.documentKind==='receipt'&&!format){active.format=true;renderOverlay();return;}const selected=format||'pdf',asset=selected==='png'?active.png:active.pdf;if(!asset)return;const a=document.createElement('a');a.href=selected==='png'?asset.uri:URL.createObjectURL(new Blob([asset.bytes],{type:'application/pdf'}));a.download=documentName(active.documentKind,active.data)+'.'+selected;a.click();active.notice=selected.toUpperCase()+' download started';active.format=false;}else if(action==='apps'){const image=active.documentKind==='receipt',asset=image?active.png:active.pdf;if(!asset)return;const file=new File([image?asset.blob:asset.bytes],documentName(active.documentKind,active.data)+(image?'.png':'.pdf'),{type:image?'image/png':'application/pdf'});if(navigator.canShare?.({files:[file]})&&navigator.share){await withActionProgress(target,'Sharing…',()=>navigator.share({files:[file],title:'Aksistant '+(image?'receipt':'document')}));active.notice='Shared';}else{const a=document.createElement('a');a.href=image?asset.uri:URL.createObjectURL(new Blob([asset.bytes],{type:'application/pdf'}));a.download=file.name;a.click();active.notice='Saved to your device';}}}catch(error){if(error.name==='AbortError')active.notice='Sharing cancelled';else active.error=error.message?.includes('Image copying')?error.message:'This action could not complete. Please try again.';}if(sheet===active){if(wasFormat!==active.format)renderOverlay();else syncDocumentShare();}}
document.addEventListener('change',e=>{
 if(e.target.matches('#device-auth-form .biometric-row input[type="checkbox"]')){
  e.target.closest('.biometric-row')?.querySelector('.switch')?.classList.toggle('on',e.target.checked);
  return;
 }
 if(e.target.id!=='vendor-group-state')return;
 const fee=e.target.form.elements.fee.value;
 if(vendorDeliveryDraft){vendorDeliveryDraft={state:e.target.value,fee};render({scroll:false});app.querySelector('#vendor-group-state')?.focus();}
 else if(sheet?.kind==='vendor-delivery-group'){sheet.state=e.target.value;sheet.group=sheet.group?{...sheet.group,regions:[],delivery:fee}:null;sheet.fee=fee;renderOverlay({animate:false});overlay.querySelector('#vendor-group-state')?.focus();}
});
document.addEventListener('input',e=>{
 if(e.target.name==='price'){const note=e.target.form?.querySelector('[data-vendor-fee]');if(note)note.textContent=vendorFeeNote(e.target.value);}
 const breakdown=e.target.form?.querySelector('[data-profit-breakdown]');
 if(breakdown){const data=new FormData(e.target.form);const margin=Number(data.get('sharedMargin'));const percent=Number(data.get('basePercent')); const reseller=Math.round(margin*percent)/100;breakdown.textContent=margin>0&&percent>0&&percent<=100?'You get '+'₦'+(margin-reseller).toLocaleString('en-NG')+' ('+(100-percent)+'%). Reseller gets '+'₦'+reseller.toLocaleString('en-NG')+' ('+percent+'%), before fees.':'';}
 const input=e.target;
 if(input.matches('#earn-agreement input[name=accept]'))input.form.querySelector('[type=submit]').disabled=!input.checked;
 if(input.matches('[data-category-search]'))for(const choice of overlay.querySelectorAll('.category-choice'))choice.hidden=!choice.textContent.toLowerCase().includes(input.value.trim().toLowerCase());
});
document.addEventListener('submit',e=>{
 if(e.target.id==='sample-buyer-order-form'&&scenarioId==='O05'&&sheet?.kind==='chat-sample-order-form'){
   e.preventDefault();const {order,mode}=sheet;
   if(!String(new FormData(e.target).get('description')||'').trim())return;
   close(()=>{state=M.replyNote(state,(mode==='return'?'Sample return requested for #':'Sample support ticket created for #')+order.id+'.');render();});return;
 }
 if(e.target.id==='selling-states-form'&&sheet?.kind==='selling-states'){
  e.preventDefault();
  const chosen=new FormData(e.target).getAll('state').filter(name=>deliveryStates.includes(name));
  try{localStorage.setItem(statesKey(sheet.use),JSON.stringify(chosen));}catch{announce('Your states could not be saved.');return;}
  close(()=>{render({scroll:false});announce('States saved.');});return;
 }
 if(e.target.id==='chat-sample-product-form'&&scenarioMode&&sheet?.kind==='chat-sample-product-action'){
  e.preventDefault();
  const {item,mode}=sheet;
  const priceKobo=Math.round(Number(new FormData(e.target).get('price'))*100);
  if(mode==='add'&&!validShopPrice(item,priceKobo)){e.target.querySelector('[data-sample-product-error]').textContent=markupMessage(item);return;}
  if(mode==='add')sampleShopPrices.set(item.id,priceKobo);
  close(()=>{state=M.replyNote(state,mode==='add'?item.title+' was added to the sample shop.':'Sample Smart Earn offer accepted for '+item.title+'.');render();});return;
 }
 if(e.target.matches('[data-email-inline-form]')){e.preventDefault();submitInlineEmailAddress(e.target);return;}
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
   const details=(fields.address&&typeof profile.residentialAddress==='string'?profile.residentialAddress.trim():'')||form.elements.details?.value.trim()||'';
   const documentType=form.elements.documentType?.value||'';
   const previous=draft.get(sheet.item);
   const file=form.elements.document?.files[0]||(previous?.documentType===documentType||!fields.documentType?previous?.file:null);
   const error=form.querySelector('[role=alert]');
   const source=form.elements.source?.value||'';
   if(fields.source&&!fundingSources.includes(source)){error.textContent='Choose a source of funds.';return;}
   if(fields.documentType&&!evidenceDocumentTypes(sheet.item).includes(documentType)){error.textContent='Choose a document type.';return;}
   if(fields.address&&!details){error.textContent='Enter a residential address.';return;}
   if(source==='Other'&&!details){error.textContent='Describe the source of funds.';return;}
   if(fields.file&&(!file||!file.size||file.size>10*1024*1024||!/\.(pdf|jpe?g|png)$/i.test(file.name))){error.textContent='Choose a sample PDF, JPG or PNG up to 10 MB.';return;}
   if(fields.director){
     if(!form.elements.directorRole.value){error.textContent='Choose who the director is.';return;}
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
    // A real account always confirms the passcode on the server before Face ID or fingerprint is set up.
    if(!active.onboarding||integratedAccountAuth){active.saving=false;stop();active.confirming=true;renderOverlay({animate:false});overlay.querySelector('[data-passcode-cell]')?.focus();return;}
  }
  void (async()=>{
    try{
      const passcode=[...form.querySelectorAll('[data-passcode-cell]')].map(cell=>cell.value).join('');
      if(!integratedAccountAuth&&!active.onboarding&&!await matchPreviewAccount(phone,passcode)){feedback.textContent='That passcode didn’t match.';return;}
      if(sheet!==active)return;
      await updateDeviceAuth(phone,active.preferences,{passcode});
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
    finishActivityAction('return:'+active.id,updated);
    if(orderOrigin)vendorShopOrders=updated.flatMap(order=>order.parts||[order]);
    if(sheet===active)close(()=>{render({scroll:false});announce('Return decision recorded.');});
  },problem=>{if(sheet===active)error.textContent=problem.message||'Could not save the decision.';}).finally(()=>{active.saving=false;stopLoading();});
  return;
}if(e.target.id==='customer-order-form'){e.preventDefault();if(sheet?.step==='customer')void reviewCustomerOrder(sheet,overlay.querySelector('[form="customer-order-form"]'));return;}if(e.target.id==='order-status-form'){e.preventDefault();void saveOrderStatus(e.target);return;}if(e.target.id==='earn-agreement'){e.preventDefault();if(view!=='shop'||earnStage!=='agreement'||hasEarnAccess(setupRole))return;const next=acceptEnrollment(access,setupRole,new FormData(e.target).has('accept'));if(next===access||!rememberAccess(next))return;setBrandStep(setupRole,'pending');const verified=eligibleFor(setupRole);if(agreementReturn==='vendor'){agreementReturn=null;profileReturn='shop';view='profile';showVendor(vendor.status==='draft'?vendor.step:'workspace');open('earn-complete');return;}if(chatSetupOrigin?.role===setupRole){returnToSetupChat(verified?'Agreement accepted. Verification is complete.':'Agreement accepted. You can prepare your '+(setupRole==='vendor'?'listings':'shop')+' and verify before live selling.');return;}if(setupRole===access.role&&hasEarnAccess(setupRole))showWalletDestination('shop');else showShopStage('setup');open('earn-complete');return;}if(e.target.id==='message-form'){e.preventDefault();send(draft);}});
function syncActionErrors(scope){const slot=[...app.querySelectorAll('.action-errors')].find(el=>el.dataset.errorScope===scope);if(!slot||slot.dataset.validationActive!=='true')return;const task=scope==='service'?null:M.findTask(state,scope);const errors=scope==='service'?validateService(serviceId,serviceDraft,state.balance):task?M.validate(state,task):{};slot.innerHTML=actionErrorContent(errors,{Icon});}
function syncFieldStatus(id,key){const t=M.findTask(state,id);if(!t)return;const input=app.querySelector('[data-task="'+id+'"][data-field="'+key+'"]');if(!input)return;const wrap=input.closest('.form-field');const small=wrap?.querySelector('small');if(!wrap||!small)return;const statusKey=key==='accountNumber'?'accountStatus':key+'Status';const st=t[statusKey]||'unverified';const info=t[key==='accountNumber'?'accountName':key+'Name']||'';const err=(t.errors&&t.errors[key])||t[key==='accountNumber'?'accountError':key+'Error']||'';const ok=st==='verified',bad=st==='invalid'||st==='not-found';wrap.classList.toggle('is-verified',ok);input.setAttribute('aria-invalid',String(bad));if(ok){small.className='field-status ok';small.innerHTML=Icon('CircleCheck')+'<span>'+esc(info||'Verified')+'</span>';}else if(bad){small.className='field-status bad';small.innerHTML=Icon('CircleAlert')+'<span>'+esc(err||'Could not verify this number.')+'</span>';}else{small.className=(t.errors&&t.errors[key])?'field-error':'muted';small.textContent=(t.errors&&t.errors[key])||small.dataset.hint||'';}}
function verifyField(id,key){const t=M.findTask(state,id);if(!t)return;if(key==='accountNumber')state=M.verifyAccount(state,id);else if(key==='phone')state=M.verifyPhone(state,id);else if(key==='meter')state=M.verifyMeter(state,id);save();syncFieldStatus(id,key);syncActionErrors(id);}
document.addEventListener('focusout',e=>{const el=e.target;if(el&&el.dataset&&el.dataset.task&&['accountNumber','phone','meter'].includes(el.dataset.field))verifyField(el.dataset.task,el.dataset.field);});
document.addEventListener('focusin',e=>{if(e.target?.closest?.('.compose-area'))syncComposerState();});
document.addEventListener('focusout',e=>{if(e.target?.closest?.('.compose-area'))later(syncComposerState,0);});
document.addEventListener('keydown',submitComposerOnEnter);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.dataset&&e.target.dataset.task&&['accountNumber','phone','meter'].includes(e.target.dataset.field)){e.preventDefault();verifyField(e.target.dataset.task,e.target.dataset.field);}});
overlay.addEventListener('input',event=>{
  // Typed details stay with the order, so a redraw or a step back keeps them.
  if(sheet?.step==='customer'&&event.target.matches('#customer-order-form input')){sheet.customer[event.target.name]=event.target.value;return;}
  if(sheet?.kind==='order-link'&&event.target.dataset.commerceSearch==='order-link'){
    sheet.query=event.target.value;refreshOrderLinkProducts();return;
  }
  if(event.target.id==='chat-activity-search')overlay.querySelector('#chat-activity-results').innerHTML=activityRows(event.target.value);
});
overlay.addEventListener('input',event=>{const cell=event.target;if(!cell.matches('[data-passcode-cell]'))return;cell.value=cell.value.replace(/\D/g,'').slice(-1);if(cell.value)cell.nextElementSibling?.focus();});
overlay.addEventListener('keydown',event=>{if(event.key==='Backspace'&&event.target.matches('[data-passcode-cell]')&&!event.target.value)event.target.previousElementSibling?.focus();});
overlay.addEventListener('paste',event=>{if(!event.target.matches('[data-passcode-cell]'))return;const values=event.clipboardData.getData('text').replace(/\D/g,'').slice(0,6);if(!values)return;event.preventDefault();const cells=[...overlay.querySelectorAll('[data-passcode-cell]')];cells.forEach((cell,i)=>cell.value=values[i]||'');cells[Math.min(values.length,5)].focus();});
document.addEventListener('input',e=>{if(e.target.dataset.commerceSearch==='order-links'){updateOrderLinkSearch(e.target.value);return;}if(e.target.dataset.commerceSearch==='customers'){updateCommerceSearch('customers',e.target.value);return;}const searchScope=isVendorShop()?'vendor-'+vendorShopTab:view;if(e.target.dataset.commerceSearch===searchScope&&Object.hasOwn(commerceQueries,searchScope)){updateCommerceSearch(searchScope,e.target.value);return;}if(e.target.id==='chat-search-input'){searchChat(e.target.value);return;}if(e.target.dataset.successSave){const t=M.findTask(state,e.target.dataset.successSave),box=overlay.querySelector('.beneficiary-nickname');if(box)box.hidden=!e.target.checked;persistBeneficiary(t,overlay.querySelector('#beneficiary-nickname')?.value||'',e.target.checked);return;}if(e.target.dataset.beneficiaryName){persistBeneficiary(M.findTask(state,e.target.dataset.beneficiaryName),e.target.value,true);return;}if(e.target.matches('input[data-wpage],input[data-task]')){const input=e.target,key=input.dataset.field||input.dataset.wpage,scope=input.dataset.task||'service',slot=input.parentElement.querySelector('[data-number-actions]');if(slot)slot.outerHTML=numberActions(input.value,key==='account'?'accountNumber':key,scope,{Icon},true);}if(e.target.id==='profile-name'){profileName=e.target.value;profileError='';e.target.setAttribute('aria-invalid','false');const error=overlay.querySelector('#profile-name-error');if(error){error.hidden=true;error.textContent='';}return;}if(e.target.id==='transaction-search'){txFilters.query=e.target.value;txLimit=20;updateHistoryResults();return;}if(/^tx-(start|end|min|max)$/.test(e.target.id)&&sheet?.kind==='tx-filters'){txDraft[e.target.id.slice(3)]=e.target.value;editTransactionFilters('tx-field');return;}if(e.target.id==='range-start')range.start=e.target.value;if(e.target.id==='range-end')range.end=e.target.value;if(e.target.id==='message'){draft=e.target.value;if(voice.active)voice.stop();syncVoice();syncComposerState();resizeComposerField(e.target);}
if(payouts.input(e.target))return;if(e.target.dataset&&e.target.dataset.wpage){serviceDraft[e.target.dataset.wpage]=e.target.value;if(serviceId==='send'&&e.target.dataset.wpage==='amount'){serviceDraft.amount=e.target.value.replace(/,/g,'');showSendAmount();}if(e.target.dataset.wpage==='meter'&&serviceId==='electricity'){serviceDraft.verifiedBill='';serviceDraft.billError='';e.target.closest('.service-field')?.querySelector('[role=alert]')?.replaceChildren();if(serviceDraft.electricityType==='postpaid')serviceDraft.amount='';for(const selector of ['#bill-lookup-result','#bill-payment'])app.querySelector(selector)?.replaceChildren();}if(['account','bank'].includes(e.target.dataset.wpage)){serviceLookupEpoch++;serviceDraft.lookupPhase='';const status=app.querySelector('#transfer-lookup');if(status)status.innerHTML=accountHint();const likely=app.querySelector('#transfer-likely');if(likely)likely.innerHTML=likelyBankRow(serviceDraft,serviceUI());if(/^\d{10}$/.test(serviceDraft.account||''))checkServiceAccount();}if(serviceId==='send')syncSendStep();if(serviceErrors[e.target.dataset.wpage]){delete serviceErrors[e.target.dataset.wpage];e.target.closest('.service-field')?.querySelector('.service-field-error')?.remove();e.target.setAttribute('aria-invalid','false');}syncActionErrors('service');return;}if(e.target.id==='transfer-recipient-search'){recipientQuery=e.target.value;app.querySelector('#transfer-recipient-results').innerHTML=transferRows(state.transactions,savedBeneficiaries,recipientTab,recipientQuery,{Icon});return;}if(e.target.id==='chat-order-search'&&sheet?.kind==='chat-order-list'&&!sheet.loading){sheet.query=e.target.value;sheet.offset=0;overlay.querySelector('#chat-order-results').innerHTML=chatOrderResults();return;}if(e.target.id==='chat-beneficiary-search'&&sheet?.kind==='chat-beneficiaries'){sheet.query=e.target.value;sheet.offset=0;overlay.querySelector('#chat-beneficiary-results').innerHTML=chatBeneficiaryResults();return;}if(e.target.id==='recipient-search'){const query=e.target.value.toLowerCase();overlay.querySelectorAll('.recipient-list-row').forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(query));const empty=overlay.querySelector('.recipient-search-empty');if(empty)empty.hidden=[...overlay.querySelectorAll('.recipient-list-row')].some(el=>!el.hidden);return;}if(e.target.id==='option-search')filterSelectionOptions();if(e.target.id==='history-search'){const query=e.target.value.toLowerCase();overlay.querySelectorAll('.history-item').forEach(row=>{const chat=state.chats.find(c=>row.dataset.action==='chat:'+c.id);const content=JSON.stringify(chat||{}).toLowerCase();row.hidden=!content.includes(query);const snippet=row.querySelector('small');if(snippet&&chat){const match=chat.messages.find(m=>m.text?.toLowerCase().includes(query));snippet.textContent=query&&match?match.text.slice(0,110):M.time(chat.createdAt);}});}if(e.target.dataset.task){state=M.updateTask(state,e.target.dataset.task,{[e.target.dataset.field]:e.target.value});save();if(['accountNumber','phone','meter'].includes(e.target.dataset.field))syncFieldStatus(e.target.dataset.task,e.target.dataset.field);syncActionErrors(e.target.dataset.task);refreshChatSuggestions();}});
// Shrinks a product photo to a WebP small enough to keep with the listing. Imported photos are kept smaller,
// because a whole catalogue of them is saved in the browser until it is published.
async function productPhoto(file,limit=150000,start=720){
  const bitmap=await createImageBitmap(file);
  try{
    const canvas=document.createElement('canvas');
    let size=start,photo='';
    while(size>=200){
      const scale=Math.min(1,size/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      photo=canvas.toDataURL('image/webp',.78);
      if(!photo.startsWith('data:image/webp'))photo=canvas.toDataURL('image/jpeg',.8);
      if(photo.length<=limit)break;
      size=Math.floor(size*.8);
    }
    if(photo.length>limit||!/^data:image\/(webp|jpeg);/.test(photo))throw Error('Photo too large after resizing');
    return photo;
  }finally{bitmap.close?.();}
}
// Photos for products the vendor already has. Published ones change in Catalogue first, so the two never disagree.
async function saveInventoryPhotos(drafts,photos,control){
  const pending=sheet;
  if(pending.saving)return;
  pending.saving=true;
  const stopLoading=startButtonLoading(control);
  try{
    const published=vendor.listings.filter(item=>listingSent(item)&&photos.has(item.id)).map(item=>({id:listingSent(item),photo:photos.get(item.id)}));
    if(published.length)await catalogueAction({action:'photos',photos:published});
    const withPhoto=(item,id)=>photos.has(id)?{...item,photo:photos.get(id)}:item;
    if(!saveVendor({...vendor,listings:[...drafts,...vendor.listings.map(item=>withPhoto(item,item.id))],listing:withPhoto(vendor.listing,vendor.listingId)}))throw Error('Could not save your photos in this browser. Try again.');
    if(published.length)void loadPublishedCatalogue().catch(()=>{});
    const message=[drafts.length?drafts.length+' inventory draft'+(drafts.length===1?'':'s')+' saved':'',photos.size+' photo'+(photos.size===1?'':'s')+' added'+(published.length&&listingChecks.on?', and sent for review where the product is already listed':'')].filter(Boolean).join(' and ')+'.';
    if(sheet===pending)close(()=>{render({scroll:false});announce(message);});
  }catch(error){
    stopLoading();
    pending.error=error.message||'Could not add your photos. Try again.';
    if(sheet===pending)renderOverlay({animate:false});
  }finally{pending.saving=false;stopLoading();}
}
// The save button says what the ticked rows will do: add drafts, add photos, or both.
function inventorySaving({rows=[],excludedRows,photos}){
  const chosen=new Set(rows.filter(item=>!excludedRows?.has(item.row)).map(item=>inventoryRowChange(item,photos)));
  return {any:chosen.has('draft')||chosen.has('photo'),label:!chosen.has('photo')?'Save drafts':chosen.has('draft')?'Save products':'Add photos'};
}
function reviewInventoryImport(importSheet){
  try{importSheet.rows=previewInventoryImport(importSheet.csv,vendor.listings,importSheet.mapping);importSheet.error='';}
  catch(error){importSheet.rows=[];importSheet.error=error.message;}
}
overlay.addEventListener('change',async event=>{
  const field=event.target;
  if(sheet?.step==='customer'&&field.closest('#customer-order-form')){
    if(field.name==='state'&&sheet.customer.state!==field.value){
      sheet.customer.state=field.value;sheet.customer.region='';
      renderOverlay({animate:false});
      overlay.querySelector('#customer-region')?.focus?.({preventScroll:true});
    }else{
      sheet.customer[field.name]=field.value;
      if(field.name==='region'){delete sheet.errors?.region;void loadOrderDelivery(sheet);}
    }
    return;
  }
  if(field.name==='documentType'&&sheet?.kind==='verification-evidence'&&evidenceFields(sheet.item).address){
    const file=field.form.elements.document;
    const saved=tierEvidenceDraft.get(sheet.item);
    file.value='';
    file.disabled=!field.value;
    file.setAttribute('aria-label',field.value?'Choose '+field.value.toLowerCase()+' file':'Choose supporting document');
    overlay.querySelector('#evidence-file-name').textContent=
      (saved?.documentType===field.value?saved?.file?.name:'')||field.value||'Supporting document';
    return;
  }
  if(sheet?.kind==='order-link'&&sheet.items&&!sheet.url&&field.matches('[data-order-link-item]')){
    updateOrderLinkSelection(field.dataset.orderLinkItem,field.checked?1:0);return;
  }
  if(sheet?.kind==='shop-brand'&&field.id==='storefront-logo'){
    const file=field.files[0];
    const status=field.form.querySelector('[role=alert]');
    status.textContent=file?.size>logoMaxBytes?'This logo is larger than 500 KB. Choose a smaller image.':
      file&&!logoMimeTypes.includes(file.type)?'Choose a JPG, PNG or WebP image.':'';
    overlay.querySelector('#storefront-logo-name').textContent=file?.name||(sheet.brand.logo?'Current logo':'Upload a logo');
    return;
  }
  if(event.target.matches('[data-inventory-csv]')&&sheet?.kind==='vendor-inventory-import'){
    const file=event.target.files[0];
    if(!file)return;
    const pending={...sheet,csv:null,rows:[],excludedRows:new Set(),error:'',filename:'Reading '+file.name};
    sheet=pending;
    renderOverlay();
    try{
      if(file.size>256000)throw new Error('Choose a CSV smaller than 256 KB.');
      const source=await file.text();
      if(sheet!==pending)return;
      pending.filename=file.name;
      pending.csv=readInventoryCsv(source);
      pending.mapping=defaultInventoryMapping(pending.csv.headers);
      reviewInventoryImport(pending);
    }catch(error){pending.error=error.message;}
    if(sheet===pending)renderOverlay();
    return;
  }
  if(event.target.matches('[data-inventory-photos]')&&sheet?.kind==='vendor-inventory-import'){
    const files=[...event.target.files].filter(file=>['image/jpeg','image/png','image/webp'].includes(file.type)&&file.size<=15*1024*1024).slice(0,100);
    if(!files.length)return;
    const importing=sheet;
    importing.photos=new Map();
    importing.photoStatus='Preparing '+files.length+' photos…';
    renderOverlay({animate:false});
    for(const file of files){
      try{importing.photos.set(photoKey(file.name),await productPhoto(file,60000,560));}catch{}
      if(sheet!==importing)return;
    }
    importing.photoStatus=importing.photos.size+' of '+files.length+' photos ready';
    renderOverlay({animate:false});
    return;
  }
  if(event.target.matches('[data-inventory-column]')&&sheet?.kind==='vendor-inventory-import'){
    const field=event.target.dataset.inventoryColumn;
    sheet.mapping[field]=Number(event.target.value);
    reviewInventoryImport(sheet);
    renderOverlay();
    overlay.querySelector(`[data-inventory-column="${field}"]`)?.focus({preventScroll:true});
    return;
  }
  if(event.target.matches('[data-inventory-row]')&&sheet?.kind==='vendor-inventory-import'){
    const row=Number(event.target.dataset.inventoryRow);
    if(event.target.checked)sheet.excludedRows.delete(row);
    else sheet.excludedRows.add(row);
    const saving=inventorySaving(sheet),save=overlay.querySelector('[data-action="vendor-inventory-save"]');
    save.disabled=!saving.any;
    save.querySelector('span').textContent=saving.label;
    return;
  }
  if(!event.target.matches('[data-publication-choice]')||sheet?.kind!=='vendor-manage-publication'||sheet.saving)return;
  syncPublicationChoices();
});
// Apply turns on once something changed; the select button says Unselect all when every listing that can be ticked is ticked.
function syncPublicationChoices(){
  const choices=Array.from(overlay.querySelectorAll('[data-publication-choice]'));
  overlay.querySelector('[data-action="vendor-publication-apply"]').disabled=!choices.some(choice=>choice.checked!==choice.defaultChecked);
  const toggle=overlay.querySelector('[data-action="vendor-publication-select-all"]');
  const open=choices.filter(choice=>!choice.disabled);
  if(toggle){toggle.querySelector('span').textContent=open.length&&open.every(choice=>choice.checked)?'Unselect all':'Select all';}
}
app.addEventListener('input',event=>{
  const field=event.target.dataset.studioField;
  if(campaignDetailId&&field)earn.updateStudioField(campaignDetailId,field,event.target.value);
});
app.addEventListener('change',event=>{
  if(campaignDetailId&&event.target.hasAttribute('data-studio-file'))earn.showStudioFile(campaignDetailId,event.target.files[0]);
});
document.addEventListener('change',e=>{if(e.target.id==='tier-sample'&&tierReview){tierReview.sample=e.target.checked;app.querySelector('[data-action="profile-run-verification"]').disabled=!tierReview.sample||!P.TIERS.find(tier=>tier.id===tierReview.id).checks.every(item=>tierReview.completed.has(item)||tierEvidenceDraft.has(item));}if(e.target.name==='source'&&e.target.closest('#verification-evidence-form')){const other=overlay.querySelector('#evidence-other');other.hidden=e.target.value!=='Other';other.querySelector('input').required=!other.hidden;}if(e.target.id==='verification-evidence-file'&&e.target.files[0])overlay.querySelector('#evidence-file-name').textContent=e.target.files[0].name;if(e.target.id==='file-camera'||e.target.id==='file-library'){const f=e.target.files?.[0];if(!f)return;const reader=new FileReader();reader.onload=()=>{attachment={url:reader.result,name:f.name||'Photo'};close(()=>{render({scroll:false});app.querySelector('#message')?.focus({preventScroll:true});});announce('Photo added to your message.');};reader.onerror=()=>announce('That photo could not be read.');reader.readAsDataURL(f);return;}if(e.target.dataset.task){state=M.updateTask(state,e.target.dataset.task,{[e.target.dataset.field]:e.target.value});save();if(e.target.tagName==='SELECT')render({scroll:false});}});
document.addEventListener('scroll',e=>{const t=e.target;if(!(t instanceof Element))return;if(t.classList.contains('queue-items')||t.classList.contains('suggestions'))syncScrollers();if(t.matches('.thread,.screen,.service-body,.profile-page,.activity-body,.wallet-view,.commerce-page,.commerce-item-scroll,.order-detail-scroll'))syncHeader();},true);
document.addEventListener('click',e=>{const prompt=e.target.closest('[data-prompt]');if(prompt){quick(prompt.dataset.prompt);return;}const target=e.target.closest('[data-action]');if(!target)return;const [action,...rest]=target.dataset.action.split(':'),id=rest.join(':');
{const activityRow=target.closest('[data-activity-row]');
if(activityRow&&['receipt','chat-commerce-order'].includes(action)){const entry=activityEntries().find(item=>item.key===activityRow.dataset.activityRow);if(entry){markActivityViewed(entry);activityRow.classList.add('is-viewed');}}}
if(action==='payout-done-close'){sheet=null;view='profile';profileTab='payouts';render();renderOverlay();return;}
if(action==='profile-payouts'||action.startsWith('payout-')){const handled=payouts.action(action,id,sheet);if(handled==='payouts'||handled==='payout-add'){if(view!=='profile')profileReturn=view;view='profile';profileTab=handled;sheet=null;drawer=false;render();renderOverlay();return;}if(handled)return;}
if(sheet?.kind==='updates'){
  if(action==='notifications-read-all'){
    const unread=notificationEntries().filter(entry=>!entry.read);
    if(markNotificationsRead(unread.map(entry=>entry.key))){
      renderOverlay({animate:false});
      overlay.querySelector('[data-action="close"]')?.focus({preventScroll:true});
      announce('All notifications marked as read.');
    }
    return;
  }
  if(target.dataset.notificationKey&&target.dataset.read==='false')markNotificationsRead([target.dataset.notificationKey]);
}
if(tourState){
  if(action==='tour-skip'){skipTour();return;}
  if(action==='tour-back'){advanceTour(-1);return;}
  if(action==='tour-advance'){advanceTour(1);return;}
}
if(action==='account-setup'){startAccountSetup(id);return;}
if(action==='finish-payment-setup'&&view==='home'){
  const steps=pendingPaymentSetup();
  if(!steps.length)return;
  open('welcome-tour',undefined,{step:'finish'});
  if(steps.length===1)startAccountSetup(steps[0]);
  return;
}
if(action==='chat-shortcuts'&&view==='home'){
  const role=chatShortcutRole(),hasShop=sellerHasShop(role);
  open('chat-shortcuts',undefined,{role,hasShop,selection:chatShortcutSelection(stored(chatShortcutKey(role)),role,hasShop)});return;
}
if(action==='chat-shortcut-toggle'&&sheet?.kind==='chat-shortcuts'){
  const pick=sheet.selection.indexOf(id);
  if(pick>=0)sheet.selection.splice(pick,1);
  else if(sheet.selection.length<7&&chatShortcutOptions(sheet.role,sheet.hasShop).some(([key])=>key===id))sheet.selection.push(id);
  renderOverlay({animate:false});
  const available=overlay.querySelector('.chat-shortcut-picker:last-child [data-action="chat-shortcut-toggle:'+CSS.escape(id)+'"]:not(:disabled)');
  (available||overlay.querySelector('[data-action="chat-shortcuts-save"]'))?.focus({preventScroll:true});return;
}
if(action==='chat-shortcuts-save'&&sheet?.kind==='chat-shortcuts'){
  try{localStorage.setItem(chatShortcutKey(sheet.role),JSON.stringify(sheet.selection));}
  catch{announce('Could not save your quick actions. Try again.');return;}
  close(()=>{render({scroll:false});app.querySelector('[data-action="chat-shortcuts"]')?.focus({preventScroll:true});showActionNotice('Quick actions saved.');});return;
}
if(action==='customer-order-new'){
  if(!hasEarnAccess('reseller'))return;
  void withActionProgress(target,'Loading products…',()=>earn.prepareOrderLink())
    .then(url=>loadOrderLinkProducts(url,{selected:[[id,1]]},true,null,true),()=>showActionNotice('Could not open your shop products. Try again.',{error:true}));
  return;
}
if(action.startsWith('customer-order-')){void customerOrderAction(action,id,target);return;}
if(action==='order-links-new'){
  createOrder(target);return;
}
if(action==='order-links-filter'){open('order-links-filter');return;}
if(action==='order-links-filter-select'&&sheet?.kind==='order-links-filter'&&orderLinkStatuses(orderLinkTab,orderAccounts.enabled).some(([value])=>value===(id||''))){
  orderLinkFilter=id||'';close(()=>render({scroll:false}));return;
}
if(action==='order-links-refresh'){void refreshOrderLinksWithFeedback(activeSellerRole(),target);return;}
if(action==='order-links-tab'&&['active','archived'].includes(id)){
  orderLinkTab=id;orderLinkFilter='';render({scroll:false});
  app.querySelector('[data-action="order-links-tab:'+id+'"]')?.focus();
  void refreshOrderLinks();
  return;
}
if(action==='shop-link-share'&&sheet?.kind==='earn-link'){void shareOrderLink(earn.shareUrl(),'Aksistant storefront',target);return;}
if(action==='order-links-deactivate-confirm'&&sheet?.kind==='order-link-deactivate'){void deactivateOrderLink(sheet,target);return;}
if(action==='product-studio'){
  const [role,product]=id.split(':');
  if(!hasEarnAccess(role)||scenarioMode)return;
  const offer=role==='reseller'?earn.savedShopOffers().find(item=>item.id===product):
    role==='vendor'&&vendor.listingId===product&&vendor.listing.publication?{...vendor.listing,id:vendor.listing.publication,version:true}:null;
  if(!offer)return;
  open('product-studio',undefined,{offer,role,headline:offer.title.split(' · ')[0],balance:null});
  const active=sheet;
  active.exportPrefix=studioExportPrefix(active);
  void restoreStudioSheet(active);
  return;
}
if(action==='studio-generate'&&sheet?.kind==='product-studio'&&Object.hasOwn(studioFormats,id)){
  void exportStudioProduct(sheet,id,target);return;
}
if(action==='studio-resume'&&sheet?.kind==='product-studio'&&sheet.pendingExport){void exportStudioProduct(sheet,sheet.pendingExport.format,target);return;}
if(action==='studio-share'&&sheet?.kind==='product-studio'&&sheet.file){void shareStudioExport(sheet,target);return;}
if(action==='order-links-edit'){
  const role=activeSellerRole();
  const link=savedOrderLinks[role]?.find(item=>item.id===id&&item.state==='active');
  if(link&&hasEarnAccess(role)){
    const url=new URL('./shop.html',location.href);
    url.search=new URLSearchParams({type:link.type,id:link.shop});
    void loadOrderLinkProducts(url.href,{selected:link.items},true,link);
  }
  return;
}
if(action==='order-links-deactivate'){
  const role=activeSellerRole();
  if(savedOrderLinks[role]?.some(link=>link.id===id&&link.state==='active'))open('order-link-deactivate',id,{role});
  return;
}
if(['order-links-copy','order-links-share'].includes(action)){
  const link=savedOrderLinks[activeSellerRole()]?.find(item=>item.id===id);
  if(link?.state==='active'){
    const url=new URL('./shop.html',location.href);
    url.search=new URLSearchParams({type:link.type,id:link.shop});
    const tracked=buyerOrderLink(url,[],link.id);
    if(action==='order-links-share')void shareOrderLink(tracked,undefined,target);
    else void copyTrackedLink(tracked,target);
  }
  return;
}
if(action.startsWith('chat-order-link-')){
  const message=M.current(state).messages.find(item=>item.id===id&&item.kind==='seller-order-link');
  const draft=message?.orderLink;
  if(!draft?.shareUrl||!hasEarnAccess(draft.role))return;
  if(draft.created){
    const tracked=savedOrderLinks[draft.role]?.find(link=>link.id===draft.created.id);
    if(tracked?.state==='active'&&action==='chat-order-link-share')void shareOrderLink(draft.created.url,undefined,target);
    if(tracked?.state==='active'&&action==='chat-order-link-copy')void copyTrackedLink(draft.created.url,target);
    if(action==='chat-order-link-refresh')void refreshOrderLinksWithFeedback(draft.role,target);
  }else if(action==='chat-order-link-edit'&&!creatingChatLinks.has(id))void loadOrderLinkProducts(draft.shareUrl,{...draft,id},false,null,true);
  else if(action==='chat-order-link-create'&&draft.selected.length&&!target.disabled){
    if(orderAccounts.enabled)void loadOrderLinkProducts(draft.shareUrl,{...draft,id},false,null,true,'method');
    else void finishOrderLink({shareUrl:draft.shareUrl,selected:new Map(draft.selected),chatMessage:id},target);
  }
  return;
}
if(action==='order-link-load'&&['earn-link','order-link'].includes(sheet?.kind)){
  void loadOrderLinkProducts(sheet.shareUrl||earn.shareUrl(),sheet.chatMessage?{id:sheet.chatMessage,selected:sheet.selected}:sheet.editing?{selected:sheet.editing.items}:sheet.order?{selected:sheet.selected}:null,sheet.fromList,sheet.editing,Boolean(sheet.order));return;
}
if(sheet?.kind==='order-link'){
  if(action==='order-link-back'){if(sheet.fromList||sheet.chatMessage)close();else open('earn-link');return;}
  if(action==='order-link-categories'){sheet.choosingCategory=true;renderOverlay({animate:false});return;}
  if(action==='order-link-category'||action==='order-link-category-back'){
    if(action==='order-link-category')sheet.category=id;
    sheet.choosingCategory=false;renderOverlay({animate:false});return;
  }
  if(action==='order-link-plus'||action==='order-link-minus'){
    updateOrderLinkSelection(id,(sheet.selected.get(id)||0)+(action==='order-link-plus'?1:-1),target.dataset.action);return;
  }
  if(action==='order-link-create'&&sheet.selected.size){
    void finishOrderLink(sheet,target);return;
  }
  if(action==='order-link-share'){void shareOrderLink(sheet.url,undefined,target);return;}
  if(action==='commerce-search-clear'){
    sheet.query='';
    const field=overlay.querySelector('[data-commerce-search="order-link"]');
    field.value='';refreshOrderLinkProducts();field.focus();return;
  }
  if(action==='order-link-copy'){
    const active=sheet;
    const field=overlay.querySelector('[data-created-order-link]');
    void copyWithFeedback(target,active.url,{success:'Order link copied.',failure:'Copy the selected link to share it.',onFailure:()=>{
      if(sheet===active){field?.focus();field?.select();}
    }});
    return;
  }
}
if(action==='tour-replay'&&unlocked&&!scenarioMode&&sheet?.kind==='profile-about'){showTourOffer();return;}
if(action==='chat-email'){openEmailChat();return;}
if(action==='email-inline-skip'){const message=inlineEmailMessage(id);if(message)skipInlineEmail(message);return;}
if(action==='email-inline-change'){const message=inlineEmailMessage(id);if(message)changeInlineEmail(message);return;}
if(action==='chat-order-list'){void showChatOrderPicker(id);return;}
if(action==='chat-order-page'&&sheet?.kind==='chat-order-list'){sheet.offset=Math.max(0,Number(id)||0);renderOverlay({animate:false});return;}
if(action==='chat-order-pick'&&sheet?.kind==='chat-order-list'){const order=sheet.orders?.[Number(id)];if(order)selectChatOrder(order);return;}
if(action==='chat-full-order'){
  const entry=M.current(state).messages.find(m=>m.id===id&&m.kind==='order-card-summary'&&m.scope===commerceScope());
  if(entry?.order?.role==='sample'&&scenarioMode)open('chat-sample-order',undefined,{order:entry.order});
  else if(entry?.order.receipt)open('chat-order-receipt',undefined,{receipt:entry.order.receipt});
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
if(action==='chat-product-start'&&view==='chat'&&sheet?.kind==='chat-product-preview'&&['add','smart'].includes(id)){
  const {item,destination}=sheet;
  if(scenarioMode){open('chat-sample-product-action',undefined,{item,mode:id});return;}
  if(!hasEarnAccess('reseller')){
    chatSetupOrigin={chat:state.current,role:'reseller',product:{id:item.id,destination}};
    startRoleEntry('reseller');return;
  }
  if(!eligibleFor('reseller')){
    chatSetupOrigin={chat:state.current,role:'reseller',product:{id:item.id,destination}};
    openTierReview(profile.tier+1);return;
  }
  chatProductFlow={chat:state.current};
  void earn.act(id==='add'?'earn-detail':'earn-review',item.id,openChatProductDestination,announce,target);
  return;
}
if(action==='chat-smart-products'&&view==='chat'&&hasEarnAccess('reseller')){open('chat-smart-products');return;}
if(action==='selling-states'&&!scenarioMode&&view==='chat'&&(id==='buy'||hasEarnAccess('reseller'))){open('selling-states',undefined,{use:id==='buy'?'buy':'sell'});return;}
if(action==='chat-product-join'&&!scenarioMode&&view==='chat'){
  const asked=M.current(state).messages.find(message=>message.id===id&&message.kind==='product-search');
  if(!asked)return;
  if(hasEarnAccess('reseller')){render({scroll:false});return;}
  // States a buyer named are where they want delivery, not where they sell.
  chatSetupOrigin={chat:state.current,role:'reseller',search:{item:asked.item,...(asked.plug?{plug:true}:{}),selling:true}};
  startRoleEntry('reseller');return;
}
if(action==='chat-product-preview'&&view==='chat'){
  const [destination,...parts]=id.split(':');
  if(!['shop','catalogue','profit','inventory','search'].includes(destination))return;
  const item=chatProductList(destination).find(record=>record.id===parts.join(':'));
  if(item)open('chat-product-preview',undefined,{item,destination,fromSmartPicker:sheet?.kind==='chat-smart-products'});
  return;
}
if(!scenarioMode&&action==='chat-shop-nav'&&view==='chat'){
  if(['inventory','shop'].includes(id)){
    const role=id==='inventory'?'vendor':'reseller';
    if(!hasEarnAccess(role))return;
    if(access.role!==role&&!rememberAccess({...access,role}))return;
    if(role==='vendor')vendorShopTab='inventory';
    showWalletDestination('shop');return;
  }
  if(['catalogue','profit'].includes(id)&&hasEarnAccess('reseller')){
    if(sheet?.kind==='chat-smart-products')sheet=null;
    chatCatalogueOrigin=state.current;
    openEarnDestination(id==='profit'?'earn-profit-catalogue':'earn-catalogue');
  }
  return;
}
if(!scenarioMode&&action==='chat-seller-workspace'&&view==='chat'&&['links','smart'].includes(id)){
  const role=activeSellerRole();
  if(!hasEarnAccess(role))return;
  const origin=state.current,scroll=app.querySelector('.thread')?.scrollTop||0;
  if(role==='vendor')vendorShopTab=id;
  showWalletDestination('shop');
  chatSellerOrigin=origin;chatSellerScroll=scroll;
  if(role==='reseller')shopTab=id;
  render();focusShopHeading();
  if(id==='links'&&role==='reseller')void refreshOrderLinks(role);
  else if(id==='smart'&&role==='reseller')refreshSmartEarn();
  return;
}
if(action==='chat-seller-return'&&view==='shop'&&chatSellerOrigin){
  const scroll=chatSellerScroll;
  state=M.selectChat(state,chatSellerOrigin);chatSellerOrigin=null;chatSellerScroll=0;view='chat';save();render({scroll:false});
  const thread=app.querySelector('.thread');
  if(thread)thread.scrollTop=scroll;
  app.querySelector('[data-action="chat-seller-workspace:links"]')?.focus({preventScroll:true});
  refreshChatOrderLinks();return;
}
if(!scenarioMode&&action==='chat-setup'){
  if(id==='personal'){if(!tierReady()){chatSetupOrigin={chat:state.current,role:id};openTierReview(profile.tier+1);}return;}
  const role=id==='connections'?'vendor':id;
  if(!['reseller','vendor'].includes(role))return;
  chatSetupOrigin={chat:state.current,role,connections:id==='connections'};
  startRoleEntry(role);
  return;
}
if(!scenarioMode&&action==='chat-live-earnings'){showWalletDestination('wallet');return;}
if(action==='chat-quick'){const task=M.findTask(state,id);if(task?.kind!=='send'||!['draft','review'].includes(task.status))return;if(!task.bank)open('choose',id,{key:'bank'});else if(!task.accountNumber){state=M.verifyAccount(M.updateTask(state,id,{accountNumber:'1234567890'}),id);save();patchPurchase(id);}return;}
if(scenarioMode&&!scenarioActions.has(action))return;
if(action==='profile-overview'&&earnProfileReturn&&view==='profile'){returnToEarn();return;}
if(action==='earn-return'&&earnProfileReturn){
  returnToEarn();return;
}
if(action==='earn'){
  if(!hasEarnAccess(access.role)){
    showWalletDestination('shop');return;
  }
  showWalletDestination('shop');return;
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
if(action==='earn-role-picker'&&hasEarnAccess(access.role)&&['wallet','shop','profile','chat'].includes(view)){
  open('role-picker');return;
}
if(action==='earn-select-role'&&sheet?.kind==='role-picker'&&['vendor','reseller'].includes(id)){
  if(!hasEarnAccess(id)){
    if(view==='chat')chatSetupOrigin={chat:state.current,role:id};
    close(()=>startRoleEntry(id));return;
  }
  if(access.role===id){close();return;}
  const active=sheet;
  if(active.switchingRole)return;
  active.switchingRole=true;
  const stop=startButtonLoading(target,'Switching…');
  const origin=view;
  later(()=>{
    active.switchingRole=false;stop();
    if(sheet!==active||!rememberAccess({...access,role:id}))return;
    close(()=>{
      if(origin==='chat'){render({scroll:false});announce('Switched to '+id+' mode.');return;}
      showWalletDestination(origin==='wallet'?'wallet':'shop');
    });
  },550);return;
}
if(action==='vendor-category'&&['details','listing'].includes(vendorStage)){
  open('vendor-category',undefined,{category:app.querySelector('#vendor-form-'+vendorStage+' [name=category]')?.value});return;
}
if(action==='vendor-category-select'&&sheet?.kind==='vendor-category'&&categories.includes(id)){
  const form=app.querySelector('#vendor-form-'+vendorStage);
  if(!form)return;
  if(vendorStage==='listing'&&!saveVendor({...vendor,listing:{...vendor.listing,category:id}}))return;
  form.elements.category.value=id;
  const trigger=form.querySelector('#seller-category');
  trigger.querySelector('span').textContent=id;trigger.setAttribute('aria-invalid','false');
  form.querySelector('#seller-error-category')?.remove();
  const other=form.querySelector('.seller-category-other');
  if(other)other.hidden=id!=='Other';
  close(()=>(id==='Other'&&other?other.querySelector('input'):trigger).focus());return;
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
if(action==='shop-brand'){void openShopBrand(id||access.role||'reseller');return;}
if(action==='earn-brand'){void openShopBrand(access.role);return;}
if(action==='earn-brand-skip'){setBrandStep(access.role,'done');if(earnStage==='checklist')render();else showWalletDestination('shop');return;}
if(action==='earn-checklist'&&view==='shop'&&hasEarnAccess(access.role)){
  // Coming back from the agreement keeps the original way out.
  if(earnStage!=='agreement'||!verificationChecklistReturn)verificationChecklistReturn={view,stage:earnStage==='agreement'?(access.role==='vendor'?'setup':''):earnStage,tab:shopTab,role:access.role};
  setupRole=access.role;showShopStage('checklist');return;
}
if(action==='earn-roles'){showShopStage('roles');return;}
if(action==='vendor-verify'&&isVendorShop()){openNextVendorVerification();return;}
if(action==='earn-setup'||action==='earn-verify'){
  const role=view==='shop'&&setupRole?setupRole:access.role;
  // A verify prompt opens the setup page for that role, not the shop.
  if(hasEarnAccess(role)){
    if(role!==access.role&&!rememberAccess({...access,role}))return;
    if(view!=='shop'||earnStage!=='checklist')verificationChecklistReturn={view,stage:earnStage,tab:shopTab,role};
    setupRole=role;showShopStage('checklist');return;
  }
  if(!earnChecklist||view!=='shop')verificationChecklistReturn={view,stage:earnStage,tab:shopTab,role:setupRole};
  if(view!=='shop'||!setupRole)setupRole=access.role;
  showShopStage('setup',{checklist:true});return;
}
if(action==='earn-verification-back'){
  const previous=verificationChecklistReturn;verificationChecklistReturn=null;
  if(previous?.view==='shop'){setupRole=previous.role;shopTab=previous.tab;showShopStage(previous.stage);return;}
  if(previous?.view==='chat'){if(chatSetupOrigin)returnToSetupChat('You can continue verification when you’re ready.');else{view='chat';earnChecklist=false;render();}return;}
  showWalletDestination('wallet');return;
}
if(action==='earn-checklist-shop'){showWalletDestination('shop');return;}
if(action==='earn-role'&&earnStage==='roles'&&['reseller','vendor'].includes(id)){if(rememberAccess({...access,role:id}))startRoleEntry(id);return;}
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
  if(sheet.step==='offer'){
    if(action==='tour-skip'){markTourDone();close();return;}
    if(action==='tour-next'){startContextualTour();return;}
  }
  if(action==='tour-next'&&sheet.step==='welcome'){
    sheet.step='mic';renderOverlay();loadTourBody();return;
  }
}
if(action==='become-role'&&['reseller','vendor'].includes(id)){startRoleEntry(id);return;}
if(action==='smart-earn-intro-continue'&&sheet?.kind==='smart-earn-intro'){
  try{localStorage.setItem('kamso-smart-earn-intro','seen');}catch{}
  const next=sheet.next;
  if(next?.tab){close(()=>{shopTab='smart';shopItem=null;campaignDetailId='';customerId='';render();app.querySelector('[data-action="earn-tab:smart"]')?.focus();refreshSmartEarn();});return;}
  if(next?.kind)open(next.kind,next.id,next.details);else close();
  return;
}
if(action==='earn-agreement'&&['reseller','vendor'].includes(setupRole)){showShopStage('agreement');return;}
if(action==='earn-verify-next'){
  if(view!=='shop'||!['setup','checklist'].includes(earnStage))return;
  if(!tierReady()){
    earnProfileReturn=true;
    openTierReview(profile.tier+1);return;
  }
  earnProfileReturn=true;profileReturn='shop';view='profile';
  if(setupRole==='vendor'&&tierReady())showVendor(vendor.status==='draft'?vendor.step:'workspace');
  else {profileTab='tiers';render();}
  return;
}
if(action==='vendor-shop-tab'&&isVendorShop()&&vendorShopTabs.some(([key])=>key===id)&&(id!=='combined'||hasEarnAccess('reseller'))){
  vendorShopTab=id;customerId='';
  if(id==='links')void refreshOrderLinks('vendor');
  else if(id==='customers')void loadCustomers();
  else if(!['inventory','combined'].includes(id)&&vendorShopStatus!=='loading')refreshVendorShop();
  render({scroll:false});
  app.querySelector(`[data-action="vendor-shop-tab:${id}"]`)?.focus({preventScroll:true});
  return;
}
if(action==='vendor-product-tab'&&isVendorShop()&&vendorShopTab==='combined'&&vendorProductTabs.some(([key])=>key===id)){
  vendorProductTab=id;
  render({scroll:false});
  app.querySelector('[data-action="vendor-product-tab:'+id+'"]')?.focus({preventScroll:true});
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
  close(()=>{vendorListingFromEarn=true;earnProfileReturn=true;profileReturn=view==='chat'?'chat':view==='wallet'?'wallet':'shop';view='profile';showVendor('listing');});return;
}
if(((action==='vendor-select-listing-kind'&&sheet?.kind==='vendor-listing-kind')||(action==='vendor-start-new'&&sheet?.kind==='vendor-replace-draft'))&&hasEarnAccess('vendor')&&['physical','digital'].includes(id)){
  if(action==='vendor-select-listing-kind'&&(vendor.unfinishedListing||!vendor.listingId&&hasListingChanges(vendor))){open('vendor-replace-draft',id);return;}
  const previousFile=vendor.unfinishedListing?.digitalFileId||vendor.listing.digitalFileId;
  if(saveVendor({...vendor,unfinishedListing:undefined,listing:emptyListing(id),listingId:''})){
    discardUnusedDigitalFile(previousFile);
    close(()=>{
      vendorListingFromEarn=true;earnProfileReturn=true;profileReturn=view==='chat'?'chat':view==='wallet'?'wallet':'shop';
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
if(action==='vendor-fee-credits'&&id){open('vendor-fee-credits',id,{credits:1});return;}
if(action==='vendor-fee-credits-apply'&&sheet?.kind==='vendor-fee-credits'&&!sheet.busy){
  const active=sheet;active.credits=Number(overlay.querySelector('#vendor-fee-credits')?.value)||1;active.busy=true;active.error='';renderOverlay();
  catalogueAction({action:'credit-listing',id:active.id,credits:active.credits}).then(result=>{
    if(sheet!==active)return;sheet=null;renderOverlay();
    showActionNotice('Fee lowered to '+result.credit.percent+'% until '+new Date(result.credit.ends).toLocaleDateString('en-NG',{day:'numeric',month:'short'})+'.');
  }).catch(error=>{if(sheet!==active)return;active.busy=false;active.error=error.message;renderOverlay();});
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
if(action==='vendor-connections'){
  // Dev has no outside store connections yet, so it goes straight to the CSV import.
  if(canManageVendorConnections())open(devMode?'vendor-inventory-import':action);
  else if(sheet?.kind==='vendor-listing-kind'&&hasEarnAccess('vendor')){
    sheet=null;
    openNextVendorVerification();
  }
  return;
}
if(action==='vendor-connection-provider'&&canManageVendorConnections()&&sheet?.kind==='vendor-connections'&&['shopify','bumpa'].includes(id)){
  open('vendor-connections',undefined,{provider:id});return;
}
if(action==='vendor-connections-sample'&&canManageVendorConnections()&&sheet?.kind==='vendor-connections'){
  open('vendor-connections',undefined,{sample:true,recovered:new Set(),pending:new Set()});return;
}
if(action==='vendor-connection-recover'&&canManageVendorConnections()&&sheet?.kind==='vendor-connections'&&sheet.sample){
  const connection=sheet;
  if(connection.pending.has(id)||connection.recovered.has(id))return;
  connection.pending.add(id);
  startButtonLoading(target);
  target.closest('.order-card').querySelector('[role="status"]').textContent='Checking stock…';
  setTimeout(()=>{
    if(sheet!==connection)return;
    const top=overlay.querySelector('.sheet-body').scrollTop;
    connection.pending.delete(id);connection.recovered.add(id);
    renderOverlay({animate:false});
    overlay.querySelector('.sheet-body').scrollTop=top;
    document.getElementById('connection-'+id)?.focus({preventScroll:true});
    announce('Sample stock is up to date.');
  },450);
  return;
}
if(action==='vendor-inventory-import'&&canManageVendorConnections()&&(isVendorShop()||sheet?.kind==='vendor-connections')){
  open(action,undefined,{returnSheet:sheet?.kind==='vendor-connections'?sheet:null});return;
}
if(action==='vendor-inventory-save'&&sheet?.kind==='vendor-inventory-import'&&canManageVendorConnections()){
  const selected=new Set([...overlay.querySelectorAll('[data-inventory-row]:checked')].map(input=>Number(input.dataset.inventoryRow)));
  reviewInventoryImport(sheet);
  const chosen=sheet.rows.filter(row=>selected.has(row.row));
  const drafts=chosen.filter(row=>inventoryRowChange(row,sheet.photos)==='draft').map(({listing,photo})=>({...listing,photo:sheet.photos?.get(photo)||'',id:crypto.randomUUID()}));
  const photos=new Map(chosen.filter(row=>inventoryRowChange(row,sheet.photos)==='photo').map(row=>[row.existing.id,sheet.photos.get(row.photo)]));
  if(photos.size){void saveInventoryPhotos(drafts,photos,target);return;}
  if(drafts.length&&saveVendor({...vendor,listings:[...drafts,...vendor.listings]})){
    close(()=>{render({scroll:false});announce(drafts.length+' inventory draft'+(drafts.length===1?'':'s')+' saved.');});
  }else{
    sheet.error=drafts.length?'Could not save your drafts in this browser. Try again.':'The selected products could not be added. Review the row errors and select the remaining products.';
    renderOverlay();
  }
  return;
}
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
if(action==='vendor-publication-select-all'&&sheet?.kind==='vendor-manage-publication'&&!sheet.saving){
  const open=Array.from(overlay.querySelectorAll('[data-publication-choice]')).filter(choice=>!choice.disabled);
  const check=!open.every(choice=>choice.checked);
  for(const choice of open)choice.checked=check;
  syncPublicationChoices();return;
}
if(action==='vendor-publication-confirm'&&sheet?.kind==='vendor-publication'&&hasEarnAccess('vendor')){
  const listing=vendor.listings.find(item=>item.id===sheet.id);
  if(listing)void publishVendorListings([{listing,publish:sheet.command!=='withdraw'}],target);
  return;
}
if(action==='vendor-publication-apply'&&sheet?.kind==='vendor-manage-publication'&&hasEarnAccess('vendor')){
  const changes=Array.from(overlay.querySelectorAll('[data-publication-choice]'),choice=>{
    const listing=vendor.listings.find(item=>item.id===choice.dataset.publicationChoice);
    return listing&&Boolean(listingSent(listing))!==choice.checked?{listing,publish:choice.checked}:null;
  }).filter(Boolean);
  void publishVendorListings(changes,target);
  return;
}
if(action==='catalogue-retry'&&['catalogue','shop'].includes(view)){void loadPublishedCatalogue().finally(startButtonLoading(target));return;}
if(action==='vendor-remove-listing'&&view==='profile'&&profileTab==='vendor'&&vendorStage==='preview'&&vendor.listingId&&!listingSent(vendor.listing)){open('vendor-remove-confirm',vendor.listingId);return;}
if(action==='vendor-remove-confirm'&&sheet?.kind==='vendor-remove-confirm'&&sheet.id===id&&vendor.listingId===id){
  const file=vendor.listings.find(listing=>listing.id===id)?.digitalFileId;
  const draftFile=vendor.listing.digitalFileId;
  const listings=vendor.listings.filter(listing=>listing.id!==id);
  if(saveVendor({...vendor,listings,listing:emptyListing(),listingId:''})){discardUnusedDigitalFile(file);if(file!==draftFile)discardUnusedDigitalFile(draftFile);close(()=>{leaveVendorListing();announce('Listing removed.');});}
  else overlay.querySelector('[data-remove-listing-error]').textContent='Could not remove the listing. Try again.';
  return;
}
if(action==='vendor-shop-listing'&&isVendorShop()||action==='listing-review'&&hasEarnAccess('vendor')){
  const listing=vendor.listings.find(item=>item.id===id);
  if(!listing)return;
  if(vendor.listingId&&hasListingChanges(vendor)){announce('Save or discard your listing edits first.');return;}
  const unfinishedListing=!vendor.listingId&&hasListingChanges(vendor)?vendor.listing:vendor.unfinishedListing;
  if(saveVendor({...vendor,unfinishedListing,listing,listingId:id})){
    if(sheet)sheet=null;
    vendorListingFromEarn=true;earnProfileReturn=true;profileReturn='shop';view='profile';showVendor('preview');renderOverlay();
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
if(action==='earn-complete-listing'&&sheet?.kind==='earn-complete'){close(()=>{showWalletDestination('shop');app.querySelector('[data-action="earn-vendor-listing"]')?.click();});return;}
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
  if(chatCatalogueOrigin===state.current){chatCatalogueOrigin=null;view='chat';shopItem=null;render();return;}
  if(catalogueFromSuccess){showWalletDestination('shop');return;}
  if(catalogueFromChecklist){catalogueFromChecklist=false;showShopStage('checklist');return;}
  if(catalogueFromSmart){openEarnDestination('earn-smart');return;}
  showShopStage();app.querySelector('[data-action="earn-open-catalogue"]')?.focus({preventScroll:true});return;
}
if(action==='earn-toggle-profit'&&view==='catalogue'){
  catalogueProfitOnly=!catalogueProfitOnly;
  render({scroll:false});
  app.querySelector('[data-action="earn-toggle-profit"]')?.focus({preventScroll:true});return;
}
if(action==='earn-product-type'&&Object.hasOwn(productKinds,view)){open('earn-product-type');return;}
if(action==='earn-product-kind'&&sheet?.kind==='earn-product-type'&&Object.hasOwn(productKinds,view)&&['all','physical','digital'].includes(id)){
  productKinds[view]=id;close(()=>{render({scroll:false});app.querySelector('[data-action="earn-product-type"]')?.focus({preventScroll:true});});return;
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
if(action==='chat-transaction-history'&&view==='chat'){
  chatHistoryOrigin={chat:state.current,destination:'transactions'};
  showWalletDestination('transactions');return;
}
if(action==='chat-history-back'&&chatHistoryOrigin?.destination===view){
  state=M.selectChat(state,chatHistoryOrigin.chat);chatHistoryOrigin=null;view='chat';save();render();return;
}
if(action==='customer-location'){open('customer-location');return;}
if(action==='customer-location-select'&&sheet?.kind==='customer-location'){
  if(id&&!customerRecords.some(customer=>customer.locations.includes(id)))return;
  customerFilters.location=id;close(()=>{render({scroll:false});app.querySelector('[data-action="customer-location"]')?.focus({preventScroll:true});});return;
}
if(action==='order-source'&&view==='orders'&&!selectedOrder){open('order-source');return;}
if(action==='chat-activity-all'){open('chat-activity-all');return;}
if(action==='chat-activity'){openActivityChat(id);return;}
if(action==='chat-commerce-order'){const [role,orderId]=id.split(':');void openChatCommerceOrder(role,orderId);return;}
if(action==='sample-order-action'&&scenarioId==='O05'&&sheet?.kind==='chat-sample-order'&&['return','support'].includes(id)){
  const {order}=sheet;
  if(id==='support'||(!order.digital&&order.status==='Delivered'))open('chat-sample-order-form',undefined,{order,mode:id});
  return;
}
if(action==='sample-order-form-back'&&sheet?.kind==='chat-sample-order-form'){open('chat-sample-order',undefined,{order:sheet.order});return;}
if(action==='sample-order-download'&&scenarioId==='O05'&&sheet?.kind==='chat-sample-order'&&sheet.order.digital){
  void (async()=>{try{
    const pdf=await window.PDFLib.PDFDocument.create();
    const page=pdf.addPage();
    page.drawText('Aksistant sample: Weekly budget planner',{x:48,y:760,size:18});
    page.drawText('Week of: __________________',{x:48,y:715,size:13});
    for(const [index,label] of ['Income','Essentials','Savings','Other spending','Remaining'].entries()){
      page.drawText(label+'  __________________',{x:48,y:675-index*32,size:13});
    }
    const uri=URL.createObjectURL(new Blob([await pdf.save()],{type:'application/pdf'}));
    downloadPdf({uri,filename:'Aksistant-sample-budget-planner.pdf'});later(()=>URL.revokeObjectURL(uri),1000);
  }catch{announce('Could not prepare your sample download. Try again.');}})();return;
}
if(view==='orders'&&action==='bought-order-detail'){
  selectedBuyerPurchase=savedBuyerPurchases(true).find(item=>item.receipt.id===id)||null;
  if(selectedBuyerPurchase){render();app.querySelector('[data-action="bought-order-back"]')?.focus();}
  return;
}
// Buyers track their own orders in a sheet here, not on the web page. The return and help forms still live on the order page.
if(view==='orders'&&action==='bought-order-track'&&selectedBuyerPurchase?.receipt.id===id){
  open('bought-order-track',id,{loading:true});
  void loadBuyerTracking(id);
  return;
}
if(action==='bought-order-received'&&sheet?.kind==='bought-order-track'&&sheet.parts?.length===1&&!sheet.saving){
  const part=sheet.parts[0],pending=sheet;
  pending.saving=true;pending.error='';
  const stop=startButtonLoading(target);
  void fetch('./api/fulfillment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'received',id:part.id,key:part.trackingKey})})
    .then(async response=>{const result=await response.json().catch(()=>({}));if(!response.ok)throw Error(result.error||'Could not confirm. Try again.');pending.parts=[{...part,receivedAt:result.receivedAt,canConfirm:false}];})
    .catch(error=>{pending.error=error.message||'Could not confirm. Try again.';})
    .finally(()=>{stop();pending.saving=false;if(sheet===pending)renderOverlay();});
  return;
}
if(['bought-order-return','bought-order-help'].includes(action)&&sheet?.kind==='bought-order-track'&&selectedBuyerPurchase){
  const {type,shopId,receipt}=selectedBuyerPurchase;
  location.href=purchaseLink(type,shopId,receipt.id,action==='bought-order-return'?true:'support');
  return;
}
if(view==='orders'&&action==='bought-order-back'){
  const previous=selectedBuyerPurchase?.receipt.id;selectedBuyerPurchase=null;render();
  if(previous)app.querySelector('[data-action="bought-order-detail:'+CSS.escape(previous)+'"]')?.focus();
  return;
}
if(action==='sample-bought-order'&&['O05','O06'].includes(scenarioId)){
  const purchase=savedBuyerPurchases().find(item=>item.receipt.id===id);
  if(purchase)open('chat-sample-order',undefined,{order:purchase.order});
  return;
}
if(action==='chat-bought-orders'&&view==='chat'){chatHistoryOrigin={chat:state.current,destination:'orders'};ordersSide='bought';commerceQueries.orders='';showWalletDestination('orders');return;}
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
    close(()=>{render({scroll:false});focusShopHeading();showActionNotice('Campaign updated.');});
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
if(action==='customer-detail'&&customersTabOpen()&&(isVendorShop()||hasEarnAccess('reseller'))&&customerRecords.some(item=>item.id===id)){customerId=id;render();focusShopHeading();return;}
if(action==='customer-back'&&customersTabOpen()){const previous=customerId;customerId='';render();app.querySelector('[data-action="customer-detail:'+previous+'"]')?.focus();return;}
if(action==='customers-retry'&&customersTabOpen()){void loadCustomers();return;}
if(action==='earn-tab'&&hasEarnAccess('reseller')&&['shop','smart','customers','links'].includes(id)){
  if(id==='smart'&&!smartEarnIntroSeen()){open('smart-earn-intro',undefined,{next:{tab:true}});return;}
  shopTab=id;shopItem=null;campaignDetailId='';customerId='';if(id==='links')void refreshOrderLinks('reseller');if(id==='customers'){void loadCustomers();app.querySelector('[data-action="earn-tab:customers"]')?.focus();return;}render();app.querySelector('[data-action="earn-tab:'+id+'"]')?.focus();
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
    showWalletDestination('orders',undefined,{notifyRefresh:true});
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
    if(orderOrigin)vendorShopOrders=updated.flatMap(order=>order.parts||[order]);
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
  if(selectedOrder&&(action==='order-track'||action==='order-update')){open(action,selectedOrder);return;}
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
if(action==='vendor-order-list'&&vendorCleared()){showWalletDestination('orders','vendor');return;}
// Vendors no longer share a vendor shop. Sharing sets up a reseller shop with one markup for all their products.
if(action==='vendor-preview-link'&&vendorCleared()){
  openVendorResell(target);return;
}
if(action==='vendor-resell-confirm'&&sheet?.kind==='vendor-resell'){
  const active=sheet,percent=Number(active.percent.trim());
  const showError=text=>{active.error=text;const slot=overlay.querySelector('[data-resell-error]');if(slot)slot.textContent=text;};
  if(!validMarkup(percent)){showError('Your markup starts from '+MIN_MARKUP_PERCENT+'%. Enter '+MIN_MARKUP_PERCENT+' or more.');return;}
  if(!hasEarnAccess('reseller')){
    if(!overlay.querySelector('#vendor-resell-consent')?.checked){showError('Accept the reseller agreement to '+(active.forOrder?'continue.':'share your shop.'));return;}
    const next={...acceptEnrollment(access,'reseller',true),role:access.role};
    if(!rememberAccess(next)){showError('Could not save your agreement in this browser.');return;}
  }
  const stopLoading=startButtonLoading(target);
  void earn.resellOwn(active.vendorId,percent).then(({link})=>{if(sheet!==active)return;if(active.forOrder)void loadOrderLinkProducts(link,null,true,null,true);else open('earn-link');},error=>showError(error.message||(active.forOrder?'Could not save your selling price. Try again.':'Could not create your shop link. Try again.'))).finally(stopLoading);
  return;
}
if(action==='copy-bill-token'){const token=M.findRecord(state,id)?.sampleToken;if(token)void copyWithFeedback(target,token.replaceAll(' ',''),{success:devMode?'Token copied.':'Sample token copied.',failure:'Select the token on the receipt to copy it.'});return;}
if(action==='wallet-voice' && (walletViews.includes(view)||view==='catalogue') && !sheet){
  if(typing){announce('Wait for Aksistant to finish replying, then try voice again.');return;}
  hideWalletGestureHint();
  afterMicCheck(()=>{open('wallet-voice');voice.start('wallet',walletGreeting);});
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
  if(((access.role!=='reseller'&&!(view==='chat'&&chatProductFlow?.chat===state.current))||!hasEarnAccess('reseller'))&&!(action==='earn-copy'&&vendorCleared()&&sheet?.kind==='earn-link')){showShopStage(access.role?'setup':'roles');return;}
  if(action==='earn-copy'){
    const url=earn.shareUrl();
    if(url)void copyWithFeedback(target,url,{success:'Shop link copied.',failure:'Copy the selected shop link to share it.',onFailure:()=>{
      const field=overlay.querySelector('[data-shop-share-link]');
      field?.focus();field?.select();
    }});
    return;
  }
  void earn.act(action,id,chatProductFlow?.chat===state.current&&view==='chat'?openChatProductDestination:openEarnDestination,announce,target);return;
}
if(['profile','history','new-chat','review','pay','choose','attach','account','updates','transactions'].includes(action)&&voice.active)voice.stop();
if(action==='dictate'){if(voice.active&&voiceState.mode==='dictation')voice.stop();else afterMicCheck(()=>voice.start('dictation'));return;}
if(action==='profile-avatar'){open('profile-avatar');return;}if(action==='avatar'||action==='avatar-shuffle'){const choices=P.AVATARS.filter(a=>a.id!==profile.avatar?.id),selected=action==='avatar'?P.AVATARS.find(a=>a.id===id):choices[Math.floor(Math.random()*choices.length)];if(selected&&!sheet?.uploadingPhoto){if(updateAvatar({kind:'emoji',id:selected.id}))avatarFeedback('Profile avatar saved on this device.');else avatarFeedback('This browser couldn’t save your avatar.',true);}return;}if(action==='profile-avatar-reset'){if(sheet?.uploadingPhoto)return;if(updateAvatar(''))avatarFeedback('Your initials are now your profile picture.');else avatarFeedback('This browser couldn’t save the change.',true);return;}if(action==='profile-avatar-upload'){chooseProfilePhoto(target);return;}if(action==='chat-search'){const existing=app.querySelector('.chat-search-bar');if(existing){existing.remove();searchChat('');return;}app.querySelector('.conversation-header').insertAdjacentHTML('beforeend','<div class="chat-search-bar"><input id="chat-search-input" type="search" placeholder="Search this conversation" aria-label="Search this conversation"><small id="chat-search-count" role="status"></small>'+IB('Previous result','chat-search-prev','ChevronUp')+IB('Next result','chat-search-next','ChevronDown')+'</div>');app.querySelector('#chat-search-input').focus();return;}if(action==='chat-search-next'||action==='chat-search-prev'){searchChat(app.querySelector('#chat-search-input')?.value||'',action==='chat-search-next'?1:-1);return;}if(action==='chat-more'){open('chat-more');return;}if(action==='reward-remind'){setRewardReminder(target);return;}if(action==='reward-return-start'){close(()=>{if(view!=='home'){view='home';render();}updateRewardHint();app.querySelector('.dashboard-name')?.focus({preventScroll:true});announce('Tap your name to unlock today’s reward.');});return;}if(action==='reward-notification'){view='home';sheet=null;render();open('reward');return;}if(action==='reward-open'){open('reward');return;}if(action==='updates'){open('updates');if(profile.orderUpdates)void refreshHomeCommerce();return;}if(action==='reward-receive'){receiveDailyReward(target);return;}if(action==='reward-sound'){rewardSound=!rewardSound;try{localStorage.setItem('kamso-reward-sound',String(rewardSound));}catch{}const next=document.createElement('template');next.innerHTML=overlayData().body;const sound=next.content.querySelector('.reward-sound');if(sound){target.innerHTML=sound.innerHTML;target.setAttribute('aria-pressed',sound.getAttribute('aria-pressed'));}return;}if(action==='name-colour'){if(rewardUnlocking||rewardClaiming||sheet?.kind==='reward')return;tapDailyReward();nameColor=(nameColor+1)%namePalette.length;target.style.setProperty('--badge-color',namePalette[nameColor]);target.style.setProperty('--badge-ink',nameInk());if(!matchMedia('(prefers-reduced-motion: reduce)').matches)target.animate([{transform:'scale(1)',borderRadius:'14px'},{transform:'scale(1.045)',borderRadius:'19px',offset:.5},{transform:'scale(1)',borderRadius:'14px'}],{duration:400,easing:'cubic-bezier(.22,1,.36,1)'});return;}
if(action==='repeat'||action==='retry'){state=M.repeatPurchase(state,id);activePurchaseId=M.current(state).tasks.at(-1)?.id;walletPayment=null;view='chat';sheet=null;save();render();scrollToCard(activePurchaseId);return;}if(action==='number-clear'||action==='number-recent'||action==='number-contact'){const [scope,key]=id.split(':');if(action==='number-clear'){if(scope==='service'){serviceDraft[key==='accountNumber'?'account':key]='';serviceDraft.lookupPhase='';patchService();}else{state=M.updateTask(state,scope,{[key]:''});save();patchPurchase(scope);}const input=scope==='service'?app.querySelector('[data-wpage="'+(key==='accountNumber'?'account':key)+'"]'):app.querySelector('[data-task="'+scope+'"][data-field="'+key+'"]');input?.focus({preventScroll:true});return;}open('recipients',scope);sheet.key=key;sheet.source=action==='number-contact'?'contacts':'recent';renderOverlay();return;}if(action==='lock-app'){lockApp();return;}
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
if(action==='voice-start'){afterMicCheck(()=>voice.start());return;}if(action==='voice-end'){voice.stop();app.querySelector('#message')?.focus();return;}if(action==='voice-retry'){voice.listen();return;}

if(action==='share-account'){{const details=fundingDetails(scenarioMode);if(details)openDocumentShare('account',{name:details.name,phone:details.number,provider:details.bank});}return;}if(action==='document-copy'){documentShareAction('copy',undefined,target);return;}if(action==='document-download'){documentShareAction('download',id);return;}if(action==='document-apps'){documentShareAction('apps',undefined,target);return;}if(action==='document-back'){sheet.format=false;renderOverlay();return;}if(action==='transactions'){walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;view='transactions';sheet=null;render();return;}
if(action==='wpage'){serviceReturn=view==='home'?'home':'wallet';if(view==='wallet')walletScroll=app.querySelector('.wallet-view')?.scrollTop||0;if(id==='transactions'){view='transactions';sheet=null;render();return;}walletPayment=null;serviceId=id;serviceDraft=serviceDefaults(id);serviceErrors={};recipientTab='recent';recipientQuery='';view='service';sheet=null;render();const heading=app.querySelector('.service-head h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}return;}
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

if(action==='wpage-bill-type'){if(!['prepaid','postpaid'].includes(id)||id===serviceDraft.electricityType)return;Object.assign(serviceDraft,{electricityType:id,meter:'',amount:'',verifiedBill:'',billError:''});serviceErrors={};patchService('wpage-bill-type:'+id);return;}
if(action==='wpage-bill-lookup'){lookupServiceBill();return;}
if(action==='wpage-seg'){if(serviceDraft.seg===id)return;serviceDraft.seg=id;serviceErrors={};patchService('wpage-seg:'+id);return;}
if(action==='wpage-bundle'){serviceDraft.bundle=id;serviceErrors={};patchService('wpage-bundle:'+id);return;}
if(action==='wpage-key'){if(view!=='service'||serviceId!=='send'||serviceDraft.step!=='amount')return;serviceDraft.amount=amountKey(serviceDraft.amount,id);delete serviceErrors.amount;showSendAmount();syncSendStep();syncActionErrors('service');return;}
if(action==='wpage-amount'){serviceDraft.amount=id;serviceErrors={};patchService('wpage-amount:'+id);return;}
if(action==='wpage-continue'){runService();return;}if(action==='tx-search-clear'){txFilters.query='';app.querySelector('#transaction-search').value='';txLimit=20;updateHistoryResults();app.querySelector('#transaction-search').focus();return;}if(action==='tx-filters'){txDraft=structuredClone(txFilters);open('tx-filters');return;}if(action==='tx-sort'){open('tx-sort');return;}if(action==='tx-tab'){if(txFilters.tab===id)return;txFilters.tab=id;txLimit=20;render({scroll:false});app.querySelector('.activity-body')?.scrollTo({top:0});app.querySelector(`[data-action="tx-tab:${id}"]`)?.focus({preventScroll:true});return;}if(action==='tx-help'){open('tx-help');return;}if(['tx-draft-order','tx-toggle','tx-date','tx-draft-reset','tx-apply'].includes(action)){editTransactionFilters(action,id);return;}if(action==='tx-order'){txFilters.sort=id;close(()=>render({scroll:false}));return;}if(action==='tx-clear'){if(id==='dates'){txFilters.start='';txFilters.end='';}else if(id==='amount'){txFilters.min='';txFilters.max='';}else if(id==='all')txFilters={...H.emptyFilters(),tab:txFilters.tab,query:txFilters.query,sort:txFilters.sort};else txFilters[id]=[];txLimit=20;render({scroll:false});return;}if(action==='tx-reset'){txFilters={...H.emptyFilters(),tab:txFilters.tab};txLimit=20;render({scroll:false});return;}if(action==='tx-more'){txLimit+=20;updateHistoryResults();return;}
if(action==='profile-legal'){profileTab='legal';render();return;}
if(action==='terms-open'){open('terms',id==='privacy'?'privacy':'terms',sheet?.kind==='terms-updated'?{returnTo:'terms-updated'}:{});return;}
if(action==='terms-tab'&&sheet?.kind==='terms'){sheet={...sheet,id:id==='privacy'?'privacy':'terms'};renderOverlay({animate:false});overlay.querySelector('[role=tab][aria-selected=true]')?.focus();return;}
if(action==='terms-back'||(action==='close'&&sheet?.kind==='terms'&&sheet.returnTo)){open(sheet.returnTo);return;}
if(action==='terms-later'&&sheet?.kind==='terms-updated'){try{sessionStorage.setItem('kamso-terms-later',TERMS.version);}catch{}sheet=null;renderOverlay();beginEntryFollowUp();return;}
if(action==='terms-agree'&&sheet?.kind==='terms-updated'){void agreeToTerms(target);return;}
if(action==='legal-agreement'){open('legal-agreement',id==='vendor'?'vendor':'reseller');return;}
if(action==='account-delete'){open('account-delete');overlay.querySelector('[data-passcode-cell]')?.focus();return;}
if(action==='account-delete-cancel'){void cancelDeletion(target);return;}
if(action==='profile'){if(view!=='profile')profileReturn=view;view='profile';profileTab='overview';sheet=null;drawer=false;render();return;}if(action==='profile-back'){view=profileReturn;render();return;}if(action==='profile-overview'){profileTab='overview';render();return;}if(action==='profile-tiers'){if(view!=='profile')profileReturn=view;sheet=null;profileTab='tiers';view='profile';render();return;}if(action==='profile-details'){profileName=profile.username;profileError='';open('profile-details');return;}if(action==='profile-save'){if(!/^[a-zA-Z0-9._]{2,24}$/.test(profileName.trim())){profileError='Use 2 to 24 letters, numbers, dots or underscores.';const field=overlay.querySelector('#profile-name');field.setAttribute('aria-invalid','true');const error=overlay.querySelector('#profile-name-error');error.hidden=false;error.textContent=profileError;field.focus();return;}sheet=null;updateProfile({username:profileName.trim()});return;}if(action==='profile-toggle'){if(id==='theme')updateProfile({theme:theme==='dark'?'light':'dark'});else if((id==='hideBalance'||Object.hasOwn(P.notificationDefaults,id))){
  updateProfile({[id]:!profile[id]},{refresh:false});
  target.setAttribute('aria-checked',String(profile[id]));
  target.querySelector('.switch')?.classList.toggle('on',profile[id]);
  if(Object.hasOwn(P.notificationDefaults,id))syncNotificationButton();
}return;}if(['profile-security','profile-notifications','profile-support','profile-about'].includes(action)){open(action);return;}if(action==='profile-verify'){openTierReview(Number(id));return;}
if(action==='tier-review-back'){if(chatSetupOrigin){returnToSetupChat('Verification is still in progress. You can continue when you’re ready.');return;}tierReview=null;earnProfileReturn=false;render();return;}
if(action==='verification-agreement'&&sheet?.id==='approved'&&earnProfileReturn){close(()=>{if(eligibleFor(setupRole))showShopStage(hasEarnAccess(setupRole)?'checklist':'agreement');});return;}
if(action==='verification-next'&&sheet?.kind==='profile-verify'&&sheet.phase==='complete'){
  if(chatSetupOrigin&&!tierReady()){sheet=null;openTierReview(profile.tier+1);return;}
  close(()=>{
    if(!tierReady())openTierReview(profile.tier+1);
    else if(view==='shop'&&eligibleFor(setupRole))showShopStage(hasEarnAccess(setupRole)?'checklist':'agreement');
    else if(view==='shop')app.querySelector('[data-action="earn-verify-next"]')?.click();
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
if(action==='scan-pay'){if(scenarioMode)open('scan-pay');else startScanCamera();return;}if(action==='scan-open-camera'&&sheet?.kind==='scan-pay'){startScanCamera();return;}if(action==='scan-manual'&&sheet?.kind==='scan-pay'){applyScannedTransfer();return;}if(action==='scan-sample'&&scenarioMode&&sheet?.kind==='scan-pay'){applyScannedTransfer({bank:'Access Bank',accountNumber:'1234567890',scannedName:'Ada Okafor'});return;}if(action==='scan-capture'){void captureScan(target);return;}if(action==='scan-dismiss'){const task=M.findTask(state,id);if(!task||!scanMismatch(task))return;state=M.updateTask(state,id,{scanMismatchDismissed:true});state=M.verifyAccount(state,id);save();render({scroll:false});scrollToCard(id);return;}if(action==='request-confirm'&&sheet?.kind==='review'&&sheet.id===id){state=M.completeRequest(state,id);sheet=null;save();render();return;}if(action==='chat-beneficiaries'){const task=M.findTask(state,id);if(task)open('chat-beneficiaries',id,{contacts:task.kind==='send'?sendBeneficiaries():phoneBeneficiaries(),offset:0});return;}if(action==='chat-beneficiary-page'&&sheet?.kind==='chat-beneficiaries'){const offset=Number(id);if(Number.isInteger(offset)&&offset>=0&&offset<sheet.contacts.length){sheet.offset=offset;renderOverlay({animate:false});overlay.querySelector('.sheet-body')?.scrollTo(0,0);}return;}if(action==='chat-beneficiary-pick'&&sheet?.kind==='chat-beneficiaries'){const row=sheet.contacts[Number(id)];if(row&&sheet.viewOnly){const value=row.account||row.number;state=M.replyNote(state,row.name+' · '+[row.bank,value].filter(Boolean).join(' · '));sheet=null;save();render();}else if(row)applyChatBeneficiary(sheet.id,row,sheet.fromDevice);return;}if(action==='chat-phone-contact'){if(['airtime','data','voice'].includes(M.findTask(state,id)?.kind))open('chat-beneficiaries',id,{contacts:phoneBeneficiaries(),offset:0,phoneBook:true});return;}if(action==='chat-device-contacts'){void chooseDevicePhone(id);return;}if(action==='chat-fund-wallet'){open('add-money');return;}if(action==='dev-funding-account'){const stop=startButtonLoading(target),active=sheet;if(active)active.fundingError='';void moneyApi.fundingAccount().then(account=>{moneySummary={...moneySummary,funding:account};render({scroll:false});if(sheet)renderOverlay({animate:false});},error=>{if(active&&sheet===active){active.fundingError=error.message;renderOverlay({animate:false});}else showActionNotice(error.message,{error:true});}).finally(stop);return;}
if(action==='copy-account'){void copyWithFeedback(target,fundingDetails(scenarioMode)?.number||'',{success:'Account number copied.',failure:'Select the account number to copy.'});return;}if(action==='soon'){open('soon',id);return;}if(action==='attach'){open('attach');return;}if(action==='attach-camera'){overlay.querySelector('#file-camera')?.click();return;}if(action==='attach-library'){overlay.querySelector('#file-library')?.click();return;}if(action==='clear-attachment'){attachment=null;render({scroll:false});return;}if(action==='range'){rangeError='';open('range');return;}if(action==='generate-statement'){rangeError=M.rangeError(range.start,range.end);if(rangeError){renderOverlay();return;}state=M.makeStatement(state,range.start,range.end);save();sheet=null;view='chat';render();preparePdf(M.current(state).messages.at(-1).id);return;}if(action==='pdf'||action==='statement'){preparePdf(id);return;}if(action==='download-pdf'){if(pdfFile)downloadPdf(pdfFile);return;}if(action==='share'){shareStatement(id);return;}if(action==='dismiss'){state=M.dismissTask(state,id);save();render({scroll:false});announce('Removed from the purchase queue.');return;}if(action==='start-queued-purchase'){
  const next=M.startQueuedPurchase(state,id,true);
  if(next===state)return;
  state=next;activePurchaseId=id;stageChatCard(id);save();render();return;
}
if(action==='focus'||action==='queue'){promotePurchase(id);return;}if(action==='close'){if(sheet?.kind==='earn-complete')return;close();return;}if(action==='wallet'||(action==='chat'&&!id)){sheet=null;drawer=false;view=action;render();return;}if(action==='refresh'){refresh();return;}if(action==='choose'){const [taskId,key]=id.split(':');if(key==='bundle'&&!M.findTask(state,taskId)?.provider)return;sheet={kind:'choose',id:taskId,key};renderOverlay();return;}if(action==='select'){const [taskId,key,value]=id.split(':');state=M.updateTask(state,taskId,{[key]:value});if(key==='bank'&&M.findTask(state,taskId)?.kind==='send'&&/^\d{10}$/.test(String(M.findTask(state,taskId)?.accountNumber||'')))state=M.verifyAccount(state,taskId);save();close(()=>{patchPurchase(taskId);app.querySelector('[data-action="choose:'+taskId+':'+key+'"]')?.focus({preventScroll:true});});return;}if(action==='filter'&&sheet?.key==='bundle'){sheet.bundleFilter=id;overlay.querySelectorAll('.bundle-offer-tabs button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.action==='filter:'+id)));filterSelectionOptions();return;}if(action==='recipient'){
  const [taskId,who]=id.split(':');
  const task=M.findTask(state,taskId);
  if(typing||!task||!['draft','review'].includes(task.status)||!['me','other'].includes(who))return;
  activePurchaseId=taskId;sheet=null;
  send(who==='me'?'For me':'For someone else');return;
}if(action==='fail-next'){failNext=!failNext;renderOverlay();return;}if(action==='home'){chatSetupOrigin=null;if(voice.active)voice.stop();sheet=null;drawer=false;view='home';render();return;}if(action==='history'){focusReturn='history';drawer=true;renderOverlay();void refreshMenuOrders();return;}if(action==='new-chat'){state=M.newChat(state);drawer=false;view='chat';save();render();return;}if(action==='chat'){state=M.selectChat(state,id);activePurchaseId=null;walletPayment=null;drawer=false;view='chat';save();render();refreshChatOrderLinks();requestAnimationFrame(()=>{const thread=app.querySelector('.thread');if(thread)easeScroll(thread,thread.scrollHeight);});return;}if(action==='theme'){updateProfile({theme:theme==='light'?'dark':'light'});return;}if(action==='balance'){hidden=!hidden;const values=M.current(state).messages.map(chatBalanceValue).filter(value=>value!==null);app.querySelectorAll('.chat-reply-balance').forEach((el,i)=>{el.textContent=hidden?'••••••':'₦'+M.money(values[i]);});for(const mini of app.querySelectorAll('.mini-balance')){mini.querySelector('strong').innerHTML=bigBalance();const button=mini.querySelector('.icon-button');button.setAttribute('aria-label',hidden?'Show balance':'Hide balance');button.innerHTML=Icon(hidden?'EyeOff':'Eye');}for(const el of app.querySelectorAll('.home-hero .balance-value,.wallet-overview .balance-value'))el.innerHTML=bigBalance()+IB(hidden?'Show balance':'Hide balance','balance',hidden?'EyeOff':'Eye');return;}if(action==='resume'){view='chat';render();const t=M.activeTask(state);scrollToCard(t?.id);return;}
if(action==='prompt'){send(id);return;}if(action==='statement-prompt'){close(()=>send('Get statement'));return;}
if(action==='review'&&!checking&&M.findTask(state,id)){checking=id;render({scroll:false});later(()=>{state=M.review(state,id);checking=null;save();const t=M.findTask(state,id);if(t.status==='review'){sheet={kind:'review',id};render({scroll:false});}else{render({scroll:false});const feedback=app.querySelector(`[data-card="${id}"] .action-errors`);feedback?.focus({preventScroll:true});revealInThread(feedback);announce('Check the details below Review purchase.');}},400);return;}
if(action==='edit'){state=M.updateTask(state,id,{});if(walletPayment?.id===id){close(()=>{patchService();app.querySelector('.service-body input')?.focus({preventScroll:true});});return;}close(()=>{render({scroll:false});app.querySelector(`[data-card="${id}"] input`)?.focus();});return;}
if(action==='scenario-cancel'&&scenarioMode&&['auth','review'].includes(sheet?.kind)){state=M.cancel(state,sheet.id);sheet=null;render();return;}
if(action==='pay'){const t=M.findTask(state,id);if(!t||t.status!=='review')return;sheet={kind:!scenarioMode&&!hasPreviewPin()?'pin-setup':'auth',id,...(!scenarioMode&&!hasPreviewPin()?{}:{step:'pin'})};renderOverlay();return;}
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
if(action==='pin-setup-open'){open('pin-setup',id);return;}
if(action==='pin-setup-save'){savePaymentPin(sheet);return;}
if(action==='auth-digit'||action==='auth-delete'){
  if(sheet?.kind!=='auth'||sheet.step!=='pin'||sheet.checkingPin)return;
  const pin=sheet.pin||'';
  if(action==='auth-delete')sheet.pin=pin.slice(0,-1);
  else if(/^\d$/.test(id)&&pin.length<4)sheet.pin=pin+id;
  else return;
  updatePinDots(overlay.querySelector('.payment-code-cells'),sheet.pin.length);
  if(sheet.pin.length===4)void submitPaymentPin(sheet);
  return;
}
if(action==='auth-confirm'&&sheet?.kind==='auth'&&sheet.step==='pin'&&sheet.pin?.length===4){void submitPaymentPin(sheet);return;}
if(action==='success-done'){dismissSuccess(id||sheet?.id);return;}if(action==='success-receipt'){dismissSuccess(id);open('receipt',M.findTask(state,id).reference);return;}

if(devMode&&action==='check'&&!checking){const t=M.findTask(state,id);if(!t?.reference)return;checking=id;render({scroll:false});void moneyApi.refresh(t.reference).then(result=>{state=M.applyLive(state,id,result.transaction,result.balance);},error=>announce(error.message)).finally(()=>{checking=null;if(walletPayment?.id===id&&M.findTask(state,id)?.status==='paid')sheet={kind:'success',id};save();render({scroll:false});});return;}
if(action==='check'&&!checking){checking=id;render({scroll:false});later(()=>{const wasUncertain=M.findTask(state,id)?.status==='uncertain';state=M.settle(state,id);checking=null;if(walletPayment?.id===id&&M.findTask(state,id)?.status==='paid')sheet={kind:'success',id};save();render({scroll:false});if(wasUncertain&&M.findTask(state,id)?.status==='paid'){
  void awardDemoActivity(M.findTask(state,id));
  const card=app.querySelector('[data-celebration-id="'+id+'"]');
  if(card){revealInThread(card);if(!matchMedia('(prefers-reduced-motion: reduce)').matches){card.classList.add('just-acknowledged');card.insertAdjacentHTML('afterbegin',confetti());later(()=>{card.classList.remove('just-acknowledged');card.querySelector('.confetti')?.remove();},2400);}}
}announce('Demo status confirmed.');},800);return;}
if(action==='cancel'){state=M.cancel(state,id);sheet=null;save();render({scroll:false});return;}if(action==='verify-account'){if(checking)return;checking=id;render({scroll:false});scrollToCard(id);later(()=>{state=M.verifyAccount(state,id);checking=null;save();render({scroll:false});scrollToCard(id);},600);return;}if(action==='copy'){const chat=M.current(state),message=chat.messages.find(m=>m.id===id),text=message&&M.chatMessageText(chat,message);if(text)void copyWithFeedback(target,text,{success:'Message copied.',failure:'Select the message text to copy.'});return;}if(action==='share-receipt'){shareReceipt(id);return;}if(action==='skip'){state=M.skip(state,id);save();render({scroll:false});scrollToCard(focusTaskId());return;}if(action==='interrupt'){interrupt=!interrupt;renderOverlay();return;}if(action==='reset'){for(const timer of timers)clearTimeout(timer);timers.clear();state=M.fresh();sheet=null;drawer=false;typing=false;checking=null;view='home';save();render();return;}
if(['wallet','updates','account','add-money','settings','receipt','statement'].includes(action))open(action,id);
});
document.addEventListener('keydown',e=>{
 if(tourState&&!sheet){
  if(e.key==='Escape'){e.preventDefault();skipTour();return;}
  if(e.key==='Tab'){
    const dialog=overlay.querySelector('.tour-callout');
    if(!dialog)return;
    const els=[...dialog.querySelectorAll('button')].filter(el=>!el.disabled&&el.getClientRects().length);
    if(!els.length)return;
    const first=els[0],last=els.at(-1);
    if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog)){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    return;
  }
 }
 if(!sheet&&!drawer)return;if(e.key==='Escape'){if(sheet?.kind==='earn-complete'){e.preventDefault();return;}e.preventDefault();close();}if(e.key==='Tab'){const dialog=overlay.querySelector('[role=dialog]');const els=[...dialog.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(el=>el.tabIndex>=0&&!el.matches(':disabled')&&el.getClientRects().length),first=els[0],last=els.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement.getAttribute('role')==='dialog')){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}});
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
    catalogueProfitOnly,catalogueFromSmart,catalogueFromSuccess,catalogueFromChecklist,campaignDetailId,selectedOrder,orderOrigin,ordersRole,ordersSide,orderFilters,
    profileTab,profileReturn,vendorStage,earnProfileReturn,vendorListingFromEarn,vendorDeliveryOpen,serviceId,serviceReturn,txFilters,chatSellerOrigin,chatSellerScroll,scroll
  });}catch{}
}
function restoreNavigation(){if(scenarioMode)return null;
  if(!unlocked)return null;
  let saved;
  try{saved=readNavigation(sessionStorage,navigationAccount());}catch{}
  if(!saved)return null;
  view=saved.view;
  if(view==='shop'&&state.chats.some(chat=>chat.id===saved.chatSellerOrigin)){
    chatSellerOrigin=saved.chatSellerOrigin;chatSellerScroll=Number.isFinite(saved.chatSellerScroll)?saved.chatSellerScroll:0;
  }
  if(['analytics','catalogue'].includes(view)&&!hasEarnAccess('reseller'))view='wallet';
  shopTab=['smart','customers','links'].includes(saved.shopTab)&&hasEarnAccess('reseller')?saved.shopTab:'shop';
  customerId=shopTab==='customers'&&typeof saved.customerId==='string'?saved.customerId:'';
  if(shopTab==='customers')customerStatus='loading';
  shopItem=typeof saved.shopItem==='string'?saved.shopItem:null;
  setupRole=['vendor','reseller'].includes(saved.setupRole)?saved.setupRole:access.role;
  earnStage=['setup','checklist','agreement','roles','intro'].includes(saved.earnStage)?saved.earnStage:'';
  if(earnStage==='agreement'&&hasEarnAccess(setupRole))earnStage='setup';
  if(earnStage==='agreement'&&!['reseller','vendor'].includes(setupRole))earnStage='roles';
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
  catalogueFromChecklist=Boolean(saved.catalogueFromChecklist);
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
if(devMode)await startLiveMoney();
render();
if(unlocked){let arriving=false;try{arriving=sessionStorage.getItem('kamso-arrival')==='yes';sessionStorage.removeItem('kamso-arrival');}catch{}if(arriving)arriveAfterSignIn();}
if(accountDataFailed)announce('Your saved account data could not load. Reload to try again.');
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
  if(view==='shop'&&!isVendorShop()&&shopTab==='links')void refreshOrderLinks('reseller');
  if(view==='chat')refreshChatOrderLinks();
  if(isVendorShop()&&vendorShopTab==='links')void refreshOrderLinks('vendor');
  else if(isVendorShop()&&!['inventory','combined'].includes(vendorShopTab))void refreshVendorShop().then(()=>{if(view===resumedView)restoreNavigationScroll(resumedNavigation);});
  if(view==='analytics'||view==='wallet'||view==='shop')refreshEarnStats();
  if(view==='shop'&&hasEarnAccess('reseller'))void earn.refreshSmartAccess().then(()=>{if(view===resumedView&&!sheet){render({scroll:false});restoreNavigationScroll(resumedNavigation);}});
  if(view==='wallet')void ensureWelcomeCredits().then(()=>{if(view===resumedView&&!sheet)render({scroll:false});});
}
if(scenarioMode){
  if(scenarioId==='W13')state=M.reply(state,'Buy ₦100 MTN airtime for me');
  if(['W10','W12'].includes(scenarioId)){
    state=M.reply(state,'Buy ₦100 MTN airtime for me');
    const task=M.activeTask(state);
    const uncertain=scenarioId==='W12';
    state=M.settle(M.approve(M.review(state,task.id),task.id),task.id,uncertain);
    if(!uncertain)state=M.acknowledgeSuccess(state,task.id);
  }
  send(scenarioPrompts[scenarioId]);
}
else if(unlocked&&(!resumedNavigation||['home','wallet'].includes(view)))beginEntryFollowUp();
else if(unlocked&&!sheet&&needsTerms())open('terms-updated');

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
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&unlocked)void syncListingReviews();});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden||!unlocked||sheet)return;
  if(view==='shop'&&(isVendorShop()?vendorShopTab:shopTab)==='links')void refreshOrderLinks();
  if(view==='chat')refreshChatOrderLinks();
});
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

function rewardArrow(){return '<svg class="reward-arrow" viewBox="0 0 48 48" aria-hidden="true"><path d="M40 5C41 24 29 37 9 40"/><path d="M19 29 8 40l15 5"/></svg>';}
function rewardNudge(taps){
  const progress=taps/R.REWARD_TAPS*100;
  if(progress>=75)return ['You’re almost','there!'];
  if(progress>=50)return ['Just a little','more'];
  if(progress>=25)return ['Keep going,','don’t stop'];
  if(progress>0)return ['Nice start,','keep tapping'];
  return ['Keep tapping here','for a reward'];
}
function rewardPercent(taps){return Math.floor(taps/R.REWARD_TAPS*100)+'%';}
// Each tap makes the number hop, tipping left then right. Every quarter it jumps higher and throws confetti.
function bounceRewardPercent(box,taps){
  const number=box.firstElementChild,before=parseInt(number.textContent,10)||0,text=rewardPercent(taps),now=parseInt(text,10);
  if(number.textContent===text)return;
  number.textContent=text;
  if(now<=before||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const quarter=Math.floor(now/25)>Math.floor(before/25),tilt=(box.dataset.tilt=box.dataset.tilt==='1'?'-1':'1')*(quarter?12:6);
  number.getAnimations().forEach(move=>move.cancel());
  number.animate([{transform:'none'},{transform:'translateY('+(quarter?-14:-6)+'px) rotate('+tilt+'deg) scale('+(quarter?1.35:1.12)+')',offset:.35},{transform:'translateY(1px) scale(1.04,.94)',offset:.7},{transform:'none'}],{duration:quarter?460:240,easing:'ease-out'});
  if(!quarter)return;
  ['#fbbf24','#a78bfa','#34d399','#f0abfc','#60a5fa','#fbbf24','#2b1150','#f472b6'].forEach((color,i,all)=>{
    const spark=document.createElement('i'),angle=i/all.length*Math.PI*2-.4;
    spark.className='reward-spark';spark.style.setProperty('--c',color);box.append(spark);
    spark.animate([{transform:'scale(.3)',opacity:1},{transform:'translate('+Math.cos(angle)*46+'px,'+Math.sin(angle)*34+'px) rotate(200deg) scale(1)',opacity:1,offset:.6},{transform:'translate('+Math.cos(angle)*54+'px,'+(Math.sin(angle)*40+16)+'px) rotate(320deg) scale(.4)',opacity:0}],{duration:700,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'}).finished.finally(()=>spark.remove()).catch(()=>{});
  });
}
function rewardPointer(taps){const [first,second]=rewardNudge(taps);return '<span class="reward-discovery'+(taps?' is-active':'')+'" aria-hidden="true"><span class="reward-percent"><b>'+rewardPercent(taps)+'</b></span><span class="reward-discovery-text"><span>'+first+'</span><span>'+second+'</span></span>'+rewardArrow()+'</span>';}
function rewardHint(){
  const r=R.rewardStatus(state);
  if(r.claimed||!r.taps)return '';
  if(r.unlocked)return 'Your reward is ready. Tap your name to receive it.';
  const progress=Math.floor(r.taps/R.REWARD_TAPS*100);
  return progress+'% unlocked';
}
function updateRewardHint(){const r=R.rewardStatus(state);app.querySelector('.reward-name-wrap')?.classList.toggle('is-tapping',r.taps>0&&!r.unlocked);if(r.claimed||r.unlocked)app.querySelector('.reward-discovery')?.remove();const pointer=app.querySelector('.reward-discovery');if(pointer){const lines=rewardNudge(r.taps),text=pointer.querySelector('.reward-discovery-text');pointer.classList.toggle('is-active',r.taps>0);bounceRewardPercent(pointer.querySelector('.reward-percent'),r.taps);if(text.firstChild.textContent!==lines[0]){[...text.children].forEach((line,i)=>line.textContent=lines[i]);text.animate?.([{transform:'translateY(0) scale(1)'},{transform:'translateY(-7px) scale(1.08)'},{transform:'translateY(0) scale(1)'}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:360,easing:'ease-out'});}}const hint=app.querySelector('#reward-hint');if(hint)hint.textContent=rewardHint();app.querySelector('.reward-name-wrap')?.style.setProperty('--reward-progress',r.claimed?0:r.taps/R.REWARD_TAPS);}
function rewardTone(celebrate=false){if(!rewardSound)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;rewardAudio??=new Audio();rewardAudio.resume().catch(()=>{});const tones=celebrate?[523.25,659.25,783.99]:[360+R.rewardStatus(state).taps*65];tones.forEach((frequency,i)=>{const oscillator=rewardAudio.createOscillator(),gain=rewardAudio.createGain(),at=rewardAudio.currentTime+i*.085;oscillator.type='sine';oscillator.frequency.value=frequency;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.035,at+.008);gain.gain.exponentialRampToValueAtTime(.001,at+(celebrate ? .28 : .065));oscillator.connect(gain);gain.connect(rewardAudio.destination);oscillator.start(at);oscillator.stop(at+(celebrate ? .3 : .075));});}catch{}}
function tapDailyReward(){if(rewardUnlocking||rewardClaiming)return;const before=R.rewardStatus(state);if(before.claimed){open('reward');return;}if(before.unlocked){openReward();return;}state=R.tapReward(state);save();updateRewardHint();rewardTone();clearTimeout(rewardTapTimer);rewardTapTimer=setTimeout(updateRewardHint,R.REWARD_PAUSE+1);if(!R.rewardStatus(state).unlocked)return;clearTimeout(rewardTapTimer);rewardUnlocking=true;keepUnlocked();refreshResumeTasks();rewardTone(true);later(()=>{rewardUnlocking=false;if(view==='home')openReward();},matchMedia('(prefers-reduced-motion: reduce)').matches?0:850);}
// Shows what the markup does to the vendor's own products before anything is saved.
function resellPreview({vendorId,percent}){
  const own=ownOffers(vendorId),value=Number(String(percent).trim());
  if(!own.length)return '<p class="small muted">Publish a product to your inventory first.</p>';
  if(!validMarkup(value))return '<p class="small muted">Your markup starts from '+MIN_MARKUP_PERCENT+'%. For '+esc(own[0].title)+' that’s at least '+naira(markupPrice(own[0],MIN_MARKUP_PERCENT)/100)+'.</p>';
  return '<dl>'+own.slice(0,4).map(offer=>'<div class="fact"><dt>'+esc(offer.title)+'</dt><dd>'+naira(offer.supplyKobo/100)+' → '+naira(markupPrice(offer,value)/100)+'</dd></div>').join('')+'</dl>'+
    '<p class="small muted">Applies to '+(own.length===1?'your product':'all '+own.length+' products')+'. New products join at the same markup. Change single prices later in My Shop.</p>';
}
// The server keeps each unlocked day, so a credit that isn't claimed today can still be claimed later.
let rewardKeeping=null;
function keepUnlocked(){
  if(scenarioMode||rewardKeeping)return;
  rewardKeeping=earn.unlockDaily(R.rewardDay()).catch(()=>{}).finally(()=>{rewardKeeping=null;});
}
// What the server knows, plus today from this browser when the server hasn't heard yet.
function rewardRecord(){
  const saved=earn.rewardRecord()||{days:[],since:''},now=R.rewardStatus(state);
  const days=saved.days.some(item=>item.day===now.day)||!now.unlocked&&!now.claimed?saved.days:[{day:now.day,claimed:now.claimed},...saved.days];
  return {days,since:saved.since};
}
function syncRewards(){
  const record=earn.rewardRecord(),now=R.rewardStatus(state);
  if(!record)return;
  const next=R.syncReward(state,record.days);
  if(next!==state){state=next;save();}
  else if(now.unlocked&&!now.claimed&&!record.days.some(item=>item.day===now.day))keepUnlocked();
  if(view==='home'&&!sheet&&!drawer){updateRewardHint();refreshResumeTasks();}
}
function openReward(){open('reward');}
async function receiveDailyReward(button){
  if(rewardClaiming||sheet?.kind!=='reward')return;
  const active=sheet;
  rewardClaiming=true;
  const stopLoading=startButtonLoading(button);
  try{
    await rewardKeeping;
    const now=R.rewardStatus(state);
    // Only the days the server paid for are celebrated, so the message always matches the balance.
    const {added,claimedDays}=await earn.claimDaily(now.unlocked&&!now.claimed?now.day:'');
    syncRewards();
    active.claimed=claimedDays;active.error='';
    announce(added?added+(added===1?' credit':' credits')+' added.':'You already claimed this credit.');
  }catch{active.error='Could not claim your credit. Try again.';}
  finally{
    rewardClaiming=false;stopLoading();
    if(sheet===active){renderOverlay({animate:false});overlay.querySelector('.sheet-footer .button.primary')?.focus({preventScroll:true});}
    if(view==='wallet'||view==='home')refreshCreditsBehind();
  }
}

function promotePurchase(id){const currentChat=state.current,positions=new Map([...app.querySelectorAll('.active-purchase-stack [data-card],.active-purchase-stack [data-queue-task]')].map(el=>[el.dataset.card||el.dataset.queueTask,el.getBoundingClientRect().top]));const owner=state.chats.find(c=>c.tasks.some(t=>t.id===id));if(!owner)return;state=M.selectChat(state,owner.id);if(M.findTask(state,id)?.dismissed){state=JSON.parse(JSON.stringify(state));M.findTask(state,id).dismissed=false;}activePurchaseId=id;view='chat';save();render({scroll:false});const target=app.querySelector('[data-card="'+id+'"]')||app.querySelector('[data-queue-task="'+id+'"]');const thread=target?.closest('.thread');if(target)target.style.animation='none';const destination=target&&thread?target.getBoundingClientRect().top-thread.getBoundingClientRect().top+thread.scrollTop-16:null;if(owner.id===currentChat&&!matchMedia('(prefers-reduced-motion: reduce)').matches){for(const el of app.querySelectorAll('.active-purchase-stack [data-card],.active-purchase-stack [data-queue-task]')){el.style.animation='none';const before=positions.get(el.dataset.card||el.dataset.queueTask),after=el.getBoundingClientRect().top;if(before!==undefined&&Math.abs(before-after)>1)el.animate([{transform:`translateY(${before-after}px)`,opacity:.65},{transform:'translateY(0)',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.7,.2,1)'});}}if(target&&thread)easeScroll(thread,destination);}

function notificationButton(){const unread=notificationEntries().filter(entry=>!entry.read).length;return IB(unread?'Notifications, '+unread+' unread':'Notifications','updates','Bell').replace('class="icon-button"','class="icon-button notification-button"').replace('</button>',(unread?'<span class="notification-count" aria-hidden="true">'+unread+'</span>':'')+'</button>');}
function syncNotificationButton(){for(const button of app.querySelectorAll('[data-action="updates"]')){const template=document.createElement('template');template.innerHTML=notificationButton();button.replaceWith(template.content.firstElementChild);}}
function persistRewardReminders(next){try{localStorage.setItem(R.REMINDER_STORE,JSON.stringify(next));return true;}catch{return false;}}
// The page under the sheet: Home's cards and name, or the wallet's credit count.
function refreshCreditsBehind(){
  if(view==='home'){updateRewardHint();refreshResumeTasks();return;}
  const pill=app.querySelector('.wallet-credit-pill:not(.wallet-earnings-pill)');
  if(pill)pill.outerHTML=creditsTile();
}
function setRewardReminder(button){if(sheet?.kind!=='reward'||R.rewardReturnInfo(state,rewardReminders).ready)return;button.disabled=true;button.setAttribute('aria-busy','true');const next=R.scheduleReminder(R.restoreReminders(stored(R.REMINDER_STORE)));if(persistRewardReminders(next)){rewardReminders=next;sheet.reminderError='';sheet.claimed=null;renderOverlay({animate:false});overlay.querySelector('.sheet-footer [data-action="close"]')?.focus({preventScroll:true});announce('Reminder set on this browser. Open Aksistant after midnight, Lagos time, and check Notifications.');}else{sheet.reminderError='storage';renderOverlay({animate:false});overlay.querySelector('[data-action="reward-remind"]')?.focus({preventScroll:true});}}
function tickRewardReturn(){if(document.hidden)return;const next=R.deliverReminders(rewardReminders,state);if(next!==rewardReminders&&persistRewardReminders(next)){const hasNew=next.notifications.length>rewardReminders.notifications.length;rewardReminders=next;syncNotificationButton();if(hasNew&&profile.rewardUpdates){if(sheet?.kind==='updates')renderOverlay({animate:false});announce('Your daily reward is ready. Open Notifications to see it.');}}if(sheet?.kind!=='reward'||rewardClaiming)return;const line=overlay.querySelector('[data-reward-next]');if(!line)return;if(R.rewardReturnInfo(state,rewardReminders).ready){sheet.claimed=null;renderOverlay({animate:false});announce('A new daily credit is ready to unlock.');return;}const text=nextCreditText(state,rewardReminders);if(line.textContent!==text)line.textContent=text;}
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

function filterSelectionOptions(){
 const rows=[...overlay.querySelectorAll('.selection-option')];
 const query=(overlay.querySelector('#option-search')?.value||'').trim().toLowerCase();
 const task=sheet?.key==='bundle'?M.findTask(state,sheet.id):null;
 const affordable=task&&sheet.bundleFilter==='affordable';
 for(const row of rows){
  const offer=affordable?M.CATALOG[task.kind]?.find(item=>item.id===row.dataset.value):null;
  row.hidden=!row.textContent.toLowerCase().includes(query)||Boolean(offer&&offer.amount*100>state.balance);
 }
 const empty=overlay.querySelector('.selection-empty');
 if(!empty)return;
 empty.hidden=rows.some(row=>!row.hidden);
 if(task)empty.textContent=!rows.length?'This provider has no bundles available.':query?'No bundles match this search. Try another term or change the filter.':'No bundles fit your available balance. Select All offers to see other bundles.';
}

// Delete my account: the sign-in passcode confirms the request; staff close the account within 30 days.
overlay.addEventListener('submit',async event=>{
  if(event.target.id!=='account-delete-form'||sheet?.kind!=='account-delete')return;
  event.preventDefault();
  const active=sheet,form=event.target,status=form.querySelector('[role=alert]');
  if(active.saving)return;
  const passcode=[...form.querySelectorAll('[data-passcode-cell]')].map(cell=>cell.value).join('');
  if(!/^\d{6}$/.test(passcode)){status.textContent='Enter your six digit passcode.';return;}
  active.saving=true;const stop=startButtonLoading(overlay.querySelector('[form="account-delete-form"]'));
  try{
    if(integratedAccountAuth)previewAccount={...previewAccount,...await accountRequest('delete-request',{passcode})};
    else{
      if(!await matchPreviewAccount(previewAccount.phone,passcode))throw Error('That passcode didn’t match.');
      const updated=updatePreviewAccount(previewAccount.phone,{deletionRequestedAt:Date.now()});
      if(!updated)throw Error('Could not save your request in this browser.');
      previewAccount=updated;
    }
    if(sheet!==active)return;
    sheet=null;render({scroll:false});announce('Deletion requested. We’ll close your account within 30 days.');
  }catch(error){if(sheet===active){status.textContent=error.message||'Could not send your request. Try again.';form.querySelectorAll('[data-passcode-cell]').forEach(cell=>cell.value='');form.querySelector('[data-passcode-cell]')?.focus();}}
  finally{active.saving=false;stop();}
});
async function cancelDeletion(control){
  const stop=startButtonLoading(control);
  try{
    if(integratedAccountAuth)previewAccount={...previewAccount,...await accountRequest('delete-cancel',{})};
    else{const updated=updatePreviewAccount(previewAccount.phone,{deletionRequestedAt:0});if(!updated)throw Error();previewAccount=updated;}
    render({scroll:false});announce('Deletion cancelled. Your account stays open.');
  }catch{announce('Could not cancel the request. Try again.');}
  finally{stop();}
}
overlay.addEventListener('submit',async event=>{
  if(event.target.id!=='shop-brand-form'||sheet?.kind!=='shop-brand')return;
  event.preventDefault();
  const active=sheet,form=event.target,fields=new FormData(form),file=fields.get('logo');
  const status=form.querySelector('[role=alert]');
  if(file?.size>logoMaxBytes){status.textContent='This logo is larger than 500 KB. Choose a smaller image.';return;}
  if(file?.size&&!logoMimeTypes.includes(file.type)){status.textContent='Choose a JPG, PNG or WebP image.';return;}
  const stop=startButtonLoading(overlay.querySelector('[form="shop-brand-form"]'));
  try{
    let logo=fields.has('removeLogo')?'':active.brand.logo;
    if(file?.size)logo=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});
    const response=await fetch('./api/shop-brand',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:active.id,name:fields.get('name'),color:fields.get('color'),logo})});
    if(!response.ok)throw Error();
    if(sheet!==active)return;
    setBrandStep(active.id,'done');
    close(view==='shop'?()=>render({scroll:false}):null);
    showActionNotice('Branding saved.');
  }catch{if(sheet===active)status.textContent='Could not save branding. Try again.';}
  finally{stop();}
});
// Aksistant Dev: count time in Chat mode and Wallet mode for Aksistant Admin (counts only; see usage-client.mjs).
if(devMode)startUsage();
