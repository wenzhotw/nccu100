// 空拍 4、13、15 的中圖側高架，7、19、20 的田徑場側橋頭。
// 沿白模橋軸設坡度，照片只能判讀相對高差。標高與寬度都在 resizeCampus 前計算。
import {asphalt} from './road-materials.js';
import {roadPlan} from './road-surfaces.js';
const white='#f4f4ee',yellow='#f2d36b',concrete='#c0beb3',steel='#65707b';
const clamp=t=>Math.max(0,Math.min(1,t));

// z 是中線里程在白模 Z 軸上的投影。道路、欄杆、橋墩共用同一個局部座標與縱坡。
function viaduct(k,{x0,z0,turn=0,begin,crest,end,high,width,under}){
 const yaw=Math.atan(turn),c=Math.cos(yaw),s=Math.sin(yaw),edge=width/2-.16;
 const axis=z=>x0+turn*(z-z0);
 const height=z=>.032+(high-.032)*clamp((z-begin)/(crest-begin));
 const X=(u,z)=>axis(z)+u*c,Z=(u,z)=>z-u*s;
 const barrier=(u,a,b,w,levels)=>k.wall(X(u,(a+b)/2),Z(u,(a+b)/2),w,(b-a)/c,yaw,levels);
 const span=(u,a,b,w,top,thick,color,out=0)=>{
   // 以頂面兩端為準，旋轉後把中心沿法線向下退半個厚度，坡頂不留裂縫。
   const mid=(a+b)/2,dy=height(b)-height(a),length=(b-a)/c;
   const pitch=Math.atan2(dy,length),push=Math.sin(pitch)*thick/2;
   const m=k.box(X(u,mid)+push*s,(height(a)+height(b))/2+top-Math.cos(pitch)*thick/2,
     Z(u,mid)+push*c,w,thick,Math.hypot(length,dy),color,out);
   m.rotation.set(-pitch,yaw,0,'YXZ');
 };
 const cross=(z,y,w,h,d,color,out=0)=>k.box(axis(z),y,z,w,h,d,color,out,0,yaw);
 const pier=(z,d)=>{
   const h=height(z)-.59;
   cross(z,(h-.38)/2,width*.56,h-.38,d,concrete,.04);
   cross(z,h-.175,width*.9,.41,d+.31,concrete,.028);
 };
 k.floor((x,z,level)=>{
   const u=(x-axis(z))*c;
   if(Math.abs(u)>width/2)return 0;
   const t=z+u*s;
   if(t<begin||t>end)return 0;
   if(under&&t>=under.start&&t<=under.end&&level<under.split)return 0;
   return height(t);
 });
 for(const [a,b] of [[begin,crest],[crest,end]]){
   span(0,a,b,width,0,.17,asphalt);
   span(0,a,b,width-.08,-.17,.45,concrete,.025);
   for(const sign of [-1,1]){
     const u=edge*sign;
     span(u,a,b,.31,.29,.31,white,.012);
     span(u,a,b,.29,1.15,.21,white,.015);
     span(u-sign*.41,a,b,.10,.012,.012,white);
     const count=Math.ceil((b-a)/2.35);
     for(let i=0;i<count;i++){
       const z=a+(b-a)*i/count;
       k.box(X(u,z),height(z)+.61,Z(u,z),.24,.71,.26,white,0,0,yaw);
     }
   }
 }
 for(const sign of [-1,1]){
   const u=edge*sign;
   if(under){
     // 同一垂直投影上，下層可穿越，上層不可穿過欄杆。橋台也只擋下層。
     barrier(u,begin,under.start,.31);
     barrier(u,under.start,under.end,.31,{bottom:under.split});
     barrier(u,under.end,end,.31);
   }else barrier(u,begin,end,.31);
   // 斜面下的擋土牆共用整段頂線，避免一截一截的台階露出橋面。
   const stop=under?under.start:185.6,start=begin+1.2,mid=(start+stop)/2;
   const m=k.box(X(u,mid),0,Z(u,mid),.24,1,(stop-start)/c,concrete,0,0,yaw);
   const g=m.geometry=m.geometry.clone(),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
     const z=p.getZ(i)>0?stop:start;
     p.setY(i,p.getY(i)>0?height(z)-.05:-.12);
   }
   g.computeVertexNormals();
 }
 if(under){
   for(const z of [under.start,under.end]){
     k.wall(axis(z),z,width-.12,1.2,yaw,{top:under.split});
     const h=height(z)-.55;
     cross(z,h/2,width-.12,h,1.2,concrete,.035);
     cross(z,h-.34,width+.08,.58,1.53,steel,.028);
   }
 }
 // 橫向伸縮縫與減速標線，沿坡面鋪設。
 for(const z of [crest+.37,end-1.35])span(0,z,z+.13,width-.7,.022,.013,steel);
 for(const z of [begin+2.4,end-6.7]){
   for(let i=0;i<4;i++)for(const sign of [-1,1]){
     const t=z+.34*i;
     span(sign*(width/4-.11),t,t+.122,width/2-1.14,.018,.01,white);
   }
 }
 return {height,axis,span,pier};
}

