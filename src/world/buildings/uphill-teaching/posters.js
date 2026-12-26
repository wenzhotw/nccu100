/**
 * 風雨走廊與蘑菇柱上的小海報。內容全部虛構（社團、二手書、讀書會這類），不放真實單位的商標。
 * 48 張畫在同一張貼圖上，貼幾百張也只要一次繪製。
 */
import * as THREE from 'three';
import { basic, canvasTex } from '../../../render/kit.js';
import { scene } from '../../../core/engine.js';

const COLS = 8, ROWS = 6, CW = 128, CH = 180;
export const POSTERS = [
  ['吉他社', '迎新夜', '♪'], ['二手', '教科書', '$'], ['期末', '讀書會', '✎'], ['徵室友', '近捷運', '⌂'], ['合唱團', '冬季公演', '♫'], ['羽球', '缺一咖', '●'], ['語言交換', '日文／中文', 'あ'], ['電影社', '週五放映', '▶'],
  ['登山社', '指南宮日出', '▲'], ['徵受試者', '問卷 15 分', '？'], ['熱舞社', '成發', '★'], ['尋貓啟事', '橘色短毛', '橘'], ['桌遊之夜', '歡迎一個人', '◆'], ['志工招募', '偏鄉課輔', '♥'], ['咖啡社', '手沖體驗', '杯'], ['畢業專題', '展覽', '展'],
  ['辯論賽', '新生盃', '辯'], ['攝影展', '山上四季', '◉'], ['家教', '國中數學', '√'], ['馬拉松', '環山路跑', '➤'], ['劇團', '年度大戲', '幕'], ['演講', '人工智慧與我', 'AI'], ['市集', '手作攤位', '市'], ['書法社', '春聯揮毫', '春'],
  ['天文社', '貓空觀星', '☾'], ['徵文', '山城故事', '文'], ['排球', '系際盃', '○'], ['茶藝社', '包種茶席', '茶'], ['失物招領', '灰色雨傘', '☂'], ['音樂會', '大禮堂', '♬'], ['單車社', '河濱夜騎', '◎'], ['手語社', '零基礎', '手'],
  ['出清', '電扇檯燈', '清'], ['實習分享', '學長姐來聊', '聊'], ['動漫社', '同好交流', '！'], ['新聞營', '採訪寫作', '報'], ['環保週', '自備餐具', '葉'], ['國際週', '家鄉味', '◐'], ['瑜珈', '早晨班', '～'], ['選書會', '本月選書', '書'],
  ['西洋棋', '擂台', '♞'], ['廣播電台', '徵主持人', '((•))'], ['義賣', '毛小孩', '犬'], ['交換經驗', '分享會', '✈'], ['電吉他', '便宜賣', '⚡'], ['考前', '免費熱湯', '湯'], ['即興劇', '工作坊', '戲'], ['烏克麗麗', '新手班', '♩'],
];
const INK = [['#f7d65b', '#3b3a5a', '#e2543f'], ['#f4f1e8', '#2f5d8a', '#e2543f'], ['#e96f54', '#fff6e0', '#ffe08a'], ['#5aa9c9', '#fff9ea', '#f7d65b'], ['#fffdf5', '#33415f', '#5b9a5e'], ['#7dbb78', '#22412f', '#fff6d8'], ['#f2b9c4', '#6b2f4a', '#fffaf2'], ['#3c4a78', '#fff3d0', '#f08d5a'], ['#efe4c8', '#5b3b2a', '#c9473a'], ['#c8b6e2', '#372f63', '#fff9ea']];

const atlas = canvasTex(COLS * CW, ROWS * CH, g => {
  POSTERS.forEach(([a, b, icon], i) => {
    const x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH, [bg, fg, ac] = INK[(i * 7 + (i >> 3)) % INK.length], kind = i % 5;
    g.save(); g.beginPath(); g.rect(x, y, CW, CH); g.clip(); g.fillStyle = bg; g.fillRect(x, y, CW, CH);
    g.fillStyle = ac; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (kind === 0) { g.beginPath(); g.arc(x + 64, y + 112, 42, 0, 7); g.fill(); } else if (kind === 1) g.fillRect(x, y + 74, CW, 66); else if (kind === 2) { g.beginPath(); g.moveTo(x, y + 150); g.lineTo(x + CW, y + 70); g.lineTo(x + CW, y + CH); g.lineTo(x, y + CH); g.fill(); } else if (kind === 3) { for (let k = 0; k < 6; k++) g.fillRect(x + 8 + k * 20, y + 78, 9, 64); } else { g.lineWidth = 7; g.strokeStyle = ac; g.strokeRect(x + 8, y + 8, CW - 16, CH - 16); }
    g.fillStyle = fg; g.font = `900 ${a.length > 3 ? 28 : 36}px "Noto Sans TC",sans-serif`; g.fillText(a, x + 64, y + 32);
    g.font = '900 46px "Noto Sans TC",sans-serif'; g.fillText(icon, x + 64, y + 108, 104);
    g.font = `700 ${b.length > 5 ? 17 : 20}px "Noto Sans TC",sans-serif`; g.fillText(b, x + 64, y + 58);
    g.globalAlpha = 0.65; for (let k = 0; k < 2; k++) g.fillRect(x + 22, y + 152 + k * 9, 84 - k * 26, 4); g.restore();
  });
});

/** 收集海報，最後合併成一個網格 */
export class PosterSet {
  constructor() { this.p = []; this.uv = []; this.n = 0; }
  /** f：wall() 給的牆面座標；u、y 中心；h 高；tilt 稍微歪 */
  add(f, u, y, d, h, id, tilt = 0) {
    const w = h * CW / CH, c = Math.cos(tilt), s = Math.sin(tilt), at = (a, b) => { const [x, z] = f.P(u + a * c - b * s, d); return [x, y + a * s + b * c, z]; };
    const q = [at(-w / 2, -h / 2), at(w / 2, -h / 2), at(w / 2, h / 2), at(-w / 2, h / 2)], i = id % POSTERS.length, m = 0.004;
    const U = [(i % COLS) / COLS + m, (i % COLS + 1) / COLS - m], V = [1 - (Math.floor(i / COLS) + 1) / ROWS + m, 1 - Math.floor(i / COLS) / ROWS - m], t = [[U[0], V[0]], [U[1], V[0]], [U[1], V[1]], [U[0], V[1]]];
    for (const k of [0, 1, 2, 0, 2, 3]) { this.p.push(...q[k]); this.uv.push(...t[k]); } this.n++;
  }
  build(name) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    const m = new THREE.Mesh(g, basic({ map: atlas })); m.name = name; m.userData.noOcc = true; scene.add(m); return m;
  }
}
/** 把一塊板子貼滿：大小不一、有點歪、偶爾重疊 */
export function fillBoard(set, f, u0, u1, y0, y1, d, R) {
  let u = u0 + 0.08;
  while (u < u1 - 0.2) {
    const big = R() < 0.2, w = big ? 0.4 : R() < 0.5 ? 0.26 : 0.21, h = w * CH / CW;
    if (u + w > u1) break;
    for (let y = y1 - h / 2 - 0.06; y - h / 2 > y0 - 0.02; y -= h + 0.03 + R() * 0.08) if (R() < 0.95) set.add(f, u + w / 2 + (R() - 0.5) * 0.05, y, d + R() * 0.012, h * (0.9 + R() * 0.14), Math.floor(R() * 48), (R() - 0.5) * 0.13);
    u += w + 0.015 + R() * 0.035;
  }
}
