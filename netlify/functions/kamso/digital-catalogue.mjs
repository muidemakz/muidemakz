import {createHash,randomUUID} from 'node:crypto';
import {categories,readShopPrice} from './shop-pricing.mjs';
import {digitalDeliveryUrl,validateDelivery,validateListing} from './vendor-model.mjs';
import {inspectDigitalFile} from './digital-listing-files.mjs';
import {regionsByState} from './delivery-regions.mjs';

export const maxCatalogueRequest=14*1024*1024;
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

export function digitalCatalogue(db){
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
  if(stored)details.deliveryRates=[...(deliveryOverride&&Array.isArray(details.deliveryRates)?details.deliveryRates:[]),...JSON.parse(stored.rates)];
  return {id:row.offer,version:row.id,...details,...(Number.isInteger(row.stock_remaining)?{stock:row.stock_remaining}:{})};
 }
 const selectLatest='SELECT v.*, e.stock_remaining FROM catalogue_entries e JOIN catalogue_versions v ON v.id=e.latest';
 const byId=(id,version)=>{
  if(version)return publicOffer(db.prepare('SELECT v.*, e.stock_remaining FROM catalogue_versions v JOIN catalogue_entries e ON e.id=v.offer WHERE v.offer=? AND v.id=?').get(id,version));
  return publicOffer(db.prepare(selectLatest+' WHERE e.id=? AND e.published=1').get(id));
 };
 const live=()=>db.prepare(selectLatest+' WHERE e.published=1 ORDER BY e.rowid DESC').all().map(publicOffer);
 const byVendor=vendor=>db.prepare(selectLatest+' WHERE e.vendor=? AND e.published=1 ORDER BY e.rowid DESC').all(vendor).map(publicOffer);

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
  if(/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(photo))details.photo=photo;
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

 function withdraw(vendor,id){
  db.exec('BEGIN IMMEDIATE');
  try{
   if(typeof id!=='string'||!db.prepare('UPDATE catalogue_entries SET published=0 WHERE vendor=? AND id=?').run(vendor,id).changes)
    throw RangeError('This listing is unavailable.');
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
 // Each Other name with how many sellers used it, most used first.
 const categorySuggestions=()=>db.prepare('SELECT MIN(name) AS name, COUNT(*) AS sellers, MAX(at) AS last FROM category_suggestions GROUP BY name_key ORDER BY sellers DESC, last DESC LIMIT 200').all();
 return {live,byId,byVendor,publish,withdraw,fileFor,deliveryFor,consumeStock,saveDeliveryRates,categorySuggestions};
}

