/**
 * 三張戶外地圖怎麼對在一起（純資料與換算，不碰引擎，可以在 Node 測試）。
 *
 *   downhill 山下、teaching 教學區：x 向西、z 向北。dorm 宿舍區：x 向東、z 向南。
 *   位置是疊圖量出來的：指南溪、環山一道、渡賢橋、蔣公銅像都接得上。
 *
 * PLACE[看的人][被看的]：把被看的那張地圖轉 turn 弧度、再平移 at，就是它在看的人眼前的位置。
 * 兩個方向的平移差幾公尺是故意的：各自讓自己這一側的橋頭、路口接得最順，差的部分都在看不出來的遠處。
 */
import { campus65, fromBase } from '../../campus65/coords.js';
import { campusStops } from '../../campus65/stops.js';

export const ROOMS = { downhill: null, teaching: 'uphill-teaching', dorm: 'uphill-campus' };
export const mapOf = room => Object.keys(ROOMS).find(k => ROOMS[k] === (room || null)) || null;
export const PLACE = {
  downhill: { teaching: { at: [192.5, 1.15, -346.5], turn: 0 }, dorm: { at: [297.5, 20.2, -494.5], turn: Math.PI } },
  teaching: { downhill: { at: [-196.5, -1.6, 346.5], turn: 0 }, dorm: { at: [105, 19.05, -148], turn: Math.PI } },
  // 宿舍區往外看時整片往北多推 17 公尺，國際大樓才不會壓進宿舍區的圍籬裡
  dorm: { teaching: { at: [105, -19.05, -165], turn: Math.PI }, downhill: { at: [301.5, -20.65, -511.5], turn: Math.PI } },
};
// 兩張山上地圖的相對位置不變。渡賢橋換場點在教學區的 (-109.4, 142.4)。
const bridge = fromBase(...campusStops['duxian-bridge']);
// 山下看過去對準遠景內烘焙的引道中心 x=-104.5，從教學區回望仍對準換場點。
const dx = bridge.x + 104, back = bridge.x + 109.4, dz = bridge.z - 142.4;
if (campus65) {
  PLACE.downhill.teaching.at = [dx, -.9, dz];
  PLACE.downhill.dorm.at = [dx + 105, 18.15, dz - 148];
  PLACE.teaching.downhill.at = [-back, -1.6, -dz];
  PLACE.dorm.downhill.at = [back + 105, -20.65, dz - 165];
}
// 等候山下橋面建好後校正遠景。烘焙引道在當地高 1.25，橋北緣高 .05。
// 保留兩張山上地圖的 19.05 公尺相對高差，橋頭換場不動平面座標。
export function alignCampusBridge(ground) {
  if (!campus65) return;
  const height = ground(bridge.x, bridge.z);
  PLACE.downhill.teaching.at[1] = height + .1 - 1.25;
  PLACE.downhill.dorm.at[1] = PLACE.downhill.teaching.at[1] + 19.05;
  PLACE.teaching.downhill.at[1] = .05 - height;
  PLACE.dorm.downhill.at[1] = PLACE.teaching.downhill.at[1] - 19.05;
}
/** 被看的地圖上的點 → 看的人的座標。turn 只會是 0 或半圈 */
export function toViewer(viewer, source, [x, y, z]) {
  const { at, turn } = PLACE[viewer][source], k = turn ? -1 : 1; return [x * k + at[0], y + at[1], z * k + at[2]];
}
export function toSource(viewer, source, [x, y, z]) {
  const { at, turn } = PLACE[viewer][source], k = turn ? -1 : 1; return [(x - at[0]) * k, y - at[1], (z - at[2]) * k];
}

/** 每張地圖玩家走得到的外框，遠看版不能伸進來（山下在 downhillWalk） */
export const FRAME = {
  teaching: { x0: -134, x1: 220, z0: -148, z1: 150 },
  dorm: { x0: -120, x1: 120, z0: -95, z1: 100 },
};
/** 山下走得到的範圍：指南溪北岸以北，加上渡賢橋。線是溪的南岸 */
const BANK = [[-280, -127], [-185, -140.6], [-115, -147.6], [-70, -156.6], [-20, -168.6], [20, -188.2], [35, -195.2], [55, -202.7], [75, -207.7], [95, -212.2], [115, -219.7], [140, -230.7], [165, -242.7], [190, -256], [216, -262], [300, -262]];
// 烘焙好的山坡外緣與地形一起平移，換遠景時照同一條線裁掉舊山和樹冠。
if (campus65) for (const p of BANK) { p[0] += dx - 192.5; p[1] += dz + 346.5; }
export function southBank(x) { let i = 1; while (i < BANK.length - 1 && BANK[i][0] < x) i++; const [a, b] = [BANK[i - 1], BANK[i]], t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; }
export const downhillWalk = (x, z) => z > southBank(x) || (Math.abs(x - 88) < 3.6 && z > -213);
/** 遠看版可不可以出現在看的人的 (x, z)。留一點邊，不會剛好貼著腳 */
export function allowed(viewer, x, z) {
  if (viewer === 'downhill') return !downhillWalk(x, z);
  const f = FRAME[viewer]; if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) return true;
  if (viewer !== 'teaching') return false; const [mx, , mz] = toSource('teaching', 'dorm', [x, 0, z]); return !!dormBlock(mx, mz, 4);   // 宿舍樓就在教學區後山的樹林裡，那裡走不進去
}

/**
 * 宿舍樓在宿舍區自己的地圖上蓋在 12、15 公尺的平臺，但教學區後山的實際地形更高。
 * 從山下、教學區看過去時，每一群宿舍各自往上抬，才會坐在山坡上而不是埋進去。
 * box 是宿舍區座標 [x0, x1, z0, z1]，lift 抬多少公尺，foot 地基往下補幾公尺。
 */
export const DORM_BLOCKS = [
  { id: '自強十舍', box: [57, 109, -69, -3], lift: 15, foot: 12 },
  { id: '自強九舍', box: [-4, 56, -53, 8], lift: 10, foot: 10 },
  { id: '自強五六舍', box: [-65, -13, -24, 8], lift: 5, foot: 9 },
  { id: '自強七八舍', box: [-59, -13, 12, 42], lift: 5, foot: 9 },
];
export const dormBlock = (x, z, m = 0) => DORM_BLOCKS.find(({ box: b }) => x > b[0] - m && x < b[1] + m && z > b[2] - m && z < b[3] + m) || null;
/** 風雨走廊入口的掛牌在教學區的位置與方向（uphill-teaching/corridor.js）。山下那一塊換上遠看版時搬到同一個地方 */
export const CORRIDOR_SIGN = { at: [-108.34, 3.9, 130.06], yaw: -0.524 };
