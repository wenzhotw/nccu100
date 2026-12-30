import {CylinderGeometry,ExtrudeGeometry,IcosahedronGeometry,Shape,ShapeGeometry,Vector2} from 'three';

// 沿用原版大智樓停車場的車色與低踏板。共用輪廓交給 Campus65 靜態烘焙。
// 車殼後緣較寬，讓尾燈和車牌落在同一個直面上。
const paint=['#e6e9e6','#434d62','#537598','#c44b4a','#8ec2b7','#efbb5e'];
const palette=[0,1,2,1,0,3,1,4,2,1,5,1,1,2,0,0,1,3,1,4,0,1];
const ink='#303445',steel='#9aa3ab';
const profile=new Shape([[-.36,-.5],[.36,-.5],[.5,-.26],[.5,.24],[.21,.5],[-.21,.5],[-.5,.24],[-.5,-.26]]
 .map(([u,v])=>new Vector2(u,v)));
const shell=new ExtrudeGeometry(profile,{depth:1,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,-.5,0);
const tyre=new CylinderGeometry(.218,.218,.132,8).rotateZ(Math.PI/2);
const rim=new ShapeGeometry(new Shape(Array.from({length:6},(_,i)=>
 new Vector2(.112*Math.cos(i*Math.PI/3),.112*Math.sin(i*Math.PI/3)))));
const fender=new IcosahedronGeometry(1,0).scale(.16,.095,.253);
const stalk=new CylinderGeometry(.013,.013,1,3,1,true);

// 車頭朝本地負 z，碰撞盒與車格採同一個旋轉中心。遠處隱藏細件時仍保留碰撞。
export function scooter(k,x,z,yaw,index,y=.025){
 const c=Math.cos(yaw),s=Math.sin(yaw),color=paint[palette[index%palette.length]];
 const block=(u,h,v,w,t,d,col,out=0)=>k.box(x+c*u+s*v,y+h,z-s*u+c*v,w,t,d,col,out,0,yaw);
 const face=(u,h,v,w,t,col,turn=0)=>k.plane(x+c*u+s*v,y+h,z-s*u+c*v,w,t,col,yaw+turn);
 k.wall(x,z,.70,1.64,yaw);
 k.near(90,()=>{
  for(const v of [-.602,.575])block(0,.218,v,1,1,1,ink).geometry=tyre;
  block(0,.245,0,.395,.104,1.05,ink);
  block(0,.456,.334,.552,.408,.926,color,.015).geometry=shell;
  const seat=block(0,.712,.344,.53,.16,.872,ink);
  seat.geometry=shell;
  seat.rotation.set(-.055,yaw,0,'YXZ');
  block(0,.573,-.489,.092,.79,.107,steel).rotation.set(.289,yaw,0,'YXZ');
  block(0,.591,-.412,.418,.679,.167,color,.012).rotation.set(.3,yaw,0,'YXZ');
  block(0,.944,-.338,.7,.055,.068,ink);
  block(0,.963,-.35,.404,.172,.259,color,.01)
 });
 k.near(45,()=>{
  block(0,.424,-.604,1,1,1,color).geometry=fender;
  face(0,.963,-.482,.229,.098,'#fff1bc',Math.PI);
  face(0,.567,.799,.224,.08,'#fa483b');
  face(0,.411,.799,.24,.109,'#f4f4ee');
  for(const side of [-1,1]){
   for(const v of [-.602,.575])face(.068*side,.218,v,1,1,steel,side*Math.PI/2).geometry=rim;
   face(.154*side,.567,.799,.052,.065,'#f5ad31');
   const rod=block(.228*side,1.049,-.338,1,.231,1,ink);
   rod.geometry=stalk;
   rod.rotation.z=-side*.391;
   block(.272*side,1.159,-.338,.155,.102,.04,ink);
   face(.272*side,1.16,-.316,.119,.072,'#b7d6e0')
  }
 })
}
