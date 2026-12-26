/**
 * 校園外圍的道路：側門直通濟賢橋的路（環山三道）、西側道路、指南路東段，以及路旁的樹與停車。
 * 位置依國土測繪中心電子地圖與 2024 空拍；標線與街道樣子依 Google 街景。座標在 world/layout.js。
 */
import * as THREE from 'three';
import { scene } from '../../core/engine.js';
import { basic, canvasTex, hText, mk, toon } from '../../render/kit.js';
import { circC } from '../../core/collision.js';
import { registerZone } from '../registry.js';
import { tree } from '../vegetation.js';
import { Batch } from '../batch.js';
import { CAR_COLORS, parkCar } from '../parked-cars.js';
import { JIXIAN, SIDE_ROAD, WEST_ROAD, onLine } from '../layout.js';
import { lift } from './creek-rise.js';
import { Strips, at, point, smooth } from './ribbon.js';

const ASPHALT = '#5b6270', WHITE = '#f4f4ee', RED = '#d0524a', YELLOW = '#f2c84b', BRICK = '#b46f5f', KERB = '#cfcabd';
const s = new Strips('外圍道路'), cars = new Batch();
/** 地面上的字或箭頭，rz = 0 時上方朝南 */
function decal(map, w, h, x, z, rz = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic({ map, transparent: true, depthWrite: false })); m.rotation.set(-Math.PI / 2, 0, rz); m.position.set(x, 0.034, z); scene.add(m); }
/** 斑馬線：在 (x0..x1, z0..z1) 的長方形裡，along = 'x' 表示條紋沿 x 排開 */
function zebra(x0, x1, z0, z1, along) { if (along === 'x') for (let x = x0 + 0.25; x < x1 - 0.4; x += 0.95) s.rect(x, x + 0.5, z0, z1, 0.031, WHITE); else for (let z = z0 + 0.25; z < z1 - 0.4; z += 0.95) s.rect(x0, x1, z, z + 0.5, 0.031, WHITE); }

