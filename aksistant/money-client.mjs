import {currentMode} from './usage-client.mjs';

// Integration Dev wallet: the server ledger and provider sandboxes, never sample results.
async function call(path,body){
 const response=await fetch('/api/money/'+path,body?{method:'POST',headers:{'Content-Type':'application/json','X-Kamso-Mode':currentMode()},body:JSON.stringify(body)}:{cache:'no-store'});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw Object.assign(new Error(data.error||'The provider could not be reached. Try again.'),{status:response.status});
 return data;
}
export const moneyApi={
 summary:()=>call('summary'),
 fundingAccount:()=>call('funding-account',{}),
 pay:details=>call('pay',details),
 send:details=>call('send',details),
 refresh:reference=>call('refresh',{reference}),
 plans:network=>call('plans?network='+encodeURIComponent(network)),
 banks:()=>call('banks'),
 resolve:details=>call('resolve-account',details),
 meter:details=>call('verify-meter',details),
 payoutAccounts:()=>call('payout-accounts'),payoutBanks:()=>call('payout-banks'),
 payoutLookup:details=>call('payout-lookup',details),payoutAdd:details=>call('payout-add',details),
 payoutDefault:details=>call('payout-default',details),payoutRemove:details=>call('payout-remove',details)
};

// Identity checks run on the server against the Dojah sandbox; the result is kept, never the record.
async function checkCall(path,body){
 const response=await fetch('/api/checks/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw Object.assign(new Error(data.error||'The check could not be completed. Try again.'),{status:response.status});
 return data;
}
export const checksApi={status:()=>checkCall('status'),identity:details=>checkCall('identity',details),
 bvnSelfie:details=>checkCall('bvn-selfie',details),bvnConfirm:confirm=>checkCall('bvn-confirm',{confirm}),
 widgetStart:bvn=>checkCall('widget-start',{bvn}),widgetResult:reference=>checkCall('widget-result',{reference})};

// Lookups are asked once per value. Until the answer arrives the caller sees null, and
// `done` runs when it lands so the screen can check again.
const answers=new Map();
export function lookupOnce(key,load,done){
 if(answers.has(key))return answers.get(key);
 answers.set(key,null);
 load().then(result=>answers.set(key,result),error=>answers.set(key,{error:error.message})).finally(done);
 return null;
}
