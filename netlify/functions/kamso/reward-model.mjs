// Prototype rewards only. One explicit, idempotent credit per Lagos calendar day.
export const REWARD_TAPS=50;
export const REWARD_DURATION=10000;
export const REWARD_PAUSE=500;
export function rewardDay(at=new Date()){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(at));return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');}
export function rewardStatus(state,at=new Date()){const day=rewardDay(at),p=state.rewards?.[day]||{},claimed=!!p.claimed||state.transactions.some(t=>t.reference==='DEMO-REWARD-'+day&&t.status==='paid'),unlocked=!!p.unlocked,expired=!unlocked&&new Date(at).getTime()-Number(p.lastTapAt||0)>=REWARD_PAUSE,taps=unlocked?REWARD_TAPS:expired?0:Math.min(REWARD_TAPS,(Number(p.elapsed)||0)/REWARD_DURATION*REWARD_TAPS);return {day,taps,unlocked,claimed};}
export function tapReward(state,at=new Date()){const status=rewardStatus(state,at);if(status.claimed||status.unlocked)return state;const next=JSON.parse(JSON.stringify(state)),time=new Date(at).getTime(),old=state.rewards?.[status.day],continuing=old&&time-old.lastTapAt<REWARD_PAUSE&&time>=old.lastTapAt,startedAt=continuing?old.startedAt:time,elapsed=Math.max(0,time-startedAt);next.rewards??={};next.rewards[status.day]={startedAt,lastTapAt:time,elapsed,unlocked:elapsed>=REWARD_DURATION};return next;}

export function claimReward(state,expectedDay,at=new Date()){const status=rewardStatus(state,at);if(status.day!==expectedDay||!status.unlocked||status.claimed)return state;const next=JSON.parse(JSON.stringify(state));next.rewards[status.day].claimed=true;return next;}

export const REMINDER_STORE='kamso-reward-reminders-v1';
export const emptyReminders=()=>({requests:[],notifications:[]});
export function nextRewardAt(at=new Date()){return rewardDay(at)+'T23:00:00.000Z';}
export function restoreReminders(raw){try{const parsed=JSON.parse(raw);if(!Array.isArray(parsed?.requests)||!Array.isArray(parsed?.notifications))return emptyReminders();return {requests:parsed.requests.filter(r=>r&&typeof r.id==='string'&&Number.isFinite(Date.parse(r.availableAt))).slice(-50).map(r=>({...r,delivered:!!r.delivered})),notifications:parsed.notifications.filter(n=>n&&typeof n.id==='string'&&Number.isFinite(Date.parse(n.at))).slice(-50).map(n=>({...n,read:!!n.read}))};}catch{return emptyReminders();}}
export function scheduleReminder(reminders,at=new Date()){const availableAt=nextRewardAt(at);if(reminders.requests.some(r=>r.availableAt===availableAt))return reminders;const next=JSON.parse(JSON.stringify(reminders));next.requests.push({id:'reward-reminder-'+rewardDay(at),availableAt,requestedAt:new Date(at).toISOString(),delivered:false});return next;}
export function rewardReturnInfo(wallet,reminders,at=new Date()){const claimed=rewardStatus(wallet,at).claimed,availableAt=nextRewardAt(at),seconds=claimed?Math.max(0,Math.ceil((Date.parse(availableAt)-new Date(at).getTime())/1000)):0;return {ready:!claimed,availableAt,seconds,hours:String(Math.floor(seconds/3600)).padStart(2,'0'),minutes:String(Math.floor(seconds%3600/60)).padStart(2,'0'),secondsPart:String(seconds%60).padStart(2,'0'),reminderSet:reminders.requests.some(r=>r.availableAt===availableAt&&!r.delivered)};}
export function deliverReminders(reminders,wallet,at=new Date()){const due=reminders.requests.filter(r=>!r.delivered&&Date.parse(r.availableAt)<=new Date(at).getTime());if(!due.length)return reminders;const next=JSON.parse(JSON.stringify(reminders));for(const request of next.requests){if(!due.some(r=>r.id===request.id))continue;request.delivered=true;if(!rewardStatus(wallet,at).claimed&&!next.notifications.some(n=>n.id===request.id))next.notifications.push({id:request.id,at:new Date(at).toISOString(),read:false,title:'Your daily reward is ready',text:'Come back and unlock your daily credit.'});}return next;}

// The week of daily credits. A day is unlocked (tapped) and then claimed. Unlocked credits wait a week to be claimed.
export const REWARD_KEEP_DAYS=7;
export const shiftDay=(day,by)=>new Date(Date.parse(day+'T12:00:00Z')+by*86400000).toISOString().slice(0,10);
export const isRewardDay=day=>/^\d{4}-\d{2}-\d{2}$/.test(day||'')&&Number.isFinite(Date.parse(day+'T12:00:00Z'));
// Days unlocked but not claimed, oldest first. Records look like {day,claimed}.
export const waitingDays=(records,today)=>records.filter(r=>!r.claimed&&r.day<=today&&r.day>=shiftDay(today,-REWARD_KEEP_DAYS)).map(r=>r.day).sort();
// Monday to Sunday. Days before the member's first day are 'none', never 'missed'.
export function rewardWeek(records,today,since=''){
 const known=new Map(records.map(r=>[r.day,r])),monday=shiftDay(today,-((new Date(today+'T12:00:00Z').getUTCDay()+6)%7));
 return Array.from({length:7},(_,i)=>{const day=shiftDay(monday,i),record=known.get(day);
  const status=record?.claimed?'claimed':record?'waiting':day===today?'today':day>today?'upcoming':!since||day<since?'none':'missed';
  return {day,status,today:day===today};});
}
// Days in a row the member unlocked their credit. Today only counts once it is unlocked, and never breaks the run early.
export function rewardStreak(records,today){
 const days=new Set(records.map(r=>r.day));let day=days.has(today)?today:shiftDay(today,-1),count=0;
 while(days.has(day)){count++;day=shiftDay(day,-1);}
 return count;
}
const weekday=day=>new Date(day+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long',timeZone:'UTC'});
export const rewardDayName=(day,today)=>day===today?'today':day===shiftDay(today,-1)?'yesterday':weekday(day);
export function rewardDayList(days,today){const names=days.map(day=>rewardDayName(day,today));return names.length<2?names.join(''):names.slice(0,-1).join(', ')+' and '+names.at(-1);}
// The server's record wins, so a claim made on another device shows here too.
export function syncReward(state,records,at=new Date()){
 const day=rewardDay(at),record=records.find(r=>r.day===day),mine=state.rewards?.[day]||{};
 if(!record||mine.unlocked&&!!mine.claimed===!!record.claimed)return state;
 const next=JSON.parse(JSON.stringify(state));next.rewards??={};next.rewards[day]={...mine,unlocked:true,claimed:!!record.claimed};return next;
}
