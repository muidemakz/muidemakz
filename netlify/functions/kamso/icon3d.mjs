// Aksistant 3D icons: one lighting style (Aksistant purple, gold for money, a soft floor shadow), drawn as SVG.
// Each icon is still until it appears, plays a short intro, then floats gently (see icon3d.css).
// Parts that animate carry class "a" and say how in their style: --a (keyframes), --d (delay), --o (origin).
// Icons marked {onSelect:true} only play when their option is chosen (aria-checked="true").

const defs=`<svg id="k3-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<linearGradient id="k3-front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#3f226d"/></linearGradient>
<linearGradient id="k3-deep" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#2b1150"/></linearGradient>
<linearGradient id="k3-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1150"/><stop offset="1" stop-color="#340b45"/></linearGradient>
<linearGradient id="k3-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset=".55" stop-color="#fbbf24"/><stop offset="1" stop-color="#d97706"/></linearGradient>
<linearGradient id="k3-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e8e5ef"/></linearGradient>
<linearGradient id="k3-lav" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2f1f7"/><stop offset="1" stop-color="#c4b5fd"/></linearGradient>
<linearGradient id="k3-green" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4ade80"/><stop offset="1" stop-color="#16a34a"/></linearGradient>
<linearGradient id="k3-flame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#f97316"/></linearGradient>
<linearGradient id="k3-red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f87171"/><stop offset="1" stop-color="#dc2626"/></linearGradient>
<linearGradient id="k3y-deep" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd24d"/><stop offset="1" stop-color="#e08a00"/></linearGradient>
<linearGradient id="k3y-front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#d98a00"/></linearGradient>
<linearGradient id="k3y-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c47a00"/><stop offset="1" stop-color="#8a4a00"/></linearGradient>
<linearGradient id="k3y-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#ffe7ad"/></linearGradient>
<linearGradient id="k3y-lav" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#ffe19a"/></linearGradient>
<radialGradient id="k3-shine" cx=".3" cy=".25" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
</defs></svg>`;
// The gradients live once in the page; every icon points at them. Checked on each draw in case the page was rebuilt.
const ensureDefs=()=>{if(typeof document!=='undefined'&&document.body&&!document.getElementById('k3-defs'))document.body.insertAdjacentHTML('afterbegin',defs);};

const a=(name,delay=0,origin='',extra='')=>`class="a" style="--a:i3d-${name};--d:${delay}s${origin?';--o:'+origin:''}${extra?';'+extra:''}"`;
const burst=(delay,x,y)=>a('burst',delay,'',`--x:${x}px;--y:${y}px`);
const shadow=(cx=48,rx=30)=>`<ellipse class="i3d-shadow" cx="${cx}" cy="76" rx="${rx}" ry="5"/>`;
const tick=(cx,cy,r=8.5,delay=.4)=>`<g ${a('pop',delay)}><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#k3-green)"/><path d="M${cx-r*.45} ${cy+.5} l${r*.33} ${r*.33} ${r*.62} ${-r*.7}" fill="none" stroke="#fff" stroke-width="${r*.27}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const shieldPath='M0 -30 L24 -21 V-4 C24 13 13 23 0 29 C-13 23 -24 13 -24 -4 V-21 Z';
const shield=(cx,cy,s,fill,extra='')=>`<g transform="translate(${cx} ${cy}) scale(${s})"><path d="${shieldPath}" transform="translate(4 2)" fill="url(#k3-side)"/><path d="${shieldPath}" fill="${fill}"/><path d="${shieldPath}" fill="url(#k3-shine)"/>${extra}</g>`;
const phone=(x,y,screen='')=>`<rect x="${x+5}" y="${y+2}" width="34" height="60" rx="9" fill="url(#k3-side)"/><rect x="${x}" y="${y}" width="34" height="60" rx="9" fill="url(#k3-deep)"/><rect x="${x}" y="${y}" width="34" height="60" rx="9" fill="url(#k3-shine)"/><rect x="${x+4}" y="${y+6}" width="26" height="46" rx="5" fill="url(#k3-paper)"/><rect x="${x+13}" y="${y+55}" width="8" height="2" rx="1" fill="#c4b5fd"/>${screen}`;
const bar=(x,top,w=14,base=68)=>`<polygon points="${x+w},${top} ${x+w+6},${top-4} ${x+w+6},${base-4} ${x+w},${base}" fill="url(#k3-side)"/><polygon points="${x},${top} ${x+6},${top-4} ${x+w+6},${top-4} ${x+w},${top}" fill="#ddd6fe"/><rect x="${x}" y="${top}" width="${w}" height="${base-top}" fill="url(#k3-front)"/><rect x="${x+2}" y="${top+2}" width="3" height="${base-top-4}" rx="1.5" fill="#fff" opacity=".3"/>`;
const coin=(cx,cy,r=11)=>`<ellipse cx="${cx+1}" cy="${cy+2}" rx="${r}" ry="${r}" fill="#b45309"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#k3-gold)"/><circle cx="${cx}" cy="${cy}" r="${r*.68}" fill="none" stroke="#fff7d6" stroke-width="1.4" opacity=".8"/><text x="${cx}" y="${cy+r*.38}" text-anchor="middle" font-size="${r}" font-weight="800" fill="#92400e" font-family="Plus Jakarta Sans,sans-serif">₦</text>`;

