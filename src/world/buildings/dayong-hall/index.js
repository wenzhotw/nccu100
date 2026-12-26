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
const C = { wall: '#696b6b', pier: '#7d7f7c', dark: '#505355', win: '#5c727d', winL: '#9ab0b6', frame: '#e6e6e0', red: '#7a2631', ac: '#dcdcd4' };

function build() {
  const b = new Batch(); b.prism([[X1, Z1], [X1, Z0], [X0, Z0], [X0, Z1]], 0, H, C.wall, { top: '#a9a89f', out: 0.07 });
  const No = wall(b, [X0, Z1], [X1, Z1]), So = wall(b, [X1, Z0], [X0, Z0]), E = wall(b, [X0, Z0], [X0, Z1]), W = wall(b, [X1, Z1], [X1, Z0]);
  for (const f of [No, So]) { const n = 10, p = f.len / n;
    for (let k = 0; k < 4; k++) { const y = k * FL + BASE; for (let i = 0; i < n; i++) { const a = i * p + 0.3, c = (i + 1) * p - 0.3; if (f === No && k === 0 && (i === 4 || i === 5)) continue;
      f.pane(a, c, y + 0.8, y + 2.5, 0.03, C.win); f.pane(a, c, y + 1.9, y + 2.5, 0.04, C.winL); for (const q of [0, 0.5, 1]) { const u = a + (c - a) * q; f.pane(u - 0.06, u + 0.06, y + 0.8, y + 2.5, 0.055, C.frame); } for (const h of [0.8, 1.86, 2.44]) f.pane(a, c, y + h, y + h + 0.08, 0.055, C.frame);
      if ((i * 3 + k * 5) % 7 < 3) f.box(a + 0.5, a + 1.4, y + 0.1, y + 0.7, 0.04, 0.5, C.ac, 0.012); }
      f.box(0, f.len, y + 2.72, y + 3.02, 0, 0.3, C.dark, 0.02); }
    for (let i = 0; i <= n; i++) f.box(Math.max(0, i * p - 0.2), Math.min(f.len, i * p + 0.2), 0, H, 0, 0.36, C.pier, 0.02); }
  for (const f of [E, W]) for (let k = 0; k < 4; k++) { f.pane(f.len / 2 - 0.7, f.len / 2 + 0.7, k * FL + 1.5, k * FL + 2.9, 0.03, C.win); f.pane(0, f.len, k * FL + 3.3, k * FL + 3.42, 0.02, C.dark); }
  for (const f of [No, So, E, W]) f.box(-0.1, f.len + 0.1, H - 0.1, H + 0.7, -0.1, 0.24, C.pier, 0.03);
  // 背面四座凸出的樓梯間
  for (const x of STAIR) { b.box([x, (H + 1.6) / 2, Z0 - 0.7], [1, 0], 2.8, H + 1.6, 1.6, C.pier, 0.05); for (let k = 0; k < 4; k++) b.box([x, k * FL + 2.6, Z0 - 1.52], [1, 0], 0.9, 1.5, 0.06, C.win, 0.01); }
  // 中央入口：墊高的門廊、階梯、暗紅雨遮、紅色內牆
  const m = No.len / 2; No.box(m - 3.1, m + 3.1, BASE, 3.2, 0.02, 0.1, '#3f4c53', 0.02); No.box(m - 3.1, m - 2.2, BASE, 3.2, 0.1, 0.16, C.red, 0); for (const u of [-1.2, 0, 1.2]) No.pane(m + u - 0.06, m + u + 0.06, BASE, 3.2, 0.14, C.frame);
  No.box(m - 4.2, m + 4.2, 3.3, 3.75, 0, 2.3, C.red, 0.05); No.box(m - 4, m + 4, 3.24, 3.3, 0.05, 2.2, '#4f5357', 0); for (const u of [-3.7, 3.7]) { No.box(m + u - 0.16, m + u + 0.16, 0, 3.3, 1.75, 2.07, C.pier, 0.02); const [x, z] = No.P(m + u, 1.9); circC(x, z, 0.2); }
  for (let i = 0; i < 4; i++) No.box(m - 2.8, m + 2.8, 0, BASE * (1 - i / 4), 0.7 + i * 0.38, 0.7 + (i + 1) * 0.38, i % 2 ? '#bdb9ae' : '#cbc7bc', 0.01); No.box(m - 3.4, m + 3.4, 0, BASE, 0, 0.7, '#c4c0b5', 0.02);
  b.build('大勇樓'); nameSign('大勇樓', X, 4.45, Z1 + 0.42, '+z', { w: 3, h: 0.84, color: '#f1ece0' });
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
  zones: [{ priority: 79, test: p => (p.x > X0 && p.x < X1 && p.z > Z0 - 1.6 && p.z < Z1 + 3 ? '大勇樓' : null) }],
  map: [{ x: X, z: (Z0 + Z1) / 2, w: X1 - X0, d: Z1 - Z0, color: '#9a9da0', label: '大勇樓' }],
});
