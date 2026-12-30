import {scooter} from './daonan-scooter.js';
import {roadPlan} from './road-surfaces.js';

const ivory='#f4f4ee',steel='#526170',stone='#c6c1b3',red='#db594b',lime='#91c567';
const road='#646e79',pi=Math.PI;
function area(k,x1,x2,z1,z2,y,color,map){
 k.flat((x1+x2)/2,y,(z1+z2)/2,x2-x1,z2-z1,color);
 roadPlan.push([[[x1,z1],[x2,z1],[x2,z2],[x1,z2]],map])
}

// 西側與抽水站的水渠相接。整座池子只設一塊碰撞，包含池緣和維修棧橋。
function basin(k){
 const {flat,box,wall,near}=k;
 area(k,-163,-121.4,-119.6,-107.6,.034,'#6baeb6','#72c2c2');
 wall(-142.135,-113.6,41.73,12.26);
 function rail(x,z,length,side){
  const beam=(u,y,w,h,d,col,out=0)=>side?box(x,y,z+u,d,h,w,col,out):box(x+u,y,z,w,h,d,col,out);
  beam(0,.175,length,.35,.26,stone,.018);
  beam(0,1.15,length,.08,.1,'#a05845');
  beam(0,.68,length,.05,.055,steel);
  const n=Math.ceil(length/2.1);
  for(let i=1;i<=(side?n-1:n);i++)beam((i/n-.5)*length,.74,.078,.8,.078,steel);
  near(48,()=>{
   beam(0,.94,length,.038,.04,steel);
   beam(0,.46,length,.038,.04,steel)
  })
 }
 for(const z of [-119.6,-107.6])rail(-142.2,z,41.6,false);
 rail(-121.4,-113.6,12,true);
 near(68,()=>{
  for(let i=0;i<27;i++){
   const x=-162+39*((i*11)%27)/27,z=-118.8+10*((i*17)%27)/27;
   flat(x,.042,z,.68+(i%5)*.32,.08,i%3?'#96d1cb':'#bce4d9');
   if(i%3===1)flat(x+.3,.042,z+.27,.52,.06,'#bce4d9')
  }
 });
 const cx=-141.6;
 for(const z of [-118.6,-113.6,-108.6]){
  box(cx,.34,z,2.12,.66,.46,'#969f9b',.024);
  for(const s of [-1,1])box(cx+s,1.87,z,.097,2.33,.097,steel)
 }
 box(cx,.68,-113.6,2.36,.22,11.74,stone,.016);
 for(const s of [-1,1]){
  box(cx+s*.65,3.1,-113.6,1.34,.124,11.9,'#92b8c9',.011).rotation.z=-s*.18;
  for(const h of [1.23,1.72])box(cx+s,h,-113.6,.072,.072,11.64,steel)
 }
}

// 白線在樹穴兩側收頭。空位只留標線，實車依同一組中心與偏角設碰撞。
function stalls(k){
 let count=0;
 function row(x,z,yaw,n,empty){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const stripe=(u,v,w,d)=>k.flat(x+c*u+s*v,.036,z-s*u+c*v,w,d,ivory,yaw);
  stripe(n/2,.975,n,.05);
  for(let i=0;i<=n;i++){
   stripe(i,-.025,.052,1.95);
   if(i===n||empty.includes(i))continue;
   const u=i+.5+.035*Math.cos(count*43),v=.055*Math.sin(count*7);
   scooter(k,x+c*u+s*v,z-s*u+c*v,yaw+.065*Math.sin(count*3.2),count++)
  }
 }
 // 臨池一排朝北，樓側一排朝南。玫苑側的縱列到步道前收尾。
 row(-157,-105.95,0,5,[1]);
 row(-150,-105.95,0,4,[1]);
 row(-144,-105.95,0,5,[3]);
 row(-137,-105.95,0,12,[2,6,7]);
 row(-123,-105.95,0,2,[]);
 row(-155,-101,pi,2,[]);
 row(-141,-101,pi,5,[0]);
 row(-148,-101,pi,5,[2]);
 row(-131,-101,pi,8,[2,3]);
 row(-121,-101,pi,8,[1,6]);
 row(-113.05,-108,-pi/2,8,[2,4]);
}

