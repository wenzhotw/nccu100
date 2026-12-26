/** 教學區的地面：山坡、溪流、道路標線、廣場鋪面、樓梯、擋土牆與欄杆。 */
import * as THREE from 'three';
import { scene } from '../../../core/engine.js';
import { toon } from '../../../render/kit.js';
import { circC } from '../../../core/collision.js';
import { solidEdge, railCrossesRoad } from './collision-edges.js';
import { Batch, ccw, wall } from './batch.js';
import { BOUND, DISCS, FOOT, PADS, PATHS, RIVERS, ROADS, W, Y } from './layout.js';
import { CELL, NX, NZ, along, getField, heightAt, insidePoly, onLine, polyDistance, walkable } from './terrain.js';

export const roadById = id => ROADS.find(r => r.id === id);
const noise = (x, z) => Math.sin(x * 0.31 + Math.sin(z * 0.17) * 2) * Math.sin(z * 0.27 + Math.sin(x * 0.13) * 2);
export const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** 山坡：近路 1.5 公尺一格，遠處 3 公尺；切成小塊讓鏡頭外的不用畫 */
function hills() {
  const { h, hard } = getField(), hv = Float32Array.from(h), S = 2, B = 8, bx = Math.floor((NX - 1) / B), bz = Math.floor((NZ - 1) / B);
  const fine = (i, j) => { for (let b = Math.max(0, j * B - 3); b <= Math.min(NZ - 1, j * B + B + 3); b++) for (let a = Math.max(0, i * B - 3); a <= Math.min(NX - 1, i * B + B + 3); a++) if (hard[b * NX + a]) return true; return false; };
  const F = []; for (let j = 0; j < bz; j++) for (let i = 0; i < bx; i++) F.push(fine(i, j));
  // 粗塊的邊上，中間那個點壓到兩端的平均，跟細塊才不會有縫
  F.forEach((f, n) => { if (f) return; const i0 = (n % bx) * B, j0 = (n / bx | 0) * B; for (let a = 1; a < B; a += 2) for (const [p, q, r] of [[j0 * NX + i0 + a, -1, 1], [(j0 + B) * NX + i0 + a, -1, 1], [(j0 + a) * NX + i0, -NX, NX], [(j0 + a) * NX + i0 + B, -NX, NX]]) hv[p] = (h[p + q] + h[p + r]) / 2; });
  const C = ['#86b061', '#7aa659', '#92b96c', '#5c8a50', '#4d7a49', '#5f8350'].map(c => new THREE.Color(c)), mat = toon('#ffffff', { vertexColors: true });
  const F2 = (x, z) => ROADS.every(o => onLine(o, -x, -z)[0] > 15);   // 離路遠的是樹林，地面深一點
  const PAD = new THREE.Color('#a8a298'), onPad = (x, z) => PADS.some(p => PAVE[p.id] && insidePoly(p.poly, -x, -z));
  const tint = (k, x, z, sl) => { if (hard[k] && onPad(x, z)) return PAD; if (hard[k]) return C[0]; if (sl > 1.1) return C[4]; const n = noise(x * 1.7, z * 1.7); return sl > 0.55 || (F2(x, z) && n > -0.5) ? (n > 0 ? C[3] : C[4]) : n > 0.35 ? C[2] : n < -0.35 ? C[1] : C[0]; };
  const BIG = 4;
  for (let J = 0; J < bz; J += BIG) for (let I = 0; I < bx; I += BIG) {
    const pos = [], nor = [], col = [], idx = [], map = new Map();
    const vert = (i, j) => { const k = j * NX + i; if (map.has(k)) return map.get(k); const x = -(BOUND.x0 + i * CELL), z = -(BOUND.z0 + j * CELL), gx = (h[Math.min(k + 1, h.length - 1)] - h[Math.max(0, k - 1)]) / (2 * CELL), gz = (h[Math.min(k + NX, h.length - 1)] - h[Math.max(0, k - NX)]) / (2 * CELL), l = Math.hypot(gx, 1, gz);
      pos.push(x, hv[k], z); nor.push(gx / l, 1 / l, gz / l); const c = tint(k, x, z, Math.hypot(gx, gz)), v = 0.96 + 0.05 * noise(x * 5, z * 5); col.push(c.r * v, c.g * v, c.b * v); map.set(k, pos.length / 3 - 1); return pos.length / 3 - 1; };
    for (let j = J; j < Math.min(bz, J + BIG); j++) for (let i = I; i < Math.min(bx, I + BIG); i++) { const s = F[j * bx + i] ? 1 : S; for (let b = 0; b < B; b += s) for (let a = 0; a < B; a += s) { const p = vert(i * B + a, j * B + b), q = vert(i * B + a + s, j * B + b), r = vert(i * B + a, j * B + b + s), t = vert(i * B + a + s, j * B + b + s); idx.push(p, r, q, q, r, t); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, mat); m.name = '山坡'; m.receiveShadow = true; m.userData.noOcc = true; scene.add(m);
  }
}

/** 沿路鋪一條帶子：o0、o1 是離中心線的左右位置（右正左負），貼著地面 */
export function ribbon(b, pts, o0, o1, col, lift = 0.05, i0 = 0, i1 = pts.length - 1) {
  const n = Math.max(1, Math.ceil((o1 - o0) / 1.6));
  const at = (p, o) => { const x = p.x - p.tz * o, z = p.z + p.tx * o; return [x, Math.max(heightAt(x, z), Math.abs(o) < 3.4 ? p.y - 0.06 : -99) + lift, z]; };
  for (let i = i0; i < i1; i++) for (let k = 0; k < n; k++) { const a = o0 + (o1 - o0) * k / n, c = o0 + (o1 - o0) * (k + 1) / n; b.quad(at(pts[i], c), at(pts[i + 1], c), at(pts[i + 1], a), at(pts[i], a), typeof col === 'function' ? col(i, k) : col); }
}
/** 路上某點往旁邊 o 公尺 */
export const side = (p, o) => [p.x - p.tz * o, p.z + p.tx * o];

function roads() {
  const b = new Batch(), line = new Batch(), CURB = '#d8d2c4';
  for (const r of ROADS) {
    const pts = along(r, 1.5), main = r.id === '環山一道' || r.id === '渡賢橋';
    ribbon(b, pts, -r.hw, r.hw, i => (noise(pts[i].x, pts[i].z) > 0.45 ? '#7d8088' : '#787b84'), main ? 0.09 : 0.06);
    const L = main ? 0.13 : 0.1;
    if (main) {
      for (let i = 0; i + 1 < pts.length; i++) { const s = pts[i].s, solid = (s > 44 && s < 120) || (s > 172 && s < 214) || s > 330; if (solid) { ribbon(line, pts, -0.17, -0.07, '#eeb544', L, i, i + 1); ribbon(line, pts, 0.07, 0.17, '#eeb544', L, i, i + 1); } else if (i % 4 < 2) ribbon(line, pts, -0.07, 0.07, '#eeb544', L, i, i + 1); }
      for (const s of [-1, 1]) ribbon(line, pts, s > 0 ? r.hw - 0.36 : -r.hw + 0.22, s > 0 ? r.hw - 0.22 : -r.hw + 0.36, s > 0 ? '#f4f0e6' : '#d2584a', L + 0.05);
    } else if (r.hw > 2.5) for (let i = 1; i + 1 < pts.length; i += 3) ribbon(line, pts, -0.07, 0.07, '#f4f0e6', L, i, i + 1);
    // 路緣石：沒有接到別條路的地方才有
    for (const s of [-1, 1]) for (let i = 0; i + 1 < pts.length; i++) {
      const [x, z] = side(pts[i], s * (r.hw + 0.5)); if (ROADS.some(o => o !== r && onLine(o, -x, -z)[0] < o.hw + 0.7)) continue;
      const p = side(pts[i], s * (r.hw + 0.12)), q = side(pts[i + 1], s * (r.hw + 0.12)), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, y = (heightAt(...p) + heightAt(...q)) / 2;
      b.beam([p[0], heightAt(...p) + 0.06, p[1]], [q[0], heightAt(...q) + 0.06, q[1]], 0.24, 0.26, i % 2 ? CURB : '#cfc8b8', 0); void l; void y;
    }
  }
  // 橋和環山一道轉折處補一塊路面，兩段鋪面之間不露草地
  { const p = along(roadById('環山一道'), 1.5)[0], e = (o, u) => { const [x, z] = side(p, o); return [x + p.tx * u, p.y + 0.085 + u * 0.13, z + p.tz * u]; }; b.quad(e(3.3, -0.9), e(3.3, 0.5), e(-3.3, 0.5), e(-3.3, -0.9), '#7a7d86'); }
  // 路面大字「慢」與斑馬線
  const main = along(roadById('環山一道'), 1.5);
  for (const s0 of [66, 132, 200]) { const i = main.findIndex(p => p.s > s0); for (let k = -4; k <= 4; k++) { const p = main[i], c = [p.x + p.tx * 0, p.z]; const o = k * 0.7; const A = side(p, o - 0.2), B = side(p, o + 0.2), y = heightAt(p.x, p.z) + 0.15, e = 1.1; const q = main[i + 1]; const A2 = side(q, o - 0.2), B2 = side(q, o + 0.2), y2 = heightAt(q.x, q.z) + 0.15; line.quad([B[0], y, B[1]], [B2[0], y2, B2[1]], [A2[0], y2, A2[1]], [A[0], y, A[1]], '#f7f3e8'); void c; void e; } }
  b.build('道路', { shadow: false }); line.build('標線', { shadow: false });
}

/** 有多邊形的鋪面：切成 0.75 到 1.5 公尺的小格貼著地面。pick(x, z) 給顏色 */
export function paving(b, poly0, pick, size = 0.8, lift = 0.075, skip0 = () => false, ax = [1, 0], sz = size, level = null) {
  // ax：磚縫的方向。先轉到磚縫的座標切格子，再轉回來
  const [c0, s0] = ax, to = p => [p[0] * c0 + p[1] * s0, -p[0] * s0 + p[1] * c0], back = (u, v) => [u * c0 - v * s0, u * s0 + v * c0], poly = poly0.map(to), skip = (u, v) => skip0(...back(u, v));
  const xs = poly.map(p => p[0]), zs = poly.map(p => p[1]);
  const clip = (P, x0, x1, z0, z1) => { let q = P; for (const [k, v, s] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) { const r = []; for (let i = 0; i < q.length; i++) { const a = q[i], c = q[(i + 1) % q.length], da = (a[k] - v) * s, dc = (c[k] - v) * s; if (da >= 0) r.push(a); if (da * dc < 0) { const t = da / (da - dc); r.push([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]); } } q = r; if (!q.length) break; } return q; };
  for (let x = Math.floor(Math.min(...xs) / size) * size; x < Math.max(...xs); x += size) for (let z = Math.floor(Math.min(...zs) / sz) * sz; z < Math.max(...zs); z += sz) {
    if (skip(x + size / 2, z + sz / 2)) continue;
    const q = clip(poly, x, x + size, z, z + sz); if (q.length < 3) continue; const p = ccw(q.map(a => back(...a))), c = pick(...back(x + size / 2, z + sz / 2), Math.round(x / size), Math.round(z / sz)), v = p.map(a => [a[0], heightAt(a[0], a[1]) + lift, a[1]]);
    if (level !== null) { if (v.some(q => Math.abs(q[1] - lift - level) > 0.3)) continue; v.forEach(q => { q[1] = level + lift; }); }   // 平臺一律水平，被坡面切到的格子不鋪
    for (let i = 1; i + 1 < v.length; i++) b.quad(v[0], v[i], v[i + 1], v[i + 1], c);
  }
}
const G = poly => poly.map(W);
const PAVE = {
  // 細磚：每塊約 0.8 × 0.4，橘紅與深灰一帶一帶交錯，中軸是深色碎石
  // 百年樓廣場：深灰與橘紅磚相間的長條（照片）
  百年廣場: (x, z, i, j) => { const h = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1, u = ((Math.floor(i / 4) % 4) + 4) % 4, v = ((Math.floor(j / 9) % 2) + 2) % 2, m = ((j % 36) + 36) % 36 < 2; if (m) return h < 0.3 ? '#8d8a88' : '#5a5a60'; return u === 0 || (v && u === 2) ? ['#b3694c', '#bf7657', '#c98363'][Math.floor(h * 3)] : ['#77767c', '#828187', '#8d8c92'][Math.floor(h * 3)]; },
  百年樓: () => '#a9a49b', 圓形廣場: (x, z) => { const [cx, cz] = W([21, -1]), d = Math.hypot(x + 0.5 - cx, z + 0.5 - cz); return d < 1.6 ? '#c97a58' : d < 3.4 ? '#cfc6b4' : '#b86a4c'; },
  小圓廣場: (x, z) => { const [cx, cz] = W([5.4, 3.4]); return Math.hypot(x + 0.5 - cx, z + 0.5 - cz) < 2 ? '#c97a58' : '#cfc6b4'; },
  // 停車場：草磚
  道藩樓停車場: (x, z, i, j) => ((i + j) % 2 ? '#8ea873' : '#a9a69a'), 道藩樓: (x, z) => ((Math.round(x) + Math.round(z)) % 5 ? '#b3aca0' : '#a89f92'), 道藩樓南段: () => '#b3aca0',
  傳播學院: (x, z) => ((Math.round(x) + Math.round(z)) % 4 ? '#bdb6a8' : '#aea696'),
  季陶樓: (x, z) => (Math.round(z) % 4 ? '#c0b9ab' : '#b3aa9a'), 季陶樓前停車場: () => '#85878d',
  國際大樓: (x, z) => ((Math.round(x) + Math.round(z)) % 2 ? '#a5a5a8' : '#9a9a9f'),
  大禮堂: (x, z) => (Math.round(x + z) % 5 ? '#c4b9a6' : '#b7a88f'), 藝文中心: (x, z) => (Math.round(x - z) % 4 ? '#cdb494' : '#c0a27f'),
  銅像廣場: (x, z) => { const [cx, cz] = W([-193, 115]), d = Math.hypot(x + 0.5 - cx, z + 0.5 - cz); return d < 3.4 ? '#cfcac0' : '#b6afa3'; },
};
const RAIL = '#c9c5bb';
function pads() {
  const b = new Batch(), edge = new Batch(), foot = Object.values(FOOT).map(G);
  const onRoad = (x, z) => ROADS.some(o => onLine(o, -x, -z)[0] < o.hw + 0.35);
  for (const p of PADS) {
    const g = ccw(G(p.poly)); if (PAVE[p.id] && !DISCS.some(q => p.id.includes('圓') && q)) paving(b, g, PAVE[p.id], p.brick ? 0.4 : 0.8, 0.075, (x, z) => onRoad(x, z) || foot.some(f => insidePoly(f, x, z) && polyDistance(f, x, z) === 0 && f.every(q => Math.hypot(q[0] - x, q[1] - z) > 1.6)), p.ax, p.brick ? 0.84 : 0.8, Y(p.e));
    // 四周：外面高就做擋土牆，外面低就做欄杆，走得過去的地方留空
    if (p.plain) continue;
    const y = Y(p.e);
    g.forEach((a, i) => { const c = g[(i + 1) % g.length], w = wall(edge, a, c, true), wi = wall(edge, c, a), n = Math.max(1, Math.round(w.len / 1.6));
      for (let k = 0; k < n; k++) { const u0 = w.len * k / n, u1 = w.len * (k + 1) / n, m = (u0 + u1) / 2, near = w.P(m, 1.3), far = w.P(m, p.m + 1.4), at = w.P(m, 0), here = heightAt(...w.P(m, -1.6));
        if (Math.abs(here - y) > 0.4 || PATHS.some(path => onLine(path, -at[0], -at[1])[0] < path.hw + 0.45) || onRoad(...near) || onRoad(...at) || foot.some(f => polyDistance(f, ...at) < 0.8)) continue;
        const d = heightAt(...far) - y, open = walkable(...near) && walkable(...far);
        if (d > 1.4 && !open) { const H = Math.min(2.6, d * 0.62); solidEdge(w.P(u0, 0.3), w.P(u1, 0.3), 0.6, y + H + 0.14); w.box(u0, u1, y - 0.4, y + H, 0.1, 0.5, k % 2 ? '#a9a498' : '#b2ad9f', 0); for (let r = 0; r < H - 0.3; r += 0.55) wi.pane(wi.len - u1 + 0.1, wi.len - u0 - 0.1, y + r + 0.08, y + r + 0.44, -0.085, (k + Math.round(r / 0.55)) % 3 ? '#b9b3a4' : '#a7a191'); w.box(u0, u1, y + H, y + H + 0.14, -0.04, 0.6, '#d3cdbe', 0); }
        else if (d < -0.9 && !open) { solidEdge(w.P(u0, 0.13), w.P(u1, 0.13), 0.58, y + 0.98); { const D = Math.min(6.5, 0.8 - d * 0.75); w.box(u0, u1, y - D, y + 0.14, -0.1, 0.3, k % 2 ? '#aba699' : '#b2ada0', 0); for (let r = 0.7; r < D - 0.4; r += 0.8) w.pane(u0 + 0.08, u1 - 0.08, y - r - 0.56, y - r, 0.315, (k + Math.round(r / 0.8)) % 3 ? '#b9b4a6' : '#a5a093'); w.box(u0, u1, y - 0.02, y + 0.18, -0.16, 0.42, '#d3cdbe', 0.03); } w.box(u0, u1, y + 0.9, y + 0.98, 0.02, 0.1, RAIL, 0.02); w.box(u0, u1, y + 0.5, y + 0.55, 0.03, 0.09, RAIL, 0); w.box(u0, u0 + 0.09, y, y + 0.95, 0.02, 0.11, RAIL, 0.02); }
      } });
  }
  // 圓形廣場：抬高的圓臺、同心圓紅磚，背後一道同高的弧形矮牆
  for (const q of DISCS) { const [x, z] = W([q.x, q.z]), y = Y(q.y); for (let i = 0; i < q.n; i++) { const R0 = q.r - i * q.run, t = y + (i + 1) * q.rise; edge.cyl(x, z, y - 0.8, t, R0, R0, i % 2 ? '#c9c1b0' : '#d6cfbf', 44, 0.03); }
    const top = y + q.n * q.rise, R1 = q.r - (q.n - 1) * q.run - 0.35; ['#9c5a48', '#b5afa3', '#a5604c', '#9c5a48', '#b5afa3', '#a5604c'].forEach((c, k) => b.cyl(x, z, top, top + 0.015 + k * 0.02, R1 * (1 - k / 6), R1 * (1 - k / 6), c, 40, 0));
    const a0 = q.r > 4 ? Math.PI * 0.62 : Math.PI * 0.7, a1 = q.r > 4 ? Math.PI * 1.38 : Math.PI * 1.35, rw = q.r + 1.1, base = Math.min(y, heightAt(x, z - rw));
    for (let i = 0; i < 26; i++) { const p = (k, h) => { const a = a0 + (a1 - a0) * k / 26; return [x + Math.sin(a) * (rw - 0.2), h, z + Math.cos(a) * (rw - 0.2)]; }, m = (base + y + 0.05) / 2, H = y + 2.05 - base; edge.beam(p(i, m), p(i + 1, m), 0.4, H, i % 2 ? '#b4ae9f' : '#bbb5a6', 0); edge.beam(p(i, y + 1.13), p(i + 1, y + 1.13), 0.58, 0.16, '#d6d0c1', 0.025); } for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; circC(x + Math.sin(a) * (rw - 0.2), z + Math.cos(a) * (rw - 0.2), 0.5); } }
  b.build('廣場鋪面', { shadow: false }); edge.build('平臺邊緣');
}

