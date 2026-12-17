// "Find me a plug for sneakers", "I want to sell bags": finds what someone wants to sell in the Catalogue.
// productRequest reads the message, findProducts searches the offers, productAnswer words the reply.
import {offers} from './shop-pricing.mjs';
import {deliveryStates} from './vendor-model.mjs';

// Words for the same thing, and the category to fall back on when nothing matches.
const groups=[
  [['shoe','sneaker','trainer','footwear','heel','sandal','slipper','slide','boot','loafer','kicks'],'Fashion'],
  [['cloth','clothe','clothing','dress','shirt','gown','trouser','jean','skirt','hoodie','ankara','agbada','kaftan','wear','outfit','fashion'],'Fashion'],
  [['bag','tote','backpack','handbag','purse'],'Accessories'],
  [['watch','wristwatch'],'Accessories'],
  [['jewellery','jewelry','necklace','bracelet','earring','ring'],'Accessories'],
  [['phone','iphone','android','smartphone'],'Electronics'],
  [['earphone','earbud','airpod','headphone','headset'],'Electronics'],
  [['charger','powerbank','adapter','cable'],'Electronics'],
  [['laptop','computer','macbook'],'Electronics'],
  [['gadget','electronic'],'Electronics'],
  [['wig','hair','weave','braid'],'Beauty'],
  [['perfume','fragrance','cologne','scent'],'Beauty'],
  [['skincare','cream','lotion','serum','makeup','cosmetic','beauty'],'Beauty'],
  [['flask','bottle','tumbler','mug','cup'],'Home'],
  [['pot','pan','kitchenware','furniture','decor','bedsheet','duvet','curtain','homeware'],'Home'],
  [['notebook','journal','diary','planner','stationery','pen'],'Stationery'],
  [['book','ebook','novel','textbook'],'Books'],
  [['food','drink','snack','spice','rice','groceries','grocery'],'Food and drink'],
  [['template','ebook','pdf','digital','course'],'Digital resources']
];
const generic=/^(?:products?|things?|stuffs?|something|anything|items?|goods|stock|it|them|that|this|what|one|some|any|everything)$/;
const services=/^(?:(?:mtn|airtel|glo|9mobile)\s+)?(?:airtime|data|electricity|light|power|money|cash|bundles?)(?:\s+bundles?)?$/;
const stem=word=>word.length>4&&word.endsWith('ies')?word.slice(0,-3)+'y':/(?:ss|s)$/.test(word)&&!/ss$/.test(word)&&word.length>3?word.replace(/(sh|ch|x|ss|z)es$/,'$1').replace(/s$/,''):word;
const words=text=>(String(text||'').toLowerCase().normalize('NFKD').match(/[a-z0-9]+/g)||[]).map(stem);

