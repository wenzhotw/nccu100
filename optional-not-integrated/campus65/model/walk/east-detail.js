// 東側校舍立面。設計依校安中心建築物照片及原版 law-education-route 的窗、柱、入口尺寸。
// 大輪廓和牆體碰撞留給 facades。白模同一折線提供立面長度、法向與所有附加構件的錨點。
import * as T from 'three';
import { scene } from '../src/core/engine.js';
import { toon, GRAD } from '../src/render/kit.js';
import { createSwimmingHall } from '../src/world/buildings/swimming-hall/model.js';
import { SWIM, localHeightAt, localCollisionBoxes } from '../src/world/buildings/swimming-hall/layout.js';
import { fit } from './kit.js';
import {solar, condenser} from './solar.js';

const ivory='#f4f1e6', silver='#dadcd4', slate='#40545b', stone='#b9b8aa', roof='#596361';
const serif='"Noto Serif TC","Songti TC",serif';
function frame(k,x,z,a,len,h){
 const c=Math.cos(a),s=Math.sin(a);
 const X=(u,v)=>x+c*u+s*v,Z=(u,v)=>z-s*u+c*v;
 const B=(u,y,v,w,t,d,col,o=0,r=0)=>k.box(X(u,v),y,Z(u,v),w,t,d,col,o,r,a);
 const W=(u,v,w,d)=>k.wall(X(u,v),Z(u,v),w,d,a);
 const P=(u,y,v,w,t,col)=>k.plane(X(u,v),y,Z(u,v),w,t,col,a);
 const F=(u,y,v,w,d,col)=>k.flat(X(u,v),y,Z(u,v),w,d,col,a);
 const floor=height=>k.floor((i,j)=>height(c*(i-x)-s*(j-z),s*(i-x)+c*(j-z)));
 const text=(u,y,v,w,t,str,col=slate)=>P(u,y,v,w,t,k.text(str,null,col,Math.min(1024,Math.max(128,Math.round(128*w/t))),128,serif));
 return {X,Z,B,W,P,F,floor,text,len,h,a}
}
function perimeter(k,part){
 const p=part.p.map(k.xy);
 if(p.reduce((v,[x,z],i)=>v+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)>0)p.reverse();
 return p.map(([x,z],i)=>{
  const [u,v]=p[(i+1)%p.length];
  return frame(k,(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),Math.hypot(u-x,v-z),part.h*.8);
 })
}

// 原作的逐格玻璃、橫檔及冷氣架合成 128 像素窗格，重複不另增加面數。
function glazing(k){
 const tiles={},uvs={};
 function tile(type){
  const m=k.paint(128,128,g=>{
   const r=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
   const door=type==='door',dorm=type==='dorm',pool=type==='pool',ss=type==='ss';
   const wall=ss?'#555e60':pool?'#efeadb':ivory;
   const bar=pool?'#4b555b':door?'#293b41':ss?'#dadcd4':'#55646c';
   r(wall,0,0,128,128);
   if(type==='kid'){
    // 長腰窗的高側氣窗與連續下檻。弧段使用同一圖樣，沿牆的實長切分。
    r('#e4bba9',0,0,128,128);
    r('#c39489',0,117,128,5);
    r('#786766',7,22,114,65);r('#476071',11,26,106,57);
    r('#708996',11,26,106,13);
    for(const x of [43,82])r('#c5b4ad',x,25,3,58);
    r('#c5b4ad',8,40,112,3);r('#ebd1bf',5,87,118,4);
    return
   }
   if(type==='rear'||dorm){
    r('#d29a8d',0,0,128,128);r('#c18981',0,123,128,5);
    r('#9e716a',30,19,68,64);r('#535261',33,21,62,60);
    r('#3e5462',37,26,54,51);r('#77929f',37,26,54,14);
    r('#a4988e',62,26,3,51);r('#a4988e',37,41,54,3);
    r('#e8c3b2',28,83,72,5);
    if(dorm){
     r('#b98179',1,0,6,128);
     r('#697782',63,92,42,26);r(silver,65,93,38,23);
     for(let i=0;i<5;i++)r('#7d9192',69,96+i*3.5,20,2);
     r('#9caba9',92,96,7,12)
    }
    return
   }
   if(type==='white'){
    // 四維道望井塘樓，弧形白牆上的窗組彼此分開，上方有一列小氣窗。
    r('#e4e6e4',0,0,128,128);
    r('#a4abaa',23,26,82,66);r('#53656e',25,28,78,62);
    r('#647c88',28,31,72,54);r('#9bafb8',28,31,72,10);
    r(ivory,25,43,78,3);r(ivory,52,28,3,62);
    r(ivory,78,28,3,15);r(silver,20,91,88,4);
    return
   }
   if(type==='dorm-wall'){
    r('#e1dfd5',0,0,128,128);
    for(let j=0;j<128;j+=8){
     r('#c8c7bf',0,j,128,1);
     for(let x=(j%16);x<128;x+=16)r('#d3d2c9',x,j,1,8)
    }
    return
   }
   if(type==='dorm-arch'){
    // 最下層是有窗框、格柵的灰色拱窗。左右實牆延伸到窗臺下方。
    r('#e1dfd5',0,0,128,128);
    g.beginPath();g.arc(64,61,59,Math.PI,2*Math.PI);
    g.lineTo(123,127);g.lineTo(5,127);g.closePath();
    g.fillStyle='#758083';g.fill();g.strokeStyle='#a2a39c';g.lineWidth=4;g.stroke();
    g.clip();
    r('#58636a',0,62,128,66);r('#8c9897',0,65,128,17);
    for(let x=12;x<123;x+=13)r('#aaaead',x,0,2,128);
    for(const y of [58,92,123])r('#c9c9bc',0,y,128,4);
    for(const x of [36,89])r('#c2c3b9',x,0,4,128);
    return
   }
   if(type==='j1'||type==='dorm-vent'){
    const vent=type==='dorm-vent';
    r('#8e8d84',0,0,128,128);
    for(const y of [3,vent?68:34]){
     const t=y===3?(vent?52:20):124-y;
     r('#d8d7ce',2,y,124,t);
     r('#435561',5,y+3,118,t-6);
     r('#748a93',6,y+6,116,Math.round(t*.31));
     if(!vent)r('#d6d7cf',62,y,4,t)
    }
    return
   }
   const x=door?0:ss?9:pool?5:8,y=door?0:pool?5:14;
   const w=128-x*2,h=door?128:pool?118:82;
   r('#293b41',x-2,y-2,w+4,h+4);r(bar,x,y,w,h);
   r(door?'#475e68':'#7195a1',x+5,y+5,w-10,h-10);
   r(door?'#638591':pool?'#a9c9d4':'#93b8c6',x+5,y+5,w-10,h*.58);
   r(pool?'#c9e1e7':'#bbd8d9',x+5,y+5,w-10,h*.14);
   r(bar,62,y,4,h);if(!pool)r(bar,x,y+h*.28,w,4);
   if(door){r(silver,0,117,128,11);for(let u of [55,69])r(ivory,u,63,4,19)}
   if(!door&&!pool){
    r(ss?'#a9aaa0':silver,x-4,y+h+1,w+8,5);
    r('#26364254',x-4,y+h+6,w+8,4);
   }
  });
  const label={'dorm-wall':'莊敬淡磚','dorm-arch':'內舍灰拱窗','dorm-vent':'一舍雙氣窗',j1:'莊敬雙窗'}[type];
  if(label)m.name=label;
  m.map.wrapS=m.map.wrapT=T.RepeatWrapping;return m
 }
 return (f,type,u,y,v,w,h,n=1,rows=1)=>{
  const m=f.P(u,y,v,w,h,tiles[type]||(tiles[type]=tile(type)));
  if(n===1&&rows===1)return;
  const key=n+'x'+rows;
  if(!uvs[key]){
   const g=m.geometry.clone(),uv=g.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*n,uv.getY(i)*rows);
   uvs[key]=g
  }
  m.geometry=uvs[key]
 }
}

