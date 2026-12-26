/**
 * 指南路東端、馬路對面：連排店面收尾處的指南派出所，和旁邊的機車棚。
 * 依 Google 街景（2025 年 4 月，指南路二段 177、179 號）：白色磁磚樓、東側一條土黃色牆面加窗、內凹的大門與寬階梯、門口一排白色巡邏機車。
 */
import * as THREE from 'three';
import { scene } from '../../core/engine.js';
import { basic, canvasTex } from '../../render/kit.js';
import { boxC, circC } from '../../core/collision.js';
import { cameraWall } from '../building-kit.js';
import { registerZone } from '../registry.js';
import { Batch, wall } from '../batch.js';
import { Strips } from './ribbon.js';
import { tree } from '../vegetation.js';

const R = { x0: -147, x1: -132.2, z0: 41.4, z1: 53 }, H = 13.6, FL = 3.3, b = new Batch(), s = new Strips('指南路東端鋪面');
s.rect(-159, -131.6, 35.6, 45, 0.016, '#a5a49d'); for (let x = -158; x < -132; x += 1.8) s.rect(x, x + 0.05, 35.6, 41, 0.019, '#8f8e88');
for (let i = 0; i <= 6; i++) s.rect(-146.6 + i * 1.05, -146.5 + i * 1.05, 36.2, 38.6, 0.022, '#f4f4ee'); s.rect(-146.6, -140.2, 36.1, 36.2, 0.022, '#f4f4ee'); s.build();
b.prism([[R.x0, R.z0], [R.x1, R.z0], [R.x1, R.z1], [R.x0, R.z1]], 0, H, '#e4e3dd', { top: '#b9b7ae', out: 0.08 });
const f = wall(b, [R.x1, R.z0], [R.x0, R.z0]), W = '#5b6b74', L = f.len;   // u 從西到東
// 土黃色直條（東側）與四層窗
f.box(L - 4.1, L - 1.1, 0.2, H - 0.4, 0, 0.05, '#b08a3e', 0); for (let k = 0; k < 4; k++) { f.box(L - 4, L - 1.2, k * FL + 1.2, k * FL + 2.6, 0.02, 0.1, '#33393d', 0.012); for (let i = 0; i < 3; i++) f.pane(L - 3.9 + i * 0.93, L - 3.1 + i * 0.93, k * FL + 1.28, k * FL + 2.52, 0.12, W); if (k > 1) f.box(L - 4.2, L - 1, k * FL + 2.65, k * FL + 2.8, 0, 0.7, '#8fae98', 0.015); }
for (let k = 1; k < 4; k++) for (let i = 0; i < 4; i++) { const u = 1.1 + i * 2.35; f.box(u, u + 1.6, k * FL + 1, k * FL + 2.6, 0.01, 0.08, '#33393d', 0.012); f.pane(u + 0.08, u + 1.52, k * FL + 1.08, k * FL + 2.52, 0.1, W); f.pane(u + 0.77, u + 0.83, k * FL + 1.08, k * FL + 2.52, 0.11, '#33393d'); }
for (let y = 0.5; y < H; y += 0.55) f.box(0, L - 4.2, y, y + 0.02, 0, 0.012, '#cfcec7', 0);
// 內凹的大門、寬階梯、木紋簷底、跑馬燈
f.box(1, 9.2, 0.9, 3.2, 0.01, 0.06, '#2f363a', 0); for (let i = 0; i < 4; i++) f.pane(3.4 + i * 1.15, 4.4 + i * 1.15, 0.95, 2.9, 0.08, '#8fa9b3'); f.box(0.8, 9.4, 3.2, 3.42, 0, 1.6, '#8a6646', 0.03); f.box(1.4, 8.4, 3.42, 3.86, 1.5, 1.62, '#3a2320', 0.02);
for (let i = 0; i < 5; i++) f.box(2.6, 9.2, 0, 0.18 * (5 - i), i * 0.34, (i + 1) * 0.34, i % 2 ? '#cfccc2' : '#dbd8ce', 0.01);
f.box(1, 2.4, 0, 1, 0, 1.6, '#dedcd4', 0.03); for (let i = 0; i < 4; i++) { const [x, z] = f.P(1.2 + i * 0.33, 0.8); b.geo(new THREE.IcosahedronGeometry(0.42, 1), new THREE.Matrix4().setPosition(x, 1.25, z), i % 2 ? '#5f9d4a' : '#4f8a42', 0.02); }
{ const [x, z] = f.P(3.1, 1.7); b.geo(new THREE.IcosahedronGeometry(0.2, 1), new THREE.Matrix4().setPosition(x, 4.12, z), '#d8382f', 0.02); }
const sign = (t, w, h, u, y, d, o = {}) => { const map = canvasTex(Math.round(w * 90), Math.round(h * 90), (g, a, c) => { if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, a, c); } g.fillStyle = o.fg || '#3f3b35'; g.font = `900 ${Math.round(c * 0.72)}px "Noto Sans TC",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, a / 2, c / 2, a - 8); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic({ map, transparent: !o.bg })), [x, z] = f.P(u, d); m.position.set(x, y, z); m.rotation.y = f.yaw; m.userData.noOcc = true; scene.add(m); };
sign('指 南 派 出 所', 5.4, 0.74, 5.2, 4.25, 1.6, { bg: '#eceae3', fg: '#2e2a25' }); sign('歡迎光臨　行車請減速慢行', 6.7, 0.36, 4.9, 3.64, 1.64, { bg: '#3a2320', fg: '#ff7a55' });
boxC(R.x0, R.x1, R.z0 - 1.7, R.z1); cameraWall([[R.x0, R.z0], [R.x1, R.z0], [R.x1, R.z1], [R.x0, R.z1]], H);
// 白色巡邏機車
for (let i = 0; i < 6; i++) { const x = -146.05 + i * 1.05, z = 37.4; b.box([x, 0.5, z + 0.1], [1, 0], 0.4, 0.42, 1.2, '#f1f3f3', 0.015); b.box([x, 0.77, z + 0.25], [1, 0], 0.34, 0.12, 0.7, '#2d2f33', 0); b.box([x, 0.78, z - 0.5], [1, 0], 0.4, 0.62, 0.14, '#f1f3f3', 0.012); b.box([x, 1.1, z - 0.45], [1, 0], 0.62, 0.06, 0.06, '#2d2f33', 0); b.box([x, 1.2, z - 0.5], [1, 0], 0.3, 0.1, 0.1, i % 2 ? '#d8382f' : '#2f6fc4', 0); for (const d of [-0.55, 0.6]) b.geo(new THREE.CylinderGeometry(0.23, 0.23, 0.12, 10), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(x, 0.23, z + d), '#26242c', 0); }
boxC(-146.4, -140.4, 36.6, 38.4);
// 機車棚：矮水泥欄、鐵皮頂
{ const x0 = -159, x1 = -148.6, z = 40; for (let i = 0; i < 4; i++) { const c = x0 + 1.4 + i * 2.6; b.box([c, 0.55, z], [1, 0], 1.9, 1.1, 0.24, '#a7a59c', 0.02); b.box([c + 1.2, 0.8, z], [1, 0], 0.36, 1.6, 0.36, '#97958c', 0.02); }
  b.beam([(x0 + x1) / 2, 2.5, z - 0.4], [(x0 + x1) / 2, 2.9, z + 6], x1 - x0, 0.1, '#c9d0c4', 0.03); for (const x of [x0 + 0.3, x1 - 0.3]) for (const d of [0.4, 5.6]) b.box([x, 1.3, z + d], [1, 0], 0.12, 2.6, 0.12, '#6f7a74', 0.01);
  for (let i = 0; i < 9; i++) { const x = x0 + 0.9 + i * 1.08; b.box([x, 0.55, z + 1.9], [1, 0], 0.42, 0.5, 1.3, ['#e9eef2', '#d6463a', '#f0c94a', '#5b8ed6', '#9fd6c2', '#2c2f38'][i % 6], 0.015); b.box([x, 0.84, z + 2.1], [1, 0], 0.36, 0.1, 0.6, '#2d2b33', 0); b.box([x, 1.05, z + 1.4], [1, 0], 0.6, 0.06, 0.06, '#3a3d45', 0); }
  boxC(x0, x1, z - 0.2, z + 6); }
b.build('指南派出所');
for (const [x, z, k] of [[-151, 50, 1.2], [-157, 51.5, 1.1], [-163, 46, 1.2], [-164.5, 39.5, 1], [-171, 42, 1.15], [-176, 34, 1.05], [-149, 57, 1.2], [-159, 59, 1.2], [-168, 52, 1.2]]) tree(x, z, k, true);
registerZone(13, p => (p.x < -131.6 && p.x > -159 && p.z > 33 && p.z < 42 ? '指南派出所前' : null));
