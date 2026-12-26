/**
 * 西側堤防：西側道路和河濱之間的草坡，頂上是步道，可以從任何地方走上去、走下來。
 * 街景：靠道路這邊是草坡和水泥階梯；頂上有藍色頂棚、紅色支架的休息亭。
 */
import { registerHeight, registerZone } from '../registry.js';
import { boxC, circC } from '../../core/collision.js';
import { WEST_ROAD } from '../layout.js';
import { Batch } from '../batch.js';
import { Strips, at, point, smooth } from './ribbon.js';

const road = smooth(WEST_ROAD), OFF = -9.4, TOP = 0.95, BASE = 4, H = 2;
/** 堤頂中心線：南端在體育館西南角之前收掉，北端到指南路人行道前收掉 */
export const crest = smooth(road.filter(p => p.s > 37 && p.z < 9).filter((_, i) => i % 5 === 0).map(p => at(p, OFF)));
const L = crest.at(-1).s, taper = s => Math.min(1, s / 7, (L - s) / 6);
const rise = (p, d) => { const a = Math.abs(d); return H * taper(p.s) * (a <= TOP ? 1 : Math.max(0, (BASE - a) / (BASE - TOP))); };
export function leveeHeight(x, z) {
  if (x < 128 || x > 193 || z > 12 || z < -202) return null;
  let b = null, D = 1e9; for (const p of crest) { const d = Math.hypot(p.x - x, p.z - z); if (d < D) { D = d; b = p; } }
  if (D > BASE + 1) return null;
  const d = (x - b.x) * b.nx + (z - b.z) * b.nz, h = rise(b, Math.min(BASE, Math.hypot(d, Math.max(0, D * D - d * d - 1)))); return h > 0.02 ? h : null;
}
registerHeight(leveeHeight);
registerZone(28, p => (leveeHeight(p.x, p.z) !== null ? '河堤步道' : null));

{ const s = new Strips('西側堤防'), y = (p, d) => rise(p, d);
  s.band(crest, TOP, BASE, y, '#7a9a4c'); s.band(crest, -BASE, -TOP, y, '#739247');
  s.band(crest, -TOP, TOP, y, '#c98a72'); s.band(crest, TOP - 0.16, TOP + 0.02, p => rise(p, 0) + 0.012, '#dcd5c6'); s.band(crest, -TOP - 0.02, -TOP + 0.16, p => rise(p, 0) + 0.012, '#dcd5c6');
  s.build(); }

/** 靠道路這一側的水泥階梯，和對面往河濱的階梯：對著四維道西段、停車場、體育館 */
export const STEPS = [0.2, 0.48, 0.78].map(k => k * L);
{ const b = new Batch();
  for (const s0 of STEPS) { const p = point(crest, s0), t = [p.nz, -p.nx];
    for (const k of [-1, 1]) {
      for (let i = 0; i < 8; i++) { const d = TOP + (BASE - TOP) * (i + 0.5) / 8, h = H * (1 - i / 8), [x, z] = at(p, k * d); b.box([x, h / 2 + 0.02, z], t, 2.4, h, (BASE - TOP) / 8, i % 2 ? '#c9c4b8' : '#d8d4c8', 0); }
      for (const e of [-1.35, 1.35]) { const q = at(p, k * TOP), r = at(p, k * BASE); b.beam([q[0] + t[0] * e, H + 0.12, q[1] + t[1] * e], [r[0] + t[0] * e, 0.16, r[1] + t[1] * e], 0.3, 0.3, '#b9b4a8', 0.02); }
    } }
  // 休息亭：藍色頂棚、紅色斜撐，照街景
  { const p = point(crest, L * 0.36), t = [p.nz, -p.nx], y = H, P = (u, d) => { const [x, z] = at(p, d); return [x + t[0] * u, z + t[1] * u]; };
    for (const u of [-2.6, 2.6]) { const a = P(u, -1.6); b.box([a[0], y / 2 + 0.6, a[1]], t, 0.5, y + 1.2, 0.5, '#c2453f', 0.03); for (const d of [-3.2, 0.4]) { const q = P(u, d); b.beam([a[0], y + 1.1, a[1]], [q[0], y + 2.9, q[1]], 0.16, 0.16, '#c2453f', 0.02); } circC(a[0], a[1], 0.4); }
    const c = P(0, -1.4), e = P(0, -1.5); b.box([c[0], y + 3.05, c[1]], t, 7.4, 0.2, 4.6, '#3f78b8', 0.05); b.box([c[0], y + 3.2, c[1]], t, 6.6, 0.12, 3.8, '#5b93cf', 0.03);
    b.box([e[0], y + 0.42, e[1]], t, 4.2, 0.12, 0.6, '#a9805a', 0.02); for (const u of [-1.6, 1.6]) { const q = P(u, -1.5); b.box([q[0], y + 0.18, q[1]], t, 0.3, 0.4, 0.5, '#8a8f96', 0.02); } }
  b.build('堤防階梯與休息亭');
}
