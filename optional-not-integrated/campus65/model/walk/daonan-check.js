import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {walls,chunks,detail,worldX,worldZ,factor,ground,hit} from './kit.js';
import {within} from './guide.js';
import {point} from './daonan.js';

// 驗整排停車的實際旋轉碰撞盒。四個投影軸中須至少有一個將車與樹穴、欄杆或鄰車分開。
function checkStalls(){
 const near=walls.filter(b=>b.x< -110&&b.z< -65&&!(b.bottom>0));
 const bikes=near.filter(b=>b.w===.35&&b.d===.82);
 const separate=(a,b)=>{
  const c=Math.abs(a.c*b.c+a.s*b.s),s=Math.abs(a.c*b.s-a.s*b.c);
  const x=b.x-a.x,z=b.z-a.z;
  return Math.abs(a.c*x-a.s*z)>=a.w+b.w*c+b.d*s-.001||
   Math.abs(a.s*x+a.c*z)>=a.d+b.d*c+b.w*s-.001
 };
 assert.ok(bikes.length>0);
 for(const a of bikes)for(const b of near){
  if(a===b||Math.abs(a.x-b.x)>1+b.w+b.d||Math.abs(a.z-b.z)>1+b.w+b.d)continue;
  assert.ok(separate(a,b)||separate(b,a),'機車和障礙重疊 '+[a.x,a.z,b.x,b.z])
 }
 console.log('道南橋及大智樓機車與地面障礙逐台檢查通過',bikes.length)
}

export function checkDaonan(checkPath){
 const lane=[[-149,-136],[-161,-135.4],[-177.4,-135.3],[-184,-134.23],[-192,-133.8],[-195.13,-133.46]];
 const route=[...lane,[-195.18,-152.28]];
 const lot=[[-195.18,-152.28],[-195.13,-133.46],point(31,0),[-177,-103.77],[-163,-104],[-157,-104],
  [-154,-104],[-117.4,-104],[-117.4,-94],[-115,-92.3],[-115,-76]];
 for(const x of [-197.35,-193.01])checkPath(['涵洞雙向邊線 '+x,[[x,-136.5],[x,-152.28]]]);
 checkPath(['回折側道進涵洞',route]);
 checkPath(['橋下經抽水站進車場轉大智樓',lot]);
 checkPath(['大智樓經機車場原路返回',lot.toReversed().concat(lane.toReversed())]);
 const approach=[[-149,-136],[-144,-137.7],[-125,-137.7],[-123.53,-134.6],[-123.53,-117.96],[-123.53,-105.6],
  [-122.81,-102.71],[-121.95,-101.85],[-119.73,-101.55],[-118.68,-100.39],[-118.68,-94.1],
  [-116.78,-92.9],[-115.08,-91.98],[-115.08,-76],[-115.08,-69.5]];
 checkPath(['實拍指南路右轉、入口綠帶、外梯下到樹蔭車列',approach]);
 checkPath(['從大仁樓循原路出機車場',approach.toReversed()]);
 checkPath(['大智樓北側綠帶',[[-163,-101.55],[-119.73,-101.55]]]);
 checkPath(['紅底穿越線',[[-123.53,-117.96],[-117.45,-117.96],[-117.45,-104],[-117.45,-94]]]);
 checkPath(['鍵盤直走穿過梯下',[[-115.01,-99.1],[-115.01,-77.6]]]);
 checkPath(['梯下直行',[[-116.1,-100],[-116.1,-93.1],[-115,-91.9],[-115,-75]]]);
 checkPath(['大智樓東南側門與主門',[[-115,-85],[-123.92,-85],[-123.92,-86.52],[-123.92,-85],[-137.5,-84.9],[-138.35,-84.32],[-139,-84.32],[-140,-84.5],[-141,-85.8]]]);
 checkPath(['大智樓由金屬短梯上平台折返',[[-115,-89.2],[-112.1,-89.2],[-112.1,-92.9],[-118.9,-92.9],[-112.1,-92.9],[-112.1,-89.2],[-115,-89.2]]]);
 let level=0;
 for(let i=0;i<=60;i++)level=ground(worldX(-112.1),worldZ(-89.2-i*3.7/60),level);
 assert.ok(Math.abs(level/factor-1.52)<.03,'大智樓外梯半層平台高度');
 for(let i=0;i<=85;i++)level=ground(worldX(-112.1-i*.08),worldZ(-92.9),level);
 assert.ok(Math.abs(level/factor-3.76)<.03,'大智樓外梯上層高度');
 for(const s of [18,32]){
  const path=[point(s,2.5),point(s,10.25),point(s,16.4)];
  checkPath(['堤內至堤外 '+s,path]);
  checkPath(['堤外至堤內 '+s,path.toReversed()]);
  for(const [i,[x,z]] of path.entries()){
   const h=ground(worldX(x),worldZ(z))/factor;
   assert.ok(Math.abs(h-(i===1?2.502:.022))<.04,'堤坡高度 '+[s,x,z,h])
  }
 }
 const blocked=(x,z)=>hit(worldX(x),worldZ(z),.4);
 for(const [x,z] of [[-170,-145],[-233,-126],[-195,-154],[-100,-140]])assert.ok(!within(worldX(x),worldZ(z)),'封閉範圍 '+[x,z]);
 for(const [x,z] of [[-198.31,-145],[-190,-145],[-189.51,-135.47],point(5.66,-5),point(11,-8),
  point(14.785,-5.48),[-150,-113],[-133.22,-106.12],[-119.6,-127.83],[-117.5,-127.83],[-118.56,-130],[-127.24,-124.3],[-118.99,-90.76],[-113.32,-85.46]])assert.ok(blocked(x,z),'漏碰撞 '+[x,z]);
 for(const [x,z] of [[-197.95,-130.5],[-195.6,-123.9],[-131.32,-106.12],[-127.24,-125.25],point(18.585,-5.48)])
  assert.ok(!blocked(x,z),'值勤點、茶攤或空車格受阻 '+[x,z]);
 checkStalls();
 const ray=new Raycaster(),meshes=chunks.map(q=>q.m);
 function sample(x,z,y,up){
  ray.set(new Vector3(worldX(x),y*factor,worldZ(z)),new Vector3(0,up?1:-1,0));
  ray.far=5*factor;
  detail(ray.ray.origin,false);
  const h=ray.intersectObjects(meshes.filter(m=>m.visible&&m.material.visible),false)[0];
  assert.ok(h,'涵洞缺面 '+[x,z,y]);
  return h.point.y/factor
 }
 for(const x of [-117.9,-117.4,-116.1,-115]){
  assert.ok(sample(x,-92.9,1,true)>2.55&&sample(x,-92.9,.8,false)<.065,'大智樓梯孔淨空 '+x);
  assert.ok(ground(worldX(x),worldZ(-92.9),0)/factor<.055,'誤上外梯 '+x)
 }
 for(const x of [-197.35,-195.18,-193.01])for(const z of [-151.38,-149.5,-145.11,-141.7,-138.87]){
  const bed=sample(x,z,1,false),beam=sample(x,z,1,true),deck=sample(x,z,5,false);
  assert.ok(bed<.06&&bed>=.02&&Math.abs(deck-3.46)<.04&&(beam-bed)*factor>=1.98,
   '橋板或實際淨高 '+[x,z,bed,beam,deck]);
 }
 console.log('道南橋涵洞淨高、橋面、路面 15 處，橋台、站房、機車與水池碰撞，以及兩座堤梯高度通過')
}
