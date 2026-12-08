import {createHmac,randomUUID,timingSafeEqual} from 'node:crypto';

const attemptPattern=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const initLease=15000;
const conflict=(message,code)=>{throw Object.assign(new RangeError(message),{code});};
const pending={paymentStatus:'pending'};

export function paystackTestKey(key){
  return typeof key==='string'&&/^sk_test_[a-z0-9]+$/i.test(key);
}

function validSignature(headers,body,key,webhookSecret,now){
  const matches=(expected,signature)=>typeof signature==='string'&&/^[a-f0-9]{128}$/i.test(signature)
    &&timingSafeEqual(expected,Buffer.from(signature,'hex'));
  const current=headers['paystack-signature'];
  if(webhookSecret&&typeof current==='string'){
    const fields=current.split(',').map(field=>field.trim());
    const times=fields.filter(field=>field.startsWith('t='));
    const t=times[0]?.slice(2);
    if(times.length!==1||!/^\d+$/.test(t||'')||Math.abs(now/1000-Number(t))>300)return false;
    const expected=createHmac('sha512',webhookSecret).update(t+'.').update(body).digest();
    return fields.filter(field=>field.startsWith('v1=')).some(field=>matches(expected,field.split(':')[1]));
  }
  if(webhookSecret)return false;
  return matches(createHmac('sha512',key).update(body).digest(),headers['x-paystack-signature']);
}

