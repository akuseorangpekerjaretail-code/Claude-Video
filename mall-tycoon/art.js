// Canvas drawing of the mall from straight above, roof off. World units: the front wall is y = 0, north (up the screen) is negative.
// Each wing is a row of six shops with a corridor in front (south) of it; a central hall links the wings to the entrance.
'use strict';
const LW=150, SH=112, CORR=54, RH=SH+CORR, ATR=170, WALL=16, W=WALL*2+LW*LOTS+ATR, FRONT=272, PLOT=112;
const lotX = c => WALL+c*LW+(c>2?ATR:0), lotY = f => -(f+1)*RH, hallX=WALL+3*LW, MID=hallX+ATR/2;
const SKINS=['#f3c9a5','#d99f6c','#a86d43','#6f4528','#f0b78d'], HAIR=['#2b1a14','#5a3420','#c58a3a','#1c1c28','#8b3a2e'], WEAR=['#e8336d','#0f8b8d','#ffc928','#5b4bc4','#f08a24','#ffffff','#2278c9','#2f9e5b'];
const CARS=['#2278c9','#ffc928','#d6402b','#ffffff','#2f9e5b','#5b4bc4','#37474f','#f08a24'];
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const R=(c,x,y,w,h,f,r=0)=>{c.fillStyle=f;if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)};
const O=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
const P=(c,f,...p)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()};
const T=(c,s,x,y,px,f,max,weight=600)=>{c.fillStyle=f;c.textAlign='center';c.textBaseline='middle';c.font=`${weight} ${px}px Fredoka,"Trebuchet MS",sans-serif`;c.fillText(s,x,y,max)};
const SHADE='#2a163338';
// Furniture: a flat block or disc with its shadow falling to the lower right.
const B=(c,x,y,w,h,f,r=2)=>{R(c,x+2.5,y+3,w,h,SHADE,r);R(c,x,y,w,h,f,r)};
const D=(c,x,y,r,f)=>{O(c,x+2.5,y+3,r,SHADE);O(c,x,y,r,f)};
const table=(c,x,y,k)=>{for(const [a,b] of [[-12,0],[12,0],[0,-12],[0,12]])D(c,x+a,y+b,4.2,k);D(c,x,y,9,'#fff1d8');O(c,x-3,y-2,3,'#ffffff');O(c,x-3,y-2,1.6,'#e0a050');O(c,x+4,y+3,2,'#d6402b')};

