/**
 * 新聞館：四維道西段北側、集英樓南邊。
 * 2026-12 依空拍與 Google 街景（2025 年 11 月）改位置與外觀：原本誤放在馬路南側。
 * 街景：二層樓的白色老建築，每層一長排窗、窗上是綠色遮陽棚，屋簷是磚紅色；門前草地、灌木和老樹，再過去是紅磚人行道。
 */
import { flat } from '../../../render/kit.js';
import { boxC, circC } from '../../../core/collision.js';
import { defineBuilding } from '../../registry.js';
import { cameraWall, nameSign } from '../../building-kit.js';
import { Batch, wall } from '../../batch.js';

const X = 113.5, X0 = 103.5, X1 = 123.5, Z0 = -40.6, Z1 = -33.8, FL = 3.5, H = FL * 2 + 0.5;
const C = { wall: '#efece2', wallD: '#ddd8ca', green: '#3f8a66', greenL: '#5aa57f', eave: '#a9563f', win: '#6f8f98', winL: '#a5c0c4', frame: '#f7f5ee' };

function build() {
  const b = new Batch(), rect = [[X1, Z1], [X1, Z0], [X0, Z0], [X0, Z1]];
  b.prism(rect, 0, H, C.wall, { top: '#d9d5ca', out: 0.06 }); b.prism([[X1 + 0.5, Z1 + 0.5], [X1 + 0.5, Z0 - 0.5], [X0 - 0.5, Z0 - 0.5], [X0 - 0.5, Z1 + 0.5]], H, H + 0.4, C.eave, { top: '#e4e1d8', out: 0.04 });
  const So = wall(b, [X1, Z0], [X0, Z0]), No = wall(b, [X0, Z1], [X1, Z1]), E = wall(b, [X0, Z0], [X0, Z1]), W = wall(b, [X1, Z1], [X1, Z0]);
  for (const f of [So, No, E, W]) {
    f.box(0, f.len, 0, 0.7, 0, 0.1, '#8f5a48', 0.015);                                    // 磚紅色牆腳
    const n = Math.max(2, Math.round(f.len / 2.5)), p = f.len / n;
    for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const a = i * p + 0.24, c = (i + 1) * p - 0.24, y = k * FL + 1.05; if (f === So && k === 0 && Math.abs(i + 0.5 - n / 2) < 1.1) continue;
      f.pane(a, c, y, y + 1.6, 0.03, C.win); f.pane(a, c, y + 1.15, y + 1.6, 0.04, C.winL); for (let q = 1; q < 4; q++) f.pane(a + (c - a) * q / 4 - 0.04, a + (c - a) * q / 4 + 0.04, y, y + 1.6, 0.055, C.frame); f.pane(a, c, y + 1.1, y + 1.17, 0.055, C.frame); f.box(a - 0.06, c + 0.06, y - 0.14, y, 0, 0.12, C.wallD, 0.01); }
    // 綠色遮陽棚：每層一長條，往外斜
    for (let k = 0; k < 2; k++) { const y = k * FL + 2.98, P = (u, h, d) => { const [x, z] = f.P(u, d); return [x, h, z]; }; b.quad(P(0.1, y - 0.42, 0.95), P(f.len - 0.1, y - 0.42, 0.95), P(f.len - 0.1, y, 0.02), P(0.1, y, 0.02), C.green); b.quad(P(f.len - 0.1, y - 0.44, 0.95), P(0.1, y - 0.44, 0.95), P(0.1, y - 0.02, 0.02), P(f.len - 0.1, y - 0.02, 0.02), '#2f6a4e'); f.box(0.1, f.len - 0.1, y - 0.56, y - 0.4, 0.9, 0.98, C.greenL, 0.012); }
  }
  // 正面（朝南、面向馬路）入口：雨遮、白柱、玻璃門、兩階
  const m = So.len / 2; So.box(m - 2.1, m + 2.1, 0, 2.6, 0.02, 0.12, '#46585f', 0.02); for (const u of [-1.05, 0, 1.05]) So.pane(m + u - 0.05, m + u + 0.05, 0, 2.6, 0.15, C.frame);
  So.box(m - 3, m + 3, 3.02, 3.34, 0, 2.1, C.wall, 0.04); for (const u of [-2.6, 2.6]) { So.box(m + u - 0.17, m + u + 0.17, 0, 3.02, 1.6, 1.94, C.frame, 0.02); const [x, z] = So.P(m + u, 1.77); circC(x, z, 0.22); }
  So.box(m - 2.4, m + 2.4, 0, 0.14, 0, 1.4, '#cfc8bb', 0.02);
  // 牆邊灌木
  for (const u of [2.2, 5.4, 14.8, 18]) { const [x, z] = So.P(u, 0.62); for (const e of [-0.8, 0, 0.8]) b.cyl(x + e, z, 0, 0.75, 0.5, 0.34, e ? '#5f9a48' : '#73ad56', 7, 0.03); boxC(x - 1.3, x + 1.3, z - 0.4, z + 0.4); }
  b.build('新聞館'); nameSign('新聞館', X, 3.92, Z0 - 0.5, '-z', { w: 3, h: 0.86, color: '#4a3226' });
  flat(5, 2.4, '#d8cdb9', X, 0.021, Z0 - 1.2);
  boxC(X0, X1, Z0, Z1); cameraWall([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], H);
}

export default defineBuilding({
  id: 'journalism-hall',
  name: '新聞館',
  build,
  zones: [{ priority: 77, test: p => (Math.abs(p.x - X) < 10.5 && p.z < Z1 + 0.5 && p.z > Z0 - 2 ? '新聞館' : null) }],
  map: [{ x: X, z: (Z0 + Z1) / 2, w: X1 - X0, d: Z1 - Z0, color: '#ecebe6', label: '新聞館' }],
});
