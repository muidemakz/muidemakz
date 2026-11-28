const prefix='kamso-preview-device-auth:';
const encoder=new TextEncoder();
const bytes=value=>new Uint8Array(value);
const base64url=value=>btoa(String.fromCharCode(...bytes(value))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const challenge=()=>crypto.getRandomValues(new Uint8Array(32));

export function deviceAuthSettings(phone){
  try{return JSON.parse(localStorage.getItem(prefix+phone))||{};}catch{return {};}
}
export const deviceAuthAvailable=()=>Boolean(globalThis.isSecureContext&&globalThis.PublicKeyCredential&&navigator.credentials&&crypto.subtle);

export async function updateDeviceAuth(phone,settings){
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
      challenge:nonce,rp:{name:'Kamso Preview',id:location.hostname},user:{id:challenge(),name:'Kamso preview account',displayName:'Kamso preview account'},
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