// 由四維道看向溪側。空拍第 4 張與原有第 04 張校景均可見三組各四列，
// 高低屋面之間有窄側窗。保留光電材質，陣列間露出米白色檢修帶。
function swimRoof(k,main,front){
 const base=main[0].h+.072,top=front.h*8.94/8.7;
 const line=k.paint(128,64,g=>{
  g.fillStyle='#e3e5df';g.fillRect(0,0,128,64);
  g.fillStyle='#536975';g.fillRect(3,4,122,57);
  g.fillStyle='#93acb8';g.fillRect(5,7,118,14);
 });
 line.map.wrapS=T.RepeatWrapping;line.map.repeat.x=12;
 // 東端最高，後角的斜切線仍從原始白模讀入。
 const points=main.map(f=>[f.X(-f.len/2,0),f.Z(-f.len/2,0)]);
 const rear=x=>points[3][1]+(x-points[3][0])*(points[4][1]-points[3][1])/(points[4][0]-points[3][0]);
 const ranges=[[points[1][0],196.54],[196.54,216.21],[216.21,points[0][0]]];
 for(const [i,[lo,hi]] of ranges.entries()){
  const x=(lo+hi)/2,w=hi-lo,y=base+1.18+i*.87;
  const outline=[[lo,24.43],[hi,24.43]];
  if(i===2)outline.push(points[5],points[4]);
  else outline.push([hi,rear(hi)]);
  if(i===0)outline.push(points[3],points[2]);
  else outline.push([lo,rear(lo)]);
  k.poly(outline,base,y,'#b5bfc0');
  k.poly(outline,y,y+.15,'#e5e4dd');
  k.box(x,y+.072,24.35,w,.185,.26,ivory,.014);
  if(i){
   k.plane(x,(y+top+.38)/2,24.39,w-.22,y-top-.45,line,Math.PI);
   k.plane(lo-.026,y-.42,36.53,23.9,.73,line,-Math.PI/2);
   k.box(lo,y+.069,36.5,.3,.19,24.09,ivory,.012);
  }
  const dx=i===2?hi-6.04:i===1?208.09:lo+5.72;
  for(let j=0;j<4;j++){
   const center=dx+(j-1.5)*2.56;
   solar(k,center,y+.15,34.32,18.27,1.64,.088,true,.057);
  }
  for(let u=lo+2;u<hi-.6;u+=2)k.box(u,y+.16,35.5,.032,.022,21.86,'#c9cccb');
 }
 // 窄前棟保留設備走道、集管與落水邊，機組設在既有前棟屋頂高度上。
 for(const x of [190.12,192.03,193.94,195.85,197.76])condenser(k,x,top,21.61);
 for(const z of [18.36,24.35])k.box(208.37,top+.19,z,41.64,.38,.15,silver,.01);
 for(const x of [187.65,229.09])k.box(x,top+.19,21.41,.15,.38,6.18,silver,.01);
 k.box(194,top+.17,22.56,9.5,.17,.16,'#839197');
}

// 游泳館前棟直接讀取原版。拆開實例後才套局部比例，厚窗框、百葉、兩面招牌、偏左入口、
// 四級階梯和側坡道使用同一個變換。後棟依航照斜切的兩個後角逐面處理。
function pool(k,parts,glass){
 const main=perimeter(k,parts[0]),front=perimeter(k,parts[1])[3];
 const {B,W,X,Z,floor}=front, sx=front.len/SWIM.width,sy=front.h/8.7,sz=1.4;
 const V=z=>(z-SWIM.entranceBack)*sz+.048;
 const group=createSwimmingHall({materialFactory:(color,extra)=>extra?.map
  ?new T.MeshToonMaterial({color,gradientMap:GRAD,...extra}):toon(color)});
 const matrix=new T.Matrix4(),pos=new T.Vector3(),size=new T.Vector3(),rot=new T.Quaternion();
 const slopes=[];
 for(const m of group.children){
  if(m.isInstancedMesh){
   for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix);matrix.decompose(pos,rot,size);
    if(pos.z<3.2)continue;
    const trim=pos.y<4.5&&pos.z>7&&pos.y>1.8&&size.x>1;
    B(pos.x*sx,pos.y*sy,V(pos.z),size.x*sx,size.y*sy,size.z*sz,m.material,trim?.014:0,trim?.035:0)
   }
  }else if(m.geometry.type==='BoxGeometry'){
   const {x,y,z}=m.position;
   if(z<3.2)continue;
   B(x*sx,y*sy,V(z),m.scale.x*sx,m.scale.y*sy,m.scale.z*sz,m.material,.019,.045)
  }else if(m.geometry.type==='PlaneGeometry'){
   const {x,y,z}=m.position;
   if(z<3.2||m.name==='入口玻璃門')continue;
   const {width,height}=m.geometry.parameters;
   k.plane(X(x*sx,V(z)),y*sy,Z(x*sx,V(z)),width*(m.rotation.y?sz:sx),height*sy,m.material,front.a+m.rotation.y)
  }else slopes.push(m)
 }
 fit(()=>scene.add(...slopes),v=>v.set(X(v.x*sx,V(v.z)),v.y*sy,Z(v.x*sx,V(v.z))));
 floor((u,v)=>(localHeightAt(u/sx,(v-.048)/sz+SWIM.entranceBack)||0)*sy);
 for(const [x1,x2,z1,z2] of localCollisionBoxes().slice(1))W((x1+x2)*sx/2,V((z1+z2)/2),(x2-x1)*sx,(z2-z1)*sz);
 // 2024 年 9 月，門扇旁兩組水紋。告示縮成色塊，不補寫街景無法辨認的內容。
 glass(front,'door',SWIM.entranceX*sx,2.58*sy,V(6.494),3.8*sx,2.95*sy,3);
 for(const left of [true,false]){
  const waves=k.paint(256,256,g=>{
   g.fillStyle=left?'#225284':'#74bada';g.fillRect(0,0,256,256);
   for(let i=0;i<8;i++){
    g.strokeStyle=i%3===0?'#d4f3f4':'#a6e5ef';g.lineWidth=i%3===0?5:2;
    g.beginPath();
    for(let x=0;x<=256;x+=4)g.lineTo(x,123+11*i+21*Math.sin(.021*x+i*.18)+9*Math.sin(.045*x));
    g.stroke()
   }
   if(left){
    for(let j=0;j<13;j++){
     g.beginPath();g.arc(13+j*19,106+25*Math.sin(j*2.9),2+j%4,0,Math.PI*2);g.stroke()
    }
    g.fillStyle='#c4d8d5';g.fillRect(124,0,8,256)
   }else{
    g.fillStyle='#fff6df';g.fillRect(61,42,117,67);
    g.fillStyle='#d67360';g.fillRect(70,50,98,12);
    for(let i=0;i<4;i++)g.fillRect(70,70+8*i,75+7*(i%3),2)
   }
   g.lineWidth=11;g.strokeStyle='#485861';g.strokeRect(0,0,256,256)
  });
  front.P((left?-11.55:-3.86)*sx,2.14*sy,V(7.046),(left?2.15:1.33)*sx,2.2*sy,waves)
 }
 // 第二段 253、289 秒。入口紅磚地坪、獨立方燈與坡道雙層金屬扶手。
 const red=k.paint(256,256,g=>{
  g.fillStyle='#a37d6d';g.fillRect(0,0,256,256);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const vertical=(i+j)%2;
   for(let l=0;l<2;l++){
    g.fillStyle=['#c58b74','#d19980','#d0997a','#dba68a','#bc806e'][(i*3+j*2+l)%5];
    g.fillRect(i*64+(vertical?l*32:0),j*64+(vertical?0:l*32),vertical?30:62,vertical?62:30)
   }
  }
 });
 red.map.wrapS=red.map.wrapT=T.RepeatWrapping;red.map.repeat.set(20,5);
 front.F(0,.0164,5.14,41.48,10.28,red);
 front.F(0,.0166,10.24,41.47,.143,'#c6b5a1');
 const lampX=-15.49,lampZ=10.43;
 B(lampX,.248,lampZ,.326,.496,.326,'#b5ab9b',.012,.033);
 B(lampX,1.98,lampZ,.094,3.84,.094,slate,.009);
 B(lampX,3.976,lampZ,1.073,.096,.58,slate,.008,.034);
 for(const dx of [-.245,.245])B(lampX+dx,3.915,lampZ,.456,.047,.47,'#fff2ba');
 W(lampX,lampZ,.32,.32);
 const left=SWIM.rampLeft*sx,right=SWIM.rampRight*sx,start=SWIM.landingHeight*sy;
 // 左側有原模型的欄牆。右側接著無障礙坡道，在梯緣加扶手，坡道頂端保留橫向通路。
 const railU=(SWIM.entranceX+SWIM.stairWidth/2)*sx;
 const top=V(SWIM.landingFront),bottom=V(SWIM.stairStart);
 const run=bottom-top;
 for(const t of [0,.5,1])B(railU,start*(1-t)+.45,top+run*t,.072,.9,.072,slate);
 const handrail=B(railU,start/2+.9,(top+bottom)/2,.083,.081,Math.hypot(run,start),slate,.006);
 handrail.rotation.order='YXZ';handrail.rotation.x=Math.atan2(start,run);
 W(railU,(top+bottom)/2,.083,run);
 const vz=V(8.71);
 for(const dy of [.482,.784]){
  const hand=B((left+right)/2,start/2+dy,vz,Math.hypot(right-left,start),.065,.068,'#c2cdca',.008);
  hand.rotation.order='YXZ';hand.rotation.z=-Math.atan2(start,right-left)
 }
 for(let i=0;i<=10;i++)B(left+(right-left)*i/10,start*(1-i/10)+.49,vz,.048,.59,.047,'#9caeab');
 swimRoof(k,main,front);
 for(const [j,f] of main.entries()){
  const {len:l,h,B}=f;
  B(0,h-.03,.02,l+.21,.36,.45,'#b4bdbc',.016);
  if(!j)continue;
  B(0,.36,.02,l,.72,.23,'#939b9a');
  if(j===1||j===5){
   glass(f,'pool',0,3.37,.033,l-.55,4.24,5,2);
   B(0,3.22,.076,l,.39,.34,ivory,.012);
   for(let i=0;i<=5;i++)B((i/5-.5)*(l-.46),3.14,.098,.32,5.7,.34,ivory,.012);
  }else glass(f,'pool',0,4.38,.032,l-.34,1.65,Math.max(1,Math.round(l/4)))
 }
}

