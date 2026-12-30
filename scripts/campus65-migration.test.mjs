import test from 'node:test';
import assert from 'node:assert/strict';
import { bindModel, fromBase, toBase, fromLegacy, safePoint, campus65 } from '../src/campus65/coords.js';
import { campusKey, createCampusStorage } from '../src/campus65/storage.js';
import { GAME_KEY, playerKeys, snapshot, resumeSpot } from '../src/systems/cloud-save/snapshot.js';
import { createProfiles, decode, encode } from '../src/systems/cloud-save/profiles.js';

const seed=spot=>JSON.stringify({v:1,spot,stories:['name-stone'],flags:['bz26_active'],haveMap:true});
function memory(raw) {
  const items=new Map([[GAME_KEY,raw]]);
  return {getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v),removeItem:k=>items.delete(k)};
}
test('純 Node 未載入場景，白模與遊戲座標雙向換算一致',()=>{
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
  expected.spot={...fromBase(112.75,-55.95),yaw:1.25,map:'campus65'};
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
test('正式版忽略訪客舊位置且不寫入原檔，新版進度複製到試走版不重複轉換',()=>{
  const legacy={x:0,z:-60.2,y:8,yaw:.6};
  const local=memory(seed(legacy));
  assert.equal(resumeSpot(snapshot(local).game.spot,true),null);
  assert.equal(local.getItem(GAME_KEY),seed(legacy));
  const current=seed({x:65,z:-90,y:4,yaw:.6,map:'campus65'});
  local.setItem(GAME_KEY,current);
  assert.equal(createCampusStorage(local).getItem(GAME_KEY),current);
  const prior=seed({x:-30,z:-22,yaw:.3});
  local.setItem(campusKey(GAME_KEY),prior);
  assert.equal(createCampusStorage(local).getItem(GAME_KEY),prior);
  assert.equal(local.getItem(GAME_KEY),current);
});
test('雲端跨裝置保留橋面高度與新版位置，還原舊歷史時僅略過位置',()=>{
  const legacy={x:-54,z:-52.6,yaw:1.25};
  const local=memory(seed(legacy));
  const first=createProfiles(local,memory(),'project');
  first.connect(first.inspect('123'),false);
  const bridge={x:77,z:-130,y:4.3,yaw:.5,map:'campus65'};
  first.saveProgress({...snapshot(first.storage).game,spot:bridge});
  first.saveVersion();
  const raw=encode(first.inspect('123'));
  const [current,previous]=decode(raw).history;
  assert.deepEqual(current.game.spot,bridge);
  assert.deepEqual(previous.game.spot,legacy);
  const device=memory(),session=memory();
  const second=createProfiles(device,session,'project');
  second.adopt(second.inspect('123'),raw);
  assert.deepEqual(resumeSpot(second.inspect('123').current.game.spot,true),bridge);
  second.restore(1);
  const restored=snapshot(createProfiles(device,session,'project').storage).game;
  assert.deepEqual(restored.spot,legacy);
  assert.equal(resumeSpot(restored.spot,true),null);
  assert.deepEqual(restored.flags,['bz26_active']);
  assert.deepEqual(restored.stories,['name-stone']);
  assert.equal(restored.haveMap,true);
  assert.equal(device.getItem(GAME_KEY),null);
});
test('山上及房間的舊檔在正式版從正門開始，獨立試走與正式新版進度則保留位置',()=>{
  for(const room of ['uphill-teaching','uphill-campus','dah-hsian','siwei-hall']) {
    const raw=seed({x:-17.2,y:3.5,z:22,yaw:0,room});
    assert.equal(createCampusStorage(memory(raw)).getItem(GAME_KEY),raw);
    const old=snapshot(memory(raw)).game.spot;
    assert.equal(resumeSpot(old,true),null);
    assert.deepEqual(resumeSpot(old,false),old);
    const current={...old,map:'campus65'};
    assert.deepEqual(resumeSpot(snapshot(memory(seed(current))).game.spot,true),current);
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
