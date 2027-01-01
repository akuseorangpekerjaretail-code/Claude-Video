'use strict';
{
const $=id=>document.getElementById(id), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='mall-tycoon-v1', cv=$('mall'), ctx=cv.getContext('2d'), stage=$('stage'), sc=$('scroller'), panel=$('panel'), dlg=$('dlg');
let v3=Mall3D($('gl')); // null without WebGL: the flat drawing takes over
const flat=()=>{v3=null;$('gl').hidden=true;$('cam').hidden=true;sc.hidden=false;layout();centre()};
if(v3){$('gl').hidden=false;sc.hidden=true;$('gl').addEventListener('webglcontextlost',flat)}
const still=matchMedia('(prefers-reduced-motion: reduce)'), darkQ=matchMedia('(prefers-color-scheme: dark)');
const isNight=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':darkQ.matches};
let g, speed=1, tab='lot', sel=0, deal=null, toast='', toastT=0, dirty=true, base=document.createElement('canvas'), view={}, down=false, sound=true, ac, clock=0, acc=0, lastT=0, stale=false;

/* ---- Saving ---- */
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(g))}catch{}};
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));return s&&s.v===1?s:null}catch{return null}};
self.claude?.hot?.snapshot(()=>({g,tab,sel,speed}));

/* ---- Sound ---- */
function beep(...fs){ if(!sound||!ac) return; fs.forEach((f,i)=>{const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+i*.09;o.type='triangle';o.frequency.value=f;v.gain.setValueAtTime(.07,t);v.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+.24)}); }
addEventListener('pointerdown',()=>{down=true;if(!ac)try{ac=new AudioContext()}catch{}},true);
for(const e of ['pointerup','pointercancel']) addEventListener(e,()=>setTimeout(()=>{down=false;if(stale)draw()},0),true);

/* ---- Canvas ---- */
function layout(){
  const w=stage.clientWidth,h=stage.clientHeight; if(!w||!h) return;
  if(v3) return v3.resize(w,h);
  const plot=g.floors<MAX_FLOORS?PLOT+14:24, ch=g.floors*RH+plot+FRONT; const s=clamp(Math.min(w/(W+30),h/ch),.56,1.5);
  const cw=Math.max(w,(W+30)*s), hh=Math.max(h,ch*s), d=Math.min(2,devicePixelRatio||1);
  for(const c of [cv,base]){c.width=Math.round(cw*d);c.height=Math.round(hh*d)} cv.style.width=cw+'px';cv.style.height=hh+'px';
  const ox=(cw-W*s)/2, oy=(hh-ch*s)/2+(ch-FRONT)*s; view={s,d,ox,oy,x0:-ox/s,x1:(cw-ox)/s,top:-oy/s,bottom:(hh-oy)/s}; dirty=true;
}
function centre(ms=0){ if(v3) return v3.home(g,ms); sc.scrollTop=view.oy-RH*view.s; sc.scrollLeft=(sc.scrollWidth-sc.clientWidth)/2; }
function paint(dt){
  if(v3) return v3.render(g,sel,clock,dt,still.matches,isNight(),fontsIn);
  const {s,d,ox,oy}=view; if(!s) return; const n=isNight();
  if(dirty){const b=base.getContext('2d');b.setTransform(s*d,0,0,s*d,ox*d,oy*d);scene(b,g,view,sel,n);dirty=false}
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(base,0,0);ctx.setTransform(s*d,0,0,s*d,ox*d,oy*d);live(ctx,g,view,clock,n,still.matches);
}
$('gl').addEventListener('click',e=>{if(v3&&!v3.wasDrag())picked(v3.spot(e))});
cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect();picked(hit(g,(e.clientX-r.left-view.ox)/view.s,(e.clientY-r.top-view.oy)/view.s))});
function picked(i){if(i==='build'){acts.tab('run');$('b-floor').scrollIntoView({block:'center'});$('b-floor').focus({preventScroll:true})}else if(i!=null){const keep=deal&&deal.new&&!g.lots[i].t?deal.b.id:null;choose(i);if(keep!=null)startDeal(keep)}}
const pics={};
function pic(o,cls){ const n=isNight(),k=[o.cat,o.color,o.name,o.tier,o.fit,o.lot,o.fitting,!v3&&n,fontsIn].join(); if(!pics[k]&&v3)pics[k]=v3.thumb(o);if(!pics[k]){const c=document.createElement('canvas');c.width=450;c.height=336;const x=c.getContext('2d');x.scale(3,3);shop(x,0,0,o,n);pics[k]=c.toDataURL()} return `<img class="${cls}" alt="" src="${pics[k]}">`; }
let fontsIn=false;

