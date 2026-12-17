import {brandLogo,brandShapes} from './brand.mjs';
import {deviceAuthAvailable,deviceAuthSettings,verifyDeviceAuth} from './preview-device-auth.mjs';
import {icon3d} from './icon3d.mjs?v=3d7';
import {showLoading} from './flow-motion.mjs';
import {stepProgress,escapeHTML as esc} from './ui-components.mjs';
import {savePin,hasPreviewPin,verifyPreviewPin} from './preview-pin.mjs';
import {createPreviewAccount,publicAccount,matchPreviewAccount,previewPhone,readPreviewAccount,resetPreviewPassword,updatePreviewAccount} from './preview-account.mjs';
import {startButtonLoading} from './button-feedback.mjs';
import {accountRequest,integratedAccountAuth,phoneError,phoneToken,sendPhoneCode} from './firebase-phone.mjs';
import {welcomePanel} from './onboarding-view.mjs';
import {TERMS,DATA_CHECK} from './legal.mjs';
import {termsSheet} from './legal-view.mjs';
import {connected,devMode} from './dev-mode.mjs';
import {checksApi} from './money-client.mjs';
import {welcomeCarousel,startWelcomeCarousel} from './welcome-carousel.mjs?v=tone3';

import {previewCode,verificationCodeBody,verificationCodeInstruction,verificationSubmit,bindVerificationCode} from './preview-verification.mjs?v=phone-code-subtitle';

const steps=['Phone','Passcode','Wallet','PIN'];
const backTo={details:'welcome','phone-code':'details',passcode:'phone-code',identity:'signup-offers','identity-photo':'identity','selfie-camera':'identity-photo','verified-details':'identity','login-passcode':'details',existing:'details',missing:'welcome','recover-phone':'login-passcode','recover-code':'recover-phone','recover-password':'login-passcode','recover-pin':'login-passcode','recover-bvn':'login-passcode'};
// Only the last four digits: enough for the member to recognise their number.
const lastFour=phone=>String(phone||'').slice(-4);
const pinStages=['login-passcode'];
// The national part of a Nigerian number: +234, 234 or a leading 0 removed.
export const nationalNumber=value=>String(value||'').replace(/[\s()-]/g,'').replace(/^(\+?234|0)(?=\d{10}$)/,'');

// Digit fields shared by the sign in passcode and the payment PIN: dots, a show button and
// a confirmation that must match.
export function digitField(Icon,id,label,autocomplete,digits,value=''){
 const dots=Array.from({length:digits},(_,index)=>index<value.length?'<span class="filled"></span>':'<span></span>').join('');
 return `<div class="entry-field"><label for="entry-${id}">${label}</label><div class="entry-passcode-row"><div class="entry-passcode-pill"><input id="entry-${id}" name="${id}" type="password" autocomplete="${autocomplete}" inputmode="numeric" pattern="[0-9]{${digits}}" data-passcode-dots maxlength="${digits}" value="${esc(value)}" required><div class="pin-dots passcode-dots" aria-hidden="true">${dots}</div></div><button type="button" class="entry-password-toggle" data-password-toggle="${id}" aria-controls="entry-${id}" aria-label="Show ${label.toLowerCase()}">${Icon('Eye')}</button></div></div>`;
}
export function syncDigitDots(input){
 const digits=input.value.replace(/[^0-9]/g,'').slice(0,input.maxLength);
 if(input.value!==digits)input.value=digits;
 for(const [index,dot] of [...input.nextElementSibling.children].entries()){
  dot.classList.toggle('filled',index<digits.length);
  dot.textContent=input.type==='text'?(digits[index]||''):'';
 }
}
export function toggleDigits(Icon,control){
 const input=control.closest('.entry-field').querySelector('input');
 const show=input.type==='password';
 input.type=show?'text':'password';
 control.innerHTML=Icon(show?'EyeOff':'Eye');
 control.setAttribute('aria-label',(show?'Hide':'Show')+' '+input.labels[0].textContent.toLowerCase());
 if(input.matches('[data-passcode-dots]'))syncDigitDots(input);
}
// Moves on once the first field is full, shows a mismatch straight away and
// keeps the button off until the two match.
export function bindDigitPair(form,{cta=form.querySelector('[type="submit"]'),message=form.querySelector('[data-entry-error]')}={}){
 const [first,second]=form.querySelectorAll('[data-passcode-dots]');
 if(!second)return;
 const length=first.maxLength;
 let previous=first.value.length;
 const check=()=>{
  const full=second.value.length===length,match=full&&first.value===second.value;
  second.setAttribute('aria-invalid',String(full&&!match));
  first.removeAttribute('aria-invalid');
  message.textContent=full&&!match?'Enter the same '+length+' digits again.':'';
  second.closest('.entry-field').classList.toggle('is-matched',match);
  cta.disabled=!match;
 };
 first.addEventListener('input',()=>{
  const typed=first.value.length;
  check();
  if(typed===length&&previous<length)second.focus({preventScroll:true});
  previous=typed;
 });
 second.addEventListener('input',check);
 check();
}

