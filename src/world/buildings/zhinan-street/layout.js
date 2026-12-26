/**
 * 指南路二段北側（門牌 47 到 155 號）的店家資料與尺寸。模型、碰撞、區域名稱、地圖都讀這一份。
 *
 * 順序由西到東，也就是面對店面時由左到右；遊戲座標 x 由大到小。
 * 以麥當勞（67 號）對齊側門，其他店依面寬往兩邊排，所以要改位置只改 w（面寬，公尺）。
 * 門牌與先後順序依地圖資料，外觀依 2025 年 4 月街景，歇業狀態依 2026 年新聞；面寬與高度是估計。
 *
 * 欄位：
 *   no 門牌、name 店名、w 面寬、floors 樓層、wall 外牆色
 *   front 一樓：glass 玻璃門、open 開放店面、counter 外帶櫃台、shutter 鐵捲門
 *   sign 招牌 { t 文字, bg 底色, fg 字色, top/bottom 上下色帶, side 左側色塊, sub 小字 }
 *   up 二樓招牌、v 直式招牌（同樣格式）、win 樓上窗戶：plain、glass、grille 鐵窗、strip 帶狀窗、balcony 陽台
 *   roof 頂樓：tank 水塔、tin 鐵皮、frame 招牌鋼架、none
 *   closed 已歇業（鐵門拉下）
 */
export const FRONT = 42;         // 店面外緣（面向指南路的那條線）
export const ARCADE = 5;         // 騎樓深度
export const DEPTH = 7;          // 樓身深度
export const FLOOR = 3;          // 每層樓高
const ANCHOR = { no: '67', x: 91.5 };

export const sign = (t, bg, fg, more) => ({ t, bg, fg, ...more });
const S = sign;

