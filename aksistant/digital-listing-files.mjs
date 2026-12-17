const maxBytes=10*1024*1024;

export async function inspectDigitalFile(file){
 if(!file?.size||file.size>maxBytes)throw Error('Choose a PDF or ZIP up to 10 MB.');
 const extension=file.name.split('.').at(-1)?.toLowerCase();
 const header=new Uint8Array(await file.slice(0,5).arrayBuffer());
 const isPdf=extension==='pdf'&&String.fromCharCode(...header)==='%PDF-';
 const isZip=extension==='zip'&&header[0]===80&&header[1]===75&&
  ((header[2]===3&&header[3]===4)||(header[2]===5&&header[3]===6));
 if(!isPdf&&!isZip)throw Error('Choose a valid PDF or ZIP file.');
 return {name:file.name.slice(0,160),type:isPdf?'application/pdf':'application/zip'};
}

async function withFileStore(mode,operation){
 const db=await new Promise((resolve,reject)=>{
  const request=indexedDB.open('kamso-digital-listings',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('files');
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 });
 try{
  return await new Promise((resolve,reject)=>{
   const transaction=db.transaction('files',mode);
   const request=operation(transaction.objectStore('files'));
   transaction.oncomplete=()=>resolve(request.result);
   transaction.onabort=()=>reject(transaction.error);
   transaction.onerror=()=>reject(transaction.error);
  });
 }finally{db.close();}
}

export const saveDigitalFile=(id,blob)=>withFileStore('readwrite',store=>store.put(blob,id));
export const readDigitalFile=id=>withFileStore('readonly',store=>store.get(id));
export const readDigitalFiles=prefix=>withFileStore('readonly',store=>store.getAll(IDBKeyRange.bound(prefix,prefix+'\uffff')));
export const removeDigitalFile=id=>withFileStore('readwrite',store=>store.delete(id));
