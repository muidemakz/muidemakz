export const vendorEvidenceDraft=new Map();
export const tierEvidenceDraft=new Map();

export function evidenceRows(requirements,draft,scope,{Icon,escape}){
  return '<div class="seller-evidence-list">'+requirements.map((item,index)=>{
    const saved=draft.get(item);
    return '<button type="button" class="option-row" data-action="evidence-edit:'+scope+':'+index+'">'+Icon('FileText')+
      '<span><strong>'+escape(item)+'</strong><small class="evidence-status '+(saved?'is-ready':'is-required')+'">'+(saved?'Ready to submit · Edit evidence':'Required · Add evidence')+'</small></span>'+Icon('ChevronRight')+'</button>';
  }).join('')+'</div>';
}

export function evidenceFields(item){
  return {text:/director|residential address|source of funds/i.test(item),
    documentType:item==='Government photo ID',file:true};
}
