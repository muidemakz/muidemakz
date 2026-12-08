// Local examples used to exercise discovery, validation and fulfilment.
// The connected partner controls live product IDs, pricing and eligibility.
export const dataPlans = [
  {id:'daily100',provider:'MTN',name:'100 MB',amount:250,terms:'Valid for 24 hours.'},
  {id:'mtn-daily500',provider:'MTN',name:'500 MB',amount:350,terms:'Valid for 24 hours.'},
  {id:'mtn-weekly3500',provider:'MTN',name:'3.5 GB',amount:1500,terms:'Valid for 7 days.'},
  {id:'mtn-monthly3000',provider:'MTN',name:'3 GB',amount:1600,terms:'Valid for 30 days.'},
  {id:'airtel-daily500',provider:'Airtel',name:'500 MB',amount:400,terms:'Valid for 1 day.'},
  {id:'airtel-weekly1000',provider:'Airtel',name:'1 GB',amount:800,terms:'Valid for 7 days.'},
  {id:'airtel-monthly3000',provider:'Airtel',name:'3 GB',amount:2000,terms:'Valid for 30 days.'}
];

export const sampleElectricityId = {prepaid:'12345678901',postpaid:'1234567890'};
export const electricityLabel = type => type==='postpaid'?'Account number':'Meter number';
// Integration Dev asks the bill provider instead of the sample meters below.
let meterLookup=null;
export const useMeterLookup=lookup=>{meterLookup=lookup;};
export function electricityLookup(provider,type,id){
  if(meterLookup) return meterLookup(provider,type,id);
  if(provider!=='Ikeja Electric') return {error:'Select a supported electricity provider.'};
  if(type==='postpaid'){
    if(id!==sampleElectricityId.postpaid) return {error:'No bill matched. Try sample account 1234567890.'};
    return {name:'Tunde Adeyemi (demo)',due:6500};
  }
  if(!/^\d{11}$/.test(id)) return {error:'Use an 11-digit meter number for this demo.'};
  if(id!==sampleElectricityId.prepaid) return {error:'No meter matched. Try sample meter 12345678901.'};
  return {name:'Tunde Adeyemi (demo)'};
}
