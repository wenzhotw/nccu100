import { TorusGeometry } from 'three';

// 指南路校側的公共自行車。共用車輪和籃面，其他零件交由步行版的分區批次合併。
const hoop=new TorusGeometry(.266,.031,4,14);
const tyre='#303448',steel='#9aa3ab',ivory='#efefea',pavement=.05;
let basket;
function basketFace(k){
 return basket??=k.paint(96,56,g=>{
  g.fillStyle='#929da2';g.fillRect(0,0,96,56);
  g.fillStyle='#586671';
  for(let j=6;j<52;j+=7)for(let i=4;i<92;i+=8)g.fillRect(i,j,5,4);
  g.fillStyle=ivory;g.fillRect(37,18,22,12);
  g.fillStyle='#f4c13a';g.fillRect(39,20,18,8)
 })
}

function dock(k,x,z,bare){
 const px=x-.25;
 k.box(px,pavement+.018,z-.42,.21,.036,.49,'#bdc4c4');
 if(bare){
  k.box(px,pavement+.407,z-.42,.044,.79,.044,steel);
  k.box(px,pavement+.81,z-.42,.085,.044,.084,tyre);
  return
 }
 k.box(px,pavement+.408,z-.42,.118,.776,.138,ivory,.01).rotation.x=.17;
 k.box(px+.054,pavement+.803,z-.355,.261,.092,.166,'#65747c').rotation.x=.17;
 k.box(px,pavement+.099,z-.474,.127,.086,.148,'#ef9c43').rotation.x=.17
}

function bicycle(k,x,z,orange){
 const yaw=-.155,c=Math.cos(yaw),s=Math.sin(yaw),gold=orange?'#ef7a3a':'#f4c13a';
 function block(u,y,v,w,h,d,color,out=0){
  return k.box(x+u*c+v*s,pavement+y,z-u*s+v*c,w,h,d,color,out,0,yaw)
 }
 function bar(v1,y1,v2,y2,w,color){
  const m=block(0,(y1+y2)/2,(v1+v2)/2,w,w,Math.hypot(v2-v1,y2-y1),color);
  m.rotation.set(-Math.atan2(y2-y1,v2-v1),yaw,0,'YXZ')
 }
 for(const v of [-.47,.47]){
  const rim=block(0,.297,v,1,1,1,tyre);
  rim.geometry=hoop;
  rim.rotation.y+=Math.PI/2;
  for(const d of [-.19,.19])bar(v-d,.107,v+d,.487,.013,steel)
 }
 // 低跨點車架、後輪護板與前叉。
 bar(.47,.297,.045,.274,.062,gold);
 bar(.045,.274,-.338,.685,.088,gold);
 bar(.045,.274,.179,.875,.056,ivory);
 bar(-.47,.297,-.309,1.043,.06,ivory);
 block(0,.493,.372,.106,.215,.402,gold,.01);
 block(0,.875,.184,.158,.063,.248,tyre);
 block(0,1.048,-.309,.478,.041,.04,steel);
 for(const side of [-1,1])block(side*.204,1.048,-.309,.11,.061,.057,tyre);
 block(0,.85,-.476,.346,.219,.285,steel,.014);
 block(0,.96,-.476,.312,.011,.249,'#5a6774');
 k.plane(x-.622*s,pavement+.85,z-.622*c,.333,.202,basketFace(k),yaw+Math.PI)
}

// x0、z 是第一格的中心。每格寬 0.78，車頭朝指南路，空位仍保留底板和車柱。
export function bikeRow(k,x0,z,pattern){
 k.near(60,()=>{
  for(let i=0;i<pattern.length;i++){
   const x=x0+i*.78,occupied=pattern[i]==='1';
   dock(k,x,z,!occupied&&i%5===2);
   if(occupied)bicycle(k,x,z,i%4===2)
  }
 })
}
