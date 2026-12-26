/**
 * 醉夢溪北岸的沿溪道路。
 * 依 Google Earth 照片：從體育館南邊沿著溪往東，經過八角亭、四維網球場、游泳池南側，
 * 接上行政大樓旁車道、四維堂東側車道、環山三道（濟賢橋），最後到社資中心附近。
 * 西端順著體育館轉彎，接成西側道路（outer-roads.js 的 WEST_ROAD）。
 * 路線座標在 world/layout.js 的 CREEK_ROAD，地圖和區域判斷也共用。
 * 田徑場那一段另外有：北緣紅線、草坡頂的矮白牆、「連續彎路」標誌、凸面鏡、南側的風雨走廊（國旗廊架）。
 */
import * as THREE from 'three';
import { Batch } from '../batch.js';
import { tree } from '../vegetation.js';
import { Strips, at, point, smooth } from './ribbon.js';
import { scene } from '../../core/engine.js';
import { basic, block, canvasTex, mk, plane, toon } from '../../render/kit.js';
import { circC, obbC } from '../../core/collision.js';
import { CREEK_ROAD, WEST_ROAD, creekRoadZ, onLine } from '../layout.js';

const W = 4.6;
const line = smooth([...CREEK_ROAD, ...WEST_ROAD.slice(1, 3)]).filter(p => p.x < 106), L = line.at(-1).s;
const near = x => line.reduce((a, p) => (Math.abs(p.x - x) < Math.abs(a.x - x) ? p : a)).s;
{ const s = new Strips('沿溪道路'), HW = W / 2;
  s.band(line, -HW, HW, 0.0225, '#5b6270');
  for (const k of [-1, 1]) for (const [a, c] of k < 0 ? [[0, near(-91.4)], [near(-84.6), near(24)]] : [[0, near(-90.8)], [near(-85.2), near(24)]]) s.band(line, k * (HW - 0.2) - 0.06, k * (HW - 0.2) + 0.06, 0.026, '#f4f4ee', a, c);
  s.dash(line, 0, 0.12, 0.026, '#f4f4ee', 2, 2);
  // 田徑場、體育館這一段：兩邊畫紅線（禁止停車）
  for (const k of [-1, 1]) for (const [a, c] of k < 0 ? [[near(28), near(84.6)], [near(91.4), 1e9]] : [[near(28), 1e9]]) s.band(line, k * (HW - 0.2) - 0.11, k * (HW - 0.2) + 0.11, 0.026, '#d0524a', a, c);
  // 溪邊人行道
  s.band(line, -HW - 1.1, -HW, 0.0225, '#cfc6b4', near(-84), near(84));
  s.build(); }

/* ---------- 田徑場這一段的路邊（依照片）：北側矮白牆，中間留缺口可以走進操場 ---------- */
{ const b = new Batch();
  for (const [x0, x1] of [[31, 40], [45, 61], [65, 82]]) for (let q = near(x0); q < near(x1) - 1; q += 3) { const p = point(line, q), r = point(line, q + 3), a = at(p, W / 2 + 0.8), c = at(r, W / 2 + 0.8);
    b.beam([a[0], 0.35, a[1]], [c[0], 0.35, c[1]], 0.45, 0.7, '#eeeeea', 0.03); b.beam([a[0], 0.74, a[1]], [c[0], 0.74, c[1]], 0.55, 0.08, '#dcdcd6', 0);
    obbC((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 1.55, 0.25, -Math.atan2(c[1] - a[1], c[0] - a[0])); }
  b.build('田徑場南側矮牆');
  // 田徑場和馬路之間的樹（空拍：靠路一排）
  for (const [x, z] of [[34, -168.5], [47, -172.5], [55, -174.5], [70, -178.5], [77, -180.5], [33, -160], [44, -166], [52, -168.5], [31, -150], [33, -139]]) tree(x, z, 1.05); }
// 「連續彎路」警告標誌與凸面鏡
{ const EDGE_N = z => z + W / 2 + 0.3, x = 63, z = EDGE_N(creekRoadZ(63)) + 0.5;
  mk(new THREE.CylinderGeometry(0.06, 0.06, 3, 6), toon('#e9e9e4'), x, 1.5, z, { out: 0.015 }); circC(x, z, 0.15);
  const tri = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#c9333a'; g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w - 6, h - 12); g.lineTo(6, h - 12); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w / 2, 26); g.lineTo(w - 24, h - 22); g.lineTo(24, h - 22); g.closePath(); g.fill();
    g.strokeStyle = '#111'; g.lineWidth = 9; g.beginPath(); g.moveTo(58, 48); g.lineTo(72, 64); g.lineTo(56, 78); g.lineTo(70, 96); g.stroke(); });
  const word = canvasTex(64, 192, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#111'; g.font = '900 40px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; [...'連續彎路'].forEach((c, i) => g.fillText(c, w / 2, 44 + i * 44)); });
  const t = plane(1.1, 1.1, basic({ map: tri, transparent: true, side: THREE.DoubleSide }), x, 2.75, z - 0.08);
  const v = plane(0.36, 1.08, basic({ map: word, side: THREE.DoubleSide }), x, 1.9, z - 0.08);
  [t, v].forEach(p => { p.rotation.y = Math.PI; });
  const mx = 42, mz = EDGE_N(creekRoadZ(42)) + 0.6;
  mk(new THREE.CylinderGeometry(0.06, 0.06, 3, 6), toon('#e9e9e4'), mx, 1.5, mz, { out: 0.015 }); circC(mx, mz, 0.15);
  const mirror = mk(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 20), toon('#e8743b'), mx, 2.9, mz - 0.1, { out: 0.02 }); mirror.rotation.x = Math.PI / 2;
  const glass = mk(new THREE.CircleGeometry(0.38, 20), basic({ color: '#bcd3e0' }), mx, 2.9, mz - 0.17); glass.rotation.y = Math.PI; }

