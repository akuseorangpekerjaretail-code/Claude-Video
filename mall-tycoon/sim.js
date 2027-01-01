// Mall simulation: all rules and numbers live here. No DOM access, so it also runs in Node.
'use strict';
const LOTS = 6, MAX_FLOORS = 5, MONTH = 30;
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const SEASON = [.85,.9,1,1,1.02,1.1,1.05,1,.97,1,1.15,1.4];
const TIER = [null, {n:'Local',sales:1,opex:1,draw:1}, {n:'Chain',sales:1.45,opex:1.6,draw:1.6}, {n:'Premium',sales:2,opex:2.4,draw:2.4}];

// buy: share of visitors who buy. spend: average basket. margin: what the shop keeps before rent and running costs.
const CATS = {
  fashion:    {n:'Fashion',      buy:.05, spend:38, margin:.42,draw:46,opex:2400,good:['beauty'],            bad:[],
    names:[['Hem & Hue','Thread Theory','Denim Dock','Loop Lane'],['Nordhaus','Velvet Row','Parade'],['Maison Oriel','Atelier Vey']]},
  food:       {n:'Food',         buy:.14, spend:12, margin:.48,draw:54,opex:2600,good:['fun','books','grocery'],bad:['fitness'],
    names:[['Noodle Nook','Bun Bros','Satay Corner','Kopi Kita'],['Burger Bay','Pizza Piazza','Wok Star'],['Saffron Table','Ember & Oak']]},
  electronics:{n:'Electronics',  buy:.018,spend:140,margin:.3, draw:44,opex:2500,good:['fun'],                bad:[],
    names:[['Gadget Garage','Volt Shop','Pixel Fix'],['Circuit Square','Byte House','Ampere'],['Halo Devices','Lumen Lab']]},
  beauty:     {n:'Beauty',       buy:.045,spend:32, margin:.52,draw:40,opex:2000,good:['fashion','fitness'],  bad:['grocery'],
    names:[['Glow Bar','Curl Up','Petal Skin'],['Blush & Co','Dewdrop','Lacquer'],['Aurelle','House of Iris']]},
  grocery:    {n:'Grocery',      buy:.2,  spend:24, margin:.2, draw:88,opex:3200,good:['food'],               bad:['beauty'],
    names:[['Pasar Pojok','Green Crate','Daily Basket'],['Freshway','Harvest Hall'],['Verdant Market','The Larder']]},
  fun:        {n:'Entertainment',buy:.07, spend:22, margin:.55,draw:72,opex:2700,good:['food','electronics'], bad:['books'],
    names:[['Coin Cove','Claw Kingdom','Joystick Jo'],['Bowlarama','Laser Loft'],['Grand Cinema Nova','Skyline VR']]},
  books:      {n:'Books & gifts',buy:.05, spend:22, margin:.45,draw:34,opex:1200,good:['food'],               bad:['fun'],
    names:[['Page & Pine','Paper Boat','Inkwell'],['Chapter Nine','Wrapt'],['Folio House','Gilt & Quill']]},
  fitness:    {n:'Fitness',      buy:.03, spend:45, margin:.55,draw:38,opex:2000,good:['beauty'],             bad:['food'],
    names:[['Iron Shed','Flex Yard','Pedal Pod'],['Pulse Gym','Stride'],['Summit Club','Form Studio']]},
};
const COLORS = ['#e8336d','#0f8b8d','#f08a24','#5b4bc4','#2f9e5b','#d6402b','#2278c9','#b23aa8','#c99a06','#37474f'];
const TERMS = [6,12,24,36];

const FAC = {
  parking:  {n:'Parking',             cost:9000, up:300,d:'More cars, so more visitors fit'},
  transit:  {n:'Lifts & escalators',  cost:12000,up:350,d:'Upper levels sell more'},
  climate:  {n:'Air-con & lighting',  cost:8000, up:400,d:'Raises mall appeal'},
  comfort:  {n:'Restrooms & Wi-Fi',   cost:7000, up:250,d:'Raises mall appeal'},
  atrium:   {n:'Atrium garden',       cost:11000,up:300,d:'Raises mall appeal'},
  sign:     {n:'Street signage',      cost:6000, up:150,d:'+8% visitors per level'},
};
const PARK_CAP = [450,900,2200,4800];
const STAFF = {
  cleaner:{n:'Cleaners',   wage:900, d:'Each handles 350 visitors a day'},
  guard:  {n:'Guards',     wage:1100,d:'Each handles 450 visitors a day'},
  tech:   {n:'Technicians',wage:1300,d:'Each maintains 9 lots'},
};
const ADS = {
  flyers: {n:'Flyers',         cost:1500, days:10,boost:.12},
  sale:   {n:'Mall-wide sale', cost:5000, days:15,boost:.28},
  concert:{n:'Atrium concert', cost:14000,days:10,boost:.6},
};
const FLOOR_COST = [0,0,90000,260000,600000];
const FIT_COST = [8000,26000];
const FIT_NAME = ['Bare shell','Standard fit-out','Premium fit-out'];

