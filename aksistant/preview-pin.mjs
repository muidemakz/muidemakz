import {readPreviewAccount} from './preview-account.mjs';
import {isPreviewSecret,matchesPreviewSecret} from './preview-secret.mjs';
import {setPreviewPin} from './preview-account.mjs';
import {accountRequest,integratedAccountAuth} from './firebase-phone.mjs';

const key='kamso-preview-pin-v1';
function readPin(){
 const account=readPreviewAccount();
 if(account)return account.pin;
 try{
  const record=JSON.parse(localStorage.getItem(key));
  return isPreviewSecret(record)?record:null;
 }catch{return null;}
}
// With a real phone account the PIN is saved and checked on the server.
let accountPin=false;
export const useAccountPin=account=>{accountPin=Boolean(account?.hasPin);};
export const hasPreviewPin=()=>integratedAccountAuth?accountPin:Boolean(readPin());
export async function savePin(pin,account){
 if(!integratedAccountAuth)return setPreviewPin(pin);
 await accountRequest('pin-set',{pin});
 accountPin=true;
 return {...account,hasPin:true};
}
export async function verifyPreviewPin(pin){
 if(integratedAccountAuth)return (await accountRequest('pin-check',{pin})).match;
 const stored=readPin();
 return Boolean(stored)&&/^\d{4}$/.test(pin)&&await matchesPreviewSecret(pin,stored);
}
