// Independent prototype. No network payments, account data or biometric access.
export const REQUEST = 'Buy airtime for 100 naira and both the cheapest voice and data bundles';
export const START_BALANCE = 7391068; // Minor units preserve the source's .68 display.
export const PRODUCTS = Object.freeze([
  Object.freeze({id:'airtime', name:'Airtime', detail:'For my number', price:10000, kind:'airtime', terms:'₦100 added to your airtime balance.'}),
  Object.freeze({id:'voice', name:'30 minutes', detail:'Night voice bundle', price:30000, kind:'voice', terms:'Use from 11 PM to 7 AM. MTN to MTN calls only.'}),
  Object.freeze({id:'data', name:'100 MB', detail:'Daily data bundle', price:25000, kind:'data', terms:'Valid for 24 hours.'})
]);
export function freshPlan() {
  return {version:1, request:REQUEST, balance:START_BALANCE, current:0, started:false, finished:false,
    items:PRODUCTS.map(p=>({id:p.id,status:'queued',quoted:false,receipt:null})), notices:[], sequence:0};
}
function active(s){ return s.items[s.current]; }
function requireState(s,allowed){ const i=active(s); if(!i || !allowed.includes(i.status)) throw new Error('That action is unavailable in this state.'); return i; }
function notice(s,text){s.sequence++;s.notices.unshift({id:s.sequence,text});}
function next(s){
  const index=s.items.findIndex(i=>i.status==='queued');
  if(index===-1){s.finished=true;notice(s,'Your payment plan is complete.');}
  else {s.current=index;s.items[index].status='quoting';}
}
function settle(s,item){
  if(item.receipt) throw new Error('This purchase already has a receipt.');
  const p=PRODUCTS.find(p=>p.id===item.id);
  if(s.balance<p.price) throw new Error('Insufficient demo balance.');
  s.balance-=p.price; s.sequence++;
  item.status='paid';item.receipt={id:`DEMO-${String(s.sequence).padStart(4,'0')}`,amount:p.price,fee:0,product:p.id,sequence:s.sequence};
  notice(s,`${p.name} purchase completed in this demo.`);next(s);
}
export function transition(state,action){
  const s=JSON.parse(JSON.stringify(state));
  switch(action.type){
    case 'START':
      if(s.started) throw new Error('The plan has already started.');
      s.started=true;s.current=0;s.items[0].status='quoting';break;
    case 'QUOTE_READY': {
      const i=requireState(s,['quoting']);i.quoted=true;i.status='ready';break;
    }
    case 'APPROVE':requireState(s,['ready']).status='authorizing';break;
    case 'CANCEL_APPROVAL':requireState(s,['authorizing']).status='ready';break;
    case 'AUTHORIZE':requireState(s,['authorizing']).status='processing';break;
    case 'COMPLETE':settle(s,requireState(s,['processing']));break;
    case 'SKIP': {
      const i=requireState(s,['ready']);i.status='skipped';notice(s,`${PRODUCTS[s.current].name} skipped. No demo debit.`);next(s);break;
    }
    case 'INTERRUPT':requireState(s,['processing']).status='unknown';notice(s,'Purchase status needs checking. Do not repeat the payment.');break;
    case 'CHECK_PENDING':requireState(s,['unknown']);break;
    case 'RECONCILE_PAID':settle(s,requireState(s,['unknown']));break;
    default:throw new Error('Unknown prototype action.');
  }
  return s;
}
export function restorePlan(raw){
  try {
    const s=JSON.parse(raw);
    if(s.version!==1 || s.items?.length!==3 || typeof s.started!=='boolean' || !Number.isInteger(s.current) || s.current<0 || s.current>2) return freshPlan();
    const allowed=['queued','quoting','ready','authorizing','processing','unknown','paid','skipped'];
    if(s.items.some((i,n)=>i.id!==PRODUCTS[n].id || !allowed.includes(i.status)))return freshPlan();
    const spent=s.items.reduce((total,i,n)=>total+(i.status==='paid'?PRODUCTS[n].price:0),0);
    if(s.balance!==START_BALANCE-spent)return freshPlan();
    // Reload never repeats authorization or assumes a pending purchase failed.
    for(const i of s.items){if(i.status==='processing')i.status='unknown';if(i.status==='authorizing')i.status='ready';}
    return s;
  }catch{return freshPlan();}
}
export function totals(s){return {
  spent:START_BALANCE-s.balance,
  paid:s.items.filter(i=>i.status==='paid').length,
  skipped:s.items.filter(i=>i.status==='skipped').length,
  knownTotal:s.items.reduce((n,i,index)=>n+(i.quoted?PRODUCTS[index].price:0),0)
};}
export function money(minor){return new Intl.NumberFormat('en-NG',{minimumFractionDigits:minor%100?2:0,maximumFractionDigits:2}).format(minor/100);}
