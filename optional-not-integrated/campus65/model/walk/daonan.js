import {ExtrudeGeometry,Shape} from 'three';
import {parked} from './air-district.js';
import {signal} from './street-fixtures.js';
import {scooter} from './daonan-scooter.js';
import {roadPlan} from './road-surfaces.js';

const pi=Math.PI,white='#f9f6e4',road='#606876',stone='#b8b7aa',metal='#506072',silver='#ced7d6',red='#dc5348';
const turn=[[-145.46,-136.96],[-161,-135.4],[-177.4,-135.3],[-184,-134.23],[-192,-133.8],[-195.13,-133.46]];
const under=[[-195.18,-133.6],[-195.18,-154.4]];
// 距離 s 從橋下岔口起算。d 正向為河堤，負向為抽水站。
const yaw=-Math.atan2(39.09,16.36);
export const point=(s,d)=>[-195.13+Math.cos(yaw)*s+Math.sin(yaw)*d,-133.46-Math.sin(yaw)*s+Math.cos(yaw)*d];

function pole(k,x,z,h){
 k.cyl(x,h/2,z,.061,.079,h,metal,.009,8);
 for(let i=0;i<4;i++)k.cyl(x,.18+i*.32,z,.084,.085,.16,'#ffbf38',0,8);
 k.wall(x,z,.16,.16)
}
function approach(k,strip,drives){
 const {poly,box,flat,wall}=k;
 // Vst0gebN2OxZ0fsItYBiLg，新光路口向右回折。通道旁的槽化線止於橋台。
 poly([[-152,-139.62],[-141,-139.62],[-141,-133],[-152,-132],[-179,-131.28],[-187,-130.5],[-192,-129.95],
  [-197.6,-131.3],[-198.25,-133.92],[-198.25,-138.12],[-152,-138.12]],-.09,.027,road);
 strip(under,6.14,.029,road);
 strip([[-196,-154.5],[-179,-154.07],[-158,-153.5],[-146.93,-153]],4.3,.019,road);
 drives.push([turn,5.3],[under,6.14]);
 signal(k,-140.4,-139.04,1,'新光路一段',-pi/2,'Xinguang Rd. Sec. 1');
 flat(-143.58,.042,-142.45,.26,5.1,white);
 flat(-150.53,.042,-147.91,.26,5.13,white);
 flat(-147.27,.035,-151.25,9.66,1.86,road);
 // 橋頭下來右轉的導引箭頭。
 flat(-148.3,.042,-138.919,.153,2.1,white);
 flat(-149.03,.043,-137.88,1.61,.156,white);
 poly([[-150.56,-137.88],[-149.47,-138.34],[-149.47,-137.42]],.034,.047,white);
 for(const x of [-151.91,-152.57,-153.23]){
  flat(x,.052,-137.33,.107,.699,white,.68)
 }
 // 橋端楣柱與紅磚人行道，沿用遊戲原來的石灰色與深色題字。
 for(const z of [-138.29,-151.93]){
  box(-152.25,.81,z,.67,1.604,.64,'#a4a39a',.022);
  box(-152.25,1.65,z,.85,.142,.819,'#b6b4a9',.014);
  k.plane(-151.902,1.01,z,.47,1.02,k.text('道南橋',null,'#3b3837',128,332),pi/2)
 }
 for(let i=0;i<12;i++)flat(-141.95,.045,-150.08+i*.894,1.66,.394,white);
 strip([[-142,-132.99],[-152,-132.1],[-180,-131.54],[-188,-130.5]],.117,.04,red);
 strip([[-152,-137.76],[-181.85,-137.76],[-183.95,-136.3]],.11,.041,white);
 // 不讓引道底下形成可見縫隙。此處只畫橋台斜面，橋面坡度沿用分段梁。
 const side=new Shape();
 side.moveTo(0,-.16);side.lineTo(30,-.16);side.lineTo(30,.012);side.lineTo(0,3.4);side.closePath();
 box(-182,0,-152.06,1,1,1,stone).geometry=new ExtrudeGeometry(side,{depth:13.9,bevelEnabled:false});
 wall(-167,-145.11,30,13.9);
 for(const x of [-181,-177,-173,-169,-165,-161,-157]){
  const h=(-152-x)*.114;
  box(x,h*.43,-138.136,.077,h*.9,.07,'#909387')
 }
 for(const [x,z] of [[-181.6,-137.48],[-154,-137.95],[-169.6,-131.36]]){
  pole(k,x,z,4.69);
  const dir=z< -135?1:-1;
  box(x,4.64,z+.52*dir,.091,.078,1.12,metal);
  box(x,4.56,z+dir,.37,.13,.61,white,.022)
 }
 // 平行停車的路肩與橋側分隔牆。保留路中央兩向箭頭的視距。
 for(const [a,b] of [[-179,-171.8],[-171.75,-162.5],[-162.45,-150]]){
  box((a+b)/2,.52,-130.9,b-a,1.04,.26,'#baaa93',.02);
  wall((a+b)/2,-130.9,b-a,.26);
  box((a+b)/2,1.07,-130.9,b-a+.014,.11,.37,stone);
 }
 for(let i=0;i<4;i++){
  const x=-175.1+i*5.27;
  if(i!==2)parked(k,x,-132.58,pi/2,i===3?4:i*2);
  flat(x,.041,-133.54,4.98,.071,white);
  for(const d of [-2.5,2.5])flat(x+d,.042,-132.6,.076,1.94,white);
 }
 for(let i=0;i<4;i++)scooter(k,-166.04+i*.88,-132.58,pi+.115,i+10,.027);
 for(let i=0;i<15;i++)k.ball(-178.08+i*1.906,.71,-130.15,1.18,.68,.71,i%2?'#63953c':'#76a343');
 for(const [x,z,a] of [[-154,-136.32,pi+.08],[-174,-136,pi],[-165,-134.42,0],[-186.8,-133.33,0],[-196.6,-135,pi/2]]){
  const c=Math.cos(a),s=Math.sin(a);
  const pts=[[-1.22,.115],[.33,.115],[.17,.46],[1.34,0],[.17,-.46],[.33,-.115],[-1.22,-.115]];
  poly(pts.map(([u,v])=>[x+c*u+s*v,z-s*u+c*v]),.032,.045,white)
 }
}

