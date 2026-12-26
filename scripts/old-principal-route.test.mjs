import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {bdZ,alongBd,BD_TH} from '../src/world/layout.js';
import {LOHAS,localCollisionBoxes} from '../src/world/buildings/lohas-hall/layout.js';
import {isPositionClear} from '../src/core/collision.js';
import {horseStep,HORSE_RADIUS,nextHorseWaypoint} from '../src/systems/old-principal/route-motion.js';
const D=JSON.parse(fs.readFileSync(new URL('../src/content/old-principal.json',import.meta.url),'utf8'));
const bade=D.routes.find(r=>r.id==='bade'),track=D.routes.find(r=>r.id==='track');
const hall=localCollisionBoxes().map(([x0,x1,z0,z1])=>({x0:LOHAS.x+x0,x1:LOHAS.x+x1,z0:LOHAS.z+z0,z1:LOHAS.z+z1}));
const shopSrc=fs.readFileSync(new URL('../src/world/buildings/lohas-shop/index.js',import.meta.url),'utf8');
const nums=shopSrc.match(/const X0 = (-?[\d.]+), X1 = (-?[\d.]+), ZF = (-?[\d.]+), ZB = (-?[\d.]+);/);
assert.ok(nums,'樂活小舖碰撞資料來源變更，需更新測試');
assert.ok(shopSrc.includes('boxC(X0, X1, ZF, ZB)'));
const [x0,x1,z0,z1]=nums.slice(1).map(Number),shop=[{x0,x1,z0,z1}];
const tree=72;
for(const [a,b] of [[x0+.5,tree-2],[tree+2,x1-.5]])for(const x of [a+.4,b-.4])shop.push({c:true,x,z:z0-1.1,r:.12});
const road=[];
for(let x=15;x<87;x+=5.5)if(Math.abs(x-62.9)>=2&&Math.abs(x-88.2)>=2){
  const [cx,cz]=alongBd(x,2.75);
  road.push({obb:true,cx,cz,hx:.85,hz:.45,cs:Math.cos(-BD_TH),sn:Math.sin(-BD_TH)});
}
for(let x=23.25;x<87;x+=11)if(Math.abs(x-62.9)>=2&&Math.abs(x-88.2)>=2){
  const [px,pz]=alongBd(x,3.0);road.push({c:true,x:px,z:pz,r:.2});
}
for(let x=36;x<86;x+=6.6)if(Math.abs(x-62.9)>=3){
  const [px,pz]=alongBd(x,4.85);road.push({c:true,x:px,z:pz,r:.4*.95});
}
for(const [x,v] of [[26,-3.8],[56,-3.8],[72,-3.8]]){const [px,pz]=alongBd(x,v);road.push({c:true,x:px,z:pz,r:.4*.9});}
const all=[...hall,...shop,...road];
const valid=(p,r)=>isPositionClear(p,r,{colliders:all,validate:null});
test('八德道新路點與真實道路中心一致，樂活館、小舖、花臺和樹幹各處留足馬身空間',()=>{
  assert.deepEqual(bade.points.map(p=>p[0]),[16,40,64,86]);
  for(const [x,z] of bade.points)assert.equal(z,bdZ(x));
  let samples=0;
  for(let i=1;i<bade.points.length;i++){
    const [a,b]=bade.points[i-1],[c,d]=bade.points[i],count=Math.ceil(Math.hypot(c-a,d-b)/.1);
    for(let j=0;j<=count;j++){const t=j/count;assert.ok(valid({x:a+(c-a)*t,y:0,z:b+(d-b)*t},HORSE_RADIUS.bade));samples++;}
  }
  assert.ok(samples>=700);
  // 舊路線有真實建築重疊，確保測試確實涵蓋問題，而非空白碰撞清單。
  assert.equal(valid({x:64,y:0,z:-4.2},HORSE_RADIUS.bade),false);
});
function runFrame(route,p,r,dt,speed,clear=valid){
  const step=horseStep({route,p,...r,dt,speed},clear);
  p.x=step.x;p.z=step.z;return step;
}
test('新路線不同步長皆可往返，跑馬動畫反映實際運動',()=>{
  for(const dt of [1/60,.05]){
    const p={x:16,y:0,z:-12.8};let r={wp:1,dir:1,blocked:0},changed=false,returned=false;
    for(let i=0;i<Math.ceil(40/dt);i++){
      const before={...p};r=runFrame(bade,p,r,dt,D.speed.gallop);
      assert.ok(valid(p,HORSE_RADIUS.bade));assert.ok(Math.hypot(p.x-before.x,p.z-before.z)<=D.speed.gallop*dt+1e-8);
      assert.ok(!r.rest);if(r.dir<0)changed=true;if(changed&&r.dir>0)returned=true;
    }assert.ok(changed&&returned);
  }
});
test('突然阻擋：有限時間內回頭，不能穿越牆或原地播放跑步',()=>{
  const p={x:30,y:0,z:-12.8};let r={wp:1,dir:1,blocked:0},reversed=false;
  const obstacle=[{x0:31,x1:33,z0:-14,z1:-11}];
  const clear=(q,rad)=>isPositionClear(q,rad,{colliders:obstacle,validate:null});
  // 馬已靠近物體但還能向反方向離開；碰撞邊界不變。
  p.x=29.84;
  for(let i=0;i<180;i++){
    const before={...p};r=runFrame(bade,p,r,1/60,D.speed.gallop,clear);
    if(r.rest){reversed=true;assert.equal(r.wp,0);assert.equal(r.dir,-1);assert.equal(r.moving,0);assert.deepEqual(p,before);break;}
    assert.ok(clear(p,HORSE_RADIUS.bade));assert.equal(r.moving,0);
  }
  assert.ok(reversed);const next=runFrame(bade,p,r,.05,D.speed.gallop,clear);assert.ok(next.x<29.84);assert.ok(clear(p,HORSE_RADIUS.bade));
});
test('跑道維持循環、原速及路點，正常對話／停留不累積卡住時間',()=>{
  assert.equal(track.points.length,20);assert.equal(track.loop,true);
  assert.deepEqual(nextHorseWaypoint(track,19,1),{wp:0,dir:1});
  assert.deepEqual(nextHorseWaypoint(track,0,-1),{wp:19,dir:-1});
  const p={x:90.3,y:0,z:-145.2},r={wp:1,dir:1,blocked:.5};
  const idle=horseStep({route:track,p,...r,dt:.05,speed:0},()=>{throw Error('停留不檢查碰撞');});
  assert.equal(idle.blocked,.5);assert.equal(idle.moving,0);assert.equal(idle.x,p.x);
});