// 九舍與井塘樓原 Godot 配置都是六級踏面。頂階連平台，右側欄杆貼齊坡度。
function stairs(f,u,w,landing,rise,count,depth,side=1){
 const {B,W,floor}=f,total=depth*count;
 B(u,rise*.5,landing*.5,w,rise,landing,stone);
 for(let j=0;j<count;j++){
  const h=rise*(count-j)/count;
  B(u,h*.5,landing+(j+.5)*depth,w,h,depth+.002,silver)
 }
 floor((x,z)=>{
  if(Math.abs(x-u)>w/2||z<0||z>landing+total)return 0;
  return rise*(1-Math.max(0,Math.floor((z-landing)/depth))/count)
 });
 const edge=u+side*(w/2-.1);
 for(let i=0;i<3;i++)B(edge,.43+rise*(1-i/2),landing+total*i/2,.062,.86,.062,roof);
 const rail=B(edge,.86+rise*.5,landing+total*.5,.094,.095,Math.hypot(total,rise)+.24,roof,.008);
 rail.rotation.order='YXZ';rail.rotation.x=Math.atan2(rise,total);
 W(edge,landing+total*.5,.11,total)
}
function planter(k,f,u,v,w,flowers){
 const {X,Z,B,W}=f;
 B(u,.26,v,w,.52,.88,'#ae715b',.014,.057);
 B(u,.515,v,w+.08,.12,.95,'#e3c3a2',.008);
 W(u,v,w,.88);
 k.near(81,()=>{
  const n=Math.ceil(w/.72);
  for(let i=0;i<n;i++){
   const x=u+w*((i+.5)/n-.5);
   k.ball(X(x,v),.74,Z(x,v),.52,.39,.41,i%2?'#5baa59':'#78b54e');
   if(flowers)k.ball(X(x,v+.14),1.01,Z(x,v+.14),.22,.17,.18,i%2?'#f77070':'#cf4b56')
  }
 })
}

// 空拍第 3、5 張。宿舍屋緣沿原始折角收口，機房、廊頂與塔樓採各自的標高。
function dormRoofs(k,n,parts){
 const edge=(part,h)=>{
  const y=part.h*.8+.072;
  for(const f of perimeter(k,part)){
   if(f.len<.48)continue;
   f.B(0,y+h/2,-.12,f.len+.04,h,.203,'#a9a19a');
   f.B(0,y+h,-.12,f.len+.065,.074,.24,ivory)
  }
 };
 for(const [i,part] of parts.entries()){
  if(n===45&&i===6)continue;
  edge(part,(i===0||n===45&&i===1)?.49:.27)
 }
 const y=parts[0].h*.8+.072;
 if(n===40){
  k.box(178.83,y+.24,-69.8,.145,.24,9.54,stone);
  k.box(176.56,y+.24,-65.13,4.63,.24,.145,stone);
  for(const x of [174.6,176.53])condenser(k,x,y,-66.38);
 }else if(n===41){
  // 入口上的淺綠色連廊，接兩側既有樓面。下方走道維持淨空。
  const cover=frame(k,196.43,-118.63,-.044,5.85,9.17);
  for(const s of [-1,1]){
   const strip=cover.B(0,9.17,s*1.23,6.34,.165,2.5,'#accbb7',.012);
   strip.rotation.order='YXZ';strip.rotation.x=s*.14;
   cover.B(0,8.95,s*2.43,6.36,.19,.18,silver)
  }
  for(const s of [-1,1])cover.B(3.01*s,8.67,0,.37,.51,4.91,'#9ca6a1');
  for(let j=-2;j<=2;j++)cover.B(1.13*j,8.96,0,.095,.17,4.92,'#748583');
  cover.B(0,9.36,0,6.37,.156,.173,ivory);
 }else if(n===42){
  const room=perimeter(k,parts[2])[2];
  room.B(0,room.h+.157,-1.2,5.43,.16,2.4,'#d9b98b');
  for(let i=-2;i<=2;i++)room.B(i,room.h+.248,-1.2,.052,.07,2.38,'#ba9573')
 }else if(n===45){
  for(const [x,z] of [[232.08,-87.88],[274.4,-81.1],[230.02,-62.04],[274.51,-60.64]]){
   const deck=parts[z< -75?0:1].h*.8+.072;
   k.box(x,deck+.17,z,2.77,.34,2.34,'#aba5a0',.02);
   k.box(x,deck+.38,z,2.99,.142,2.49,silver,.01);
   k.box(x,deck+.46,z,2.31,.077,1.72,'#8b939b')
  }
  const top=parts[4].h*.8+.072;
  for(const x of [249.59,251.71,253.83])condenser(k,x,top,-69.3);
  k.box(251.73,top+.23,-70.25,6.21,.16,.136,'#788986')
 }
}

