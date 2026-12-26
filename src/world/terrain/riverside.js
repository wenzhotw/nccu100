/**
 * 景美溪河濱：棒球場、兩面籃球場、河濱步道，在西側堤防和景美溪之間。
 * 位置依 2024 年空拍：棒球場在體育館西南邊、兩條溪匯合的三角地；籃球場在它北邊，沿著堤防排成一列。
 */
import * as THREE from 'three';
import { boxC, circC, obbC } from '../../core/collision.js';
import { MOBILE } from '../../core/engine.js';
import { RIV } from '../layout.js';
import { registerMapShape, registerZone } from '../registry.js';
import { tree } from '../vegetation.js';
import { Batch } from '../batch.js';
import { crest } from './levee.js';
import { Strips, point, smooth, at } from './ribbon.js';

const s = new Strips('河濱公園'), b = new Batch();
const WHITE = '#f4f4ee';
const riverZ = x => { for (let i = 0; i + 1 < RIV.length; i++) { const [x0, z0] = RIV[i], [x1, z1] = RIV[i + 1]; if (x >= x0 && x <= x1) return z0 + (z1 - z0) * (x - x0) / (x1 - x0); } return -200; };

/* ---------- 河濱步道：從指南路沿著景美溪走，繞過棒球場，接到渡賢橋旁的沿溪道路 ---------- */
const PATH = [[199, 6], [197, -20], [193.5, -55], [191.5, -100], [193, -132], [199.5, -160], [199, -181], [189, -197], [172, -206], [153, -210], [141, -203.5], [135.5, -193], [132.8, -183.6]];
const path = smooth(PATH);
s.band(path, -1.5, 1.5, 0.012, '#d3cbb9'); s.band(path, -1.62, -1.5, 0.016, '#aaa394'); s.band(path, 1.5, 1.62, 0.016, '#aaa394'); s.dash(path, 0, 0.1, 0.018, '#f2c84b', 2, 3);
// 堤頂步道南端走下來，接到河濱步道
{ const p = crest[0]; const l = smooth([[p.x, p.z], [p.x - p.nz * 5, p.z + p.nx * 5], [149, -199], [151, -209.6]]); s.band(l, -0.95, 0.95, 0.0135, '#c98a72'); for (const k of [-0.88, 0.88]) s.band(l, k - 0.09, k + 0.09, 0.0165, '#dcd5c6'); }
// 三條支線：從堤防階梯接過來
for (const p of [[[183.8, -28], [190, -29], [195.6, -30]], [[172, -108], [172, -120], [180, -122], [191, -122]]]) s.band(smooth(p), -0.9, 0.9, 0.011, '#d3cbb9');

