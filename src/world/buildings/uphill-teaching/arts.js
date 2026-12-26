/** 國際大樓、藝文大禮堂、藝文中心、水岸電梯。 */
import { circC } from '../../../core/collision.js';
import { basic, canvasTex } from '../../../render/kit.js';
import { scene } from '../../../core/engine.js';
import * as THREE from 'three';
import { ELEVATOR, FOOT, W, Y } from './layout.js';
import { FLOOR, facing, lettering, mass, occluder, roofStuff, window_ } from './facade.js';
import { porch, steps } from './academic.js';
import { heightAt } from './terrain.js';
import { offset, wall } from './batch.js';

const PINK = '#c0a196', ORANGE = '#cf8656', CON = '#ded6c6', TILE = '#b5664a';

export function buildIntl(b) {
  const st = (f, k, y) => { f.box(0, f.len, y - 0.06, y + 0.1, 0, 0.12, '#e2c4b6', 0); for (const h of [0.55, 2.35]) f.box(0, f.len, y + h, y + h + 0.06, 0, 0.05, '#b98d7e', 0); const g = 2.35, n = Math.floor((f.len - 0.9) / g); if (n < 1) return; const s = (f.len - n * g) / 2; for (let i = 0; i < n; i++) window_(f, s + i * g + 0.4, s + i * g + 1.95, y + 0.82, y + 2.2, { mull: 1, rail: 0.3 }); };
  const M = mass(b, FOOT.intl, { e: 56, floors: 5, wallColor: PINK, base: '#a88073', cap: '#e0c5b8', brick: ['#c39a8b', '#d8b3a5'], style: st }); roofStuff(b, M.p, M.top, 7);
  const T = mass(b, FOOT.intlTower, { e: 56, floors: 8, wallColor: '#b8978b', base: '#a88073', cap: '#dcc0b2', parapet: 1.3, brick: ['#bb9080', '#d3ad9e'], style(f, k, y) { if (f.len > 6) { for (const u of [f.len * 0.3, f.len * 0.7]) if (k > 1 && k < 7) { f.box(u - 1.05, u + 1.05, y + 0.25, y + 2.45, 0, 0.5, '#cfb0a4', 0.03); const o = f.P(0, 0.5); void o; f.pane(u - 0.95, u + 0.95, y + 0.55, y + 2.2, 0.52, '#6d93ae'); f.pane(u - 0.9, u - 0.3, y + 1.4, y + 2.15, 0.53, '#a9cbd8'); for (const m of [-0.98, -0.33, 0.33, 0.98]) f.box(u + m - 0.05, u + m + 0.05, y + 0.5, y + 2.25, 0.48, 0.58, '#f1eee6', 0); } if (k < 7) f.box(f.len * 0.5 - 0.2, f.len * 0.5 + 0.2, y, y + (k === 6 ? FLOOR * 0.5 : FLOOR), 0, 0.16, '#a98578', 0); } else if (k > 0) f.box(0, f.len, y, y + 0.12, 0, 0.1, '#e2c4b6', 0); } });
  const f = facing(T, [-19, 30]); porch(b, f, f.len / 2, T.y0, { w: 6.6, d: 2.4, h: 3, col: '#c79c8d', slab: TILE, doors: 4 }); f.box(0.25, f.len - 0.25, T.top - 2.75, T.top + 0.75, 0.05, 0.3, '#8e6358', 0.04); lettering(f, '國際大樓', f.len / 2, T.top - 0.95, 1.62, '#ffd95e', { d: 0.36, latin: 'International Building', gap: 1.08, shadow: '#4c2c2a' });
  // 弧形橘磚露臺：從平臺懸挑出去，底下露出柱子，上面種滿灌木
  const [cx, cz] = W([-11.4, 36.2]), y = T.y0, r = 6.6, A0 = Math.PI * -0.5, A1 = Math.PI * 0.5, at = (a, q) => [cx + Math.sin(a) * q, cz + Math.cos(a) * q];
  b.cyl(cx, cz, y - 0.75, y - 0.12, r, r, '#b0644a', 28, 0.05, { a0: A0, a1: A1 }); b.cyl(cx, cz, y - 0.12, y + 0.85, r, r + 0.12, TILE, 28, 0.05, { cap: false, a0: A0, a1: A1 }); b.cyl(cx, cz, y - 0.12, y + 0.85, r - 0.3, r - 0.18, '#a05840', 28, 0, { cap: false, a0: A0, a1: A1 }); b.cyl(cx, cz, y - 0.76, y - 0.75, r, r, '#5b4038', 28, 0, { a0: A0, a1: A1 });
  for (let i = 0; i < 28; i++) { const a = A0 + (A1 - A0) * i / 28, a1 = A0 + (A1 - A0) * (i + 1) / 28, p = at(a, r - 0.08), q = at(a1, r - 0.08); b.beam([p[0], y + 0.92, p[1]], [q[0], y + 0.92, q[1]], 0.5, 0.14, '#e4ddcf', 0.02); b.beam([p[0], y + 1.45, p[1]], [q[0], y + 1.45, q[1]], 0.07, 0.07, '#f1f0ea', 0.015); if (i % 2 === 0) b.cyl(p[0], p[1], y + 0.95, y + 1.45, 0.04, 0.04, '#f1f0ea', 5, 0); }
  for (let i = 0; i < 5; i++) { const p = at(A0 + (A1 - A0) * (i + 0.5) / 5, r - 1.3), g = heightAt(...p); if (y - g > 1) b.cyl(p[0], p[1], g - 1, y - 0.7, 0.34, 0.34, '#a05840', 10, 0.05); }
  for (let i = 0; i < 16; i++) { const p = at(A0 + (A1 - A0) * (i + 0.5) / 16, r - 0.95 - (i % 2) * 0.7); b.cyl(p[0], p[1], y - 0.1, y + 1.35 + (i % 3) * 0.22, 0.75, 0.4, ['#5d9450', '#76a85a', '#8dbb66'][i % 3], 7, 0.04); } for (let i = 0; i <= 14; i++) { const p = at(A0 + (A1 - A0) * i / 14, r - 0.6); circC(p[0], p[1], 0.8); }
}