/* ---- Panel ---- */
const btn=(a,t,o={})=>`<button data-a="${a}" id="b-${a.replace(/\W/g,'-')}"${o.main?' class="main"':''}${o.off?' disabled':''}>${t}</button>`;
const meter=(v,cls)=>`<div class="meter"><i class="${cls||(v<35?'bad':v<60?'mid':'')}" style="width:${clamp(v,2,100)}%"></i></div>`;
const bizOf=()=>deal&&(deal.new?g.apps.find(a=>a.id===deal.b.id):g.lots[sel].t);
const tierCat=b=>`${TIER[b.tier].n} ${CATS[b.cat].n.toLowerCase()}`;
function choose(i){ sel=i; deal=null; tab='lot'; dirty=true; draw(true); show(); }
// Bring the chosen lot into view when the mall is larger than its window.
function show(){ if(v3) return v3.focus(sel); const x=view.ox+(lotX(sel%LOTS)+LW/2)*view.s, y=view.oy+(lotY(Math.floor(sel/LOTS))+SH/2)*view.s; sc.scrollTo({left:x-sc.clientWidth/2,top:y-sc.clientHeight/2,behavior:still.matches?'auto':'smooth'}); }
function startDeal(id){
  const t=g.lots[sel].t, b=id===0?t:g.apps.find(a=>a.id===id); if(!b) return;
  if(id&&t){ const e=g.lots.findIndex(l=>!l.t); if(e<0) return note('Every lot is full. Build a wing or wait for a lease to end.'); sel=e; }
  const rent=id?guideRent(g,sel):Math.max(200,round50(t.rent));
  deal={b,new:!!id,o:{rent,share:id?0:t.share,term:b.term,deposit:1,free:0},msg:'',max:Math.ceil(Math.max(guideRent(g,sel),ceiling(g,sel,b),rent)*1.7/500)*500};
  tab='lot'; dirty=true; draw(true);
}
function note(m){ toast=m; toastT=5; $('ticker').textContent=m; }