/** 步道與樓梯。樓梯的地面是斜坡，上面疊一階一階的踏步 */
function paths() {
  const b = new Batch();
  for (const p of PATHS) {
    if (p.id === '銅像臺階') continue;
    const pts = along(p, p.step ? 0.36 : 1);
    if (!p.step) { for (let i = 0; i + 1 < pts.length; i++) if (!DISCS.some(q => [pts[i], pts[i + 1]].some(k => Math.hypot(k.x + q.x, k.z + q.z) < q.r - 0.3))) ribbon(b, pts, -p.hw, p.hw, i % 4 ? '#c5bdad' : '#b5ab99', 0.07, i, i + 1); continue; }
    for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], c = pts[i + 1], up = c.y > a.y, y = Math.max(a.y, c.y), l = Math.hypot(c.x - a.x, c.z - a.z); if (Math.abs(c.y - a.y) < 0.02) { ribbon(b, pts, -p.hw, p.hw, '#c9c3b7', 0.06, i, i + 1); continue; }
      const t = [-a.tz, a.tx]; b.box([(a.x + c.x) / 2, y - 0.1, (a.z + c.z) / 2], t, p.hw * 2 + 0.3, 0.44, l + 0.03, i % 2 ? '#c9c3b7' : '#c1baac', 0); b.box([(up ? a.x : c.x), y + 0.125, (up ? a.z : c.z)], t, p.hw * 2, 0.03, 0.07, '#8f8a80', 0); }
    // 傳播學院階梯靠山側：跟著往上斜的混凝土矮牆與花臺
    if (p.id === '傳播學院階梯') for (let i = 9; i + 3 < pts.length; i += 3) { const a = pts[i], c = pts[i + 3], q = side(a, 2.75), w = side(c, 2.75), h = 0.95; solidEdge(q, w, 0.5, Math.max(a.y, c.y) + h + 0.23); b.beam([q[0], a.y + h / 2 - 0.4, q[1]], [w[0], c.y + h / 2 - 0.4, w[1]], 0.34, h + 1, i % 2 ? '#aca698' : '#b4aea0', 0); b.beam([q[0], a.y + h + 0.16, q[1]], [w[0], c.y + h + 0.16, w[1]], 0.5, 0.14, '#cfc9ba', 0.03); const e = side(a, 3.5); if (i % 2) b.cyl(e[0], e[1], a.y + 0.6, a.y + 1.95, 0.72, 0.36, i % 4 === 1 ? '#5d9450' : '#76a85a', 7, 0.04); }
    // 兩側石砌邊與扶手
    for (const s of [-1, 1]) for (let i = 0; i + 4 < pts.length; i += 4) { const a = pts[i], c = pts[i + 4], q = side(a, s * (p.hw + 0.2)), w = side(c, s * (p.hw + 0.2)), y = Math.max(a.y, c.y), l = Math.hypot(w[0] - q[0], w[1] - q[1]) || 1, t = [(w[0] - q[0]) / l, (w[1] - q[1]) / l]; if (railCrossesRoad(q, w, a.y, c.y, ROADS, onLine, Y)) continue; solidEdge(q, w, 0.36, y + 1.32); b.beam([q[0], a.y - 0.14, q[1]], [w[0], c.y - 0.14, w[1]], 0.36, 0.9, '#b7b0a2', 0.03); void y; void l; b.box([q[0], a.y + 0.75, q[1]], t, 0.07, 1.1, 0.07, '#d9d7d0', 0.02);
      b.beam([q[0], a.y + 1.28, q[1]], [w[0], c.y + 1.28, w[1]], 0.08, 0.08, '#d9d7d0', 0.02); b.beam([q[0], a.y + 0.85, q[1]], [w[0], c.y + 0.85, w[1]], 0.05, 0.05, '#d9d7d0', 0); }
  }
  b.build('步道與樓梯');
}

