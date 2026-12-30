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

export function roofDetails(k,buildings){
 // 空拍 3、15、16。風雩樓分成外圈與較高的中央屋面，西北角避開原有水塔。
 const fengyu=buildings.find(b=>b.code==='B05').parts;
 const y=parapet(k,fengyu[0],.61),top=parapet(k,fengyu[1],.32);
 for(const x of [47.37,50.78,54.19])k.box(x,top+.06,28.88,.12,.12,9.99,cream);
 k.box(50.75,top+.084,31.98,13.15,.11,.13,pipe);
 plantRoom(k,55.93,y,20.99,4.89,2.67,1.64);
 for(const x of [45.71,47.49,49.27,51.05])condenser(k,x,y,21.37);
 k.box(49.1,y+.23,22.36,9.31,.15,.15,pipe);
 k.box(53.67,y+.22,21.84,.15,.15,1.03,pipe);
 for(const x of [42.27,45.82,49.37,52.92,56.47])k.box(x,y+.075,36.55,.12,.15,4.48,'#a0a8a5');
 k.box(40.43,y+.21,30.85,.2,.19,12.27,pipe);

 // 空拍 1、21 的研究大樓。中央塔、後方較低的屋面和四個翼端分開收邊。
 const research=buildings.find(b=>b.code==='B10').parts;
 const r=parapet(k,research[0],.57);
 parapet(k,research[1],.47);parapet(k,research[2],.28);
 for(const x of [76.48,99.52]){
  plantRoom(k,x,r,-120,5.51,3.83,1.63);
  plantRoom(k,x,r,-109.18,4.46,3.58,1.06);
  k.box(x<88?79.74:96.2,r+.18,-115,.18,.18,10.27,'#bf6858');
 }
 for(const x of [82.38,84.27,91.86,93.72])condenser(k,x,r,-111.03);
 k.box(88,r+.18,-112.21,16.55,.18,.18,pipe);
 k.box(88,r+.18,-111.89,16.55,.18,.18,'#bf6858');

 // 空拍 10、21。商院沿前後兩翼分設機房，設備管沿中段連接。高度依女兒牆估位。
 const business=buildings.find(b=>b.code==='B08').parts;
 const h=parapet(k,business[1],.88);
 plantRoom(k,97.37,h,-91.12,8.33,8.94,3.38);
 plantRoom(k,106.17,h,-59.94,6.43,6.18,3.57);
 plantRoom(k,129.21,h,-62.92,6.13,7.94,2.91);
 for(const x of [106.11,108.09,110.07])condenser(k,x,h,-93.78);
 for(const x of [113.63,115.61,117.59])condenser(k,x,h,-64.57);
 for(const offset of [0,.34]){
  k.box(102.93+offset,h+.28,-78.72,.14,.16,32.39,offset?pipe:'#b45d54');
  k.box(106.45,h+.31,-94.82+offset,7.13,.16,.15,pipe);
  k.box(117.76,h+.28,-65.97+offset,16.92,.16,.14,offset?pipe:'#b45d54');
 }
 for(const x of [112.37,118.64,124.91])k.box(x,h+.036,-60.98,.085,.072,13.96,metal);
 for(const z of [-70.69,-75.69,-80.69])k.box(101.05,h+.036,z,11.37,.072,.085,metal);
}
