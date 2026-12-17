import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createShopService} from './shop-service.mjs';
import {logoRequestLimit} from './storefront-brand.mjs';
import {publicCatalogue,photoOf} from './public-catalogue.mjs';

// The preview lives at /kamso. Old /nsimbi links still reach the same data.
const bases=['/kamso/api/','/nsimbi/api/'];
const routes=new Set(['shop','shop-brand','catalogue','orders','campaign','smart-earn','vendor-preview','fulfillment']);
const key='shops.sqlite';
const json=(body,status)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export function createPreviewAPI(store){
  return async function previewAPI(request){
    const url=new URL(request.url);
    const origin=url.origin;
    const base=bases.find(prefix=>url.pathname.startsWith(prefix));
    const catalogueRequest=['/aksistant-website/api/public-catalogue','/kamso-website/api/public-catalogue'].includes(url.pathname);
    const route=base?url.pathname.slice(base.length):'';
    if(catalogueRequest&&request.method!=='GET')return json({error:'Method unavailable'},405);
    if(!catalogueRequest&&!routes.has(route))return json({error:'Not found'},404);
    if(!['GET','POST'].includes(request.method))return json({error:'Method unavailable'},405);
    const posting=request.method==='POST';
    const writing=posting||route==='shop'&&url.searchParams.has('link');
    if(posting&&(request.headers.get('origin')!==origin||!request.headers.get('content-type')?.startsWith('application/json'))){
      return json({error:'Request unavailable'},403);
    }
    let body='';
    if(posting&&request.body){
      for await(const chunk of request.body.pipeThrough(new TextDecoderStream())){
        body+=chunk;
        if(body.length>(route==='shop-brand'?logoRequestLimit:route==='catalogue'?14*1024*1024:route==='fulfillment'?3*1024*1024:4096))return json({error:'Request is too large'},413);
      }
    }
    const req={method:request.method,headers:Object.fromEntries(request.headers),async *[Symbol.asyncIterator](){yield body;}};
    url.pathname='/api/'+route;
    const folder=await mkdtemp(join(tmpdir(),'kamso-preview-'));
    const file=join(folder,key);
    try{
      for(let attempt=0;attempt<4;attempt++){
        const entry=await store.getWithMetadata(key,{type:'arrayBuffer'});
        if(entry)await writeFile(file,Buffer.from(entry.data));
        const handler=createShopService(entry||writing?file:':memory:',{listingReview:false,origin,cookiePath:base?base.slice(0,-1):'/kamso/api'});
        let status,headers,payload;
        try{
          if(catalogueRequest){
            const offers=handler.liveOffers();
            const id=new URL(request.url).searchParams.get('photo');
            if(id!==null){
              const picture=photoOf(offers.find(offer=>offer.id===id));
              if(!picture)return json({error:'Not found'},404);
              return new Response(picture.bytes,{headers:{'Content-Type':picture.mime,'Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff'}});
            }
            return json({products:publicCatalogue(offers)},200);
          }
          await handler(req,{writeHead(code,fields){status=code;headers=fields;},end(data){payload=data;}},url);
        }finally{handler.close();}
        if(!writing||status>=400)return new Response(payload,{status,headers});
        const updated=await readFile(file);
        if(entry&&updated.equals(Buffer.from(entry.data)))return new Response(payload,{status,headers});
        const saved=await store.set(key,updated.buffer.slice(updated.byteOffset,updated.byteOffset+updated.byteLength),
          entry?{onlyIfMatch:entry.etag}:{onlyIfNew:true});
        if(saved.modified)return new Response(payload,{status,headers});
        await rm(file,{force:true});
      }
      return json({error:'The preview is busy. Try again.'},503);
    }catch(error){
      console.error('Kamso preview storage unavailable',error?.name);
      return json({error:'Preview data is temporarily unavailable.'},503);
    }finally{await rm(folder,{recursive:true,force:true});}
  };
}
