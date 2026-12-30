import {condenser} from './solar.js';

const cream='#e8e4d7', metal='#8a9396', pipe='#d6d8d2';
// 跟著白模外圈收邊。僅沿各翼牆線，不用整片矩形補齊商院天井。
function parapet(k,part,height){
 const p=part.p.map(k.xy), y=part.h*.8+.072;
 for(const [i,[x,z]] of p.entries()){
  const [u,v]=p[(i+1)%p.length],len=Math.hypot(u-x,v-z);
  if(len<.18)continue;
  const a=Math.atan2(z-v,u-x);
  k.box((x+u)/2,y+height/2,(z+v)/2,len,height,.17,cream,.012,0,a);
 }
 return y;
}

function plantRoom(k,x,y,z,w,d,h){
 k.box(x,y+h/2,z,w,h,d,'#d2cbbf',.032);
 k.box(x,y+h+.06,z,w+.22,.12,d+.22,cream,.01);
 k.box(x,y+h+.14,z,w-.26,.055,d-.26,metal);
 for(let i=0;i<3;i++)k.box(x,y+h*.42+i*.2,z+d/2,w*.62,.1,.18,'#63717b');
}

// 屋頂開口取自空拍可辨的白框，內部是低於邊牆的機組平台。
function serviceBay(k,x,y,z,w,d,h){
 k.box(x,y+.05,z,w,.1,d,metal);
 for(const s of [-1,1]){
  k.box(x+s*(w-.13)/2,y+h/2,z,.13,h,d,cream,.009);
  k.box(x,y+h/2,z+s*(d-.13)/2,w-.26,h,.13,cream,.009);
 }
}

// 商院屋頂兩方形風扇，背後是通風格柵。與小型冷凝器分開排放。
function cooler(k,x,y,z){
 k.box(x,y+.87,z,2.79,1.74,2.72,pipe,.028);
 k.cyl(x,y+1.78,z,1.1,1.1,.12,metal,.009,12);
 k.cyl(x,y+1.85,z,.91,.91,.055,'#536472',0,12);
 k.cyl(x,y+1.91,z,.25,.25,.1,pipe,0,8);
 for(const v of [.36,.71,1.06,1.41])k.box(x,y+v,z+1.36,2.22,.12,.13,metal)
}

