import {escapeHTML as esc,pageHeader,sheetFooterActions} from './ui-components.mjs';
import {offerArt} from './commerce-view.mjs';
import {currency,offerById} from './shop-pricing.mjs';
import {orderTime} from './order-view.mjs';
import {welcomePanel,confirmationSheet} from './onboarding-view.mjs';

export function campaignQuickSheet(offer,{end,paused,estimate,backAction},{Icon,Button}){
 const art='<div class="campaign-sheet-photo">'+offerArt(offer,112)+'</div>';
 return {title:'Your Smart Earn campaign',inlineTitle:true,
   body:welcomePanel(paused?'Your campaign is paused':'Your campaign is live',offer.title,art,{Icon,heading:'Campaign details',rows:[
     ['Clock','Ends '+orderTime(end),'Times are shown in Lagos time.'],
     ['TrendingUp',estimate+' estimated per unit','Estimated net earnings at the starting rate.'],
     ['Share2','Bring buyers to your offer',paused?'Resume in Smart Earn to take new orders.':'Share your campaign link so buyers can shop at the offer price.']
   ]}),
   actions:sheetFooterActions(Button('Back',backAction,'quiet')+(paused?'':Button('Share campaign','earn-campaign-link','primary','Share2')))};
}

const stateNames={active:'Active',paused:'Paused',cancelled:'Cancelled',ended:'Ended'};
const actionNames={pause:'Pause campaign',resume:'Resume campaign',extend:'Extend by 7 days',cancel:'Cancel campaign'};
const commandNotes={
 pause:'Your campaign link won’t accept new orders until you resume. The end date stays the same.',
 resume:'Buyers can order through your campaign link again.',
 extend:'Add seven days to the current end date. The price, fees and progress stay the same. You can extend once.',
 cancel:'This permanently closes the campaign link to new orders. You can still view your results and existing orders.'
};
const amount=kobo=>currency((kobo||0)/100);
export const campaignIsOpen=item=>item&&['active','paused'].includes(item.status);
const productFor=item=>item.offer||offerById(item.product);
const badge=item=>`<span class="campaign-status" data-state="${esc(item.status)}">${esc(stateNames[item.status]||'Ended')}</span>`;
const productImage=offer=>offerArt(offer,68);

function progress(item,offer){
 const target=offer.smartEarn?.threshold;
 if(!target)return '';
 const current=item.units||0;
 const label=current>=target?'Higher commission rate unlocked':current+' of '+target+' units toward the higher rate';
 return `<div class="campaign-progress"><span>${label}</span><progress value="${Math.min(current,target)}" max="${target}" aria-label="Units toward the higher commission rate"></progress></div>`;
}

export function campaignCard(item,{Icon},compact=false){
 const offer=productFor(item);
 if(!offer)return '';
 return `<button class="campaign-summary" type="button" data-action="earn-campaign-detail:${item.id}">
  <span class="campaign-summary-heading">${productImage(offer)}<span><strong>${esc(offer.title)}</strong><small>${campaignIsOpen(item)?'Ends ':'Scheduled end '}${esc(orderTime(item.ends))}</small></span>${badge(item)}</span>
  ${compact?'':`<span class="campaign-summary-metrics"><span><strong>${item.units||0}</strong><small>Units sold</small></span><span><strong>${amount(item.earningsKobo)}</strong><small>Net earnings</small></span></span>${progress(item,offer)}`}
  <span class="campaign-summary-link">View campaign ${Icon('ChevronRight')}</span>
 </button>`;
}