const rnd = (a,b) => a + Math.random()*(b-a), pick = a => a[Math.floor(Math.random()*a.length)];
const clamp = (v,a,b) => Math.max(a,Math.min(b,v)), round50 = v => Math.round(v/50)*50;
const money = v => (v<0?'−$':'$') + Math.abs(Math.round(v)).toLocaleString('en-US');
const lotName = i => (Math.floor(i/LOTS)===0?'G':Math.floor(i/LOTS)) + '-' + (i%LOTS+1);
const open = l => l.t && !l.t.fit;
const tenants = g => g.lots.filter(l=>l.t);
const stars = g => clamp(Math.round(g.appeal/10)/2,1,5);
const adCost = (g,k) => ADS[k].cost*(g.floors-1);
const facCost = (g,k) => Math.round(FAC[k].cost*3.1**g.fac[k]/500)*500;
const hostage = g => tenants(g).reduce((s,l)=>s+l.t.deposit,0);   // deposits we owe back
const rentRoll = g => tenants(g).reduce((s,l)=>s+l.t.rent,0);
const loanLimit = g => 50000 + Math.round(rentRoll(g)*6/5000)*5000;
const date = g => ({d:g.day%MONTH+1,m:Math.floor(g.day/MONTH)%12,y:Math.floor(g.day/360)+1});

function say(g,msg,kind=''){ g.news.unshift({day:g.day,msg,kind}); g.news.length=Math.min(g.news.length,40); }
function book(g,key,v){ g.cash+=v; g.ledger[key]=(g.ledger[key]||0)+v; }

/* ---- Shop economics ---- */
function neighbours(g,i){
  const c=i%LOTS, out=[];
  if(c>0) out.push(g.lots[i-1]); if(c<LOTS-1) out.push(g.lots[i+1]);
  return out.filter(l=>l.t);
}
function adjacency(g,i,cat){
  return neighbours(g,i).reduce((s,l)=>s+(CATS[cat].good.includes(l.t.cat)?.09:CATS[cat].bad.includes(l.t.cat)?-.1:0),0);
}
function position(g,i){
  const f=Math.floor(i/LOTS), c=i%LOTS;
  return (1-f*(.11-.03*g.fac.transit)) * (c===2||c===3?1.1:c===0||c===5?.95:1) * (1+.14*g.lots[i].fit);
}
// Average monthly sales for a business in lot i at today's visitor level.
function salesFor(g,i,b,V=g.visitors){
  const c=CATS[b.cat];
  const rivals=g.lots.filter((l,j)=>j!==i&&l.t&&l.t.cat===b.cat).length;
  const reach=11.2*Math.max(V,200)**.57;
  return reach*MONTH*c.buy*c.spend*TIER[b.tier].sales*b.quality*position(g,i)*(1+adjacency(g,i,b.cat))/(1+.2*rivals);
}
const marginFor = (g,i,b,V) => salesFor(g,i,b,V)*CATS[b.cat].margin;
const opexFor = b => CATS[b.cat].opex*TIER[b.tier].opex;
// The most this business would pay per month for lot i.
const ceiling = (g,i,b) => Math.max(300,(marginFor(g,i,b)-opexFor(b))*b.greed*(b.sat>65?1.05:1));
function guideRent(g,i){
  const v=Object.keys(CATS).map(cat=>ceiling(g,i,{cat,tier:1,quality:1,greed:.68})).sort((a,b)=>a-b);
  return round50(v[4]);
}

