export function buyerVendorNumbers(items, supplierFor){
  const suppliers=items.map(supplierFor);
  const numbers=new Map([...new Set(suppliers)].map((supplier,index)=>[supplier,index+1]));
  return suppliers.map(supplier=>numbers.size>1?numbers.get(supplier):null);
}

export const buyerVendorLabel=number=>Number.isInteger(number)&&number>0?'Vendor '+number:'';

export function privateBuyerReceipt(receipt){
  if(!receipt)return receipt;
  const {vendor,orders,...details}=receipt;
  const merchant=typeof details.storeName==='string'?details.storeName.replace(/ storefront$/i,'').trim():'';
  const supplier=typeof vendor==='string'?vendor.toLowerCase():'';
  if(merchant&&(/^(paper room|studio house)$/i.test(merchant)||merchant.toLowerCase()===supplier))delete details.storeName;
  if(!Array.isArray(orders))return details;
  const numbers=buyerVendorNumbers(orders,order=>order.vendorNumber??order.vendor);
  return {...details,orders:orders.map((order,index)=>{
    const part=privateBuyerReceipt(order);
    delete part.vendorNumber;
    return numbers[index]?{...part,vendorNumber:numbers[index]}:part;
  })};
}
