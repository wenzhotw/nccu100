import test from 'node:test';
import assert from 'node:assert/strict';
import {MAIN_GATE,finiteSpot,safeArrival,nearAutoPortal,rescueBlocked} from '../src/core/recovery-position.js';

test('安全入口：有效出生點不移動，阻塞點尋找有限範圍的合格位置',()=>{
  const h=(x,z)=>x*.1-z*.1;
  assert.deepEqual(safeArrival(MAIN_GATE,h,()=>true),{...MAIN_GATE,y:h(-2,21)});
  const p=safeArrival(MAIN_GATE,h,pl=>Math.hypot(pl.x-MAIN_GATE.x,pl.z-MAIN_GATE.z)>=1);
  assert.ok(p&&Math.hypot(p.x-MAIN_GATE.x,p.z-MAIN_GATE.z)>=1);
  assert.equal(p.y,h(p.x,p.z));
  assert.equal(safeArrival(MAIN_GATE,h,()=>false),null);
  assert.equal(safeArrival(MAIN_GATE,()=>NaN,()=>true),null);
});
test('非法存檔座標不參與搜尋',()=>{
  for(const candidate of [null,{}, {x:'0',z:0},{x:NaN,z:0},{x:Infinity,z:0},{x:0,z:1000}]){
    assert.equal(finiteSpot(candidate),false);
    assert.equal(safeArrival(candidate,()=>{throw Error('不應計算地面');},()=>true),null);
  }
});
test('自動入口排除正確場景與小數精度餘裕，非自動入口不排除',()=>{
  const spots=[null,{auto:true,room:'anjiu'},{auto:true,room:'anjiu',x:0,z:0,r:2},{auto:false,x:0,z:0,r:5}];
  assert.ok(nearAutoPortal({x:2.1,z:0},'anjiu',spots));
  assert.equal(nearAutoPortal({x:2.2,z:0},'anjiu',spots),false);
  assert.equal(nearAutoPortal({x:0,z:0},null,spots),false);
});
test('救援按鈕的安全守門不變更任何活動狀態',()=>{
  const playing={started:true};
  assert.equal(rescueBlocked(playing,false),'');
  for(const key of ['busy','racing','inFountain','driving','holdPang','holdNaiwa','bzBoothBrowsing']){
    const s={...playing,[key]:true}; const before={...s};
    assert.ok(rescueBlocked(s,false)); assert.deepEqual(s,before);
  }
  assert.ok(rescueBlocked(playing,true));
  assert.ok(rescueBlocked({},false));
});
