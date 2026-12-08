export function scannedTransfer(text,banks){
  const lines=String(text||'').split(/\r?\n/);
  const numbers=[...new Set([...String(text||'').matchAll(/(?:^|[^\d])(\d{10})(?!\d)/g)].map(match=>match[1]))];
  const matches=banks.filter(bank=>lines.some(line=>line.toLowerCase().includes(bank.toLowerCase())));
  return {
    accountNumber:numbers.length===1?numbers[0]:'',
    bank:matches.length===1?matches[0]:'',
    scannedName:lines.find(line=>/^\s*(?:account|recipient|beneficiary)\s+name\s*:/i.test(line))?.split(':').slice(1).join(':').trim().slice(0,80)||''
  };
}
export function recipientNamesDiffer(scanned,registered){
  const words=name=>String(name||'').toLowerCase().replace(/\(demo\)/gi,'').match(/\p{L}+/gu)?.sort().join(' ')||'';
  return Boolean(words(scanned)&&words(registered)&&words(scanned)!==words(registered));
}
