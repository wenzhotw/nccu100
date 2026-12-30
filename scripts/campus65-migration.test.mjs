import test from 'node:test';
import assert from 'node:assert/strict';
import { bindModel, fromBase, toBase, fromLegacy, safePoint, campus65 } from '../src/campus65/coords.js';
import { campusKey, createCampusStorage } from '../src/campus65/storage.js';
import { GAME_KEY, playerKeys } from '../src/systems/cloud-save/snapshot.js';

const seed=spot=>JSON.stringify({v:1,spot,stories:['name-stone'],flags:['bz26_active'],haveMap:true});
function memory(raw) {
  const items=new Map([[GAME_KEY,raw]]);
  return {getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v),removeItem:k=>items.delete(k)};
}
test('一般入口不開啟 Campus65，白模與遊戲座標雙向換算一致',()=>{
  assert.equal(campus65,false);
  for(const [x,z] of [[45.8,-133.3],[112.75,-55.95],[-21.45,210.5],[304.16,-53.23]]) {
    const p=fromBase(x,z), q=toBase(p.x,p.z);
    assert.ok(Math.hypot(q.x-x,q.z-z)<1e-8);
  }
});
test('山下存檔只複製一次，重開、刪除進度及更換衣櫃不回寫正式版',()=>{
  const raw=seed({x:-54,z:-52.6,y:3,yaw:1.25}), old=memory(raw);
  for(const key of playerKeys.slice(1)) old.setItem(key,'old');
  const store=createCampusStorage(old);
  const expected=JSON.parse(raw);
  expected.spot={...fromBase(112.75,-55.95),yaw:1.25};
  assert.deepEqual(JSON.parse(store.getItem(GAME_KEY)),expected);
  for(const key of playerKeys.slice(1)) {
    assert.equal(store.getItem(key),'old');
    store.setItem(key,'new');
    assert.equal(old.getItem(key),'old');
  }
  store.removeItem(GAME_KEY);
  assert.equal(createCampusStorage(old).getItem(GAME_KEY),null);
  assert.equal(old.getItem(GAME_KEY),raw);
  assert.equal(old.getItem(campusKey(GAME_KEY)),null);
});
test('山上教學區、宿舍區與達賢的舊檔位置維持原座標',()=>{
  for(const room of ['uphill-teaching','uphill-campus','dah-hsian']) {
    const raw=seed({x:-17.2,y:3.5,z:22,yaw:0,room});
    assert.equal(createCampusStorage(memory(raw)).getItem(GAME_KEY),raw);
  }
});
test('靠近舊自動換場範圍的存檔放回渡賢橋，避開新換場半徑',()=>{
  const a=fromBase(-21.45,210.5);
  for(const z of [-201.5,-210,-213]) {
    const b=fromLegacy(88,z);
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>3);
    assert.deepEqual(b,fromBase(-22.42,200.6));
  }
});
test('異常位置捨棄座標保留進度，未知格式與破損原檔不重寫',()=>{
  const raw=seed({x:1001,z:-48}),old=memory(raw);
  assert.deepEqual(JSON.parse(createCampusStorage(old).getItem(GAME_KEY)),JSON.parse(seed(null)));
  assert.equal(old.getItem(GAME_KEY),raw);
  for(const value of ['{','{"v":9}']) assert.equal(createCampusStorage(memory(value)).getItem(GAME_KEY),value);
});
test('舊位置落牆內時，搜尋最近可站立的山下落點',()=>{
  bindModel({within:(x,z)=>z<=0,hit:(x,z)=>Math.hypot(x,z)<1,ground:()=>0});
  try {
    const p=safePoint(0,0);
    assert.equal(Math.hypot(p.x,p.z),1);
    assert.ok(p.z<=0);
  } finally {bindModel(undefined);}
});
