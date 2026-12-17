// When chat has no direct answer, it says so and offers the closest things Aksistant can really do.
// Every suggestion here is a message chat already understands (chat-suggestions.test.mjs checks each one).
const topics=[
  [/\b(?:sell|selling|seller|business|side hustle|hustle|earn|make (?:some |more )?money|resell|drop ?ship\w*|plug|supplier|vendor|wholesale|stock)\b/,
    'You can pick products from the Catalogue and sell them at your own price, or list your own for resellers.',['Show catalogue','Add a listing','Share my shop link'],
    'You can earn on Aksistant in two ways. Resellers pick products from vendors and sell them at their own price. Vendors list their own products for resellers to sell.'],
  [/\b(?:house|home|rent|landlord|apartment|flat|land|plot|property|hostel|shortlet|agent|mortgage)\b/,
    'I can’t help you find or buy a home yet. I can help you pay a landlord or agent, or sort out the electricity.',['Send money','Pay my electricity bill','What is my balance?']],
  [/\b(?:flight|fly|hotel|travel|trip|bus|train|ticket|visa|uber|bolt|taxi|ride|transport|fuel|petrol)\b/,
    'I can’t book travel or tickets yet. I can help you send the fare, or stay connected on the way.',['Send money','Buy data','Buy airtime']],
  [/\b(?:school|fees|tuition|jamb|waec|neco|exam|course|lesson)\b/,
    'I can’t pay schools directly yet. If the school gave you an account number, you can send the fees to it.',['Send money','Request money','What is my balance?']],
  [/\b(?:internet|wifi|wi-fi|subscription|netflix|spotify|showmax|cable|tv|recharge|call|sms|phone line|sim)\b/,
    'I can’t pay for that subscription yet. I can help with data and airtime.',['Buy data','Buy airtime']],
  [/\b(?:light|power|meter|water|waste|gas)\b/,
    'I can’t pay for that yet. The closest bill I can help with is electricity.',['Pay my electricity bill','Send money']],
  [/\b(?:dollars?|usd|pounds?|euros?|exchange|convert|abroad|foreign|card|atm|pos)\b/,
    'I can’t help with cards or foreign currency yet. I can help with naira transfers and your wallet.',['Send money','Fund my wallet','What is my balance?']],
  [/\b(?:spend|spent|spending|budget|history|expenses?|owe|track)\b/,
    'I don’t have an exact answer for that yet, but your statement and transactions are the closest.',['Show my transactions','I need a statement','What is my balance?']],
  [/\b(?:refund|complain|complaint|scam|fraud|wrong|failed|stolen|lost|problem|issue|broken|damaged|late|missing)\b/,
    'I’m not sure what went wrong yet. Open the purchase or payment it’s about, or get help with your account.',['Show my purchases','Show my transactions','I need help with my account']],
  [/\b(?:food|eat|restaurant|generator|solar|inverter|rice|groceries|shoes?|clothes?|bags?|dress|shirt|phone|laptop|iphone|car|furniture|perfume|wig|hair|watch|gift|book|delivery|buy|shop|shopping|order|product|price)\b/,
    'I can’t buy that for you in chat yet. As a reseller, you can check if it’s in the Catalogue and sell it at your own price.',['Show catalogue','Show my purchases'],
    'I can’t find or buy that for you yet. If you know someone who sells it on Aksistant, ask for their shop or payment link and buy from there. Want to sell things like this? Become a reseller, pick products from vendors and set your own price.'],
  [/\b(?:pay|payment|owing|salary|tithe|offering|donate|donation|contribution|ajo|esusu|levy|tax|fine|insurance|hospital|medicine)\b/,
    'I can’t pay that directly yet. If you have their account number, you can send the money.',['Send money','Request money','What is my balance?']]
];
const services=[['airtime','Buy airtime'],['electricity','Pay my electricity bill'],['statement','I need a statement'],['balance','What is my balance?'],
  ['transfer','Send money'],['catalogue','Show catalogue'],['transactions','Show my transactions'],['purchases','Show my purchases']];
const general=['Send money','Buy airtime','Pay my electricity bill','Show catalogue','What is my balance?'];

// How many letters apart two words are, so "airtme" still finds airtime.
function distance(a,b){
  let row=Array.from({length:b.length+1},(_,index)=>index);
  for(let i=1;i<=a.length;i++){
    const next=[i];
    for(let j=1;j<=b.length;j++)next[j]=Math.min(row[j]+1,next[j-1]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));
    row=next;
  }
  return row[b.length];
}
export function closestHelp(message){
  const text=String(message||'').toLowerCase().replaceAll('’',"'");
  const near=services.find(([name])=>(text.match(/[a-z]{5,}/g)||[]).some(word=>distance(word,name)<=2));
  if(near)return {offerRole:near[0]==='catalogue',text:'Did you mean this? I didn’t quite get that.',alternatives:[near[1],...general.filter(option=>option!==near[1])].slice(0,3)};
  const topic=topics.find(([pattern])=>pattern.test(text));
  return topic?{text:topic[1],alternatives:topic[2],...(topic[3]?{lockedText:topic[3],offerRole:true}:{})}:{text:'I can’t help with that yet. These are the closest things I can do.',alternatives:general};
}
// What some suggestions need. Someone without that access is offered the way in where it answers what they asked
// (offerRole), and isn't shown the suggestion otherwise.
const needs={'Show catalogue':'reseller','Share my shop link':'seller','Add a listing':'vendor'};
export function suggestionsFor({text,alternatives=[],lockedText,offerRole},{reseller,vendor}){
  const allowed=option=>!needs[option]||{reseller,vendor,seller:reseller||vendor}[needs[option]];
  const way=option=>needs[option]==='vendor'?'Become a vendor':'Become a reseller';
  return {text:lockedText&&!reseller?lockedText:text,
    alternatives:[...new Set(alternatives.flatMap(option=>allowed(option)?[option]:offerRole?[way(option)]:[]))]};
}
export const suggestedMessages=['Become a reseller','Become a vendor',...new Set([...topics.flatMap(topic=>topic[2]),...services.map(([,option])=>option),...general])];
