import {BufferGeometry,CylinderGeometry,Float32BufferAttribute,IcosahedronGeometry,Shape,ShapeGeometry,Vector2} from 'three';

// 第一段 03:26、03:38 與 04:17。以黑白銀車身為主，間隔少量紅、藍和綠車。
const paint=['#e6e9e6','#434d62','#949fa8','#c44b4a','#467eb1','#61877a'];
const palette=[0,1,2,1,0,3,1,2,4,1,0,1,1,2,0,5,1,3,1,4,0,1];
const ink='#2e3243',steel='#9aa3ab';

// 共用各截面的半寬、下緣與上緣，讓車身向車尾收尖並露出後輪。
// 以中心為原點，烘焙描邊時外殼會向兩側等量外擴。
function shell(rows){
 const p=[],rings=rows.map(([z,w,b,t])=>[[-w,b,z],[w,b,z],[w,t,z],[-w,t,z]]);
 function quad(a,b,c,d){p.push(...a,...b,...c,...a,...c,...d)}
 quad(...rings[0].slice().reverse());
 for(let i=1;i<rings.length;i++){
  const a=rings[i-1],b=rings[i];
  for(let j=0;j<4;j++){
   const m=(j+1)%4;
   quad(a[j],a[m],b[m],b[j])
  }
 }
 quad(...rings.at(-1));
 const g=new BufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute(p,3));
 g.computeVertexNormals();
 return g
}
const body=shell([[-.419,.134,-.253,-.106],[-.258,.231,-.232,.145],[.222,.273,-.067,.187],[.419,.185,.005,.196]]);
const seat=shell([[-.348,.17,-.112,.023],[-.155,.23,-.095,.035],[.348,.203,-.043,.112]]);
const apron=shell([[-.344,.098,-.055,.024],[.067,.229,-.129,.113],[.344,.128,-.166,.016]]).rotateX(-Math.PI/2);
const tyre=new CylinderGeometry(.218,.218,.132,8).rotateZ(Math.PI/2);
const rim=new ShapeGeometry(new Shape(Array.from({length:6},(_,i)=>
 new Vector2(.118*Math.cos(i*Math.PI/3),.118*Math.sin(i*Math.PI/3)))));
const grips=new CylinderGeometry(.033,.033,.69,3,1,true).rotateZ(Math.PI/2);
const helmet=new IcosahedronGeometry(1,0);
const stalk=new CylinderGeometry(.014,.014,1,3,1,true);
const lens=new ShapeGeometry(new Shape([[-.5,-.13],[-.28,-.5],[.31,-.5],[.5,.15],[.28,.5],[-.37,.5]].map(p=>new Vector2(...p))));

// 車頭朝本地負 z。三個可視距離只影響外觀，碰撞始終對齊原車格。
export function scooter(k,x,z,yaw,index,y=.025){
 const c=Math.cos(yaw),s=Math.sin(yaw),color=paint[palette[index%palette.length]];
 const block=(u,h,v,w,t,d,col,out=0)=>k.box(x+c*u+s*v,y+h,z-s*u+c*v,w,t,d,col,out,0,yaw);
 const face=(u,h,v,w,t,col,turn=0)=>k.plane(x+c*u+s*v,y+h,z-s*u+c*v,w,t,col,yaw+turn);
 k.wall(x,z,.70,1.64,yaw);
 k.near(90,()=>{
  for(const v of [-.593,.574])block(0,.218,v,1,1,1,ink).geometry=tyre;
  block(0,.211,-.162,.376,.083,.687,ink);
  block(0,.486,.341,1,1,1,color,.012).geometry=body;
  block(0,.719,.371,1,index%3===2?1.13:1,1,ink).geometry=seat;
  block(0,.541,-.461,1,1,1,color,.011).geometry=apron;
  block(0,.928,-.372,1,1,1,ink).geometry=grips;
  block(0,.95,-.396,.422,.164,.217,color);
  face(0,.953,-.508,index%3===2?.218:.289,.113,'#fff1bc',Math.PI).geometry=lens;
  face(0,.592,.766,.281,.106,'#ed4139').geometry=lens;
  face(0,.445,.777,.245,.135,'#f4f4ee').rotation.set(-.181,yaw,0,'YXZ')
 });
 k.near(45,()=>{
  block(0,.428,-.643,.204,.057,.319,color).rotation.set(-.135,yaw,0,'YXZ');
  block(.177,.25,.46,.108,.132,.557,'#565c69').rotation.set(-.185,yaw,0,'YXZ');
  for(const side of [-1,1]){
   const rod=block(.221*side,1.044,-.372,1,.232,1,ink);
   rod.geometry=stalk;
   rod.rotation.set(0,yaw,-side*.453,'YXZ');
   face(.27*side,1.155,-.373,.16,.109,ink,Math.PI).geometry=lens;
   face(.27*side,1.155,-.37,.151,.103,'#b7d6e0').geometry=lens
  }
 });
 k.near(30,()=>{
  for(const side of [-1,1]){
   for(const v of [-.593,.574])face(.068*side,.218,v,1,1,steel,side*Math.PI/2).geometry=rim;
   face(.163*side,.595,.765,.043,.072,'#f5ad31')
  }
  if(index%5===1){
   block(0,.927,.373,.185,.191,.21,index%2?steel:ink).geometry=helmet;
   face(0,.942,.193,.248,.105,'#647e90',Math.PI).geometry=lens
  }
 })
}
