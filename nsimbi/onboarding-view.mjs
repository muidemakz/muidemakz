import {escapeHTML as esc,stepProgress} from './ui-components.mjs';
export const TOUR_KEY='kamso-welcome-v1';
const steps=[
 ['Chat with Kamso','Ask to send money, buy airtime or pay a bill. Speak or type, then review before paying.','MessageCircle'],
 ['Open your wallet','Swipe up or tap Wallet mode to fund your wallet and find transactions.','Wallet'],
 ['Sell with Earn','Set up as a reseller or vendor, then manage products and orders from Shop.','TrendingUp']
];
export function nextTourStep(step){return step==='welcome'?0:step+1>=steps.length?'mic':step+1;}
export const micPhrases=['How are you today','I would like to make a payment'];
export function micPhraseMatches(expected,transcript){
 const words=value=>value.toLowerCase().match(/[a-z]+/g)?.join(' ')||'';
 return (' '+words(transcript)+' ').includes(' '+words(expected)+' ');
}
export function tourView(step,reward,{Icon,Button},mic={}){
 const card=(icon,title,detail)=>`<div class="tour-card"><span aria-hidden="true">${Icon(icon)}</span><h3>${title}</h3><p>${detail}</p></div>`;
 if(step==='welcome')return {inlineTitle:true,body:`<div class="welcome-intro"><h2 id="sheet-title">Welcome to Kamso</h2><div class="welcome-illustration" aria-hidden="true"><span class="welcome-note welcome-note-chat">${Icon('MessageCircle')}</span><span class="welcome-note welcome-note-wallet">${Icon('Wallet')}</span><span class="welcome-note welcome-note-gift">${Icon('Gift')}</span></div></div>`+`<p class="tour-credit" data-tour-credit role="status">${reward==='ready'?'Your 5 welcome credits are ready. Use them toward a Smart Earn campaign fee.':reward==='failed'?'Your welcome credits are available to claim.':'Setting up your welcome credits…'}</p>`,actions:(reward==='failed'?Button('Claim credits','welcome-claim','quiet'):'')+Button('Skip tour','tour-skip','quiet')+Button('Start tour','tour-next','primary')};
 if(step==='mic'){
   const ready=mic.index===micPhrases.length;
   const busy=['connecting','listening'].includes(mic.phase);
   const index=mic.index||0;
   const progress=ready?'Both phrases recognised':'Phrase '+(index+1)+' of '+micPhrases.length;
   return {title:'Try your microphone',body:card('Mic',ready?'Your microphone is ready':'Check your voice',ready?'You can now speak to Kamso.':'Say each phrase to check how your browser hears you.')+
     '<div class="tour-mic-check"><strong>'+progress+'</strong>'+(ready?'':'<p>Say “'+esc(micPhrases[index])+'”</p>')+
     '<div data-mic-status role="status">'+esc(mic.status||'')+'</div><div data-mic-transcript>'+ (mic.transcript?'Heard “'+esc(mic.transcript)+'”':'')+'</div></div>',
     actions:ready?Button('Continue','tour-finish','primary'):Button('Skip for now','tour-finish','quiet')+Button(busy?'Listening…':mic.phase==='error'?'Try again':index?'Test next phrase':'Test microphone','tour-mic','primary','Mic',busy)};
 }
 if(step==='finish')return {title:'You’re ready',body:card('Wallet','Make your first payment','Fund your wallet when you’re ready, or head straight to Kamso.'),actions:Button('Open Kamso','tour-done','quiet')+Button('Fund wallet','tour-fund','primary')};
 const [title,detail,icon]=steps[step];
 return {title:'Quick tour',body:stepProgress(step+1,['Chat','Wallet','Earn'])+card(icon,title,detail),actions:Button('Skip tour','tour-skip','quiet')+Button('Next','tour-next','primary')};
}
