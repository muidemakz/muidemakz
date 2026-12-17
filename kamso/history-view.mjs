import {pageHeader,emptyState,resultCount,escapeHTML as esc} from './ui-components.mjs';
import {icon3d} from './icon3d.mjs?v=3d3';
import * as H from './transaction-history.mjs';

const emptyCopy=tab=>tab==='bills'?['No bill payments yet','Airtime, data, voice and electricity purchases will appear here.']:tab==='requests'?['No requests yet','Money you request from someone will appear here.']:['No transactions yet','Submitted payments will appear here, including pending and failed attempts.'];
export function historyResults(records,f,limit,{Button,Icon,txRow}){const rows=H.historyRows(records,f),tab=f.tab||'all';return `<div class="history-result-summary" role="status"><span>${resultCount(rows.length,'transaction')}${records.length!==rows.length?' of '+records.length:''}</span>${Button(H.sortLabel(f.sort),'tx-sort','history-sort','ChevronDown')}</div>${rows.length?H.groups(rows.slice(0,limit),f.sort).map(g=>`<section class="transaction-day"><h2>${g.label}</h2>${g.rows.map(txRow).join('')}</section>`).join(''):emptyState({icon:'ReceiptText',art:f.query||H.filterCount(f)?'':icon3d('receipt',{size:'md'}),title:f.query||H.filterCount(f)?'No matching transactions':emptyCopy(tab)[0],detail:f.query||H.filterCount(f)?'Try a different search or clear your filters.':emptyCopy(tab)[1],action:f.query||H.filterCount(f)?Button('Clear search and filters','tx-reset','quiet'):''},{Icon})}${rows.length>limit?Button('Load more ('+(rows.length-limit)+' remaining)','tx-more','quiet'):''}`;}
export const historyFilterTags=(f,Button)=>{const count=H.filterCount(f);return `${f.start||f.end?Button((f.start||'Any date')+' to '+(f.end||'Today')+' ×','tx-clear:dates','quiet'):''}${f.types.length?Button((f.types.length===1?H.TYPES.find(([id])=>id===f.types[0])?.[1]:f.types.length+' types')+' ×','tx-clear:types','quiet'):''}${f.statuses.length?Button(f.statuses.map(id=>H.STATUSES.find(([key])=>key===id)?.[1]).join(', ')+' ×','tx-clear:statuses','quiet'):''}${f.min!==''||f.max!==''?Button('Amount range ×','tx-clear:amount','quiet'):''}${count?Button('Clear filters','tx-clear:all','quiet'):''}`;};
export function historyScreen(records,f,limit,ui){const {Button,Icon,IB,back,profileControl=''}=ui,tab=f.tab||'all',count=H.filterCount(f);return `<section class="transactions-page activity">${pageHeader({title:'Transactions',primary:!back,back,backLabel:'Back to chat',right:IB('About transaction','tx-help','CircleHelp')+profileControl,className:'activity-head'},{IB})}<div class="activity-body"><div class="activity-search-row"><label class="activity-search">${Icon('Search')}<input id="transaction-search" type="search" placeholder="Search transactions" aria-label="Search transactions" value="${esc(f.query)}"><button data-action="tx-search-clear" aria-label="Clear search" ${!f.query?'hidden':''}>${Icon('X')}</button></label><button class="activity-filter${count?' has-filters':''}" data-action="tx-filters" aria-label="Filter transactions${count?' ('+count+' active)':''}">${Icon('SlidersHorizontal')}<span class="activity-filter-count" ${count?'':'hidden'}>${count||''}</span></button></div><div class="activity-tabs" role="tablist" aria-label="Transaction type">${H.TABS.map(([id,l])=>`<button role="tab" class="activity-tab ${tab===id?'active':''}" data-action="tx-tab:${id}" aria-selected="${tab===id}">${l}</button>`).join('')}</div><div class="transaction-filter-tags">${historyFilterTags(f,Button)}</div><div id="transaction-results">${historyResults(records,f,limit,ui)}</div></div></section>`;}
const datePresets=[['all','All time'],['today','Today'],['7days','Last 7 days'],['30days','Last 30 days'],['month','This month']];
const selectedPreset=(f,preferred)=>{
  const matches=id=>{
    const range=H.presetRange(id);
    return f.start===range.start&&f.end===range.end;
  };
  return preferred&&matches(preferred)?preferred:datePresets.find(([id])=>matches(id))?.[0];
};
const selectedFilter=(f,preset,action)=>{
  const [kind,group,id]=action.split(':');
  if(kind==='tx-date')return group===preset;
  if(kind==='tx-draft-order')return group===f.sort;
  return f[group].includes(id);
};
export function filtersBody(f) {
  const preset=selectedPreset(f);
  const options=(items,action)=>items.map(([id,label])=>{
    const key=action+':'+id,selected=selectedFilter(f,preset,key);
    return `<button type="button" class="history-filter-option${selected?' selected':''}" data-action="${key}" aria-pressed="${selected}">${esc(label)}</button>`;
  }).join('');
  const field=(key,label,isDate)=>`<div class="form-field"><label for="tx-${key}">${label}</label>
    <input id="tx-${key}" ${isDate?'type="date"':'inputmode="decimal" placeholder="Any amount"'} value="${esc(f[key])}"></div>`;
  return `<fieldset class="history-filter-section"><legend>Date</legend>
    <div class="history-date-presets">${options(datePresets,'tx-date')}</div>
    <div class="history-date-fields">${field('start','Start date',true)}${field('end','End date',true)}</div></fieldset>
    <fieldset class="history-filter-section"><legend>Transaction type</legend>
      <div class="history-filter-options">${options(H.TYPES,'tx-toggle:types')}</div></fieldset>
    <fieldset class="history-filter-section"><legend>Status</legend>
      <div class="history-filter-options">${options(H.STATUSES,'tx-toggle:statuses')}</div></fieldset>
    <fieldset class="history-filter-section"><legend>Amount (₦)</legend>
      <div class="history-date-fields">${field('min','Minimum',false)}${field('max','Maximum',false)}</div></fieldset>
    <fieldset class="history-filter-section"><legend>Order</legend>
      <div class="history-sort-options">${options(H.SORTS,'tx-draft-order')}</div></fieldset>
    <p id="tx-filter-error" class="field-error" role="alert" tabindex="-1" hidden></p>`;
}

export function updateFilterControls(root,f,preferred,error=''){
  const preset=selectedPreset(f,preferred);
  for(const option of root.querySelectorAll('.history-filter-option')){
    const selected=selectedFilter(f,preset,option.dataset.action);
    option.classList.toggle('selected',selected);
    option.setAttribute('aria-pressed',String(selected));
  }
  for(const key of ['start','end','min','max']){
    const input=root.querySelector('#tx-'+key);
    if(input.value!==f[key])input.value=f[key];
  }
  const feedback=root.querySelector('#tx-filter-error');
  if(feedback.textContent!==error)feedback.textContent=error;
  feedback.hidden=!error;
  if(error)feedback.focus();
}
