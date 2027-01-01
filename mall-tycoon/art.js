// Canvas drawing of the mall cutaway. Units are world units; ground level is y = 0 and up is negative.
'use strict';
const LW=150, FH=112, ATR=170, WALL=16, W=WALL*2+LW*LOTS+ATR;
const lotX = c => WALL+c*LW+(c>2?ATR:0), atrX=WALL+3*LW;
const SKINS=['#f3c9a5','#d99f6c','#a86d43','#6f4528','#f0b78d'], HAIR=['#2b1a14','#5a3420','#c58a3a','#1c1c28','#8b3a2e'], WEAR=['#e8336d','#0f8b8d','#ffc928','#5b4bc4','#f08a24','#ffffff','#2278c9','#2f9e5b'];
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const R=(c,x,y,w,h,f,r=0)=>{c.fillStyle=f;if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)};
const O=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
const P=(c,f,...p)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()};
const T=(c,s,x,y,px,f,max,weight=600)=>{c.fillStyle=f;c.textAlign='center';c.textBaseline='middle';c.font=`${weight} ${px}px Fredoka,"Trebuchet MS",sans-serif`;c.fillText(s,x,y,max)};

// Props for each business, drawn inside a 150 x 102 room whose floor is y = 102.
const PROPS={
  fashion(c,k){ for(const [x,f] of [[28,k],[52,mix(k,'#ffffff',.55)]]){ R(c,x-1,84,2,18,'#7a6a72'); O(c,x,49,5,'#e9d3c2'); P(c,f,x-6,56,x+6,56,x+5,68,x+12,88,x-12,88,x-5,68);} 
    R(c,76,56,60,2.5,'#8a7a82'); R(c,78,56,2,46,'#8a7a82'); R(c,132,56,2,46,'#8a7a82');
    [k,'#ffc928','#2b6f8f','#ffffff','#d6402b',k].forEach((f,i)=>{R(c,83+i*8,59,6,26+(i%2)*5,f,2)}); },
  food(c,k){ R(c,14,44,56,18,'#2f2430',2); ['#ffc928','#ffffff','#ffc928'].forEach((f,i)=>{R(c,18,48+i*4.5,20-i*3,2,f);R(c,46,48+i*4.5,16,2,'#ffffff99')});
    R(c,10,76,66,26,mix(k,'#3a1c10',.15),3); R(c,7,72,72,6,'#fff1d8',2); O(c,24,70,6,'#e0a050'); R(c,17,69,14,3,'#6bab3a',1); R(c,40,60,9,12,'#d6402b',2); R(c,54,64,14,8,'#ffffff',3);
    R(c,112,80,3,22,'#6a4a3a'); R(c,96,77,36,5,'#c98a52',2); O(c,106,74,4,'#ffffff'); R(c,118,69,6,8,'#0f8b8d',1); R(c,90,88,10,14,k,2); R(c,130,88,10,14,k,2); },
  electronics(c,k){ for(const [x,y,w,h,a,b] of [[12,42,52,30,'#2278c9','#58d0e0'],[72,42,34,20,'#e8336d','#ffc928']]){ R(c,x,y,w,h,'#22202c',3); const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,a);g.addColorStop(1,b);R(c,x+2,y+2,w-4,h-4,g,1);}
    R(c,10,84,128,18,'#ece8f0',3); R(c,10,84,128,4,k,2); for(let i=0;i<6;i++){R(c,20+i*20,74,7,11,'#22202c',1.5);R(c,21+i*20,75.5,5,7.5,'#8fe3ee')} R(c,114,46,22,24,'#3b3646',3); O(c,125,54,4,'#8a8496'); O(c,125,63,5.5,'#8a8496'); },
  beauty(c,k){ for(const x of [32,80]){ R(c,x-15,42,30,34,'#fff',8); R(c,x-11,46,22,26,'#bfe6ec',6); P(c,'#ffffffaa',x-7,68,x+3,48,x+7,48,x-3,68); for(let i=0;i<4;i++){O(c,x-15,47+i*8,2,'#ffe27a');O(c,x+15,47+i*8,2,'#ffe27a')} R(c,x-18,80,36,5,mix(k,'#ffffff',.3),2); R(c,x-9,88,18,6,k,3); R(c,x-1,92,2,10,'#8a7a82'); }
    [46,62,78].forEach((y,j)=>{R(c,106,y+10,34,2.5,'#c9a3b5');[k,'#ffc928','#7cc7c9','#b184d6'].forEach((f,i)=>R(c,108+i*8,y+(i+j)%2*3,5,10-(i+j)%2*3,f,1.5))}); },
  grocery(c,k){ for(const y of [42,58,74]){ R(c,10,y+13,80,3,'#8d6a4a'); for(let i=0;i<9;i++){const f=['#d6402b','#ffc928','#6bab3a','#f08a24','#8a4bb0'][(i+y)%5]; (i+y/2)%3?O(c,16+i*8.4,y+8.5,4.2,f):R(c,12+i*8.4,y+3,7,10,f,1);} } R(c,10,42,3,60,'#8d6a4a'); R(c,88,42,3,60,'#8d6a4a');
    for(const [x,f] of [[98,'#f08a24'],[120,'#6bab3a']]){ for(let i=0;i<3;i++)O(c,x+4+i*6,83,4.5,f); R(c,x-1,85,20,17,'#c98a52',1); R(c,x-1,91,20,2,'#a56d3b'); } T(c,'Fresh',118,58,13,mix(k,'#000000',.2)); },
  fun(c,k){ for(const [x,f] of [[12,k],[44,'#2278c9']]){ P(c,f,x,48,x+26,48,x+26,102,x,102); R(c,x+2,44,22,7,'#ffc928',2); R(c,x+4,55,18,15,'#181428',2); O(c,x+9,62,2.5,'#58e0c0'); O(c,x+16,60,2,'#ff7ab0'); R(c,x-1,75,28,5,'#22202c',2); O(c,x+7,74,2.5,'#d6402b'); O(c,x+17,75,2,'#ffc928'); }
    R(c,82,44,50,58,'#8a4bb0',4); R(c,86,50,42,32,'#c9f0f5',2); R(c,105,50,2,10,'#555'); P(c,'#555',106,58,100,67,106,63,112,67); ['#ffc928','#e8336d','#6bab3a','#f08a24','#2278c9'].forEach((f,i)=>O(c,91+i*8,77-(i%2)*4,5,f)); R(c,86,86,16,10,'#22202c',2); },
  books(c,k){ R(c,10,42,78,60,'#8d5f3e',2); [46,65,84].forEach((y,r)=>{R(c,13,y,72,16,'#5d3b26');let x=14;for(let i=0;x<80;i++){const w=4+(i*7+r*3)%4,h=10+(i*5+r)%5;R(c,x,y+16-h,w,h,[k,'#ffc928','#0f8b8d','#e9dccb','#d6402b','#2278c9'][(i+r)%6]);x+=w+.8}});
    R(c,98,80,36,22,'#e9dccb',2); R(c,102,68,14,12,'#e8336d',1); R(c,108,68,2.5,12,'#ffc928'); R(c,119,72,11,8,'#0f8b8d',1); R(c,123.5,72,2,8,'#fff'); },
  fitness(c,k){ R(c,10,44,60,26,'#c6e4ea',2); P(c,'#ffffff88',20,70,36,44,46,44,30,70); for(const y of [78,91]){R(c,10,y+6,60,3,'#555064');for(let i=0;i<3;i++){const x=14+i*19;R(c,x,y+1,14,2.5,'#9a95a8');R(c,x,y-2,4,8,[k,'#ffc928','#2278c9'][i],1);R(c,x+10,y-2,4,8,[k,'#ffc928','#2278c9'][i],1)}}
    R(c,82,93,52,8,'#3b3646',3); R(c,86,91,40,3,k,1); c.strokeStyle='#6a657a';c.lineWidth=4;c.beginPath();c.moveTo(126,94);c.lineTo(133,58);c.lineTo(118,62);c.stroke(); R(c,122,50,15,10,'#22202c',2); R(c,124,52,11,6,'#8fe3ee'); },
};
function shop(c,x,y,o,night){
  c.save(); c.translate(x,y);
  const k=o.color||'#b9a9b3';
  c.beginPath();c.rect(0,0,LW,102);c.clip();
  if(o.fitting){
    R(c,0,0,LW,102,'#d9a866'); for(let i=0;i<6;i++)R(c,i*25,0,1.5,102,'#b98646'); R(c,0,12,LW,5,'#c08f4f'); R(c,0,88,LW,5,'#c08f4f');
    R(c,15,28,120,46,k,5); R(c,18,31,114,40,'#ffffff',4); T(c,o.name,75,44,15,mix(k,'#000000',.25),104); T(c,'Opening soon',75,60,12,'#4a3a44');
  } else if(!o.cat){
    const g=c.createLinearGradient(0,0,0,102);g.addColorStop(0,night?'#4a3c55':'#cdbfc8');g.addColorStop(1,night?'#5b4a66':'#e2d8de');R(c,0,0,LW,102,g);
    if(o.fit){R(c,0,84,LW,18,night?'#6d5876':'#d8c3a8');for(let i=0;i<o.fit*2;i++){const u=LW/(o.fit*2)*(i+.5);P(c,'#fff3c066',u,8,u-14,70,u+14,70);R(c,u-5,4,10,5,'#fff3c0',2)}}
    else {R(c,0,98,LW,4,'#a5959f');P(c,'#b5a5af',104,40,112,40,130,98,122,98);P(c,'#b5a5af',116,40,124,40,106,98,98,98);R(c,74,0,1.5,14,'#665');O(c,75,17,4,'#fff3c0');}
    R(c,26,34,76,36,'#ffc928',5); R(c,29,37,70,30,'#2a1633',3); T(c,'For lease',64,48,14,'#ffc928'); T(c,o.lot||'',64,61,11,'#ffffff');
  } else {
    const wall=mix(k,night?'#ffe3a8':'#ffffff',night?.72:.8), g=c.createLinearGradient(0,20,0,102); g.addColorStop(0,mix(wall,'#ffffff',.35));g.addColorStop(1,wall);
    R(c,0,0,LW,102,g); P(c,'#ffffff66',34,32,116,32,138,102,12,102); R(c,0,97,LW,5,mix(k,'#3a2a33',.55));
    PROPS[o.cat](c,k);
    P(c,'#ffffff2e',98,30,122,30,84,102,60,102);
    for(let i=0;i<10;i++){c.fillStyle=i%2?'#ffffff':k;c.beginPath();c.rect(i*15,23,15,9);c.arc(i*15+7.5,32,7.5,0,Math.PI);c.fill()}
    R(c,0,24,LW,2,'#00000018'); R(c,0,0,LW,24,mix(k,'#1c0a18',.28)); R(c,0,0,LW,2.5,mix(k,'#ffffff',.35));
    T(c,o.name,75,13.5,15.5,night?'#fff3c0':'#ffffff',o.tier>1?112:138);
    if(o.tier>1) for(const s of [-1,1]) { const X=75+s*66,a=[];for(let i=0;i<10;i++){const r=i%2?2.6:6,t=-Math.PI/2+i*Math.PI/5;a.push(X+Math.cos(t)*r,13+Math.sin(t)*r)}P(c,o.tier>2?'#ffc928':'#ffffff',...a)}
  }
  c.restore();
}
function person(c,x,y,p,t,s=1){
  const w=p.stop?0:Math.sin(t*9+p.ph)*4, b=p.stop?0:Math.abs(Math.cos(t*9+p.ph))*1.2;
  c.save();c.translate(x,y);c.scale(s*(p.dir||1),s);
  O(c,0,0,0,'#0000'); c.fillStyle='#00000026';c.beginPath();c.ellipse(0,0,8,2,0,0,7);c.fill();
  c.strokeStyle=p.leg;c.lineWidth=3.4;c.lineCap='round';c.beginPath();c.moveTo(-1.5,-11-b);c.lineTo(-1.5+w,-1.5);c.moveTo(1.5,-11-b);c.lineTo(1.5-w,-1.5);c.stroke();
  R(c,-5,-24-b,10,15,p.wear,4.5); R(c,2,-24-b,3,14,'#00000018',2);
  c.strokeStyle=p.skin;c.lineWidth=2.6;c.beginPath();c.moveTo(0,-20-b);c.lineTo(4+w*.5,-13-b);c.stroke();
  if(p.bag){R(c,2+w*.5,-12-b,7,8,p.bag,1)}
  O(c,0,-29-b,5.4,p.skin); c.fillStyle=p.hair;c.beginPath();c.arc(-.6,-30-b,5.6,Math.PI*.85,Math.PI*1.95);c.fill(); if(p.long)R(c,-6.2,-31-b,4,9,p.hair,2); O(c,3,-29-b,.8,'#2a1633');
  c.restore();
}
function tree(c,x,s,n){ c.save();c.translate(x,0);c.scale(s,s);R(c,-3,-34,6,34,'#7a5236');O(c,0,-52,22,n?'#1f5a4a':'#2f9e5b');O(c,-13,-40,14,n?'#1a4e41':'#268a4e');O(c,12,-42,15,n?'#1a4e41':'#268a4e');O(c,-6,-58,10,n?'#2b6e5a':'#5bbf6e');c.restore(); }
function car(c,x,k,s=1){ c.save();c.translate(x,0);c.scale(s,1);c.fillStyle='#00000030';c.fillRect(-31,-2,62,4);R(c,-30,-17,60,13,k,5);P(c,mix(k,'#000000',.12),-18,-16,-11,-28,10,-28,19,-16);P(c,'#c9f0f5',-14,-17,-9,-26,-1,-26,-1,-17);P(c,'#c9f0f5',2,-17,2,-26,9,-26,15,-17);for(const X of [-17,17]){O(c,X,-4,6,'#22202c');O(c,X,-4,2.6,'#b9b4c4')}R(c,26,-14,4,4,'#ffe27a',1);c.restore(); }

