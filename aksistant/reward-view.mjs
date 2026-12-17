import {confetti} from './celebration-view.mjs';
import {icon3d} from './icon3d.mjs?v=3d7';
import {REWARD_KEEP_DAYS,rewardDay,rewardDayList,rewardReturnInfo,rewardStreak,rewardWeek,waitingDays} from './reward-model.mjs';

const plural=(n,word)=>n+' '+word+(n===1?'':'s');
const DAY_WORDS={claimed:'claimed',waiting:'ready to claim',missed:'missed',today:'not unlocked yet',upcoming:'coming up',none:'before you joined'};
// Small versions of the 3D coin and gift, drawn for a 36px day.
const coin='<svg viewBox="0 0 36 36"><circle cx="19" cy="20" r="15" fill="#b45309"/><circle cx="18" cy="18" r="15" fill="url(#k3-gold)"/><circle cx="18" cy="18" r="11.4" fill="none" stroke="#fff7d6" stroke-width="1.3" opacity=".85"/><path d="M12.6 18.4l3.7 3.7 7.2-7.8" fill="none" stroke="#78350f" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const dayArt=(item,Icon)=>item.status==='claimed'?coin:item.status==='waiting'||item.status==='today'?Icon('Gift'):item.status==='missed'?Icon('X'):'<b>'+Number(item.day.slice(8))+'</b>';

function weekView(days,since,today,fresh,Icon){
 const week=rewardWeek(days,today,since),streak=rewardStreak(days,today);
 const count=status=>week.filter(item=>item.status===status).length;
 const summary=[['claimed','claimed'],['waiting','to claim'],['missed','missed']].filter(([status])=>count(status)).map(([status,word])=>'<span data-status="'+status+'">'+count(status)+' '+word+'</span>').join('');
 const cells=week.map(item=>{
  const date=new Date(item.day+'T12:00:00Z'),label=date.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
  return '<li data-status="'+item.status+'"'+(item.today?' aria-current="date"':'')+(fresh.includes(item.day)?' class="is-new" style="--i:'+fresh.indexOf(item.day)+'"':'')+' aria-label="'+label+', '+DAY_WORDS[item.status]+'">'+
   '<span class="reward-day-name" aria-hidden="true">'+date.toLocaleDateString('en-GB',{weekday:'short',timeZone:'UTC'})+'</span><span class="reward-day-art" aria-hidden="true">'+dayArt(item,Icon)+'</span></li>';}).join('');
 return '<section class="reward-week" aria-labelledby="reward-week-title"><header><h3 id="reward-week-title">This week</h3>'+(streak>1?'<span class="reward-streak">'+streak+' days in a row</span>':'')+'</header>'+
  '<ol>'+cells+'</ol>'+(summary?'<p class="reward-week-summary">'+summary+'</p>':'')+'</section>';
}
export function nextCreditText(wallet,reminders,at=new Date()){
 const info=rewardReturnInfo(wallet,reminders,at),hours=Number(info.hours),minutes=Number(info.minutes);
 return hours?hours+'h '+minutes+'m':minutes?minutes+'m':'less than a minute';
}
// One sheet for every state: credits to claim, just claimed, done for today, and today still locked. It updates in place.
export function rewardSheet({wallet,reminders,days,since,balance,claimed=null,busy=false,error='',reminderError=''},{Icon,Button},at=new Date()){
 const today=rewardDay(at),waiting=waitingDays(days,today),info=rewardReturnInfo(wallet,reminders,at),done=days.some(item=>item.day===today&&item.claimed);
 const total=balance===null?'':'You have '+plural(balance,'credit')+'.';
 const hero=waiting.length?{art:'gift',title:plural(waiting.length,'credit')+' to claim',text:'From '+rewardDayList(waiting,today)+'.'}:
  claimed?.length?{art:'coins',title:'+'+plural(claimed.length,'credit'),text:total}:
  done?{art:'coins',title:'Claimed for today',text:total}:
  {art:'gift',title:'Unlock today’s credit',text:'Keep tapping your name on Home until the ring is full.'};
 const note=waiting.length?'<p class="reward-note">'+Icon('Clock')+'<span>Credits you unlock wait here for '+REWARD_KEEP_DAYS+' days.</span></p>':
  done?'<p class="reward-note">'+Icon(info.reminderSet?'Bell':'Clock')+'<span>Next credit in <strong data-reward-next>'+nextCreditText(wallet,reminders,at)+'</strong>'+(info.reminderSet?'. We’ll remind you in Notifications.':'')+'</span></p>':'';
 const problem=error||(reminderError?'We couldn’t save your reminder. Try again.':'');
 return {title:'Daily credits',
  body:'<div class="reward-sheet"><div class="reward-hero'+(claimed?.length&&!waiting.length?' is-claimed':'')+'" role="status">'+(claimed?.length&&!waiting.length?confetti():'')+icon3d(hero.art,{size:'md'})+'<h3>'+hero.title+'</h3>'+(hero.text?'<p>'+hero.text+'</p>':'')+'</div>'+
   weekView(days,since,today,claimed||[],Icon)+note+'<p class="field-error" data-reward-error role="alert">'+problem+'</p></div>',
  actions:waiting.length?Button(busy?'Claiming…':'Claim '+(waiting.length===1?'credit':plural(waiting.length,'credit')),'reward-receive','primary','',busy):
   done?(info.reminderSet?'':Button('Remind me','reward-remind','quiet','Bell'))+Button('Done','close','primary'):
   Button('Start tapping','reward-return-start','primary')};
}