// 停車標誌與步道圖示沿用大智樓原版的配色和圖形。
function signs(k){
 const {box,cyl,plane,wall,flat,paint}=k;
 const sign=paint(256,256,g=>{
  g.fillStyle='#285985';g.fillRect(0,0,256,256);
  g.strokeStyle=ivory;g.lineWidth=6;g.strokeRect(8,8,240,240);
  g.fillStyle=ivory;g.textAlign='center';
  g.font='900 108px Arial,sans-serif';g.fillText('P',128,106);
  g.font='900 48px "Noto Sans TC",sans-serif';g.fillText('機車停車場',128,168,210);
  g.fillRect(120,187,16,43);
  g.beginPath();g.moveTo(98,206);g.lineTo(128,182);g.lineTo(158,206);g.fill()
 },false);
 const walker=paint(128,192,g=>{
  g.fillStyle=ivory;g.beginPath();g.arc(71,23,15,0,2*pi);g.fill();
  g.lineCap='round';g.lineJoin='round';g.strokeStyle=ivory;
  for(const [w,x,z,...p] of [[12,23,93,33,66,62,54,79,79,105,87],[27,64,55,57,101],[16,54,98,42,143,20,170],[16,59,102,86,128,99,175]]){
   g.lineWidth=w;g.beginPath();g.moveTo(x,z);
   for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
   g.stroke()
  }
 },false,true);
 for(const x of [-159.2,-144,-127])flat(x,.044,-99.12,.98,1.42,walker,-pi/2);
 const x=-160.5,z=-106.32;
 box(x,1.44,z,.12,2.84,.12,steel,.01);
 box(x,2.55,z,.12,1.12,1.12,'#29475c',.012);
 plane(x-.066,2.55,z,1.065,1.065,sign,-pi/2);
 wall(x,z,.2,.2);
 for(const [u,v] of [[-160.5,-101.56],[-157.4,-105.3],[-120.53,-100.38],[-119.43,-97.65],[-115.37,-97.65]]){
  cyl(u,.075,v,.176,.168,.1,'#303445',.009,8);
  cyl(u,.472,v,.099,.092,.71,'#efb332',.009,8);
  for(const h of [.55,.706])cyl(u,h,v,.103,.103,.074,ivory,0,8);
  wall(u,v,.32,.32)
 }
}

export function dazhiLot(k){
 basin(k);
 area(k,-163,-111.7,-107.6,-98.2,.025,road,'#859095');
 area(k,-121.4,-111.7,-109.4,-107.6,.025,road,'#859095');
 // 靠樓側留一條連續的行人帶，東端轉入大智樓與玫苑之間。
 area(k,-163,-118.825,-99.94,-98.3,.031,lime,'#96c277');
 area(k,-118.825,-115.975,-99.94,-97,.031,lime,'#96c277');
 k.flat(-139,.033,-104.81,36,.086,red);
 for(const [a,b] of [[-157,-148],[-146,-121]])k.flat((a+b)/2,.033,-102.15,b-a,.086,red);
 for(let x=-155.8;x<-120;x+=3.4)k.flat(x,.034,-103.5,1.58,.096,ivory);
 for(const [a,b] of [[-163,-148],[-146,-118.825]])k.flat((a+b)/2,.035,-99.94,b-a,.086,red);
 for(let i=0;i<5;i++)k.flat(-147,.036,-101.91+i*.43,1.72,.19,ivory);
 for(let i=0;i<6;i++)k.flat(-117.4,.036,-102.11+i*.365,2.5,.19,ivory);
 stalls(k);
 signs(k);
 // 靠橋的高樹由環校道路產生，保留樹心，車格間再補兩株。
 k.tree(-154,-101,1.4);
 k.tree(-140,-101,1.56);
 for(const [x,z] of [[-158.76,-102.36],[-151.08,-105.75],[-145,-106],[-138,-106],[-124,-106],[-154,-101],[-140,-101],[-130,-101]]){
  k.cyl(x,.084,z,.73,.76,.135,stone,.012,12);
  k.cyl(x,.15,z,.61,.61,.024,'#80694d',0,12);
  k.wall(x,z,1.46,1.46)
 }
}
