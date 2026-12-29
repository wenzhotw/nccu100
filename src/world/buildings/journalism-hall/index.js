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
const C = {
  wall: '#e8e2d6', wallD: '#cdc4b6', frame: '#fff9e9', green: '#439987',
  greenL: '#6abda7', eave: '#af604b', win: '#56747f', winL: '#a7c6c8',
};

// 每扇窗的棚布向外放坡，底面在仰視時能看見。
function shade(b, f, a, c, y) {
  const P = (u, h, d) => { const [x, z] = f.P(u, d); return [x, h, z]; };
  b.quad(P(a, y - 0.35, 0.94), P(c, y - 0.35, 0.94), P(c, y, 0.05), P(a, y, 0.05), C.green);
  b.quad(P(c, y - 0.39, 0.94), P(a, y - 0.39, 0.94), P(a, y - 0.04, 0.05), P(c, y - 0.04, 0.05), '#326f64');
  f.box(a, c, y - 0.49, y - 0.34, 0.9, 0.98, C.greenL, 0.012);
}

function build() {
  const b = new Batch(), rect = [[X1, Z1], [X1, Z0], [X0, Z0], [X0, Z1]];
  b.prism(rect, 0, H, C.wall, { top: '#d9d5ca', out: 0.06 });
  b.prism(rect.map(([x, z]) => [x + (x > X ? 0.5 : -0.5), z + (z === Z0 ? -0.5 : 0.5)]),
    H, H + 0.4, C.eave, { top: '#e4e1d8', out: 0.04 });
  const So = wall(b, [X1, Z0], [X0, Z0]), No = wall(b, [X0, Z1], [X1, Z1]), E = wall(b, [X0, Z0], [X0, Z1]), W = wall(b, [X1, Z1], [X1, Z0]);
  for (const f of [So, No, E, W]) {
    const n = Math.max(2, Math.round(f.len / 2.5)), p = f.len / n;
    f.box(0, f.len, 0, 0.65, 0, 0.1, '#a36755', 0.015);
    f.box(-0.5, f.len + 0.5, H + 0.27, H + 0.41, 0.47, 0.55, C.frame, 0.012);
    f.box(0, f.len, FL - 0.09, FL + 0.06, 0, 0.16, C.wallD, 0.012);
    for (let i = 0; i <= n; i++) {
      const u = i * p;
      f.box(Math.max(0, u - 0.1), Math.min(f.len, u + 0.1), f === So && i === n / 2 ? 3.3 : 0.65, H, 0, 0.26, C.frame, 0.014);
    }
    for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) {
      if (f === So && k === 0 && Math.abs(i + 0.5 - n / 2) < 1.1) continue;
      const a = i * p + 0.16, c = (i + 1) * p - 0.16, y = k * FL + 0.93;
      f.pane(a - 0.06, c + 0.06, y - 0.05, y + 2.15, 0.035, C.frame);
      f.pane(a, c, y, y + 2.08, 0.05, (i + k) % 3 ? C.win : '#617f8a');
      f.pane(a, c, y + 1.49, y + 2.08, 0.063, C.winL);
      for (let q = 1; q < 4; q++) {
        const u = a + (c - a) * q / 4;
        f.pane(u - 0.032, u + 0.032, y, y + 2.08, 0.08, C.frame);
      }
      f.pane(a, c, y + 1.43, y + 1.51, 0.09, C.frame);
      f.box(a - 0.06, c + 0.06, y - 0.11, y, 0, 0.19, C.frame, 0.01);
      shade(b, f, a - 0.14, c + 0.14, y + 2.4);
      if (f === So && (i === 0 || i === 2 || i === 5 || i === 7)) {
        const u = (a + c) / 2;
        f.box(u - 0.47, u + 0.47, y - 0.73, y - 0.17, 0.06, 0.56, '#eae5d9', 0.017);
        f.pane(u - 0.4, u - 0.27, y - 0.65, y - 0.23, 0.57, '#adb1a8');
        for (let j = 0; j < 4; j++) f.pane(u - 0.18, u + 0.38, y - 0.63 + j * 0.1, y - 0.59 + j * 0.1, 0.57, '#657178');
      }
    }
  }
  // 白柱夾著玻璃門，館名向外移到門廊前緣。
  const m = So.len / 2;
  So.box(m - 2.36, m + 2.36, 0, 3.02, 0.02, 0.14, '#354453', 0.025);
  for (let i = 0; i < 4; i++) {
    const u = m - 2.27 + 1.14 * i;
    So.pane(u, u + 1.09, 0.23, 2.94, 0.16, i % 2 ? '#466779' : '#395467');
    So.pane(u, u + 1.09, 2.39, 2.94, 0.17, '#7996a3');
  }
  So.pane(m - 2.31, m + 2.31, 1.08, 1.14, 0.18, '#c0c9c4');
  for (const u of [-0.14, 0.14]) So.box(m + u - 0.026, m + u + 0.026, 0.9, 1.52, 0.17, 0.24, C.frame, 0);
  So.box(m - 3, m + 3, 3.02, 3.34, 0, 2.1, '#d39e8b', 0.04);
  So.box(m - 2.96, m + 2.96, 2.94, 3.04, 0, 2.07, C.frame, 0);
  So.box(m - 2.54, m + 2.54, 3.33, 4.36, 1.96, 2.1, '#deb3a6', 0.028);
  for (const u of [-2.6, 2.6]) {
    So.box(m + u - 0.17, m + u + 0.17, 0, 3.02, 1.6, 1.94, C.frame, 0.02);
    So.box(m + u - 0.21, m + u + 0.21, 2.79, 2.95, 1.56, 1.98, C.wallD, 0.012);
    const [x, z] = So.P(m + u, 1.77); circC(x, z, 0.22);
  }
  So.box(m - 2.4, m + 2.4, 0, 0.14, 0, 1.4, '#cfc8bb', 0.02);
  // 牆邊灌木
  for (const u of [2.2, 5.4, 14.8, 18]) { const [x, z] = So.P(u, 0.62); for (const e of [-0.8, 0, 0.8]) b.cyl(x + e, z, 0, 0.75, 0.5, 0.34, e ? '#5f9a48' : '#73ad56', 7, 0.03); boxC(x - 1.3, x + 1.3, z - 0.4, z + 0.4); }
  b.build('新聞館'); nameSign('新聞館', X, 3.85, Z0 - 2.13, '-z', { w: 4.32, h: 1.05, color: '#393544', font: '"Noto Sans TC","PingFang TC",sans-serif' });
  flat(5, 2.4, '#d8cdb9', X, 0.021, Z0 - 1.2);
  boxC(X0, X1, Z0, Z1); cameraWall([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], H);
}

export default defineBuilding({
  id: 'journalism-hall',
  name: '新聞館',
  build,
  zones: [{ priority: 77, test: ({ x, z }) => {
    // 門口鋪面寬 5 公尺，路緣稍斜，地名留在四維道西段的車道外。
    const dx = Math.abs(x - X), front = dx <= 2.5 ? -44.3 : Z0 - 2;
    return dx < 10.5 && z < Z1 + 0.5 && z > front ? '新聞館' : null;
  } }],
  map: [{ x: X, z: (Z0 + Z1) / 2, w: X1 - X0, d: Z1 - Z0, color: '#ecebe6', label: '新聞館' }],
});
