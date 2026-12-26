/**
 * 兩條溪的形狀：中心線、水面與岸坡寬度，以及地面要挖空的輪廓。
 * ground.js（挖地）和 river.js（鋪水）都讀這裡。
 */
import { JINGMEI, RIV } from '../layout.js';
import { at, smooth } from './ribbon.js';

export const HW = 3.4, JW = 10, WATER = -0.44;           // 指南溪、景美溪的水面半寬；水面高度
export const BANK = 1.1, JBANK = 2.4;                    // 岸坡往外的寬度
export const small = smooth([[-330, -112], ...RIV, [194, -254], [202, -258]], 2.4);
export const big = smooth(JINGMEI, 3);
const near = (line, p) => { let b = 1e9; for (const q of line) b = Math.min(b, Math.hypot(p[0] - q.x, p[1] - q.z)); return b; };
/** 地面挖空的輪廓 [x, z]：景美溪東岸往南走，到匯合口轉進指南溪兩岸繞一圈，再沿景美溪南下，最後從西岸回來 */
export function outline() {
  const r = HW + BANK, R = JW + JBANK, east = big.map(p => at(p, -R)), west = big.map(p => at(p, R));
  const keep = east.map(p => near(small, p) > r + 0.6), cut = keep.indexOf(false), rest = keep.lastIndexOf(false) + 1;
  const bank = s => small.map(p => at(p, s * r)).filter(p => near(big, p) > R + 0.4);
  return [...east.slice(0, cut), ...bank(1).reverse(), ...bank(-1), ...east.slice(rest), ...west.reverse()];
}
