// Plays the mall with simple bots and checks that the rules hold. Run: node balance.test.js
const assert=require('assert'), S=require('./sim.js');
function play(active,years){
  const g=S.newGame(), log=[]; let first=null;
  for(let d=0;d<years*360&&!g.over;d++){
    S.tick(g);
    if(g.event) S.answer(g,active?0:1);
    for(const k of ['cash','visitors','appeal','clean','safe','repair']) assert(Number.isFinite(g[k]),k);
    if(active){
      g.auto=true;
      g.staff.cleaner=Math.ceil(g.visitors/350); g.staff.guard=Math.ceil(g.visitors/450); g.staff.tech=Math.ceil(g.lots.length/9);
      for(const a of [...g.apps]){
        const i=g.lots.findIndex(l=>!l.t); if(i<0) break;
        const o={rent:S.guideRent(g,i),share:0,term:12,deposit:1,free:0}, r=S.offer(g,i,a,o);
        if(r.r==='counter') assert.equal(S.offer(g,i,a,{...o,rent:r.rent}).r,'yes','a counter-offer must be honoured');
      }
      if(g.lots.every(l=>l.t)&&g.cash>S.FLOOR_COST[g.floors]*1.15) S.buildFloor(g);
      for(const k in S.FAC) if(g.cash>S.facCost(g,k)*1.6+8000&&(g.floors>2||g.fac[k]<1)||g.floors===5) S.upgradeFac(g,k);
      if(g.floors===5) g.lots.forEach((l,i)=>S.upgradeFit(g,i));
    }
    if(g.won&&!first) first=g.day/360;
    if(g.day%360===0) log.push(`y${g.day/360} $${Math.round(g.cash/1000)}k f${g.floors} ${S.tenants(g).length}t ${S.stars(g)}* V${Math.round(g.visitors)} rent${Math.round(S.rentRoll(g)/1000)}k g${g.goal}`);
  }
  return {g,log,first};
}
let wins=0;
for(let n=0;n<20;n++){ const r=play(true,12); if(n<3) console.log(r.log.join('\n'),'won',r.first,'\n'); if(r.first) wins++; assert(!r.g.over,'a careful manager should not go bankrupt'); }
let dead=0; for(let n=0;n<20;n++) if(play(false,6).g.over) dead++;
console.log('active wins',wins+'/20','idle bankrupt',dead+'/20');
assert(wins>=15); assert(dead>=15);