const icons={
 // Sign-up: Aksistant is chat-first, so the phone talks.
 'phone-chat':()=>shadow(44,26)+`<g ${a('rise')}>${phone(26,12,'<rect x="34" y="30" width="16" height="4" rx="2" fill="#ddd6fe"/><rect x="34" y="38" width="12" height="4" rx="2" fill="#ddd6fe"/><rect x="40" y="46" width="12" height="4" rx="2" fill="#c4b5fd"/>')}</g>
  <g ${a('pop',.35,'0% 100%')}><path d="M54 6 h26 a10 10 0 0 1 10 10 v4 a10 10 0 0 1 -10 10 h-16 l-8 6 v-6 a10 10 0 0 1 -8 -10 v-4 a10 10 0 0 1 6 -10z" fill="url(#k3-paper)" stroke="#c4b5fd" stroke-width="1.2"/>
  <circle ${a('pop',.55)} cx="62" cy="18" r="2.6" fill="#513482"/><circle ${a('pop',.65)} cx="70" cy="18" r="2.6" fill="#513482"/><circle ${a('pop',.75)} cx="78" cy="18" r="2.6" fill="#513482"/></g>`,
 // Activate your wallet (BVN).
 'wallet-shield':()=>shadow(46,32)+`<g ${a('rise')}><rect x="17" y="28" width="56" height="40" rx="9" fill="url(#k3-side)"/><rect x="12" y="26" width="56" height="40" rx="9" fill="url(#k3-deep)"/><rect x="12" y="26" width="56" height="40" rx="9" fill="url(#k3-shine)"/>
  <path d="M16 26 L52 14 a4 4 0 0 1 5 3 l2 9z" fill="#c4b5fd"/><rect x="50" y="38" width="22" height="16" rx="6" fill="url(#k3-gold)"/><circle cx="58" cy="46" r="2.6" fill="#92400e"/></g>
  <g ${a('slide',.3)}>${shield(74,46,.62,'url(#k3-lav)','<path d="M-9 0 l6 6 12 -13" fill="none" stroke="#2b1150" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')}</g>`,
 // Take a selfie.
 'camera-scan':()=>shadow(48,30)+`<g ${a('rise')}><rect x="34" y="18" width="20" height="10" rx="3" fill="url(#k3-side)"/><rect x="27" y="27" width="52" height="38" rx="9" fill="url(#k3-side)"/><rect x="22" y="25" width="52" height="38" rx="9" fill="url(#k3-deep)"/><rect x="22" y="25" width="52" height="38" rx="9" fill="url(#k3-shine)"/>
  <circle cx="48" cy="44" r="13" fill="#340b45"/><circle cx="48" cy="44" r="9" fill="url(#k3-lav)"/><circle cx="48" cy="44" r="4.5" fill="#2b1150"/><circle cx="45" cy="41" r="2" fill="#fff"/><circle cx="66" cy="32" r="2.6" fill="url(#k3-gold)"/></g>
  <g ${a('close',.25)} fill="none" stroke="url(#k3-gold)" stroke-width="4" stroke-linecap="round"><path d="M10 20 V10 H20"/><path d="M76 10 H86 V20"/><path d="M86 62 V72 H76"/><path d="M20 72 H10 V62"/></g>
  <rect ${a('scan',.6)} x="14" y="12" width="68" height="2.5" rx="1.2" fill="#22c55e" opacity="0"/>`,
 // You're verified, and anywhere a check has passed.
 'shield-tick':()=>shadow(48,26)+`<g ${a('drop')}>${shield(48,40,1,'url(#k3-deep)','<path d="M0 -22 L17 -15.5 V-3 C17 9 9 16 0 21 C-9 16 -17 9 -17 -3 V-15.5 Z" fill="none" stroke="#ddd6fe" stroke-width="1.6" opacity=".7"/>')}${tick(48,40,11,.4)}</g>
  <g fill="url(#k3-gold)"><rect ${burst(.55,-14,-10)} x="20" y="20" width="5" height="5" rx="1"/><circle ${burst(.6,12,-12)} cx="76" cy="18" r="3" fill="#a78bfa"/><rect ${burst(.65,14,6)} x="78" y="44" width="5" height="5" rx="1" fill="#4ade80"/><circle ${burst(.7,-12,8)} cx="16" cy="48" r="2.6"/></g>`,
 // "Welcome to Aksistant!" username.
 'badge-at':()=>shadow(48,24)+`<g ${a('swing',0,'50% 0%')}><rect x="43" y="2" width="10" height="12" rx="3" fill="url(#k3-gold)"/>
  <rect x="28" y="14" width="48" height="56" rx="9" fill="#c4b5fd"/><rect x="24" y="12" width="48" height="56" rx="9" fill="url(#k3-paper)"/><path d="M24 21 a9 9 0 0 1 9 -9 h30 a9 9 0 0 1 9 9 v5 h-48z" fill="url(#k3-deep)"/><rect x="40" y="16" width="16" height="4" rx="2" fill="#fff" opacity=".8"/>
  <circle cx="48" cy="40" r="10" fill="url(#k3-lav)"/><text x="48" y="45" text-anchor="middle" font-size="15" font-weight="800" fill="#2b1150" font-family="Plus Jakarta Sans,sans-serif">@</text>
  <rect x="34" y="54" width="28" height="4" rx="2" fill="#c4b5fd"/><rect x="38" y="61" width="20" height="3" rx="1.5" fill="#ddd6fe"/></g>`,
 // You're ready.
 rocket:()=>shadow(48,20)+`<g ${a('lift')}><g ${a('flicker',0,'50% 0%')}><path d="M41 58 Q48 82 55 58 Z" fill="url(#k3-flame)"/></g>
  <path d="M34 40 L22 58 L35 55 Z" fill="url(#k3-gold)"/><path d="M62 40 L74 58 L61 55 Z" fill="#d97706"/>
  <path d="M48 4 C61 14 65 32 62 56 H34 C31 32 35 14 48 4Z" fill="url(#k3-deep)"/><path d="M48 4 C61 14 65 32 62 56 H48 Z" fill="#340b45" opacity=".35"/><path d="M48 4 C61 14 65 32 62 56 H34 C31 32 35 14 48 4Z" fill="url(#k3-shine)"/>
  <circle cx="48" cy="28" r="8" fill="url(#k3-paper)" stroke="#340b45" stroke-width="2.4"/><circle cx="46" cy="26" r="2.4" fill="#fff"/><rect x="40" y="55" width="16" height="5" rx="2" fill="url(#k3-side)"/></g>`,
 // Verification & tiers.
 'shields-stack':()=>shadow(48,32)+`<g ${a('drop',0)}>${shield(30,42,.6,'url(#k3-lav)')}</g><g ${a('drop',.12)}>${shield(66,42,.6,'url(#k3-front)')}</g>
  <g ${a('drop',.24)}>${shield(48,44,.78,'url(#k3-deep)','<path d="M-9 0 l6 6 12 -13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')}</g>`,
 // Payout accounts: verify first.
 'bank-lock':()=>shadow(46,32)+`<g ${a('rise')}><rect x="12" y="62" width="64" height="7" rx="2" fill="url(#k3-side)"/><rect x="16" y="57" width="56" height="6" rx="2" fill="#c4b5fd"/>
  <rect x="21" y="32" width="8" height="25" fill="url(#k3-front)"/><rect x="33" y="32" width="8" height="25" fill="url(#k3-front)"/><rect x="45" y="32" width="8" height="25" fill="url(#k3-front)"/><rect x="57" y="32" width="8" height="25" fill="url(#k3-front)"/>
  <rect x="15" y="28" width="58" height="5" rx="1.5" fill="#c4b5fd"/><polygon points="73,29 79,26 50,8 44,11" fill="url(#k3-side)"/><polygon points="13,29 44,11 75,29" fill="url(#k3-deep)"/><circle cx="44" cy="22" r="3" fill="url(#k3-gold)"/></g>
  <g ${a('pop',.3)}><path ${a('shackle',.55)} d="M64 52 V45 a7 7 0 0 1 14 0 V52" fill="none" stroke="#230d40" stroke-width="3.6"/><rect x="60" y="50" width="22" height="18" rx="5" fill="url(#k3-gold)"/><circle cx="71" cy="57" r="2.4" fill="#92400e"/><rect x="70" y="58" width="2" height="5" rx="1" fill="#92400e"/></g>`,
 // Shop tab before a shop exists, and "No products yet".
 shopfront:()=>shadow(48,34)+`<g ${a('rise')}><polygon points="76,24 82,20 82,66 76,70" fill="#c4b5fd"/><rect x="16" y="24" width="60" height="46" fill="url(#k3-paper)" stroke="#ddd6fe"/><rect class="roof" x="16" y="18" width="60" height="9" rx="2" fill="url(#k3-deep)"/>
  <rect ${a('glow',.55)} x="23" y="48" width="22" height="15" rx="2.5" fill="#fde68a"/><rect x="23" y="48" width="22" height="15" rx="2.5" fill="none" stroke="#c4b5fd" stroke-width="1.4"/><rect class="door" x="52" y="46" width="16" height="24" rx="2.5" fill="url(#k3-deep)"/><circle cx="64" cy="58" r="1.4" fill="url(#k3-gold)"/></g>
  <g ${a('unroll',.25,'50% 0%')}><path d="M12 27 H80 V38 H12Z" fill="#fff"/><path class="stripes" d="M12 27 h11.3 v11 h-11.3z M34.6 27 h11.3 v11 h-11.3z M57.2 27 h11.3 v11 h-11.3z" fill="url(#k3-deep)"/>
  <circle cx="17.7" cy="38" r="5.65" fill="#513482"/><circle cx="29" cy="38" r="5.65" fill="#fff"/><circle cx="40.3" cy="38" r="5.65" fill="#513482"/><circle cx="51.6" cy="38" r="5.65" fill="#fff"/><circle cx="62.9" cy="38" r="5.65" fill="#513482"/><circle cx="74.2" cy="38" r="5.65" fill="#fff"/></g>`,
 // Shop setup checklist.
 clipboard:()=>shadow(48,26)+`<g ${a('rise')}><rect x="29" y="13" width="46" height="60" rx="8" fill="url(#k3-side)"/><rect x="24" y="11" width="46" height="60" rx="8" fill="url(#k3-deep)"/><rect x="29" y="19" width="36" height="47" rx="3" fill="url(#k3-paper)"/><rect x="38" y="6" width="18" height="10" rx="3" fill="url(#k3-gold)"/>
  <rect x="44" y="29" width="16" height="4" rx="2" fill="#ddd6fe"/><rect x="44" y="41" width="13" height="4" rx="2" fill="#ddd6fe"/><rect x="44" y="53" width="15" height="4" rx="2" fill="#ddd6fe"/></g>
  ${tick(37,31,4.6,.35)}${tick(37,43,4.6,.5)}${tick(37,55,4.6,.65)}`,
 // What brings you to Aksistant: resell, sell, pay. These play when chosen.
 chart:()=>shadow(48,32)+`${['',.1,.2].map((d,i)=>`<g ${a('grow',d||0,'50% 100%')}>${bar([16,37,58][i],[50,38,24][i])}</g>`).join('')}
  <path class="a" style="--a:i3d-draw;--d:.35s" d="M12 46 C30 40 46 30 74 12" fill="none" stroke="url(#k3-gold)" stroke-width="5" stroke-linecap="round" stroke-dasharray="110"/>
  <g ${a('pop',.85)}><polygon points="80,8 68,9 77,19" fill="#f59e0b" stroke="#f59e0b" stroke-width="2" stroke-linejoin="round"/></g>
  <path ${a('spark',.9)} d="M86 28 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#fde68a" opacity="0"/>`,
 bag:()=>shadow(48,28)+`<g ${a('hop',0,'50% 100%')}><path d="M38 27 C38 10 58 10 58 27" fill="none" stroke="#340b45" stroke-width="5" stroke-linecap="round"/><path d="M38 27 C38 12 58 12 58 27" fill="none" stroke="#c4b5fd" stroke-width="2.4" stroke-linecap="round"/>
  <polygon points="66,28 75,22 73,62 64,69" fill="url(#k3-side)"/><polygon points="26,28 35,22 75,22 66,28" fill="#ddd6fe"/><path d="M26 28 H66 L64 69 H28 Z" fill="url(#k3-deep)"/><path d="M26 28 H66 L64 69 H28 Z" fill="url(#k3-shine)"/>
  <path d="M36 36 C36 46 56 46 56 36" fill="none" stroke="#e8e5ef" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
  <g ${a('swing',.25,'50% 0%')}><path d="M70 30 l0 7" stroke="#340b45" stroke-width="1.6"/><path d="M64 37 h12 v15 l-6 5 -6 -5z" fill="url(#k3-gold)"/><circle cx="70" cy="42" r="1.6" fill="#92400e"/></g></g>`,
 'phone-coin':()=>shadow(46,26)+`<g ${a('tilt',0,'50% 100%')}>${phone(30,9,'<rect x="38" y="50" width="18" height="3" rx="1.5" fill="#ddd6fe"/>')}${tick(47,36,8.5,.75)}</g><g ${a('coin',.15)}>${coin(72,47)}</g>`,

 // Pastel panels (sheets and confirmations).
 // Aksistant credits.
 coins:()=>shadow(44,30)+[62,54,46].map((y,i)=>`<g ${a('drop',i*.12)}><path d="M18 ${y} v6 a18 6 0 0 0 36 0 v-6z" fill="#d97706"/><path d="M18 ${y+3} a18 6 0 0 0 36 0" fill="none" stroke="#fbbf24" stroke-width="1" opacity=".7"/><ellipse cx="36" cy="${y}" rx="18" ry="6" fill="url(#k3-gold)"/><ellipse cx="36" cy="${y}" rx="11" ry="3.4" fill="none" stroke="#fff7d6" stroke-width="1.2" opacity=".8"/></g>`).join('')+`<g ${a('coin',.4)}>${coin(66,44,14)}</g>`,
 // Review pending, campaign end date.
 clock:()=>shadow(48,26)+`<g ${a('rise')}><circle cx="30" cy="20" r="8" fill="url(#k3-gold)"/><circle cx="66" cy="20" r="8" fill="url(#k3-gold)"/><path d="M34 66 l-5 7 M62 66 l5 7" stroke="#340b45" stroke-width="4" stroke-linecap="round"/>
  <circle cx="51" cy="45" r="25" fill="url(#k3-side)"/><circle cx="48" cy="43" r="25" fill="url(#k3-deep)"/><circle cx="48" cy="43" r="25" fill="url(#k3-shine)"/><circle cx="48" cy="43" r="19" fill="url(#k3-paper)"/>
  <circle cx="48" cy="28" r="1.6" fill="#c4b5fd"/><circle cx="63" cy="43" r="1.6" fill="#c4b5fd"/><circle cx="48" cy="58" r="1.6" fill="#c4b5fd"/><circle cx="33" cy="43" r="1.6" fill="#c4b5fd"/>
  <rect x="46.5" y="34" width="3" height="11" rx="1.5" fill="#340b45" transform="rotate(50 48 43)"/><rect ${a('spin',.3,'50% 100%')} x="47" y="29" width="2" height="15" rx="1" fill="#513482"/><circle cx="48" cy="43" r="3" fill="url(#k3-gold)"/></g>`,
 // Terms, drafts.
 document:()=>shadow(48,26)+`<g ${a('rise')}><path d="M30 10 H58 L72 24 V72 a4 4 0 0 1 -4 4 H34 a4 4 0 0 1 -4 -4Z" transform="translate(4 2)" fill="url(#k3-side)"/><path d="M28 8 H56 L70 22 V70 a4 4 0 0 1 -4 4 H32 a4 4 0 0 1 -4 -4 V12 a4 4 0 0 1 4 -4Z" fill="url(#k3-paper)" stroke="#ddd6fe"/><path d="M56 8 V18 a4 4 0 0 0 4 4 H70Z" fill="#c4b5fd"/>
  <rect x="35" y="20" width="16" height="5" rx="2.5" fill="url(#k3-deep)"/></g>
  ${[32,40,48,56].map((y,i)=>`<rect ${a('wipe',.3+i*.1,'0% 50%')} x="35" y="${y}" width="${[28,24,28,18][i]}" height="3.4" rx="1.7" fill="#c4b5fd"/>`).join('')}
  <g ${a('pop',.75)}><circle cx="64" cy="64" r="9" fill="url(#k3-gold)"/><path d="M60 70 l-3 9 5 -3 2 5 2 -9z M68 70 l3 9 -5 -3" fill="#d97706"/><circle cx="64" cy="64" r="5" fill="none" stroke="#fff7d6" stroke-width="1.4"/></g>`,
 // Deactivate a link, cancel a campaign.
 alert:()=>shadow(48,30)+`<g ${a('shake',0,'50% 100%')}><path d="M48 14 L82 70 H14 Z" transform="translate(4 3)" fill="#b45309" stroke="#b45309" stroke-width="9" stroke-linejoin="round"/><path d="M48 12 L82 68 H14 Z" fill="url(#k3-gold)" stroke="url(#k3-gold)" stroke-width="9" stroke-linejoin="round"/><path d="M48 12 L82 68 H14 Z" fill="url(#k3-shine)"/>
  <rect x="44.5" y="30" width="7" height="22" rx="3.5" fill="#78350f"/><circle cx="48" cy="60" r="4" fill="#78350f"/></g>`,
 // No matching results.
 search:()=>shadow(46,28)+`<g ${a('rise')}><path d="M60 56 L78 72" stroke="url(#k3-gold)" stroke-width="10" stroke-linecap="round"/><circle cx="44" cy="40" r="24" fill="url(#k3-side)"/><circle cx="41" cy="37" r="24" fill="url(#k3-deep)"/><circle cx="41" cy="37" r="16" fill="url(#k3-paper)"/><circle cx="41" cy="37" r="24" fill="url(#k3-shine)"/><path d="M31 33 a11 11 0 0 1 9 -8" fill="none" stroke="#c4b5fd" stroke-width="3" stroke-linecap="round"/></g>`,
 // Remove and delete. Red, like every destructive action.
 bin:()=>shadow(48,24)+`<g ${a('rise')}><path d="M30 30 H70 L66 72 H34 Z" transform="translate(3 0)" fill="#7f1d1d"/><path d="M28 30 H68 L64 72 H32 Z" fill="url(#k3-red)"/><path d="M28 30 H68 L64 72 H32 Z" fill="url(#k3-shine)"/>
  <path d="M40 38 L41 64 M48 38 V64 M56 38 L55 64" stroke="#fee2e2" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>
  <g ${a('lid',.3,'100% 100%')}><rect x="40" y="13" width="16" height="7" rx="3" fill="#b91c1c"/><rect x="22" y="19" width="52" height="9" rx="4.5" fill="#991b1b" transform="translate(2 2)"/><rect x="22" y="19" width="52" height="9" rx="4.5" fill="url(#k3-red)"/></g>`,
 // Switch Earn role.
 people:()=>shadow(46,32)+`<g ${a('rise')}><circle cx="62" cy="26" r="10" fill="#c4b5fd"/><path d="M44 66 a18 18 0 0 1 36 0 v4 H44Z" fill="#c4b5fd"/><path d="M44 66 a18 18 0 0 1 36 0 v4 H44Z" fill="url(#k3-shine)"/></g>
  <g ${a('rise',.12)}><circle cx="38" cy="30" r="12" fill="url(#k3-deep)"/><circle cx="38" cy="30" r="12" fill="url(#k3-shine)"/><path d="M16 72 a22 22 0 0 1 44 0 v2 H16Z" fill="url(#k3-deep)"/><path d="M16 72 a22 22 0 0 1 44 0 v2 H16Z" fill="url(#k3-shine)"/></g>
  <g ${a('spin',.4)}><circle cx="76" cy="54" r="11" fill="url(#k3-gold)"/><path d="M70 52 a6 6 0 0 1 11 -2 M82 56 a6 6 0 0 1 -11 2" fill="none" stroke="#78350f" stroke-width="2.2" stroke-linecap="round"/><path d="M81 46 v4 h-4 M71 62 v-4 h4" fill="none" stroke="#78350f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`,
 // Use biometrics.
 'face-scan':()=>shadow(48,24)+`<g ${a('rise')}><circle cx="51" cy="45" r="22" fill="url(#k3-side)"/><circle cx="48" cy="42" r="22" fill="url(#k3-deep)"/><circle cx="48" cy="42" r="22" fill="url(#k3-shine)"/>
  <circle cx="40" cy="38" r="3" fill="#fff"/><circle cx="56" cy="38" r="3" fill="#fff"/><path d="M39 49 q9 8 18 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
  <g ${a('close',.25)} fill="none" stroke="url(#k3-gold)" stroke-width="4" stroke-linecap="round"><path d="M14 22 V12 H24"/><path d="M72 12 H82 V22"/><path d="M82 62 V72 H72"/><path d="M24 72 H14 V62"/></g>
  <rect ${a('scan',.6)} x="18" y="14" width="60" height="2.5" rx="1.2" fill="#22c55e" opacity="0"/>`,
 // 50 Credits welcome gift.
 gift:()=>shadow(48,30)+`<g ${a('rise')}><path d="M26 40 H70 V70 a4 4 0 0 1 -4 4 H30 a4 4 0 0 1 -4 -4Z" transform="translate(4 0)" fill="url(#k3-side)"/><path d="M24 40 H68 V70 a4 4 0 0 1 -4 4 H28 a4 4 0 0 1 -4 -4Z" fill="url(#k3-deep)"/><path d="M24 40 H68 V70 a4 4 0 0 1 -4 4 H28 a4 4 0 0 1 -4 -4Z" fill="url(#k3-shine)"/><rect x="41" y="40" width="10" height="34" fill="url(#k3-gold)"/></g>
  <g ${a('lift',.25)}><path d="M46 26 C36 12 24 18 32 26 M46 26 C56 12 68 18 60 26" fill="none" stroke="url(#k3-gold)" stroke-width="5" stroke-linecap="round"/><rect x="21" y="27" width="54" height="13" rx="4" fill="#230d40" transform="translate(2 1)"/><rect x="20" y="26" width="54" height="13" rx="4" fill="url(#k3-front)"/><rect x="41" y="26" width="10" height="13" fill="url(#k3-gold)"/></g>
  <path ${a('spark',.8)} d="M80 22 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#fde68a" opacity="0"/><path ${a('spark',.95)} d="M16 46 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5z" fill="#c4b5fd" opacity="0"/>`,
 // Try your microphone.
 mic:()=>shadow(48,20)+`<g ${a('rise')}><path d="M30 40 a18 18 0 0 0 36 0" fill="none" stroke="url(#k3-gold)" stroke-width="4.5" stroke-linecap="round"/><rect x="46" y="58" width="5" height="11" fill="#d97706"/><rect x="36" y="68" width="25" height="5" rx="2.5" fill="url(#k3-gold)"/>
  <rect x="38" y="8" width="22" height="44" rx="11" fill="url(#k3-side)"/><rect x="36" y="6" width="22" height="44" rx="11" fill="url(#k3-deep)"/><rect x="36" y="6" width="22" height="44" rx="11" fill="url(#k3-shine)"/><path d="M41 18 H53 M41 24 H53 M41 30 H53" stroke="#c4b5fd" stroke-width="2.2" stroke-linecap="round"/></g>
  <g fill="none" stroke="#a78bfa" stroke-width="3.4" stroke-linecap="round"><path ${a('pop',.45)} d="M70 20 a14 14 0 0 1 0 20"/><path ${a('pop',.6)} d="M77 14 a22 22 0 0 1 0 32"/><path ${a('pop',.45)} d="M24 20 a14 14 0 0 0 0 20"/><path ${a('pop',.6)} d="M17 14 a22 22 0 0 0 0 32"/></g>`,
 // Take a quick tour.
 chat:()=>shadow(48,30)+`<g ${a('pop',0,'100% 100%')}><path d="M42 10 h34 a10 10 0 0 1 10 10 v12 a10 10 0 0 1 -10 10 h-2 v8 l-9 -8 h-23 a10 10 0 0 1 -10 -10 v-12 a10 10 0 0 1 10 -10z" fill="url(#k3-paper)" stroke="#ddd6fe" stroke-width="1.4"/><rect x="42" y="20" width="30" height="4" rx="2" fill="#ddd6fe"/><rect x="42" y="28" width="20" height="4" rx="2" fill="#ddd6fe"/></g>
  <g ${a('pop',.2,'0% 100%')}><path d="M18 34 h36 a10 10 0 0 1 10 10 v12 a10 10 0 0 1 -10 10 h-24 l-10 9 v-9 a10 10 0 0 1 -12 -10 v-12 a10 10 0 0 1 10 -10z" transform="translate(3 2)" fill="url(#k3-side)"/><path d="M18 34 h36 a10 10 0 0 1 10 10 v12 a10 10 0 0 1 -10 10 h-24 l-10 9 v-9 a10 10 0 0 1 -12 -10 v-12 a10 10 0 0 1 10 -10z" fill="url(#k3-deep)"/><path d="M18 34 h36 a10 10 0 0 1 10 10 v12 a10 10 0 0 1 -10 10 h-24 l-10 9 v-9 a10 10 0 0 1 -12 -10 v-12 a10 10 0 0 1 10 -10z" fill="url(#k3-shine)"/>
  <circle ${a('pop',.45)} cx="26" cy="50" r="3.2" fill="#fff"/><circle ${a('pop',.55)} cx="36" cy="50" r="3.2" fill="#fff"/><circle ${a('pop',.65)} cx="46" cy="50" r="3.2" fill="#fff"/></g>`,
 // Share a shop or link.
 share:()=>shadow(48,30)+`<path class="a" style="--a:i3d-draw;--d:.3s" d="M30 46 L64 24 M30 46 L64 64" fill="none" stroke="url(#k3-gold)" stroke-width="5" stroke-linecap="round" stroke-dasharray="110"/>
  ${[[30,46,13,0],[64,24,11,.15],[64,64,11,.25]].map(([x,y,r,d])=>`<g ${a('pop',d)}><circle cx="${x+2}" cy="${y+2}" r="${r}" fill="url(#k3-side)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#k3-deep)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#k3-shine)"/><circle cx="${x}" cy="${y}" r="${r*.38}" fill="#e8e5ef"/></g>`).join('')}`,

 // Success and empty moments.
 // Payment or transfer successful.
 'coin-tick':()=>shadow(48,26)+`<g ${a('coin')}>${coin(46,40,26)}</g>${tick(68,58,11,.45)}
  <g fill="url(#k3-gold)"><rect ${burst(.55,-14,-10)} x="16" y="16" width="5" height="5" rx="1"/><circle ${burst(.6,12,-12)} cx="78" cy="16" r="3" fill="#a78bfa"/><circle ${burst(.7,-12,8)} cx="14" cy="56" r="2.6" fill="#4ade80"/></g>`,
 // Order paid, for the buyer.
 'bag-tick':()=>shadow(48,28)+`<g ${a('hop',0,'50% 100%')}><path d="M38 27 C38 10 58 10 58 27" fill="none" stroke="#340b45" stroke-width="5" stroke-linecap="round"/>
  <polygon points="66,28 75,22 73,62 64,69" fill="url(#k3-side)"/><polygon points="26,28 35,22 75,22 66,28" fill="#ddd6fe"/><path d="M26 28 H66 L64 69 H28 Z" fill="url(#k3-deep)"/><path d="M26 28 H66 L64 69 H28 Z" fill="url(#k3-shine)"/>
  <path d="M36 36 C36 46 56 46 56 36" fill="none" stroke="#e8e5ef" stroke-width="2.4" stroke-linecap="round" opacity=".85"/></g>${tick(68,60,11,.4)}`,
 // No transactions yet.
 receipt:()=>shadow(48,24)+`<g ${a('rise')}><path d="M32 8 H70 V74 l-5 -4 -5 4 -5 -4 -5 4 -5 -4 -5 4 -5 -4 -5 4Z" transform="translate(3 2)" fill="#c4b5fd"/><path d="M30 6 H68 V72 l-5 -4 -5 4 -5 -4 -5 4 -5 -4 -5 4 -5 -4 -5 4Z" fill="url(#k3-paper)" stroke="#ddd6fe"/>
  <rect x="37" y="15" width="16" height="5" rx="2.5" fill="url(#k3-deep)"/></g>
  ${[28,36,44].map((y,i)=>`<rect ${a('wipe',.25+i*.1,'0% 50%')} x="37" y="${y}" width="${[24,18,22][i]}" height="3" rx="1.5" fill="#ddd6fe" stroke-dasharray="3 3"/>`).join('')}
  <g ${a('pop',.6)}><rect x="37" y="54" width="24" height="5" rx="2.5" fill="#e8e5ef"/><circle cx="66" cy="20" r="7" fill="url(#k3-gold)"/><text x="66" y="23.5" text-anchor="middle" font-size="9" font-weight="800" fill="#92400e" font-family="Plus Jakarta Sans,sans-serif">₦</text></g>`,
 // No orders yet: an open, empty box.
 box:()=>shadow(48,32)+`<g ${a('rise')}><polygon points="20,36 48,46 48,74 20,64" fill="url(#k3-front)"/><polygon points="48,46 76,36 76,64 48,74" fill="url(#k3-side)"/><polygon points="20,36 48,26 76,36 48,46" fill="#340b45"/>
  <path d="M30 36 L48 30 L66 36 L48 42Z" fill="#23052f" opacity=".6"/></g>
  <g ${a('flap',.25,'100% 100%')}><polygon points="20,36 8,26 36,16 48,26" fill="#ddd6fe"/></g><g ${a('flap',.35,'0% 100%')}><polygon points="76,36 88,26 60,16 48,26" fill="#c4b5fd"/></g>`,
 // No return requests yet: a closed box with a return arrow.
 'box-return':()=>shadow(46,32)+`<g ${a('rise')}><polygon points="18,34 46,44 46,72 18,62" fill="url(#k3-front)"/><polygon points="46,44 74,34 74,62 46,72" fill="url(#k3-side)"/><polygon points="18,34 46,24 74,34 46,44" fill="#ddd6fe"/>
  <polygon points="28,30 56,20 62,22 34,32" fill="url(#k3-gold)"/><polygon points="34,32 40,34 40,44 34,42" fill="#d97706"/></g>
  <g ${a('pop',.35,'100% 100%')}><path d="M80 30 C80 8 52 2 38 13" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M80 30 C80 8 52 2 38 13" fill="none" stroke="url(#k3-gold)" stroke-width="5.5" stroke-linecap="round"/><path d="M45 5 L37 13.5 L48 17" fill="none" stroke="url(#k3-gold)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></g>`,
 // Your cart is empty.
 cart:()=>shadow(48,30)+`<g ${a('roll')}><path d="M8 18 H18 L28 56 H72" fill="none" stroke="#340b45" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M22 26 H80 L72 50 H29Z" transform="translate(3 2)" fill="url(#k3-side)"/><path d="M22 26 H80 L72 50 H29Z" fill="url(#k3-deep)"/><path d="M22 26 H80 L72 50 H29Z" fill="url(#k3-shine)"/>
  <path d="M36 30 L39 46 M50 30 V46 M64 30 L61 46" stroke="#c4b5fd" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="34" cy="66" r="6" fill="#340b45"/><circle cx="34" cy="66" r="2.4" fill="url(#k3-gold)"/><circle cx="66" cy="66" r="6" fill="#340b45"/><circle cx="66" cy="66" r="2.4" fill="url(#k3-gold)"/></g>`,
 // No payout account yet.
 bank:()=>shadow(48,32)+`<g ${a('rise')}><rect x="14" y="62" width="68" height="7" rx="2" fill="url(#k3-side)"/><rect x="18" y="57" width="60" height="6" rx="2" fill="#c4b5fd"/>
  <rect x="23" y="32" width="8" height="25" fill="url(#k3-front)"/><rect x="36" y="32" width="8" height="25" fill="url(#k3-front)"/><rect x="52" y="32" width="8" height="25" fill="url(#k3-front)"/><rect x="65" y="32" width="8" height="25" fill="url(#k3-front)"/>
  <rect x="17" y="28" width="62" height="5" rx="1.5" fill="#c4b5fd"/><polygon points="77,29 83,26 54,8 48,11" fill="url(#k3-side)"/><polygon points="15,29 48,10 79,29" fill="url(#k3-deep)"/></g><g ${a('coin',.35)}>${coin(48,21,5)}</g>`
};

