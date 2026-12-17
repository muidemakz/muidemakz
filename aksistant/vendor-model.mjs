import {categories} from './shop-pricing.mjs';

export const vendorKey = 'kamso-vendor-setup-v1';
export const sellerTypes = [
  {id:'individual', label:'Individual or sole trader', detail:'Sell under your own name.'},
  {id:'business', label:'Registered business', detail:'Sell and receive payouts as a registered entity.'},
  {id:'group', label:'Group of companies', detail:'Set up the parent and its first selling company.'}
];
const identity = 'Personal ID and address evidence';
const businessEvidence = ['CAC registration evidence', 'Director details', 'Bank account in the entity’s name'];
export function evidenceFor(type) {
  if (type === 'individual') return [identity, 'Evidence of bank account ownership'];
  if (type === 'business') return businessEvidence;
  return ['Parent company registration and director details', ...businessEvidence.map(item => 'Selling company: ' + item)];
}

export const deliveryStates=['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','Federal Capital Territory','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara'];
export const digitalFormats=[['pdf','PDF document'],['zip','ZIP archive']];
export const hasHigherShare=listing=>listing.higherShare==='on'||(!listing.higherShare&&Boolean(listing.threshold||listing.upperPercent));
const limits = {higherShare:3,kind:8,licence:600,support:120,digitalFileId:36,fileName:160,digitalUrl:2048,name:80, entity:80, category:32, categoryOther:32, title:100, variant:80, price:12, stock:6, coverage:1200, delivery:12,deliveryState:32,profitSharing:2,sharedMargin:12,basePercent:5,threshold:6,upperPercent:5};
const listingFields=['category','categoryOther','higherShare','kind','licence','support','digitalFileId','fileName','digitalUrl','title','variant','price','stock','coverage','delivery','deliveryState','profitSharing','sharedMargin','basePercent','threshold','upperPercent'];
const listingId=/^[a-f0-9-]{36}$/i;
// Where Aksistant's check stands. 'pending' may sit beside a live listing: the old version stays up meanwhile.
const cleanReview=review=>['pending','approved','changes','rejected','removed'].includes(review?.status)&&typeof review.id==='string'&&listingId.test(review.id)
  ?{id:review.id,status:review.status,reason:typeof review.reason==='string'?review.reason.slice(0,500):'',at:Number(review.at)||0}:null;