const mood=s=>s>=.12?['Keen. They would pay more.',90]:s>=0?['Ready to sign.',72]:s>-.15?['Close, but they will haggle.',48]:s>-.45?['Far from what they can afford.',25]:['They cannot make this work.',8];
const fit3=i=>{const c=i%LOTS;return c===2||c===3?'beside the atrium, +10% sales':c===0||c===5?'far end, −5% sales':'middle of the wing'};
function dealView(){
  const b=bizOf(), o=deal.o, i=sel; if(!b){deal=null;return lotView()}
  const nb=adjacency(g,i,b.cat), names=neighbours(g,i).map(l=>l.t);
  const likes=names.filter(t=>CATS[b.cat].good.includes(t.cat)), hates=names.filter(t=>CATS[b.cat].bad.includes(t.cat));
  return `<h2>${deal.new?'Offer to':'Renew'} ${esc(b.name)}</h2><p class="soft">${tierCat(b)}, lot ${lotName(i)}. The clock is stopped while you negotiate.</p>
  ${deal.new?`<div class="map" role="group" aria-label="Choose an empty lot">${g.lots.map((l,n)=>l.t?'':`<button class="free" data-a="dlot:${n}" id="dl-${n}" aria-pressed="${n===i}">${lotName(n)}</button>`).join('')}</div>`:''}
  <p class="soft" style="margin-top:10px">${fit3(i)[0].toUpperCase()+fit3(i).slice(1)}.${likes.length?` <span class="good">Likes its neighbour ${likes.map(t=>esc(t.name)).join(' and ')}.</span>`:''}${hates.length?` <span class="bad">Dislikes its neighbour ${hates.map(t=>esc(t.name)).join(' and ')}.</span>`:''}</p>
  <label for="d-rent">Monthly rent <output id="o-rent"></output></label><input type="range" id="d-rent" data-k="rent" min="200" max="${deal.max}" step="50" value="${o.rent}">
  <p class="soft">Going rate for this lot: about ${money(guideRent(g,i))}</p>
  <label for="d-share">Share of sales <output id="o-share"></output></label><input type="range" id="d-share" data-k="share" min="0" max="20" step="1" value="${o.share}">
  <label>Lease length</label><div class="seg">${TERMS.map(t=>`<button data-a="term:${t}" id="t-${t}" aria-pressed="${o.term===t}">${t} mo</button>`).join('')}</div>
  <p class="soft">They would like ${b.term} months.</p>
  <label>Deposit</label><div class="seg">${[0,1,2,3].map(t=>`<button data-a="dep:${t}" id="p-${t}" aria-pressed="${o.deposit===t}">${t?t+' mo':'None'}</button>`).join('')}</div>
  <label>Rent-free start</label><div class="seg">${[0,1,2,3].map(t=>`<button data-a="free:${t}" id="f-${t}" aria-pressed="${o.free===t}">${t?t+' mo':'None'}</button>`).join('')}</div>
  <div class="say"><b id="moodT"></b><div class="meter"><i id="moodB"></i></div><p class="soft" id="moodS"></p></div>
  ${deal.msg?`<p class="say" role="alert">${esc(deal.msg)}</p>`:''}
  <div class="acts">${deal.counter?btn('accept',`Accept ${money(deal.counter)}`,{main:1}):''}${btn('send','Send offer',{main:!deal.counter})}${btn('cancel','Back')}</div>`;
}
function quote(){
  const b=bizOf(); if(!b||!$('moodT')) return; const o=deal.o,[t,w]=mood(judge(g,sel,b,o)),s=salesFor(g,sel,b);
  $('o-rent').textContent=money(o.rent); $('o-share').textContent=o.share+'%';
  $('moodT').textContent=t; $('moodB').style.width=w+'%'; $('moodB').className=w<35?'bad':w<60?'mid':'';
  $('moodS').textContent=`You would earn about ${money(o.rent+o.share/100*s)} a month from sales of ${money(s)}. ${b.patience} of 3 rounds left.`;
}
function lotView(){
  if(deal) return dealView();
  const l=g.lots[sel], t=l.t, i=sel, fc=FIT_COST[l.fit];
  const up=fc?btn('fit',`Upgrade to ${FIT_NAME[l.fit+1].toLowerCase()} (${money(fc)})`,{off:g.cash<fc}):'';
  const map=`<h3>All lots</h3>${[...Array(g.floors).keys()].reverse().map(f=>`<div class="map">${[...Array(LOTS).keys()].map(c=>{const n=f*LOTS+c,q=g.lots[n].t;return `<button id="m-${n}" data-a="lot:${n}" class="${q?'':'free'}" aria-pressed="${n===sel}" aria-label="Lot ${lotName(n)}, ${q?esc(q.name):'empty'}">${lotName(n)}</button>`}).join('')}</div>`).join('')}<p class="soft" style="margin-top:8px">Dashed lots are empty.</p>`;
  if(!t) return `<h2>Lot ${lotName(i)} is empty</h2>${pic({fit:l.fit,lot:lotName(i)},'pic')}
    <div class="row"><span>Going rate</span><b class="num">${money(guideRent(g,i))} a month</b></div><div class="row"><span>Position</span><span>${fit3(i)}</span></div><div class="row"><span>Interior</span><span>${FIT_NAME[l.fit]}${l.fit?`, +${l.fit*14}% sales`:''}</span></div>
    <h3>Businesses looking for a lot</h3>${g.apps.length?g.apps.map(appCard).join(''):'<p class="soft">Nobody right now. A higher star rating brings more.</p>'}<div class="acts">${up}</div>${map}`;
  const left=t.end-g.day, fee=evictFee(t);
  return `<h2>${esc(t.name)}</h2><p class="soft">${tierCat(t)}, lot ${lotName(i)}</p>${pic({...t,fitting:t.fit>0},'pic')}
    ${t.fit?`<p>Fitting out the shop. Opens in ${t.fit} days.</p>`:''}
    ${t.arrears?`<p class="say bad"><b>${money(t.arrears)} behind on rent.</b> The deposit covers ${money(Math.min(t.deposit,t.arrears))}.</p>`:''}
    <div class="row"><div>Tenant mood${meter(t.sat)}</div><b class="num">${Math.round(t.sat)} of 100</b></div>
    <div class="row"><span>Rent</span><b class="num">${money(t.rent)} a month${t.share?` + ${t.share}% of sales`:''}</b></div>
    ${t.free?`<div class="row"><span>Rent-free months left</span><b>${t.free}</b></div>`:''}
    <div class="row"><span>Lease ends</span><b class="${left<=60?'bad':''}">in ${left>=60?Math.round(left/30)+' months':left+' days'}</b></div>
    <div class="row"><span>Sales last month</span><span class="num">${money(t.lastSales)}</span></div>
    <div class="row"><span>Their profit last month</span><span class="num ${t.lastProfit<0?'bad':'good'}">${money(t.lastProfit)}</span></div>
    <div class="row"><span>Deposit held</span><span class="num">${money(t.deposit)}</span></div>
    <div class="acts">${btn('renew',t.cool>g.day?`Talks resume in ${t.cool-g.day} days`:'Renew lease',{main:left<=90,off:left>90||t.cool>g.day||t.fit>0})}${btn('relief','Cut rent 10%')}${t.arrears?btn('waive','Waive debt'):''}${up}${btn('evict',fee?`End lease (pay ${money(fee)})`:'Evict')}</div>
    ${left>90?'<p class="soft" style="margin-top:8px">Renewal talks open 90 days before the lease ends.</p>':''}${map}`;
}
const appCard=a=>`<button class="card" id="a-${a.id}" data-a="deal:${a.id}">${pic(a,'thumb')}<span><b>${esc(a.name)}</b>${tierCat(a)}<br><span class="soft">Wants ${a.term} months. Waits ${a.until-g.day} more days.</span></span></button>`;