export function signIn(root,{Icon,onUnlock,setupAccount,setupKind,beginSignup=false,returning=null,onSwitchAccount=null}){
 const integrated=integratedAccountAuth&&!setupAccount;
 let account=integrated?null:readPreviewAccount();

 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const logo=()=>brandLogo();
 // Splash: a big mascot blinks, settles into the A, then the rest of the name is revealed to its right.
 const splashLogo=()=>`<svg class="splash-logo" viewBox="${brandShapes.view}" role="img" aria-label="Aksistant"><path class="splash-a" d="${brandShapes.mark}"/><path class="splash-word" d="${brandShapes.letters}"/><g transform="translate(485 306.5)"><g class="splash-mascot"><path d="${brandShapes.reply}" transform="translate(-485 -306.5)"/><g class="splash-eyes"><ellipse class="splash-eye" cx="-42" cy="-6" rx="17" ry="28"/><ellipse class="splash-eye" cx="46" cy="-6" rx="17" ry="28"/></g></g></g></svg>`;
 const contact={firstName:'',lastName:'',email:'',phone:setupAccount?.phone||''};
 let identityMethod='BVN',identityVerified=false,activationFlow=setupKind==='wallet',signupAccount=setupAccount||null,offerDialog=null;
 let phoneVerified=false,challenge,disposeCode,recoveryPhone='',recoveryVerified=false;
 let confirmation,verifiedToken;
 // Passcode reset: with an active wallet, the SMS code is followed by the payment PIN or a selfie matched to the BVN.
 let recoveryOptions=null,recoveryTicket='',recoverySelfie=false;
 let stage=setupAccount?(setupKind==='wallet'?'identity':'create'):beginSignup?'details':reducedMotion?'welcome':'splash',pin='',busy=false,disposed=false;
 let splashTimer,entryLoading=false;
 // What brings you to Aksistant: asked once the account exists, so the answer is kept even if they stop later.
 let purposes=[],createdAccount=null;
 // Reopening Aksistant while still signed in asks for the passcode first, greeting the member by username.
 if(returning?.phone&&!setupAccount&&!beginSignup){account={...(account||{}),phone:returning.phone,signInMethod:'passcode'};contact.phone=returning.phone;stage='login-passcode';}
 else returning=null;
 // Wallet activation (Tier 1): BVN, then a live selfie matched to the BVN photo, then "You’re verified".
 // Dev uses Dojah's own full-screen check when a flow is configured, otherwise Aksistant's full-screen camera
 // sent to Dojah. The design sandbox runs the same screens with the camera and sample details.
 const realChecks=devMode&&connected.has('checks');
 let bvn='',bvnDetails=null,selfieStream=null,hostedCheck=null;
 const stopSelfie=()=>{selfieStream?.getTracks().forEach(track=>track.stop());selfieStream=null;};
 const legalName=details=>[details.firstName,details.middleName,details.lastName].filter(Boolean).join(' ');
 // Dojah sends dates as 1990-03-14 or 28-Jun-2000; both show as "14 March 1990".
 const birthDate=value=>{
  const short=/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/.exec(value);
  const month=short?['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(short[2].toLowerCase()):-1;
  const date=month>=0?new Date(Date.UTC(+short[3],month,+short[1])):/^\d{4}-\d{2}-\d{2}/.test(value)?new Date(value):null;
  return date&&!isNaN(date)?date.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):value;
 };

 function go(next,{loading=true}={}){
  if(busy||disposed||entryLoading)return;
  stage=next;
  pin='';
  disposeCode?.();
  stopSelfie();
  if(next==='recover-phone'||next==='welcome'||next==='login-passcode'){recoveryVerified=false;recoveryTicket='';recoverySelfie=false;}
  if(next==='welcome'||next==='details'){phoneVerified=false;identityVerified=false;verifiedToken=undefined;}
  if(next==='phone-code'||next==='recover-code')challenge=integrated?{remote:true,issued:Date.now()}:previewCode(challenge?.value);
  draw();
  const focusHeading=()=>{if(!disposed&&!root.querySelector('dialog[open]'))root.querySelector('[data-entry-heading]')?.focus({preventScroll:true});};
  if(!loading||reducedMotion){focusHeading();return;}
  entryLoading=true;
  const page=root.querySelector('.sign-in');
  const title=page?.querySelector('[data-entry-heading]')?.textContent;
  showLoading(page,title?'Loading '+title:'Loading Aksistant',{duration:['identity-photo','selfie-camera','verified-details'].includes(next)?550:350,controls:true,onReady:()=>{
    entryLoading=false;
    focusHeading();
  }});
 }

 const heading=title=>`<h1 data-entry-heading tabindex="-1">${title}</h1>`;
 const button=(label,next,primary)=>`<button class="button ${primary?'primary':'secondary entry-secondary'}" type="button" data-entry-next="${next}">${label}</button>`;
 const submit=text=>`<button class="button primary" type="submit">${text} ${Icon('ArrowRight')}</button>`;
 const error=()=>'<p class="entry-error" data-entry-error role="alert"></p>';
 const field=(id,label,attrs,value='')=>`<div class="entry-field"><label for="entry-${id}">${label}</label><input id="entry-${id}" name="${id}" ${attrs} value="${esc(value)}" required></div>`;
 const passwordField=(id,label,autocomplete,digits)=>digitField(Icon,id,label,autocomplete,digits);
 const form=(fields,cta,footer='')=>`<form class="entry-form" novalidate>${fields}${integrated?'<div data-phone-recaptcha></div>':''}${error()}${footer?`<div class="entry-form-footer">${footer}${submit(cta)}</div>`:submit(cta)}</form>`;
 // Aksistant's terms: agreed by continuing on the phone screen, and recorded when the account is created.
 const termsLink=(tab,label)=>`<button type="button" class="terms-link" data-terms="${tab}">${label}</button>`;
 const termsLine=()=>`<p class="terms-line">By continuing, you agree to Aksistant’s ${termsLink('terms','Terms of Use')} and ${termsLink('privacy','Privacy Policy')}.</p>`;
 // A BVN and a selfie are checked only after the member ticks this themselves. Asked once per version.
 let dataConsent=false;
 const consentGiven=()=>(signupAccount||setupAccount)?.agreements?.dataCheck?.version===DATA_CHECK.version;
 const consentBox=()=>consentGiven()?'':`<label class="terms-consent"><input type="checkbox" name="consent" data-consent${dataConsent?' checked':''}><span>I allow Aksistant and its verification partner to check my BVN and selfie, as set out in the ${termsLink('privacy','Privacy Policy')}.</span></label>`;
 let termsDialog=null;
 function openTerms(tab){
  termsDialog?.remove();
  const sheet=termsSheet(tab,Icon);
  const dialog=document.createElement('dialog');
  dialog.className='sheet entry-verification-dialog entry-terms';
  dialog.dataset.sheetSurface='inset';
  dialog.setAttribute('aria-labelledby','terms-title');
  dialog.innerHTML=`<header class="sheet-header"><div class="sheet-heading"><h2 id="terms-title">${sheet.title}</h2><p class="sheet-subtitle">${sheet.subtitle}</p></div><button class="icon-button" type="button" aria-label="Close" data-terms-close>${Icon('X')}</button></header><div class="sheet-body">${sheet.body}</div>`;
  root.append(dialog);
  termsDialog=dialog;
  const opener=document.activeElement;
  const close=()=>{dialog.close();dialog.remove();if(termsDialog===dialog)termsDialog=null;if(opener?.isConnected)opener.focus({preventScroll:true});};
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  dialog.addEventListener('click',event=>{
   const tabButton=event.target.closest('[data-action^="terms-tab:"]');
   if(tabButton){dialog.querySelector('.sheet-body').innerHTML=termsSheet(tabButton.dataset.action.slice(10),Icon).body;dialog.querySelector('[aria-selected=true]')?.focus();return;}
   if(event.target===dialog||event.target.closest('[data-terms-close]'))close();
  });
  dialog.showModal();
 }
 async function recordConsent(){
  const phone=(signupAccount||setupAccount)?.phone;
  if(integratedAccountAuth){
   const saved=await accountRequest('agree',{doc:'data-check',version:DATA_CHECK.version});
   if(signupAccount)signupAccount={...signupAccount,agreements:saved.agreements};
   return;
  }
  const updated=updatePreviewAccount(phone,{agreements:{dataCheck:{version:DATA_CHECK.version,at:Date.now()}}});
  if(!updated)throw Error('Could not save your answer in this browser.');
  if(signupAccount)signupAccount=updated;
 }
 const back=()=>!backTo[stage]&&!(setupAccount&&stage==='create')?'':`<button class="icon-button entry-back" type="button" data-entry-back aria-label="Back">${Icon('ArrowLeft')}</button>`;
 const entryTop=step=>step?`<header class="entry-top progress-controls">${back()}${stepProgress(step,steps)}</header>`:back();
 const formPage=(title,help,body,step=0)=>`<section class="sign-in registration-screen entry-pattern entry-stage-${stage}">${entryTop(step)}
  <div class="sign-in-intro">${illustrated.includes(stage)
   ?welcomePanel(title,help,icon3d(stageIcons[stage]),{page:true})
   :`${heading(title)}<p class="sign-in-demo">${help}</p>`}${body}</div></section>`;
 // Pages that open with the illustrated purple panel, like Welcome to Aksistant.
 const illustrated=['details','identity','identity-photo','verified-details'];
 const stageIcons={details:'phone-chat',identity:'wallet-shield','identity-photo':'camera-scan','verified-details':'shield-tick'};

 function explanation(){
  const existing=stage==='existing';
  const url=new URL(location.href);
  const localPreview=url.hostname==='127.0.0.1'||url.hostname==='localhost'||url.hostname.endsWith('.localhost');
  if(localPreview&&existing)url.hostname='preview-'+crypto.randomUUID()+'.localhost';
  const replay=localPreview&&existing?`<a class="button primary" href="${esc(url.href)}" target="_blank" rel="noopener">Open a fresh preview</a>`:'';
  const help=existing?(localPreview?'This number differs from the account saved in this browser. Use the saved account’s phone number or open a fresh preview.':'This number differs from the account saved in this browser. Use the saved account’s phone number or open a private window to register.'):'Create a preview account to sign in on this browser.';
  return `<section class="sign-in entry-explanation">${back()}<div class="sign-in-intro">${heading(existing?'Try signup again':'Set up Aksistant on this device')}
    <p class="sign-in-demo">${help}</p></div><div class="entry-actions">${existing?replay+button('Try another number','details',!replay):button('Get started','details',true)}</div></section>`;
 }

 function showCompletion(title,detail,label,next){
  const dialog=document.createElement('dialog');
  dialog.className='sheet entry-verification-dialog entry-completion';
  dialog.dataset.sheetSurface='inset';
  dialog.setAttribute('aria-label',title);
  dialog.innerHTML='<div class="sheet-body"><div class="success-state kamso-completion"><div class="success-badge">'+Icon('Check')+'</div>'+'<h2>'+title+'</h2><p>'+detail+'</p></div></div><footer class="sheet-footer"><button class="button primary" type="button">'+label+'</button></footer>';
  root.append(dialog);
  dialog.addEventListener('cancel',event=>event.preventDefault());
  dialog.querySelector('button').onclick=()=>{dialog.close();next();};
  dialog.showModal();
  if(!reducedMotion){const action=dialog.querySelector('button');action.disabled=true;showLoading(dialog.querySelector('.sheet-body'),'Loading confirmation',{duration:350,controls:true,onReady:()=>{action.disabled=false;action.focus({preventScroll:true});}});}
 }
 // After the last passcode digit, a centred pop-up (like payment processing) checks it, then shows Access granted.
 function checkingDialog(){
  const dialog=document.createElement('dialog');
  dialog.className='sheet entry-verification-dialog entry-checking';
  dialog.dataset.sheetSurface='inset';
  dialog.setAttribute('aria-label','Checking your passcode');
  dialog.innerHTML='<div class="sheet-body"><div class="success-state processing-state" role="status"><div class="processing-ring">'+Icon('LoaderCircle')+'</div><h2>Checking…</h2><p>Confirming your passcode.</p></div></div>';
  root.append(dialog);
  dialog.addEventListener('cancel',event=>event.preventDefault());
  dialog.showModal();
  const remove=()=>{if(dialog.open)dialog.close();dialog.remove();};
  return {
   dismiss:remove,
   granted(next){
    dialog.setAttribute('aria-label','Access granted');
    dialog.querySelector('.sheet-body').innerHTML='<div class="success-state kamso-completion" role="status"><div class="success-badge">'+Icon('Check')+'</div><h2>Access granted</h2><p>Opening Aksistant…</p></div>';
    setTimeout(()=>{if(!disposed)next();},reducedMotion?150:750);
   }
  };
 }
 async function checkPasscode(work){
  busy=true;
  const checking=checkingDialog();
  try{
   const [result]=await Promise.allSettled([Promise.resolve().then(work),new Promise(resolve=>setTimeout(resolve,reducedMotion?0:600))]);
   if(result.status==='rejected')throw result.reason;
   if(!result.value)checking.dismiss();
   return {value:result.value,checking};
  }catch(error){checking.dismiss();throw error;}
  finally{busy=false;}
 }
 function purposePage(){
  // Each choice has a 3D icon on a dotted panel; the panel turns brand purple and the icon plays when chosen.
  const art={resell:'chart',vendor:'bag',pay:'phone-coin'};
  const options=[
   ['resell','TrendingUp','Resell products','Earn on vendors’ products. No stock needed.'],
   ['vendor','ShoppingBag','Sell my own products','List your stock. Resellers sell it too.'],
   ['pay','Wallet','Pay and manage money','Send money, pay bills, buy airtime.']
  ];
  const chosen=purposes[0]||'';
  return `<section class="sign-in entry-pattern entry-stage-purpose"><div class="sign-in-intro">${heading('What brings you to Aksistant?')}<p class="sign-in-demo">Pick the main one. You can still do everything else, this just sets what you see first.</p>
   <div class="purpose-options" role="radiogroup" aria-label="What brings you to Aksistant">${options.map(([id,icon,title,detail],index)=>`<button type="button" class="purpose-option" role="radio" data-purpose="${id}" aria-checked="${chosen===id}" tabindex="${(chosen?chosen===id:index===0)?0:-1}"><span class="purpose-body"><span class="purpose-icon">${Icon(icon)}</span><span class="purpose-text"><strong>${title}</strong><span>${detail}</span></span></span><span class="purpose-art" aria-hidden="true">${icon3d(art[id],{size:'sm',onSelect:true})}</span><span class="purpose-check" aria-hidden="true">${Icon('Check')}</span></button>`).join('')}</div></div>
   <div class="entry-actions"><button class="button primary" type="button" data-purpose-continue${purposes.length?'':' disabled'}>Continue</button><button type="button" class="entry-text-action" data-purpose-skip>Skip for now</button></div></section>`;
 }
 function choosePurpose(chosen){
  purposes=chosen;
  try{localStorage.setItem('kamso-purpose',JSON.stringify(chosen));}catch{}
  if(signupAccount?.phone){const updated=updatePreviewAccount(signupAccount.phone,{purpose:chosen});if(updated)signupAccount=updated;}
  if(integrated){onUnlock(createdAccount);return;}
  // Paying needs the wallet, so it keeps the wallet and PIN offers. Sellers go straight in; they can activate later.
  if(!chosen.length||chosen.includes('pay'))startWalletOffer();
  else finishSignup();
 }
 function offerScreen(){
  return `<section class="sign-in entry-pattern entry-stage-signup-offers">${entryTop(3)}<div class="sign-in-intro">${heading('Finish setting up')}<p class="sign-in-demo">Your account is ready. Add payments when you choose, or continue to Aksistant.</p></div></section>`;
 }
 function offerSheet({kind,title,description,benefits,primary,secondary}){
  const dialog=document.createElement('dialog');
  dialog.className='sheet entry-verification-dialog entry-offer entry-offer-'+kind;
  dialog.dataset.sheetSurface='inset';
  dialog.setAttribute('aria-label',title);
  const hero=kind==='wallet'
   ?`<div class="offer-hero" aria-hidden="true"><span class="offer-hero-ring">${Icon('Wallet')}</span><span class="offer-hero-chip offer-hero-chip-a">${Icon('ArrowDownLeft')}</span><span class="offer-hero-chip offer-hero-chip-b">${Icon('Landmark')}</span></div>`
   :`<div class="offer-hero" aria-hidden="true"><span class="offer-hero-ring">${Icon('ShieldCheck')}</span><span class="offer-hero-chip offer-hero-chip-a">${Icon('Lock')}</span><span class="offer-hero-chip offer-hero-chip-b">${Icon('Check')}</span></div>`;
  dialog.innerHTML='<div class="sheet-body"><div class="offer-copy">'+hero+'<h2 id="offer-title">'+title+'</h2><p>'+description+'</p></div><ul class="offer-benefits">'+benefits.map(item=>'<li><span aria-hidden="true">'+Icon('Check')+'</span>'+item+'</li>').join('')+'</ul></div><footer class="sheet-footer offer-footer"><button class="button quiet" type="button" data-offer-skip>'+secondary.label+'</button><button class="button primary" type="button" data-offer-primary>'+primary.label+'</button></footer>';
  root.append(dialog);
  offerDialog=dialog;
  dialog.addEventListener('cancel',event=>event.preventDefault());
  const choose=run=>{dialog.close();dialog.remove();if(offerDialog===dialog)offerDialog=null;run();};
  dialog.querySelector('[data-offer-skip]').onclick=()=>choose(secondary.run);
  dialog.querySelector('[data-offer-primary]').onclick=()=>choose(primary.run);
  dialog.showModal();
  dialog.querySelector('[data-offer-primary]').focus({preventScroll:true});
 }
 function markOffersSeen(){
  if(signupAccount?.phone){const updated=updatePreviewAccount(signupAccount.phone,{offersSeen:true});if(updated)signupAccount=updated;}
 }
 function finishSignup(){
  if(!setupAccount)markOffersSeen();
  onUnlock(signupAccount||undefined);
 }
 function startPinOffer(){
  stage='signup-offers';
  draw();
  offerSheet({
   kind:'pin',
   title:'Set a payment PIN',
   description:'This four digit PIN authorizes money movements. It is separate from your six digit sign in passcode.',
   benefits:['Approve payments and transfers','Keep your sign in passcode separate','Change it later in Security & privacy'],
   primary:{label:'Set payment PIN',run:()=>go('create')},
   secondary:{label:'Skip for now',run:finishSignup}
  });
 }
 function startWalletOffer(){
  stage='signup-offers';
  draw();
  offerSheet({
   kind:'wallet',
   title:'Activate your wallet',
   description:'Activation unlocks supported wallet funding and payments. You can add it later when you need it.',
   benefits:['Fund your wallet from a bank account','Pay bills and send money','Approve payments with your PIN'],
   primary:{label:'Activate wallet',run:()=>{activationFlow=true;go('identity');}},
   secondary:{label:'Skip for now',run:startPinOffer}
  });
 }
 function pinPage(){
  return `<section class="sign-in entry-pattern${returning?' entry-returning':''}">${returning?'':entryTop(0)}<div class="sign-in-intro">${heading('Welcome back, <span class="name-tag entry-welcome-name"'+(returning?.badgeColor?' style="--badge-color:'+esc(returning.badgeColor)+';--badge-ink:'+esc(returning.badgeInk||'#fff')+'"':'')+'>'+esc(returning?.username||account?.firstName||account?.name?.split(/\s+/)[0]||'there')+'</span>')}<p class="sign-in-demo">Enter your six digit sign in passcode.</p>
   <div class="pin-dots passcode-dots" role="status" aria-label="0 of 6 digits entered">${'<span></span>'.repeat(6)}</div><p class="entry-password-help" data-pin-status role="status"></p>${error()}</div>
   <div class="sign-in-keypad" role="group" aria-label="PIN keypad">${['1','2','3','4','5','6','7','8','9','','0','delete'].map(key=>key?
    `<button type="button" data-pin-key="${key}" aria-label="${key==='delete'?'Delete PIN digit':key}">${key==='delete'?Icon('Backspace'):key}</button>`:'<span aria-hidden="true"></span>') .join('')}</div>${deviceAuthAvailable()&&deviceAuthSettings(account?.phone).signIn?'<button type="button" class="button quiet" data-entry-device-auth>Use biometrics</button>':''}<button type="button" class="entry-text-action" data-entry-next="recover-phone">Forgot passcode?</button>${returning?'<p class="entry-switch-account">Not you? <button type="button" class="entry-text-action" data-entry-switch>Switch account</button></p>':''}</section>`;
 }

 function draw(){
  root.dataset.view='signin';
  if(stage==='splash'){
   root.innerHTML=`<section class="sign-in entry-splash" aria-label="Opening Aksistant"><div>${splashLogo()}</div></section>`;
   return;
  }
  if(stage==='welcome'){
   const start=button('Get started','details',true);
   root.innerHTML=`<section class="sign-in entry-welcome has-carousel"><div class="entry-wordmark">${logo()}</div>
    ${welcomeCarousel(Icon)}
    <div class="entry-actions">${start}</div></section>`;
   startWelcomeCarousel(root,{reducedMotion});
  }else if(['missing','existing'].includes(stage))root.innerHTML=explanation();
  else if(stage==='signup-offers')root.innerHTML=offerScreen();
  else if(stage==='purpose')root.innerHTML=purposePage();
  else if(stage==='details')root.innerHTML=formPage('Welcome to Aksistant','Enter your phone number to continue.',form(
   '<div class="entry-field"><label for="entry-phone">Phone number</label><div class="entry-phone"><label class="entry-country"><span aria-hidden="true">🇳🇬</span><select aria-label="Country code"><option value="NG" aria-label="Nigeria +234">+234</option></select></label><input id="entry-phone" name="phone" type="tel" autocomplete="tel" maxlength="22" placeholder="801 234 5678" value="'+esc(contact.phone.replace(/^\+234/,''))+'" required></div></div>','Continue',termsLine()),1);
  else if(stage==='phone-code'){
   const destination=contact.phone.slice(0,4)+'******'+contact.phone.slice(-4);
   root.innerHTML=formPage('Verify your phone',verificationCodeInstruction(destination),
    verificationCodeBody(challenge,destination,{split:true,showInstruction:false})+verificationSubmit('Verify phone'),1);
  }
  else if(stage==='passcode')root.innerHTML=formPage('Set a sign in passcode','Choose six digits to sign in to Aksistant.',form(
   passwordField('passcode','Passcode','new-password',6)+passwordField('confirm-passcode','Confirm passcode','new-password',6),'Continue'),2);
  else if(stage==='identity')root.innerHTML=formPage('Activate your wallet','Enter your BVN. Your legal name and date of birth come from it.',form(
   field('identity','BVN','type="text" inputmode="numeric" autocomplete="off" maxlength="11"',bvn)+
   (realChecks?'<p class="entry-password-help">Don’t know it? Dial *565*0# from the phone number linked to your bank account.</p>':
    '<button type="button" class="entry-text-action" data-use-sample>Use sample number</button><p class="entry-password-help">Use sample details in this preview.</p>'),'Continue',consentBox())+'<button type="button" class="entry-text-action" data-entry-skip="wallet">Skip for now</button>');
  else if(stage==='identity-photo')root.innerHTML=formPage('Take a selfie','We’ll match it to the photo on your BVN.',form(
   '<ul class="entry-capture-tips"><li>Find a spot with good lighting.</li><li>Choose a plain background.</li><li>Hold your phone steady and keep your face in view.</li></ul>'+
   (realChecks?'':'<p class="entry-password-help">The preview opens your camera, but the photo stays on this device and the match uses sample details.</p>'),'Open camera')+'<button type="button" class="entry-text-action" data-entry-skip="wallet">Skip for now</button>');
  else if(stage==='selfie-camera')root.innerHTML=`<section class="sign-in selfie-camera" aria-label="Take a selfie">${back()}
   <video id="entry-selfie-video" autoplay muted playsinline aria-label="Front camera"></video><div class="selfie-guide" aria-hidden="true"></div>
   <form class="entry-form selfie-camera-footer" novalidate><h1 data-entry-heading tabindex="-1">Fit your face in the oval</h1>
   <p data-selfie-status role="status">Opening the camera…</p>${error()}${submit('Take selfie')}</form></section>`;
  else if(stage==='create')root.innerHTML=formPage('Set a payment PIN','Choose four digits to approve payments. It is separate from your sign in passcode.',
   `<form class="entry-form" novalidate>${passwordField('pin','Payment PIN','off',4)+passwordField('confirm-pin','Confirm PIN','off',4)}${error()}<div class="entry-form-footer">${submit('Set payment PIN')}<button type="button" class="entry-text-action" data-entry-skip="pin">Skip for now</button></div></form>`,4);
  else if(stage==='verified-details')root.innerHTML=formPage('You’re verified','Your wallet is active. These details come from your BVN and your legal name can’t be changed later. If anything is wrong, contact your bank.',
   '<div class="entry-verification-steps"><p><strong>Legal name</strong><span>'+esc(legalName(bvnDetails||{}))+'</span></p><p><strong>Date of birth</strong><span>'+esc(birthDate(bvnDetails?.dateOfBirth||''))+'</span></p><p><strong>Verified phone</strong><span>'+esc(contact.phone)+'</span></p></div><div class="entry-actions">'+button('Continue','activate-wallet-done',true)+'</div>'+error());
  else if(stage==='recover-phone'&&account?.phone)root.innerHTML=formPage('Reset your passcode','We’ll text a code to your number ending '+esc(lastFour(account.phone))+' to confirm it’s you.',form(
   '<input type="hidden" name="phone" value="'+esc(account.phone)+'">','Send code'));
  else if(stage==='recover-phone')root.innerHTML=formPage('Reset your passcode',integrated?'Enter the phone number on your Aksistant account.':'Enter the phone number you verified when you created this preview account.',form(
   field('phone','Phone number','type="tel" autocomplete="tel" maxlength="22"',recoveryPhone),'Send verification code'));
  else if(stage==='recover-pin')root.innerHTML=formPage('Enter your payment PIN','Your wallet is active, so confirm it’s you before choosing a new passcode.',form(
   passwordField('pin','Payment PIN','off',4),'Continue')+(recoveryOptions?.selfie?'<button type="button" class="entry-text-action" data-entry-next="recover-bvn">Use a selfie instead</button>':''));
  else if(stage==='recover-bvn')root.innerHTML=formPage('Confirm it’s you','Enter the BVN on your Aksistant account, then take a selfie. We’ll match it to your BVN photo.',form(
   field('identity','BVN','type="text" inputmode="numeric" autocomplete="off" maxlength="11"',bvn)+
   (realChecks?'':'<button type="button" class="entry-text-action" data-use-sample>Use sample number</button>'),'Open camera'));
  else if(stage==='recover-code')root.innerHTML=formPage('Verify your phone','Enter the six digit code we just sent you.',
   verificationCodeBody(challenge,recoveryPhone,{split:true,showInstruction:false})+verificationSubmit('Verify phone'));
  else if(stage==='recover-password')root.innerHTML=formPage('Choose a new passcode','Use six digits.',form(
   passwordField('password','New passcode','new-password',6)+passwordField('confirm-password','Confirm passcode','new-password',6),'Save passcode'));
  else root.innerHTML=pinPage();

  const backButton=root.querySelector('[data-entry-back]');
  if(backButton)backButton.onclick=()=>{
   if(stage==='verified-details'&&identityVerified){void finishWalletActivation(backButton);return;}
   if(setupAccount&&['identity','create'].includes(stage)){onUnlock(signupAccount);return;}
   if(activationFlow&&stage==='identity'){activationFlow=false;startWalletOffer();return;}
   if(integrated&&stage==='passcode'){go('details');return;}
   if(integrated&&['recover-phone','recover-password'].includes(stage)){go('login-passcode');return;}
   if(recoverySelfie&&stage==='selfie-camera'){go('recover-bvn');return;}
   if(stage==='recover-bvn'&&recoveryOptions?.pin){go('recover-pin');return;}
   if(stage==='recover-phone'&&account?.signInMethod!=='passcode'){go('details');return;}
   go(backTo[stage]);
  };
  root.querySelectorAll('[data-entry-next]').forEach(control=>control.onclick=()=>{
   const next=control.dataset.entryNext;
   if(next==='activate-wallet-done'){void finishWalletActivation(control);return;}
   go(next);
  });
  root.querySelectorAll('[data-entry-skip]').forEach(control=>control.onclick=()=>{
   if(busy||disposed||entryLoading)return;
   pin='';
   if(control.dataset.entrySkip==='wallet'){if(setupAccount){onUnlock(signupAccount);return;}activationFlow=false;startPinOffer();return;}
   finishSignup();
  });
  root.querySelectorAll('[data-entry-switch]').forEach(control=>control.onclick=()=>{
   if(busy||disposed||entryLoading)return;
   pin='';
   if(integrated&&onSwitchAccount){onSwitchAccount();return;}
   returning=null;account=integrated?null:readPreviewAccount();contact.phone='';go('welcome');
  });
  root.querySelectorAll('[data-terms]').forEach(control=>control.onclick=event=>{event.preventDefault();openTerms(control.dataset.terms);});
  const consent=root.querySelector('[data-consent]');
  if(consent){
   const cta=root.querySelector('.entry-form [type=submit]');
   const sync=()=>{dataConsent=consent.checked;cta.disabled=!consent.checked;};
   consent.onchange=sync;sync();
  }
  root.querySelectorAll('[data-pin-key]').forEach(control=>control.onclick=()=>void enterDigit(control.dataset.pinKey));
  root.querySelectorAll('[data-passcode-dots]').forEach(input=>{input.oninput=()=>syncDigitDots(input);});
  root.querySelectorAll('[data-password-toggle]').forEach(control=>control.onclick=()=>toggleDigits(Icon,control));
  root.querySelectorAll('[data-id-method]').forEach(control=>control.onclick=()=>{
   if(identityMethod===control.dataset.idMethod)return;
   identityMethod=control.dataset.idMethod;
   go('identity',{loading:false});
   root.querySelector('[data-id-method="'+identityMethod+'"]')?.focus();
  });
  const purposeOptions=[...root.querySelectorAll('[data-purpose]')];
  const pickPurpose=control=>{
   purposes=[control.dataset.purpose];
   for(const option of purposeOptions){const on=option===control;option.setAttribute('aria-checked',String(on));option.tabIndex=on?0:-1;}
   root.querySelector('[data-purpose-continue]').disabled=false;
  };
  purposeOptions.forEach((control,index)=>{
   control.onclick=()=>pickPurpose(control);
   control.onkeydown=event=>{
    const step={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[event.key];
    if(!step)return;
    event.preventDefault();
    const next=purposeOptions[(index+step+purposeOptions.length)%purposeOptions.length];
    pickPurpose(next);next.focus();
   };
  });
  const purposeContinue=root.querySelector('[data-purpose-continue]');
  if(purposeContinue)purposeContinue.onclick=()=>{if(!busy&&!disposed&&!entryLoading&&purposes.length)choosePurpose(purposes);};
  const purposeSkip=root.querySelector('[data-purpose-skip]');
  if(purposeSkip)purposeSkip.onclick=()=>{if(!busy&&!disposed&&!entryLoading)choosePurpose([]);};
  const deviceButton=root.querySelector('[data-entry-device-auth]');
  if(deviceButton)deviceButton.onclick=async()=>{
   if(busy||disposed||entryLoading)return;
   try{
    const verified=await runEntryAction(deviceButton,()=>verifyDeviceAuth(account.phone,'signIn'));
    if(disposed)return;
    // A real account is signed in by the server once it has checked the device's signature.
    if(verified)onUnlock(integrated?verified:publicAccount(account));
    else feedback('Device verification failed. Use your passcode.');
   }catch(error){if(!disposed)feedback(error.status?error.message:'Device verification was interrupted. Use your passcode or try again.');}
  };
  const sample=root.querySelector('[data-use-sample]');
  if(stage==='selfie-camera')void openSelfieCamera();
  if(sample)sample.onclick=()=>{const input=root.querySelector('#entry-identity');input.value='00000000000';input.focus();input.removeAttribute('aria-invalid');feedback('');};
  const entryForm=root.querySelector('.entry-form');
  if(entryForm){
   entryForm.onsubmit=event=>{event.preventDefault();void submitStep(entryForm);};
   bindDigitPair(entryForm);
   entryForm.onreset=()=>queueMicrotask(()=>entryForm.querySelectorAll('[data-passcode-dots]').forEach(input=>input.oninput()));
  }
  const remote=integrated?{
   send:async container=>{confirmation=await sendPhoneCode(stage==='recover-code'?recoveryPhone:contact.phone,container);},
   verify:code=>phoneToken(confirmation,code),onError:phoneError
  }:undefined;
  const phoneInput=root.querySelector('#entry-phone');
  if(phoneInput&&stage==='details')phoneInput.oninput=()=>{const typed=phoneInput.value,trimmed=typed.replace(/^\s*(\+?234|0)\s*/,'');if(trimmed!==typed)phoneInput.value=trimmed;};
  if(stage==='recover-code')disposeCode=bindVerificationCode(root,challenge,proof=>{verifiedToken=proof;recoveryVerified=true;void afterRecoveryCode();},remote);
  if(stage==='phone-code')disposeCode=bindVerificationCode(root,challenge,proof=>{verifiedToken=proof;phoneVerified=true;go('passcode');},remote);
 }

 // After the SMS code: an account with an active wallet also confirms with the payment PIN or a selfie.
 async function afterRecoveryCode(){
  recoveryTicket='';recoverySelfie=false;
  try{
   if(integrated)recoveryOptions=await accountRequest('recover-options',{phone:recoveryPhone,token:verifiedToken});
   else{const preview=readPreviewAccount();recoveryOptions=preview?.walletActivated?{secondCheck:true,pin:hasPreviewPin(),selfie:true}:{secondCheck:false};}
  }catch(error){
   if(disposed)return;
   go('recover-phone',{loading:false});feedback(error.message);return;
  }
  if(disposed)return;
  go(!recoveryOptions.secondCheck?'recover-password':recoveryOptions.pin?'recover-pin':'recover-bvn');
 }
 function passcodeChanged(){
  showCompletion('Passcode changed',recoveryOptions?.secondCheck?
   'You’ve been signed out on every device. To keep your money safe, sending money and payout changes are paused for 24 hours. Adding money and paying bills still work.':
   'You’ve been signed out on every device. Sign in with your new passcode.','Sign in',()=>go('login-passcode'));
 }
 function feedback(message,key){
  root.querySelector('[data-entry-error]').textContent=message;
  if(key){
   const input=root.querySelector('#entry-'+key);
   input.setAttribute('aria-invalid','true');
   input.focus({preventScroll:true});
  }
 }

 async function runEntryAction(control,work){
  busy=true;
  const stopLoading=startButtonLoading(control);
  try{
   const [result]=await Promise.allSettled([Promise.resolve().then(work),new Promise(resolve=>setTimeout(resolve,350))]);
   if(result.status==='rejected')throw result.reason;
   return result.value;
  }finally{
   busy=false;
   stopLoading();
  }
 }

 async function submitStep(currentForm){
  if(busy||disposed||entryLoading)return;
  for(const input of currentForm.querySelectorAll('[aria-invalid]'))input.removeAttribute('aria-invalid');
  const data=new FormData(currentForm);
  const control=currentForm.querySelector('button[type=submit]');
  if(stage==='details'){
   const entered=data.get('phone').trim();
   const national=nationalNumber(entered);
   const phone=previewPhone(/^\d{10}$/.test(national)?'+234'+national:entered);
   if(!phone)return feedback('Enter a valid Nigerian mobile number.','phone');
   contact.phone=phone;
   if(integrated){
    try{
     const {registered}=await runEntryAction(control,()=>accountRequest('start',{phone}));
     if(disposed)return;
     if(registered){account={phone,signInMethod:'passcode'};go('login-passcode');return;}
     confirmation=await runEntryAction(control,()=>sendPhoneCode(phone,currentForm.querySelector('[data-phone-recaptcha]')));
     go('phone-code');
    }catch(error){if(!disposed)feedback(error.code?phoneError(error):error.message,'phone');}
    return;
   }
   if(!account)go('phone-code');
   else if(account.phone!==phone)go('existing');
   else if(account.signInMethod==='passcode')go('login-passcode');
   else{recoveryPhone=phone;go('recover-code');} // Saved before passcodes: verify the phone, then set one.
  }else if(stage==='passcode'){
   const value=data.get('passcode'),confirmation=data.get('confirm-passcode');
   if(!/^\d{6}$/.test(value))return feedback('Enter a six digit passcode.','passcode');
   if(value!==confirmation)return feedback('Enter the same six digits again.','confirm-passcode');
   if(!phoneVerified)return feedback('Verify your phone number first.');
   currentForm.reset();
   try{
    if(integrated){
     const created=await runEntryAction(control,()=>accountRequest('signup',{phone:contact.phone,passcode:value,token:verifiedToken,terms:TERMS.version}));
     if(!disposed){createdAccount=created;showCompletion('Passcode set','Your passcode is ready. Use it to sign in to Aksistant.','Continue',()=>go('purpose'));}
     return;
    }
    const created=await runEntryAction(control,()=>createPreviewAccount({...contact,firstName:'Aksistant',lastName:'Member',name:'Aksistant Member',phone:previewPhone(contact.phone),emailVerified:false,signInMethod:'passcode',agreements:{terms:{version:TERMS.version,at:Date.now()}}},value,''));
    if(disposed)return;
    if(!created)return feedback('An account was already created here. Reload to sign in.');
    signupAccount=created;
    showCompletion('Passcode set','Your passcode is ready. Use it to sign in to Aksistant.','Continue',()=>go('purpose'));
   }catch(error){if(!disposed)feedback(integrated?error.message:'Could not save your account in this browser.');}
  }else if(stage==='create'){
   const value=data.get('pin');
   if(!/^\d{4}$/.test(value))return feedback('Enter a four digit PIN.','pin');
   if(value!==data.get('confirm-pin'))return feedback('Enter the same four digits again.','confirm-pin');
   try{
    const updated=await runEntryAction(control,()=>savePin(value,signupAccount||setupAccount));
    if(disposed)return;
    if(!updated)return feedback('Could not save your PIN. Try again.');
    signupAccount=updated;
    showCompletion('Payment PIN set','You can now approve payments with your four digit PIN.',setupAccount?'Continue':'Go to Aksistant',finishSignup);
   }catch(error){if(!disposed)feedback(integrated?error.message:'Could not save your PIN in this browser.');}
  }else if(stage==='identity'){
   const entered=String(data.get('identity')||'').trim();
   if(!/^\d{11}$/.test(entered))return feedback('Enter your 11-digit BVN.','identity');
   if(!realChecks&&entered!=='00000000000')return feedback('Select Use sample number to continue.','identity');
   if(!consentGiven()){
    if(!data.has('consent'))return feedback('Tick the box to allow the BVN check.');
    try{await runEntryAction(control,recordConsent);}catch(error){if(!disposed)feedback(error.message||'Could not save your answer. Try again.');return;}
    if(disposed)return;
   }
   bvn=entered;
   if(realChecks){
    try{
     hostedCheck??=await checksApi.status().then(state=>Boolean(state.hosted),()=>false);
     if(hostedCheck){
      const details=await runEntryAction(control,()=>runHostedCheck());
      if(disposed)return;
      bvnDetails=details;
      Object.assign(contact,{firstName:details.firstName,lastName:details.lastName});
      identityVerified=true;
      go('verified-details');
      return;
     }
    }catch(error){if(!disposed)feedback(error.message,error.status===404?'identity':undefined);return;}
   }
   await runEntryAction(control,()=>{});
   go('identity-photo');
  }else if(stage==='identity-photo'){
   await runEntryAction(control,()=>{});
   go('selfie-camera');
  }else if(stage==='recover-pin'&&recoveryVerified){
   const value=String(data.get('pin')||'');
   if(!/^\d{4}$/.test(value))return feedback('Enter your four digit PIN.','pin');
   try{
    if(integrated)recoveryTicket=(await runEntryAction(control,()=>accountRequest('recover-check',{phone:recoveryPhone,token:verifiedToken,method:'pin',pin:value}))).ticket||'';
    else if(!await runEntryAction(control,()=>verifyPreviewPin(value)))return feedback('That PIN didn’t match. Try again.','pin');
   }catch(error){if(!disposed)feedback(error.message,'pin');return;}
   if(!disposed)go('recover-password');
  }else if(stage==='recover-bvn'&&recoveryVerified){
   const entered=String(data.get('identity')||'').trim();
   if(!/^\d{11}$/.test(entered))return feedback('Enter your 11-digit BVN.','identity');
   bvn=entered;
   await runEntryAction(control,()=>{});
   go('selfie-camera');
   recoverySelfie=true;
  }else if(stage==='selfie-camera'&&recoverySelfie){
   const video=root.querySelector('#entry-selfie-video');
   if(integrated){
    if(!selfieStream||!video?.videoWidth)return feedback('Allow camera access to take your selfie.');
    const scale=Math.min(1,640/video.videoWidth),canvas=document.createElement('canvas');
    canvas.width=Math.round(video.videoWidth*scale);canvas.height=Math.round(video.videoHeight*scale);
    canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
    const selfie=canvas.toDataURL('image/jpeg',0.85).split(',')[1];
    try{
     recoveryTicket=(await runEntryAction(control,()=>accountRequest('recover-check',{phone:recoveryPhone,token:verifiedToken,method:'selfie',bvn,selfie},{timeout:40000}))).ticket||'';
    }catch(error){
     if(disposed)return;
     if(error.status===404){go('recover-bvn',{loading:false});recoverySelfie=false;feedback(error.message,'identity');return;}
     feedback(error.message);return;
    }
   }else await runEntryAction(control,()=>{});
   if(!disposed)go('recover-password');
  }else if(stage==='selfie-camera'){
   const video=root.querySelector('#entry-selfie-video');
   if(realChecks){
    if(!selfieStream||!video?.videoWidth)return feedback('Allow camera access to take your selfie.');
    const scale=Math.min(1,640/video.videoWidth),canvas=document.createElement('canvas');
    canvas.width=Math.round(video.videoWidth*scale);canvas.height=Math.round(video.videoHeight*scale);
    canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
    const selfie=canvas.toDataURL('image/jpeg',0.85).split(',')[1];
    try{
     bvnDetails=await runEntryAction(control,()=>checksApi.bvnSelfie({bvn,selfie}));
    }catch(error){
     if(disposed)return;
     // A BVN with no record is fixed on the BVN page, not by retaking the selfie.
     if(error.status===404){go('identity',{loading:false});feedback(error.message,'identity');return;}
     feedback(error.message);return;
    }
    if(disposed)return;
   }else{
    await runEntryAction(control,()=>{});
    bvnDetails={firstName:'Ada',middleName:'',lastName:'Okafor',dateOfBirth:'1990-03-14'};
   }
   Object.assign(contact,{firstName:bvnDetails.firstName,lastName:bvnDetails.lastName});
   identityVerified=true;
   go('verified-details');
  }else if(stage==='recover-phone'){
   const phone=previewPhone(data.get('phone'));
   if(integrated){
    if(!phone||phone!==account?.phone)return feedback('Enter the phone number on your Aksistant account.','phone');
    recoveryPhone=phone;
    try{
     confirmation=await runEntryAction(control,()=>sendPhoneCode(phone,currentForm.querySelector('[data-phone-recaptcha]')));
     go('recover-code');
    }catch(error){if(!disposed)feedback(phoneError(error),'phone');}
    return;
   }
   if(!phone||readPreviewAccount()?.phone!==phone)return feedback('Enter the verified phone number for this preview account.','phone');
   recoveryPhone=phone;
   go('recover-code');
  }else if(stage==='recover-password'&&recoveryVerified){
   const value=data.get('password');
   if(!/^\d{6}$/.test(value))return feedback('Enter six digits.','password');
   if(value!==data.get('confirm-password'))return feedback('Enter the same six digits again.','confirm-password');
   try{
    if(integrated){
     await runEntryAction(control,()=>accountRequest('recover',{phone:recoveryPhone,passcode:value,token:verifiedToken,ticket:recoveryTicket}));
     if(!disposed)passcodeChanged();
     return;
    }
    const updated=await runEntryAction(control,()=>resetPreviewPassword(recoveryPhone,value));
    if(disposed)return;
    if(!updated)return feedback('The preview account changed. Go back and try again.');
    account=readPreviewAccount();contact.phone=recoveryPhone;
    passcodeChanged();
   }catch(error){if(!disposed)feedback(integrated?error.message:'Could not update your passcode. Try again.');}
  }
 }

 function updatePin(){
  const dots=root.querySelector('.pin-dots');
  dots.setAttribute('aria-label',pin.length+' of 6 digits entered');
  [...dots.children].forEach((dot,index)=>dot.classList.toggle('filled',index<pin.length));
 }

 async function enterDigit(value){
  if(root.querySelector('dialog[open]')||!pinStages.includes(stage)||busy||disposed||entryLoading)return;
  feedback('');
  if(value==='delete')pin=pin.slice(0,-1);
  else if(/^\d$/.test(value)&&pin.length<6)pin+=value;
  updatePin();
  if(pin.length!==6)return;
  if(stage==='login-passcode'){
   try{
    const {value:match,checking}=await checkPasscode(()=>integrated?
     accountRequest('login',{phone:contact.phone,passcode:pin}):matchPreviewAccount(contact.phone,pin));
    if(disposed){checking.dismiss();return;}
    if(match){checking.granted(()=>onUnlock(match));return;}
    if(!disposed)feedback('That passcode didn’t match. Try again.');
   }catch(error){if(!disposed)feedback(integrated?error.message:'Sign in is unavailable in this browser.');}
   if(!disposed){pin='';updatePin();}
   return;
  }
 }

 async function openSelfieCamera(){
  const status=root.querySelector('[data-selfie-status]'),video=root.querySelector('#entry-selfie-video');
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:720}}});
   if(disposed||stage!=='selfie-camera'||!video?.isConnected){stream.getTracks().forEach(track=>track.stop());return;}
   selfieStream=stream;video.srcObject=stream;await video.play();
   if(status)status.textContent='Look straight at the camera in good light, then take your selfie.';
  }catch{if(status)status.textContent=realChecks?'Camera unavailable. Allow camera access in your browser settings, then reload.':'Camera unavailable. The preview will continue with sample details.';}
 }
 // Dojah's hosted check: its own full-screen live selfie over Aksistant. Whatever the app hears back, the
 // server asks Dojah for the result by the reference it issued.
 const loadDojah=()=>window.Connect?Promise.resolve():new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='https://widget.dojah.io/widget.js';
  script.onload=resolve;
  script.onerror=()=>{script.remove();reject(Error('The identity check could not open. Check your connection and try again.'));};
  document.head.append(script);
 });
 async function runHostedCheck(){
  const session=await checksApi.widgetStart(bvn);
  await loadDojah();
  const ended=await new Promise(resolve=>{
   const connect=new window.Connect({app_id:session.appId,p_key:session.publicKey,type:'custom',config:{widget_id:session.widgetId},
    gov_data:{bvn},reference_id:session.reference,onSuccess:()=>resolve('finished'),onError:()=>resolve('finished'),onClose:()=>resolve('closed')});
   connect.setup();
   connect.open();
  });
  for(let tries=0;tries<8;tries++){
   const result=await checksApi.widgetResult(session.reference);
   if(!result.pending)return result;
   if(ended==='closed'&&tries>0)break;
   await new Promise(resolve=>setTimeout(resolve,2000));
  }
  throw Error(ended==='closed'?'The check closed before it finished. Try again.':'Your check is still being processed. Try again in a minute.');
 }
 async function finishWalletActivation(control){
  if(busy||disposed||entryLoading||!signupAccount)return;
  busy=true;
  const stopLoading=startButtonLoading(control);
  try{
   const names={firstName:bvnDetails?.firstName||contact.firstName,lastName:bvnDetails?.lastName||contact.lastName,name:legalName(bvnDetails||contact)};
   if(realChecks)await checksApi.bvnConfirm(true);
   const updated=realChecks?{...signupAccount,...names,walletActivated:true}:updatePreviewAccount(signupAccount.phone,{...names,walletActivated:true});
   if(!updated)throw Error('Could not save activation.');
   signupAccount=updated;
   identityVerified=true;
   activationFlow=false;
   await new Promise(resolve=>setTimeout(resolve,350));
   if(disposed)return;
   showCompletion('Wallet activated','Your wallet is ready to fund.','Continue',setupAccount?()=>onUnlock(signupAccount):startPinOffer);
  }catch(error){if(!disposed)feedback(realChecks&&error.message?error.message:'Could not save your wallet activation. Go back, or reload and try again.');}
  finally{busy=false;stopLoading();}
 }

 const keyboard=event=>{
  if(entryLoading||root.querySelector('dialog[open]')||root.dataset.view!=='signin'||!pinStages.includes(stage)||event.ctrlKey||event.metaKey||event.altKey)return;
  if(/^\d$/.test(event.key)||event.key==='Backspace'){
   event.preventDefault();
   void enterDigit(event.key==='Backspace'?'delete':event.key);
  }
 };
 document.addEventListener('keydown',keyboard,true);
 draw();
 if(stage==='splash')splashTimer=setTimeout(()=>go('welcome',{loading:false}),2700);

 return {dispose(){
  disposed=true;
  stopSelfie();
  clearTimeout(splashTimer);
  disposeCode?.();
  offerDialog?.remove();
  offerDialog=null;
  termsDialog?.remove();
  termsDialog=null;
  pin='';
  document.removeEventListener('keydown',keyboard,true);
 }};
}
