/** 傳播學院、道藩樓、百年樓、季陶樓：山上最早的一批紅磚樓。樓層數依學校防火管理資料，窗與飾帶照照片。 */
import * as THREE from 'three';
import { circC } from '../../../core/collision.js';
import { FOOT, W, Y } from './layout.js';
import { FLOOR, facing, lettering, mass, roofStuff, window_ } from './facade.js';
import { ccw, offset, wall } from './batch.js';
import { heightAt } from './terrain.js';

const BRICK = '#9e5a48', DARK = ['#8b4c3d', '#ad6a55', '#945243', '#b57560'], BAND = '#c6c1b6', CON = '#aaa598';
const group = (f, y, { w = 1.7, gap = 2.6, y0 = 0.95, y1 = 2.2, from = 0.7, mull = 1, skip = 0 }) => { const n = Math.floor((f.len - from * 2 + gap - w) / gap); if (n < 1) return; const s = (f.len - (n - 1) * gap - w) / 2; for (let i = 0; i < n; i++) if (!skip || i % skip) window_(f, s + i * gap, s + i * gap + w, y + y0, y + y1, { mull }); };

/** 百年樓那種連續的帶狀長窗 */
function ribbonWindows(f, y, { y0 = 1.0, y1 = 2.25, bay = 5.2, m = 1.3 } = {}) {
  const e = f.len < 4.2 ? 0.02 : 0.4, n = Math.max(1, Math.round((f.len - e * 2) / bay)), b = (f.len - e * 2) / n, m0 = f.len < 4.2 ? 0.1 : 0.22;   // 弧面是很多小段，窗要接得起來
  for (let i = 0; i < n; i++) window_(f, e + i * b + m0, e + (i + 1) * b - m0, y + y0, y + y1, { mull: Math.max(1, Math.round(b / m) - 1), sill: null, rail: 0.68 });
  f.box(0, f.len, y + y1 + 0.1, y + y1 + 0.4, 0, 0.16, BAND, 0.02); f.box(0, f.len, y + y0 - 0.24, y + y0 - 0.02, 0, 0.18, BAND, 0.02);
}
/** 門廳：玻璃門、混凝土雨庇、柱子 */
export function porch(b, f, u, y, { w = 6, d = 2.4, h = 2.9, col = CON, slab = '#bdb8ab', cols = 2, doors = 4 } = {}) {
  f.box(u - w / 2, u + w / 2, y + h, y + h + 0.42, 0, d, slab, 0.05); f.box(u - w / 2 + 0.1, u + w / 2 - 0.1, y + h - 0.12, y + h, 0, d - 0.12, '#8d897f', 0);
  for (let i = 0; i < cols; i++) { const c = u - w / 2 + 0.4 + (w - 0.8) * (cols > 1 ? i / (cols - 1) : 0.5); f.box(c - 0.24, c + 0.24, y - 0.1, y + h, d - 0.7, d - 0.22, col, 0.04); const p = f.P(c, d - 0.46); circC(p[0], p[1], 0.35); }
  const dw = Math.min(w - 1, doors * 1.05); f.box(u - dw / 2 - 0.1, u + dw / 2 + 0.1, y, y + h, 0, 0.24, '#4e7088', 0); f.pane(u - dw / 2 + 0.1, u - dw / 2 + dw * 0.4, y + 1.2, y + h - 0.35, 0.25, '#86adbd');
  for (let i = 0; i <= doors; i++) { const c = u - dw / 2 + dw * i / doors; f.box(c - 0.05, c + 0.05, y, y + h - 0.15, 0.2, 0.33, '#e8e6df', 0); } f.box(u - dw / 2, u + dw / 2, y + 2.05, y + 2.14, 0.2, 0.33, '#e8e6df', 0); f.box(u - dw / 2 - 0.05, u + dw / 2 + 0.05, y + h - 0.2, y + h - 0.08, 0.2, 0.34, '#e8e6df', 0);
  for (let i = 0; i < doors; i++) f.box(u - dw / 2 + dw * (i + 0.8) / doors, u - dw / 2 + dw * (i + 0.8) / doors + 0.05, y + 0.85, y + 1.35, 0.3, 0.37, '#c9a35a', 0);
}
/** 立面前的門階 */
export function steps(b, f, u, y, w, n = 4, col = '#c4beb1', run = 0.36, rise = 0.16) { for (let i = 0; i < n; i++) f.box(u - w / 2, u + w / 2, y - 0.6, y - 0.02 - i * rise, 0, 2.4 + i * run + run, i % 2 ? col : '#bbb5a7', 0); }

