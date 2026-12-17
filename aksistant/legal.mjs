// Aksistant's own terms. Shared by the app and the server.
// Raise `major` only for a change members must agree to again; fixes keep the same major and ask nothing.
// The wording below is a placeholder until the real terms are written.
export const TERMS={version:'1.0',major:1,updated:'1 December 2026',effective:'1 December 2026',effectiveAt:Date.UTC(2026,11,1),
 // Shown on the "We've updated our terms" sheet when `major` goes up: [icon, title, detail].
 changes:[],
 summary:{
  terms:[
   ['Wallet','Your wallet is held with Monnify','Our licensed payments partner. Aksistant isn’t a bank.'],
   ['ShieldCheck','We check who you are','Your BVN and a selfie, before your wallet works.'],
   ['Lock','Keep your passcode and PIN private','Aksistant will never ask for them.'],
   ['CircleAlert','We can pause an account','If we see fraud or a broken rule. We’ll tell you why.']
  ],
  privacy:[
   ['User','What we keep','Your phone number, your name from your BVN and your transactions.'],
   ['ShieldCheck','Who we share it with','Only the partners that run your wallet, payments and checks.'],
   ['Lock','How long we keep it','Payment records are kept as the law requires, even after an account closes.'],
   ['Mail','Your choices','You can ask us to delete your account from Profile › Legal.']
  ]
 }};
// The reseller and vendor agreements (earn-enrollment.mjs). Raise this when their wording changes, so sellers accept again.
export const SELLER_AGREEMENT=5;
// Consent to check a BVN and selfie with Aksistant's verification partner.
export const DATA_CHECK={version:'1.0'};
export const AGREEMENT_DOCS={terms:TERMS.version,'data-check':DATA_CHECK.version};
const majorOf=version=>Number.parseInt(String(version||'0'),10)||0;
// True when the member has never agreed, or agreed to an older major version.
export const termsOutdated=agreements=>majorOf(agreements?.terms?.version)<TERMS.major;
export const readableDate=at=>at?new Date(at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
