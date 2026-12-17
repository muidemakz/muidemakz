import {recipientNamesDiffer} from './scan-transfer.mjs';
import {demoContacts} from './recipient-data.mjs';
import {orderIdIn} from './order-chat-model.mjs';
import {closestHelp} from './chat-suggestions.mjs';
import {productRequest,productAnswer} from './chat-products.mjs';
import {dataPlans,electricityLookup,sampleElectricityId} from './bills-catalogue.mjs';

// All account data, prices and minimums in this module are prototype fixtures.
export const RULES={currency:'NGN',opening:7391068,phone:'08030000204',minimum:{airtime:100,data:250,voice:300,electricity:1000,send:100,request:100}};
export const BANKS=['Access Bank','GTBank','Zenith Bank'];
// Integration Dev: banks, plans and account names come from providers, and money from the server ledger.
export const LIVE={on:false,accountLookup:null};
export const CATALOG={data:dataPlans,voice:[{id:'night30',name:'30 minutes',amount:300,terms:'11 PM to 7 AM. MTN to MTN calls only.'}]};
export const mobileNetworks=kind=>CATALOG[kind]?[...new Set(CATALOG[kind].map(plan=>plan.provider||'MTN'))]:['MTN','Airtel'];
export const TITLES={airtime:'Airtime',data:'Data bundle',voice:'Voice bundle',electricity:'Electricity',send:'Send money',request:'Request money',reward:'Daily demo reward'};
const copy=x=>JSON.parse(JSON.stringify(x));
const now=()=>new Date().toISOString();
export const money=minor=>new Intl.NumberFormat('en-NG',{minimumFractionDigits:minor%100?2:0,maximumFractionDigits:2}).format(minor/100);
export const time=iso=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Lagos'}).format(new Date(iso));
function chat(id){return {id,title:'New conversation',createdAt:now(),messages:[{id:id+'-welcome',role:'assistant',kind:'text',text:'Hi. What can I help you with today?',at:now()}],tasks:[],waiting:null};}
export function fresh(){const c=chat('chat-1');return {version:3,balance:RULES.opening,chats:[c],current:c.id,transactions:[],seq:2};}
export const current=s=>s.chats.find(c=>c.id===s.current);
export const findTask=(s,id)=>s.chats.flatMap(c=>c.tasks).find(t=>t.id===id);
export function dismissTask(state,id){const s=copy(state),task=findTask(s,id);if(task)task.dismissed=true;return s;}
export const activeTask=s=>current(s).tasks.find(t=>!t.awaitingStart&&!['paid','skipped','failed','cancelled','requested'].includes(t.status));
export const findRecord=(s,id)=>s.transactions.find(t=>t.reference===id)||s.transactions.slice().reverse().find(t=>t.id===id)||findTask(s,id)?.receipt;
function message(s,role,kind,text,extra={}){const m={id:'message-'+s.seq++,role,kind,text,at:now(),...extra};current(s).messages.push(m);return m;}
export function newChat(state){const s=copy(state),c=chat('chat-'+s.seq++);s.chats.unshift(c);s.current=c.id;return s;}
export function selectChat(state,id){const s=copy(state);if(s.chats.some(c=>c.id===id))s.current=id;return s;}
function draft(s,kind,fields={}){const task={id:'task-'+s.seq++,kind,amount:'',forWho:'',phone:'',provider:'',meter:'',bundle:'',status:'draft',errors:{},at:now(),quote:null,receipt:null,dismissed:false,queueSize:1,bank:'',accountNumber:'',accountName:'',accountStatus:'unverified',...fields};current(s).tasks.push(task);return task;}
function addTaskMessage(s,task){message(s,'assistant','purchase','',{taskId:task.id});}
const legacyBatchText='I’ve prepared all three from the recorded demo. You can edit any purchase and approve them individually.';
export function chatMessageText(chat,entry){
  let batchId=entry.batchId;
  if(!batchId&&entry.text===legacyBatchText){
    const index=chat.messages.indexOf(entry);
    const previous=chat.messages[index-1];
    if(previous?.kind==='purchase')batchId=chat.tasks.find(task=>task.id===previous.taskId)?.batchId;
  }
  if(!batchId)return entry.text;
  const tasks=chat.tasks.filter(task=>task.batchId===batchId);
  if(!tasks.length)return entry.text;
  const pending=tasks.filter(task=>['draft','review'].includes(task.status)).length;
  if(pending===tasks.length)return 'I’ve prepared each purchase separately. You can review and approve them one at a time.';
  const skipped=tasks.filter(task=>task.status==='skipped').length;
  if(skipped===tasks.length)return 'You skipped all '+tasks.length+' purchases. No money was deducted.';
  const counts=[
    [tasks.filter(task=>task.status==='paid').length,'paid'],
    [skipped,'skipped'],
    [tasks.filter(task=>task.status==='cancelled').length,'cancelled'],
    [tasks.filter(task=>task.status==='failed').length,'failed'],
    [tasks.filter(task=>task.status==='processing').length,'processing'],
    [tasks.filter(task=>task.status==='uncertain').length,'awaiting a status check'],
    [pending,'left to review']
  ];
  return counts.filter(([count])=>count).map(([count,status])=>count+' '+status).join(', ')+'.';
}
function normalizeRecipientPhones(text){
  return text.replace(/(?<![\w+])(?:\+?234|0)[ .-]*(?:\([789]\d{2}\)|[789]\d{2})(?:[ .-]*\d){7}(?!\d)/g,match=>match.replace(/[^+\d]/g,'').replace(/^\+?234/,'0'));
}
export function contactNameKey(text){
  const value=String(text||"").normalize("NFKC").trim().toLowerCase();
  return value.replace(/[^\p{L}\p{N}]/gu,"");
}
export function matchPhoneContacts(contacts,name){
  const key=contactNameKey(name);
  return key?contacts.filter(contact=>contactNameKey(contact.name)===key):[];
}
function namedPhoneRecipient(text,contacts=demoContacts){
  const name=text.match(/\b(?:for|to)\s+([\p{L}]+(?:[ '-][\p{L}]+)*?)(?=\s+(?:for|on|with|using)\b|[.!?]?$)/iu)?.[1];
  const matches=matchPhoneContacts(contacts,name);return matches.length===1?matches[0]:undefined;
}
function amountIn(text){const clean=text.replace(/(?:\+?234|0)[789][01]\d{1,8}/g,'').replace(/\b\d{10,11}\b/g,'');const tagged=clean.match(/(?:amount(?: of| is)?|ngn|naira|₦|send|transfer|for)\s*(\d[\d,]*(?:\.\d{1,2})?)/i);const m=tagged||clean.match(/\b\d[\d,]*(?:\.\d{1,2})?\b/);return m?(tagged?m[1]:m[0]).replaceAll(',',''):'';}
function kindIn(text){return /nepa|electric|token|disco|bill/i.test(text)?'electricity':/airtime/i.test(text)?'airtime':/data/i.test(text)?'data':/voice|minutes/i.test(text)?'voice':/send|transfer/i.test(text)?'send':/\brequest\b.*(?:money|₦|\d|\bnaira\b)/i.test(text)?'request':null;}
function suggestedMobileNetwork(kind,phone){
  if(!['airtime','data','voice'].includes(kind)||!PHONE_PATTERN.test(phone))return '';
  const prefix=phone.replace(/^(?:\+?234|0)/,'').slice(0,3);
  const network=/^(802|808|708|812|701|902|907|901|912)$/.test(prefix)?'Airtel':/^(803|806|703|706|704|810|813|814|816|903|906|913|916)$/.test(prefix)?'MTN':'';
  return mobileNetworks(kind).includes(network)?network:'';
}
function parseFields(text,contacts){text=normalizeRecipientPhones(text);const typedPhone=text.match(/(?:\+?234|0)[789][01]\d{1,8}/)?.[0]||'',contact=!typedPhone&&['airtime','data','voice'].includes(kindIn(text))?namedPhoneRecipient(text,contacts):undefined,phone=typedPhone||contact?.number||'',banks=BANKS.filter(b=>text.toLowerCase().includes(b.toLowerCase().replace(/ bank$/,''))),bank=banks.length===1?banks[0]:'',accountNumber=/send|transfer/i.test(text)?text.match(/(?:account(?: number)?\s*[:=]?\s*)(\d{10})/i)?.[1]||text.match(/\b\d{10}\b/)?.[0]||'':'',electricityType=/electric|nepa|disco/i.test(text)&&/post[ -]?paid/i.test(text)?'postpaid':'',meter=/electric|token|nepa|disco/i.test(text)?text.match(LIVE.on?/\b\d{10,13}\b/:electricityType?/\b\d{10}\b/:/\b\d{11}\b/)?.[0]||'':'',forWho=/for me\b|myself\b|my number\b/i.test(text)?'me':phone||/\b(?:for|from|to)\s+(?:my\s+(?!number\b)\p{L}+|someone\b|another\b)|\b(?:airtime|data|voice bundle)\s+for\s+\p{L}+/iu.test(text)?'other':'',bundle=/100\s*mb/i.test(text)?'daily100':/30\s*(?:minutes|mins)/i.test(text)?'night30':'';let amount=amountIn(text);if(bundle&&!/ngn|naira|₦|amount|for\s+\d{1,5}(?:\s|$)|\d+\s+naira/i.test(text))amount=bundle==='daily100'?'250':'300';return {amount,provider:/ikeja/i.test(text)?'Ikeja Electric':/mtn/i.test(text)?'MTN':/airtel/i.test(text)?'Airtel':contact?.provider||suggestedMobileNetwork(kindIn(text),phone||(forWho==='me'?RULES.phone:'')),forWho,phone:forWho==='me'?(phone||RULES.phone):phone,...(contact?{recipientName:contact.name}:{}),bank,accountNumber,meter,bundle,...(electricityType?{electricityType}: {})};}

export function suggestions(s,focusedId){
  const c=current(s),task=c.tasks.find(t=>t.id===focusedId&&!['paid','skipped','failed','cancelled','requested'].includes(t.status))||activeTask(s);
  if(c.waiting==='period')return ['This month','Today','Select range'];
  if(!task)return ['Buy airtime','Buy data','Get statement','Pay electricity'];
  if(task.status==='uncertain')return ['Check status'];
  if(task.status==='processing')return [];
  if(task.status==='review')return ['Review details'];
  if(task.kind==='send'){if(!task.bank&&!task.accountNumber)return ['Choose from beneficiaries','Choose bank'];if(!task.bank)return ['Choose bank'];if(task.accountStatus!=='verified')return [task.accountNumber?'Verify account':'Use sample account'];}
  else if(task.kind==='electricity'){if(!task.meter)return ['Use sample meter'];}
  else if(task.kind==='request'||['airtime','data','voice'].includes(task.kind)){
    if(!task.forWho)return [];
    if(!task.phone)return task.kind==='request'?['Choose from beneficiaries']:['Choose from beneficiaries','Choose phone contact'];
    if(task.kind!=='request'&&!task.provider)return mobileNetworks(task.kind);
    if(CATALOG[task.kind]&&!task.bundle){
      const available=CATALOG[task.kind].filter(plan=>(plan.provider||'MTN')===task.provider);
      return available.length?available.slice(0,3).map(plan=>plan.name+' · ₦'+money(plan.amount*100)):mobileNetworks(task.kind);
    }
  }
  return task.amount?['Review details']:task.kind==='request'?['₦500','₦1,000','₦2,000']:['₦100','₦500','₦1,000'];
}
export const day=iso=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(iso));
export function rangeFor(period){const end=day(new Date().toISOString());return {start:period==='Today'?end:end.slice(0,7)+'-01',end};}
export function rangeError(start,end){if(!/^\d{4}-\d{2}-\d{2}$/.test(start)||!/^\d{4}-\d{2}-\d{2}$/.test(end)||!Number.isFinite(Date.parse(start))||!Number.isFinite(Date.parse(end)))return 'Choose a valid start and end date.';if(start>end)return 'End date must be on or after the start date.';if(end>day(new Date().toISOString()))return 'End date cannot be in the future.';return '';}
export function statement(s,period){const {start,end}=typeof period==='object'?period:rangeFor(period);const error=rangeError(start,end);if(error)throw new Error(error);const paid=s.transactions.filter(t=>(t.status||'paid')==='paid'),rows=paid.filter(t=>day(t.updatedAt||t.at)>=start&&day(t.updatedAt||t.at)<=end),before=paid.filter(t=>day(t.updatedAt||t.at)<start).reduce((n,t)=>n+(t.direction==='in'?t.total:-t.total),0),out=rows.filter(t=>t.direction!=='in').reduce((n,t)=>n+t.total,0),incoming=rows.filter(t=>t.direction==='in').reduce((n,t)=>n+t.total,0),opening=RULES.opening+before;return {period:start+' to '+end,start,end,opening,closing:opening+incoming-out,in:incoming,out,rows:copy(rows),at:now()};}

export function makeStatement(state,start,end){const s=copy(state);const d=statement(s,{start,end});current(s).waiting=null;message(s,'assistant','statement','',{statement:d});return s;}
export function replyCommerceSummary(state,text,scope,entries,activityKey){
  const s=copy(state);
  message(s,'assistant','commerce-summary',text,{scope,entries,activityKey});
  return s;
}
function addEmailRequest(s){
  const c=current(s);
  const open=c.messages.some(m=>m.kind==='email-request'&&['address','code'].includes(m.emailFlow?.step));
  if(open){message(s,'assistant','text','Your email setup is still open in this chat. Finish it above.');return s;}
  message(s,'assistant','email-request','Add and verify an email address to use it to sign in.',{emailFlow:{step:'address',email:'',error:''}});
  return s;
}
export function replyEmailRequest(state){return addEmailRequest(copy(state));}
export function replyOrderCard(state,order,scope){const s=copy(state);message(s,'assistant','order-card-summary','Here’s your order.',{order,scope});return s;}
export function replyNote(state,text,taskId){const s=copy(state);message(s,'assistant','text',text,{taskId});return s;}
// The answer is worded for the person when it is drawn, so joining or choosing states updates it. What is saved is a plain fallback.
function productReply(s,{item='',states,plug,selling}){
  message(s,'assistant','product-search',productAnswer(item,{states}).text,{item,...(states?{states}:{}),...(plug?{plug}:{}),...(selling?{selling}:{})});return s;
}
export const replyProducts=(state,request)=>productReply(copy(state),request);
export function replyVendorSetup(state,text){
 const s=copy(state);message(s,'assistant','vendor-setup-progress',text);return s;
}
export function replyOrderLink(state,orderLink){
  const s=copy(state);
  message(s,'assistant','seller-order-link',orderLink.text,{orderLink});
  return s;
}
export function completeOrderLink(state,id,created,selected){
  const s=copy(state);
  for(const chat of s.chats){
    const draft=chat.messages.find(message=>message.id===id)?.orderLink;
    if(draft){
      draft.created=created;
      draft.selected=selected;
      break;
    }
  }
  return s;
}
export function syncEditedOrderLink(state,id,products,selected){
  const next=copy(state);
  for(const chat of next.chats){
    for(const message of chat.messages){
      const link=message.orderLink;
      if(link?.created?.id===id){
        link.items=products.map(({id,title,priceKobo,kind})=>({id,title,priceKobo,kind}));
        link.selected=selected;
      }
    }
  }
  return next;
}
export function sendUser(state,text){const s=copy(state),c=current(s);message(s,'user','text',text);if(c.title==='New conversation')c.title=text.length>36?text.slice(0,36)+'…':text;return s;}
export function attachPhoto(state,src,name){const s=copy(state),c=current(s);message(s,'user','image',name||'Photo',{src});if(c.title==='New conversation')c.title='Photo';return s;}
export function smartEarnMonthRequest(text){
  return typeof text==='string'&&/\bsmart\s*earn(?:ings?)?\b/i.test(text)
    &&/\b(sales|report|earnings|performance)\b/i.test(text)
    &&/\b(?:(?:last|past|one|1) month|(?:last |past )?30 days)\b/i.test(text);
}
export function replySmartEarnReport(state,text){
  const s=copy(state);
  message(s,'assistant','smart-earn-report',text);
  return s;
}
const recipientWords = /^(for me|my number|me|myself|it is for me|it's for me|for someone else|someone else|for others|for a friend)[.!]?$/i;
function replyToRecipient(state,task,who){
  const next=updateTask(state,task.id,{forWho:who});
  const selected=findTask(next,task.id);
  const text=task.kind==='electricity'?
    (who==='me'?'I’ll prepare the bill for you. Enter your meter or account number.':'I’ll prepare the bill for someone else. Enter their meter or account number.'):
    who==='me'?'I’ll use your mobile number. Check the purchase details below.':'What name are they saved under, or what mobile number should I use?';
  message(next,'assistant','text',text,{taskId:task.id});
  if(!current(next).messages.some(entry=>entry.kind==='purchase'&&entry.taskId===task.id))addTaskMessage(next,selected);
  return next;
}
// Typing "cancel" stops the payment being set up. With more than one open, Aksistant asks which.
const cancelPattern=/^(?:please\s+)?(?:cancel|stop|abort|never\s*mind|forget\s+(?:it|that))(?:\s+(?:it|that|this|them|all|everything|all of them|both|the last one|last one|(?:this |that |the |my )?(?:payment|transaction|purchase)s?))?\s*[.!]*$/;
const openTasks=c=>c.tasks.filter(t=>['draft','review'].includes(t.status));
function taskLabel(t){return TITLES[t.kind]+(Number(t.amount)>0?' ₦'+Number(t.amount).toLocaleString('en-NG'):'')+(t.kind==='send'&&t.accountNumber?' to ••'+t.accountNumber.slice(-4):t.phone?' for '+t.phone:'');}
function cancelTasks(s,tasks){
 for(const t of tasks)Object.assign(t,{status:'cancelled',quote:null,dismissed:true});
 message(s,'assistant','payment-cancelled',tasks.length===1?taskLabel(tasks[0])+' cancelled. Your wallet was not charged.':tasks.length+' payments cancelled. Your wallet was not charged.');
 return s;
}
function replyCancel(s,c,q){
 const open=openTasks(c);
 if(!open.length){
  const busy=c.tasks.some(t=>['processing','uncertain'].includes(t.status));
  message(s,'assistant','text',busy?'That payment is already being processed, so it can’t be cancelled. I’ll update you when it finishes.':'There’s nothing waiting to cancel.');
  return s;
 }
 if(open.length===1||/\b(?:all|everything|them|both)\b/.test(q))return cancelTasks(s,open);
 const labels=[];
 c.cancelChoice={};
 for(const t of open){let label=taskLabel(t),n=2;while(labels.includes(label))label=taskLabel(t)+' ('+n+++')';labels.push(label);c.cancelChoice[label]=t.id;}
 message(s,'assistant','clarification','You have '+open.length+' payments open. Which should I cancel?',{options:[...labels,'Cancel all','Keep them']});
 return s;
}
export function reply(state,text,contacts=demoContacts,focusedId){const s=copy(state),c=current(s);
 if(c.cancelChoice){
  const choices=c.cancelChoice,answer=text.trim();c.cancelChoice=null;
  if(/^keep them$/i.test(answer)){message(s,'assistant','text','Okay, nothing was cancelled.');return s;}
  if(/^cancel all$/i.test(answer))return cancelTasks(s,openTasks(c));
  const id=Object.entries(choices).find(([label])=>label.toLowerCase()===answer.toLowerCase())?.[1];
  const task=id&&c.tasks.find(t=>t.id===id&&['draft','review'].includes(t.status));
  if(task)return cancelTasks(s,[task]);
 }
 if(cancelPattern.test(text.toLowerCase().trim()))return replyCancel(s,c,text.toLowerCase());
 if(c.clarification){const pending=c.clarification,choice=pending.options.find(o=>text.toLowerCase().trim()===o.toLowerCase());if(choice){let resolved=pending.text;for(const option of pending.options)if(option!==choice)resolved=resolved.replaceAll(option,'');c.clarification=null;return reply(s,resolved,contacts,focusedId);}if(pending.amount&&kindIn(text)&&!amountIn(text)){c.clarification=null;return reply(s,text+' '+pending.amount+' naira',contacts,focusedId);}c.clarification=null;}const q=text.toLowerCase().trim(),active=c.tasks.find(t=>t.id===focusedId&&['draft','review'].includes(t.status))||activeTask(s);
   if(/\b(?:add|verify|confirm|change|update|set\s*up)\b[^.!?]{0,40}\bemail\b|\bemail\b[^.!?]{0,40}\b(?:add|verify|confirm|change|update|set\s*up)\b/i.test(q))return addEmailRequest(s);
  const chosenPlan=active?.status==='draft'&&CATALOG[active.kind]?.find(plan=>(plan.provider||'MTN')===active.provider&&q===(plan.name+' · ₦'+money(plan.amount*100)).toLowerCase());
  if(chosenPlan){const next=updateTask(s,active.id,{bundle:chosenPlan.id});message(next,'assistant','text',chosenPlan.name+' selected. Check the details before reviewing.',{taskId:active.id});addTaskMessage(next,findTask(next,active.id));return next;}
  if(orderIdIn(q)||/\bwhere(?:['’]?s| is)\b.*\border\b|\border status\b|\b(?:status of|check(?: on)?)\s+(?:my\s+|the\s+|an?\s+|this\s+)?order\b(?!\s+links?\b)/.test(q)||/^(?:#)?(?:sample\d{3}|[a-f0-9-]{8,36})$/i.test(q)&&c.messages.some(m=>m.kind==='order-picker')||/\b(?:view|find|open|track|show)\s+(?:me\s+)?(?:my\s+|the\s+|an?\s+|this\s+)?order(?!s i (?:bought|placed)\b|\s+links?\b)\b/i.test(q)){
    const reference=q.match(/(?:^|[\s#])(sample\d{3}|[a-f0-9-]{8,36})(?![a-z0-9-])/i)?.[1];
    message(s,'assistant','order-picker',reference?'I’ll look up that order.':'Which order would you like to see? Enter its order ID or choose from your orders.',{reference});return s;
  }
  if(/\b(?:show|view|find|list)\b.*\b(?:saved recipients?|beneficiaries|saved contacts)\b/i.test(q)){
    message(s,'assistant','saved-recipients','Do you want to see saved bank beneficiaries or phone contacts?');return s;
  }
  if(/\bwithdraw\b.*\b(?:shop|earnings|shopping)\b/i.test(q)){
    message(s,'assistant','earnings-withdraw','You can review eligible earnings and any proceeds that are still on hold.');return s;
  }
  if(/\b(?:continue|resume)\b.*\breseller\b|\bregister\b.*\b(?:business|vendor)\b|\b(?:verify|show)\b.*\b(?:my account|my tier)\b/i.test(q)){
    const setup=/\breseller\b/i.test(q)?'reseller':/\b(?:vendor|business)\b/i.test(q)?'vendor':'personal';
    message(s,'assistant','setup-checklist','Here’s your setup progress.',{setup});return s;
  }
  if(/\b(?:request (?:a )?return|return (?:my|an?|this|the) (?:order|purchase)|(?:show|track|view|find) (?:my )?(?:purchases|orders i bought|orders i placed|buyer orders))\b/.test(q)){
    const returning=/\breturn\b/.test(q)&&!/\b(?:help|download)\b/.test(q);
    message(s,'assistant','buyer-purchases',returning?'Open the order you want to return. Aksistant will check whether the return window is still open.':'Here are the purchases saved in this browser.',{returnIntent:returning});
    return s;
  }
  if(/\b(?:manage|change|update|set|show)\b.*\b(?:pin|passcode|privacy|notifications?)\b/i.test(q)){
    const actions=[];
    if(/\b(?:pin|passcode|privacy)\b/i.test(q))actions.push('security');
    if(/\bnotifications?\b/i.test(q))actions.push('notifications');
    message(s,'assistant','account-options','Choose the settings you’d like to open.',{actions});return s;
  }
  if(/\b(?:help|support)\b.*\b(?:my )?account\b|\baccount (?:help|support)\b/i.test(q)){
    message(s,'assistant','account-options','Open Help & support for assistance with your Aksistant account.',{actions:['support']});return s;
  }
  if(/\b(?:get help (?:with|for) (?:my |this )?order|download (?:my |this )?(?:purchase|order))\b/i.test(q)){
    message(s,'assistant','buyer-purchases','Choose a purchase to see its available support and download options.',{purchaseIntent:/\bhelp\b/.test(q)?'support':'download'});return s;
  }
  const joining=q.match(/\b(?:become|be|join as|sign up as|register as)\b.*\b(reseller|vendor)\b/);
  if(joining){message(s,'assistant','role-entry','',{role:joining[1]});return s;}
  const sellerAction=
    /\b(?:add|create|start|make)\b.*\b(?:listing|(?:physical|digital) product)\b/.test(q)?'listing':
    /\b(?:share|copy|get)\b.*\b(?:store(?:front)? link|shop link|my shop|my store)\b/.test(q)?'share':
    /\b(?:manage|show|open|view|find|check|track|share|copy)\b.*\b(?:(?:order|payment) links?|created orders?)\b/.test(q)?'links':
    /\bswitch\b.*\b(?:role|reseller|vendor)\b/.test(q)?'role':
    /\b(?:start|create|set up|run)\b.*\bsmart\s*earn\b/.test(q)?'smart-start':
    /\bsmart\s*earn\b/.test(q)&&/\b(?:manage|show|open|view|check|pause|resume|cancel|share|campaign)\b/.test(q)?'smart':
    /\b(?:edit|manage|change|update|open)\b.*\bbranding\b/.test(q)?'branding':'';
  if(sellerAction){
    message(s,'assistant','seller-action','Use the action in chat to continue.',{action:sellerAction});return s;
  }
  if(/\b(?:show|find|browse|open)\b.*\b(?:catalog(?:ue)?|products? (?:i can resell|with profit sharing)|profit sharing products?)\b/i.test(q)){
    const destination=/\bprofit sharing\b/i.test(q)?'profit':'catalogue';
    message(s,'assistant','shop-navigation',destination==='profit'?'Open Catalogue to see current profit sharing offers.':'Open Catalogue to search and review available offers.',{destination});return s;
  }
  if(/\bconnect (?:my |a )?(?:store|shop|shopify|bumpa)\b|\b(?:import|upload) (?:my |a )?(?:stock|inventory|csv)\b/i.test(q)){
    message(s,'assistant','inventory-connections','You can import stock from a CSV in Inventory. Store sync is available as a sample flow.');
    return s;
  }
  if(/\b(?:show|open|view|share)\b.*\b(?:my shop|my inventory|vendor inventory)\b/i.test(q)){
    const destination=/\binventory\b/i.test(q)?'inventory':'shop';
    message(s,'assistant','shop-navigation',destination==='inventory'?'Open your vendor inventory to view stock and listings.':'Open My Shop to see your products and share your shop link.',{destination});return s;
  }
  text=normalizeRecipientPhones(text);
  if(/\b(?:dstv|gotv|startimes|betting wallet|gift cards?)\b/i.test(q)){
    message(s,'assistant','service-alternatives','TV subscriptions, betting top ups and gift cards are unavailable in Chat. You can buy airtime or data, or pay for electricity.',{alternatives:['Buy airtime','Buy data','Pay my electricity bill']});
    return s;
  }
  if(/\b(?:save money|invest(?:ment)?|borrow|crypto|loan)\b/i.test(q)){
    message(s,'assistant','service-alternatives','Savings, investments, loans and crypto are unavailable in Chat. You can send money or check your wallet balance.',{alternatives:['Send money','What is my balance?']});
    return s;
  }
  const looking=productRequest(q);
  if(looking){return productReply(s,looking);}
  const segments=text.split(/(?:,\s*(?:and\s+)?(?=[a-z])|\s+and\s+|[;\n])/i);for(const segment of segments){if(!kindIn(segment))continue;const phones=[...new Set(segment.match(/(?:\+?234|0)[789][01]\d{8}/g)||[])],banks=BANKS.filter(b=>segment.toLowerCase().includes(b.toLowerCase())),networks=['MTN','Airtel'].filter(n=>new RegExp('\\b'+n+'\\b','i').test(segment));const options=phones.length>1?phones:banks.length>1?banks:networks.length>1?networks:[];if(options.length>1){c.clarification={text,options};message(s,'assistant','clarification','I found more than one possible '+(phones.length>1?'recipient':banks.length>1?'bank':'network')+'. Which did you mean?',{options});return s;}}
  if(kindIn(text)&&active&&!/change|edit|make it/i.test(text)){const pending=c.tasks.filter(t=>!t.awaitingStart&&['draft','review','processing','uncertain'].includes(t.status));message(s,'assistant','pending-actions','You have unfinished transactions. Continue one below to review or skip it.',{taskIds:pending.map(t=>t.id)});}
  if(/\bfund (?:my |the )?wallet\b|\badd money\b/.test(q)){message(s,'assistant','funding-help','You can fund your wallet by bank transfer. Open your receiving details when you’re ready.');return s;}
  if(/\bweather\b|\bforecast\b/.test(q)){message(s,'assistant','text','Aksistant helps with payments, orders and your shop. Live weather is unavailable here.');return s;}
  const asksForStatement=/\bstatement\b/.test(q);
  const statementPeriod=asksForStatement?q.match(/\b(this month|today)\b/)?.[1]:
    c.waiting==='period'?q.match(/^(this month|today)$/)?.[1]:undefined;
  if(statementPeriod){
    c.waiting=null;
    message(s,'assistant','statement','',{statement:statement(s,statementPeriod==='today'?'Today':'This month')});
    if(active)message(s,'assistant','text',`${TITLES[active.kind]} is still ${active.status==='uncertain'?'waiting for a status check':'awaiting your approval'}. Asking for a statement hasn’t approved it.`);
    return s;
  }
  if(asksForStatement){c.waiting='period';message(s,'assistant','period','Sure. Which period would you like?');return s;}
  if(/balance/.test(q)){message(s,'assistant','balance-summary',LIVE.on?`Your balance is ₦${money(s.balance)}.`:`Your demo balance is ₦${money(s.balance)}. Only confirmed demo purchases are deducted.`,{balanceKobo:s.balance});return s;}
  if(/\b(?:check|show|view|what(?:'s| is))\b.*\b(?:status|payment i (?:just )?made|last (?:payment|transaction)|latest (?:payment|transaction))\b/.test(q)){
    const record=s.transactions.at(-1);
    message(s,'assistant','transaction-status',record?'Here’s your most recent transaction.':'There are no submitted wallet transactions yet.',{reference:record?.reference});return s;
  }
  if(/\b(?:show|view|open|find)\b.*\b(?:transactions|receipts?)\b/.test(q)){
    const record=s.transactions.at(-1);
    message(s,'assistant','transaction-history',record?'Here’s your latest transaction. You can also open your full history.':'You haven’t submitted any wallet transactions yet.',{reference:record?.reference});
    return s;
  }
  if(/pending|awaiting/.test(q)){message(s,'assistant','text','Awaiting approval means you haven’t approved the purchase. Processing means it was submitted. If its status is uncertain, check it before trying another payment.');return s;}
  if(/three purchases/.test(q)||(/airtime.*voice.*data|airtime.*data.*voice/.test(q)&&/cheapest/.test(q)&&/\b100\b/.test(q))){const batchId='queue-'+s.seq++;const fields={forWho:'me',phone:RULES.phone,provider:'MTN',queueSize:3,batchId};for(const [kind,amount,bundle]of [['airtime','100',''],['voice','300','night30'],['data','250','daily100']]){const t=draft(s,kind,{...fields,amount,bundle});addTaskMessage(s,t);}message(s,'assistant','text','I’ve prepared each purchase separately. You can review and approve them one at a time.',{batchId});return s;}
  const bareAmount=q.match(/^(?:₦|ngn\s*)?(\d[\d,]*(?:\.\d{1,2})?)\s*(?:naira|era|ngn)?[.!?]?$/)?.[1];
  if(!active&&bareAmount&&bareAmount.replace(/\D/g,'').length<10){
    const amount=bareAmount.replaceAll(',','');
    const options=['Send money','Buy airtime','Pay electricity'];
    c.clarification={text:options.join(' ')+' '+amount+' naira',options,amount};
    message(s,'assistant','clarification','What would you like to do with ₦'+money(Math.round(Number(amount)*100))+'?',{options});
    return s;
  }
  const intent=text.replace(/\bdat\b/gi,'data').replace(/\bsned\b/gi,'send');
  const kind=kindIn(intent);
  if(kind&&/change|edit|make it/i.test(text)){const task=c.tasks.slice().reverse().find(t=>t.kind===kind&&['draft','review'].includes(t.status));if(task){const fields=parseFields(text,contacts);Object.assign(task,Object.fromEntries(Object.entries(fields).filter(([,value])=>value)),{status:'draft',quote:null,errors:{}});message(s,'assistant','text','Updated that purchase. Review its details before approving.');return s;}}
  if(/back|resume|continue/.test(q)&&active){message(s,'assistant','text','Your purchase is still here. You can edit its details or review it when you’re ready.');addTaskMessage(s,active);return s;}
  const parts=intent.split(/(?:,\s*(?:and\s+)?(?=[a-z])|\s+and\s+|[;\n])|\.(?!\d)/i).map(part=>({part,kind:kindIn(part)})).filter(x=>x.kind);
  if(parts.length>1&&parts.every(item=>['airtime','data','voice'].includes(item.kind))){
    const batchId='queue-'+s.seq++;
    for(const {part,kind} of parts)draft(s,kind,{...parseFields(part,contacts),batchId,queueSize:parts.length,awaitingStart:true});
    message(s,'assistant','text','We’ll do one purchase at a time. Which would you like to start with?');
    return s;
  }
  if(parts.length>1){const batchId='queue-'+s.seq++;for(const item of parts){const task=draft(s,item.kind,{...parseFields(item.part,contacts),batchId,queueSize:parts.length,accountNumber:item.kind==='send'?(parseFields(item.part,contacts).accountNumber||parseFields(item.part,contacts).phone||''):''});if(['airtime','data','voice','request'].includes(task.kind)&&!task.phone)message(s,'assistant','text',task.forWho==='other'?'Who should receive the '+TITLES[task.kind].toLowerCase()+'?':'Who is the '+TITLES[task.kind].toLowerCase()+' for?',{taskId:task.id});addTaskMessage(s,task);}message(s,'assistant','text','I’ve prepared each request separately. Fill any missing details and approve each purchase individually.',{batchId});return s;}
  if(kind){const askBillRecipient=kind==='electricity'&&/^pay (?:a )?bills?[.!]?$/i.test(q);
  const task=draft(s,kind,{...parseFields(text,contacts),...(askBillRecipient?{askBillRecipient:true}:{}),...(kind==='request'?{forWho:'other'}:{}),accountNumber:kind==='send'?(parseFields(text,contacts).accountNumber||parseFields(text,contacts).phone||''):''});const started=kind==='electricity'?(askBillRecipient?'Who is the electricity bill for?':`I've started an electricity purchase in naira. Check the distributor and billing type before review.`):`I've started your ${TITLES[kind].toLowerCase()}. ${task.kind==='request'?'Choose a beneficiary or enter the name or mobile number of the person you’d like to request money from.':task.kind==='send'?(task.accountNumber?(task.bank?'Verify the recipient on the purchase card, then review the transfer.':'Which bank is this account with?'):task.bank?'What is the recipient’s 10 digit account number?':'Choose a beneficiary, or enter the recipient’s 10 digit account number and bank.'):!task.forWho?'Is it for you or someone else? You can type or paste their phone number, or choose a sample contact.':!task.phone?'I couldn’t match the recipient yet. What name are they saved under? You can also type or paste their mobile number, or choose a phone contact.':'Check the details below before review.'}`;message(s,'assistant','text',started,{taskId:task.id});if(task.kind==='electricity'||task.kind==='send'||task.kind==='request'||task.forWho)addTaskMessage(s,task);return s;}
  if(active&&['draft','review'].includes(active.status)){
    if(recipientWords.test(q))return replyToRecipient(s,active,/someone else|for others|for a friend/i.test(q)?'other':'me');
    let fields={};if(/someone else|for others|for a friend/.test(q))fields={forWho:'other',phone:''};else if(/^(?:use |choose |network is |provider is )?(mtn|airtel|ikeja electric|ikeja)[.!]?$/.test(q))fields={provider:/mtn/.test(q)?'MTN':/airtel/.test(q)?'Airtel':'Ikeja Electric'};else if(/use sample meter/.test(q))fields={meter:'12345678901',provider:'Ikeja Electric'};else if(/100 mb/.test(q)&&active.provider!=='Airtel')fields={bundle:'daily100',amount:'250',provider:'MTN'};else if(/30 minutes/.test(q))fields={bundle:'night30',amount:'300',provider:'MTN'};else if(/amount|change|make it|number|^(?:ngn|naira|₦)|^\d/.test(q)){const amount=amountIn(text);if(amount)fields.amount=amount;const phone=text.match(/(?:\+?234|0)[789][01]\d{1,8}/)?.[0];if(phone){delete fields.amount;fields.phone=phone;fields.forWho='other';}}
    if(active.kind==='send'){const bank=BANKS.find(b=>new RegExp('\\b'+b.toLowerCase().replace(/ bank$/,'')+'(?: bank)?\\b').test(q));if(bank)Object.assign(fields,{bank,accountName:'',accountStatus:'unverified'});const account=q.match(/\b\d{10}\b/)?.[0];if(account)Object.assign(fields,{accountNumber:account,accountName:'',accountStatus:'unverified'});}
    if(active.kind==='electricity'&&!active.meter){const id=q.match(LIVE.on?/\b\d{10,13}\b/:active.electricityType==='postpaid'?/\b\d{10}\b/:/\b\d{11}\b/)?.[0];if(id)fields={meter:id};}
    if(/^(?:amount is |make it |change (?:it |amount )?to )?\d[\d,]*(?:\.\d{1,2})?(?: naira)?[.!]?$/.test(q)&&!fields.phone&&!fields.meter&&!fields.accountNumber){fields.amount=amountIn(q);}
    if(['airtime','data','voice','request'].includes(active.kind)&&active.forWho==='other'&&!active.phone&&!Object.keys(fields).length){
      const name=text.replace(/^(?:it(?:’|')s |the name is |saved as |under )/i,'').trim();
      const matches=matchPhoneContacts(contacts,name);
      if(matches.length===1)fields={phone:matches[0].number,recipientName:matches[0].name,...(matches[0].provider?{provider:matches[0].provider}:{})};
      else if(/^[\p{L}][\p{L}\s.'’-]{1,60}$/u.test(name)){message(s,'assistant','text',matches.length?'I found more than one contact with that name. Please choose the right number.':'I couldn’t find that name in your available contacts. Check the saved name, choose a phone contact, or enter their mobile number.',{taskId:active.id});return s;}
    }
    if(Object.keys(fields).length){const next=updateTask(s,active.id,fields);Object.assign(active,findTask(next,active.id));message(s,'assistant','text','Updated. You can edit the remaining fields in the purchase card, then review the total.');addTaskMessage(s,active);return s;}
  }
  if(/^(?:hi|hello|hey)\b/.test(q)){message(s,'assistant','text','Hello. What would you like help with?');return s;}
  if(/\bthank/.test(q)){message(s,'assistant','text','You’re welcome. Anything else you need?');return s;}
  const closest=closestHelp(text);
  message(s,'assistant','service-alternatives',closest.text,{alternatives:closest.alternatives,...(closest.lockedText?{lockedText:closest.lockedText}:{}),...(closest.offerRole?{offerRole:true}:{})});return s;
}
export function updateTask(state,id,fields){const s=copy(state),task=findTask(s,id);if(!task||['processing','uncertain','paid','skipped','failed','cancelled'].includes(task.status))return s;Object.assign(task,fields,{status:'draft',quote:null,errors:{}});if(fields.bank!==undefined||fields.accountNumber!==undefined||fields.scannedName!==undefined){task.scanMismatchDismissed=false;task.accountStatus='unverified';task.accountName='';task.accountError='';}if(fields.phone!==undefined){if(fields.recipientName===undefined)task.recipientName='';task.forWho=fields.forWho||(task.kind==='request'||task.forWho==='other'?'other':fields.phone===RULES.phone?'me':'other');task.phoneStatus='unverified';task.phoneName='';task.phoneError='';}if(fields.meter!==undefined||fields.electricityType!==undefined||(task.kind==='electricity'&&fields.provider!==undefined)){task.meterStatus='unverified';task.meterName='';task.meterError='';}if(fields.forWho==='me')task.phone=RULES.phone;if(!task.provider&&(fields.phone!==undefined||fields.forWho==='me'))task.provider=suggestedMobileNetwork(task.kind,task.phone);if(fields.forWho==='other'&&!fields.phone)task.phone='';if(CATALOG[task.kind]&&fields.provider!==undefined&&fields.bundle===undefined&&task.bundle&&(CATALOG[task.kind].find(b=>b.id===task.bundle)?.provider||'MTN')!==task.provider){task.bundle='';task.amount='';}if(fields.bundle){const b=CATALOG[task.kind]?.find(b=>b.id===fields.bundle);if(b){task.amount=String(b.amount);task.provider=b.provider||'MTN';}}return s;}
export function validate(s,task){const errors={},amount=Number(task.amount),min=RULES.minimum[task.kind];
  if(!task.amount||!Number.isFinite(amount)||amount<=0)errors.amount='Enter an amount.';else if(!/^\d+(\.\d{1,2})?$/.test(task.amount))errors.amount='Use a valid amount with up to 2 decimal places.';else if(amount<min&&!(LIVE.on&&CATALOG[task.kind]))errors.amount=`Minimum ₦${money(min*100)}${LIVE.on?'':' in this demo'}.`;else if(task.kind!=='request'&&Math.round(amount*100)>s.balance)errors.amount=`Insufficient balance. Available ₦${money(s.balance)}.`;
  if(!['send','request'].includes(task.kind)&&!task.provider)errors.provider=task.kind==='electricity'?'Select your electricity provider.':'Select a network.';
  if(task.kind==='electricity'){const bill=electricityLookup(task.provider,task.electricityType,task.meter);if(bill.error)errors.meter=bill.error;else if(bill.due!==undefined&&amount!==bill.due)errors.amount='Pay the full sample bill amount.';}
  else if(task.kind==='send'){if(!task.bank)errors.bank='Choose a bank institution.';if(!/^\d{10}$/.test(task.accountNumber))errors.accountNumber=(LIVE.on?'Use a 10-digit account number.':'Use a 10-digit account number for this demo.');else if(task.accountStatus!=='verified')errors.accountNumber='Verify the account before review.';else if(!task.scanMismatchDismissed&&recipientNamesDiffer(task.withdrawName||task.scannedName,task.accountName))errors.accountNumber='Check and dismiss the recipient name notice before continuing.';}
  else {if(task.kind!=='send'&&!task.forWho)errors.forWho='Choose who this is for.';if(task.forWho==='other'&&!/^(?:\+?234|0)[789][01]\d{8}$/.test(task.phone))errors.phone='Enter a Nigerian mobile number, for example 08030000204.';}
  if(CATALOG[task.kind]){const b=CATALOG[task.kind].find(b=>b.id===task.bundle);if(!b)errors.bundle='Choose a bundle before review.';else if(task.provider!==(b.provider||'MTN'))errors.provider=task.kind==='data'?'Choose a plan for the selected network.':'Only the recorded MTN bundle is available in this demo.';else if(Number(task.amount)!==b.amount)errors.amount=`This bundle costs ₦${b.amount} in the recorded demo. Select it again to update the amount.`;}

  return errors;
}
export function review(state,id){const s=copy(state),task=findTask(s,id);if(!task||task.awaitingStart||!['draft','review'].includes(task.status))return s;task.errors=validate(s,task);if(!Object.keys(task.errors).length){task.status='review';task.quote={amount:Math.round(Number(task.amount)*100),fee:0,total:Math.round(Number(task.amount)*100),terms:CATALOG[task.kind]?.find(b=>b.id===task.bundle)?.terms||'',at:now()};}return s;}
export function completeRequest(state,id){const s=copy(state),task=findTask(s,id);if(task?.kind==='request'&&task.status==='review'&&!Object.keys(validate(s,task)).length){task.status='requested';message(s,'assistant','request-created','Sample request created for '+(task.recipientName||task.phone)+' for ₦'+money(Number(task.amount)*100)+'. No request was sent to the recipient.',{recipient:task.recipientName||task.phone,amountKobo:Number(task.amount)*100});}return s;}
export function approve(state,id){const s=copy(state),task=findTask(s,id);if(!task||task.kind==='request'||task.status!=='review')return s;const errors=validate(s,task);if(Object.keys(errors).length){task.errors=errors;task.status='draft';task.quote=null;return s;}task.status='processing';task.reference='DEMO-'+String(s.seq++).padStart(5,'0');const record={id:task.id,reference:task.reference,kind:task.kind,name:TITLES[task.kind],provider:task.kind==='send'?task.bank:task.provider,recipient:task.kind==='electricity'?task.meter:task.kind==='send'?task.accountNumber:task.phone,accountName:task.accountName||'',total:task.quote.total,fee:task.quote.fee,at:now(),status:'processing',debited:0};if(task.kind==='electricity')record.electricityType=task.electricityType||'prepaid';if(task.kind==='data'){const plan=CATALOG.data.find(b=>b.id===task.bundle);record.bundleName=plan?.name;record.bundleTerms=task.quote.terms;}s.transactions.push(record);task.receipt=record;return s;}
export function settle(state,id,uncertain=false){const s=copy(state),task=findTask(s,id);if(!task||!['processing','uncertain'].includes(task.status))return s;const record=s.transactions.find(t=>t.reference===task.reference);if(uncertain){task.status='uncertain';if(record)record.status='uncertain';task.receipt=record;return s;}if(record?.status==='paid')return s;if(task.quote.total>s.balance)return fail(s,id,'The available balance changed before confirmation. No debit was made.');s.balance-=task.quote.total;task.status='paid';task.successDismissed=false;if(record){record.status='paid';if(task.kind==='electricity'&&task.electricityType!=='postpaid')record.sampleToken='0000 0000 0000 0000 0000';record.debited=record.total;record.updatedAt=now();task.receipt=record;}return s;}
export function fail(state,id,reason='The demo provider could not complete this purchase. No debit was made.'){const s=copy(state),task=findTask(s,id);if(!task||!['processing','uncertain'].includes(task.status))return s;task.status='failed';const record=s.transactions.find(t=>t.reference===task.reference);if(record){Object.assign(record,{status:'failed',reason,debited:0,updatedAt:now()});task.receipt=record;}return s;}
export function retry(state,id){const s=copy(state),task=findTask(s,id);if(task?.status==='failed')Object.assign(task,{status:'draft',quote:null,receipt:null,reference:null,errors:{}});return s;}
export function skip(state,id){const s=copy(state),t=findTask(s,id);if(t&&['draft','review'].includes(t.status)){t.status='skipped';t.quote=null;}return s;}
export function restore(raw,{ledger=false}={}){try{const s=JSON.parse(raw);if(s.version!==3||!Array.isArray(s.chats)||!current(s)||!Number.isInteger(s.balance))return fresh();s.transactions=s.transactions.map(t=>({...t,status:t.status||'paid',debited:t.debited??t.total}));if(!ledger&&s.balance!==RULES.opening+s.transactions.reduce((n,t)=>n+(t.status==='paid'?(t.direction==='in'?t.total:-t.total):0),0))return fresh();for(const c of s.chats)for(const t of c.tasks){if(t.status==='processing')t.status='uncertain';if(t.status==='paid'&&t.successDismissed===undefined)t.successDismissed=true;}for(const t of s.transactions)if(t.status==='processing')t.status='uncertain';for(const c of s.chats)for(const t of c.tasks)if(t.status==='uncertain'&&t.reference&&!s.transactions.some(r=>r.reference===t.reference)){const record={id:t.id,reference:t.reference,kind:t.kind,name:TITLES[t.kind],provider:t.provider,recipient:t.kind==='electricity'?t.meter:t.phone,total:t.quote?.total||Math.round(Number(t.amount)*100),fee:t.quote?.fee||0,at:t.at,status:'uncertain',debited:0};s.transactions.push(record);t.receipt=record;}return s;}catch{return fresh();}}

export function startQueuedPurchase(state,id,replaceActive=false){
  const chat=current(state);
  const item=chat.tasks.find(task=>task.id===id&&task.awaitingStart&&task.status==='draft');
  const active=activeTask(state);
  if(!item||active&&(!replaceActive||active.batchId!==item.batchId||active.status!=='draft'))return state;
  const s=copy(state),task=findTask(s,id);
  if(active)findTask(s,active.id).awaitingStart=true;
  task.awaitingStart=false;
  if(!task.forWho){
    message(s,'assistant','text','Who is the '+TITLES[task.kind].toLowerCase()+' for?',{taskId:id});
  }else if(!task.phone){
    message(s,'assistant','text','What name are they saved under, or what mobile number should I use?',{taskId:id});
  }else addTaskMessage(s,task);
  return s;
}
export function chooseRecipient(state,id,who){if(!['me','other'].includes(who)||!['draft','review'].includes(findTask(state,id)?.status))return state;const s=updateTask(state,id,{forWho:who}),c=s.chats.find(c=>c.tasks.some(t=>t.id===id));if(!c.messages.some(m=>m.kind==='purchase'&&m.taskId===id)){const question=c.messages.find(m=>m.role==='assistant'&&m.taskId===id);if(question){question.kind='purchase';question.text='';}else{const selected=s.current;s.current=c.id;addTaskMessage(s,findTask(s,id));s.current=selected;}}return s;}



export function cancel(state,id){const s=copy(state),t=findTask(s,id);if(t&&['draft','review'].includes(t.status)){Object.assign(t,{status:'cancelled',quote:null,dismissed:true});if(current(s).tasks.some(task=>task.id===id))message(s,'assistant','payment-cancelled','Payment cancelled. Your wallet was not charged.');}return s;}
export function acknowledgeSuccess(state,id){const s=copy(state),t=findTask(s,id);if(t?.status!=='paid')return s;t.dismissed=true;if(t.successDismissed)return s;t.successDismissed=true;const c=s.chats.find(c=>c.tasks.some(task=>task.id===id)),next=c.tasks.find(task=>!task.awaitingStart&&['draft','review'].includes(task.status));if(next){const selected=s.current;s.current=c.id;message(s,'assistant','text',`Next: ${TITLES[next.kind]}. Check its details and approve it when you’re ready.`);addTaskMessage(s,next);s.current=selected;}return s;}
export function accountLookup(bank,account){if(LIVE.accountLookup)return LIVE.accountLookup(bank,account);if(!/^\d{10}$/.test(String(account||'')))return {status:'invalid',name:'',error:(LIVE.on?'Use a 10-digit account number.':'Use a 10-digit account number for this demo.')};if(!BANKS.includes(bank))return {status:'unverified',name:'',error:'Choose a bank institution.'};if(account==='2345678901')return {status:'verified',name:'Ada Okafor (demo)',error:''};if(account!=='1234567890')return {status:'not-found',name:'',error:'No demo account matched. Use test account 1234567890.'};return {status:'verified',name:'Tunde Adeyemi (demo)',error:''};}
export function verifyAccount(state,id){const s=copy(state),t=findTask(s,id);if(!t||t.kind!=='send'||!['draft','review'].includes(t.status))return s;const result=accountLookup(t.bank,t.accountNumber);t.errors={};t.accountStatus=result.status;t.accountName=result.name;t.accountError=result.error;if(!BANKS.includes(t.bank))t.errors.bank=result.error;if(result.status==='verified'){t.status='draft';t.quote=null;}return s;}


export const PHONE_PATTERN=/^(?:\+?234|0)[789][01]\d{8}$/;
export function verifyPhone(state,id){const s=copy(state),t=findTask(s,id);if(!t||!['draft','review'].includes(t.status))return s;const p=String(t.phone||'').trim();t.phoneStatus='unverified';t.phoneName='';t.phoneError='';if(!PHONE_PATTERN.test(p)){t.phoneStatus='invalid';t.phoneError='Enter a Nigerian mobile number, for example 08030000204.';return s;}const network=/^(?:\+?234|0)(802|808|708|812|701|902|907|901|912)/.test(p)?'Airtel':/^(?:\+?234|0)(803|806|703|706|704|810|813|814|816|903|906|913|916)/.test(p)?'MTN':/^(?:\+?234|0)(805|807|705|815|811|905|915)/.test(p)?'Glo':/^(?:\+?234|0)(809|818|817|909|908)/.test(p)?'9mobile':'Nigerian';t.phoneStatus='verified';t.phoneName=p===RULES.phone?(LIVE.on?'Your number · ':'Your demo number · ')+network+' Nigeria':network+' Nigeria number · verified';return s;}

export function verifyMeter(state,id){const s=copy(state),t=findTask(s,id);if(!t||t.kind!=='electricity'||!['draft','review'].includes(t.status))return s;const result=electricityLookup(t.provider,t.electricityType,String(t.meter||'').trim());t.meterStatus=result.pending?'checking':result.error?'invalid':'verified';t.meterName=result.name||'';t.meterError=result.error||'';return s;}

export function markSuccessSeen(state,id){const t=findTask(state,id);if(t?.status!=='paid'||!t.successDismissed||t.successCelebrated)return state;const s=copy(state);findTask(s,id).successCelebrated=true;return s;}

export function repeatPurchase(state,id){const original=findTask(state,id);if(!original||!['paid','failed','skipped','cancelled'].includes(original.status))return state;const s=copy(state),owner=s.chats.find(c=>c.tasks.some(t=>t.id===id));s.current=owner.id;const fields=Object.fromEntries(['amount','forWho','phone','provider','meter','bundle','bank','accountNumber','electricityType'].map(key=>[key,original[key]||'']));const t=draft(s,original.kind,fields);message(s,'user','text',repeatLabel(original)+': '+TITLES[t.kind]);addTaskMessage(s,t);return s;}

export const repeatLabel=t=>t.status==='paid'?(t.kind==='send'?'Send again':t.kind==='electricity'?'Pay again':'Buy again'):'Try again';

// The server ledger is the record in Integration Dev. A payment keeps its chat card and takes
// the reference, status and balance the server returned.
export function applyLive(state,id,tx,balance){
  const s=copy(state),task=findTask(s,id);
  if(!task||!tx?.reference)return s;
  const index=s.transactions.findIndex(t=>t.reference===task.reference||t.reference===tx.reference);
  const {token,...rest}=tx;
  const record={...(index>=0?s.transactions[index]:{}),...rest,id:task.id,...(token?{sampleToken:token}:{})};
  if(record.bundleName&&task.quote?.terms)record.bundleTerms=task.quote.terms;
  if(index>=0)s.transactions[index]=record;else s.transactions.push(record);
  Object.assign(task,{reference:tx.reference,receipt:record,status:tx.status});
  if(tx.status==="paid")task.successDismissed=false;
  if(Number.isInteger(balance))s.balance=balance;
  return s;
}
export function syncLedger(state,summary){
  const s=copy(state),known=new Map(s.transactions.map(t=>[t.reference,t]));
  s.balance=summary.balance;
  s.transactions=[...summary.transactions].reverse().map(({token,...tx})=>({...known.get(tx.reference),...tx,...(token?{sampleToken:token}:{})}));
  for(const chat of s.chats)for(const task of chat.tasks){
    const record=s.transactions.find(t=>t.reference===task.reference);
    if(!record)continue;
    task.receipt=record;
    if(["processing","uncertain"].includes(task.status)&&record.status!==task.status){task.status=record.status;if(record.status==="paid")task.successDismissed=false;}
  }
  return s;
}
