/**
 * 莊敬內舍（一到三舍）：側門出來往右，指南路靠學校這一側的舍房群。
 * 依 Google 街景（2025 年 4 月，指南路二段 151、161、179、191 號對面；2023 年 3 月環山三道）與空拍：
 *   西棟：貼著環山三道，米黃磁磚，一樓拱窗，朝指南路是整面山牆；
 *   長棟：平行指南路，灰磚外面一整片橘、藍、白的直條格柵，頂樓有綠色玻璃屋；
 *   東棟：米色分格牆、灰色圓柱、褐色木百葉。
 * 前面是黑色鐵欄杆、樹籬和 YouBike 站；長棟和東棟之間是木條大門。南邊靠四維道的灰樓是一舍，在 law-education-route。
 */
import * as THREE from 'three';
import { boxC, circC, obbC } from '../../../core/collision.js';
import { defineBuilding } from '../../registry.js';
import { cameraWall, nameSign } from '../../building-kit.js';
import { Batch, wall } from '../../batch.js';
import { Strips } from '../../terrain/ribbon.js';
import { tree } from '../../vegetation.js';

const FL = 3.15, N = 5, H = FL * N + 0.7;
export const W = { x0: -104.6, x1: -96.4, z0: -18.6, z1: 7.4 }, M = { x0: -131.4, x1: -107.8, z0: -5.6, z1: 6.6 }, E = { x0: -160.4, x1: -137.4, z0: -12.6, z1: 2.4 };
const FENCE = 10.7, GATE = [-136.6, -132.2];
const C = { cream: '#bcb4a2', creamD: '#a59b86', grey: '#a9a69b', greyD: '#6f6d66', pale: '#e6dcc0', pipe: '#b4b7b6', wood: '#8a5f3f', win: '#5b7078', frame: '#e6e7e2', ochre: '#b08a4a', leaf: '#4f8a42', leaf2: '#5f9d4a' };
const FIN = ['#b9743a', '#bd9455', '#a9683a', '#6b8ea8', '#c9cfcf', '#93aab8', '#c2a468', '#b77a42'];
const faces = r => ({ n: [[r.x0, r.z1], [r.x1, r.z1]], s: [[r.x1, r.z0], [r.x0, r.z0]], w: [[r.x1, r.z1], [r.x1, r.z0]], e: [[r.x0, r.z0], [r.x0, r.z1]] });
const poly = r => [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]];
const rnd = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };

/** 一扇窗：白框、深玻璃，中間一道直框 */
function pane(f, u, y, w, h) { f.box(u - w / 2 - 0.07, u + w / 2 + 0.07, y - 0.07, y + h + 0.07, 0, 0.09, C.frame, 0); f.pane(u - w / 2, u + w / 2, y, y + h, 0.1, C.win); f.pane(u - 0.03, u + 0.03, y, y + h, 0.12, C.frame); }
const body = (b, r, col, top, h = H) => { b.prism(poly(r), 0, h, col, { top, out: 0.08 }); boxC(r.x0, r.x1, r.z0, r.z1); cameraWall(poly(r), h); };