const views={
  lot:lotView,
  apps:()=>`<h2>${g.apps.length?`${g.apps.length} business${g.apps.length>1?'es want':' wants'} a lot`:'No one is waiting'}</h2><p class="soft">Chains come at 2.5 stars, premium brands at 4.</p>${g.apps.map(appCard).join('')}
    <h3>Renewals</h3><div class="row"><div><b>Renew leases automatically</b><br><span class="soft">Good payers stay at just under the top rent they accept</span></div><button id="auto" data-a="auto" aria-pressed="${g.auto}"${g.auto?' class="main"':''}>${g.auto?'On':'Off'}</button></div>
    <h3>Who sits well together</h3>${Object.values(CATS).map(c=>`<div class="row"><b>${c.n}</b><span class="soft" style="text-align:right">likes ${c.good.map(k=>CATS[k].n.toLowerCase()).join(', ')}${c.bad.length?`<br><span class="bad">dislikes ${c.bad.map(k=>CATS[k].n.toLowerCase()).join(', ')}</span>`:''}</span></div>`).join('')}`,
  run:()=>{const fc=FLOOR_COST[g.floors];return `<h2>Run the mall</h2>
    <h3>Staff</h3>${[['cleaner','clean','Cleanliness'],['guard','safe','Safety'],['tech','repair','Upkeep']].map(([k,v,n])=>`<div class="row"><div><b>${STAFF[k].n}</b> <span class="soft">${money(STAFF[k].wage)} a month each. ${STAFF[k].d}.</span>${meter(g[v])}<span class="soft">${n} ${Math.round(g[v])} of 100</span></div><div class="step" style="flex:none"><button id="s-${k}-d" data-a="fire:${k}" aria-label="Dismiss one of ${STAFF[k].n}"${g.staff[k]?'':' disabled'}>−</button><b>${g.staff[k]}</b><button id="s-${k}-u" data-a="hire:${k}" aria-label="Hire one of ${STAFF[k].n}">+</button></div></div>`).join('')}
    <h3>Build</h3><div class="row"><div><b>${fc?`Wing ${'ABCDE'[g.floors]}`:'All five wings built'}</b><br><span class="soft">${fc?'Six more lots':'The mall is at full size'}</span></div>${fc?btn('floor',money(fc),{main:g.cash>=fc,off:g.cash<fc}):''}</div>
    ${Object.entries(FAC).map(([k,f])=>`<div class="row"><div><b>${f.n}</b> <span class="soft">level ${g.fac[k]} of 3<br>${k==='parking'?`Room for ${PARK_CAP[g.fac[k]].toLocaleString()} visitors a day${g.full?'. <span class="bad">Full now</span>':''}`:f.d}</span></div>${g.fac[k]<3?btn('fac:'+k,money(facCost(g,k)),{off:g.cash<facCost(g,k)}):'<span class="good">Complete</span>'}</div>`).join('')}
    <h3>Marketing</h3>${g.ad?`<p class="say">${ADS[g.ad.k].n} running, ${g.ad.left} days left.</p>`:''}${Object.entries(ADS).map(([k,a])=>`<div class="row"><div><b>${a.n}</b><br><span class="soft">+${Math.round(a.boost*100)}% visitors, ${a.days} days</span></div>${btn('ad:'+k,money(adCost(g,k)),{off:!!g.ad||g.cash<adCost(g,k)})}</div>`).join('')}`},
  money:()=>{const b=bills(g),exp=Object.values(b).reduce((a,c)=>a+c,0)-rentRoll(g)*.06,L=g.last,mx=Math.max(1,...g.hist.map(Math.abs));return `<h2>${money(rentRoll(g)+exp)} expected this month</h2><p class="soft">Rent of ${money(rentRoll(g))} less running costs of ${money(-exp)}</p>
    ${g.hist.length?`<h3>Net result by month</h3><div class="bars" role="img" aria-label="Net result by month: ${g.hist.map(money).join(', ')}">${g.hist.map(v=>`<i class="${v<0?'bad':''}" style="height:${Math.abs(v)/mx*100}%" title="${money(v)}"></i>`).join('')}</div><p class="soft">Latest ${money(g.hist.at(-1))}. Red months are losses.</p>`:''}
    ${L?`<h3>Last month</h3><table>${Object.entries(L).sort((a,c)=>c[1]-a[1]).map(([k,v])=>`<tr><td>${k}</td><td class="num ${v<0?'':'good'}">${money(v)}</td></tr>`).join('')}<tr class="sum"><td>Net</td><td class="num">${money(g.hist.at(-1))}</td></tr></table>`:''}
    <h3>Bank loan</h3><div class="row"><div>You owe <b>${money(g.loan)}</b><br><span class="soft">Limit ${money(loanLimit(g))}, 1% interest a month</span></div></div><div class="acts">${btn('borrow','Borrow $25,000',{off:g.loan>=loanLimit(g)})}${btn('repay','Repay $25,000',{off:!g.loan||g.cash<=0})}</div>
    <p class="soft" style="margin-top:10px">Your cash includes ${money(hostage(g))} of tenant deposits you must give back.</p>
    <h3>Rent roll</h3><table><thead><tr><th>Tenant</th><th>Rent</th><th>Ends in</th></tr></thead>${g.lots.map((l,i)=>l.t?`<tr><td>${esc(l.t.name)} <span class="soft">${lotName(i)}</span></td><td class="num">${money(l.t.rent)}</td><td class="num ${l.t.end-g.day<60?'bad':''}">${Math.ceil((l.t.end-g.day)/30)} mo</td></tr>`:'').join('')}</table>`},
  goals:()=>{const q=GOALS[g.goal],v=q&&q.v(g);return `<h2>${q?esc(q.t):'Every goal reached'}</h2>${q?`${meter(v[0]/v[1]*100,'x')}<p class="soft">${v[0].toLocaleString()} of ${v[1].toLocaleString()}. Reward ${money(q.r)}.</p>`:'<p class="soft">Your mall is a landmark. Keep it running as long as you like.</p>'}
    ${g.goal+1<GOALS.length?`<h3>Up next</h3>${GOALS.slice(g.goal+1,g.goal+4).map(x=>`<div class="row"><span>${x.t}</span><span class="num soft">${money(x.r)}</span></div>`).join('')}`:''}
    <h3>Star rating: ${stars(g)} of 5</h3>${Object.entries(g.parts).map(([k,[a,m]])=>`<div class="row"><div>${k}${meter(a/m*100)}</div><span class="num soft">${Math.round(a)} of ${m}</span></div>`).join('')}
    <h3>News</h3><div class="news">${g.news.slice(0,12).map(n=>`<p class="${n.kind}">${esc(n.msg)}</p>`).join('')}</div>
    <h3>Settings</h3><label for="name">Mall name</label><input type="text" id="name" maxlength="22" value="${esc(g.name)}"><div class="acts">${btn('sound',sound?'Sound on':'Sound off')}${btn('help','How to play')}${btn('restart','Start over')}</div><p class="soft" style="margin-top:10px">The game saves itself in this browser.</p>`},
};
const TABS=[['lot','Lots'],['apps','Leasing'],['run','Operate'],['money','Money'],['goals','Goals']];
const fmtStat=(k,v,c='',o='')=>`<div class="${o}"><dt>${k}</dt><dd class="${c}">${v}</dd></div>`;
const short=v=>Math.abs(v)>=1e6?(v<0?'−$':'$')+(Math.abs(v)/1e6).toFixed(2)+'M':money(v);
function head(){
  const d=date(g); $('title').textContent=g.name;
  $('stats').innerHTML=fmtStat('Cash',short(g.cash))+fmtStat('Visitors a day',Math.round(g.visitors).toLocaleString())+fmtStat('Rating',stars(g)+' ★')+fmtStat('Lots filled',`${tenants(g).length}/${g.lots.length}`,'','opt')+fmtStat(`Year ${d.y}`,`${MONTHS[d.m].slice(0,3)} ${d.d}`);
}
function speedBar(){ $('speed').innerHTML=[[0,'❚❚','Pause'],[1,'1×','Normal speed'],[2,'2×','Double speed'],[5,'5×','Five times speed']].map(([v,t,l])=>`<button data-a="speed:${v}" id="v-${v}" aria-label="${l}" aria-pressed="${speed===v}">${t}</button>`).join(''); }
function draw(top){
  if(down&&!top){stale=true;return} stale=false;
  const id=document.activeElement?.id; if(id==='name'&&!top) return;
  $('tabs').innerHTML=TABS.map(([k,n])=>`<button id="tab-${k}" data-a="tab:${k}" aria-current="${tab===k}">${n}${k==='apps'&&g.apps.length?` (${g.apps.length})`:''}</button>`).join('');
  const y=panel.scrollTop; panel.innerHTML=views[tab](); panel.scrollTop=top===true?0:y; quote(); head();
  if(id&&document.activeElement?.id!==id) $(id)?.focus({preventScroll:true});
}

