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

const ivory='#f4f3e9',stone='#d9d6c9',rim='#9a9f9a',slate='#405868',gold='#ceac70';
const serif='"Noto Serif TC","Songti TC",serif';
const signs=[-1,1];
function face(k,b,id,j,last=j+1){
 const t=b.parts[id],p=t.p.map(k.xy);
 if(p.reduce((sum,[x,z],i)=>sum+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)>0)p.reverse();
 const [x,z]=p[j],[u,v]=p[last%p.length],width=Math.hypot(x-u,z-v);
 const a=Math.atan2(z-v,u-x),c=Math.cos(a),s=Math.sin(a),cx=(x+u)/2,cz=(z+v)/2;
 const X=(l,f)=>cx+c*l+s*f,Z=(l,f)=>cz-s*l+c*f;
 const local=(x,z)=>[c*(x-cx)-s*(z-cz),s*(x-cx)+c*(z-cz)];
 const B=(l,y,f,w,h,d,col,o=0,r=0)=>k.box(X(l,f),y,Z(l,f),w,h,d,col,o,r,a);
 const P=(l,y,f,w,h,col)=>k.plane(X(l,f),y,Z(l,f),w,h,col,a);
 const W=(l,f,w,d)=>k.wall(X(l,f),Z(l,f),w,d,a);
 const A=(l,y,f,w,d,col)=>k.flat(X(l,f),y,Z(l,f),w,d,col,a);
 function label(l,y,f,w,h,name,col=ivory,font=serif){
  P(l,y,f,w,h,k.text(name,null,col,h>w?128:512,h>w?512:128,font))
 }
 function steps(l,w,tread,count,step,landing=0){
  const d=tread*count+landing;
  if(landing)B(l,count*step/2,landing/2,w,step*count,landing,stone,.012);
  for(let i=0;i<count;i++){
   const y=(count-i)*step;
   B(l,y/2,landing+(i+.5)*tread,w,y,tread,i%2?'#bdb9ae':'#cbc7bc',.009);
   B(l,y-.025,landing+(i+1)*tread,w-.09,.05,.035,ivory)
  }
  k.floor((x,z)=>{
   if(Math.abs(x-cx)>d+w||Math.abs(z-cz)>d+w)return 0;
   const [u,f]=local(x,z);
   return f<0||f>d||Math.abs(u-l)>w/2?0:step*(count-Math.max(0,Math.floor((f-landing)/tread)))
  })
 }
 return {a,cx,cz,X,Z,local,B,P,W,A,label,steps,w:width,h:t.h*.8}
}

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
function dazhi(k,b,p){
 const F=face(k,b,0,0),{B,P,W,w,h,label}=F;
 const cap='#485f6d',rib='#858e8d',side=4.54,mid=w-side*2,dx=mid/10,h0=3.25,fl=(h-h0-.35)/3;
 const window=p.glass(3,'#576777','#75909d');
 for(let i=0;i<10;i++){
  const x=dx*(i-4.5);
  for(let r=0;r<3;r++){
   const y=h0+r*fl;
   P(x,y+fl*.554,.046,dx-.29,fl*.63,window);
   if([2,4,5,7].includes(i)&&(r+i)%3!==0)p.ac(F,x+(i%2?.25:-.25),y+.31);
  }
 }
 for(let i=0;i<=10;i++)B(dx*(i-5),(h+h0)*.5,.14,.18,h-h0,.28,rib,.012);
 for(let r=0;r<3;r++){
  const y=h0+r*fl;
  B(0,y+.568,.16,mid,.128,.34,ivory,.01);
  B(0,y+fl-.1,.19,mid,.22,.41,stone,.015);
  for(const s of signs)for(const t of signs){
   const beam=B(s*4*dx+t*.46*dx,y+fl/2,.45,.264,Math.hypot(fl,.92*dx),.39,'#e1e4db',.017);
   beam.rotation.order='YXZ';beam.rotation.z=-Math.atan2(t*.92*dx,fl)
  }
 }
 for(const s of signs){
  const x=s*(w-side)/2;
  B(x,h/2,.2,side,h,.5,'#e6e5db',.038,.055);W(x,.2,side,.5);
  const base=s>0?h/4:0;
  P(x,(h+base)/2,.463,side*.65,h-base-.8,p.glass(3,slate,'#8da3af'));
  for(let r=s>0?1:0;r<4;r++)B(x,.53+r*h/4,.54,side*.71,.166,.37,ivory,.013);
  B(x,h-.25,-1.55,side+.05,.92,3.53,stone,.036);
  B(x,h+.176,-1.55,side+.24,.164,3.69,rim,.013);
  for(const f of [.98,.636,.307]){
   const u=s*mid*f/2;
   B(u,1.45,.19,.49,2.9,.47,ivory,.026);
   B(u,.28,.24,.58,.56,.58,'#bdc1b8',.018);
   B(u,2.66,.22,.8,.39,.72,ivory,.024,.057);
   W(u,.23,.58,.58)
  }
 }
 B(0,h-.13,.14,w+.25,.3,.71,stone,.023);
 B(0,2.99,.62,mid+.1,.39,1.3,ivory,.03);
 B(0,3.18,.61,mid+.1,.103,1.36,rim,.008);
 for(const i of [-2,-1,1])P(Math.sign(i)*(Math.abs(i)+.46)*mid/6,1.56,.035,mid/6-.86,1.82,window);
 B(0,1.47,.238,6.77,2.94,.46,'#b67462',.034,.056);W(0,.23,6.77,.46);
 P(0,1.36,.483,5.87,2.62,p.door);
 B(0,2.89,1.03,7.13,.26,2.13,ivory,.02);
 B(0,3.25,1.98,7.16,.69,.24,cap,.017);
 B(0,3.61,1.98,7.23,.111,.32,gold,.009);
 label(0,3.25,2.113,3.36,.676,'大智樓','#fff7dc');
 // 街景樹蔭下不清楚的小指示牌，文字取自第一段影片 263 秒。
 const direction=p.make('大智側門吊牌',192,72,(R,g)=>{
  R('#82786d',0,0,192,72);R('#f3f1e5',3,3,186,66);
  g.fillStyle='#313b43';g.font='800 30px '+serif;g.textAlign='center';
  g.fillText('化妝室',112,38);g.font='600 15px Arial,sans-serif';g.fillText('Restroom',112,58);
  for(let i=0;i<2;i++){R(i?'#bc5148':'#496591',10+i*17,23,12,12);R(i?'#bc5148':'#496591',10+i*17,38,12,15)}
 });
 // 從外梯轉入樹下，先見東端的化妝室側門和梯間，再沿著黃緣石到主入口。
 const sideDoor=dx*5.5,green='#2f6856';
 B(sideDoor,2.49,1.407,.047,.334,.83,'#aaa59b');
 for(const s of signs)P(sideDoor+s*.032,2.49,1.407,.811,.321,direction).rotation.y=F.a+s*Math.PI/2;
 P(sideDoor-.899,1.18,.472,1.414,2.3,p.door);
 // 04:24，門左是玻璃雙扇，右為有深綠梯牆的內梯。退縮深度在白模外牆內壓縮。
 B(sideDoor+1.105,1.281,.477,1.945,2.503,.039,'#304044');
 for(let i=0;i<12;i++)B(sideDoor+.269+i*.15,1.66,.501,.029,1.47,.026,'#56635d');
 // 兩側牆裙在入口是水平的，上緣再沿斜扶手上升。
 const profile=new T.Shape();
 profile.moveTo(-.33,-.97);profile.lineTo(.33,-.97);profile.lineTo(.33,-.08);
 profile.lineTo(.209,-.08);profile.lineTo(-.33,.908);profile.closePath();
 const skirt=new T.ExtrudeGeometry(profile,{depth:.262,bevelEnabled:false});
 skirt.translate(0,0,-.131);skirt.rotateY(-Math.PI/2);
 for(const [u,side] of [[sideDoor,1],[sideDoor+2.198,-1]]){
  B(u,1.456,.737,.246,2.871,.624,ivory,.019);
  B(u,1.004,.798,1,1,1,green).geometry=skirt;
  B(u+side*.171,1.472,.772,.049,.055,1.122,'#a1aaa9',.005)
   .rotation.set(1.071,F.a,0,'YXZ')
 }
 for(let i=0;i<6;i++){
  const y=.191+i*.16,f=1.063-i*.102;
  B(sideDoor+1.105,y/2,f,1.922,y,.105,'#8b8b83');
  B(sideDoor+1.105,y,f,1.934,.028,.113,stone)
 }
 B(sideDoor,1.466,1.102,.262,.465,.034,ivory,.008);
 B(sideDoor,1.684,1.126,.267,.044,.012,'#8e4138');
 for(let j=0;j<2;j++)B(sideDoor-.904+.075*(j-.5),1.07,.508,.027,.366,.058,rim);
 W(sideDoor+1.17,.756,2.21,.659);
 // 第一段 257 至 263 秒，深綠牆裙、直立翼牆和分節黃緣石。
 for(const sign of signs){
  B(sign*3.05,1.45,.499,.786,2.8,.09,ivory);
  B(sign*3.05,.42,.558,.79,.799,.054,'#2f6856');
  for(let i=0;i<5;i++){
   const u=sign*dx*(1.5+i);
   B(u,(h-.19)/2,.632,.291,h-.19,.91,ivory,.026,.037);W(u,.632,.291,.91);
   if(i!==4||sign<0){
    B(u,.13,1.46,dx-.245,.18,.266,'#e8b642',.015);W(u,1.46,dx-.245,.27)
   }
   if(i%2)continue;
   const post=i===4&&sign>0?sideDoor+2.198:u;
   B(post,.607,1.48,.118,1.222,.118,'#df5b3e',.01);
   for(let y of [.4,.979])B(post,y,1.48,.124,.211,.124,'#f4c544');
   W(post,1.48,.127,.127)
  }
 }
 // 沿緣石的低垂紅鏈，門前開口不加鏈條。
 k.near(38,()=>{
  for(const sign of signs)for(let j=0;j<(sign>0?1:2);j++){
   const start=sign*dx*(1.5+2*j);
   for(let t=0;t<4;t++){
    const y=i=>.961-.283*Math.sin(i*Math.PI/4),dy=y(t+1)-y(t);
    B(start+sign*(t+.5)*dx/2,(y(t)+y(t+1))/2,1.48,Math.hypot(dx/2,dy),.027,.027,'#ab4246')
     .rotation.set(0,F.a,Math.atan2(dy*sign,dx/2),'YXZ')
   }
  }
 });
 F.A(0,.028,2.69,7.23,5.42,'#cfc8bb');
 for(const s of signs){B(2*s,.25,2.52,.52,.5,.51,'#bdb3a3',.019,.071);W(2*s,2.52,.52,.51)}
 dazhiNorth(k,face(k,b,0,2,4),p);
 dazhiStairs(k,face(k,b,0,1),p)
}

