// Integration Dev shows real records or provider test data only. Anything not yet connected
// says so, and nothing claims a success that did not happen.
export const devMode=globalThis.document?.querySelector('meta[name="kamso-environment"]')?.content==='integration-dev';

export const unavailableNotices={
  money:'Adding money, transfers, airtime, data and bills are not connected yet. Nothing was sent or taken from you.',
  checks:'Identity, business and email checks are not connected yet. You are not marked as verified.',
  stores:'Connecting another store is not available yet. You can still add listings in Aksistant.'
};

// Services the server says have sandbox keys. Each one unlocks only its own actions.
export const connected=new Set((globalThis.document?.querySelector('meta[name="kamso-connected"]')?.content||'').split(' ').filter(Boolean));
const moneyActions=[
  ['funding',/^(add-money|copy-account|share-account)(:|$)/],
  ['transfers',/^wpage:send(:|$)/],
  ['bills',/^wpage:(data|electricity)(:|$)/],
  [connected.has('bills')||connected.has('transfers')?'open':'',/^(pay|auth-confirm|auth-biometric)(:|$)/]
];
const blocked=[
  ['money',/^scan-pay(:|$)/],
  ...moneyActions.filter(([service])=>!connected.has(service)&&service!=='open').map(([,pattern])=>['money',pattern]),
  ['checks',/^(earn-verify|earn-verify-next|vendor-verify|vendor-sample-registration|profile-run-verification|evidence-edit|preview-email|preview-email-send|email-inline-change|verification-next)(:|$)/],
  ['stores',/^(vendor-connection-provider|vendor-connections-sample|vendor-connection-recover)(:|$)/]
];
export const unavailableReason=action=>blocked.find(([,pattern])=>pattern.test(String(action||'')))?.[0]||'';

// Dev holds no money until a test provider adds some.
export const devState=state=>({...state,balance:0,transactions:[]});

// Earlier Dev builds let a sample check mark a person or business as verified.
export const devProfile=profile=>({...profile,tier:0,walletActivated:false});
export const devVendor=vendor=>vendor.status==='draft'?vendor:{...vendor,status:'draft'};
