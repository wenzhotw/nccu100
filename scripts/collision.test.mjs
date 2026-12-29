import test from 'node:test';
import assert from 'node:assert/strict';
import { boxC, circC, obbC, colliders, resolve, resolveLanding, isPositionClear, setRoomClamp, setActiveColliders, resetCollisionHistory } from '../src/core/collision.js';
import { solidEdge, railCrossesRoad } from '../src/world/buildings/uphill-teaching/collision-edges.js';
import { clampWalk, validateWalk, along, heightAt, onLine } from '../src/world/buildings/uphill-teaching/terrain.js';
import { PATHS, ROADS, SPAWN, STOP, GATE, W, Y } from '../src/world/buildings/uphill-teaching/layout.js';

const p=(x,z,y=0)=>({x,y,z});
function reset(){colliders.length=0;setActiveColliders(colliders);setRoomClamp(null);resetCollisionHistory();}
test('circle center and adjacent collision volumes resolve without penetration',()=>{
  reset();circC(0,0,1);
  const q=p(0,0);assert.equal(resolve(q),true);assert.ok(Math.hypot(q.x,q.z)>=1.4);assert.ok(isPositionClear(q));
  reset();boxC(-2,.1,-1,1);boxC(.1,2,-1,1);
  const r=p(0,0);assert.equal(resolve(r),true);assert.ok(isPositionClear(r));
});
test('bounded solver rolls back rather than accept a clamp which inserts overlap',()=>{
  reset();circC(0,0,1);const before=p(2,0),q=p(1.6,0);
  setRoomClamp(v=>{v.x=0;v.z=0;},()=>true,true);
  assert.equal(resolve(q,.4,before),true);assert.deepEqual(q,before);
  const copy={...before};assert.equal(isPositionClear(copy),true);assert.deepEqual(copy,before);
});
test('impossible position reports failure, not invented safe result',()=>{
  reset();setRoomClamp(()=>{},()=>false,true);const q=p(0,0);
  assert.equal(resolve(q),false);assert.equal(isPositionClear(q),false);
});
test('room history is reset and explicit scene validation does not change active scene',()=>{
  reset();circC(0,0,1);setActiveColliders([]);setRoomClamp(()=>{},()=>true,true);
  assert.ok(isPositionClear(p(0,0)));assert.equal(isPositionClear(p(0,0),.4,{colliders}),false);
  assert.ok(isPositionClear(p(0,0)));assert.equal(isPositionClear(p(0,50),.4,{colliders:[]}),false);
});
test('oriented rail reaches midpoint, permits crossing above its top and does not block adjacent centerline',()=>{
  reset();solidEdge([1,1],[5,5],.36,2);
  assert.equal(isPositionClear(p(3,3,0)),false);
  assert.ok(isPositionClear(p(3,3,2)));assert.ok(isPositionClear(p(3,4,0)));
});
test('teaching stairs retain passage, reject railing and preserve authored entry points',()=>{
  reset();setRoomClamp(clampWalk,validateWalk,true);
  // 分別核對各段，避免一條階梯多封、一條少封時總數相同而漏報。
  const rails = {};
  for(const path of PATHS.filter(s=>s.step&&s.id!=='銅像臺階')){
    const pts=along(path,.36),midpoints=[];
    for(const side of [-1,1])for(let i=0;i+4<pts.length;i+=4){
      const a=pts[i],b=pts[i+4],offset=side*(path.hw+.2);
      const q=[a.x-a.tz*offset,a.z+a.tx*offset],r=[b.x-b.tz*offset,b.z+b.tx*offset];
      const top=Math.max(a.y,b.y)+1.32;
      if (railCrossesRoad(q,r,a.y,b.y,ROADS,onLine,Y)) continue;
      solidEdge(q,r,.36,top);
      midpoints.push(p((q[0]+r[0])/2,(q[1]+r[1])/2,Math.min(top-.1,heightAt((q[0]+r[0])/2,(q[1]+r[1])/2))));
    }
    rails[path.id] = midpoints.length;
    for(const q of midpoints) assert.equal(isPositionClear(q),false,path.id);
    for(const q of pts){const v=p(q.x,q.z,heightAt(q.x,q.z));if(validateWalk(v))assert.equal(isPositionClear(v),true,path.id);}
  }
  assert.deepEqual(rails, {
    '傳播學院階梯': 24, '百年樓前階梯': 6, '百年廣場階梯': 9, '百年樓往季陶樓': 18,
    '國際大樓往藝文中心': 13, '禮堂前階梯': 5, '藝文中心階梯': 11,
  }, '同高道路交會保留開口');
  for(const road of ROADS)for(const q of along(road,.5)){const v=p(q.x,q.z,heightAt(q.x,q.z));if(validateWalk(v))assert.equal(isPositionClear(v),true,road.id);}
  for(const q of [SPAWN,STOP,GATE]){const [x,z]=W([q.x,q.z]);assert.ok(isPositionClear(p(x,z,heightAt(x,z))));}
});
test('known uphill slope regression never accepts a terrain correction inside actual collider',()=>{
  reset();setRoomClamp(clampWalk,validateWalk,true);
  const a=p(-97.32429213251851,138.9712368190459),q=p(-96.93429213251851,138.9712368190459);
  a.y=heightAt(a.x,a.z);q.y=a.y;circC(-96.86503517253058,139.6864871561326,.35);
  assert.ok(isPositionClear(a));assert.equal(resolve(q,.4,a),true);assert.ok(isPositionClear(q));
});

test('descending below a rail top resolves before rendering; a supported roof is unchanged',()=>{
  reset();boxC(-1,1,-1,1,2);
  const prev=p(2,0,2.1),fall=p(.8,0,1.9);
  assert.equal(resolveLanding(fall,prev,2.1),true);assert.ok(isPositionClear(fall));
  const roof=p(.8,0,2),snapshot={...roof};
  assert.equal(resolveLanding(roof,prev,2.1),true);assert.deepEqual(roof,snapshot);
  const eagle=p(0,0,0);assert.equal(resolveLanding(eagle,prev,4,true),true);assert.ok(isPositionClear(eagle));
});

test('legacy room clamp retains numeric default parameter and exact radius',()=>{
  reset();setActiveColliders([{x0:-1,x1:0,z0:-1,z1:1}]);
  setRoomClamp((q,bodyRadius=.4)=>{assert.equal(bodyRadius,.4);});
  const q=p(.2,0);resolve(q);assert.equal(q.x,.4);
  const legacy={x:.2,z:0};resolve(legacy);assert.equal(legacy.x,.4);
  const before={...q};assert.equal(resolveLanding(q,p(0,0,1),1,true),true);assert.deepEqual(q,before);
});
