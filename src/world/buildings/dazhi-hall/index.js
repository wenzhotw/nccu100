/** 大智樓。北側留給機車場，南面朝向大仁樓之間的樹下中庭。 */
import { basic, block, canvasTex, flat, hText, plane } from '../../../render/kit.js';
import { boxC, circC } from '../../../core/collision.js';
import { defineBuilding } from '../../registry.js';
import { Batch, wall } from '../../batch.js';

import { buildParking } from './parking.js';
import { buildLevels, levelMap, levelHeightAt } from './levels.js';
import { buildGrove, groveHeightAt } from './grove.js';

const X = 154, Z = -11, W = 26, D = 7;
const X0 = X - W / 2, X1 = X + W / 2, ZF = Z - D / 2, ZB = Z + D / 2;
const GF = 3.6, FL = 3.2, TOP = GF + FL * 3;
const ivory = '#f4f3e9', stone = '#d9d6c9', rim = '#9a9f9a', frame = '#576777';
const glass = ['#75909d', '#94afbc', '#668899', '#8da3af'];
const title = basic({ map: hText('大智樓', '#fff7dc', '900 110px "Noto Serif TC","Songti TC",serif', 480, 152, 92), transparent: true });
const guide = basic({ map: canvasTex(768, 448, g => {
  const rect = (color, ...p) => { g.fillStyle = color; g.fillRect(...p); };
  rect('#f7f5ea', 0, 0, 768, 448);
  rect('#40566a', 0, 0, 768, 88);
  g.font = '900 52px "Noto Sans TC",sans-serif'; g.fillStyle = ivory; g.fillText('大智樓  1F', 24, 62);
  g.font = '700 35px "Noto Sans TC",sans-serif'; g.fillText('平面示意圖', 563, 58);
  rect('#597c8a', 44, 125, 680, 225);
  rect(ivory, 52, 133, 664, 209);
  for (let i = 0; i < 6; i++) {
    const x = 55 + i * 110, c = ['#c4ddd8', '#f0ce8c', '#d2e1e5'][i % 3];
    rect(c, x, 137, 106, 77);
    if (i !== 2 && i !== 3) rect(c, x, 261, 106, 77);
  }
  g.fillStyle = '#d74236'; g.beginPath(); g.arc(384, 294, 15, 0, 2 * Math.PI); g.fill();
  g.textAlign = 'center'; g.fillText('現在位置', 384, 408);
}) });

