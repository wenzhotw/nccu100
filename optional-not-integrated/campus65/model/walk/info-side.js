// 從麥側門往南看，八德道的柱廊在左，西邊退縮的梯廳和白塔在前。
// 保留白模的折角。每段牆以面向它的右方為 u，往路面為 v。
import {RepeatWrapping} from 'three';

const ivory='#edede8',stone='#696a69',steel='#a7a99e',ink='#2e3944';
const rise=.155;
let ceramic,glass;
function tiles(k){
 if(!ceramic){
  ceramic=k.paint(64,64,g=>{
   g.fillStyle=ivory;g.fillRect(0,0,64,64);
   g.fillStyle='#a8aaaa';
   for(let i=0;i<64;i+=8){
    g.fillRect(i,0,1,64);g.fillRect(0,i,64,1)
   }
  });
  ceramic.map.wrapS=ceramic.map.wrapT=RepeatWrapping
 }
 return ceramic
}
function panel(k){
 if(!glass)glass=k.paint(128,128,g=>{
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  r(0,0,128,128,ink);
  for(const x of [5,66]){
   r(x,5,57,96,'#78919d');
   r(x,5,57,17,'#465e6c');
   r(x,22,57,6,'#aac1c5');
   r(x,105,57,17,'#526573')
  }
 });
 return glass
}

function lamp(k,F,u,v){
 for(const [r,offset,c] of [[.153,.041,ink],[.116,.093,'#f7f0d3']]){
  const m=k.cyl(F.X(u,v+offset),3.96,F.Z(u,v+offset),r,r,.063,c,0,10);
  m.rotation.set(Math.PI/2,F.a,0,'YXZ')
 }
}

function column(k,F,u,depth){
 const {box:B,wall:W,plane:P}=F;
 B(u,2.29,depth,.56,4.58,.54,ivory,.01);
 B(u,4.39,depth/2,.25,.21,depth+.08,stone);
 W(u,depth,.56,.54);
 k.near(45,()=>{
  P(u,2.28,depth+.28,.55,4.56,tiles(k),1.35,11.2);
  lamp(k,F,u,depth+.27)
 })
}

function planter(k,F,u,w,v){
 const {box:B}=F;
 B(u,.215,v,w,.43,.54,ivory);
 B(u,.45,v,w+.04,.112,.62,stone);
 B(u,.7,v-.37,w+.04,.58,.73,'#4a7945',0,.18);
 k.near(45,()=>{
  F.plane(u,.215,v+.279,w,.43,tiles(k),w*2.4,1);
  for(let i=0;i<5;i++){
   const b=B(u+(.2*i-.4)*w,.92+.07*Math.sin(u+i),v-.29,.28,.36,.34,i%2?'#69924d':'#5b8848');
   b.rotation.order='YXZ';b.rotation.z=.48*Math.cos(u+i)
  }
 })
}

// 後門的七階在柱間，第一階與柱腳齊平，門前留平台。
function rearDoor(k,F,u,w,d,door){
 const {box:B,plane:P}=F,n=7,top=n*rise,tread=.25;
 for(let i=0;i<n;i++){
  const y=rise*(i+1),v=d-i*tread;
  B(u,y-rise/2,v/2,w,rise,v,i%2?'#b4b4af':'#c5c5bf');
  B(u,y-.019,v,w,.038,.053,ivory)
 }
 for(const s of [-1,1]){
  const x=u+s*(w/2-.089);
  B(x,.67,d/2,.18,1.34,d,ivory);
  B(x,1.39,d/2,.21,.1,d+.03,stone);
  F.wall(x,d/2,.18,d)
 }
 P(u,top+1.31,.033,w-.35,2.62,door);
 B(u,top+2.74,.4,w,.25,.87,ivory);
 const c=Math.cos(F.a),s=Math.sin(F.a);
 k.floor((x,z)=>{
  const dx=x-F.x,dz=z-F.z,v=dx*s+dz*c;
  if(v<0||v>d||Math.abs(dx*c-dz*s-u)>w/2)return 0;
  return rise*Math.min(n,1+Math.floor((d-v)/tread))
 })
}

