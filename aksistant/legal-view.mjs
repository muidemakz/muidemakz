import {escapeHTML as esc,pillTabs,pageHeader,sheetFooterActions} from './ui-components.mjs';
import {panelArt} from './icon3d.mjs?v=3d7';
import {welcomePanel} from './onboarding-view.mjs';
import {TERMS,readableDate} from './legal.mjs';

const rows=(heading,list,Icon)=>'<section class="onboarding-info-details"><h3>'+esc(heading)+'</h3><ul>'+
 list.map(([icon,label,detail])=>'<li class="credit-earn-row">'+Icon(icon)+'<div><strong>'+esc(label)+'</strong><p>'+esc(detail)+'</p></div></li>').join('')+'</ul></section>';

// The terms sheet: a short summary of the Terms of Use or the Privacy Policy, switched with tabs.
// Used at sign-up and from Profile › Legal; reading it accepts nothing.
export function termsSheet(tab,Icon){
 const privacy=tab==='privacy';
 return {title:'Terms and privacy',subtitle:'Version '+esc(TERMS.version)+' · updated '+esc(TERMS.updated),
  body:pillTabs([['terms','Terms of Use'],['privacy','Privacy Policy']],privacy?'privacy':'terms','terms-tab','Documents','terms-tabs')+
   rows('In short',TERMS.summary[privacy?'privacy':'terms'],Icon)};
}

// Shown after sign-in to a member who hasn't agreed to the current terms: everyone who joined before terms
// were asked at sign-up, and everyone again when the major version goes up. Before the new version takes
// effect they can choose "Not now"; after that they agree before going on.
export function termsUpdatedSheet({first,canWait},{Icon,Button}){
 const title=first?'Aksistant’s terms':'We’ve updated our terms';
 const detail=first?'Please read and agree to Aksistant’s Terms of Use and Privacy Policy to keep using Aksistant.':'Version '+TERMS.version+' takes effect on '+TERMS.effective+'.';
 return {inlineTitle:true,noClose:true,
  body:welcomePanel(title,detail,panelArt('FileText',Icon),
   {Icon,heading:first?'In short':'What changed',rows:first?TERMS.summary.terms:TERMS.changes})+
   '<button type="button" class="entry-text-action" data-action="terms-open:terms">Read the terms and Privacy Policy</button>',
  actions:sheetFooterActions((canWait?Button('Not now','terms-later','quiet'):'')+Button('Agree and continue','terms-agree','primary'))};
}

// Profile › Legal: Aksistant's terms, the selling agreements and the delete account request.
export function legalPage({agreements={},reseller='',vendor='',deletionRequestedAt=0},{Icon,IB}){
 const row=(title,detail,icon,action)=>`<button class="profile-row" data-action="${action}"><span class="profile-row-icon">${Icon(icon)}</span><span class="profile-row-copy"><strong>${esc(title)}</strong><small>${esc(detail)}</small></span>${Icon('ChevronRight')}</button>`;
 const group=(title,rows)=>'<section class="profile-section"><h2>'+title+'</h2><div class="profile-group">'+rows+'</div></section>';
 const accepted=(item,word='Accepted')=>item?.at?word+' '+readableDate(item.at)+(item.version?' · v'+item.version:''):'';
 return '<section class="profile-layout">'+pageHeader({title:'Legal',back:'profile-overview',backLabel:'Back to profile',className:'profile-page-title'},{IB})+
  '<div class="profile-page legal-page">'+
  group('Aksistant',row('Terms of Use',accepted(agreements.terms)||'Not accepted yet','FileText','terms-open:terms')+
   row('Privacy Policy',accepted(agreements.terms)||'Not accepted yet','Lock','terms-open:privacy')+
   row('BVN and selfie check',accepted(agreements.dataCheck,'Allowed')||'Asked when you activate your wallet','ShieldCheck','terms-open:privacy'))+
  group('Selling',row('Reseller agreement',reseller?'Accepted '+reseller:'Not accepted · needed to resell products','TrendingUp','legal-agreement:reseller')+
   row('Vendor agreement',vendor?'Accepted '+vendor:'Not accepted · needed to sell your own stock','ShoppingBag','legal-agreement:vendor'))+
  group('Your account',`<button class="profile-row danger" data-action="${deletionRequestedAt?'account-delete-cancel':'account-delete'}"><span class="profile-row-icon">${Icon('Trash2')}</span><span class="profile-row-copy"><strong>${deletionRequestedAt?'Deletion requested':'Delete my account'}</strong><small>${deletionRequestedAt?'Asked on '+readableDate(deletionRequestedAt)+' · tap to cancel':'Ask Aksistant to close your account'}</small></span></button>`)+
  '</div></section>';
}

// Deleting the account: what happens, then the sign in passcode to confirm. Staff close it within 30 days.
export function deleteAccountSheet({Icon,Button}){
 const cells=Array.from({length:6},(_,i)=>'<input type="password" inputmode="numeric" autocomplete="off" maxlength="1" data-passcode-cell aria-label="Passcode digit '+(i+1)+' of 6">').join('');
 return {title:'Delete your account?',subtitle:'We close it within 30 days. You can cancel until then.',
  body:rows('Before we close it',[
    ['Wallet','Empty your wallet','Send any balance to your bank. A wallet with money in it can’t be closed.'],
    ['ShoppingBag','Finish open orders','Orders and returns in progress need to be completed.'],
    ['FileText','Some records are kept','Payment records stay as the law requires, even after the account closes.']],Icon)+
   '<form id="account-delete-form"><p>Enter your six digit sign-in passcode to confirm.</p><div class="entry-code-cells" role="group" aria-label="Sign-in passcode">'+cells+'</div><p role="alert" class="field-error"></p></form>',
  actions:sheetFooterActions(Button('Keep my account','close','quiet')+'<button type="submit" form="account-delete-form" class="button beneficiary-danger">'+Icon('Trash2')+'<span>Delete account</span></button>')};
}
