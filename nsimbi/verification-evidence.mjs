export const vendorEvidenceDraft=new Map();
export const tierEvidenceDraft=new Map();
export const fundingSources=['Salary or employment','Business income','Savings','Investment income','Family support','Other'];
export const addressDocuments=['Utility bill','Bank statement','Tenancy agreement','Government document showing your address'];
const identityDocuments=['Passport','Driver’s licence','National identity card'];
export const evidenceDocumentTypes=item=>item==='Residential address'?addressDocuments:item==='Government photo ID'?identityDocuments:[];

export function evidenceRows(requirements,draft,scope,{Icon,escape,state='',completed,correction}){
  return '<div class="seller-evidence-list">'+requirements.map((item,index)=>{
    const isComplete=completed?.has(item);
    const locked=isComplete||['pending','approved','locked'].includes(state)||state==='correction'&&index<requirements.length-1;
    const status=isComplete||state==='approved'||state==='correction'&&locked?'Completed':state==='pending'?'Pending':state==='locked'?'Locked':draft.has(item)?'Ready':state==='correction'||correction===item?'Needs correction':'Not started';
    return '<button type="button" class="option-row" '+(locked?'disabled':'')+' data-action="evidence-edit:'+scope+':'+index+'">'+Icon('FileText')+
      '<strong>'+escape(item)+'</strong><span class="verification-pill" data-status="'+status+'">'+status+'</span>'+(!locked?Icon('ChevronRight'):'')+'</button>';
  }).join('')+'</div>';
}

export function evidenceFields(item){
  return {address:item==='Residential address',source:item==='Source of funds',director:/director details/i.test(item),
    documentType:evidenceDocumentTypes(item).length>0,file:true};
}

export function evidenceGuidance(item){
 if(item==='Government photo ID')return 'Choose a government issued photo ID and upload a clear image of the photo page or card. This helps confirm your identity before you can earn with Kamso.';
 if(item==='Residential address')return 'Choose a proof of address and upload a document that shows where you live.';
 if(item==='Source of funds')return 'Choose how you received the funds you use in Kamso. Attach a document that supports your choice, such as a payslip, invoice or bank statement.';
 return 'Add the information and supporting document for this check before submitting your application.';
}
