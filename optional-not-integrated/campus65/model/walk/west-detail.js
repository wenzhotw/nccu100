// 西區立面。先用白模的外側牆線建立局部座標，整張校園最後再統一縮成 65％。
import * as T from 'three';
import {scene} from '../src/core/engine.js';
import {GRAD,outline,toon} from '../src/render/kit.js';
import {createDarenHall} from '../src/world/buildings/daren-hall/model.js';
import {DAREN,localHeightAt as renHeight} from '../src/world/buildings/daren-hall/layout.js';
import {createLohasHall} from '../src/world/buildings/lohas-hall/model.js';
import {LOHAS,localCollisionBoxes} from '../src/world/buildings/lohas-hall/layout.js';
import {fit,hit} from './kit.js';
import {jiyingFacades} from './jiying.js';
import {face,ivory,rim,serif,signs,slate,stone} from './west-kit.js';
import {dayong} from './buildings/dayong-hall/index.js';
import {dazhi} from './buildings/dazhi-hall/index.js';
import {journalism} from './buildings/journalism-hall/index.js';
import {fengyu} from './buildings/fengyu-hall/index.js';

// 原作已將零件分成實例。這裡保留每一塊的矩陣與原來的貼圖，交給預覽的區塊烘焙。
function partsOf(model){
 const pieces=[];
 for(const m of model.children){
  if(!m.isInstancedMesh){pieces.push(m);continue}
  for(let i=0;i<m.count;i++){
   const part=new T.Mesh(m.geometry,m.material);
   part.castShadow=m.castShadow;part.receiveShadow=m.receiveShadow;
   m.getMatrixAt(i,part.matrix);part.matrix.decompose(part.position,part.quaternion,part.scale);pieces.push(part)
  }
 }
 return pieces
}
const materialFactory=(c,extra)=>extra?new T.MeshToonMaterial({color:c,gradientMap:GRAD,...extra}):toon(c);
function mount(list,F,U,V,H){
 fit(()=>scene.add(...list),v=>{
  const u=U(v.x),f=V(v.z);
  return v.set(F.X(u,f),H(v.y),F.Z(u,f))
 })
}
function daren(k,b,p){
 const F=face(k,b,0,0),side=face(k,b,0,1),sx=F.w/DAREN.width,sy=F.h/DAREN.height,sz=side.w/DAREN.depth;
 // 主體從後牆伸到白模前緣，階梯獨立保留前方步道淨寬。
 const U=x=>x*sx,V=z=>(z-3.5)*(z>3.5?.89:sz),H=y=>y*sy;
 // 河側端牆在空拍第八張是連續外牆。僅移除原模型推估的西側整排窗。
 const hall=partsOf(createDarenHall({materialFactory}));
 mount(hall.filter(part=>part.name!=='左側簡化窗紋'),F,U,V,H);
 function stop(x0,x1,z0,z1){F.W(U((x0+x1)/2),(V(z0)+V(z1))/2,U(x1-x0),V(z1)-V(z0))}
 stop(-13,13,-3.5,2.64);
 for(const s of signs){
  stop(7.95*s-5.05,7.95*s+5.05,2.64,3.83);
  stop(2.55*s-.23,2.55*s+.23,2.92,3.64);
  stop(3.14*s-.17,3.14*s+.17,3.5,DAREN.stairStart)
 }
 k.floor((x,z)=>{
  if(Math.abs(x-F.cx)>5.1||Math.abs(z-F.cz)>7)return 0;
  const [u,v]=F.local(x,z);return H(renHeight(u/sx,3.5+v/(v>0?.89:sz))||0)
 });
 F.A(0,.035,6.297,10.48,4.074,'#ded3bc');
 // 第一段 366、387、390 秒。原有九階與門廊加上深色格柵、系牌與木色天花。
 const {B,P,W}=F,wood='#755642',trim='#524b47';
 const steel=p.make('橫格柵',128,64,R=>{
  R('#77898d',0,0,128,64);for(let j=0;j<5;j++)R('#4a5057',0,3+13*j,128,5)
 });
 for(const s of signs){
  for(let j=0;j<3;j++){
   const x=U(s*(4.875+j*3.25));
   P(x,H(1.338),.429,U(3.23),.672,steel);
   if(j===1)continue;
   for(const y of [4.51,7.51])for(let i=0;i<5;i++){
    B(x+s*1.777,H(y)+i*.133,.378,1.69,.05,.31,trim)
   }
  }
  B(U(s*2.55),H(4.69),.139,U(.451),H(3.106),.134,trim,.011);
  for(let j=0;j<6;j++)B(U(s*2.55),H(3.2+j*.148),.221,U(.454),.025,.023,stone)
 }
 B(U(-2.55),H(4.87),.241,.635,1.681,.135,'#53413c',.012,.031);
 F.label(U(-2.55),H(4.87),.329,.471,1.513,'資訊科學系','#f5cc70');
 // 2025 年街景與影片 387 秒的門鈴及斜牆內緣不鏽鋼扶手。
 k.near(48,()=>{
  const u=U(2.55);
  k.ball(F.X(u,.239),H(5.04),F.Z(u,.239),.115,.154,.114,'#be3939');
  const start=V(DAREN.stairStart),end=V(DAREN.stairEnd),rise=H(3.35);
  for(const s of signs){
   const x=U(s*2.91);
   const handle=B(x,H(2.265)+.142,(start+end)/2,.066,.073,Math.hypot(start-end,rise),'#ccd3d1');
   handle.rotation.order='YXZ';handle.rotation.x=Math.atan2(rise,start-end);
   for(const t of [.11,.5,.89])B(U(s*2.979),H(.59)+.08+rise*t,start+(end-start)*t,U(.177),.135,.061,rim)
  }
 });
 B(0,H(5.75),.613,7.91,.212,3.06,wood,.015,.041);
 B(0,H(5.91),2.081,7.934,.172,.17,'#91a880',.012);
 const grid=p.make('門廊天花',256,128,(R,g)=>{
  R(wood,0,0,256,128);
  for(const x of [55,201])R('#bb9f80',x,0,1,128);
  for(const z of [36,92])R('#bb9f80',0,z,256,2);
  for(const [x,z] of [[55,36],[201,36],[55,92],[201,92],[128,64]]){
   g.fillStyle='#fff6dc';g.beginPath();g.arc(x,z,x===128?7:4,0,Math.PI*2);g.fill()
  }
 });
 P(0,H(5.75)-.117,.613,7.87,3.006,grid).rotation.set(Math.PI/2,F.a,0,'YXZ');
 for(let i=0;i<6;i++)B(0,H(11.12)+i*.114,.537,12.38,.062,.462,trim);
 for(const s of signs)for(let j=0;j<2;j++){
  const u=s*(8.191+j*8.29);
  B(u,.272,3.4,6.87,.513,.729,'#bfc2b6',.024,.096);W(u,3.4,6.87,.729);
  B(u,.454,2.725,6.811,.621,.903,j?'#74ae55':'#5ca34d',.02,.16)
 }
}
function lohas(k,b){
 const main=face(k,b,0,1),east=face(k,b,0,2),west=face(k,b,1,0),low=[],tower=[];
 for(const part of partsOf(createLohasHall({materialFactory}))){
  // 校門側另有獨立玻璃翼與柱廊，B16 只取彩窗長棟與西塔。
  if(part.position.x<LOHAS.wingRight||part.name==='西端入口館名')continue;
  if(part.geometry.type==='BoxGeometry'&&Math.min(...part.scale.toArray())>.24)outline(part,0).scale.set(...part.scale.toArray().map(v=>1+.045/v));
  (part.position.x>8.5?tower:low).push(part)
 }
 function place(F,pieces,x0,x1,front,back,depth,height){
  const sx=F.w/(x1-x0),sz=depth/(back-front);
  // 兩個量體各自對齊白模前緣，保留底樓和門的淨高。
  const U=x=>((x1+x0)/2-x)*sx,V=z=>(front-z)*sz;
  const H=y=>y<2.48?y:2.48+(y-2.48)*(F.h-2.48)/(height-2.48);
  mount(pieces,F,U,V,H);
  for(const [xL,xR,zL,zR] of localCollisionBoxes()){
   if(xL>=x1||xR<=x0)continue;
   F.W(U((xL+xR)/2),V((zL+zR)/2),(xR-xL)*sx,(zR-zL)*sz)
  }
 }
 place(main,low,LOHAS.wingRight,8.5,LOHAS.front,LOHAS.back,east.w,LOHAS.height);
 place(west,tower,8.5,13,-5.55,5.0,face(k,b,1,1).w,LOHAS.towerHeight);
 // 依空照小機房角點直接收頂。
 const roof=b.parts[2];k.poly(roof.p.map(k.xy),main.h,roof.h*.8,'#d8dfd8');
 // 2023 年 5 月校門側實景。中文與三行英文同列在端牆，正面彩窗保留整排。
 const l=-east.w/2+.34;
 east.label(l+.51,7.811,.068,1.07,3.006,'樂活館','#35494b','"Noto Sans TC",sans-serif');
 const latin=k.paint(320,240,g=>{
  g.font='800 69px Arial,sans-serif';g.textAlign='left';
  ['Student','Club','Center'].forEach((word,i)=>{
   g.fillStyle=['#316e9d','#bc454d','#c3a345'][i];g.fillText(word,9,65+78*i,302)
  })
 },false,true);
 east.P(l+1.29,5.81,.077,2.54,1.865,latin)
}

