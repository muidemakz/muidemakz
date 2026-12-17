import {PHONE_PATTERN} from './model.mjs';
import {createPreviewSecret,isPreviewSecret,matchesPreviewSecret} from './preview-secret.mjs';

const key='kamso-preview-account-v1';
export const isEmail=value=>typeof value==='string'&&value.length<=120&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const validName=value=>typeof value==='string'&&value.length>=2&&value.length<=100&&/^[\p{L}\p{M} .’'-]+$/u.test(value)&&/\p{L}/u.test(value);
export const validUsername=value=>typeof value==='string'&&/^[a-zA-Z0-9._]{2,24}$/.test(value);
export function previewPhone(value){
 const cleaned=value.trim().replace(/[\s()-]/g,'');
 if(!PHONE_PATTERN.test(cleaned))return '';
 return '+234'+cleaned.slice(-10);
}

const optionalPin=value=>value===''||isPreviewSecret(value);
export function readPreviewAccount(){
 try{
  const record=JSON.parse(localStorage.getItem(key));
  if(!record||!validName(record.name)||(record.email!==''&&!isEmail(record.email))||typeof record.phone!=='string'||
     previewPhone(record.phone)!==record.phone||!isPreviewSecret(record.password)||!optionalPin(record.pin))return null;
  return record;
 }catch{return null;}
}

// What the member agreed to: {terms:{version,at}, dataCheck:{version,at}}. Anything malformed is dropped.
const agreementsOf=value=>Object.fromEntries(['terms','dataCheck'].filter(doc=>typeof value?.[doc]?.version==='string'&&Number.isFinite(value[doc].at)).map(doc=>[doc,{version:value[doc].version,at:value[doc].at}]));
export const publicAccount=({name,firstName,lastName,email,phone,emailVerified,signInMethod,pin,walletActivated,offersSeen,residentialAddress,agreements,deletionRequestedAt})=>({name,firstName,lastName,email,phone,emailVerified:!!email&&emailVerified!==false,signInMethod,pinSet:Boolean(pin),walletActivated:walletActivated===true,offersSeen:offersSeen===true,agreements:agreementsOf(agreements),deletionRequestedAt:Number.isFinite(deletionRequestedAt)?deletionRequestedAt:0,...(typeof residentialAddress==='string'&&residentialAddress.trim()?{residentialAddress:residentialAddress.trim().slice(0,300)}:{})});

export function verifyPreviewEmail(email){
 const account=readPreviewAccount();
 if(!account||!isEmail(email)||(account.email&&account.email!==email))return null;
 if(account.email===email&&account.emailVerified!==false)return publicAccount(account);
 const verified={...account,email,emailVerified:true};
 localStorage.setItem(key,JSON.stringify(verified));
 return publicAccount(verified);
}

export async function createPreviewAccount(contact,password,pin=''){
 const passwordSecret=await createPreviewSecret(password);
 const pinSecret=pin?await createPreviewSecret(pin):'';
 if(readPreviewAccount())return null;
 const record={...contact,password:passwordSecret,pin:pinSecret};
 localStorage.setItem(key,JSON.stringify(record));
 return publicAccount(record);
}

export function updatePreviewAccount(phone,patch={}){
 const account=readPreviewAccount();
 if(!account||account.phone!==phone)return null;
 const next={...account};
 if(typeof patch.name==='string'&&validName(patch.name))next.name=patch.name;
 if(typeof patch.firstName==='string'&&patch.firstName&&validName(patch.firstName))next.firstName=patch.firstName;
 if(typeof patch.lastName==='string'&&patch.lastName&&validName(patch.lastName))next.lastName=patch.lastName;
 if(typeof patch.walletActivated==='boolean')next.walletActivated=patch.walletActivated;
 if(typeof patch.offersSeen==='boolean')next.offersSeen=patch.offersSeen;
 if(patch.agreements)next.agreements={...agreementsOf(next.agreements),...agreementsOf(patch.agreements)};
 if(Number.isFinite(patch.deletionRequestedAt))next.deletionRequestedAt=patch.deletionRequestedAt;
 localStorage.setItem(key,JSON.stringify(next));
 return publicAccount(next);
}

export async function setPreviewPin(pin){
 if(!/^\d{4}$/.test(pin))return null;
 const account=readPreviewAccount();
 if(!account)return null;
 const secret=await createPreviewSecret(pin);
 const next={...account,pin:secret};
 localStorage.setItem(key,JSON.stringify(next));
 return publicAccount(next);
}

export async function matchPreviewAccount(identifier,password){
 const record=readPreviewAccount();
 if(!record||!await matchesPreviewSecret(password,record.password))return null;
 const matchesEmail=record.emailVerified!==false&&identifier.toLowerCase()===record.email;
 return matchesEmail||previewPhone(identifier)===record.phone?publicAccount(record):null;
}

export async function resetPreviewPassword(phone,password){
 const passwordSecret=await createPreviewSecret(password);
 const account=readPreviewAccount();
 if(!account||account.phone!==phone)return false;
 localStorage.setItem(key,JSON.stringify({...account,password:passwordSecret,signInMethod:'passcode'}));
 return true;
}