// 由東側門沿環山三道至四維道。小方磚連過轉角，灰色窗檻與黃銅管分開出挑。
function dormWall(f,glass){
 const {B,len:l,h}=f;
 glass(f,'dorm-wall',0,h/2,.034,l,h,l/3.1,h/3.1);
 B(0,.245,.055,l,.49,.123,'#aaa99f');
 B(0,h-.081,.06,l+.07,.22,.241,'#eeede4',.011)
}

// 一舍和內舍同色立管。斜管以彎折高度為支點，支架及落地位置跟隨管束。
function dormPipes(k,f,x,rows,lean=0){
 const {B,W,h}=f,top=h-.26,bend=lean?6.74:rows===4?3.4:.23;
 const tones=['#b7883e','#e0ad52','#d09841','#e5b861'];
 for(let j=0;j<4;j++){
  const u=x+.202*(j-1.5);
  B(u,(top+bend)/2,.36,.098,top-bend,.102,tones[j]);
  if(!lean)continue;
  const leg=B(u,bend/2,.36+lean/2,.098,Math.hypot(bend,lean),.102,tones[j]);
  leg.rotation.order='YXZ';leg.rotation.x=-Math.atan2(lean,bend)
 }
 if(lean){
  B(x,.104,.36+lean,.921,.208,.315,'#938f82');
  W(x,.36+lean,.92,.31)
 }else if(bend<1)W(x,.204,.779,.41);
 B(x,bend+.039,.225,.861,.098,.448,'#99825f');
 k.near(77,()=>{
  for(let i=0;i<rows;i++){
   const y=top-i*(h-.41)/rows;
   if(y<bend+.16)break;
   B(x,y,.426,.861,.065,.068,'#93703a');
   B(x,y,.17,.589,.069,.283,'#857763')
  }
 })
}

// 2025 年 11 月東側門、八德道視角。首棟、斜牆及草坪後的長棟分別收邊。
function arcadeDorm(k,parts,glass){
 const faces=perimeter(k,parts[0]),tower=perimeter(k,parts[2]);
 for(const f of tower)dormWall(f,glass);
 for(const [j,n,arches] of [[25,4,[1]],[0,3,[1]],[1,6,[0,2,4]]]){
  const f=faces[j],{B,len:l,h}=f,pitch=l/n,dy=(h-.41)/5;
  dormWall(f,glass);
  for(let i=0;i<=n;i++){
   const x=(i/n-.5)*(l-.96);
   B(x,(h-.19)/2,.126,.921,h-.19,.189,'#cecfc5');
   dormPipes(k,f,x,5);
   if(i===n)break;
   const u=(i+.5-n/2)*(l-.96)/n,w=pitch*.546;
   for(let row=1;row<5;row++){
    const y=(row+.546)*dy;
    glass(f,'j1',u,y,.076,w,dy*.609);
    k.near(84,()=>B(u,y-.319*dy,.147,w+.18,.088,.261,'#e9e7dd'))
   }
   if(arches.includes(i)){
    const width=Math.min(2.19,w+.13);
    glass(f,'dorm-arch',u,1.426,.073,width,1.991);
    B(u,.447,.145,width+.14,.126,.289,'#c5c5bb',.009)
   }
  }
  // 平頂下收一圈窄肋。端頭樓梯塔的牆面不開窗。
  B(0,h-.37,.089,l,.364,.129,'#bab9b0');
  k.near(93,()=>{
   const count=Math.round(l/.49);
   for(let i=0;i<count;i++)B(((i+.5)/count-.5)*l,h-.37,.177,.076,.373,.128,'#736f68')
  })
 }
}

// 八德道朝東能看到靠近四維道路口的一舍短牆，梯間縫沿白模原有的退縮。
function firstDormEnd(k,faces,glass){
 const side=faces[1],slot=faces[3],end=faces[5];
 for(const f of faces.slice(0,6))if(f!==side)dormWall(f,glass);
 const {B,W,len:l,h}=side;
 // 上層為整片實牆。下層的矩形凹口留出深度，欄杆前後都能看見側壁。
 const span=l-1.16,base=.61,top=3.17;
 const panel=(x,y,w,t)=>{
  B(x,y,.179,w,t,.364,'#dbdacf');
  glass(side,'dorm-wall',x,y,.373,w,t,w/3.1,t/3.1)
 };
 panel(0,(h+top)/2,l,h-top);
 panel(0,base/2,l,base);
 for(const s of [-1,1])panel(s*(l+span)/4,(top+base)/2,(l-span)/2,top-base);
 side.P(0,(top+base)/2,.037,span,top-base,'#464b4b');
 side.P(-.538,1.72,.056,2.31,1.948,'#353f45');
 B(0,base,.237,span+.142,.113,.412,'#bdbfb9');
 B(0,.222,.281,l,.444,.26,'#a7a59d');
 B(0,h-.081,.356,l+.062,.22,.246,ivory,.011);
 B(0,base+.753,.327,span,.064,.076,'#898f8e');
 k.near(64,()=>{
  for(let i=-8;i<=8;i++)B(i*span/18,base+.38,.315,.034,.754,.044,'#989f9e')
 });
 W(0,.192,l,.389);
 slot.P(0,h*.501,.062,slot.len-.096,h-.29,'#888983');
 for(let i=0;i<4;i++){
  const y=(i+.54)*(h-.41)/4,x=end.len/2-1.033;
  slot.P(0,y,.089,.791,1.56,'#586568');
  slot.B(0,y-.786,.129,slot.len,.104,.31,'#cccfc8');
  glass(end,'dorm-vent',x,y,.087,1.143,1.041);
  end.B(x,y-.544,.112,1.276,.074,.204,'#bebfb6')
 }
}

// 四維道往東北看一舍。正中四組管下段往外斜，門廊前及三階踏面留空。
function firstDorm(k,parts,glass){
 const faces=perimeter(k,parts[0]),f=faces[6],{B,W,len:l,h}=f;
 firstDormEnd(k,faces,glass);
 const door=l/4,dy=(h-.41)/4;
 dormWall(f,glass);
 const pipes=[-11.49,-7.53,-4.44,-2.04,.36,2.76,7.53,11.49];
 for(const [i,u] of pipes.entries())dormPipes(k,f,u,4,i>=2&&i<=5?1.19:0);
 // 端部是半跨。玻璃只放在管束之間，底層讓出原入口。
 const divisions=[-l/2,...pipes,l/2];
 for(let i=1;i<divisions.length;i++){
  const left=divisions[i-1],right=divisions[i],x=(left+right)/2,w=right-left-1;
  for(let j=0;j<4;j++){
   if(j===0&&Math.abs(door-x)<2.39+w/2)continue;
   const y=dy*(j+.568);
   glass(f,'j1',x,y,.084,w,dy*.652);
   k.near(84,()=>B(x,y-.336*dy,.119,w+.11,.104,.223,'#ede9de'))
  }
 }
 B(door,1.53,.27,4.74,3.06,.51,'#504947');
 glass(f,'door',door,1.626,.539,3.64,2.53,2);
 B(door,3.128,1.108,5.58,.314,2.39,'#66594d',.014,.05);
 B(door-2.08,1.791,.581,.468,2.08,.176,'#6a4a37',.009,.04);
 f.P(door-2.08,1.79,.682,.434,1.98,k.text('莊敬一舍',null,'#f4dc95',128,512,serif));
 W(door,.283,4.74,.57);
 stairs(f,door,5.14,1.63,.36,3,.284)
}