// 以合批平面畫窗扇、亮帶與細框，只有窗台、補強和冷氣機凸出牆面。
function pane(f, u, y, w, h, index, d = 0) {
  const lo = u - w / 2, hi = u + w / 2;
  f.pane(lo, hi, y, y + h, d + 0.015, frame);
  for (let i = 0; i < 3; i++) {
    const a = lo + w * i / 3 + 0.045, b = lo + w * (i + 1) / 3 - 0.045;
    f.pane(a, b, y + 0.08, y + h - 0.07, d + 0.033, glass[(i + index) % 4]);
    f.pane(a, b, y + h * 0.72, y + h - 0.07, d + 0.047, '#a9c1c6');
  }
  f.pane(lo, hi, y + h * 0.71, y + h * 0.71 + 0.06, d + 0.06, ivory);
}
function facade(b, f, rear) {
  for (let k = rear ? 0 : 1; k < 4; k++) {
    const y = k ? GF + (k - 1) * FL : 0;
    for (let i = 0; i < 10; i++) {
      const u = 3.4 + (i + 0.5) * 1.92;
      pane(f, u, y + 0.75, 1.73, 1.91, i + k);
      if (!rear && [2, 4, 5, 7].includes(i) && (i + k) % 3 !== 1) {
        const x = u + (i % 2 ? 0.25 : -0.25);
        f.box(x - 0.42, x + 0.42, y + 0.21, y + 0.7, 0, 0.44, ivory, 0.015);
        for (let j = 0; j < 5; j++) f.pane(x - 0.31, x + 0.1, y + 0.28 + j * 0.08, y + 0.321 + j * 0.08, 0.455, rim);
      }
    }
    f.box(3.24, 22.76, y + 2.83, y + 3.12, 0, rear ? 0.1 : 0.38, stone, 0.009);
    if (rear) continue;
    f.box(3.24, 22.76, y + 0.65, y + 0.77, 0, 0.29, ivory, 0.009);
    for (const u of [5.32, 20.68]) {
      for (const sign of [-1, 1]) {
        const [x, z] = f.P(u, 0.44), [a] = f.P(u + sign * 1.84, 0.44);
        b.beam([x, y + 0.06, z], [a, y + 3.03, z], 0.25, 0.43, '#e1e4db', 0.017);
      }
    }
  }
  if (!rear) for (let i = 0; i <= 10; i++) {
    const x = 3.4 + i * 1.92;
    f.box(x - 0.092, x + 0.092, GF, TOP, 0, 0.23, '#858e8d', 0.013);
  }
}
function porch(f) {
  // 帶帽方柱與連續雨遮，中央門框及門前石墩仍在原碰撞範圍。
  f.box(3.2, 22.8, 3.08, 3.57, 0, 1.24, ivory, 0.035);
  f.box(3.2, 22.8, 3.51, 3.66, 0, 1.29, rim, 0.012);
  for (const u of [3.51, 6.84, 10.12, 15.88, 19.16, 22.49]) {
    f.box(u - 0.23, u + 0.23, 0, 3.1, -0.19, 0.23, ivory, 0.022);
    f.box(u - 0.26, u + 0.26, 0, 0.57, -0.16, 0.26, '#bdc1b8', 0.014);
    f.box(u - 0.36, u + 0.36, 2.72, 3.09, -0.16, 0.43, ivory, 0.02);
  }
  for (const u of [5.16, 8.48, 17.52]) {
    pane(f, u, 0.78, 2.54, 1.86, 2);
    f.box(u - 1.31, u + 1.31, 0.68, 0.8, 0, 0.18, stone, 0.01);
  }
  f.box(10.4, 15.6, 0, 3.13, 0, 0.59, '#b67462', 0.035);
  f.box(10.82, 15.18, 0, 2.84, 0.56, 0.63, '#3b515e', 0.006);
  for (let i = 0; i < 4; i++) {
    const x = 10.94 + i * 1.05;
    f.pane(x, x + 0.97, 0.22, 2.72, 0.65, glass[i]);
    f.pane(x, x + 0.97, 1.05, 1.14, 0.67, '#d4dcd7');
  }
  f.pane(10.88, 15.12, 2.12, 2.2, 0.67, ivory);
  for (const u of [12.78, 13.22]) f.box(u - 0.034, u + 0.034, 0.91, 1.47, 0.66, 0.76, ivory, 0.006);
  f.box(9.85, 16.15, 2.99, 3.24, 0.5, 2.08, ivory, 0.02);
  f.box(9.85, 16.15, 3.24, 3.82, 1.83, 2.08, '#485f6d', 0.022);
  f.box(9.78, 16.22, 3.82, 3.92, 1.78, 2.13, '#ceac70', 0.009);
  plane(2.54, 0.72, title, X, 3.53, ZF - 2.1, 0, Math.PI);
  f.box(19.54, 22.12, 0.94, 2.46, 0, 0.16, frame, 0.014);
  plane(2.46, 1.42, guide, X1 - 20.83, 1.7, ZF - 0.18, 0, Math.PI);
}
function build() {
  buildParking();
  buildLevels();
  buildGrove();
  const b = new Batch();
  const front = wall(b, [X1, ZF], [X0, ZF]), rear = wall(b, [X0, ZB], [X1, ZB]);
  block(X, GF / 2, Z, W, GF, D, '#d8d7c9', 0.04);
  block(X, (TOP + GF) / 2, Z, W, TOP - GF, D, '#c5c5ba', 0.05);
  block(X, TOP + 0.29, Z - 0.13, W + 0.26, 0.58, D + 0.42, stone, 0.04);
  facade(b, front, false);
  facade(b, rear, true);
  porch(front);
  // 突出的兩端樓梯間，落地長窗由細格柵包住。
  for (const x of [X0 + 1.6, X1 - 1.6]) {
    block(x, (TOP + 0.4) / 2, ZF - 0.15, 3.2, TOP + 0.4, 0.7, '#e6e5db', 0.04);
    block(x, TOP + 1.3, ZF + 1.8, 3.2, 2.6, 3.2, stone, 0.04);
    block(x, TOP + 2.62, ZF + 1.8, 3.5, 0.2, 3.54, rim, 0.018);
    const u = X1 - x;
    front.pane(u - 0.91, u + 0.91, 0.6, TOP - 0.3, 0.53, frame);
    for (let k = 0; k < 4; k++) {
      const h = 0.85 + k * 3.13;
      front.pane(u - 0.82, u + 0.82, h, h + 2.35, 0.55, glass[k]);
      front.box(u - 1.04, u + 1.04, h - 0.18, h, 0.49, 0.76, ivory, 0.015);
    }
    for (const p of [u - 0.32, u + 0.32]) front.box(p - 0.045, p + 0.045, 0.58, TOP - 0.28, 0.55, 0.67, ivory, 0.008);
    for (let i = 0; i < 4; i++) front.pane(u - 0.93, u + 0.93, TOP + 1.11 + 0.19 * i, TOP + 1.21 + 0.19 * i, -0.17, rim);
  }
  // 東西兩側的排水管、分層挑板與側向樓名。
  for (const [side,f] of [wall(b, [X0, ZF], [X0, ZB]), wall(b, [X1, ZB], [X1, ZF])].entries()) {
    for (let k = 0; k < 4; k++) {
      const y = k ? GF + FL * (k - 1) : 0;
      if (!side && k===1) continue;
      for (const u of [1.86, 5.14]) pane(f, u, y + 0.83, 2.17, 1.79, k);
      f.box(0, D, y + 0.67, y + 0.8, 0, 0.24, ivory, 0.012);
    }
    for (const u of side ? [3.35, 3.62] : [.23, .46]) {
      const [x, z] = f.P(u, 0.09);
      b.cyl(x, z, 0.07, TOP, 0.075, 0.075, rim, 8, 0.007);
    }
    if(!side) continue;
    f.box(1.85, 5.15, 2.95, 3.78, 0.15, 0.25, '#485f6d', 0.009);
    const [x, z] = f.P(3.5, 0.27);
    plane(2.31, 0.7, title, x, 3.35, z, 0, f.yaw);
  }
  b.build('大智樓外觀');
  flat(6, 2.2, '#cfc8bb', X, 0.03, ZF - 1.4);
  [-1.5, 1.5].forEach(dx => { block(X + dx, 0.25, ZF - 2.4, 0.5, 0.5, 0.5, '#bdb3a3', 0.02); circC(X + dx, ZF - 2.4, 0.3); });
  /* 碰撞 */
  boxC(X0, X1, ZF, ZB);
  [X0 + 1.6, X1 - 1.6].forEach(x => boxC(x - 1.6, x + 1.6, ZF - 0.5, ZF));
  boxC(X - 2.6, X + 2.6, ZF - 0.6, ZF);
}