/* ---------- 側門 → 濟賢橋：一條直路，中間不斷 ---------- */
{ const { x, hw } = SIDE_ROAD, z0 = 18.2, z1 = JIXIAN.z0;
  s.rect(x - hw, x + hw, z1, z0, 0.027, ASPHALT);
  // 路口：八德道（西）、四維道（西）、法學院前的路（東）
  const W = [[-15.4, -10.2], [-80.4, -70.5]], E = [[-61.4, -52.6]], cut = (a, b, gaps) => { const o = []; let q = a; for (const [g0, g1] of [...gaps].sort((m, n) => m[0] - n[0])) { if (g0 > q) o.push([q, g0]); q = Math.max(q, g1); } if (q < b) o.push([q, b]); return o; };
  for (const [k, gaps] of [[1, W], [-1, E]]) for (const [a, b] of cut(-140.6, 12.6, gaps)) {
    const u = v => x + k * v, r = (v0, v1, y, c) => s.rect(Math.min(u(v0), u(v1)), Math.max(u(v0), u(v1)), a, b, y, c);
    r(hw - 0.3, hw - 0.08, 0.031, RED); r(hw, hw + 0.24, 0.05, KERB); r(hw + 0.24, hw + 2, 0.029, BRICK);
    for (let z = a + 0.8; z < b; z += 1.6) s.rect(Math.min(u(hw + 0.24), u(hw + 2)), Math.max(u(hw + 0.24), u(hw + 2)), z, z + 0.06, 0.032, '#a35443');
  }
  for (const d of [-0.16, 0.04]) for (const [a, b] of [[-49, 9], [-137.4, -78], [-73.8, -64.4]]) s.rect(x + d, x + d + 0.12, a, b, 0.031, YELLOW);
  for (const [a, b] of [[-17.8, -15.8], [-9.8, -7.8], [-64, -61.8], [-52.2, -50], [-77, -74.8], [-139.8, -137.8]]) zebra(x - hw + 0.2, x + hw - 0.2, a, b, 'x');
  s.rect(x + hw, x + hw + 2.7, -83, -68, 0.0152, BRICK);   // 墊在菱形磚下面，斜邊和路緣之間不露草地
  // 四維道東端：紅磚一路鋪到路邊，邊上是路緣和紅線；斑馬線在柏油上
  for (const [a, c] of [[-80.4, -77.2], [-74.6, -70.5]]) { s.rect(x + hw, x + hw + 0.24, a, c, 0.05, KERB); s.rect(x + hw - 0.3, x + hw - 0.08, a, c, 0.031, RED); }
  for (const [z, k] of [[4, 1], [-28, 1], [-100, 1], [-4, -1], [-40, -1], [-118, -1]]) decal(ARROW(), 0.6, 2.4, x + k * hw / 2, z, k > 0 ? 0 : Math.PI);
  decal(hText('慢', WHITE, '900 150px "Noto Sans TC",sans-serif', 160, 170, 80), 1.3, 1.6, x + hw / 2, -34, 0); decal(hText('慢', WHITE, '900 150px "Noto Sans TC",sans-serif', 160, 170, 80), 1.3, 1.6, x - hw / 2, -110, Math.PI);
  // 行道樹：街景兩側都是連續的大樹
  for (const z of [6.5, -1, -43, -50.5, -58, -86, -94, -102, -110, -118, -126, -134]) tree(x + hw + 3.1, z, 1.02 + (Math.abs(z) % 3) * 0.06, true);
  for (const z of [7.5, -0.5, -8, -44.5, -67, -99.5, -107, -114, -130, -137]) tree(x - hw - 2.9, z, 1 + (Math.abs(z) % 4) * 0.05, true);
  // 路牌
  const t = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#1f6f4f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#fff'; g.font = '700 36px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('環山三道', w / 2, h / 2 + 2); });
  for (const z of [10.4, -134.6]) { const px = x - hw - 1.2; mk(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6), toon('#9aa0a6'), px, 1.6, z, { out: 0.015 }); circC(px, z, 0.1);
    [0.03, -0.03].forEach((dz, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), basic({ map: t })); p.position.set(px, 3.0, z + dz); if (i) p.rotation.y = Math.PI; scene.add(p); }); }
}
function ARROW() { return ARROW.t ??= canvasTex(64, 256, (g, w) => { g.fillStyle = WHITE; g.fillRect(w / 2 - 7, 70, 14, 180); g.beginPath(); g.moveTo(w / 2, 4); g.lineTo(w - 6, 80); g.lineTo(6, 80); g.closePath(); g.fill(); }); }

