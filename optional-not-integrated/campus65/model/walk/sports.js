import {Shape, Path, ExtrudeGeometry, RepeatWrapping, RingGeometry, DoubleSide, BufferGeometry, Float32BufferAttribute} from 'three';

// 平面固定在空照白模，建築使用共用的 80% 座標和立面高程，縮尺交由校園一次處理。
const PI=Math.PI, cream='#f3ead6', white='#f2f2e8', gray='#a9afa9', iron='#405567', blue='#31589d', red='#d44946', green='#4c8666';
const wood='#bd8550', oatmeal='#d7d1c1',stone='#858e91';
const center=p=>p.reduce(([a,b],[x,z])=>[a+x/p.length,b+z/p.length],[0,0]);
const gap=([x,z],[u,v])=>Math.hypot(x-u,z-v);
const angle=([x,z],[u,v])=>Math.atan2(z-v,u-x);
const mid=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function frame(k,x,z,a=0){
 const s=Math.sin(a),c=Math.cos(a),p=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
 const local=(u,v)=>[(u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c];
 function box(u,y,v,w,h,d,col,out=0,r=0){const [X,Z]=p(u,v);return k.box(X,y,Z,w,h,d,col,out,r,a)}
 function wall(u,v,w,d){k.wall(...p(u,v),w,d,a)}
 function flat(u,y,v,w,d,col){const [X,Z]=p(u,v);return k.flat(X,y,Z,w,d,col,a)}
 function pane(u,y,v,w,h,col,back=false){const [X,Z]=p(u,v);return k.plane(X,y,Z,w,h,col,a+(back?PI:0))}
 function stick(u,v,y,r,h,col,rim=0,n=8){const [X,Z]=p(u,v);return k.cyl(X,y,Z,r,r,h,col,rim,n)}
 return {box,wall,pane,stick,flat,p,local,a}
}
function between(k,a,b){return frame(k,...mid(a,b),angle(a,b))}
function inside(poly,x,z){
 let ok=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[u,v]=poly[j];
  if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)ok=!ok
 }
 return ok
}
function base(k,p,top,color){
 const xx=p.map(v=>v[0]),zz=p.map(v=>v[1]),x0=Math.min(...xx),x1=Math.max(...xx),z0=Math.min(...zz),z1=Math.max(...zz);
 k.poly(p,0,top,color);
 k.floor((x,z)=>x>=x0&&x<=x1&&z>=z0&&z<=z1&&inside(p,x,z)?top:0)
}
function seat(t,u,y,v,w){
 t.box(u,y+.393,v,w,.12,.53,wood,.01,.045);
 t.box(u,y+.83,v+.225,w,.35,.09,'#b37946',.008,.035);
 for(const s of [-1,1])t.box(u+s*w*.32,y+.49,v+.11,.115,.91,.23,iron);
 t.wall(u,v,w,.52);
}
function lattice(k,color,slant=true){
 const mat=k.paint(256,128,(g,w,h)=>{
  g.clearRect(0,0,w,h);g.strokeStyle=color;g.lineWidth=slant?1.75:1.4;g.beginPath();
  if(slant){for(let i=-h;i<=w+h;i+=16){g.moveTo(i,0);g.lineTo(i+h,h);g.moveTo(i,0);g.lineTo(i-h,h)}}
  else{for(let i=0;i<=w;i+=9){g.moveTo(i,0);g.lineTo(i,h)}for(let i=0;i<=h;i+=10){g.moveTo(0,i);g.lineTo(w,i)}}
  g.stroke()
 },true,true);
 mat.side=DoubleSide;mat.alphaTest=.29;return mat
}
function fence(k,t,w,h,y,mat,col,foot=true){
 const n=Math.ceil(w/5.5);
 for(let i=0;i<=n;i++)t.box((i/n-.5)*w,h/2+y,0,.092,h+.1,.105,col);
 t.box(0,h+y,0,w,.086,.095,col);
 if(foot)t.wall(0,0,w,.11);
 k.near(86,()=>{for(let i=0;i<n;i++)t.pane(((i+.5)/n-.5)*w,y+h/2,0,w/n,h,mat)})
}
// 移植正式版 roman-plaza 的實體圓洞、環梁、木條座板與六種手繪材質。
// 圓心及內外緣仍依 B26，弧形開口朝校門。留出正中通往田徑場的開間。
function roman(k,parts){
 const lawn=parts[0],ring=parts[1],axis=mid(lawn[0],lawn.at(-1)),[X,Z]=axis;
 const RO=gap(axis,ring[0])-.4,RI=gap(axis,lawn[0])+.38,FLOOR=.4,PH=4.1;
 const N=15,seg=PI/N,chordO=2*RO*Math.sin(seg/2),chordI=2*RI*Math.sin(seg/2);
 const P=(a,r)=>[X+r*Math.cos(a),Z+r*Math.sin(a)],yaw=a=>PI/2-a;
 const bx=(a,r,y,w,h,d,col,out=0)=>{const [x,z]=P(a,r);return k.box(x,y,z,w,h,d,col,out,0,yaw(a))};
 const barrier=(a,r,w,d)=>k.wall(...P(a,r),w,d,yaw(a));
 let seed=94031;
 const random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 function canvasTex(w,h,paint,rep=[1,1],cut=false){
  const m=k.paint(w,h,paint,true,cut);
  m.map.wrapS=m.map.wrapT=RepeatWrapping;m.map.repeat.set(...rep);
  if(cut){m.side=DoubleSide;m.alphaTest=.4}
  return m
 }
 const CONCRETE_D = '#7f817c', STEEL = '#3f3a36', WOOD = '#8a6a42', VINE = '#5e8c3a', VINE2 = '#6f9c46';

/** 風化的清水混凝土：灰底、往下流的深色水痕與青苔 */
function stainTex(rep) { return canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#a2a49f'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const x = random() * w, len = 30 + random() * 98, gr = c.createLinearGradient(0, 0, 0, len);
    if(!gr)continue;gr.addColorStop(0, `rgba(${i % 3 ? '60,64,58' : '70,92,52'},.55)`); gr.addColorStop(1, 'rgba(60,64,58,0)'); c.fillStyle = gr; c.fillRect(x, 0, 2 + random() * 6, len); }
  for (let i = 0; i < 260; i++) { c.fillStyle = random() < 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(40,40,40,.12)'; c.fillRect(random() * w, random() * h, 2, 2); }
  c.fillStyle = 'rgba(70,96,50,.35)'; c.fillRect(0, h - 14, w, 14); }, rep); }