// 第一段 202、226 秒。第 2、3 段合成面向車場的長牆，從東北角往河堤排開。
function dazhiNorth(k,N,p){
 const {B,P,W,w,h}=N,concrete='#a5aba4',rib='#858e8d',steel='#d2dbde';
 const glass=p.glass(2,'#d7dcd4','#8099a4',.8),pitch=(w-1.48)/25,step=(h-.66)/4;
 B(0,h/2,.077,w,h,.18,concrete,.016);
 W(0,.127,w,.25);
 B(0,h-.358,.18,w+.04,.706,.284,'#9a9f9a',.024);
 for(let i=0;i<=25;i++){
  const u=(i-12.5)*pitch;
  B(u,h/2,.214,.134,h+.09,.277,rib,.011);
  if(i===25)break;
  for(let r=0;r<4;r++){
   const y=r*step,x=u+pitch/2;
   // 一樓以短窗為主，二樓以上有上懸氣窗，外機只在部分窗下。
   P(x,y+step*.635,.182,pitch-.208,step*(r?.61:.38),glass);
   B(x,y+step*(r?.327:.44),.236,pitch-.129,.076,.21,stone);
   if(r&&[1,3,4,6,8,9,11,12,14,16,18,20,23].includes(i)&&(i+2*r)%5!==0)
    p.ac(N,x,y+.48,.084)
  }
 }
 for(const j of [7,11,15,19]){
  const u=(j-12.5)*pitch;
  for(let r=0;r<4;r++){
   B(u,r*step+.075,.379,2*pitch+.12,.136,.154,rib,.011);
   for(const sign of signs){
    const brace=B(u+sign*pitch*.45,(r+.5)*step,.392,.158,Math.hypot(step,.9*pitch),.126,steel,.01);
    brace.rotation.set(0,N.a,-Math.atan2(sign*.9*pitch,step),'YXZ')
   }
  }
 }
 // 東北角的排水立管和貼牆彎管，留出車格及轉角。
 const edge=-w/2;
 for(const [i,col] of [steel,'#b47762',ivory,'#9eaeb5'].entries())
  B(edge+.128+.145*i,h/2,.311,.118,h,.12,col,.008);
 k.near(42,()=>{
  for(let j=0;j<2;j++){
   const x=edge+1.63+j*.226,y=1.62+j*.184;
   B(x,y/2,.276,.073,y,.075,steel);
   B((edge+.56+x)/2,y,.276,x-edge-.52,.074,.075,steel)
  }
  for(let i=0;i<4;i++)B(edge+.334,1.13+step*i,.386,.62,.066,.051,slate)
 })
}