export function campaignManageSheet(item,command,{Button,Icon}){
 if(!campaignIsOpen(item))return {title:'Campaign ended',body:'<p>You can still view its results and existing orders.</p>'};
 const choose=item.status==='paused'?'resume':'pause';
 if(!Object.hasOwn(actionNames,command)){
  return {title:'Manage campaign',body:`<div class="campaign-manage-options">
  ${Button(actionNames[choose],'earn-campaign-command:'+choose,'quiet')}
  ${item.extended?'':Button(actionNames.extend,'earn-campaign-command:extend','quiet')}
  ${Button(actionNames.cancel,'earn-campaign-command:cancel','quiet')}</div>`};
 }
 return confirmationSheet({title:actionNames[command],icon:command==='cancel'?'CircleAlert':command==='extend'?'Clock':'TrendingUp',
  message:commandNotes[command],status:'<p class="field-error" data-campaign-error role="status"></p>',
  actions:Button('Back','earn-campaign-command:options','quiet')+Button(command==='cancel'?'Cancel campaign':'Confirm','earn-campaign-apply','primary')},Icon);
}

export function campaignDetails(item,draft,video,{Icon,IB,Button,Fact},archive=''){
 const header=pageHeader({title:'Campaign details',back:'earn-campaign-back',backLabel:'Back to Smart Earn',className:'commerce-heading'},{IB});
 const offer=item&&productFor(item);
 if(!offer)return `<section class="commerce-page">${header}<p class="muted" role="status">Campaign details are unavailable.</p></section>`;
 const live=campaignIsOpen(item);
 const preview=video?`<video controls playsinline src="${esc(video.url)}"></video>${video.generated?`<a class="button quiet" href="${esc(video.url)}" download="kamso-campaign.${video.extension}">Download video</a>`:''}`:'';
 return `<section class="commerce-page commerce-item-page campaign-details">${header}<div class="commerce-item-scroll campaign-detail-scroll">
  <section class="campaign-summary campaign-detail-hero"><div class="campaign-summary-heading">${productImage(offer)}<div><h2>${esc(offer.title)}</h2><small>${live?'Ends ':'Scheduled end '}${esc(orderTime(item.ends))}</small></div>${badge(item)}</div>${progress(item,offer)}</section>
  <section class="order-card campaign-performance"><h2>Performance</h2><div class="campaign-stat-grid">
   ${[['Net earnings',amount(item.earningsKobo)],['Orders',item.orders||0],['Units sold',item.units||0]].map(([label,value])=>`<div><strong>${value}</strong><small>${label}</small></div>`).join('')}
  </div><p class="small muted">Earnings reflect recorded fees and are separate from your wallet balance.</p></section>
  <section class="order-card campaign-terms"><h2>Campaign terms</h2><dl>
   ${Fact('Started',orderTime(item.started))}${Fact('Scheduled end',orderTime(item.ends))}${Fact('Kamso fee',(item.fee_percent??25)+'% of your share')}
  </dl></section>
  <section class="order-card campaign-studio" data-campaign-studio="${item.id}"><h2>UGC Studio</h2>
   <p class="small muted">Write your own copy, make a product video, or preview a clip you recorded.</p>
   <div class="studio-field"><label for="studio-headline">Video headline</label><input id="studio-headline" data-studio-field="headline" maxlength="70" value="${esc(draft.headline)}"></div>
   <div class="studio-field"><label for="studio-script">Script</label><textarea id="studio-script" data-studio-field="script" rows="3" maxlength="600">${esc(draft.script)}</textarea></div>
   <div class="studio-field"><label for="studio-caption">Caption</label><textarea id="studio-caption" data-studio-field="caption" rows="3" maxlength="600">${esc(draft.caption)}</textarea></div>
   <div class="campaign-studio-actions">${Button('Copy caption','earn-studio-copy','quiet','Copy')}
   ${live?Button('Create product video','earn-studio-create','quiet'):''}
   <label class="button quiet studio-upload">Choose a video<input type="file" accept="video/*" data-studio-file></label></div>
   <div class="campaign-studio-actions" data-studio-archive>${archive}</div><div class="campaign-video-preview" data-studio-video>${preview}</div>
   <p class="small muted" data-studio-status role="status"></p>
  </section></div>
  ${live?`<footer class="floating-action-bar campaign-detail-actions"><div class="action-bar-buttons">
   ${item.status==='active'?Button('Share link','earn-campaign-link:'+item.id,'quiet','Share2'):''}
   ${Button('Manage campaign','earn-campaign-manage:'+item.id,'primary')}</div></footer>`:''}
 </section>`;
}


