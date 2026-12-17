// About us, Careers, Contact, Help, the legal pages and the missing-page message.
import {icon} from './kamso.mjs';
import {onView} from './site.mjs';
import {person,pictures} from './people.mjs';
import {person3d} from './people-3d.mjs';
import {tellStreet} from './street.mjs';
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
all('[data-person]').forEach(el=>el.innerHTML=person(el.dataset.person));
all('[data-figure]').forEach(el=>el.innerHTML=person3d(el.dataset.figure));
all('[data-picture]').forEach(el=>el.innerHTML=pictures[el.dataset.picture]);

// The street tells the story of one order.
const road=document.querySelector('[data-street]');
if(road)tellStreet(road,still);

// The story's chat changes its answer, and each card shows life without Aksistant first, then with it. Without motion, everything is simply there.
for(const id of ['story-chat','ways'])if($(id)&&!still){$(id).classList.add('waits');onView($(id),()=>$(id).classList.add('plays'));}

// The team. Passing over or tapping a row changes the portrait, which stays in view while the list scrolls.
// With more than eight people it adds team buttons and shows eight at a time, so thirty is still easy to read. Never invent names here.
let crew=[
  ['product','c-vendor','Name to add','Founder, product and experience','Decides what gets built, and how it feels to use.'],
  ['business','c-buyer','Name to add','Founder, business and sales','Brings vendors and sellers to Aksistant, and makes sure it works for their business.']];
// On this computer only, about.html?team=30 shows how a bigger team would look.
const many=location.hostname==='localhost'&&+new URLSearchParams(location.search).get('team');
if(many>2)crew=Array.from({length:Math.min(many,60)},(_,i)=>{const [who,tone,role]=[['product','c-vendor','Product and experience'],['business','c-buyer','Business and sales'],['support','c-buyer','Vendors and support']][i%3];return [who,tone,'Person '+(i+1),role,''];});
const face3d=who=>who==='support'?person(who):person3d(who);
if($('crew')){const face=$('face'),list=$('crew'),FEW=8,big=crew.length>FEW;let team='All',open=false;
  const show=i=>{if(face.dataset.i!==String(i)){face.dataset.i=i;const [who,tone]=crew[i];face.className='team-face pat pat-tags '+tone;face.innerHTML=face3d(who);}list.querySelectorAll('li').forEach(li=>li.classList.toggle('is-on',+li.dataset.i===i));};
  const draw=()=>{const rows=crew.map((c,i)=>[c,i]).filter(([c])=>team==='All'||c[3]===team),seen=open?rows:rows.slice(0,FEW);
    list.innerHTML=seen.map(([[who,tone,name,role,say],i])=>`<li data-i="${i}"><div><span class="team-thumb ${tone}" aria-hidden="true">${face3d(who)}</span><span class="team-who"><b>${name}</b><small>${role}</small></span>${say?`<span class="team-say">${say}</span>`:''}</div></li>`).join('');
    $('crew-more').hidden=seen.length===rows.length;$('crew-more').textContent=`Show all ${rows.length}`;[...$('crew-kinds').children].forEach(b=>b.setAttribute('aria-pressed',b.value===team));show(seen[0][1]);};
  list.classList.toggle('is-many',big);if(big){$('crew-kinds').hidden=false;$('crew-kinds').innerHTML=['All',...new Set(crew.map(c=>c[3]))].map(t=>`<button value="${t}">${t}</button>`).join('');}
  $('crew-kinds').addEventListener('click',e=>{const b=e.target.closest('button');if(b){team=b.value;open=false;draw();}});
  $('crew-more').addEventListener('click',()=>{open=true;draw();const next=list.children[FEW];next.tabIndex=-1;next.focus({preventScroll:true});});
  for(const kind of ['pointerover','click'])list.addEventListener(kind,e=>{const li=e.target.closest('li');if(li)show(+li.dataset.i);});draw();}

// Help: one answer open at a time. A search opens every match.
if($('help-find')){const sets=all('.help-set'),rows=all('.help-set details');
  const look=()=>{const words=$('q').value.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(w=>w.length>3?w.replace(/s$/,''):w);$('wipe').hidden=!$('q').value;let n=0;
    rows.forEach(d=>{const text=' '+d.textContent.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' '),hit=words.every(w=>text.includes(' '+w));if(words.length)d.removeAttribute('name');else d.name='help';d.hidden=!hit;d.open=hit&&words.length>0;n+=hit;});
    sets.forEach(s=>s.hidden=![...s.querySelectorAll('details')].some(d=>!d.hidden));$('help-kinds').hidden=words.length>0;$('none').hidden=n>0;$('found').textContent=words.length&&n?n+(n===1?' answer':' answers'):'';};
  $('q').addEventListener('input',look);$('help-find').addEventListener('submit',e=>{e.preventDefault();$('q').blur();});$('wipe').addEventListener('click',()=>{$('q').value='';look();$('q').focus();});
  const asked=new URLSearchParams(location.search).get('q');if(asked){$('q').value=asked.slice(0,60);look();}}

