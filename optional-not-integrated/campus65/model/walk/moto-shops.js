// 指南路往大智樓停車場。依第一段 03:12 至 03:22 的轉身視角，藍梯從街側往巷內上樓。
const cream='#e9e5d7',metal='#c9d1cc',ink='#394253',blue='#599dc0',glass='#597887',mint='#88bcb1';
const half=Math.PI/2;

function corner(k,sash){
 const {box,plane,near,cyl,ball}=k;
 // 西山牆沿用 4 號原有量體。陽台、遮雨棚與鐵窗在柵欄內，保留入口兩車道。
 const side=(z,y,offset,w,h,col)=>plane(-114-offset,y,z,w,h,col,-half);
 for(const z of [-131.18,-128.35,-125.52,-122.69]){
  side(z,7.47,.021,2.21,1.63,sash);
  if(z>-131){
   side(z,4.28,.021,1.91,1.82,sash);
   side(z,1.51,.021,1.78,1.32,sash)
  }
 }
 box(-114.15,4.48,-131.63,.32,3.32,2.59,'#dce5cd',.022);
 side(-131.36,4.51,.32,1.14,1.21,sash);
 box(-114.71,2.99,-124.47,1.48,.18,6.84,cream,.016);
 box(-114.67,6,-124.47,1.41,.42,6.84,cream,.021);
 for(const [a,b] of [[-132.98,-130.25],[-127.91,-121.11]]){
  box(-114.76,5.78,(a+b)/2,1.58,.107,b-a,mint,.01).rotation.z=.128
 }
 box(-114.55,8.96,-126.99,1.16,.16,11.98,metal,.014);
 box(-114.19,4.46,-127.46,.39,2.76,1.08,ink,.022);
 const run=3.91,n=15;
 for(let i=0;i<n;i++)box(-114.91,.14+.196*i,-131.8+(i+.5)*run/n,1.01,.116,run/n+.01,metal,.01);
 for(const x of [-115.43,-114.39]){
  for(const y of [1.45,2.01,2.38])box(x,y,-129.845,.052,y<2?.149:.057,4.91,blue).rotation.x=-.645;
  for(let j=0;j<4;j++)box(x,.55+j*.98,-131.8+j*run/3,.048,1,.046,blue)
 }
 box(-115.86,.21,-126.69,.19,.42,11.12,'#b9b8ad',.018);
 for(const y of [.71,1.55])box(-115.86,y,-126.69,.085,.079,11.12,ink);
 for(let i=0;i<50;i++)box(-115.86,1.07,-132.2+i*.224,.092,1.39,.091,'#544640');
 near(55,()=>{
  for(const h of [3.12,3.93,5.22,6.22,6.94])box(-115.47,h,-124.47,.055,.054,6.84,metal);
  for(let j=0;j<15;j++){
   const z=-127.84+j*.469;
   box(-115.47,4.42,z,.037,2.69,.036,metal);
   box(-115.37,6.58,z,.059,.78,.063,metal)
  }
  for(const [i,z] of [-127.41,-126.37,-125.21,-123.77,-122.06].entries()){
   for(const y of [3.08,6.21]){
    const x=-115.08;
    cyl(x,y+.147,z,.18,.13,.294,i%2?'#b56649':'#8094a1',.01,7);
    ball(x,y+.437,z,.29,.32+i*.046,.31,i%2?'#5d9f46':'#7eb549')
   }
  }
  for(const [i,col] of ['#d66551','#5aa266','#e9bd46','#4282ab'].entries())box(-112.94+i*.57,2.82,-133.14,.535,.49,.156,col,.011);
  for(const [i,x] of [-114.34,-113.47,-112.84].entries()){
   cyl(x,.248,-133.56,.28,.17,.426,'#b46649',.012,7);
   ball(x,.744,-133.56,.372,.55,.352,i?'#5d9f46':'#7eb549');
   if(i)ball(x-.11,.91,-133.83,.165,.13,.14,'#e45563')
  }
 })
}

// 既有 S111 東側到指南路二段 45 巷，從對面可見印刷店黃招牌和開放棚架。
// 只補街面到 S138 的缺口，白模後排與巷道維持原位。
function opposite(k,sash){
 const {box,plane,near}=k;
 const x=-112.17,z=-153.88,w=5.78,edge=-109.28;
 box(x,4.47,z-4.33,w,8.94,8.66,'#e5dbad',.041);
 for(const h of [4.41,7.34])plane(x,h,z+.022,w-.45,1.73,sash);
 for(const u of [-2.72,0,2.72])box(x+u,5.89,z+.095,.17,6.1,.24,'#afbe82',.015);
 box(x,8.68,z+.16,w+.07,.66,.47,'#f1deaa',.028);
 box(x,1.27,z+.039,w-.29,2.5,.147,ink,.013);
 for(let i=-1;i<=1;i++)plane(x+i*1.77,1.18,z+.124,1.69,2.29,sash);
 box(x,2.84,z+.42,w+.06,.145,1.19,'#ac6555',.014).rotation.x=.17;
 box(x,2.3,z+.48,4.34,.48,.11,'#ecd35e',.01);
 const copy=k.paint(192,512,g=>{
  g.fillStyle='#f5e495';g.fillRect(0,0,192,512);
  g.fillStyle=ink;g.font='900 75px "Noto Sans TC",sans-serif';g.textAlign='center';
  for(const [j,t] of ['影裝護打旗','印訂貝字幟'].entries()){
   [...t].forEach((c,i)=>g.fillText(c,52+88*j,92+94*i))
  }
 },false);
 box(edge-.19,4.97,z+.94,.18,4.29,1.51,cream,.015);
 for(const s of [-1,1])plane(edge-.19+s*.105,4.97,z+.94,1.47,4.25,copy,s*half);
 for(const y of [3.4,5.6,6.94])box(edge-.19,y,z+.16,.071,.074,.53,metal);
 // 前一戶的紅斜棚與後一戶的半高竹簾。棚底留空，可從街口看到燈籠和後牆。
 box(-117.8,2.86,-153.18,5.18,.17,1.85,'#bf6259',.016).rotation.x=.28;
 const mid=-105.31;
 box(mid,3.32,-161.82,7.91,6.64,1.92,'#b87362',.035);
 box(edge+.31,3.03,-157.28,.59,6.06,7.24,'#d37166',.026);
 box(mid,6.59,-157.82,8,.177,9.24,'#8197a1',.017).rotation.x=.06;
 box(mid,4.41,-153.99,7.92,3.04,.15,'#c8ad82',.014);
 box(mid,.578,-153.54,7.9,1.155,.36,'#e4cfac',.026);
 for(const u of [-3.88,-1.31,1.31,3.88])box(mid+u,3.13,-153.84,.105,6.26,.122,metal,.01);
 near(60,()=>{
  for(let j=0;j<7;j++){
   const u=mid-3.34+j*1.11;
   box(u,2.74,-154.28,.046,.86,.042,ink);
   k.ball(u,2.31,-154.28,.234,.287,.234,'#db5748');
   k.ball(u,1.33,-154.18,.581,j%2?.49:.299,.444,j%2?'#73954d':'#7eb549')
  }
 })
}

export function motoShops(k){
 const sash=k.paint(128,96,g=>{
  const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  rect(0,0,128,96,metal);
  for(let j=0;j<3;j++){
   rect(3+42*j,4,38,88,glass);
   rect(3+42*j,4,38,20,'#90aeb2');
   rect(3+42*j,24,38,3,cream)
  }
 });
 corner(k,sash);
 opposite(k,sash)
}