/* ---- Leasing ---- */
function makeApplicant(g){
  const s=stars(g), r=Math.random();
  const tier = s>=4&&r<.35?3 : s>=2.5&&r<.6?2 : 1;
  const have=new Set([...tenants(g).map(l=>l.t.name),...g.apps.map(a=>a.name)]);
  const missing=Object.keys(CATS).filter(c=>!g.lots.some(l=>l.t&&l.t.cat===c));
  const cat = missing.length&&Math.random()<.4 ? pick(missing) : pick(Object.keys(CATS));
  const names=CATS[cat].names[tier-1].filter(n=>!have.has(n));
  let name=names.length?pick(names):pick(CATS[cat].names[tier-1]), n=2;
  while(have.has(name+(n>2?' '+(n-1):''))) n++;
  if(n>2) name+=' '+(n-1);
  return {id:g.nextId++,name,cat,tier,color:pick(COLORS),quality:rnd(.88,1.15),greed:rnd(.6,.82),
    term:pick(TERMS),patience:3,until:g.day+Math.round(rnd(22,38)),sat:60};
}
// Score an offer from the business's side. >= 0 means it signs.
function judge(g,i,b,o){
  const top=ceiling(g,i,b), steps=Math.abs(TERMS.indexOf(o.term)-TERMS.indexOf(b.term));
  const worth=top*(1+o.free/o.term*1.2-.03*steps-.025*Math.max(0,o.deposit-1)+(o.deposit===0?.02:0));
  return (worth-o.rent-o.share/100*salesFor(g,i,b)*.93)/top;
}
function startLease(g,i,b,o){
  const l=g.lots[i], renew=l.t&&l.t.id===b.id;
  if(renew){
    const t=l.t, left=Math.max(0,t.end-g.day);
    const dep=o.rent*o.deposit;
    book(g,'Deposits',dep-t.deposit);
    Object.assign(t,{rent:o.rent,share:o.share,term:o.term,deposit:dep,end:g.day+left+o.term*MONTH,free:o.free,warned:false,patience:3,cool:0});
    t.sat=clamp(t.sat+6,0,100);
    say(g,`${t.name} renewed ${lotName(i)} for ${o.term} months at ${money(o.rent)}.`,'good');
  } else {
    l.t={id:b.id,name:b.name,cat:b.cat,tier:b.tier,color:b.color,quality:b.quality,greed:b.greed,rent:o.rent,share:o.share,
      term:o.term,deposit:o.rent*o.deposit,end:g.day+o.term*MONTH,free:o.free,fit:5,sat:65,cash:opexFor(b)*1.5,
      arrears:0,sales:0,lastSales:0,lastProfit:0,since:g.day,patience:3,cool:0,warned:false};
    book(g,'Deposits',l.t.deposit);
    g.apps=g.apps.filter(a=>a.id!==b.id); g.signed++; if(b.tier===3) g.premium=true;
    say(g,`${b.name} signed for ${lotName(i)} at ${money(o.rent)} a month.`,'good');
  }
}
// Returns {r:'yes'|'counter'|'no'|'left', rent?}
function offer(g,i,b,o){
  const s=judge(g,i,b,o);
  if(s>=0){ startLease(g,i,b,o); return {r:'yes'}; }
  b.patience--;
  if(b.patience<=0){
    if(g.lots[i].t&&g.lots[i].t.id===b.id){ b.cool=g.day+15; b.patience=3; }
    else { g.apps=g.apps.filter(a=>a.id!==b.id); say(g,`${b.name} walked away from talks.`,'bad'); }
    return {r:'left'};
  }
  const rent=Math.floor((o.rent+s*ceiling(g,i,b))/50)*50;
  return rent>=200&&s>-.45 ? {r:'counter',rent} : {r:'no'};
}
function vacate(g,i,why,kind='bad'){
  const l=g.lots[i], t=l.t;
  const kept=Math.min(t.deposit,t.arrears);
  book(g,'Deposits',-t.deposit); if(kept) book(g,'Arrears recovered',kept);
  l.t=null; say(g,`${t.name} left ${lotName(i)}: ${why}.`,kind);
}
const evictFee = t => t.arrears>=t.rent*.9 ? 0 : t.rent*2;
function evict(g,i){ const t=g.lots[i].t, fee=evictFee(t); if(fee) book(g,'Compensation',-fee); g.buzz-=fee?4:0; vacate(g,i,fee?'lease ended early by the mall':'evicted for unpaid rent',''); }
function relief(g,i){ const t=g.lots[i].t; t.rent=round50(t.rent*.9); t.sat=clamp(t.sat+8,0,100); say(g,`Rent for ${t.name} cut to ${money(t.rent)}.`); }
function waive(g,i){ const t=g.lots[i].t; say(g,`${money(t.arrears)} of debt waived for ${t.name}.`); t.arrears=0; t.sat=clamp(t.sat+12,0,100); }

