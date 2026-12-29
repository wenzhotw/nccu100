/**
 * 大勇樓：四維道西段南側、綜合院館北邊，四層樓的長條老教學樓，正面朝北（+z）對著馬路。
 * 2026-12 依 Google 街景（2023 年 3 月）改外觀：深灰色的水泥樑柱格子、大片白框窗、窗下一台台冷氣，
 * 中央入口墊高幾階，上面是暗紅色的大雨遮；門前紅白格地磚、老榕樹。空拍：背面有四座往外凸的樓梯間。
 */
import { flat } from '../../../render/kit.js';
import { boxC, circC } from '../../../core/collision.js';
import { defineBuilding } from '../../registry.js';
import { cameraWall, nameSign } from '../../building-kit.js';
import { Batch, wall } from '../../batch.js';
import { banyan } from '../../vegetation.js';

const X = 148, X0 = 132, X1 = 164, Z0 = -62.6, Z1 = -56.6, FL = 3.3, H = FL * 4 + 0.6, BASE = 0.6;
const STAIR = [X0 + 1.6, X - 7, X + 7, X1 - 1.6];
const C = {
  wall: '#797973', pier: '#a29f92', dark: '#545960', win: '#63808a', winL: '#b4ceca',
  frame: '#f5f2e8', red: '#902939', ac: '#e9e6da',
};

// 內縮的雙扇窗和上方氣窗共用白色鋁框。
function windowBay(f, a, c, y, tint) {
  const m = (a + c) / 2;
  f.pane(a - 0.06, c + 0.06, y + 0.75, y + 2.65, 0.025, '#424e56');
  f.pane(a, c, y + 0.8, y + 2.59, 0.04, C.frame);
  f.pane(a + 0.085, c - 0.085, y + 0.88, y + 1.94, 0.055, tint);
  f.pane(a + 0.085, c - 0.085, y + 2.02, y + 2.51, 0.055, C.winL);
  f.pane(m - 0.05, m + 0.05, y + 0.86, y + 2.54, 0.075, C.frame);
  f.box(a - 0.03, c + 0.03, y + 0.72, y + 0.81, 0, 0.16, '#d9d7cc', 0);
}

function airConditioner(f, u, y) {
  f.box(u - 0.52, u + 0.52, y + 0.1, y + 0.67, 0.04, 0.53, C.ac, 0.016);
  f.pane(u - 0.44, u - 0.13, y + 0.18, y + 0.59, 0.545, '#c4c5b9');
  f.pane(u - 0.39, u - 0.2, y + 0.49, y + 0.54, 0.56, '#718e9d');
  for (let j = 0; j < 4; j++) f.pane(u - 0.05, u + 0.44, y + 0.2 + j * 0.105, y + 0.245 + j * 0.105, 0.545, '#788180');
}

