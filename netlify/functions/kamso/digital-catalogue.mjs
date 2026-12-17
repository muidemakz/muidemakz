import {createHash,randomUUID} from 'node:crypto';
import {categories,readShopPrice} from './shop-pricing.mjs';
import {digitalDeliveryUrl,validateDelivery,validateListing} from './vendor-model.mjs';
import {inspectDigitalFile} from './digital-listing-files.mjs';
import {regionsByState} from './delivery-regions.mjs';

export const maxCatalogueRequest=14*1024*1024;
const productPhoto=/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/;
const identifier=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

function normalizeDeliveryRates(groups) {
 if (!Array.isArray(groups)) throw RangeError('Choose delivery locations.');
   if (groups.length > 100) throw RangeError('Use at most 100 delivery rates.');
   const locations = new Set();
   return groups.map(group => {
    if (!group || Object.keys(validateDelivery({...group,coverage:''})).length || !Array.isArray(group.regions) ||
        group.regions.length > 50 || group.regions.some(region => typeof region !== 'string' || !region.trim() || region.length > 80)) {
      throw RangeError('Check your delivery locations and rates.');
    }
    const regions = group.regions.map(region => region.trim());
    for (const region of regions.length ? regions : ['']) {
      const key = JSON.stringify([group.deliveryState, region]);
      if (locations.has(key)) throw RangeError('Set only one rate per delivery location.');
      locations.add(key);
    }
    return {state:group.deliveryState,regions,feeKobo:Math.round(Number(group.delivery)*100)};
   });
}