/** 路旁邊坡：靠山那側的菱格擋土牆 */
function roadWalls() {
  const b = new Batch(), pts = along(roadById('環山一道'), 1.8), F = 7;
  for (const s of [-1, 1]) for (let i = 2; i + 1 < pts.length - 2; i++) {
    const p = pts[i], q = pts[i + 1], c = side(p, s * F), d = side(q, s * F), HH = k => { let a = 0, n = 0; for (let j = Math.max(0, k - 4); j <= Math.min(pts.length - 1, k + 4); j++) { a += Math.min(2.5, (heightAt(...side(pts[j], s * 11.5)) - pts[j].y) * 0.55); n++; } return a / n; }, H = HH(i), H1 = HH(i + 1);   // 牆高取前後平均，頂緣才會順著坡走
    if (H < 0.7 || PADS.some(o => o.walk && polyDistance(o.poly, -c[0], -c[1]) < 1.4) || [...ROADS.slice(2), ...PATHS].some(o => onLine(o, -c[0], -c[1])[0] < o.flat + 1.2) || (s < 0 && p.s < 62)) continue;
    const l = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1, t = [(d[0] - c[0]) / l, (d[1] - c[1]) / l], m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2], y = (p.y + q.y) / 2;
    solidEdge(c, d, 0.56, Math.max(p.y + H, q.y + H1) + 0.15);
    b.beam([c[0], p.y + H / 2 - 0.3, c[1]], [d[0], q.y + H / 2 - 0.3, d[1]], 0.42, H + 0.6, '#a39e90', 0);
    const f = -s * 0.24, nx = -t[1] * f * -1, nz = t[0] * f * -1; const n = [side(p, s * (F - 0.24)), side(q, s * (F - 0.24))]; void nx; void nz;
    for (let r = 0; r * 0.6 + 0.5 < H; r++) for (let k = 0; k < 2; k++) { const u = (k + 0.5 + (r % 2) * 0.25 - 0.12) / 2, cx = n[0][0] + (n[1][0] - n[0][0]) * u, cz = n[0][1] + (n[1][1] - n[0][1]) * u; b.box([cx, y + 0.3 + r * 0.6, cz], t, l / 2 - 0.14, 0.46, 0.1, (i + k + r) % 3 ? '#b8b2a2' : '#c5bfae', 0); }
    b.beam([c[0], p.y + H + 0.06, c[1]], [d[0], q.y + H1 + 0.06, d[1]], 0.56, 0.18, '#d2ccbc', 0.025);
    // 牆頂到山坡之間補一片草
    const g0 = side(p, s * (F + 0.1)), g1 = side(q, s * (F + 0.1)), g2 = side(q, s * 10.6), g3 = side(p, s * 10.6), v = [[g0[0], y + H, g0[1]], [g1[0], y + H, g1[1]], [g2[0], Math.max(y + H, heightAt(...g2)) + 0.05, g2[1]], [g3[0], Math.max(y + H, heightAt(...g3)) + 0.05, g3[1]]];
    b.quad(...(s > 0 ? [v[3], v[2], v[1], v[0]] : v), i % 2 ? '#86b85b' : '#8fbf62');
  }
  // 路和平臺的高低差：路肩外面馬上掉下去（或高起來）的地方，用直立的牆收邊
  const P1 = along(roadById('環山一道'), 1.2);
  for (const s of [-1, 1]) for (let i = 1; i + 1 < P1.length; i++) {
    const p = P1[i], q = P1[i + 1], c = side(p, s * 4.6), d = side(q, s * 4.6), o = side(p, s * 6.6), pad = PADS.find(k => k.walk && polyDistance(k.poly, -c[0], -c[1]) === 0); if (!pad || [...ROADS.slice(2), ...PATHS].some(k => onLine(k, -c[0], -c[1])[0] < k.hw + 0.7)) continue;
    const dy = heightAt(...o) - p.y; if (Math.abs(dy) < 0.6) continue; const t = [p.tx, p.tz], m0 = Math.min(p.y, p.y + dy) - 0.6, m1 = Math.max(p.y, p.y + dy), l = Math.hypot(d[0] - c[0], d[1] - c[1]);
    solidEdge(c, d, 0.62, dy < 0 ? Math.max(p.y, q.y) + 1.04 : m1 + 0.17);
    b.box([(c[0] + d[0]) / 2, (m0 + m1) / 2, (c[1] + d[1]) / 2], t, l + 0.05, m1 - m0, 0.5, i % 2 ? '#b5afa1' : '#bcb6a8', 0); b.beam([c[0], m1 + 0.08 + (dy < 0 ? 0 : 0), c[1]], [d[0], m1 + 0.08 + (dy < 0 ? q.y - p.y : 0), d[1]], 0.62, 0.18, '#d6d0c1', 0.03);
    if (dy < 0) { for (const h of [0.55, 1.0]) b.beam([c[0], p.y + h, c[1]], [d[0], q.y + h, d[1]], 0.07, 0.07, RAIL, 0.02); if (i % 2) b.box([c[0], p.y + 0.55, c[1]], t, 0.08, 1, 0.08, RAIL, 0.02); }
  }
  b.build('路旁擋土牆');
}

