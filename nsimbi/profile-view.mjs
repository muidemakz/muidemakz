import {pageHeader,escapeHTML as esc} from './ui-components.mjs';
import {TIERS,initials,AVATARS,maskContactEmail,maskContactPhone} from './profile-model.mjs';
export function profilePage(p,tab,theme,{Icon,IB,Button},sellerEntry,brandRoles=[]){
 const row=(title,detail,icon,action)=>`<button class="profile-row" data-action="${action}"><span class="profile-row-icon">${Icon(icon)}</span><span class="profile-row-copy"><strong>${title}</strong><small>${esc(detail)}</small></span>${Icon('ChevronRight')}</button>`;
 const toggle=(title,detail,icon,key,on)=>`<button class="profile-row" role="switch" aria-checked="${on}" data-action="profile-toggle:${key}"><span class="profile-row-icon">${Icon(icon)}</span><span><strong>${title}</strong><small>${detail}</small></span><span class="switch ${on?'on':''}" aria-hidden="true"></span></button>`;
 const progress=()=>`<div class="tier-progress" role="img" aria-label="Tier ${p.tier} of ${TIERS.length}">${TIERS.map(t=>`<span class="${t.id<=p.tier?'on':''}"></span>`).join('')}</div>`;
 if(tab==='tiers'){
   const complete=p.tier===TIERS.length;
   const emailVerified=Boolean(p.email)&&p.emailVerified===true;
   const steps=[
     [1,'Phone','Phone number','Used to secure your account',p.phone?'Completed':'Not started'],
     [1,'Mail','Account email','Optional. Add and verify it to sign in with email.',emailVerified?'Completed':p.email&&p.emailVerified===false?'Unverified':'Not added'],
     [2,'ShieldCheck','Government photo ID','Confirm your identity',p.tier>=2?'Completed':'Ongoing'],
     [3,'Home','Residential address','Provide proof of your address',complete?'Completed':p.tier===2?'Ongoing':'Locked'],
     [3,'FileText','Source of funds','Explain where your funds come from',complete?'Completed':p.tier===2?'Ongoing':'Locked']
   ];
   const rowMarkup=rows=>rows.map(([,icon,label,detail,status])=>
     '<li data-check-status="'+status+'"><span aria-hidden="true">'+Icon(icon)+'</span><div><strong>'+label+'</strong><small>'+detail+'</small></div><span class="verification-pill" data-status="'+status+'">'+status+(status==='Completed'?' <span aria-hidden="true">✓</span>':'')+'</span></li>'
   ).join('');
   const checklist=TIERS.map(tier=>{
     const rows=steps.filter(([tierId])=>tierId===tier.id);
     return '<section class="verification-tier-group earn-requirements"><h3>Tier '+tier.id+' · '+tier.name+'</h3>'+
       '<ol>'+rowMarkup(rows)+'</ol></section>';
   }).join('');
   return '<section class="profile-layout">'+pageHeader({title:'Verification & tiers',back:'profile-overview',backLabel:'Back to profile',className:'profile-page-title'},{IB})+
     '<div class="profile-page"><div class="earn-setup-content earn-role-overview"><img src="./assets/onboarding/username-welcome.png" alt="" width="160" height="96"><h2>Your verification checklist</h2>'+
     '<p class="verification-current-tier"><strong>Tier '+p.tier+' · '+TIERS[p.tier-1].name+' account</strong></p><div class="verification-tier-groups">'+checklist+'</div>'+
     '<div class="earn-setup-action">'+(!complete?Button('Continue verification','profile-verify:'+(p.tier+1),'primary','ArrowRight'):'')+
     (p.emailVerified===false?Button(p.email?'Verify email':'Add email','preview-email','quiet','Mail'):'')+'</div></div>'+
     '<div class="profile-notice">'+Icon('CircleHelp')+'<p>Verification in this sandbox is simulated.</p></div></div></section>';
 }
 return `<section class="profile-layout">${pageHeader({title:'Profile',back:'profile-back',backLabel:'Back',className:'profile-page-title'},{IB})}<div class="profile-page"><section class="profile-hero"><div class="profile-identity"><div class="profile-photo-control"><button class="profile-avatar" data-action="profile-avatar" aria-label="Change profile picture">${avatarHTML(p)}<span class="profile-photo-edit" aria-hidden="true">${Icon('Camera')}</span></button></div><div class="profile-id-copy"><h2>${esc(p.name)}</h2><button class="profile-username" data-action="profile-details" aria-label="Edit username"><span>@${esc(p.username)}</span><span class="profile-username-edit">Edit</span>${Icon('ChevronRight')}</button></div></div><div class="profile-contact-details"><div>${Icon('Phone')}<span>${esc(maskContactPhone(p.phone))}</span></div><div>${Icon('Mail')}<span>${esc(maskContactEmail(p.email))}</span></div></div><button class="profile-tier" data-action="profile-tiers"><span class="profile-tier-icon">${Icon('ShieldCheck')}</span><span class="profile-tier-copy"><small>Verification</small><strong>Tier ${p.tier} · ${TIERS[p.tier-1].name}</strong></span><span class="profile-tier-go">${Icon('ChevronRight')}</span>${progress()}</button><p class="profile-tier-note">${p.tier<3?'View requirements for your next tier.':'Demo verification complete.'}</p></section><section class="profile-section"><h2>Account</h2><div class="profile-group">${row('Wallet details','Kamso Wallet · NGN','Wallet','account')}${sellerEntry?row(sellerEntry[0],sellerEntry[1],'ShoppingBag','vendor-open'):''}${(brandRoles.length?row('Branding','Name, color and logo','ShoppingBag','shop-brand'):'')}</div></section><section class="profile-section"><h2>Settings</h2><div class="profile-group">${row('Security & privacy','Payment approval and balance visibility','Lock','profile-security')}${row('Notifications','Manage your update preferences','Bell','profile-notifications')}${toggle('Dark mode',theme==='dark'?'Dark appearance':'Light appearance','Moon','theme',theme==='dark')}</div></section><section class="profile-section"><h2>Help & information</h2><div class="profile-group">${row('Help & support','Answers about your account and payments','CircleHelp','profile-support')}${row('About Kamso','About the app','MessageCircle','profile-about')}</div></section><div class="profile-demo-tools">${Button('Lock app','lock-app','quiet','Lock')}${Button('Demo settings','settings','quiet','MoreHorizontal')}<p>Account details and verification are sample data.</p></div></div></section>`;
}
export function avatarHTML(p){const avatar=p.avatar;if(typeof avatar==='string'&&avatar)return `<img src="${esc(avatar)}" alt="Your profile picture">`;const selected=AVATARS.find(a=>a.id===avatar?.id);return selected?`<span role="img" aria-label="${selected.label}">${selected.emoji}</span>`:initials(p.name);}
