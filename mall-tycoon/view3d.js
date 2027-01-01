// 3D bird's-eye view of the mall. World: x to the right, z towards the street, y up, in the same units as art.js.
// Mall3D(canvas) returns null when WebGL or three.js is missing; ui.js then uses the flat drawing in art.js.
'use strict';
function Mall3D(canvas){
  if(!window.THREE||!THREE.OrbitControls) return null;
  let r; try{ r=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}) }catch{ return null }
  const {Color,Matrix4,Vector3}=THREE, V=(x,y,z)=>new Vector3(x,y,z), small=Math.min(screen.width,screen.height)<600, WH=36;
  r.outputEncoding=THREE.sRGBEncoding; r.toneMapping=THREE.ACESFilmicToneMapping; r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(30,1,20,9000); scene.fog=new THREE.Fog('#bfe3ea',2200,5200);
  const night={value:0}; let seed=7; const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;

  /* ---- Textures, painted in code ---- */
  const tex=(w,h,draw,rep=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=r.capabilities.getMaxAnisotropy();if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
  const specks=(c,w,h,n,a,m=2)=>{for(let i=0;i<n;i++){c.fillStyle=rand()<.5?`rgba(0,0,0,${a*rand()})`:`rgba(255,255,255,${a*rand()})`;const s=1+rand()*m;c.fillRect(rand()*w,rand()*h,s,s)}};
  const T3={
    wood:tex(512,512,(c,w,h)=>{for(let y=0;y<8;y++)for(let x=-1;x<3;x++){const v=205+rand()*45,X=x*256+(y%2)*128+(y%3)*40;c.fillStyle=`rgb(${v},${v*.97},${v*.92})`;c.fillRect(X,y*64,256,64);for(let i=0;i<9;i++){c.strokeStyle=`rgba(70,35,15,${.05+rand()*.1})`;c.lineWidth=1+rand()*2;c.beginPath();const Y=y*64+rand()*64;c.moveTo(X,Y);c.bezierCurveTo(X+80,Y+rand()*8-4,X+160,Y+rand()*8-4,X+256,Y);c.stroke()}c.fillStyle='rgba(50,25,10,.4)';c.fillRect(X,y*64,2.5,64);c.fillRect(X,y*64,256,2.5)}}),
    tile:tex(512,512,(c,w,h)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v=232+rand()*18,g=c.createLinearGradient(x*128,y*128,x*128+128,y*128+128);g.addColorStop(0,`rgb(${v+6},${v+6},${v+6})`);g.addColorStop(1,`rgb(${v-8},${v-8},${v-8})`);c.fillStyle=g;c.fillRect(x*128,y*128,128,128);c.fillStyle='rgba(60,50,60,.28)';c.fillRect(x*128,y*128,128,3);c.fillRect(x*128,y*128,3,128)}specks(c,w,h,900,.06)}),
    marble:tex(512,512,(c,w,h)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){const d=(x+y)%2,v=d?214:248;c.fillStyle=`rgb(${v},${v*.985},${v*.965})`;c.fillRect(x*128,y*128,128,128);for(let i=0;i<4;i++){c.strokeStyle=`rgba(110,95,110,${.05+rand()*.1})`;c.lineWidth=.8+rand()*1.6;c.beginPath();const a=x*128+rand()*128,b=y*128+rand()*128;c.moveTo(a,b);c.lineTo(Math.min(x*128+128,a+rand()*70),Math.min(y*128+128,b+rand()*60));c.stroke()}c.fillStyle='rgba(60,50,60,.14)';c.fillRect(x*128,y*128,128,2);c.fillRect(x*128,y*128,2,128)}}),
    rough:tex(512,512,(c,w,h)=>{c.fillStyle='#e6e6e6';c.fillRect(0,0,w,h);for(let i=0;i<50;i++){const x=rand()*w,y=rand()*h,R=30+rand()*80,g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,rand()<.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2)}specks(c,w,h,9000,.22)}),
    grass:tex(512,512,(c,w,h)=>{c.fillStyle='#dcdcdc';c.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=150+rand()*105;c.strokeStyle=`rgba(${v},${v},${v*.8},.5)`;c.lineWidth=1+rand();const x=rand()*w,y=rand()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*6-3,y-3-rand()*6);c.stroke()}}),
    glow:tex(128,128,(c)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)},false),
    ao:tex(256,192,(c,w,h)=>{for(const [x0,y0,x1,y1] of [[0,0,26,0],[w,0,w-26,0],[0,0,0,40],[0,h,0,h-14]]){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(40,15,35,.5)');g.addColorStop(1,'rgba(40,15,35,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}},false),
  };

  /* ---- Materials: one mesh per material in each group ---- */
  const sky=new THREE.Scene(); { const dome=new THREE.Mesh(new THREE.SphereGeometry(10,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=normalize(p).y;vec3 c=mix(vec3(.75,.72,.68),vec3(.35,.6,.95),smoothstep(-.1,.8,h));c+=vec3(3.,2.7,2.2)*smoothstep(.93,.99,dot(normalize(p),normalize(vec3(-.5,.7,.3))));gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}'})); sky.add(dome); }
  const pm=new THREE.PMREMGenerator(r), env=pm.fromScene(sky,.02).texture; pm.dispose();
  // Anything inside the mall is lit warmly by its own lamps after dark.
  const lamps=(m,k=.62)=>{m.onBeforeCompile=s=>{s.uniforms.uNight=night;s.fragmentShader='uniform float uNight;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.8,.56)*uNight*${k.toFixed(2)};`)};m.customProgramCacheKey=()=>'lamps'+k;return m};
  const std=o=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,...o}), fl=(map,o={})=>lamps(std({map,roughness:.6,...o}));
  const M={
    matte:lamps(std({})), gloss:lamps(std({roughness:.28,envMap:env,envMapIntensity:.55})), metal:lamps(std({roughness:.3,metalness:.75,envMap:env,envMapIntensity:1}),.3),
    glass:new THREE.MeshStandardMaterial({color:'#c6eef6',transparent:true,opacity:.24,roughness:.05,metalness:.2,envMap:env,depthWrite:false}),
    glow:new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),
    wood:fl(T3.wood,{roughness:.5,envMap:env,envMapIntensity:.25}), tile:fl(T3.tile,{roughness:.35,envMap:env,envMapIntensity:.3}), marble:fl(T3.marble,{roughness:.2,envMap:env,envMapIntensity:.4}), conc:fl(T3.rough,{roughness:.95}),
    out:std({}), car:std({roughness:.22,metalness:.25,envMap:env,envMapIntensity:.9}), ground:std({map:T3.rough,roughness:.95}), grass:std({map:T3.grass,roughness:1}),
    win:new THREE.MeshBasicMaterial({color:'#5d8ba0'}), lamp:new THREE.MeshBasicMaterial({color:'#ffffff'}),
    ao:new THREE.MeshBasicMaterial({map:T3.ao,transparent:true,depthWrite:false}),
    pool:new THREE.MeshBasicMaterial({map:T3.glow,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}),
  };
  const noCast=new Set(['glass','ao','pool','wood','tile','marble','conc','ground','grass','glow','lamp']), noRecv=new Set(['glass','ao','pool','glow','win','lamp']);

  /* ---- Batcher: collects shapes and merges them into one mesh per material ---- */
  const round=(()=>{const g=new THREE.BoxGeometry(1,1,1,4,4,4);return g})();
  const G={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,18),cone:new THREE.CylinderGeometry(0,1,1,18),sph:new THREE.SphereGeometry(1,16,12),half:new THREE.SphereGeometry(1,16,8,0,7,0,Math.PI/2),leaf:new THREE.IcosahedronGeometry(1,1),quad:new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    roof:new THREE.CylinderGeometry(.5,.5,1,3).rotateZ(Math.PI/2)};
  const colors={}, lin=h=>colors[h]||(colors[h]=new Color(h).convertSRGBToLinear());
  class Batch{
    constructor(){this.d={};this.at=new Matrix4()}
    push(mat,g,m,col){const d=this.d[mat]||(this.d[mat]={p:[],n:[],u:[],c:[],i:[]}),base=d.p.length/3,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,c=lin(col),v=V(),nm=new THREE.Matrix3(),full=new Matrix4().multiplyMatrices(this.at,m);nm.getNormalMatrix(full);
      const world=mat==='wood'||mat==='tile'||mat==='marble'||mat==='conc'||mat==='ground'||mat==='grass',k=mat==='grass'||mat==='ground'?1/160:1/76;
      for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(full);d.p.push(v.x,v.y,v.z);if(world)d.u.push(v.x*k,v.z*k);else d.u.push(U.getX(i),U.getY(i));v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();d.n.push(v.x,v.y,v.z);d.c.push(c.r,c.g,c.b)}
      if(g.index)for(let i=0;i<g.index.count;i++)d.i.push(base+g.index.getX(i));else for(let i=0;i<P.count;i++)d.i.push(base+i);}
    m(x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){return new Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(sx,sy,sz))}
    // box: corner x,z, bottom y. Others: centre x,z, bottom y.
    box(mat,x,y,z,w,h,d,c,ry=0,rx=0,rz=0){this.push(mat,G.box,this.m(x+w/2,y+h/2,z+d/2,w,h,d,rx,ry,rz),c)}
    soft(mat,x,y,z,w,h,d,c,rad=2,ry=0){ // box with rounded edges
      const g=round.clone(),p=g.attributes.position,n=g.attributes.normal,q=V(),b=V(w/2-rad,h/2-rad,d/2-rad),e=V();
      for(let i=0;i<p.count;i++){q.set(p.getX(i)*w,p.getY(i)*h,p.getZ(i)*d);const s=(v,l,f)=>Math.abs(v)>=l*.49999/.5*.5-1e-6?Math.sign(v)*f:Math.sign(v)*Math.min(Math.abs(v)*1.6,f-rad*.45);q.set(s(q.x,w,w/2),s(q.y,h,h/2),s(q.z,d,d/2));e.set(clamp(q.x,-b.x,b.x),clamp(q.y,-b.y,b.y),clamp(q.z,-b.z,b.z));const o=q.sub(e);if(o.lengthSq()<1e-6)o.set(n.getX(i),n.getY(i),n.getZ(i));o.normalize();p.setXYZ(i,e.x+o.x*rad,e.y+o.y*rad,e.z+o.z*rad);n.setXYZ(i,o.x,o.y,o.z)}
      this.push(mat,g,this.m(x+w/2,y+h/2,z+d/2,1,1,1,0,ry),c)}
    cyl(mat,x,y,z,rad,h,c,rx=0,rz=0){this.push(mat,G.cyl,this.m(x,y+h/2,z,rad,h,rad,rx,0,rz),c)}
    cone(mat,x,y,z,rad,h,c){this.push(mat,G.cone,this.m(x,y+h/2,z,rad,h,rad),c)}
    sph(mat,x,y,z,rad,c,sy=1){this.push(mat,G.sph,this.m(x,y,z,rad,rad*sy,rad),c)}
    half(mat,x,y,z,rad,c,sy=1){this.push(mat,G.half,this.m(x,y,z,rad,rad*sy,rad),c)}
    quad(mat,x,y,z,w,d,c='#ffffff'){this.push(mat,G.quad,this.m(x+w/2,y,z+d/2,w,1,d),c)}
    build(){const g=new THREE.Group();for(const k in this.d){const d=this.d[k],b=new THREE.BufferGeometry(),f=(n,a,s)=>b.setAttribute(n,new THREE.Float32BufferAttribute(a,s));f('position',d.p,3);f('normal',d.n,3);f('uv',d.u,2);f('color',d.c,3);b.setIndex(d.i);const m=new THREE.Mesh(b,M[k]);m.castShadow=!noCast.has(k);m.receiveShadow=!noRecv.has(k);if(k==='ao')m.renderOrder=1;if(k==='pool')m.renderOrder=3;if(k==='glass')m.renderOrder=2;g.add(m)}return g}
  }
  const drop=g=>{g.parent?.remove(g);g.traverse(o=>{if(o.geometry&&!o.userData.keep)o.geometry.dispose();if(o.userData.own){o.material.map?.dispose();o.material.dispose()}})};

  function label(w,h,draw,lit=.9){ const t=tex(Math.round(w*5),Math.round(h*5),(c,a,b)=>{c.scale(5,5);draw(c,w,h)},false), m=new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#ffffff',emissiveIntensity:.12,roughness:.5,transparent:true});m.userData.lit=lit; const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.userData.own=true;return q }

  /* ---- Shop interiors. Room is 150 x 112; the strip z > 78 stays clear for shoppers ---- */
  const GOODS=['#d6402b','#ffc928','#6bab3a','#f08a24','#8a4bb0','#2278c9'];
  const chair=(b,x,z,c)=>{b.cyl('metal',x,0,z,.9,7,'#8a8496');b.cyl('gloss',x,7,z,4.3,2,c)};
  const ROOM={
    fashion(b,k){ const cl=[k,'#ffc928','#2b6f8f','#ffffff','#d6402b',mix(k,'#ffffff',.5)];
      b.cyl('matte',75,.3,60,27,.8,mix(k,'#ffffff',.5)); b.cyl('matte',75,.9,60,23,.5,mix(k,'#ffffff',.72));
      b.box('metal',12,26,23,84,1.2,1.2,'#d9d4de'); for(const x of [12,53,95])b.box('metal',x,0,23,1.2,26,1.2,'#d9d4de'); for(let i=0;i<20;i++)b.soft('matte',14+i*4,8+(i%3)*2,18,2.4,17-(i%3)*2,11,cl[(i*5+(i>>2))%6],1);
      for(const X of [26,124]){b.cyl('metal',X,0,58,1,25,'#d9d4de');b.cyl('metal',X,0,58,7,1,'#d9d4de');b.cyl('metal',X,21,58,10,1,'#d9d4de');for(let i=0;i<14;i++){const a=i*Math.PI/7;b.push('matte',round,b.m(X+Math.cos(a)*10,13,58+Math.sin(a)*10,8,15,2,0,-a),cl[i%6])}}
      for(const [X,Z,c] of [[63,58,k],[87,62,'#ffc928']]){b.cyl('gloss',X,1,Z,7,3,'#ffffff');b.cyl('metal',X,4,Z,.8,8,'#b9b4c4');b.cone('matte',X,10,Z,6.5,13,c);b.soft('matte',X-4,19,Z-2.4,8,8,4.8,c,2);b.sph('gloss',X,30.5,Z,2.9,'#f3e3d6',1.2)}
      b.soft('gloss',106,0,24,34,14,13,'#fff1f6',2);b.box('matte',106,14,24,34,1,13,k);b.box('gloss',116,15,28,9,6,4,'#22202c');b.box('glow',117,16,32,7,4,.3,'#8fe3ee'); },
    food(b,k){ b.box('metal',8,0,20,92,13,13,'#dfe3e8');for(let i=0;i<3;i++){b.cyl('out',20+i*13,13,27,4.6,.8,'#22202c');b.cyl('glow',20+i*13,13.5,27,3.2,.5,i===1?'#ff8a3a':'#ff5a2a')}b.cyl('metal',33,14,27,4.4,5,'#b9b4c4');b.box('matte',57,13,22,14,2,9,'#c98a52');for(let i=0;i<4;i++)b.sph('matte',60+i*3,16,26,2,GOODS[i%3]);b.soft('metal',76,13,20,18,13,11,'#c3c9d1',2);b.box('glow',78,16,31.1,10,7,.4,'#ffb45e');
      b.box('matte',12,30,19,60,11,1.5,'#2f2430');for(let i=0;i<3;i++){b.box('glow',16+i*19,37,20.6,13,1.3,.2,'#ffc928');b.box('glow',16+i*19,34,20.6,10,1,.2,'#ffffff');b.box('glow',16+i*19,32,20.6,11,1,.2,'#ffffff')}
      b.soft('gloss',10,0,47,66,14,13,mix(k,'#3a1c10',.15),2);b.box('wood',8,14,46,70,1.8,15,'#e8c79a');b.box('glass',40,15.8,48,32,8,10,'#ffffff');for(let i=0;i<5;i++)b.half('gloss',45+i*5.6,16,53,2.4,['#e0a050','#c9674a','#f3c9a5'][i%3]);b.box('gloss',14,15.8,50,9,7,5,'#22202c');for(const x of [28,34])b.cyl('gloss',x,15.8,53,1.8,5,'#ffffff');
      for(const [x,z] of [[118,38],[98,72],[132,72]]){b.cyl('metal',x,0,z,1.2,11,'#6a657a');b.cyl('wood',x,11,z,9.5,1.4,'#f4dcb8');for(const [dx,dz] of [[-13,0],[13,0],[0,-13],[0,13]])chair(b,x+dx,z+dz,k);b.cyl('gloss',x-3,12.4,z-2,3.4,.6,'#ffffff');b.half('matte',x-3,13,z-2,2.2,'#e0a050');b.cyl('gloss',x+4,12.4,z+3,1.4,4,'#d6402b')} },
    electronics(b,k){ for(const [x,w,a,c2] of [[10,42,'#37c5e0','#ff8ab4'],[57,36,'#ff6a9e','#ffe27a'],[98,42,'#ffc23a','#58e0c0']]){b.box('gloss',x,13,18,w,23,2.4,'#15131c');b.box('glow',x+1.5,14.5,20.5,w-3,20,.3,a);b.cyl('glow',x+w*.68,14+10-.3,20.9,6,.3,c2,Math.PI/2);b.box('glow',x+4,18,20.9,w*.35,1.6,.2,'#ffffff');b.box('glow',x+4,22,20.9,w*.28,1.6,.2,'#ffffff')}
      b.box('matte',8,0,18,134,7,10,'#3b3646');
      for(const X of [12,82]){b.soft('gloss',X,11,50,56,3,24,'#ffffff',1.2);for(const [a,c] of [[3,53],[50,53],[3,69],[50,69]])b.box('metal',X+a,0,c,2.5,11,2.5,'#d9d4de');b.box('glow',X+3,10.4,73.6,50,.7,.6,k);for(let i=0;i<5;i++){b.box('gloss',X+5+i*10,14,54,5,4,1,'#22202c',0,-.5);b.box('glow',X+5.5+i*10,14.3,54.9,4,3.3,.3,['#8fe3ee','#ffd75e','#ff8ab4'][i%3],0,-.5)}for(let i=0;i<2;i++){const x=X+9+i*24;b.box('metal',x,14,64,13,.8,8,'#c3c9d1');b.box('gloss',x,14.6,63,13,8.5,.7,'#22202c',0,-.25);b.box('glow',x+.8,15.4,63.9,11.4,7,.2,i?'#58e0c0':'#7fb4ff',0,-.25)}} },
    beauty(b,k){ for(let i=0;i<3;i++){const X=24+i*31;b.box('matte',X-12,0,18,24,13,8,mix(k,'#ffffff',.45));b.soft('gloss',X-10,15,18,20,21,1.6,'#ffffff',.7);b.box('metal',X-8,17,19.7,16,17,.3,'#eafcff');for(let j=0;j<5;j++)for(const s of [-1,1])b.sph('glow',X+s*9.2,17+j*4.2,20.3,.95,'#fff0b8');for(const [d,c] of [[-7,'#ffc928'],[-3,'#7cc7c9'],[3,'#d6402b'],[7,'#b184d6']])b.cyl('gloss',X+d,13,23,1.2,4,c);
        b.cyl('metal',X,0,48,5.5,1,'#d9d4de');b.cyl('metal',X,1,48,1.4,8,'#d9d4de');b.soft('gloss',X-7,9,42,14,4,13,k,1.8);b.soft('gloss',X-7,12,53,14,14,3.6,k,1.5);b.soft('gloss',X-9,13,43,2.6,5,11,'#3b3646',1);b.soft('gloss',X+6.4,13,43,2.6,5,11,'#3b3646',1)}
      b.soft('gloss',112,0,22,28,30,9,'#ffffff',1.5);for(let a=0;a<3;a++){b.box('glow',114,8.6+a*8,31.2,24,.5,.5,'#fff0d0');for(let i=0;i<6;i++)b.cyl('gloss',116+i*4,2.5+a*8,32.6,1.3,5,[k,'#ffc928','#7cc7c9','#b184d6'][(a+i)%4])}b.soft('gloss',112,0,56,28,12,14,mix(k,'#ffffff',.3),2);b.box('gloss',121,12,60,8,6,3,'#22202c');for(let i=0;i<3;i++)b.cone('gloss',115+i*3.4,12,66,1.4,5,GOODS[i]);b.cyl('gloss',94,0,70,4,7,'#ffffff');b.sph('matte',94,11,70,6,'#2f9e5b') },
    grocery(b,k){ b.soft('metal',8,0,18,134,30,11,'#e9edf1',1.2);for(let i=0;i<6;i++){b.box('glow',11+i*22,4,29.1,19,23,.3,'#d9f6ff');for(let s=0;s<3;s++)for(let j=0;j<5;j++)b.cyl('gloss',13+i*22+j*3.8,4.5+s*7.5,30.2,1.4,5,GOODS[(i*2+s+(j>>1))%6])}
      for(let a=0;a<4;a++){const X=12+a*21;b.box('matte',X+6,0,40,1,22,36,'#8d6a4a');for(let s=0;s<3;s++){b.box('matte',X,3+s*7,40,13,1,36,'#f3eee6');for(let i=0;i<7;i++)for(const q of [.6,7.6])b.box('gloss',X+q,4+s*7,41+i*5,4.8,3.6+(i+s)%3*.8,4,GOODS[(i*2+a+s+(q>1?3:0))%6])}}
      for(const Z of [40,60]){b.soft('gloss',102,0,Z,38,11,12,'#ffffff',1.5);b.box('matte',103,11,Z+2,24,.8,8,'#3b3646');b.box('gloss',130,11,Z+3,6,8,6,'#22202c');b.box('glow',129.6,13,Z+4,.3,5,4,'#8fe3ee');b.sph('gloss',108,13.6,Z+6,2,'#d6402b');b.box('gloss',113,11.8,Z+4,4,5,4,'#ffc928');b.cyl('metal',138,11,Z+2,.5,14,'#b9b4c4');b.box('glow',135.5,24,Z+1,5,4,2,k)}
      for(const [x,c] of [[14,'#f08a24'],[34,'#6bab3a'],[54,'#d6402b']]){b.box('wood',x,0,79,15,7,9,'#c98a52');for(let i=0;i<8;i++)b.sph('gloss',x+2.5+(i%4)*3.4,8,82+(i>>2)*3.6,2,c)} },
    fun(b,k){ const S=['#58e0c0','#ff7ab0','#ffc928','#8fe3ee','#b98cff'];b.box('glow',6,33,18,138,1.2,1,k);
      for(let i=0;i<5;i++){const X=10+i*18,c=[k,'#2278c9','#d6402b','#2f9e5b','#8a4bb0'][i];b.soft('gloss',X,0,20,14,15,16,c,1.5);b.soft('gloss',X,14,20,14,20,8,c,1.5);b.box('glow',X+2,19,28.2,10,9,.4,S[i]);b.box('glow',X+1.5,30,28.2,11,3,.4,'#fff3c0');b.box('gloss',X+1,15,28,12,1,7,'#181428');b.cyl('metal',X+4,16,31,.5,3,'#d9d4de');b.sph('gloss',X+4,19,31,1.3,'#d6402b');b.cyl('glow',X+9,16,31,1.1,.8,'#ffc928');chair(b,X+7,46,'#3b3646')}
      b.soft('gloss',16,8,58,62,5,28,'#ffffff',2);b.box('glow',19,13,61,56,.3,22,'#c9f4fa');b.box('glow',46.3,13.3,61,1.2,.2,22,'#d6402b');for(const [x,z] of [[19,62],[71,62],[19,81],[71,81]])b.box('metal',x,0,z,4,8,3,'#8a8496');b.cyl('gloss',28,13.3,70,3,1.6,'#2278c9');b.cyl('gloss',64,13.3,75,3,1.6,'#d6402b');b.cyl('gloss',54,13.3,67,1.7,.6,'#22202c');
      b.soft('gloss',104,0,26,36,13,34,'#8a4bb0',2);b.box('glass',105,13,27,34,20,32,'#fff');b.soft('gloss',104,33,26,36,3,34,'#ffc928',1.2);for(let i=0;i<14;i++)b.sph('matte',109+(i*7)%27,15.5+(i>8?3.5:0),31+(i*11)%24,3.3,GOODS[i%6]);b.cyl('metal',122,24,42,.5,9,'#d9d4de');b.cone('metal',122,20,42,3,5,'#d9d4de');b.box('glow',106,4,60.1,32,1.5,.4,'#ff7ab0');for(const[x,c] of [[104,'#ffc928'],[128,k]])b.soft('matte',x,0,68,13,7,12,c,3.3) },
    books(b,k){ const shelf=(x,z,w,rows,h)=>{b.box('wood',x,0,z,w,h,1.2,'#8d5f3e');for(const e of [x,x+w-1.4])b.box('wood',e,0,z,1.4,h,9,'#a5714b');for(let s=0;s<=rows;s++)b.box('wood',x,s*(h-1)/rows,z,w,1.2,9,'#a5714b');for(let s=0;s<rows;s++){let p=x+2,i=0;while(p<x+w-4){const t=2+rand()*1.6,hh=(h/rows)*(.55+rand()*.25);b.box('matte',p,s*(h-1)/rows+1.2,z+1.8,t,hh,6.2,[k,'#ffc928','#0f8b8d','#e9dccb','#d6402b','#2278c9','#5b4bc4'][Math.floor(rand()*7)]);p+=t+.25;i++}}};
      shelf(8,18,134,4,35);shelf(10,42,62,2,18);shelf(10,62,62,2,18);
      b.cyl('matte',112,.2,62,25,.7,mix(k,'#ffffff',.45));b.cyl('matte',112,.8,62,20,.5,mix(k,'#ffffff',.7));for(const [x,s] of [[88,1],[121,-1]]){const c=s>0?'#d6402b':'#0f8b8d';b.soft('matte',x,2,53,15,8,17,c,2.5);b.soft('matte',s>0?x-1:x+11,4,53,5,17,17,c,2.2);b.soft('matte',x,5,51,15,9,4,c,1.8);b.soft('matte',x,5,68,15,9,4,c,1.8)}
      b.cyl('metal',112,0,62,1,9,'#6a657a');b.cyl('wood',112,9,62,6.5,1.2,'#e8c79a');b.box('gloss',109,10.2,60,6,1.4,4.5,k,.4);b.cyl('metal',134,0,40,.6,27,'#3b3646');b.cone('glow',134,24,40,6,7,'#ffe2a0');b.cyl('metal',134,0,40,4,1,'#3b3646') },
    fitness(b,k){ b.box('metal',8,4,18,134,29,1,'#dff2f7');for(let i=0;i<3;i++){const X=13+i*23;b.soft('gloss',X,1,28,16,4,38,'#2b2833',1.5);b.box('matte',X+3,5,32,10,.5,32,'#55505f');for(const s of [1,13.4])b.box('metal',X+s,4,31,1.6,17,1.6,'#c3c9d1');b.soft('gloss',X,19,29,16,8,3,'#22202c',1);b.box('glow',X+2,20.5,32.1,12,5,.3,i%2?'#58e0c0':'#8fe3ee');for(const s of [0,14])b.box('metal',X+s,16,31,1.8,1.8,14,'#c3c9d1')}
      for(const [X,c] of [[81,k],[99,'#ffc928']])b.soft('matte',X,.3,46,14,1.6,32,c,.7);b.sph('gloss',88,8,72,7,'#2278c9');
      for(let s=0;s<2;s++){b.box('metal',82,5+s*9,22,56,1.5,9,'#8a8496');for(let i=0;i<5;i++){const x=85+i*11;b.box('metal',x,8+s*9,26,7,1,1,'#d9d4de');for(const e of [-1,6])b.cyl('gloss',x+e+1,8.5+s*9-2,26.5,2.6,2.6,i%2?'#22202c':k,0,Math.PI/2)}}for(const x of [82,136])b.box('metal',x,0,22,2,17,9,'#6a657a');
      b.soft('gloss',125,7,48,11,3.4,30,mix(k,'#000000',.25),1.4);b.box('metal',129,0,52,3,7,22,'#6a657a');for(const x of [121,138])b.box('metal',x,0,52,2,22,2,'#8a8496');b.box('metal',112,21,52,37,1,1,'#e9edf1');for(const x of [114,118,142,146])b.cyl('gloss',x,14.5,52.5,x%4?5.5:7,2.4,'#22202c',0,Math.PI/2) },
  };
  const WALLC={fashion:'#fbe4ea',food:'#f6d9a8',electronics:'#d5dfec',beauty:'#fbd7e4',grocery:'#d8ecd0',fun:'#8f7cc4',books:'#e9cfa8',fitness:'#cfdde4'};
  // o: {cat,color,name,tier,fit,lot,fitting}. Built in local space 0..150, 0..112.
  function buildShop(o){
    const b=new Batch(), k=o.color||'#b9a9b3', wc=o.cat&&!o.fitting?WALLC[o.cat]:'#e9e2e7', floor=o.fitting||!o.cat&&!o.fit?'conc':!o.cat||['books','fashion','food'].includes(o.cat)?'wood':'tile';
    b.quad(floor,0,.2,0,LW,SH,o.fitting||!o.cat&&!o.fit?'#b9aeb5':o.cat?FLOORS[o.cat]:'#dcb88c');
    b.quad('ao',3,.32,3,LW-6,SH-3);
    b.box('matte',0,0,0,LW,WH,4,wc);b.box('matte',0,WH,-1,LW,1.6,6,'#ffffff');
    for(const x of [-2.5,LW-2.5]){b.box('matte',x,0,0,5,WH,SH,wc);b.box('matte',x-.6,WH,0,6.2,1.6,SH+1,'#ffffff')}
    b.box('matte',4,0,4,LW-8,2.5,1,'#ffffff');
    const g0=()=>{const g=b.build();return g}; let g;
    if(o.fitting){
      for(const x of [30,110]){b.box('metal',x,0,36,1.5,26,1.5,'#f08a24');b.box('metal',x+24,0,36,1.5,26,1.5,'#f08a24');b.box('metal',x,0,56,1.5,26,1.5,'#f08a24');b.box('metal',x+24,0,56,1.5,26,1.5,'#f08a24');b.box('wood',x-2,26,35,30,1.6,24,'#e0b070')}
      for(let i=0;i<5;i++)b.box('wood',58,i*2,66,40,1.8,9,i%2?'#d9a866':'#c9924c',(i%2)*.05);for(const[x,c] of [[18,k],[28,'#ffffff'],[23,'#ffc928']])b.cyl('metal',x,0,x===23?88:78,4,7,c);
      b.box('matte',66,0,50,26,9,14,'#b4623f');b.box('matte',68,9,51,20,6,11,'#c4714b');for(const x of [104,136])b.cone('gloss',x,0,92,4,11,'#f08a24');
      g=g0();const s=label(120,44,c=>{R(c,0,0,120,44,k,6);R(c,3,3,114,38,'#ffffff',4);T(c,o.name,60,16,16,mix(k,'#000000',.25),106);T(c,'Opening soon',60,32,12,'#4a3a44')});s.position.set(75,46,12);s.rotation.x=-.85;g.add(s);
    } else if(!o.cat){
      if(o.fit>1){for(const x of [20,62,104])b.box('glow',x,33,4.2,26,1,.8,'#fff0c8');b.box('wood',5,0,4.2,140,15,1,'#a5714b')}
      if(!o.fit){b.cyl('matte',24,0,30,5,8,'#8a8496');for(let i=0;i<3;i++)b.box('wood',110,i*2,24,30,1.8,7,'#c9924c',i*.12)}
      for(const x of [38,110])b.box('metal',x,0,60,2,20,2,'#2a1633');
      g=g0();const s=label(92,44,c=>{R(c,0,0,92,44,'#ffc928',7);R(c,3.5,3.5,85,37,'#2a1633',4.5);T(c,'For lease',46,16,17.5,'#ffc928');T(c,o.lot||'',46,32,13,'#ffffff')});s.position.set(75,24,62);s.rotation.x=-.95;s.castShadow=true;g.add(s);
    } else {
      seed=1+[...o.name].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)%99991; if(seed<1)seed+=99991; ROOM[o.cat](b,k);
      if(o.fit) for(const x of [7,143]){b.cyl('gloss',x,0,98,4.4,7,'#ffffff');for(let i=0;i<5;i++)b.push('matte',G.leaf,b.m(x+Math.cos(i*1.3)*3,12+i*1.6,98+Math.sin(i*1.3)*3,4,5,4),i%2?'#2f9e5b':'#4fb56a')}
      // Glass front with a door gap, striped awning
      for(const x of [3,97]){b.box('glass',x,0,109,50,28,1,'#ffffff');for(const q of [0,24.5,49])b.box('metal',x+q,0,108.6,1.2,28,1.8,'#f3eef2');b.box('metal',x,27,108.6,50,1.6,1.8,'#f3eef2');for(let j=0;j<5;j++){b.box('matte',x+j*10,24.6,108,10,1,13,j%2?'#ffffff':k,0,.42);b.box('matte',x+j*10,18.8,119.6,10,3.6,.8,j%2?'#ffffff':k)}}
      b.soft('matte',60,.3,98,30,1,10,mix(k,'#22101c',.45),.4);
      for(const [x,z] of [[38,45],[112,45],[75,90]])b.quad('pool',x-45,1.2,z-45,90,90,'#7a4a1c');
      g=g0();const s=label(138,26,c=>{const q=c.createLinearGradient(0,0,0,26);q.addColorStop(0,mix(k,'#ffffff',.12));q.addColorStop(1,mix(k,'#1c0a18',.3));c.fillStyle=q;c.beginPath();c.roundRect(0,0,138,26,6);c.fill();c.strokeStyle='#ffffffb0';c.lineWidth=1.4;c.beginPath();c.roundRect(1.8,1.8,134.4,22.4,4.6);c.stroke();T(c,o.name,69,14,17,'#ffffff',o.tier>1?96:126);
        if(o.tier>1)for(const e of [-1,1]){const X=69+e*58,a=[];for(let i=0;i<10;i++){const q=i%2?3:7,t=-Math.PI/2+i*Math.PI/5;a.push(X+Math.cos(t)*q,13+Math.sin(t)*q)}P(c,o.tier>2?'#ffc928':'#ffffff',...a)}},1.1);
      s.position.set(75,WH+9,5);s.rotation.x=-.9;s.castShadow=true;g.add(s);
    }
    return g;
  }

  /* ---- Cars, trees, houses ---- */
  function addCar(b,x,z,c,a){ const s=b.at;b.at=new Matrix4().makeRotationY(-a).setPosition(x,0,z);
    b.soft('car',-28,4,-13,56,9,26,c,4);b.soft('car',-17,11,-11,31,10,22,mix(c,'#ffffff',.08),4);b.soft('car',-15.5,12.2,-11.5,28,6.6,23,'#1d2c38',3);b.box('car',13,11,-9,2.4,8,18,'#1d2c38',0,0,.75);b.box('car',-18.6,11,-9,2.4,8,18,'#1d2c38',0,0,-.6);
    for(const X of [-17,17])for(const Z of [-13.3,13.3]){b.cyl('out',X,2,Z,5.4,4,'#1a1820',Math.PI/2);b.cyl('metal',X,1.9,Z+Math.sign(Z)*.4,3,4,'#c3c9d1',Math.PI/2)}
    for(const Z of [-11,6]){b.box('lamp',27.4,7.5,Z,1,3,5,'#fff');b.box('glow',-28.4,7.5,Z,1,3,5,'#d6241f')} b.at=s; }
  function addTree(b,x,z,s){ b.cyl('out',x,0,z,3.2*s,26*s,'#7a5236');for(let i=0;i<7;i++){const a=i*2.4,q=i?12*s:0;b.push('out',G.leaf,b.m(x+Math.cos(a)*q,(31+(i%3)*8)*s,z+Math.sin(a)*q,(13+(i%2)*3)*s,(12+(i%3)*2)*s,(13+(i%2)*3)*s,i,i*2),['#2f8f4e','#3ea75c','#57bd6a','#27804a'][i%4])} }
  function addHouse(b,x,z,w,d,h,c,rc){ b.box('out',x,0,z,w,h,d,c);for(let f=0;f<Math.floor(h/26);f++)for(let i=0;i<Math.floor(w/24);i++){b.box('win',x+9+i*24,10+f*26,z+d,11,12,.6,'#fff');b.box('win',x+9+i*24,10+f*26,z-.6,11,12,.6,'#fff')}
    if(h<60){b.push('out',G.roof,b.m(x+w/2,h+w*.0+d*.16,z+d/2,w+10,d*.68,d*1.24),rc);b.box('out',x+w*.7,h+d*.2,z+d*.3,9,24,9,'#b4623f')}
    else{b.box('out',x-2,h,z-2,w+4,4,d+4,'#d9d2da');b.box('ground',x+3,h+4,z+3,w-6,.5,d-6,rc);b.box('metal',x+w*.2,h+4,z+d*.25,18,10,14,'#b9b4c4');b.cyl('out',x+w*.7,h+4,z+d*.6,9,13,'#8d5f3e')} }

  /* ---- Base: land, streets, mall shell. Rebuilt only when its signature changes ---- */
  const top3=new THREE.Group(); scene.add(top3);
  const sy=FRONT-62, town=(()=>{ seed=11;const b=new Batch();
    b.quad('grass',-4000,-1.2,-4500,9100,9000,'#6fbf5f');
    b.quad('ground',-4000,-.6,sy-9,9100,76,'#d8cdd4');b.box('ground',-4000,-1,sy-9,9100,1.4,5,'#efe8ec');b.box('ground',-4000,-1,sy+62,9100,1.4,5,'#efe8ec');b.quad('ground',-4000,-.3,sy,9100,58,'#77727f');for(let x=-2400;x<3600;x+=60)b.quad('out',x,-.15,sy+27.5,32,3,'#f3eff5');
    b.quad('ground',-4000,-.5,8,9100,24,'#d8cdd4');for(const X of [-330,W+272]){b.quad('ground',X,-.25,-4000,58,8000,'#77727f');for(let z=-2400;z<2400;z+=60)if(Math.abs(z-sy)>80)b.quad('out',X+27.5,-.1,z,3,32,'#f3eff5')}
    const HC=['#f3dfc8','#e9c6b4','#dfe6ee','#f6ecd8','#cfdccb','#f1d3d9'],RC=['#b4573f','#8f4a5a','#4f6d84','#a3633f','#6a5b76'];
    for(let i=0;i<13;i++)for(let j=0;j<3;j++){const x=-760+i*205,z=sy+110+j*210;if(x<-210&&x>-350||x>W+170&&x<W+300||x+110>W+272&&x<W+330)continue;const w=90+rand()*30,tall=rand()<.3;addHouse(b,x,z,w,78,tall?66+rand()*70:34,pick2(HC),pick2(RC));addTree(b,x+w+28,z+60,.9+rand()*.5)}
    for(const side of [-1,1])for(let i=0;i<9;i++)for(let j=0;j<3;j++){const x=side<0?-500-j*200:W+390+j*200,z=-130-i*185;const tall=rand()<.45;addHouse(b,x,z,90+rand()*25,80,tall?66+rand()*90:34,pick2(HC),pick2(RC));addTree(b,x-30,z+50,.9+rand()*.5)}
    for(let i=0;i<46;i++){const x=-240+rand()*(W+480);addTree(b,x,-1180-rand()*600,1+rand()*.7)}
    for(let i=0;i<34;i++){const s=i%2?-1:1;addTree(b,s<0?-60-rand()*150:W+60+rand()*150,30-i*31-rand()*14,.85+rand()*.5)}
    for(let i=0;i<120;i++){const s=i%2?-1:1,x=s<0?-30-rand()*200:W+30+rand()*200,z=-rand()*1050;b.sph('out',x,2,z,2.2,['#ffffff','#ffc928','#ff8ab4'][i%3]);}
    for(let x=-900;x<W+900;x+=190)for(const Z of [sy-12,sy+70]){b.cyl('out',x,0,Z,1.5,54,'#3b3646');const d=Z<sy?1:-1;b.box('out',x-1,53,d>0?Z:Z-14,2,2,14,'#3b3646');b.box('lamp',x-2.5,51.5,Z+d*12-4,5,1.6,8,'#fff');b.quad('pool',x-60,.5,Z+d*16-60,120,120,'#ffb85e')}
    return b.build(); })(); scene.add(town);
  function pick2(a){return a[Math.floor(rand()*a.length)]}
  let crane=null, drops=[];
  function buildBase(g){
    seed=5; crane=null; drops=[]; const b=new Batch(), H=g.floors*RH;
    // Car park
    const cap=PARK_CAP[g.fac.parking], n=g.fac.parking+1, used=parkUse(g);
    b.quad('ground',MID-46,-.1,30,92,sy-28,'#77727f'); for(let i=0;i<5;i++)b.quad('out',MID-40+i*17,.1,46,10,16,'#f3eff5');
    lotBlocks.forEach(([bx,by],q)=>{const left=bx<MID,w=BAY*BAYS;
      if(q<n){b.quad('ground',left?bx-8:MID,-.05,by-6,left?MID-bx+8:bx+w+8-MID,84,'#77727f');for(let i=0;i<=BAYS;i++)b.quad('out',bx+i*BAY-1,.1,by,2,58,'#f3eff5');b.quad('out',bx,.1,by-1,w,2,'#f3eff5');
        for(let i=0;i<BAYS;i++)if(((i*7+q*5)%BAYS)/BAYS<used-.06)addCar(b,bx+(i+.5)*BAY,by+30,CARS[(i*3+q*2)%CARS.length],-Math.PI/2);
        for(const x of [bx+w*.25,bx+w*.75]){b.cyl('out',x,0,by-8,1.5,48,'#3b3646');b.box('lamp',x-4,48,by-10,8,1.6,8,'#fff');b.quad('pool',x-75,.6,by-60,150,150,'#ffb85e')}}
      else for(let i=0;i<5;i++)addTree(b,bx+45+i*92,by+14+(i%2)*10,.85+(i%3)*.12)});
    for(const s of [-1,1])for(let i=0;i<9;i++){const x=MID+s*(250+i*33);b.soft('out',x-15,0,33,30,9,8,i%2?'#2f8f4e':'#3ea75c',3)}
    // Building plot for the next wing
    if(g.floors<MAX_FLOORS){const z=-H-PLOT-4,h=PLOT-12;b.box('ground',WALL,-1,z,W-WALL*2,1.8,h,'#c99a63');for(let i=0;i<40;i++)b.half('ground',WALL+20+rand()*(W-70),.5,z+8+rand()*(h-16),3+rand()*5,'#b5854f',.45);
      for(let x=WALL+6;x<W-WALL-14;x+=34)for(const e of [z+2,z+h-5]){b.box('matte',x,7,e,26,5,1.4,((x-WALL-6)/34)%2?'#ffffff':'#f08a24');for(const q of [2,22])b.box('metal',x+q,0,e,1.6,9,1.4,'#8a8496')}
      const s=b.at;b.at=new Matrix4().makeRotationY(.35).setPosition(190,0,z+52);for(const Z of [-20,10])b.soft('out',-32,0,Z,60,10,10,'#2b2833',4);b.soft('car',-22,10,-15,44,13,30,'#ffc928',3);b.soft('car',-4,22,-13,19,17,16,'#ffc928',2);b.box('car',-2,26,-13.5,16,10,17,'#1d2c38');b.box('car',16,20,3,40,6,6,'#f0b400',0,0,.5);b.box('car',46,16,3.5,6,26,5,'#f0b400',0,0,-.35);b.soft('metal',46,5,-4,13,11,20,'#6a657a',2);b.at=s;
      for(const [x,c] of [[930,'#c9924c'],[975,'#b98646']])for(let i=0;i<9;i++)b.box('wood',x+(i%3)*12,Math.floor(i/3)*5,z+24,10,4.5,62,c);for(let i=0;i<6;i++)b.cyl('matte',300+(i%3)*14,Math.floor(i/3)*12,z+30,6.5,12,'#9a8c94');for(let i=0;i<4;i++)b.cone('gloss',395+i*120,0,z+h-16,4.5,12,'#f0642a');
      b.box('metal',866,0,z+46,9,112,9,'#ffc928');for(let i=0;i<7;i++)b.box('out',865.4,8+i*15,z+45.4,10.2,2,10.2,'#c98f00');b.box('ground',855,0,z+35,31,5,31,'#9a8c94'); }
    // Mall shell
    b.box('ground',-8,-1.45,-H-16,W+16,1.3,H+26,'#e9e2e7'); b.quad('marble',WALL-4,.1,-H,W-WALL*2+8,H,'#f7ead9'); b.quad('marble',hallX,.16,-H,ATR,H,'#fff3d6');
    const shell=(x,z,w,d)=>{b.box('matte',x,0,z,w,WH+4,d,'#f7f0f4');b.box('gloss',x-1,WH+4,z-1,w+2,3.4,d+2,'#e8336d');b.box('matte',x-.5,0,z-.5,w+1,6,d+1,'#b9a3b0')};
    shell(-2,-H-10,W+4,9);shell(-2,-H-2,9,H+8);shell(W-7,-H-2,9,H+8);for(const [x,w] of [[-2,MID-54],[MID+52,MID-50]]){b.box('matte',x,0,-3,w,7,8,'#f7f0f4');b.box('gloss',x-1,7,-4,w+2,2,10,'#e8336d');b.box('glass',x,9,0,w,20,1.2,'#fff');b.box('metal',x,28,-.5,w,1.6,2.4,'#f3eef2');for(let q=0;q<=w;q+=46)b.box('metal',x+Math.min(q,w-2),7,-.5,2,22,2.4,'#f3eef2')}
    for(let f=0;f<g.floors;f++){const y=lotY(f);
      for(const X of [hallX-26,hallX+ATR+26]){b.cyl('gloss',X,0,y+SH+36,6.5,10,'#c9674a');for(let i=0;i<6;i++)b.push('matte',G.leaf,b.m(X+Math.cos(i*1.1)*4,14+i*1.8,y+SH+36+Math.sin(i*1.1)*4,5,6,5,i),i%2?'#2f9e5b':'#57bd6a')}
      for(let i=0;i<LOTS;i++)b.quad('pool',lotX(i)+10,1,y+SH-30,130,110,'#6b4018'); b.quad('pool',hallX-20,1,y-20,ATR+40,RH+40,'#8a5a22');
      if(g.fac.transit)for(const X of g.fac.transit>1?[hallX+16,hallX+ATR-36]:[hallX+16]){b.box('metal',X,0,y+8,20,3,SH-16,'#6a657a');b.box('matte',X+3,3,y+9,14,.4,SH-18,'#3b3646');for(let i=0;i<14;i++)b.box(g.fac.transit>2?'glow':'matte',X+3,3.4,y+13+i*6.7,14,.3,1.2,g.fac.transit>2?'#ffc928':'#8f83a0');for(const q of [0,18.4]){b.box('glass',X+q,3,y+9,1.6,12,SH-18,'#fff');b.soft('gloss',X+q-.5,15,y+8,2.6,2,SH-16,'#22202c',.9)}}
      if(g.fac.atrium){const Z=y+54;
        if(f%2===0){b.soft('gloss',MID-27,0,Z-31,54,10,62,'#c9674a',5);b.soft('matte',MID-22,8,Z-26,44,3.4,52,'#5d3b26',1.5);for(let i=0;i<8+g.fac.atrium*5;i++){const a=i*2.4,q=4+(i%5)*3.6;b.push('matte',G.leaf,b.m(MID+Math.cos(a)*q,15+(i%4)*2,Z+Math.sin(a)*q*1.15,5.5,6.5,5.5,i),['#2f9e5b','#57bd6a','#27804a'][i%3]);if(i%2)b.sph('gloss',MID+Math.cos(a+.6)*q*1.1,19+(i%3)*2,Z+Math.sin(a+.6)*q*1.2,1.9,['#e8336d','#ffc928','#ffffff'][i%3])}b.cyl('matte',MID,8,Z,2.4,30,'#8d5f3e');for(let i=0;i<8;i++){const a=i*Math.PI/4;b.push('matte',round,b.m(MID+Math.cos(a)*11,38,Z+Math.sin(a)*11,24,1.2,6.5,0,-a,-.35),i%2?'#3ea75c':'#57bd6a')}}
        else{b.cyl('gloss',MID,0,Z,31,8,'#efe6ec');b.cyl('gloss',MID,7.2,Z,27,1.2,'#36b6d6');b.cyl('gloss',MID,8,Z,5,12,'#efe6ec');b.cyl('gloss',MID,20,Z,12,2.6,'#efe6ec');b.cyl('gloss',MID,22,Z,10,.9,'#7fdcef');for(let i=0;i<26;i++)drops.push({x:MID,z:Z,a:i*2.4,k:i/26})}
        for(const s of [-1,1]){b.soft('wood',MID-16,7,Z+s*44-4,32,2,8,'#c98a52',.8);for(const q of [-12,9])b.box('metal',MID+q,0,Z+s*44-3,3,7,6,'#6a657a')}}
      else{b.soft('wood',MID-10,7,y+28,20,2.4,52,'#c98a52',.9);b.soft('wood',MID-1.5,9,y+28,3,10,52,'#b5783f',.9);for(const q of [32,72])b.box('metal',MID-8,0,y+q,16,7,3,'#6a657a')}}
    // Entrance
    b.soft('matte',MID-44,.2,-6,88,1,20,'#5b4bc4',.4);for(const s of [-1,1]){b.cyl('gloss',MID+s*50,0,26,3.4,38,'#ffffff');b.cyl('gloss',MID+s*50,0,-1,3.4,38,'#ffffff');b.cyl('gloss',MID+s*62,0,20,6,9,'#c9674a');b.push('out',G.leaf,b.m(MID+s*62,17,20,8,10,8),'#2f9e5b')}
    b.quad('pool',MID-90,.7,-50,180,180,'#a0702c'); const w=300+g.fac.sign*45;b.soft('gloss',MID-w/2,38,-8,w,5,42,'#2a1633',2);
    const gr=b.build(), s=label(w,46,c=>{R(c,0,0,w,46,'#2a1633',11);const q=c.createLinearGradient(0,4,0,42);q.addColorStop(0,'#ffdc5e');q.addColorStop(1,'#ffb91f');c.fillStyle=q;c.beginPath();c.roundRect(4,4,w-8,38,8);c.fill();if(g.fac.sign)for(let i=0,m=Math.floor(w/15);i<m;i++)for(const y of [2.6,43.4])O(c,10+i*(w-20)/(m-1),y,1.9,'#ffffff');T(c,g.name,w/2,24.5,31,'#2a1633',w-30,700)},.75);
    s.position.set(MID,58,14);s.rotation.x=-.85;s.castShadow=true;gr.add(s);
    if(g.floors<MAX_FLOORS){const z=-H-PLOT-4,p=label(310,46,c=>{R(c,0,0,310,46,'#ffc928',9);R(c,4,4,302,38,'#2a1633',6);T(c,`Build wing ${'ABCDE'[g.floors]} for ${money(FLOOR_COST[g.floors])}`,155,24,22,'#ffc928',285)});p.position.set(MID,30,z+56);p.rotation.x=-.95;p.castShadow=true;gr.add(p);
      const cb=new Batch();cb.box('metal',-36,0,-3.5,170,6,7,'#ffc928');cb.box('metal',-4,-4,-5,12,16,10,'#ffc928');cb.box('ground',-36,-8,-6,16,12,12,'#8a8496');cb.cyl('out',110,-46,0,.5,46,'#22202c');cb.box('wood',100,-54,-9,20,8,18,'#c9924c');crane=cb.build();crane.position.set(870.5,114,z+50.5);gr.add(crane)}
    return gr;
  }
  const parkUse=g=>Math.round(clamp(g.visitors/PARK_CAP[g.fac.parking],.12,1)*12)/12;

  /* ---- People, coins, water: instanced ---- */
  const MAXP=150, inst=(geo,mat,n,cast=true)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++)m.setColorAt(i,new Color(1,1,1));m.count=0;scene.add(m);return m};
  const skinM=lamps(new THREE.MeshStandardMaterial({roughness:.75})), at=(g,x,y,z)=>g.translate(x,y,z), cap=(rt,rb,h)=>new THREE.CylinderGeometry(rt,rb,h,12);
  const body=new THREE.LatheGeometry([[0,0],[5,0],[5.6,3],[5.2,9],[4,12.5],[1.8,14],[0,14.2]].map(p=>new THREE.Vector2(...p)),14); body.scale(.78,1,1.1);
  const PP={leg:inst(at(cap(2,1.7,12),0,-6,0),skinM,MAXP*2),shoe:inst(at(new THREE.SphereGeometry(2.3,8,6).scale(1.5,.7,1),1,-11.6,0),skinM,MAXP*2,false),arm:inst(at(cap(1.5,1.3,11),0,-5,0),skinM,MAXP*2),body:inst(body,skinM,MAXP),head:inst(new THREE.SphereGeometry(5,16,12),skinM,MAXP),hair:inst(new THREE.SphereGeometry(5.5,16,10,0,7,0,1.75).rotateZ(.42),skinM,MAXP),long:inst(at(new THREE.SphereGeometry(4.4,12,8).scale(.6,1.25,1),-3.6,-3.4,0),skinM,MAXP),bag:inst(at(new THREE.BoxGeometry(5.5,7.5,3),0,-14,0),skinM,MAXP)};
  const coinI=inst(new THREE.CylinderGeometry(6,6,1.8,20).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:'#ffc21a',metalness:.7,roughness:.25,envMap:env,emissive:'#a86a00',emissiveIntensity:.5}),60,false), dropI=inst(new THREE.SphereGeometry(1.5,8,6),new THREE.MeshStandardMaterial({color:'#dff8ff',roughness:.1,envMap:env,emissive:'#6fd0e8',emissiveIntensity:.35}),60,false);
  const A=new Matrix4(),Q=new Matrix4(),E=new THREE.Euler(),C=new Color(), part=(m,i,x,y,z,rz,sc=1)=>{E.set(0,0,rz);Q.makeRotationFromEuler(E).setPosition(x,y,z);if(sc!==1)Q.scale(V(sc,sc,sc));m.setMatrixAt(i,Q.premultiply(A))}, tint=(m,i,c)=>m.setColorAt(i,C.copy(lin(c)));
  function people(t,still){
    const n=Math.min(MAXP,crowd.length); let L=0,Bg=0;
    for(let i=0;i<n;i++){const p=crowd[i]; p.h??=.9+Math.random()*.2; p.ry??=-p.a; let d=-p.a-p.ry;d=Math.atan2(Math.sin(d),Math.cos(d));p.ry+=d*.18;
      const w=p.stop||still?0:Math.sin(t*9+p.ph)*.62, bob=p.stop?Math.sin(t*2+p.ph)*.15:Math.abs(Math.cos(t*9+p.ph))*1.1, s=p.h*1.08;
      A.makeRotationY(p.ry).setPosition(p.x,0,p.y).scale(V(s,s,s));
      part(PP.leg,i*2,0,13+bob*.3,-2.3,w);part(PP.leg,i*2+1,0,13+bob*.3,2.3,-w);part(PP.shoe,i*2,0,13+bob*.3,-2.3,w);part(PP.shoe,i*2+1,0,13+bob*.3,2.3,-w);
      part(PP.arm,i*2,0,24+bob,-6,-w*.8);part(PP.arm,i*2+1,0,24+bob,6,p.bag?w*.25:w*.8);part(PP.body,i,0,12+bob,0,0);part(PP.head,i,.6,30.5+bob,0,0);part(PP.hair,i,.2,31+bob,0,0);
      for(const q of [0,1]){tint(PP.leg,i*2+q,p.leg);tint(PP.shoe,i*2+q,'#f3eef2');tint(PP.arm,i*2+q,p.skin)}tint(PP.body,i,p.wear);tint(PP.head,i,p.skin);tint(PP.hair,i,p.hair);
      if(p.long){part(PP.long,L,.2,31+bob,0,0);tint(PP.long,L++,p.hair)} if(p.bag){part(PP.bag,Bg,0,24+bob,7.4,w*.25);tint(PP.bag,Bg++,p.bag)}}
    for(const k in PP){PP[k].count=k==='leg'||k==='arm'||k==='shoe'?n*2:k==='long'?L:k==='bag'?Bg:n;PP[k].instanceMatrix.needsUpdate=true;PP[k].instanceColor.needsUpdate=true}
    coinI.count=Math.min(60,coins.length);for(let i=0;i<coinI.count;i++){const k=coins[i],s=k.t<.7?1:Math.max(.01,(1-k.t)/.3);A.makeRotationY(t*6+i).setPosition(k.x,44+k.t*30,k.y+14).scale(V(s,s,s));coinI.setMatrixAt(i,A)}coinI.instanceMatrix.needsUpdate=true;
    dropI.count=Math.min(60,drops.length);for(let i=0;i<dropI.count;i++){const d=drops[i],k=(t*.7+d.k)%1,R=k*21;A.makeTranslation(d.x+Math.cos(d.a)*R,24+34*k*(1-k)*1.5-k*k*16,d.z+Math.sin(d.a)*R);dropI.setMatrixAt(i,A)}dropI.instanceMatrix.needsUpdate=true;
  }
  const traffic=CARS.map((c,i)=>{const b=new Batch();addCar(b,0,0,c,0);b.quad('pool',26,.8,-28,120,56,'#ffdc96');const g=b.build();g.visible=false;scene.add(g);return g});

  /* ---- Markers ---- */
  const frame=(()=>{const b=new Batch();for(const [x,z,w,d] of [[-3,-3,LW+6,6],[-3,SH-1,LW+6,6],[-3,-3,6,SH+8],[LW-3,-3,6,SH+8]])b.box('glow',x,0,z,w,2.4,d,'#ffc928');const g=b.build();scene.add(g);return g})();
  const hoverM=new THREE.Mesh(new THREE.PlaneGeometry(LW-6,SH-4).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.22,depthWrite:false,depthTest:false})); hoverM.renderOrder=5;hoverM.visible=false;scene.add(hoverM);
  const bub=[['!','#d6402b','#ffffff'],['%','#ffc928','#2a1633']].map(([s,f,i])=>new THREE.SpriteMaterial({map:tex(128,160,c=>{O(c,64,62,54,'#ffffff');P(c,'#ffffff',40,104,88,104,64,150);O(c,64,62,45,f);T(c,s,64,66,66,i,90,700)},false),depthTest:false,toneMapped:false}));
  const marks=[...Array(LOTS*MAX_FLOORS)].map(()=>{const s=new THREE.Sprite(bub[0]);s.scale.set(28,35,1);s.visible=false;s.renderOrder=9;scene.add(s);return s});

  /* ---- Light ---- */
  const hemi=new THREE.HemisphereLight('#dff1ff','#b99a86',.7), sun=new THREE.DirectionalLight('#fff',2); scene.add(hemi,sun,sun.target);
  sun.castShadow=true; const ss=small?2048:4096; sun.shadow.mapSize.set(ss,ss); sun.shadow.bias=-.0006; sun.shadow.normalBias=1.2; sun.shadow.radius=2.2;
  const lerpC=(a,b,t)=>new Color(a).lerp(new Color(b),t), sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
  // h: 0 sunrise, .5 midday, 1 sunset; n: 0 day, 1 night.
  function light(h,n){
    night.value=n; const gold=Math.max(sm(.3,0,h),sm(.72,1,h))*(1-n), a=Math.PI*(.2+.6*h);
    sun.userData.d=n>.5?V(-.45,1,.35):V(-Math.cos(a)*1.0,.55+Math.sin(a)*.75,.42); sun.color.copy(n>.5?new Color('#8fa8ff'):lerpC('#fff4e2','#ff9a52',gold)); sun.intensity=n>.5?.42*sm(.5,1,n):1.12*(1-sm(0,.5,n)*.999);
    hemi.color.copy(lerpC('#e4f3ff','#4a5cae',n)); hemi.groundColor.copy(lerpC('#c9ad98','#2c2450',n)); hemi.intensity=.5-.2*n-.06*gold;
    const f=lerpC(lerpC('#bfe3ea','#f5c9a0',gold),'#1b1c40',n); scene.fog.color.copy(f);scene.background=f; r.toneMappingExposure=.95+.1*n;
    M.win.color.copy(lerpC('#5d8ba0','#ffd27a',n)).convertSRGBToLinear();M.lamp.color.copy(lerpC('#e9e4ec','#fff0c0',n)).convertSRGBToLinear();M.pool.opacity=n*.75;
    for(const k of ['gloss','metal','glass','wood','tile','marble','car'])M[k].envMapIntensity=(M[k].userData.e??=M[k].envMapIntensity)*(1-.75*n);
  }

  /* ---- Camera ---- */
  const ctl=new THREE.OrbitControls(cam,canvas); Object.assign(ctl,{enableDamping:true,dampingFactor:.12,screenSpacePanning:false,minPolarAngle:0,maxPolarAngle:1.05,minDistance:260,zoomSpeed:.9,rotateSpeed:.6});
  ctl.mouseButtons={LEFT:THREE.MOUSE.PAN,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.ROTATE};ctl.touches={ONE:THREE.TOUCH.PAN,TWO:THREE.TOUCH.DOLLY_ROTATE};canvas.style.touchAction='none';
  let move=null, wide=1, tall=1, last=null, moved=false; const TILT=.5;
  const go=(t,off,ms=700)=>{move={t0:ctl.target.clone(),t1:t,s0:new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)),s1:off,k:0,ms};if(!ms)step(1)};
  function step(dt){if(!move)return;move.k=Math.min(1,move.ms?move.k+dt*1000/move.ms:1);const e=1-(1-move.k)**3,a=move.s0,b=move.s1,d=Math.atan2(Math.sin(b.theta-a.theta),Math.cos(b.theta-a.theta));ctl.target.lerpVectors(move.t0,move.t1,e);cam.position.setFromSpherical(new THREE.Spherical(a.radius+(b.radius-a.radius)*e,Math.max(.001,a.phi+(b.phi-a.phi)*e),a.theta+d*e)).add(ctl.target);cam.lookAt(ctl.target);if(move.k===1)move=null}
  function home(g,ms=700){
    const H=g.floors*RH, z0=-H-(g.floors<MAX_FLOORS?PLOT:20), z1=FRONT-70, pc=cam.clone(), pts=[[-14,0,z0],[W+14,0,z0],[-14,0,z1],[W+14,0,z1]].map(p=>V(...p)); let best=900,bt=V(MID,0,(z0+z1)/2);
    for(let d=500;d<4200;d+=25){let ok=false;for(let dz=-90;dz<=90;dz+=15){const t=V(MID,0,(z0+z1)/2+dz);pc.position.setFromSphericalCoords(d,TILT,0).add(t);pc.lookAt(t);pc.updateMatrixWorld();pc.updateProjectionMatrix();if(pts.every(p=>{const q=p.clone().project(pc);return Math.abs(q.x)<.98&&q.y>-.97&&q.y<1-116/tall})){ok=true;bt=t;break}}best=d;if(ok)break}
    const near=tall/(2*Math.tan(cam.fov*Math.PI/360)*.56); if(best>near){best=near;bt=V(MID,0,-RH*.45)} // phones: keep lots big enough to tap
    ctl.maxDistance=Math.max(2400,best*1.6); go(bt,new THREE.Spherical(best,TILT,0),ms);
  }
  const ray=new THREE.Raycaster(), plane=new THREE.Plane(V(0,1,0),-8);
  function spot(e){const q=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-q.left)/q.width*2-1,y:1-(e.clientY-q.top)/q.height*2},cam);const p=ray.ray.intersectPlane(plane,V());return p&&last?hit(last,p.x,p.z):null}
  let dn=null; canvas.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];moved=false;move=null},true); canvas.addEventListener('wheel',()=>{move=null},{passive:true});
  canvas.addEventListener('pointermove',e=>{if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)moved=true;if(e.pointerType==='mouse'&&!dn){const i=spot(e);hoverM.visible=typeof i==='number';if(hoverM.visible)hoverM.position.set(lotX(i%LOTS)+LW/2,1.5,lotY(Math.floor(i/LOTS))+SH/2);canvas.style.cursor=i==null?'grab':'pointer'}});
  addEventListener('pointerup',()=>{dn=null}); addEventListener('pointercancel',()=>{dn=null}); canvas.addEventListener('pointerleave',()=>{hoverM.visible=false});

  /* ---- Frame ---- */
  let baseG=null, baseS='', lots=[], q=0, slow=0, seen=0, lastNow=0, frames=0, lock=false, dpr=Math.min(2,devicePixelRatio||1), lights='auto', hour=.16;
  function sync(g,font){
    const bs=[g.floors,g.name,JSON.stringify(g.fac),parkUse(g),font].join('|'); if(bs!==baseS){baseS=bs;if(baseG)drop(baseG);baseG=buildBase(g);top3.add(baseG)}
    for(let i=0;i<Math.max(lots.length,g.lots.length);i++){const l=g.lots[i],t=l&&l.t,s=l?[t?[t.name,t.cat,t.color,t.tier,t.fit>0]:'',l.fit,font].join():'';const c=lots[i];if(c&&c.s===s)continue;if(c?.g)drop(c.g);if(!l){lots[i]=null;continue}
      const gr=buildShop({...(t||{}),fitting:t&&t.fit>0,fit:l.fit,lot:lotName(i)});gr.position.set(lotX(i%LOTS),0,lotY(Math.floor(i/LOTS)));top3.add(gr);lots[i]={s,g:gr,grow:c&&c.s.split(',').at(-1)===String(font)?0:1}}
  }
  function render(g,sel,t,dt,still,dark,font){
    last=g; sync(g,font);
    if(!still&&lights==='auto') hour=(hour+dt/200)%1;
    let h,n; if(lights==='night'||still&&dark&&lights==='auto'){h=1;n=1}else if(lights==='day'||still){h=.38;n=0}else{h=clamp(hour/.66,0,1);n=hour<.66?sm(.06,0,hour):1-sm(.94,1,hour)*.0; if(hour>=.62)n=sm(.62,.7,hour); if(hour>.97)n=1}
    light(h,n);
    for(const l of lots)if(l&&l.grow<1){l.grow=Math.min(1,l.grow+dt*1.8);const k=l.grow-1;l.g.scale.y=still?1:Math.max(.02,1+2.7*k*k*k+1.7*k*k)}
    people(t,still); if(crane)crane.rotation.y=2.6+Math.sin(t*.12)*.7;
    const span=3400,cars=Math.min(traffic.length,2+g.fac.parking*2);traffic.forEach((m,i)=>{m.visible=i<cars;const e=i%2,x=(t*(70+(i%3)*0+(e?10:0))+i*span/cars)%span;m.position.set(-1150+(e?span-x:x),0,sy+(e?14.5:44));m.rotation.y=e?Math.PI:0});
    frame.visible=sel!=null&&!!g.lots[sel];if(frame.visible){frame.position.set(lotX(sel%LOTS),WH+1.5+(still?0:Math.sin(t*3.5)*1),lotY(Math.floor(sel/LOTS)))}
    marks.forEach((s,i)=>{const q=g.lots[i]?.t,bad=q&&(q.arrears>0||q.sat<30),due=q&&q.end-g.day<=60;s.visible=!!(bad||due);if(s.visible){s.material=bub[bad?0:1];s.position.set(lotX(i%LOTS)+LW-22,64+(still?0:Math.sin(t*3+i)*3),lotY(Math.floor(i/LOTS))+34)}});
    top3.traverse(o=>{if(o.userData.own)o.material.emissiveIntensity=.04+n*o.material.userData.lit});
    if(move)step(dt);else{ctl.target.x=clamp(ctl.target.x,-150,W+150);ctl.target.z=clamp(ctl.target.z,-g.floors*RH-200,FRONT+40);ctl.target.y=0;ctl.update()}
    // Shadow camera covers what is on screen, no more, so shadows stay sharp when zoomed in
    const R0=clamp(cam.position.distanceTo(ctl.target)*.62*Math.max(.8,Math.min(1.5,wide/tall)),220,1150), R1=Math.ceil(R0/60)*60, sc=sun.shadow.camera;if(sc.right!==R1){sc.left=sc.bottom=-R1;sc.right=sc.top=R1;sc.near=100;sc.far=5000;sc.updateProjectionMatrix()}
    const sx=Math.round(ctl.target.x/8)*8,sz=Math.round(ctl.target.z/8)*8;sun.target.position.set(sx,0,sz);sun.position.copy(sun.userData.d).normalize().multiplyScalar(2200).add(sun.target.position);
    frames++; r.shadowMap.autoUpdate=false; if(q<3&&(q<2||frames%3===0))r.shadowMap.needsUpdate=true;
    r.render(scene,cam);
    // Lower the quality on slow devices: resolution first, then shadow updates
    const now=performance.now(), ms=now-lastNow; lastNow=now; if(!lock&&ms<1000){seen++;slow+=ms;if(slow>3000){if(slow/seen>30&&q<3){q++;if(q===1)dpr=Math.min(dpr,1.25);if(q===2)dpr=Math.min(dpr,1);resize(wide,tall)}seen=slow=0}}
  }
  function resize(w,h){ wide=w;tall=h;r.setPixelRatio(dpr);r.setSize(w,h,false);canvas.style.width=w+'px';canvas.style.height=h+'px';cam.aspect=w/h;cam.updateProjectionMatrix(); }
  // Shop portrait for the office panel, drawn in a corner of the main canvas and copied out
  const ts=new THREE.Scene(), tc=new THREE.PerspectiveCamera(26,1.5,10,2000), tl=new THREE.DirectionalLight('#fff1dc',1.1);ts.background=new Color('#efe3ea').convertSRGBToLinear();tl.position.set(-120,260,190);tl.castShadow=true;tl.target.position.set(75,0,56);tl.shadow.mapSize.set(1024,1024);tl.shadow.normalBias=1;Object.assign(tl.shadow.camera,{left:-130,right:130,top:130,bottom:-130,near:10,far:800});ts.add(tl,tl.target,new THREE.HemisphereLight('#e4f3ff','#c9ad98',.55));
  function thumb(o){
    const g=buildShop(o), w=Math.min(480,canvas.width), h=Math.min(canvas.height,Math.round(w/1.5)), n=night.value, e=r.toneMappingExposure, k=r.getPixelRatio(); ts.add(g); night.value=0; r.toneMappingExposure=.98;
    tc.aspect=w/h;tc.position.set(75,300,262);tc.lookAt(75,12,55);tc.updateProjectionMatrix();r.setViewport(0,0,w/k,h/k);r.shadowMap.needsUpdate=true;r.render(ts,tc);
    const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(canvas,0,canvas.height-h,w,h,0,0,w,h);drop(g);
    r.setViewport(0,0,wide,tall);night.value=n;r.toneMappingExposure=e;r.shadowMap.needsUpdate=true;return c.toDataURL('image/jpeg',.88);
  }
  const turn=(dth,dph,k)=>{const s=new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target));s.theta+=dth;s.phi=clamp(s.phi+dph,.001,1.05);s.radius=clamp(s.radius*k,ctl.minDistance,ctl.maxDistance);go(ctl.target.clone(),s,350)};
  return {render,resize,home,thumb,spot,wasDrag:()=>moved,
    focus(i,force){const p=V(lotX(i%LOTS)+LW/2,0,lotY(Math.floor(i/LOTS))+SH/2),c=p.clone().project(cam);if(!force&&Math.abs(c.x)<.85&&Math.abs(c.y)<.85)return;go(p,new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)))},
    zoom:k=>turn(0,0,k), rotate:a=>turn(a,0,1), setLights:v=>{lights=v;if(v==='auto')hour=.16}, get lights(){return lights}, lock(v=true){lock=v}, where(x,z){const p=V(x,8,z).project(cam),q=canvas.getBoundingClientRect();return [q.left+(p.x+1)/2*q.width,q.top+(1-p.y)/2*q.height]}, get info(){return {geo:r.info.memory.geometries,tex:r.info.memory.textures,calls:r.info.render.calls,tris:r.info.render.triangles,q}}};
}
