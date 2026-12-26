/**
 * 健康滷味攤：147 巷口、7-ELEVEN 旁邊的綠色雨棚（位置由 Wenzel 確認，外觀依 2025 年 4 月街景）。
 */
import * as THREE from 'three';
import { scene } from '../../../core/engine.js';
import { basic, canvasTex } from '../../../render/kit.js';
import { boxC } from '../../../core/collision.js';
import { Batch } from '../../batch.js';
import { FRONT } from './layout.js';

export function buildBraised(lane, seven) {
  const b = new Batch(), T = [0, 1], x = lane.x0, z0 = FRONT + 0.8, z1 = FRONT + 5, c = (z0 + z1) / 2, L = z1 - z0;
  // 靠牆的料理台、玻璃櫃、滷鍋
  b.box([x + 0.12, 1.4, c], T, L, 2.8, 0.2, '#d9d3c4', 0.02); b.box([x + 1.05, 0.48, c - 0.3], T, L - 1, 0.96, 0.7, '#c9ced2', 0.03); b.box([x + 1.05, 0.99, c - 0.3], T, L - 0.9, 0.07, 0.8, '#eceee9', 0.02);
  b.box([x + 1.1, 1.3, c - 1], T, 1.5, 0.55, 0.56, '#b9d3da', 0.02); b.box([x + 1.1, 1.6, c - 1], T, 1.6, 0.06, 0.64, '#8d939a', 0.01);
  const FOOD = ['#8a4a2c', '#e0b060', '#5f8f3e', '#c9803a', '#f0e6cf', '#6b3a28']; for (let i = 0; i < 6; i++) b.box([x + 1.12, 1.18 + (i % 2) * 0.22, c - 1.55 + Math.floor(i / 2) * 0.5], T, 0.4, 0.14, 0.4, FOOD[i], 0);
  for (const [d, r] of [[0.35, 0.3], [1.05, 0.26]]) { b.cyl(x + 1.05, c + d, 1.02, 1.4, r, r, '#aeb4ba', 12, 0.02); b.cyl(x + 1.05, c + d, 1.38, 1.42, r * 0.86, r * 0.86, '#7a4226', 12, 0); }
  // 綠色斜雨棚與垂邊
  b.quad([x + 0.1, 3.05, z1 + 0.2], [x + 2.05, 2.45, z1 + 0.2], [x + 2.05, 2.45, z0 - 0.3], [x + 0.1, 3.05, z0 - 0.3], '#3f9a55'); b.quad([x + 0.1, 3.03, z0 - 0.3], [x + 2.05, 2.43, z0 - 0.3], [x + 2.05, 2.43, z1 + 0.2], [x + 0.1, 3.03, z1 + 0.2], '#2f7a42');
  b.box([x + 2.05, 2.3, c], T, L + 0.5, 0.32, 0.05, '#46a85e', 0.015); for (const z of [z0 - 0.2, z1 + 0.1]) { b.box([x + 1.95, 1.2, z], T, 0.07, 2.4, 0.07, '#8d939a', 0.01); boxC(x + 1.915, x + 1.985, z - 0.035, z + 0.035); }
  // 紅燈籠、紅色小凳
  for (const d of [-1.7, 1.5]) { b.cyl(x + 1.8, c + d, 1.72, 2.1, 0.17, 0.17, '#d0463c', 10, 0.015); b.cyl(x + 1.8, c + d, 2.1, 2.16, 0.1, 0.1, '#e8c547', 8, 0); }
  for (const d of [-0.9, 0.1, 1.1]) { b.box([x + 1.72, 0.42, c + d], T, 0.34, 0.06, 0.34, '#c8403a', 0.012); boxC(x + 1.55, x + 1.89, c + d - 0.17, c + d + 0.17); for (const [u, v] of [[-0.12, -0.12], [0.12, 0.12], [-0.12, 0.12], [0.12, -0.12]]) b.box([x + 1.72 + u, 0.2, c + d + v], T, 0.04, 0.4, 0.04, '#a5332e', 0); }
  // 巷口的水泥墩和紅底告示牌
  { const sx = lane.x0 + 2.75, sz = FRONT + 0.2; b.box([sx, 0.45, sz], [1, 0], 0.8, 0.9, 0.7, '#a7a297', 0.03); b.box([sx, 1.75, sz + 0.05], [1, 0], 0.9, 1.7, 0.06, '#c9382f', 0.02); boxC(sx - 0.4, sx + 0.4, sz - 0.35, sz + 0.35);
    const m = canvasTex(180, 340, (g, w, h) => { g.fillStyle = '#c9382f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#fff'; g.font = '900 38px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; ['學生宿舍', '出入通道', '嚴禁設攤'].forEach((t, i) => g.fillText(t, w / 2, 80 + i * 74)); g.font = '700 22px sans-serif'; g.fillText('No street vendors', w / 2, 300, 150); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.64), basic({ map: m })); p.position.set(sx, 1.75, sz + 0.01); p.rotation.y = Math.PI; scene.add(p); }
  // 透明冷藏櫃、全家側牆邊的藍色物流籃
  b.box([x + 0.55, 0.95, z0 - 0.1], T, 0.6, 1.5, 0.7, '#c3cbd0', 0.03); b.box([x + 0.55, 1.05, z0 - 0.42], [1, 0], 0.56, 1.1, 0.03, '#8fb0ba', 0);
  boxC(x + 0.2, x + 0.9, z0 - 0.4, z0 + 0.2);
  for (let i = 0; i < 3; i++) { const zz = FRONT + 1 + i * 0.75; for (let k = 0; k < 4; k++) b.box([lane.x1 - 0.5, 0.14 + k * 0.26, zz], T, 0.66, 0.24, 0.6, ['#2f7fc4', '#2f7fc4', '#3f9a55'][i], 0.012); boxC(lane.x1 - 0.8, lane.x1 - 0.2, zz - 0.33, zz + 0.33); }
  // 7-ELEVEN 招牌兩側的橘綠紅條紋與綠色帶
  for (const k of [-1, 1]) for (const [y, c2] of [[4.1, '#ee7a33'], [3.88, '#1f7f52'], [3.66, '#cf3b34']]) b.box([seven.x + k * (seven.w / 2 - 0.62), y, FRONT - 0.36], [1, 0], 0.9, 0.16, 0.03, c2, 0);
  b.box([seven.x, 4.08, FRONT - 0.36], [1, 0], seven.w - 0.24, 0.09, 0.03, '#1f7f52', 0);
  b.build('健康滷味攤');
  // 巷子兩側和巷底：147 巷是連到底的三層老公寓，盡頭是灰色水泥樓
  const h = new Batch(), house = (x0, x1, za, zc, H, c) => { h.prism([[x0, za], [x1, za], [x1, zc], [x0, zc]], 0, H, c, { top: '#b7b2a6', out: 0.05 }); };
  house(lane.x1 + 0.1, lane.x1 + 9, FRONT + 7.1, 72, 9.4, '#cfcbc0'); house(lane.x0 - 9, lane.x0 - 0.1, FRONT + 7.1, 72, 9.4, '#c4c0b6'); house(lane.x0 - 6, lane.x1 + 6, 72.2, 78, 15, '#a3a39b');
  for (const [px, k] of [[lane.x1 + 0.08, -1], [lane.x0 - 0.08, 1]]) for (let i = 0; i < 7; i++) for (let f = 0; f < 3; f++) { const z = FRONT + 9 + i * 2.9; h.box([px, f * 3 + 1.8, z], T, 1.5, 1.3, 0.1, '#6f8a94', 0.015); if ((i + f) % 3 === 0) h.box([px + k * 0.3, f * 3 + 0.8, z + 0.3], T, 0.9, 0.6, 0.5, '#dcdcd4', 0.012); }
  for (let i = 0; i < 5; i++) for (let y = 2; y < 14; y += 0.55) h.box([lane.x0 - 3.4 + i * 3.2, y, 72.1], [1, 0], 2.6, 0.2, 0.12, y % 4 < 0.55 ? '#7d7d76' : '#c1beb2', 0);
  for (const [px, z] of [[lane.x1 - 0.55, 51], [lane.x1 - 0.55, 54], [lane.x0 + 0.6, 57]]) { h.cyl(px, z, 0, 0.5, 0.3, 0.38, '#b5553c', 9, 0.02); h.cyl(px, z, 0.5, 1.5, 0.45, 0.2, '#5f9a48', 7, 0.03); }
  h.build('147 巷老公寓');
  const map = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#f6e7c4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b5402f'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#b5402f'; g.font = '900 78px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('健康滷味', w / 2, h / 2 + 5); });
  const put = (w, h, px, py, pz, yaw) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic({ map })); m.position.set(px, py, pz); m.rotation.y = yaw; scene.add(m); };
  put(3.2, 0.8, x + 2.09, 2.62, c, Math.PI / 2);                 // 面向巷子
  put(2.2, 0.55, x + 1.35, 3.12, z0 - 0.34, Math.PI);           // 面向側門，走出校門就看得到
  boxC(x, x + 1.5, z0, z1);
}
