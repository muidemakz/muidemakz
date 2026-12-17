// Replaces the browser's own dropdown list with the app's in-page picker. The select stays
// in the form as the value, so validation and change handlers keep working.
import {renderIcon} from './icon-view.mjs';
import {escapeHTML} from './ui-components.mjs';

// The one-option country code beside the phone field is not a list to choose from.
const skip='[aria-label="Country code"]';
const pickers=new WeakMap();

function nameOf(select){
  if(select.getAttribute('aria-label'))return select.getAttribute('aria-label');
  const label=select.labels?.[0]?.cloneNode(true);
  label?.querySelectorAll('select,.select-picker,.search-trigger,small').forEach(node=>node.remove());
  return label?.textContent.trim()||'Choose an option';
}

// A long list opens in its own pop-up with a search box. It sits above whatever is open,
// so the form or pop-up underneath keeps what was typed.
function openSearchList(select){
  const {searchTitle,searchNoun}=select.dataset,id=select.id;
  const dialog=document.createElement('dialog');
  dialog.className='search-dialog';
  dialog.setAttribute('aria-labelledby','search-dialog-title');
  dialog.innerHTML='<section class="sheet" data-sheet-surface="inset"><header class="sheet-header"><div class="sheet-heading"><h2 id="search-dialog-title">'+escapeHTML(searchTitle)+'</h2></div><button type="button" class="icon-button" aria-label="Close" data-search-close>'+renderIcon('X')+'</button></header>'+
    '<div class="sheet-body"><label class="selection-search">'+renderIcon('Search')+'<input type="search" data-checklist-search placeholder="Search '+escapeHTML(searchNoun)+'" aria-label="Search '+escapeHTML(searchNoun)+'"></label><div class="selection-list" role="radiogroup" aria-label="'+escapeHTML(searchTitle)+'">'+
    [...select.options].map((option,index)=>option.value===''?'':'<button type="button" class="selection-option" role="radio" aria-checked="'+option.selected+'" data-option="'+index+'"><span>'+escapeHTML(option.text)+'</span><span class="choice-control" aria-hidden="true">'+renderIcon('CircleCheck')+'</span></button>').join('')+
    '</div><p class="selection-empty" hidden>No '+escapeHTML(searchNoun)+' match your search.</p></div></section>';
  // Keys and taps stay inside this pop-up.
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  dialog.addEventListener('close',()=>dialog.remove());
  dialog.addEventListener('click',event=>{
    event.stopPropagation();
    if(event.target===dialog||event.target.closest('[data-search-close]'))return dialog.close();
    const row=event.target.closest('[data-option]');
    if(!row)return;
    const index=Number(row.dataset.option);
    const target=select.isConnected?select:document.getElementById(id);
    dialog.close();
    if(!target||target.selectedIndex===index)return;
    target.selectedIndex=index;
    target.dispatchEvent(new Event('input',{bubbles:true}));
    target.dispatchEvent(new Event('change',{bubbles:true}));
    // The page may have redrawn the field.
    setTimeout(()=>(target.isConnected?target:document.getElementById(id))?.focus(),0);
  });
  dialog.addEventListener('input',event=>{event.stopPropagation();filterChecklist(event.target);});
  document.body.append(dialog);
  dialog.showModal();
}

function filterChecklist(input){
  if(!input.matches?.('[data-checklist-search]'))return;
  const scope=input.closest('.area-checklist,.sheet-body');
  const query=input.value.trim().toLowerCase();
  const rows=[...scope.querySelectorAll('.selection-option')];
  for(const row of rows)row.hidden=!row.textContent.toLowerCase().includes(query);
  scope.querySelector('.selection-empty').hidden=rows.some(row=>!row.hidden);
}

function attach(select,control,focusTarget,sync){
  select.addEventListener('change',sync);
  select.addEventListener('focus',()=>focusTarget.focus({preventScroll:true}));
  select.dataset.picker='';
  select.classList.add('picker-source');
  select.tabIndex=-1;
  pickers.set(select,sync);
  select.after(control);
  sync();
}

function buildSearch(select){
  const name=nameOf(select);
  const button=document.createElement('button');
  button.type='button';
  button.className='select-trigger search-trigger';
  button.setAttribute('aria-haspopup','dialog');
  button.innerHTML='<span></span>'+renderIcon('ChevronDown');
  button.addEventListener('click',event=>{event.preventDefault();openSearchList(select);});
  attach(select,button,button,()=>{
    const text=select.selectedOptions[0]?.text||'';
    button.firstElementChild.textContent=text;
    button.setAttribute('aria-label',name+': '+text);
    button.disabled=select.disabled;
    button.setAttribute('aria-invalid',select.getAttribute('aria-invalid')||'false');
  });
}

function build(select){
  if(select.dataset.searchTitle)return buildSearch(select);
  const name=nameOf(select);
  const picker=document.createElement('details');
  picker.className='inline-picker select-picker';
  picker.innerHTML='<summary class="select-trigger"><span></span>'+renderIcon('ChevronDown')+'</summary><div class="selection-list" role="radiogroup"></div>';
  const summary=picker.firstElementChild,list=picker.lastElementChild;
  list.setAttribute('aria-label',name);
  const sync=()=>{
    const text=select.selectedOptions[0]?.text||'';
    summary.firstElementChild.textContent=text;
    summary.setAttribute('aria-label',name+': '+text);
    summary.setAttribute('aria-disabled',String(select.disabled));
    summary.setAttribute('aria-invalid',select.getAttribute('aria-invalid')||'false');
    // A required field's empty prompt is shown on the field, not offered as a choice.
    list.innerHTML=[...select.options].map((option,index)=>select.required&&option.value===''?'':
      '<button type="button" class="selection-option" role="radio" aria-checked="'+option.selected+'" data-option="'+index+'"'+(option.disabled?' disabled':'')+'><span>'+escapeHTML(option.text)+'</span><span class="choice-control" aria-hidden="true">'+renderIcon('CircleCheck')+'</span></button>').join('');
  };
  summary.addEventListener('click',event=>{if(select.disabled)event.preventDefault();});
  list.addEventListener('click',event=>{
    const row=event.target.closest('[data-option]');
    if(!row)return;
    event.preventDefault();
    picker.open=false;
    const index=Number(row.dataset.option);
    if(select.selectedIndex!==index){
      select.selectedIndex=index;
      select.dispatchEvent(new Event('input',{bubbles:true}));
      select.dispatchEvent(new Event('change',{bubbles:true}));
    }
    if(summary.isConnected)summary.focus({preventScroll:true});
  });
  attach(select,picker,summary,sync);
}

export function startSelectPickers(){
  if(typeof document==='undefined')return;
  document.addEventListener('input',event=>filterChecklist(event.target));
  // Enter in a search box must not submit the form around it.
  document.addEventListener('keydown',event=>{if(event.key==='Enter'&&event.target.matches?.('[data-checklist-search]'))event.preventDefault();},true);
  const enhance=()=>{for(const select of document.querySelectorAll('select:not([data-picker])'))if(!select.matches(skip))build(select);};
  new MutationObserver(records=>{
    // Options or availability changed on a field that already has a picker.
    for(const {target} of records){const select=target.closest?.('select');if(select)pickers.get(select)?.();}
    enhance();
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','aria-invalid','selected']});
  enhance();
}
