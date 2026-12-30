// 大勇樓東端與羅馬廣場間的三岔口。兩塊草地之間的深色鋪帶直通綜院。
import {asphalt} from './road-materials.js';

export function westCourt(k,{patch,line},walk){
 patch(walk,[[-88.52,-37.54],[-52,-37.54],[-56,-29],[-66,-26.4],[-63.5,-17],
  [-55.3,-9],[-65,-5.6],[-73,-7],[-81,-1],[-91,-11],[-88.3,-17]],.011);
 const beds=[
  [[-80.28,-27.51],[-71.29,-27.51],[-77.5,-19.48]],
  [[-74.12,-16.9],[-69.42,-22.84],[-68.6,-12.18]]
 ];
 for(const points of beds){
  patch('#688e4a',points,.024);
  for(const [i,p] of points.entries())line(...p,...points[(i+1)%3],'#d8d3bb',.34,.026)
 }
 for(const [a,b] of [
  [[-57.05,-37.45],[-67.3,-29.95]],[[-67.3,-29.95],[-85.87,-5.99]],
  [[-67.3,-29.95],[-66.32,-10.87]],[[-67.3,-29.95],[-82.86,-29.89]],
  [[-82.1,-26.43],[-78.2,-16.82]]
 ])line(...a,...b,'#928d80',.84,.041);
 for(const [x,z,s] of [[-83.9,-25,1.16],[-82,-18.66,.96],[-80.2,-33.1,1.28],[-62.89,-11.29,1.02],[-78.1,-25.83,.72]]){
  k.flat(x,.035,z,2.34,2.34,'#b7ad90');
  k.flat(x,.037,z,1.89,1.89,'#688442');
  k.tree(x,z,s)
 }
}

// 停放的車輛只佔用格內，車輪和車燈僅在近處顯示。朝向為車頭的本地 +Z 軸。
export function parked(k,x,z,a,i){
 const paint=['#f9f9ef','#d6d8d3','#475563','#e6e4db','#38517b','#9b5043'][i%6];
 const c=Math.cos(a),s=Math.sin(a);
 const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
 const body=(y,v,w,h,d,col,r=0)=>{
  const [px,pz]=point(0,v);
  k.box(px,y,pz,w,h,d,col,.011,r,a)
 };
 k.wall(x,z,1.54,3.28,a);
 body(.51,0,1.54,.62,3.28,paint,.135);
 body(.94,-.11,1.39,.6,2.06,'#395568',.18);
 body(1.24,-.14,1.27,.085,1.59,paint,.04);
 k.near(62,()=>{
  for(const side of [-1,1]){
   for(const end of [-1,1]){
    const [u,v]=point(side*.726,end*1.04);
    k.cyl(u,.293,v,.296,.296,.164,'#303941',0,9).rotation.set(0,a,Math.PI/2,'YXZ');
    const [p,q]=point(side*.476,end*1.64);
    k.box(p,.59,q,.345,.149,.046,end>0?'#fefad6':'#bf5044',0,0,a)
   }
   const [p,q]=point(side*.696,-.12);
   k.box(p,.991,q,.035,.42,.088,paint,0,0,a)
  }
 })
}