export const listingPending=listing=>listing?.review?.status==='pending';
// Live, or on its way: either way the vendor can take it back, with this id.
export const listingSent=listing=>listing?.publication||(listingPending(listing)?listing.review.id:'');
// Off on a server that lets test listings go live at once.
export const listingChecks={on:true};
export function listingBadges(listing){
  const review=listing.review?.status;
  if(listing.publication)return [['Published','delivered'],...(review==='pending'?[['Update in review','in-transit']]:review==='changes'?[['Update needs changes','delivery-issue']]:review==='rejected'?[['Update not accepted','delivery-issue']]:[])];
  return [review==='pending'?['Waiting for review','in-transit']:review==='changes'?['Needs changes','delivery-issue']:review==='rejected'?['Not accepted','delivery-issue']:review==='removed'?['Taken down','delivery-issue']:['Unpublished','unpublished']];
}
// The note on a listing's page: what is happening, and what the team asked for.
export function listingReviewNote(listing){
  const {status,reason}=listing.review||{},live=Boolean(listing.publication);
  if(status==='pending')return {icon:'Clock',title:live?'Your update is being checked':'Waiting for review',text:live?'The version resellers see now stays up until the update is approved.':'We check each new listing before it goes live. We’ll let you know here.'};
  if(status==='changes')return {icon:'CircleAlert',title:live?'Your update needs changes':'This listing needs changes',text:reason,next:'Edit it, then send it again.'};
  if(status==='rejected')return {icon:'CircleAlert',title:live?'Your update wasn’t accepted':'This listing wasn’t accepted',text:reason,next:live?'The earlier version is still live.':'You can change it and send it again.'};
  if(status==='removed'&&!live)return {icon:'CircleAlert',title:'Aksistant took this listing down',text:reason,next:'Fix this, then send it for review.'};
  return null;
}
const cleanListing=listing=>({
  ...Object.fromEntries(listingFields.map(key=>[key,clean(key,listing?.[key])])),
  ...(typeof listing?.sku==='string'&&listing.sku.trim()?{sku:listing.sku.trim().slice(0,80)}:{}),
  kind:listing?.kind==='digital'?'digital':'',
  higherShare:['on','off'].includes(listing?.higherShare)?listing.higherShare:'',
  publication:typeof listing?.publication==='string'&&/^[a-f0-9-]{36}$/i.test(listing.publication)?listing.publication:'',
  review:cleanReview(listing?.review),
  photo:typeof listing?.photo==='string'&&listing.photo.length<=150000&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(listing.photo)?listing.photo:''
});
export const emptyListing=(kind='')=>cleanListing({kind});
export function hasListingChanges(state){
  const original=state.listings.find(item=>item.id===state.listingId);
  return [...listingFields,'photo'].some(key=>(key!=='kind'||original)&&state.listing[key]!== (original?.[key]??''));
}
export function restoreVendor(raw) {
  let saved;
  try { saved = JSON.parse(raw); } catch { saved = null; }
  const type = sellerTypes.some(item => item.id === saved?.type) ? saved.type : '';
  const listings=Array.isArray(saved?.listings)?saved.listings.filter(l=>typeof l?.id==='string'&&/^[\w-]+$/.test(l.id)).map(l=>({...cleanListing(l),id:l.id})):[];
  const listingId=listings.some(l=>l.id===saved?.listingId)?saved.listingId:'';
  const state = {type, status:'draft', step:'type', fields:{}, listing:cleanListing(saved?.listing),listingId,listings,deliveryDefaults:cleanDelivery(saved?.deliveryDefaults)};
  if(saved?.unfinishedListing)state.unfinishedListing=cleanListing(saved.unfinishedListing);
  if(Array.isArray(saved?.deliveryGroups))state.deliveryGroups=saved.deliveryGroups.filter(group=>group&&typeof group.id==='string'&&Array.isArray(group.regions)&&!Object.keys(validateDelivery(cleanDelivery(group))).length).map(group=>({...cleanDelivery(group),id:group.id,regions:group.regions.filter(region=>typeof region==='string').slice(0,50)}));
  for (const key of ['name','entity','category']) state.fields[key] = clean(key, saved?.fields?.[key]);
  if (!type) return state;
  state.step = ['type','details','evidence'].includes(saved.step) ? saved.step : 'details';
  if (Object.keys(validateSeller(state)).length) {
    if (state.step === 'evidence') state.step = 'details';
    return state;
  }
  if (['pending','correction','approved'].includes(saved.status) && ['match','mismatch'].includes(saved.sample)) {
    state.status = saved.status;
    state.sample = saved.sample;
  }
  return state;
}

const clean = (key, value) => typeof value === 'string' ? value.slice(0, limits[key]) : '';
// The shop opens before business details are filled in, so its link borrows the username until then.
export const shopLinkName=(vendor,username)=>String((vendor.type==='group'?vendor.fields.entity:vendor.fields.name)||'').trim()||username;
export function validateSeller({type,fields}) {
  const errors = {};
  if (!fields.name.trim()) errors.name = type === 'group' ? 'Enter the parent company’s legal name.' : 'Enter the seller’s legal name.';
  if (type === 'group' && !fields.entity.trim()) errors.entity = 'Enter the selling company’s legal name.';
  if (!categories.includes(fields.category)) errors.category = 'Choose a product category.';
  return errors;
}

