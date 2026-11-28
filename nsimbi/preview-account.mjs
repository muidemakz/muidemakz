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

export function readPreviewAccount(){
 try{
  const record=JSON.parse(localStorage.getItem(key));
  if(!record||!validName(record.name)||(record.email!==''&&!isEmail(record.email))||typeof record.phone!=='string'||
     previewPhone(record.phone)!==record.phone||!isPreviewSecret(record.password)||!isPreviewSecret(record.pin))return null;
  return record;
 }catch{return null;}
}

export const publicAccount=({name,firstName,lastName,email,phone,emailVerified,signInMethod})=>({name,firstName,lastName,email,phone,emailVerified:!!email&&emailVerified!==false,signInMethod});

export function verifyPreviewEmail(email){
 const account=readPreviewAccount();
 if(!account||!isEmail(email)||(account.email&&account.email!==email))return null;
 if(account.email===email&&account.emailVerified!==false)return publicAccount(account);
 const verified={...account,email,emailVerified:true};
 localStorage.setItem(key,JSON.stringify(verified));
 return publicAccount(verified);
}

export async function createPreviewAccount(contact,password,pin){
 const [passwordSecret,pinSecret]=await Promise.all([createPreviewSecret(password),createPreviewSecret(pin)]);
 if(readPreviewAccount())return null;
 const record={...contact,password:passwordSecret,pin:pinSecret};
 localStorage.setItem(key,JSON.stringify(record));
 return publicAccount(record);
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
 localStorage.setItem(key,JSON.stringify({...account,password:passwordSecret}));
 return true;
}
