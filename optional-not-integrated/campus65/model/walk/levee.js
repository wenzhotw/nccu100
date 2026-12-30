import {bankSurface} from './bank-surface.js';
import * as T from 'three';

// 外環道靠景美溪的護坡。由內至外依次為草坡、壓頂、格梁與堤外步道。
export function levee(k,W,strip,shift,walk){
 // 道南抽水站在大智樓西北側，低屋面沿外環彎道偏轉。留出樓側通道。
 const yaw=-1.23;
 for(const [x,z,w,d,h] of [[-173.2,-114,13.6,8.1,4.4],[-168.39,-101,13.75,7.9,6.4]]){
  k.box(x,h/2,z,w,h,d,'#c7bfb4',.027,0,yaw);
  k.wall(x,z,w,d,yaw);
  k.box(x,h,z,w+.34,.58,d+.36,'#805451',.015,0,yaw);
  k.box(x,h+.31,z,w-.34,.09,d-.32,'#bcb6ab',0,0,yaw);
  const s=Math.sin(yaw),c=Math.cos(yaw);
  k.plane(x+s*(d/2+.04),h-1.23,z+c*(d/2+.04),w*.86,1.17,'#555e68',yaw);
  for(let i=-2;i<=2;i++)k.box(x+c*i*2.28,h-.98,z-s*i*2.28,.27,1.87,d+.17,'#c7bfb4',0,0,yaw)
 }
 k.box(-168.34,7.64,-100.46,3.52,2.65,3.37,'#d1c9bd',.024,0,yaw);
 k.box(-168.34,9.02,-100.46,3.75,.22,3.53,'#8f8984',.016,0,yaw);
 // 綜院河側樹列外是狹長灰色鋪地，從格線估算分區，外側步道接回球場。
 const grid=k.paint(512,128,g=>{
  g.fillStyle='#929999';g.fillRect(0,0,512,128);
  g.strokeStyle='#cfd3c9';g.lineWidth=1.9;
  for(let i=0;i<16;i++){
   g.strokeRect(i*32,3,32,39);g.strokeRect(i*32,86,32,39)
  }
 });
 k.flat(-180.1,.005,3.9,68.24,13.6,grid,-1.19);
 strip([[-205,-71],[-199.7,-25],[-173.5,40],[-171,45]],3.1,.007,walk);
 strip([[-182,-41],[-190,-40],[-201,-35]],3.1,.007,walk);
 strip([[-172,36],[-166,38],[-150,41]],3.1,.007,walk);
 const path=W.filter(([x,z])=>x<-85&&z>-103);
 strip(path,2.72,.006,walk,12.75);
 strip(path,.085,.0145,'#ede9d3',14);
 const mat=k.paint(128,256,g=>{
  g.fillStyle='#697374';g.fillRect(0,0,128,256);
  g.fillStyle='#536166';g.fillRect(9,0,4,178);
  for(const y of [0,85])g.fillRect(0,y+9,128,5);
  g.fillStyle='#c5c6b7';g.fillRect(0,0,9,178);
  for(const y of [0,85,169])g.fillRect(0,y,128,9);
  g.fillStyle='#ded8c8';g.fillRect(0,177,128,23);
  g.fillStyle='#819f55';g.fillRect(0,200,128,56)
 });
 mat.map.wrapS=T.RepeatWrapping;
 // 內政部 2026 年 20 公尺 DTM，堤頂相對校地的高差估值。
 // 白模 z=25 約 (21.9−18.1)×0.8，z=80、115 約 2.6×0.8。
 // 沿線轉折、坡腳、踏階及平台寬度依空照估計，保留既有車道與堤外球場。
 const distances=[0],banks=[4.36,6.8,8.88,11.62].map(d=>shift(W,d));
 const surface=bankSurface(k,mat,true);
 W.slice(1).forEach(([x,z],i)=>distances.push(distances[i]+Math.hypot(x-W[i][0],z-W[i][1])));
 const at=(s,d)=>{
  const j=distances.findIndex(t=>t>=s),t=(s-distances[j-1])/(distances[j]-distances[j-1]);
  const [x,z]=W[j-1],[a,b]=W[j],u=a-x,v=b-z,r=Math.hypot(u,v);
  return [x+u*t-d*v/r,z+v*t+d*u/r,-Math.atan2(v,u)]
 };
 const levels=[[24,0],[46,2.25],[95,2.64],[164,3.04],[217,2.08],[269,2.08],[291,1.7],[310,0]];
 function height(s){
  const j=levels.findIndex(([t])=>t>=s);
  if(j<1)return .022;
  const [a,h]=levels[j-1],[b,y]=levels[j];
  return .022+h+(y-h)*(s-a)/(b-a)
 }
 // 特別在棚架與階梯下插入斷面。階梯兩側的邊帶和踏面完全沿著草坡。
 const stairs=[65,103,164,194,222,240,268];
 const marks=[...distances.filter(s=>s>24&&s<310),...levels.map(([s])=>s)];
 for(const a of stairs)marks.push(a-1.46,a+1.46);
 let prev;
 for(const s of marks.sort((a,b)=>a-b)){
  const j=distances.findIndex(t=>t>=s),t=(s-distances[j-1])/(distances[j]-distances[j-1]);
  const next=banks.map((line,i)=>{
   const [x,z]=line[j-1],[u,v]=line[j];
   const stop=Math.abs(s-222)<7;
   const [X,Z]=stop?at(s,[4.36,5.84,9.36,11.62][i]):[x+(u-x)*t,z+(v-z)*t];
   return [X,i===1||i===2?height(s):.022,Z,s/2.33,[0,.22,.31,1][i]]
  });
  if(prev)surface.join(prev,next);
  prev=next
 }
 surface.finish();
 for(const station of stairs){
  const h=height(station),stop=station===222;
  for(const [start,end] of [[4.36,stop?5.84:6.8],[11.62,stop?9.36:8.88]]){
   const n=Math.ceil(h/.19),step=(end-start)/n,dir=Math.sign(step);
   // 細階只在近處出現，腳下仍採連續坡面，避免鏡頭上下震動。
   k.near(90,()=>{
    for(let i=0;i<n;i++){
     const [x,z,yaw]=at(station,start+(i+.5)*step);
     k.box(x,(h-.022)*(i+1)/n-.085,z,2.74,.245,Math.abs(step)+.006,i%2?'#c4c2b4':'#dedaca',0,0,yaw);
    }
    for(const sign of [-1,1]){
     const [x,z,yaw]=at(station+sign*1.34,(end+start)/2);
     k.box(x,h*.5+.097,z,.13,.19,Math.hypot(end-start,h),'#c8c6bc').rotation.set(-dir*Math.atan2(h,Math.abs(end-start)),yaw,0,'YXZ')
    }
   })
  }
 }
 // 淺藍弧棚沿道路轉向，支柱靠後，中央讓出通往兩座球場之間的走道。
 const deck=height(222),angle=-1.38,c=Math.cos(angle),s=Math.sin(angle);
 const point=(u,v)=>[-142.44+c*u+s*v,80-s*u+c*v];

 strip([point(0,-2),point(0,6),[-161.5,76.8]],2.7,.008,walk);
 function beam(u,y,v,w,h,d,color,tilt=0){
  const [x,z]=point(u,v);
  k.box(x,y+deck,z,w,h,d,color,0,0,angle).rotation.set(tilt,angle,0,'YXZ')
 }
 for(const u of [-5.6,-2.7,2.7,5.6]){
  beam(u,1.39,1.26,.18,2.78,.18,'#ac5546');
  k.wall(...point(u,1.26),.18,.18,angle);
  const [px,pz]=point(u,.72);
  k.box(px,deck+2.09,pz,.11,.11,1.62,'#b75040').rotation.set(.85,angle,0,'YXZ');
  beam(u,2.73,0,.14,.14,3.54,'#e7e8dd')
 }
 for(const v of [-1.5,-.75,0,.75,1.5]){
  const y=3.1-.11*v*v;
  beam(0,y,v,12.95,.12,.81,'#76bfde',.22*v);
  for(let i=-5;i<=5;i++)beam(i*1.26,y+.071,v,.055,.04,.81,'#478499',.22*v)
 }
 for(const v of [-1.81,1.81])beam(0,2.74,v,13,.17,.11,'#e7e8dd')
}
