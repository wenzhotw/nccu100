// 從烘焙後的屋面和牆面驗證，避免白模輪廓正確卻仍出現整片電板或整排通用窗。
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {chunks,detail,factor,worldX,worldZ} from './kit.js';

export function checkEast(){
 const ray=new Raycaster(),model=chunks.map(q=>q.m);
 const down=new Vector3(0,-1,0),south=new Vector3(0,0,1);
 let count=0;
 function first(x,y,z,axis=down){
  ray.ray.origin.set(worldX(x),y*factor,worldZ(z));
  ray.ray.direction.copy(axis);
  detail(ray.ray.origin,false);
  const [face]=ray.intersectObjects(model.filter(m=>m.visible&&m.material.visible),false);
  assert.ok(face,'缺少東側屋面或牆身 '+[x,y,z]);
  count++;
  return {material:face.object.material,h:face.point.y/factor,d:face.distance/factor}
 }
 let previous=0;
 for(const x of [189.66,208.09,226.97]){
  for(let i=0;i<4;i++){
   const u=x+(i-1.5)*2.56;
   assert.equal(first(u,12,34).material.name,'屋頂光電板','泳館屋頂縱列 '+u);
   if(i<3)assert.notEqual(first(u+1.28,12,34).material.name,'屋頂光電板','光電板間應留檢修帶')
  }
  const back=first(x,12,45);
  assert.ok(!back.material.map&&back.h-previous>.73,'溪側保留階梯狀的淺色屋面');
  previous=back.h
 }
 // 園舍低翼、中段、東北梯間的退台，九舍兩列長翼間的低樓和塔樓。
 const levels=[[194,-87,9.52],[204,-82,12.50],[218,-97,15.19],
               [266,-61,21.34],[267,-66,13.89],[265,-83,21.29],[252,-75,25.95]];
 for(const [x,z,h] of levels){
  const top=first(x,35,z);
  assert.ok(Math.abs(top.h-h)<.08,'高低屋面 '+[x,z,top.h,h])
 }
 const canopy=first(264,18,-7);
 assert.ok(Math.abs(canopy.h-3.87)<.03,'井塘樓扇形雨棚');
 for(const x of [246.37,285.27]){
  const wing=first(x,7,-17,south);
  assert.ok(!wing.material.map&&wing.d<1.5,'井塘樓兩端保留實牆')
 }
 const dorm=first(260,12,-89,south);
 assert.ok(dorm.material.map&&dorm.d<1.5,'莊敬九舍後牆須有獨立窗組');
 const north=new Vector3(0,0,-1);
 for(const x of [200.65,203.89,214.88,218.96,223.04]){
  const inside=first(x,8.84,-110,north);
  assert.ok(inside.material.map&&inside.d<2.4,'莊敬內舍庭院面雙窗 '+x)
 }
 console.log('泳館三段屋頂與十二列光電、園舍及九舍退台、內舍庭院面、井塘樓弧廊抽查通過',count,'點')
}