// 鑄字的正面、底邊及側影共用一張字面，逐字安裝才能沿弧度轉向。
function brass(k,letter){
 return k.paint(128,128,g=>{
  g.textAlign='center';g.textBaseline='middle';g.font='900 107px '+serif;
  g.lineJoin='round';g.lineWidth=3.3;g.strokeStyle='#744829';g.strokeText(letter,68,70);
  g.fillStyle='#a47438';g.fillText(letter,68,70);
  g.strokeStyle='#efc568';g.lineWidth=2;g.strokeText(letter,64,65);
  g.fillStyle='#ffdd86';g.fillText(letter,64,65)
 },false,true)
}
// 井塘樓空拍可見內外兩圈槽口。外圈花槽貼外檐，內弧的高女兒牆退到槽口後面。
function educationRoof(k,part,faces){
 const h=faces[0].h;
 k.poly(part.p.map(k.xy),h+.072,h+.128,'#d4d6d0');
 const trough=k.paint(256,96,g=>{
  g.fillStyle=ivory;g.fillRect(0,0,256,96);
  g.beginPath();g.moveTo(28,7);g.lineTo(228,7);g.quadraticCurveTo(249,7,249,28);
  g.lineTo(249,73);g.quadraticCurveTo(249,89,230,89);g.lineTo(26,89);
  g.quadraticCurveTo(7,89,7,73);g.lineTo(7,28);g.quadraticCurveTo(7,7,28,7);
  g.fillStyle='#565d55';g.fill();
  for(let i=0;i<17;i++){
   g.fillStyle=['#688443','#8f9d54','#54673e'][i%3];g.beginPath();
   g.arc(23+i*13,50+15*Math.sin(i*4.61),9+(i%4),0,2*Math.PI);g.fill()
  }
 });
 for(const [j,f] of faces.entries()){
  if(j>=9&&j<=14)continue;
  const {B,F,len:l}=f,inner=j>=31&&j<=52;
  const wing=j===30||j===53;
  // 側牆留出屋頂檢修帶，連到內弧退縮的欄板。
  const step=inner||wing?1.29:.67;
  B(0,h+.44,-step,l+.18,.66,.22,'#bdbab0',.014);
  B(0,h+.806,-step,l+.23,.084,.31,ivory);
  if(wing||l<.92)continue;
  const y=h+(inner?.324:.55),width=inner?.73:.92,offset=inner?.16:.025;
  B(0,(y+h+.14)/2,offset,l+.05,y-h-.14,width,ivory);
  F(0,y+.017,offset,l-.025,width-.015,trough);
  if(!inner&&j%2===0&&l>1.7){
   B(0,h+.36,-1.27,1.05,.46,.59,silver,.014);
   B(0,h+.594,-1.27,1.13,.085,.64,ivory)
  }
 }
}

// 扇形雨棚循內院弧度收窄，深褐底板分成三扇，兩側白邊和中間放射肋一起轉折。
function educationCanopy(k,f){
 const {X,Z,B}=f,front=u=>4.26+.066*u*u,back=u=>1.73+.042*u*u;
 const point=(u,v)=>[X(u,v),Z(u,v)];
 const rim=(a,b,y,w,t)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1];
  k.box((a[0]+b[0])/2,y,(a[1]+b[1])/2,Math.hypot(dx,dz)+.049,t,w,ivory,.009,0,Math.atan2(-dz,dx))
 };
 const outer=[],inner=[];
 for(let i=-6;i<=6;i++){
  const u=i*4.18/6,v=i*5.23/6;
  outer.push(point(u,front(u)));
  inner.push(point(v,back(v)))
 }
 k.poly([...outer,...inner.slice().reverse()],3.53,3.87,'#40546a');
 k.poly([...inner,point(4.64,-.16),point(-4.64,-.16)],3.53,3.88,ivory);
 for(let i=0;i<12;i++){
  rim(outer[i],outer[i+1],3.718,.149,.47);
  rim(inner[i],inner[i+1],3.814,.137,.29)
 }
 for(const i of [0,3,9,12])rim(inner[i],outer[i],3.748,.19,.51);
 // 金字沿雨棚內緣布置，仍留出下方現有的電子看板。
 for(let i=0;i<4;i++){
  const u=(i-1.5)*1.25,v=back(u)-.03;
  B(u,3.999,v-.056,.059,.26,.085,'#926c3d');
  f.P(u,4.414,v,1.04,1.08,brass(k,'教育學院'[i])).rotation.y-=Math.atan(.084*u)
 }
 for(let i=-6;i<=6;i++){
  const u=i*.74,v=back(u)-.47,x=X(u,v),z=Z(u,v);
  k.cyl(x,4.063,z,.19,.143,.38,'#a97755',0,7);
  k.ball(x,4.37,z,.214,.256,.205,i%2?'#6e984f':'#598149')
 }
}

function education(k,parts,glass){
 // 井塘樓內弧面向九舍。外弧缺口由後棟與樓梯塔填滿，僅處理露在外面的牆。
 const faces=perimeter(k,parts[0]);
 educationRoof(k,parts[0],faces);
 // 空拍第 8 張，樓梯機房背後的三角形平台沿兩側退台收邊。
 const back=perimeter(k,parts[1]),tower=perimeter(k,parts[2]);
 for(const f of [...back,...tower]){
  const {h,len:l,B}=f;
  if(l<.35)continue;
  B(0,h+.254,-.112,l+.033,.354,.19,'#babcb3');
  B(0,h+.46,-.112,l+.062,.081,.24,ivory)
 }
 const room=tower[6];
 room.B(0,room.h-.69,.141,room.len,.28,.34,'#d0cbbd',.015);
 for(const side of [-1,1]){
  room.P(1.16*side,room.h-1.18,.061,1.56,.57,'#485761');
  for(const y of [-1.33,-1.18,-1.03])room.B(1.16*side,room.h+y,.097,1.58,.041,.109,'#c4c5b8')
 }

 for(const [j,f] of faces.entries()){
  if(j>=9&&j<=14)continue;
  const {B,len:l,h}=f,inner=j>=31&&j<=52,wing=j===30||j===53;
  const n=Math.max(1,Math.round(l/2.2));
  const door=inner&&j>=39&&j<=44,base=door?3.25:.14;
  B(0,h-.042,.13,l+.18,.39,.84,ivory);
  B(0,h+.096,.13,l+.19,.085,.94,silver);
  // 第二段 157 秒確認兩端是整片白色山牆，靠弧廊的一側各嵌一列窄窗。
  if(wing){
   const dx=(j===30?1:-1)*(l/2-.92);
   B(0,h*.5,.062,l,h-.19,.15,'#e4e6e4');
   B(dx,h*.5,.168,1.33,h-.41,.121,silver);
   glass(f,'white',dx,h*.5,.247,1.11,h-.6,1,4);
   for(let s of [-1,1])B(dx+s*.668,h*.5,.161,.098,h-.42,.213,ivory);
   B(0,.251,.116,l,.502,.223,silver);
   continue
  }
  glass(f,'white',0,(base+h-.18)/2,.041,l+.012,h-.18-base,n,door?3:4);
  if(inner){
   const u=-l/2;
   B(u,(base+h-.1)/2,.213,.285,h-.1-base,.59,ivory,.016);
   B(u,h-.42,.257,.402,.58,.686,silver,.012);
   B(u,h-.16,.31,.542,.16,.745,ivory)
  }
  k.near(78,()=>{
   for(let i=1;i<4;i++)B(0,h*i/4,.11,l+.15,.17,.41,ivory);
   if(inner&&!door)B(0,.4,.35,l+.08,.62,.62,'#639650')
  })
 }
 const a=faces[42],f=frame(k,a.X(0,0),a.Z(0,0),Math.PI,9,faces[42].h);
 const {B,W}=f;
 B(0,1.89,.52,8.94,3.65,1.26,'#c4c5b8');
 B(0,2.19,1.16,5.56,2.99,.19,slate,.018);
 glass(f,'door',0,2.11,1.27,4.64,2.68,3);
 for(let side of [-1,1]){
  k.cyl(f.X(side*3.57,3.45),2.14,f.Z(side*3.57,3.45),.214,.214,3.1,ivory,.012,10);
  W(side*3.57,3.45,.34,.34)
 }
 W(0,.63,8.88,1.2);
 educationCanopy(k,f);
 B(0,3.327,3.794,4.66,.396,.19,'#283130',.01,.025);
 f.P(0,3.334,3.905,4.49,.307,k.paint(512,32,g=>{
  g.fillStyle='#262b2c';g.fillRect(0,0,512,32);g.fillStyle='#fe6348';
  // 靜態點陣色塊表現遠看效果，無法辨讀的公告不重製。
  for(let n=0;n<17;n++)for(let i=0;i<6;i++)for(let j=0;j<6;j++){
   if((n*9+i*11+j*7+i*j)%17<8)g.fillRect(12+n*29+i*4,5+j*4,3,3)
  }
 },false));

 stairs(f,0,9,4.02,.84,6,.34);
 // 右側無障礙通道沿弧庭側向接至平台。
 const ramp=B(5.3,.366,6.28,1.51,.135,6.25,silver,.01);
 ramp.rotation.order='YXZ';ramp.rotation.x=Math.atan2(.84,6.2);
 B(4.98,.42,2.81,1.96,.84,1.31,stone);
 f.floor((x,z)=>x>=4.48&&x<=6.055&&z>=2.17&&z<9.38?.84*Math.min(1,(9.38-z)/6.2):0);
 f.F(0,.031,9.4,13.3,6.53,'#d6d0bd');
}