export const UNITS = [
  { kind: 'lane', name: '指南路二段 45 巷', w: 5 },
  { no: '47', name: '八方雲集', w: 7, floors: 4, wall: '#bdb6a6', front: 'counter', win: 'plain', roof: 'tin', trim: '#c23a36',
    sign: S('八方雲集', '#d8504c', '#fff6e6', { sub: '鍋貼' }) },
  { no: '51', name: '菁英食堂自助餐', w: 5.5, floors: 4, wall: '#e0c8a4', front: 'open', win: 'grille', roof: 'none', trim: '#4f9a6a',
    sign: S('菁英食堂自助餐', '#e79a5b', '#fff8e6') },
  { no: '53', name: '富士數位影像', w: 5.9, floors: 4, wall: '#d9d5c8', front: 'glass', win: 'strip', roof: 'none', trim: '#2f8f62',
    sign: S('富士數位影像', '#1f7d58', '#f4e6b4', { side: '#cdb680', sub: '沖印' }), v: S('專業攝影', '#24956a', '#ffffff') },
  { no: '55', name: '高點', w: 5.9, floors: 4, wall: '#e4e4dc', front: 'glass', win: 'strip', roof: 'none', trim: '#b9583f',
    sign: S('高點', '#f7f4ee', '#d5393c', { side: '#3f7fc4', side2: '#dc4a4c' }), up: S('知識達數位課程', '#dd5552', '#ffffff') },
  { no: '55-1', name: '幸福髮型', w: 5.6, floors: 4, wall: '#cfd6cf', front: 'shutter', win: 'strip', roof: 'none', trim: '#7a6a5a',
    sign: S('比薩', '#f4f2ea', '#d98a2b', { bottom: '#f0d36a' }), up: S('幸福髮型', '#cfe6f3', '#4a9cc4'), v: S('幸福髮型', '#d8ecf6', '#4a9cc4') },
  { no: '57', name: '敏忠小吃', w: 5.6, floors: 4, wall: '#a9c4b8', front: 'open', win: 'plain', roof: 'none', trim: '#6a4a3a',
    sign: S('敏忠小吃', '#7a4a3a', '#fbe9c8') },
  { no: '59', name: '政大牛肉麵', w: 5.9, floors: 4, wall: '#e6d9c2', front: 'glass', win: 'balcony', roof: 'tin', trim: '#8f303d',
    sign: S('政大牛肉麵', '#8f303d', '#fff3d8'), v: S('牛肉麵', '#a43a45', '#fff3d8') },
  { no: '61', name: '清心福全', w: 5.4, floors: 4, wall: '#e9d2c2', front: 'counter', win: 'grille', roof: 'none', trim: '#275543',
    sign: S('清心福全', '#275f48', '#f6f1dc') },
  { no: '63', name: '50嵐', w: 5.9, floors: 4, wall: '#d6cfc0', front: 'counter', win: 'strip', roof: 'none', trim: '#2d62b8',
    sign: S('50嵐', '#ecd83c', '#2360bf'), up: S('J Plus 髮型', '#dc6f70', '#fff3ea'), v: S('50嵐', '#ecd83c', '#2360bf') },
  { no: '65', name: '四川飯館', w: 5.9, floors: 4, wall: '#a8bdb2', front: 'counter', win: 'strip', roof: 'none', trim: '#1f6fd0',
    sign: S('得正', '#2280dc', '#ffffff', { sub: '烏龍茶' }), up: S('四川飯館', '#db6f62', '#fff0dc') },
  { no: '67', name: '麥當勞', w: 6.6, floors: 4, wall: '#4a5056', front: 'glass', win: 'glass', roof: 'none', trim: '#c9302c', dark: true,
    sign: S('麥當勞', '#d5392f', '#f8c93a') },
  { no: '69', name: '老街商行', w: 5.6, floors: 4, wall: '#a3a79e', front: 'shutter', win: 'plain', roof: 'none', trim: '#7a6248',
    sign: S('老街商行', '#81958b', '#faf2d8') },
  { no: '71', name: '摩斯漢堡', w: 6, floors: 3, wall: '#ddd3c2', front: 'glass', win: 'glass', roof: 'frame', trim: '#d7383a', planter: true,
    sign: S('摩斯漢堡', '#d93a3b', '#ffffff', { bottom: '#3d9a5c' }), v: S('摩斯漢堡', '#d93a3b', '#ffffff') },
  { kind: 'stall', no: '75', name: '江南里', w: 5, sign: S('江南里', '#2c3a63', '#f6ead0', { sub: '小吃' }) },
  { kind: 'lane', name: '機車修理巷', w: 3, narrow: true },
  { no: '79', name: '康是美', w: 7.4, floors: 2, wall: '#f1c55c', front: 'glass', win: 'none', roof: 'frame', trim: '#e8692c', goods: true,
    sign: S('康是美', '#ee6a2e', '#ffffff', { h: 1.5 }), v: S('康是美', '#ee8a2e', '#ffffff') },
  { no: '81', name: '雞肉本家', w: 4.6, floors: 2, wall: '#e9e7e0', front: 'open', win: 'none', roof: 'none', trim: '#4a4a52',
    sign: S('雞肉本家', '#f3f1ec', '#c8483e', { h: 1.5, sub: '雞肉飯' }), v: S('雞肉本家', '#5a5c66', '#ffffff') },
  { no: '83', name: '全家便利商店', w: 10, floors: 2, wall: '#cfd79a', front: 'glass', win: 'ribs', roof: 'none', trim: '#3f7a4a', base: '#5a4742',
    sign: S('全家便利商店', '#f4f6f4', '#2a7fc4', { top: '#3fae5c', bottom: '#4a9ae0', h: 1.2 }) },
  { no: '89', name: '老公寓', w: 8, floors: 3, wall: '#dfd3c0', front: 'shutter', win: 'grille', roof: 'tin', trim: '#a5584a', plants: true },
  { no: '97', name: '小木屋鬆餅', w: 5.6, floors: 3, wall: '#dcd6c6', front: 'counter', win: 'grille', roof: 'none', trim: '#6a4a38', wood: true,
    sign: S('小木屋鬆餅', '#5f4a40', '#fbf3e4', { h: 1.2 }), v: S('小木屋鬆餅', '#4a3a34', '#fbf3e4') },
  { no: '101', name: '統一超商', w: 6.5, floors: 4, wall: '#b9d3cf', front: 'glass', win: 'grille', roof: 'none', trim: '#2f8f5a',
    sign: S('統一超商', '#f6f5ef', '#1f7f52', { bottom: '#e9803a' }) },
  { no: '103', name: '福勝亭', w: 5, floors: 3, wall: '#5a5660', front: 'shutter', win: 'glass', roof: 'none', trim: '#a02c4a', closed: true,
    sign: S('福勝亭', '#b02c4c', '#ffffff', { sub: '日式豬排' }) },
  { no: '105', name: '星巴克', w: 8, floors: 3, wall: '#e8c0a4', front: 'glass', win: 'glass', roof: 'tin', trim: '#2a7a55',
    sign: S('星巴克咖啡', '#dfe0dc', '#1f7350') },
  { kind: 'road', name: '萬壽路', w: 8.5 },
  { kind: 'purple', no: '107', name: '紫色老樓', w: 8, floors: 3, wall: '#9a78a8', front: 'shutter', closed: true, trim: '#e6e2da',
    sign: S('店面招租', '#e9e6df', '#8a8580') },
  { kind: 'purple', no: '109', name: '布朗奇優先早餐', w: 5.6, floors: 3, wall: '#9a78a8', front: 'open', trim: '#3a9ad0',
    sign: S('布朗奇優先早餐', '#36a3d8', '#fff3dc') },
  { kind: 'road', name: '萬壽路口', w: 10 },
  { kind: 'post', no: '115', name: '指南郵局', w: 10, wall: '#c9a884', sign: S('郵局', '#3fa56a', '#ffffff', { side: '#f3f5f1', h: 1.2 }) },
  { kind: 'campus', no: '117', name: '政大身心健康中心', w: 11, wall: '#dcd3c4', sign: S('政大身心健康中心', '#2d4f9e', '#ffffff') },
  { kind: 'lane', name: '指南路二段 119 巷', w: 3 },
  { no: '123', name: '屈臣氏', w: 6.9, floors: 3, wall: '#9fd2d6', front: 'glass', win: 'glass', roof: 'frame', trim: '#23479a', goods: true,
    sign: S('屈臣氏', '#22a3ab', '#ffffff', { h: 1.2 }), v: S('屈臣氏', '#22a3ab', '#ffffff') },
  { no: '127', name: '梁社漢排骨', w: 4.4, floors: 2, wall: '#c9c5ba', front: 'open', win: 'grille', roof: 'none', trim: '#f0c23a',
    sign: S('梁社漢排骨', '#c5333a', '#fff4d8', { bottom: '#f0cf4a' }), v: S('梁社漢排骨', '#d1343a', '#ffe9a8') },
  { no: '129', name: '維新牙醫診所', w: 4.4, floors: 2, wall: '#a9b6b8', front: 'shutter', win: 'plain', roof: 'tank', trim: '#6a6a68',
    sign: S('維新牙醫診所', '#8f9a94', '#fbf4dc') },
  { no: '131', name: '喜記港式燒臘', w: 4.4, floors: 3, wall: '#cfc4b2', front: 'open', win: 'balcony', roof: 'none', trim: '#b2333c',
    sign: S('喜記港式燒臘', '#c23a4a', '#fff0d8'), up: S('高句麗韓國烤肉', '#f0bf3a', '#3a2c2a'), v: S('喜記燒臘', '#cc3c50', '#fff0d8') },
  { no: '133', name: '581 生活館', w: 4.4, floors: 3, wall: '#dcd8d0', front: 'open', win: 'none', roof: 'frame', trim: '#5a9ab4', goods: true,
    sign: S('581 生活館', '#e6eef2', '#2d5fae'), v: S('581生活館', '#2f6fc4', '#ffffff') },
  { no: '135', name: '今日書局', w: 4.4, floors: 3, wall: '#c9c6ba', front: 'shutter', win: 'grille', roof: 'tin', trim: '#d9a52f', closed: true,
    sign: S('今日書局', '#f0c93c', '#c23a5a') },
  { kind: 'low', no: '139', name: '指南路老平房', w: 4.5, wall: '#d8d6cc' },
  { no: '143', name: '蝦皮店到店', w: 4.2, floors: 3, wall: '#c8d0c0', front: 'glass', win: 'grille', roof: 'tin', trim: '#4a3a36',
    sign: S('蝦皮店到店', '#ee5a4c', '#ffffff'), v: S('店到店', '#ee5a4c', '#ffffff') },
  { no: '145', name: '全家便利商店政富店', w: 5.4, floors: 2, wall: '#93766c', front: 'glass', win: 'plain', roof: 'none', trim: '#3f7a4a',
    sign: S('全家 FamilyMart', '#f4f6f4', '#2a7fc4', { top: '#3fae5c', bottom: '#4a9ae0', h: 1.15 }), v: S('全家', '#f4f6f4', '#2a7fc4', { top: '#3fae5c' }) },
  { kind: 'lane', name: '指南路二段 147 巷', w: 6, braised: true },   // 正對側門，巷口右邊是健康滷味攤
  { no: '149', name: '統一超商金恩店', w: 6, floors: 3, wall: '#c9d3c0', front: 'glass', win: 'plain', roof: 'none', trim: '#d8cdb4',
    sign: S('7-ELEVEN', '#f6f5ef', '#1f7f52', { top: '#ee7a33', bottom: '#cf3b34', h: 1.15 }), v: S('7-ELEVEN', '#f6f5ef', '#1f7f52', { top: '#ee7a33', bottom: '#cf3b34' }) },
  { no: '151', name: '焿大王', w: 5.4, floors: 3, wall: '#bfc0c2', front: 'open', win: 'balcony', roof: 'none', trim: '#3a3d48',
    sign: S('焿大王', '#3c4150', '#f4ead8', { sub: '魯肉飯' }), v: S('焿大王', '#3c4150', '#f0d8a0') },
  { no: '153', name: '花漾夯夯鍋', w: 5.6, floors: 4, wall: '#cdc2ac', front: 'shutter', win: 'balcony', roof: 'none', trim: '#c9a050', bench: true,
    sign: S('花漾夯夯鍋', '#f0cf8a', '#3a3230') },
  { no: '155', name: '佳味自助餐', w: 6, floors: 4, wall: '#b4c4b2', front: 'open', win: 'plain', roof: 'none', trim: '#a5503f',
    sign: S('佳味自助餐', '#f4ecc8', '#3a78c8', { side: '#d4574c' }), v: S('佳味便當', '#f3efe2', '#2f5fae') },
  // 157 號以東只有住家，街景看不到店名，先做成拉下鐵門的老公寓
  { no: '157', name: '指南路老公寓', w: 5.6, floors: 4, wall: '#b98a78', front: 'shutter', win: 'grille', roof: 'tin', trim: '#6a5a50' },
  { no: '161', name: '指南路老公寓', w: 5.4, floors: 4, wall: '#cfc4b2', front: 'shutter', win: 'balcony', roof: 'tank', trim: '#7a6a5a', plants: true },
  { no: '165', name: '指南路老公寓', w: 6, floors: 3, wall: '#a9b6b0', front: 'shutter', win: 'grille', roof: 'none', trim: '#6a6a68' },
];

