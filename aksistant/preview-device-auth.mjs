import {accountRequest,integratedAccountAuth} from './firebase-phone.mjs';

const prefix='kamso-preview-device-auth:';
const encoder=new TextEncoder();
const bytes=value=>new Uint8Array(value);
const base64url=value=>btoa(String.fromCharCode(...bytes(value))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const fromBase64url=value=>Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),char=>char.charCodeAt(0));
const challenge=()=>crypto.getRandomValues(new Uint8Array(32));

export function deviceAuthSettings(phone){
  try{return JSON.parse(localStorage.getItem(prefix+phone))||{};}catch{return {};}
}
export const deviceAuthAvailable=()=>Boolean(globalThis.isSecureContext&&globalThis.PublicKeyCredential&&navigator.credentials&&crypto.subtle);

// With a real account, the Aksistant server keeps this device's public key and checks every Face ID or
// fingerprint sign in and payment approval. The passcode confirms who is setting it up.
async function updateAccountDeviceAuth(phone,settings,passcode){
  const previous=deviceAuthSettings(phone);
  const options=await accountRequest('device-options',{passcode});
  if(!settings.signIn&&!settings.payments){
    if(previous.serverId)await accountRequest('device-remove',{id:previous.serverId});
    localStorage.removeItem(prefix+phone);
    return;
  }
  let id=previous.serverId;
  if(!id){
    if(!deviceAuthAvailable()||!await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())throw Error('Face ID or fingerprint isn’t available on this device. Continue with your passcode or PIN.');
    const credential=await navigator.credentials.create({publicKey:{
      challenge:fromBase64url(options.challenge),rp:{name:'Aksistant',id:options.rpId},
      user:{id:fromBase64url(options.userId),name:'Aksistant account',displayName:'Aksistant account'},
      pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],
      excludeCredentials:options.exclude.map(item=>({type:'public-key',id:fromBase64url(item)})),
      authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'discouraged',userVerification:'required'},
      timeout:60000,attestation:'none'
    }});
    const response=credential?.response;
    if(!response?.getPublicKey?.()||!response.getAuthenticatorData)throw Error('This browser can’t set up Face ID or fingerprint. Update it or use your passcode.');
    ({id}=await accountRequest('device-register',{id:base64url(credential.rawId),publicKey:base64url(response.getPublicKey()),
      alg:response.getPublicKeyAlgorithm(),clientDataJSON:base64url(response.clientDataJSON),authenticatorData:base64url(response.getAuthenticatorData())}));
  }
  localStorage.setItem(prefix+phone,JSON.stringify({signIn:settings.signIn,payments:settings.payments,serverId:id}));
}
// Returns the signed-in account for sign in, or true once a payment is approved.
async function verifyAccountDeviceAuth(phone,purpose){
  const settings=deviceAuthSettings(phone);
  if(!deviceAuthAvailable()||!settings[purpose]||!settings.serverId)return false;
  // A passcode reset removes the account's devices, so this device is set up again from Security & privacy.
  const options=await accountRequest(purpose==='signIn'?'device-challenge':'device-approve-start',purpose==='signIn'?{phone}:{})
    .catch(error=>{if(error.status===404)localStorage.removeItem(prefix+phone);throw error;});
  if(!options.allow.includes(settings.serverId)){localStorage.removeItem(prefix+phone);return false;}
  const credential=await navigator.credentials.get({publicKey:{challenge:fromBase64url(options.challenge),rpId:options.rpId,
    allowCredentials:[{type:'public-key',id:fromBase64url(settings.serverId)}],userVerification:'required',timeout:60000}});
  if(!credential)return false;
  const {clientDataJSON,authenticatorData,signature}=credential.response;
  const signed={phone,id:base64url(credential.rawId),clientDataJSON:base64url(clientDataJSON),authenticatorData:base64url(authenticatorData),signature:base64url(signature)};
  if(purpose==='signIn')return accountRequest('device-signin',signed);
  return Boolean((await accountRequest('device-approve',signed)).match);
}

