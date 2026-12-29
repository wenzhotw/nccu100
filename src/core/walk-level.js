import { groundH, pos } from './gameplay.js';
import { state } from './state.js';

// 行走高度有上下兩層時，橋面與橋下不能隔空交談、抓人或搬起道具。
export function sameWalkLevel(p) {
  if (state.room || Math.abs(pos.y - p.y) < 1.6 || Math.abs(pos.x - p.x) > 2.5 || Math.abs(pos.z - p.z) > 2.5) return true;
  const upper = pos.y > p.y ? pos : p;
  return groundH(upper.x, upper.z, null, upper.y) - groundH(upper.x, upper.z, null, 0) < 1.6;
}