function west(b) {
  body(b, W, C.cream, '#b7b2a4'); const F = faces(W);
  // 朝馬路的長面：窗一格一格內凹，一樓是拱形開口
  for (const k of ['w', 'e']) { const f = wall(b, ...F[k]); const n = 6, d = f.len / n;
    for (let i = 0; i < n; i++) { const c = (i + 0.5) * d;
      f.box(c - 1.25, c + 1.25, 0.5, 1.9, 0, 0.04, '#4b4a45', 0); b.geo(new THREE.CircleGeometry(1.25, 14, 0, Math.PI), new THREE.Matrix4().makeRotationY(f.yaw).setPosition(f.P(c, 0.04)[0], 1.9, f.P(c, 0.04)[1]), '#4b4a45', 0); f.box(c - 1.5, c + 1.5, 0.36, 0.5, 0, 0.16, C.pale, 0.015);
      for (let j = 1; j < N; j++) { const y = j * FL; pane(f, c, y + 0.85, 2.3, 1.4); f.box(c - 1.4, c + 1.4, y + 0.6, y + 0.76, 0, 0.3, C.pale, 0.015); if ((i * 3 + j) % 4 === 0) f.box(c - 0.45, c + 0.45, y + 0.02, y + 0.54, 0.04, 0.5, '#d9dcd6', 0.012); } }
    for (let i = 0; i <= n; i++) { const u = Math.min(f.len - 0.3, Math.max(0.3, i * d)); f.box(u - 0.3, u + 0.3, 0, H, 0, 0.32, C.creamD, 0.025); const [px, pz] = f.P(u, 0.16); boxC(px - 0.16, px + 0.16, pz - 0.3, pz + 0.3); }
    f.box(0, f.len, H - 0.6, H + 0.35, 0, 0.34, C.pale, 0.03); }
  // 南北山牆：整面磁磚，只有樓梯間一道直窗，每層一條磚帶
  for (const k of ['n', 's']) { const f = wall(b, ...F[k]); for (let j = 1; j <= N; j++) f.box(0, f.len, j * FL - 0.1, j * FL + 0.06, 0, 0.06, C.creamD, 0); f.box(f.len * 0.68, f.len * 0.68 + 1.5, 0, H, 0, 0.03, '#8f8468', 0); for (let j = 0; j < N; j++) pane(f, f.len * 0.68 + 0.75, j * FL + 1, 1.2, 1.5); f.box(0, f.len, H - 0.6, H + 0.35, 0, 0.34, C.pale, 0.03); f.box(0, f.len, 0, 1.1, 0, 0.1, '#a9a18e', 0);
    for (let y = 1.4; y < H - 0.7; y += 0.45) f.box(0, f.len * 0.68, y, y + 0.03, 0, 0.012, '#aca38f', 0);   // 橫向磚紋
    if (k === 's') { f.box(1, 4.9, 0.5, 2.8, 0, 0.06, '#3a3a38', 0); f.box(0.8, 5.1, 2.8, 2.95, 0, 0.2, C.pale, 0.015); } }
}
function long(b) {
  body(b, M, C.grey, '#a9a69c'); const F = faces(M);
  for (const k of ['n', 's']) { const f = wall(b, ...F[k]), n = 8, d = f.len / n;
    for (let j = 0; j < N; j++) for (let i = 0; i < n; i++) { const c = (i + 0.5) * d; if ((i + 1) % 4 === 0 && k === 'n') { f.box(c - 1.1, c + 1.1, j * FL + 0.1, j * FL + FL - 0.1, 0, 0.03, '#b7b4a9', 0); continue; } pane(f, c, j * FL + 0.9, 1.7, 1.5); }
    for (let j = 1; j <= N; j++) f.box(0, f.len, j * FL - 0.12, j * FL + 0.06, 0, 0.1, '#8f8c82', 0);
    // 外掛的彩色格柵：每層兩道橫桿，直條疏密不一
    if (k === 'n') for (let j = 0; j < N; j++) { if (j === 0) boxC(M.x0 - 0.1, M.x1 + 0.1, M.z1, M.z1 + 0.78); const y0 = j * FL + 0.25, y1 = y0 + FL - 0.35; for (const y of [y0, y1]) f.box(-0.1, f.len + 0.1, y, y + 0.13, 0.62, 0.76, C.ochre, 0.012);
      for (let i = 0; i < 46; i++) { const r = rnd(i + j * 53); if (r < 0.46) continue; const u = 0.25 + i * (f.len - 0.5) / 45; f.box(u - 0.07, u + 0.07, y0, y1, 0.5, 0.78, FIN[Math.floor(rnd(i * 7 + j) * 8)], 0); }
      for (let u = 1.5; u < f.len; u += 3) f.box(u - 0.04, u + 0.04, y1, y1 + 0.1, 0, 0.62, C.ochre, 0); }
    // 被雨水染黑的女兒牆，頂端有點起伏
    for (let i = 0; i < 10; i++) f.box(i * f.len / 10, (i + 1) * f.len / 10, H - 0.75, H + 0.35 + rnd(i + 90) * 0.3, 0, 0.26, i % 2 ? C.greyD : '#7a776f', 0.02); }
  for (const k of ['e', 'w']) { const f = wall(b, ...F[k]); for (let j = 1; j <= N; j++) f.box(0, f.len, j * FL - 0.12, j * FL + 0.04, 0, 0.06, '#8f8c82', 0); for (let j = 0; j < N; j++) pane(f, f.len / 2, j * FL + 1, 1.3, 1.4); f.box(0, f.len, H - 0.75, H + 0.5, 0, 0.2, C.greyD, 0.02); }
  // 東端屋頂的綠色玻璃屋和伸出去的黃色柱子
  const x = M.x0 + 3.6, z = M.z1 - 3.4; b.box([x, H + 1.5, z], [1, 0], 6.4, 2.6, 5.6, '#4a9c80', 0.05); for (let i = 0; i <= 8; i++) for (const k of [-1, 1]) { b.box([x - 3.2 + i * 0.8, H + 1.5, z + k * 2.82], [1, 0], 0.07, 2.6, 0.05, '#cfe6da', 0); if (i < 8) b.box([x + k * 3.22, H + 1.5, z - 2.8 + i * 0.8], [1, 0], 0.05, 2.6, 0.07, '#cfe6da', 0); } for (const y of [0.6, 1.25, 1.9, 2.55]) b.box([x, H + y, z], [1, 0], 6.5, 0.06, 5.72, '#cfe6da', 0); for (let i = 0; i < 6; i++) b.box([x - 2.9 + i * 1.16, H + 1.9, z + 3], [1, 0], 0.16, 4.2, 0.16, C.ochre, 0.012); for (const y of [0.9, 1.9]) b.box([x, H + y, z + 2.9], [1, 0], 6.6, 0.1, 0.1, '#bfe0d2', 0);
}
function east(b) {
  body(b, E, C.pale, '#b3a48a'); const F = faces(E);
  for (const k of ['n', 's', 'e', 'w']) { const f = wall(b, ...F[k]), n = Math.round(f.len / 3.8), d = f.len / n;
    for (let i = 0; i < n; i++) { const c = (i + 0.5) * d, solid = i % 2 === 1 && (k === 'n' || k === 's');
      for (let j = 0; j < N; j++) { const y = j * FL; if (solid) { for (let q = 0; q < 4; q++) f.box(c - d / 2 + 0.55, c + d / 2 - 0.55, y + 0.12 + q * 0.75, y + 0.78 + q * 0.75, 0, 0.1, '#eee5cb', 0.01); continue; }
        pane(f, c, y + 1.05, 2, 1.5); if (j) { f.box(c - 1.25, c + 1.25, y - 0.12, y + 0.72, 0.1, 0.42, C.wood, 0.015); for (let q = 0; q < 4; q++) f.box(c - 1.25, c + 1.25, y - 0.02 + q * 0.2, y + 0.03 + q * 0.2, 0.42, 0.45, '#5f3f29', 0); } } }
    for (let i = 0; i <= n; i++) { const [px, pz] = f.P(Math.min(f.len - 0.2, Math.max(0.2, i * d)), 0.18); b.cyl(px, pz, 0, H, 0.26, 0.26, C.pipe, 8, 0.02); circC(px, pz, 0.26); }
    f.box(-0.3, f.len + 0.3, H - 0.3, H + 0.1, 0, 0.7, '#8b6a4d', 0.03); }
  b.box([(E.x0 + E.x1) / 2, H + 0.5, (E.z0 + E.z1) / 2], [1, 0], E.x1 - E.x0 - 1, 0.8, E.z1 - E.z0 - 1, '#a08466', 0.05);
}
/** 沿線的黑色鐵欄杆加前後樹籬 */
function fence(b, a, c) {
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]), t = [(c[0] - a[0]) / l, (c[1] - a[1]) / l], P = (u, d = 0) => [a[0] + t[0] * u - t[1] * d, a[1] + t[1] * u + t[0] * d];
  const m = P(l / 2); b.box([m[0], 0.12, m[1]], t, l, 0.28, 0.3, '#a9a59a', 0.02); for (const y of [0.45, 1.7]) b.box([m[0], y, m[1]], t, l, 0.06, 0.06, '#2e3034', 0);
  for (let u = 0.1; u < l; u += 0.42) { const p = P(u); b.box([p[0], 1.05, p[1]], t, 0.045, 1.7, 0.045, '#2e3034', 0); }
  for (let u = 0; u < l; u += 3.4) { const p = P(u); b.box([p[0], 1, p[1]], t, 0.12, 2, 0.12, '#2e3034', 0.012); }
  for (let u = 0.8, i = 0; u < l - 0.4; u += 1.5, i++) { for (const [d, h, r] of [[-0.75, 0.3, 0.55], [1.15, 1.05 + rnd(i) * 0.5, 0.95]]) { const p = P(u + rnd(i * 3) * 0.4, d); b.geo(LEAF, new THREE.Matrix4().makeScale(r * 1.25, r, r * 0.8).setPosition(p[0], h, p[1]), i % 2 ? C.leaf : C.leaf2, d > 0 ? 0.035 : 0.02); } }
  obbC(m[0], m[1], l / 2, 0.3, -Math.atan2(t[1], t[0]));
}
/** 橫木條牆：大門東邊那一段 */
function slats(b, a, c, h = 1.95) {
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]), t = [(c[0] - a[0]) / l, (c[1] - a[1]) / l], m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
  for (let y = 0.2, i = 0; y < h; y += 0.2, i++) b.box([m[0], y, m[1]], t, l, 0.17, 0.09, i % 3 ? '#b08a5e' : '#a37d52', 0.01);
  for (const k of [0, 0.5, 1]) b.box([a[0] + (c[0] - a[0]) * k, h / 2, a[1] + (c[1] - a[1]) * k], t, 0.14, h + 0.1, 0.16, '#2e3034', 0.015);
  obbC(m[0], m[1], l / 2, 0.25, -Math.atan2(t[1], t[0]));
}
/** 路邊的矮樹籬花台 */
function planter(b, x0, x1, z0, z1) {
  const alongX = x1 - x0 > z1 - z0, l = alongX ? x1 - x0 : z1 - z0, c = [(x0 + x1) / 2, (z0 + z1) / 2]; b.box([c[0], 0.14, c[1]], [1, 0], x1 - x0, 0.26, z1 - z0, '#8f8d82', 0.02); b.box([c[0], 0.28, c[1]], [1, 0], x1 - x0 - 0.12, 0.04, z1 - z0 - 0.12, '#6d8f45', 0);
  for (let u = 0.6, i = 0; u < l - 0.3; u += 1, i++) b.geo(LEAF, new THREE.Matrix4().makeScale(0.6, 0.42, 0.6).setPosition(alongX ? x0 + u : c[0], 0.58, alongX ? c[1] : z0 + u), i % 2 ? C.leaf : C.leaf2, 0.02); boxC(x0, x1, z0, z1);
}
const LEAF = new THREE.IcosahedronGeometry(1, 1), WHEEL = new THREE.TorusGeometry(0.31, 0.035, 5, 12);
function youbike(b, x, z, bike) {
  b.box([x, 0.45, z + 0.95], [1, 0], 0.16, 0.9, 0.2, '#e9ebe8', 0.015); b.box([x, 0.92, z + 0.95], [1, 0], 0.18, 0.12, 0.24, '#e8862e', 0);
  if (!bike) return; const o = 0.012, geo = (g, m, c) => b.geo(g, m, c, o);
  for (const d of [-0.52, 0.52]) geo(WHEEL, new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(x, 0.34, z + d), '#2c2f33');
  b.beam([x, 0.42, z - 0.45], [x, 0.72, z + 0.4], 0.09, 0.12, '#f2a32c', o); b.beam([x, 0.42, z - 0.45], [x, 0.86, z - 0.25], 0.07, 0.07, '#f2f2ee', o); b.box([x, 0.92, z - 0.26], [1, 0], 0.16, 0.08, 0.28, '#2c2f33', 0); b.box([x, 0.56, z - 0.55], [1, 0], 0.14, 0.3, 0.5, '#f2a32c', o);
  b.box([x, 0.98, z + 0.42], [1, 0], 0.5, 0.05, 0.05, '#2c2f33', 0); b.box([x, 0.82, z + 0.62], [1, 0], 0.34, 0.24, 0.3, '#d5d8d6', o);
}
function grounds() {
  const s = new Strips('莊敬內舍鋪面'), b = new Batch(), STONE = '#c9c2b4', BRICK = '#c08070';
  s.rect(M.x0 - 0.8, -106, -24.4, -6.6, 0.018, STONE); s.rect(-106, -92.6, -24.4, -20, 0.02, BRICK);          // 中庭，從環山三道的紅磚步道走進來
  for (const [x0, x1, z0, z1] of [[-130.6, -121, -17.6, -7.4], [-116.6, -107, -17.6, -8.6], [-130.6, -108, -23.8, -20.4]]) { s.rect(x0, x1, z0, z1, 0.021, '#7fa04e'); s.rect(x0 - 0.12, x1 + 0.12, z0 - 0.12, z1 + 0.12, 0.0195, '#a49d8f'); }   // 中庭的草地
  s.rect(GATE[0], GATE[1], -24.4, FENCE + 1.6, 0.02, STONE); for (let z = -23; z < FENCE; z += 1.6) s.rect(GATE[0], GATE[1], z, z + 0.05, 0.023, '#a49d8f');
  s.rect(M.x0, M.x1, M.z1, M.z1 + 1.2, 0.019, STONE);
  fence(b, [-93.6, FENCE], [GATE[1] + 0.2, FENCE]); slats(b, [GATE[0] - 0.1, FENCE], [-145.6, FENCE]); fence(b, [-145.8, FENCE], [-157.5, FENCE]); fence(b, [-157.5, FENCE], [-163.6, 6.2]); slats(b, [-163.6, 6.2], [-167.6, 3.2], 2.1); fence(b, [-167.6, 3.2], [-176, -3.4]);
  // 大門前的灰磚車道，一路鋪到路邊
  s.rect(GATE[0] - 0.8, GATE[1] + 0.8, FENCE, 17.85, 0.046, '#96938b'); for (let z = FENCE + 0.7; z < 17.8; z += 0.7) s.rect(GATE[0] - 0.8, GATE[1] + 0.8, z, z + 0.05, 0.049, '#8d897f'); for (let x = GATE[0]; x < GATE[1] + 0.8; x += 0.9) s.rect(x, x + 0.05, FENCE, 17.85, 0.049, '#8d897f');
  s.build();
  // 木條大門與告示牌
  { const x = (GATE[0] + GATE[1]) / 2, w = GATE[1] - GATE[0]; for (let i = 0; i < 9; i++) b.box([x, 0.25 + i * 0.2, FENCE], [1, 0], w, 0.15, 0.08, i % 3 ? '#b98d5c' : '#a87c4c', 0.01); for (const k of [-1, 0, 1]) b.box([x + k * w / 2, 1.05, FENCE], [1, 0], 0.16, 2.1, 0.18, '#2e3034', 0.02);
    b.box([x + 1.1, 1.3, FENCE + 0.09], [1, 0], 1.2, 0.8, 0.04, '#4aa3c7', 0.01); b.box([x + 1.1, 1.13, FENCE + 0.12], [1, 0], 1.2, 0.2, 0.02, '#e0564a', 0); b.box([x + 1.1, 1.33, FENCE + 0.12], [1, 0], 1.2, 0.2, 0.02, '#f0c94a', 0); b.box([x - 1.2, 1.3, FENCE + 0.09], [1, 0], 0.7, 0.95, 0.04, '#e4f0e2', 0.01); boxC(GATE[0], GATE[1], FENCE - 0.2, FENCE + 0.2); }
  // YouBike 站：一長排車柱，前半段停滿
  for (let i = 0; i < 22; i++) youbike(b, -99.6 - i * 1.05, 13.4, i < 7 || i === 11 || i === 12 || i === 17); boxC(-122.2, -99.1, 12.7, 14.6);
  b.box([-123.6, 1.05, 13.9], [1, 0], 0.7, 2.1, 0.3, '#3f86b8', 0.02); b.box([-123.6, 1.5, 14.07], [1, 0], 0.52, 0.7, 0.03, '#f4f4ee', 0); circC(-123.6, 13.9, 0.45);
  // 變電箱
  for (const [x, w, c] of [[-127.5, 1.9, '#8fa79a'], [-150.5, 2.2, '#8fb0ba'], [-153.3, 1.6, '#9db7bd']]) { b.box([x, 0.2, 13.6], [1, 0], w + 0.2, 0.4, 1.1, '#e2b93a', 0.02); b.box([x, 0.95, 13.6], [1, 0], w, 1.2, 0.95, c, 0.03); b.box([x, 0.95, 14.09], [1, 0], 0.05, 1.05, 0.02, '#6f857c', 0); boxC(x - w / 2, x + w / 2, 13, 14.2); }
  // 環山三道這一側：馬路和紅磚道之間斷斷續續的樹籬；東棟前的草帶
  for (const [z0, z1] of [[-19, -12.5], [-10.5, -4.5], [-2.5, 3.5]]) planter(b, -91.55, -90.95, z0, z1);
  for (const [x0, x1] of [[-143.5, -138.4], [-149.4, -145]]) planter(b, x0, x1, 15.9, 16.9);
  // 彎道旁的多角形小樓
  { const x = -170, z = -9.5, p = Array.from({ length: 8 }, (_, i) => [x + Math.cos((i + 0.5) * Math.PI / 4) * 5.2, z + Math.sin((i + 0.5) * Math.PI / 4) * 5.2]); b.prism(p, 0, 9.6, '#cfc5b0', { top: '#b3ab9a', out: 0.07 }); cameraWall(p, 9.6); circC(x, z, 5.3);
    for (let i = 0; i < 8; i++) { const f = wall(b, p[(i + 1) % 8], p[i]); for (let j = 0; j < 3; j++) { pane(f, f.len / 2, j * 3.1 + 1, 2, 1.4); f.box(0, f.len, j * 3.1 + 2.95, j * 3.1 + 3.1, 0, 0.12, '#b5aa92', 0); } } b.box([x, 10, z], [1, 0], 3.4, 0.9, 3.4, '#a59b86', 0.03); }
  // 中庭的長椅
  for (const [x, z] of [[-112, -13], [-118, -13], [-124, -18]]) { b.box([x, 0.45, z], [1, 0], 1.9, 0.09, 0.5, '#f1f1ec', 0.015); b.box([x, 0.8, z - 0.24], [1, 0], 1.9, 0.5, 0.07, '#f1f1ec', 0.015); for (const k of [-0.7, 0.7]) b.box([x + k, 0.22, z], [1, 0], 0.08, 0.44, 0.44, '#8d939a', 0); boxC(x - 0.95, x + 0.95, z - 0.3, z + 0.3); }
  b.build('莊敬內舍圍籬與 YouBike');
  for (const [x, z, k] of [[-94.3, 4], [-94.2, -4.5], [-94.3, -13], [-110.5, -10.5, 1.15], [-121, -11.5, 1.1], [-129.5, -20], [-109, -21.8], [-119, -22.2], [-134.6, -8, 0.9], [-141, -17], [-178, -9], [-176.5, -16], [-161, -18], [-172, -19, 1.1], [-142.5, 15.2, 0.95], [-147.2, 15.2, 0.95], [-155.6, 14.9, 0.95], [-161.4, 10.9, 0.95], [-93.9, -8.6, 0.85], [-93.9, 0.2, 0.85], [-107, -20.8, 0.8]]) tree(x, z, k || 1, true);
}
function build() {
  const b = new Batch(); west(b); long(b); east(b); b.build('莊敬內舍'); grounds();
  nameSign('莊敬內舍', -99, 3.0, W.z1 + 0.14, '+z', { w: 3.2, h: 0.8, color: '#4a3c26' });
}
export default defineBuilding({
  id: 'zhuangjing-inner', name: '莊敬內舍', build,
  zones: [{ priority: 66, test: p => (p.x > -170 && p.x < -93 && p.z > -24.5 && p.z < 12 ? '莊敬內舍' : null) }],
  map: [...[W, M, E].map(r => ({ x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, w: r.x1 - r.x0, d: r.z1 - r.z0, color: '#c9b78f' })), { x: -119.6, z: 0.5, w: 0.1, d: 0.1, color: '#c9b78f', label: '莊敬內舍' }],
});
