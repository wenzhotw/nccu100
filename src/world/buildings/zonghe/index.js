/**
 * 綜合院館：校內最大的一棟，南北兩座粉色磁磚高樓，中間是弧形綠玻璃帷幕，東側貼著田徑場跑道。
 * 依 Google 街景（2025 年 11 月，操場側）與 2024 空拍重做：
 * - 南棟：面向操場的寬牆整面方窗，最頂一排是成對的小窗；朝北那面是沒有窗的牆
 * - 北棟：面向廣場的一側往內凹，由幾個折面組成，整排水平長窗；屋頂外緣拉一道框
 * - 中間：弧形玻璃帷幕（左淺綠、右深色），頂上是扇形遮陽板；旁邊直排「綜合院館」
 * - 前面：低矮的騎樓平台，粗斜柱、玻璃金字塔天窗；再往前是淺色石板廣場
 */
import * as THREE from 'three';
import { scene } from '../../../core/engine.js';
import { basic, canvasTex } from '../../../render/kit.js';
import { boxC, circC, obbC } from '../../../core/collision.js';
import { defineBuilding } from '../../registry.js';
import { cameraWall } from '../../building-kit.js';
import { Batch, wall } from '../../batch.js';
import { Strips } from '../../terrain/ribbon.js';
import { tree } from '../../vegetation.js';

/** 南棟、連接棟、北棟的平面（x 往西、z 往北） */
const S = { x0: 109, x1: 125.5, z0: -119.5, z1: -96.5, h: 48 };
const LINK = { x0: 125, x1: 139, z0: -97, z1: -87.5, h: 30 };
const NORTH = [[141, -67], [141, -88], [128.5, -88], [127.6, -82.6], [124.6, -78], [119.6, -74.8], [112.5, -73], [112.5, -67]], NH = 42;
const C = { wall: '#d5aca8', wallD: '#c59b97', line: '#a97f78', band: '#e8cdc7', win: '#4f5b66', winL: '#7d929c', frame: '#bd9b93', green: '#8fc7ae', glass: '#31474c', stone: '#e4ddcf' };
const FL = 3;

