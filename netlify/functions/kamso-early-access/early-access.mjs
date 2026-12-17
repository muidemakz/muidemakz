// Early access: keeps the email addresses people leave on the website, and shows the list to the owner only.
//   POST   {email, role:'reseller'|'vendor', site:''}   anyone, from the website itself. Same answer if they're already on the list.
//   GET    with the x-owner-key header                  the list, newest first
//   DELETE {id} with the x-owner-key header             takes one person off, for example when they ask to be deleted
// One record per person, filed under a code made from the email, so two people joining at once can't overwrite each other.
import {createHash,timingSafeEqual} from 'node:crypto';

const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
const code=text=>createHash('sha256').update(text).digest('hex');
const goodEmail=/^[a-z0-9._%+'-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$/;
const roles=['reseller','vendor'];

export function createEarlyAccess({store,ownerKey='',clock=Date.now}){
  const tries=new Map();
  // Counts per address and per minute. Each server copy keeps its own count, which is enough to slow a script down.
  const tooMany=(key,most)=>{const now=clock(),recent=(tries.get(key)||[]).filter(t=>now-t<60000);recent.push(now);tries.set(key,recent);if(tries.size>2000)tries.clear();return recent.length>most;};
  return async function earlyAccess(request,ip='unknown'){
    const own=new URL(request.url).origin;
    if(request.method==='POST'){
      if(request.headers.get('origin')!==own||!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Request unavailable'},403);
      if(tooMany('join:'+ip,8))return json({error:'Too many tries. Wait a minute, then try again.'},429);
      const text=await request.text();let body;
      if(text.length>1000)return json({error:'Request is too large'},413);
      try{body=JSON.parse(text);}catch{return json({error:'Request unavailable'},400);}
      const email=String(body?.email||'').trim().toLowerCase(),role=roles.includes(body?.role)?body.role:'';
      if(email.length>254||!goodEmail.test(email))return json({error:'Enter an email address like name@example.com.'},400);
      if(body.site)return json({ok:true}); // Only a script fills in the hidden box.
      try{
        const id=code(email),was=await store.get(id,{type:'json'});
        if(!was||role&&!was.roles.includes(role))await store.setJSON(id,{email,roles:[...was?.roles||[],...(role?[role]:[])],at:was?.at||clock()});
        return json({ok:true});
      }catch(error){console.error('Early access could not save',error?.name);return json({error:'We couldn’t save that. Try again in a moment.'},503);}
    }
    if(!['GET','DELETE'].includes(request.method))return json({error:'Method unavailable'},405);
    if(!ownerKey)return json({error:'The owner key isn’t set up on Netlify.'},503);
    const given=Buffer.from(code(request.headers.get('x-owner-key')||'')),right=Buffer.from(code(ownerKey));
    if(!timingSafeEqual(given,right))return tooMany('key:'+ip,10)?json({error:'Too many tries. Wait a minute, then try again.'},429):json({error:'That key isn’t right.'},401);
    try{
      if(request.method==='DELETE'){
        const id=String((await request.json().catch(()=>({})))?.id||'');if(!/^[0-9a-f]{64}$/.test(id))return json({error:'Request unavailable'},400);
        await store.delete(id);return json({ok:true});
      }
      const {blobs}=await store.list(),people=[];
      for(let i=0;i<blobs.length;i+=40)people.push(...await Promise.all(blobs.slice(i,i+40).map(async({key})=>({id:key,...await store.get(key,{type:'json'})}))));
      return json({people:people.filter(p=>p.email).sort((a,b)=>b.at-a.at)});
    }catch(error){console.error('Early access list unavailable',error?.name);return json({error:'The list couldn’t be opened. Try again.'},503);}
  };
}