function residence(k,parts,glass){
 // 雙排錯位的九舍，兩側端牆幾乎留白，內院窗列從低翼以上開始。
 // 舍牌與一樓玻璃門仍按 2024 年街景定位，背面依空拍保留素牆與冷氣架的交替。
 const wings=parts.map(part=>perimeter(k,part));
 const bays=[
  [[0,7],[4,7],[6,8],[8,8]],
  [[0,8],[2,9],[4,7,2],[8,7,3]],
  [[3,7]],[[2,7]]
 ];
 for(const [id,rows] of bays.entries()){
  for(const [j,cols,lower] of rows){
   const f=wings[id][j],{len:l,h,B}=f,base=lower?parts[lower].h*.8+.35:.08;
   const count=lower?3:id>1?5:8;
   const type=(id===1&&j===2||id===0&&j===8)?'dorm':'rear';
   glass(f,type,0,(base+h)/2,.034,l-.71,h-.18-base,cols,count);
   B(0,h-.035,.09,l+.12,.27,.47,'#e5c2b4',.017);
   k.near(78,()=>{
    for(let i=1;i<count;i++)B(0,base+i*(h-base)/count,.07,l-.06,.094,.227,'#dcae9f')
   })
  }
 }
 for(const f of [wings[0][5],wings[0][9],wings[1][3],wings[1][9]]){
  const {B,len:l,h}=f;
  for(let i=1;i<8;i++)B(0,i*h/8,.033,l,.11,.12,'#e2b5a4');
  // 端牆只在四維道方向開一列小窗，另一端整片粉磚。
  if(f===wings[1][3]||f===wings[1][9])glass(f,'rear',0,h*.5,.11,1.83,h-.21,1,8)
 }
 for(const [id,j] of [[4,1],[4,3],[5,1],[5,3]]){
  const f=wings[id][j];
  f.B(0,f.h-.37,.056,f.len,.37,.27,'#dfb8a7',.012);
  glass(f,'rear',0,13.38,.042,2.74,21.35,1,8)
 }
 const faces=wings[1];
 const f=faces[2],u=-f.len/2+4.18;
 const {B,W}=f;
 // 延續原版的門框淨寬與兩側厚石柱，按住宿組照片加上金字、紅花及右側公告欄。
 B(u,3.02,.27,7.45,5.98,.61,'#c38b77');
 B(u,2.1,.64,5.89,3.12,.17,'#293b41');
 glass(f,'door',u,2.09,.75,4.76,2.56,3);
 B(u,4.98,.62,6.54,1.94,.12,'#2e3b41');
 // 兩排各六格上亮窗，黑框與下方門扇對齊。
 for(let i=0;i<6;i++)for(let j=0;j<2;j++){
  f.P(u+(i-2.5)*.953,4.57+j*.874,.699,.888,.798,j?'#7e9da4':'#536d76')
 }
 for(let s of [-1,1]){
  B(u+3.4*s,3.13,1.06,.65,6.25,2.4,'#b17664',.018,.05);
  W(u+3.4*s,1.08,.65,2.4);
  const tree=u+4.49*s;
  planter(k,f,u+4.81*s,1.04,1.84,true);
  k.cyl(f.X(tree,1.04),1.09,f.Z(tree,1.04),.093,.122,1.14,'#805639',0,7);
  for(let i=0;i<3;i++){
   k.cyl(f.X(tree,1.04),1.373+.458*i,f.Z(tree,1.04),.115,.493-.072*i,.963,['#397448','#498653','#63a25b'][i],0,8)
  }
  const eave=B(u+s*1.9,6.207,1.06,3.86,.54,2.4,'#cd9785',.017,.053);
  eave.rotation.order='YXZ';eave.rotation.z=-s*Math.atan2(.491,3.8)
 }
 B(u,5.94,.645,6.39,.51,.17,'#bc8374');
 B(u,3.705,1.313,6.21,.807,1.891,'#b98272',.014,.035);
 f.P(u,3.705,2.268,6.18,.767,k.paint(512,64,g=>{
  g.fillStyle='#bb8272';g.fillRect(0,0,512,64);
  g.fillStyle='#d9a394';
  for(let i=0;i<512;i+=15)g.fillRect(i,0,1,64);
  for(let j=0;j<64;j+=16)g.fillRect(0,j,512,1)
 }));
 for(let i=0;i<4;i++)f.P(u+(i-1.5)*1.204,3.72,2.282,.795,.779,brass(k,'莊敬九舍'[i]));
 k.near(57,()=>{
  for(let i=-3;i<=3;i++){
   const x=u+i*.84;
   k.cyl(f.X(x,1.826),3.289,f.Z(x,1.826),.105,.094,.043,'#fff1bf',0,8)
  }
 });
 W(u,.37,6.42,.74);
 B(u+5.14,2.03,.2,2.24,1.21,.2,'#937245',.014);
 f.P(u+5.14,2.03,.308,2.11,1.08,'#e5c88e');
 for(let i=0;i<4;i++)f.P(u+4.38+i*.49,2.08,.32,.39,i%2?.7:.84,[ivory,'#fbdf97','#91c5d8','#f5af9e'][i]);
 stairs(f,u,8,2.71,.78,6,.34);
}