export function bridges(k,strip,drives){
 const {flat:F,box:B,cyl,plane:P,text}=k;
 // 濟賢橋。側車道接沿溪路，橋台分別落在上下游兩側的路肩外。
 const x=146.15,begin=-27,crest=35,end=78.3;
 const ji=viaduct(k,{x0:x,z0:0,begin,crest,end,high:5.85,width:6.63,under:{start:33,end:46.5,split:3.3}});
 for(const z of [54.2,70.8])ji.pier(z,1.65);
 F(x,.009,2.8,18,65.6,'#d4d2c1');
 F(x,.014,3.35,15.1,68.1,asphalt);
 // 導覽圖的側車道在下層，淺色引橋從坡頂跨過沿溪車道，接上原有白模橋身。
 for(const sign of [-1,1]){
   const sx=x+sign*5.28;
   drives.push([[[sx,-28.5],[sx,36.9]],4.18]);
 }
 roadPlan.push([[[x-3.315,29],[x+3.315,29],[x+3.315,46],[x-3.315,46]],'#fff9e5']);
 for(const sign of [-1,1]){
   for(const [a,b] of [[begin,crest],[crest,end]])ji.span(sign*.115,a,b,.105,.014,.012,yellow);
   const edge=x+sign*3.24;
   F(x+sign*7.3,.024,2.35,.11,64.3,'#c05947');
   for(let i=0;i<4;i++)F(edge-sign*1.65,.032,-28.2-i*.38,3.15,.16,white);
   for(const z of [-22,3,28,56]){
     const pole=edge-.09*sign,y=ji.height(z);
     cyl(pole,y+2.48,z,.065,.095,4.96,steel,.008,7);
     B(pole-.39*sign,y+4.94,z,.84,.13,.2,steel);
     B(pole-.74*sign,y+4.89,z,.74,.14,.325,white);
   }
   const sx=x+5.28*sign;
   for(const d of [-1,1])F(sx+d*.32,.023,-19,.18,1.25,white,-d*.62);
   F(sx,.024,-18,.2,2.62,white);
   F(sx,.026,34.7,3.66,.23,white);
   for(let i=0;i<4;i++)F(sx-.99+i*.66,.027,35.9,.37,1.5,white);
 }
 // 空拍 13、15。橋尾落在對岸橋台，續接樹林中的彎道，管制線仍是原遊戲的可走邊界。
 const beyond=[[x,end],[x,83.6],[146.54,87.8],[147.95,92.1],[150.4,96.05],[153.94,99.69],[158.6,104.01]];
 const h=ji.height(end);
 B(x,h/2-.035,end+1.83,8.53,h-.07,5.94,concrete,.027);
 B(150.1,h/2-.08,92.45,17.88,h-.16,20.67,'#77a75c');
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){
   const z=81.9+4.95*i,u=146.15+side*(7.61+Math.sin(i))+.54*i*i;
   k.ball(u,-.37,z,7,6.3,6.64,i%2?'#75a859':'#82b45c');
   k.tree(u, z,1.73+.27*Math.sin(u),4.92)
  }
  strip(beyond,.127,h+.023,white,side*2.94);
  strip(beyond,.106,h+.023,yellow,side*.115);
  B(x+side*2.83,h+.5,end,.27,1,.27,steel,.014)
 }
 strip(beyond,6.63,h,asphalt);
 for(let i=-2;i<=2;i++)B(x+1.12*i,h+.87,end,1.12,.155,.138,i%2?white:'#cc5546');
 k.wall(x,end,6.3,.32);
 cyl(149.63,1.36,-26.8,.057,.069,2.72,steel);
 cyl(149.63,2.54,-26.87,.54,.54,.13,'#d53d40',.012,16).rotation.x=Math.PI/2;
 B(149.63,2.54,-26.95,.77,.17,.04,white);
 P(149.63,1.23,-26.91,.42,1.5,text('嚴禁逆向行駛',white,'#b14f45',96,512),Math.PI);

 // 渡賢橋的斜向引道從球場側的三岔路接上。原來的過橋換場點與回程點仍在同一軸上。
 const du=viaduct(k,{x0:-23,z0:195,turn:.1,begin:174.3,crest:196,end:214.45,high:2.65,width:9.51});
 const approach=[[-26.13,167.7],[du.axis(174.85),174.85]];
 strip(approach,9.51,.025,asphalt);
 drives.push([approach,9.51]);
 for(const z of [186.3,205.9])du.pier(z,1.39);
 for(let z=174.86;z<213;z+=4.5)du.span(0,z,z+2.2,.15,.014,.012,yellow);
 F(du.axis(173.15),.034,173.15,8.09,.24,white,Math.atan(.1));
 k.wall(du.axis(214),214,9.6,.26);
}
