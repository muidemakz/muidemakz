import {escapeHTML as esc} from './ui-components.mjs';

const codeLifetime=5*60*1000;
const resendWait=30*1000;

export function previewCode(previous){
 let value;
 do{value=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0');}
 while(value===previous);
 return {value,issued:Date.now(),attempts:0};
}

function digitFields(){
 const cells=Array.from({length:6},(_,i)=>'<input id="verification-code'+(i?'-'+(i+1):'')+'" data-code-digit aria-label="Digit '+(i+1)+' of 6" inputmode="numeric" autocomplete="'+(i?'off':'one-time-code')+'" maxlength="'+(i?1:6)+'" aria-describedby="verification-code-error">');
 return '<div class="entry-code-cells" role="group" aria-label="Verification code">'+cells.join('')+'</div>';
}
export const verificationCodeInstruction=destination=>`Enter the six digit code for <strong>${esc(destination)}</strong>.`;

export function verificationCodeBody(challenge,destination,{split=false,showInstruction=true}={}){

 return `${showInstruction?'<p>'+verificationCodeInstruction(destination)+'</p>':''}
  ${challenge.remote?'<div data-phone-recaptcha></div>':`<aside class="entry-preview-code"><strong>Preview code</strong><p>Messages are simulated. Use this code to test verification.</p><output data-preview-code>${challenge.value}</output></aside>`}
  <form id="verification-code-form" class="verification-code-form" novalidate><div class="entry-field"><label for="verification-code">Verification code</label>
  ${split?digitFields():'<input id="verification-code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-describedby="verification-code-error" required>'}</div>
  <p id="verification-code-error" class="entry-error" role="alert"></p>
  <button class="entry-text-action verification-resend" type="button" data-entry-resend>Resend code</button></form>`;
}

export const verificationSubmit=label=>`<button type="submit" class="button primary" form="verification-code-form">${label}</button>`;


export function bindVerificationCode(container,challenge,onVerify,{send,verify,onError}={}){
 const form=container.querySelector('#verification-code-form');
 if(!form)return;
 const digits=[...form.querySelectorAll('[data-code-digit]')];
 const inputs=digits.length?digits:[form.elements.code];
 const input=inputs[0];
 digits.forEach((cell,index)=>{
  const insert=value=>{
   const numbers=value.replace(/\D/g,'').slice(0,digits.length-index);
   cell.value='';
   [...numbers].forEach((number,offset)=>{digits[index+offset].value=number;});
   if(numbers)digits[Math.min(index+numbers.length,digits.length-1)].focus();
   input.removeAttribute('aria-invalid');
  };
  cell.oninput=()=>insert(cell.value);
  cell.onpaste=event=>{event.preventDefault();insert(event.clipboardData.getData('text'));};
  cell.onfocus=()=>cell.select();
  cell.onkeydown=event=>{
   if(event.key==='Backspace'&&!cell.value&&index){event.preventDefault();digits[index-1].value='';digits[index-1].focus();}
   if(event.key==='ArrowLeft'&&index){event.preventDefault();digits[index-1].focus();}
   if(event.key==='ArrowRight'&&index<digits.length-1){event.preventDefault();digits[index+1].focus();}
  };
 });
 const feedback=form.querySelector('[role=alert]');
 const resend=form.querySelector('[data-entry-resend]');
 let pending=false;
 const busy=value=>{
  pending=value;
  form.setAttribute('aria-busy',String(value));
  container.querySelector('[form="verification-code-form"]').disabled=value;
  countdown();
 };
 const countdown=()=>{
  const seconds=Math.max(0,Math.ceil((resendWait-Date.now()+challenge.issued)/1000));
  resend.disabled=pending||seconds>0;
  const label=seconds?'Resend code in '+seconds+'s':'Resend code';
  if(resend.textContent!==label)resend.textContent=label;
 };
 countdown();
 const timer=setInterval(()=>{
  if(!form.isConnected){clearInterval(timer);return;}
  countdown();
 },1000);
 resend.onclick=async()=>{
  if(pending||Date.now()-challenge.issued<resendWait)return;
  if(send){
   busy(true);
   try{
    await send(container.querySelector('[data-phone-recaptcha]'));
    challenge.issued=Date.now();
   }catch(error){feedback.textContent=onError(error);return;}
   finally{busy(false);}
  }else{
   Object.assign(challenge,previewCode(challenge.value));
   container.querySelector('[data-preview-code]').textContent=challenge.value;
  }
  feedback.textContent='';
  input.removeAttribute('aria-invalid');
  inputs.forEach(field=>{field.value='';});
  input.focus();
  countdown();
 };
 form.onsubmit=async event=>{
  event.preventDefault();
  if(pending)return;
  const code=inputs.map(field=>field.value.trim()).join('');
  if(verify&&/^\d{6}$/.test(code)){
   busy(true);
   let proof;
   try{proof=await verify(code);}
   catch(error){feedback.textContent=onError(error);input.focus();return;}
   finally{busy(false);}
   if(form.isConnected){clearInterval(timer);onVerify(proof);}
   return;
  }
  let message='';
  if(verify)message='Enter the six digit code.';
  else if(Date.now()-challenge.issued>=codeLifetime||challenge.attempts>=5)message='Request a new code to continue.';
  else if(!/^\d{6}$/.test(code))message='Enter the six digit code.';
  else if(code!==challenge.value){
   challenge.attempts++;
   message=challenge.attempts===5?'Too many attempts. Request a new code.':'That code didn’t match. Try again.';
  }
  if(message){feedback.textContent=message;input.setAttribute('aria-invalid','true');input.focus();return;}
  clearInterval(timer);
  onVerify();
 };
 return ()=>clearInterval(timer);
}