// Fittings seen from above, in the strip y = 24..74 of a 150 x 112 room. The front (y > 76) stays clear for shoppers.
const PROPS={
  fashion(c,k){ R(c,46,50,58,42,mix(k,'#ffffff',.45),21); for(const X of [26,124]){D(c,X,58,14,'#8a7a82');for(let i=0;i<12;i++){c.save();c.translate(X,58);c.rotate(i*Math.PI/6);R(c,4,-2.2,11,4.4,[k,'#ffc928','#2b6f8f','#ffffff'][i%4],1.5);c.restore()}O(c,X,58,4,'#e9dfe6')}
    B(c,12,25,84,13,'#8a7a82'); for(let i=0;i<12;i++)R(c,14+i*6.8,26,5,11,['#ffffff',k,'#ffc928','#2b6f8f','#d6402b'][i%5],1.5); B(c,106,26,32,13,'#fff1f6',3); R(c,112,29,9,7,'#3b3646',1);
    D(c,75,62,9,'#ffffff'); c.fillStyle=k;c.beginPath();c.ellipse(75,62,7,4,0,0,7);c.fill(); O(c,75,62,2.8,'#e9d3c2'); },
  food(c,k){ B(c,10,25,80,11,'#cfd3da'); for(let i=0;i<3;i++){O(c,20+i*13,30.5,4.3,'#3b3646');O(c,20+i*13,30.5,2.4,i===1?'#f08a24':'#6a657a')} R(c,56,27,13,7,'#8fb9c4',2); R(c,73,27,13,7,'#6bab3a',1);
    B(c,10,48,64,12,mix(k,'#3a1c10',.2),3); R(c,10,48,64,3,mix(k,'#ffffff',.35),2); O(c,22,55,3.6,'#ffffff');O(c,22,55,2.2,'#e0a050');O(c,36,55,3.6,'#ffffff');O(c,36,55,2.2,'#6bab3a');R(c,54,51,11,7,'#3b3646',1);
    O(c,42,42,5.5,'#ffffff');O(c,42,42,3.4,'#f3f0f5'); table(c,118,42,k); table(c,100,74,k); table(c,134,76,k); },
  electronics(c,k){ for(const [x,w,a] of [[12,40,'#58d0e0'],[58,34,'#ff8ab4'],[98,40,'#ffd75e']]){ P(c,a+'55',x,29,x+w,29,x+w+4,46,x-4,46); B(c,x,24,w,5,'#22202c',1); R(c,x+2,27.5,w-4,2,a); }
    for(const X of [14,84]){ B(c,X,52,52,20,'#ffffff',4); for(let i=0;i<4;i++){R(c,X+5+i*12,55,5,8.5,'#22202c',1.2);R(c,X+5.8+i*12,56,3.4,6.5,'#8fe3ee')} for(let i=0;i<2;i++){R(c,X+8+i*22,65.5,13,5,'#8a8496',1)} } },
  beauty(c,k){ for(let i=0;i<3;i++){const X=26+i*30; B(c,X-11,24,22,8,mix(k,'#ffffff',.35),2); R(c,X-9,24,18,3,'#bfe6ec',1); O(c,X-6,29.5,1.6,'#ffc928');O(c,X,29.5,1.6,'#7cc7c9');O(c,X+6,29.5,1.6,'#d6402b'); D(c,X,46,9,k); O(c,X,46,6,mix(k,'#000000',.22)); R(c,X-10,42,3,9,'#3b3646',1);R(c,X+7,42,3,9,'#3b3646',1);R(c,X-5,55,10,3,'#8a7a82',1); }
    B(c,112,26,26,46,'#ffffff',3); for(let a=0;a<6;a++)for(let b=0;b<3;b++)O(c,118+b*7,32+a*7,2.3,[k,'#ffc928','#7cc7c9','#b184d6'][(a+b)%4]); },
  grocery(c,k){ B(c,10,24,130,9,'#8d6a4a',1); for(let i=0;i<18;i++)O(c,15+i*7.1,28.5,2.9,['#d6402b','#ffc928','#6bab3a','#f08a24','#8a4bb0'][i*3%5]);
    for(let r=0;r<4;r++){const X=14+r*21; B(c,X,40,13,34,'#e9e2d8',1); for(let i=0;i<5;i++){R(c,X+1,41.5+i*6.4,5,5,['#d6402b','#2278c9','#ffc928','#2f9e5b','#f08a24'][(i+r)%5],.8);R(c,X+7,41.5+i*6.4,5,5,['#ffc928','#8a4bb0','#f08a24','#d6402b','#2278c9'][(i+r*2)%5],.8)} R(c,X+6,40,1,34,'#8d6a4a'); }
    for(const Y of [41,59]){ B(c,102,Y,36,13,'#3b3646',2); R(c,104,Y+3,22,7,'#6a657a',1); R(c,128,Y+2,8,9,k,1); R(c,108,Y+4,5,5,'#ffc928',1);O(c,119,Y+6.5,2.5,'#d6402b'); } },
  fun(c,k){ R(c,8,22,134,82,'#00000012',4); for(let i=0;i<5;i++){const X=12+i*17,f=[k,'#2278c9','#d6402b','#2f9e5b','#8a4bb0'][i]; B(c,X,24,14,20,f,2); R(c,X+2,31,10,6,'#181428',1);R(c,X+3,32,8,4,['#58e0c0','#ff7ab0','#ffc928','#8fe3ee','#ffffff'][i]);O(c,X+4,40.5,1.5,'#ffffff');O(c,X+9,40.5,1.7,'#ffc928');D(c,X+7,51,4,'#3b3646'); }
    B(c,18,60,58,26,'#ffffff',6); R(c,21,63,52,20,'#c9f0f5',4); R(c,46.4,63,1.2,20,'#d6402b'); c.strokeStyle='#d6402b';c.lineWidth=1.2;c.beginPath();c.arc(47,73,5,0,7);c.stroke(); O(c,29,71,3.3,'#2278c9');O(c,65,76,3.3,'#d6402b');O(c,54,68,1.9,'#22202c');
    B(c,104,26,34,34,'#8a4bb0',4); R(c,108,30,26,26,'#dff7fa',2); ['#ffc928','#e8336d','#6bab3a','#f08a24','#2278c9','#ffc928','#d6402b'].forEach((f,i)=>O(c,113+i%3*8,35+Math.floor(i/3)*8,4,f)); R(c,119,30,3,26,'#555064aa'); },
  books(c,k){ const shelf=(x,y,n)=>{B(c,x,y,n*4.4+3,11,'#6e452c',1);for(let i=0;i<n;i++)R(c,x+1.5+i*4.4,y+1.5,3.7,8,[k,'#ffc928','#0f8b8d','#e9dccb','#d6402b','#2278c9'][(i*5+n)%6],.6)};
    shelf(10,24,29); shelf(12,46,12); shelf(12,64,12); O(c,112,64,22,mix(k,'#ffffff',.5)); O(c,112,64,17,mix(k,'#ffffff',.68)); B(c,88,56,15,16,'#d6402b',5); R(c,91,59,11,10,'#e8705c',3); B(c,122,56,15,16,'#0f8b8d',5); R(c,123,59,11,10,'#45b0b1',3); D(c,112,64,6,'#c98a52'); R(c,109,62,6,4.5,'#ffffff',.6); },
  fitness(c,k){ for(let i=0;i<3;i++){const X=14+i*21; B(c,X,26,15,38,'#3b3646',3); R(c,X+2.5,34,10,28,'#6a657a',1); for(let j=0;j<4;j++)R(c,X+2.5,37+j*7,10,1,'#8a8496'); R(c,X+2,28,11,4,'#8fe3ee',1); }
    for(const [X,f] of [[80,k],[99,'#ffc928']]) B(c,X,46,14,32,f,3); B(c,78,26,60,11,'#8a8496',2); for(let i=0;i<5;i++){R(c,82+i*11.5,30,8,2.5,'#22202c');R(c,81+i*11.5,28,2.6,6.5,'#22202c',1);R(c,88+i*11.5,28,2.6,6.5,'#22202c',1)}
    R(c,119,60,24,3,'#b9b4c4',1); for(const X of [121,138])B(c,X,52,4,19,'#22202c',1); B(c,127,54,8,22,mix(k,'#000000',.3),2); },
};
const FLOORS={fashion:'#f6e3da',food:'#f4dcb8',electronics:'#dfe6ee',beauty:'#f9e1ea',grocery:'#e4efdf',fun:'#d9cdf0',books:'#e6c9a3',fitness:'#d3dde2'};
function shop(c,x,y,o,night){
  c.save(); c.translate(x,y); c.beginPath();c.rect(0,0,LW,SH);c.clip();
  const k=o.color||'#b9a9b3', wood=(a,b)=>{R(c,0,0,LW,SH,a);for(let i=0;i<9;i++){R(c,0,i*13,LW,1,b);for(let j=0;j<3;j++)R(c,(j*61+i*37)%LW,i*13,1,13,b)}}, tile=(a,b)=>{R(c,0,0,LW,SH,a);for(let i=1;i<8;i++)R(c,i*19,0,1,SH,b);for(let i=1;i<6;i++)R(c,0,i*19,LW,1,b)};
  if(o.fitting){
    R(c,0,0,LW,SH,night?'#9a8578':'#d8d0c8'); R(c,12,58,70,40,'#ffffff55',3);
    for(let i=0;i<4;i++)B(c,14,64+i*8,54,5.5,i%2?'#d9a866':'#c9924c',1); for(const X of [104,118])B(c,X,62,3,40,'#f08a24',1); for(let i=0;i<5;i++)R(c,104,66+i*8,17,2.5,'#f08a24'); D(c,90,90,7,k);O(c,90,90,4.5,mix(k,'#ffffff',.4));
    B(c,15,10,120,44,k,6); R(c,18,13,114,38,'#ffffff',4); T(c,o.name,75,25,15,mix(k,'#000000',.25),106); T(c,'Opening soon',75,41,12.5,'#4a3a44');
  } else if(!o.cat){
    if(o.fit) wood(night?'#8a6a5c':'#e3c59d',night?'#75584c':'#cfae82'); else {tile(night?'#5b4a66':'#cfc5cb',night?'#4d3e58':'#bdb1b9');O(c,24,86,9,'#00000010');O(c,126,30,13,'#00000010')}
    if(o.fit>1)for(const X of [30,75,120])O(c,X,92,9,'#fff3c066');
    B(c,31,34,88,42,'#ffc928',6); R(c,34.5,37.5,81,35,'#2a1633',4); T(c,'For lease',75,49.5,16,'#ffc928'); T(c,o.lot||'',75,64,12,'#ffffff');
  } else {
    const f=night?mix(FLOORS[o.cat],'#ffb95e',.28):FLOORS[o.cat], l=mix(f,'#5a3420',.13); if(['books','fashion','food'].includes(o.cat)) wood(f,l); else tile(f,l);
    PROPS[o.cat](c,k);
    R(c,0,20,LW,5,SHADE); R(c,0,0,LW,21,mix(k,'#1c0a18',.25)); R(c,0,0,LW,2.5,mix(k,'#ffffff',.35));
    T(c,o.name,75,12,15.5,night?'#fff3c0':'#ffffff',o.tier>1?110:136);
    if(o.tier>1) for(const s of [-1,1]) { const X=75+s*65,a=[];for(let i=0;i<10;i++){const r=i%2?2.6:6,t=-Math.PI/2+i*Math.PI/5;a.push(X+Math.cos(t)*r,11.5+Math.sin(t)*r)}P(c,o.tier>2?'#ffc928':'#ffffff',...a)}
  }
  R(c,0,0,3,SH,SHADE);
  c.restore();
}
// A shopper from above: feet, shoulders, arms, head. p.a is the heading.
function person(c,p,t){
  const w=p.stop?0:Math.sin(t*9+p.ph)*4;
  c.save();c.translate(p.x,p.y);c.scale(1.2,1.2);c.fillStyle=SHADE;c.beginPath();c.ellipse(2.5,3,7,6,0,0,7);c.fill();c.rotate(p.a||0);
  R(c,-2.5+w,-4.6,6,3.4,p.leg,1.6);R(c,-2.5-w,1.2,6,3.4,p.leg,1.6);
  O(c,1-w*.6,-7,2.1,p.skin);O(c,1+w*.6,7,2.1,p.skin); if(p.bag)B(c,-2+w*.6,7,7,4.5,p.bag,1);
  R(c,-3.8,-7.5,7.6,15,p.wear,3.8); O(c,1.2,0,4.1,p.skin); O(c,-.2,0,4.3,p.hair); if(p.long)R(c,-6.5,-2.6,5,5.2,p.hair,2.4);
  c.restore();
}
function tree(c,x,y,s,n){ const a=n?['#163f36','#1f5a4a','#2b6e5a']:['#23824a','#2f9e5b','#5bbf6e']; c.save();c.translate(x,y);c.scale(s,s);O(c,7,9,24,'#00000026');for(let i=0;i<7;i++)O(c,Math.cos(i*.9)*13,Math.sin(i*.9)*13,12,a[0]);O(c,-1,-1,18,a[1]);O(c,-6,-6,9,a[2]);O(c,5,-8,4,a[2]);O(c,-10,5,4,a[2]);c.restore(); }
// A car from above, nose to the right at angle 0.
function car(c,x,y,k,a=0,n){ c.save();c.translate(x,y);if(Math.abs(Math.sin(a))>.5)R(c,-9,-24,26,56,'#00000030',8);else R(c,-25,-9,56,27,'#00000030',8);c.restore();c.save();c.translate(x,y);c.rotate(a);if(n)P(c,'#fff3c030',26,-10,80,-24,80,24,26,10);for(const X of [-19,10])for(const Y of [-14,10.5])R(c,X,Y,10,3.5,'#22202c',1);R(c,-28,-13,56,26,k,8);R(c,-28,-13,56,4,'#ffffff40',3);P(c,'#2f4a5c',8,-10,15,-8,15,8,8,10);P(c,'#2f4a5c',-15,-10,-20,-8,-20,8,-15,10);R(c,-13,-10,20,20,mix(k,'#ffffff',.22),4);R(c,25,-11,3,5,'#ffe27a',1);R(c,25,6,3,5,'#ffe27a',1);R(c,-28,-11,2.5,5,'#b3261e',1);R(c,-28,6,2.5,5,'#b3261e',1);c.restore(); }