/* ---- Building and running ---- */
function buildFloor(g){ const c=FLOOR_COST[g.floors]; if(!c||g.cash<c) return false; book(g,'Construction',-c); g.floors++; addLots(g); say(g,`Level ${g.floors-1} is open: six new lots to lease.`,'good'); return true; }
function addLots(g){ while(g.lots.length<g.floors*LOTS) g.lots.push({fit:0,t:null}); }
function upgradeFit(g,i){ const l=g.lots[i], c=FIT_COST[l.fit]; if(!c||g.cash<c) return false; book(g,'Construction',-c); l.fit++; return true; }
function upgradeFac(g,k){ const c=facCost(g,k); if(g.fac[k]>=3||g.cash<c) return false; book(g,'Construction',-c); g.fac[k]++; return true; }
function runAd(g,k){ const c=adCost(g,k); if(g.ad||g.cash<c) return false; book(g,'Marketing',-c); g.ad={k,left:ADS[k].days}; say(g,`${ADS[k].n} started: +${Math.round(ADS[k].boost*100)}% visitors for ${ADS[k].days} days.`,'good'); return true; }
function borrow(g,v){ v=Math.min(v,loanLimit(g)-g.loan); if(v<=0) return; g.loan+=v; g.cash+=v; }
function repay(g,v){ v=Math.min(v,g.loan,g.cash); if(v<=0) return; g.loan-=v; g.cash-=v; }

