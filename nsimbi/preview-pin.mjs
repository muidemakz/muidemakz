import {readPreviewAccount} from './preview-account.mjs';
import {isPreviewSecret,matchesPreviewSecret} from './preview-secret.mjs';

const key='kamso-preview-pin-v1';
function readPin(){
 const account=readPreviewAccount();
 if(account)return account.pin;
 try{
  const record=JSON.parse(localStorage.getItem(key));
  return isPreviewSecret(record)?record:null;
 }catch{return null;}
}
export const hasPreviewPin=()=>Boolean(readPin());
export async function verifyPreviewPin(pin){
 const stored=readPin();
 return Boolean(stored)&&/^\d{4}$/.test(pin)&&await matchesPreviewSecret(pin,stored);
}