export function createPaystackCheckout(db,orders,{key,webhookSecret,origin,clock=Date.now,fetchImpl=fetch,onEvent}){
  db.exec(`CREATE TABLE IF NOT EXISTS paystack_checkouts (
    attempt TEXT PRIMARY KEY, reference TEXT UNIQUE NOT NULL, request TEXT NOT NULL,
    link TEXT NOT NULL, amount INTEGER NOT NULL, state TEXT NOT NULL,
    initializing_at INTEGER, checkout_url TEXT, receipt TEXT
  );
  CREATE UNIQUE INDEX IF NOT EXISTS paystack_pending_order_link ON paystack_checkouts(link)
    WHERE link<>'' AND state IN ('pending','review');`);
  if(!db.prepare('PRAGMA table_info(paystack_checkouts)').all().some(column=>column.name==='link_checked_at')){
    db.exec('ALTER TABLE paystack_checkouts ADD COLUMN link_checked_at INTEGER');
  }
  const enabled=paystackTestKey(key);
  const find=db.prepare('SELECT * FROM paystack_checkouts WHERE attempt=?');
  const byReference=db.prepare('SELECT * FROM paystack_checkouts WHERE reference=?');
  const updateState=db.prepare("UPDATE paystack_checkouts SET state=? WHERE attempt=? AND state IN ('pending','review')");
  const result=row=>row.state==='paid'?{paymentStatus:'paid',receipt:JSON.parse(row.receipt)}:
    row.state==='failed'?{paymentStatus:'failed'}:
    row.state==='review'?{paymentStatus:'review'}:
    {...pending,...(row.checkout_url?{checkoutUrl:row.checkout_url}:{})};

  async function request(path,body){
    const options={signal:AbortSignal.timeout(8000),redirect:'error',headers:{Authorization:'Bearer '+key}};
    if(body){
      options.method='POST';
      options.headers['Content-Type']='application/json';
      options.body=JSON.stringify(body);
    }
    const response=await fetchImpl('https://api.paystack.co'+path,options);
    const payload=await response.json();
    if(!body&&(response.status===404||response.status===400&&/reference.*not found/i.test(payload.message||'')))return null;
    if(!response.ok||payload.status!==true||!payload.data)throw Error('Paystack request could not be completed.');
    return payload.data;
  }

  async function verify(row){
    if(!['pending','review'].includes(row.state))return result(row);
    const payment=await request('/transaction/verify/'+encodeURIComponent(row.reference));
    row=find.get(row.attempt);
    if(!['pending','review'].includes(row.state)||!payment)return result(row);
    if(payment.reference!==row.reference||payment.domain!=='test')throw Error('Unexpected Paystack transaction.');
    if(payment.status==='failed'&&row.state==='pending'){
      updateState.run('failed',row.attempt);
    }else if(payment.status==='success'){
      const surcharge=payment.amount-row.amount;
      const matchesRequested=payment.requested_amount==null||payment.requested_amount===row.amount;
      const matchesCharge=Number.isSafeInteger(payment.amount)&&(surcharge===0||
        surcharge>0&&payment.requested_amount===row.amount&&payment.fees===surcharge);
      if(payment.currency!=='NGN'||!matchesRequested||!matchesCharge){
        updateState.run('review',row.attempt);
      }else{
        try{
          const paidAt=Date.parse(payment.paid_at||payment.paidAt);
          const receipt=orders.place(JSON.parse(row.request),false,'',{amountKobo:row.amount,feeKobo:surcharge,
            paidAt:Number.isFinite(paidAt)&&paidAt<=clock()?paidAt:undefined});
          db.prepare("UPDATE paystack_checkouts SET state='paid',receipt=? WHERE attempt=? AND state IN ('pending','review')")
            .run(JSON.stringify(receipt),row.attempt);
        }catch(error){
          if(!(error instanceof RangeError))throw error;
          updateState.run('review',row.attempt);
        }
      }
    }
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
      if(buyerEmail.length>120||!emailPattern.test(buyerEmail))conflict('Enter an email address for Paystack checkout.','buyer_email_required');
      const phone=typeof value.buyerPhone==='string'?value.buyerPhone.replace(/[\s()-]/g,''):'';
      if(!/^(?:\+?234|0)[789]\d{9}$/.test(phone))conflict('Enter a Nigerian mobile number before payment.');
      const order=orders.quote(value);
      if((order.orders||[order]).some(part=>!part.digital&&(!part.buyer.address||!part.buyer.deliveryLocation)))
        conflict('Enter your address and delivery location before payment.');
      const amount=Math.round(order.total*100);
      if(!Number.isSafeInteger(amount)||amount<=0)conflict('This checkout total is unavailable.');
      const inserted=db.prepare("INSERT OR IGNORE INTO paystack_checkouts(attempt,reference,request,link,amount,state) VALUES(?,?,?,?,?,'pending')")
        .run(value.attempt,'kamso-'+randomUUID(),JSON.stringify({...value,buyerEmail}),value.orderLink||'',amount);
      if(!inserted.changes)conflict('A payment is already in progress for this order link.','payment_in_progress');
      row=find.get(value.attempt);
    }
    const started=clock();
    const claim=db.prepare("UPDATE paystack_checkouts SET initializing_at=? WHERE attempt=? AND state='pending' AND checkout_url IS NULL AND (initializing_at IS NULL OR initializing_at<=?)")
      .run(started,row.attempt,started-initLease);
    if(!claim.changes)return result(find.get(row.attempt));
    const saved=JSON.parse(row.request);
    const returnUrl=new URL('/shop.html',baseOrigin);
    returnUrl.search=new URLSearchParams({type:saved.type,id:saved.id,payment:row.attempt,chat:'1',...(saved.orderLink?{link:saved.orderLink}:{})});
    const initialized=await request('/transaction/initialize',{
      email:saved.buyerEmail,amount:row.amount,currency:'NGN',reference:row.reference,callback_url:returnUrl.href,
      metadata:{cancel_action:returnUrl.href},
    });
    const destination=new URL(initialized.authorization_url);
    if(initialized.reference!==row.reference||destination.origin!=='https://checkout.paystack.com'||destination.username||destination.password)
      throw Error('Unexpected Paystack checkout URL.');
    db.prepare("UPDATE paystack_checkouts SET checkout_url=? WHERE attempt=? AND state='pending'").run(destination.href,row.attempt);
    return result(find.get(row.attempt));
  }

  async function webhook(req){
    const chunks=[];
    let size=0;
    for await(const chunk of req){
      const bytes=Buffer.from(chunk);
      size+=bytes.length;
      if(size>128*1024)return 413;
      chunks.push(bytes);
    }
    const raw=Buffer.concat(chunks);
    if(!validSignature(req.headers,raw,key,webhookSecret,clock()))return 401;
    let event;
    try{event=JSON.parse(raw);}catch{return 400;}
    if(event?.event==='charge.success'&&event.data?.domain==='test'&&typeof event.data.reference==='string'){
      const row=byReference.get(event.data.reference);
      if(row)await verify(row);
    }
    // Wallet deposits and payouts use the same signed webhook.
    if(onEvent)await onEvent(event);
    return 200;
  }
  const pendingForLink=db.prepare("SELECT * FROM paystack_checkouts WHERE link=? AND state IN ('pending','review') LIMIT 1");
  const claimLinkCheck=db.prepare(`UPDATE paystack_checkouts SET link_checked_at=?
    WHERE attempt=? AND state IN ('pending','review') AND (link_checked_at IS NULL OR link_checked_at<=?)`);
  async function refreshLink(link){
    const row=pendingForLink.get(link);
    if(!enabled||!row?.checkout_url)return;
    const now=clock();
    if(claimLinkCheck.run(now,row.attempt,now-15000).changes)await verify(row);
  }
  return {enabled,mode:'paystack-test',checkout,webhook,refreshLink,statusForLink:link=>pendingForLink.get(link)?.state};
}