/* ---------- 籃球場 ---------- */
export const COURTS = [{ x: 181, z: -72 }, { x: 180.5, z: -96 }];
const CW = 10.5, CL = 18.5;
for (const { x, z } of COURTS) {
  s.rect(x - CW / 2 - 1.4, x + CW / 2 + 1.4, z - CL / 2 - 1.4, z + CL / 2 + 1.4, 0.014, '#5e9a72'); s.rect(x - CW / 2, x + CW / 2, z - CL / 2, z + CL / 2, 0.017, '#b9543f');
  const ln = (a, c, e, f) => s.rect(x + a, x + c, z + e, z + f, 0.021, WHITE), w = 0.09;
  ln(-CW / 2, CW / 2, -CL / 2, -CL / 2 + w); ln(-CW / 2, CW / 2, CL / 2 - w, CL / 2); ln(-CW / 2, -CW / 2 + w, -CL / 2, CL / 2); ln(CW / 2 - w, CW / 2, -CL / 2, CL / 2); ln(-CW / 2, CW / 2, -w / 2, w / 2);
  const arc = (cz, r, a0, a1) => { for (let i = 0, n = 28; i < n; i++) { const A = a0 + (a1 - a0) * i / n, B = a0 + (a1 - a0) * (i + 1) / n, P = (a, q) => [x + Math.cos(a) * q, z + cz + Math.sin(a) * q]; s.patch([P(A, r), P(B, r), P(B, r - w), P(A, r - w)], 0.021, WHITE); } };
  arc(0, 1.35, 0, Math.PI * 2);
  for (const k of [-1, 1]) {
    const e = k * CL / 2; s.rect(x - 1.7, x + 1.7, Math.min(z + e, z + e - k * 4), Math.max(z + e, z + e - k * 4), 0.019, '#4d86ad');
    ln(-1.7, -1.7 + w, Math.min(e, e - k * 4), Math.max(e, e - k * 4)); ln(1.7 - w, 1.7, Math.min(e, e - k * 4), Math.max(e, e - k * 4)); ln(-1.7, 1.7, e - k * 4 - w / 2, e - k * 4 + w / 2);
    arc(e - k * 1.1, 4.7, k > 0 ? Math.PI : 0, k > 0 ? Math.PI * 2 : Math.PI);
    // 籃架
    const pz = z + e + k * 0.7; b.box([x, 1.6, pz], [1, 0], 0.22, 3.2, 0.22, '#3f78b8', 0.02); b.beam([x, 3.1, pz], [x, 3.3, pz - k * 1.4], 0.16, 0.16, '#3f78b8', 0.015);
    b.box([x, 3.45, pz - k * 1.5], [1, 0], 1.8, 1.1, 0.07, '#f4f4ee', 0.025); b.box([x, 3.3, pz - k * 1.55], [1, 0], 0.6, 0.45, 0.08, '#d0524a', 0);
    b.geo(new THREE.TorusGeometry(0.24, 0.025, 5, 14).rotateX(Math.PI / 2), new THREE.Matrix4().setPosition(x, 3.05, pz - k * 1.85), '#e8743b', 0.012); circC(x, pz, 0.25);
  }
}
// 球場邊的長椅與燈
for (const z of [-66, -78, -90, -102]) { b.box([188.6, 0.42, z], [0, 1], 2.2, 0.1, 0.5, '#a9805a', 0.02); for (const k of [-0.8, 0.8]) b.box([188.6, 0.2, z + k], [0, 1], 0.12, 0.4, 0.44, '#8a8f96', 0.01); boxC(188.3, 188.9, z - 1.1, z + 1.1); }
for (const [x, z] of [[173.6, -84], [188.4, -84.6], [189.6, -58], [188.4, -118], [192, -151], [194.6, -10]]) { b.cyl(x, z, 0, 6.4, 0.12, 0.08, '#8d939a', 8, 0.02); b.box([x, 6.5, z], [1, 0], 1.3, 0.18, 0.34, '#f3edd8', 0.02); circC(x, z, 0.16); }

