/**
 * 彎曲的道路、步道、溪流、堤防用的長條面。
 * 給一條折線，先順成平滑的曲線，再往兩邊推出寬度，做成一整片連續的面，轉彎處不會有缺角或重疊。
 */
import * as THREE from 'three';
import { scene } from '../../core/engine.js';
import { toon } from '../../render/kit.js';

/** 折線順成平滑曲線，每隔 step 公尺一點。回傳 [{ x, z, nx, nz, s }]，n 是往前走的左手邊 */
export function smooth(pts, step = 1.6) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  c.arcLengthDivisions = pts.length * 60;
  const L = c.getLength(), n = Math.max(1, Math.round(L / step)), out = [];
  for (let i = 0; i <= n; i++) { const u = i / n, p = c.getPointAt(u), t = c.getTangentAt(u), l = Math.hypot(t.x, t.z) || 1; out.push({ x: p.x, z: p.z, nx: -t.z / l, nz: t.x / l, s: L * u }); }
  return out;
}
export const at = (p, d) => [p.x + p.nx * d, p.z + p.nz * d];

/** 收集很多長條，最後同顏色併成一個網格 */
export class Strips {
  constructor(name) { this.name = name; this.m = new Map(); }
  #arr(c) { if (!this.m.has(c)) this.m.set(c, []); return this.m.get(c); }
  quad(a, b, c, d, col) { const v = this.#arr(col); const up = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]); v.push(...(up < 0 ? [...a, ...b, ...c, ...a, ...c, ...d] : [...a, ...c, ...b, ...a, ...d, ...c])); }
  /** 線的 d0 到 d1（左正右負）之間鋪一條；y 可以是數字或 p => 高度；from、to 是沿線範圍 */
  band(line, d0, d1, y, col, from = -1, to = 1e9) {
    const Y = typeof y === 'function' ? y : () => y;
    for (let i = 0; i + 1 < line.length; i++) { const p = line[i], q = line[i + 1]; if (q.s <= from || p.s >= to) continue;
      const a = at(p, d0), b = at(p, d1), c = at(q, d1), d = at(q, d0); this.quad([a[0], Y(p, d0), a[1]], [b[0], Y(p, d1), b[1]], [c[0], Y(q, d1), c[1]], [d[0], Y(q, d0), d[1]], col); }
  }
  /** 虛線：每段 on 公尺、空 off 公尺 */
  dash(line, d, w, y, col, on = 2, off = 2, from = 0, to = 1e9) { for (let s = from + 0.5; s < Math.min(to, line.at(-1).s) - on; s += on + off) this.seg(line, s, s + on, d - w / 2, d + w / 2, y, col); }
  seg(line, s0, s1, d0, d1, y, col) { const p = point(line, s0), q = point(line, s1), a = at(p, d0), b = at(p, d1), c = at(q, d1), d = at(q, d0), y0 = typeof y === 'function' ? y(p) : y, y1 = typeof y === 'function' ? y(q) : y; this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], col); }
  /** 任意四邊形鋪面 [x, z] */
  patch(p, y, col) { const [a, b, c, d] = p.map(q => [q[0], y, q[1]]); this.quad(a, b, c, d || c, col); }
  rect(x0, x1, z0, z1, y, col) { this.patch([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y, col); }
  disc(x, z, r, y, col, a0 = 0, a1 = Math.PI * 2, n = 32) { for (let i = 0; i < n; i++) { const A = a0 + (a1 - a0) * i / n, B = a0 + (a1 - a0) * (i + 1) / n; this.quad([x, y, z], [x + Math.cos(A) * r, y, z + Math.sin(A) * r], [x + Math.cos(B) * r, y, z + Math.sin(B) * r], [x, y, z], col); } }
  build() {
    const g = new THREE.Group(); g.name = this.name; g.userData.noOcc = true;
    for (const [col, v] of this.m) { const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); e.computeVertexNormals(); const o = new THREE.Mesh(e, typeof col === 'string' ? toon(col) : col); o.receiveShadow = true; g.add(o); }
    scene.add(g); this.m = null; return g;
  }
}
/** 沿線 s 公尺處的點 */
export function point(line, s) {
  let i = 0; while (i + 2 < line.length && line[i + 1].s < s) i++;
  const p = line[i], q = line[i + 1], t = Math.max(0, Math.min(1, (s - p.s) / (q.s - p.s))), nx = p.nx + (q.nx - p.nx) * t, nz = p.nz + (q.nz - p.nz) * t, l = Math.hypot(nx, nz) || 1;
  return { x: p.x + (q.x - p.x) * t, z: p.z + (q.z - p.z) * t, nx: nx / l, nz: nz / l, s };
}
