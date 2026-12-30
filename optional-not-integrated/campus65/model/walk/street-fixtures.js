// 指南路校側街具。沿用原版 zhinan-street 和 zhuangjing-inner 的配色與比例。
// 政大站站牌位在西側商家前，研究大樓至東側門是樹穴及分段的單車停車柱。
import {bikeRow} from './street-bikes.js';
const steel='#829399',ink='#34434a',ivory='#f6f3df',green='#287059',pi=Math.PI;

function cabinet(k,x,z,n,warning=false){
 const {box,plane,near}=k,w=n*.81+.22;
 box(x,.18,z,w,.29,1.06,'#7f8580',.017);
 if(warning)near(48,()=>{
  plane(x,.18,z-.538,w,.27,k.paint(192,48,g=>{
   g.fillStyle='#eab74a';g.fillRect(0,0,192,48);g.fillStyle=ink;
   for(let i=-48;i<=192;i+=48){
    g.beginPath();g.moveTo(i,48);g.lineTo(i+23,48);g.lineTo(i+52,0);g.lineTo(i+29,0);g.fill()
   }
  }),pi)
 });
 for(let i=0;i<n;i++){
  const u=x+(i-(n-1)*.5)*.81,h=warning?1.31:i===0?1.17:1.01;
  box(u,.32+h/2,z,.75,h,.85,warning?'#99ae9e':i===0?'#92a6ad':'#acb8ba',.016);
  near(56,()=>{
   box(u,.34+h,z,.79,.058,.9,steel);
   for(let s of [-1,1]){
    box(u,.3+h*.51,z+s*.433,.019,h-.068,.023,steel);
    box(u-.063,.3+h*.51,z+s*.453,.032,.103,.039,ink);
    for(let j=0;j<3;j++)plane(u,.44+.042*j,z+s*.438,.55,.023,steel,s<0?pi:0)
   }
  })
 }
 k.wall(x,z,w,1.06)
}

export function signal(k,x,z,s,label,angle=0,english){
 const {box,cyl,plane,near}=k;
 const c=Math.cos(angle),t=Math.sin(angle);
 const at=(u,d)=>[x+c*u-t*d,z+t*u+c*d];
 const bar=(u,y,d,w,h,l,col,out=0)=>{const [a,b]=at(u,d);return box(a,y,b,w,h,l,col,out,0,-angle)};
 cyl(x,2.44,z,.082,.134,4.86,steel,.012);
 bar(s*2.34,4.59,0,4.84,.104,.101,steel);
 bar(s*.47,4.31,0,1.07,.106,.11,steel).rotation.set(0,-angle,s*.61,'YXZ');
 bar(s*2.13,4.66,-.085,2.27,1.02,.09,green,.014);
 const [a,b]=at(s*2.13,-.144);
 plane(a,4.66,b,2.22,.986,k.paint(384,176,(g,w,h)=>{
  g.fillStyle=green;g.fillRect(0,0,w,h);
  g.strokeStyle=ivory;g.lineWidth=5;g.strokeRect(3,3,w-6,h-6);
  g.textAlign='center';g.fillStyle=ivory;g.font='bold 53px sans-serif';g.fillText(label,192,74,346);
  g.font='bold 26px sans-serif';g.fillText(english||(label.endsWith('巷')?'Lane 197, Sec. 2, Zhinan Rd.':'Zhinan Rd. Sec. 2'),192,120,355);
  g.fillRect(26,145,332,3)
 },false),pi-angle);
 bar(s*4.13,4.66,-.14,1.35,.49,.23,ink,.016);
 bar(0,2.49,-.17,.37,.73,.24,ink,.014);
 near(77,()=>{
  for(let i=-1;i<=1;i++){
   const u=s*4.13+i*.438,[a,b]=at(u,-.334);
   bar(u,4.838,-.36,.357,.066,.333,green);
   cyl(a,4.66,b,.158,.158,.165,i===1?'#ff634f':'#243e36',.005,10).rotation.set(pi/2,-angle,0,'YXZ')
  }
  for(let j=0;j<4;j++)cyl(x,.48+j*.322,z,.148,.148,.157,'#efc557',0,8);
  bar(0,2.65,-.3,.19,.21,.028,'#ed6252')
 });
 k.wall(x,z,.29,.29)
}