const money = (value='') => /^\d{1,9}(?:\.\d{1,2})?$/.test(value.trim());
export const cleanDelivery=record=>Object.fromEntries(['deliveryState','coverage','delivery'].map(key=>[key,clean(key,record?.[key])]));
export const hasDeliveryOverride=record=>Boolean(record?.deliveryState||record?.coverage||record?.delivery);
export function validateDelivery(record){
  const errors={};
  if(!deliveryStates.includes(record.deliveryState))errors.deliveryState='Choose a delivery state.';
  if(!money(record.delivery))errors.delivery='Enter a delivery fee. Use 0 for free delivery.';
  return errors;
}
export function digitalDeliveryUrl(value) {
  try {
    const url=new URL(value);
    return url.protocol==='https:'&&!url.username&&!url.password?url.href:'';
  } catch {return '';}
}
export function validateListing(listing) {
  const errors = {};
  if (!listing.title.trim()) errors.title = 'Enter a product name.';
  if (!money(listing.price) || Number(listing.price) <= 0) errors.price = 'Enter a price greater than ₦0 with up to two decimal places.';
  if(listing.profitSharing==='on'){
    if(!money(listing.sharedMargin)||Number(listing.sharedMargin)<=0||Number(listing.sharedMargin)>Number(listing.price)){
      errors.sharedMargin='Enter a shared profit greater than ₦0 and no higher than the item price.';
    }
    const percent=value=>/^\d{1,3}$/.test(value||'')&&Number(value)>0&&Number(value)<=100;
    if(!percent(listing.basePercent))errors.basePercent='Enter a whole percentage from 1 to 100.';
    if(hasHigherShare(listing)){
      if(!/^\d{1,6}$/.test(listing.threshold||'')||Number(listing.threshold)<1)errors.threshold='Enter a positive whole number of units.';
      // Resellers can't sell more than the stock, so the starting share can't need more units than that.
      else if(listing.kind!=='digital'&&/^\d{1,6}$/.test(listing.stock?.trim()||'')&&Number(listing.threshold)>Number(listing.stock))errors.threshold='Use '+Number(listing.stock)+' units or fewer. That’s the stock you have.';
      if(!percent(listing.upperPercent)||Number(listing.upperPercent)<=Number(listing.basePercent))errors.upperPercent='Enter a higher whole percentage up to 100.';
    }
  }
  if(listing.kind==='digital'){
    if(!listing.licence?.trim())errors.licence='Explain how buyers can use this file.';
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(listing.support?.trim()||''))errors.support='Enter a support email buyers can use.';
    if(listing.digitalUrl?.trim()){
      if(!digitalDeliveryUrl(listing.digitalUrl))errors.digitalUrl='Enter a valid HTTPS link.';
      return errors;
    }
    if(!/^[a-f0-9-]{36}$/i.test(listing.digitalFileId||'')||!listing.fileName)errors.fileName='Attach a PDF or ZIP.';
    const format=digitalFormats.find(([,label])=>label===listing.variant)?.[0];
    if(format&&listing.fileName&&!listing.fileName.toLowerCase().endsWith('.'+format))errors.fileName='Attach a '+format.toUpperCase()+' file for the selected format.';
    return errors;
  }
  if(listing.stock?.trim()&&!/^\d{1,6}$/.test(listing.stock.trim()))errors.stock='Enter a whole number from 0 to 999,999.';
  if(hasDeliveryOverride(listing))Object.assign(errors,validateDelivery(listing));
  return errors;
}

export function saveListing(state,id) {
  if(!['draft','pending','correction','approved'].includes(state.status)||Object.keys(validateListing(state.listing)).length)return state;
  const listing={...cleanListing(state.listing),id:state.listingId||id};
  if(listing.profitSharing!=='on'||!hasHigherShare(listing)){listing.threshold='';listing.upperPercent='';listing.higherShare='';}
  const listings=state.listings.filter(item=>item.id!==listing.id);
  return {...state,listings:[listing,...listings],listing:emptyListing(),listingId:''};
}

export function submitSample(state, sample) {
  if (!state.type || !['draft','correction'].includes(state.status) ||
      Object.keys(validateSeller(state)).length || !['match','mismatch'].includes(sample)) return state;
  return {...state, step:'evidence', status:'pending', sample};
}

export function readSampleOutcome(state) {
  if (state.status !== 'pending') return state;
  return {...state, status:state.sample === 'match' ? 'approved' : 'correction'};
}