/** 爬滿牆面的小葉藤蔓 */
const vineTex = () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#4f6b2e'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const v = random(); c.fillStyle = v < 0.35 ? '#7a9a3c' : v < 0.7 ? '#93ad4a' : v < 0.9 ? '#5d7d34' : '#b0a35a'; c.beginPath(); c.ellipse(random() * w, random() * h, 2 + random() * 2, 1.5 + random() * 1.5, random() * 3, 0, 7); c.fill(); } }, [1, 2]);
 const pebble = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#7f7c76'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) { const v = 90 + random() * 70 | 0; c.fillStyle = `rgb(${v},${v - 4},${v - 10})`; c.beginPath(); c.ellipse(random() * w, random() * h, 1.5 + random() * 2, 1 + random() * 1.5, random() * 3, 0, 7); c.fill(); } }, [0.5, 0.5]);
 const mesh = canvasTex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h);
    c.strokeStyle = 'rgba(45,42,40,.95)'; c.lineWidth = 2; for (let i = 0; i <= w; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
    for (let i = 0; i < 70; i++) { c.fillStyle = i % 2 ? '#5e8c3a' : '#79a64e'; c.beginPath(); c.ellipse(random() * w, random() * h, 4 + random() * 6, 3 + random() * 4, random() * 3, 0, 7); c.fill(); } }, [14,14],true);
 const tiles = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#d9d8d2'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = (x * 3 + y * 5) % 7; c.fillStyle = v < 2 ? '#a9aaa6' : v < 4 ? '#c2c2bd' : '#e6e5e0'; c.fillRect(x * 16 + 1, y * 16 + 1, 14, 14); } }, [1, 1]);
 const stained=stainTex([1,1]),concrete=stainTex([.25,.25]),ivy=vineTex();
 base(k,lawn,.025,'#5fae4c');
 k.poly(ring,0,FLOOR,pebble);
 k.floor((x,z)=>{
  if(z<Z-.042||Math.abs(x-X)>RO+.55||z-Z>RO+.55)return 0;
  const r=Math.hypot(x-X,z-Z);return r>=RI-.38&&r<=RO+.4?FLOOR:0
 });
 const panelW=chordO-.71,panelH=3.6,holeR=Math.min(1.3,panelW*.47);
 const shape=new Shape();
 shape.moveTo(-panelW/2,0);shape.lineTo(panelW/2,0);shape.lineTo(panelW/2,panelH);
 shape.lineTo(-panelW/2,panelH);shape.lineTo(-panelW/2,0);
 const hole=new Path();hole.absarc(0,1.85,holeR,0,PI*2,true);shape.holes.push(hole);
 const panelGeo=new ExtrudeGeometry(shape,{depth:.4,bevelEnabled:false,curveSegments:15});
 panelGeo.translate(0,0,-.2);
 for(let i=0;i<N;i++){
  const a=seg*(i+.5);
  if(i%3!==1){
   const [x,z]=P(a,RO);
   const m=k.box(x,FLOOR,z,1,1,1,concrete,.025,0,yaw(a));m.geometry=panelGeo;
   barrier(a,RO,panelW,.47);
   const r=RO-1.05;
   for(const offset of [-.145,0,.145])bx(a,r+offset,FLOOR+.42,chordO*.62,.08,.132,WOOD,.007);
   for(const sign of [-1,1])bx(a+sign*.255*seg,r,FLOOR+.2,.08,.4,.47,CONCRETE_D);
   barrier(a,r,chordO*.62,.52)
  }
  bx(a,RO,FLOOR+PH+.35,chordO+.05,.7,.75,stained,.04);
  bx(a,RI,FLOOR+PH-.15,chordI+.02,.25,.22,STEEL,.018)
 }
 for(let i=0;i<=N;i++){
  const a=seg*i,midR=(RO+RI)/2;
  if(i===0||i===N){
   bx(a,RO,FLOOR+2.7,1.3,5.4,1.6,stained,.04);
   bx(a,RO,FLOOR+2.65,1.46,5.2,1.76,ivy,.046);
   barrier(a,RO,1.46,1.76)
  }else{
   bx(a,RO,FLOOR+PH/2,.7,PH,1,stained,.036);
   barrier(a,RO,.73,1.02)
  }
  bx(a,midR,FLOOR+PH-.1,.18,.22,RO-RI,STEEL,.016);
  bx(a,RI,FLOOR+(PH-.2)/2,.2,PH-.2,.2,STEEL,.018);
  barrier(a,RI,.24,.24)
 }
 // 水平網棚的局部 +Y 指向田徑場側弧線，貼圖保留原版的葉叢。
 const trellis=k.plane(X,FLOOR+PH+.05,Z,1,1,mesh);
 trellis.geometry=new RingGeometry(RI,RO,48,1,0,PI);trellis.rotation.x=PI/2;
 for(let i=0;i<26;i++){
  const a=(i+.5)/26*PI,r=RI+.8+(i*7%5)/5*(RO-RI-1.2),[x,z]=P(a,r);
  const m=k.ball(x,FLOOR+PH+.55,z,1.5,.45+(i%3)*.12,1.1,i%2?VINE:VINE2,.04);
  m.rotation.y=yaw(a);
  if(i%3===0)k.near(52,()=>{
   for(let j=-1;j<=1;j++){
    const len=.64+.4*random();bx(a+j*.021,RI,4.55-len/2,.04,len,.04,VINE);
    const [u,v]=P(a+j*.021,RI);k.ball(u,4.55-len,v,.135,.23,.12,VINE2);
   }
  })
 }
 tiles.name='road:roman';tiles.map.repeat.set(3,3);
 // 靠東的一片退到新鋪面下方，路緣隨斜線收邊。
 for(let i=-2;i<=2;i++)k.flat(X+i*6.42,i===2?.017:.033,Z-3.25,6.42,6.5,tiles);
 k.flat(X,.033,Z-8.45,6.42,3.9,tiles);
 for(const s of [-1,1]){
  const x=X+s*(RO+2.45);
  for(let i=0;i<4;i++)k.flat(x,s>0&&i===0?.017:.031,-31.07+i*6.4,3.7,6.4,tiles);
  k.tree(x+s*.9,-25.44,.89);k.tree(x+s*.9,-15.1,1.03);
  seat(frame(k,x+s*.98,-20.16,s*PI/2),0,.028,0,2.32)
 }
}
function corridor(k,parts){
 const f=parts[0],a=mid(f[0],f[3]),b=mid(f[1],f[2]),len=gap(a,b),t=frame(k,...mid(a,b),Math.atan2(b[0]-a[0],b[1]-a[1]));
 base(k,f,.104,'#ded7c6');
 // 風雩樓正門前抬高一跨，騰出東西向的通行空間及雨棚。
 const gate=t.local(33.13,28.75)[1];
 for(const [from,to] of [[-len/2,gate-1.66],[gate+1.66,len/2]]){
  const d=(from+to)/2,length=to-from;
  t.box(0,2.62,d,2.47,.2,length,'#c7c6bb',.018,.06);
  for(const s of [-1,1])t.box(1.08*s,2.43,d,.25,.264,length,cream,.015);
  t.box(0,2.727,d,2.05,.02,length-.26,gray)
 }
 for(let i=2;i<parts.length;i++){
  const [x,z]=center(parts[i]),entrance=Math.abs(z-28.75)<1.9;
  if(entrance&&x<33)continue;
  const top=entrance?4.003:2.55;
  k.box(x,(top+.07)/2,z,.26,top-.07,.26,entrance?'#ddc7a7':'#d8d3c6',.019,.04,t.a);k.wall(x,z,.26,.26,t.a);
  if(i%2===0){
   const d=t.local(x,z)[1];t.box(0,2.39,d,2.25,.23,.25,'#c8c7bc');
   k.near(63,()=>{t.box(0,2.265,d,.78,.045,.21,white);t.flat(0,.109,d,2.65,.121,gray)});
  }
 }
 for(let n=0;n<9;n++){
  const d=n*6.8-29;
  if(Math.abs(d-gate)<3.9)continue;
  t.box(2.06,.24,d,.91,.48,4.12,'#7cb34e',.014,.21);
  t.wall(2.06,d,.91,4.12);
  const [x,z]=t.p(2.06,d);
  if(n%2===0)k.tree(x,z,.78,.2)
 }
}
function pavilion(k,p){
 const [x,z]=center(p[0]),t=frame(k,x,z),h=.352;
 base(k,p[1],h,stone);
 for(const a of p.slice(2)){
  const [u,v]=center(a);k.box(u,1.56,v,.43,2.62,.43,white,.018,.028);k.wall(u,v,.43,.43);
  k.box(u,2.437,v,.53,.214,.53,cream,.008,.028)
 }
 t.box(0,2.97,0,9.54,.225,9.09,white,.017,.068);
 t.flat(0,3.094,0,9.14,8.68,'#828889');
 for(const side of [-1,1]){
  t.box(side*4.62,3.143,0,.18,.18,8.97,stone);
  t.box(0,3.143,side*4.38,9.39,.18,.18,stone)
 }
 // 折板天花用四片角翼和四片內翼。深淺交錯，從亭內可看見八面。
 function ceiling(faces,col){
  const body=k.plane(x,2.845,z,1,1,col),geo=new BufferGeometry(),vertices=[];
  for(const [a,b,c] of faces){
   const cross=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);
   for(const point of cross>0?[a,b,c]:[c,b,a])vertices.push(...point)
  }
  geo.setAttribute('position',new Float32BufferAttribute(vertices,3));geo.computeVertexNormals();body.geometry=geo
 }
 const corners=[],middle=[],M=[[0,0,4.46],[4.68,0,0],[0,0,-4.46],[-4.68,0,0]];
 const P=[[2.37,-.46,2.37],[2.37,-.46,-2.37],[-2.37,-.46,-2.37],[-2.37,-.46,2.37]];
 for(let j=0;j<4;j++){
  const a=M[j],b=M[(j+1)%4],edge=[a[0]+b[0],0,a[2]+b[2]],post=P[j],prev=P[(j+3)%4],origin=[0,-.46,0];
  corners.push([a,edge,post],[b,edge,post]);middle.push([a,origin,prev],[a,origin,post]);
 }
 ceiling(corners,'#f6f3ea');ceiling(middle.filter((_,i)=>i%4<2),'#ede8dc');ceiling(middle.filter((_,i)=>i%4>=2),'#e4dccb');
 // 1230–1238 秒，方柱下的深木欄與矮籬分開，停車格旁留一條進出空隙。
 const teak='#594439';
 for(let i=0;i<4;i++){
  const side=frame(k,x,z,i*PI/2);
  for(const [m,w] of i===2?[[-2.997,1.684],[2.997,1.684]]:[[0,7.54]]){
   side.box(m,.984,3.709,w,.12,.285,teak,.011,.035);
   side.box(m,.444,3.709,w,.09,.129,teak);
   side.wall(m,3.709,w,.252);
   const n=Math.round(w/.346);
   k.near(69,()=>{for(let j=0;j<=n;j++)side.box(m+(j/n-.5)*(w-.1),.708,3.709,.077,.531,.097,teak)});
   if(i!==3){
    side.box(m,.379,4.413,w,.72,.966,'#548f46',.014,.221);
    side.box(m,.724,4.413,w-.082,.183,.802,'#82b84b',0,.089);
    side.wall(m,4.413,w,.95)
   }
  }
 }
 // 停車場入口的黃色交叉網格用一張平面圖，不在走路路線另設碰撞。
 const hatch=k.paint(256,256,g=>{
  g.fillStyle='#80858b';g.fillRect(0,0,256,256);g.strokeStyle='#f4d476';g.lineWidth=3;g.strokeRect(2,2,252,252);
  g.beginPath();
  for(let i=-256;i<=256;i+=64){g.moveTo(i,0);g.lineTo(i+256,256);g.moveTo(i,256);g.lineTo(i+256,0)}
  g.stroke()
 });
 t.flat(0,.032,-8.66,7.472,7.164,hatch);
 t.flat(0,.034,-4.88,2.64,1.826,'#989a98');
 t.box(0,h/4,-4.12,2.56,h/2,.52,gray,.01);
 k.floor((u,v)=>Math.abs(u-x)<1.28&&v-z>=-4.38&&v-z<=-3.9?h/2:0);
 t.box(3,.97,-4.44,.09,1.89,.089,iron);
 // 2024 年 10 月入口藍色圓牌。影片中的臨時停車牌保留在後方。
 const arrow=k.paint(128,128,g=>{
  g.fillStyle='#f3f4ed';g.beginPath();g.arc(64,64,63,0,2*PI);g.fill();
  g.fillStyle='#26609d';g.beginPath();g.arc(64,64,58,0,2*PI);g.fill();
  g.strokeStyle='#fff';g.lineWidth=13;g.lineJoin='round';
  g.beginPath();g.moveTo(24,64);g.lineTo(99,64);g.moveTo(68,33);g.lineTo(99,64);g.lineTo(68,95);g.stroke()
 },false,true);
 t.stick(3.58,-4.791,1.09,.044,2.18,stone);
 t.pane(3.58,2.16,-4.852,.653,.653,arrow,true);
  const sign = k.paint(64, 192, (g, w, h) => {
    g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c0392b'; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#c0392b'; g.textAlign = 'center'; g.font = '900 20px Arial,sans-serif'; g.fillText('B.C', w / 2, 30);
    g.font = '900 26px "Noto Sans TC",sans-serif'; ['類', '停', '車', '場'].forEach((c, i) => g.fillText(c, w / 2, 64 + i * 32));
  });
 t.pane(3,1.51,-4.51,.49,1.46,sign,true);
 t.wall(3,-4.44,.18,.12)
}