export async function updateDeviceAuth(phone,settings,{passcode}={}){
  if(integratedAccountAuth)return updateAccountDeviceAuth(phone,settings,passcode);
  const previous=deviceAuthSettings(phone);
  if(!settings.signIn&&!settings.payments){
    localStorage.removeItem(prefix+phone);
    return;
  }
  let id=previous.id,key=previous.key;
  if(!id||!key){
    if(!deviceAuthAvailable()||!await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())throw Error('Device verification is unavailable. Continue with your passcode or PIN.');
    const nonce=challenge();
    const credential=await navigator.credentials.create({publicKey:{
      challenge:nonce,rp:{name:'Aksistant Preview',id:location.hostname},user:{id:challenge(),name:'Aksistant preview account',displayName:'Aksistant preview account'},
      pubKeyCredParams:[{type:'public-key',alg:-7}],
      authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'discouraged',userVerification:'required'},
      timeout:60000,attestation:'none'
    }});
    const publicKey=credential?.response.getPublicKey();
    const client=credential&&JSON.parse(new TextDecoder().decode(credential.response.clientDataJSON));
    if(!publicKey||client?.type!=='webauthn.create'||client.challenge!==base64url(nonce)||client.origin!==location.origin||client.crossOrigin)throw Error('Could not set up device verification.');
    id=Array.from(bytes(credential.rawId));key=Array.from(bytes(publicKey));
  }
  localStorage.setItem(prefix+phone,JSON.stringify({...settings,id,key}));
}

function ecdsaSignature(input){
  const der=bytes(input);
  if(der[0]!==0x30||der[1]!==der.length-2||der[2]!==2)throw Error('Invalid device signature.');
  const middle=4+der[3];
  if(der[middle]!==2||middle+2+der[middle+1]!==der.length)throw Error('Invalid device signature.');
  const signature=new Uint8Array(64);
  for(const [offset,length,output] of [[4,der[3],0],[middle+2,der[middle+1],32]]){
    const part=der.slice(offset,offset+length);
    const scalar=part.length===33&&part[0]===0?part.slice(1):part;
    if(!scalar.length||scalar.length>32)throw Error('Invalid device signature.');
    signature.set(scalar,output+32-scalar.length);
  }
  return signature;
}

export async function verifyDeviceAuth(phone,purpose){
  if(integratedAccountAuth)return verifyAccountDeviceAuth(phone,purpose);
  const settings=deviceAuthSettings(phone);
  if(!deviceAuthAvailable()||!settings[purpose]||!settings.id||!settings.key)return false;
  const nonce=challenge();
  const credential=await navigator.credentials.get({publicKey:{challenge:nonce,rpId:location.hostname,allowCredentials:[{type:'public-key',id:Uint8Array.from(settings.id)}],userVerification:'required',timeout:60000}});
  if(!credential||base64url(credential.rawId)!==base64url(settings.id))return false;
  const {clientDataJSON,authenticatorData,signature}=credential.response;
  const client=JSON.parse(new TextDecoder().decode(clientDataJSON));
  if(client.type!=='webauthn.get'||client.challenge!==base64url(nonce)||client.origin!==location.origin||client.crossOrigin)return false;
  const auth=bytes(authenticatorData);
  if(auth.length<37||(auth[32]&5)!==5)return false;
  const rpHash=bytes(await crypto.subtle.digest('SHA-256',encoder.encode(location.hostname)));
  if(rpHash.some((octet,index)=>octet!==auth[index]))return false;
  const clientHash=bytes(await crypto.subtle.digest('SHA-256',clientDataJSON));
  const signed=new Uint8Array(auth.length+clientHash.length);
  signed.set(auth);signed.set(clientHash,auth.length);
  const key=await crypto.subtle.importKey('spki',Uint8Array.from(settings.key),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  return crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,ecdsaSignature(signature),signed);
}