function tunnel(k){
 const {box,flat,plane,wall,cyl,paint,near}=k;
 // J3drUBSXXRO8L0aOW_xyAg。橋底淨高約兩公尺，橋面仍是原本的封閉區。
 for(const [a,b] of [[-204,-198.3],[-192.06,-182]]){
  box((a+b)/2,1.32,-145.11,b-a,2.68,13.94,stone,.02);
  wall((a+b)/2,-145.11,b-a,13.94)
 }
 wall(-195.18,-145.11,6.24,13.94,0,{bottom:2.55,top:3.46});
 for(const s of [-1,1]){
  const x=-195.18+s*3.07;
  box(x,.29,-145.11,.124,.54,13.94,metal);
  box(x,1.27,-145.11,.05,.22,13.94,'#bc8446');
  flat(x-s*.35,.045,-145.11,.114,13.94,white);
  for(let i=0;i<7;i++)box(x+s*.2,.23+i*.335,-138.1,.39,.31,.12,i%2?metal:'#ffc545')
 }
 flat(-195.18,.036,-145.11,6.15,13.93,'#434c5b');
 for(const z of [-139.26,-142.2,-145.14,-148.08,-151.02])flat(-195.18,.046,z,.092,1.48,'#f8d075');
 for(const z of [-141,-145.11,-149.2])box(-195.18,2.545,z,1.28,.062,.19,white);
 box(-195.18,2.926,-138.08,6.88,.79,.16,'#9b9d93',.014);
 const limit=paint(128,128,g=>{
  g.beginPath();g.arc(64,64,62,0,2*pi);g.fillStyle=red;g.fill();
  g.beginPath();g.arc(64,64,51,0,2*pi);g.fillStyle=white;g.fill();
  g.fillStyle='#272d3b';g.font='bold 33px sans-serif';g.textAlign='center';g.fillText('2公尺',64,76,86);
  for(const d of [-1,1]){
   g.beginPath();g.moveTo(64,64+23*d);g.lineTo(51,64+40*d);g.lineTo(77,64+40*d);g.fill()
  }
 },false,true);
 plane(-195.18,2.964,-137.98,.798,.798,limit);
 pole(k,-198.93,-137.27,3.21);
 const label=paint(256,512,g=>{
  g.fillStyle='#145a9e';g.fillRect(0,0,256,512);
  g.strokeStyle=white;g.lineWidth=6;g.strokeRect(6,6,244,500);
  g.textAlign='center';g.fillStyle=white;g.font='bold 57px sans-serif';
  ['道南河濱公有','機車停車場'].forEach((t,j)=>[...t].forEach((c,i)=>g.fillText(c,181-105*j,76+i*62)));
  g.font='bold 104px sans-serif';g.fillText('←',128,474)
 },false);
 box(-198.93,2.06,-137.16,1.09,2.24,.092,metal,.013);
 plane(-198.93,2.06,-137.1,1.08,2.22,label);
 pole(k,-199.92,-136.75,2.36);
 cyl(-199.92,2.34,-136.75,.52,.52,.144,'#fe833a',.013,20).rotation.set(1.74,.45,0,'YXZ');
 cyl(-199.88,2.325,-136.67,.457,.457,.087,'#a0c5d4',0,20).rotation.set(1.74,.45,0,'YXZ');
 // 通往封閉橋面的階梯，與可走的河堤階梯分開。
 box(-191.26,1.716,-137.24,1.531,3.429,1.8,stone);
 wall(-191.26,-137.24,1.531,1.8);
 for(const y of [3.98,4.436]){
  box(-191.26,y,-136.36,1.54,.069,.073,silver);
  box(-191.99,y,-137.22,.069,.069,1.77,silver)
 }
 for(const z of [-136.36,-138.06])box(-191.99,3.91,z,.069,1.039,.072,metal);
 const steps=19,run=.331;
 for(let i=0;i<steps;i++){
  const h=3.454*(1-i/steps);
  box(-190.5+run*(i+.5),h/2,-137.24,run+.002,h,1.8,i%2?'#c7c6bc':'#d8d2c4')
 }
 wall(-190.5+steps*run/2,-137.24,steps*run,1.8);
 for(const z of [-136.37,-138.08]){
  for(let i=0;i<=6;i++)box(-190.49+i*1.04,3.454*(1-i/6)+.52,z,.069,1.01,.073,metal);
  for(const h of [2.21,2.73])box(-187.37,h,z,7.29,.071,.075,silver,.012).rotation.z=-.505
 }
 for(let i=0;i<3;i++)scooter(k,-189.51+i*.95,-135.47,.095-i*.088,i+1,.029);
 near(55,()=>{
  for(let i=0;i<=3;i++)flat(-189.99+i*.95,.046,-135.46,.073,1.92,white)
 })
}

