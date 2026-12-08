import {BANKS} from './model.mjs';
export const BENEFICIARY_STORE='kamso-beneficiaries-v1';
export function restoreBeneficiaries(raw){try{const rows=JSON.parse(raw);return Array.isArray(rows)?rows.filter(r=>r&&typeof r.bank==='string'&&/^\d{10}$/.test(r.account)&&typeof r.name==='string').slice(0,50):[];}catch{return [];}}
export function transferRecipients(records,saved=[],tab='recent',query=''){const seen=new Set(),q=query.trim().toLowerCase();const rows=tab==='saved'?saved:records.slice().reverse().filter(r=>r.kind==='send').map(r=>({name:r.accountName||'Bank account',account:r.recipient,bank:r.provider}));return rows.filter(r=>{const key=r.bank+'|'+r.account;if(seen.has(key))return false;seen.add(key);return !q||(r.name+' '+r.account+' '+r.bank).toLowerCase().includes(q);});}
export function saveBeneficiary(rows,recipient){return [{name:recipient.name,account:recipient.account,bank:recipient.bank},...rows.filter(r=>r.account!==recipient.account||r.bank!==recipient.bank)].slice(0,50);}

// A NUBAN account number ends in a check digit worked out from the three digit bank code.
export function nubanValid(account,code){if(!/^\d{10}$/.test(account)||!/^\d{3}$/.test(code||''))return false;const sum=[...code+account.slice(0,9)].reduce((total,digit,i)=>total+digit*[3,7,3][i%3],0);return (10-sum%10)%10===Number(account[9]);}
const NUBAN_CODES={'Access Bank':'044',GTBank:'058','Zenith Bank':'057'};
const POPULAR=[/opay/i,/palmpay/i,/moniepoint/i,/kuda/i,/^access bank$/i,/^gtbank|guaranty trust/i,/zenith/i,/first bank/i,/^uba$|united bank for africa/i];
// Guesses only: banks already used for this number, then a matching check digit, then habit and popularity.
export function likelyBanks(account,{banks=BANKS,codes,records=[],saved=[],limit=6}={}){
 if(!/^\d{10}$/.test(account||''))return [];
 const sent=records.filter(r=>r.kind==='send'&&r.status!=='failed').map(r=>({bank:r.provider,account:r.recipient}));
 return banks.map(bank=>{const popular=POPULAR.findIndex(pattern=>pattern.test(bank));return {bank,known:[...sent,...saved].some(r=>r.bank===bank&&r.account===account),checks:nubanValid(account,codes?.get(bank)||NUBAN_CODES[bank]),used:sent.filter(r=>r.bank===bank).length,popular:popular<0?POPULAR.length:popular};})
  .filter(r=>r.known||r.checks||r.used||r.popular<POPULAR.length)
  .sort((a,b)=>b.known-a.known||b.checks-a.checks||b.used-a.used||a.popular-b.popular).slice(0,limit).map(r=>r.bank);
}
export function recentAccounts(records,limit=7,query=''){return transferRecipients(records.filter(r=>r.status!=='failed'),[],'recent',query).filter(r=>BANKS.includes(r.bank)&&/^\d{10}$/.test(r.account)).slice(0,limit);}
// Money sent today in kobo, counting transfers that are paid or still being confirmed.
export function sentToday(records,now=new Date()){const day=new Date(now).toDateString();return records.filter(r=>r.kind==='send'&&r.status!=='failed'&&new Date(r.at).toDateString()===day).reduce((sum,r)=>sum+(r.total||0),0);}
