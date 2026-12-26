/**
 * 指南路店面模型。每一間由同一組零件拼成（樓身、騎樓、門面、窗戶、招牌框、頂樓），
 * 差別全部來自 layout.js 的資料；郵局、紫色老樓、攤位等特別的造型各有一個函式。
 * 店面朝 -z（面向指南路與校園）。沒有引擎依賴，可以在 Node 測試。
 */
import * as THREE from 'three';
import { createBatch } from './batch.js';
import { ARCADE, DEPTH, FLOOR, FRONT, PLACED, isShop } from './layout.js';

const GLASS = '#7fa6b2', GLASS2 = '#a3c3c9', FRAME = '#f0ede2', STEEL = '#9aa39e', SHUT = '#a4a9a6', SHUT2 = '#8b918f';
const GOODS = ['#e4574c', '#f0c94a', '#5b8ed6', '#6fb36a', '#f3efe4', '#e58aa8'];
const Z = d => FRONT + d;      // d：從店面外緣往裡面的深度，負的是往馬路突出

/** placed：排好位置的店；arcade：騎樓深；depth：樓身深；backdrop：是否放後面的公寓 */
export function createStreet({ placed = PLACED, arcade = ARCADE, depth = DEPTH, backdrop = true } = {}) {
  const B = createBatch(), hSigns = [], vSigns = [], occluders = [];
  const sign = (s, x, y, d, w, h) => hSigns.push({ s, x, y, z: Z(d), w, h });

  /* ---------- 共用零件 ---------- */
  function shutter(x, w, h, d, color = SHUT) {
    B.box(x, h / 2, Z(d), w, h, 0.08, color);
    for (let y = 0.3; y < h - 0.1; y += 0.34) B.box(x, y, Z(d - 0.05), w, 0.05, 0.04, SHUT2);
  }
  function glassDoor(x, w, d, u) {
    const h = 2.5;
    B.box(x, h / 2, Z(d), w, h, 0.08, u.dark ? '#f2d78a' : GLASS2);
    B.box(x, h - 0.06, Z(d - 0.07), w, 0.14, 0.1, u.dark ? '#33383d' : FRAME);
    B.box(x, 0.16, Z(d - 0.07), w, 0.32, 0.1, u.trim);
    const n = Math.max(3, Math.round(w / 1.3));
    for (let i = 0; i <= n; i++) B.box(x - w / 2 + w * i / n, h / 2, Z(d - 0.07), 0.08, h, 0.1, u.dark ? '#33383d' : FRAME);
    B.box(x - 0.12, 1.15, Z(d - 0.14), 0.05, 0.6, 0.05, '#6b7378'); B.box(x + 0.12, 1.15, Z(d - 0.14), 0.05, 0.6, 0.05, '#6b7378');
  }
  /** 開放店面：看得到裡面的桌椅或貨架 */
  function openFront(x, w, d, u) {
    const deep = arcade > 3;
    B.box(x, 1.4, Z(d + 0.1), w, 2.8, 0.1, deep ? '#f3dfb6' : '#a88462');
    if (!deep) {      // 門面淺的小吃店：牆上菜單、層架與一張小桌
      for (let i = 0; i < 3; i++) B.box(x - w * 0.34 + i * w * 0.17, 1.75, Z(d + 0.02), w * 0.14, 0.7, 0.05, ['#fbf3dc', '#e8c04a', '#fbf3dc'][i]);
      B.box(x - w * 0.18, 0.72, Z(d - 0.3), w * 0.42, 0.07, 0.5, '#e8d3a8', { out: 0.012 }); B.box(x - w * 0.18, 0.36, Z(d - 0.3), 0.1, 0.7, 0.1, STEEL);
      for (const k of [-0.32, -0.04]) B.cyl(x + w * k, 0.22, Z(d - 0.62), 0.15, 0.44, '#d85a4a');
    }
    B.box(x, 2.45, Z(d - 0.02), w, 0.5, 0.1, u.trim);
    B.box(x + w * 0.26, 0.55, Z(d - 0.5), w * 0.4, 1.1, 0.7, '#dfe3e0', { out: 0.02 });
    B.box(x + w * 0.26, 1.13, Z(d - 0.5), w * 0.44, 0.08, 0.8, '#f5f4ee');
    for (let i = 0; i < 4; i++) B.box(x + w * (0.13 + i * 0.087), 1.22, Z(d - 0.5), 0.3, 0.1, 0.4, GOODS[i]);
    if (arcade > 3) for (const [dx, dz] of [[-0.12, -1.4], [-0.32, -0.7]]) {
      const tx = x + w * dx;
      B.box(tx, 0.72, Z(d + dz), 0.95, 0.06, 0.62, '#e8d3a8', { out: 0.012 }); B.box(tx, 0.36, Z(d + dz), 0.1, 0.7, 0.1, STEEL);
      for (const k of [-0.7, 0.7]) B.cyl(tx + k, 0.22, Z(d + dz), 0.17, 0.44, '#d85a4a');
    }
  }
  function counter(x, w, d, u) {
    B.box(x, 1.4, Z(d + 0.05), w, 2.8, 0.1, u.wood ? '#e6c79c' : '#eadfc8');
    B.box(x, 0.52, Z(d - 0.65), w * 0.72, 1.04, 0.9, u.wood ? '#b98c5c' : u.trim, { out: 0.02 });
    B.box(x, 1.07, Z(d - 0.65), w * 0.76, 0.08, 1, '#f5f3ec');
    for (let i = 0; i < 3; i++) B.box(x + (i - 1) * w * 0.22, 2.25, Z(d - 0.05), w * 0.2, 0.6, 0.06, GOODS[(i * 2 + 1) % 6]);
    for (let i = 0; i < 5; i++) B.cyl(x - w * 0.24 + i * 0.22, 1.24, Z(d - 0.7), 0.07, 0.26, GOODS[i % 6]);
  }
  function goods(x, w, d) {      // 藥妝與生活百貨：店門兩側的花車
    for (const s of [-1, 1]) {
      const gx = x + s * w * 0.34;
      B.box(gx, 0.7, Z(d - 0.6), 1.1, 1.4, 0.45, '#f2f1ea', { out: 0.015 });
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) B.box(gx - 0.34 + c * 0.34, 0.32 + r * 0.42, Z(d - 0.86), 0.28, 0.26, 0.1, GOODS[(r * 2 + c + (s > 0 ? 3 : 0)) % 6]);
    }
  }
  function ac(x, y) {
    B.box(x, y, Z(-0.38), 0.95, 0.65, 0.5, '#eceadf', { out: 0.015 });
    B.box(x - 0.12, y, Z(-0.65), 0.46, 0.46, 0.04, '#7d8783'); B.box(x, y - 0.38, Z(-0.34), 1.05, 0.06, 0.6, STEEL);
  }
  function windows(u, y, f) {
    const w = u.w, x = u.x;
    if (u.win === 'glass') {
      const col = u.dark ? '#a9c6cc' : GLASS;
      B.box(x, y, Z(-0.03), w - 0.9, 1.95, 0.1, u.dark ? '#2f353a' : FRAME); 
      for (const s of [-1, 1]) B.box(x + s * (w - 1.1) / 4, y, Z(-0.09), (w - 1.3) / 2, 1.75, 0.06, col);
      B.box(x - w * 0.12, y + 0.45, Z(-0.13), w * 0.34, 0.12, 0.03, '#ddecec');
      return;
    }
    if (u.win === 'strip') {
      B.box(x, y, Z(-0.03), w - 0.5, 1.6, 0.08, FRAME);
      const n = 4; for (let i = 0; i < n; i++) B.box(x - (w - 0.5) / 2 + (w - 0.5) * (i + 0.5) / n, y, Z(-0.08), (w - 0.5) / n - 0.14, 1.42, 0.06, i % 2 ? GLASS2 : GLASS);
      return;
    }
    if (u.win === 'ribs') {     // 全家那棟：黃綠磁磚、一條一條的直肋
      const n = 10;
      B.box(x, y - 0.35, Z(-0.03), w - 0.2, 0.9, 0.08, '#6e7f83');
      for (let i = 0; i <= n; i++) B.box(x - w / 2 + 0.12 + (w - 0.24) * i / n, y + 0.1, Z(-0.14), 0.18, 2.5, 0.28, '#8fae7c');
      return;
    }
    if (u.win === 'balcony' && f > 0) {   // 退縮的陽台與欄杆，晾著衣服
      B.box(x, y + 0.1, Z(-0.02), w - 0.5, 2.3, 0.06, '#7d7a72'); B.box(x, y + 0.1, Z(-0.06), w * 0.5, 1.9, 0.05, GLASS);
      B.box(x, y - 1.05, Z(-0.45), w - 0.2, 0.14, 0.9, '#d9d4c6', { out: 0.02 }); B.box(x, y - 0.12, Z(-0.86), w - 0.2, 0.07, 0.07, '#e6e6df');
      for (let i = 0; i <= 12; i++) B.box(x - w / 2 + 0.15 + (w - 0.3) * i / 12, y - 0.55, Z(-0.86), 0.04, 0.9, 0.04, '#e6e6df');
      for (let i = 0; i < 4; i++) B.box(x - 0.6 + i * 0.45, y + 0.35, Z(-0.5), 0.34, 0.6, 0.05, GOODS[(i * 2 + f) % 6]);
      return;
    }
    const n = w > 7 ? 4 : 3, step = (w - 0.4) / n;
    for (let i = 0; i < n; i++) {
      const wx = x - (w - 0.4) / 2 + step * (i + 0.5);
      B.box(wx, y, Z(-0.03), step - 0.22, 1.7, 0.08, FRAME); B.box(wx, y, Z(-0.08), step - 0.4, 1.52, 0.06, (i + f) % 2 ? GLASS : GLASS2);
      B.box(wx, y, Z(-0.12), 0.05, 1.52, 0.04, FRAME); B.box(wx, y - 0.92, Z(-0.12), step - 0.12, 0.1, 0.24, '#d8d2c2');
    }
    if (u.win === 'grille' && f < 2) {
      const gw = w - 0.7;
      for (let i = 0; i <= 11; i++) B.box(x - gw / 2 + gw * i / 11, y, Z(-0.6), 0.04, 1.9, 0.04, '#b5beb6');
      for (const dy of [-0.95, 0, 0.95]) B.box(x, y + dy, Z(-0.6), gw, 0.05, 0.05, '#b5beb6');
      B.box(x, y - 0.98, Z(-0.32), gw, 0.05, 0.6, STEEL); B.box(x, y + 1.02, Z(-0.36), gw + 0.2, 0.07, 0.72, f ? '#7fae96' : '#a9b7ae');
    }
    if (!f) ac(x + w * 0.28, y - 0.62);
  }
  function roof(u, h) {
    const x = u.x, w = u.w;
    B.box(x, h + 0.14, Z(depth / 2), w - 0.02, 0.28, depth + 0.16, u.dark ? '#33383d' : '#c4c1b4', { out: 0.03 });
    if (u.roof === 'tin') {
      B.box(x, h + 1.45, Z(depth * 0.46), w - 0.1, 0.1, depth * 0.72, u.closed ? '#6fae9a' : '#b46a56', { out: 0.025, rx: -0.06 });
      B.box(x, h + 0.75, Z(depth * 0.6), w - 0.5, 1.2, depth * 0.34, '#cbd0c8');
      for (const s of [-1, 1]) B.box(x + s * (w / 2 - 0.2), h + 0.8, Z(0.9), 0.09, 1.2, 0.09, STEEL);
      for (let i = 0; i < 9; i++) B.box(x - w / 2 + 0.4 + i * (w - 0.8) / 8, h + 1.52, Z(depth * 0.46), 0.06, 0.05, depth * 0.72, u.closed ? '#5b9582' : '#99523f', { rx: -0.06 });
    } else if (u.roof === 'tank') {
      for (const s of [-0.5, 0.5]) B.box(x + 0.8 + s, h + 0.6, Z(depth / 2), 0.1, 0.9, 0.9, STEEL);
      B.cyl(x + 0.8, h + 1.75, Z(depth / 2), 0.75, 1.4, '#d3dbd8', { out: 0.03 }); B.cyl(x + 0.8, h + 2.5, Z(depth / 2), 0.4, 0.14, '#b3bdb9');
    } else if (u.roof === 'frame') {      // 頂樓的廣告鋼架
      for (let i = 0; i <= 4; i++) B.box(x - w / 2 + 0.3 + (w - 0.6) * i / 4, h + 1.35, Z(0.4), 0.07, 2.2, 0.07, '#d0cfc6');
      for (const dy of [0.6, 1.4, 2.3]) B.box(x, h + dy, Z(0.4), w - 0.5, 0.06, 0.06, '#d0cfc6');
      for (const s of [-1, 1]) B.box(x + s * w * 0.3, h + 1.1, Z(1.1), 0.06, 2.3, 0.06, '#d0cfc6', { rx: -0.6 });
    }
  }
  function vertical(u, h) {
    if (!u.v) return;
    const vh = Math.min(4.6, Math.max(3.2, h - 4.4)), y = 4.7 + vh / 2, x = u.x1 - 0.3, w = vh / 4;
    B.box(x, y, Z(-0.35 - w / 2), 0.2, vh + 0.12, w + 0.12, '#efe9da', { out: 0.02 });
    for (const dy of [-vh * 0.36, vh * 0.36]) B.box(x, y + dy, Z(-0.2), 0.08, 0.08, 0.5, '#5b625d');
    vSigns.push({ s: u.v, x, y, z: Z(-0.35 - w / 2), w, h: vh });
  }
  const occlude = (x, y, z, sx, sy, sz) => occluders.push([x, y, z, sx, sy, sz]);

  /* ---------- 一般店面：一樓是騎樓，樓身從騎樓上方開始 ---------- */
  function shop(u) {
    const { x, w } = u, h = u.floors * FLOOR + 0.6 + u.dh, top = 3.1, purple = u.kind === 'purple';
    B.box(x, (h + top) / 2, Z(depth / 2), w - 0.03, h - top, depth, u.wall, { out: 0.04 });
    occlude(x, (h + top) / 2, Z(depth / 2), w, h - top, depth);
    B.box(x, 1.55, Z((arcade + depth) / 2 + 0.05), w - 0.03, 3.1, depth - arcade - 0.1, u.base || u.wall);
    occlude(x, 1.55, Z((arcade + depth) / 2), w, 3.1, depth - arcade);
    B.box(x, 3.02, Z(arcade / 2), w - 0.03, 0.2, arcade, '#f0eadb');
    B.box(x, 0.04, Z(arcade / 2), w - 0.02, 0.08, arcade + 0.1, purple ? '#c9c4ba' : ['#d2c4ac', '#c7c9c2', '#d0b096'][Math.round(Math.abs(x)) % 3]);
    B.box(x, 2.88, Z(1.6), 1.2, 0.06, 0.3, '#fff6dc'); 
    for (const px of [u.x0 + 0.22, u.x1 - 0.22]) {
      B.box(px, 1.5, Z(0.2), 0.4, 3, 0.42, u.wood ? '#a5694c' : u.dark ? '#565c62' : u.base || '#ebe5d6', { out: 0.025 });
      B.box(px, 0.3, Z(0.2), 0.46, 0.6, 0.48, u.trim);
    }
    const d = arcade, fw = w - 0.9;
    if (u.front === 'shutter') {
      shutter(x, fw, 2.7, d - 0.02, u.closed ? '#b0a9a0' : '#9fb0b4');
      if (u.closed) B.box(x + 0.7, 1.5, Z(d - 0.12), 0.7, 0.5, 0.03, '#fbf6e6');      // 歇業公告
    } else if (u.front === 'open') openFront(x, fw, d, u);
    else if (u.front === 'counter') counter(x, fw, d, u);
    else glassDoor(x, fw, d, u);
    if (u.goods) goods(x, w, d);
    if (u.bench) for (const s of [-1, 1]) { B.box(x + s * 1.1, 0.45, Z(1.2), 1.5, 0.08, 0.5, '#4d555c', { out: 0.012 }); B.box(x + s * 1.1, 0.75, Z(1.45), 1.5, 0.5, 0.06, '#4d555c'); }
    if (u.planter) { B.box(x + 1, 0.3, Z(3.6), 2, 0.4, 0.5, '#b5563f', { out: 0.015 }); for (let i = 0; i < 6; i++) B.ball(x + 0.2 + i * 0.32, 0.62, Z(3.6), 0.22, i % 2 ? '#5f9d4a' : '#e4574c'); }
    if (u.plants) for (let i = 0; i < 5; i++) { B.cyl(x + w * 0.3 + (i % 2) * 0.5, 0.25, Z(0.9 + i * 0.6), 0.2, 0.42, '#c06a45'); B.ball(x + w * 0.3 + (i % 2) * 0.5, 0.75, Z(0.9 + i * 0.6), 0.42, i % 2 ? '#4c9a47' : '#6bc35b'); }
    // 招牌
    const sh = u.sign ? u.sign.h || 1 : 0, sy = 3.18 + sh / 2;
    B.box(x, 3.12, Z(-0.62), w - 0.03, 0.1, 1.24, purple ? '#e6e2da' : '#7f8a82', { out: 0.02 });
    if (u.sign) {
      B.box(x, sy, Z(-0.16), w - 0.12, sh + 0.08, 0.3, '#f0eadb', { out: 0.025 });
      sign(u.sign, x, sy, -0.32, w - 0.22, sh);
    }
    // 樓上
    for (let f = 1; f < u.floors; f++) {
      const y = 0.6 + f * FLOOR + 1.75 + (f === 1 && sh > 1.1 ? 0.25 : 0);
      if (purple) { purpleWindows(u, y); continue; }
      if (f === 2 && u.up) {
        B.box(x, y - 1.12, Z(-0.2), w - 0.3, 0.95, 0.34, '#f0eadb', { out: 0.025 });
        sign(u.up, x, y - 1.12, -0.38, w - 0.4, 0.86);
        B.box(x, y + 0.35, Z(-0.03), w - 0.6, 1.25, 0.08, FRAME); for (let i = 0; i < 4; i++) B.box(x - (w - 0.6) / 2 + (w - 0.6) * (i + 0.5) / 4, y + 0.35, Z(-0.08), (w - 0.6) / 4 - 0.12, 1.08, 0.06, GLASS);
        continue;
      }
      if (u.win !== 'none') windows(u, y, f - 1);
    }
    vertical(u, h);
    if (u.lantern) for (const k of [-1.2, 0, 1.2]) { B.cyl(x + k, 2.45, Z(-0.3), 0.22, 0.5, '#d8402f', { out: 0.015 }); B.cyl(x + k, 2.73, Z(-0.3), 0.12, 0.08, '#3a2c2a'); }
    if (u.garden) for (let i = 0; i < 7; i++) B.ball(x - w * 0.42 + i * w * 0.14, 4 + (i % 2) * 0.3, Z(-0.45), 0.42 + (i % 3) * 0.12, ['#4c9a47', '#5cb150', '#6bc35b'][i % 3], { out: 0.03 });
    if (depth < 5) for (let f = 0; f < u.floors; f++) for (const s of [-1, 1]) B.box(x + s * w * 0.24, 1.9 + f * FLOOR, Z(depth + 0.04), w * 0.3, 1.2, 0.08, f % 2 ? GLASS : GLASS2);   // 校園那一面看得到的後窗
    if (purple) B.box(x, h + 0.14, Z(depth / 2), w, 0.28, depth + 0.3, '#7d5f8b', { out: 0.03 }); else roof(u, h);
  }
  /** 107 到 109 號：紫色外牆、紅磚鑲邊的窗、鑄鐵花台與壁燈 */
  function purpleWindows(u, y) {
    const n = Math.round(u.w / 2.7);
    for (let i = 0; i < n; i++) {
      const wx = u.x0 + u.w * (i + 0.5) / n;
      B.box(wx, y, Z(-0.03), 1.15, 1.6, 0.1, '#6f9184'); B.box(wx, y, Z(-0.09), 0.95, 1.42, 0.06, GLASS2);
      B.box(wx, y, Z(-0.13), 0.06, 1.42, 0.04, FRAME); B.box(wx, y + 0.2, Z(-0.13), 0.95, 0.06, 0.04, FRAME);
      for (const s of [-1, 1]) for (let k = 0; k < 5; k++) B.box(wx + s * (0.72 + (k % 2) * 0.09), y - 0.74 + k * 0.37, Z(-0.06), 0.28 + (k % 2) * 0.18, 0.3, 0.14, k % 2 ? '#cf8a63' : '#bd7250');
      B.box(wx, y + 0.95, Z(-0.06), 1.75, 0.26, 0.14, '#c57d58');
      B.box(wx, y - 0.88, Z(-0.3), 1.3, 0.05, 0.5, '#4a4650'); for (let k = 0; k <= 6; k++) B.box(wx - 0.63 + k * 0.21, y - 0.7, Z(-0.54), 0.03, 0.34, 0.03, '#4a4650');
    }
    B.box(u.x, y - 1.32, Z(-0.1), u.w, 0.16, 0.26, '#8a6a98');
  }

  /* ---------- 特別的造型 ---------- */
  function stall(u) {        // 鐵皮棚小吃攤：推車、直立招牌
    const { x, w } = u;
    for (let i = 0; i < 9; i++) B.box(x - w / 2 + (i + 0.5) * w / 9, 2.95, Z(2.7), w / 9 - 0.03, 0.09, 6.2, i % 2 ? '#b8bfa4' : '#a9b196', { rx: -0.07 });
    for (const px of [u.x0 + 0.15, u.x1 - 0.15]) B.box(px, 1.35, Z(-0.1), 0.12, 2.7, 0.12, STEEL);
    B.box(x, 1.45, Z(5.3), w, 2.9, 0.2, '#8f8a80'); occlude(x, 1.45, Z(5.3), w, 2.9, 0.4);
    B.box(x + 0.7, 0.6, Z(0.9), 2, 0.8, 0.8, '#33426e', { out: 0.02 }); B.box(x + 0.7, 1.35, Z(0.9), 1.9, 0.7, 0.7, GLASS2);
    for (let i = 0; i < 4; i++) B.box(x + i * 0.45, 1.15, Z(0.85), 0.3, 0.2, 0.5, GOODS[i]);
    B.box(x + 0.7, 2.05, Z(0.7), 2.1, 0.7, 0.16, '#efe9da', { out: 0.02 }); sign(u.sign, x + 0.7, 2.05, 0.6, 2, 0.6);
    for (const s of [-0.6, 0.6]) B.cyl(x + 0.7 + s, 0.17, Z(0.55), 0.17, 0.1, '#2f3138', { rx: Math.PI / 2 });
    B.box(x - 1.4, 0.5, Z(1.2), 1.6, 1, 0.8, '#c9cecb', { out: 0.02 }); B.box(x - 1.4, 1.03, Z(1.2), 1.7, 0.07, 0.9, '#eceeea');
  }
  function low(u) {          // 兩層樓老平房：雨棚、藍色鐵捲門、麵包櫃
    const { x, w } = u;
    B.box(x, 2.9, Z(depth / 2 + 0.4), w - 0.03, 5.8, depth - 0.8, u.wall, { out: 0.04 }); occlude(x, 2.9, Z(depth / 2 + 0.4), w, 5.8, depth - 0.8);
    B.box(x, 5.95, Z(depth / 2), w, 0.24, depth + 0.2, '#8f9a86', { out: 0.03 });
    [['#4a93b8', -3], ['#e0a14a', 0], ['#4a93b8', 3]].forEach(([c, dx], i) => {
      if (i === 1) { B.box(x, 1.3, Z(0.3), 2.5, 2.6, 0.1, '#f3dfb6'); B.box(x, 0.55, Z(-0.05), 2.1, 1.1, 0.6, '#d98b3f', { out: 0.02 }); for (let k = 0; k < 5; k++) B.ball(x - 0.8 + k * 0.4, 1.2, Z(-0.05), 0.17, '#e9b768'); }
      else shutter(x + dx, 2.5, 2.5, 0.32, c);
      B.box(x + dx, 2.85, Z(-0.45), 2.85, 0.08, 1.5, ['#b49a86', '#8a8f8c', '#b49a86'][i], { rx: -0.22, out: 0.015 });
    });
    for (const dx of [-3, -0.2, 2.8]) { B.box(x + dx, 4.5, Z(0.36), 1.5, 1.2, 0.1, FRAME); B.box(x + dx, 4.5, Z(0.31), 1.3, 1.02, 0.06, GLASS); for (let k = 0; k < 6; k++) B.box(x + dx - 0.6 + k * 0.24, 4.5, Z(0.1), 0.03, 1.1, 0.03, '#a5aca4'); }
    ac(x + 1.3, 4.3);
  }
  function post(u) {         // 郵局：木紋磚、綠色長招牌、坡道欄杆、紅綠郵筒
    const { x, w } = u;
    B.box(x, 1.95, Z(1.6 + 2.7), w - 0.03, 3.9, 5.4, u.wall, { out: 0.04 }); occlude(x, 1.95, Z(4.3), w, 3.9, 5.4);
    for (let y = 0.5; y < 3.2; y += 0.5) B.box(x - w * 0.27, y, Z(1.57), w * 0.44, 0.04, 0.04, '#b38f6c');
    B.box(x, 0.35, Z(0.95), w - 0.4, 0.7, 1.3, '#b9b2a4', { out: 0.02 });
    B.box(x + 1.4, 1.95, Z(1.52), 4.6, 2.4, 0.1, GLASS2); for (let i = 0; i <= 4; i++) B.box(x - 0.9 + i * 1.15, 1.95, Z(1.46), 0.09, 2.4, 0.1, FRAME);
    B.box(x - w * 0.27, 2, Z(1.5), 3.6, 1.7, 0.08, '#cfe4f0', { out: 0.02 }); B.box(x - w * 0.27, 1.65, Z(1.45), 3.4, 0.6, 0.03, '#8ec07e'); B.box(x - w * 0.27 + 0.9, 2.2, Z(1.44), 0.8, 0.6, 0.03, '#e8788a');
    B.box(x, 3.75, Z(0.2), w + 0.2, 1.35, 1.6, '#f1f0ea', { out: 0.04 });
    sign(u.sign, x, 3.75, -0.62, w, 1.2);
    for (const s of [-1, 1]) B.box(x + s * (w / 2 - 1), 4.75, Z(3.4), 1.2, 0.8, 3, '#7da08c');
    for (let i = 0; i <= 10; i++) B.box(x - 0.4 + i * 0.55, 1.15, Z(0.35), 0.05, 0.9, 0.05, '#c3c7c5');
    B.box(x + 2.3, 1.6, Z(0.35), 5.6, 0.06, 0.06, '#c3c7c5');
    for (let i = 0; i < 3; i++) B.box(x - 1.7, 0.12 + i * 0.2, Z(0.1 + i * 0.28), 1.6, 0.24, 0.3, '#e5c04a');
    [['#2f8a55', -3.2], ['#d8393a', -4]].forEach(([c, dx]) => { B.box(x + dx, 1.05, Z(-0.7), 0.62, 0.9, 0.5, c, { out: 0.02 }); B.cyl(x + dx, 0.32, Z(-0.7), 0.09, 0.64, c); B.box(x + dx, 1.3, Z(-0.97), 0.4, 0.06, 0.03, '#2a2c35'); });
  }
  function campus(u) {       // 117 號：米白磁磚大樓、中央內凹的深色百葉
    const { x, w } = u, h = 13;
    for (const s of [-1, 1]) { B.box(x + s * (w / 2 - 2.4), h / 2, Z(1.2 + 3), 4.8, h, 6, u.wall, { out: 0.05 }); occlude(x + s * (w / 2 - 2.4), h / 2, Z(4.2), 4.8, h, 6); }
    B.box(x, h / 2, Z(5.2), w - 9, h, 4, '#cfc5b4'); occlude(x, h / 2, Z(5.2), w - 9, h, 4);
    B.box(x, 12.2, Z(3), w - 9.4, 1.6, 3.6, u.wall, { out: 0.03 });
    B.box(x, 7.6, Z(3.1), 6.4, 7.4, 0.2, '#3c3a4c'); for (let y = 4.2; y < 11.2; y += 0.34) B.box(x, y, Z(2.96), 6.4, 0.1, 0.12, '#8a879a');
    for (const s of [-1, 1]) for (const y of [5.6, 7.9, 10.2]) { B.box(x + s * 2, y, Z(2.86), 1, 0.9, 0.1, '#55526a'); }
    B.box(x, 3.6, Z(2.2), 6.7, 0.24, 2.2, '#d9d0c0', { out: 0.02 });
    B.box(x, 1.75, Z(3.1), 6.4, 3.3, 0.1, '#e8cfa2'); for (const s of [-1, 1]) B.box(x + s * 1.1, 1.4, Z(3), 1.9, 2.7, 0.1, '#9a5a3c', { out: 0.015 });
    for (let i = 0; i < 3; i++) B.box(x, 0.08 + i * 0.13, Z(1.5 + i * 0.35), 6.4, 0.16, 0.9, i % 2 ? '#e0c45a' : '#cbbfa9');
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { B.box(x + s * (5.0 + i * 0.62), 2.6, Z(1.17), 0.4, 1.4, 0.06, FRAME); B.box(x + s * (5.0 + i * 0.62), 2.6, Z(1.13), 0.3, 1.25, 0.05, '#4d857d'); }
    B.box(x + 2.6, 1.3, Z(1.1), 0.9, 2.2, 0.14, '#f4f4ee', { out: 0.015 }); B.box(x + 2.6, 2.1, Z(1.0), 0.86, 0.5, 0.05, '#2d4f9e');
    // 招牌框背面貼齊兩側翼樓，文字留在框與描邊前方。
    B.box(x, 4.15, Z(1.10), 6, 0.86, 0.16, '#f0eadb', { out: 0.02 }); sign(u.sign, x, 4.15, 0.99, 5.8, 0.76);
    B.box(x - 5.6, 0.5, Z(0.3), 1.5, 0.1, 0.5, '#f4f4ee', { out: 0.012 }); B.box(x - 5.6, 0.85, Z(0.55), 1.5, 0.5, 0.06, '#f4f4ee'); for (const s of [-0.6, 0.6]) B.box(x - 5.6 + s, 0.25, Z(0.35), 0.08, 0.5, 0.4, '#d5d5cd');
  }

  function alumni(u) {       // 校友服務中心：白牆、黑瓦斜屋頂、面向正門的玻璃帷幕、牆上的大海報
    const { x, w } = u, d = 7, h = 5.4;
    B.box(x, h / 2, Z(d / 2), w - 0.4, h, d, u.wall, { out: 0.05 }); occlude(x, h / 2, Z(d / 2), w, h, d);
    for (const s of [-1, 1]) {
      B.box(x + s * w * 0.255, h + 0.62, Z(d / 2), w * 0.54, 0.24, d + 1.1, '#4a4f55', { out: 0.04, rz: -s * 0.2 });
      for (let i = 0; i < 12; i++) B.box(x + s * w * 0.255, h + 0.77, Z(-0.4 + i * (d + 0.8) / 11), w * 0.54, 0.07, 0.12, '#5d636a', { rz: -s * 0.2 });
      B.box(x + s * w * 0.13, h + 0.28, Z(0.1), w * 0.26, 0.7, 0.14, u.wall);
    }
    B.box(x, h + 1.2, Z(d / 2), 0.34, 0.24, d + 1.2, '#3c4146');
    const gx = u.x1 - 0.16;      // 東側的玻璃帷幕與黑色立柱
    B.box(gx, 3.6, Z(d / 2), 0.14, 3, d - 0.3, '#7fa49c'); for (let i = 0; i <= 7; i++) B.box(gx + 0.1, 3.6, Z(0.2 + i * (d - 0.4) / 7), 0.1, 3.1, 0.1, '#4b4a42');
    for (const y of [2.1, 3.1, 4.1, 5.1]) B.box(gx + 0.1, y, Z(d / 2), 0.1, 0.1, d - 0.3, '#4b4a42'); for (let i = 0; i < 7; i++) B.box(gx + 0.02, 1, Z(0.6 + i), 0.16, 2, 0.16, '#33343a');
    // 海報：藍色校隊海報、校園地圖
    const px = x + w * 0.24, qx = x - w * 0.2;
    B.box(px, 2.35, Z(-0.06), w * 0.36, 3.4, 0.08, '#2a5fae', { out: 0.02 }); B.box(px, 1.3, Z(-0.12), w * 0.33, 1, 0.03, '#1d3f86');
    for (let i = 0; i < 7; i++) { const a = px - w * 0.14 + i * w * 0.046, b = 2.55 + (i % 2) * 0.55; B.box(a, b, Z(-0.13), 0.24, 0.5, 0.04, i % 2 ? '#f4f4ee' : '#8fc0ea'); B.ball(a, b + 0.38, Z(-0.13), 0.12, '#f0c8a4'); }
    B.ball(px - w * 0.06, 3.8, Z(-0.13), 0.17, '#e8803a'); B.box(px, 1.35, Z(-0.15), w * 0.24, 0.22, 0.03, '#ffffff'); B.box(px, 1.02, Z(-0.15), w * 0.16, 0.1, 0.03, '#f2c84b');
    B.box(qx, 2.35, Z(-0.06), w * 0.42, 3.4, 0.08, '#cfe4e4', { out: 0.02 });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (r !== 1 || c !== 1) B.box(qx - w * 0.14 + c * w * 0.14, 3.35 - r * 0.85, Z(-0.12), w * 0.1, 0.52, 0.04, ['#e8a070', '#7fb8a4', '#efc89a'][(r + c) % 3]);
    B.box(x, 4.75, Z(-0.08), 4.4, 0.8, 0.12, '#f0eadb', { out: 0.02 }); sign(u.sign, x, 4.75, -0.16, 4.2, 0.7);
  }

  const special = { stall, low, post, campus, alumni };
  for (const u of placed) { if (isShop(u)) shop(u); else if (special[u.kind]) special[u.kind](u); }

  /* ---------- 後面的公寓：從巷口看進去不會是空地 ---------- */
  if (backdrop) for (const [x, w, h, c] of [[156, 14, 15, '#d8cdbb'], [72, 15, 17, '#cfc6bd'], [44, 16, 14, '#d9cdb6'], [8, 13, 24, '#c6bfb6'], [-17, 12, 16, '#d99a6c'], [-31, 9, 19, '#cdc7bd'], [-52, 9, 15, '#d8d2c6'], [-90, 16, 13, '#cfd4c8'], [-109, 11, 15, '#d9d0c0']]) {
    const z = Z(26);
    B.box(x, h / 2, z, w, h, 9, c, { out: 0.05 }); B.box(x, h + 0.2, z, w + 0.3, 0.4, 9.3, '#b7b2a6');
    for (let y = 2.4; y < h - 1; y += 2.9) for (let i = 0; i < Math.floor(w / 3); i++) {
      const wx = x - w / 2 + 1.5 + i * 3; B.box(wx, y, z - 4.55, 1.9, 1.3, 0.1, '#7f99a2'); B.box(wx, y - 0.85, z - 4.75, 2.2, 0.35, 0.5, '#e4ded0');
    }
  }
  return { batch: B, hSigns, vSigns, occluders };
}

/** 招牌平面：把一批招牌併成一個網格。uv(i) 給第 i 格的貼圖座標 */
export function signGeometry(list, uv, vertical) {
  const pos = [], tex = [], idx = [];
  const quad = (p, [u0, u1, v0, v1]) => { const n = pos.length / 3; pos.push(...p); tex.push(u0, v0, u1, v0, u1, v1, u0, v1); idx.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  list.forEach((s, i) => {
    const { x, y, z, w, h } = s, a = y - h / 2, b = y + h / 2, r = w / 2;
    if (!vertical) quad([x + r, a, z, x - r, a, z, x - r, b, z, x + r, b, z], uv(i));
    else for (const k of [-1, 1]) quad([x + k * 0.11, a, z + k * r, x + k * 0.11, a, z - k * r, x + k * 0.11, b, z - k * r, x + k * 0.11, b, z + k * r], uv(i));
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(tex, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