// 北側沿街一排白磚方柱、深石橫梁、矮花槽。西端最後一跨退入機房平台。
export function arcade(k,F,l,h,n,door){
 const {box:B,plane:P}=F,start=-l/2,bay=l/n,v=2.11;
 B(0,4.42,v,l,.24,.45,stone);
 B(0,5.03,v,l,1.02,.53,ivory,.011);
 k.near(45,()=>P(0,5.03,v+.275,l,1.02,tiles(k),l*2.4,2.5));
 B(0,h,.04,l+.04,.17,.21,ink);
 if(door)column(k,F,start,v);
 for(let i=0;i<n;i++){
  const u=start+(i+.5)*bay,w=bay-.56;
  column(k,F,u+bay/2,v);
  if(door&&i===6){
   rearDoor(k,F,u,w,v+.27,door);
   continue
  }
  planter(k,F,u,w,v);
  F.wall(u,(v+.28)/2,w,v+.28);
  P(u,.58,.035,w-.17,.88,panel(k));
  B(u,1.11,.085,w,.14,.23,stone);
  P(u,2.84,.037,w-.21,1.86,panel(k));
  B(u,3.84,.16,w+.07,.14,.39,stone);
  B(u,4.08,.14,w+.09,.1,.35,steel)
 }
 // 上層窗組之間有完整的實牆。深色直窗帶逐層中斷。
 if(door){
  for(const i of [0,4,9])for(const y of [7.32,11.07,13.79]){
   P(start+(i+.5)*bay,y,.032,.68,1.64,ink)
  }
  for(const i of [1,2,3,5,6,7,8])for(const y of [8.24,12.48]){
   const u=start+(i+.5)*bay;
   P(u,y,.032,bay-.52,1.99,panel(k));
   B(u,y-1.05,.072,bay-.4,.12,.21,stone)
  }
 }else{
  for(const y of [7.38,10.38,13.38]){
   P(-.96,y,.037,1.71,1.62,panel(k));
   P(1.16,y,.037,.72,1.62,ink)
  }
 }
}

export function equipmentBay(k,F,l,h){
 const {box:B,plane:P}=F;
 // 白模在此後退一段，柱列在同一直線上。
 const v=3.56;
 column(k,F,l/2,v);
 B(0,4.42,v,l,.24,.45,stone);
 B(0,5.03,v,l,1.02,.53,ivory,.011);
 planter(k,F,0,l-.56,v);
 F.wall(0,(v+.28)/2,l,v+.28);
 P(0,3.03,.027,l-.36,2.62,'#55606a');
 B(0,.92,.73,l,1.84,1.52,ivory);
 B(0,2.63,.63,2.61,1.58,1.05,'#bcb9ae');
 k.near(60,()=>{
  for(const u of [-.93,.93])for(let i=0;i<8;i++)B(u,2.17+.132*i,1.17,.52,.066,.054,stone);
  for(const y of [2.08,2.46,2.84])B(0,y,1.46,l,.048,.058,steel);
  for(const x of [-1.7,0,1.7])B(x,2.36,1.46,.05,1.05,.05,steel)
 });
 for(const y of [7.38,10.38,13.38]){
  P(0,y,.031,2.25,1.62,panel(k));
  B(0,y-.88,.07,2.39,.14,.22,stone)
 }
 B(0,h-.78,.05,l,.23,.23,steel)
}

// 麥側路口的廣階切去西北角。用同一組邊界決定踏面與腳底高度。
function cornerSteps(k,F){
 const {box:B,X,Z}=F,n=6,lo=rise*n,hi=lo*2,south=5.44,inner=2.58,flights=[];
 const edge=4.92,north=-5.61,run=2.44,step=.307;
 for(let i=0;i<n;i++){
  const a=north+i*.325,b=edge-i*.325,d=7.76-i*.325*Math.SQRT2;
  const polygon=[[a,0],[a,d+a],[b-d,b],[south,b],[south,0]];
  const y=(i+1)*rise;
  k.poly(polygon.map(([u,v])=>[X(u,v),Z(u,v)]),y-rise,y,i%2?'#b5b5b0':'#c6c6c2');
  flights.push({a,b,d,y})
 }
 for(let i=0;i<n;i++){
  const v=run-step*i,y=lo+(i+1)*rise;
  B(0,y-rise/2,v/2,inner*2,rise,v,i%2?'#b2b3ae':'#c5c6c2');
  B(0,y-.019,v,inner*2,.038,.042,ivory)
 }
 // 灰石壓頂隨著第二段階梯收坡。
 for(const s of [-1,1]){
  const u=(inner+.14)*s;
  B(u,.78,1.54,.28,1.56,3.08,ivory);
  B(u,1.625,2.75,.35,.13,.72,stone);
  B(u,2.555,.43,.35,.13,.91,stone);
  B(u,2.017,.43,.28,.97,.89,ivory);
  for(const [v,y,w,t,c] of [[1.34,1.57,.28,1.1,ivory],[1.646,2.09,.35,.14,stone]]){
   const beam=B(u,y,v,w,t,1.835,c);
   beam.rotation.order='YXZ';beam.rotation.x=Math.atan2(lo,1.568)
  }
  F.wall(u,1.54,.28,3.08)
 }
 // 南側端牆接高塔，從路面看得到指向電算中心的路牌。
 B(south,1.03,edge/2,.32,2.06,edge,ivory);
 B(south,2.1,edge/2,.4,.133,edge+.03,stone);
 F.wall(south,edge/2,.32,edge);
 k.near(45,()=>{
  F.plane(south,1.04,edge+.012,.32,2.02,tiles(k),.8,5);
  F.plane(south,1.74,edge+.025,.29,.21,k.text('←','#faf9f1','#a4423e',120,80))
 });
 const c=Math.cos(F.a),s=Math.sin(F.a);
 k.floor((x,z)=>{
  const dx=x-F.x,dz=z-F.z,u=dx*c-dz*s,v=dx*s+dz*c;
  if(v<0||v>edge||u>south||u<north)return 0;
  if(Math.abs(u)<inner&&v<=run)return Math.min(hi,lo+rise*(1+Math.floor((run-v)/step)));
  for(let i=n-1;i>=0;i--){
   const {a,b,d,y}=flights[i];
   if(u>=a&&v<=b&&v-u<=d)return y
  }
  return 0
 })
}

