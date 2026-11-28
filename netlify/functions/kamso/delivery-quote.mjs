export function deliveryLocations(items) {
  const restricted = items.filter(item => Array.isArray(item.deliveryRates));
  const locations = new Map();
  for (const item of restricted) {
    for (const {state, regions} of item.deliveryRates) {
      for (const region of regions.length ? regions : ['']) {
        locations.set(JSON.stringify([state, region]), {state, region});
      }
    }
  }
  return [...locations].filter(([key]) => quoteDelivery(items, key) !== null);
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
