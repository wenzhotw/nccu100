/**
 * 醉夢溪北岸的沿溪道路。
 * 依 Google Earth 照片：從體育館南邊沿著溪往東，經過八角亭、四維網球場、游泳池南側，
 * 接上行政大樓旁車道、四維堂東側車道、環山三道（濟賢橋），最後到社資中心附近。
 * 西端順著體育館轉彎，接成西側道路（outer-roads.js 的 WEST_ROAD）。
 * 路線座標在 world/layout.js 的 CREEK_ROAD，地圖和區域判斷也共用。
 * 田徑場那一段另外有：北緣紅線、「連續彎路」標誌、凸面鏡；往橋頭的上坡、擋土牆與風雨走廊在 creek-rise.js、fengyu-corridor.js。
 */
import * as THREE from 'three';
import { tree } from '../vegetation.js';
import { elev, lift } from './creek-rise.js';
import { Strips, smooth } from './ribbon.js';
import { scene } from '../../core/engine.js';
import { basic, block, canvasTex, mk, plane, toon } from '../../render/kit.js';
import { circC } from '../../core/collision.js';
import { CREEK_ROAD, WEST_ROAD, creekRoadZ, onLine } from '../layout.js';

const W = 4.6;
const line = smooth([...CREEK_ROAD, ...WEST_ROAD.slice(1, 3)]).filter(p => p.x < 106), L = line.at(-1).s;
const near = x => line.reduce((a, p) => (Math.abs(p.x - x) < Math.abs(a.x - x) ? p : a)).s;
{ const s = new Strips('沿溪道路'), HW = W / 2;
  s.band(line, -HW, HW, lift(0.0225), '#5b6270');
  for (const k of [-1, 1]) for (const [a, c] of k < 0 ? [[0, near(-91.4)], [near(-84.6), near(24)]] : [[0, near(-90.8)], [near(-85.2), near(24)]]) s.band(line, k * (HW - 0.2) - 0.06, k * (HW - 0.2) + 0.06, lift(0.026), '#f4f4ee', a, c);
  s.dash(line, 0, 0.12, lift(0.026), '#f2c84b', 2, 2);
  // 田徑場、體育館這一段：兩邊畫紅線（禁止停車）
  for (const k of [-1, 1]) for (const [a, c] of k < 0 ? [[near(28), near(84.6)], [near(91.4), 1e9]] : [[near(28), 1e9]]) s.band(line, k * (HW - 0.2) - 0.11, k * (HW - 0.2) + 0.11, lift(0.026), '#d0524a', a, c);
  // 溪邊人行道
  s.band(line, -HW - 1.1, -HW, lift(0.0225), '#cfc6b4', near(-84), near(14.6));
  s.build(); }

/* ---------- 田徑場南側：路堤、擋土牆、白護欄和風雨走廊在 fengyu-corridor.js ---------- */
{  // 田徑場和馬路之間的樹（空拍：靠路一排）
  for (const [x, z] of [[34, -168.5], [47, -172.5], [55, -174.5], [70, -178.5], [77, -180.5], [33, -160], [44, -166], [52, -168.5], [31, -150], [33, -139]]) tree(x, z, 1.05); }
// 「連續彎路」警告標誌與凸面鏡
{ const EDGE_N = z => z + W / 2 + 0.3, x = 63, z = EDGE_N(creekRoadZ(63)) + 0.25, y = elev(x, creekRoadZ(63));
  mk(new THREE.CylinderGeometry(0.06, 0.06, 3, 6), toon('#e9e9e4'), x, y + 1.5, z, { out: 0.015 }); circC(x, z, 0.15);
  const tri = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#c9333a'; g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w - 6, h - 12); g.lineTo(6, h - 12); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w / 2, 26); g.lineTo(w - 24, h - 22); g.lineTo(24, h - 22); g.closePath(); g.fill();
    g.strokeStyle = '#111'; g.lineWidth = 9; g.beginPath(); g.moveTo(58, 48); g.lineTo(72, 64); g.lineTo(56, 78); g.lineTo(70, 96); g.stroke(); });
  const word = canvasTex(64, 192, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#111'; g.font = '900 40px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; [...'連續彎路'].forEach((c, i) => g.fillText(c, w / 2, 44 + i * 44)); });
  const t = plane(1.1, 1.1, basic({ map: tri, transparent: true, side: THREE.DoubleSide }), x, y + 2.75, z - 0.08);
  const v = plane(0.36, 1.08, basic({ map: word, side: THREE.DoubleSide }), x, y + 1.9, z - 0.08);
  [t, v].forEach(p => { p.rotation.y = Math.PI; });
  const mx = 42, mz = EDGE_N(creekRoadZ(42)) + 0.25, my = elev(mx, creekRoadZ(42));
  mk(new THREE.CylinderGeometry(0.06, 0.06, 3, 6), toon('#e9e9e4'), mx, my + 1.5, mz, { out: 0.015 }); circC(mx, mz, 0.15);
  const mirror = mk(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 20), toon('#e8743b'), mx, my + 2.9, mz - 0.1, { out: 0.02 }); mirror.rotation.x = Math.PI / 2;
  const glass = mk(new THREE.CircleGeometry(0.38, 20), basic({ color: '#bcd3e0' }), mx, my + 2.9, mz - 0.17); glass.rotation.y = Math.PI; }