/* ---------- 西側道路：貼著綜合院館、體育館外圍轉彎，接到渡賢橋 ---------- */
{ const line = smooth(WEST_ROAD), HW = 2.6, S = z => { let b = line[0], d = 1e9; for (const p of line) if (Math.abs(p.z - z) < d && p.x > 124) { d = Math.abs(p.z - z); b = p; } return b.s; }, L = line.at(-1).s;
  s.band(line, -HW, HW, lift(0.024), ASPHALT, 0, L); s.rect(176 - HW, 176 + HW, 14.8, 18.2, 0.027, ASPHALT);
  // 路邊停車：綜合院館、停車場這一段兩側都有
  const p0 = S(-128), p1 = S(-54);
  s.band(line, HW, HW + 2.2, 0.023, '#666d7a', p0, p1); s.band(line, -HW - 2.2, -HW, 0.023, '#666d7a', p0, p1);
  for (const k of [-1, 1]) { s.band(line, k * HW - 0.06, k * HW + 0.06, 0.029, WHITE, p0, p1); for (let q = p0 + 1; q < p1; q += 5) s.seg(line, q, q + 0.12, Math.min(k * HW, k * (HW + 2.1)), Math.max(k * HW, k * (HW + 2.1)), 0.029, WHITE);
    for (const [a, c] of k > 0 ? [[14, p0 - 1], [p1 + 1, S(-51)], [S(-43), S(-4)], [S(1), L]] : [[14, p0 - 1], [p1 + 1, L]]) s.band(line, k * (HW - 0.2) - 0.09, k * (HW - 0.2) + 0.09, lift(0.029), RED, a, c); }
  s.dash(line, 0, 0.12, lift(0.029), WHITE, 2, 2.4, 4, L - 6);
  // 人行道：內側
  s.band(line, HW + 0.24, HW + 1.9, 0.0235, BRICK, S(-41), S(-5.5)); s.band(line, HW, HW + 0.24, 0.04, KERB, S(-41), S(-5.5)); s.band(line, HW + 0.24, HW + 1.9, 0.0235, BRICK, S(1.5), L); s.band(line, HW, HW + 0.24, 0.04, KERB, S(1.5), L);
  let i = 0; for (let q = p0 + 3.5; q < p1 - 1; q += 5, i++) for (const k of [-1, 1]) { if ((i * 7 + k + 9) % 5 === 0) continue; const p = point(line, q), [x, z] = at(p, k * (HW + 1.1)); parkCar(cars, x, z, Math.atan2(-p.nx, p.nz) + (k > 0 ? Math.PI : 0), CAR_COLORS[(i * 3 + (k > 0 ? 0 : 4)) % CAR_COLORS.length]); }
  // 樹：體育館那一彎的外側、綜合院館和路中間
  for (let q = p0 + 1; q < p1; q += 7.5) { const [x, z] = at(point(line, q), HW + 4.2); if ((z < -62 || z > -58) && (z > -120 || z < -133)) tree(x, z, 1.05 + (q % 3) * 0.05); }
  for (let q = S(-34); q < L - 8; q += 8.5) { const [x, z] = at(point(line, q), HW + 3); if (Math.abs(z + 1.5) > 4.5) tree(x, z, 1); }
}
zebra(173.6, 178.4, 11.6, 13.8, 'x');

/* ---------- 指南路東段：往東南彎過去，過了圍籬是背景 ---------- */
{ const line = smooth([[-150, 25], [-160, 24.2], [-174, 16], [-192, 1], [-214, -18], [-244, -42], [-285, -74], [-335, -112]], 2), HW = 7;
  s.band(line, -HW, HW, 0.006, '#444d58'); const KZ = at(line[0], HW + 0.16)[1]; for (let i = 0; i + 1 < line.length; i++) { const fit = ([x, z]) => [x, z + (18.05 - KZ) * Math.max(0, Math.min(1, (x + 157) / 4.7))], p = fit(at(line[i], HW + 0.16)), q = fit(at(line[i + 1], HW + 0.16)); if (p[0] < -149.6) cars.beam([p[0], 0.1, p[1]], [q[0], 0.1, q[1]], 0.33, 0.17, '#c4504a', 0); }   // 路緣石跟著彎，接在直線段後面
  s.rect(-158, -149, 17.9, 19.6, 0.0055, '#444d58'); s.rect(-157, -150.9, 12.6, 16.6, 0.0195, '#dccdb5'); s.rect(-154, -150.5, 16.6, 17.95, 0.0195, '#dccdb5'); s.band(line, HW + 0.3, HW + 4.6, 0.02, '#dccdb5'); s.band(line, -HW - 4, -HW, 0.02, '#d4c6af');
  for (const d of [-0.36, 0.24]) s.band(line, d, d + 0.12, 0.012, '#f2d36b');
}
s.build(); cars.build('西側道路停車');
// 體育館背面和道路中間的樹
for (const [x, z] of [[140.5, -143], [136, -152.5], [132, -162], [127.6, -171.5], [122.5, -180], [112, -186.5]]) tree(x, z, 1.15);
registerZone(81, p => (onLine(WEST_ROAD, p.x, p.z)[0] < 5 ? '綜合院館旁車道' : null));
