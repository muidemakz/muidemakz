import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {regionsByState} from './delivery-regions.mjs';
import {phoneOf} from './waitlist.mjs';

// "Tell me when you are": a visitor asked to hear when products can be delivered to a place. Admin reads counts() to see where to find vendors first.
// One row per person and place. Asking again for the same place changes nothing, and the answer is the same either way.
const clean=(value,max)=>String(value??'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,max);
const goodEmail=/^[a-z0-9._%+'-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$/;
const KINDS=['ask','vendor'];

export function createAreaRequests(file,{clock=Date.now,categories=[]}={}){
 const db=file instanceof DatabaseSync?file:new DatabaseSync(file);
 db.exec(`CREATE TABLE IF NOT EXISTS area_requests (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, state TEXT NOT NULL, region TEXT NOT NULL DEFAULT '',
   category TEXT NOT NULL DEFAULT '', contact_kind TEXT NOT NULL, contact_hash TEXT NOT NULL, contact TEXT NOT NULL, source TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL,
   UNIQUE(kind,state,region,category,contact_hash));`);
 const hash=text=>createHash('sha256').update(text).digest('hex').slice(0,24);
 // kind 'ask': the visitor wants to hear. contact is a phone number or an email. Returns {ok:true} or {error}.
 function add(input={}){
  const kind=KINDS.includes(input.kind)?input.kind:'ask',state=Object.keys(regionsByState).find(name=>name===clean(input.state,40));
  if(!state)return {error:'Choose a state.'};
  const region=regionsByState[state].includes(clean(input.region,80))?clean(input.region,80):'',category=categories.includes(clean(input.category,40))?clean(input.category,40):'';
  const raw=clean(input.contact,254),phone=phoneOf(raw),email=raw.toLowerCase();
  const contact=phone||(goodEmail.test(email)?email:'');
  if(!contact)return {error:'Enter a phone number like 0803 000 0000, or an email like name@example.com.'};
  const source=clean(input.source,24).toLowerCase().replace(/[^a-z0-9_-]/g,'');
  db.prepare('INSERT OR IGNORE INTO area_requests (kind,state,region,category,contact_kind,contact_hash,contact,source,created) VALUES (?,?,?,?,?,?,?,?,?)')
   .run(kind,state,region,category,phone?'phone':'email',hash(contact),contact,source,clock());
  return {ok:true};
 }
 // People waiting by state, most first, for Admin.
 const counts=()=>db.prepare("SELECT state,COUNT(DISTINCT contact_hash) AS waiting FROM area_requests WHERE kind='ask' GROUP BY state ORDER BY waiting DESC,state").all().map(row=>({...row}));
 const total=()=>db.prepare('SELECT COUNT(*) AS n FROM area_requests').get().n;
 // A person asks to be removed: every request with that phone or email goes.
 const forget=raw=>{const text=clean(raw,254),contact=phoneOf(text)||text.toLowerCase();return db.prepare('DELETE FROM area_requests WHERE contact_hash=?').run(hash(contact)).changes;};
 return {add,counts,total,forget};
}