export function parking(k,{patch,line},walk,palm){
 // 行政後場與中圖側巷，對齊各自的車格及斜向。保留主要步行線與公車道。
 for(const [i,[x,z]] of [[7.28,39.99],[7.28,42.13],[11.7,35.71],
  [11.7,37.85],[11.7,42.13],[19.75,35.71],[19.75,37.85],[19.75,42.13]].entries()){
  parked(k,x,z,x===7.28?-Math.PI/2:Math.PI/2,i)
 }
 for(const [i,z] of [-13.45,-11.26,-9.07,5.4,7.59,23.24].entries())parked(k,74.3,z,1.203,i+1);

 // 主館朝操場一側為連續的方格鋪面，沿兩側天井轉到後牆。保留中間的踏階。
 const a=Math.atan2(.588,.809);
 const gym=(u,v)=>[-64.95-.5875*u+.8092*v,113.1-.8092*u-.5875*v];
 const apron=(a,b,c,d)=>patch(walk,[[a,c],[a,d],[b,d],[b,c]].map(pt=>gym(...pt)),.0085);
 apron(-33.78,35,-12.12,4.07);
 apron(-36.94,-18.76,-43.35,-12.12);
 apron(18.76,34.32,-45.12,-12.12);
 apron(-31.62,-18.76,-56.74,-43.35);
 apron(18.76,32.32,-57.83,-45.12);
 const stripe=(u,v,p,q,w=.094,col='#aaa99e')=>line(...gym(u,v),...gym(p,q),col,w,.028);
 for(let u=-33;u<=33;u+=3)stripe(u,3.68,u,6.53,.149);
 for(const v of [3.68,6.53])stripe(-33,v,33,v,.179);
 apron(-33.78,35,4.07,6.73);
 // 壁畫下的平行車格和路邊。兩端轉角保持淨空。
 patch(asphalt,[gym(-11.04,-58.27),gym(11.04,-58.27),gym(11.04,-63.2),gym(-11.04,-63.2)],.010);
 for(let u=-10;u<=10;u+=4)stripe(u,-58.6,u,-60.7,.09,'#f7f3e5');
 stripe(-10,-60.7,10,-60.7,.1,'#f7f3e5');
 for(const [i,u] of [-8,-4,4].entries())parked(k,...gym(u,-59.66),a,i);
 // 以健身房外牆為基線，向綜院量進深。兩排車格間留出連接環道的車道。
 const point=(u,v)=>[-121.36+.809*u-.588*v,109.8-.588*u-.809*v];
 const mark=(u,v,p,q,col='#f7f3e5',width=.092)=>line(...point(u,v),...point(p,q),col,width,.032);
 const face=(mat,points,h)=>patch(mat,points.map(([u,v])=>point(u,v)),h);
 // 健身房突出基線約 2.7，行道樹緊鄰紅線內側，樹穴與牆間留通道。
 const curb=5.14,front=curb+.44,aisle=(front+3.93+13.44)/2;
 patch(asphalt,[[-129.46,104.4],point(0,curb),point(38,curb),point(42,6.5),
  point(42,19),point(37,22),point(10,22),[-132.35,86.7]],.010);
 face(walk,[[-4.3,-.38],[39,-.38],[39,curb],[-4.3,curb]],.012);
 face(walk,[[38,-14],[46,-14],[46,24],[40,24],[40,20.25],[42,19],[42,6.5],[38,curb]],.012);
 face(walk,[[8,22],[38,22],[42,18.8],[42,24.8],[9.9,24.8]],.012);
 for(let i=0;i<8;i++){
  const u=1.9+3.83*i;
  const [x,z]=point(u,curb-.71);
  k.flat(x,.029,z,1.32,1.32,'#779e4d',a);
  palm(x,z,8.8+.48*(i%4))
 }
 const lanes=[[1.3,front,5],[15.45,front,7],[9.1,13.44,5],[22.63,13.44,6]];
 for(const [start,v,n] of lanes){
  for(let j=0;j<=n;j++)mark(start+j*2.21,v,start+j*2.21,v+3.93);
  mark(start,v,start+2.21*n,v);
  mark(start,v+3.93,start+2.21*n,v+3.93)
 }
 for(const [i,[row,slot]] of [[0,1],[0,2],[1,0],[1,4],[1,6],[2,0],[2,2],[2,3],[3,1],[3,2],[3,5]].entries()){
  const [start,v]=lanes[row];
  parked(k,...point(start+(slot+.5)*2.21,v+1.965),a+(row>1?Math.PI:0),i+2)
 }
 for(const [u,v] of [[13.92,front+1.78],[21.48,15.32],[33.55,front+1.94],[37.14,15.54]]){
  const [x,z]=point(u,v);
  k.flat(x,.028,z,2.04,3.87,'#bdb69f',a);
  k.flat(x,.03,z,1.75,3.59,'#779d47',a);
  k.tree(x,z,.93)
 }
 for(let u=1;u<37;u+=5.3)mark(u,aisle,u+2.42,aisle,'#efcf72',.117);
 mark(.1,curb+.15,37.46,curb+.15,'#c76050',.136);
 mark(11,21.81,36.8,21.81,'#c76050',.136)
}
