/** 山下新增家具與欄杆碰撞：執行實際註冊程式，驗證碰撞與保留通道。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ARCADE, FRONT, PLACED, collisionBoxes } from '../src/world/buildings/zhinan-street/layout.js';
import { southCollisionBoxes, FACE } from '../src/world/buildings/zhinan-street/south.js';
import { boxC, colliders, resolve } from '../src/core/collision.js';

const by = no => PLACED.find(u => u.no === no);
const lane = PLACED.find(u => u.braised);
function withColliders(fn) {
  colliders.length = 0;
  try { fn(); } finally { colliders.length = 0; }
}
function touches(x,z) {
  // 用碰撞引擎未裁切前的幾何測試，避免把商店街的戶外 z 邊界誤當成碰撞。
  return colliders.some(c => !c.obb && !c.c &&
    Math.hypot(x-Math.max(c.x0,Math.min(x,c.x1)), z-Math.max(c.z0,Math.min(z,c.z1))) < 0.4);
}
function source(path) { return readFileSync(new URL('../src/world/buildings/zhinan-street/'+path, import.meta.url),'utf8'); }
// 去除引擎/渲染 import，以記錄模型呼叫及執行真實註冊邏輯。不是瀏覽器/渲染測試。
const strip = s => s.replace(/^import .*?;$/gm,'').replace(/export function /g,'function ');
const noop = () => {};
const mesh = class { position={set:noop};rotation={}; };
class DummyBatch { box(){} cyl(){} prism(){} quad(){} build(){} }
const fakeThree = {Mesh:mesh, PlaneGeometry:class{}};
test('147 巷滷味攤腳凳、雨棚支柱、冷藏櫃與物流籃阻擋，但中央仍可行走',()=>{
  withColliders(()=>{
    const build = new Function('THREE','scene','basic','canvasTex','boxC','Batch','FRONT',strip(source('braised.js'))+'\nreturn buildBraised')(
      fakeThree,{add:noop},noop,noop,boxC,DummyBatch,FRONT);
    build(lane,by('149'));
    const x=lane.x0,z0=FRONT+0.8,c=(z0+FRONT+5)/2;
    for(const p of [[x+1.72,c-.9],[x+1.95,z0-.2],[x+.55,z0-.1],[lane.x1-.5,FRONT+1.75]])assert.ok(touches(...p), '家具漏碰撞 '+p);
    for(let z=FRONT+.5;z<=FRONT+4.5;z+=.25)assert.ok(!touches(lane.x+0.6,z), '中央通道 '+z);
  });
});
test('折起門扇阻擋，但西側真正側門中央不受影響',()=>{
  withColliders(()=>{
    const body=source('streetscape.js');
    const block = body.slice(body.indexOf('  /* ---------- 側門'),body.indexOf('  /* ---------- 側門口'));
    // 執行整段門柱、門扇與花傘註冊，而不是單獨執行新增的字串。
    new Function('block','boxC','circC','asPrefab','mk','toon','BOL','POLE','CANOPY',block)(
      noop,boxC,(x,z,r)=>boxC(x-r,x+r,z-r,z+r),f=>f(),()=>({scale:{}}),noop,{}, {}, {});

    const p={x:99.75,y:0,z:11.45}; resolve(p);
    assert.ok(Math.abs(p.x-99.75)>.4);
    const q={x:96.3,y:0,z:11.45};resolve(q);
    assert.deepEqual(q,{x:96.3,y:0,z:11.45});
  });
});
test('騎樓內貨架、長椅、花台需碰撞，公共人行線與店口不應被全部封死',()=>{
  const boxes=collisionBoxes();
  const hit=(x,z)=>boxes.some(([x0,x1,z0,z1])=>x>=x0&&x<=x1&&z>=z0&&z<=z1);
  assert.ok(hit(by('79').x+by('79').w*.34,FRONT+ARCADE-.6));
  assert.ok(hit(by('153').x+1.1,FRONT+1.2));
  assert.ok(hit(by('71').x+1,FRONT+3.6));
  const clear=(x,z,rows)=>rows.every(([x0,x1,z0,z1])=>Math.hypot(x-Math.max(x0,Math.min(x,x1)),z-Math.max(z0,Math.min(z,z1)))>=.4);
  for(let x=PLACED.at(-1).x0+1;x<PLACED[0].x1-1;x+=.25)assert.ok(clear(x,FRONT-1,boxes),'公共人行線 '+x);
  const south=southCollisionBoxes();
  for(let x=14;x<172;x+=.25)assert.ok(clear(x,FACE+1.4,south),'南側人行線 '+x);
  for(let z=6;z<17;z+=.5)assert.ok(clear(96.3,z,south),'南側入口 '+z);
});

test('莊敬內舍外凸柱腳與彩格柵同模型位置，棟間通道仍可通行',()=>{
  withColliders(()=>{
    const full=readFileSync(new URL('../src/world/buildings/zhuangjing-inner/index.js',import.meta.url),'utf8');
    const start=full.indexOf('const FL = '),end=full.indexOf('/** 沿線的黑色鐵欄杆');
    const code=full.slice(start,end).replace('export const W','const W');
    function wall(b,a,c) {
      const dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz),t=[dx/len,dz/len],n=[-t[1],t[0]];
      return {len,t,n,yaw:Math.atan2(n[0],n[1]),P:(u,d)=>[a[0]+t[0]*u+n[0]*d,a[1]+t[1]*u+n[1]*d],box:noop,pane:noop};
    }
    // 僅以假模型呼叫執行 west/long/east 內的真正碰撞註冊。
    const localThree={CircleGeometry:class{},Matrix4:class{makeRotationY(){return this;}setPosition(){return this;}}};
    const batch={geo:noop,prism:noop,box:noop,cyl:noop};
    const build=new Function('THREE','boxC','circC','cameraWall','wall',code+'\nreturn (b)=>{west(b);long(b);east(b);return {W,M,E};}');
    const {W,M,E}=build(localThree,boxC,(x,z,r)=>boxC(x-r,x+r,z-r,z+r),noop,wall)(batch);
    assert.ok(touches(W.x1+0.28,W.z1-0.3),'西棟外凸柱');
    assert.ok(touches((M.x0+M.x1)/2,M.z1+0.72),'格柵');
    assert.ok(touches(E.x0-0.38,E.z0+0.2),'東棟柱');
    for(let z=-5;z<6;z+=.25)assert.ok(!touches((M.x1+W.x0)/2,z),'棟間通道 '+z);
  });
});