// 第一段 230 至 248 秒。東牆外混凝土長梯在半層平台轉向，南端金屬梯落地。
// 局部 u 朝北，v 朝東。平台位置按白模巷寬推估，地面往南可從上層橋板下穿。
function dazhiStairs(k,S,p){
 const {B,P,W,w,h}=S,cement='#c3c2b9',red='#945345',metal='#a7b4ba';
 const high=3.76,low=1.52,deck=4.12,turn=7.32,end=8.7,mid=(turn+end)/2;
 const half=.91,foot=3.19,run=turn-deck,rise=high-low,span=foot-half;
 const longSteps=12,shortSteps=8;
 const stop=(u,v,width,depth,levels)=>k.wall(S.X(u,v),S.Z(u,v),width,depth,S.a,levels);
 B(0,h/2,.231,w,h,.42,'#c5c4be',.034);W(0,.24,w,.42);
 P(0,high+1.123,.461,1.914,2.224,p.door);
 for(const s of signs)B(s*(w/2-.387),h/2,.53,.116,h,.116,rim,.009);
 k.near(43,()=>{
  for(let i=0;i<3;i++){
   const u=w/2-1.39-i*.42,y=.85+i*.13;
   B(u,y/2,.631,.08,y,.08,metal);
   B(u,.669,.65,.25,.198,.191,rim,.012);
   B(u,y+.33,.647,.143,.039,.145,red);
   B(u,y+.208,.647,.043,.234,.044,slate);
   B((u+w/2-.393)/2,y,.616,w/2-u-.31,.078,.073,metal)
  }
  B(-1.45,2.19,.527,.589,.67,.196,stone,.014)
 });
 // 連續斜板遮住混凝土階梯底面。東端梯墩只擋住淨高不足的區段。
 const slope=(u,y,width,t,col,o)=>B(u,(high+low)/2+y,(deck+turn)/2,width,t,Math.hypot(run,rise),col,o)
  .rotation.set(Math.atan2(rise,run),S.a,0,'YXZ');
 B(0,high-.127,deck/2,2*half,.254,deck,cement,.018);
 slope(0,-.105,2*half,.21,cement,.016);
 B(0,low/2,(turn+end-.48)/2,2*half,low,end-turn+.48,cement,.036);
 stop(0,(turn+end-.48)/2,2*half,end-turn+.48,{top:1.1});
 for(let i=0;i<longSteps;i++){
  const y=high-rise*i/longSteps;
  B(0,y-.1,deck+(i+.5)*run/longSteps,1.74,.2,run/longSteps+.003,i%2?stone:cement,.008)
 }
 for(const s of signs){
  const u=half*s,limit=s>0?end:turn;
  for(const [y,t,col] of [[.424,1.09,cement],[.993,.08,red]]){
   B(u,high+y,deck/2,.146,t,deck+.08,col,.012);
   slope(u,y,.146,t,col,.012);
   if(s>0)B(u,low+y,mid,.146,t,end-turn+.08,col,.012)
  }
  stop(u,limit/2,.146,limit,{bottom:1.1});
  // 轉角下樓為鋼梯，兩側扶手從平臺延伸到最後一階。
  const v=mid+s*(end-turn)/2;
  for(const [y,t] of [[.015,.147],[.46,.046],[.91,.078]]){
   B(-(foot+half)/2,low/2+y,v,Math.hypot(span,low),t,.062,metal,.005)
    .rotation.set(0,S.a,Math.atan2(low,span),'YXZ')
  }
  for(let i=0;i<=3;i++)B(-foot+i*span/3,low*i/3+.466,v,.062,.953,.062,metal);
  W(-(foot+half)/2,v,span,.068)
 }
 // 從車場看斜梯，配管沿斜板下緣折向牆面，紅色排水管從平台轉直。
 k.near(52,()=>{
  for(const [y,col] of [[-.057,'#5a6063'],[.011,'#9daca9'],[.643,'#8b908e']]){
   const u=half+.105;
   B(u,high+y,deck/2,.052,.049,deck+.045,col);
   slope(u,y,.055,.049,col,0);
   B(u,low+y,mid,.052,.049,end-turn+.03,col)
  }
  for(let i=1;i<=4;i++){
   const v=deck+run*i/5;
   B(half+.113,high-rise*i/5-.016,v,.077,.17,.055,'#6a6d70')
  }
  B(half+.106,1.26,end-.19,.106,2.52,.106,red,.006);
  B(half+.111,2.691,end-.423,.096,.107,.742,red).rotation.set(.622,S.a,0,'YXZ')
 });
 B(0,low+.444,end,2*half,.936,.136,cement,.012);
 B(0,low+.955,end,2*half+.09,.091,.154,red,.008);
 W(0,end,2*half,.136);
 for(let i=0;i<shortSteps;i++)
  B(-foot+(i+.5)*span/shortSteps,low*(i+1)/shortSteps-.038,mid,span/shortSteps-.023,.076,end-turn,metal,.006);
 k.floor((x,z,level)=>{
  if(Math.abs(x-S.cx)>end+1||Math.abs(z-S.cz)>foot+1)return 0;
  const [u,v]=S.local(x,z);
  if(u>=-foot&&u< -half&&v>=turn&&v<=end)
   return low*Math.min(shortSteps,1+Math.floor((u+foot)*shortSteps/span))/shortSteps;
  if(level<1.1||Math.abs(u)>half||v<0||v>end)return 0;
  if(v>=turn)return low;
  return high-rise*Math.max(0,Math.floor((v-deck)*longSteps/run))/longSteps
 })
}
function dayong(k,b,p){
 // 白模第十四、十五段是一條立面，依全長置中門廊，避免入口偏在一側。
 const F=face(k,b,0,14,16),{B,P,W,w,h,label}=F;
 const base=.5,fl=(h-base-.47)/4,count=22,dx=w/count,pier='#92969a',band='#777f85',red='#bc3647';
 const pane=p.glass(3,'#f5f2e8','#63808a');
 B(0,h/2,.083,w,h,.248,'#797973',.021);
 for(let r=0;r<4;r++){
  const y=base+r*fl;
  for(let i=0;i<count;i++){
   const u=(i+.5-count/2)*dx;
   if(!r&&Math.abs(u)<dx)continue;
   P(u,y+fl*.52,.235,dx-.48,fl*.59,pane);
   if((3*i+5*r)%7<4||Math.abs(u)<12)p.ac(F,u+(i%2?.59:-.59),y+.296,.213);
   if(r===1&&Math.abs(u)<17)p.ac(F,u+(i%2?-.54:.54),y+.296,.213);
   if([4,5,13,14,19,20].includes(i)){
    const brace=B(u,y+fl*.47,.524,.141,Math.hypot(dx,fl*.88)-.16,.173,'#a9ada7',.01);
    brace.rotation.order='YXZ';brace.rotation.z=(i%2?-1:1)*Math.atan2(dx,fl*.88)
   }
   k.near(76,()=>B(u,y+fl*.22,.257,dx-.47,.1,.2,stone))
  }
  B(0,y+fl*.906,.287,w,.247,.312,band,.016);
  B(0,y+fl*.953,.454,w,.054,.037,rim)
 }
 for(let i=0;i<=count;i++){
  const y0=i===count/2?3.4:0;
  B((i-count/2)*dx,(y0+h)/2,.337,.36,h-y0,.388,pier,.02);
 }
 W(0,.183,w,.384);
 B(0,h-.15,.235,w+.18,.585,.64,pier,.035);B(0,h+.144,.31,w+.36,.112,.635,'#d7d3c3',.009);
 B(0,1.83,.327,6.26,2.86,.25,'#813844',.021);
 P(0,1.847,.473,4.89,2.69,p.door);
 B(0,3.38,1.27,8.71,.393,2.53,red,.036,.091);
 B(0,3.19,1.27,8.42,.106,2.41,band,.008);
 B(0,3.58,1.27,8.82,.118,2.61,'#61303b',.009);
 // 第一段 348、392、408 秒。紅篷上方露出分層弓形格子。
 const arch=new T.Shape();
 arch.moveTo(-3.42,0);
 arch.quadraticCurveTo(0,1.51,3.42,0);
 arch.closePath();
 const roof=new T.ExtrudeGeometry(arch,{depth:2.07,bevelEnabled:false,curveSegments:9});
 roof.translate(0,0,-1.035);
 B(0,3.61,1.35,1,1,1,'#812e3d',.021).geometry=roof;
 B(0,3.98,2.392,.127,.75,.184,red,.01);
 for(let i=1;i<=3;i++)B(0,3.581+i*.195,2.389,6.71*Math.sqrt(1-i*.247),.086,.115,red);
 for(let i=-4;i<4;i++){
  const f=t=>.755*(1-t*t/16),dy=f(i+1)-f(i);
  const rib=B((i+.5)*.847,3.622+(f(i)+f(i+1))/2,2.416,Math.hypot(.847,dy)+.027,.099,.149,red);
  rib.rotation.order='YXZ';rib.rotation.z=Math.atan2(dy,.847)
 }
 for(const s of signs){
  W(s*2.56,1.75,.083,1.57);
  B(s*3.86,1.61,2.1,.34,3.22,.34,pier,.021,.039);
  B(s*3.86,3.06,2.1,.49,.21,.49,band,.013);W(s*3.86,2.1,.34,.34);
  B(s*2.56,1.12,1.1,.071,.92,.071,rim);B(s*2.56,.76,2.4,.071,.89,.071,rim);
  const rail=B(s*2.56,1.34,1.75,.08,.089,1.57,stone);rail.rotation.order='YXZ';rail.rotation.x=.264
 }
 F.steps(0,5.8,.404,4,.136,.91);
 const tiles=p.make('紅白地坪',256,128,R=>{
  R('#e6dccb',0,0,256,128);
  for(let i=0;i<9;i++)R('#c98f80',31.5*i,0,4,128);
  for(let i=0;i<5;i++)R('#c98f80',0,31*i,256,4)
 });
 F.A(0,.033,4.3,8.63,5.83,tiles);
 // 入口左側的平台與淺色橫向欄杆。
 B(-8.219,.253,1.302,10.522,.51,1.461,'#beb7ac',.024);
 W(-8.219,1.302,10.522,1.461);
 for(let j=0;j<9;j++)B(-13.437+j*1.288,.991,2.013,.069,.973,.066,ivory);
 for(const y of [.835,1.112,1.461])B(-8.219,y,2.013,10.522,.068,.074,ivory);
 // 2023 年 3 月街景和第一段 348 秒，兩面直牌皆在上階時的右手邊。
 for(let i=0;i<2;i++){
  const u=4.69+i*.704,h=i?1.74:1.949;
  B(u,h/2,2.912,.506,h,.222,'#d27b56',.014,.042);W(u,2.912,.506,.222);
  B(u,h-.161,2.912,.516,.31,.23,'#70adb3',.009,.03);
  if(!i)label(u,.898,3.04,.431,1.377,'大勇樓','#503b37');
  else B(u,.861,3.032,.053,.698,.018,'#985242')
 }
}