function track(k,p,net){
 const [ox,oz]=mid(p[0][0],p[0][49]),t=frame(k,ox,oz,angle(p[0][97],p[0][0]));
 const outer=p[0],inner=p[1],radius=gap(outer[0],outer[48])*.5,half=gap(outer[0],outer[97])*.5;
 const y=.152;
 // 保留空照外弧，內圈與直道端點一一對應。九條界線共用同一張條紋貼圖。
 base(k,outer,y,'#4a9cc9');
 for(const part of p.slice(3))base(k,part,.144,'#509bc5');
 const lanes=k.paint(32,512,(g,w,h)=>{
  for(let i=0;i<8;i++){g.fillStyle=i%2?'#499ac8':'#509fce';g.fillRect(0,i*64,w,64)}
  for(let i=0;i<=8;i++){g.fillStyle='#f4f7ee';g.fillRect(0,i*64-2,w,4)}
 });
 const pos=[],uv=[],ind=[];
 for(let i=0;i<outer.length;i++){
  const j=i*2,a=(j+2)%(outer.length*2);
  for(const [x,z] of [outer[i],inner[i]])pos.push(x-ox,0,z-oz);
  uv.push(i%2,0,i%2,1);
  ind.push(j,j+1,a,a,j+1,a+1)
 }
 const lane=k.plane(ox,.16,oz,1,1,lanes),geo=new BufferGeometry();
 geo.setAttribute('position',new Float32BufferAttribute(pos,3));geo.setAttribute('uv',new Float32BufferAttribute(uv,2));geo.setIndex(ind);geo.computeVertexNormals();lane.geometry=geo;
 k.poly(inner,.148,.164,'#69b6d9');k.poly(p[2],.158,.175,'#85c85e');
 k.floor((x,z)=>x>-91&&x<9&&z>13&&z<128&&inside(inner,x,z)?(inside(p[2],x,z)?.175:.164):0);
 for(let i=-7;i<=7;i++)if(i%2===0)t.flat(i*5.6,.181,0,5.6,58,'#7fc158');
 for(const s of [-1,1]){
  for(const edge of [-1,1])t.flat(half*s,.171,edge*(radius-3.9),.105,7.78,white);
  for(let i=0;i<8;i++){
   const v=s*(radius-.49-i*.975);
   k.near(72,()=>{
    t.flat(half*s+s*.72,.178,v,.88,.68,k.text(String(8-i),null,white,96,96));
    for(let u=-3;u<=3;u++)t.flat(u*8+i*.44,.178,v,.093,.34,i%2?'#f6e467':white)
   })
  }
 }
 // 空拍 6、7、19。球門區與禁區各自從底線內縮，端部留藍色緩衝區。
 for(const side of [-1,1]){
  for(const [depth,w] of [[4.25,14.7],[12.6,30.2]]){
   t.flat(side*(42.09-depth),.191,0,.116,w,'#e9eac1');
   for(const edge of [-1,1])t.flat(side*(42.09-depth/2),.192,w*edge/2,depth,.114,'#e9eac1')
  }
 }
 t.flat(0,.191,0,.117,50.62,'#e9eac1');
 // 930、963、1170 秒。草場兩端都是球門，綜院側另有高門柱及橫梁。
 for(const side of [-1,1]){
  t.flat(0,.188,side*25.33,84.28,.108,'#e9eac1');
  t.flat(side*42.09,.188,0,.109,50.68,'#e9eac1');
  t.stick(-44,2.75*side,3.66,.093,7,white);
  t.wall(-44,side*2.75,.192,.192);
  const u=side*43.5;
  for(const edge of [-1,1]){
   t.stick(u,3.21*edge,1.19,.083,2.06,white);
   t.wall(u,edge*3.21,.166,.166);
   t.box(u+.64*side,.205,edge*3.21,1.36,.11,.12,gray);
   const beam=t.box(u+.615*side,1.191,edge*3.21,2.363,.079,.078,white);
   beam.rotation.order='YXZ';beam.rotation.z=-side*1.031
  }
  t.box(u,2.21,0,.142,.14,6.55,white,.01);
  t.box(u+1.209*side,.214,0,.104,.093,6.47,gray);
  k.near(100,()=>{
   const goal=frame(k,...t.p(u+.614*side,0),t.a+PI/2);
   const mesh=goal.pane(0,1.191,0,6.46,2.349,net);
   mesh.rotation.order='YXZ';mesh.rotation.x=-side*.543
  });
  t.wall(u+1.209*side,0,.09,6.46)
 }
 t.box(-44,2.55,0,.155,.16,5.69,white,.01);
 for(const side of [-1,1]){
  t.box(52.6,.207,side*8.5,6.32,.104,3.45,'#468acd',.009,.041);
  for(const q of [-1,1])for(const m of [-1,1])t.box(52.6+q*2.75,.326,side*8.5+m*1.32,.53,.2,.24,oatmeal,.009,.075)
 }
 // 短段欄杆，保留出入口。
 for(const side of [-1,1])for(const [u,w] of side===1?[[-23,18],[14.5,5],[26.5,7]]:[[-23,18],[21,18]]){
  // 體育館入口和外側白欄對齊，保留六公尺開口。
  const v=side*(radius+.84);
  t.wall(u,v,w,.092);
  t.box(u,1.01,v,w,.067,.064,white);t.box(u,.53,v,w,.061,.061,white);
  k.near(95,()=>{const n=Math.ceil(w/1.8);for(let j=0;j<=n;j++)t.box(u+(j/n-.5)*w,.52,v,.067,1.02,.074,white)})
 }
 for(const side of [-1,1])for(const end of [-1,1]){
  const u=end*32,v=side*(radius+3.25);
  t.stick(u,v,7.1,.175,14.2,stone,.018);
  t.box(u,14,v,3.23,1.24,.31,iron,.02,.08);t.wall(u,v,.39,.39);
  k.near(123,()=>{for(let j=-2;j<=2;j++)for(const l of [-.26,.26])t.box(u+j*.612,14+l,v-side*.166,.465,.398,.126,cream)})
 }
 const board=frame(k,...t.p(12,-39.5),t.a);
 for(const j of [-1,1])board.box(j*1.14,.99,0,.081,1.98,.09,iron);
 board.box(0,1.68,0,2.54,1.22,.117,blue,.01,.048);
 board.pane(0,1.76,-.065,2.39,.68,k.text('田徑場使用須知',null,white),true);board.wall(0,0,2.52,.136)
}
function stand(k,p){
 const floor=p[1],back=mid(floor[0],floor[1]),front=mid(floor[3],floor[2]),w=gap(floor[0],floor[1]),d=gap(front,back);
 const t=frame(k,...front,angle(floor[0],floor[1])),h=2.76;
 // 司令台直接沿用原版三張自繪圖案與配色。
/** 屋簷正面：藍底、紅色長板、兩端彩繪（原創圖樣） */
function fasciaTex() {
  return k.paint(1024, 64, (g, w, h) => {
    g.fillStyle = '#344e86'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(150, h / 2); g.lineTo(175, 6); g.lineTo(w - 175, 6); g.lineTo(w - 150, h / 2); g.lineTo(w - 175, h - 6); g.lineTo(175, h - 6); g.closePath(); g.fill();
    g.fillStyle = '#e03a3e'; g.beginPath(); g.moveTo(158, h / 2); g.lineTo(180, 10); g.lineTo(w - 180, 10); g.lineTo(w - 158, h / 2); g.lineTo(w - 180, h - 10); g.lineTo(180, h - 10); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(120,0,10,.35)'; g.lineWidth = 2; for (let x = 200; x < w - 190; x += 28) { g.beginPath(); g.moveTo(x, 12); g.lineTo(x, h - 12); g.stroke(); }
    // 兩端彩繪：圓形花朵和捲草
    [70, w - 70].forEach(cx => {
      g.save();g.translate(cx,h/2);g.scale(cx===70?1:-1,1);g.translate(-cx,-h/2);
      for(const side of [-1,1]){
        g.beginPath();g.moveTo(cx+18,32);g.bezierCurveTo(cx+65,32+side*43,cx+82,32-side*1,cx+54,32+side*8);
        g.lineWidth=6;g.strokeStyle='#f4efde';g.stroke();
        g.lineWidth=3;g.strokeStyle='#72b584';g.stroke()
      }
      const cols = ['#e03a3e', '#f2c33d', '#3fa66b', '#59b7e8', '#ffffff'];
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.fillStyle = cols[i % 5]; g.beginPath(); g.ellipse(cx + Math.cos(a) * 30, h / 2 + Math.sin(a) * 14, 16, 9, a, 0, 7); g.fill(); }
      g.fillStyle = '#f2c33d'; g.beginPath(); g.arc(cx, h / 2, 11, 0, 7); g.fill();
      g.fillStyle = '#e03a3e'; g.beginPath(); g.arc(cx, h / 2, 5, 0, 7); g.fill();
      g.restore()
    });
  });
}
/** 一樓正面：米色牆、四扇鐵窗、中間一扇門 */
function groundFrontTex() {
  return k.paint(512, 96, (g, w, h) => {
    g.fillStyle = '#ece3cf'; g.fillRect(0, 0, w, h);
    const win = x => { g.fillStyle = '#3c4148'; g.fillRect(x, 26, 54, 44); g.strokeStyle = '#d9d4c6'; g.lineWidth = 3; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x + i * 11, 26); g.lineTo(x + i * 11, 70); g.stroke(); } g.beginPath(); g.moveTo(x, 48); g.lineTo(x + 54, 48); g.stroke(); };
    [70, 150, 310, 390].forEach(win);
    g.fillStyle = '#25282c'; g.fillRect(226, 18, 60, h - 18);
  });
}
/** 中間牆面的布條：白底、NCCU 字樣、紅黑色的抽象校徽（原創圖樣） */
function bannerTex() {
  return k.paint(256, 320, (g, w, h) => {
    g.fillStyle = '#f7f6f2'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1e2026'; g.font = '900 72px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('NCCU', w / 2, 92);
    g.fillStyle = '#1e2026'; g.beginPath(); g.moveTo(w / 2, 120); g.lineTo(w / 2 + 62, 150); g.lineTo(w / 2 + 50, 240); g.lineTo(w / 2, 290); g.lineTo(w / 2 - 50, 240); g.lineTo(w / 2 - 62, 150); g.closePath(); g.fill();
    g.fillStyle = '#c8323a'; g.beginPath(); g.moveTo(w / 2, 140); g.lineTo(w / 2 + 44, 162); g.lineTo(w / 2 + 34, 232); g.lineTo(w / 2, 270); g.lineTo(w / 2 - 34, 232); g.lineTo(w / 2 - 44, 162); g.closePath(); g.fill();
    g.fillStyle = '#f7f6f2'; g.beginPath(); g.moveTo(w / 2 - 6, 160); g.quadraticCurveTo(w / 2 + 30, 200, w / 2 - 4, 252); g.quadraticCurveTo(w / 2 + 6, 205, w / 2 - 20, 175); g.closePath(); g.fill();
  });
}


 const fascia=fasciaTex();
 t.box(0,h*.49,-d/2,w,h*.98,d,cream,.04,.115);
 t.box(0,h-.182,-d/2,w+.26,.364,d+.37,'#e8decb',.028,.079);
 t.pane(0,h*.49,.022,w-.19,h*.96,groundFrontTex());
 // 第一段 1190、1206、1210 秒，兩側逐級抬升，中央保留隊徽與酒紅色窗帶。
 const deck=1.69,sd=d-1.66,stairs=15,rows=8,rowDepth=(d-deck-.64)/rows,rise=.265;
 for(let i=0;i<rows;i++){
  const y=rise*(i+1);
  t.box(0,h+y/2,-deck-(i+.5)*rowDepth,w-.98,y,rowDepth+.008,'#c8c7be',.009);
  t.box(0,h+y,-deck-(i+.056)*rowDepth,w-.98,.044,.083,white)
 }
 // 留出後排上方二側的採光縫，入口走道能直達中央隊徽下方。
 t.box(0,5.065,-d+.331,w-.98,1.031,.636,'#d9d6ca',.021);
 t.box(0,5.776,-d+1.444,3.74,3.765,2.03,'#ebe6dc',.03,.067);
 t.pane(0,5.999,-d+2.491,2.062,2.151,bannerTex());
 t.box(0,4.667,-d+2.503,3.71,.821,.123,'#8e506a',.011);
 for(let j=-2;j<=2;j++)t.box(.906*j,4.667,-d+2.57,.037,.821,.055,stone);
 t.wall(0,-d+.337,w-.95,.653);
 t.wall(0,-d+1.5,3.77,2.125);
 // 正面外梯實拍向中間落地。保留原模型的兩條側梯作背面進出。
 const stairFoot=2.723,run=w/2-stairFoot,step=run/stairs,frontDepth=1.533;
 t.flat(0,.034,1.62,w+5.07,3.275,'#cac8bb');
 for(const side of [-1,1]){
  for(const [u,v] of [[2.071,-5.1],[5.72,-2.159],[5.72,-7.997]]){
   t.box(side*u,5.02,v,.382,4.55,.43,white,.019,.032);
   t.wall(side*u,v,.4,.446)
  }
  for(let j=1;j<=stairs;j++){
   const y=j*h/stairs;
   t.box(side*(stairFoot+(j-.5)*step),y-.121,frontDepth/2,step,.242,frontDepth,j%2?'#dddcd1':'#f1eee2',.008)
  }
  t.box(side*(w/2+.78),h/2,frontDepth/2,1.56,h,frontDepth,cream,.011);
  t.wall(side*((stairFoot+w/2)/2+.78+step),frontDepth,run+1.56-2*step,.09);
  const rail=t.box(side*(stairFoot+run/2+step),h/2+h/stairs+.874,frontDepth,.065,.066,Math.hypot(run,h)*(1-2/stairs),iron);
  rail.rotation.set(-Math.atan2(h,run),t.a+side*PI/2,0,'YXZ');
  for(let j=0;j<=7;j++){
   const fraction=(2+(stairs-2)*j/7)/stairs,y=fraction*h+.447;
   t.box(side*(stairFoot+fraction*run),y,frontDepth,.045,.912,.045,stone)
  }
  t.box(side*(w/2+.78),h+.884,frontDepth,1.584,.062,.071,iron);
  t.box(side*(w/2+1.53),h+.871,.034,.063,.061,frontDepth*2,iron);
  t.wall(side*(w/2+1.53),frontDepth/2,.094,frontDepth);
  for(const v of [-1.29,.021,1.519])t.box(side*(w/2+1.53),h+.436,v,.056,.859,.061,stone);
  // 窗下低凳、角錐、旗桿及田徑場白欄。
  t.box(side*1.391,.388,.33,.974,.089,.429,wood,.01,.043);
  t.wall(side*1.391,.33,.974,.429);
  for(const dx of [-.392,.392])t.box(side*1.391+dx,.183,.34,.096,.366,.328,'#95643f');
  for(let j=0;j<2;j++){
   const u=side*(5.374+j*.45),[x,z]=t.p(u,1.789);
   t.box(u,.077,1.789,.368,.092,.376,iron);
   k.cyl(x,.347,z,.035,.15,.47,'#ef643c',.009,8);
   k.cyl(x,.393,z,.079,.097,.091,white,0,8);
   t.wall(u,1.789,.36,.37)
  }
  t.stick(side*10.812,-.085,4.146,.049,8.284,white);
  t.wall(side*10.812,-.085,.126,.126);
  t.box(side*10.833,.867,.307,4.881,.065,.084,white);
  t.box(side*10.833,.383,.307,4.881,.061,.072,white);
  for(let j=0;j<=3;j++)t.box(side*(8.412+j*1.614),.451,.307,.066,.897,.078,white);
  t.wall(side*10.833,.307,4.881,.078);
  const edge=(w/2+.77)*side;
  for(let j=1;j<=stairs;j++){
   const y=j*h/stairs;
   t.box(edge,y/2,-d+(j-.5)*sd/stairs,1.56,y,sd/stairs,j%2?'#e6e2d6':'#dbd7cb',.009)
  }
  t.box(edge,h/2,-.83,1.56,h,1.67,gray,.014);
  t.wall(edge+side*.735,-d*.5,.092,d);
  t.wall(side*(w/2-.05),-(d+1.88)/2,.13,d-1.88);
  for(let i=0;i<=5;i++)t.box(edge+side*.735,.45+i*h/5,-d+i*sd/5,.075,.9,.075,iron);
  t.box(edge+side*.735,h/2+.88,-d+sd/2,.08,.089,Math.hypot(sd,h),stone).rotation.set(-Math.atan2(h,sd),t.a,0,'YXZ');
 }
 for (const l of [.45,.83])t.box(0,h+l,.104,w,.066,.068,stone);
 t.wall(0,.104,w,.107);
 for(let j=-13;j<=13;j++)t.box(j*w/26,h+.42,.105,.055,.84,.061,stone);
 t.box(0,7.69,-3.41,13.24,1.16,10.67,'#e8e4da',.053,.134);
 // 司令台保留紅色簷帶，屋頂深灰防水面在淺色收邊內。
 t.flat(0,8.281,-3.41,12.87,10.31,'#535665');
 t.pane(0,7.71,1.941,13.11,1.04,fascia);
 for(let n=-2;n<=2;n++)t.box(n*(Math.abs(n)===2?2.863:2.071),7,-3.41,.184,.27,10.61,cream);
 for(let n=-1;n<=1;n++)t.box(0,7.02,-3.41+n*3,13.22,.23,.17,cream);
 k.floor((x,z)=>{
   const [u,v]=t.local(x,z);
   if(v>frontDepth||v< -d||Math.abs(u)>w/2+1.55)return 0;
   if(v>0)return Math.abs(u)<stairFoot?0:h*Math.min(stairs,Math.floor((Math.abs(u)-stairFoot)/step)+1)/stairs;
   if(Math.abs(u)>w/2)return h*Math.min(stairs,Math.floor((v+d)*stairs/sd)+1)/stairs;
   return h+rise*Math.min(rows,Math.max(0,Math.floor((-v-deck)/rowDepth)+1))
 })
}

