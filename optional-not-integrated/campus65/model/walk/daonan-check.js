import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {chunks,detail,worldX,worldZ,factor,ground,hit} from './kit.js';
import {within} from './guide.js';
import {point} from './daonan.js';

export function checkDaonan(checkPath){
 const lane=[[-149,-136],[-161,-135.4],[-177.4,-135.3],[-184,-134.23],[-192,-133.8],[-195.13,-133.46]];
 const route=[...lane,[-195.18,-152.28]];
 const lot=[[-195.18,-152.28],[-195.13,-133.46],point(31,0),[-177,-103.77],[-163,-104],[-157,-104],
  [-154,-103.5],[-117.4,-103.5],[-117.4,-90],[-115,-86],[-115,-76]];
 for(const x of [-197.35,-193.01])checkPath(['涵洞雙向邊線 '+x,[[x,-136.5],[x,-152.28]]]);
 checkPath(['回折側道進涵洞',route]);
 checkPath(['橋下經抽水站進車場轉大智樓',lot]);
 checkPath(['大智樓經機車場原路返回',lot.toReversed().concat(lane.toReversed())]);
 checkPath(['大智樓綠色行人帶及導航旗標',[[-163,-99.1],[-117.4,-99.1],[-117.4,-90]]]);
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
  point(14.785,-5.48),[-150,-113],[-135.5,-105.95]])assert.ok(blocked(x,z),'漏碰撞 '+[x,z]);
 for(const [x,z] of [[-197.95,-130.5],[-195.6,-123.9],[-134.5,-105.95],point(18.585,-5.48)])
  assert.ok(!blocked(x,z),'值勤點、茶攤或空車格受阻 '+[x,z]);
 const ray=new Raycaster(),meshes=chunks.map(q=>q.m);
 function sample(x,z,y,up){
  ray.set(new Vector3(worldX(x),y*factor,worldZ(z)),new Vector3(0,up?1:-1,0));
  ray.far=5*factor;
  detail(ray.ray.origin,false);
  const h=ray.intersectObjects(meshes.filter(m=>m.visible&&m.material.visible),false)[0];
  assert.ok(h,'涵洞缺面 '+[x,z,y]);
  return h.point.y/factor
 }
 for(const x of [-197.35,-195.18,-193.01])for(const z of [-151.38,-149.5,-145.11,-141.7,-138.87]){
  const bed=sample(x,z,1,false),beam=sample(x,z,1,true),deck=sample(x,z,5,false);
  assert.ok(bed<.06&&bed>=.02&&Math.abs(deck-3.46)<.04&&(beam-bed)*factor>=1.98,
   '橋板或實際淨高 '+[x,z,bed,beam,deck]);
 }
 console.log('道南橋涵洞淨高、橋面、路面 15 處，橋台、站房、機車與水池碰撞，以及兩座堤梯高度通過')
}
