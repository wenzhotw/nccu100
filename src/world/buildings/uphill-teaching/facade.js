/** 立面零件：樓層、窗、帶狀飾條、屋頂女兒牆、招牌。各棟用同一套，差別在配色與節奏。 */
import * as THREE from 'three';
import { scene } from '../../../core/engine.js';
import { basic, canvasTex } from '../../../render/kit.js';
import { ccw, offset, wall } from './batch.js';
import { W, Y } from './layout.js';
import { heightAt } from './terrain.js';

const GLASS = ['#6d93ae', '#7ba2ba', '#5f86a3', '#86adc0'], CURTAIN = '#d9d3c0', FRAME = '#f1eee6';
export const FLOOR = 2.75;
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** 一扇窗：深色窗洞、白框、中間窗櫺、窗台 */
export function window_(f, u0, u1, y0, y1, { frame = FRAME, mull = 1, sill = '#c9c3b6', rail = 0 } = {}) {
  if (f.skip?.some(s => u1 > s[0] && u0 < s[1] && y1 > s[2] && y0 < s[3])) return;   // 門廳和招牌後面不開窗
  f.pane(u0, u1, y0, y1, 0.02, GLASS[Math.floor(R() * 4)]);
  if (R() < 0.22) f.pane(u0, u0 + (u1 - u0) * (0.3 + R() * 0.3), y0, y1, 0.03, CURTAIN);
  else f.pane(u0 + 0.1, u0 + (u1 - u0) * 0.35, y1 - (y1 - y0) * 0.5, y1 - 0.08, 0.03, '#a9cbd8');   // 天空反光
  const t = 0.09; f.box(u0 - t, u1 + t, y1, y1 + t, 0, 0.12, frame, 0); f.box(u0 - t, u0, y0, y1, 0, 0.12, frame, 0); f.box(u1, u1 + t, y0, y1, 0, 0.12, frame, 0);
  for (let i = 1; i <= mull; i++) { const u = u0 + (u1 - u0) * i / (mull + 1); f.box(u - 0.035, u + 0.035, y0, y1, 0.02, 0.09, frame, 0); }
  if (rail) f.box(u0, u1, y0 + (y1 - y0) * rail - 0.03, y0 + (y1 - y0) * rail + 0.03, 0.02, 0.08, frame, 0);
  if (sill) f.box(u0 - 0.14, u1 + 0.14, y0 - 0.13, y0, 0, 0.24, sill, 0);
}
/** 零星幾塊深淺不同的磚，牆面才不會死平 */
export function bricks(f, y0, y1, cols, n = 0.35) { for (let k = 0; k < f.len * (y1 - y0) * n; k++) { const u = 0.3 + R() * (f.len - 1), y = y0 + 0.2 + Math.round(R() * (y1 - y0 - 0.5) / 0.16) * 0.16; f.pane(u, u + 0.34 + R() * 0.3, y, y + 0.11, 0.012, cols[Math.floor(R() * cols.length)]); } }

/**
 * 一棟樓的主體。poly 是地圖座標的輪廓，e 一樓地面海拔。
 * style(f, floor, y, ctx) 畫每面牆每一層；低於平臺而露出來的地方自動往下長（山坡上的樓就是這樣）。
 */
