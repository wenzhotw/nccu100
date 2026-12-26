/**
 * 把一整棟的牆、窗、梁柱合併成兩個網格：一個上色（頂點顏色），一個描邊。
 * 一棟樓有幾百個零件，分開畫手機會跑不動；合併後一棟只要兩次繪製。
 */
import * as THREE from 'three';
import { OUT, toon } from '../../../render/kit.js';
import { scene } from '../../../core/engine.js';

const rgb = new Map();
const color = c => { if (!rgb.has(c)) { const k = new THREE.Color(c); rgb.set(c, [k.r, k.g, k.b]); } return rgb.get(c); };
export const PAINT = () => toon('#ffffff', { vertexColors: true });

export class Batch {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.out = []; }
  tri(a, b, c, n, col) { this.pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) { this.nor.push(...n); this.col.push(...col); } }
  /** 四邊形，頂點逆時針（從外面看） */
  quad(a, b, c, d, col) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(x => x / l);
    const k = color(col); this.tri(a, b, c, n, k); this.tri(a, c, d, n, k);
  }
  /** 任意方向的方塊。o 中心，t 長邊方向（水平單位向量 [x, z]），sx 沿 t、sy 高、sz 厚；out 描邊粗細 */
  box(o, t, sx, sy, sz, col, out = 0.05, back = true) {
    this.#hull(o, t, sx / 2, sy / 2, sz / 2, col, back);
    if (out) this.#hull(o, t, sx / 2 + out, sy / 2 + out, sz / 2 + out, null);
  }
  #hull([x, y, z], [tx, tz], a, b, c, col, back = true) {
    const p = (i, j, k) => [x + tx * a * i - tz * c * k, y + b * j, z + tz * a * i + tx * c * k];
    const F = [[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]];
    if (!back) F.splice(1, 1);   // 貼著牆的那一面看不到，不畫
    for (const f of F) { const q = f.map(v => p(...v)); if (col) this.quad(...q, col); else this.out.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]); }
  }
  /** 整理繞向，方便再丟給 offset() */
  wind(p) { return ccw(p); }
  /** 斜的方塊：從 p 到 q（各 [x, y, z]，y 是中心高度），兩端垂直。斜屋頂、斜扶手用 */
  beam(p, q, w, h, col, out = 0.03) {
    const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, t = [(q[0] - p[0]) / l, (q[2] - p[2]) / l], n = [-t[1], t[0]];
    const mk = (e, c) => { const a = [p[0] - t[0] * e, p[1], p[2] - t[1] * e], b = [q[0] + t[0] * e, q[1], q[2] + t[1] * e], W = w / 2 + e, H = h / 2 + e; const v = (o, s, y) => [o[0] + n[0] * W * s, o[1] + H * y, o[2] + n[1] * W * s];
      const F = [[v(a, 1, -1), v(b, 1, -1), v(b, 1, 1), v(a, 1, 1)], [v(b, -1, -1), v(a, -1, -1), v(a, -1, 1), v(b, -1, 1)], [v(a, 1, 1), v(b, 1, 1), v(b, -1, 1), v(a, -1, 1)], [v(a, -1, -1), v(b, -1, -1), v(b, 1, -1), v(a, 1, -1)], [v(b, 1, -1), v(b, -1, -1), v(b, -1, 1), v(b, 1, 1)], [v(a, -1, -1), v(a, 1, -1), v(a, 1, 1), v(a, -1, 1)]];
      for (const f of F) if (c) this.quad(...f, c); else this.out.push(...f[0], ...f[1], ...f[2], ...f[0], ...f[2], ...f[3]); };
    mk(0, col); if (out) mk(out, null);
  }
  /** 任意幾何（雕像這類有機造型）。m 是 Matrix4；描邊沿法線往外推 */
  geo(g, m, col, out = 0.04) {
    const k = color(col), e = g.index ? g.toNonIndexed() : g.clone(); e.applyMatrix4(m); const a = e.attributes.position, n = e.attributes.normal;
    for (let i = 0; i < a.count; i++) { this.pos.push(a.getX(i), a.getY(i), a.getZ(i)); this.nor.push(n.getX(i), n.getY(i), n.getZ(i)); this.col.push(...k); if (out) this.out.push(a.getX(i) + n.getX(i) * out, a.getY(i) + n.getY(i) * out, a.getZ(i) + n.getZ(i) * out); }
  }
  /** 立面上的平板：shape 是 THREE.Shape（x 沿牆、y 往上），原點放在牆的 u、y，厚 depth */
  plate(f, u, y, shape, depth, d, col, out = 0.05) {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 16 }), [x, z] = f.P(u, d), m = new THREE.Matrix4().makeRotationY(f.yaw).setPosition(x, y, z); this.geo(g, m, col, 0);
    if (out) { const p = shape.getPoints(16).map(a => [a.x, a.y]); if (Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 1e-4) p.pop(); const v = p.map(a => new THREE.Vector2(...a)); if (THREE.ShapeUtils.area(v) < 0) p.reverse(); const q = offset([...p].map(a => [a[0], -a[1]]), out).map(a => new THREE.Vector2(a[0], -a[1])), h = new THREE.ExtrudeGeometry(new THREE.Shape(q), { depth: depth + out * 2, bevelEnabled: false }), e = h.index ? h.toNonIndexed() : h; const [x2, z2] = f.P(u, d - out); e.applyMatrix4(new THREE.Matrix4().makeRotationY(f.yaw).setPosition(x2, y, z2)); this.out.push(...e.attributes.position.array); }
  }
  /** 多邊形柱體（遊戲座標 [x, z]）。top 不同於牆色時另外給 */
  prism(poly, y0, y1, col, { top = col, out = 0.07, cap = true } = {}) {
    const p = ccw(poly), n = p.length;
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col); }
    if (cap) this.cap(p, y1, top);
    if (out) {
      const q = offset(p, out);
      for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; this.out.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1 + out, b[1], a[0], y0, a[1], b[0], y1 + out, b[1], a[0], y1 + out, a[1]); }
      for (const [i, j, k] of tris(q)) this.out.push(q[i][0], y1 + out, q[i][1], q[j][0], y1 + out, q[j][1], q[k][0], y1 + out, q[k][1]);
    }
  }
  cap(poly, y, col) { const p = ccw(poly), k = color(col); for (const [a, b, c] of tris(p)) this.tri([p[a][0], y, p[a][1]], [p[b][0], y, p[b][1]], [p[c][0], y, p[c][1]], [0, 1, 0], k); }
  /** 圓柱或圓錐台；r0 下、r1 上 */
  cyl(x, z, y0, y1, r0, r1, col, seg = 12, out = 0.05, { cap = true, a0 = 0, a1 = Math.PI * 2 } = {}) {
    const k = color(col), at = (i, r) => { const a = a0 + (a1 - a0) * i / seg; return [x + Math.sin(a) * r, z + Math.cos(a) * r, Math.sin(a), Math.cos(a)]; };
    const ring = (R0, R1, Y0, Y1, c) => { for (let i = 0; i < seg; i++) { const a = at(i, R0), b = at(i + 1, R0), d = at(i, R1), e = at(i + 1, R1); const v = [[a[0], Y0, a[1]], [b[0], Y0, b[1]], [e[0], Y1, e[1]], [d[0], Y1, d[1]]];
      if (!c) { this.out.push(...v[0], ...v[1], ...v[2], ...v[0], ...v[2], ...v[3]); continue; }
      const m = [[a[2], 0, a[3]], [b[2], 0, b[3]], [b[2], 0, b[3]], [a[2], 0, a[3]]]; for (const j of [0, 1, 2, 0, 2, 3]) { this.pos.push(...v[j]); this.nor.push(...m[j]); this.col.push(...k); } } };
    ring(r0, r1, y0, y1, true); if (out) ring(r0 + out, r1 + out, y0 - out, y1 + out, false);
    if (cap) for (let i = 0; i < seg; i++) { const a = at(i, r1), b = at(i + 1, r1); this.tri([x, y1, z], [a[0], y1, a[1]], [b[0], y1, b[1]], [0, 1, 0], k); if (out) { const q = at(i, r1 + out), w = at(i + 1, r1 + out); this.out.push(x, y1 + out, z, q[0], y1 + out, q[1], w[0], y1 + out, w[1]); } }
  }
  /** 完成：加進場景。shadow=false 給地面鋪面用 */
  build(name, { shadow = true, mat = PAINT(), parent = scene } = {}) {
    const g = new THREE.Group(); g.name = name; g.userData.noOcc = true;
    const add = (arr, m) => { const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); if (m !== OUT) { e.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); e.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); }
      const o = new THREE.Mesh(e, m); o.castShadow = shadow && m !== OUT; o.receiveShadow = m !== OUT; g.add(o); return o; };
    if (this.pos.length) add(this.pos, mat); if (this.out.length) add(this.out, OUT);
    parent.add(g); this.pos = this.nor = this.col = this.out = null; return g;
  }
}
const area = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
/** 統一繞向：從上往下看，讓牆的正面朝外 */
export const ccw = p => (area(p) < 0 ? p : [...p].reverse());
const tris = p => { const v = p.map(a => new THREE.Vector2(a[0], a[1])); return THREE.ShapeUtils.triangulateShape(v, []).map(([a, b, c]) => { const s = (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0]); return s < 0 ? [a, b, c] : [a, c, b]; }); };
/** 多邊形往外推 t（ccw() 整理過的繞向） */
export function offset(p, t) {
  const n = p.length, N = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  return p.map((q, i) => { const a = N(p[(i + n - 1) % n], q), b = N(q, p[(i + 1) % n]); let m = [a[0] + b[0], a[1] + b[1]]; const d = m[0] * a[0] + m[1] * a[1]; const k = t / Math.max(0.35, d); return [q[0] + m[0] * k, q[1] + m[1] * k]; });
}
/** 牆面座標：u 沿牆（0 到 len）、y 高度、d 往外。回傳方便擺零件的函式 */
export function wall(b, a, c, solid = false) {   // solid：前後都看得到的欄杆、矮牆，背面也要畫
  const len = Math.hypot(c[0] - a[0], c[1] - a[1]), t = [(c[0] - a[0]) / len, (c[1] - a[1]) / len], n = [-t[1], t[0]];
  const P = (u, d) => [a[0] + t[0] * u + n[0] * d, a[1] + t[1] * u + n[1] * d];
  return { len, t, n, a, P, yaw: Math.atan2(n[0], n[1]),
    box(u0, u1, y0, y1, d0, d1, col, out = 0.03) { const [x, z] = P((u0 + u1) / 2, (d0 + d1) / 2); b.box([x, (y0 + y1) / 2, z], t, u1 - u0, y1 - y0, d1 - d0, col, out, solid || d0 > 0.06 || d0 < -0.2); },
    pane(u0, u1, y0, y1, d, col) { const p = P(u0, d), q = P(u1, d); b.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], col); } };
}