/* ---- Events: each pauses the game until the player picks an answer ---- */
const anyT = (g,f=()=>true) => pick(g.lots.map((l,i)=>i).filter(i=>open(g.lots[i])&&f(g.lots[i].t)));
const scale = g => g.floors-1;
const EVENTS = {
  leak:{t:'Burst pipe',when:g=>anyT(g),text:(g,i)=>`Water is pouring into ${g.lots[i].t.name} at ${lotName(i)}. They want it fixed today.`,
    opts:[{l:g=>`Emergency repair (${money(1800*scale(g))})`,f:(g,i)=>{book(g,'Repairs',-1800*scale(g));g.lots[i].t.sat+=8;return 'Fixed before closing time. The tenant is grateful.'}},
          {l:()=>'Put down buckets',f:(g,i)=>{g.lots[i].t.sat-=22;g.clean-=12;return 'The carpet is ruined, and so is the mood.'}}]},
  relief:{t:'Tenant asks for help',when:g=>anyT(g,t=>t.lastProfit<0),text:(g,i)=>`${g.lots[i].t.name} lost money last month and asks for a 15% rent cut.`,
    opts:[{l:()=>'Agree to the cut',f:(g,i)=>{const t=g.lots[i].t;t.rent=round50(t.rent*.85);t.sat+=18;return 'They can keep trading.'}},
          {l:()=>'Hold them to the lease',f:(g,i)=>{g.lots[i].t.sat-=12;return 'They will pay while they can.'}}]},
  thief:{t:'Shoplifting gang',when:g=>g.safe<80&&anyT(g),text:()=>'Three shops were hit in one afternoon. Tenants want action.',
    opts:[{l:g=>`Install cameras (${money(2500*scale(g))})`,f:g=>{book(g,'Repairs',-2500*scale(g));g.safe+=25;return 'The gang was spotted on the first day and has not come back.'}},
          {l:()=>'Ask shops to be careful',f:g=>{g.safe-=15;tenants(g).forEach(l=>l.t.sat-=5);return 'The thefts continue for weeks.'}}]},
  star:{t:'Influencer visit',when:()=>0,text:()=>'A food and fashion vlogger will film a day at your mall, for a fee.',
    opts:[{l:g=>`Pay the fee (${money(3000*scale(g))})`,f:g=>{book(g,'Marketing',-3000*scale(g));if(g.clean>55){g.buzz+=18;return 'The video is a hit. Crowds are on the way.'}g.buzz-=8;return 'The video is mostly about the dirty floors.'}},
          {l:()=>'Decline politely',f:()=>'They film the mall across town instead.'}]},
  rival:{t:'Rival mall opens',when:()=>0,text:()=>'A new mall across town launches with free parking and big discounts.',
    opts:[{l:g=>`Counter with a campaign (${money(4000*scale(g))})`,f:g=>{book(g,'Marketing',-4000*scale(g));g.buzz+=3;return 'Your regulars stay loyal.'}},
          {l:()=>'Ignore them',f:g=>{g.buzz-=14;return 'Visitors drop while the novelty lasts.'}}]},
  inspect:{t:'Fire safety inspection',when:()=>0,text:g=>`The city inspects your building today. Your upkeep score is ${Math.round(g.repair)} of 100; 60 is a pass.`,
    opts:[{l:g=>`Rush repairs first (${money(2200*scale(g))})`,f:g=>{book(g,'Repairs',-2200*scale(g));g.repair+=20;return 'Passed with a clean report.'}},
          {l:()=>'Let them look around',f:g=>{if(g.repair>=60)return 'Passed. Your technicians did their job.';book(g,'Fines',-4500*scale(g));return `Failed. The fine is ${money(4500*scale(g))}.`}}]},
  charity:{t:'School fair',when:()=>0,text:()=>'A local school asks to use the atrium for a weekend fair, free of charge.',
    opts:[{l:()=>'Host the fair',f:g=>{g.buzz+=8;g.clean-=14;return 'Families fill the mall, and crumbs fill the floor.'}},
          {l:()=>'Rent them the space',f:g=>{book(g,'Other income',1200*scale(g));g.buzz-=2;return 'They pay, and the local paper grumbles.'}}]},
  popup:{t:'Pop-up market',when:()=>0,text:g=>`Craft sellers offer ${money(2400*scale(g))} to fill your corridors for a week. Your tenants dislike the competition.`,
    opts:[{l:()=>'Take the money',f:g=>{book(g,'Other income',2400*scale(g));tenants(g).forEach(l=>l.t.sat-=6);g.buzz+=3;return 'A lively week, and some annoyed shopkeepers.'}},
          {l:()=>'Protect the tenants',f:g=>{tenants(g).forEach(l=>l.t.sat+=4);return 'Your tenants notice the support.'}}]},
};
function answer(g,n){
  const e=g.event, def=EVENTS[e.id], msg=def.opts[n].f(g,e.i);
  tenants(g).forEach(l=>l.t.sat=clamp(l.t.sat,0,100));
  for(const k of ['clean','safe','repair']) g[k]=clamp(g[k],0,100);
  say(g,`${def.t}: ${msg}`); g.event=null; return msg;
}

const GOALS = [
  {t:'Sign 2 new leases',        r:3000, v:g=>[g.signed,2]},
  {t:'Fill 10 lots',             r:6000, v:g=>[tenants(g).length,10]},
  {t:'Reach 3 stars',            r:10000,v:g=>[stars(g),3]},
  {t:'Build level 2',            r:15000,v:g=>[g.floors,3]},
  {t:'Host all 8 business types',r:20000,v:g=>[new Set(tenants(g).map(l=>l.t.cat)).size,8]},
  {t:'Reach $80,000 monthly rent',r:25000,v:g=>[rentRoll(g),80000]},
  {t:'Sign a Premium brand',     r:30000,v:g=>[g.premium?1:0,1]},
  {t:'Build all five floors',    r:60000,v:g=>[g.floors,5]},
  {t:'Landmark mall: 5 stars with 27 lots filled',r:250000,v:g=>[stars(g)>=5?tenants(g).length:Math.min(26,tenants(g).length),27]},
];