function tennis(k,p,greenMesh,net){
 base(k,p[0],.104,'#bf6b70');
 const court=k.paint(256,512,(g,w,h)=>{
  g.fillStyle='#83b68a';g.fillRect(0,0,w,h);
  g.strokeStyle=white;g.lineWidth=3;g.strokeRect(7,8,242,496);g.strokeRect(37,8,182,496);
  g.strokeRect(37,122,182,268);g.beginPath();g.moveTo(128,122);g.lineTo(128,390);g.stroke()
 });
 for(let i=1;i<4;i++){
  const corners=p[i],w=gap(corners[0],corners[1]),d=gap(corners[1],corners[2]),t=frame(k,...center(corners),angle(corners[0],corners[1]));
  if(i===3){
   // 底端斜界內僅容納半面練習區。
   t.flat(0,.12,-.62,w-.82,d-1.01,'#83b68a');
   t.flat(0,.126,-.62,w-.85,.082,white);
   for(const side of [-1,1])t.flat((w/2-.66)*side,.125,-.62,.078,d-.98,white);
   t.flat(0,.125,-d/4,.078,d/2-.59,white);
   t.flat(0,.126,-d/2+.29,w-.86,.081,white);
   t.box(-.57,1.305,d/2-1.64,w-1.67,2.55,.23,'#478166',.018,.057);
   t.box(-.57,.977,d/2-1.78,w-1.67,.06,.06,white);
   t.wall(-.57,d/2-1.64,w-1.67,.24);continue
  }
  t.flat(0,.123,0,w,d,court);
  t.pane(0,.53,0,w+.63,.82,net);t.box(0,.944,0,w+.67,.055,.056,white);
  for(const s of [-1,1])t.stick(s*(w+.65)/2,0,.61,.072,1,iron);
  t.wall(0,0,w+.76,.12);
 }
 const [a,b,c,d]=p[0];
 for(const [u,v] of [[a,mid(a,b,.457)],[mid(a,b,.591),b],[b,c],[c,d],[d,a]]){
  fence(k,between(k,u,v),gap(u,v),3.04,.105,greenMesh,green)
 }
}
function basketball(k,p){
 const court=k.paint(256,512,(g,w,h)=>{
  g.fillStyle='#46988f';g.fillRect(0,0,w,h);
  g.fillStyle='#548fbc';g.fillRect(12,17,232,478);
  g.strokeStyle=white;g.lineWidth=2.1;g.strokeRect(12,17,232,478);
  g.beginPath();g.moveTo(12,h/2);g.lineTo(w-12,h/2);g.stroke();
  g.beginPath();g.arc(128,256,29,0,2*PI);g.stroke();
  for(let i=0;i<2;i++){
   g.fillStyle='#569e8a';g.fillRect(90,17,76,105);g.strokeRect(90,17,76,105);
   g.beginPath();g.arc(128,122,28,0,PI*2);g.stroke();
   g.beginPath();g.moveTo(25,17);g.arc(128,53,103,PI,0,true);g.lineTo(231,17);g.stroke();
   g.translate(w,h);g.rotate(PI)
  }
 });
 for(const corners of p){
  const w=gap(corners[0],corners[1]),d=gap(corners[1],corners[2]),t=frame(k,...center(corners),angle(corners[0],corners[1]));
  base(k,corners,.144,green);t.flat(0,.151,0,w,d,court);
  for(const s of [-1,1]){
   const v=s*d/2;
   t.stick(0,v,1.73,.106,3.26,green,.009);t.wall(0,v,.28,.28);
   t.box(0,3.15,v-.89*s,.123,.126,1.81,green);
   t.box(0,3.16,v-1.76*s,1.84,1.14,.135,white,.013,.055);
   t.box(0,3.02,v-1.84*s,.78,.55,.04,red);t.box(0,3.02,v-1.88*s,.68,.45,.036,white);
   t.stick(0,v-2.07*s,2.8,.242,.064,red,0,12);
   t.stick(0,v-2.07*s,2.645,.179,.27,cream,0,9)
  }
  // 中線對著堤腳來的步道，座椅沿邊線往底線退。
  seat(frame(k,...t.p(w/2+1.44,4.8),t.a+PI/2),0,.015,0,2.45)
 }
}
function baseball(k,p,mesh){
 base(k,p[0],.112,'#71b451');base(k,p[1],.152,'#cb7952');
 const t=frame(k,-155.5,161.4,-.038),r=12.34;
 t.flat(0,.16,r,14.88,14.88,'#7ab954').rotation.set(-PI/2,t.a+PI*.25,0,'YXZ');
 for(const s of [-1,1]){
  const a=t.p(0,0),b=t.p(s*36,36),line=between(k,a,b);
  line.flat(0,.167,0,gap(a,b),.118,white);
  t.flat(s*r,.174,r,.64,.64,white);
  // 棚在紅土與步道之間，椅背靠外圈。兩側的紅土輪廓不對稱。
  const dug=frame(k,...t.p(s<0?-21.4:23.5,12),t.a+s*PI/2+(s>0?.25:0));
  base(k,[dug.p(-4.4,-1.5),dug.p(4.4,-1.5),dug.p(4.4,1.5),dug.p(-4.4,1.5)],.12,stone);
  dug.box(0,2.53,0,8.52,.26,2.73,blue,.02,.094);
  for(const u of [-3.88,3.88])for(const v of [-1,1]){dug.box(u,1.27,v,.12,2.55,.12,white);dug.wall(u,v,.12,.12)}
  seat(dug,0,.12,0,6.72)
 }
 t.flat(0,.177,0,.57,.61,white);t.flat(0,.17,r*2,.62,.62,white);
 t.stick(0,r,.172,1.79,.055,'#d79b6d',0,18);t.flat(0,.206,r,.65,.19,white);
 fence(k,frame(k,...t.p(0,-6.4),t.a),15.66,4.93,.142,mesh,green);
 for(const s of [-1,1]){
  t.box(s*4.66,3.5,92,.28,7,.36,iron);
  k.wall(...t.p(s*4.66,92),.28,.36,t.a,{top:7})
 }
 t.box(0,6.6,92,12.7,4.28,.39,'#285e61',.031,.098);
 k.wall(...t.p(0,92),12.7,.39,t.a,{bottom:4.46,top:8.74});
 t.pane(0,7.36,91.785,11.91,1.41,k.text('NCCU   1 2 3 4 5 6 7 8 9   R H E',null,white,512,72),true)
}
function gymCourt(k,[p]){
 // 淺綠籃排共用場貼著南側附翼，靠外環路的一端沿原輪廓收窄。
 base(k,p,.144,'#83bf99');
 const t=frame(k,-43.91,159.95,.62);
 const court=k.paint(512,256,g=>{
   g.fillStyle='#83bf99';g.fillRect(0,0,512,256);
   g.strokeStyle=white;g.lineWidth=2.3;
   g.strokeRect(6,6,500,244);
   g.beginPath();g.arc(256,128,34,0,2*PI);g.stroke();
   for(let i=0;i<2;i++){
     g.strokeRect(6,84,101,88);
     g.beginPath();g.arc(107,128,33,0,2*PI);g.stroke();
     g.beginPath();g.moveTo(6,17);g.arc(40,128,111,-PI/2,PI/2);g.lineTo(6,239);g.stroke();
     g.translate(512,256);g.rotate(PI)
   }
   g.strokeStyle='#f5e7a1';g.lineWidth=1.85;
   g.strokeRect(94,47,324,162);
   for(const x of [202,256,310]){
     g.beginPath();g.moveTo(x,47);g.lineTo(x,209);g.stroke()
   }
   g.fillStyle=white;g.fillRect(255,6,2,244)
 });
 t.flat(1.49,.157,.27,25.8,12.9,court)

}

export function sports(k,buildings){
 const mesh=lattice(k,green),net=lattice(k,iron,false);
 for(const b of buildings){
  const parts=b.parts.map(t=>t.p.map(k.xy));
  k.zone(b.name);
  switch(b.code){
   case 'B06':tennis(k,parts,mesh,net);break;
   case 'B12':pavilion(k,parts);break;
   case 'B26':roman(k,parts);break;
   case 'B29':track(k,parts,net);break;
   case 'B30':stand(k,parts);break;
   case 'B31':corridor(k,parts);break;
   case 'B32':basketball(k,parts);break;
   case 'B33':baseball(k,parts,mesh);break;
   case 'B35':gymCourt(k,parts);break;
  }
 }
}