// Only the thing itself: "some good sneakers that I can resell online" is "sneakers".
function clean(raw){
  const item=raw.replace(/\b(?:without|that|which|who|on|in|at|under|from|because|so|i can|i could|to (?:re)?sell|for (?:my|me|resale)|online|as a|with no|with zero|please|pls|abeg|today|now)\b.*$/,'')
    .replace(/[^\p{L}\p{N}\s&,'-]/gu,' ').replace(/\s+/g,' ').trim()
    .replace(/^(?:(?:me|us|for|of|some|good|nice|cheap|affordable|new|quality|original|a|an|the|any|more|my)\s+)+/,'')
    .replace(/\s+(?:products|items|stuff|things|goods)$/,'').trim().slice(0,40).trim();
  return generic.test(item)?'':item;
}
// The states named in "bags in Lagos and Abuja". City names people use for a state count too.
const cities={abuja:'Federal Capital Territory',fct:'Federal Capital Territory','port harcourt':'Rivers',ph:'Rivers',ibadan:'Oyo',benin:'Edo',aba:'Abia',onitsha:'Anambra',jos:'Plateau',ilorin:'Kwara',warri:'Delta',calabar:'Cross River',uyo:'Akwa Ibom'};
const places={...Object.fromEntries(deliveryStates.map(state=>[state.toLowerCase(),state])),...cities};
const place='(?:'+Object.keys(places).sort((a,b)=>b.length-a.length).join('|')+')(?: state)?';
const placePhrase=new RegExp('\\s*\\b(?:in|around|within|across|near)\\s+('+place+'(?:(?:\\s*,\\s*|\\s+)(?:and\\s+|or\\s+|&\\s*)?'+place+')*)\\b');
function placesIn(phrase){
  return [...new Set([...phrase.matchAll(new RegExp('\\b'+place+'\\b','g'))].map(match=>places[match[0]]||places[match[0].replace(/ state$/,'')]))];
}
// {item} when someone is looking for a product to sell (item is empty if they didn't say which), otherwise null.
// Also: states they named, plug when they used that word, and selling when they said it is to sell.
export function productRequest(message){
  let q=String(message||'').toLowerCase().replaceAll('’',"'").replace(/\s+/g,' ').trim();
  const where=q.match(placePhrase),states=where?placesIn(where[1]):[];
  if(where)q=q.replace(where[0],'').trim();
  const source='(?:plug|supplier|wholesaler|vendor|dropshipper)s?';
  const found=(item,selling=/\b(?:re)?sell\b/.test(q)&&!/\b(?:who|that) sell/.test(q))=>services.test(item)?null:
    {item,...(states.length?{states}:{}),...(/\bplug/.test(q)?{plug:true}:{}),...(selling?{selling:true}:{})};
  let match=q.match(new RegExp('\\b'+source+'\\b(?: (?:for|of|who|that|selling|sells?|with|has|have))+ (.+)'));
  if(match&&!/\bmy\b/.test(match[1])&&!/^(?:i|he|she|they|we)\b/.test(match[1]))return found(clean(match[1]));
  match=q.match(new RegExp("\\b(?:find|get|show|give|aks|ask|need|want|know|looking|search|any)\\b(?: (?:me|us|for|to|a|an|the|any|some|good|find|get))* (.*?)\\b"+source+'\\b'));
  if(match&&!/\b(?:my|order|be|become|as|contact|pay|from)\b/.test(match[1]+' '+q.slice(q.indexOf(match[0])+match[0].length,q.indexOf(match[0])+match[0].length+8))){
    const item=clean(match[1]);
    if(item||/\bplug/.test(match[0]))return found(item);
  }
  match=q.match(/\b(?:find|show|get|give|aks|ask|need|want|looking)\b(?: (?:me|us|for|to|find|get|some))* (.+?) (?:that |which )?(?:(?:i|we) (?:can|could) |to )(?:re)?sell\b/)||
    q.match(/\b(?:want|like|love|plan|trying|ready|can i|could i|how (?:do|can) i|help me)\b(?: (?:to|start|begin|be))* (?:re)?sell(?:ing)? (.+)/);
  if(!match||/^(?:my|our|his|her)\b/.test(match[1]))return null;
  const item=clean(match[1]);
  return item?found(item,true):null;
}

const near=(a,b)=>{ // one letter wrong, missing, extra or swapped: "sneeker" finds sneaker
  if(a===b)return true;
  if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;
  let i=0;while(i<a.length&&a[i]===b[i])i++;
  let j=0;while(j<Math.min(a.length,b.length)-i&&a[a.length-1-j]===b[b.length-1-j])j++;
  const left=a.length-i-j,right=b.length-i-j;
  return left<=1&&right<=1||left===2&&right===2&&a[i]===b[i+1]&&a[i+1]===b[i];
};
// What a title is about: the "rack" in "Shoe rack · Black", the "sneaker" in "Air sneakers for men".
const subject=title=>words(String(title).split(/[·,(|–]|\s-\s|\b(?:for|with|by|in)\b/i)[0]).at(-1)||'';
const groupOf=word=>groups.filter(([names])=>names.some(name=>near(stem(name),word)));
// matches: products that are what was asked for, best first. close: others from the same category when there are none.
export function findProducts(item,list=offers){
  const available=list.filter(offer=>offer.stock===undefined||offer.stock===null||offer.stock>0);
  if(!words(item).length)return {matches:available.slice().reverse(),close:[]};
  const scores=new Map(),fallback=new Set();
  for(const part of String(item).split(/,|&|\band\b|\bor\b/)){
    const asked=words(part);if(!asked.length)continue;
    const head=asked.at(-1),related=groupOf(head);
    for(const [,category] of related)fallback.add(category);
    const same=new Set(related.flatMap(([names])=>names.map(stem)));
    for(const offer of available){
      const title=words(offer.title),category=words(offer.category==='Other'?offer.categoryOther:offer.category);
      const about=subject(offer.title);
      const score=near(head,about)?6:same.has(about)?4:title.some(word=>near(head,word))?3:category.some(word=>near(head,word))?2:0;
      if(score)scores.set(offer.id,Math.max(scores.get(offer.id)||0,score+asked.slice(0,-1).filter(word=>title.includes(word)).length));
    }
  }
  const matches=available.filter(offer=>scores.has(offer.id)).sort((a,b)=>scores.get(b.id)-scores.get(a.id));
  return {matches,close:matches.length?[]:available.filter(offer=>fallback.has(offer.category))};
}
// Can this be sold to someone in one of these states? Digital products and ones without set areas go anywhere.
export function deliversTo(offer,states=[]){
  if(!states.length||offer.kind==='digital')return true;
  if(Array.isArray(offer.deliveryRates))return offer.deliveryRates.some(rate=>states.includes(rate.state));
  return !offer.deliveryState||states.includes(offer.deliveryState);
}
export const shortState=state=>state==='Federal Capital Territory'?'Abuja':state;
const listed=(names,word='and')=>names.length<2?names.join(''):names.slice(0,-1).join(', ')+' '+word+' '+names.at(-1);
export const stateNames=(states,word)=>states.length>3?states.length+' states':listed(states.map(shortState),word);
// What a reseller sees: what they asked for that reaches the states they sell in, or an honest "none" and what else could sell.
// selling: ids of what sold most lately, best first. inShop: what they already sell, left out of the suggestions.
export function productAnswer(item,{states=[],selling=[],inShop=new Set(),list=offers}={}){
  const reach=offer=>deliversTo(offer,states),found=findProducts(item,list),matches=found.matches.filter(reach);
  const place=states.length?' in '+stateNames(states,'or'):'';
  if(item&&matches.length)return {text:'I found '+(matches.length===1?'this':'these')+' for “'+item+'”'+(states.length?', delivered'+place.replace(' in ',' to '):'')+'. You don’t buy the stock first.',groups:[{title:'',items:matches.slice(0,5)}],found:matches.length};
  const groups=[],used=new Set(inShop);
  const add=(title,items,most)=>{const fresh=items.filter(offer=>!used.has(offer.id)&&reach(offer)).slice(0,most);for(const offer of fresh)used.add(offer.id);if(fresh.length)groups.push({title,items:fresh});return fresh.length;};
  const open=findProducts('',list).matches;
  if(item)add('Similar products',found.close,2);
  const hot=add('Selling fast',selling.map(id=>open.find(offer=>offer.id===id)).filter(Boolean),3);
  if(!hot)add('Just added',[...open.filter(offer=>offer.version).reverse(),...open.filter(offer=>!offer.version)],3);
  const elsewhere=item?found.matches.length:0,suggest=groups.length?' Here’s what else you could sell.':'';
  const text=!item?'What would you like to sell? Tell me, like “find bags I can sell”'+(groups.length?', or start with one of these.':'.'):
    elsewhere?'I found '+elsewhere+' for “'+item+'”, but '+(elsewhere===1?'it isn’t':'none are')+' delivered'+place+' yet.'+suggest:
    'Nobody has listed “'+item+'”'+place+' yet.'+suggest;
  return {text,groups,found:0};
}
// The products a buyer's question is about, for finding shops that sell them. Not everything when they didn't say what.
export const askedProducts=(item,{states=[],list=offers}={})=>findProducts(item,list).matches.filter(offer=>deliversTo(offer,states)).slice(0,40).map(offer=>offer.id);
// What everyone else is told: only resellers pick products from vendors. Someone who wants to sell is shown the way in;
// anyone else is sent to shops that already sell it. shops is how many were found, or null while still looking.
export function outsiderAnswer(item,{selling=false,vendor=false,plug=false,states=[],shops=null,list=offers}={}){
  const thing=item?'“'+item+'”':'what you want';
  if(selling||vendor){
    const count=item?findProducts(item,list).matches.length:0,all=findProducts('',list).matches.length;
    const waiting=count?(count===1?'There’s 1 product':'There are '+count+' products')+' for “'+item+'” you could sell.':
      (item?'Nobody has listed “'+item+'” yet'+(all?', but there '+(all===1?'is 1 other product':'are '+all+' other products')+' you could sell.':'.'):all?'There '+(all===1?'is 1 product':'are '+all+' products')+' you could sell.':'');
    return {text:[vendor?(plug?'A plug is for resellers.':'Only resellers can pick products from vendors.')+' You can be both, and it’s free.':'',waiting,'Become a reseller to see '+((count||all)===1?'the price and add it':'the prices and add them')+' to your shop. You set your own price and don’t buy the stock first.'+(vendor?'':' It’s free.')].filter(Boolean).join(' ')};
  }
  const only=plug?'A plug is for people who sell':'Picking products from vendors is for resellers',near=states.length?' and deliver'+(shops===1?'s':'')+' to '+stateNames(states,'or'):'';
  const invite='Want to sell '+(item?thing:'things')+' yourself? It’s free, and you don’t buy the stock first.';
  if(shops===null)return {text:only+', but let me find you shops that sell '+thing+'.',invite};
  if(!shops)return {text:only+'. I couldn’t find a shop that sells '+thing+(states.length?' and delivers to '+stateNames(states,'or'):'')+' yet, so you could be the first.',invite};
  return {text:only+', but '+(shops===1?'this shop sells ':'these shops sell ')+thing+near+'. Have a look around.',invite};
}
