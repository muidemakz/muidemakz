import {accountRequest} from './firebase-phone.mjs';
import {syncedKey} from './account-keys.mjs';

// In Dev the account on the server is the record. The browser keeps a working copy.
const marker='kamso-account-sync';
// Records made before accounts saved data that hold sample money. They are never carried over.
const sampleMoney=['kamso-concept-v3'];
let phone,revision=0,sent='',timer=0,sending=null,stopped=true;
let write,erase;

const snapshot=()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).filter(syncedKey).sort()
  .map(key=>[key,localStorage.getItem(key)])));
const sorted=data=>JSON.stringify(Object.fromEntries(Object.keys(data).sort().map(key=>[key,data[key]])));
const note=()=>{try{return JSON.parse(localStorage.getItem(marker));}catch{return null;}};
const remember=()=>write.call(localStorage,marker,JSON.stringify({phone,revision}));
const clearRecords=()=>{for(const key of Object.keys(localStorage).filter(syncedKey))erase.call(localStorage,key);};

function watch(){
  if(write)return;
  write=Storage.prototype.setItem;erase=Storage.prototype.removeItem;
  Storage.prototype.setItem=function(key,value){write.call(this,key,value);if(this===localStorage&&syncedKey(key))schedule();};
  Storage.prototype.removeItem=function(key){erase.call(this,key);if(this===localStorage&&syncedKey(key))schedule();};
}
function schedule(delay=800){
  if(stopped)return;
  clearTimeout(timer);
  timer=setTimeout(()=>void saveAccountData(),delay);
}

export async function saveAccountData(){
  if(stopped)return true;
  if(sending)await sending;
  const text=snapshot();
  if(text===sent)return true;
  sending=(async()=>{
    try{
      ({revision}=await accountRequest('data',{revision,data:JSON.parse(text)}));
      sent=text;remember();return true;
    }catch(error){
      // Another device saved first. Reloading takes the newer account record.
      if(error.status===409){stopped=true;location.reload();}
      else if(error.status!==401&&error.status!==413)schedule(10_000);
      dispatchEvent(new CustomEvent('kamso-account-save-failed',{detail:error.message}));
      return false;
    }finally{sending=null;}
  })();
  return sending;
}

export async function loadAccountData(accountPhone){
  watch();
  phone=accountPhone;stopped=true;
  const before=note();
  if(before&&before.phone!==phone){clearRecords();erase.call(localStorage,marker);}
  const server=await accountRequest('data');
  revision=server.revision;
  if(revision===0){
    if(!note())for(const key of sampleMoney)erase.call(localStorage,key);
    sent=sorted({});
  }else{
    const mine=note();
    if(mine?.revision!==revision){
      clearRecords();
      for(const [key,value] of Object.entries(server.data))if(syncedKey(key))write.call(localStorage,key,value);
    }
    sent=sorted(server.data);
  }
  remember();
  stopped=false;
  schedule(0);
}

// Signing out leaves nothing of the account in this browser, once it is safely saved.
export async function leaveAccountData(){
  const saved=await saveAccountData();
  stopped=true;clearTimeout(timer);
  if(saved&&erase){clearRecords();erase.call(localStorage,marker);}
}

if(globalThis.document)document.addEventListener('visibilitychange',async()=>{
  if(stopped)return;
  if(document.visibilityState==='hidden'){void saveAccountData();return;}
  if(snapshot()!==sent)return;
  const server=await accountRequest('data').catch(()=>null);
  if(server&&server.revision>revision){stopped=true;location.reload();}
});
