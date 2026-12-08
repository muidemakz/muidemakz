import {escapeHTML as esc} from './ui-components.mjs';

const shortcutLimit=7;
const standardShortcuts=[
 ['send','Send money','Send','wpage:send'],
 ['bills','Pay bills','ReceiptText','wpage:electricity'],
 ['airtime','Buy airtime','Phone','wpage:data'],
 ['data','Buy data','Wifi','wpage:data:plans'],
 ['fund','Fund wallet','Plus','add-money'],
 ['orders','Orders','ShoppingBag','dock:orders'],
 ['transactions','Activity','Clock','transactions'],
 ['statement','Statement','FileText','range']
];
export function chatShortcutOptions(role,hasShop){
 const seller=role?[
  ...(hasShop?[
    ['link',role==='vendor'?'Create order link':'Create payment link','Link','order-links-new'],
    ['share','Share store link','Share2',role==='vendor'?'vendor-preview-link':'earn-share']
  ]:[]),
  role==='vendor'?['listing','Add listing','Plus','earn-vendor-listing']:['catalogue','Catalogue','ShoppingBag','earn-open-catalogue'],
  ...(role==='reseller'?[['smart','Smart Earn','TrendingUp','earn-product-campaign']]:[])
 ]:[];
 return [...standardShortcuts,...seller];
}
export function chatShortcutSelection(raw,role,hasShop){
 const valid=new Set(chatShortcutOptions(role,hasShop).map(([id])=>id));
 const defaults=role?['send','bills','airtime','data','fund',hasShop?'link':'orders',role==='vendor'?'listing':'catalogue']:standardShortcuts.slice(0,shortcutLimit).map(([id])=>id);
 try{
   const saved=JSON.parse(raw);
   if(Array.isArray(saved))return [...new Set(saved)].filter(id=>valid.has(id)).slice(0,shortcutLimit);
 }catch{}
 return defaults;
}
const shortcutTile=(label,icon,action,Icon,attrs='',remove=false)=>'<button type="button" class="chat-shortcut-tile" data-action="'+action+'" '+attrs+'>'+(remove?'<span class="chat-shortcut-remove" aria-hidden="true">'+Icon('X')+'</span>':'')+'<span class="chat-shortcut-icon" aria-hidden="true">'+Icon(icon)+'</span><span>'+esc(label)+'</span></button>';

const chatPrompts={
 send:'Send money',bills:'Pay bills',airtime:'Buy airtime',data:'Buy data',
 fund:'How do I fund my wallet?',link:'Create payment link',share:'Share store link',
 listing:'Add a listing',catalogue:'Browse catalogue',smart:'Start Smart Earn',
 statement:'Get statement'
};
export function chatShortcutPills(role,hasShop,selection,Icon){
 const options=chatShortcutOptions(role,hasShop);
 const selected=selection.flatMap(id=>options.filter(option=>option[0]===id));
 return selected.map(([id,label,icon,action])=>{
   const prompt=chatPrompts[id];
   const target=prompt?'data-prompt="'+esc(role==='vendor'&&id==='link'?'Create order link':prompt)+'"':'data-action="'+action+'"';
   return '<button type="button" class="suggestion-chip" '+target+'>'+Icon(icon)+esc(label)+'</button>';
 }).join('');
}
export function chatShortcutMore(Icon){
 return '<button type="button" class="suggestion-chip chat-shortcut-more" data-action="chat-shortcuts" aria-haspopup="dialog">'+Icon('MoreHorizontal')+'More</button>';
}
export function chatShortcutSheet(role,hasShop,selection,{Icon,Button}){
 const options=chatShortcutOptions(role,hasShop);
 return {title:'Quick actions',body:
   '<section class="chat-shortcut-picker"><h3>Selected <small>'+selection.length+' of '+shortcutLimit+'</small></h3>'+
   '<p class="small muted">'+(selection.length===shortcutLimit?'Remove a shortcut to make room for another.':'Choose up to seven actions for chat.')+'</p>'+
   (selection.length?'<div class="chat-shortcut-grid">'+selection.map(id=>{
     const [,label,icon]=options.find(option=>option[0]===id);
     return shortcutTile(label,icon,'chat-shortcut-toggle:'+id,Icon,'aria-label="Remove '+esc(label)+'"',true);
   }).join('')+'</div>':'<p class="small muted">Choose an action below to add it.</p>')+
   '</section><section class="chat-shortcut-picker"><h3>All actions</h3><div class="chat-shortcut-grid">'+options.map(([id,label,icon])=>{
     const picked=selection.includes(id);
     return shortcutTile(label,icon,'chat-shortcut-toggle:'+id,Icon,'aria-pressed="'+picked+'"'+(!picked&&selection.length===shortcutLimit?' disabled':''));
   }).join('')+'</div></section>',
   actions:Button('Cancel','close','quiet')+Button('Save actions','chat-shortcuts-save','primary')};
}