/* ---- Dialogs ---- */
function ask(title,text,opts,cb){ dlg.innerHTML=`<h2 id="dlgT">${esc(title)}</h2><p>${esc(text)}</p>${opts.map((o,i)=>`<button id="q-${i}"${i?'':' class="main"'}>${esc(o)}</button>`).join('')}`; [...dlg.querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>{dlg.close();cb?.(i)}); if(!dlg.open) dlg.showModal(); }
dlg.addEventListener('cancel',e=>e.preventDefault());
const help=cb=>ask('Your mall, your tenants',`You own ${g.name}. Businesses rent lots from you. Pick an empty lot, choose a business and offer a rent, lease length and deposit. Rent arrives every month. Keep floors clean and safe, put shops beside neighbours they like, and renew leases in time. Three months in a row below zero cash and the bank takes over.${v3?' Drag to move the view, scroll or pinch to zoom, right-drag to rotate.':''}`,['Open the mall'],cb);
function showEvent(){ const e=EVENTS[g.event.id]; beep(520,390); ask(e.t,e.text(g,g.event.i),e.opts.map(o=>o.l(g)),n=>{const m=answer(g,n);save();note(m);dirty=true;draw()}); }
function ending(){ if(g.over) ask('The bank takes the keys',`${g.name} ran out of money after ${Math.floor(g.day/30)} months. Next time, watch running costs and fill lots before you build.`,['Start a new mall'],()=>begin(newGame())); else if(g.won==='new'){g.won='yes';save();beep(523,659,784,1047);ask(`${g.name} is a landmark`,`Five stars and a full house after ${Math.floor(g.day/30)} months. You can keep running the mall.`,['Keep going'])} }