function water() {
  const b = new Batch();
  for (const r of RIVERS) { const pts = along(r, 3), hw = r.hw + 2.4; for (let i = 0; i + 1 < pts.length; i++) for (const [o0, o1, c, up] of [[-hw, hw, '#74bccd', r.id === '景美溪' ? 0.02 : 0], ...(i % 5 < 2 ? [[-hw * 0.3, -hw * 0.3 + 0.22, '#c4e9ee', 0.05]] : []), ...(i % 7 < 3 ? [[hw * 0.28, hw * 0.28 + 0.18, '#a9dce5', 0.05]] : []), ...((i + 3) % 6 < 2 ? [[hw * 0.02, hw * 0.02 + 0.16, '#a9dce5', 0.05]] : [])]) { const a = pts[i], c2 = pts[i + 1], A = side(a, o0), B = side(a, o1), C = side(c2, o1), D = side(c2, o0), y = a.y - 0.75 + up, z = c2.y - 0.75 + up; b.quad([B[0], y, B[1]], [C[0], z, C[1]], [D[0], z, D[1]], [A[0], y, A[1]], c); } }
  b.build('溪流', { shadow: false });
}

/** 渡賢橋：白色欄杆（長方形開口）與橋身 */
function bridge() {
  const b = new Batch(), pts = along(roadById('渡賢橋'), 1.8);
  for (const s of [-1, 1]) for (let i = 0; i + 1 < pts.length; i++) {
    const c = side(pts[i], s * 3.75), d = side(pts[i + 1], s * 3.75), l = Math.hypot(d[0] - c[0], d[1] - c[1]), t = [(d[0] - c[0]) / l, (d[1] - c[1]) / l], m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2], y = (pts[i].y + pts[i + 1].y) / 2;
    solidEdge(c, d, 0.34, y + 1.12);
    b.box([m[0], y - 1.1, m[1]], t, l + 0.05, 2.2, 0.7, '#c9c6bd', 0.05); b.box([m[0], y + 0.18, m[1]], t, l + 0.05, 0.36, 0.34, '#eceae2', 0); b.box([m[0], y + 1.02, m[1]], t, l + 0.05, 0.2, 0.34, '#f4f2ea', 0.012); b.box([c[0], y + 0.55, c[1]], t, 0.42, 1.1, 0.36, '#f0eee6', 0);
  }
  // 過橋後靠溪側的白欄杆再延伸一段，接到木棧道
  const ext = along(roadById('環山一道'), 1.8).filter(p => p.s < 9.4);
  for (let i = 0; i + 1 < ext.length; i++) { const c = side(ext[i], 3.95), d = side(ext[i + 1], 3.95), t = [ext[i].tx, ext[i].tz]; solidEdge(c, d, 0.34, Math.max(ext[i].y, ext[i + 1].y) + 1.12); for (const [h, w, e] of [[0.15, 0.32, 0.34], [1.02, 0.2, 0.34]]) b.beam([c[0], ext[i].y + h, c[1]], [d[0], ext[i + 1].y + h, d[1]], e, w, '#f0eee6', 0); b.box([c[0], ext[i].y + 0.55, c[1]], t, 0.4, 1.1, 0.36, '#f4f2ea', 0); }
  b.build('渡賢橋');
}

export function buildGround() { hills(); water(); roads(); pads(); paths(); roadWalls(); bridge(); }