function social(k,parts,glass){
 const faces=perimeter(k,parts[0]);
 for(const f of [faces[3],faces[19],faces[25],perimeter(k,parts[1])[0]]){
  const {len:l,h,B}=f,cols=Math.max(5,Math.round(l/1.68));
  glass(f,'ss',0,h/2,.04,l-.04,h-.12,cols,4);
  B(0,h,.062,l+.29,.37,.76,silver,.019);
  for(let i=1;i<4;i++)B(0,i*h/4,.145,l+.04,.32,.42,silver);
  k.near(84,()=>{
   for(let i=0;i<=cols;i++)B(l*(i/cols-.5),h/2,.11,.11,h-.32,.246,slate)
  });
 }
 // 低樓層每組斜撐跨兩層，在主入口左右成對排列。
 const wide=faces[25],rise=wide.h/2-.16;
 for(const x of [-20.3,-10.76,10.76,20.3]){
  for(const s of [-1,1]){
   const leg=wide.B(x+s*1.63,rise/2+.08,.422,.365,Math.hypot(rise,3.26),.428,'#a29d90',.013);
   leg.rotation.order='YXZ';leg.rotation.z=s*Math.atan2(3.26,rise);
   wide.B(x+s*3.26,.226,.422,.597,.452,.63,'#dedcd4')
  }
 }
 const entry=perimeter(k,parts[3]);
 for(const f of [entry[1],entry[3]])glass(f,'ss',0,1.46,.04,f.len-.14,2.63,3);
 const f=entry[2],{B,W,text}=f;
 B(0,1.435,.074,f.len,2.83,.26,'#555e60');
 glass(f,'door',0,1.55,.217,4.59,2.42,3);
 for(let s of [-1,1]){
  glass(f,'ss',s*4.27,1.5,.224,2.95,2.47,2);
  B(2.8*s,1.47,1.29,.4,2.94,.4,'#986542',.018,.054);
  B(2.8*s,.61,1.29,.542,.5,.558,ivory,.01,.033);
  W(2.8*s,1.29,.54,.56)
 }
 B(0,2.99,-1.48,11.86,.34,6.73,ivory,.02,.054);
 B(0,3.088,1.786,11.91,.582,.239,'#f6f5eb',.012,.033);
 // 字向由街景確認。中心全稱據校方資料，右起讀。
 const title='社會科學資料中心';
 for(let i=0;i<title.length;i++)text((3.5-i)*.986,3.088,1.921,.64,.594,title[i],'#2f3436');
 stairs(f,0,6.66,1.53,.36,3,.26);
 // 側面踏階沿左右兩翼退縮，地面高度與三階一致。
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const h=.36-.12*i;
  B(s*(3.33+.26*(i+.5)),h/2,.765,.261,h,1.53,silver)
 }
 f.floor((x,z)=>{
  const dx=Math.abs(x)-3.33;
  return z>=0&&z<=1.53&&dx>=0&&dx<.78?.36-.12*Math.floor(dx/.26):0
 });
}
// 第二段 97 秒。拼貼以二十四格模組畫成一張材質，沿圓牆各段的實長裁接。
function mosaic(k){
 const colors=['#e5e5cd','#db9b35','#379669','#c55350','#6eabc5','#496499','#82928a'];
 return k.paint(288,288,g=>{
  g.fillStyle='#ece3cd';g.fillRect(0,0,288,288);
  for(let j=0;j<24;j++)for(let i=0;i<24;i++){
   const a=i-2,b=j-2;
   let c=0;
   if(i<2||j<2||i>21||j>21)c=[4,6,0,5,0,4,6][(i*13+j*5)%7];
   else if(a===0||a===19||b===0||b===19||a===9||b===15||b===7)c=5;
   else if(a<9&&b<7)c=b>=a?1:2;
   else if(a<9&&b<15)c=b-7>=a?1:4;
   else if(a>9&&b<7)c=a>16?1:4;
   else if(a>9&&b<15)c=a-9<=b-7?2:3;
   else if(a<10)c=a+b<21?3:0;
   else c=a<13?4:0;
   g.fillStyle=colors[c];g.fillRect(i*12,j*12,11.4,11.4)
  }
 })
}

