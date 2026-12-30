// 從烘焙後的三角面取樣。檢查深度差、停車碰撞及護坡行走高度。
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {chunks,detail,ground,factor,hit,worldX,worldZ} from './kit.js';

export function checkAerial(){
 // 從外環道看三棟校舍的西端，須能打到實牆且沒有套用重複窗格。
 const wallRay=new Raycaster(new Vector3(),new Vector3(1,0,0),0,3*factor);
 const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0));
 const model=chunks.map(q=>q.m);
 for(const z of [-93,-59.35,-24.5]){
  wallRay.ray.origin.set(worldX(-163.6),6.7*factor,worldZ(z));
  detail(wallRay.ray.origin,false);
  const [side]=wallRay.intersectObjects(model.filter(m=>m.visible&&m.material.visible),false);
  assert.ok(side&&!side.object.material.map,'西側端牆出現制式窗 '+z)
 }
 let samples=0;
 function roof(x,z,y=38){
  ray.ray.origin.set(worldX(x),y*factor,worldZ(z));
  detail(ray.ray.origin,false);
  const [top]=ray.intersectObjects(model.filter(m=>m.visible&&m.material.visible),false);
  assert.ok(top,'取樣處缺少幾何 '+[x,z]);
  samples++;
  return top.point.y/factor
 }
 function check(name,x,z,expected,tolerance=.05){
  const found=roof(x,z);
  assert.ok(Math.abs(found-expected)<tolerance,name+' 高度異常 '+[x,z,found])
 }
 for(const x of [-133.02,-128.44])for(const z of [25.14,31.2])check('綜院中央低座風扇',x,z,29.612);
 check('體育館鋼板屋頂',-88.45,130.22,15.11);
 check('健身房天井',-103.73,108.96,3.078);
 check('南翼天井',-73.18,151.34,4.47);
 check('河堤候車棚',-142.44,80,5.26,.13);
 // 路面、草坡、壓頂、格梁、堤外步道。自兩側往返時，腳下要貼合可見表面。
 for(const z of [-54,-21,18,64,112]){
  let peak=0;
  for(let j=0;j<145;j++){
   const x=-200+j*.5,X=worldX(x),Z=worldZ(z);
   const h=ground(X,Z)/factor;
   if(h<.06)continue;
   const visible=roof(x,z,h+.08);
   assert.ok(Math.abs(visible-h)<.015,'護坡地面與腳下高差 '+[x,z,h,visible]);
   peak=Math.max(h,peak)
  }
  assert.ok(peak>2.03&&peak<3.15,'護坡缺口 '+z)
 }
 for(const [x,z] of [[7.28,39.99],[74.3,-11.26],[-118.58,88.74],[6,-127]]){
  assert.ok(hit(worldX(x),worldZ(z),.2),'停放車輛或街屋沒有碰撞 '+[x,z])
 }
 console.log('空拍可見屋頂、天井、候車棚和護坡高度通過',samples,'點，另檢查河側端牆 3 點、停放車輛與街屋 4 點')
}