/** 排好位置：每個單位加上 x（中心）、x0（東緣）、x1（西緣）、dh（女兒牆高低差，讓天際線不要一樣齊） */
export function place(units, x) {
  return units.map((u, i) => { const x1 = x, x0 = x - u.w; x = x0; return Object.freeze({ ...u, x: (x0 + x1) / 2, x0, x1, dh: u.kind ? 0 : [0, 0.7, 0.25, 1, 0.45][i % 5] }); });
}
export const PLACED = (() => {
  const a = UNITS.findIndex(u => u.no === ANCHOR.no);
  return place(UNITS, ANCHOR.x + UNITS[a].w / 2 + UNITS.slice(0, a).reduce((s, u) => s + u.w, 0));
})();
export const X1 = PLACED[0].x1, X0 = PLACED[PLACED.length - 1].x0;
export const isWay = u => u.kind === 'lane' || u.kind === 'road';
/** 有騎樓的一般店面（可以走進騎樓） */
export const isShop = u => !u.kind || u.kind === 'purple';

/** 固定障礙物 [x0, x1, z0, z1]，跟模型用同一組尺寸 */
export function collisionBoxes(placed = PLACED, arcade = ARCADE, depth = DEPTH, ends = true) {
  const out = [], F = FRONT;
  for (const u of placed) {
    if (isWay(u)) out.push([u.x0, u.x1, F + arcade + 0.4, F + arcade + 1]);   // 巷子走到底是看不見的牆
    else if (isShop(u)) {
      out.push([u.x0, u.x1, F + arcade - 0.2, F + depth]);
      for (const x of [u.x0 + 0.22, u.x1 - 0.22]) out.push([x - 0.2, x + 0.2, F, F + 0.42]);
      if (u.front === 'open') {      // 收銀台與兩張桌子
        const fw = u.w - 0.9, back = F + arcade;
        out.push([u.x + fw * 0.05, u.x + fw * 0.47, back - 0.9, back - 0.2]);
        if (arcade < 3) out.push([u.x - fw * 0.4, u.x + fw * 0.04, back - 0.75, back - 0.2]);
        else for (const [dx, d] of [[-0.12, 1.4], [-0.32, 0.7]]) out.push([u.x + fw * dx - 0.5, u.x + fw * dx + 0.5, back - d - 0.3, back - d + 0.3]);
      }
      if (u.front === 'counter') out.push([u.x - u.w * 0.32, u.x + u.w * 0.32, F + arcade - 1.3, F + arcade - 0.2]);
      // 貨架、長椅與花台使用模型相同足跡，不用整個騎樓填滿。
      if (u.goods) for (const k of [-1, 1]) { const gx = u.x + k * u.w * 0.34; out.push([gx - 0.55, gx + 0.55, F + arcade - 0.91, F + arcade - 0.375]); }
      if (u.bench) for (const k of [-1, 1]) { const bx = u.x + k * 1.1; out.push([bx - 0.75, bx + 0.75, F + 0.95, F + 1.48]); }
      if (u.planter) out.push([u.x, u.x + 2, F + 3.35, F + 3.85]);
      // 深騎樓的座椅在桌沿兩端；淺騎樓小凳在桌前。
      if (u.front === 'open') { const fw = u.w - 0.9;
        if (arcade > 3) for (const [dx, dz] of [[-0.12, -1.4], [-0.32, -0.7]]) for (const k of [-0.7, 0.7]) { const x = u.x + fw * dx + k, z = F + arcade + dz; out.push([x - 0.17, x + 0.17, z - 0.17, z + 0.17]); }
        else for (const k of [-0.32, -0.04]) { const x = u.x + fw * k, z = F + arcade - 0.62; out.push([x - 0.15, x + 0.15, z - 0.15, z + 0.15]); }
      }
    }
    else if (u.kind === 'stall') out.push([u.x0, u.x1, F + 0.6, F + depth]);
    else if (u.kind === 'low') { out.push([u.x0, u.x1, F + 0.4, F + depth]); out.push([u.x - 1.05, u.x + 1.05, F - 0.35, F + 0.25]); }
    else if (u.kind === 'post') { out.push([u.x0, u.x1, F + 1.6, F + depth]); out.push([u.x - 0.425, u.x + 5.1, F + 0.32, F + 0.38]); }
    else if (u.kind === 'alumni') out.push([u.x0, u.x1, F, F + 7]);
    else if (u.kind === 'gap') out.push([u.x0, u.x1, F + depth - 1, F + depth]);
    else if (u.kind === 'campus') {
      // 117 號兩側 4.8 公尺翼樓，中央入口內凹至門面，不是整面平牆。
      const wing = 4.8;
      out.push([u.x0, u.x0 + wing, F + 1.2, F + 7.2],
        [u.x1 - wing, u.x1, F + 1.2, F + 7.2],
        [u.x0 + wing, u.x1 - wing, F + 2.935, F + 7.2]);
      // 面向街道的告示立牌與長椅，保留旁邊人行道和 119 巷。
      out.push([u.x + 2.15, u.x + 3.05, F + 0.975, F + 1.17],
        [u.x - 6.35, u.x - 4.85, F + 0.05, F + 0.58]);
    }
  }
  if (ends) out.push([X0 - 0.4, X0, 30, F + depth], [X1, X1 + 0.4, 30, F + depth]);   // 兩端，車道不受影響
  return out;
}
export const unitAt = x => PLACED.find(u => x > u.x0 && x <= u.x1) || null;
/** 走到店門口時畫面上方的名稱 */
export function placeNameAt(x, z) {
  if (x <= X0 - 1 || x >= X1 + 1 || z <= 36) return null;
  const u = z > FRONT - 0.6 ? unitAt(x) : null;
  return u ? u.name : '指南路商店街';
}
