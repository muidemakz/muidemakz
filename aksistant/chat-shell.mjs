import {escapeHTML as esc,mascotFace} from './ui-components.mjs';

export function chatStatusBanner({label,value,detail='',tone='default',icon='Activity'},Icon){
 return `<div class="chat-status-banner" data-tone="${esc(tone)}"><span class="chat-status-icon" aria-hidden="true">${Icon(icon)}</span><div><small>${esc(label)}</small><strong>${esc(value)}</strong>${detail?`<small class="chat-status-detail">${esc(detail)}</small>`:''}</div></div>`;
}

export function conversationHeader(leading,middle,trailing,extra=''){
 return '<div class="conversation-header"><header class="header chat-top">'+leading+
   '<div class="header-balance">'+middle+'</div><div class="header-actions">'+trailing+'</div></header>'+extra+'</div>';
}

export function chatComposer({chips='',suggestionsLabel='Suggestions',suggestionsEnd='',attachment='',status='',draft='',describedBy='',tools='',cta,wallet=''}) {
 const suggestions='<div class="suggestions" aria-label="'+esc(suggestionsLabel)+'">'+chips+'</div>';
 return '<footer class="compose-area is-rest">'+(suggestionsEnd?'<div class="suggestion-rail">'+suggestions+suggestionsEnd+'</div>':suggestions)+
   attachment+'<form id="message-form" class="composer">'+status+'<label class="sr-only" for="message">Message Aksistant</label>'+
   '<textarea id="message" name="message" rows="1" enterkeyhint="enter" placeholder="Message Aksistant…"'+(describedBy?' aria-describedby="'+esc(describedBy)+'"':'')+'>'+esc(draft)+'</textarea>'+
   tools+cta+'</form>'+wallet+'</footer>';
}

export function composerButton(voiceState,{ready,busy:pending=false,Icon}){const active=voiceState.active&&voiceState.mode!=='dictation',busy=active&&['connecting','listening','thinking','speaking'].includes(voiceState.phase);return `<button id="composer-cta" type="${!active&&ready?'submit':'button'}" class="send ${!ready?'conversation-cta':''}" ${active?'data-action="voice-retry"':!ready?'data-action="voice-start"':''} aria-label="${active?'Listen again':ready?'Send message':'Start conversation'}" ${pending||busy?'disabled':''}>${!active&&ready?Icon('ArrowUp'):mascotFace()}</button>`;}
export function composerVoiceStatus(voiceState,Icon){return `<div class="conversation-session" data-phase="${voiceState.phase}" ${voiceState.active&&voiceState.mode!=='dictation'?'':'hidden'}><div class="voice-status" role="status"><span class="voice-orb" aria-hidden="true"></span><span><strong>${({connecting:'Connecting',listening:'Listening',thinking:'Thinking',speaking:'Aksistant is speaking',error:'Microphone unavailable',unavailable:'Voice unavailable',paused:'Voice paused'})[voiceState.phase]||'Conversation mode'}</strong><small>${esc(voiceState.detail)}</small></span></div><div class="voice-session-actions"><span>Voice · Demo assistant</span><button type="button" data-action="voice-end">${Icon('MessageSquare')}Back to typing</button></div><p class="voice-disclosure">Speech uses your browser’s voice service. Payments still need your on-screen approval.</p></div>`;}

export const composerTools=Icon=>'<button type="button" class="composer-tool" data-action="attach" aria-label="Add a photo">'+Icon('Plus')+'</button><button type="button" class="dictation-button" data-action="dictate" aria-label="Voice typing" aria-pressed="false">'+Icon('Mic')+'</button>';

export function composerAttachment(src,Icon) {
  return src?'<div class="attachment-preview"><img src="'+esc(src)+'" alt="Attached photo"><button type="button" class="attachment-remove" data-action="clear-attachment" aria-label="Remove photo">'+Icon('X')+'</button></div>':'';
}

export const chatTyping=()=>'<div class="message assistant typing" id="typing-label" role="status"><div class="reply-skeleton"><div class="skeleton-line"></div><div class="skeleton-line medium"></div><span class="sr-only">Aksistant is responding</span></div></div>';

export function syncChatComposer(root,{voiceState,ready,busy,Icon}){
  const form=root.querySelector('#message-form');
  if(!form)return;
  const voice=voiceState.active&&voiceState.mode!=='dictation';
  const dictating=voiceState.active&&voiceState.mode==='dictation';
  form.classList.toggle('voice-active',!!voice);
  form.querySelector('.conversation-session')?.remove();
  form.querySelector('.dictation-feedback')?.remove();
  form.insertAdjacentHTML('afterbegin',composerVoiceStatus(voiceState,Icon));
  form.elements.message.hidden=!!voice;
  const mic=form.querySelector('.dictation-button');
  mic.setAttribute('aria-label',dictating?'Stop voice typing':'Voice typing');
  mic.setAttribute('aria-pressed',String(!!dictating));
  mic.classList.toggle('recording',!!dictating);
  if(dictating)form.insertAdjacentHTML('afterbegin','<div class="dictation-feedback" role="status">'+esc(voiceState.detail||'Listening for dictation…')+'</div>');
  const cta=composerButton(voiceState,{ready,busy,Icon});
  const old=form.querySelector('#composer-cta');
  if(old&&old.outerHTML!==cta)old.outerHTML=cta;
  syncComposerLayout(root,{active:ready||busy||voiceState.active});
}

export function syncComposerLayout(root,{active}){
  const area=root.querySelector('.compose-area');
  if(!area)return;
  const field=area.querySelector('#message');
  area.classList.toggle('is-rest',!active&&document.activeElement!==field);
}

export function resizeComposerField(field){
  field.style.height='auto';
  field.style.height=Math.min(field.scrollHeight,128)+'px';
}

export function submitComposerOnEnter(event){
  if(event.target.id!=='message'||event.key!=='Enter'||event.shiftKey||event.isComposing||
     event.keyCode===229||!matchMedia('(hover: hover) and (pointer: fine)').matches)return;
  event.preventDefault();
  const form=event.target.form;
  const submit=form?.querySelector('#composer-cta[type="submit"]:not(:disabled)');
  if(submit&&!event.repeat)form.requestSubmit(submit);
}

export function photoPicker(Icon,{scan=false}={}){
  const option=(title,action,icon)=>'<button type="button" class="button quiet" data-action="'+action+'">'+Icon(icon)+title+'</button>';
  return '<div class="attach-options">'+(scan?option('Scan to pay','scan-pay','Camera'):'')+
    option('Camera','attach-camera','Camera')+option('Photo library','attach-library','Image')+
    '</div><p class="small muted">Photos stay on this device. Nothing is uploaded.</p><input id="file-camera" type="file" accept="image/*" capture="environment" hidden><input id="file-library" type="file" accept="image/*" hidden>';
}

export function pendingChatAction(label,action,Icon){
  return '<button type="button" class="pending-strip" data-action="'+esc(action)+'">'+Icon('Clock')+'<span>'+esc(label)+'</span>'+Icon('ArrowRight')+'</button>';
}