function station(k,drives){
 const {box,wall,plane,text,flat,near,cyl}=k;
 const block=(s,y,d,w,h,t,col,out=0)=>{
  const [x,z]=point(s,d);
  return box(x,y,z,w,h,t,col,out,0,yaw)
 };
 const barrier=(s,d,w,t)=>wall(...point(s,d),w,t,yaw);
 const face=(s,y,d,w,h,m,r=0)=>{
  const [x,z]=point(s,d);
  plane(x,y,z,w,h,m,yaw+r)
 };
 const pad=(s,y,d,w,t,col)=>{
  const [x,z]=point(s,d);
  flat(x,y,z,w,t,col,yaw)
 };
 // 入口的滑門收到站房一側。警示燈、門柱、茶攤與值勤位置均在車道外。
 const cream='#e3dbbe',brown='#874c40',gold='#ffdb81',deck='#646e79';
 pad(17.86,.025,-5.26,26.32,4.68,deck);
 block(5.66,.66,-5.61,.14,1.27,4.85,'#95aaa6',.012);
 barrier(5.66,-5.61,.18,4.85);
 for(const y of [.094,1.27,2.17])block(5.66,y,-5.61,.17,.108,4.88,metal);
 for(let i=0;i<=20;i++)block(5.66,1.7,-3.22-i*.24,.089,.947,.058,metal);
 face(5.577,.75,-5.61,4.37,.68,text('防汛通道　禁止停車','#c9d2c8','#b53934'),-pi/2);
 for(const d of [-3.16,3.32]){
  const [x,z]=point(5.66,d);
  pole(k,x,z,2.43);
  cyl(x,2.54,z,.106,.12,.25,'#ff9626',.015,8);
  cyl(x,2.392,z,.154,.154,.09,metal,0,8)
 }
 // 短向站房、長向泵房和屋面高差。窗只在沿路機房的高窗帶。
 for(const [a,b,h] of [[7.76,14.24,4.67],[14.24,30,4.05]]){
  const s=(a+b)/2,w=b-a;
  block(s,h/2,-11.02,w,h,8.04,cream,.028);
  barrier(s,-11.02,w,8.04);
  roadPlan.push([[point(a,-7),point(b,-7),point(b,-15.04),point(a,-15.04)],'#e7b994']);
  block(s,.43,-11.02,w+.04,.86,8.13,'#b8b3a4');
  block(s,h-.34,-11.02,w+.2,.78,8.35,brown,.018);
  block(s,h+.04,-11.02,w-.36,.146,7.83,'#b8b7ad');
  for(const d of [-14.97,-7.07])block(s,h+.154,d,w+.26,.14,.24,stone,.014)
 }
 block(10.99,1.56,-6.963,3.98,3.04,.131,'#686c66',.014);
 block(10.99,1.47,-6.86,3.63,2.84,.091,'#afb7ae');
 for(const s of [9.18,10.99,12.8])block(s,1.5,-6.804,.066,2.94,.082,metal);
 for(const s of [10.84,11.14])block(s,1.31,-6.725,.052,.45,.118,metal);
 block(10.99,3.164,-6.69,4.48,.166,.88,stone,.016);
 face(11,4.32,-6.804,5.65,.85,text('道 南 抽 水 站',null,gold));

 face(13.48,2.07,-6.963,.77,.51,text('道南','#255e73',white,128,80));
 // 外梯從入口短邊上屋頂，樓梯間和風管均收在女兒牆內。
 for(let i=0;i<25;i++){
  const h=(i+1)*.19;
  block(7.08,h-.09,-7.1-i*.296,1.32,.181,.31,stone);
  if(i%4===0)block(6.45,h+.48,-7.1-i*.296,.067,.975,.065,metal)
 }
 for(const h of [2.31,3.33])block(6.45,h,-10.65,.067,.092,8.93,metal).rotation.set(.571,yaw,0,'YXZ');
 barrier(7.08,-10.65,1.32,7.42);
 block(9.82,5.77,-13.19,3.75,2.17,3.18,cream,.028);
 block(9.82,6.91,-13.19,3.97,.183,3.44,brown,.017);
 face(7.93,5.63,-13.2,1.69,1.7,metal,-pi/2);
 for(const s of [15.5,20.33,25.16,29.8]){
  block(s,1.75,-6.915,.24,3.5,.236,cream,.015);
  if(s>29)continue;
  block(s+2.41,2.375,-6.95,4.54,1.45,.142,metal);
  block(s+2.41,2.34,-6.852,4.42,1.29,.085,'#609093');
  block(s+2.41,1.63,-6.795,4.73,.134,.49,stone,.013);
  for(let i=1;i<6;i++)block(s+.13+i*.756,2.355,-6.79,.063,1.345,.072,silver);
  block(s+2.41,2.695,-6.77,4.51,.052,.077,silver);
  block(s+2.41,4.37,-12.88,2,.58,1.81,silver,.013);
  const [x,z]=point(s+2.41,-12.88);
  cyl(x,4.696,z,.715,.715,.107,metal,0,12);
  near(48,()=>{for(let i=0;i<4;i++)block(s+2.41,4.755,-12.88,1.35,.046,.054,stone).rotation.y=yaw+i*pi/4})
 }
 // 場外單排機車，空出站門、外梯和通往大智樓後場的轉彎半徑。
 for(let j=0;j<=16;j++){
  const s=14.31+j*.95;
  pad(s,.043,-5.47,.057,2.24,white);
  if(j<16&&j!==4&&j!==12)scooter(k,...point(s+.475,-5.48),yaw+.05*Math.sin(j),j+4)
 }
 pad(21.91,.044,-4.36,15.25,.061,white);
 // 抽水站側僅接後場西端，指南路車閘在大智樓東北側。
 const access=[point(31,0),[-177,-103.77],[-163,-104],[-118.5,-104]];
 drives.push([access,3.04]);
 k.poly([point(28.75,-2.8),point(30.06,-7),[-171.2,-106.46],[-163,-106.46],[-163,-98.2],
  [-167.4,-98.2],point(37.5,-2.89)],-.065,.024,deck);
 flat(-165.21,.034,-101.55,4.42,1.54,'#8cbc70');
 for(const x of [-173,-169.8,-166.6,-163.8])flat(x,.038,-103.59,1.55,.089,white);
 for(let i=0;i<5;i++)flat(-168.72,.041,-102.14+i*.29,1.56,.174,white);
 // 橋頭草帶銜接斜坡，保留管制員與茶攤前的交談空間。
 for(const [a,b] of [[2,7],[11.8,15.9],[20.5,29.8],[34.6,39.6]]){
  const d=a===2?9.61:4.96;
  for(let s=a;s<b;s+=1.17){
   const [x,z]=point(s,d);
   k.ball(x,.442,z,.75,.519,.765,s%2<1?'#679644':'#799c46')
  }
 }
 for(const [s,d] of [[14,5],[23,5],[28.2,5],[36.5,4.86],[41,-6],[1,10],[9,12]]){
  k.tree(...point(s,d),1.18+.14*Math.cos(s))
 }
}

