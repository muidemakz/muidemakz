import {deviceAuthAvailable,deviceAuthSettings,verifyDeviceAuth} from './preview-device-auth.mjs';
import {showLoading} from './flow-motion.mjs';
import {stepProgress,escapeHTML as esc} from './ui-components.mjs';
import {hasPreviewPin,verifyPreviewPin} from './preview-pin.mjs';
import {createPreviewAccount,publicAccount,matchPreviewAccount,previewPhone,readPreviewAccount,resetPreviewPassword} from './preview-account.mjs';
import {startButtonLoading} from './button-feedback.mjs';

import {previewCode,verificationCodeBody,verificationSubmit,bindVerificationCode} from './preview-verification.mjs';

const steps=['Phone','Identity','Your details','Passcode','PIN'];
const backTo={details:'welcome','phone-code':'details',passcode:'verified-details','confirm-passcode':'passcode',identity:'phone-code','identity-photo':'identity',confirm:'create',login:'details','login-passcode':'details',legacy:'details',existing:'details',missing:'welcome','recover-phone':'login','recover-code':'recover-phone','recover-password':'login'};
const pinStages=['login-passcode','create','confirm','legacy','passcode','confirm-passcode'];

export function signIn(root,{Icon,onUnlock}){
 const account=readPreviewAccount();
 const returning=hasPreviewPin();

 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const mark=`<span class="entry-mark" aria-hidden="true">${Icon('Activity')}</span>`;
 const contact={firstName:'',lastName:'',email:'',phone:''};
 let identityMethod='BVN',identityVerified=false;
 let phoneVerified=false,challenge,disposeCode,recoveryPhone='',recoveryVerified=false,passwordUpdated=false;
 let stage=reducedMotion?'welcome':'splash',password='',pin='',firstPin='',busy=false,disposed=false;
 let splashTimer,entryLoading=false;

 function go(next,{loading=true}={}){
  if(busy||disposed||entryLoading)return;
  stage=next;
  pin='';
  disposeCode?.();
  if(next==='recover-phone'||next==='welcome'||next==='login')recoveryVerified=false;
  if(next==='welcome'||next==='details'){password='';firstPin='';phoneVerified=false;identityVerified=false;}
  if(next==='create')firstPin='';
  if(next==='phone-code'||next==='recover-code')challenge=previewCode(challenge?.value);
  draw();
  const focusHeading=()=>{if(!disposed&&!root.querySelector('dialog[open]'))root.querySelector('[data-entry-heading]')?.focus({preventScroll:true});};
  if(!loading||reducedMotion){focusHeading();return;}
  entryLoading=true;
  const page=root.querySelector('.sign-in');
  const title=page?.querySelector('[data-entry-heading]')?.textContent;
  showLoading(page,title?'Loading '+title:'Loading Kamso',{duration:next==='identity-photo'||next==='verified-details'?550:350,controls:true,onReady:()=>{
    entryLoading=false;
    focusHeading();
  }});
 }

 const heading=title=>`<h1 data-entry-heading tabindex="-1">${title}</h1>`;
 const button=(label,next,primary)=>`<button class="button ${primary?'primary':'secondary entry-secondary'}" type="button" data-entry-next="${next}">${label}</button>`;
 const submit=text=>`<button class="button primary" type="submit">${text} ${Icon('ArrowRight')}</button>`;
 const error=()=>'<p class="entry-error" data-entry-error role="alert"></p>';
 const field=(id,label,attrs,value='')=>`<div class="entry-field"><label for="entry-${id}">${label}</label><input id="entry-${id}" name="${id}" ${attrs} value="${esc(value)}" required></div>`;
 const passwordField=(id,label,autocomplete)=>`<div class="entry-field"><label for="entry-${id}">${label}</label><div class="entry-password">
  <input id="entry-${id}" name="${id}" type="password" autocomplete="${autocomplete}" maxlength="128" required>
  <button type="button" class="entry-password-toggle" data-password-toggle="${id}" aria-label="Show ${label.toLowerCase()}">${Icon('Eye')}</button></div></div>`;
 const form=(fields,cta)=>`<form class="entry-form" novalidate>${fields}${error()}${submit(cta)}</form>`;
 const back=()=>!backTo[stage]?'':`<button class="icon-button entry-back" type="button" data-entry-back aria-label="Back">${Icon('ArrowLeft')}</button>`;
 const formPage=(title,help,body,step=0)=>`<section class="sign-in registration-screen entry-pattern entry-stage-${stage}">${back()}${step?stepProgress(step,steps):''}
  <div class="sign-in-intro">${['details','identity','identity-photo'].includes(stage)?mark:''}${heading(title)}<p class="sign-in-demo">${help}</p>${body}</div></section>`;

 function explanation(){
  const existing=stage==='existing';
  const url=new URL(location.href);
  const localPreview=url.hostname==='127.0.0.1'||url.hostname==='localhost'||url.hostname.endsWith('.localhost');
  if(localPreview&&existing)url.hostname='preview-'+crypto.randomUUID()+'.localhost';
  const replay=localPreview&&existing?`<a class="button primary" href="${esc(url.href)}" target="_blank" rel="noopener">Open a fresh preview</a>`:'';
  const help=existing?(localPreview?'This number differs from the account saved in this browser. Use the saved account’s phone number or open a fresh preview.':'This number differs from the account saved in this browser. Use the saved account’s phone number or open a private window to register.'):'Create a preview account to sign in on this browser.';
  return `<section class="sign-in entry-explanation">${back()}<div class="sign-in-intro">${heading(existing?'Try signup again':'Set up Kamso on this device')}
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
 function pinPage(){
  const signing=stage==='login-passcode';
  const passcode=signing||stage==='passcode'||stage==='confirm-passcode';
  const length=passcode?6:4;
  const title={ 'login-passcode':'Welcome back, '+esc(account?.firstName||account?.name?.split(/\s+/)[0]||'there'),passcode:'Set a sign in passcode','confirm-passcode':'Confirm your sign in passcode',create:'Set a payment PIN',confirm:'Confirm your payment PIN',legacy:'Sign in'}[stage];
  const help={'login-passcode':'Enter your six digit sign in passcode.',passcode:'Choose six digits to sign in to Kamso.','confirm-passcode':'Enter the same six digits again.',create:'Choose a four digit PIN to approve payments.',confirm:'Enter the same four digits again.',legacy:'Enter the four digit PIN from your earlier preview.'}[stage];
  return `<section class="sign-in entry-pattern">${back()}${stage==='legacy'||signing?'':stepProgress(passcode?4:5,steps)}<div class="sign-in-intro">${heading(title)}<p class="sign-in-demo">${help}</p>
   <div class="pin-dots${passcode?' passcode-dots':''}" role="status" aria-label="0 of ${length} digits entered">${'<span></span>'.repeat(length)}</div><p class="entry-password-help" data-pin-status role="status"></p>${error()}</div>
   <div class="sign-in-keypad" role="group" aria-label="PIN keypad">${['1','2','3','4','5','6','7','8','9','','0','delete'].map(key=>key?
    `<button type="button" data-pin-key="${key}" aria-label="${key==='delete'?'Delete PIN digit':key}">${key==='delete'?Icon('Backspace'):key}</button>`:'<span aria-hidden="true"></span>') .join('')}</div>${signing?(deviceAuthAvailable()&&deviceAuthSettings(account.phone).signIn?'<button type="button" class="button quiet" data-entry-device-auth>Use biometrics</button>':'')+'<button type="button" class="entry-text-action" data-entry-next="recover-phone">Forgot passcode?</button>':''}</section>`;
 }

 function draw(){
  root.dataset.view='signin';
  if(stage==='splash'){
   root.innerHTML=`<section class="sign-in entry-splash" aria-label="Opening Kamso"><div>${mark}<strong>Kamso</strong></div></section>`;
   return;
  }
  if(stage==='welcome'){
   const start=button('Get started','details',true);
   root.innerHTML=`<section class="sign-in entry-welcome"><div class="entry-wordmark">${mark}<span>Kamso</span></div>
    <div class="entry-welcome-message">${heading('Make money moves with Kamso.')}<p>Send money, pay bills and grow your shop. You can even ask Kamso in chat.</p></div>
    <div class="entry-actions">${start}</div></section>`;
  }else if(['missing','existing'].includes(stage))root.innerHTML=explanation();
  else if(stage==='details')root.innerHTML=formPage('Welcome to Kamso','Enter your phone number to continue.',form(
   '<div class="entry-field"><label for="entry-phone">Phone number</label><div class="entry-phone"><label class="entry-country"><span aria-hidden="true">🇳🇬</span><select aria-label="Country code"><option value="NG" aria-label="Nigeria +234">+234</option></select></label><input id="entry-phone" name="phone" type="tel" autocomplete="tel" maxlength="22" placeholder="801 234 5678" value="'+esc(contact.phone.replace(/^\+234/,''))+'" required></div></div>','Continue'));
  else if(stage==='phone-code')root.innerHTML=formPage('Verify your phone','Confirm your number to continue.',verificationCodeBody(challenge,contact.phone.slice(0,4)+'******'+contact.phone.slice(-4),{split:true})+verificationSubmit('Verify phone'),1);
  else if(stage==='identity')root.innerHTML=formPage('Registration','Choose how you’d like to verify your identity.',form(
   '<div class="entry-id-options" role="group" aria-label="Identity type">'+['BVN','NIN'].map(method=>'<button type="button" data-id-method="'+method+'" aria-pressed="'+(identityMethod===method)+'">'+method+'</button>').join('')+'</div>'+
   field('identity',identityMethod+' sample number','type="text" inputmode="numeric" autocomplete="off" maxlength="11"')+
   '<button type="button" class="entry-text-action" data-use-sample>Use sample number</button><p class="entry-password-help">Use sample details in this preview.</p>','Continue'),2);
  else if(stage==='identity-photo')root.innerHTML=formPage('Let’s confirm it’s you','Tap Start to try the sample identity check.',form(
   '<ul class="entry-capture-tips"><li>Find a spot with good lighting.</li><li>Choose a plain background.</li><li>Hold your phone steady and keep your face in view.</li></ul><p class="entry-password-help">The preview simulates the match without opening your camera.</p>','Start'),2);
  else if(stage==='verified-details')root.innerHTML=formPage('Verification successful','Here are the details confirmed during verification.',
   '<div class="entry-verification-steps"><p><strong>Full name</strong><span>'+esc(contact.firstName+' '+contact.lastName)+'</span></p><p><strong>Verified phone</strong><span>'+esc(contact.phone)+'</span></p></div><div class="entry-actions">'+button('Set passcode','passcode',true)+'</div>',3);
  else if(stage==='login')root.innerHTML=formPage('Sign in','Enter your sign in credential to continue.',
   (passwordUpdated?'<p role="status">Sign in with your updated credential.</p>':'')+form(
   field('identifier','Phone number','type="tel" autocomplete="username" readonly',contact.phone||recoveryPhone)+passwordField('password',account?.signInMethod==='passcode'?'Sign in passcode':'Password','current-password'),'Sign in')+
   '<button type="button" class="entry-text-action" data-entry-next="recover-phone">Forgot '+(account?.signInMethod==='passcode'?'passcode':'password')+'?</button>');
  else if(stage==='recover-phone')root.innerHTML=formPage(account?.signInMethod==='passcode'?'Reset your passcode':'Reset your password','Enter the phone number you verified when you created this preview account.',form(
   field('phone','Phone number','type="tel" autocomplete="tel" maxlength="22"',recoveryPhone),'Send verification code'));
  else if(stage==='recover-code')root.innerHTML=formPage('Verify your phone','Confirm your phone to reset your sign in credential.',
   verificationCodeBody(challenge,recoveryPhone)+verificationSubmit('Verify phone'));
  else if(stage==='recover-password')root.innerHTML=formPage(account?.signInMethod==='passcode'?'Choose a new passcode':'Choose a new password',account?.signInMethod==='passcode'?'Use six digits.':'Use at least 12 characters.',form(
   passwordField('password',account?.signInMethod==='passcode'?'New passcode':'New password','new-password')+passwordField('confirm-password',account?.signInMethod==='passcode'?'Confirm passcode':'Confirm password','new-password'),account?.signInMethod==='passcode'?'Save passcode':'Save password'));
  else root.innerHTML=pinPage();

  const backButton=root.querySelector('[data-entry-back]');
  if(backButton)backButton.onclick=()=>go(backTo[stage]);
  root.querySelectorAll('[data-entry-next]').forEach(control=>control.onclick=()=>go(control.dataset.entryNext));
  root.querySelectorAll('[data-pin-key]').forEach(control=>control.onclick=()=>void enterDigit(control.dataset.pinKey));
  root.querySelectorAll('[data-password-toggle]').forEach(control=>control.onclick=()=>{
   const input=root.querySelector('#entry-'+control.dataset.passwordToggle);
   const show=input.type==='password';
   input.type=show?'text':'password';
   control.innerHTML=Icon(show?'EyeOff':'Eye');
   control.setAttribute('aria-label',(show?'Hide':'Show')+' '+input.labels[0].textContent.toLowerCase());
  });
  root.querySelectorAll('[data-id-method]').forEach(control=>control.onclick=()=>{
   if(identityMethod===control.dataset.idMethod)return;
   identityMethod=control.dataset.idMethod;
   go('identity',{loading:false});
   root.querySelector('[data-id-method="'+identityMethod+'"]')?.focus();
  });
  const deviceButton=root.querySelector('[data-entry-device-auth]');
  if(deviceButton)deviceButton.onclick=async()=>{
   if(busy||disposed||entryLoading)return;
   try{
    const verified=await runEntryAction(deviceButton,()=>verifyDeviceAuth(account.phone,'signIn'));
    if(disposed)return;
    if(verified)onUnlock(publicAccount(account));
    else feedback('Device verification failed. Use your passcode.');
   }catch{if(!disposed)feedback('Device verification was interrupted. Use your passcode or try again.');}
  };
  const sample=root.querySelector('[data-use-sample]');
  if(sample)sample.onclick=()=>{const input=root.querySelector('#entry-identity');input.value='00000000000';input.focus();input.removeAttribute('aria-invalid');feedback('');};
  const entryForm=root.querySelector('.entry-form');
  if(entryForm)entryForm.onsubmit=event=>{event.preventDefault();void submitStep(entryForm);};
  if(stage==='recover-code')disposeCode=bindVerificationCode(root,challenge,()=>{recoveryVerified=true;go('recover-password');});
  if(stage==='phone-code')disposeCode=bindVerificationCode(root,challenge,()=>{phoneVerified=true;go('identity');});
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
   const national=entered.replace(/[\s()-]/g,'');
   const phone=previewPhone(/^\d{10}$/.test(national)?'+234'+national:entered);
   if(!phone)return feedback('Enter a valid Nigerian mobile number.','phone');
   contact.phone=phone;
   if(account)go(account.phone===phone?(account.signInMethod==='passcode'?'login-passcode':'login'):'existing');
   else go(returning?'legacy':'phone-code');
  }else if(stage==='identity'){
   if(data.get('identity')!=='00000000000')return feedback('Select Use sample number to continue.','identity');
   currentForm.reset();
   await runEntryAction(control,()=>{});
   go('identity-photo');
  }else if(stage==='identity-photo'){
   await runEntryAction(control,()=>{});
   Object.assign(contact,{firstName:'Ada',lastName:'Okafor'});
   identityVerified=true;
   go('verified-details');
  }else if(stage==='login'){
   const identifier=data.get('identifier').trim(),secret=data.get('password');
   if(!identifier||!secret)return feedback('Enter your email or phone number and password.',identifier?'password':'identifier');
   try{
    const match=await runEntryAction(control,()=>matchPreviewAccount(identifier,secret));
    if(disposed)return;
    if(match)onUnlock(match);
    else feedback('The email or phone number and password didn’t match.','password');
   }catch{if(!disposed)feedback('Sign in is unavailable in this browser.');}
  }else if(stage==='recover-phone'){
   const phone=previewPhone(data.get('phone'));
   if(!phone||readPreviewAccount()?.phone!==phone)return feedback('Enter the verified phone number for this preview account.','phone');
   recoveryPhone=phone;
   go('recover-code');
  }else if(stage==='recover-password'&&recoveryVerified){
   const value=data.get('password');
   if(account?.signInMethod==='passcode'?!/^\d{6}$/.test(value):value.length<12||!value.trim())return feedback(account?.signInMethod==='passcode'?'Enter six digits.':'Use at least 12 characters for your password.','password');
   if(value!==data.get('confirm-password'))return feedback('The passwords don’t match.','confirm-password');
   try{
    const updated=await runEntryAction(control,()=>resetPreviewPassword(recoveryPhone,value));
    if(disposed)return;
    if(!updated)return feedback('The preview account changed. Go back and try again.');
    passwordUpdated=true;
    go('login');
   }catch{if(!disposed)feedback('Could not update your password. Try again.');}
  }
 }

 const digitCount=()=>stage==='passcode'||stage==='confirm-passcode'||stage==='login-passcode'?6:4;
 function updatePin(){
  const dots=root.querySelector('.pin-dots');
  dots.setAttribute('aria-label',pin.length+' of '+digitCount()+' digits entered');
  [...dots.children].forEach((dot,index)=>dot.classList.toggle('filled',index<pin.length));
 }

 async function enterDigit(value){
  if(root.querySelector('dialog[open]')||!pinStages.includes(stage)||busy||disposed||entryLoading)return;
  feedback('');
  if(value==='delete')pin=pin.slice(0,-1);
  else if(/^\d$/.test(value)&&pin.length<digitCount())pin+=value;
  updatePin();
  if(pin.length!==digitCount())return;
  if(stage==='login-passcode'){
   try{
    const match=await runEntryAction(root.querySelector('[data-pin-key="'+value+'"]'),()=>matchPreviewAccount(contact.phone,pin));
    if(!disposed&&match){onUnlock(match);return;}
    if(!disposed)feedback('That passcode didn’t match. Try again.');
   }catch{if(!disposed)feedback('Sign in is unavailable in this browser.');}
   if(!disposed){pin='';updatePin();}
   return;
  }
  if(stage==='passcode'){password=pin;go('confirm-passcode');return;}
  if(stage==='confirm-passcode'){
   if(pin!==password){pin='';updatePin();feedback('The passcodes don’t match. Enter the same six digits.');return;}
   showCompletion('Passcode set','Use your six digit passcode to sign in.','Set payment PIN',()=>go('create'));
   return;
  }
  if(stage==='create'){
   firstPin=pin;
   go('confirm');
   return;
  }
  if(stage==='confirm'&&pin!==firstPin){
   pin='';updatePin();feedback('The PINs don’t match. Try the same four digits.');return;
  }
  const status=root.querySelector('[data-pin-status]');
  status.textContent=stage==='legacy'?'Signing in…':'Creating your account…';
  const control=root.querySelector('[data-pin-key="'+value+'"]');
  try{
   if(stage==='legacy'){
    const ok=await runEntryAction(control,()=>verifyPreviewPin(pin));
    if(disposed)return;
    if(ok)onUnlock();else feedback('That PIN didn’t match. Try again.');
   }else{
    if(!identityVerified||!phoneVerified){feedback('Complete the identity and phone checks first.');return;}
    const created=await runEntryAction(control,()=>createPreviewAccount({...contact,name:contact.firstName+' '+contact.lastName,phone:previewPhone(contact.phone),emailVerified:false,signInMethod:'passcode'},password,pin));
    if(disposed)return;
    if(created)showCompletion('Payment PIN set','Your account is ready to use.','Go to Kamso',()=>onUnlock(created));
    else feedback('An account was already created here. Reload to sign in.');
   }
  }catch{if(!disposed)feedback('Could not save your account in this browser.');}
  finally{if(!disposed){pin='';status.textContent='';updatePin();}}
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
 if(stage==='splash')splashTimer=setTimeout(()=>go('welcome',{loading:false}),550);

 return {dispose(){
  disposed=true;
  clearTimeout(splashTimer);
  disposeCode?.();
  pin='';firstPin='';password='';
  document.removeEventListener('keydown',keyboard,true);
 }};
}