/* ---------- 棒球場：本壘在東北角（靠體育館），外野朝南 ---------- */
export const HOME = { x: 176, z: -138, a: -Math.PI / 2 + 0.03 };
{ const { x, z, a } = HOME, P = (r, t) => [x + Math.cos(a + t) * r, z + Math.sin(a + t) * r], Q = Math.PI / 4;
  for (let i = 0, n = 44; i < n; i++) { const t0 = -Q - 0.07 + (Q * 2 + 0.14) * i / n, t1 = -Q - 0.07 + (Q * 2 + 0.14) * (i + 1) / n, r = t => 27 + 9 * Math.cos(t * 2), g0 = 19.5, seg = (a, b, y, c) => s.patch([P(a(t0), t0), P(b(t0), t0), P(b(t1), t1), P(a(t1), t1)], y, c);
    // 一圈一圈接起來，不重疊，遠看才不會閃爍：內野紅土、外野草皮、外圈警戒土
    seg(() => 0, () => g0, 0.03, '#c27a50'); seg(() => g0, r, 0.03, i % 6 < 3 ? '#5da04b' : '#66ab53'); seg(r, t => r(t) + 1.5, 0.03, '#c48f62'); }
  // 紅土內野與內野草皮
  s.disc(x, z, 3.6, 0.034, '#c27a50', a + Q + 0.16, a - Q - 0.16 + Math.PI * 2);
  const B = 14.4, bases = [P(B, -Q), P(B * Math.SQRT2, 0), P(B, Q)], inset = (p, k) => { const c = P(B * Math.SQRT1_2, 0); return [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]; };
  s.patch([[x, z], ...bases].map(p => inset(p, 0.76)), 0.075, '#5da04b');
  { const m = P(B * 0.68, 0); s.disc(m[0], m[1], 1.7, 0.12, '#c27a50'); b.box([m[0], 0.15, m[1]], [1, 0], 0.7, 0.1, 0.2, WHITE, 0); }
  for (const k of [-1, 1]) { const e = P(27, k * Q), nx = Math.cos(a + k * Q + Math.PI / 2) * 0.07, nz = Math.sin(a + k * Q + Math.PI / 2) * 0.07; s.patch([[x + nx, z + nz], [e[0] + nx, e[1] + nz], [e[0] - nx, e[1] - nz], [x - nx, z - nz]], 0.07, WHITE); }
  for (const p of bases) b.box([p[0], 0.1, p[1]], [Math.SQRT1_2, Math.SQRT1_2], 0.5, 0.12, 0.5, WHITE, 0.01);
  b.box([x, 0.07, z], [1, 0], 0.5, 0.05, 0.5, WHITE, 0); for (const k of [-1, 1]) s.rect(x + k * 1.2 - 0.45, x + k * 1.2 + 0.45, z - 0.9, z + 0.9, 0.066, '#d9a07a');
  // 本壘後面的擋網
  const N = 9, back = t => P(-6.2, t); for (let i = 0; i < N; i++) { const t0 = -1.05 + 2.1 * i / N, t1 = -1.05 + 2.1 * (i + 1) / N, p = back(t0), q = back(t1), L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    b.box([p[0], 2.4, p[1]], t, 0.16, 4.8, 0.16, '#4d7a5a', 0.015); for (let y = 0.5; y < 4.8; y += 0.6) b.box([c[0], y, c[1]], t, L, 0.05, 0.05, '#5e8a6b', 0); for (let u = 0.35; u < L; u += 0.5) b.box([p[0] + t[0] * u, 2.4, p[1] + t[1] * u], t, 0.04, 4.6, 0.04, '#5e8a6b', 0); b.box([c[0], 0.4, c[1]], t, L, 0.8, 0.24, '#3f6f9e', 0.02); obbC(c[0], c[1], L / 2, 0.25, -Math.atan2(t[1], t[0])); }
  // 兩邊的休息區：藍色浪板頂
  for (const k of [-1, 1]) { const p = P(11.5, k * (Q + 0.44)), t = [Math.cos(a + k * Q), Math.sin(a + k * Q)], n = [-t[1] * k, t[0] * k], o = (u, d) => [p[0] + t[0] * u + n[0] * d, p[1] + t[1] * u + n[1] * d];
    const w = o(0, 1.1), r = o(0, 0.2), e = o(0, 0.5); b.box([w[0], 1.1, w[1]], t, 7, 2.2, 0.2, '#e6e1d4', 0.03); b.box([r[0], 2.4, r[1]], t, 7.6, 0.16, 2.8, '#3f78b8', 0.04); b.box([e[0], 0.45, e[1]], t, 6, 0.1, 0.5, '#a9805a', 0.02);
    for (const u of [-3.4, 3.4]) { const c = o(u, -0.9); b.box([c[0], 1.2, c[1]], t, 0.14, 2.4, 0.14, '#8d939a', 0.015); circC(c[0], c[1], 0.15); } obbC(w[0], w[1], 3.5, 0.3, -Math.atan2(t[1], t[0])); }
  // 計分板：中外野後面
  { const p = P(40.5, 0.02); b.box([p[0], 2.9, p[1]], [1, 0], 8, 2.6, 0.3, '#2f5a48', 0.04); for (const k of [-3, 3]) { b.box([p[0] + k, 1, p[1]], [1, 0], 0.24, 2, 0.24, '#8d939a', 0.02); circC(p[0] + k, p[1], 0.2); }
    for (let i = 0; i < 9; i++) for (const y of [2.4, 3.2]) b.box([p[0] - 2.6 + i * 0.68, y, p[1] + 0.17], [1, 0], 0.5, 0.56, 0.04, '#e9e4d2', 0); }
}
s.build(); b.build('河濱球場設施');

