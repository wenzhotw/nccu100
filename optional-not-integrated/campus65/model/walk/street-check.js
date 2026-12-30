// 指南路不改校內通行範圍。逐戶檢查實際屋面與碰撞，列出仍需實地核對的巷口。
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {worldX,worldZ,detail,hit,factor,chunks,ground} from './kit.js';
import {within} from './guide.js';
import district from './zhinan.json';

export function checkStreet(){
 const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0));
 const roof=(x,z,y=20)=>{
  ray.ray.origin.set(worldX(x),factor*y,worldZ(z));
  detail(ray.ray.origin,false);
  const [top]=ray.intersectObjects(chunks.map(c=>c.m).filter(m=>m.visible&&m.material.visible),false);
  assert.ok(top,'街廓有開口 '+[x,z]);
  return top.point.y/factor
 };
 checkFrontage();
 const {front}=district;
 assert.equal(front.length,76);
 for(const {left,right,south,h,no,kind} of front){
  const x=(left+right)/2,z=south?-129:kind==='purple'?-155:-162;
  assert.ok(roof(x,z)>=h-.06,'沿街量體頂高不足 '+no);
  if(south)assert.ok(hit(worldX(x),worldZ(z),.4),'缺少店內碰撞 '+no);
  assert.ok(!within(worldX(x),worldZ(-145)),'指南路誤開放通行')
 }
 for(const x of [-50,48.86,145.78]){
  for(let j=0;j<=25;j++){
   const X=worldX(x),Z=worldZ(-133.82+j*.2);
   assert.ok(within(X,Z)&&!hit(X,Z,.4),'校門出口被街屋擋住 '+[x,j])
  }
 }
 for(const x of [-98,-40,20.6,53,95,144.5]){
  assert.ok(roof(x,-152.7,2.1)<.07,'店面擋住指南路巷口 '+x)
 }
 assert.ok(roof(65,-155.6,2.1)<.06,'郵局前方未退縮');
 console.log('指南路沿街量體與校外邊界',front.length,'處，三座校門 78 點、巷口與郵局 7 點通過')
}

// 路外鏡位也能看到街道，但可行走的區域仍以校側為界。從校門碑旁沿內側淨寬走到彎道。
function checkFrontage(){
 let samples=0;
 function clear(x,z){
  const X=worldX(x),Z=worldZ(z);
  assert.ok(within(X,Z)&&!hit(X,Z,.4)&&ground(X,Z)<.04,'校側通道受阻 '+[x,z]);
  samples++
 }
 // 碑旁原有燈桿在 x67.92，先從靠路一側穿過，再驗三條平行線。
 for(let i=0;i<=61;i++)clear(56.6+i*.2,-133.76);
 for(const z of [-133.66,-133.1,-132.54]){
  for(let j=0;j<=778;j++)clear(68.8+j*.2,z)
 }
 for(let j=0;j<=127;j++)clear(107.2,-133.3+j*.2);
 for(let j=0;j<=43;j++)clear(224.4+j*.116,-132.6+j*.103);
 for(const [x,z] of [[115,-138],[163,-138],[183.62,-138.14],[156,-130.71],[196,-130],
   [201,-129.82],[213,-129.16],[226,-126.86],[235,-123.8]]){
  assert.ok(hit(worldX(x),worldZ(z),.4),'車柱、電箱、欄杆或木門漏碰撞 '+[x,z])
 }

 // 沿指南路方向往建物投射。窗、格柵與牆的深度必須不同，並檢查窗面沒有被實牆蓋住。
 const ray=new Raycaster(new Vector3(),new Vector3(0,0,1));
 const checks=[
  ['研究樓基座',82,1,-128,1.2,false],['研究樓百葉門',79.35,1.42,-128,1.1,true],
  ['學思窗罩',132.67,4.53,-127,1.04,true],['學思窗面',132.67,5.89,-127,1.77,true],
  ['西棟梯窗',158.986,10.89,-124.808,1.965,true],['西棟山牆',161.669,10.89,-125.118,1.5,false],
  ['長棟橫梁',181.434,10.135,-127.535,.628,false],['長棟豎片',180.592,11.4,-127.57,.751,false],
  ['格柵後牆',181.434,11.4,-127.535,1.476,true],['屋頂採光棚',190.186,14.55,-127.166,2.102,true],
  ['東棟遮罩',209.014,10.45,-126.645,.583,false],['東棟雙窗',209.014,11.4,-126.645,1.05,true],
  ['東棟退縮',209.014,1.6,-126.645,1.423,false]
 ];
 for(const [name,x,y,z,d,map] of checks){
  ray.ray.origin.set(worldX(x),y*factor,worldZ(z));
  detail(ray.ray.origin,false);
  const [front]=ray.intersectObjects(chunks.map(c=>c.m).filter(m=>m.visible&&m.material.visible),false);
  assert.ok(front&&Math.abs(front.distance/factor-d)<.035&&!!front.object.material.map===map,
   name+' 深度或表面不符 '+[front?.distance/factor,!!front?.object.material.map])
 }
 console.log('校側步道與樓間通道',samples,'點、路側阻擋 9 點、街側立面',checks.length,'點通過')
}
