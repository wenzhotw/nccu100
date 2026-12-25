/**
 * 指南路二段南側（學校這一面，雙號 8 到 62 號）的資料。
 * 實際安排（由正門往西）：正門、校友服務中心、62 到 34 號店面、側門（麥側）、32 到 8 號店面。
 * 正門往東沒有店，是研究大樓、學思樓前的行道樹、樹叢與公共自行車（見 streetscape.js）。
 *
 * 店面朝 +z（面向馬路），模型跟北側共用 model.js：先在北側的方向排好，再整排轉 180 度。
 * 所以這裡的 x 是「轉之前」的座標，世界座標 = -x，z 用 worldZ() 換算。
 */
import { FRONT, collisionBoxes, place, sign as S } from './layout.js';

export const FACE = 14.2;          // 店面外緣的世界座標 z（人行道是 12.6 到 18，前面留 3.8 公尺給人走）
export const S_ARCADE = 1.2;       // 南側沒有騎樓，店門只退縮一點
export const S_DEPTH = 3.5;        // 後面就是校園建築，樓身做得比較薄
export const worldZ = z => FACE + FRONT - z;

/** 由東到西（面對店面時由左到右） */
const EAST = [
  { kind: 'alumni', name: '校友服務中心', w: 9, wall: '#ece9e1', sign: S('校友服務中心', '#2d4f9e', '#ffffff') },
  { kind: 'gap', name: '校友服務中心旁小路', w: 2 },
  { no: '62', name: '覓糖', w: 3.6, floors: 2, wall: '#d9d4c8', front: 'shutter', win: 'none', roof: 'none', trim: '#8a6a4c', closed: true,
    sign: S('覓糖', '#efece4', '#4a3a34', { sub: '粉粿' }) },
  { no: '62', name: '包子商行', w: 4.6, floors: 3, wall: '#e6c9cc', front: 'counter', win: 'grille', roof: 'tin', trim: '#2a48b0',
    sign: S('包子商行', '#f7f6f1', '#2c2c34'), up: S('髮廊', '#e58aae', '#fff6fa'), v: S('髮廊 2F', '#e2709c', '#ffffff') },
  { no: '60', name: '拉麵小店', w: 4.4, floors: 3, wall: '#b56a5c', front: 'open', win: 'grille', roof: 'none', trim: '#3f8a6a',
    sign: S('拉麵小店', '#3f9a7a', '#fff3c4') },
  { no: '58', name: '德合香早餐店', w: 4.4, floors: 2, wall: '#cfc8b8', front: 'open', win: 'plain', roof: 'none', trim: '#e3c33f',
    sign: S('德合香早餐店', '#f2d85a', '#a8382f') },
  { no: '56', name: '酪農初茶', w: 4, floors: 2, wall: '#d8d6cc', front: 'counter', win: 'plain', roof: 'none', trim: '#7fb04a',
    sign: S('酪農初茶', '#f3f4ea', '#6a9c3c') },
  { no: '54', name: '傑昇通信', w: 5, floors: 3, wall: '#cfd3cf', front: 'glass', win: 'plain', roof: 'none', trim: '#2f74c4',
    sign: S('傑昇通信', '#2f78c8', '#ffffff'), up: S('手機市場最低價', '#3a86cf', '#ffe45a'), v: S('傑昇通信', '#2f78c8', '#ffe45a') },
  { no: '52', name: '老公寓', w: 4.6, floors: 2, wall: '#b9b6a8', front: 'glass', win: 'balcony', roof: 'none', trim: '#8a8a80', garden: true },
  { no: '50', name: '美香味快餐', w: 4.2, floors: 3, wall: '#c9d2c4', front: 'open', win: 'strip', roof: 'none', trim: '#d9a52f',
    sign: S('美香味快餐', '#c8402f', '#fff2c8') },
  { no: '50', name: '波波恰恰', w: 4.2, floors: 3, wall: '#cfdcd0', front: 'shutter', win: 'plain', roof: 'none', trim: '#d8c24a', closed: true,
    sign: S('波波恰恰', '#ecdf86', '#2f8a9a', { sub: '大馬風味' }) },
  { no: '48', name: '有你', w: 4.6, floors: 3, wall: '#c6d3c8', front: 'shutter', win: 'plain', roof: 'none', trim: '#c23a3a',
    sign: S('有你', '#f4f3ee', '#3a3a3e') },
  { no: '46', name: '老廖牛肉麵', w: 4.4, floors: 2, wall: '#b98a70', front: 'open', win: 'plain', roof: 'none', trim: '#a8543a',
    sign: S('老廖牛肉麵', '#b5623f', '#fff0d0') },
  { no: '44', name: '石鍋', w: 4.4, floors: 3, wall: '#c5ccd4', front: 'open', win: 'strip', roof: 'tin', trim: '#3a3434',
    sign: S('石鍋', '#3a3432', '#e8583a', { sub: '政大店' }), v: S('石鍋', '#4a4644', '#f0654a') },
  { no: '42', name: '淘寶娃娃屋', w: 4.2, floors: 3, wall: '#ece8da', front: 'open', win: 'grille', roof: 'none', trim: '#e0569a',
    sign: S('淘寶娃娃屋', '#e24a96', '#fff36a') },
  { no: '40', name: 'MAKU 小舖', w: 4, floors: 3, wall: '#e6e3d6', front: 'counter', win: 'plain', roof: 'none', trim: '#6a7a4a',
    sign: S('MAKU 小舖', '#a8b078', '#3a3226') },
  { no: '38', name: '手機霸', w: 4.4, floors: 4, wall: '#bccaa8', front: 'shutter', win: 'balcony', roof: 'tin', trim: '#c9a52f',
    sign: S('手機霸', '#eef0f4', '#2a3a6a') },
  { no: '36', name: '志光公職', w: 4.8, floors: 4, wall: '#e3e0d4', front: 'glass', win: 'strip', roof: 'none', trim: '#1f8f8a',
    sign: S('志光公職', '#239a96', '#ffffff'), up: S('保成司法官律師', '#c93a40', '#ffe9a0'), v: S('志光數位學院', '#1f8f8a', '#ffffff') },
  { no: '34', name: '麥側小館', w: 6, floors: 2, wall: '#bcd0bd', front: 'open', win: 'strip', roof: 'tin', trim: '#3f9a7a',
    sign: S('麥側小館', '#3f9a7a', '#ffffff'), v: S('麥側', '#4a9cc8', '#ffffff') },
];
const WEST = [
  { no: '32', name: '萊爾富', w: 9, floors: 2, wall: '#b3afa6', front: 'glass', win: 'plain', roof: 'none', trim: '#3f8ad0',
    sign: S('萊爾富', '#f7f4f4', '#d8344a', { top: '#ee8fb0', bottom: '#4a94d8', h: 1.1 }), v: S('萊爾富', '#4a94d8', '#ffffff') },
  { no: '30', name: '鬼匠拉麵', w: 5, floors: 2, wall: '#a9b0a4', front: 'shutter', win: 'plain', roof: 'none', trim: '#a02c2c', lantern: true,
    sign: S('鬼匠拉麵', '#2c2a2e', '#ee4a3a'), v: S('鬼匠拉麵', '#2c2a2e', '#ee4a3a') },
  { no: '28', name: '泰原商號', w: 7, floors: 2, wall: '#8fa0a0', front: 'open', win: 'plain', roof: 'none', trim: '#c9b88a',
    sign: S('泰原商號', '#e6d7a6', '#6a4a34') },
  { no: '22', name: '鎖匙刻印行', w: 4.4, floors: 2, wall: '#a7a49a', front: 'counter', win: 'plain', roof: 'none', trim: '#4aa0c8',
    sign: S('鎖匙刻印行', '#63b4d8', '#c8342f') },
  { no: '20', name: '楽坡便當', w: 5, floors: 3, wall: '#b8ad9e', front: 'glass', win: 'balcony', roof: 'none', trim: '#2f4a48',
    sign: S('楽坡便當', '#2f4a48', '#f3efe2'), v: S('楽坡便當', '#2f4a48', '#f3efe2') },
  { no: '18', name: '長軒眼鏡', w: 4.6, floors: 2, wall: '#9d9a90', front: 'glass', win: 'plain', roof: 'none', trim: '#1f7a6a',
    sign: S('長軒眼鏡', '#1f7058', '#ffffff', { bottom: '#2f62c0' }) },
  { no: '16', name: '美久耐眼鏡', w: 5.8, floors: 2, wall: '#c4c6c2', front: 'shutter', win: 'none', roof: 'none', trim: '#5a5258',
    sign: S('美久耐眼鏡', '#efd83c', '#3a3640'), v: S('美久耐眼鏡', '#efd046', '#3a3640') },
  { no: '14', name: '湘湘牛排館', w: 6, floors: 2, wall: '#a9b4b0', front: 'open', win: 'plain', roof: 'none', trim: '#d8432f',
    sign: S('湘湘牛排館', '#dc4a38', '#fff0b8'), v: S('湘湘牛排', '#d8402f', '#fff0a0') },
  { no: '12', name: '政大茶亭', w: 3.6, floors: 1, wall: '#cfd8cc', front: 'counter', win: 'none', roof: 'none', trim: '#4a9a5a',
    sign: S('政大茶亭', '#e6f0dc', '#3f8a4a') },
  { no: '10', name: '素還真', w: 5, floors: 3, wall: '#8fb4c0', front: 'open', win: 'strip', roof: 'tin', trim: '#3f8a4a',
    sign: S('素還真', '#3f9a50', '#fff4c0', { sub: '素食' }) },
  { no: '8', name: '專品藥局', w: 5.4, floors: 3, wall: '#8fb4c0', front: 'glass', win: 'balcony', roof: 'none', trim: '#2457a4', goods: true,
    sign: S('專品藥局', '#2560b0', '#ffffff'), v: S('專品藥局', '#2560b0', '#ffffff') },
  { no: '6', name: '伸堂數位影像', w: 5, floors: 3, wall: '#8fb4c0', front: 'glass', win: 'grille', roof: 'tin', trim: '#2f80c8',
    sign: S('伸堂數位影像', '#2f7cc4', '#ffffff'), v: S('數位影像', '#2f86cc', '#ffffff') },
  { no: '4', name: '甄戰一點通', w: 5, floors: 3, wall: '#8fb4c0', front: 'shutter', win: 'plain', roof: 'none', trim: '#e39a3a',
    sign: S('甄戰一點通', '#f0a23f', '#3a2c20'), v: S('甄戰一點通', '#f0a03a', '#3a2c20') },
];
/** 這一側正對太陽，外牆底色壓深一點才不會被柔光吃成一片白 */
const shade = c => c && '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.82).toString(16).padStart(2, '0')).join('');
/** 西緣（世界座標）與總寬：東段剛好塞在正門與側門之間，西段從側門圍牆開始 */
const fit = (list, x0, x1) => { const k = (x1 - x0) / list.reduce((s, u) => s + u.w, 0); return place(list.map(u => ({ ...u, w: u.w * k, wall: shade(u.wall) })), -x0); };
export const SOUTH_EAST = fit(EAST, 20, 92);
export const SOUTH_WEST = fit(WEST, 100.9, 169.5);
export const SOUTH = [...SOUTH_EAST, ...SOUTH_WEST];
/** 世界座標範圍 */
export const SOUTH_RANGES = [[20, 92], [100.9, 169.5]];

export function southCollisionBoxes() {
  return collisionBoxes(SOUTH, S_ARCADE, S_DEPTH, false).map(([x0, x1, z0, z1]) => [-x1, -x0, worldZ(z1), worldZ(z0)]);
}
/** 學校這一側人行道上的名稱：貼近店門顯示店名 */
export function southNameAt(x, z) {
  if (z < 11 || z > 18 || !SOUTH_RANGES.some(([a, b]) => x > a && x < b)) return null;
  const u = z < FACE + 1.4 ? SOUTH.find(s => -x > s.x0 && -x <= s.x1) : null;
  return u && u.kind !== 'gap' ? u.name : '指南路二段';
}
