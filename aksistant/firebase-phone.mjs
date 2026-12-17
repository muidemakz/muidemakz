const provider=globalThis.document?.querySelector('meta[name="kamso-account-auth"]')?.content;
export const integratedAccountAuth=provider==='firebase'||provider==='twilio';

export async function accountRequest(action,input,{timeout=12000}={}){
 const options=input?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)}:{};
 const response=await fetch('/api/account/'+action,{...options,signal:AbortSignal.timeout(timeout)});
 const data=await response.json().catch(()=>null);
 if(!response.ok)throw Object.assign(new Error(data?.error||'Account service unavailable. Try again.'),{status:response.status});
 return data;
}

let sdk;
async function firebasePhone(){
 sdk??=Promise.all([
  accountRequest('config'),
  import('https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js'),
  import('https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js')
 ]).then(async ([config,app,auth])=>{
  const instance=auth.getAuth(app.initializeApp(config));
  await auth.setPersistence(instance,auth.inMemoryPersistence);
  return {instance,auth};
 }).catch(error=>{sdk=undefined;throw error;});
 return sdk;
}

export async function sendPhoneCode(phone,container){
 if(provider==='twilio')return accountRequest('send-code',{phone});
 const {instance,auth}=await firebasePhone();
 const verifier=new auth.RecaptchaVerifier(instance,container,{size:'invisible'});
 try{return await auth.signInWithPhoneNumber(instance,phone,verifier);}
 finally{verifier.clear();}
}

export async function phoneToken(confirmation,code){
 if(provider==='twilio')return (await accountRequest('check-code',{phone:confirmation.phone,code})).token;
 const {instance,auth}=await firebasePhone();
 const {user}=await confirmation.confirm(code);
 try{return await user.getIdToken();}
 finally{await auth.signOut(instance);}
}

export function phoneError(error){
 if(provider==='twilio')return error.message;
 switch(error.code){
  case 'auth/invalid-verification-code':return 'That code didn’t match. Try again.';
  case 'auth/code-expired':
  case 'auth/session-expired':return 'That code expired. Request another code.';
  case 'auth/too-many-requests':
  case 'auth/quota-exceeded':return 'SMS sending is temporarily limited. Try again later.';
  case 'auth/billing-not-enabled':return 'SMS sending is unavailable until Firebase billing is enabled.';
  case 'auth/captcha-check-failed':return 'Phone verification could not start. Try again.';
  default:return 'Phone verification is unavailable. Check your connection and try again.';
 }
}