/* ---- Actions ---- */
const acts={
  tab:v=>{tab=v;if(deal){deal=null;dirty=true}draw(true)}, speed:v=>{speed=+v;speedBar();$('v-'+v)?.focus()}, lot:v=>choose(+v), deal:v=>startDeal(+v), renew:()=>startDeal(0), cancel:()=>{deal=null;draw(true)},
  dlot:v=>{sel=+v;dirty=true;deal.o.rent=guideRent(g,sel);deal.max=Math.ceil(Math.max(guideRent(g,sel),ceiling(g,sel,bizOf()))*1.7/500)*500;deal.counter=0;deal.msg='';draw()},
  term:v=>{deal.o.term=+v;draw()}, dep:v=>{deal.o.deposit=+v;draw()}, free:v=>{deal.o.free=+v;draw()},
  accept:()=>{deal.o={...deal.o,...deal.co,rent:deal.counter};acts.send()},
  send:()=>{const b=bizOf(),r=offer(g,sel,b,deal.o);
    if(r.r==='yes'){deal=null;dirty=true;beep(523,659,784);note(`${b.name} signed the lease.`);checkGoals(g);draw(true);ending();return}
    beep(300,240); if(r.r==='left'){const was=deal.new;deal=null;note(was?`${b.name} walked away from talks.`:`${b.name} wants a break from talks.`);draw(true);return}
    deal.counter=r.r==='counter'?r.rent:0; deal.co={...deal.o}; deal.msg=r.r==='counter'?`“We can do ${money(r.rent)} a month on those terms.”`:'“That does not work for us at all. Try a much lower rent.”'; draw(); $('b-send').scrollIntoView({block:'nearest'})},
  fit:()=>upgradeFit(g,sel), relief:()=>relief(g,sel), waive:()=>waive(g,sel),
  evict:()=>{const t=g.lots[sel].t,i=sel,f=evictFee(t);ask(`End the lease of ${t.name}?`,f?`They are paying on time, so you owe ${money(f)} in compensation, plus their deposit back.`:`They owe ${money(t.arrears)}. You keep the deposit up to that amount.`,['Keep the tenant','End the lease'],n=>{if(n&&g.lots[i].t===t){evict(g,i);dirty=true;save();draw(true)}})},
  hire:k=>{g.staff[k]++}, fire:k=>{g.staff[k]=Math.max(0,g.staff[k]-1)}, floor:()=>{if(buildFloor(g)){layout();if(v3)centre(1200);else sc.scrollTop=0;beep(392,523,659)}}, fac:k=>{if(upgradeFac(g,k))beep(440,587)}, ad:k=>runAd(g,k),
  borrow:()=>borrow(g,25000), repay:()=>repay(g,25000), auto:()=>{g.auto=!g.auto}, sound:()=>{sound=!sound}, help:()=>help(),
  restart:()=>ask('Start over?','Your current mall will be deleted.',['Keep playing','Delete and start over'],n=>n&&begin(newGame())),
};
Object.assign(acts,{zoom:v=>v3.zoom(+v),turn:v=>v3.rotate(+v),home:()=>centre(700),lights:()=>{const o=['auto','day','night'];v3.setLights(o[(o.indexOf(v3.lights)+1)%3]);camBar()}});
function camBar(){ if(!v3) return; $('cam').hidden=false; $('cam').innerHTML=[['zoom:0.75','+','Zoom in'],['zoom:1.33','−','Zoom out'],['turn:-0.785','↺','Rotate left'],['turn:0.785','↻','Rotate right'],['home','Reset','Reset the view'],['lights',{auto:'Auto',day:'Day',night:'Night'}[v3.lights],'Time of day: '+v3.lights+'. Change']].map(([a,t,l],i)=>`<button id="c-${i}" data-a="${a}" aria-label="${l}" title="${l}"${t.length>1?' class="txt"':''}>${t}</button>`).join(''); }
const own=new Set(['zoom','turn','home','lights','tab','speed','lot','deal','renew','cancel','dlot','term','dep','free','accept','send','evict','help','restart']);
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const [a,v]=b.dataset.a.split(':');acts[a](v);if(!own.has(a)){refresh(g);checkGoals(g);dirty=true;draw();ending()}save()});
panel.addEventListener('input',e=>{const k=e.target.dataset.k;if(k&&deal){deal.o[k]=+e.target.value;quote()}else if(e.target.id==='name'){g.name=e.target.value.trim()||'Plaza Meridian';dirty=true;head();save()}});
addEventListener('keydown',e=>{if(e.target.matches('input,button')||dlg.open)return;if(e.key===' '){e.preventDefault();acts.speed(speed?0:1)}else if('123'.includes(e.key)&&e.key)acts.speed([1,2,5][e.key-1])});