const BAY=38, BAYS=12, lotBlocks=[[24,58],[W-24-BAY*BAYS,58],[24,150],[W-24-BAY*BAYS,150]];
// Everything that changes only when the mall changes. x0..x1 and top..bottom are the visible world edges.
function scene(c,g,v,sel,night){
  const {x0,x1,top,bottom}=v, H=g.floors*RH, vw=x1-x0, wallC=night?'#b9a3c4':'#ffffff', wallS=night?'#8c7698':'#e3d8e0', tar=night?'#3a2f49':'#8b8598', line=night?'#a597b5':'#ffffff';
  R(c,x0,top,vw,bottom-top,night?'#1f4d43':'#7ccb74');
  for(let i=0;i<160;i++)R(c,x0+(i*619%1009)/1009*vw,top+(i*367%997)/997*(bottom-top),9,3,night?'#ffffff0a':'#5fb55f',1.5);
  // Street and car park
  const sy=FRONT-62; R(c,x0,sy-9,vw,76,night?'#6a5b76':'#ddd3da'); R(c,x0,sy,vw,58,tar); for(let x=x0-(x0%60);x<x1;x+=60)R(c,x,sy+27.5,32,3,line+'b0');
  R(c,MID-46,40,92,sy-40,tar); 
  const cap=PARK_CAP[g.fac.parking], n=g.fac.parking+1, used=clamp(g.visitors/cap,.12,1);
  lotBlocks.forEach(([bx,by],b)=>{
    const left=bx<MID, w=BAY*BAYS;
    if(b<n){ R(c,left?bx-8:MID,by-6,left?MID-bx+8:bx+w+8-MID,84,tar,6); for(let i=0;i<=BAYS;i++)R(c,bx+i*BAY-1,by,2,58,line+'c0'); R(c,bx,by-1,w,2,line+'c0');
      for(let i=0;i<BAYS;i++) if(((i*7+b*5)%BAYS)/BAYS<used-.06) car(c,bx+(i+.5)*BAY,by+30,CARS[(i*3+b*2)%CARS.length],-Math.PI/2); }
    else for(let i=0;i<5;i++) tree(c,bx+45+i*92,by+12+(i%2)*10,.9+(i%3)*.12,night);
  });
  for(let i=0;i<5;i++)R(c,MID-40+i*17,46,10,16,line+'d0');
  for(const [x,y,s] of [[-45,-60,1.1],[-95,-150,.9],[-50,-250,1.25],[-120,-330,1],[-60,-430,1.1],[-130,40,1],[W+48,-40,1.1],[W+100,-130,.9],[W+50,-225,1.2],[W+125,-300,1],[W+60,-420,1.15],[W+130,30,1.1],[-60,-560,1],[W+70,-590,1],[-110,-700,1.2],[W+120,-720,1.1],[-200,-90,1.2],[W+200,-180,1.2],[-215,-380,1],[W+215,-460,1]]) tree(c,x,y,s,night);
  R(c,x0,8,vw,22,night?'#6a5b76':'#ddd3da'); for(let x=x0-(x0%34);x<x1;x+=34)R(c,x,8,1.5,22,'#00000014');
  // Next wing: a pegged-out building plot
  if(g.floors<MAX_FLOORS){ const y=-H-PLOT-4,h=PLOT-12; R(c,WALL,y,W-WALL*2,h,night?'#5d4638':'#d9b27c',8); for(let i=0;i<26;i++)O(c,WALL+20+(i*167)%(W-80),y+10+(i*29)%(h-18),3+(i%4)*2,'#00000012');
    c.strokeStyle='#ffc928';c.lineWidth=4;c.setLineDash([16,12]);c.beginPath();c.roundRect(WALL+4,y+4,W-WALL*2-8,h-8,6);c.stroke();c.setLineDash([]);
    B(c,MID-165,y+h/2-25,330,50,'#2a1633',10); T(c,`Build wing ${'ABCDE'[g.floors]} for ${money(FLOOR_COST[g.floors])}`,MID,y+h/2+1,23,'#ffc928',310);
    c.save();c.translate(190,y+h/2);B(c,-34,-20,60,9,'#3b3646',3);B(c,-34,12,60,9,'#3b3646',3);B(c,-28,-14,48,29,'#ffc928',4);R(c,-20,-9,20,19,'#2f4a5c',3);B(c,28,-24,8,49,'#b9b4c4',2);c.restore();
    for(const [X,Y] of [[860,22],[884,34],[872,58]]){D(c,X,y+Y,9,'#9a8c94');O(c,X-2,y+Y-2,5,'#b9abb3')} for(let i=0;i<4;i++)B(c,930,y+20+i*13,80,8,i%2?'#c9924c':'#b98646',1); }
  // Building
  R(c,12,-H+2,W+4,H+14,'#00000030',6); R(c,0,-H-8,W,H+16,wallC,5);
  R(c,WALL,-H,W-WALL*2,H,night?'#a08a78':'#f2e9e1');
  for(let y=-H;y<0;y+=27)for(let x=WALL,i=0;x<W-WALL;x+=27,i++)if((i+Math.round(y/27))%2)R(c,x,y,Math.min(27,W-WALL-x),Math.min(27,-y),night?'#ab9580':'#eadfd6');
  // Central hall: daylight patch, walkways, garden
  R(c,hallX,-H,ATR,H,night?'#ffc46a38':'#fff6dc'); for(let y=-H+20;y<0;y+=83){R(c,hallX+12,y,ATR-24,50,night?'#ffdf9a26':'#ffffff',8)}
  for(let f=0;f<g.floors;f++){ const y=lotY(f);
    if(g.fac.transit)for(const X of g.fac.transit>1?[hallX+20,hallX+ATR-38]:[hallX+20]){B(c,X,y+8,18,SH-16,'#4a3f55',4);R(c,X+3,y+10,12,SH-20,'#6a5d78');for(let i=0;i<9;i++)R(c,X+3,y+14+i*10.4,12,1.5,g.fac.transit>2?'#ffc928':'#8f83a0')}
    if(g.fac.atrium){ if(f%2===0){B(c,MID-26,y+22,52,60,'#c9674a',14);R(c,MID-21,y+27,42,50,'#5d3b26',10);for(let i=0;i<4+g.fac.atrium*3;i++)O(c,MID+Math.cos(i*2.4)*(5+i),y+52+Math.sin(i*2.4)*(6+i*1.1),8,['#2f9e5b','#5bbf6e','#23824a'][i%3]);for(let i=0;i<g.fac.atrium*3;i++)O(c,MID+Math.cos(i*1.9)*15,y+52+Math.sin(i*1.9)*18,2.6,['#e8336d','#ffc928','#ffffff'][i%3])}
      else {D(c,MID,y+54,28,'#e9dfe6');O(c,MID,y+54,23,'#35b8cf');O(c,MID,y+54,15,'#8fe3ee');D(c,MID,y+54,6,'#ffffff')} }
    else {B(c,MID-9,y+28,18,52,'#c98a52',3);for(let i=0;i<2;i++)R(c,MID-9,y+44+i*17,18,1.5,'#8d5f3e')}
    for(const X of [hallX-26,hallX+ATR+26]){D(c,X,y+SH+41,7,'#c9674a');O(c,X,y+SH+41,6,'#2f9e5b');O(c,X-2,y+SH+39,3,'#5bbf6e')}
  }
  for(let f=0;f<g.floors;f++){ const y=lotY(f);
    for(let i=0;i<LOTS;i++){
      const n=f*LOTS+i,l=g.lots[n],t=l.t,X=lotX(i),k=t&&!t.fit?t.color:null; shop(c,X,y,{...(t||{}),fitting:t&&t.fit>0,fit:l.fit,lot:lotName(n)},night);
      R(c,X,y+SH,LW,6,SHADE);
      if(k){for(const [a,b] of [[2,50],[98,50]])for(let j=0;j<5;j++)R(c,X+a+j*b/5,y+SH-5,b/5,10,j%2?'#ffffff':k)} else {R(c,X,y+SH-3,LW,5,t?'#d9a866':wallS)}
      R(c,X-3,y,6,SH+2,wallC);R(c,X+LW-3,y,6,SH+2,wallC);
    }
    for(const X of [WALL,hallX+ATR]){R(c,X-3,y-3,LW*3+6,6,wallC);}
  }
  // Outer wall, entrance gap with doors and mat
  c.strokeStyle=night?'#b32b68':'#e8336d';c.lineWidth=5;c.beginPath();c.roundRect(3,-H-5,W-6,H+10,5);c.stroke();
  R(c,MID-52,-10,104,18,night?'#7c6a5c':'#f2e9e1'); R(c,MID-44,-4,88,14,'#5b4bc4',2); for(const s of [-1,1])R(c,MID+s*52-3,-12,6,22,'#2a1633',2);
  if(sel!=null&&g.lots[sel]){const X=lotX(sel%LOTS),Y=lotY(Math.floor(sel/LOTS));for(const [q,f] of [[10,'#2a1633'],[5.5,'#ffc928']]){c.strokeStyle=f;c.lineWidth=q;c.beginPath();c.roundRect(X,Y,LW,SH,4);c.stroke()}}
}
// Returns a lot number, 'build' for the plot of the next wing, or null.
function hit(g,x,y){
  if(x<0||x>W) return null;
  const f=Math.floor(-y/RH); if(y<-g.floors*RH) return g.floors<MAX_FLOORS&&y>-g.floors*RH-PLOT-4?'build':null;
  if(f<0||y>lotY(f)+SH+6) return null;
  for(let i=0;i<LOTS;i++) if(x>=lotX(i)&&x<lotX(i)+LW) return f*LOTS+i;
  return null;
}