export function buildAcademic(b) {
  // ---------- 傳播學院：米黃外牆、灰屋頂、紅色飾條，前面一大片老混凝土牆 ----------
  { const M = mass(b, FOOT.comm, { e: 38.4, floors: 4, clears: [{ at: [84, -84], w: 40, h: 6.6 }], wallColor: '#cfc5ae', base: '#9f998b', roof: '#8e8f93', cap: '#b8463a', brick: ['#c2b89f', '#dbd2bd'],
    style(f, k, y) { f.box(0, f.len, y - 0.1, y + 0.12, 0, 0.14, k % 2 ? '#b8463a' : '#b9b09a', 0); group(f, y, { w: 1.9, gap: 2.75, mull: 2 }); if (f.len > 6) for (let u = 0.35; u < f.len; u += (f.len - 0.7) / Math.round((f.len - 0.7) / 5.5)) f.box(u - 0.14, u + 0.14, y, y + FLOOR, 0, 0.2, '#bdb39b', 0); } });
    roofStuff(b, M.p, M.top, 5); b.prism(offset(M.p, -2.4), M.top, M.top + 1.5, '#c8bea8', { top: '#8e8f93' });
    // 清水混凝土高牆：大圓拱內凹，白色立體字在拱裡
    const f = facing(M, [84, -84]), y = M.y0, L = f.len, H = 6.2, c = L * 0.5, r = Math.min(3.1, L * 0.36), arch = (q, h) => { const p = new THREE.Shape(); p.moveTo(-q, 0); p.lineTo(-q, h); p.absarc(0, h, q, Math.PI, 0, true); p.lineTo(q, 0); p.closePath(); return p; }, spring = 1.9;
    { const p = new THREE.Shape(); p.moveTo(-c - 0.4, -0.6); p.lineTo(-r, -0.6); p.lineTo(-r, spring); p.absarc(0, spring, r, Math.PI, 0, true); p.lineTo(r, -0.6); p.lineTo(L - c + 0.4, -0.6); p.lineTo(L - c + 0.4, H); p.lineTo(-c - 0.4, H); p.closePath(); b.plate(f, c, y, p, 0.75, 0.2, '#b4ae9f', 0.05); }
    f.box(-0.5, L + 0.5, y + H, y + H + 0.2, 0.1, 1.05, '#cbc5b6', 0.04); b.plate(f, c, y, arch(r + 0.02, spring), 0.05, 0.16, '#7d786d', 0);
    for (let k = 1; k < 5; k++) for (const [u0, u1] of k * 1.25 < spring + r * 0.7 ? [[-0.3, c - r - 0.25], [c + r + 0.25, L + 0.3]] : [[-0.3, L + 0.3]]) f.pane(u0, u1, y + k * 1.25, y + k * 1.25 + 0.045, 0.96, '#968f80');   // 模板縫與螺栓孔
    for (let u = 0.2; u < L; u += 1.5) for (let k = 0; k < 5; k++) if (Math.hypot(u - c, Math.max(0, k * 1.25 + 0.6 - spring)) > r + 0.3) f.pane(u, u + 0.09, y + k * 1.25 + 0.6, y + k * 1.25 + 0.69, 0.96, '#8b8476');
    f.box(c - 1.7, c + 1.7, y, y + 2.5, 0.2, 0.3, '#4e7088', 0); for (const u of [-1.7, -0.85, 0, 0.85, 1.7]) f.box(c + u - 0.05, c + u + 0.05, y, y + 2.55, 0.28, 0.4, '#e8e6df', 0); f.box(c - 1.75, c + 1.75, y + 2.5, y + 2.62, 0.28, 0.42, '#e8e6df', 0);
    lettering(f, '傳播學院', c - 0.1, y + 3.3, 0.8, '#fffdf6', { d: 0.42, gap: 1.12 });
    for (const u of [-1.1, L + 1.1]) { const p = f.P(u, 1.5), g = y; b.cyl(p[0], p[1], g, g + 2.6, 0.05, 0.05, '#2f3240', 7, 0.02); b.cyl(p[0], p[1], g + 2.6, g + 2.95, 0.12, 0.26, '#fff3d0', 9, 0.03); b.cyl(p[0], p[1], g + 2.95, g + 3.1, 0.34, 0.1, '#2f3240', 9, 0.02); circC(p[0], p[1], 0.25); } }

  // ---------- 道藩樓：U 形，朝東北開口的中庭 ----------
  const dao = (f, k, y, c) => { f.box(0, f.len, y - 0.16, y + 0.24, 0, 0.18, BAND, 0.02); if (k === c.floors - 1) f.box(0, f.len, y + FLOOR - 0.36, y + FLOOR, 0, 0.2, BAND, 0.02);
    if (f.len < 7 && f.len > 3) { window_(f, f.len * 0.5 - 0.8, f.len * 0.5 + 0.8, y + 0.7, y + 2.2, { mull: 2, rail: 0.5 }); return; } group(f, y, { w: 2.3, gap: 3.1, y0: 0.8, y1: 2.2, mull: 2 }); };
  { const M = mass(b, FOOT.daofan, { e: 33.4, floors: 4, wallColor: BRICK, brick: DARK, style: dao, clears: [{ at: [70, -84], u: 0.62, w: 6.6, h: 5.2 }] }); roofStuff(b, M.p, M.top, 6);
    const f = facing(M, [66, -77]); void f; const g = facing(M, [78, -92]), d = facing(M, [70, -84]); porch(b, d, d.len * 0.62, M.y0, { w: 6.4, d: 1.5 }); d.box(d.len * 0.62 - 2, d.len * 0.62 + 2, M.y0 + 3.32, M.y0 + 4.5, 0.1, 0.36, '#8b4c3d', 0.04); lettering(d, '道藩樓', d.len * 0.62, M.y0 + 3.9, 0.9, '#fff6df', { d: 0.4 }); void g; }
  { const M = mass(b, FOOT.daofanS, { e: 38.4, floors: 4, wallColor: BRICK, brick: DARK, style: dao }); roofStuff(b, M.p, M.top, 3); const f = facing(M, [50, -32]);
    // 靠路這面是突出的混凝土端部
    f.box(f.len * 0.18, f.len * 0.82, M.y0 + 2.6, M.top + 1.3, 0, 1.1, '#b7b2a5', 0.06); for (let k = 1; k < 4; k++) for (let i = 0; i < 3; i++) { const u = f.len * 0.18 + 0.7 + i * (f.len * 0.64 - 1.2) / 3; f.pane(u, u + 1.4, M.y0 + k * FLOOR + 0.8, M.y0 + k * FLOOR + 2, 1.12, '#5f86a3'); f.box(u - 0.08, u + 1.48, M.y0 + k * FLOOR + 0.66, M.y0 + k * FLOOR + 0.8, 1.05, 1.24, '#efece3', 0); } }

  // ---------- 百年樓 ----------
  { const M = mass(b, FOOT.bainian, { e: 44.6, floors: 4, wallColor: BRICK, brick: DARK, cap: '#c9c3b6', style(f, k, y) { if (k === 0) { if (f.len > 4) for (let u = 0.6; u < f.len - 0.4; u += 2.6) { f.pane(u, Math.min(u + 2, f.len - 0.3), y + 0.3, y + 2.2, 0.03, '#4e7088'); f.box(u + 2.05, u + 2.45, y, y + 2.5, 0, 0.3, '#b9b4a7', 0.02); } f.box(0, f.len, y + 2.35, y + FLOOR + 0.1, 0, 0.3, BAND, 0.03); } else ribbonWindows(f, y); } });
    // 正面是往內凹的弧，入口門廳掛在弧的正中央
    roofStuff(b, M.p, M.top, 7); const f = (() => { const m = [62.9 + 0.56 * 1.75, 3.1 + 0.83 * 1.75], t = [0.829, -0.559], w0 = W([m[0] + t[0] * 5, m[1] + t[1] * 5]), w1 = W([m[0] - t[0] * 5, m[1] - t[1] * 5]), a = wall(b, w0, w1), o = W([61, -4]); return (o[0] - w0[0]) * a.n[0] + (o[1] - w0[1]) * a.n[1] > 0 ? a : wall(b, w1, w0); })(), y = M.y0, u = 5;
    f.box(0.5, 9.5, y - 0.3, y + 11, -1.2, 0.22, '#c0bbae', 0.05); porch(b, f, u, y, { w: 8.4, d: 2.8, h: 3.1, cols: 2, doors: 6 });
    // 高圓柱與整片玻璃
    f.pane(u - 3.7, u + 3.7, y + 3.6, y + 10.5, 0.26, '#567890'); for (let i = 0; i <= 8; i++) f.box(u - 3.7 + i * 0.925 - 0.04, u - 3.7 + i * 0.925 + 0.04, y + 3.55, y + 10.5, 0.24, 0.36, '#e4e0d5', 0); for (let k = 0; k <= 5; k++) f.box(u - 3.7, u + 3.7, y + 3.55 + k * 1.38, y + 3.65 + k * 1.38, 0.24, 0.38, '#e4e0d5', 0); for (let i = 0; i < 7; i++) if (i % 3 === 0) f.pane(u - 3.6 + i * 0.925, u - 2.85 + i * 0.925, y + 7.9, y + 9, 0.27, '#8fb4c4');
    for (const o of [-3.9, -1.3, 1.3, 3.9]) { const p = f.P(u + o, 0.75); b.cyl(p[0], p[1], y + 3.5, y + 11, 0.3, 0.3, '#d2cdc0', 12, 0.05); }
    f.box(0.2, 9.8, y + 11, y + 11.5, -1, 1.3, '#c6c1b6', 0.05); f.box(u - 2.9, u + 2.9, y + 11.6, y + 13.3, 0.5, 0.7, '#c6c1b6', 0.05); lettering(f, '百年樓', u, y + 12.42, 1.3, '#4a3a34', { d: 0.74, gap: 1.38, shadow: 'rgba(255,250,235,.55)' });
    // 靠廣場的混凝土側牆
    const g = facing(M, [64, -14]); if (g) g.box(0.2, g.len - 0.2, y, y + 2.4, 0, 0.42, '#b4b0a3', 0.05); }

  // ---------- 季陶樓 ----------
  const ji = (f, k, y, c) => { for (const h of [0.62, 2.42]) f.box(0, f.len, y + h, y + h + 0.26, 0, 0.1, '#b9b6ab', 0); group(f, y, { w: 2, gap: 2.7, y0: 0.98, y1: 2.32, mull: 2 }); if (k === c.floors - 1) f.box(0, f.len, y + FLOOR - 0.16, y + FLOOR + 0.02, 0, 0.22, '#b9b6ab', 0.02); };
  { const M = mass(b, FOOT.jitao, { e: 50.2, floors: 4, wallColor: '#99574a', brick: DARK, cap: '#c9c3b6', style: ji, clears: [{ at: [20, 40], w: 6.6, h: 8.2, y: 1.8 }] }); roofStuff(b, M.p, M.top, 5);
    const f = facing(M, [20, 40]), y = Y(52.6), u = f.len * 0.5; f.box(u - 3, u + 3, y + 3.5, y + 7.6, 0, 0.3, '#99574a', 0.04); for (let i = 0; i < 4; i++) { f.pane(u - 1.95 + i * 1.1, u - 1.35 + i * 1.1, y + 3.9, y + 6.2, 0.32, '#4e7088'); for (const s of [-0.07, 0.6]) f.box(u - 1.95 + i * 1.1 + s, u - 1.88 + i * 1.1 + s, y + 3.85, y + 6.25, 0.28, 0.42, '#efece3', 0); }
    porch(b, f, u, y, { w: 5.4, d: 2.2, h: 2.8 }); lettering(f, '季陶樓', u, y + 7.05, 0.8, '#4a3a34', { d: 0.32, shadow: 'rgba(255,250,235,.5)' });
    f.box(u + 4.2, u + 5.2, y, y + 1.85, 0.12, 0.9, '#c8402f', 0.04); f.pane(u + 4.3, u + 4.95, y + 0.75, y + 1.7, 0.92, '#dfeef0'); for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) f.pane(u + 4.36 + i * 0.15, u + 4.45 + i * 0.15, y + 0.85 + k * 0.29, y + 1.04 + k * 0.29, 0.93, ['#e2543f', '#5aa9c9', '#f7d65b', '#7dbb78'][(i + k) % 4]);
    for (let i = 0; i < 5; i++) { const p = f.P(1 + i * 1.05, 1); if (Math.abs(1 + i * 1.05 - u) > 3.6) b.cyl(p[0], p[1], y, y + 0.85, 0.62, 0.34, i % 2 ? '#5d9a4e' : '#76ab5a', 7, 0.04); }
    const [tx, tz] = W([30.4, 40]); b.box([tx, M.top + 2.6, tz], [1, 0], 4, 5.2, 3.6, '#945040', 0.07); b.box([tx, M.top + 5.3, tz], [1, 0], 4.4, 0.24, 4, '#c9c3b6', 0.04); b.box([tx - 4, M.top + 1.1, tz + 1], [1, 0], 5, 2.2, 5, '#8c8a86', 0.05); }

  // ---------- 道藩樓到百年樓的廊道（高架有頂） ----------
  { const A = [69.4, -31.6], C = [74.4, -20.4], p = W(A), q = W(C), y = Y(44.6) + 0.1; void ccw; b.beam([p[0], y, p[1]], [q[0], y, q[1]], 2.8, 0.34, '#bdb8ab', 0.05); b.beam([p[0], y + 3, p[1]], [q[0], y + 3, q[1]], 3.2, 0.26, '#b0ab9e', 0.05); const l = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = [-t[1], t[0]]; for (const s of [-1.25, 1.25]) { b.beam([p[0] + n[0] * s, y + 0.65, p[1] + n[1] * s], [q[0] + n[0] * s, y + 0.65, q[1] + n[1] * s], 0.14, 1, BRICK, 0.03); for (let i = 0; i <= 4; i++) { const x = p[0] + (q[0] - p[0]) * i / 4 + n[0] * s, z = p[1] + (q[1] - p[1]) * i / 4 + n[1] * s; b.box([x, y + 1.5, z], t, 0.24, 3, 0.24, '#c9c3b6', 0.03); if (i === 1 || i === 3) { const g = heightAt(x, z) - 0.5; b.box([x, (g + y) / 2, z], t, 0.4, y - g, 0.4, CON, 0.04); } } } }
}
