// 指南路不改校內通行範圍。逐戶檢查實際屋面與碰撞，列出仍需實地核對的巷口。
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {worldX,worldZ,detail,hit,factor,chunks} from './kit.js';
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