/* ---------- 風雨走廊（地圖 F7）：沿溪道路南側的一長排水泥廊架，柱子上插著國旗 ---------- */
{ const s0 = near(31), s1 = near(80), D = -W / 2 - 2.5, CON = '#d8d2c2', b = new Batch();
  const flag = canvasTex(96, 64, (g, w, h) => { g.fillStyle = '#d42a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f3c8f'; g.fillRect(0, 0, w / 2, h / 2);
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w / 4, h / 4, 8, 0, 7); g.fill(); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.moveTo(w / 4 + Math.cos(a) * 9, h / 4 + Math.sin(a) * 9); g.lineTo(w / 4 + Math.cos(a + 0.26) * 14, h / 4 + Math.sin(a + 0.26) * 14); g.lineTo(w / 4 + Math.cos(a - 0.26) * 14, h / 4 + Math.sin(a - 0.26) * 14); g.fill(); } });
  const flagM = basic({ map: flag, side: THREE.DoubleSide });
  let i = 0; for (let q = s0; q <= s1; q += 4.6, i++) { const p = point(line, q), t = [p.nz, -p.nx];
    if (q + 4.6 <= s1 + 0.1) { const r = point(line, q + 4.6), a = at(p, D), c = at(r, D); b.beam([a[0], 3.2, a[1]], [c[0], 3.2, c[1]], 2.9, 0.42, CON, 0.04); }
    for (const d of [-1.05, 1.05]) { const [x, z] = at(p, D + d); b.box([x, 1.5, z], t, 0.42, 3, 0.42, CON, 0.03); circC(x, z, 0.3); }
    if (i % 2 === 0) { const [x, z] = at(p, D + 1.35); b.box([x, 2.3, z], t, 0.05, 1.2, 0.05, '#dddddd', 0); const m = plane(0.9, 0.6, flagM, x + t[0] * 0.48, 2.55, z + t[1] * 0.48); m.rotation.y = -Math.atan2(t[1], t[0]); }
    // 廊架裡的展示看板
    else { const [x, z] = at(p, D - 0.95); b.box([x + t[0] * 2.3, 1.3, z + t[1] * 2.3], t, 3, 1.5, 0.1, ['#e8d9a8', '#cfe0ea', '#f0d0c0'][i % 3], 0.02);
      // 看板有腳、有海報
      for (const u of [1.1, 3.5]) b.box([x + t[0] * u, 0.55, z + t[1] * u], t, 0.1, 1.1, 0.1, '#7d7462', 0.01);
      for (const [j, u] of [1.35, 2.3, 3.25].entries()) { const o = 0.07; b.box([x + t[0] * u + p.nx * o, 1.32, z + t[1] * u + p.nz * o], t, 0.72, 1.05, 0.03, ['#4d86ad', '#c2584a', '#5a9a6a', '#d9a53c'][(i + j) % 4], 0); b.box([x + t[0] * u + p.nx * (o + 0.02), 1.55, z + t[1] * u + p.nz * (o + 0.02)], t, 0.5, 0.2, 0.03, '#f4f1e6', 0); } } }
  b.build('風雨走廊'); }