// Everything that changes only when the mall changes. x0..x1 and top are the visible world edges.
function scene(c,g,v,sel,night){
  const {x0,x1,top,low}=v, H=g.floors*FH;
  const s=c.createLinearGradient(0,top,0,0); s.addColorStop(0,night?'#1d1440':'#35b8cf'); s.addColorStop(1,night?'#7a3f7d':'#c9f1ea'); R(c,x0,top,x1-x0,-top,s);
  if(night){for(let i=0;i<70;i++)O(c,x0+((i*397)%1000)/1000*(x1-x0),top+((i*211)%1000)/1000*-top*.7,i%3?1.1:1.9,'#ffffffb0');O(c,x0+(x1-x0)*.13,top+70,26,'#fff3c0');O(c,x0+(x1-x0)*.13+10,top+62,23,'#2a1a4c')}
  else{O(c,x0+(x1-x0)*.13,top+70,34,'#ffe27a');O(c,x0+(x1-x0)*.13,top+70,25,'#ffc928')}
  const cloud=(x,y,k)=>{for(const [a,b,r] of [[0,0,18],[20,-9,23],[44,-2,19],[62,4,13]])O(c,x+a*k,y+b*k,r*k,night?'#ffffff14':'#ffffffd0');R(c,x-16*k,y+1*k,90*k,17*k,night?'#ffffff14':'#ffffff',9*k)};
  if(!night){cloud(x0+(x1-x0)*.28,top+60,1);cloud(x0+(x1-x0)*.8,top+44,1.2);cloud(x0+(x1-x0)*.02,top+170,.8)}
  for(const [col,h,st,sd] of [[night?'#4d2c66':'#8fd9dc',Math.max(250,-top*.72),74,3],[night?'#3b2254':'#66c3cb',Math.max(150,-top*.5),58,7]]) for(let i=0,x=x0-20;x<x1;i++,x+=st){const hh=h*(.45+((i*sd*37)%100)/170);R(c,x,-hh,st-6,hh,col,3);for(let a=0;a<hh/22-1;a++)for(let b=0;b<3;b++)if((i+a*3+b*5)%4)R(c,x+9+b*(st-22)/3,-hh+10+a*22,7,10,night?((a+b+i)%3?'#ffd97a66':'#00000020'):'#ffffff3a',1)}
  R(c,x0,-8,x1-x0,8,night?'#1f5a4a':'#5bbf6e');
  R(c,x0,0,x1-x0,low,night?'#3a2c48':'#8b8598'); R(c,x0,0,x1-x0,11,night?'#5b4a66':'#ddd3da'); R(c,x0,11,x1-x0,3,night?'#2a1f36':'#6b6578'); for(let x=x0-(x0%70);x<x1;x+=70)R(c,x,30,34,3,'#ffffff90');
  for(const [x,k] of [[-60,1],[-150,.8],[-250,1.1],[W+60,1.05],[W+155,.85],[W+260,1]]) tree(c,x,k,night);
  c.save();c.translate(-105,0);if(x0<-120){R(c,-2,-74,4,74,'#2a1633');R(c,-25,-96,50,30,'#2278c9',5);T(c,'P',0,-80,22,'#fff')}c.restore();
  // Building shell
  R(c,6,-H-4,W+4,H+4,'#00000022',4);
  R(c,0,-H-10,W,H+10,night?'#8c2455':'#f7f2f5',4);
  for(let f=0;f<g.floors;f++){
    const y=-(f+1)*FH;
    const a=c.createLinearGradient(atrX,0,atrX+ATR,0);a.addColorStop(0,night?'#ffd58a':'#fff6dc');a.addColorStop(.5,night?'#ffe9bd':'#ffffff');a.addColorStop(1,night?'#ffd58a':'#fff6dc');
    R(c,atrX,y,ATR,FH,a);
    for(let i=0;i<5;i++)R(c,atrX+6+i*33,y+8,26,38,night?'#3b2254':'#a9e4ea',3);
    for(let i=0;i<LOTS;i++){const n=f*LOTS+i,l=g.lots[n],t=l.t;shop(c,lotX(i),y,{...(t||{}),fitting:t&&t.fit>0,fit:l.fit,lot:lotName(n)},night)}
    for(let i=0;i<LOTS;i++){const X=lotX(i);R(c,X-3,y,6,FH,night?'#8c2455':'#f7f2f5');R(c,X+LW-3,y,6,FH,night?'#8c2455':'#f7f2f5')}
    R(c,0,y+102,W,10,night?'#b32b68':'#e8336d'); R(c,0,y+102,W,2.5,'#ffffff66');
  }
  // Escalators and garden in the atrium
  for(let f=0;f<g.floors-1;f++){const y=-f*FH-10,up=f%2?-1:1,X=atrX+ATR/2,a=X-58*up,b=X+50*up;c.lineCap='butt';c.strokeStyle='#4a3f55';c.lineWidth=11;c.beginPath();c.moveTo(a,y);c.lineTo(b,y-FH);c.stroke();c.strokeStyle='#ffc928';c.lineWidth=2;c.setLineDash([4,5]);c.beginPath();c.moveTo(a,y-3);c.lineTo(b,y-FH-3);c.stroke();c.setLineDash([]);c.strokeStyle='#2a1633';c.lineWidth=3;c.beginPath();c.moveTo(a,y-17);c.lineTo(b,y-FH-17);c.stroke()}
  if(g.fac.atrium){const X=atrX+ATR-26,y=-10;R(c,X-20,y-10,40,10,'#c9674a',3);for(let i=0;i<2+g.fac.atrium*2;i++){const t=(i/(1+g.fac.atrium*2)-.5)*1.9,h=18+g.fac.atrium*8;P(c,i%2?'#2f9e5b':'#5bbf6e',X-3,y-9,X+Math.sin(t)*h-4,y-9-Math.cos(t)*h,X+Math.sin(t)*h*1.25,y-4-Math.cos(t)*h,X+3,y-9)}}
  R(c,0,-10,W,10,night?'#6b2048':'#b31c50');
  // Roof
  R(c,-10,-H-20,W+20,14,night?'#b32b68':'#e8336d',4); R(c,-10,-H-20,W+20,3,'#ffffff66',2);
  for(const [x,w] of [[50,54],[W-120,64]]){R(c,x,-H-42,w,22,night?'#5b4a66':'#cfc6cd',3);for(let i=0;i<4;i++)R(c,x+6+i*(w-10)/4,-H-37,6,12,'#00000025',1)}
  const sw=430+g.fac.sign*40, sx=W/2-sw/2; for(const x of [sx+50,sx+sw-56])R(c,x,-H-40,6,22,'#2a1633');
  R(c,sx,-H-98,sw,62,'#2a1633',14); R(c,sx+5,-H-93,sw-10,52,night?'#e8336d':'#ffc928',10);
  for(let i=0,n=Math.floor(sw/18);i<n&&g.fac.sign;i++)for(const y of [-H-95.5,-H-38.5])O(c,sx+14+i*(sw-28)/(n-1),y,2.4,'#fff3c0');
  T(c,g.name,W/2,-H-66,36,night?'#ffffff':'#2a1633',sw-40,700);
  if(sel!=null&&g.lots[sel]){const X=lotX(sel%LOTS),Y=-(Math.floor(sel/LOTS)+1)*FH;c.strokeStyle='#2a1633';c.lineWidth=9;c.beginPath();c.roundRect(X,Y,LW,102,4);c.stroke();c.strokeStyle='#ffc928';c.lineWidth=5;c.beginPath();c.roundRect(X,Y,LW,102,4);c.stroke()}
}
function hit(g,x,y){
  const f=Math.floor(-y/FH); if(f<0||f>=g.floors) return null;
  for(let i=0;i<LOTS;i++) if(x>=lotX(i)&&x<lotX(i)+LW) return f*LOTS+i;
  return null;
}