/* ---- Time ---- */
function refresh(g){
  const ts=tenants(g), f=Object.values(g.fac).reduce((a,b)=>a+b,0), variety=new Set(ts.map(l=>l.t.cat)).size;
  const sat=ts.length?ts.reduce((s,l)=>s+l.t.sat,0)/ts.length:40;
  g.parts={Cleanliness:[g.clean*.15,15],Safety:[g.safe*.13,13],Upkeep:[g.repair*.1,10],Facilities:[f/18*30,30],
    'Lots filled':[ts.length/g.lots.length*14,14],'Tenant mood':[sat*.1,10],'Business variety':[variety,8]};
  g.appeal=Object.values(g.parts).reduce((s,p)=>s+p[0],0);
  const draw=g.lots.reduce((s,l)=>s+(open(l)?CATS[l.t.cat].draw*TIER[l.t.tier].draw*(1+.1*l.fit)*(.6+l.t.sat/160):0),0);
  const raw=(130+draw+16*variety)*(.6+g.appeal*.011)*SEASON[date(g).m]*g.econ*(1+.08*g.fac.sign)*(1+g.buzz/100)*(1+(g.ad?ADS[g.ad.k].boost:0));
  const cap=PARK_CAP[g.fac.parking]; g.full=raw>cap;
  return raw>cap?cap+(raw-cap)*.3:raw;
}
function tick(g){
  if(g.over||g.event) return;
  g.day++;
  g.visitors+=(refresh(g)*rnd(.94,1.06)-g.visitors)*.2;
  const to=(k,target,r)=>g[k]=clamp(g[k]+(target-g[k])*r,0,100);
  to('clean',clamp(g.staff.cleaner*350/g.visitors*85,5,100),.07);
  to('safe',clamp(g.staff.guard*450/g.visitors*85,10,100),.05);
  to('repair',clamp(g.staff.tech*9/g.lots.length*85,5,100),.03);
  g.buzz*=.965; if(g.ad&&--g.ad.left<=0){ say(g,`${ADS[g.ad.k].n} finished.`); g.ad=null; }
  g.lots.forEach((l,i)=>{
    const t=l.t; if(!t) return;
    if(t.fit){ if(--t.fit===0) say(g,`${t.name} opened at ${lotName(i)}.`,'good'); return; }
    t.sales+=salesFor(g,i,t)/MONTH*rnd(.85,1.15);
    const edge=(marginFor(g,i,t)-opexFor(t)-t.rent-t.share/100*salesFor(g,i,t))/opexFor(t);
    const want=clamp(52+edge*70,5,90)+(g.clean-65)*.2+(g.safe-65)*.15+(g.repair-65)*.15-(t.arrears>0?10:0);
    t.sat=clamp(t.sat+(want-t.sat)*.035,0,100);
    if(!t.warned&&t.end-g.day<=45){
      t.warned=true;
      if(!(g.auto&&autoRenew(g,i))) say(g,`The lease of ${t.name} at ${lotName(i)} ends in ${t.end-g.day} days.`,'warn');
    }
    if(g.day>=t.end) vacate(g,i,'the lease ran out','');
  });
  const vacant=g.lots.filter(l=>!l.t).length;
  if(g.apps.length<7&&Math.random()<(vacant?.07+.02*stars(g)+.006*vacant:.02)){ const a=makeApplicant(g); g.apps.push(a); say(g,`${a.name} wants to rent a lot.`); }
  g.apps=g.apps.filter(a=>a.until>g.day);
  if(g.day%MONTH===0) closeMonth(g);
  if(!g.over&&g.day>=g.nextEvent){
    g.nextEvent=g.day+Math.round(rnd(26,55));
    const ok=Object.keys(EVENTS).filter(k=>k!==g.lastEvent).map(id=>({id,i:EVENTS[id].when(g)})).filter(e=>e.i!==undefined&&e.i!==false);
    const e=ok.find(e=>e.id==='relief'&&Math.random()<.5)||pick(ok); g.event=e; g.lastEvent=e.id;
  }
  checkGoals(g);
}
function autoRenew(g,i){
  const t=g.lots[i].t, o={rent:0,share:t.share,term:t.term,deposit:1,free:0};
  if(t.arrears>0) return false;
  o.rent=Math.max(200,round50(ceiling(g,i,t)*.9-t.share/100*salesFor(g,i,t)*.93));
  if(judge(g,i,t,o)<0) return false;
  startLease(g,i,t,o); return true;
}
function bills(g){
  const wages=Object.keys(STAFF).reduce((s,k)=>s+STAFF[k].wage*g.staff[k],0);
  return {Wages:-wages,Utilities:-Math.round(g.floors*1000+g.visitors*3),
    'Facility upkeep':-Object.keys(FAC).reduce((s,k)=>s+FAC[k].up*g.fac[k]*(g.floors-1),0),
    'Loan interest':-Math.round(g.loan*.01)};
}
function closeMonth(g){
  g.lots.forEach((l,i)=>{
    const t=l.t; if(!t||t.fit) return;
    const partial=Math.min(1,(g.day-t.since-5)/MONTH);
    const op=opexFor(t)*partial, gross=t.sales*CATS[t.cat].margin;
    const rent=t.free>0?0:Math.round(t.rent*partial+t.sales*t.share/100); if(t.free>0) t.free--;
    const have=t.cash+gross-op, due=rent+t.arrears, paid=Math.round(clamp(have,0,due));
    if(paid) book(g,'Rent',paid);
    if(due-paid>0) say(g,`${t.name} is ${money(due-paid)} behind on rent.`,'bad');
    t.arrears=due-paid; t.cash=Math.min(have-paid,opexFor(t)*3); t.lastSales=t.sales; t.lastProfit=gross-op-rent; t.sales=0;
    if(t.cash<-opexFor(t)*1.5) vacate(g,i,'bankrupt');
    else if(t.sat<14) vacate(g,i,'unhappy with the mall');
  });
  for(const [k,v] of Object.entries(bills(g))) if(v) book(g,k,v);
  const tax=Math.round((g.ledger.Rent||0)*.06); if(tax) book(g,'Property tax',-tax);
  const net=Object.values(g.ledger).reduce((a,b)=>a+b,0);
  g.last=g.ledger; g.ledger={}; g.hist.push(Math.round(net)); g.hist=g.hist.slice(-12); g.closed=net;
  g.econ=clamp(g.econ+rnd(-.05,.05)+(1-g.econ)*.1,.8,1.25);
  if(g.cash<0){ g.red++; if(g.red>=3){ g.over=true; say(g,'The bank has taken over the mall.','bad'); } else say(g,`Cash is below zero. ${3-g.red} month${g.red===2?'':'s'} left to fix it, or the bank takes the mall.`,'bad'); }
  else g.red=0;
}
function checkGoals(g){
  while(g.goal<GOALS.length){ const q=GOALS[g.goal],[a,b]=q.v(g); if(a<b) break; book(g,'Goal rewards',q.r); say(g,`Goal reached: ${q.t}. Reward ${money(q.r)}.`,'good'); g.goal++; if(g.goal===GOALS.length) g.won='new'; }
}