export function buildHall(b) {
  const WALL = '#e9dabb', y = Y(42), M = mass(b, FOOT.hall, { e: 42, floors: 4, h: 3.2, wallColor: WALL, base: '#aba08c', roof: '#b3a995', cap: '#ddd2bd', parapet: 0.6, brick: ['#c6b99e', '#ddd1ba'],
    style(f, k, yy, c) { if (k === c.floors - 1) { f.box(0, f.len, yy + 0.6, yy + 1.5, 0, 0.1, '#a9c0a4', 0); f.box(0, f.len, yy + 0.5, yy + 0.6, 0, 0.14, '#ded3bf', 0); } if (k < 0) { for (let u = 1; u < f.len - 1.6; u += 3) window_(f, u, u + 1.5, yy + 0.9, yy + 2.2); } else if (f.len > 6 && (k === 1 || k === 2)) window_(f, f.len * 0.78, f.len * 0.78 + 1, yy + 0.7, yy + 2.1); } });
  // 屋頂中央抬高的舞臺塔、左後右後兩座圓塔
  const pz = [[-9, -31], [-18, -33], [-22, -27], [-21, -19], [-16, -15.5], [-10, -17]].map(W); b.prism(pz, M.top, M.top + 3.2, WALL, { top: '#bdb29c' }); b.prism(offset(b.wind(pz), 0.06), M.top + 1.7, M.top + 2.4, '#a9c0a4', { out: 0, cap: false });
  for (const [x, z, r, h] of [[-4.4, -19.4, 2.1, 13.2], [-27, -23.4, 1.9, 12.4]]) { const [a, c] = W([x, z]); b.cyl(a, c, heightAt(a, c) - 3, y + h, r, r, '#cfc2a8', 18, 0.06); b.cyl(a, c, y + h - 1.9, y + h - 1.2, r + 0.04, r + 0.04, '#a9c0a4', 18, 0, { cap: false }); b.cyl(a, c, y + h, y + h + 0.24, r + 0.14, r + 0.14, '#e5dac4', 18, 0.04); circC(a, c, r + 0.3); }
  // 前廳：往馬路突出的折角雨庇，下面是深色的開放空間與粗柱
  const f = facing(M, [-16, -3]), u = f.len * 0.55, PT = (a, d) => f.P(u + a, d), pf = W([-5.6, -10.2]), a1 = (pf[0] - f.a[0]) * f.t[0] + (pf[1] - f.a[1]) * f.t[1] - u, aL = Math.abs(a1) > 6 ? a1 : 6.4, sg = Math.sign(aL), E = Math.max(6.4, Math.abs(aL) + 0.2), can = (sg > 0 ? [[-6, -0.4], [-6, 2.2], [-1.5, 4.4], [E, 2.4], [E, -0.4]] : [[-E, -0.4], [-E, 2.4], [-1.5, 4.4], [6.4, 3], [6.4, -0.4]]).map(([a, d]) => PT(a, d)); steps(b, f, u, y, 11, 2);
  b.prism(can, y + 3.4, y + 4.9, '#b98f63', { top: '#d8ccb4', out: 0.07 }); b.prism(offset(b.wind(can), 0.14), y + 4.9, y + 5.12, '#e5dac4', { out: 0.03 }); b.prism(can, y + 3.36, y + 3.4, '#5e574c', { out: 0 });
  for (const [a, d] of [[-5.4, 1.8], [-1.5, 3.7], [2.4, 3], [5.8, 2.4]]) { const p = PT(a, d); b.box([p[0], y + 1.6, p[1]], f.t, 0.72, 3.7, 0.72, '#b3a68d', 0.05); circC(p[0], p[1], 0.5); }
  f.box(u - 5, u + 5, y, y + 3.2, -0.1, 0.2, '#41586a', 0); f.pane(u - 4.6, u - 1.5, y + 1.3, y + 2.9, 0.22, '#80a6b7'); for (let i = 0; i <= 8; i++) f.box(u - 5 + i * 1.25 - 0.05, u - 5 + i * 1.25 + 0.05, y, y + 3.2, 0.18, 0.32, '#e6e2d8', 0); f.box(u - 5, u + 5, y + 2.15, y + 2.25, 0.18, 0.32, '#e6e2d8', 0);
  { const p = PT(-1.5, 4.4), q = can[3], v = wall(b, p, q), w = (v.n[0] * f.n[0] + v.n[1] * f.n[1]) > 0 ? v : wall(b, q, p); lettering(w, '藝文大禮堂', w.len / 2, y + 4.14, 0.95, '#fff9ea', { d: 0.1, shadow: 'rgba(70,40,20,.7)' }); }
  // 月牙高牆：接在前廳右端、面向馬路。左邊細高的尖角，中間凹弧，右邊寬一點、略矮
  { const p0 = W([-6, -10.6]), p1 = W([-0.4, -13.4]), v = wall(b, p0, p1), g = W([2, -4]), front = (g[0] - p0[0]) * v.n[0] + (g[1] - p0[1]) * v.n[1] > 0, w = front ? v : wall(b, p1, p0), L = w.len, low = Math.min(heightAt(...p0), heightAt(...p1)) - 1.5 - y, p = new THREE.Shape();
    p.moveTo(0, low); p.lineTo(L, low); p.lineTo(L, 13.1); p.lineTo(L - 0.9, 12.7); p.quadraticCurveTo(L * 0.72, 10.1, L * 0.45, 9.7); p.quadraticCurveTo(0.75, 9.7, 0.6, 13.9); p.lineTo(0, 13.9); p.closePath();
    b.plate(w, 0, y, p, 0.8, -0.4, '#e6d7b8', 0.07); for (let k = 1; k < 5; k++) w.pane(0.1, L - 0.1, y + k * 1.95, y + k * 1.95 + 0.05, 0.42, '#b3a68d'); for (let s = 0; s <= 1; s += 0.15) circC(p0[0] + (p1[0] - p0[0]) * s, p0[1] + (p1[1] - p0[1]) * s, 0.6); }
  // 左側弧形磚牆花臺
  { const [cx, cz] = W([-26.6, -9.4]), g = heightAt(cx, cz); b.cyl(cx, cz, g - 1, g + 1.25, 3.4, 3.4, '#dcae96', 20, 0.05, { cap: false, a0: Math.PI * 0.62, a1: Math.PI * 1.5 }); b.cyl(cx, cz, g + 1.25, g + 1.4, 3.5, 3.5, '#efd9c8', 20, 0.03, { cap: false, a0: Math.PI * 0.62, a1: Math.PI * 1.5 }); for (let r = 0; r < 4; r++) b.cyl(cx, cz, g + 0.2 + r * 0.3, g + 0.23 + r * 0.3, 3.42, 3.42, '#c4937b', 20, 0, { cap: false, a0: Math.PI * 0.62, a1: Math.PI * 1.5 }); for (let i = 0; i < 6; i++) { const a = Math.PI * (0.68 + i * 0.14); b.cyl(cx + Math.sin(a) * 2.6, cz + Math.cos(a) * 2.6, g + 0.5, g + 1.7, 0.75, 0.4, i % 2 ? '#5d9a4e' : '#79b259', 7, 0.04); circC(cx + Math.sin(a) * 3.4, cz + Math.cos(a) * 3.4, 0.6); } }
}

