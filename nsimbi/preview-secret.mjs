const encoder=new TextEncoder();
const hex=bytes=>Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');

export const isPreviewSecret=record=>/^[a-f0-9]{32}$/.test(record?.salt||'')&&/^[a-f0-9]{64}$/.test(record?.hash||'');

async function derive(value,salt){
 const key=await crypto.subtle.importKey('raw',encoder.encode(value),'PBKDF2',false,['deriveBits']);
 const bytes=Uint8Array.from(salt.match(/../g),byte=>parseInt(byte,16));
 const digest=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes,iterations:150000},key,256);
 return hex(new Uint8Array(digest));
}

export async function createPreviewSecret(value){
 const salt=hex(crypto.getRandomValues(new Uint8Array(16)));
 return {salt,hash:await derive(value,salt)};
}

export async function matchesPreviewSecret(value,record){
 return Boolean(isPreviewSecret(record)&&await derive(value,record.salt)===record.hash);
}
