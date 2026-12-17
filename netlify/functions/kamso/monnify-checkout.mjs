import {randomUUID} from 'node:crypto';

// Shop checkout through Monnify's hosted payment page (card, bank transfer). It works like the old Paystack
// checkout it replaces: the server starts the payment, the buyer pays on Monnify's page, and the order is
// only placed after Monnify itself says the payment is PAID for exactly the order total.
// Sandbox only: test keys start with MK_TEST_ and every call goes to sandbox.monnify.com.

export const monnifyCheckoutSandbox='https://sandbox.monnify.com';
const checkoutOrigin='https://sandbox.sdk.monnify.com';
const attemptPattern=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const initLease=15000;
// A buyer can close a payment that is still pending after this long and start a new one.
export const restartAfter=15*60000;
const conflict=(message,code)=>{throw Object.assign(new RangeError(message),{code});};
const failedStates=['FAILED','EXPIRED','CANCELLED','ABANDONED','REVERSED'];

export const monnifyCheckoutReady=({apiKey,secretKey,contractCode})=>/^MK_TEST_\w+$/.test(apiKey||'')&&Boolean(secretKey)&&Boolean(contractCode);

export function createMonnifyCheckout(db,orders,{apiKey,secretKey,contractCode,origin,clock=Date.now,fetchImpl=fetch}){
  db.exec(`CREATE TABLE IF NOT EXISTS monnify_checkouts (
    attempt TEXT PRIMARY KEY, reference TEXT UNIQUE NOT NULL, request TEXT NOT NULL,
    link TEXT NOT NULL, amount INTEGER NOT NULL, state TEXT NOT NULL,
    initializing_at INTEGER, checkout_url TEXT, receipt TEXT, link_checked_at INTEGER
  );
  CREATE UNIQUE INDEX IF NOT EXISTS monnify_pending_order_link ON monnify_checkouts(link)
    WHERE link<>'' AND state IN ('pending','review');`);
  try{db.exec('ALTER TABLE monnify_checkouts ADD COLUMN created_at INTEGER');}catch{}
  const enabled=monnifyCheckoutReady({apiKey,secretKey,contractCode});
  const find=db.prepare('SELECT * FROM monnify_checkouts WHERE attempt=?');
  const byReference=db.prepare('SELECT * FROM monnify_checkouts WHERE reference=?');
  const updateState=db.prepare("UPDATE monnify_checkouts SET state=? WHERE attempt=? AND state IN ('pending','review')");
  const result=row=>row.state==='paid'?{paymentStatus:'paid',receipt:JSON.parse(row.receipt)}:
    ['failed','closed'].includes(row.state)?{paymentStatus:'failed'}:
    // A closed payment that was paid late is being refunded or checked by hand.
    ['review','refunding','refunded','refund-review'].includes(row.state)?{paymentStatus:'review'}:
    {paymentStatus:'pending',...(row.checkout_url?{checkoutUrl:row.checkout_url}:{})};

  let token=null;
  async function call(path,body){
    const send=bearer=>fetchImpl(monnifyCheckoutSandbox+path,{signal:AbortSignal.timeout(8000),redirect:'error',method:body?'POST':'GET',
      headers:{Authorization:bearer,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
    const login=async()=>{
      const response=await fetchImpl(monnifyCheckoutSandbox+'/api/v1/auth/login',{signal:AbortSignal.timeout(8000),redirect:'error',method:'POST',
        headers:{Authorization:'Basic '+Buffer.from(apiKey+':'+secretKey).toString('base64')}});
      const payload=await response.json().catch(()=>null);
      const access=payload?.responseBody?.accessToken;
      if(!response.ok||!payload?.requestSuccessful||!access)throw Error('Monnify refused the sign-in.');
      token={value:'Bearer '+access,until:clock()+(Math.max(Number(payload.responseBody.expiresIn)||300,60)-30)*1000};
      return token.value;
    };
    let response=await send(token&&token.until>clock()?token.value:await login());
    if(response.status===401)response=await send(await login());
    const payload=await response.json().catch(()=>null);
    // A payment Monnify has never heard of is reported as missing, not as an error.
    if(!body&&response.status===404)return null;
    // Monnify's own reason is kept for the server log; buyers see a plain message.
    if(!response.ok||payload?.requestSuccessful!==true||!payload.responseBody)throw Error('Monnify request could not be completed ('+response.status+(payload?.responseMessage?': '+String(payload.responseMessage).slice(0,160):'')+').');
    return payload.responseBody;
  }

  // A payment the buyer closed to start again. If Monnify later says it was paid, it pays the order when nothing
  // else has; otherwise the money goes back to the buyer automatically.
  async function settleClosed(row,payment){
    const paid=Math.round(Number(payment.amountPaid)*100);
    if(paid===row.amount&&(payment.currency||payment.currencyCode||'NGN')==='NGN'){
      try{
        const receipt=orders.place(JSON.parse(row.request),false,'',{amountKobo:row.amount,feeKobo:0,method:'Monnify'});
        if(db.prepare("UPDATE monnify_checkouts SET state='paid',receipt=? WHERE attempt=? AND state='closed'").run(JSON.stringify(receipt),row.attempt).changes&&row.link)
          db.prepare("UPDATE monnify_checkouts SET state='closed' WHERE link=? AND attempt<>? AND state='pending'").run(row.link,row.attempt);
        return;
      }catch(error){if(!(error instanceof RangeError))throw error;}
    }
    if(!db.prepare("UPDATE monnify_checkouts SET state='refunding' WHERE attempt=? AND state='closed'").run(row.attempt).changes)return;
    try{
      await call('/api/v1/refunds/initiate-refund',{transactionReference:payment.transactionReference,refundReference:'kamso-refund-'+row.attempt,
        refundAmount:paid/100,refundReason:'Second payment for an order that was already paid',customerNote:'Aksistant refunded a payment you no longer needed.'});
      updateClosed.run('refunded',row.attempt);
    }catch(error){
      console.error('Monnify refund needs checking:',row.reference,error.message);
      updateClosed.run('refund-review',row.attempt);
    }
  }
  const updateClosed=db.prepare("UPDATE monnify_checkouts SET state=? WHERE attempt=? AND state='refunding'");

  async function verify(row){
    if(!['pending','review','closed'].includes(row.state))return result(row);
    const payment=await call('/api/v2/merchant/transactions/query?paymentReference='+encodeURIComponent(row.reference));
    row=find.get(row.attempt);
    if(row.state==='closed'){
      if(payment&&String(payment.paymentStatus||'').toUpperCase()==='PAID')await settleClosed(row,payment);
      return result(find.get(row.attempt));
    }
    if(!['pending','review'].includes(row.state)||!payment)return result(row);
    if(payment.paymentReference!==row.reference)throw Error('Unexpected Monnify transaction.');
    const status=String(payment.paymentStatus||'').toUpperCase();
    if(failedStates.includes(status)&&row.state==='pending')updateState.run('failed',row.attempt);
    else if(status==='PAID'){
      const paid=Math.round(Number(payment.amountPaid)*100);
      // Aksistant carries Monnify's fee, so the buyer pays exactly the order total. Anything else is checked by hand.
      if((payment.currency||payment.currencyCode||'NGN')!=='NGN'||paid!==row.amount)updateState.run('review',row.attempt);
      else{
        try{
          const paidAt=Date.parse(String(payment.paidOn||'').replace(' ','T')+(/[zZ]|[+-]\d\d:?\d\d$/.test(payment.paidOn||'')?'':'+01:00'));
          // Monnify keeps its fee from what it settles; Aksistant records that as its own cost.
          const settled=Math.round(Number(payment.settlementAmount)*100);
          const receipt=orders.place(JSON.parse(row.request),false,'',{amountKobo:row.amount,feeKobo:0,method:'Monnify',reference:row.reference,
            providerFeeKobo:Number.isSafeInteger(settled)&&settled>0&&settled<row.amount?row.amount-settled:0,
            paidAt:Number.isFinite(paidAt)&&paidAt<=clock()?paidAt:undefined});
          db.prepare("UPDATE monnify_checkouts SET state='paid',receipt=? WHERE attempt=? AND state IN ('pending','review')")
            .run(JSON.stringify(receipt),row.attempt);
        }catch(error){
          if(!(error instanceof RangeError))throw error;
          updateState.run('review',row.attempt);
        }
      }
    }else if(['OVERPAID','PARTIALLY_PAID'].includes(status))updateState.run('review',row.attempt);
    return result(find.get(row.attempt));
  }

  async function checkout(value,baseOrigin=origin){
    if(!attemptPattern.test(value?.attempt||''))conflict('Review your order and try again.');
    let row=find.get(value.attempt);
    if(row){
      const stored=JSON.parse(row.request);
      if(stored.type!==value.type||stored.id!==value.id)conflict('This payment belongs to another shop.');
      const status=await verify(row);
      if(status.paymentStatus!=='pending'||status.checkoutUrl||value.action==='payment-status')return status;
      row=find.get(value.attempt);
    }else{
      if(value.action==='payment-status')return {paymentStatus:'missing'};
      const buyerEmail=typeof value.buyerEmail==='string'?value.buyerEmail.trim():'';
      if(buyerEmail.length>120||!emailPattern.test(buyerEmail))conflict('Enter an email address for your payment receipt.','buyer_email_required');
      const phone=typeof value.buyerPhone==='string'?value.buyerPhone.replace(/[\s()-]/g,''):'';
      if(!/^(?:\+?234|0)[789]\d{9}$/.test(phone))conflict('Enter a Nigerian mobile number before payment.');
      let order;
      try{order=orders.quote(value);}
      catch(error){if(!(error instanceof RangeError))error.notStarted=true;throw error;}
      if((order.orders||[order]).some(part=>!part.digital&&(!part.buyer.address||!part.buyer.deliveryLocation)))
        conflict('Enter your address and delivery location before payment.');
      const amount=Math.round(order.total*100);
      if(!Number.isSafeInteger(amount)||amount<=0)conflict('This checkout total is unavailable.');
      const inserted=db.prepare("INSERT OR IGNORE INTO monnify_checkouts(attempt,reference,request,link,amount,state,created_at) VALUES(?,?,?,?,?,'pending',?)")
        .run(value.attempt,'kamso-'+randomUUID(),JSON.stringify({...value,buyerEmail}),value.orderLink||'',amount,clock());
      if(!inserted.changes)conflict('A payment is already in progress for this order link.','payment_in_progress');
      row=find.get(value.attempt);
    }
    const started=clock();
    const claim=db.prepare("UPDATE monnify_checkouts SET initializing_at=? WHERE attempt=? AND state='pending' AND checkout_url IS NULL AND (initializing_at IS NULL OR initializing_at<=?)")
      .run(started,row.attempt,started-initLease);
    if(!claim.changes)return result(find.get(row.attempt));
    const saved=JSON.parse(row.request);
    const returnUrl=new URL('/shop.html',baseOrigin);
    returnUrl.search=new URLSearchParams({type:saved.type,id:saved.id,payment:row.attempt,chat:'1',...(saved.orderLink?{link:saved.orderLink}:{})});
    let destination;
    try{
      const started_=await call('/api/v1/merchant/transactions/init-transaction',{
        amount:row.amount/100,customerName:String(saved.buyerName||'Aksistant buyer').slice(0,80),customerEmail:saved.buyerEmail,
        paymentReference:row.reference,paymentDescription:'Aksistant order',currencyCode:'NGN',contractCode,redirectUrl:returnUrl.href,
        paymentMethods:['CARD','ACCOUNT_TRANSFER']});
      destination=new URL(started_.checkoutUrl);
      if(started_.paymentReference!==row.reference||destination.origin!==checkoutOrigin||destination.username||destination.password)
        throw Error('Unexpected Monnify checkout URL.');
    }catch(error){
      // The buyer never reached Monnify, so nothing was paid. Free the claim so trying again starts a new request.
      db.prepare("UPDATE monnify_checkouts SET initializing_at=NULL WHERE attempt=? AND checkout_url IS NULL").run(row.attempt);
      throw Object.assign(error,{notStarted:true});
    }
    db.prepare("UPDATE monnify_checkouts SET checkout_url=? WHERE attempt=? AND state='pending'").run(destination.href,row.attempt);
    return result(find.get(row.attempt));
  }

  // Called with a webhook event whose signature the money service already checked. Monnify is asked again.
  async function event(payload){
    if(payload?.eventType!=='SUCCESSFUL_TRANSACTION')return;
    const reference=payload.eventData?.paymentReference;
    const row=typeof reference==='string'&&byReference.get(reference);
    if(row)await verify(row);
  }
  const pendingForLink=db.prepare("SELECT * FROM monnify_checkouts WHERE link=? AND state IN ('pending','review') LIMIT 1");
  const claimLinkCheck=db.prepare(`UPDATE monnify_checkouts SET link_checked_at=?
    WHERE attempt=? AND state IN ('pending','review') AND (link_checked_at IS NULL OR link_checked_at<=?)`);
  async function refreshLink(link){
    const row=pendingForLink.get(link);
    if(!enabled||!row?.checkout_url)return;
    const now=clock();
    if(claimLinkCheck.run(now,row.attempt,now-15000).changes)await verify(row);
  }
  // What the buyer page needs to offer: continue the open payment, or start again once it has waited long enough.
  function linkPayment(link){
    const row=pendingForLink.get(link);
    if(!row)return undefined;
    return {state:row.state,...(row.state==='pending'&&row.checkout_url?{checkoutUrl:row.checkout_url}:{}),
      ...(row.state==='pending'?{restartAt:(row.created_at||0)+restartAfter}:{})};
  }
  // Closes a stuck payment only after Monnify confirms it still isn't paid, so the buyer is never charged twice.
  async function restartLink(link){
    const row=pendingForLink.get(link);
    if(!row)return {restarted:true};
    if(row.state!=='pending')conflict('Your payment was received and is being checked. Refresh to see your order.','payment_in_review');
    if(clock()<(row.created_at||0)+restartAfter)conflict('This payment may still go through. Try again in a few minutes.','payment_restart_wait');
    if(row.checkout_url){
      const status=await verify(row);
      if(status.paymentStatus==='paid')conflict('This order is already paid.','order_link_paid');
      if(status.paymentStatus==='failed')return {restarted:true};
      if(status.paymentStatus!=='pending')conflict('Your payment was received and is being checked. Refresh to see your order.','payment_in_review');
    }
    db.prepare("UPDATE monnify_checkouts SET state='closed' WHERE attempt=? AND state='pending'").run(row.attempt);
    return {restarted:true};
  }
  // Admin portal: refunds that failed can be tried again, or recorded as done by hand.
  async function retryRefund(attempt){
    const row=find.get(attempt);
    if(row?.state!=='refund-review')return {ok:false,error:'This payment has no refund waiting to be checked.'};
    const payment=await call('/api/v2/merchant/transactions/query?paymentReference='+encodeURIComponent(row.reference));
    if(!payment?.transactionReference)return {ok:false,error:'Monnify has no record of this payment.'};
    if(!db.prepare("UPDATE monnify_checkouts SET state='refunding' WHERE attempt=? AND state='refund-review'").run(attempt).changes)return {ok:false,error:'Someone else is already handling this refund.'};
    try{
      await call('/api/v1/refunds/initiate-refund',{transactionReference:payment.transactionReference,refundReference:'kamso-refund-'+attempt,
        refundAmount:Math.round(Number(payment.amountPaid)*100)/100,refundReason:'Second payment for an order that was already paid',customerNote:'Aksistant refunded a payment you no longer needed.'});
      updateClosed.run('refunded',attempt);
      return {ok:true,state:'refunded'};
    }catch(error){
      updateClosed.run('refund-review',attempt);
      return {ok:false,error:'Monnify did not accept the refund: '+error.message};
    }
  }
  const markRefunded=attempt=>db.prepare("UPDATE monnify_checkouts SET state='refunded' WHERE attempt=? AND state='refund-review'").run(attempt).changes?{ok:true,state:'refunded'}:{ok:false,error:'This payment has no refund waiting to be checked.'};
  const admin={
    rows:()=>db.prepare('SELECT attempt,reference,link,amount,state,created_at,receipt FROM monnify_checkouts ORDER BY COALESCE(created_at,0) DESC').all(),
    check:async attempt=>{const row=find.get(attempt);if(!row)return {ok:false,error:'Payment not found.'};return {ok:true,...await verify(row)};},
    retryRefund,markRefunded
  };
  return {enabled,mode:'monnify-test',checkout,event,refreshLink,restartLink,linkPayment,statusForLink:link=>pendingForLink.get(link)?.state,admin};
}