export default defineBuilding({
  id: 'dazhi-hall',
  name: '大智樓',
  build,
  heightAt(x,z,y){return levelHeightAt(x,z,y) ?? groveHeightAt(x,z);},
  zones: [{ priority: 18, test(p) {
    const {x, z, y} = p;
    if (x > 124.8 && x < 169.2 && z >= .65 && z < 10.65) return '機車停車場';
    if (x > 123 && x < 141 && z < -4 && z > -16.2) {
      if (x > 130.8 && Math.abs(z+10) <= 1.16) return levelHeightAt(x,z,y) === null ? '大智樓梯下通道' : '大智樓二樓連橋';
      if (y>.08 || x<133.8) return '大智樓側階梯';
      return '大智樓東側';
    }
    if (x >= 141 && x <= 167.5 && z > -18.7 && z < ZB+1) return '大智樓';
    if (x > 137 && x < 168 && z <= -18.7 && z > -25.9) return '大智樓樹下停車場';
    if (x > 128.48 && x < 141 && z <= -16.2 && z > -41.4) return '林蔭道';
    return null;
  }}],
  map: [
    { x: X, z: Z, w: W, d: D, color: '#e4e2dc', label: '大智樓' },
    { x: 147, z: 5.56, w: 44, d: 9.55, color: '#899e8f', label: '機車停車場' },
    { x: 155, z: -21.5, w: 24, d: 6, color: '#a1b38c', label: '樹下車場' },
    { x: 132.7, z: -29, w: 8.4, d: 23, color: '#86a36e', label: '林蔭道' },
    ...levelMap,
  ],
});