export function streetFixtures(k){
 const {box,flat,cyl,plane,wall,near}=k;
 // 學思樓前連續停放，住宿區保留較多空位。停車柱避開電箱和各處樹穴。
 for(const [x,pattern] of [[111.32,'11110111'],[121.75,'1011110'],[130.22,'11011111011'],
   [154.4,'01000001'],[163,'00010'],[169.62,'000000000'],[177.98,'1000']]){
  const w=pattern.length*.78,c=x+(w-.78)/2,z=-138.05;
  flat(c,.047,z,w,1.83,'#a1adb0');
  wall(c,z,w,1.73);
  bikeRow(k,x,z,pattern)
 }
 for(const [x,z,n,warning] of [[94.8,-138.46,1,true],[120,-138.14,2],[152.95,-138.14,1],
  [167.6,-138.14,2,true],[183.62,-138.14,3],[212.5,-137.81,3],[219.27,-135.48,2]]){
  cabinet(k,x,z,n,warning)
 }
 // 指南路二段 149 號及 191 號對面，號誌桿在樹帶中，橫臂朝向路口。
 signal(k,150.02,-138.51,-1,'指南路二段');
 signal(k,230.59,-132.39,-1,'指南路二段197巷',.412);
 // 朝向校內車道的第二支號誌臂，以及門口的交通鏡。
 cyl(141.1,2.41,-138.45,.087,.117,4.78,steel,.01);
 box(142.85,4.59,-138.45,3.66,.098,.1,steel);
 box(144.29,4.61,-138.54,1.34,.48,.24,ink,.015);
 for(let i=-1;i<=1;i++){
  const x=144.29+i*.43;
  box(x,4.795,-138.78,.36,.063,.32,green);
  cyl(x,4.61,-138.74,.156,.156,.18,i===1?'#ff634f':'#253f39',0,10).rotation.x=pi/2
 }
 // 指南路彎道的當心兒童標誌。
 const school=k.paint(128,128,g=>{
  for(const [s,c] of [[0,'#bd4838'],[13,ivory]]){
   g.fillStyle=c;g.beginPath();g.moveTo(64,s*1.56);g.lineTo(s,114-s*.56);
   g.lineTo(128-s,114-s*.56);g.fill()
  }
  g.fillStyle=ink;g.strokeStyle=ink;g.lineWidth=6;
  for(const [u,v] of [[55,48],[77,60]]){
   g.beginPath();g.arc(u,v,6,0,2*pi);g.fill();
   g.beginPath();g.moveTo(u,v+7);g.lineTo(u+2,81);g.lineTo(u+12,97);
   g.moveTo(u+2,81);g.lineTo(u-9,97);g.moveTo(u-10,v+22);g.lineTo(u,v+11);
   g.lineTo(u+10,v+19);g.stroke()
  }
 },false,true);
 cyl(221.31,1.75,-134.83,.055,.076,3.5,steel,0,7);
 plane(221.31,3.08,-134.95,1.21,1.21,school,pi-.39);
 wall(221.31,-134.83,.15,.15);
 for(const [x,z] of [[92,-137.11],[121.06,-137.06],[179.2,-136.69],[205.48,-137.02],[241.4,-126.5]]){
  cyl(x,2.12,z,.05,.078,4.19,steel,.01,7);
  cyl(x,.21,z,.127,.163,.4,steel,0,7);
  cyl(x,4.32,z,.27,.093,.35,ivory,0,7);
  cyl(x,4.55,z,.09,.336,.132,ink,.01,7);
  wall(x,z,.19,.19)
 }
 near(63,()=>{
  for(const [x,z] of [[83.3,-138.88],[152.15,-138.8]]){
   cyl(x,1.42,z,.04,.052,2.81,steel,0,7);
   box(x,2.39,z,.5,.86,.08,ivory,.009);
   cyl(x,2.55,z-.055,.177,.177,.032,'#c54538').rotation.x=pi/2;
   cyl(x,2.55,z-.08,.138,.138,.03,'#2c5f88').rotation.x=pi/2;
   box(x,2.55,z-.108,.31,.039,.021,'#c54538').rotation.z=.79;
   plane(x,2.18,z-.05,.45,.14,k.text('禁止停車',ivory,ink,192,64),pi)
  }
  // 從路面的排水溝望向樹穴，鑄鐵蓋與紅線相鄰。
  for(let x=64.27;x<211;x+=7.88){
   if(x>139&&x<153)continue;
   flat(x,.043,-139.94,.74,.37,ink);
   for(let j=-3;j<=3;j++)flat(x+.095*j,.049,-139.94,.039,.34,steel)
  }
 })
}
