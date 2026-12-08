import {RULES} from './model.mjs';
export const AVATARS=[{id:'lion',label:'Lion',emoji:'🦁'},{id:'fox',label:'Fox',emoji:'🦊'},{id:'cat',label:'Cat',emoji:'🐱'},{id:'panda',label:'Panda',emoji:'🐼'},{id:'koala',label:'Koala',emoji:'🐨'},{id:'frog',label:'Frog',emoji:'🐸'},{id:'owl',label:'Owl',emoji:'🦉'},{id:'penguin',label:'Penguin',emoji:'🐧'},{id:'bear',label:'Bear',emoji:'🐻'},{id:'rabbit',label:'Rabbit',emoji:'🐰'}];
export const PROFILE_STORE='kamso-profile-v1';
export function maskContactEmail(email){
 const [name,domain]=String(email||'').split('@');
 return name&&domain?name[0]+'•••@'+domain:'Not added';
}
export function maskContactPhone(phone){
 const digits=String(phone||'').replace(/\D/g,'');
 return digits.length>=7?(String(phone).startsWith('+234')?'+234 ':'')+'••• ••• '+digits.slice(-4):'Not added';
}
export const notificationDefaults={paymentUpdates:true,orderUpdates:true,rewardUpdates:true};
export const defaultProfile=()=>({avatar:'',name:'Tunde Adeyemi',username:'Tunde',email:'tunde@example.com',phone:RULES.phone,tier:0,tierModel:2,theme:'light',hideBalance:false,...notificationDefaults,productNews:false});
function restoreLegacyProfile(raw){try{const p=JSON.parse(raw)||{},d=defaultProfile();return {...d,avatar:typeof p.avatar==='string'&&/^data:image\/(png|jpeg|webp);base64,/.test(p.avatar)&&p.avatar.length<2000000?p.avatar:p.avatar?.kind==='emoji'&&AVATARS.some(a=>a.id===p.avatar.id)?{kind:'emoji',id:p.avatar.id}:'',name:d.name,username:typeof p.username==='string'&&/^[a-zA-Z0-9._]{2,24}$/.test(p.username)?p.username:typeof p.name==='string'&&/^[a-zA-Z0-9._]{2,24}$/.test(p.name)?p.name:d.username,tier:[0,1,2,3].includes(p.tier)?migrateTier(p.tier,p.tierModel):0,tierModel:TIER_MODEL,theme:p.theme==='dark'?'dark':'light',...Object.fromEntries(['hideBalance',...Object.keys(notificationDefaults),'productNews'].map(key=>[key,typeof p[key]==='boolean'?p[key]:d[key]]))};}catch{return defaultProfile();}}
export function restoreProfile(raw,account){
 const saved=restoreLegacyProfile(raw);
 if(!account)return saved;
 let stored;
 try{stored=JSON.parse(raw);}catch{}
 const same=stored?.accountPhone===account.phone||Boolean(account.email&&stored?.accountEmail===account.email);
 const username=same&&/^[a-zA-Z0-9._]{2,24}$/.test(stored?.username||'')?stored.username:'Newcomer';
 const residentialAddress=typeof account.residentialAddress==='string'?account.residentialAddress.trim().slice(0,300):'';
 return {...saved,...account,residentialAddress,accountEmail:account.email,accountPhone:account.phone,username,tier:same?saved.tier:0,usernamePromptDone:same&&stored?.usernamePromptDone===true};
}
export const initials=name=>name.trim().split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase();
// Tier 0 is a signed-up account: chat, resell and sell, but no wallet. Each later tier adds checks.
// Limits are naira and are placeholders from published bank wallet tiers until the money partner
// confirms its own. null means no set cap.
export const TIERS=[
 {id:0,name:'Signed up',summary:'Your phone is verified',checks:['Phone number'],sendDaily:0,balanceMax:0},
 {id:1,name:'Verified',summary:'Activate your wallet',checks:['BVN and selfie'],sendDaily:50000,balanceMax:300000},
 {id:2,name:'Fully verified',summary:'Raise your limits',checks:['NIN'],sendDaily:100000,balanceMax:500000},
 {id:3,name:'Enhanced',summary:'Move larger amounts',checks:['Residential address','Source of funds'],sendDaily:5000000,balanceMax:null}
];
export const TOP_TIER=TIERS.at(-1).id;
export const tierInfo=id=>TIERS.find(tier=>tier.id===id)||TIERS[0];
// Members only ever see Tier 1 to 3. Before Tier 1 is complete it reads as ongoing; tier names stay internal.
export const tierLabel=id=>id>=1?'Tier '+id+' · Completed':'Tier 1 · Ongoing';
// Profiles saved before Tier 0 existed counted from 1 (phone), 2 (photo ID), 3 (address).
export const TIER_MODEL=2;
const migrateTier=(tier,model)=>model===TIER_MODEL?tier:({1:0,2:1,3:3})[tier]??0;
export const SERVICES=[
 {id:'save',title:'Save',icon:'ShieldCheck',summary:'Set money aside',description:'Put money towards a goal and understand when you can access it.',details:['Your saving goal','Access and withdrawal terms','Any applicable charges']},
 {id:'invest',title:'Invest',icon:'TrendingUp',summary:'Explore your options',description:'Understand an investment before deciding whether it suits you.',details:['Risk and product information','Charges and fees','Access to your investment']},
 {id:'loans',title:'Loans',icon:'Landmark',summary:'Understand borrowing',description:'Review the full cost and repayment terms before accepting an offer.',details:['Amount and total repayment','Fees and repayment dates','Eligibility and affordability']},
 {id:'goods',title:'Buy goods',icon:'ShoppingBag',summary:'Pay a merchant',description:'Check the merchant and payment details before approving a purchase.',details:['Merchant name and identifier','Purchase amount','Payment confirmation']},
 {id:'invoices',title:'Invoices',icon:'FileText',summary:'Keep payments organised',description:'Create a clear payment request and track its status.',details:['Customer and invoice details','Items and payment due date','Payment status']},
 {id:'sell',title:'Sell',icon:'Smartphone',summary:'Get paid for your work',description:'Keep a record of a sale and the payment attached to it.',details:['Sale details','Customer payment request','Payment record']}
];
