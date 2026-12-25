/**
 * 指南路招牌貼圖：很多招牌畫在同一張畫布上（一張 1024×512），整排店只要幾次繪製。
 * 只畫店名文字與色塊，不畫任何商標圖案。
 */
import { basic, canvasTex } from '../../../render/kit.js';

const FONT = '"Noto Sans TC",sans-serif';
const W = 1024, H = 512;
export const H_COLS = 2, H_ROWS = 6, V_COLS = 16, V_ROWS = 2;

function drawH(g, s, x, y, w, h) {
  g.fillStyle = s.bg; g.fillRect(x, y, w, h);
  let left = x;
  if (s.top) { g.fillStyle = s.top; g.fillRect(x, y, w, h * 0.2); }
  if (s.bottom) { g.fillStyle = s.bottom; g.fillRect(x, y + h * 0.86, w, h * 0.14); }
  if (s.side) { g.fillStyle = s.side; g.fillRect(x, y, w * 0.2, h); left = x + w * 0.2; }
  if (s.side2) { g.fillStyle = s.side2; g.fillRect(x + w * 0.8, y, w * 0.2, h); }
  const right = x + w * (s.side2 ? 0.8 : 1), cx = (left + right) / 2, cy = y + h * (0.52 + (s.top ? 0.04 : 0) - (s.bottom ? 0.05 : 0));
  g.fillStyle = s.fg; g.textBaseline = 'middle'; g.textAlign = 'center';
  if (s.sub) {
    g.font = `900 ${h * 0.6 | 0}px ${FONT}`;
    g.fillText(s.t, left + (right - left) * 0.36, cy, (right - left) * 0.62);
    g.font = `700 ${h * 0.27 | 0}px ${FONT}`;
    g.fillText(s.sub, left + (right - left) * 0.83, cy + h * 0.08, (right - left) * 0.29);
  } else {
    g.font = `900 ${h * (s.top ? 0.52 : 0.64) | 0}px ${FONT}`;
    g.fillText(s.t, cx, cy, (right - left) * 0.9);
  }
}
function drawV(g, s, x, y, w, h) {
  g.fillStyle = s.bg; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x, y, w, 5); g.fillRect(x, y + h - 5, w, 5);
  const chars = /^\d+/.test(s.t) ? [s.t.match(/^\d+/)[0], ...s.t.replace(/^\d+/, '')] : [...s.t];
  const step = (h - 20) / chars.length;
  g.fillStyle = s.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${Math.min(46, step * 0.86) | 0}px ${FONT}`;
  chars.forEach((c, i) => g.fillText(c, x + w / 2, y + 10 + step * (i + 0.5), w - 8));
}

/** 一張招牌圖。list 是招牌資料，回傳共用材質 */
export function signSheet(list, vertical) {
  const cols = vertical ? V_COLS : H_COLS, rows = vertical ? V_ROWS : H_ROWS, w = W / cols, h = H / rows;
  return basic({ map: canvasTex(W, H, g => list.forEach((s, i) =>
    (vertical ? drawV : drawH)(g, s, (i % cols) * w, Math.floor(i / cols) * h, w, h))) });
}
/** 第 i 格的貼圖座標 [u0, u1, v0, v1]，往內縮一點避免隔壁招牌滲色 */
export function cellUV(i, vertical) {
  const cols = vertical ? V_COLS : H_COLS, rows = vertical ? V_ROWS : H_ROWS, px = 1.5 / W, py = 1.5 / H;
  const c = i % cols, r = Math.floor(i / cols);
  return [c / cols + px, (c + 1) / cols - px, 1 - (r + 1) / rows + py, 1 - r / rows - py];
}