export function buildArts(b) {
  const y = Y(45);
  // 灰色混凝土翼
  const S = mass(b, FOOT.artsWing, { e: 45, floors: 3, wallColor: CON, base: '#a19a8b', roof: '#a6a091', cap: '#cfc8b8', brick: ['#aca595', '#c4bdae'], style(f, k, yy) { f.box(0, f.len, yy - 0.06, yy + 0.08, 0, 0.1, '#f0e9da', 0); f.box(0, f.len, yy + 0.72, yy + 0.92, 0, 0.12, '#f0e9da', 0); if (f.len > 5) { window_(f, 0.9, f.len - 0.9, yy + 1.1, yy + 2.1, { mull: Math.round(f.len / 1.2) }); } } }); roofStuff(b, S.p, S.top, 4);
  // 橘色主樓：上層外牆往外斜的窗垛
  const M = mass(b, FOOT.arts, { e: 45, floors: 4, wallColor: ORANGE, base: '#b9764a', roof: '#b98a66', cap: '#eab083', parapet: 1.1, brick: ['#bb7c55', '#d49a74'],
    style(f, k, yy, c) { if (f.len < 3) return; if (k >= c.floors - 2) { const n = Math.floor((f.len - 0.6) / 0.95); f.pane(0.4, f.len - 0.4, yy + 0.5, yy + 2.35, 0.03, '#5a7d94'); for (let i = 0; i <= n; i++) { const u = 0.4 + (f.len - 0.8) * i / n; f.box(u - 0.13, u + 0.13, yy + 0.4, yy + 2.45, 0, 0.42, '#d8a07a', 0.02); } f.box(0.1, f.len - 0.1, yy + 0.22, yy + 0.42, 0, 0.5, '#e0b294', 0.02); f.box(0.1, f.len - 0.1, yy + 2.42, yy + 2.6, 0, 0.5, '#e0b294', 0.02); } else { f.box(0, f.len, yy - 0.05, yy + 0.08, 0, 0.1, '#d8a07a', 0); const g = 2.5, n = Math.floor((f.len - 1) / g), s = (f.len - n * g) / 2; for (let i = 0; i < n; i++) window_(f, s + i * g + 0.45, s + i * g + 2.05, yy + 0.8, yy + 2.15, { mull: 1, frame: '#f6e6d4' }); } } }); roofStuff(b, M.p, M.top, 5);
  // 轉角的混凝土圓筒樓梯間
  for (const [x, z, r, h] of [[-53.6, 21.6, 2.5, 12.6], [-55.4, 11.6, 1.8, 11.6]]) { const [a, c] = W([x, z]); b.cyl(a, c, heightAt(a, c) - 2, y + h - 1.6, r, r, ORANGE, 20, 0.07); b.cyl(a, c, y + h - 1.6, y + h, r + 0.02, r + 0.02, '#c9c2b2', 20, 0.05); for (let k = 1; k < 5; k++) b.cyl(a, c, y + k * 2.4, y + k * 2.4 + 0.06, r + 0.03, r + 0.03, '#b87348', 20, 0); b.cyl(a, c, y + h, y + h + 0.3, r + 0.18, r + 0.18, '#d6cfbf', 20, 0.04); circC(a, c, r + 0.35); }
  // 朝馬路這面：校名字、彩繪帆布、入口
  const f = facing(M, [-52, 36]), g = facing(M, [-47, 26]) ?? f; void g; f.box(f.len * 0.5 - 3.9, f.len * 0.5 + 3.9, M.top - 0.35, M.top + 1.45, 0.05, 0.62, '#9a5330', 0.04); lettering(f, '藝文中心', f.len * 0.5, M.top + 0.55, 1.4, '#fff8e6', { d: 0.68, gap: 1.35, shadow: 'rgba(60,25,15,.7)' });
  const banner = canvasTex(768, 128, c => { c.fillStyle = '#8fd0e0'; c.fillRect(0, 0, 768, 128); c.fillStyle = '#f3d774'; c.beginPath(); c.arc(630, 40, 26, 0, 7); c.fill(); for (let i = 0; i < 9; i++) { c.fillStyle = ['#6bb06a', '#4e9a8a', '#8cc76a'][i % 3]; c.beginPath(); c.ellipse(i * 96, 130, 90, 52 + (i % 3) * 12, 0, 0, 7); c.fill(); } for (let i = 0; i < 14; i++) { c.fillStyle = ['#e2543f', '#f7d65b', '#fff', '#e98fb0'][i % 4]; c.beginPath(); c.arc(30 + i * 54, 88 + (i % 3) * 10, 8, 0, 7); c.fill(); } c.strokeStyle = '#fff'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(120 + i * 130, 40, 16, Math.PI, 0); c.stroke(); } });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(12, f.len - 1), 1.3), basic({ map: banner })), [x, z] = f.P(f.len * 0.5, 0.26); m.position.set(x, M.y0 + 4.95, z); m.rotation.y = f.yaw; m.userData.noOcc = true; scene.add(m); }
  const h = facing(S, [-44, 24]); porch(b, h, h.len * 0.5, S.y0, { w: 6, d: 2.4, h: 2.9 });
}