/* ---- Shoppers: decoration that follows the visitor count ---- */
const crowd=[]; const coins=[];
const aisle=f=>-f*RH-14-Math.random()*26, hall=()=>{const s=Math.random()<.5?-1:1;return MID+s*(36+Math.random()*8)};
function newShopper(){ const x=MID+(Math.random()-.5)*60; return {x,y:36+Math.random()*12,f:-1,path:[],stop:true,wait:Math.random()*3,a:-Math.PI/2,ph:Math.random()*6,left:2+Math.floor(Math.random()*3),sp:44+Math.random()*30,
  skin:pick(SKINS),hair:pick(HAIR),wear:pick(WEAR),leg:pick(['#3a4a7a','#2a1633','#7a5a4a','#555064']),bag:null,long:Math.random()<.4}; }
function route(p,f,lot){
  const way=[]; let y=p.y;
  if(p.lot!=null&&p.f>=0){ const d=lotX(p.lot%LOTS)+68+Math.random()*14; y=aisle(p.f); way.push([d,p.y],[d,y]); }
  if(f!==p.f){ const h=f<0||p.f<0?MID+(Math.random()-.5)*66:hall(), side=hall(); if(p.f>=0) way.push([side,y]); else way.push([h,-8]);
    y=f<0?-20:aisle(f); way.push([p.f<0?side:side,p.f<0?-24:y]); if(p.f<0) way.push([side,y]); if(f<0) way.push([h,-16],[h,40],[MID+(Math.random()<.5?-1:1)*(70+Math.random()*350),42]); }
  if(lot!=null){ const X=lotX(lot%LOTS), d=X+68+Math.random()*14; way.push([d,y],[d,lotY(f)+SH-12],[X+22+Math.random()*106,lotY(f)+84+Math.random()*16]); }
  p.path=way; p.f=f; p.lot=lot;
}
function moveCrowd(g,dt){
  const want=Math.round(clamp(g.visitors/14,8,24*g.floors)); while(crowd.length<want) crowd.push(newShopper());
  for(let i=crowd.length-1;i>=0;i--){
    const p=crowd[i];
    if(p.path.length){
      p.stop=false; const [x,y]=p.path[0], dx=x-p.x, dy=y-p.y, d=Math.hypot(dx,dy), m=p.sp*dt;
      if(d>.5)p.a=Math.atan2(dy,dx); if(d<=m){p.x=x;p.y=y;p.path.shift();if(!p.path.length){if(p.f<0){crowd.splice(i,1);continue}p.wait=1+Math.random()*2.5;p.stop=true;p.a=-Math.PI/2}} else {p.x+=dx/d*m;p.y+=dy/d*m}
      continue;
    }
    p.stop=true; p.wait-=dt; if(p.wait>0) continue;
    if(p.lot!=null&&g.lots[p.lot]&&isOpen(g.lots[p.lot])){ p.bag=g.lots[p.lot].t.color; coins.push({x:p.x,y:p.y-14,t:0}); p.left--; }
    const shops=g.lots.map((l,i)=>i).filter(i=>isOpen(g.lots[i]));
    if(!shops.length){p.wait=2;continue}
    if(p.left<=0) route(p,-1,null); else { const n=pick(shops); route(p,Math.floor(n/LOTS),n); }
  }
}
const isOpen=l=>l.t&&!l.t.fit;
function live(c,g,v,t,night,still){
  const sy=FRONT-62, span=v.x1-v.x0+160;
  for(let i=0;i<2+g.fac.parking*2;i++){const e=i%2,sp=60+(e?9:0),n=1+g.fac.parking,x=((still?0:t*sp)+(i>>1)*span/n+e*90)%span;car(c,v.x0-80+(e?span-x:x),sy+(e?14.5:44),CARS[(i*3+1)%CARS.length],e?Math.PI:0,night)}
  for(const p of crowd) person(c,p,still?0:t);
  // Entrance canopy with the mall's name
  const w=400+g.fac.sign*40,x=MID-w/2; R(c,x+6,13,w,42,'#00000038',12); R(c,x,4,w,42,'#2a1633',12); R(c,x+4,8,w-8,34,night?'#e8336d':'#ffc928',9); if(g.fac.sign)for(let i=0,n=Math.floor(w/18);i<n;i++)for(const y of [6.3,43.7])O(c,x+12+i*(w-24)/(n-1),y,2.2,'#fff3c0'); T(c,g.name,MID,26,28,night?'#ffffff':'#2a1633',w-36,700);
  for(const k of coins){const y=k.y-k.t*18;c.globalAlpha=clamp(1.4-k.t*1.4,0,1);O(c,k.x,y,7.5,'#c98f00');O(c,k.x,y-.8,6.5,'#ffc928');T(c,'$',k.x,y-.3,10,'#6b4a00');c.globalAlpha=1}
  g.lots.forEach((l,i)=>{const q=l.t;if(!q)return;const bad=q.arrears>0||q.sat<30,due=q.end-g.day<=60;if(!bad&&!due)return;const r=still?13:13+Math.sin(t*4+i),X=lotX(i%LOTS)+LW-17,Y=lotY(Math.floor(i/LOTS))+37;O(c,X+2,Y+3,r,SHADE);O(c,X,Y,r,'#ffffff');O(c,X,Y,r-2.5,bad?'#d6402b':'#ffc928');T(c,bad?'!':'%',X,Y+.5,15,bad?'#fff':'#2a1633',20,700)});
}