/* ---- Loop ---- */
const DAY=1.5; let sig='';
function frame(t){
  const dt=Math.min(.1,(t-lastT)/1000||0); lastT=t;
  const run=speed&&!deal&&!dlg.open&&!g.over;
  if(run){
    acc+=dt*speed; let n=0;
    while(acc>=DAY&&!g.event&&!g.over){ acc-=DAY; const seen=g.news[0]; tick(g); n++; if(g.news[0]!==seen) note(g.news[0].msg); if(g.closed!=null){ beep(...(g.closed>=0?[659,880]:[262,220])); note(`${MONTHS[(date(g).m+11)%12]} closed: ${g.closed>=0?'+':''}${money(g.closed)}`); delete g.closed; save(); } }
    if(n){ const s=g.lots.map(l=>l.t?l.t.id+(l.t.fit>0?'f':''):l.fit).join(); if(s!==sig){sig=s;dirty=true} draw(); if(g.event){save();showEvent()} else if(g.over||g.won==='new'){save();ending()} }
  }
  if(toastT>0&&(toastT-=dt)<=0) $('ticker').textContent='';
  if(speed&&!dlg.open&&!still.matches){clock+=dt;const q=dt*Math.min(2,speed);moveCrowd(g,q);for(const c of coins)c.t+=dt}
  for(let i=coins.length-1;i>=0;i--) if(coins[i].t>1) coins.splice(i,1);
  paint(dt); requestAnimationFrame(frame);
}
function begin(s){ g=s; deal=null; sel=g.lots[3].t?Math.max(0,g.lots.findIndex(l=>!l.t)):3; tab='lot'; acc=0; crowd.length=coins.length=0; for(let i=0;i<40;i++) moveCrowd(g,.5); coins.length=0; layout(); centre(); save(); speedBar(); camBar(); draw(true); if(g.event) showEvent(); else if(g.over) ending(); else if(g.day===0) help(); }
function start(d){
  const s=d?.g?.v===1?d.g:load(); begin(s||newGame());
  if(d?.g){ tab=views[d.tab]?d.tab:'lot'; sel=g.lots[d.sel]?d.sel:sel; speed=d.speed??1; speedBar(); draw(true); }
  const ro=new ResizeObserver(()=>layout()); ro.observe(stage);
  const re=()=>{dirty=true;draw()}; darkQ.addEventListener('change',re); const mo=new MutationObserver(re); mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  document.fonts?.load('600 16px Fredoka').then(()=>{fontsIn=true;re()},()=>{});
  requestAnimationFrame(frame);
}
self.game={get v3(){return v3},get g(){return g},set speed(v){speed=v;speedBar()}};
self.claude?.hot?.ready?self.claude.hot.ready(start):start(self.claude?.hot?.data);
}
