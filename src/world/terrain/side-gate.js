/**
 * 側門：正對指南路二段 147 巷（左全家、右 7-ELEVEN），進來是直通濟賢橋的路。
 * 依 2025 年 4 月街景：藍底白字的直式校名牌、警衛亭、橘白反光柱、黃網線、兩側斑馬線、號誌與綠色路牌。
 */
import * as THREE from 'three';
import { scene } from '../../core/engine.js';
import { basic, canvasTex } from '../../render/kit.js';
import { boxC, circC } from '../../core/collision.js';
import { registerZone } from '../registry.js';
import { SIDE_ROAD } from '../layout.js';
import { Batch } from '../batch.js';
import { Strips } from './ribbon.js';

const X = SIDE_ROAD.x, HW = SIDE_ROAD.hw, s = new Strips('側門路口'), b = new Batch(), T = [1, 0];
const face = (map, w, h, x, y, z, yaw = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic({ map })); m.position.set(x, y, z); m.rotation.y = yaw; scene.add(m); };

/* ---------- 路口標線：黃網線與斑馬線 ---------- */
{ const Y = '#f2c84b', x0 = X - 5, x1 = X + 5, z0 = 18.6, z1 = 31.4, y = 0.016, w = 0.17;
  const line = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l * w / 2, nz = (bx - ax) / l * w / 2; s.patch([[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]], y, Y); };
  line(x0, z0, x1, z0); line(x0, z1, x1, z1); line(x0, z0, x0, z1); line(x1, z0, x1, z1);
  for (const dir of [1, -1]) for (let k = -12; k <= 22; k += 3.2) { let t0 = 0, t1 = z1 - z0; const f = t => (dir > 0 ? x0 + k + t * 0.8 : x1 - k - t * 0.8), inv = v => (dir > 0 ? (v - x0 - k) : (x1 - k - v)) / 0.8, a = inv(dir > 0 ? x0 : x1), c = inv(dir > 0 ? x1 : x0); t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t1 - t0 > 0.6) line(f(t0), z0 + t0, f(t1), z0 + t1); }
  for (const x of [X - 9.4, X + 6.6]) for (let z = 18.7; z < 31; z += 1.05) if (Math.abs(z + 0.25 - 25) > 0.6) s.rect(x, x + 2.8, z, z + 0.52, 0.017, '#f4f4ee');
  for (let x = X - HW + 0.3; x < X + HW - 0.4; x += 0.95) { s.rect(x, x + 0.5, 14.4, 17, 0.033, '#f4f4ee'); }
  for (let x = X - 2; x < X + 1.8; x += 0.95) s.rect(x, x + 0.5, 32.3, 35, 0.036, '#f4f4ee');
}
/* ---------- 側門 ---------- */
{ const sign = canvasTex(96, 416, (g, w, h) => { g.fillStyle = '#23519c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#fff'; g.font = '900 52px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'國立政治大學'].forEach((c, i) => g.fillText(c, w / 2, 46 + i * 65)); });
  for (const k of [-1, 1]) { const x = X + k * (HW + 2.75), z = 12.1;
    b.box([x, 2.05, z], T, 0.92, 3.5, 0.16, '#23519c', 0.03); b.box([x, 0.2, z], T, 1.3, 0.5, 0.5, '#b9b4a8', 0.03); for (const e of [-0.4, 0.4]) b.box([x + e, 2, z], T, 0.07, 4, 0.07, '#8d939a', 0.01);
    face(sign, 0.78, 3.38, x, 2.05, z + 0.09); face(sign, 0.78, 3.38, x, 2.05, z - 0.09, Math.PI); boxC(x - 0.65, x + 0.65, z - 0.3, z + 0.3);
    // 橘白反光柱
    for (let i = 0; i < 5; i++) { const zz = 11 - i * 1.25, xx = X + k * (HW + 0.12); b.cyl(xx, zz, 0, 0.8, 0.1, 0.08, '#f08a3c', 7, 0.015); for (const y of [0.34, 0.58]) b.cyl(xx, zz, y, y + 0.12, 0.105, 0.1, '#f7f5ee', 7, 0, { cap: false }); circC(xx, zz, 0.12); } }
  // 警衛亭
  const x = X + HW + 4.4, z = 8.6; b.box([x, 1.3, z], T, 2.2, 2.6, 2.4, '#e6e1d4', 0.04); b.box([x, 2.72, z], T, 2.9, 0.22, 3.1, '#4c8a68', 0.04); b.box([x - 1.12, 1.6, z], [0, 1], 1.7, 1, 0.06, '#6f8f9e', 0); b.box([x, 1.6, z + 1.22], T, 1.5, 1, 0.06, '#6f8f9e', 0); b.box([x, 1.6, z - 1.22], T, 1.5, 1, 0.06, '#6f8f9e', 0); boxC(x - 1.15, x + 1.15, z - 1.25, z + 1.25);
}
/* ---------- 號誌與路牌 ---------- */
{ const road = canvasTex(384, 128, (g, w, h) => { g.fillStyle = '#1f7a55'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 54px "Noto Sans TC",sans-serif'; g.fillText('指南路二段', w / 2, 46); g.font = '700 28px "Noto Sans TC",sans-serif'; g.fillText('Zhinan Rd. Sec. 2', w / 2, 96); });
  const light = (x, y, z, t) => { const n = [-t[1], t[0]]; b.box([x, y, z], t, 2.1, 0.62, 0.34, '#2f6a50', 0.03); ['#6b302c', '#6e5a26', '#4fe08a'].forEach((c, i) => { for (const k of [-1, 1]) { const u = (i - 1) * 0.64; b.box([x + t[0] * u + n[0] * 0.19 * k, y, z + t[1] * u + n[1] * 0.19 * k], t, 0.4, 0.4, 0.05, c, 0); } }); };
  const pole = (x, z, arm, t, name) => { b.cyl(x, z, 0, 6.2, 0.15, 0.11, '#8d939a', 8, 0.02); for (let i = 0; i < 5; i++) b.cyl(x, z, 0.5 + i * 0.32, 0.82 + i * 0.32, 0.17, 0.17, i % 2 ? '#26242c' : '#f2c84b', 8, 0, { cap: false }); circC(x, z, 0.2);
    b.beam([x, 5.8, z], [x + t[0] * arm, 5.9, z + t[1] * arm], 0.14, 0.14, '#8d939a', 0.02); light(x + t[0] * arm * 0.86, 5.55, z + t[1] * arm * 0.86, t); b.box([x, 2.6, z + (name ? 0.24 : -0.24)], T, 0.42, 0.9, 0.24, '#2f6a50', 0.02); b.box([x, 2.42, z + (name ? 0.37 : -0.37)], T, 0.26, 0.28, 0.03, '#4fc07a', 0); };
  pole(X + 6.2, 17.2, 4.6, [-1, 0], false); pole(X - 6.2, 17.2, 3.4, [1, 0], false); pole(X - 5.6, 35.6, 4.2, [1, 0], true);
  b.box([X + 4.4, 6.5, 17.2], T, 2.7, 0.9, 0.08, '#1f7a55', 0.02); face(road, 2.6, 0.86, X + 4.4, 6.5, 17.26); face(road, 2.6, 0.86, X + 4.4, 6.5, 17.14, Math.PI);
}
s.build(); b.build('側門');
registerZone(14, p => (Math.abs(p.x - X) < 9 && p.z > 6 && p.z < 18 ? '側門（147 巷口）' : null));
