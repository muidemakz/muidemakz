import {scenarios} from './chat-preview-data.mjs?v=chat-orders-2';
import {escapeHTML as esc} from './ui-components.mjs';
import {renderIcon as icon} from './icon-view.mjs';

const root=document.querySelector('#preview');
const groups={W:'Wallet and bills',A:'Account and Earn setup',R:'Reseller and Smart Earn',V:'Vendor tools',O:'Orders and returns',B:'Buyer and cart',X:'Input and settlement',N:'Activity cards'};
const reviewLabels={ok:'OK',revision:'Needs revision',updated:'Updated'};
const reviewKey='kamso-chat-scenario-reviews-v1';
let query='',group='',reviewFilter='',updatesOnly=false,listScroll=0;
const scenarioUpdates={
  W01:'Recipient shortcuts in the mobile number field',W02:'Recipient shortcuts, bundle picker and payment success',W03:'Bundle picker and payment success',
  W04:'Start one purchase at a time',W10:'Transaction filters, history and latest receipt',
  W12:'Check an interrupted payment and open its receipt',W13:'Edit the amount and suggest a network from the recipient number',W15:'Bill payment alternatives and airtime recipient shortcuts',W16:'Bank beneficiaries inside the account number field',
  A06:'Inline email verification with a compact Skip action',A07:'Security and notification shortcuts',A09:'Account support shortcut',
  O05:'Sample return, support and download actions',O06:'Bought Orders with sample purchases',R01:'My Shop cards and Smart Earn offer',R02:'Catalogue cards and shop pricing',R03:'Profit sharing cards, shop pricing and Smart Earn',V01:'Inventory cards with stock counts',N04:'Inline email verification and success animation'
};
const chatOnlyUpdates={};
function updateBadge(id){
  const detail=scenarioUpdates[id]||chatOnlyUpdates[id];
  return detail?'<small class="scenario-build-update"><span class="scenario-status" data-status="updated">'+(scenarioUpdates[id]?'Updated for review':'Updated in Chat')+'</span> '+esc(detail)+'</small>':'';
}
function readReviews(){
  try{
    const data=JSON.parse(localStorage.getItem(reviewKey)||'{}');
    return Object.fromEntries(scenarios.filter(row=>Object.hasOwn(reviewLabels,data?.[row.id])).map(row=>[row.id,data[row.id]]));
  }catch{return {};}
}
const notesKey='kamso-chat-scenario-notes-v1';
function readNotes(){
  try{return JSON.parse(localStorage.getItem(notesKey)||'{}')||{};}
  catch{return {};}
}
let reviews=readReviews();
let reviewNotes=readNotes();
function reviewControls(row){
  const current=reviews[row.id];
  const button=(status,label)=>'<button type="button" class="button quiet" data-review-id="'+row.id+'" data-review-status="'+status+'" aria-label="'+label+' for '+row.id+'" aria-pressed="'+(current===status)+'">'+label+'</button>';
  return '<div class="scenario-review" role="group" aria-label="Review '+row.id+'"><span class="scenario-status" data-status="'+(current||'unreviewed')+'">'+(reviewLabels[current]||'Unreviewed')+'</span>'+button('ok','OK')+button('revision','Needs revision')+(current==='revision'||current==='updated'?button('updated','Updated'):'')+'</div>'+
    (current==='revision'||reviewNotes[row.id]?'<label class="scenario-note">Revision notes<span class="sr-only"> for '+row.id+'</span><textarea rows="3" data-review-note="'+row.id+'" placeholder="Paste or type what needs to change" aria-describedby="review-note-'+row.id+'">'+esc(reviewNotes[row.id]||'')+'</textarea><small id="review-note-'+row.id+'" role="status">Saves automatically in this browser</small></label>':'');
}
function notifyReview(text){
  const note=root.querySelector('#preview-review-notice');
  if(note){note.hidden=false;note.textContent=text;}
}
function changeReview(id,status){
  if(!scenarios.some(row=>row.id===id)||!Object.hasOwn(reviewLabels,status))return;
  const latest=readReviews();
  if(status==='updated'&&!['revision','updated'].includes(latest[id]))return;
  const next={...latest,[id]:status};
  try{localStorage.setItem(reviewKey,JSON.stringify(next));}
  catch{notifyReview('Could not save '+id+'. Check that browser storage is available.');return;}
  reviews=next;
  filter();
  const note=status==='revision'&&root.querySelector('[data-review-note="'+id+'"]');
  if(note)note.focus();
  else root.querySelector('[data-review-id="'+id+'"][data-review-status="'+status+'"]')?.focus({preventScroll:true});
  notifyReview(id+' marked '+reviewLabels[status]+'.');
}
async function copyReviewSummary(){
  const summary=scenarios.filter(row=>reviews[row.id]).map(row=>row.id+' · '+reviewLabels[reviews[row.id]]+' · '+row.prompt+' · '+new URL('#'+row.id,location.href).href+(reviewNotes[row.id]?.trim()?'\nRevision notes: '+reviewNotes[row.id].trim():'')).join('\n\n');
  if(!summary){notifyReview('Mark a scenario to create a review summary.');return;}
  try{await navigator.clipboard.writeText(summary);notifyReview('Review summary copied. Paste it into the chat with your feedback.');}
  catch{
    const target=root.querySelector('#preview-review-copy');
    if(target){target.hidden=false;target.value=summary;target.focus();target.select();}
    notifyReview('Copy the selected review summary and paste it into the chat.');
  }
}

