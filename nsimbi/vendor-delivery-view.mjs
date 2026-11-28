import {deliveryStates} from './vendor-model.mjs';
import {emptyState,escapeHTML as esc,pageHeader} from './ui-components.mjs';

import {regionsByState} from './delivery-regions.mjs';
export const formatFee=value=>'₦'+Number(value).toLocaleString('en-NG');
export function deliveryGroups(vendor){
 if(vendor.deliveryGroups)return vendor.deliveryGroups;
 const legacy=vendor.deliveryDefaults;
 return legacy?.deliveryState?[{id:'legacy',deliveryState:legacy.deliveryState,delivery:legacy.delivery,regions:legacy.coverage?[legacy.coverage]:[]}]:[];
}
export function deliveryPage(groups,{IB,Button,Icon}){
 const states=[...new Set(groups.map(group=>group.deliveryState))];
 return '<section class="commerce-page commerce-item-page">'+pageHeader({title:'Delivery settings',back:'vendor-delivery-back',className:'commerce-heading'},{IB})+
 '<div class="commerce-item-scroll delivery-settings-content">'+(states.length?'<h2>Delivery locations</h2><p>Set a fee for a whole state, one area or several areas that share a rate.</p>':'')+
 (states.length?states.map(state=>'<section class="order-card"><h2>'+esc(state)+'</h2>'+groups.filter(group=>group.deliveryState===state).map(group=>
 '<div class="delivery-group"><p><strong>'+formatFee(group.delivery)+'</strong><br>'+esc(group.regions.join(', ')||'Statewide')+'</p>'+
 Button('Edit','vendor-delivery-group:'+group.id,'quiet')+'</div>').join('')+'</section>').join(''):emptyState({icon:'MapPin',title:'Add your first delivery location',detail:'Choose where you deliver and set a fee for that area. Your listings can use these rates at checkout.'},{Icon}))+
 (states.length?'<p class="small muted">These rates apply to published listings that use your shop delivery settings.</p>':'')+'</div><footer class="floating-action-bar"><div class="action-bar-buttons">'+Button('Add location','vendor-delivery-group','primary','Plus')+'</div></footer></section>';
}
export function deliveryAddPage(draft,{IB,Button}){
 const {body,actions}=deliveryGroupSheet(null,draft.state,{Button,fee:draft.fee});
 return '<section class="commerce-page commerce-item-page">'+pageHeader({title:'Add delivery location',back:'vendor-delivery-add-back',className:'commerce-heading'},{IB})+
  '<div class="commerce-item-scroll delivery-settings-content"><h2>Choose where you deliver</h2><p>Select an entire state or choose the areas that share this fee.</p>'+body+'</div>'+
  '<footer class="floating-action-bar"><div class="action-bar-buttons">'+actions+'</div></footer></section>';
}
export function deliveryGroupSheet(group,state,{Button,fee}){
 const regions=regionsByState[state]||[];
 const extra=(group?.regions||[]).filter(region=>!regions.includes(region));
 return {title:group?'Edit delivery location':'Add delivery location',body:'<form id="vendor-delivery-group-form">'+
 '<div class="form-field"><label for="vendor-group-state">State</label><select id="vendor-group-state" name="state"><option value="">Choose a state</option>'+
 deliveryStates.map(name=>'<option'+(name===state?' selected':'')+'>'+esc(name)+'</option>').join('')+'</select></div>'+
 (regions.length?'<fieldset><legend>Areas covered by this rate</legend><div class="delivery-region-options">'+regions.map(region=>'<label><input type="checkbox" name="region" value="'+esc(region)+'"'+(group?.regions.includes(region)?' checked':'')+'> '+esc(region)+'</label>').join('')+'</div></fieldset>':'')+
 '<div class="form-field"><label for="vendor-group-extra">Custom areas (optional)</label><input id="vendor-group-extra" name="extra" maxlength="400" placeholder="Separate names with commas" value="'+esc(extra.join(', '))+'"></div>'+
 '<div class="form-field"><label for="vendor-group-fee">Delivery fee (₦)</label><input id="vendor-group-fee" name="fee" inputmode="decimal" maxlength="12" value="'+esc(fee??group?.delivery??'')+'"></div><p class="field-error" role="alert"></p></form>',
 actions:(group?Button('Remove location','vendor-delivery-remove','quiet'):'')+'<button type="submit" form="vendor-delivery-group-form" class="button primary">Save location</button>'};
}