function newGame(name='Plaza Meridian'){
  const g={v:1,name,day:0,cash:45000,loan:0,floors:2,lots:[],apps:[],nextId:1,visitors:320,appeal:40,clean:70,safe:70,repair:75,buzz:0,econ:1,
    staff:{cleaner:1,guard:1,tech:1},fac:{parking:1,transit:0,climate:1,comfort:0,atrium:0,sign:0},
    ad:null,auto:false,event:null,lastEvent:'',nextEvent:38,signed:0,premium:false,goal:0,news:[],ledger:{},last:null,hist:[],red:0,over:false,won:''};
  addLots(g); g.lots[1].fit=1;
  [[1,'fashion','#e8336d','Thread Theory'],[2,'food','#f08a24','Noodle Nook'],[4,'grocery','#2f9e5b','Green Crate'],[7,'books','#5b4bc4','Page & Pine']].forEach(([i,cat,color,nm],k)=>{
    const b={id:g.nextId++,name:nm,cat,tier:1,color,quality:1,greed:.7};
    g.lots[i].t={...b,rent:0,share:0,term:12,end:(4+k*3)*MONTH,free:0,deposit:0,fit:0,sat:66,cash:4000,arrears:0,sales:0,lastSales:0,lastProfit:0,since:-60,patience:3,cool:0,warned:false};
  });
  g.lots.forEach((l,i)=>{ if(l.t){ l.t.rent=round50(ceiling(g,i,l.t)*.85); l.t.deposit=l.t.rent; }});
  g.cash+=hostage(g);
  while(g.apps.length<3){ const a=makeApplicant(g); if(!g.apps.some(x=>x.cat===a.cat)) g.apps.push(a); }
  refresh(g); say(g,'Three businesses want a lot. Pick an empty one and make an offer.');
  return g;
}
if(typeof module!=='undefined') module.exports={newGame,tick,offer,judge,guideRent,ceiling,salesFor,stars,tenants,answer,buildFloor,upgradeFac,upgradeFit,FAC,GOALS,rentRoll,runAd,facCost,FLOOR_COST,bills,lotName,hostage};