// 兩翼保留原作的綠色遮陽棚。中央高段依新聞系「新聞館今昔」的紅白直板與金屬棚分層。
function journalism(k,b,p){
 const pane=p.glass(4,'#fff9e9','#56747f');
 for(const id of [0,1]){
  const F=face(k,b,id,0),{B,P,W,w,h}=F,n=6,dx=w/n,dy=h/2;
  B(0,.312,.065,w,.624,.16,'#a36755',.012);
  B(0,h-.024,.164,w+.21,.35,.64,'#af604b',.03);
  B(0,h+.125,.497,w+.236,.088,.167,ivory,.008);
  B(0,dy,.19,w,.162,.4,'#cdc4b6',.012);
  for(let i=0;i<=n;i++)B((i-n/2)*dx,h/2,.141,.204,h,.29,ivory,.013);
  for(let j=0;j<2;j++){
   const y=j*dy+.79;
   for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*dx;
    P(u,y+1.08,.035,dx-.24,2.18,pane);
    B(u,y-.049,.142,dx-.18,.116,.32,ivory,.01);
    const shade=B(u,y+2.205,.508,dx-.014,.103,1.012,'#59ae97',.009);
    shade.rotation.order='YXZ';shade.rotation.x=.216;
    B(u,y+2.055,.971,dx-.036,.145,.104,'#43896f',.009);
    if((i+j)%3===1)p.ac(F,u,y-.396,.18)
   }
  }
  for(let i=0;i<3;i++){
   const u=dx*(2*i-2);
   B(u,.34,1,3.78,.662,1.05,i===1?'#73ad56':'#5f9a48',.027,.24);W(u,1,3.78,1.05)
  }
 }
 // 第一段 446 至 457 秒。十三開間，上下留窗，館名由右往左分掛於中央三塊色板。
 const M=face(k,b,2,1),top=M.h,low=b.parts[3].h*.8,dx=(M.w-.523)/13;
 const span=top-low-.25,middle=low+span*.483;
 M.B(0,top-.095,.247,M.w+.08,.278,.687,ivory,.021);
 M.B(0,top-.48,.123,M.w-.28,.158,.27,'#ad694e',.012);
 for(let i=-6;i<=6;i++){
  const x=i*dx;
  M.P(x,low+span*.48,.033,dx-.029,span*.962,p.glass(1,'#d9dcce','#7999a5',.46));
  M.B(x,middle,.239,dx-.114,span*.396,.415,'#e29a83',.018,.039);
  // 454 秒近照可見金屬字面與離牆的暗影，兩側落款只保留外形。
  if(i%2===0&&Math.abs(i)<=2){
   const name='館聞新'[i/2+1],font='"Kaiti TC","Noto Serif TC",serif';
   M.P(x+.017,middle-.078,.462,.68,.85,k.text(name,null,'#693a36',128,128,font));
   M.P(x,middle,.514,.68,.85,k.text(name,null,'#c99c74',128,128,font))
  }
  if(Math.abs(i)===3){
   M.B(x,middle,.461,.049,.413,.025,'#785545');
   M.B(x,middle-.298,.47,.09,.098,.032,'#8e4439')
  }
 }
 for(let i=0;i<=13;i++){
  const side=i===0||i===13;
  M.B((i-6.5)*dx,low+span/2,.354,side?.364:.143,span+.112,.742,ivory,side?.022:.009)
 }
 const F=face(k,b,3,0),{w,B,P,W}=F;
 // 銅色水平雨棚是一整片懸臂，兩側的方柱貼牆。中央留出無柱的寬階。
 B(0,low/2,.058,w,low,.18,'#aa9b87',.014);
 P(0,2.128,.164,5.48,2.99,p.door);
 const boards=p.make('新聞館布告',128,128,R=>{
  R('#a19584',0,0,128,128);
  for(let i=0;i<5;i++){R('#e3d8c7',0,i*31,128,1);R('#e3d8c7',i*31,0,1,128)}
  R('#7c8e99',0,49,128,47);R('#eaf0e9',19,45,28,43);R('#c27266',19,65,28,7);
  R('#587386',22,48,21,12);R('#bfc9c8',23,74,19,4)
 });
 for(const s of signs){
  P(s*3.759,2.112,.17,2.051,2.964,boards);
  B(s*4.848,1.927,.269,.371,3.814,.585,'#d3c7b1',.02,.034);W(s*4.848,.277,.371,.59);
  k.near(49,()=>{
   for(let i=0;i<6;i++){
    const [x,z]=[F.X(s*(3+i*.286),.631),F.Z(s*(3+i*.286),.631)];
    k.cyl(x,.725,z,.127,.091,.195,i%3?'#ca704a':'#654b49',.009,7);
    k.cyl(x,.878,z,.076,.138,.156,i%2?'#62984f':'#83b64a',.009,7)
   }
  })
 }
 B(0,3.702,.943,w+.17,.384,2.14,'#b87c62',.026,.084);
 B(0,3.751,2.064,w+.114,.261,.243,'#a56952',.018,.107);
 B(0,3.53,1.011,w+.208,.067,2.13,'#d7ac8e');
 const soffit=p.make('金屬雨棚',512,128,(R,g)=>{
  R('#ba8f75',0,0,512,128);
  for(let i=0;i<=8;i++)R('#ebccaa',0,16*i,512,1);
  for(let i=0;i<=4;i++)R('#ebccaa',128*i,0,1,128);
  for(let i=0;i<4;i++)for(let z of [31,95]){
   g.fillStyle='#fff6dc';g.beginPath();g.arc(64+128*i,z,4,0,Math.PI*2);g.fill()
  }
 });
 P(0,3.486,1.017,w,2.03,soffit).rotation.set(Math.PI/2,F.a,0,'YXZ');
 F.steps(0,9.82,.337,5,.124,1.344);
 k.ball(F.X(4.84,.63),3.388,F.Z(4.84,.63),.093,.102,.107,'#b73135')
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