/* ---- Shoppers: decoration that follows the visitor count ---- */
const crowd=[]; const coins=[];
function newShopper(){ return {f:0,x:atrX+ATR/2+(Math.random()-.5)*70,st:'think',wait:Math.random()*2,ph:Math.random()*6,dir:1,left:2+Math.floor(Math.random()*3),sp:34+Math.random()*26,
  skin:pick(SKINS),hair:pick(HAIR),wear:pick(WEAR),leg:pick(['#3a4a7a','#2a1633','#7a5a4a','#555064']),bag:null,long:Math.random()<.5}; }
function moveCrowd(g,dt){
  const want=Math.round(clamp(g.visitors/14,8,26*g.floors)); while(crowd.length<want) crowd.push(newShopper());
  for(let i=crowd.length-1;i>=0;i--){
    const p=crowd[i], a=atrX+ATR/2; p.stop=false;
    if(p.f>=g.floors){crowd.splice(i,1);continue}
    if(p.st==='think'||p.st==='shop'){
      p.stop=true; p.wait-=dt; if(p.wait>0) continue;
      if(p.st==='shop'&&g.lots[p.lot]&&open(g.lots[p.lot])){ p.bag=g.lots[p.lot].t.color; coins.push({x:p.x,y:-p.f*FH-46,t:0}); p.left--; }
      const shops=g.lots.map((l,i)=>i).filter(i=>open(g.lots[i]));
      if(p.left<=0||!shops.length){ if(crowd.length>want||Math.random()<.6){ p.goal={f:0,x:Math.random()<.5?-40:W+40,exit:1}; } else {p.left=2;p.wait=1;p.st='think';continue} }
      else { p.lot=pick(shops); p.goal={f:Math.floor(p.lot/LOTS),x:lotX(p.lot%LOTS)+25+Math.random()*100}; }
      p.st='walk';
    }
    const go=x=>{const d=x-p.x;p.dir=d<0?-1:1;const m=p.sp*dt;if(Math.abs(d)<=m){p.x=x;return true}p.x+=p.dir*m;return false};
    if(p.st==='walk'){
      if(p.f===p.goal.f){ if(go(p.goal.x)){ if(p.goal.exit){crowd.splice(i,1)} else {p.st='shop';p.wait=1+Math.random()*2} } }
      else { const up=p.goal.f>p.f, low=up?p.f:p.f-1, d=low%2?-1:1; const s=up?a-58*d:a+50*d; if(go(s)){p.st='ride';p.from=p.f;p.to=p.f+(up?1:-1);p.k=0;p.xa=s;p.xb=up?a+50*d:a-58*d} }
    } else if(p.st==='ride'){ p.stop=true;p.k+=dt*.55;const k=Math.min(1,p.k);p.dir=p.xb<p.xa?-1:1;p.x=p.xa+(p.xb-p.xa)*k;p.lift=(p.to-p.from)*k;if(k===1){p.f=p.to;p.lift=0;p.st='walk'} }
  }
}
function live(c,g,v,t,night,still){
  for(const p of crowd) person(c,p.x,-(p.f+(p.lift||0))*FH-(p.x<0||p.x>W?-4:3),p,still?0:t,1.12);
  const n=1+g.fac.parking, cols=['#2278c9','#ffc928','#d6402b','#ffffff','#2f9e5b'];
  c.save();c.translate(0,32);for(let i=0;i<n;i++){const span=v.x1-v.x0+160,sp=46+i*9,x=still?v.x0+span*(i+.5)/n:((t*sp+i*span/n)%span);car(c,v.x0-80+(i%2?span-x:x)*(1),cols[i],i%2?-1:1)}c.restore();
  for(const k of coins){const a=clamp(1.4-k.t*1.4,0,1);c.globalAlpha=a;O(c,k.x,k.y-k.t*22,7,'#c98f00');O(c,k.x,k.y-k.t*22-.8,6,'#ffc928');T(c,'$',k.x,k.y-k.t*22-.3,9,'#6b4a00');c.globalAlpha=1}
  g.lots.forEach((l,i)=>{const q=l.t;if(!q)return;const bad=q.arrears>0||q.sat<30,due=q.end-g.day<=60;if(!bad&&!due)return;const X=lotX(i%LOTS)+LW-17,Y=-(Math.floor(i/LOTS)+1)*FH+46+(still?0:Math.sin(t*4+i)*2);O(c,X,Y,13,'#ffffff');P(c,'#ffffff',X-5,Y+10,X+5,Y+10,X,Y+19);O(c,X,Y,10.5,bad?'#d6402b':'#ffc928');T(c,bad?'!':'%',X,Y+.5,15,bad?'#fff':'#2a1633',20,700)});
}