export function mass(b, poly, { e, floors, h = FLOOR, wallColor, base = '#aba598', roof = '#a9a69e', style, parapet = 0.9, cap = '#d6d0c2', brick, clears = [] }) {
  const p = ccw(poly.map(W)), y0 = Y(e), top = y0 + floors * h, walls = [];
  let low = y0; for (const a of p) low = Math.min(low, heightAt(...a) - 1); for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length]; low = Math.min(low, heightAt((a[0] + c[0]) / 2, (a[1] + c[1]) / 2) - 1); }
  b.prism(p, low, top, wallColor, { top: roof, out: 0.08 });
  p.forEach((a, i) => { const f = wall(b, a, p[(i + 1) % p.length]); f.i = i; if (f.len >= 0.5) walls.push(f); });
  for (const { at, u = 0.5, w, h: hh, y = 0 } of clears) { const f = facing({ walls }, at); (f.skip ??= []).push([f.len * u - w / 2, f.len * u + w / 2, y0 + y - 1, y0 + y + hh]); }
  walls.forEach(f => {
    const i = f.i;
    const ground = u => heightAt(...f.P(u, 0.7)), lo = Math.min(ground(0.4), ground(f.len / 2), ground(f.len - 0.4)); f.low = lo; f.mid = f.P(f.len / 2, 0);
    f.box(0, f.len, Math.min(lo, y0) - 0.5, y0 + 0.35, 0, 0.1, base, 0);
    // 往下多出來的樓層
    const under = Math.max(0, Math.floor((y0 - lo - 0.5) / h));
    for (let k = -Math.min(under, 3); k < floors; k++) style?.(f, k, y0 + k * h, { i, floors, h, y0, top });
    if (brick) bricks(f, y0 + 0.4, top - 0.2, brick);
    // 女兒牆
    f.box(-0.05, f.len + 0.05, top - 0.02, top + parapet, -0.28, 0.1, wallColor, 0.04); f.box(-0.1, f.len + 0.1, top + parapet, top + parapet + 0.16, -0.36, 0.2, cap, 0.03);
  });
  occluder(p, low, top + parapet);
  return { p, walls, y0, top, low };
}
/** 給鏡頭判斷遮擋用的隱形外殼 */
export function occluder(p, y0, y1) {
  const s = new THREE.Shape(p.map(a => new THREE.Vector2(a[0], -a[1]))), g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, basic({ side: THREE.DoubleSide })); m.position.y = y0; m.visible = false; m.userData.cameraOccluder = true; scene.add(m);
}
/** 屋頂上的水塔、空調與梯間 */
export function roofStuff(b, p, y, n = 4, col = '#c3bdb0') {
  const q = offset(p, -1.8), xs = q.map(a => a[0]), zs = q.map(a => a[1]); let k = 0, tries = 0;
  const inside = (x, z) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > z) !== (q[j][1] > z) && x < (q[j][0] - q[i][0]) * (z - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
  while (k < n && tries++ < 200) { const x = Math.min(...xs) + R() * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + R() * (Math.max(...zs) - Math.min(...zs)); if (!inside(x, z)) continue; k++;
    if (k % 3 === 0) { b.cyl(x, z, y + 0.5, y + 2, 0.7, 0.7, '#cfd3d4', 10); b.box([x, y + 0.25, z], [1, 0], 1.3, 0.5, 1.3, col); } else if (k % 3 === 1) { b.box([x, y + 0.45, z], [0.9, 0.436], 1.6, 0.9, 1, '#d8d8d2'); b.cyl(x, z, y + 0.9, y + 1, 0.36, 0.36, '#7c8088', 8, 0); } else b.box([x, y + 1.1, z], [0.8, 0.6], 2.4, 2.2, 2, col, 0.05); }
}
/** 牆上的字。w 公尺寬，字高 h */
export function lettering(f, txt, u, y, h, color, { d = 0.16, gap = 1.12, latin = '', shadow = 'rgba(40,36,60,.55)' } = {}) {
  const n = [...txt].length, w = h * gap * n, cw = 96 * n, ch = latin ? 130 : 96;
  const tex = canvasTex(cw, ch, g => { g.font = '900 78px "Noto Serif TC","Noto Sans TC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...txt].forEach((c, i) => { g.fillStyle = shadow; g.fillText(c, 96 * i + 51, 53); g.fillStyle = color; g.fillText(c, 96 * i + 48, 49); }); if (latin) { g.font = '700 33px "Noto Sans TC",sans-serif'; g.fillText(latin, cw / 2, 114, cw - 10); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * ch / cw), basic({ map: tex, transparent: true, depthWrite: false })), [x, z] = f.P(u, d); m.position.set(x, y, z); m.rotation.y = f.yaw; m.userData.noOcc = true; m.name = '字：' + txt; scene.add(m); return m;
}
/** 面向某一點最近的那面牆 */
export const facing = (M, at) => { const [x, z] = W(at); return M.walls.filter(f => f.len > 2).sort((a, b) => { const s = f => { const t = (x - f.a[0]) * f.t[0] + (z - f.a[1]) * f.t[1], u = Math.max(0, Math.min(f.len, t)), q = f.P(u, 0), front = (x - q[0]) * f.n[0] + (z - q[1]) * f.n[1]; return Math.hypot(q[0] - x, q[1] - z) + (front < 0 ? 50 : 0); }; return s(a) - s(b); })[0]; };