// A product's own fee wins wherever it applies. The vendor's usual rates fill in the other places.
export function withOwnRates(own,usual){
 const statewide=new Set(own.filter(rate=>!rate.regions.length).map(rate=>rate.state));
 const covered=new Set(own.flatMap(rate=>rate.regions.map(region=>rate.state+'|'+region)));
 return [...own,...usual.filter(rate=>!statewide.has(rate.state)).map(rate=>({...rate,regions:rate.regions.filter(region=>!covered.has(rate.state+'|'+region)),whole:!rate.regions.length}))
  .filter(rate=>rate.whole||rate.regions.length).map(({whole,...rate})=>rate)];
}
// What staff look at before buyers can: the product itself. Price, stock, delivery and Smart Earn terms go live at once.
const REVIEWED=['title','category','categoryOther','kind','photo','licence','support','format','fileName','digitalUrl'];
const ORDER=['title','category','categoryOther','kind','price','supplyKobo','vendorId','vendorName','photo','licence','support','format','digitalUrl','fileName','stock','deliveryKobo','deliveryState','coverage','deliveryOverride','deliveryRates','smartEarn'];
const only=(details,keep)=>Object.fromEntries(Object.entries(details).filter(([key])=>keep(key)));
const ordered=details=>Object.fromEntries(Object.entries(details).sort(([a],[b])=>ORDER.indexOf(a)-ORDER.indexOf(b)));
const sha=(...parts)=>parts.reduce((hash,part)=>hash.update(part),createHash('sha256')).digest('hex');
const contentOf=(details,bytes)=>sha(JSON.stringify(REVIEWED.map(key=>details[key]??null)),bytes);
// review:true holds new listings, and changes to what buyers see, until staff approve them (listing_reviews).
export function digitalCatalogue(db,{review=false,clock=Date.now}={}){
 db.exec('CREATE TABLE IF NOT EXISTS vendor_delivery_rates (vendor TEXT PRIMARY KEY, rates TEXT NOT NULL)');
 // Names sellers typed for the Other category. The team reviews the common ones and adds them as categories.
 db.exec('CREATE TABLE IF NOT EXISTS category_suggestions (name_key TEXT NOT NULL, vendor TEXT NOT NULL, name TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (name_key, vendor))');
 const currentRates=db.prepare('SELECT rates FROM vendor_delivery_rates WHERE vendor=?');
 function saveDeliveryRates(vendor,groups){
  const rates=normalizeDeliveryRates(groups);
  db.prepare('INSERT INTO vendor_delivery_rates VALUES (?,?) ON CONFLICT(vendor) DO UPDATE SET rates=excluded.rates').run(vendor,JSON.stringify(rates));
 }
 db.exec(`CREATE TABLE IF NOT EXISTS catalogue_entries (
   id TEXT PRIMARY KEY, vendor TEXT NOT NULL, draft TEXT NOT NULL, latest TEXT NOT NULL, published INTEGER NOT NULL,
   UNIQUE(vendor,draft));
 CREATE TABLE IF NOT EXISTS catalogue_versions (
   id TEXT PRIMARY KEY, offer TEXT NOT NULL, digest TEXT NOT NULL, details TEXT NOT NULL, mime TEXT NOT NULL, file BLOB NOT NULL,
   UNIQUE(offer,digest));`);
 if(!db.prepare('PRAGMA table_info(catalogue_entries)').all().some(column=>column.name==='stock_remaining')){
  db.exec('ALTER TABLE catalogue_entries ADD COLUMN stock_remaining INTEGER');
 }
 function publicOffer(row){
  if(!row)return undefined;
  const {deliveryOverride,digitalUrl,...details}=JSON.parse(row.details);
  // A product's own delivery adds to the shop's rates. Its own rates come first, so they win where both cover the same place.
  const stored=details.kind==='physical'&&currentRates.get(details.vendorId);
  if(stored)details.deliveryRates=withOwnRates(deliveryOverride&&Array.isArray(details.deliveryRates)?details.deliveryRates:[],JSON.parse(stored.rates));
  return {id:row.offer,version:row.id,...details,...(Number.isInteger(row.stock_remaining)?{stock:row.stock_remaining}:{})};
 }
 db.exec(`CREATE TABLE IF NOT EXISTS listing_reviews (
   id INTEGER PRIMARY KEY AUTOINCREMENT, offer TEXT NOT NULL, vendor TEXT NOT NULL, version TEXT NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL,
   content TEXT NOT NULL, status TEXT NOT NULL, submitted INTEGER NOT NULL, decided INTEGER, staff TEXT, reason TEXT);
  CREATE INDEX IF NOT EXISTS listing_reviews_offer ON listing_reviews(offer,id);
  CREATE INDEX IF NOT EXISTS listing_reviews_version ON listing_reviews(version);`);
 // A version nobody approved can't be bought, even by someone who knows its id. Versions from before reviews have no row.
 const unapproved=db.prepare("SELECT 1 FROM listing_reviews WHERE version=? AND NOT EXISTS (SELECT 1 FROM listing_reviews WHERE version=? AND status='approved') LIMIT 1");
 const held=version=>Boolean(unapproved.get(version,version));
 const selectLatest='SELECT v.*, e.stock_remaining FROM catalogue_entries e JOIN catalogue_versions v ON v.id=e.latest';
 const byId=(id,version)=>{
  if(version)return held(version)?undefined:publicOffer(db.prepare('SELECT v.*, e.stock_remaining FROM catalogue_versions v JOIN catalogue_entries e ON e.id=v.offer WHERE v.offer=? AND v.id=?').get(id,version));
  return publicOffer(db.prepare(selectLatest+' WHERE e.id=? AND e.published=1').get(id));
 };
 const live=()=>db.prepare(selectLatest+' WHERE e.published=1 ORDER BY e.rowid DESC').all().map(publicOffer);
 const byVendor=vendor=>db.prepare(selectLatest+' WHERE e.vendor=? AND e.published=1 ORDER BY e.rowid DESC').all(vendor).map(publicOffer);

 const transaction=run=>{db.exec('BEGIN IMMEDIATE');try{const result=run();db.exec('COMMIT');return result;}catch(error){db.exec('ROLLBACK');throw error;}};
 const stopCampaigns=id=>db.prepare("UPDATE campaigns SET status='cancelled' WHERE product=? AND status IN ('active','paused') AND ends>?").run(id,Date.now());
 const entryFor=(vendor,draft)=>db.prepare('SELECT e.*, v.details, v.mime, v.file FROM catalogue_entries e JOIN catalogue_versions v ON v.id=e.latest WHERE e.vendor=? AND e.draft=?').get(vendor,draft);
 const waiting=offer=>db.prepare("SELECT * FROM listing_reviews WHERE offer=? AND status='pending'").get(offer);
 const lastDecision=offer=>db.prepare("SELECT * FROM listing_reviews WHERE offer=? AND status NOT IN ('pending','replaced','withdrawn') ORDER BY id DESC LIMIT 1").get(offer);
 const takenDown=offer=>db.prepare("SELECT status FROM listing_reviews WHERE offer=? AND status IN ('approved','removed') ORDER BY id DESC LIMIT 1").get(offer)?.status==='removed';
 function saveVersion(id,details,mime,bytes){
  const encoded=JSON.stringify(details),digest=sha(encoded,bytes);
  const same=db.prepare('SELECT id FROM catalogue_versions WHERE offer=? AND digest=?').get(id,digest)?.id;
  if(same)return same;
  const version=randomUUID();
  db.prepare('INSERT INTO catalogue_versions VALUES(?,?,?,?,?,?)').run(version,id,digest,encoded,mime,bytes);
  return version;
 }
 // Versions that never went live hold a copy of the file, so they go once nothing points at them.
 const dropVersion=(offer,version)=>db.prepare('DELETE FROM catalogue_versions WHERE offer=? AND id=? AND id NOT IN (SELECT latest FROM catalogue_entries)').run(offer,version);
 const stockAfter=(entry,details)=>(JSON.parse(entry.details).stock??null)===(details.stock??null)?entry.stock_remaining:details.stock??null;
 function goLive(entry,version,details){
  db.prepare('UPDATE catalogue_entries SET latest=?,published=1,stock_remaining=? WHERE id=?').run(version,stockAfter(entry,details),entry.id);
  if(entry.latest!==version)stopCampaigns(entry.id);
 }
 const closeWaiting=(offer,status)=>{const row=waiting(offer);if(!row)return;db.prepare('UPDATE listing_reviews SET status=?,decided=? WHERE id=?').run(status,clock(),row.id);dropVersion(offer,row.version);};
 // Runs inside a transaction. Sends what changed to staff, and puts the rest live at once.
 function submit(vendorId,draft,details,mime,bytes){
  const entry=entryFor(vendorId,draft),id=entry?.id||randomUUID(),content=contentOf(details,bytes);
  const approved=entry&&!held(entry.latest)&&!takenDown(id),now=entry&&JSON.parse(entry.details);
  if(approved&&contentOf(now,Buffer.from(entry.file))===content){
   closeWaiting(id,'withdrawn');
   const version=saveVersion(id,details,mime,bytes);
   goLive(entry,version,details);
   return {id,version,status:'live'};
  }
  const last=lastDecision(id);
  if(last?.status==='rejected'&&last.content===content)throw RangeError('Aksistant didn’t accept this listing. Change it before you send it again.');
  if(approved&&entry.published&&now.kind===details.kind){
   const terms=ordered({...only(details,key=>!REVIEWED.includes(key)),...only(now,key=>REVIEWED.includes(key))});
   goLive(entry,saveVersion(id,terms,entry.mime,Buffer.from(entry.file)),terms);
  }
  const queued=entry&&waiting(id),version=saveVersion(id,details,mime,bytes);
  if(!entry)db.prepare('INSERT INTO catalogue_entries (id,vendor,draft,latest,published,stock_remaining) VALUES(?,?,?,?,0,?)').run(id,vendorId,draft,version,details.stock??null);
  // Nothing live to keep: the entry follows what was sent, so its stock is right when it is approved.
  else if(!approved)db.prepare('UPDATE catalogue_entries SET latest=?,stock_remaining=? WHERE id=?').run(version,stockAfter(entry,details),id);
  // A new price on a listing that is still waiting keeps its place in the queue.
  if(queued&&queued.content===content)db.prepare('UPDATE listing_reviews SET version=? WHERE id=?').run(version,queued.id);
  else{
   if(queued)db.prepare("UPDATE listing_reviews SET status='replaced',decided=? WHERE id=?").run(clock(),queued.id);
   db.prepare("INSERT INTO listing_reviews (offer,vendor,version,kind,title,content,status,submitted) VALUES(?,?,?,?,?,?,'pending',?)").run(id,vendorId,version,approved?'update':'new',details.title,content,clock());
  }
  if(queued&&queued.version!==version)dropVersion(id,queued.version);
  return {id,version,status:'pending'};
 }
 // Staff decide what they saw: if the vendor sent something newer meanwhile, the version no longer matches.
 function decide({id,version,decision,staff,reason}){
  return transaction(()=>{
   const row=db.prepare("SELECT * FROM listing_reviews WHERE id=? AND status='pending'").get(id);
   if(!row||row.version!==version)throw RangeError('This listing changed or was already decided. Open it again.');
   const close=(status,kept=row.version)=>db.prepare('UPDATE listing_reviews SET status=?,decided=?,staff=?,reason=?,version=? WHERE id=?').run(status,clock(),staff,reason,kept,id);
   if(decision!=='approved'){
    if(!['changes','rejected'].includes(decision))throw RangeError('Choose a decision.');
    close(decision);
    return {offer:row.offer,vendor:row.vendor,status:decision};
   }
   const entry=db.prepare('SELECT e.*, v.details, v.mime, v.file FROM catalogue_entries e JOIN catalogue_versions v ON v.id=e.latest WHERE e.id=?').get(row.offer);
   const sent=db.prepare('SELECT * FROM catalogue_versions WHERE offer=? AND id=?').get(row.offer,row.version),details=JSON.parse(sent.details),now=JSON.parse(entry.details);
   const bare=value=>JSON.stringify(only(value,key=>key!=='photo'));
   if(entry.latest!==row.version&&entry.published&&bare(now)===bare(details)&&Buffer.from(entry.file).equals(Buffer.from(sent.file))){
    // Only the photo changed. Resellers accepted terms, not a photo, so it changes in place and nobody has to accept again.
    dropVersion(row.offer,row.version);
    db.prepare('UPDATE catalogue_versions SET details=?,digest=? WHERE id=?').run(sent.details,sent.digest,entry.latest);
    close('approved',entry.latest);
   }else{
    goLive(entry,row.version,details);
    close('approved');
   }
   return {offer:row.offer,vendor:row.vendor,status:'approved'};
  });
 }
 function takeDown(offer,staff,reason){
  return transaction(()=>{
   const entry=db.prepare('SELECT e.*, v.details, v.file FROM catalogue_entries e JOIN catalogue_versions v ON v.id=e.latest WHERE e.id=? AND e.published=1').get(offer);
   if(!entry)throw RangeError('This listing is not live any more.');
   closeWaiting(offer,'withdrawn');
   const details=JSON.parse(entry.details);
   db.prepare('UPDATE catalogue_entries SET published=0 WHERE id=?').run(offer);
   db.prepare("INSERT INTO listing_reviews (offer,vendor,version,kind,title,content,status,submitted,decided,staff,reason) VALUES(?,?,?,'update',?,?,'removed',?,?,?,?)").run(offer,entry.vendor,entry.latest,details.title,contentOf(details,Buffer.from(entry.file)),clock(),clock(),staff,reason);
   stopCampaigns(offer);
   return {offer,vendor:entry.vendor,status:'removed'};
  });
 }
 // The vendor's own view: is it live, and what did staff last say?
 const reviewStates=vendor=>db.prepare('SELECT id,draft,published FROM catalogue_entries WHERE vendor=?').all(vendor).map(row=>{
  const last=waiting(row.id)||lastDecision(row.id);
  return {id:row.id,draft:row.draft,published:Boolean(row.published),review:last?{status:last.status,reason:last.status==='approved'?'':last.reason||'',at:last.decided||last.submitted}:null};
 });
 // For Aksistant Admin: every listing's latest review, with what was sent and, for a change, what is live now.
 function reviews(){
  const rows=db.prepare("SELECT * FROM listing_reviews WHERE id IN (SELECT MAX(id) FROM listing_reviews WHERE status NOT IN ('replaced','withdrawn') GROUP BY offer)").all();
  return rows.map(row=>({...row,live:Boolean(db.prepare('SELECT published FROM catalogue_entries WHERE id=?').get(row.offer)?.published)}));
 }
 function reviewDetail(id){
  const row=db.prepare('SELECT * FROM listing_reviews WHERE id=?').get(id);if(!row)return null;
  const version=db.prepare('SELECT v.*, e.stock_remaining, e.published, e.latest FROM catalogue_versions v JOIN catalogue_entries e ON e.id=v.offer WHERE v.offer=? AND v.id=?').get(row.offer,row.version);
  const digitalUrl=version?JSON.parse(version.details).digitalUrl||'':'';
  return {...row,live:Boolean(version?.published),sent:version?{...publicOffer(version),digitalUrl,file:Boolean(version.mime)}:null,
   now:row.kind==='update'&&row.status==='pending'?publicOffer(db.prepare(selectLatest+' WHERE e.id=? AND e.published=1').get(row.offer))||null:null,
   past:db.prepare("SELECT status,reason,staff,decided AS at FROM listing_reviews WHERE offer=? AND id<>? AND status IN ('approved','changes','rejected','removed') ORDER BY id DESC LIMIT 10").all(row.offer,id)};
 }
 async function publish(vendor,input){
  const within=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
  const draft=input?.draft;
  const fields=input.listing;
  const digital=fields?.kind==='digital'||(!fields?.kind&&typeof input.file==='string');
  if(typeof draft!=='string'||!identifier.test(draft))throw RangeError('Choose a saved listing.');
  if(digital&&!fields?.digitalUrl&&(typeof input.file!=='string'||!/^[A-Za-z0-9+/]+={0,2}$/.test(input.file)))throw RangeError('Attach the PDF or ZIP before publishing.');
  const listing={kind:digital?'digital':'physical',title:within(fields?.title,100),variant:within(fields?.variant,80),price:within(fields?.price,12),
    licence:within(fields?.licence,600),support:within(fields?.support,120),fileName:within(fields?.fileName,160),digitalUrl:within(fields?.digitalUrl,2048),digitalFileId:draft,
    stock:within(fields?.stock,6),delivery:within(fields?.delivery,12),coverage:within(fields?.coverage,1200),deliveryState:within(fields?.deliveryState,32),
    higherShare:['on','off'].includes(fields?.higherShare)?fields.higherShare:'',
    profitSharing:fields?.profitSharing==='on'?'on':'',sharedMargin:within(fields?.sharedMargin,12),
    basePercent:within(fields?.basePercent,5),threshold:within(fields?.threshold,6),upperPercent:within(fields?.upperPercent,5)};
  const supplyKobo=readShopPrice(listing.price);
  const category=input.category;
  if(!categories.includes(category))throw RangeError('Choose a product category in business settings.');
  const categoryOther=category==='Other'?within(input.categoryOther,32).replace(/\s+/g,' '):'';
  if(category==='Other'&&!categoryOther)throw RangeError('Name the category for this listing.');
  const errors=Object.values(validateListing(listing));
  if(errors.length||!supplyKobo)throw RangeError(errors[0]||'Enter a valid supply price.');
  if(!digital&&Object.keys(validateDelivery(listing)).length)throw RangeError('Set up delivery before publishing this physical listing.');
  let bytes=Buffer.alloc(0),mime='';
  const details={title:[listing.title,listing.variant].filter(Boolean).join(' · '),category,...(categoryOther?{categoryOther}:{}),kind:listing.kind,price:supplyKobo/100,supplyKobo,
    vendorId:vendor.id,vendorName:vendor.name};
  const photo=within(fields?.photo,150000);
  if(productPhoto.test(photo))details.photo=photo;
  let declaredStock=null;
  if(digital&&listing.digitalUrl){
   Object.assign(details,{licence:listing.licence,support:listing.support,format:'Link',digitalUrl:digitalDeliveryUrl(listing.digitalUrl)});
  }else if(digital){
   bytes=Buffer.from(input.file,'base64');
   let inspected;
   try{inspected=await inspectDigitalFile(new File([bytes],listing.fileName));}
   catch(error){throw RangeError(error.message);}
   mime=inspected.type;
   Object.assign(details,{licence:listing.licence,support:listing.support,format:mime==='application/pdf'?'PDF':'ZIP',fileName:inspected.name});
  }else{
   declaredStock=listing.stock?Number(listing.stock):null;
   Object.assign(details,{...(declaredStock===null?{}:{stock:declaredStock}),deliveryKobo:Math.round(Number(listing.delivery)*100),
    deliveryState:listing.deliveryState,coverage:listing.coverage});
  }
  if (!digital && fields.deliveryOverride === true) {
   details.deliveryOverride=true;
   // Ticked areas limit the rate to them. Older typed notes keep covering the whole state.
   const areas=(listing.coverage||'').split(',').map(name=>name.trim()).filter(Boolean);
   const known=regionsByState[listing.deliveryState]||[];
   details.deliveryRates=[{state:listing.deliveryState,regions:areas.every(name=>known.includes(name))?areas:[],feeKobo:details.deliveryKobo}];
  }
  if (!digital && !details.deliveryOverride && Array.isArray(input.deliveryGroups) && input.deliveryGroups.length) {
   details.deliveryRates = normalizeDeliveryRates(input.deliveryGroups);
  }
  if(listing.profitSharing==='on')details.smartEarn={marginKobo:readShopPrice(listing.sharedMargin),basePercent:Number(listing.basePercent),
    threshold:Number(listing.threshold),upperPercent:Number(listing.upperPercent)};
  if(review)return transaction(()=>{
   if(categoryOther)db.prepare('INSERT OR IGNORE INTO category_suggestions VALUES (?,?,?,?)').run(categoryOther.toLowerCase(),vendor.id,categoryOther,Date.now());
   return submit(vendor.id,draft,details,mime,bytes);
  });
  const encoded=JSON.stringify(details);
  const digest=createHash('sha256').update(encoded).update(bytes).digest('hex');
  db.exec('BEGIN IMMEDIATE');
  try{
   const old=db.prepare('SELECT e.id, e.latest, e.stock_remaining, v.details FROM catalogue_entries e JOIN catalogue_versions v ON v.id=e.latest WHERE e.vendor=? AND e.draft=?').get(vendor.id,draft);
   const id=old?.id||randomUUID();
   const remaining=old&&(JSON.parse(old.details).stock??null)===declaredStock?old.stock_remaining:declaredStock;
   const same=db.prepare('SELECT id FROM catalogue_versions WHERE offer=? AND digest=?').get(id,digest);
   const version=same?.id||randomUUID();
   if(!same)db.prepare('INSERT INTO catalogue_versions VALUES(?,?,?,?,?,?)').run(version,id,digest,encoded,mime,bytes);
   db.prepare('INSERT INTO catalogue_entries (id,vendor,draft,latest,published,stock_remaining) VALUES(?,?,?,?,1,?) ON CONFLICT(id) DO UPDATE SET latest=excluded.latest,published=1,stock_remaining=excluded.stock_remaining').run(id,vendor.id,draft,version,remaining);
   if(categoryOther)db.prepare('INSERT OR IGNORE INTO category_suggestions VALUES (?,?,?,?)').run(categoryOther.toLowerCase(),vendor.id,categoryOther,Date.now());
   if(old&&old.latest!==version)db.prepare("UPDATE campaigns SET status='cancelled' WHERE product=? AND status IN ('active','paused') AND ends>?").run(id,Date.now());
   db.exec('COMMIT');
   return {id,version};
  }catch(error){db.exec('ROLLBACK');throw error;}
 }

 // A photo isn't part of the terms a reseller accepted, so it changes in place: same version, nothing to accept again,
 // and running campaigns carry on. Listings taken down or owned by someone else are skipped.
 function setPhotos(vendor,photos){
  if(!Array.isArray(photos)||!photos.length||photos.length>100||
    photos.some(item=>typeof item?.id!=='string'||typeof item.photo!=='string'||item.photo.length>150000||!productPhoto.test(item.photo)))throw RangeError('Choose JPG, PNG or WebP product photos.');
  if(review)return transaction(()=>photos.flatMap(({id,photo})=>{
   const entry=db.prepare('SELECT id,draft,latest,published FROM catalogue_entries WHERE id=? AND vendor=?').get(id,vendor),queued=entry&&waiting(id);
   if(!entry||(!entry.published&&!queued))return [];
   const row=db.prepare('SELECT * FROM catalogue_versions WHERE id=?').get(queued?.version||entry.latest);
   submit(vendor,entry.draft,ordered({...JSON.parse(row.details),photo}),row.mime,Buffer.from(row.file));
   return [id];
  }));
  const updated=[];
  db.exec('BEGIN IMMEDIATE');
  try{
   for(const {id,photo} of photos){
    const row=db.prepare(selectLatest+' WHERE e.id=? AND e.vendor=? AND e.published=1').get(id,vendor);
    if(!row)continue;
    // The photo keeps the place publish gives it, so publishing the same listing again is still the same version.
    const details=Object.fromEntries(Object.entries(JSON.parse(row.details)).filter(([key])=>key!=='photo')
     .flatMap(entry=>entry[0]==='vendorName'?[entry,['photo',photo]]:[entry]));
    const encoded=JSON.stringify(details);
    const digest=createHash('sha256').update(encoded).update(Buffer.from(row.file)).digest('hex');
    const taken=db.prepare('SELECT 1 FROM catalogue_versions WHERE offer=? AND digest=? AND id<>?').get(id,digest,row.id);
    db.prepare('UPDATE catalogue_versions SET details=?,digest=? WHERE id=?').run(encoded,taken?row.digest:digest,row.id);
    updated.push(id);
   }
   db.exec('COMMIT');
   return updated;
  }catch(error){db.exec('ROLLBACK');throw error;}
 }

 function withdraw(vendor,id){
  db.exec('BEGIN IMMEDIATE');
  try{
   if(typeof id!=='string'||!db.prepare('UPDATE catalogue_entries SET published=0 WHERE vendor=? AND id=?').run(vendor,id).changes)
    throw RangeError('This listing is unavailable.');
   closeWaiting(id,'withdrawn');
   db.prepare("UPDATE campaigns SET status='cancelled' WHERE product=? AND status IN ('active','paused') AND ends>?").run(id,Date.now());
   db.exec('COMMIT');
  }catch(error){db.exec('ROLLBACK');throw error;}
 }
 function fileFor(id,version){
  const row=db.prepare('SELECT details,mime,file FROM catalogue_versions WHERE offer=? AND id=?').get(id,version);
  return row?.mime?{bytes:Buffer.from(row.file),mime:row.mime,name:JSON.parse(row.details).fileName}:null;
 }
 function deliveryFor(id,version){
  const row=db.prepare('SELECT details,mime FROM catalogue_versions WHERE offer=? AND id=?').get(id,version);
  if(!row)return null;
  const url=digitalDeliveryUrl(JSON.parse(row.details).digitalUrl);
  return url?{url}:row.mime?{file:true}:null;
 }
 function consumeStock(id,quantity){
  return Boolean(db.prepare('UPDATE catalogue_entries SET stock_remaining=stock_remaining-? WHERE id=? AND published=1 AND stock_remaining>=?').run(quantity,id,quantity).changes);
 }
 // Stock held for an unpaid order goes back, unless the vendor has since stopped counting stock.
 function returnStock(id,quantity){
  db.prepare('UPDATE catalogue_entries SET stock_remaining=stock_remaining+? WHERE id=? AND stock_remaining IS NOT NULL').run(quantity,id);
 }
 // Each Other name with how many sellers used it, most used first.
 const categorySuggestions=()=>db.prepare('SELECT MIN(name) AS name, COUNT(*) AS sellers, MAX(at) AS last FROM category_suggestions GROUP BY name_key ORDER BY sellers DESC, last DESC LIMIT 200').all();
 return {reviewing:review,reviewStates,reviews,reviewDetail,decide,takeDown,live,byId,byVendor,publish,setPhotos,withdraw,fileFor,deliveryFor,consumeStock,returnStock,saveDeliveryRates,categorySuggestions};
}