export function westLobby(k,F,l,h){
 const {box:B,plane:P}=F;
 cornerSteps(k,F);
 P(0,3.38,.032,5.19,3.12,ink);
 P(0,3.22,.049,3.37,2.66,panel(k));
 B(0,5.1,1.59,l,.38,3.32,ivory,.015);
 B(0,4.9,3.1,l,.19,.31,stone);
 for(const s of [-1,1]){
  B(3.2*s,2.5,2.95,.51,5,.55,ivory);
  F.wall(3.2*s,2.95,.51,.55);
  k.near(45,()=>{
   P(3.2*s,2.82,3.236,.51,4.12,tiles(k),1.24,10);
   lamp(k,F,3.2*s,3.225)
  });
  B(.13*s,3.11,.127,.04,.62,.09,steel)
 }
 for(const y of [7.38,10.38,13.38]){
  for(const s of [-1,1]){
   P(2.98*s,y,.037,.54,1.83,ink);
   P(1.17*s,y,.037,2.04,1.79,panel(k));
   B(1.17*s,y-.97,.068,2.16,.15,.23,stone)
  }
 }
 B(0,h-.78,.05,l,.23,.23,steel)
}

export function towerSide(F,h){
 for(let i=0;i<5;i++){
  F.plane(-1.19,5.2+i*3.54,.034,.57,2.91,ink);
  F.box(-1.19,3.69+i*3.54,.051,.66,.12,.17,stone)
 }
 F.box(0,h-.53,.05,5.29,.17,.22,steel)
}

// 西翼抬高的方盒只有一排四扇小窗，端部陽台兩層。下方是高側窗及樹籬。
export function westWing(k,F,l,h){
 const {box:B,plane:P}=F;
 for(let i=0;i<4;i++){
  const u=-5.83+i*2.64;
  P(u,h-2.44,.033,1.05,1.04,ink);
  P(u,h-2.49,.045,.89,.87,'#67818b');
  B(u,h-3,.071,1.16,.12,.17,stone)
 }
 P(5.72,11.8,.036,2.71,5.67,'#485460');
 for(const y of [9.02,11.96]){
  B(5.72,y,.08,2.79,.46,.34,ivory);
  for(const dy of [.49,.76])B(5.72,y+dy,.187,2.75,.054,.082,steel);
  for(const u of [5.13,6.31])B(u,y+.5,.18,.052,.49,.066,steel)
 }
 B(0,6.64,.11,l,.35,.39,stone);
 for(let i=0;i<3;i++){
  const u=(i-1)*5;
  P(u,3.54,.036,3.35,.53,ink);
  for(const j of [-1,0,1])P(u+j*1.08,3.51,.048,1.01,.36,'#6a8188');
  B(u,3.89,.115,3.53,.21,.29,stone);
  B(u,.29,.38,4.98,.58,.86,'#8c9084');
  B(u,.84,.39,4.99,.71,.75,'#59804b',0,.18)
 }
 F.wall(0,.39,15,.86)
}