// Flat panel icons that have a 3D version. Anything not listed keeps its flat icon.
const emblems={ShoppingBag:'bag',ReceiptText:'receipt',Share2:'share',User:'people',Search:'search',CircleAlert:'alert',CircleCheck:'shield-tick',MapPin:'box',Coins:'coins',ShieldCheck:'shield-tick',Clock:'clock',FileText:'document',ShoppingBag:'bag',CircleAlert:'alert',Trash2:'bin',Users:'people',ScanFace:'face-scan',Gift:'gift',Mic:'mic',MessageCircle:'chat',Share2:'share',TrendingUp:'chart'};
// The art for a pastel panel: the 3D icon when there is one, otherwise the old flat emblem.
export function panelArt(iconName,Icon){
 return emblems[iconName]?icon3d(emblems[iconName],{size:'md'}):'<span class="credit-emblem" aria-hidden="true">'+Icon(iconName)+'</span>';
}

export const ICON3D_NAMES=Object.keys(icons);
// icon3d('rocket',{size:'lg'}): size is lg (welcome panels), md (page headers), sm (option cards).
export function icon3d(name,{size='lg',onSelect=false}={}){
 const draw=icons[name];
 if(!draw)return '';
 ensureDefs();
 return `<span class="i3d i3d-${size}${onSelect?' i3d-select':''}" aria-hidden="true"><svg viewBox="0 0 96 84" focusable="false"><g class="i3d-body">${draw()}</g></svg></span>`;
}
