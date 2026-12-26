/**
 * 指南路學校這一側的街道家具：側門柵門與花傘、公車站牌、紅線，
 * 以及正門往東（研究大樓、學思樓前）的行道樹、樹叢、公共自行車、電箱與路燈。
 */
import * as THREE from 'three';
import { basic, block, canvasTex, mk, plane, toon } from '../../../render/kit.js';
import { boxC, circC } from '../../../core/collision.js';
import { asPrefab } from '../../prefabs/index.js';
import { tree } from '../../vegetation.js';

const POLE = new THREE.CylinderGeometry(0.05, 0.05, 1, 6), WHEEL = new THREE.TorusGeometry(0.27, 0.035, 5, 14);
const BUSH = new THREE.IcosahedronGeometry(1, 1), CANOPY = new THREE.ConeGeometry(1.15, 0.5, 8), BOL = new THREE.CylinderGeometry(0.1, 0.12, 0.9, 8);
const GREENS = ['#4f8f3e', '#5f9d4a', '#467f38'];

function bushes(x0, x1) {
  asPrefab(() => {
    for (let x = x0 + 0.5, i = 0; x < x1 - 0.2; x += 0.95, i++) mk(BUSH, toon(GREENS[i % 3]), x, 0.36, 17.15, { out: 0.05 }).scale.set(0.68, 0.42 + (i % 3) * 0.05, 0.52);
  });
  boxC(x0, x1, 16.75, 17.6);
}
function bicycle(x, c) {
  asPrefab(() => {
    for (const dz of [-0.48, 0.48]) mk(WHEEL, toon('#33363c'), x, 0.3, 16.6 + dz, { cast: false }).rotation.y = Math.PI / 2;
    block(x, 0.52, 16.6, 0.09, 0.12, 0.8, c, 0.012).rotation.x = 0.18; block(x, 0.74, 16.28, 0.07, 0.44, 0.07, c); block(x, 0.98, 16.24, 0.16, 0.07, 0.28, '#33363c');
    block(x, 0.8, 16.98, 0.07, 0.6, 0.07, c); block(x, 1.08, 16.98, 0.5, 0.05, 0.05, '#33363c'); block(x, 0.92, 17.18, 0.34, 0.24, 0.26, '#8d9399', 0.01);
    block(x + 0.24, 0.42, 17.35, 0.16, 0.84, 0.2, '#c9ced2', 0.012);
  });
}

export function buildStreetscape() {
  // 路緣紅線：店家門前與研究大樓前
  for (const [a, b] of [[19, 92], [100, 171], [-85, -27], [-152.3, -91]]) block((a + b) / 2, 0.1, 18.05, b - a, 0.17, 0.33, '#c4504a');

  /* ---------- 側門：石柱、打開的黑色鐵門、花傘 ---------- */
  for (const x of [92.75, 99.9]) {
    block(x, 0.95, 12.95, 0.75, 1.9, 0.75, '#a08a6c', 0.025); block(x, 1.97, 12.95, 0.92, 0.16, 0.92, '#c9b896', 0.02); boxC(x - 0.4, x + 0.4, 12.55, 13.35);
  }
  asPrefab(() => {      // 往校內折進去的門扇
    for (let i = 0; i <= 8; i++) block(99.75, 0.85, 12.4 - i * 0.24, 0.05, 1.6, 0.05, '#2f3138');
    for (const y of [0.15, 0.85, 1.6]) block(99.75, y, 11.45, 0.06, 0.06, 2.1, '#2f3138');
  });
  // 只擋沿柱向校內折起的門扇，保留側門開口。
  boxC(99.72, 99.78, 10.4, 12.5);
  for (const x of [95, 97.6]) { mk(BOL, toon('#f2c12e'), x, 0.45, 13.2, { out: 0.02 }); circC(x, 13.2, 0.13); }
  [[99.1, 8.6, '#e4574c'], [99.1, 6, '#5b8ed6']].forEach(([x, z, c]) => {
    mk(POLE, toon('#e8e6de'), x, 1.15, z).scale.y = 2.3; mk(CANOPY, toon(c), x, 2.4, z, { out: 0.03 }); circC(x, z, 0.12);
    block(x, 0.72, z, 0.9, 0.07, 0.6, '#f3efe4', 0.012);
  });

  /* ---------- 側門口的公車站牌（萊爾富前面） ---------- */
  const board = canvasTex(128, 192, (g, w, h) => {
    g.fillStyle = '#f4f5f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f6fbe'; g.fillRect(0, 0, w, 62);
    g.fillStyle = '#ffffff'; g.font = '900 40px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; g.fillText('政大', w / 2, 46);
    g.fillStyle = '#4a5560'; for (let i = 0; i < 6; i++) g.fillRect(16, 80 + i * 18, 60 + (i * 23) % 36, 7);
  });
  const face = basic({ map: board });
  for (const x of [102.6, 104.4, 107.4, 111]) {
    mk(POLE, toon('#8f979c'), x, 1.35, 17.3, { out: 0.012 }).scale.y = 2.7;
    block(x, 2.25, 17.3, 0.62, 0.92, 0.08, '#2f6fbe', 0.015); plane(0.56, 0.84, face, x, 2.25, 17.35); plane(0.56, 0.84, face, x, 2.25, 17.25, 0, Math.PI);
    circC(x, 17.3, 0.12);
  }

  /* ---------- 正門往東：行道樹、樹叢、公共自行車 ---------- */
  [-52, -62.5, -72.5, -99, -107, -117, -127, -137].forEach((x, i) => tree(x, 16.9, 0.95 + (i % 3) * 0.06));
  [[-51, -44], [-58.5, -53.5], [-106, -98.5], [-116, -108.5], [-126, -118.5], [-136, -128.5]].forEach(([a, b]) => bushes(a, b));
  for (let i = 0; i < 9; i++) { bicycle(-71.2 + i * 0.95, i % 4 === 2 ? '#ef7a3a' : '#f4c13a'); }
  boxC(-71.6, -63.2, 16.1, 17.6);
  for (let i = 0; i < 5; i++) bicycle(-78.4 + i * 0.95, i % 3 === 1 ? '#ef7a3a' : '#f4c13a');
  boxC(-78.8, -74.2, 16.1, 17.6);
  [-60.4, -59.4].forEach(x => block(x, 0.75, 17, 0.9, 1.5, 0.7, '#8fa3ad', 0.02)); boxC(-60.9, -58.9, 16.6, 17.4);
  asPrefab(() => { for (const x of [-57, -79, -102, -122]) { block(x, 2.6, 15.9, 0.14, 5.2, 0.14, '#7e868c', 0.012); block(x, 5.35, 15.9, 0.42, 0.4, 0.42, '#5a6268', 0.02); block(x, 5.3, 15.9, 0.3, 0.24, 0.44, '#fff2cc'); } });
  [-57, -79, -102, -122].forEach(x => circC(x, 15.9, 0.15));
}