export function initialDraft(item,name){
 const product=productFor(item)?.title.split(' · ')[0]||'this product';
 return {headline:product,script:`Show ${product} in use. Explain what you like about it, then tell viewers where to find it.`,
  caption:`Shop ${product} with ${name||'me'}. Available through my Smart Earn campaign.`};
}

async function productArtwork(offer,headline,brand){
 const photo=offer.version&&!offer.photo?null:new Image();
 if(photo){photo.src=offer.photo||'./assets/products/'+offer.id+'.jpg';await photo.decode();}
 const logo=brand?.logo?new Image():null;
 if(logo){logo.src=brand.logo;await logo.decode();}
 const canvas=document.createElement('canvas');
 canvas.width=480;canvas.height=640;
 const context=canvas.getContext('2d');
 await document.fonts?.load('700 27px PlusJakartaSans');
 const draw=ratio=>{
  const size=480+36*ratio;
  context.fillStyle=brand?.color||'#211438';
  context.fillRect(0,0,480,640);
  if(brand?.color){context.fillStyle='rgba(0,0,0,.55)';context.fillRect(0,0,480,640);}
  if(photo)context.drawImage(photo,(480-size)/2,(480-size)/2,size,size);
  else{
   context.fillStyle=brand?.color||'#6f47b5';context.fillRect(40,40,400,413);
   context.fillStyle='#f0e6ff';context.font='bold 70px PlusJakartaSans, system-ui';context.fillText(offer.format||'Product',90,270,290);
  }
  context.fillStyle='#fff';
  context.font='bold 27px PlusJakartaSans, system-ui';
  const words=headline.trim().split(/\s+/);
  let line='',y=524;
  for(const word of words){
   const next=line?line+' '+word:word;
   if(line&&context.measureText(next).width>416){context.fillText(line,32,y,416);y+=33;line=word;}
   else line=next;
  }
  context.fillText(line,32,y,416);
  if(logo){
   const scale=Math.min(32/logo.width,32/logo.height);
   context.drawImage(logo,32,592,logo.width*scale,logo.height*scale);
  }
  context.fillStyle='#fff';context.font='17px PlusJakartaSans, system-ui';
  context.fillText(brand?.name||'Kamso',logo?76:32,613,logo?372:416);
 };
 return {canvas,draw};
}

export async function productFlyer(offer,headline,brand){
 const {canvas,draw}=await productArtwork(offer,headline,brand);
 draw(0);
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Could not create the flyer.')),'image/png'));
}

export async function productVideo(offer,headline,brand,duration=5000){
 if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)throw Error('Video export is unavailable in this browser.');
 const {canvas,draw:drawFrame}=await productArtwork(offer,headline,brand);
 drawFrame(0);
 const stream=canvas.captureStream(24);
 try{
  const recorder=new MediaRecorder(stream);
  const chunks=[];
  const done=new Promise((resolve,reject)=>{
   recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
   recorder.onstop=()=>resolve(new Blob(chunks,{type:recorder.mimeType}));
   recorder.onerror=()=>reject(Error('Could not create the video.'));
  });
  recorder.start();
  await new Promise(resolve=>{
   const start=performance.now();
   function draw(time){
    const ratio=Math.min((time-start)/duration,1);
    drawFrame(ratio);
    if(ratio<1)requestAnimationFrame(draw);else resolve();
   }
   requestAnimationFrame(draw);
  });
  if(recorder.state==='recording')recorder.stop();
  const blob=await done;
  if(!blob.size)throw Error('Could not create the video.');
  return blob;
 }finally{
  stream.getTracks().forEach(track=>track.stop());
 }
}
