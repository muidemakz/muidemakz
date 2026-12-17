import {createHash,timingSafeEqual} from 'node:crypto';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {createWaitlist} from './waitlist.mjs';
import {createAreaRequests} from './area-requests.mjs';
import {categories} from './shop-pricing.mjs';

const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
const hash=value=>createHash('sha256').update(value).digest();
const key='waitlist.sqlite';

export function createRequestsAPI(store,{ownerKey='',clock=Date.now}={}){
  const tries=new Map();
  function busy(key,max){
    const now=clock(),recent=(tries.get(key)||[]).filter(time=>now-time<60000);
    recent.push(now);
    tries.set(key,recent);
    if(tries.size>3000)tries.clear();
    return recent.length>max;
  }
  return async function requests(request,ip='unknown'){
    const url=new URL(request.url);
    const route=url.pathname.split('/').at(-1);
    if(!['waitlist','area-request'].includes(route))return json({error:'Not found'},404);
    const posting=request.method==='POST';
    if(!posting&&request.method!=='GET')return json({error:'Method unavailable'},405);
    let body;
    if(posting){
      if(request.headers.get('origin')!==url.origin||!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Request unavailable'},403);
      if(busy(route+':'+ip,6)||busy(route+':all',120))return json({error:'Too many tries. Wait a minute, then try again.'},429);
      let text='',size=0;
      const max=route==='waitlist'?2048:1024;
      const decoder=new TextDecoder();
      if(request.body)for await(const chunk of request.body){
        size+=chunk.byteLength;
        if(size>max)return json({error:'Request is too large'},413);
        text+=decoder.decode(chunk,{stream:true});
      }
      text+=decoder.decode();
      try{body=JSON.parse(text);}catch{return json({error:'Request unavailable'},400);}
      if(!body||typeof body!=='object'||Array.isArray(body))return json({error:'Request unavailable'},400);
      if(body.site)return json({ok:true});
    }else{
      if(!ownerKey)return json({error:'The owner key is not configured.'},503);
      if(!timingSafeEqual(hash(request.headers.get('x-owner-key')||''),hash(ownerKey)))return json({error:'That key is not right.'},401);
    }
    const folder=await mkdtemp(join(tmpdir(),'aksistant-requests-'));
    const file=join(folder,key);
    try{
      for(let attempt=0;attempt<4;attempt++){
        const entry=await store.getWithMetadata(key,{type:'arrayBuffer'});
        if(entry)await writeFile(file,Buffer.from(entry.data));
        const db=new DatabaseSync(file);
        let answer;
        try{
          const waitlist=createWaitlist(db,{clock});
          const areas=createAreaRequests(db,{clock,categories});
          if(!posting){
            if(route==='waitlist')return json({people:waitlist.find(),counts:waitlist.counts()});
            return json({requests:db.prepare('SELECT state,region,category,contact_kind,contact,source,created FROM area_requests ORDER BY created DESC').all(),counts:areas.counts()});
          }
          answer=route==='waitlist'?waitlist.join(body):areas.add(body);
        }finally{db.close();}
        if(answer.error)return json(answer,400);
        const updated=await readFile(file);
        if(entry&&updated.equals(Buffer.from(entry.data)))return json({ok:true});
        const saved=await store.set(key,updated.buffer.slice(updated.byteOffset,updated.byteOffset+updated.byteLength),entry?{onlyIfMatch:entry.etag}:{onlyIfNew:true});
        if(saved.modified)return json({ok:true});
        await rm(file,{force:true});
      }
      return json({error:'The list is busy. Try again.'},503);
    }catch(error){
      console.error('Aksistant requests storage unavailable',error?.name);
      return json({error:'We couldn’t save that. Try again in a moment.'},503);
    }finally{await rm(folder,{recursive:true,force:true});}
  };
}
