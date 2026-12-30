import assert from 'node:assert/strict';
import {Raycaster, Vector3} from 'three';
import {chunks,detail,factor,ground,hit,worldX,worldZ} from './kit.js';
import {within} from './guide.js';

export function checkBridges(){
 const expected=(v,target)=>assert.ok(Math.abs(v-target)<.001,`橋面應為 ${target}，實際 ${v}`);
 let steps=0,probes=0;
 const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,.6);
 function trace(from,to,line,level=0){
   const n=Math.ceil(Math.abs(from-to)*10);
   let y=level;
   for(let i=0;i<=n;i++){
     const [u,v]=line(from+(to-from)*i/n),x=worldX(u),z=worldZ(v);
     const next=ground(x,z,y);
     assert.ok(within(x,z)&&!hit(x,z,.4,next),`橋面遇阻（${u}，${v}）`);
     assert.ok(Math.abs(next-y)<.04,`橋面跳級（${u}，${v}）`);
     y=next;steps++;
     // 以烘焙後頂點再次檢查，斜向橋面與兩側行走高度都要一致。
     if(i%100===51){
       ray.ray.origin.set(x,y+.28,z);
       detail(ray.ray.origin,false);
       const [contact]=ray.intersectObjects(chunks.map(q=>q.m).filter(m=>m.visible&&m.material.visible),false);
       assert.ok(contact&&Math.abs(y-contact.point.y)<.032,`橋面與行走高度不符（${u}，${v}）`);
       probes++;
     }
   }
   return y;
 }
 for(const offset of [-1.5,1.5]){
   const ji=z=>[146.15+offset,z],du=z=>[-23+.1*(z-195)+offset,z];
   expected(trace(77, -30,ji,trace(-30,77,ji)),.022*factor);
   expected(trace(211,170,du,trace(170,211,du)),.022*factor);
 }
 const x=worldX(146.15),z=worldZ(40.4),rail=worldX(149.3);
 expected(ground(x,z,5),5.85*factor);
 expected(trace(136,156,u=>[u,40.4]),.022*factor);
 // 從車道下方向上照，整段橋板底面應為同一高度，不可漏空或被橋墩擋住。
 const ceiling = new Raycaster(new Vector3(),new Vector3(0,1,0),0,6*factor);
 detail({x,z},false);
 const meshes = chunks.map(q=>q.m).filter(m=>m.visible&&m.material.visible);
 for(const row of [36,40.4,44])for(let i=-12;i<=12;i++){
   ceiling.ray.origin.set(worldX(146.15+i*.25),.2,worldZ(row));
   const [contact]=ceiling.intersectObjects(meshes,false);
   assert.ok(contact,`橋底有缺口，白模座標（${146.15+i*.25}，${row}）`);
   expected(contact.point.y,(5.85-.62)*factor);
   probes++;
 }
 expected(ground(worldX(-22.42),worldZ(200.6)),2.65*factor);
 expected(ground(worldX(-21.45),worldZ(210.5)),2.65*factor);
 assert.ok(hit(rail,z,.4,5)&&!hit(rail,z,.4,0),'橋欄應只擋上層');
 for(const v of [33,46.5])assert.ok(hit(x,worldZ(v),.4,0)&&!hit(x,worldZ(v),.4,5),'橋台應只擋下層');
 console.log('兩橋雙向通行、橋下穿越、分層碰撞及渡賢橋回程高度通過',steps,'步，烘焙面抽查',probes,'點');
}