function build() {
  const b = new Batch();
  b.prism([[X1, Z1], [X1, Z0], [X0, Z0], [X0, Z1]], 0, H, C.wall, { top: '#a9a89f', out: 0.07 });
  const No = wall(b, [X0, Z1], [X1, Z1]), So = wall(b, [X1, Z0], [X0, Z0]), E = wall(b, [X0, Z0], [X0, Z1]), W = wall(b, [X1, Z1], [X1, Z0]);
  for (const f of [No, So, E, W]) {
    const n = f === No || f === So ? 10 : 2, p = f.len / n;
    for (let k = 0; k < 4; k++) {
      const y = k * FL + BASE;
      for (let i = 0; i < n; i++) {
        if (f === No && k === 0 && (i === 4 || i === 5)) continue;
        const u = (i + 0.5) * p;
        if (f === So && STAIR.some(x => Math.abs(x - (X1 - u)) < 1.4)) continue;
        windowBay(f, i * p + 0.26, (i + 1) * p - 0.26, y, (i + k * 2) % 4 ? C.win : '#526e7c');
        if (n === 10 && (i * 3 + k * 5) % 7 < 3) airConditioner(f, u + (i % 2 ? 0.43 : -0.43), y);
      }
      f.box(0, f.len, y + 2.72, y + 3.05, 0, 0.29, C.dark, 0.018);
      f.pane(0, f.len, y + 2.99, y + 3.05, 0.3, '#999b95');
    }
    for (let i = 0; i <= n; i++) {
      const a = Math.max(0, i * p - 0.19), c = Math.min(f.len, i * p + 0.19);
      f.box(a, c, f === No && i === 5 ? 3.75 : 0, H, 0, 0.36, C.pier, 0.02);
    }
    f.box(-0.1, f.len + 0.1, H - 0.1, H + 0.7, -0.1, 0.24, C.pier, 0.03);
    f.box(-0.18, f.len + 0.18, H + 0.65, H + 0.76, 0.06, 0.33, '#d7d3c3', 0.012);
  }
  // 背面四座凸出的樓梯間
  for (const x of STAIR) { b.box([x, (H + 1.6) / 2, Z0 - 0.7], [1, 0], 2.8, H + 1.6, 1.6, C.pier, 0.05); for (let k = 0; k < 4; k++) b.box([x, k * FL + 2.6, Z0 - 1.52], [1, 0], 0.9, 1.5, 0.06, C.win, 0.01); }
  // 門廊保留兩側柱腳和四階踏面，字牌固定在雨遮前方。
  const m = No.len / 2;
  No.box(m - 3.1, m + 3.1, BASE, 3.24, 0.02, 0.11, '#2f424d', 0.02);
  for (const u of [-2.67, 2.67]) No.box(m + u - 0.43, m + u + 0.43, BASE, 3.24, 0.11, 0.18, '#813844', 0);
  for (let i = 0; i < 4; i++) {
    const u = m - 2.2 + i * 1.1;
    No.pane(u + 0.04, u + 1.06, BASE + 0.08, 2.68, 0.13, i % 2 ? '#496473' : '#3e5664');
    No.pane(u + 0.04, u + 1.06, 2.77, 3.18, 0.13, '#819ca1');
    No.pane(u - 0.025, u + 0.025, BASE, 3.18, 0.14, '#bec6c1');
  }
  No.pane(m - 2.22, m + 2.22, 1.53, 1.59, 0.16, '#b2bcba');
  for (const u of [-0.13, 0.13]) No.box(m + u - 0.025, m + u + 0.025, 1.35, 1.98, 0.16, 0.24, '#f3dca8', 0);
  No.box(m - 4.2, m + 4.2, 3.3, 3.75, 0, 2.3, C.red, 0.05);
  No.box(m - 4, m + 4, 3.24, 3.3, 0.05, 2.2, '#4f5357', 0);
  No.box(m - 4.23, m + 4.23, 3.73, 3.82, 0.02, 2.34, '#61303b', 0.015);
  No.box(m - 4.18, m + 4.18, 3.31, 3.36, 2.28, 2.325, '#e8c79a', 0);
  No.box(m - 1.99, m + 1.99, 3.42, 4.33, 2.23, 2.36, '#7a2234', 0.022);
  for (const u of [-3.7, 3.7]) {
    No.box(m + u - 0.16, m + u + 0.16, 0, 3.3, 1.75, 2.07, C.pier, 0.02);
    No.box(m + u - 0.21, m + u + 0.21, 3.03, 3.24, 1.7, 2.12, C.dark, 0.014);
    const [x, z] = No.P(m + u, 1.9); circC(x, z, 0.2);
  }
  for (let i = 0; i < 4; i++) No.box(m - 2.8, m + 2.8, 0, BASE * (1 - i / 4), 0.7 + i * 0.38, 0.7 + (i + 1) * 0.38, i % 2 ? '#bdb9ae' : '#cbc7bc', 0.01); No.box(m - 3.4, m + 3.4, 0, BASE, 0, 0.7, '#c4c0b5', 0.02);
  b.build('大勇樓'); nameSign('大勇樓', X, 3.88, Z1 + 2.39, '+z', { w: 3.16, h: 0.99, color: '#fff0cd' });
  // 門前紅白格地磚（街景），鋪到馬路邊
  flat(7, 5, '#e6dccb', X, 0.021, -52.2); for (let i = 0; i <= 5; i++) flat(0.14, 5, '#c98f80', X - 3.5 + i * 1.4, 0.026, -52.2); for (let i = 0; i <= 3; i++) flat(7, 0.14, '#c98f80', X, 0.0262, -54.6 + i * 1.5);
  banyan(155.6, -54.4, 0.72);
  cameraWall([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], H);
  boxC(X0, X1, Z0, Z1); for (const x of STAIR) boxC(x - 1.4, x + 1.4, Z0 - 1.5, Z0);
}

export default defineBuilding({
  id: 'dayong-hall',
  name: '大勇樓',
  build,
  heightAt(x, z) { if (Math.abs(x - X) > 2.8 || z < Z1 || z > Z1 + 2.25) return null; const d = z - Z1; return d < 0.7 ? BASE : BASE * (1 - Math.floor((d - 0.7) / 0.38) / 4); },
  zones: [{ priority: 79, test: ({ x, z }) => {
    // 正門的紅白地磚延伸至車道邊，兩側留給人行道和停車格。
    const front = Math.abs(x - X) <= 3.5 ? -49.9 : Z1 + 3;
    return x > X0 && x < X1 && z > Z0 - 1.6 && z < front ? '大勇樓' : null;
  } }],
  map: [{ x: X, z: (Z0 + Z1) / 2, w: X1 - X0, d: Z1 - Z0, color: '#9a9da0', label: '大勇樓' }],
});
