import {scooter} from './daonan-scooter.js';
import {roadPlan} from './road-surfaces.js';
import {motoEntry} from './moto-entry.js';
import {motoShops} from './moto-shops.js';

const ivory='#f4f4ee',steel='#526170',stone='#c6c1b3',red='#df5b52',lime='#8cbc70';
const road='#606873',pi=Math.PI;
function area(k,x1,x2,z1,z2,y=.031,color=road,map='#859095'){
 k.flat((x1+x2)/2,y,(z1+z2)/2,x2-x1,z2-z1,color);
 roadPlan.push([[[x1,z1],[x2,z1],[x2,z2],[x1,z2]],map])
}

// 02:41–02:48，從路口看得到池邊框架。池子收在入口右側的白欄內。
// 池底及後方維修空間未入鏡，範圍沿抽水站和大智樓北側的間距估計。
function basin(k){
 const {box,wall,near}=k;
 area(k,-163,-128.39,-127.28,-107.6,.034,'#527e80','#72aaa8');
 wall(-145.695,-117.44,34.61,19.68);
 for(const z of [-127.28,-107.6]){
  box(-145.695,.19,z,34.61,.38,.23,stone,.012);
  wall(-145.695,z,34.61,.23);
  for(const h of [.63,1.1])box(-145.695,h,z,34.61,.074,.078,'#89999b');
  for(let i=0;i<20;i++)box(-162.9+i*1.81,.758,z,.071,.76,.071,steel)
 }
 near(65,()=>{
  for(let i=0;i<25;i++){
   const x=-161+30*((i*11)%25)/25,z=-126+17*((i*17)%25)/25;
   k.flat(x,.042,z,.62+(i%5)*.32,.093,'#799e96')
  }
 });
 for(let i=0;i<8;i++){
  const x=-155.45+i*1.86;
  for(const s of [-1,1]){
   box(x,1.53,-123.61+s*1.676,.076,2.66,.076,'#c3cbc3');
   box(x,2.95,-123.61+s*.84,.081,.085,1.74,stone).rotation.x=s*.224
  }
 }
 for(const h of [.84,1.58,2.76])for(const s of [-1,1])
  box(-148.94,h,-123.61+s*1.676,13.23,.068,.071,h<2?'#5a886d':ivory);
 box(-148.94,3.14,-123.61,13.23,.083,.099,stone);
 box(-148.94,.46,-123.61,13.23,.26,3.45,'#778b82',.02)
}

// 03:26–03:50，綠帶穿過車列再沿大智樓牆腳轉彎，接到梯下。
function footway(k,strip){
 const points=[[-124.62,-136.92],[-123.53,-134.54],[-123.53,-105.57],
  [-123.36,-104.03],[-122.81,-102.71],[-121.95,-101.85],[-120.67,-101.55],
  [-119.73,-101.55],[-119.08,-101.06],[-118.68,-100.39],[-118.68,-93.39]];
 const bands=[points,[[-163,-101.55],[-120.65,-101.55]]];
 for(const path of bands){
  strip(path,1.65,.039,red);
  strip(path,1.47,.041,lime);
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i],a=Math.atan2(v-z,u-x),c=Math.cos(a)*.78,s=Math.sin(a)*.78;
   roadPlan.push([[[x-s,z+c],[u-s,v+c],[u+s,v-c],[x+s,z-c]],'#96c277'])
  }
 }
 // 兩條鋪帶交會處把內緣線收掉。
 k.flat(-121.3,.042,-101.55,2.26,1.45,lime);
 const walkers=k.paint(192,192,g=>{
  g.strokeStyle=g.fillStyle=ivory;g.lineCap='round';g.lineJoin='round';
  for(const [x,y,s] of [[64,11,1],[140,81,.57]]){
   g.save();g.translate(x,y);g.scale(s,s);
   g.beginPath();g.arc(8,13,14,0,2*pi);g.fill();
   for(const [w,a,b,...p] of [[12,-39,86,-28,53,-4,42,16,69,44,84],[29,-3,46,-8,92],[16,-8,90,-22,125,-40,154],[16,-9,90,16,117,24,157]]){
    g.lineWidth=w;g.beginPath();g.moveTo(a,b);
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()
   }
   g.restore()
  }
 },false,true);
 for(const z of [-129.24,-119.54,-110.78])k.flat(-123.53,.047,z,1.07,1.33,walkers,pi);
 for(const x of [-154,-137,-129.5])k.flat(x,.047,-101.55,1.05,1.29,walkers,pi/2);
 k.flat(-118.68,.047,-98.53,1.04,1.23,walkers,pi);
 for(const [x,z] of [[-124.48,-131.49],[-124.48,-126.6],[-124.48,-122.33],[-124.48,-115.26],[-124.48,-109.67],[-119.87,-100.18],[-128.45,-100.39]]){
  k.box(x,.07,z,.361,.067,.361,'#393e45',.009);
  k.cyl(x,.427,z,.038,.163,.676,'#ec653b',.009,8);
  k.cyl(x,.58,z,.062,.086,.114,ivory,0,8);
  k.wall(x,z,.325,.325)
 }
}

