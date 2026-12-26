/**
 * 逸仙樓：商學院東側、側門那條路旁邊，七層樓。
 * 依 Google 街景（2025 年 11 月，從側門那條路往北看）：褐色磚面、每層一道米色水平帶、長條窗，南側山牆是整面磚牆。
 */
import { boxC } from '../../../core/collision.js';
import { defineBuilding } from '../../registry.js';
import { cameraWall, nameSign } from '../../building-kit.js';
import { Batch, wall } from '../../batch.js';

const X0 = -82.6, X1 = -72.8, Z0 = -36.8, Z1 = -19.6, FL = 3.2, N = 7, H = FL * N + 0.6;
const C = { brick: '#96705d', brickD: '#825f4e', cream: '#e6dcc6', win: '#51636d', winL: '#87a0a8' };

function build() {
  const b = new Batch(); b.prism([[X1, Z1], [X1, Z0], [X0, Z0], [X0, Z1]], 0, H, C.brick, { top: '#b9b1a3', out: 0.08 });
  b.box([(X0 + X1) / 2, H + 1.3, -24], [1, 0], 4.4, 2.6, 4, C.brickD, 0.05); b.box([(X0 + X1) / 2 + 1, H + 0.8, -32], [1, 0], 2.2, 1.6, 2.2, '#c9ced2', 0.04);
  const E = wall(b, [X0, Z0], [X0, Z1]), W = wall(b, [X1, Z1], [X1, Z0]), No = wall(b, [X0, Z1], [X1, Z1]);
  // 東、西兩面：長條窗加米色窗台帶，兩端留磚柱
  for (const f of [E, W]) { for (let k = 0; k < N; k++) { const y = k * FL; f.pane(1.9, f.len - 1.9, y + 1.1, y + 2.6, 0.03, C.win); f.pane(1.9, f.len - 1.9, y + 2.2, y + 2.6, 0.045, C.winL); f.box(1.7, f.len - 1.7, y + 0.62, y + 1.08, 0, 0.42, C.cream, 0.025); f.box(1.7, f.len - 1.7, y + 2.62, y + 2.86, 0, 0.3, C.cream, 0.015); for (let u = 3.6; u < f.len - 2; u += 1.75) f.pane(u - 0.06, u + 0.06, y + 1.1, y + 2.6, 0.06, C.cream); }
    for (const u of [0.85, f.len - 0.85]) f.box(u - 0.85, u + 0.85, 0, H, 0, 0.16, C.brickD, 0.02); f.box(0, f.len, H - 0.5, H + 0.5, 0, 0.2, C.cream, 0.03); }
  for (let k = 1; k < N; k++) { No.box(0.6, No.len - 0.6, k * FL + 0.62, k * FL + 1.08, 0, 0.3, C.cream, 0.02); No.pane(1.4, No.len - 1.4, k * FL + 1.1, k * FL + 2.6, 0.03, C.win); for (let u = 3; u < No.len - 1.5; u += 1.7) No.pane(u - 0.06, u + 0.06, k * FL + 1.1, k * FL + 2.6, 0.05, C.cream); }
  // 南側山牆：整面磚牆，只有樓梯間一排小窗
  { const f = wall(b, [X1, Z0], [X0, Z0]); for (let k = 0; k < N; k++) { f.pane(f.len / 2 - 0.55, f.len / 2 + 0.55, k * FL + 1.3, k * FL + 2.4, 0.03, C.win); f.box(0, f.len, k * FL + 2.86, k * FL + 3, 0, 0.06, C.brickD, 0); } f.box(0, f.len, H - 0.5, H + 0.5, 0, 0.2, C.cream, 0.03); }
  // 北側入口：朝八德道，雨遮與玻璃門
  No.box(2.4, 7.4, 0, 2.9, 0.02, 0.1, '#43535c', 0.02); for (const u of [3.65, 4.9, 6.15]) No.pane(u - 0.05, u + 0.05, 0, 2.9, 0.13, '#c9ced2'); No.box(1.6, 8.2, 3, 3.3, 0, 0.9, C.cream, 0.04);
  // 冷氣室外機
  for (let k = 1; k < N; k += 2) for (const u of [4.4, 9.8, 13]) E.box(u, u + 0.9, k * FL + 0.1, k * FL + 0.62, 0.02, 0.5, '#d9dcd6', 0.012);
  b.build('逸仙樓'); nameSign('逸仙樓', (X0 + X1) / 2, 4.15, Z1 + 0.36, '+z', { w: 3, h: 0.86, color: '#4a3226' });
  boxC(X0, X1, Z0, Z1); cameraWall([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], H);
}
export default defineBuilding({
  id: 'yixian-hall', name: '逸仙樓', build,
  zones: [{ priority: 68, test: p => (p.x > X0 - 1 && p.x < X1 + 1 && p.z > Z0 - 2 && p.z < Z1 + 1.5 ? '逸仙樓' : null) }],
  map: [{ x: (X0 + X1) / 2, z: (Z0 + Z1) / 2, w: X1 - X0, d: Z1 - Z0, color: '#c39a80', label: '逸仙樓' }],
});
