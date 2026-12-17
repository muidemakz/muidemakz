import {guidedSheetIntro} from './onboarding-view.mjs';
import {sheetFooterActions} from './ui-components.mjs';

const sampleSources=[
  {id:'paper',name:'Paper Room Online',item:'Dot grid notebook · A5 · Blue',location:'Kaduna warehouse',stock:12,age:'Yesterday',issue:'Stock out of date',action:'Refresh stock'},
  {id:'studio',name:'Studio House Online',item:'Vacuum flask · 500 ml · Black',location:'Lagos warehouse',stock:9,age:'Today, 09:15',issue:'Sync failed',action:'Retry sync'},
  {id:'market',name:'Studio House Market',item:'Canvas tote · Medium · Natural',location:'Abuja warehouse',stock:6,age:'Yesterday',issue:'Disconnected',action:'Reconnect sample'}
];

export function vendorConnectionsSheet(sheet,{Button,Fact,Icon}){
  const title='Connections';
  const providers=Button('Connect Shopify','vendor-connection-provider:shopify','quiet')+
    Button('Connect Bumpa','vendor-connection-provider:bumpa','quiet')+
    Button('Import CSV','vendor-inventory-import','quiet');
  if(sheet.provider){
    const shopify=sheet.provider==='shopify';
    const title='Connect '+(shopify?'Shopify':'Bumpa');
    return {
      title,inlineTitle:true,
      body:guidedSheetIntro({title,description:'Preview how your store’s inventory connects to Aksistant.',icon:'ShoppingBag',heading:'Steps to connect',
        rows:[
          shopify?['ShoppingBag','1. Choose your store','Choose your store in Shopify.']:['Settings2','1. Open developer settings','Open Bumpa’s developer settings for your store.'],
          ['ShieldCheck','2. Allow inventory access',shopify?'Approve product and inventory access in Shopify.':'Set up product and inventory API access.'],
          ['FileText','3. Review your inventory','Return to Aksistant to check stock and locations.']
        ]},Icon),
      actions:sheetFooterActions(Button('Back','vendor-connections','quiet')+Button('Preview connected store','vendor-connections-sample','primary'))
    };
  }
  if(!sheet.sample)return {
    title:'Connect store',
    body:'<div class="selection-list connection-options">'+providers+'</div>',
    actions:Button('View sample connections','vendor-connections-sample','quiet')
  };
  return {
    title,
    subtitle:'Sample stores and stock',
    body:'<p class="small muted">Try recovering a connection. All changes stay in this preview.</p>'+
      sampleSources.map(source=>{
        const recovered=sheet.recovered.has(source.id);
        const pending=sheet.pending.has(source.id);
        const status=pending?'Checking stock…':recovered?'Stock up to date':source.issue;
        return `<section class="order-card connection-sample-card" aria-labelledby="connection-${source.id}">
          <h2 id="connection-${source.id}" tabindex="-1">${source.name}</h2>
          <span class="order-state" role="status">${status}</span>
          <p>${source.item}</p>
          <dl>${Fact('Stock location',source.location)}
          ${Fact(recovered?'Confirmed stock':'Last reported stock',source.stock+' units')}
          ${Fact('Last successful sync',recovered?'Just now':source.age)}
          ${Fact('New checkout',recovered?'Available':'Paused in this sample')}</dl>
          ${recovered?'':`<div class="period-choices">${Button(pending?'Checking…':source.action,'vendor-connection-recover:'+source.id,'quiet','',pending)}</div>`}
        </section>`;
      }).join(''),
    actions:Button('Connect store','vendor-connections','primary')+Button('Import CSV','vendor-inventory-import','quiet')
  };
}