/** 水岸電梯：玻璃鋼構圓筒，頂端喇叭狀展開，用桁架橋接到藝文中心 */
export function buildElevator(b) {
  const [x, z] = W([ELEVATOR.x, ELEVATOR.z]), y0 = heightAt(x, z), y1 = Y(ELEVATOR.top) + 0.1, r = ELEVATOR.r, ST = '#d5dadb';
  b.cyl(x, z, y0 - 1, y0 + 2.6, r + 0.9, r + 0.7, '#b5afa2', 18, 0.06); b.cyl(x, z, y0 + 2.6, y1 + 3, r - 0.15, r - 0.15, '#9fc6d3', 18, 0);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; b.box([x + Math.sin(a) * r, (y0 + 2.6 + y1 + 3) / 2, z + Math.cos(a) * r], [Math.cos(a), -Math.sin(a)], 0.16, y1 + 3 - y0 - 2.6, 0.16, ST, 0.03); }
  for (let h = y0 + 2.8; h < y1 + 3; h += 1.6) b.cyl(x, z, h, h + 0.14, r + 0.1, r + 0.1, '#eef0ee', 18, 0.02);
  // 喇叭狀的頂
  b.cyl(x, z, y1 - 2.2, y1 - 0.1, r + 0.1, r + 2.1, '#c3cacb', 20, 0.06); b.cyl(x, z, y1 - 0.1, y1 + 0.12, r + 2.2, r + 2.2, '#b98a5c', 20, 0.04); b.cyl(x, z, y1 + 3, y1 + 4.4, r + 0.1, r + 2.7, '#dfe4e3', 20, 0.06); b.cyl(x, z, y1 + 4.4, y1 + 4.62, r + 2.8, r + 2.8, '#f3f4f0', 20, 0.04); b.cyl(x, z, y1 + 0.95, y1 + 1.05, r + 2.1, r + 2.1, ST, 20, 0, { cap: false });
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; b.box([x + Math.sin(a) * (r + 2.05), y1 + 0.55, z + Math.cos(a) * (r + 2.05)], [Math.cos(a), -Math.sin(a)], 0.05, 1, 0.05, ST, 0); }
  // 桁架橋
  const q = W([-55.8, 8.4]), dx = q[0] - x, dz = q[1] - z, l = Math.hypot(dx, dz), t = [dx / l, dz / l], n = [-t[1], t[0]], P = (s, o, h) => [x + t[0] * s + n[0] * o, y1 + h, z + t[1] * s + n[1] * o], s0 = r + 1.6;
  b.beam(P(s0, 0, 0), P(l, 0, 0), 2.6, 0.26, '#b98a5c', 0.04); for (let s = s0 + 0.4; s < l; s += 0.55) b.beam(P(s, -1.25, 0.14), P(s, 1.25, 0.14), 0.05, 0.02, '#8f6641', 0);
  for (const o of [-1.35, 1.35]) { for (const h of [-1.1, 0.02, 1.1, 2.7]) b.beam(P(s0, o, h), P(l, o, h), h === 1.1 ? 0.07 : 0.15, h === 1.1 ? 0.07 : 0.15, ST, 0.02); const m = 7; for (let i = 0; i <= m; i++) { const s = s0 + (l - s0) * i / m; b.box(P(s, o, 0.8), t, 0.13, 3.8, 0.13, ST, 0.02); if (i < m) { const e = s0 + (l - s0) * (i + 1) / m; b.beam(P(s, o, i % 2 ? -1.05 : 0), P(e, o, i % 2 ? 0 : -1.05), 0.09, 0.12, ST, 0); } } }
  b.beam(P(s0, 0, 2.86), P(l, 0, 2.86), 3.1, 0.12, '#e8ebe8', 0.04);
  for (const s of [l * 0.62]) { const p = P(s, 0, 0), g = heightAt(p[0], p[2]) - 1; b.box([p[0], (g + y1 - 1.1) / 2, p[2]], t, 0.9, y1 - 1.1 - g, 1.3, '#b5afa2', 0.05); }
  const e = P(l + 0.2, 0, 0.6); b.box([e[0], y1 + 0.6, e[2]], n, 2.5, 1.1, 0.1, ST, 0.03); circC(e[0], e[2], 1.1);   // 橋頭的矮門：橋面不開放走
  occluder([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => [x + a * r, z + c * r]), y0, y1 + 4);
}
