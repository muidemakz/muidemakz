import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';

// The early access waitlist: people who left their name, phone and email on the website and said what they want to do.
// The website posts to /api/waitlist (see server.mjs); Aksistant Admin reads list(), counts() and csv() and can change a status or remove someone.
// A person is one row. Joining again with the same phone or email adds what they ticked to the same row instead of making a second one.
export const INTERESTS={sell:'Sell without buying stock',supply:'Supply products',shop:'Buy things',wallet:'Send money and pay bills'};
export const STATUSES={new:'New',contacted:'Contacted',invited:'Invited',joined:'Joined'};
const STATES=['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara'];
const clean=(value,max)=>String(value??'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,max);
const goodEmail=/^[a-z0-9._%+'-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$/;
// Nigerian mobile numbers, written 0803…, 234803… or +234803…, become 0803…; anything else is ''.
export const phoneOf=value=>{const digits=String(value||'').replace(/[^\d]/g,'').replace(/^234/,'0');return /^0[789][01]\d{8}$/.test(digits)?digits:'';};
const idOf=text=>createHash('sha256').update(text).digest('hex').slice(0,24);
// Only these words are kept from a link like ?s=instagram, so a pasted link can't fill the list with anything else.
const sourceOf=value=>clean(value,24).toLowerCase().replace(/[^a-z0-9_-]/g,'');

export function createWaitlist(file,{clock=Date.now}={}){
 const db=file instanceof DatabaseSync?file:new DatabaseSync(file);
 db.exec(`CREATE TABLE IF NOT EXISTS waitlist_people (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, interests TEXT NOT NULL,
   state TEXT NOT NULL DEFAULT '', source TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'new', note TEXT NOT NULL DEFAULT '', consent_at INTEGER NOT NULL,
   created INTEGER NOT NULL, updated INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS waitlist_phone ON waitlist_people (phone);
  CREATE INDEX IF NOT EXISTS waitlist_email ON waitlist_people (email);`);
 const row=r=>r&&{id:r.id,name:r.name,email:r.email,phone:r.phone,interests:JSON.parse(r.interests),state:r.state,source:r.source,status:r.status,note:r.note,consentAt:r.consent_at,created:r.created,updated:r.updated};
 const all=()=>db.prepare('SELECT * FROM waitlist_people ORDER BY created DESC').all().map(row);

 // One sign-up from the website. Returns {ok:true} the same way for a new person and for someone already on the list,
 // so nobody can use the form to find out who has joined. Returns {error} for a form that can't be saved.
 function join(input={},{at=clock()}={}){
  const name=clean(input.name,60),email=clean(input.email,254).toLowerCase(),phone=phoneOf(input.phone);
  if(!/^[\p{L}][\p{L} .'-]{1,59}$/u.test(name))return {error:'Enter your name.'};
  if(!goodEmail.test(email))return {error:'Enter an email address like name@example.com.'};
  if(!phone)return {error:'Enter an 11 digit phone number, like 0803 000 0000.'};
  if(input.consent!==true)return {error:'Tick the box so we can contact you.'};
  const interests=[...new Set((Array.isArray(input.interests)?input.interests:[]).filter(key=>Object.hasOwn(INTERESTS,key)))];
  if(!interests.length)return {error:'Pick at least one thing you want to do.'};
  const state=STATES.find(s=>s.toLowerCase()===clean(input.state,30).toLowerCase())||'',source=sourceOf(input.source),now=at;
  const was=db.prepare('SELECT * FROM waitlist_people WHERE phone=? OR email=? ORDER BY created LIMIT 1').get(phone,email);
  if(was){
   const kept=JSON.parse(was.interests);
   db.prepare('UPDATE waitlist_people SET interests=?, state=?, updated=? WHERE id=?').run(JSON.stringify([...new Set([...kept,...interests])]),was.state||state,now,was.id);
   return {ok:true};
  }
  db.prepare('INSERT INTO waitlist_people (id,name,email,phone,interests,state,source,consent_at,created,updated) VALUES (?,?,?,?,?,?,?,?,?,?)')
   .run(idOf(phone),name,email,phone,JSON.stringify(interests),state,source,now,now,now);
  return {ok:true};
 }

 // The list for Admin. role: one interest key; status: one status key; q: name, email or phone; page and size as in paged().
 function counts(){
  const list=all(),week=clock()-7*86400000;
  return {all:list.length,week:list.filter(p=>p.created>=week).length,
   byInterest:Object.fromEntries(Object.keys(INTERESTS).map(key=>[key,list.filter(p=>p.interests.includes(key)).length])),
   byStatus:Object.fromEntries(Object.keys(STATUSES).map(key=>[key,list.filter(p=>p.status===key).length])),
   bySource:Object.entries(list.reduce((sum,p)=>({...sum,[p.source||'direct']:(sum[p.source||'direct']||0)+1}),{})).sort((a,b)=>b[1]-a[1]).map(([source,count])=>({source,count})),
   byState:Object.entries(list.reduce((sum,p)=>p.state?{...sum,[p.state]:(sum[p.state]||0)+1}:sum,{})).sort((a,b)=>b[1]-a[1]).map(([state,count])=>({state,count}))};
 }
 function find({role='',status='',source='',q=''}={}){
  const text=String(q).trim().toLowerCase(),digits=text.replace(/\D/g,'');
  return all().filter(p=>(!role||p.interests.includes(role))&&(!status||p.status===status)&&(!source||(p.source||'direct')===source)
   &&(!text||p.name.toLowerCase().includes(text)||p.email.includes(text)||(digits.length>=4&&p.phone.includes(digits))));
 }
 const get=id=>row(db.prepare('SELECT * FROM waitlist_people WHERE id=?').get(String(id)))||null;
 function setStatus(id,status,note){
  if(!Object.hasOwn(STATUSES,status)||!get(id))return false;
  db.prepare('UPDATE waitlist_people SET status=?, note=COALESCE(?,note), updated=? WHERE id=?').run(status,note==null?null:clean(note,300),clock(),String(id));return true;
 }
 // Takes someone off the list for good, for example when they ask to be deleted. Their details are gone; the audit log keeps only that it happened.
 const remove=id=>db.prepare('DELETE FROM waitlist_people WHERE id=?').run(String(id)).changes>0;
 // One spreadsheet cell. A cell that starts with = + - or @ could run as a formula in Excel, so it gets a quote in front.
 const cell=value=>'"'+String(value).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
 function csv(){
  const when=at=>new Date(at+3600000).toISOString().slice(0,16).replace('T',' ');
  return ['Name,Phone,Email,Wants to,State,Where they came from,Status,Joined (Lagos time),Note',...all().map(p=>[p.name,p.phone,p.email,p.interests.map(k=>INTERESTS[k]).join('; '),p.state,p.source||'direct',STATUSES[p.status],when(p.created),p.note].map(cell).join(','))].join('\r\n')+'\r\n';
 }
 return {join,counts,find,get,setStatus,remove,csv,count:()=>db.prepare('SELECT COUNT(*) AS n FROM waitlist_people').get().n,newCount:()=>db.prepare("SELECT COUNT(*) AS n FROM waitlist_people WHERE status='new'").get().n};
}

// Sample people for the local sandbox, so Admin has something to show. Obviously made up; the live Dev list starts empty.
export function fillDemoWaitlist(list,clock=Date.now){
 const day=86400000,base=clock();
 const people=[['Adaeze Example','0800 000 0001','adaeze@example.com',['sell','shop'],'Lagos','instagram',1],['Tunde Example','0800 000 0002','tunde@example.com',['supply'],'Oyo','whatsapp',2],
  ['Ngozi Example','0800 000 0003','ngozi@example.com',['sell'],'Anambra','tiktok',3],['Musa Example','0800 000 0004','musa@example.com',['wallet','shop'],'Kano','',5],
  ['Funke Example','0800 000 0005','funke@example.com',['sell','supply'],'Lagos','instagram',6],['Chidi Example','0800 000 0006','chidi@example.com',['shop'],'FCT','whatsapp',9]];
 for(const [name,phone,email,interests,state,source,ago] of people.reverse())list.join({name,phone,email,interests,state,source,consent:true},{at:base-ago*day});
 list.setStatus(idOf('08000000006'),'contacted');list.setStatus(idOf('08000000005'),'invited');
 return list;
}
export const demoWaitlist=(clock=Date.now)=>fillDemoWaitlist(createWaitlist(new DatabaseSync(':memory:'),{clock}),clock);
