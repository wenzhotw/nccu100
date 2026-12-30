// 以新白模的立面、入口與平台為錨，將原作的開間、窗框和立體裝飾嵌入。
// 兩套場景軸向相反，正面皆繞垂直軸轉半圈，招牌仍由面向街道的一側閱讀。
import {scene} from '../src/core/engine.js';
import {fit} from './kit.js';
import {portico} from './portico.js';
import {libraryFront} from './library-front.js';
import {makeLion} from './lions.js';
import {buildExterior} from './siwei-front.js';
export {commerce} from './commerce.js';
import {buildTower} from './tower.js';
import {lawParts,lawRoof} from './law.js';
import {lawApproach} from './law-approach.js';

export function adminFront(k,granite,glass){
 // 原版門廊只有一道淺平台，現在中央門底接新平台。石材兩翼和頂樓的退縮分開對位。
 const x=-1.1,zDoor=-18.74;
 const zMap=z=>z<=11.697?zDoor-(z-11.697)*.485:zDoor-(z-11.697)*1.84;
 const yMap=y=>y<=1.2?y*1.7:2.04+(y-1.2)*1.01;
 fit(()=>portico(0,0,[granite,granite,granite]),v=>v.set(x-v.x*1.28,yMap(v.y),zMap(v.z)));
 const B=(dx,y,z,...a)=>k.box(x+dx,y,z,...a),W=(dx,z,...a)=>k.wall(x+dx,z,...a);
 const stone='#c3cace',cream='#e0e3e3';
 B(0,20.18,-19.38,42.24,6.04,3.96,stone);
 B(0,23.39,-19.82,42.48,.34,4.84,cream,.034,.106);
 B(0,17.06,-19.82,42.48,.37,4.84,cream,.034,.123);
 B(0,9.05,-17.46,41.58,15.88,.1,'#778591');
 B(0,3.69,-18.08,6.28,3.39,1.29,'#3e5058');
 W(0,-18.07,6.4,1.35);
 for(const s of [-1,1]){
  B(s*11.975,11.1,-18.724,8.063,11.61,2.63,stone);
  B(s*14.23,5.38,-19.18,13.22,.37,3.66,cream,.018,.09);
  for(let i=0;i<7;i++)k.plane(x+s*(8.64+i*1.88),2.62,-17.522,1.84,4.96,glass,Math.PI);
  for(const dx of [9.5,14.39,19.52]){
    B(s*dx,2.7,-20.11,1.03,5.4,1.12,stone,.029,.085);
    W(s*dx,-20.11,1.03,1.12);
  }
  for(const dx of [3.84,7.54])W(s*dx,-19.22,dx<5?1.38:.69,dx<5?3.36:4.2);
  k.flat(x+s*14.5,.024,-21.74,13.4,8.66,'#c8c9c5');
  for(const dx of [4.77,6.49])k.plane(x+s*dx,5.34,-17.54,1.66,6.71,glass,Math.PI);
 }
}
export function siweiDoors(k){
 // 兩翼朝向不變，中央入口退縮接回白模的折線。簷下仍可通行。
 fit(buildExterior,v=>v.set(49-.792*v.x,.699*v.y,-26.31-(v.z+76)*.87));
 k.wall(49,-23.3,11.08,4.91);
 for(const s of [-1,1]){
  k.wall(49+8.32*s,-22.98,5.64,3.4);
  k.wall(49+4.34*s,-26.04,2.39,.47);
  // 兩側窗間的校慶布條，依廣場全景估位。
  k.plane(49+s*5.02,4.36,-26.58,.68,3.17,k.text(s>0?'文山疊翠':'山城歲月',s>0?'#a6413b':'#d7a23c','#fff2d1',110,512,'serif'),Math.PI);
 }
 k.floor((u,z)=>Math.abs(u-49)<3.25&&z<=-25.75&&z>=-28.3?(z<-28.08?.081:.126):0);
}
export function libraryDoors(k){
 // 新五段折線直接取代原模型正面的展開長度，入口與上平台齊平。
 fit(()=>libraryFront(0),v=>v.set(108.56-v.x,v.y*.756,-18.43-(v.z+104)));
 for(const x of [-5.99,-1.99,1.99,5.99])k.wall(108.56+x,-18.6,.82,.88);
 for(const s of [-1,1])k.wall(108.56+s*3.91,-18.7,3.12,.5);
}
// 遊戲版石獅有天氣劇情，需要獨立移動。試走版仍烘焙進靜態網格。
let actor;
export function setLionActor(fn){ actor=fn }
export function lion(x,z,s){
 if(actor){actor(makeLion(-s),x,z,-s);return}
 fit(()=>scene.add(makeLion(-s)),v=>v.set(x-v.x*1.15,2.402+v.y*1.15,z-v.z*1.15),53);
}
export function computer(k){
 // 白模塔樓沿斜向立面接後方折翼，圓柱留在東側，石牌移出行人動線。
 const X=-35.36;const Z=-56.64;
 fit(buildTower,v=>{
  const x=-v.x*.69;
  return v.set(X+x,v.y*.808,Z-x*.092-v.z*.575)
 });
 k.wall(X,-58.99,12.48,3.16,.092);
 k.flat(X,.013,-52.99,10.28,6.95,'#c5c5ba');
 for(const s of [-1,1])k.flat(X+4.51*s,.014,-52.9,.18,6.8,'#a57965');
 k.wall(X+6.62,-58.67,2.74,2.48);
 k.wall(X+5.87,-54.12,3.1,.3,.092);
 // 三級踏面跟著塔樓斜向立面。兩側收邊，避免往新聞館的路線從最高階橫切。
 const half=6*.69,depth=1.2*.575,rise=.2*.808;
 for(const side of [-1,1]){
  const dx=side*(half+.085),z=Z-dx*.092;
  for(let i=0;i<3;i++){
   const h=(3-i)*rise+.18;
   k.box(X+dx,h/2,z+(i+.5)*depth,.17,h,depth,'#a19f98',.009,.014)
  }
  k.wall(X+dx,z+1.5*depth,.17,3*depth)
 }
 k.floor((x,z)=>{
  const d=z-Z+(x-X)*.092;
  return Math.abs(x-X)<half&&d<3*depth&&d>-.4?(3-Math.max(0,Math.floor(d/depth)))*rise:0
 });
}
export function law(k){
 // 主牆對齊兩個北側轉角，西端凸盒、石碑與入口各自使用自己的出挑深度。
 const z0=-37.94,X=188.44,sy=.967;
 fit(lawParts,v=>v.set(X-v.x*.955,v.y*sy,z0+(8-v.z)*(v.z>8?.94:1.29)+v.x*.006));
 lawRoof(k,sy);
 lawApproach(k);
 k.wall(X,-27.34,49.12,17.29);
 const door=X+4*.955,stone=X-4.08*.955;
 for(const s of [-1,1])k.wall(door+s*4.2*.955,-39.32,.09,2.17);
 k.wall(stone,-39.927,6.685,.53);
 k.wall(214.26,-27.77,.29,20.55);
 k.floor((x,z)=>{
  const lx=(X-x)/.955,dist=z-(z0-2.45*.94+lx*.006);
  return Math.abs(lx+4)>4.5||dist<0||z>-36?0:Math.min(4,1+Math.floor(dist/(.355*.94)))*.15*.967
 });
 // 東廊前的灰色導盲磚、兩條黃線和藍綠色停車場柱，取自第二段影片 03:21–03:26。
 const pave=k.paint(256,128,g=>{
   g.fillStyle='#abaea8';g.fillRect(0,0,256,128);
   for(let i=0;i<8;i++)for(let j=0;j<4;j++){
     g.fillStyle=['#cac9c1','#c1c5c7','#d1cec5'][(i+2*j)%3];g.fillRect(1+i*32,j*32+1,30,30)
   }
 });
 pave.map.wrapS=pave.map.wrapT=1000;pave.map.repeat.set(8,1);
 k.flat(191.2,.029,-40.615,28.1,.802,pave);
 k.flat(216.05,.021,-27.66,22.97,2.9,pave,Math.PI/2);
 for(let v of [-.09,.09]){
   k.flat(191.2,.032,-40.615+v,28.1,.046,'#d6b74e');
   k.flat(216.31+v,.024,-27.66,.056,22.97,'#d6b74e')
 }
 const park=k.paint(128,512,g=>{
  g.fillStyle='#86d2d6';g.fillRect(0,0,128,512);g.fillStyle='#2b474b';g.textAlign='center';
  for(let [t,y,f]of [['P',107,95],['法學院',156,20],['停車場',184,20],['Car Parking',210,16],['←',406,80]]){
    g.font='800 '+f+'px sans-serif';g.fillText(t,64,y)
  }
 });
 k.box(215.36,1.21,-37.68,.61,2.42,.27,'#78bec7',.021,.043);
 k.plane(215.36,1.22,-37.536,.59,2.34,park);
 k.wall(215.36,-37.68,.61,.27);
 k.box(203.12,30.33,-33.11,8.29,7.09,7.18,'#717174',.032,.09);
 k.box(203.12,33.89,-33.11,8.56,.19,7.42,'#d3cdbe',.021,.068);
 for(let i=0;i<7;i++)k.box(203.12,29.81+i*.277,-36.76,5.37,.149,.2,'#4e5562');
}
