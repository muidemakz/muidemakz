// How members use Aksistant: time in Chat mode and Wallet mode, how often each is opened, and switches between them.
// Only counts are sent to the server, never what's on screen. The one thing sent from what people type is the name of
// a product they ask Chat to find (countSearch), counted without who asked. Aksistant Admin shows the totals.
// Chat mode is the chat screen; Wallet mode is the wallet and its pages (shop, orders, history). Other screens
// (profile, a service page) aren't counted for either.
export const WALLET_VIEWS=['home','wallet','shop','orders','transactions','catalogue','analytics'];
export const modeOf=view=>view==='chat'?'chat':WALLET_VIEWS.includes(view)?'wallet':'';
export const currentMode=()=>modeOf(globalThis.document?.querySelector('#app')?.dataset.view||'');

// Sums kept in memory between sends. tick(): add the time since the last tick to the mode on screen.
export function createUsageTracker({now=()=>Date.now(),mode=currentMode,send}={}){
 // onScreen: the mode showing now ('' on other screens). shown: the last mode seen this visit, for counting switches.
 let last=now(),onScreen='',shown='',visible=true;
 const empty=()=>({wallet:0,chat:0,opens:{wallet:0,chat:0},switches:0});
 let sums=empty();
 function tick(){
  const at=now(),spent=Math.min(at-last,120000);last=at;
  if(onScreen)sums[onScreen]+=spent/1000;
  onScreen=visible?mode():'';
  if(onScreen&&onScreen!==shown){
   if(shown)sums.switches++;else sums.opens[onScreen]++;
   shown=onScreen;
  }
 }
 function flush(){
  tick();
  const out={wallet:Math.round(sums.wallet),chat:Math.round(sums.chat),opens:sums.opens,switches:sums.switches};
  if(!out.wallet&&!out.chat&&!out.opens.wallet&&!out.opens.chat&&!out.switches)return null;
  sums=empty();send?.(out);return out;
 }
 // Leaving the app ends the visit; coming back counts as opening it again in whatever mode is on screen.
 function setVisible(value){
  if(value===visible)return;
  if(!value){tick();visible=false;onScreen='';shown='';flush();}
  else{visible=true;last=now();tick();}
 }
 return {tick,flush,setVisible};
}

export function countSearch({item,states}={}){
 if(item)void fetch('./api/usage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({search:{item,states}})}).catch(()=>{});
}

// In the app: check every few seconds, send at most once a minute and whenever the app is hidden.
export function startUsage(){
 const send=body=>fetch('/api/usage',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).catch(()=>{});
 const tracker=createUsageTracker({send});
 tracker.tick();
 setInterval(()=>tracker.tick(),3000);
 setInterval(()=>tracker.flush(),60000);
 document.addEventListener('visibilitychange',()=>tracker.setVisible(document.visibilityState==='visible'));
 addEventListener('pagehide',()=>tracker.flush());
 return tracker;
}