// Contact and Careers start with one question. The answer opens a form with only what that topic needs: a quick answer, one extra field, and what to call the message.
const link=(label,name='link')=>({label,name,attrs:'inputmode="url" autocomplete="url"'});
const asks={
  order:{tip:['Your order link is quickest','Open it from your receipt to see where the order is or report a problem.','buying.html#wrong','What if something’s wrong?'],extra:{label:'Order number',name:'order',attrs:'autocomplete="off" autocapitalize="characters"'},say:'What happened?'},
  selling:{tip:['It may already be answered','Prices, fees and when you’re paid.','help.html#selling','Help with selling'],say:'What would you like to know?'},
  vendor:{tip:['It may already be answered','Fees, delivery, listings and returns.','help.html#vendors','Help for vendors'],extra:{label:'What do you sell?',name:'goods',attrs:'autocomplete="off"'},say:'What would you like to know?'},
  money:{tip:['It may already be answered','Your wallet, BVN and closing an account.','help.html#money','Help with your account'],say:'What do you need help with?'},
  other:{say:'Your message'},
  Engineering:{extra:link('GitHub or portfolio link')},Design:{extra:link('Portfolio link')},Support:{extra:{label:'Languages you speak',name:'languages',attrs:'autocomplete="off"'}},
  'Vendors and delivery':{extra:{label:'Areas you know well',name:'areas',attrs:'autocomplete="off"'}},Marketing:{extra:link('Link to something you’ve made')},
  'Something else':{extra:{label:'What do you do?',name:'job',attrs:'autocomplete="organization-title" required data-miss="Tell us what you do."',must:true}}};
if($('ask')){const form=document.querySelector('[data-form]'),kept={},show=(choice,move)=>{const {tip,extra,say}=asks[choice],first=$('ask').hidden;
    $('extra').querySelectorAll('input').forEach(f=>kept[f.name]=f.value);
    $('extra').innerHTML=extra?`<label>${extra.label}${extra.must?'':' <i>Optional</i>'}<input name="${extra.name}" ${extra.attrs}></label>`:'';$('extra').hidden=!extra;if(extra&&kept[extra.name])form.elements[extra.name].value=kept[extra.name];
    if($('tip'))$('tip').innerHTML=tip?`${icon('CircleHelp')}<p><b>${tip[0]}</b>${tip[1]} <a href="${tip[2]}">${tip[3]}</a></p>`:'';if($('say'))$('say').textContent=say;
    $('ask').hidden=false;$('told').textContent=tip?`${tip[0]}. ${tip[1]} The form is below.`:'The form is below.';
    if(first&&move&&$('ask').getBoundingClientRect().top>innerHeight*.6)form.scrollIntoView({block:'start',behavior:still?'auto':'smooth'});};
  form.addEventListener('change',e=>{if(e.target.type==='radio')show(e.target.value,true);});
  const asked=new URLSearchParams(location.search).get('about'),start=[...form.querySelectorAll('.picks input')].find(r=>r.value===asked);form.querySelectorAll('.picks input').forEach(r=>r.checked=r===start);if(start)show(asked);}
// Both forms check each field when you send, then show a thank you. Preview only: nothing is sent or saved.
document.querySelector('[data-form]')?.addEventListener('submit',async e=>{e.preventDefault();if($('ask').hidden)return;const form=e.target,button=form.querySelector('.btn-main');if(button.disabled)return;let first;
  for(const f of form.querySelectorAll('[required]')){const v=f.value.trim(),ok=v&&(f.dataset.kind==='reach'?/^\S+@\S+\.\S+$/.test(v)||/^\+?[\d\s()-]{10,18}$/.test(v):f.checkValidity());mark(f,!ok);if(!ok)first??=f;}
  if(first)return first.focus();
  const {busy}=await import('./try.mjs');busy(button);setTimeout(()=>{const name=form.elements.name.value.trim().split(/\s+/)[0],done=document.createElement('div');done.className='sheet-form is-done c-reseller pat pat-tags';done.tabIndex=-1;
    done.innerHTML=`<span aria-hidden="true">${person('support')}</span><h2></h2><p>This is only a preview, so nothing was sent or saved.</p><a class="btn btn-gold" href="index.html">Back to the home page</a>`;done.querySelector('h2').textContent=`Thanks, ${name}`;form.replaceWith(done);done.focus({preventScroll:true});done.scrollIntoView({block:'nearest'});},700);});
function mark(f,bad){const id='err-'+f.name;let note=$(id);f.toggleAttribute('aria-invalid',bad);if(bad){f.setAttribute('aria-invalid','true');f.setAttribute('aria-describedby',id);if(!note){f.insertAdjacentHTML('afterend',`<span class="err" id="${id}"></span>`);note=$(id);}note.textContent=f.dataset.miss;}else{f.removeAttribute('aria-describedby');note?.remove();}}
document.querySelector('[data-form]')?.addEventListener('input',e=>{if(e.target.getAttribute('aria-invalid')&&e.target.value.trim())mark(e.target,false);});

// Legal pages: the list beside the text follows the section being read.
const toc=document.querySelector('.legal-nav');
if(toc){const links=[...toc.querySelectorAll('a')],parts=links.map(a=>$(a.hash.slice(1)));const follow=()=>{const at=Math.max(0,parts.findLastIndex(p=>p.getBoundingClientRect().top<innerHeight*.35));links.forEach((a,i)=>i===at?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));};addEventListener('scroll',follow,{passive:true});follow();}
