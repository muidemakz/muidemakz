import {escapeHTML as esc,stepProgress,sheetFooterActions} from './ui-components.mjs';
import {icon3d,panelArt} from './icon3d.mjs?v=3d7';
export const TOUR_KEY='kamso-welcome-v1';
const steps=[
 ['Chat with Aksistant','Ask to send money, buy airtime or pay a bill. Speak or type, then review before paying.','MessageCircle'],
 ['Open your wallet','Swipe up or tap Wallet mode to fund your wallet and find transactions.','Wallet'],
 ['Sell with Earn','Set up as a reseller or vendor, then manage products and orders from Shop.','TrendingUp']
];
export const contextualTourSteps=[
 {view:'home',target:'.composer',title:'Ask Aksistant in chat',guidance:'Type or speak what you need, like “Send ₦2,500 to Tunde”, then check the details before you pay.',icon:'MessageCircle'},
 {view:'home',target:'.suggestions',title:'Start with a shortcut',guidance:'Tap a quick action such as Send money, Pay bills or Fund wallet to begin without typing.',icon:'Zap'},
 {view:'home',target:'.wallet-link',title:'Switch to your wallet',guidance:'Tap here or swipe up to open Wallet mode.',icon:'Wallet'},
 {view:'wallet',target:'.wallet-hero, .wallet-primary-actions',title:'Your wallet at a glance',guidance:'See your balance, fund your wallet and send money from here.',icon:'Wallet'},
 {view:'wallet',target:'[data-action="earn"]',title:'Earn with Aksistant',guidance:'Open Earn to sell products or supply resellers, then manage orders from Shop.',icon:'TrendingUp'},
 {view:'wallet',target:'.kamso-dock-button',title:'Switch back to Chat',guidance:'Hold and drag the Aksistant button up to return to Chat.',icon:'MessageCircle'}
];
export const micPhrases=['How are you today','I would like to make a payment'];
export function micPhraseMatches(expected,transcript){
 const words=value=>(value.toLowerCase().replace(/\bi['’]d\b/g,'i would').match(/[a-z]+/g)?.join(' ')||'').replace(/\bmake a payment\b/g,'make payment');
 return (' '+words(transcript)+' ').includes(' '+words(expected)+' ');
}
export function welcomePanel(title,description,art,{heading,rows=[],Icon,emphasizeTitle=false,page=false}){
 const titleTag=page?'h1':'h2';
 const titleAttributes=page?'data-entry-heading tabindex="-1"':'id="sheet-title"';
 return '<div class="signup-username-welcome credit-explainer onboarding-info-banner">'+art+
   '<'+titleTag+' '+titleAttributes+(emphasizeTitle?' class="welcome-bonus-amount"':'')+'>'+esc(title)+'</'+titleTag+'>'+
   (description?'<p>'+(emphasizeTitle?'<strong>'+esc(description)+'</strong>':esc(description))+'</p>':'')+'</div>'+
   (rows.length?'<section class="onboarding-info-details"'+(heading?'':' aria-label="Link details"')+'>'+(heading?'<h3>'+esc(heading)+'</h3>':'')+'<ul>'+
   rows.map(([icon,label,detail])=>'<li class="credit-earn-row">'+Icon(icon)+
     '<div><strong>'+esc(label)+'</strong><p>'+esc(detail)+'</p></div></li>').join('')+'</ul></section>':'');
}
export function guidedSheetIntro({title,description,icon,heading,rows},Icon){
 return welcomePanel(title,description,panelArt(icon,Icon),{heading,rows,Icon});
}
export function confirmationSheet({title,icon,message,details=[],status='',actions},Icon){
 const panel=guidedSheetIntro({title,description:message,icon,rows:[]},Icon);
 return {title,inlineTitle:true,
   body:'<div class="confirmation-sheet-panel">'+panel+
     (details.length?'<div class="confirmation-sheet-details">'+details.map(detail=>'<p>'+esc(detail)+'</p>').join('')+'</div>':'')+
     status+'</div>',
   actions:sheetFooterActions(actions)};
}
export function tourView(step,reward,{Icon,Button},mic={},setup={}){
 const emblem=icon=>panelArt(icon,Icon);
 const card=(icon,title,detail)=>`<div class="tour-card"><span aria-hidden="true">${Icon(icon)}</span><h3>${title}</h3><p>${detail}</p></div>`;
 if(step==='welcome')return {
   inlineTitle:true,
   body:welcomePanel('You get 50 Credits','This is your welcome gift.',emblem('Gift'),
     {heading:'How credits work',Icon,emphasizeTitle:true,rows:[
       ['Sparkles','Make product creatives','Use your welcome credits in Studio.'],
       ['Coins','Lower your selling fee','Credits you earn by using Aksistant take one point off the fee.'],
       ['Gift','Claim your daily gift','Keep tapping your name on Home to unlock a credit a day.']
     ]})+
     '<p class="tour-credit" data-tour-credit role="status"'+(reward==='ready'?' hidden':'')+'>'+
     (reward==='ready'?'':reward==='failed'?'Your welcome credits are available to claim.':'Setting up your welcome credits…')+'</p>',
   actions:(reward==='failed'?Button('Claim credits','welcome-claim','quiet'):'')+Button('Continue','tour-next','primary')
 };
 if(step==='mic'){
   const ready=mic.index===micPhrases.length;
   const busy=['connecting','listening'].includes(mic.phase);
   const index=mic.index||0;
   const progress=ready?'Both phrases recognised':'Phrase '+(index+1)+' of '+micPhrases.length;
   return {inlineTitle:true,body:welcomePanel('Try your microphone',ready?'Your microphone is ready.':'Say two short phrases to test voice chat.',emblem('Mic'),{heading:'Using voice chat',Icon,rows:[
     ['Mic','Speak to Aksistant','Start a payment or ask a question out loud.'],
     ['ShieldCheck','Review before you pay','Check the payment details before approving.'],
     ['MessageCircle','Type anytime','You can switch to typing in Chat.']
   ]})+
     '<div class="tour-mic-check"><strong>'+progress+'</strong>'+(ready?'':'<p>Say “'+esc(micPhrases[index])+'”</p>')+
     '<div data-mic-status role="status">'+esc(mic.status||'')+'</div><div data-mic-transcript>'+ (mic.transcript?'Heard “'+esc(mic.transcript)+'”':'')+'</div></div>',
     actions:ready?Button('Continue','tour-finish','primary'):Button('Skip for now','tour-finish','quiet')+Button(busy?'Listening…':mic.phase==='error'?'Try again':index?'Test next phrase':'Test microphone','tour-mic','primary','Mic',busy)};
 }
 if(step==='offer')return {inlineTitle:true,body:welcomePanel('Take a quick tour?','Get to know Aksistant in six steps.',emblem('MessageCircle'),{heading:'What you’ll see',Icon,rows:[
   ['MessageCircle','Start in Chat','Speak, type or tap a shortcut to start a payment.'],
   ['Wallet','Get to know your wallet','Find your balance and money controls.'],
   ['ArrowRight','Switch modes','Move between Chat and Wallet anytime.']
 ]}),actions:Button('Skip tour','tour-skip','quiet')+Button('Start tour','tour-next','primary')};
 if(step==='finish'&&setup.walletActivated!==undefined){
   const wallet=setup.walletActivated?'Activated':'Not activated';
   const pin=setup.pinSet?'Set':'Not set';
   const statusRow=(title,value,icon,complete)=>'<div class="onboarding-setup-row"><dt><span class="profile-row-icon" aria-hidden="true">'+Icon(icon)+'</span>'+esc(title)+'</dt><dd data-status="'+(complete?'complete':'pending')+'">'+esc(value)+'</dd></div>';
   return {inlineTitle:true,body:'<div class="signup-username-welcome earn-role-welcome">'+icon3d('rocket')+'<h2 id="sheet-title">You’re ready</h2><p>Your Aksistant account is ready to explore.</p></div>'+
     '<dl class="onboarding-setup-status" aria-label="Account setup">'+
     (setup.tierLabel?statusRow('Verification tier',setup.tierLabel,'ShieldCheck',true):'')+
     statusRow('Wallet',wallet,'Wallet',setup.walletActivated)+statusRow('Payment PIN',pin,'Lock',setup.pinSet)+'</dl>',
     // Two buttons at most: the next setup step is primary, the step after it (or Open Chat) sits beside it.
     actions:sheetFooterActions(!setup.walletActivated?(!setup.pinSet?Button('Set payment PIN','account-setup:pin','quiet'):Button('Open Chat','tour-done','quiet'))+Button('Activate wallet','account-setup:wallet','primary'):
       !setup.pinSet?Button('Open Chat','tour-done','quiet')+Button('Set payment PIN','account-setup:pin','primary'):
       Button('Fund wallet','tour-fund','quiet')+Button('Open Chat','tour-done','primary'))};
 }
 if(step==='finish')return {title:'You’re ready',body:card('Wallet','Make your first payment','Fund your wallet when you’re ready, or head straight to Aksistant.'),actions:Button('Open Chat','tour-done','quiet')+Button('Fund wallet','tour-fund','primary')};
 const [title,detail,icon]=steps[step];
 return {title:'Quick tour',body:stepProgress(step+1,['Chat','Wallet','Earn'])+card(icon,title,detail),actions:Button('Skip tour','tour-skip','quiet')+Button('Next','tour-next','primary')};
}