/* ---------- 河岸的樹 ---------- */
for (const [q, d] of [[10, -4], [26, 4.2], [44, -4], [64, 4], [80, -3.6], [108, -3.8], [126, -3.6], [150, 3.6], [232, -3.4], [262, -3.6]]) { const [x, z] = at(point(path, q), d); tree(x, z, 1.05 + (q % 5) * 0.05); }
for (const [x, z] of [[188.5, -20], [187, -44], [174.5, -58.5], [173, -118], [166.5, -132], [186, -127], [146, -200], [160, -200.5], [140, -201.5], [153, -196], [167, -197], [185, -188]]) tree(x, z, 1.1);
/* ---------- 指南溪南岸：山腳的樹林幾乎貼到溪邊（空拍） ---------- */
{ let q = 71; const rnd = () => (q = (q * 9301 + 49297) % 233280) / 233280, n = MOBILE ? 46 : 104;
  for (let i = 0, k = 0; i < n && k < 900; k++) { const x = -235 + rnd() * 400, d = 9 + rnd() * rnd() * 34, z = riverZ(x) - d; if (z < -285 || Math.abs(x - 88) < 7 || Math.abs(x + 88) < 7 || (x > 84 && x < 134 && d > 18) || (x < -84 && x > -132 && d > 14) || Math.hypot(x + 45, z + 160) < 8) continue; tree(x, z, 1.25 + rnd() * 0.65, true); i++; } }

registerZone(48, p => (Math.hypot(p.x - HOME.x, p.z - HOME.z) < 45 && p.z < HOME.z + 8 && p.x > 146 ? '河堤棒球場' : null));
registerZone(47, p => (COURTS.some(c => Math.abs(p.x - c.x) < 7.5 && Math.abs(p.z - c.z) < 11) ? '河堤籃球場' : null));
registerZone(49, p => (p.x > 176 && p.z < 12 && p.z > -60 || p.x > 168 && p.z < -52 || p.z < -198 && p.x > 118 ? '景美溪河濱' : null));
registerMapShape({ draw(g, mx, my) {
  g.save(); g.textAlign = 'center'; g.font = '700 20px "Noto Sans TC",sans-serif'; const { x, z } = HOME, r = Math.abs(mx(x + 38) - mx(x)), ry = Math.abs(my(z - 38) - my(z));
  g.fillStyle = '#8fbf72'; g.strokeStyle = '#6b4a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(mx(x), my(z)); for (let i = 0; i <= 12; i++) { const a = Math.PI / 4 + Math.PI / 2 * i / 12; g.lineTo(mx(x) + Math.cos(a) * r, my(z) + Math.sin(a) * ry); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#cf8a5c'; g.beginPath(); g.moveTo(mx(x), my(z)); for (let i = 0; i <= 8; i++) { const a = Math.PI / 4 + Math.PI / 2 * i / 8; g.lineTo(mx(x) + Math.cos(a) * r * 0.5, my(z) + Math.sin(a) * ry * 0.5); } g.closePath(); g.fill();
  g.fillStyle = '#4a3520'; g.fillText('棒球場', mx(x), my(z - 29)); for (const c of COURTS) { g.fillStyle = '#c06a4f'; const w = Math.abs(mx(c.x + 6) - mx(c.x)), h = Math.abs(my(c.z + 9.5) - my(c.z)); g.fillRect(mx(c.x) - w, my(c.z) - h, w * 2, h * 2); g.strokeRect(mx(c.x) - w, my(c.z) - h, w * 2, h * 2); }
  g.fillStyle = '#4a3520'; g.fillText('籃球場', mx(COURTS[0].x) , my(-84) + 7); g.fillStyle = '#2f6a78'; g.fillText('景美溪', mx(212), my(-118)); g.fillText('道南橋', mx(213), my(33)); g.fillText('渡賢橋', mx(88) , my(-216)); g.fillText('側門', mx(-88), my(9)); g.fillText('濟賢橋', mx(-88), my(-161)); g.restore(); } });