const search=()=>scenarios.filter(row=>(!updatesOnly||Object.hasOwn(scenarioUpdates,row.id)||Object.hasOwn(chatOnlyUpdates,row.id))&&(!group||row.id.startsWith(group))&&(!reviewFilter||(reviewFilter==='unreviewed'?!reviews[row.id]:reviews[row.id]===reviewFilter))&&query.toLowerCase().trim().split(/\s+/).every(term=>Object.values(row).join(' ').toLowerCase().includes(term)));
const bubble=(role,text,extra='')=>'<div class="message '+role+'"><div class="bubble"><p>'+esc(text)+'</p>'+extra+'</div></div>';
const previewType=id=>appScenarios.has(id)?'Aksistant form':samplePaths[id]?'Interactive sample':'Conversation example';
function rows(){
  const items=search();
  return items.length?items.map(row=>'<article class="scenario-row"><a class="update-row" href="#'+row.id+'">'+icon(({N01:'ShoppingBag',N02:'ArrowDownLeft',N03:'RotateCcw',N04:'Mail'})[row.id]||'MessageCircle')+'<span>'+esc(row.prompt)+'<small>'+row.id+' · '+esc(groups[row.id[0]])+' · '+previewType(row.id)+'</small>'+updateBadge(row.id)+'</span>'+icon('ChevronRight')+'</a>'+reviewControls(row)+'</article>').join(''):'<div class="empty"><h2>No matching scenarios</h2><p>Try a different phrase or category.</p></div>';
}
const examples={
  A02:[['Personal verification','Completed'],['Reseller agreement','Next'],['Shop access','Locked']],
  A03:[['Personal verification','Completed'],['Business verification','Next'],['Vendor agreement','Locked']],
  A04:[['Tier 1','Completed'],['Tier 2','Next'],['Tier 3','Locked']],
  W04:[['Airtime','₦100 · Ready for review'],['Data','100 MB · Queued'],['Voice','30 minutes · Queued']],
  W12:[['Reference','SAMPLE2000'],['Payment status','Pending']],
  R12:[['Period','Past month · Lagos time'],['Orders','3'],['Units sold','28'],['Net earnings','₦10,500']],
  V02:[['Current role','Reseller'],['Listing access','Vendor setup required']],
  B03:[['Shop','Shop A'],['Product','Rice · 5 kg'],['Quantity','2'],['Subtotal','₦18,000']],
  B04:[['Rice','1 × ₦9,000'],['Delivery','₦500'],['Total','₦9,500']],
  B05:[['Items','₦9,000'],['Delivery','₦500'],['Total to review','₦9,500']],
  N01:[['Order','#SAMPLE102'],['Items','Vacuum flask × 2'],['Status','Awaiting dispatch']],
  N02:[['Reference','SAMPLE5000'],['Amount credited','₦5,000'],['Status','Successful']],
  N03:[['Order','#SAMPLE101'],['Reason','Damaged item'],['Status','Awaiting decision']]
};
function previewDetail(row,selected,step){
  const facts=row.id==='R07'?(selected===0?[['Product','Vacuum flask'],['Campaign price','₦5,000'],['Shared profit per unit','₦2,500'],['Your starting share','20% · ₦500 before fees']]:[['Product','Dot grid notebook'],['Campaign price','₦3,000']]):examples[row.id];
  return '<section class="event-card preview-detail"><h2>'+esc(row.actions[selected])+'</h2>'+
    (facts?'<dl>'+facts.map(([label,value])=>'<div class="statement-row"><dt>'+esc(label)+'</dt><dd>'+esc(step==='confirmed'&&["A02","A03","A04"].includes(row.id)&&value==='Next'?'Completed':step==='confirmed'&&value==='Locked'&&['A03','A04'].includes(row.id)?'Next':step==='confirmed'&&row.id==='A02'&&value==='Locked'?'Available':value)+'</dd></div>').join('')+'</dl>':'')+
    (row.id==='A02'?'<p>Review and accept the reseller agreement to finish setup.</p>':picturedOffers.has(row.id)?'<p>Review the campaign terms before accepting.</p>':'<p>'+esc(row.detail)+'</p>')+'</section>';
}
const appScenarios=new Set(['W01','W02','W03','W04','W05','W06','W07','W08','W09','W10','W11','W12','W13','W14','W15','W16','W17','O02','X01','X02','A06','A07','A09','O05','O06','R01','R02','R03','V01','N04']);
const picturedOffers=new Set(['R07','R08']);
const productRows=(row)=>row.actions.map((label,i)=>{
  if(!picturedOffers.has(row.id))return '<a class="button quiet" href="#'+row.id+'/'+i+'">'+esc(label)+'</a>';
  const file=i?'journal':'flask';
  return '<a class="preview-product" href="#'+row.id+'/'+i+'"><img src="./assets/products/'+file+'.jpg" alt=""><span><strong>'+esc(label)+'</strong><small>Review offer</small></span>'+icon('ChevronRight')+'</a>';
}).join('');
const samplePaths={
  A03:{title:'Business verification',terms:'Enter the sample business name and attach a sample registration document. After verification, the vendor agreement becomes available.',field:'Registered business name',file:'Sample registration document',confirm:'Complete sample verification',done:'Business verification completed in this sample. The vendor agreement is next.',cancel:'Business verification is still to do.'},
  A04:{title:'Tier 2 identity verification',terms:'Add the sample ID and submit it for the identity check.',field:'Sample ID reference',file:'Sample identity document',confirm:'Verify sample identity',done:'Tier 2 verification completed. Tier 3 is now available.',cancel:'Tier 2 verification remains to do.'},
  A02:{title:'Reseller agreement',terms:'Fulfil your seller responsibilities, describe products accurately, and follow Aksistant’s order and return rules. Review the agreement before selling as a reseller.',confirm:'Accept agreement',done:'Agreement accepted. Your reseller setup is complete. You can now browse Catalogue.',cancel:'Agreement left unsigned. You can return to setup later.'},
  R07:{title:'Review Smart Earn offer',terms:'The campaign runs for seven days. Buyers see the campaign price while it is active. Your share comes from the vendor’s shared profit, with any applicable Aksistant fee shown at review.',confirm:'Accept offer',done:'Offer accepted. Your sample Smart Earn campaign is active.',cancel:'Offer declined. Your regular shop price stays in place.'},
  R08:{title:'Review selected offer',terms:'Your shop can run one active campaign at a time. Review the price, profit share and campaign duration before accepting.',confirm:'Accept offer',done:'Offer accepted. Your sample Smart Earn campaign is active.',cancel:'Offer cancelled. No new campaign was started.'},
  O03:{title:'Confirm dispatch',terms:'You are marking order #SAMPLE102 as In transit. The buyer will see the new status in tracking.',confirm:'Mark in transit',done:'Order #SAMPLE102 is now in transit.',cancel:'Dispatch update cancelled. The order is still awaiting dispatch.'},
  O05:{title:'Request a return',terms:'This sample return covers the whole order. Review the details before sending it for a decision.',field:'Reason for returning the order',confirm:'Submit return request',done:'Return request submitted for sample order #SAMPLE101. Its status is awaiting review.',cancel:'Return cancelled. No request was created.'},
  B05:{title:'Confirm sample checkout',terms:'Pay ₦9,500 for one pack of rice and delivery to Eti Osa. Stock and delivery will be rechecked before payment.',field:'Delivery address',confirm:'Confirm sample payment',done:'Sample payment successful. Your receipt reference is SAMPLE-PAY-001.',cancel:'Checkout cancelled. Your cart is still available.'}
};
function render(){
  const [id,choice,step]=location.hash.slice(1).split('/');
  const row=scenarios.find(item=>item.id===id);
  const selected=choice===undefined?-1:Number(choice);
  const hasChoice=row&&Number.isInteger(selected)&&selected>=0&&selected<row.actions.length;
  const flow=samplePaths[id];
  root.innerHTML='<header class="header preview-header"><a class="icon-button" href="'+(row?'#':'./')+'" aria-label="'+(row?'All scenarios':'Back to Aksistant')+'">'+icon('ArrowLeft')+'</a><div><strong>'+(row?'Conversation preview':'Chat scenarios')+'</strong><small>Sample data · No live actions</small>'+(row?updateBadge(row.id):'')+'</div></header>'+
    (appScenarios.has(id)?'<iframe class="preview-app-frame" title="Interactive sample Aksistant conversation" allow="camera" src="./index.html?chatScenario='+id+'"></iframe>':row?'<section class="thread preview-thread" tabindex="-1" aria-label="Sample conversation">'+bubble('user',row.prompt)+bubble('assistant',row.reply,'<div class="preview-actions">'+productRows(row)+'</div>')+
      (hasChoice?bubble('user',row.actions[selected])+bubble('assistant',row.follow?.[selected]||'Here’s what opens next.',previewDetail(row,selected,step)+(flow&&!step?'<div class="preview-actions"><button class="button primary" type="button" data-review-flow> '+esc(id==='A02'?'Read agreement':id==='A04'?'Open verification form':id==='A03'?'Continue':flow.title)+'</button></div>':'')):'')+(flow&&['confirmed','cancelled'].includes(step)?bubble('assistant',step==='confirmed'?flow.done:flow.cancel):'')+'</section>':
      '<section class="preview-browser"><div class="preview-review-bar"><p>Saved in this browser</p><button type="button" class="button quiet" data-copy-reviews>Copy review summary</button></div><p id="preview-review-notice" class="preview-review-notice" role="status" hidden></p><textarea id="preview-review-copy" aria-label="Review summary" readonly hidden></textarea><label class="activity-search">'+icon('Search')+'<input id="preview-search" type="search" placeholder="Search prompts, for example rice" aria-label="Search scenarios" value="'+esc(query)+'"></label><label class="preview-category">Category <select id="preview-group"><option value="">All categories</option>'+Object.entries(groups).map(([id,label])=>'<option value="'+id+'" '+(group===id?'selected':'')+'>'+label+'</option>').join('')+'</select></label><label class="preview-category">Review status <select id="preview-status"><option value="">All statuses</option>'+Object.entries({unreviewed:'Unreviewed',...reviewLabels}).map(([value,label])=>'<option value="'+value+'" '+(reviewFilter===value?'selected':'')+'>'+label+'</option>').join('')+'</select></label><label class="preview-updates-filter"><input type="checkbox" id="preview-updates" '+(updatesOnly?'checked':'')+'> Show updated scenarios</label><p id="preview-count" role="status">'+search().length+' scenarios</p><div id="preview-results">'+rows()+'</div></section>');
  if(row&&!appScenarios.has(id)){
    const thread=root.querySelector('.thread');
    thread.focus({preventScroll:true});
    if(hasChoice)thread.scrollTop=thread.scrollHeight;
  }else if(!row)root.querySelector('.preview-browser').scrollTop=listScroll;
}
function filter(){
  root.querySelector('#preview-results').innerHTML=rows();
  root.querySelector('#preview-count').textContent=search().length+' scenarios';
}
root.addEventListener('input',event=>{
  const field=event.target;
  if(field.id==='preview-search'){query=field.value;filter();return;}
  const id=field.dataset.reviewNote;
  if(!id)return;
  const next={...readNotes()};
  if(field.value)next[id]=field.value;
  else delete next[id];
  reviewNotes=next;
  const feedback=field.nextElementSibling;
  try{
    localStorage.setItem(notesKey,JSON.stringify(next));
    feedback.textContent='Saved in this browser';
  }catch{feedback.textContent='Could not save. Copy your notes before leaving this page.';}
});
root.addEventListener('change',event=>{if(event.target.id==='preview-updates'){updatesOnly=event.target.checked;filter();return;}if(event.target.id==='preview-group'){group=event.target.value;filter();}if(event.target.id==='preview-status'){reviewFilter=event.target.value;filter();}});
root.addEventListener('click',event=>{
  const review=event.target.closest('[data-review-id]');
  if(review){changeReview(review.dataset.reviewId,review.dataset.reviewStatus);return;}
  if(event.target.closest('[data-copy-reviews]')){void copyReviewSummary();return;}
  if(event.target.closest('[data-review-flow]')){
    const [id,choice]=location.hash.slice(1).split('/');
    const flow=samplePaths[id];
    const dialog=document.createElement('dialog');
    dialog.className='sheet preview-flow-dialog';
    dialog.setAttribute('aria-labelledby','sample-flow-title');
    dialog.innerHTML='<form method="dialog"><header class="sheet-header"><h2 id="sample-flow-title">'+esc(flow.title)+'</h2></header><div class="sheet-body"><p>'+esc(flow.terms)+'</p>'+
      (id==='A02'?'<label class="preview-agreement"><input type="checkbox" required> I’ve read and accept the reseller agreement</label>':'')+
      (flow.field?'<label>'+esc(flow.field)+'<input class="text-input" required placeholder="Enter sample details"></label>':'')+
      (flow.file?'<label>'+esc(flow.file)+'<input type="file" required accept="image/*,.pdf"></label>':'')+
      '</div><footer class="sheet-footer"><button class="button quiet" formnovalidate value="cancelled">Cancel</button><button class="button primary" value="confirmed">'+esc(flow.confirm)+'</button></footer></form>';
    dialog.addEventListener('close',()=>{
      const outcome=dialog.returnValue||'cancelled';
      dialog.remove();
      location.hash=id+'/'+choice+'/'+outcome;
    },{once:true});
    root.append(dialog);dialog.showModal();return;
  }
  if(event.target.closest('#preview-results a'))listScroll=root.querySelector('.preview-browser').scrollTop;
});
window.addEventListener('storage',event=>{if([reviewKey,notesKey,null].includes(event.key)){reviews=readReviews();reviewNotes=readNotes();if(root.querySelector('#preview-results')&&!document.activeElement?.matches('[data-review-note]'))filter();}});
window.addEventListener('hashchange',render);
render();
