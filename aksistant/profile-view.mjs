import {pageHeader,escapeHTML as esc} from './ui-components.mjs';
import {icon3d} from './icon3d.mjs?v=3d7';
import {TIERS,TOP_TIER,tierLabel,initials,AVATARS,maskContactEmail,maskContactPhone} from './profile-model.mjs';
export function profilePage(p,tab,theme,{Icon,IB,Button},sellerEntry,brandRoles=[],payoutSummary='Where your earnings are paid',sandboxNote=true){
 const row=(title,detail,icon,action)=>`<button class="profile-row" data-action="${action}"><span class="profile-row-icon">${Icon(icon)}</span><span class="profile-row-copy"><strong>${title}</strong><small>${esc(detail)}</small></span>${Icon('ChevronRight')}</button>`;
 const toggle=(title,detail,icon,key,on)=>`<button class="profile-row" role="switch" aria-checked="${on}" data-action="profile-toggle:${key}"><span class="profile-row-icon">${Icon(icon)}</span><span><strong>${title}</strong><small>${detail}</small></span><span class="switch ${on?'on':''}" aria-hidden="true"></span></button>`;
 const progress=()=>`<div class="tier-progress" role="img" aria-label="Tier ${p.tier} of ${TOP_TIER}">${TIERS.filter(t=>t.id>0).map(t=>`<span class="${t.id<=p.tier?'on':''}"></span>`).join('')}</div>`;
 // Header rows: what is on the account, each with its own status.
 const pill=(status,label=status)=>`<span class="verification-pill" data-status="${status}">${label}${status==='Completed'?' <span aria-hidden="true">✓</span>':''}</span>`;
 const contact=(icon,text,status,action='')=>{const tag=action?'button':'div';return `<${tag} class="profile-contact-row"${action?` type="button" data-action="${action}"`:''}>${Icon(icon)}<span class="profile-contact-text">${text}</span>${status}</${tag}>`;};
 const contacts=()=>{
  const email=!p.email?pill('Add'):p.emailVerified===false?pill('Pending','Unverified'):pill('Completed','Verified');
  return '<div class="profile-contact-details">'+contact('Phone',esc(maskContactPhone(p.phone)),p.phone?pill('Completed','Verified'):pill('Add'))+
   contact('Mail',esc(maskContactEmail(p.email)),email,!p.email||p.emailVerified===false?'preview-email':'')+
   (p.tier===TOP_TIER?contact('ShieldCheck',`Tier ${p.tier}`,pill('Completed','Verified')):'')+'</div>';
 };
 // While tiers remain, verification opens the checklist. Once all are done it is only the badge row above.
 const verification=()=>p.tier===TOP_TIER?'':`<button class="profile-tier" data-action="profile-tiers"><span class="profile-tier-icon">${Icon('ShieldCheck')}</span><span class="profile-tier-copy"><small>Verification</small><strong>${tierLabel(p.tier)}</strong></span><span class="profile-tier-go">${Icon('ChevronRight')}</span>${progress()}</button><p class="profile-tier-note">View requirements for your next tier.</p>`;
 if(tab==='tiers'){
   const complete=p.tier===TOP_TIER;
   const state=id=>p.tier>=id?'Completed':p.tier===id-1?'Ongoing':'Locked';
   const emailVerified=Boolean(p.email)&&p.emailVerified===true;
   const steps=[
     [1,'Phone','Phone number','Used to secure your account',p.phone?'Completed':'Not started'],
     [1,'Mail','Account email','Optional. Add it and confirm it with a code.',emailVerified?'Completed':p.email&&p.emailVerified===false?'Unverified':'Not added'],
     // One step: the selfie is taken straight after the BVN and matched to its photo.
     [1,'ShieldCheck','BVN and selfie','Your legal name comes from your BVN. A selfie confirms it’s you.',state(1)],
     [2,'ShieldCheck','NIN','Must match your BVN name and face',state(2)],
     [3,'Home','Residential address','Provide proof of your address',state(3)],
     [3,'FileText','Source of funds','Explain where your funds come from',state(3)]
   ];
   const rowMarkup=rows=>rows.map(([,icon,label,detail,status])=>
     '<li data-check-status="'+status+'"><span aria-hidden="true">'+Icon(icon)+'</span><div><strong>'+label+'</strong><small>'+detail+'</small></div><span class="verification-pill" data-status="'+status+'">'+status+(status==='Completed'?' <span aria-hidden="true">✓</span>':'')+'</span></li>'
   ).join('');
   const checklist=TIERS.filter(tier=>tier.id>0).map(tier=>{
     const rows=steps.filter(([tierId])=>tierId===tier.id);
     return '<section class="verification-tier-group earn-requirements"><h3>Tier '+tier.id+'</h3>'+
       '<ol>'+rowMarkup(rows)+'</ol></section>';
   }).join('');
   return '<section class="profile-layout">'+pageHeader({title:'Verification & tiers',back:'profile-overview',backLabel:'Back to profile',className:'profile-page-title'},{IB})+
     '<div class="profile-page verification-compact"><div class="earn-setup-content earn-role-overview">'+icon3d('shields-stack',{size:'md'})+'<h2>Your verification checklist</h2>'+
     '<p class="verification-current-tier"><strong>'+tierLabel(p.tier)+'</strong></p><div class="verification-tier-groups">'+checklist+'</div></div>'+
     (sandboxNote?'<div class="profile-notice">'+Icon('CircleHelp')+'<p>Verification in this sandbox is simulated.</p></div>':'')+'</div>'+
     (!complete||p.emailVerified===false?'<footer class="floating-action-bar verification-actions"><div class="action-bar-buttons">'+(p.emailVerified===false?Button(p.email?'Verify email':'Add email','preview-email','quiet'):'')+
      (!complete?Button('Continue verification','profile-verify:'+(p.tier+1),'primary'):'')+'</div></footer>':'')+'</section>';
 }
 return `<section class="profile-layout">${pageHeader({title:'Profile',back:'profile-back',backLabel:'Back',className:'profile-page-title'},{IB})}<div class="profile-page"><section class="profile-hero"><div class="profile-identity"><div class="profile-photo-control"><button class="profile-avatar" data-action="profile-avatar" aria-label="Change profile picture">${avatarHTML(p)}<span class="profile-photo-edit" aria-hidden="true">${Icon('Camera')}</span></button></div><div class="profile-id-copy"><h2>${esc(p.name)}</h2><button class="profile-username" data-action="profile-details" aria-label="Edit username"><span>@${esc(p.username)}</span><span class="profile-username-edit">Edit</span>${Icon('ChevronRight')}</button></div></div>${contacts()}${verification()}</section><section class="profile-section"><h2>Account</h2><div class="profile-group">${row('Wallet details','Aksistant Wallet · NGN','Wallet','account')}${payoutSummary?row('Payout accounts',payoutSummary,'Landmark','profile-payouts'):''}${sellerEntry?row(sellerEntry[0],sellerEntry[1],'ShoppingBag','vendor-open'):''}${(brandRoles.length?row('Branding','Name, color and logo','ShoppingBag','shop-brand'):'')}</div></section><section class="profile-section"><h2>Settings</h2><div class="profile-group">${row('Security & privacy','Payment approval and balance visibility','Lock','profile-security')}${row('Notifications','Manage your update preferences','Bell','profile-notifications')}${toggle('Dark mode',theme==='dark'?'Dark appearance':'Light appearance','Moon','theme',theme==='dark')}</div></section><section class="profile-section"><h2>Help & information</h2><div class="profile-group">${row('Help & support','Answers about your account and payments','CircleHelp','profile-support')}${row('About Aksistant','About the app','MessageCircle','profile-about')}${row('Legal','Terms, privacy and your agreements','FileText','profile-legal')}</div></section><section class="profile-section"><div class="profile-group"><button class="profile-row danger" data-action="lock-app"><span class="profile-row-icon">${Icon('Lock')}</span><span class="profile-row-copy"><strong>Sign out</strong><small>Sign in again with your phone number</small></span></button></div></section><div class="profile-demo-tools">${Button('Demo settings','settings','quiet','MoreHorizontal')}<p>Account details and verification are sample data.</p></div></div></section>`;
}
export function avatarHTML(p){const avatar=p.avatar;if(typeof avatar==='string'&&avatar)return `<img src="${esc(avatar)}" alt="Your profile picture">`;const selected=AVATARS.find(a=>a.id===avatar?.id);return selected?`<span role="img" aria-label="${selected.label}">${selected.emoji}</span>`:initials(p.name);}
