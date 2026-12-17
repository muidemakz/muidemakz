// The Join page: the one link to share on social media. It sends name, WhatsApp number, email, what the person wants and their state to the Aksistant app, where the team sees it in Admin.
import {person} from './people.mjs';
import {busy} from './try.mjs';
const $=id=>document.getElementById(id),form=document.querySelector('[data-join-form]'),query=new URLSearchParams(location.search);
const local=['localhost','127.0.0.1'].includes(location.hostname);
// The app that keeps the list. Production sets it in the page; on this computer it is the local sandbox, and ?api= can point somewhere else.
const api=(local&&query.get('api'))||document.querySelector('meta[name="aksistant-api"]')?.content||(local?'http://127.0.0.1:4198':'');
// Where the person came from, for example join.html?s=instagram. Only letters, numbers, dash and underscore are kept.
const source=String(query.get('s')||query.get('utm_source')||'').toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,24);
// A link to a role (join.html?for=sell) starts with that choice ticked.
const first=query.get('for');if(first)form.querySelectorAll('[name=interests]').forEach(box=>{if(box.value===first)box.checked=true;});

form.addEventListener('change',event=>{
  if(event.target.name==='state'){$('other-state').hidden=event.target.value!=='other';if(!$('other-state').hidden)form.elements.other.focus();}
  if(event.target.name==='interests'&&form.querySelector('[name=interests]:checked'))clear($('interests-err'));
});
form.addEventListener('input',event=>{if(event.target.getAttribute('aria-invalid')&&(event.target.value.trim()||event.target.checked))mark(event.target,false);});

function mark(field,bad){
  const id='err-'+field.name;let note=$(id);field.toggleAttribute('aria-invalid',bad);
  if(bad){field.setAttribute('aria-describedby',id);if(!note){(field.type==='checkbox'?field.closest('label'):field).insertAdjacentHTML('afterend',`<span class="err" id="${id}"></span>`);note=$(id);}note.textContent=field.dataset.miss;}
  else{field.removeAttribute('aria-describedby');note?.remove();}
}
function clear(note){if(note)note.remove();}
const phoneOk=value=>/^(\+?234|0)[789][01]\d{8}$/.test(value.replace(/[\s()-]/g,''));

form.addEventListener('submit',async event=>{
  event.preventDefault();const button=form.querySelector('.btn-main');if(button.disabled)return;
  $('form-err').hidden=true;let firstBad=null;
  for(const field of form.querySelectorAll('[required]')){
    const value=field.value.trim(),ok=field.type==='checkbox'?field.checked:field.name==='phone'?phoneOk(value):field.name==='email'?/^\S+@\S+\.\S+$/.test(value):Boolean(value);
    mark(field,!ok);if(!ok)firstBad??=field;
  }
  const wants=[...form.querySelectorAll('[name=interests]:checked')].map(box=>box.value);
  clear($('interests-err'));
  if(!wants.length){form.querySelector('[data-field=interests]').insertAdjacentHTML('afterend','<span class="err" id="interests-err" role="alert">Pick at least one thing you want to do.</span>');firstBad??=form.querySelector('[name=interests]');}
  if(firstBad)return firstBad.focus();
  const picked=form.querySelector('[name=state]:checked')?.value,state=picked==='other'?form.elements.other.value.trim():picked||'';
  const body={name:form.elements.name.value.trim(),phone:form.elements.phone.value.trim(),email:form.elements.email.value.trim(),interests:wants,state,source,consent:true,site:form.elements.site.value};
  const done=busy(button);
  try{
    const [reply]=await Promise.all([fetch(api+'/api/waitlist',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)}),new Promise(r=>setTimeout(r,600))]);
    const data=await reply.json().catch(()=>({}));
    if(!reply.ok)throw new Error(reply.status===429?'Lots of people are joining right now. Please try again in a minute.':data.error||'We couldn’t save that. Please try again.');
    thanks(body.name.split(/\s+/)[0]);
  }catch(error){
    done();$('form-err').textContent=error.name==='TimeoutError'||error instanceof TypeError?'We couldn’t reach Aksistant. Check your connection and try again.':error.message;$('form-err').hidden=false;
  }
});

// Sharing is Copy and Share, nothing else. The link carries "friend" so the team can see who came from a friend.
function thanks(name){
  const link=new URL('join.html?s=friend',location.href).href,words='I’m on the Aksistant waitlist. You can join too: '+link,card=document.createElement('div');
  card.className='sheet-form is-done c-reseller pat pat-tags';card.tabIndex=-1;
  card.innerHTML=`<span aria-hidden="true">${person('support')}</span><h2></h2><p>We’ll message you on WhatsApp when it’s your turn. Invites go out in small groups, so it may take a little while. There’s nothing to pay.</p>
    <div class="btns"><button type="button" class="btn btn-second" data-copy>Copy link</button><button type="button" class="btn btn-gold" data-share>Share with a friend</button></div><a class="back" href="index.html">Back to the home page</a>`;
  card.querySelector('h2').textContent=`You’re on the list, ${name}`;
  card.querySelector('[data-copy]').onclick=async event=>{try{await navigator.clipboard.writeText(link);event.target.textContent='Copied';}catch{event.target.textContent='Couldn’t copy';}};
  const share=card.querySelector('[data-share]');
  if(navigator.share)share.onclick=()=>navigator.share({text:words}).catch(()=>{});
  else share.onclick=()=>window.open('https://wa.me/?text='+encodeURIComponent(words),'_blank','noopener');
  form.replaceWith(card);card.focus({preventScroll:true});card.scrollIntoView({block:'nearest'});
}
