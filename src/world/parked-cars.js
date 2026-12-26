/**
 * 停在路邊的汽車（只是佈景，不能開）。合進 Batch 一次畫完。
 */
import * as THREE from 'three';
import { obbC } from '../core/collision.js';

const shape = p => new THREE.Shape(p.map(q => new THREE.Vector2(...q)));
const BODY = shape([[-2, 0.3], [2, 0.3], [2.02, 0.78], [1.75, 0.98], [1.02, 1.05], [0.6, 1.43], [-1.2, 1.43], [-1.72, 1.06], [-2.02, 0.98]]);
export const CAR_COLORS = ['#e9eef2', '#3a3f4c', '#c2453f', '#9aa6b2', '#f1f0ea', '#4a73a8', '#2c2f38', '#c9ced2'];
/** 在 (x, z) 停一台車，a 是車頭方向（從 x 軸往 z 軸轉的角度） */
export function parkCar(b, x, z, a, col, solid = true) {
  const t = [Math.cos(a), Math.sin(a)], n = [-t[1], t[0]], f = { P: (u, d) => [x + t[0] * u + n[0] * d, z + t[1] * u + n[1] * d], yaw: Math.atan2(n[0], n[1]) }, at = (u, h, d) => { const [q, w] = f.P(u, d); return [q, h, w]; };
  b.plate(f, 0, 0, BODY, 1.56, -0.78, col, 0.04);
  for (const s of [-1, 1]) {
    for (const [u0, u1, k] of [[-1.2, -0.42, -0.25], [-0.3, 0.72, 0.42]]) { const d = s * 0.8, v = [at(u0, 1.03, d), at(u1, 1.03, d), at(u1 - Math.max(0, k), 1.38, d), at(u0 - Math.min(0, k), 1.38, d)]; b.quad(...(s > 0 ? v : [v[1], v[0], v[3], v[2]]), '#42586c'); }
    for (const u of [-1.18, 1.2]) for (const [r, c, e] of [[0.36, '#2d3040', 0.02], [0.2, '#c9ced2', 0.04]]) { const N = 8, o = at(u, 0.36, s * (0.79 + e)); for (let i = 0; i < N; i++) { const A = i / N * Math.PI * 2, B = (i + 1) / N * Math.PI * 2, p = at(u + Math.cos(A) * r, 0.36 + Math.sin(A) * r, s * (0.79 + e)), q = at(u + Math.cos(B) * r, 0.36 + Math.sin(B) * r, s * (0.79 + e)); b.quad(o, ...(s > 0 ? [p, q, q] : [q, p, p]), c); } }
  }
  b.beam(at(1.02, 1.08, 0), at(0.62, 1.41, 0), 1.36, 0.08, '#42586c', 0); b.beam(at(-1.64, 1.1, 0), at(-1.24, 1.38, 0), 1.36, 0.08, '#42586c', 0);
  for (const o of [-0.56, 0.56]) { b.box(at(1.98, 0.74, o), t, 0.08, 0.17, 0.32, '#fff3c9', 0); b.box(at(-2, 0.78, o), t, 0.06, 0.17, 0.3, '#d5473c', 0); }
  if (solid) obbC(x, z, 2, 0.95, -a);
}