function kindergarten(k,parts,glass){
 const steel='#445462',post='#888a81';
 const blocks=parts.map(part=>perimeter(k,part)),[front,side,wing,tower]=blocks;
 const art=mosaic(k),span=tower.slice(0,5).reduce((d,f)=>d+f.len,0);
 // 第 5 張的三層短翼、四層主棟及兩個弧端均沿白模的轉角延續。
 for(const [id,faces] of blocks.entries()){
  const y=faces[0].h+.072;
  k.poly(parts[id].p.map(k.xy),y,y+.073,'#ede1d2');
  for(const [i,f] of faces.entries()){
   if(id===1&&i>=7&&i<=11||id===2&&i===3||id===3&&i===6)continue;
   const {B,len:l}=f;
   B(0,y+.235,-.082,l+.079,.36,.18,'#c89e94');
   B(0,y+.442,-.082,l+.101,.087,.226,ivory);
   B(0,y-.114,.036,l+.053,.206,.224,'#edcbbb');
  }
 }
 const panes=(f,n,rows,bottom=0,width=f.len,x=0)=>{
  const h=f.h-.22-bottom;
  glass(f,'kid',x,h/2+bottom,.05,width-.31,h,n,rows);
 };
 for(const [i,n] of [[2,1],[3,2],[5,2],[7,4],[9,2],[11,2]])panes(front[i],n,4);
 // 內轉角的底層實牆由兩座低翼遮住。各自從屋面以上排短窗，與低翼的長腰窗分開。
 for(const [i,j] of [[24,wing[0]],[26,side[11]]]){
  const f=front[i],length=f.len-j.len;
  panes(f,i===24?2:1,4,0,length,-j.len/2);
  panes(f,1,1,j.h+.21,j.len,length/2)
 }
 panes(front[25],2,1,wing[0].h+.21);
 for(const i of [5,6,12,13])panes(side[i],i===5||i===13?1:2,3);
 for(const i of [1,2])panes(wing[i],2,3);
 panes(tower[5],2,4);
 for(const j of [7,8]){
  const f=tower[j];
  for(let i=1;i<5;i++)f.B(0,i*2.94,.054,f.len,.16,.137,'#c49488')
 }
 // 兩個圓端各一道連續弧窗。深色玻璃面順著牆的短弦拼接，避免每個折角重貼整扇窗。
 function ribbon(curve,rows,spacing){
  let length=0;
  for(const f of curve){
   const {B,len:l,h}=f,dy=h/rows;
   for(let j=0;j<rows;j++){
    const y=(j+.57)*dy;
    f.P(0,y,.047,l+.039,dy*.44,'#485b68');
    f.P(0,y+dy*.148,.056,l+.041,dy*.089,'#7798a8');
    B(0,y-dy*.233,.061,l+.051,.104,.171,'#e8c4af');
    B(0,(j+.921)*dy,.023,l+.034,.12,.115,'#c49488');
    for(let u=Math.ceil(length/spacing)*spacing;u<length+l;u+=spacing){
     B(u-length-l/2,y,.063,.055,dy*.44,.072,'#c2b3ac')
    }
   }
   length+=l
  }
 }
 ribbon(front.slice(13,24),4,1.28);
 ribbon([...side.slice(14),...side.slice(0,5)],3,1.84);
 // 東北弧端外梯間高出女兒牆，短翼下層屋頂保留露台。
 const stairs=front[24];
 stairs.B(-2.59,stairs.h+1.36,-1.19,4.82,2.72,2.19,'#d4a69a',.032);
 stairs.B(-2.59,stairs.h+2.78,-1.19,5.03,.131,2.42,ivory,.011);
 stairs.P(-2.59,stairs.h+1.64,-.082,3.63,.38,'#657984');
 const rail=stairs.B(-.36,stairs.h+1.22,-2.56,4.11,.227,.78,'#656269',.011);
 rail.rotation.order='YXZ';rail.rotation.z=-.53;
 let offset=0;
 for(const [i,f] of tower.entries()){
  if(i>=5)break;
  const m=f.P(0,4.69,.113,f.len*1.044,3.61,art);
  m.geometry=m.geometry.clone();
  const uv=m.geometry.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setX(j,(offset+uv.getX(j)*f.len)/span);
  offset+=f.len
 }
 const porch=front[5];
 porch.B(0,1.46,.15,4,2.88,.19,'#775d52');
 glass(porch,'door',0,1.36,.257,3.76,2.53,2);
 porch.B(.59,3.12,1.28,6.66,.48,3.56,'#e8cebf',.017,.12);
 porch.B(.59,2.88,1.28,6.58,.083,3.52,ivory);
 const title='國立政治大學附設實驗國民小學附設幼兒園';
 porch.B(.49,3.11,3.084,5.98,.414,.07,'#f5efdb');
 porch.P(.49,3.11,3.134,5.91,.412,k.text(title,null,'#353733',1024,72,serif));
 for(let s of [-1,1]){
  k.cyl(porch.X(.56+s*2.55,2.47),1.43,porch.Z(.56+s*2.55,2.47),.177,.177,2.86,'#c98b78',.014,9)
 }
 k.near(57,()=>{
  for(let u of [-1.62,1.97])porch.B(u,3.96,1.62,.075,1.33,.075,ivory);
  for(let i=0;i<7;i++)porch.B(-1.65+i*.61,4.62,.9,.075,.072,1.98,ivory);
  for(let i=0;i<4;i++)porch.B(.18,4.63,i*.56,3.8,.066,.078,ivory)
 });
 // 鐵門是封閉的雙扇，兩旁綠籬及後側同樣有連續的邊界。
 const gate=frame(k,206.2,-59.75,0,4.37,2.4),{B,P,W,F}=gate;
 const width=1.88;
 W(0,0,4.66,.26);
 for(let s of [-1,1]){
  const x=s*2.11;
  B(x,.91,0,.47,1.82,.48,post,.016,.038);
  B(x,1.84,0,.58,.127,.56,'#9a9990',.012,.033);
  B(x,2,0,.19,.27,.19,'#343a38');
  B(x,2.528,0,.501,.027,.501,'#b5ac8c');
  B(x,2.29,0,.48,.468,.48,'#fff1bd',.013,.064);
  B(s*width/2,.185,0,width,.07,.086,steel,.006);
  const upper=B(s*width/2,1.836,0,Math.hypot(width,.39),.082,.092,steel,.008);
  upper.rotation.z=-s*Math.atan2(.39,width);
  for(let i=0;i<12;i++){
   const u=(i+.25)/12,h=1.86-.39*u;
   B(s*u*width,.163+h*.5,0,i===0?.072:.049,h,.081,steel)
  }
 }
 B(-2.11,.975,.252,.347,1.324,.042,'#bc9966',.006,.018);
 // 第二段 01:37，門柱上方兩列右起小字，下方「幼兒園」三個大字。
 P(-2.11,.976,.28,.308,1.225,k.paint(160,640,g=>{
  g.fillStyle='#43372d';g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<title.length;i++){
   const large=i>=16;
   g.font='900 '+(large?89:45)+'px '+serif;
   g.fillText(title[i],large?80:i<8?109:51,large?401+93*(i-16):26+43*(i%8))
  }
 },false,true));
 B(2.237,1.374,.286,.171,.594,.12,steel,.008,.026);
 P(2.237,1.472,.351,.094,.107,'#b3d3d7');
 for(let i=0;i<4;i++)P(2.237,1.37-i*.052,.351,.095,.016,silver);
 P(.333,1.004,.057,.39,.48,k.text('門禁','#e0eff0','#3c7097',128,128));
 P(-.324,.922,.059,.46,.4,k.text('請按鈴','#d2e1cc','#3c5556',144,128));
 F(0,.021,0,4.85,3.51,'#ced0c8');
 F(0,.017,-6.23,4.01,11.44,'#dcbca1');
 const stones=k.paint(128,128,g=>{
  g.fillStyle='#7f8584';g.fillRect(0,0,128,128);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   g.fillStyle=(i+j)%3?'#a7adab':'#b9786a';
   g.fillRect(i*32,j*32,31,31)
  }
 });
 stones.map.wrapS=stones.map.wrapT=T.RepeatWrapping;stones.map.repeat.set(13,1);
 F(0,.014,1.65,34.17,2.61,stones);
 const fence=[[208.46,-59.75],[224.31,-59.75],[224.31,-100.23],[189.4,-100.23],[189.4,-59.75],[203.94,-59.75]];
 for(let i=0;i<fence.length-1;i++){
  const [x,z]=fence[i],[x1,z1]=fence[i+1],l=Math.hypot(x1-x,z1-z);
  const f=frame(k,(x+x1)*.5,(z+z1)*.5,Math.atan2(z-z1,x1-x),l,1.35);
  f.W(0,0,l+.07,.56);
  f.B(0,.636,0,l+.08,1.28,.63,'#589256',.009,.114);
  f.B(0,1.284,-.027,l+.05,.23,.652,'#78ab50',0,.093);
  if(i!==0&&i!==4)continue;
  k.near(54,()=>{
   f.B(0,1.145,.341,l,.063,.057,steel);
   for(let j=0;j<Math.ceil(l/.39);j++)f.B(j*.39-l/2,.64,.337,.04,1.27,.053,steel);
   for(let j=0;j<Math.floor(l/.93);j++){
    const u=j*.93-l/2+.47;
    k.ball(f.X(u,.112),1.33,f.Z(u,.112),.58,.189+Math.sin(j)*.058,.34,j%2?'#6a9d4b':'#79af57')
   }
  })
 }
}

// 空拍第 3、5 張可見園舍兩翼與九舍間的樹冠。樹幹收在圍欄內或校舍間的綠帶。
function eastGroves(k){
 for(const [x,z,s] of [
   [191.87,-73.9,1.08],[193.41,-96.27,.96],[201.72,-97.1,1.16],
   [221.18,-86.41,1.13],[219.72,-78.1,1.46],[217.53,-69.9,1.51],[213.12,-64.1,.97],
   [181.39,-90.7,1.32],[184.97,-85.54,1.14],[183.99,-78.83,.96],
   [230.4,-76.2,1.26],[238.7,-76.69,1.45],[268.53,-73.04,1.51],[276.43,-73.78,1.41],
   [233.64,-96.78,1.41],[241.37,-97.6,1.35],[249.76,-96.16,1.22],
   [256.15,-94.39,1.74],[264.91,-94.32,1.62],[272.45,-92.81,1.66],
   [234.16,-6.53,1.55],[237.24,-14.2,1.21],[243.2,5.81,1.43],
   [286.46,4.1,1.36],[291.61,-2.14,1.52],[292.21,-10.8,1.46],
 ])k.tree(x,z,s)
}

export function eastDetail(k,D){
 const buildings=D.buildings||D,glass=glazing(k);
 const build={38:pool,39:arcadeDorm,40:firstDorm,44:kindergarten,45:residence,46:education,47:social};
 for(const b of buildings){
  const n=+b.code.slice(1),fn=build[n];
  if([39,40,41,42,45].includes(n))dormRoofs(k,n,b.parts);
  if(fn)fn(k,b.parts,glass)
 }
 eastGroves(k)
}
