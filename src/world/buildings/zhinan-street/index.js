/**
 * 指南路商店街（二段 47 到 155 號，校門與側門對面整排）。
 * 店家資料在 layout.js，造型在 model.js，招牌在 signs.js；這裡只負責接上引擎。
 */
import * as THREE from 'three';
import { scene } from '../../../core/engine.js';
import { OUT, block, flat, mk, toon } from '../../../render/kit.js';
import { addWalkArea, boxC, circC } from '../../../core/collision.js';
import { asPrefab } from '../../prefabs/index.js';
import { defineBuilding } from '../../registry.js';
import { ARCADE, FRONT, PLACED, X0, X1, collisionBoxes, isShop, isWay, placeNameAt } from './layout.js';
import { createStreet, signGeometry } from './model.js';
import { H_COLS, H_ROWS, cellUV, signSheet } from './signs.js';
import { SOUTH, S_ARCADE, S_DEPTH, FACE, southCollisionBoxes, southNameAt, worldZ } from './south.js';
import { buildStreetscape } from './streetscape.js';
import { buildBraised } from './braised.js';

const WHEEL = new THREE.CylinderGeometry(0.22, 0.22, 0.12, 10);
const BOLLARD = new THREE.CylinderGeometry(0.13, 0.17, 0.7, 8);
const BIKE = ['#e9eef2', '#d6463a', '#f0c94a', '#5b8ed6', '#9fd6c2', '#2c2f38'];
const HIDDEN = new THREE.BoxGeometry(1, 1, 1);

function motorbike(x) {
  const c = BIKE[Math.abs(Math.round(x * 7)) % BIKE.length];
  asPrefab(() => {
    block(x, 0.52, FRONT - 2.2, 0.42, 0.5, 1.3, c, 0.02);
    block(x, 0.83, FRONT - 2.4, 0.36, 0.1, 0.6, '#2d2b33', 0);
    block(x, 1.05, FRONT - 1.65, 0.6, 0.06, 0.06, '#3a3d45', 0);
    for (const dz of [-0.55, 0.5]) mk(WHEEL, toon('#26242c'), x, 0.22, FRONT - 2.2 + dz, { cast: false }).rotation.z = Math.PI / 2;
  });
  boxC(x - 0.3, x + 0.3, FRONT - 2.9, FRONT - 1.5);
}

/** 把一整排店放進場景。flip：轉 180 度變成面向北邊（學校這一側） */
function addStreet(street, name, flip) {
  const root = new THREE.Group();
  if (flip) { root.rotation.y = Math.PI; root.position.z = worldZ(0); }
  root.name = name; root.userData.noOcc = true;      // 已經自己併好，靜態烘焙不用再掃
  root.add(street.batch.build(toon('#ffffff', { vertexColors: true }), OUT));
  const per = H_COLS * H_ROWS;
  for (let i = 0; i < street.hSigns.length; i += per) {
    const list = street.hSigns.slice(i, i + per);
    root.add(new THREE.Mesh(signGeometry(list, k => cellUV(k), false), signSheet(list.map(s => s.s), false)));
  }
  root.add(new THREE.Mesh(signGeometry(street.vSigns, k => cellUV(k, true), true), signSheet(street.vSigns.map(s => s.s), true)));
  scene.add(root);
  // 樓身併掉以後鏡頭看不到單獨的牆，另外放不顯示的方塊給鏡頭防穿模用
  street.occluders.forEach(([x, y, z, sx, sy, sz]) => {
    const m = new THREE.Mesh(HIDDEN, toon('#ffffff'));
    m.name = 'zhinan-street-wall'; m.visible = false; m.position.set(flip ? -x : x, y, flip ? worldZ(z) : z); m.scale.set(sx, sy, sz); scene.add(m);
  });
}

function build() {
  addStreet(createStreet(), 'zhinan-street', false);
  addStreet(createStreet({ placed: SOUTH, arcade: S_ARCADE, depth: S_DEPTH, backdrop: false }), 'zhinan-street-south', true);
  southCollisionBoxes().forEach(c => boxC(...c));
  buildStreetscape();

  // 地面：人行道接到騎樓，萬壽路與巷口鋪柏油、畫斑馬線
  flat(X1 - X0, FRONT + 8 - 36, '#b8ae9e', (X0 + X1) / 2, 0.015, (36 + FRONT + 8) / 2);
  for (let x = X0; x <= X1; x += 3) flat(0.05, FRONT - 36, '#a49a8a', x, 0.018, (36 + FRONT) / 2);
  for (const z of [37.5, 39, 40.5]) flat(X1 - X0, 0.05, '#a49a8a', (X0 + X1) / 2, 0.018, z);
  for (const u of PLACED.filter(isWay)) {
    const z0 = u.kind === 'road' ? 32 : 36;
    flat(u.w, 72 - z0, '#5b6270', u.x, 0.028, (72 + z0) / 2);
    if (u.kind === 'road') {
      for (let x = u.x0 + 0.7; x < u.x1 - 0.3; x += 1.1) flat(0.55, 2.6, '#f4f4ee', x, 0.034, 35.2);
      for (let z = 40; z < 70; z += 4) flat(0.14, 2, '#f2d36b', u.x, 0.034, z);
    } else flat(0.12, 30, '#c2453f', u.braised ? u.x1 - 0.15 : u.x0 + 0.15, 0.034, 53);
  }
  collisionBoxes().forEach(c => boxC(...c));
  buildBraised(PLACED.find(u => u.braised), PLACED.find(u => u.no === '149'));
  addWalkArea(X0, X1, FRONT + ARCADE);

  // 人行道外側的機車，每三台空一段，不擋店門
  for (const u of PLACED) {
    if (!isShop(u) || u.closed || u.w > 7.9 || u.kind) continue;
    for (const dx of [-0.8, 0.5]) { const x = u.x0 + 1.4 + dx; if (Math.abs(x - 95) > 1.4) motorbike(x); }
  }
  const post = PLACED.find(u => u.kind === 'post');
  asPrefab(() => { for (let x = post.x0 + 0.6; x < post.x1; x += 1.8) mk(BOLLARD, toon('#8d877c'), x, 0.35, 37, { out: 0.02 }); });
  for (let x = post.x0 + 0.6; x < post.x1; x += 1.8) circC(x, 37, 0.17);
}

export default defineBuilding({
  id: 'zhinan-street',
  name: '指南路商店街',
  build,
  zones: [{ priority: 5, test: p => placeNameAt(p.x, p.z) || southNameAt(p.x, p.z) }],
  excludeGrassAt: (x, z) => z > FACE - S_DEPTH - 4 && southNameAt(x, 15) !== null,
  map: [
    { x: 24, z: 10.7, w: 7.5, d: 7, color: '#e6e3da', label: '校友中心' },
    { x: 61, z: 12.4, w: 61, d: 3.6, color: '#e2b98f' }, { x: 135, z: 12.4, w: 68, d: 3.6, color: '#e2b98f' },
  ],
});
