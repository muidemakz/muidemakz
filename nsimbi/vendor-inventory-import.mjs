import {emptyListing,validateListing} from './vendor-model.mjs';

export const inventoryColumns=['sku','title','variant','price','stock'];
export const inventoryImportLimit=100;

export function readInventoryCsv(source){
  const rows=[];
  const text=source.replace(/^\uFEFF/,'');
  const field=/("(?:[^"]|"")*"|[^",\r\n]*)(,|\r\n|\r|\n|$)/y;
  let row=[];
  while(field.lastIndex<text.length){
    const match=field.exec(text);
    if(!match)throw new Error('Check the CSV for missing or misplaced quotation marks.');
    const [,value,separator]=match;
    row.push((value.startsWith('"')?value.slice(1,-1).replaceAll('""','"'):value).trim());
    if(separator===',')continue;
    rows.push(row);
    row=[];
  }
  if(row.length)rows.push([...row,'']);
  const headers=rows.shift()||[];
  if(headers.length<inventoryColumns.length||headers.some(value=>!value))throw new Error('Give every CSV column a heading and include at least five columns.');
  const entries=rows.map((cells,index)=>({cells,row:index+2})).filter(({cells})=>cells.some(Boolean));
  if(!entries.length||entries.length>inventoryImportLimit)throw new Error('Include between 1 and 100 product rows.');
  return {headers,entries};
}

export function defaultInventoryMapping(headers){
  return Object.fromEntries(inventoryColumns.map(name=>[name,headers.findIndex(value=>value.toLowerCase()===name)]));
}

export function previewInventoryImport({headers,entries},listings,mapping=defaultInventoryMapping(headers)){
  const columns=inventoryColumns.map(name=>mapping[name]);
  if(columns.some(index=>!Number.isInteger(index)||index<0||index>=headers.length)||new Set(columns).size!==columns.length){
    throw new Error('Choose a different CSV column for each inventory field.');
  }
  const known=new Set(listings.map(item=>item.sku?.toLowerCase()).filter(Boolean));
  const signature=listing=>JSON.stringify([listing.title.toLowerCase(),listing.variant.toLowerCase()]);
  const manual=new Set(listings.filter(item=>!item.sku).map(signature));
  const seen=new Set();
  return entries.map(({cells,row})=>{
    const values=Object.fromEntries(inventoryColumns.map((key,index)=>[key,cells[columns[index]]??'']));
    const listing={...emptyListing(),...values};
    const sku=listing.sku.toLowerCase();
    const errors=Object.values(validateListing(listing));
    if(cells.length!==headers.length)errors.push('Check the number of fields.');
    if(!sku||sku.length>80)errors.push('Enter a SKU of up to 80 characters.');
    if(listing.title.length>100||listing.variant.length>80)errors.push('Shorten the product name or variant.');
    if(!listing.stock)errors.push('Enter the stock count, or 0 if sold out.');
    if(known.has(sku)||manual.has(signature(listing)))errors.push('A matching listing already exists.');
    if(sku&&seen.has(sku))errors.push('This SKU appears more than once in the file.');
    if(sku)seen.add(sku);
    return {row,listing,errors};
  });
}