// 朝向與車位長軸分開。車頭朝本地負 z，轉向 180 度後仍使用同一個車格中心。
function stalls(k){
 let index=0;
 function row(x,z,n,heading,empty=[],pitch=.95,lined=true){
  const along=Math.abs(heading)===pi/2;
  const stripe=(u,v,w,d)=>k.flat(x+(along?v:u),.044,z+(along?u:v),along?d:w,along?w:d,ivory);
  if(lined){
   for(const v of [-.982,.982])stripe((n-1)*pitch/2,v,n*pitch,.051);
   for(let j=0;j<=n;j++)stripe((j-.5)*pitch,0,.044,1.97)
  }
  for(let i=0;i<n;i++){
   if(empty.includes(i))continue;
   const off=i*pitch+.017*Math.sin(index*31),step=.063*Math.cos(index*7);
   const r=heading+(index%13===7?pi:0)+(lined?.072:.108)*Math.sin(index*2.4);
   scooter(k,x+(along?step:off),z+(along?off:step),r,index++,.032)
  }
 }
 // 北入口三列。讓出感應框、兩段穿越線與丁字口，不將機車塞在行人帶上。
 row(-127.24,-128.1,21,pi/2,[0,1,3,9,11,16]);
 row(-121.85,-126.35,8,-pi/2,[3]);
 row(-121.85,-116.51,10,-pi/2,[2,6]);
 row(-115.32,-120.14,17,-pi/2,[2,7,12]);
 row(-113.27,-100.75,5,-pi/2,[2]);
 // 大智樓背面。停車排之間保留紅線、人行帶和通路。
 row(-160.89,-106.12,10,0,[3]);
 row(-149.66,-106.12,15,0,[2,7,12]);
 row(-133.22,-106.12,5,0,[2]);
 row(-157.04,-99.68,14,pi,[1,6,10]);
 row(-142.11,-99.68,9,pi,[2,6]);
 row(-132.25,-99.68,12,pi,[4]);
 // 04:02 梯下先有四台縱向車，抵達樹下時可看到隔著樹穴相向的車頭。
 row(-118.99,-90.76,3,pi,[],.934,false);
 row(-118.83,-88.68,3,pi,[1],.924,false);
 row(-119.05,-86.98,10,pi/2,[2,3,5,6],.94,false);
 row(-117.17,-87.09,19,pi/2,[2,3,7,10,14],.945,false);
 for(const x of [-159.2,-151.7,-145.7,-136.2,-129.5,-120.2]){
  k.cyl(x,.058,-82,.759,.778,.095,stone,.01,10);
  k.cyl(x,.116,-82,.684,.684,.024,'#80694d',0,10);
  k.wall(x,-82,1.36,1.36)
 }
 for(const [x,n] of [[-157.74,6],[-150.44,4],[-144.29,2],[-139.33,3],[-134.81,5],[-127.84,7]]){
  // 主門兩側留出穿過車列的通道。
  if(x!==-144.29&&x!==-139.33)row(x,-83.06,n,pi,[n-2],.902,false);
  row(x,-80.72,n,0,[1],.902,false)
 }
 for(const [x,z] of [[-158.76,-100.06],[-151,-105.96],[-143.34,-99.68],[-134.69,-106.12]]){
  if(x>-150)k.tree(x,z,1.49);
  k.cyl(x,.079,z,.712,.74,.111,stone,.01,10);
  k.cyl(x,.14,z,.612,.612,.024,'#80694d',0,10);
  k.wall(x,z,1.39,1.39)
 }
}