/** 整面方窗：每層一條分割線，每格一扇窗，外框比牆深一階 */
function squareWindows(b, f, n, floors, { m0 = 1.2, m1 = 1.2, ww = 1.25, top = false, from = 0 } = {}) {
  const pitch = (f.len - m0 - m1) / n;
  for (let k = 0; k <= floors; k++) f.pane(0, f.len, from + k * FL + 2.94, from + k * FL + 3.02, 0.015, C.line);
  for (let k = 0; k < floors; k++) for (let i = 0; i < n; i++) { const u = m0 + pitch * (i + 0.5), y = from + k * FL + 0.95;
    f.pane(u - ww / 2 - 0.12, u + ww / 2 + 0.12, y - 0.12, y + 1.42, 0.02, C.frame); f.pane(u - ww / 2, u + ww / 2, y, y + 1.3, 0.035, C.win); f.pane(u - ww / 2, u + ww / 2, y + 0.92, y + 1.3, 0.05, C.winL); }
  if (top) for (let i = 0; i < n; i++) for (const e of [-0.42, 0.42]) { const u = m0 + pitch * (i + 0.5) + e, y = from + floors * FL + 0.95; f.pane(u - 0.27, u + 0.27, y, y + 0.7, 0.035, C.win); }
}
function build() {
  const b = new Batch();
  /* ---------- 南棟 ---------- */
  { const { x0, x1, z0, z1, h } = S, p = [[x1, z1], [x1, z0], [x0, z0], [x0, z1]];
    b.prism(p, 0, h, C.wall, { top: '#c4b2a6', out: 0.1 }); b.prism([[x1 - 3, z1 - 3], [x1 - 3, z0 + 6], [x0 + 5, z0 + 6], [x0 + 5, z1 - 3]], h, h + 3, C.wallD, { top: '#c4b2a6', out: 0.06 });
    const E = wall(b, [x0, z0], [x0, z1]), W = wall(b, [x1, z1], [x1, z0]), So = wall(b, [x1, z0], [x0, z0]), N = wall(b, [x0, z1], [x1, z1]);
    squareWindows(b, E, 10, 15, { top: true, m1: 2.6 }); squareWindows(b, W, 10, 15, { top: true }); squareWindows(b, So, 7, 15, { top: true });
    for (let k = 0; k < 16; k++) N.pane(0, N.len, k * FL + 2.94, k * FL + 3.02, 0.015, C.line);
    for (const f of [E, W, So, N]) { f.pane(0, f.len, h - 0.35, h, 0.02, C.band); f.box(0, f.len, 0, 0.7, 0, 0.12, '#b98f80', 0); }
    boxC(x0, x1, z0, z1); }
  /* ---------- 北棟：朝廣場那側是內凹的折面 ---------- */
  { b.prism(NORTH, 0, NH, C.wall, { top: '#c4b2a6', out: 0.1 }); b.prism([[138, -70], [138, -84], [131, -84], [131, -70]], NH, NH + 4.4, C.wallD, { top: '#c4b2a6', out: 0.06 });
    const P = NORTH; for (let i = 0; i < P.length; i++) {
      const q = P[i], r = P[(i + 1) % P.length], mid = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]; let f = wall(b, q, r); const c = [131, -75]; if ((mid[0] - c[0]) * f.n[0] + (mid[1] - c[1]) * f.n[1] < 0) f = wall(b, r, q);
      if (i >= 2 && i <= 5) { for (let k = 2; k < 14; k++) { const y = k * FL; f.pane(0.12, f.len - 0.12, y + 0.95, y + 2.35, 0.03, C.win); f.pane(0.12, f.len - 0.12, y + 1.95, y + 2.35, 0.045, C.winL); f.box(0, f.len, y + 2.62, y + 3.02, 0, 0.34, C.band, 0.02); for (let u = 1.5; u < f.len; u += 1.5) f.pane(u - 0.05, u + 0.05, y + 0.95, y + 2.35, 0.055, C.frame); } }
      else squareWindows(b, f, Math.max(2, Math.round(f.len / 2.3)), 13, { top: true });
      f.pane(0, f.len, NH - 0.35, NH, 0.04, C.band); }
    // 屋頂外緣的大框：橫過凹面上方，兩根斜撐拉回來
    b.beam([129, NH - 1.2, -88.6], [111.6, NH - 1.2, -73.4], 1.5, 3, C.wall, 0.06); for (const [x, z, u, v] of [[124.4, -84.6, 126.6, -80.4], [117.2, -78.3, 120.4, -75.2]]) b.beam([x, NH - 1, z], [u, NH - 1, v], 0.5, 0.5, '#8a8f94', 0.03);
    boxC(128.5, 141, -88, -67); boxC(112.5, 128.5, -73, -67); obbC(123.8, -76, 5.6, 2.2, 0.72); }
  /* ---------- 連接棟與弧形玻璃帷幕 ---------- */
  { const { x0, x1, z0, z1, h } = LINK; b.prism([[x1, z1], [x1, z0], [x0, z0], [x0, z1]], 0, h, C.wallD, { top: '#c4b2a6', out: 0.08 }); squareWindows(b, wall(b, [x1, z1], [x1, z0]), 4, 9);
    boxC(x0, x1, z0, z1);
    const cx = 124.6, cz = -92, R = 4.8, y0 = 5.6, y1 = 27.4, N = 14, A = i => Math.PI * (0.5 + 0.06) + Math.PI * 0.88 * i / N, at = (i, r) => [cx + Math.cos(A(i)) * r, cz + Math.sin(A(i)) * r];
    for (let i = 0; i < N; i++) { const p = at(i, R), q = at(i + 1, R), light = i >= N * 0.62; b.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], light ? (i % 2 ? C.green : '#a5d6bf') : (i % 2 ? C.glass : '#3a5358')); b.quad([q[0], y0, q[1]], [p[0], y0, p[1]], [p[0], y1, p[1]], [q[0], y1, q[1]], light ? (i % 2 ? C.green : '#a5d6bf') : (i % 2 ? C.glass : '#3a5358'));
      for (let y = y0; y < y1; y += 1.82) b.beam([...[at(i, R + 0.05)].map(v => [v[0], y, v[1]])[0]], [...[at(i + 1, R + 0.05)].map(v => [v[0], y, v[1]])[0]], 0.08, 0.09, light ? '#dcefe4' : '#6f8a8c', 0); }
    b.cap(Array.from({ length: N + 1 }, (_, i) => at(i, R)), y1, '#8a8f94');
    // 扇形遮陽板：一道弧形外框、一根根放射狀的板
    for (let i = 0; i <= N; i++) { const p = at(i, 4.4), q = at(i, 7.3); b.beam([p[0], y1 + 1.5, p[1]], [q[0], y1 + 1.9, q[1]], 0.22, 0.42, '#a87f72', 0.02); }
    for (let i = 0; i < N; i++) { const p = at(i, 7.3), q = at(i + 1, 7.3); b.beam([p[0], y1 + 2.05, p[1]], [q[0], y1 + 2.05, q[1]], 0.7, 0.8, '#94695d', 0.04); }
    for (const i of [2, 7, 12]) { const p = at(i, 4.6); b.box([p[0], y1 + 0.7, p[1]], [1, 0], 0.2, 1.6, 0.2, '#8a8f94', 0.01); }
    // 玻璃左邊（南棟那側）一小段牆的三扇窗
    const f = wall(b, [124.9, -98.4], [124.9, -96.6]); for (const y of [15, 18, 21]) f.pane(0.3, 1.4, y, y + 1.3, 0.03, C.win); }
  /* ---------- 直排館名：北棟轉角的柱面 ---------- */
  { b.box([125.8, 13.8, -85.5], [0, 1], 2.7, 27.6, 4.2, C.wall, 0.05); const map = canvasTex(128, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#4a241a'; g.font = '900 104px "Noto Serif TC","Songti TC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'綜合院館'].forEach((c, i) => g.fillText(c, w / 2, 66 + i * 127)); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 8.4), basic({ map, transparent: true })); m.position.set(123.66, 14.6, -85.5); m.rotation.y = -Math.PI / 2; scene.add(m); }
  /* ---------- 騎樓平台：厚屋板、斜柱、玻璃金字塔 ---------- */
  { const roof = [[110, -75.4], [110, -95.8], [126.4, -95.8], [126.8, -88.4], [126, -83], [123.4, -79.4], [118.8, -76.4], [114, -75.4]];
    b.prism(roof, 4.4, 5.9, C.wallD, { top: '#cfc3b4', out: 0.07 }); { const under = roof.map(p => [p[0], 4.39, p[1]]); for (let i = 1; i + 1 < under.length; i++) b.quad(under[0], under[i], under[i + 1], under[i + 1], '#8d7a72'); for (let i = 1; i + 1 < under.length; i++) b.quad(under[0], under[i + 1], under[i], under[i], '#8d7a72'); }
    const f = wall(b, [110, -95.8], [110, -75.4]), g = wall(b, [110, -75.4], [114, -75.4]); for (const w of [f, g]) { w.box(0, w.len, 4.4, 5.2, 0, 0.1, '#efe3d8', 0.02); for (let u = 1.7; u < w.len; u += 1.7) w.pane(u - 0.03, u + 0.03, 4.4, 5.2, 0.12, C.line); }
    for (const z of [-94.6, -88.6, -82.4, -76.6]) { b.beam([110.7, 0, z], [111.3, 4.4, z], 1.7, 1.3, C.wall, 0.05); circC(111, z, 0.95); }
    for (const [x, z] of [[118, -90], [118, -83]]) { b.cyl(x, z, 0, 4.4, 0.45, 0.45, C.wallD, 10, 0.04); circC(x, z, 0.5); }
    for (const [x, z, r, h] of [[114.4, -80.6, 2.5, 2.5], [116.4, -91.6, 2, 2], [121.4, -84.4, 1.7, 1.7]]) { const k = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([u, v]) => [x + u, 5.95, z + v]), t = [x, 5.95 + h, z]; for (let i = 0; i < 4; i++) { const p = k[i], q = k[(i + 1) % 4]; b.quad(q, p, t, t, i % 2 ? '#8fcdb8' : '#b5e2d1'); b.beam(p, t, 0.1, 0.1, '#eef5f0', 0); b.beam(p, q, 0.14, 0.14, '#eef5f0', 0.02); } }
    // 裡面：玻璃門、公布欄、長椅
    b.box([124.8, 1.9, -92.4], [0, 1], 6, 3.8, 0.1, '#33434c', 0.02); for (const z of [-94.4, -92.4, -90.4]) b.box([124.7, 1.9, z], [0, 1], 0.12, 3.8, 0.1, '#c9ced2', 0);
    b.box([123.6, 1.7, -84.2], [0.8, 0.6], 3.4, 1.5, 0.12, '#d9c26a', 0.03); for (const [x, z] of [[115.4, -95.2], [115.6, -76.8]]) { b.box([x, 0.42, z], [1, 0], 3, 0.14, 0.7, '#8a6a4a', 0.02); b.box([x, 0.18, z], [1, 0], 2.6, 0.36, 0.5, '#a9a49a', 0.02); boxC(x - 1.5, x + 1.5, z - 0.35, z + 0.35); } }
  b.build('綜合院館');
  const box = o => [[o.x0, o.z0], [o.x1, o.z0], [o.x1, o.z1], [o.x0, o.z1]];
  cameraWall(box(S), S.h); cameraWall(NORTH, NH); cameraWall(box(LINK), LINK.h); cameraWall([[110, -95.8], [126, -95.8], [126, -80], [114, -75.4], [110, -75.4]], 5.9, 4.3);
  /* ---------- 廣場：淺色石板、方形樹穴、花台 ---------- */
  { const s = new Strips('綜合院館廣場'), y = 0.018, p = new Batch();
    s.rect(106, 131.5, -67, -52.9, y, C.stone); s.patch([[106, -67], [112.6, -67], [112.6, -76], [104.6, -80]], y, C.stone); s.patch([[104.6, -80], [128, -76], [128, -96.6], [104.6, -96.6]], y, C.stone); s.patch([[104.6, -96.6], [109, -96.6], [109, -100], [106, -100]], y, C.stone);
    for (let x = 108.4; x < 131; x += 2.4) s.rect(x, x + 0.07, -67, -53, 0.022, '#c9c0ae'); for (let z = -96; z < -53; z += 2.4) s.rect(z < -67 ? 104.8 : 106, z < -67 ? 112.4 : 131.4, z, z + 0.07, 0.022, '#c9c0ae');
    for (const [x, z] of [[110, -60.4], [116, -63.4], [122.4, -60.4], [128.4, -63.6], [107.6, -71.6]]) { s.rect(x - 1.1, x + 1.1, z - 1.1, z + 1.1, 0.026, '#7a8a4e'); for (const [u, v, w, d] of [[0, 1.1, 2.4, 0.26], [0, -1.1, 2.4, 0.26], [1.1, 0, 0.26, 2.4], [-1.1, 0, 0.26, 2.4]]) p.box([x + u, 0.18, z + v], [1, 0], w, 0.36, d, '#cfc5b3', 0.02); tree(x, z, 1.02); }
    s.build(); p.build('綜合院館廣場花台'); }
  // 南棟西側、北棟西側臨馬路的樹（街景：樹幾乎把一樓遮住）
  for (const [x, z] of [[130, -101], [134, -108], [131, -115], [142.6, -92], [128.5, -121.5]]) tree(x, z, 1.15);
}

export default defineBuilding({
  id: 'zonghe',
  name: '綜合院館',
  build,
  zones: [{ priority: 40, test: p => (p.x > 104.5 && p.x < 143 && p.z < -65 && p.z > -121 && !(p.x < 107 && p.z < -97) ? '綜合院館' : null) }],
  map: [{ draw(g, mx, my) {
    const poly = (p, c) => { g.beginPath(); p.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](mx(x), my(z))); g.closePath(); g.fillStyle = c; g.strokeStyle = '#6b4a2a'; g.lineWidth = 3; g.fill(); g.stroke(); };
    poly(NORTH, '#e9cdbd'); poly([[LINK.x1, LINK.z1], [LINK.x1, LINK.z0], [LINK.x0, LINK.z0], [LINK.x0, LINK.z1]], '#b9dccb'); poly([[S.x1, S.z1], [S.x1, S.z0], [S.x0, S.z0], [S.x0, S.z1]], '#e9cdbd');
    g.fillStyle = '#4a3520'; g.font = '700 20px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; g.fillText('綜合院館', mx(126), my(-92) + 7); } }],
});
