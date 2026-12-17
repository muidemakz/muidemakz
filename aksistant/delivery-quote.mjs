export function deliveryLocations(items,{includePartial=false}={}) {
  const restricted = items.filter(item => Array.isArray(item.deliveryRates));
  const locations = new Map();
  for (const item of restricted) {
    for (const {state, regions} of item.deliveryRates) {
      for (const region of regions.length ? regions : ['']) {
        locations.set(JSON.stringify([state, region]), {state, region});
      }
    }
  }
  return [...locations].filter(([key]) => includePartial || quoteDelivery(items, key) !== null);
}

export function readDeliveryLocation(value) {
  if (typeof value !== 'string') return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) && parsed.length === 2 && parsed.every(part => typeof part === 'string') ? parsed : [];
  } catch { return []; }
}

export function quoteDelivery(items, location) {
  if (!items.length || items.every(item => item.kind === 'digital')) return 0;
  const [state, region] = readDeliveryLocation(location);
  const fees = items.map(item => {
    if (!Array.isArray(item.deliveryRates)) return item.deliveryKobo ?? 50000;
    const exact = item.deliveryRates.find(rate => rate.state === state && rate.regions.includes(region));
    const statewide = item.deliveryRates.find(rate => rate.state === state && !rate.regions.length);
    return (exact || statewide)?.feeKobo;
  });
  return fees.includes(undefined) ? null : Math.max(...fees);
}

export function deliveryCoverage(item) {
  if (item.kind === 'digital') return '';
  if (!Array.isArray(item.deliveryRates)) return [item.coverage,item.deliveryState].filter(Boolean).join(', ') || 'Confirm at checkout';
  if (!item.deliveryRates.length) return 'Delivery unavailable';
  const states=new Map();
  for(const {state,regions} of item.deliveryRates){
    const entry=states.get(state)||{regions:new Set(),whole:false};
    for(const region of regions)entry.regions.add(region);
    if(!regions.length)entry.whole=true;
    states.set(state,entry);
  }
  return [...states].map(([state,{regions,whole}])=>whole?state+' (statewide)':state+' ('+[...regions].join(', ')+')').join(' · ');
}

// Where an item is delivered and what each place costs, for the seller and for Admin.
export function deliveryFees(item) {
  if (item.kind === 'digital') return [];
  if (!Array.isArray(item.deliveryRates)) return [{place:deliveryCoverage(item) === 'Confirm at checkout' ? 'Anywhere' : deliveryCoverage(item),feeKobo:item.deliveryKobo ?? 50000}];
  return item.deliveryRates.map(({state,regions,feeKobo}) => ({place:state+(regions.length ? ' ('+regions.join(', ')+')' : ' (statewide)'),feeKobo}));
}

export function checkoutGroups(items, promotion, vendorFor) {
  return [...Map.groupBy(items,item=>item.kind==='digital'||item.id===promotion
    ? 'item:'+item.id : 'vendor:'+vendorFor(item)).values()];
}
export function checkoutDelivery(groups, location) {
  const fees=groups.map(group=>quoteDelivery(group,location));
  return fees.includes(null)?null:fees.reduce((sum,fee)=>sum+fee,0);
}