// 窗格與反光帶依原作的配色一次繪製，遮陽板、梁柱與外機保留近景厚度。
function palette(k){
 const cache=new Map();
 function make(id,w,h,draw,lit=true){
  if(!cache.has(id))cache.set(id,k.paint(w,h,(g,w,h)=>{
   const rect=(color,...args)=>{g.fillStyle=color;g.fillRect(...args)};
   draw(rect,g,w,h)
  },lit));
  return cache.get(id)
 }
 const glass=(frames=4,col=ivory,base='#668899',height=.7)=>make('窗'+[frames,col,base,height],256,128,R=>{
  R(col,0,0,256,128);
  const dx=250/frames;
  for(let j=0;j<frames;j++){
   const x=5+j*dx;
   R(j%3===1?'#73909e':base,x,5,dx-4,118);
   R('rgba(255,255,255,.25)',x,5,dx-4,23);
   R('#b0c9cc',x,8,dx-4,11);
   R(col,x,128*(1-height),dx-4,4)
  }
 });
 const door=make('門',256,128,R=>{
  R('#bbc6c4',0,0,256,128);
  for(let i=0;i<4;i++){
   const x=i*63+5;
   R(i%3?'#456074':'#506f7d',x,4,57,116);
   R('#8aaab6',x,4,57,21);R('#b8c6c6',x,25,57,3);R('#bbc6c4',x,73,57,4)
  }
  R('#f3dca8',116,58,3,29);R('#f3dca8',138,58,3,29)
 });
 const vents=make('外機',96,48,(R,g)=>{
  R('#e9e6da',0,0,96,48);R('#adb9b3',6,6,41,36);R('#718e9d',74,6,14,5);
  for(let j=0;j<6;j++)R('#788180',56,16+j*4,33,2);
  for(let j=0;j<5;j++){g.fillStyle=j%2?'#98a6a6':'#657683';g.beginPath();g.arc(26,24,17-j*3.13,0,Math.PI*2);g.fill()}
 });
 function ac(F,u,y,d=.12){
  k.near(68,()=>{
   F.B(u,y,d+.19,.94,.48,.38,'#e9e6da',.015,.046);
   F.P(u,y,d+.391,.9,.45,vents)
  })
 }
 return {glass,door,ac,make}
}
// 空拍中集英樓各翼的平屋頂由同一道折線女兒牆包圍，管路從小機房轉向兩側。
function jiyingRoof(k,b){
 const {cyl}=k;
 for(let j=0;j<b.parts[0].p.length;j++){
  const {B,h,w}=face(k,b,0,j);
  B(0,h+.286,.021,w+.157,.482,.179,j===4||j===5?ivory:'#bda58b',.014);
  B(0,h+.56,.021,w+.19,.088,.214,'#e2dace')
 }
 const y=b.parts[0].h*.8+.078;
 // 集英樓長軸相對四維道旋轉，機房和管溝仍沿各自的屋面方向排列。
 const top=face(k,b,0,3),[x0,z0]=top.local(-80,-85);
 function B(x,h,z,w,b,d,col,r=0){
  top.B(x0+x,y+h,z0+z,w,b,d,col,r)
 }
 B(2.11,.62,-2.18,2.15,1.24,1.92,'#d9d4cb',.027);
 B(2.11,1.31,-2.18,2.36,.141,2.12,ivory,.013);
 B(2.11,1.41,-2.18,2.02,.079,1.81,rim);
 for(const [x,z,w,d] of [[-1.34,-1.99,5.08,.2],[-3.82,-.23,.2,3.44],[.66,1.41,9.09,.2],[5.14,-1,.2,4.96]]){
  B(x,.127,z,w,.263,d,'#dedfd0');
 }
 for(const x of [-6.68,-5.34]){
  B(x,.28,1.42,1.17,.52,1.26,'#90979b',.019);
  const u=top.X(x0+x,z0+1.42),v=top.Z(x0+x,z0+1.42);
  cyl(u,y+.57,v,.439,.439,.11,slate,0,10);
  cyl(u,y+.66,v,.12,.12,.125,stone,0,8)
 }
}

function jiying(k,b,p){
 jiyingRoof(k,b);
 jiyingFacades(k,p,j=>face(k,b,0,j));
}

export function westDetail(k,D){
 const create={5:fengyu,16:lohas,21:daren,22:dazhi,23:dayong,24:jiying,25:journalism};
 const paint=palette(k);
 for(const b of D.buildings){
  const fn=create[+b.code.slice(1)];
  if(!fn)continue;
  k.zone(b.name);
  fn(k,b,paint)
 }
 // 大智樓南面與玫苑鋸齒牆前的樹叢，留出店屋後巷及集英樓支路。
 // 羅馬廣場弧牆後方保留中間的出口，樹幹在草地內，不延伸到跑道。
 k.zone('玫苑與羅馬廣場樹帶');
 for(const [x,z,s] of [
  [-103,-111.4,1.45],[-98,-116,1.52],
  [-78,-115,1.43],[-70,-115,1.49],[-112.38,-68,1.45],
  [-62,-3.37,1.37],[-54.2,-4.82,1.26],[-43,-5.13,1.41],[-36.8,-9.43,1.33]
 ])if(!hit(x,z,1.67))k.tree(x,z,s)
}