export function roofDetails(k,buildings){
 // 空拍 3、15、16。風雩樓分成外圈與較高的中央屋面，西北角避開原有水塔。
 const fengyu=buildings.find(b=>b.code==='B05').parts;
 const y=parapet(k,fengyu[0],.61),top=parapet(k,fengyu[1],.32);
 // 高起的中段為四片淡色採光頂，靠中圖的長條連接屋面在較低一層。
 for(const x of [45.77,49.1,52.43,55.76])k.box(x,top+.085,28.88,3.16,.17,9.96,'#e7e9e4',.01);
 for(const x of [47.37,50.78,54.19])k.box(x,top+.16,28.88,.14,.18,9.99,'#a8b4b2');
 const link=parapet(k,fengyu[3],.4);
 serviceBay(k,63.48,link,18.16,4.81,10.63,.39);
 k.box(63.47,link+.17,18.21,3.89,.17,8.76,'#d4d5cb');
 k.box(50.75,top+.212,31.98,13.15,.11,.13,pipe);
 plantRoom(k,55.93,y,20.99,4.89,2.67,1.64);
 for(const x of [45.71,47.49,49.27,51.05])condenser(k,x,y,21.37);
 k.box(49.1,y+.23,22.36,9.31,.15,.15,pipe);
 k.box(53.67,y+.22,21.84,.15,.15,1.03,pipe);
 for(const x of [42.27,45.82,49.37,52.92,56.47])k.box(x,y+.075,36.55,.12,.15,4.48,'#a0a8a5');
 k.box(40.43,y+.21,30.85,.2,.19,12.27,pipe);

 // 空拍 1、21 的研究大樓。中央塔、後方較低的屋面和四個翼端分開收邊。
 const research=buildings.find(b=>b.code==='B10').parts;
 const r=parapet(k,research[0],.57);
 const street=parapet(k,research[1],.47),tower=parapet(k,research[2],.28);
 serviceBay(k,88,tower,-115.17,5.34,4.5,.37);
 for(const x of [86.72,89.28])k.box(x,tower+.17,-115.17,1.89,.12,3.89,'#9aabae');
 // 面向指南路的屋頂有退台、兩組花槽和中央留白的下層前簷。
 k.box(87.96,street+.032,-124.94,13.27,.064,2.92,'#e4e5de');
 for(const x of [76.48,99.52]){
  k.box(x,street+.28,-123.81,8.93,.56,.73,metal,.023);
  for(let i=-2;i<=2;i++)k.ball(x+i*1.56,street+.57,-123.83,.97,.32,.39,i%2?'#739451':'#668a51');
 }
 for(const x of [76.48,99.52]){
  plantRoom(k,x,r,-120,5.51,3.83,1.63);
  serviceBay(k,x,r+1.8,-120,5.36,3.68,.58);
  k.box(x,r+1.98,-120,1.56,.36,3.42,pipe);
  for(const u of [-1,1])k.box(x+u*1.75,r+1.95,-120,1.57,.31,2.22,'#a8b4b2');
  plantRoom(k,x,r,-109.18,4.46,3.58,1.06);
  k.box(x<88?79.74:96.2,r+.18,-115,.18,.18,10.27,'#bf6858');
 }
 for(const x of [82.38,84.27,91.86,93.72])condenser(k,x,r,-111.03);
 k.box(88,r+.18,-112.21,16.55,.18,.18,pipe);
 k.box(88,r+.18,-111.89,16.55,.18,.18,'#bf6858');

 // 空拍 10、21。商院沿前後兩翼分設機房，設備管沿中段連接。高度依女兒牆估位。
 const business=buildings.find(b=>b.code==='B08').parts;
 const h=parapet(k,business[1],.88);
 // 八德道端為高低兩層的梯間，朝街一側可見一對矩形空框。
 plantRoom(k,97.37,h,-91.12,7.47,8.48,3.61);
 serviceBay(k,97.37,h+3.78,-91.12,7.38,8.39,.52);
 for(const z of [-93.1,-89.14]){
  k.box(97.37,h+3.93,z,5.98,.21,2.76,'#596573');
  k.box(97.37,h+4.22,z-1.53,6.24,.2,.19,cream);
 }
 k.box(97.37,h+2.14,-95.43,2.18,4.28,.29,'#d2cbbf',.021);
 plantRoom(k,105.24,h,-60.47,7.32,6.8,3.94);
 serviceBay(k,105.24,h+4.11,-60.47,7.31,6.77,.49);
 k.box(105.24,h+4.31,-60.47,.18,.42,6.62,cream);
 k.box(105.24,h+2.23,-57.12,2.89,1.12,.22,'#d2cbbf');
 plantRoom(k,129.21,h,-62.92,6.13,7.94,2.91);
 for(const x of [106.11,108.09,110.07])condenser(k,x,h,-93.78);
 serviceBay(k,119.11,h,-64.08,8.92,5.44,.84);
 for(const x of [117.23,120.77])cooler(k,x,h+.1,-63.15);
 for(const x of [112.71,125.12])condenser(k,x,h,-62.82);
 // 管槽繞過東側屋突，沿後牆折至兩座大型風扇。
 k.box(124.1,h+.26,-66.1,.16,.16,3.39,pipe);
 k.box(124.79,h+.26,-64.45,1.48,.16,.16,pipe);
 for(const offset of [0,.34]){
  k.box(102.93+offset,h+.28,-79.4,.14,.16,31.06,offset?pipe:'#b45d54');
  k.box(106.45,h+.31,-94.82+offset,7.13,.16,.15,pipe);
  k.box(114.18,h+.28,-67.86+offset,22.61,.16,.14,offset?pipe:'#b45d54');
 }
 for(const x of [112.37,118.64,124.91])k.box(x,h+.036,-57.1,.085,.072,6.37,metal);
 for(const z of [-67.42,-94.19])k.box(102.86,h+.23,z,2.44,.35,.83,metal);
 for(const z of [-70.69,-75.69,-80.69])k.box(101.05,h+.036,z,11.37,.072,.085,metal);
}
