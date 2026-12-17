// The owner's private view of who asked for early access. Nothing shows without the owner key, which the server checks.
// If this browser already has the key from the portfolio's sticker board, it opens by itself. A key typed here is forgotten when the tab closes.
const $=id=>document.getElementById(id),names={reseller:'Sell without buying stock',vendor:'Supply products'};
const read=(box,name)=>{try{return box().getItem(name)||'';}catch{return '';}};
let key=read(()=>sessionStorage,'kamso-owner-key')||read(()=>localStorage,'wb-owner-key'),people=[];
const call=(method,body)=>fetch('api/early-access',{method,headers:{'x-owner-key':key,...(body?{'content-type':'application/json'}:{})},body:body&&JSON.stringify(body),cache:'no-store'}).then(async r=>({ok:r.ok,status:r.status,...await r.json().catch(()=>({}))})).catch(()=>({error:'Couldn’t connect. Try again.'}));
const when=at=>new Date(at).toLocaleString('en-NG',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'}),wants=p=>p.roles.map(r=>names[r]).join(', ')||'Didn’t say';
function show(){
  $('key-form').hidden=true;$('list').hidden=!people.length;$('lead').textContent=people.length?people.length+(people.length===1?' person has':' people have')+' asked to join.':'No one has asked to join yet.';
  $('people').replaceChildren(...people.map(p=>{const li=document.createElement('li'),b=document.createElement('b'),s=document.createElement('span'),x=document.createElement('button');
    b.textContent=p.email;s.textContent=wants(p)+' · '+when(p.at);x.className='btn btn-second btn-small';x.textContent='Remove';x.setAttribute('aria-label','Remove '+p.email);
    x.onclick=async()=>{if(!confirm('Remove '+p.email+' from the list? This can’t be undone.'))return;x.disabled=true;const r=await call('DELETE',{id:p.id});if(r.ok){people=people.filter(q=>q!==p);show();}else{x.disabled=false;$('lead').textContent=r.error||'That didn’t work. Try again.';}};
    li.append(b,s,x);return li;}));}
async function open(typed){
  const r=key?await call('GET'):{};
  if(r.ok){people=r.people;if(typed)try{sessionStorage.setItem('kamso-owner-key',key);}catch{}return show();}
  $('lead').textContent='This list is private. Enter your owner key to see it.';$('key-form').hidden=false;if(typed||r.error&&r.status!==401)$('key-err').textContent=r.error||'Enter your owner key.';$('key').focus();}
$('key-form').onsubmit=e=>{e.preventDefault();key=$('key').value.trim();$('key-err').textContent='';open(true);};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(people.map(p=>p.email).join(', '));$('copy').textContent='Copied';}catch{$('copy').textContent='Couldn’t copy';}setTimeout(()=>$('copy').textContent='Copy emails',1800);};
$('save').onclick=()=>{const cell=v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"',rows=[['Email','Wants to','Asked'],...people.map(p=>[p.email,wants(p),when(p.at)])];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv'}));a.download='aksistant-early-access.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
open();
