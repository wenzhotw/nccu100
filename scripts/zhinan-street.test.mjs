/** 指南路商店街：店序、碰撞、模型與招牌的回歸測試。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { ARCADE, FRONT, PLACED, X0, X1, collisionBoxes, isShop, isWay, placeNameAt } from '../src/world/buildings/zhinan-street/layout.js';
import { createStreet, signGeometry } from '../src/world/buildings/zhinan-street/model.js';

import { FACE, SOUTH, southCollisionBoxes, southNameAt } from '../src/world/buildings/zhinan-street/south.js';

const by = no => PLACED.find(u => u.no === no);

test('門牌由西到東遞增，西邊的 x 比較大，單位之間沒有縫隙', () => {
  const nos = PLACED.filter(u => u.no).map(u => parseInt(u.no, 10));
  nos.slice(1).forEach((n, i) => assert.ok(n >= nos[i], `${nos[i]} 之後是 ${n}`));
  PLACED.slice(1).forEach((u, i) => assert.ok(Math.abs(u.x1 - PLACED[i].x0) < 1e-9));
  assert.ok(by('47').x > by('67').x && by('67').x > by('155').x);
  assert.ok(Math.abs(by('67').x - 91.5) < 1e-9, '麥當勞對齊側門');
});

test('人行道從頭走到尾有路，每間店的騎樓和巷口都進得去', () => {
  const boxes = collisionBoxes(), R = 0.4;
  const free = (x, z) => boxes.every(([x0, x1, z0, z1]) => Math.hypot(x - Math.max(x0, Math.min(x, x1)), z - Math.max(z0, Math.min(z, z1))) >= R);
  boxes.forEach(b => assert.ok(b[0] < b[1] && b[2] < b[3]));
  for (let x = X0 + 1; x < X1 - 1; x += 0.25) assert.ok(free(x, FRONT - 1), `人行道 ${x}`);
  for (const u of PLACED.filter(isShop)) for (let x = u.x0 + 0.6; x < u.x1 - 0.6; x += 0.2) assert.ok(free(x, FRONT + 2), `騎樓 ${u.name} ${x}`);
  for (const u of PLACED.filter(isWay)) assert.ok(free(u.x, FRONT + ARCADE - 0.5), u.name);
  for (const u of PLACED.filter(isShop)) assert.ok(!free(u.x, FRONT + ARCADE + 1), `${u.name} 後牆要擋住`);
});

test('走到店門口顯示店名，人行道上顯示商店街，馬路上不顯示', () => {
  assert.equal(placeNameAt(by('67').x, FRONT + 2), '麥當勞');
  assert.equal(placeNameAt(by('67').x, 38), '指南路商店街');
  assert.equal(placeNameAt(0, 25), null);
  assert.equal(placeNameAt(X1 + 5, FRONT + 2), null);
});

test('每一間店都有招牌，招牌朝向馬路，模型在預算內', () => {
  const s = createStreet();
  for (const u of PLACED) if (u.sign) assert.ok(s.hSigns.some(h => h.s === u.sign), u.name);
  assert.ok(s.vSigns.length <= 32, '直式招牌一張圖最多 32 個');
  const n = signGeometry(s.hSigns.slice(0, 1), () => [0, 1, 0, 1], false).attributes.normal;
  assert.equal(Math.round(n.getZ(0)), -1);
  const g = s.batch.build(new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial());
  let tris = 0; g.traverse(o => { if (o.isMesh) { tris += o.geometry.attributes.position.count / 3; assert.ok(o.geometry.attributes.position.array.every(Number.isFinite)); } });
  assert.ok(g.children.length <= 18, `網格數 ${g.children.length}`);
  assert.ok(tris < 75000, `三角形 ${tris}`);
  console.log(`網格 ${g.children.length}、三角形 ${tris}、積木 ${s.batch.count}`);
});

test('學校這一側：店名依雙號排列，正門與側門留空，人行道走得過去', () => {
  const at = no => SOUTH.find(u => u.no === no);
  assert.ok(-at('62').x < -at('34').x && -at('34').x < 92 && -at('32').x > 100, '62 號靠正門，側門在 34 與 32 號之間');
  assert.ok(-at('32').x < -at('4').x);
  const boxes = southCollisionBoxes(), R = 0.4;
  const free = (x, z) => boxes.every(([x0, x1, z0, z1]) => Math.hypot(x - Math.max(x0, Math.min(x, x1)), z - Math.max(z0, Math.min(z, z1))) >= R);
  boxes.forEach(b => assert.ok(b[0] < b[1] && b[2] < b[3]));
  for (let x = 14; x < 172; x += 0.25) assert.ok(free(x, FACE + 1.4), `人行道 ${x}`);
  for (let z = 6; z < 17; z += 0.5) assert.ok(free(96.3, z), `側門 ${z}`);
  assert.equal(southNameAt(-at('32').x, FACE + 1), '萊爾富');
  assert.equal(southNameAt(96, 14), null);
  assert.equal(southNameAt(0, 14), null);
  const s = createStreet({ placed: SOUTH, arcade: 1.2, depth: 3.5, backdrop: false });
  for (const u of SOUTH) if (u.sign) assert.ok(s.hSigns.some(h => h.s === u.sign), u.name);
  assert.ok(s.vSigns.length <= 32);
});
