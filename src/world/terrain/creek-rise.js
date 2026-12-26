/**
 * 沿溪道路往渡賢橋爬坡的高度。
 * 街景：過了十字路口的門架，路一路往上，到橋頭時比田徑場高出一層樓，靠操場那一側是擋土牆；
 * 過了橋頭再順著體育館背面往下，回到平地。
 * 只算高度，不畫東西：creek-road.js、outer-roads.js、river.js、fengyu-corridor.js 都讀這裡。
 */
import { CREEK_ROAD, WEST_ROAD } from '../layout.js';
import { smooth } from './ribbon.js';

export const TOP = 2.4;
export const line = smooth([...CREEK_ROAD, ...WEST_ROAD.slice(1, 7)]).filter(p => p.x > 8 && (p.x < 126 || p.z < -165));
const S = x => line.reduce((a, p) => (Math.abs(p.x - x) < Math.abs(a.x - x) ? p : a)).s;
/** 坡道各點沿線的位置：起點、坡頂、走廊盡頭、橋的兩側、開始下坡、回到平地 */
export const A = S(31), B = S(80), END = S(75.5), BR0 = S(84.4), BR1 = S(91.6), C = S(97), D = S(130.5);
export const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t) * 0.55 + t * 0.45; };
export const rise = s => (s <= A || s >= D ? 0 : s < B ? TOP * ease((s - A) / (B - A)) : s <= C ? TOP : TOP * ease((D - s) / (D - C)));
const mix = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
/** 路堤邊緣離路中心多遠：南側要放走廊所以寬，過了走廊收窄；北側貼著路肩 */
export const south = s => (s < END + 1 ? 6.2 : s < BR1 ? mix(6.2, 4.3, (s - END - 1) / 4) : mix(4.3, 3.4, (s - BR1) / 3));
export const NORTH = 3.3;

/** 離最近的點：[點, 有正負的距離] */
export function nearest(x, z) {
  let b = line[0], d = 1e9; for (const p of line) { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) { d = q; b = p; } }
  const tx = b.nz, tz = -b.nx; return { s: b.s + (x - b.x) * tx + (z - b.z) * tz, d: (x - b.x) * b.nx + (z - b.z) * b.nz };
}
const inside = (x, z) => x > 29 && x < 135 && z < -165 && z > -204;
/** 路面高度（給鋪路用，不管離多遠） */
export const elev = (x, z) => (inside(x, z) ? rise(nearest(x, z).s) : 0);
/** 走路用的高度：只有路堤上面算 */
export function riseHeight(x, z) {
  if (!inside(x, z)) return null;
  const { s, d } = nearest(x, z), h = rise(s); return h > 0.01 && d < NORTH + 0.1 && d > -south(s) - 0.1 ? h : null;
}
/** Strips 用：把固定高度改成跟著坡走 */
export const lift = y => p => y + elev(p.x, p.z);