function channel(k){
 // 池岸在站房後側收窄，維修圍欄沿斜邊轉入後場。
 const edge=[[-163,-127.28],[-173.98,-122.23],[-169.65,-111.6],[-167.92,-107.6],[-163,-107.6]];
 k.poly(edge,0,.034,'#527e80');
 roadPlan.push([edge,'#72c2c2']);
 // 池心為實心阻擋，西側斜邊另設連續碰撞。
 k.wall(-165.43,-113.6,4.87,12);
 for(let i=1;i<edge.length;i++){
  const [x,z]=edge[i-1],[a,b]=edge[i],w=Math.hypot(x-a,z-b),r=-Math.atan2(b-z,a-x);
  const rail=(y,t,d,col)=>k.box((x+a)/2,y,(z+b)/2,w,t,d,col,0,0,r);
  k.wall((x+a)/2,(z+b)/2,w,.26,r);
  rail(.175,.35,.26,stone);rail(1.15,.08,.1,'#a05845');rail(.68,.05,.055,metal);
  const n=Math.ceil(w/2.1);
  for(let j=1;j<=n;j++)k.box(x+(a-x)*j/n,.74,z+(b-z)*j/n,.078,.8,.078,metal)
 }
}

export function daonan(k,strip,drives){
 k.zone('道南橋頭');
 approach(k,strip,drives);
 tunnel(k);
 station(k,drives);
 channel(k)
}
