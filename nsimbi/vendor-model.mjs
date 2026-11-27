import {categories} from './earn.mjs';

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
const limits = {name:80, entity:80, category:32, title:100, variant:80, price:12, stock:6, coverage:80, delivery:12,deliveryState:32,profitSharing:2,sharedMargin:12,basePercent:5,threshold:6,upperPercent:5};
const listingFields=['title','variant','price','stock','coverage','delivery','deliveryState','profitSharing','sharedMargin','basePercent','threshold','upperPercent'];
const cleanListing=listing=>({
  ...Object.fromEntries(listingFields.map(key=>[key,clean(key,listing?.[key])])),
  photo:typeof listing?.photo==='string'&&listing.photo.length<=150000&&/^data:image\/(webp|png);base64,[A-Za-z0-9+/]+=*$/.test(listing.photo)?listing.photo:''
});
export const emptyListing=()=>cleanListing();
export function hasListingChanges(state){
  const original=state.listings.find(item=>item.id===state.listingId);
  return [...listingFields,'photo'].some(key=>state.listing[key]!== (original?.[key]??''));
}
export function restoreVendor(raw) {
  let saved;
  try { saved = JSON.parse(raw); } catch { saved = null; }
  const type = sellerTypes.some(item => item.id === saved?.type) ? saved.type : '';
  const listings=Array.isArray(saved?.listings)?saved.listings.filter(l=>typeof l?.id==='string'&&/^[\w-]+$/.test(l.id)).map(l=>({...cleanListing(l),id:l.id})):[];
  const listingId=listings.some(l=>l.id===saved?.listingId)?saved.listingId:'';
  const state = {type, status:'draft', step:'type', fields:{}, listing:cleanListing(saved?.listing),listingId,listings};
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
export function validateSeller({type,fields}) {
  const errors = {};
  if (!fields.name.trim()) errors.name = type === 'group' ? 'Enter the parent company’s legal name.' : 'Enter the seller’s legal name.';
  if (type === 'group' && !fields.entity.trim()) errors.entity = 'Enter the selling company’s legal name.';
  if (!categories.includes(fields.category)) errors.category = 'Choose a product category.';
  return errors;
}

const money = (value='') => /^\d{1,9}(?:\.\d{1,2})?$/.test(value.trim());
export function validateListing(listing) {
  const errors = {};
  if (!listing.title.trim()) errors.title = 'Enter a product name.';
  if (!listing.variant.trim()) errors.variant = 'Enter the model, size, colour or other exact variant.';
  if (!money(listing.price) || Number(listing.price) <= 0) errors.price = 'Enter a price greater than ₦0 with up to two decimal places.';
  if (!/^\d{1,6}$/.test(listing.stock.trim())) errors.stock = 'Enter a whole number from 0 to 999,999.';
  if (!deliveryStates.includes(listing.deliveryState)) errors.deliveryState = 'Choose a delivery state.';
  if (!listing.coverage.trim()) errors.coverage = 'Enter the area you can deliver to.';
  if (!money(listing.delivery)) errors.delivery = 'Enter a delivery fee. Use 0 for free delivery.';
  if(listing.profitSharing==='on'){
    if(!money(listing.sharedMargin)||Number(listing.sharedMargin)<=0||Number(listing.sharedMargin)>Number(listing.price)){
      errors.sharedMargin='Enter a shared profit greater than ₦0 and no higher than the item price.';
    }
    const percent=value=>/^\d{1,3}$/.test(value||'')&&Number(value)>0&&Number(value)<=100;
    if(!percent(listing.basePercent))errors.basePercent='Enter a whole percentage from 1 to 100.';
    if(listing.threshold||listing.upperPercent){
      if(!/^\d{1,6}$/.test(listing.threshold||'')||Number(listing.threshold)<1)errors.threshold='Enter a positive whole number of units.';
      if(!percent(listing.upperPercent)||Number(listing.upperPercent)<=Number(listing.basePercent))errors.upperPercent='Enter a higher whole percentage up to 100.';
    }
  }
  return errors;
}

export function saveListing(state,id) {
  if(!['pending','correction','approved'].includes(state.status)||Object.keys(validateListing(state.listing)).length)return state;
  const listing={...cleanListing(state.listing),id:state.listingId||id};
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
