/** 117 號身心健康中心：正面招牌可見、中央入口可達且不穿牆。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FRONT, PLACED, X0, X1, collisionBoxes } from '../src/world/buildings/zhinan-street/layout.js';
import { createStreet } from '../src/world/buildings/zhinan-street/model.js';

const u=PLACED.find(p=>p.no==='117');
const post=PLACED.find(p=>p.no==='115');
const lane=PLACED.find(p=>p.name==='指南路二段 119 巷');
const boxes=collisionBoxes();
const free=(x,z)=>boxes.every(([x0,x1,z0,z1])=>Math.hypot(x-Math.max(x0,Math.min(x,x1)),z-Math.max(z0,Math.min(z,z1)))>=.4);

test('117 號招牌在翼樓正面之前，郵局招牌不受影響',()=>{
  const street=createStreet();
  const h=street.hSigns.find(x=>x.s===u.sign);
  const p=street.hSigns.find(x=>x.s===post.sign);
  assert.ok(h&&p);
  const wings=street.occluders.filter(([x,y,z,w,h])=>Math.abs(x-u.x)<u.w/2&&w===4.8&&h===13);
  assert.equal(wings.length,2);
  for(const [x,y,z,w,height,depth] of wings) {
    assert.ok(height>0&&w>0);
    // 樓面另有向前 0.05 公尺描邊，文字面仍要在它前面。
    assert.ok(h.z<z-depth/2-.05);
  }
  assert.equal(h.x,u.x);
  assert.equal(h.w,5.8);
  assert.equal(p.z,FRONT-.62);
});
test('中央走到內凹門前，兩翼、後牆、告示牌和長椅不能穿過',()=>{
  for(let z=FRONT-.5;z<=FRONT+2.5;z+=.05)assert.ok(free(u.x,z), '入口 '+z);
  assert.ok(!free(u.x-1,FRONT+2));
  assert.ok(!free(u.x+1,FRONT+2));
  assert.ok(!free(u.x,FRONT+2.8));
  assert.ok(!free(u.x+2.6,FRONT+1.1));
  assert.ok(!free(u.x-5.6,FRONT+.3));
});
test('公共人行線、119 巷與郵局門前留路',()=>{
  for(let x=X0+1;x<X1-1;x+=.25)assert.ok(free(x,FRONT-1),'人行線 '+x);
  for(let z=FRONT-.5;z<=FRONT+4.5;z+=.05)assert.ok(free(lane.x,z),'119 巷 '+z);
  assert.ok(free(post.x-2,FRONT-.5));
});