// 依政大記憶網紀錄，朝網球場的低層有一排供練舞用的鏡牆。用平塗色塊表達玻璃。
function fengyu(k,b,p){
 const F=face(k,b,0,1),low=face(k,b,2,2),side=face(k,b,0,0),back=face(k,b,0,3);
 const teal='#5fae9f',cap='#5e9a62',post='#8a8f86',pale='#efece5';
 for(const f of [F,side]){
  const {B,P,w,h}=f,gap=w/6;
  B(0,h-.235,.071,w+.16,.506,.338,'#c9c4b8',.029);
  for(let i=-2.5;i<=2.5;i++)for(const y of [4.49,7.01])P(i*gap,y,.036,gap-.259,1.86,p.glass(4,pale,'#8fb0bf'));
  for(const y of [3.24,5.82])B(0,y,.101,w,.25,.522,pale,.017);
  for(let i=-3;i<=3;i++)B(i*gap,h/2,.142,.213,h-.23,.292,pale,.013);
  for(let i=-2.5;i<=2.5;i++)P(i*gap,1.63,.035,gap-.252,2.43,Math.abs(i)===1.5?p.door:p.glass(3,stone))
 }
 // 保留白模標示的兩棟間狹長穿廊。四維堂後牆與前棟接合，入口另轉向風雨走廊。
 F.B(0,3.077,1.11,18.8,.219,2.23,teal,.021,.036);
 F.A(0,.031,1.11,F.w,2.22,'#cfc8bb');
 side.B(-5.59,2.955,1.04,9.22,.21,2.13,cap,.018,.042);
 side.A(-5.59,.031,1.04,9.22,2.13,'#c8c2b6');
 for(const u of [-9.94,-7.11,-4.28,-1.45]){
  side.B(u,1.459,1.861,.168,2.911,.168,post,.015);side.W(u,1.861,.18,.18)
 }
 const {B,P,W,w,h}=low;
 B(0,h/2,.134,w,h,.309,ivory,.022);
 B(0,h-.207,.26,w+.16,.466,.413,'#c9c4b8',.02);
 P(0,1.464,.319,w-.55,2.732,p.door);
 B(0,3.015,1.066,w+.43,.245,1.839,teal,.021,.058);
 B(0,2.918,1.966,w+.47,.179,.123,'#337d71',.01);
 for(const sign of signs){
  B(sign*(w/2-.182),1.45,1.737,.162,2.9,.162,post,.014);
  W(sign*(w/2-.182),1.737,.18,.18)
 }
 low.A(0,.032,1.78,w,3.573,'#cfc8bb');
 // 2023 年 3 月由風雨走廊對面所見。淺黃丁掛磚、棕字和挑高格窗同在西立面。
 const front=face(k,b,0,2),sand='#ddc7a7',top=front.h,offset=-.086;
 const brick=p.make('風雩面磚',256,256,R=>{
  R('#e8d2b2',0,0,256,256);
  for(let j=0;j<64;j++){
   R('#d6be9d',0,4*j,256,1);
   for(let x=j%2*7;x<256;x+=16)R('#d8c3a7',x,4*j,1,4)
  }
 });
 for(const u of [-.25,.25])front.P(front.w*u,top/2,.022,front.w/2,top,brick);
 for(const u of [-7.28,7.28])front.B(u,4.44,.051,.072,6.84,.069,'#bca98c');
 const tall=p.make('風雩格窗',128,192,R=>{
  R('#eee8d6',0,0,128,192);
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
   R(['#48616c','#526975','#697f88'][(i+j)%3],3+i*31,3+j*31,28,28);
   R('rgba(220,240,247,.21)',3+i*31,3+j*31,28,4)
  }
 });
 front.B(offset,5.993,.066,2.82,3.588,.103,'#927963',.014,.031);
 front.P(offset,5.946,.137,2.725,3.473,tall);
 for(let i=0;i<3;i++){
  front.P(-3.373,7.541-1.048*i,.077,.815,.801,k.text('風雩樓'[i],null,'#644438',128,128,'"Kaiti TC","Noto Serif TC",serif'))
 }
 front.B(offset,2.71,.068,3.355,2.616,.133,'#76644f',.017);
 front.P(offset,2.729,.149,3.209,2.471,p.door);
 front.steps(offset,3.222,.282,11,.135,.932);
 front.B(offset,4.195,3.488,3.853,.384,7.12,sand,.021,.037);
 front.B(offset,4.07,6.959,3.87,.775,.293,sand,.023,.043);
 front.B(offset,4.433,3.489,3.917,.089,7.251,'#95816b',.007);
 for(const s of signs){
  const u=offset+s*1.647;
  front.B(u,2.017,6.488,.264,4.034,.264,sand,.013,.028);front.W(u,6.488,.274,.274);
  const handrail=front.B(u,1.59,2.483,.066,.076,3.437,'#8a8780');
  handrail.rotation.order='YXZ';handrail.rotation.x=Math.atan2(1.485,3.102);
  for(const f of [.932,2.483,4.034])front.B(u,1.168-(f-2.483)*.4787,f,.058,.861,.058,'#8a8780');
  front.W(u,2.48,.076,3.14)
 }
 const tank=k.cyl(front.X(-5.8,-3.24),top+.846,front.Z(-5.8,-3.24),1.106,1.125,1.69,'#e4dfce',.018,12);
 for(const y of [.2,1.322])k.cyl(tank.position.x,top+y,tank.position.z,1.144,1.144,.106,rim,0,12);
 const mirror=p.make('練舞鏡',128,128,(R,g)=>{
  R('#96bec6',0,0,128,128);R('#bedcdf',0,0,128,39);R('#abcacb',0,85,128,43);
  R('#e5eee4',0,0,3,128);R('#6e919c',125,0,3,128);
  for(let j=0;j<2;j++){
   g.fillStyle='rgba(255,255,255,.25)';g.beginPath();
   const x=79+j*29;g.moveTo(x,3);g.lineTo(x+(j?7:21),3);g.lineTo(x-50+(j?7:21),125);g.lineTo(x-50,125);g.fill()
  }
 });
 back.B(0,1.42,.271,back.w,2.831,.36,slate,.031);
 for(let i=-4;i<=4;i++)back.P(i*back.w/9,1.43,.469,back.w/9-.04,2.424,mirror);
 back.W(0,.218,back.w,.457);back.A(0,.033,2.215,back.w,4.42,'#d1ccbb')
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