// 03:52–04:14。沿東牆經過斜梯、貼坡管線和一列黃白反光柱，到大仁樓前。
function alley(k,strip){
 const {box,wall,cyl,tree}=k;
 for(const [x,z,s] of [[-113.15,-115,1.74],[-113.48,-108.57,1.6],[-113.27,-95.71,1.39],
  [-112.23,-86.67,1.31],[-112.03,-79.28,1.84],[-112.47,-72.7,1.5],[-120.38,-73.44,1.47],
  [-122.21,-79.34,1.37],[-126.45,-78.56,1.68],[-133.36,-78.64,1.65],[-148.4,-77.89,1.46],[-155.8,-78.62,1.69]])tree(x,z,s);
 // 東側綠籬在車位後方，走到梯腳前才露出擋牆。
 box(-112.87,1.02,-111.44,.35,2.04,18.9,'#909680',.021);
 wall(-112.87,-111.44,.39,18.9);
 for(let i=0;i<23;i++){
  const z=-120.32+i*.829;
  k.ball(-113.17,1.53,z,.673,1.03+.17*Math.sin(i),.924,i%3?'#52794a':'#65944e')
 }
 for(const [x,a,b] of [[-111.85,-102.12,-94.11],[-111.27,-94.11,-88.83],[-111.18,-88.65,-66.16]]){
  const z=(a+b)/2;
  box(x,.687,z,.471,1.43,b-a,'#929782',.016);
  box(x,1.426,z,.583,.093,b-a,stone,.012);
  wall(x,z,.49,b-a);
  for(const [y,col] of [[.664,'#9f4b3c'],[.968,'#bcc4bb']])box(x-.32,y,z,.112,.112,b-a,col);
  k.near(45,()=>{
   for(let u=a+.25;u<b;u+=.83){
    box(x-.245,.55,u,.024,1.04,.025,'#707e70');
    if(Math.cos(u)>.35)k.ball(x-.28,.54,u,.218,.48,.593,'#65814d')
   }
  })
 }
 for(let i=0;i<21;i++){
  const z=-88.49+i*1.062,x=-113.317;
  cyl(x,.422,z,.075,.086,.782,'#f0aa35',0,7);
  cyl(x,.066,z,.139,.143,.081,'#d5942f',0,7);
  for(const y of [.395,.646])cyl(x,y,z,.082,.089,.093,ivory,0,7);
  wall(x,z,.194,.194)
 }
 strip([[-114.14,-92.7],[-114.14,-90.02],[-113.62,-88.13],[-113.62,-66.67]],.091,.043,red);
 for(let i=0;i<7;i++)k.flat(-116.61,.045,-87.21+i*3.07,.093,1.48,red)
}

// 04:02 起的樹蔭在低畫質下也要看得見。單張共用貼圖，旋轉錯開枝葉間的透光。
function canopy(k){
 const shade=k.paint(256,256,g=>{
  const grad=g.createRadialGradient(128,128,34,128,128,128);
  grad.addColorStop(0,'rgba(28,43,55,.36)');
  grad.addColorStop(.68,'rgba(32,47,59,.28)');
  grad.addColorStop(1,'rgba(32,47,59,0)');
  g.fillStyle=grad;
  g.fillRect(0,0,256,256);
  g.globalCompositeOperation='destination-out';
  g.fillStyle='rgba(0,0,0,.57)';
  for(let i=0;i<66;i++){
   const x=128+112*Math.sin(i*12.61),y=128+111*Math.sin(i*3.91);
   for(let j=1;j<6;j++){
    g.beginPath();
    g.ellipse(x+13*Math.cos(i*j),y+11*Math.sin(7*j+i),3+(i+j)%6,2+j%3,i+j,0,2*pi);
    g.fill()
   }
  }
 },false,true);
 shade.alphaTest=.01;shade.depthWrite=false;
 k.near(60,()=>{
  for(const [x,z] of [[-114.68,-112.8],[-114.96,-107.3],[-114.36,-95.57],[-115.13,-89.63],
   [-115.83,-84.1],[-115.04,-77.48],[-115.75,-71.14],[-120.69,-79.75],[-125.25,-80.36],
   [-131.23,-81.85],[-136.4,-81.04],[-144.84,-81.66],[-151.68,-82.23],[-158.63,-81.97],
   [-134.46,-101.42],[-143.4,-104.82]])k.flat(x,.056,z,10.2,9.63,shade,z*1.9)
 })
}

export function dazhiLot(k,strip,drives){
 k.zone('大智樓機車場');
 basin(k);
 area(k,-128.39,-116.32,-135.69,-107.6);
 area(k,-116.32,-113.55,-120.95,-107.6);
 area(k,-163,-112.2,-107.6,-98.31);
 area(k,-119.99,-112.23,-98.31,-87.74);
 area(k,-116.85,-112.17,-87.74,-65.18);
 area(k,-119.17,-116.85,-77.68,-68.76,.021,'#aaa595','#a6a499');
 area(k,-161.96,-116.85,-87.74,-77.68,.021,'#aaa595','#a6a499');
 for(let x=-161.05;x<-128.6;x+=3.18)k.flat(x,.041,-104,.985,.086,ivory);
 k.flat(-144.92,.041,-104.956,35.64,.081,red);
 drives.push([[[-118.56,-138.94],[-118.56,-104],[-115,-94],[-115,-66]],3.74]);
 motoShops(k);
 motoEntry(k,strip);
 footway(k,strip);
 alley(k,strip);
 stalls(k);
 canopy(k)
}
