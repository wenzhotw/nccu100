/** 由山下已載入的量體和道路產生遠景，沿用遠看版的單一網格及日夜材質。 */
import { ShapeUtils, Vector2 } from 'three';
import { fromBase, scale } from '../../campus65/coords.js';
import { encode, UNIT } from './format.js';
import { PLACE } from './placement.js';

const to = ['teaching', 'dorm'];
const palette = ['#8bbd61', '#78c9ce', '#767e86', '#decfba', '#c4a790', '#e6cab2', '#c16a4f',
  '#5998c4', '#669a57', '#eee2cc', '#4e8891', '#c4beb0'];
const colors = { mass: 4, roof: 6, track: 7, field: 8, court: 10, paving: 3, bridge: 11, water: 1 };

// teaching.bin 同時含有舊橋引道的路緣殘片、原道路的中線及新接合路段。
// 只在山下這一側移除重複的三角形，保留地形以及接往環山一道的完整引道。
export function trimBridge(data) {
  const { position: p, normal, color, index } = data;
  const stale = v => {
    const k = v * 4;
    if (p[k+2] <= 128 / UNIT || p[k+2] >= 138 / UNIT || p[k] >= -99 / UNIT || p[k] <= -111 / UNIT ||
        p[k+1] < 1 / UNIT || p[k+1] >= 2 / UNIT || normal[k+1]) return false;
    // 遠景引道有自己的黃色短虛線，底下的舊路雙黃線會穿過坡面。
    return (p[k] < -107.1 / UNIT && p[k+2] > 132.8 / UNIT) ||
      (color[k] > 220 && color[k+1] < 190 && color[k+2] < 90);
  };
  let end = 0;
  for (let i = 0; i < index.length; i += 3) {
    if (stale(index[i]) || stale(index[i+1]) || stale(index[i+2])) continue;
    index[end++] = index[i]; index[end++] = index[i+1]; index[end++] = index[i+2];
  }
  data.index = index.subarray(0, end);
}

export function campusView(model) {
  const pos = [], col = [], idx = [], list = [];
  const vertex = (x, y, z, c) => { pos.push(x, y, z); return col.push(c) - 1; };
  // 教學區北界 z=150。截掉平面越界的一段，避免壓上近景河岸。
  const edge = 150.1 - PLACE.teaching.downhill.at[2];
  function polygon(points, y, color, base = y) {
    const p = points.map(({ x, z }) => new Vector2(x, Math.max(edge, z)));
    if (ShapeUtils.isClockWise(p)) p.reverse();
    const faces = ShapeUtils.triangulateShape(p, []);
    const start = col.length;
    for (const q of p) vertex(q.x, y, q.y, color);
    for (const [a, b, c] of faces) idx.push(start + a, start + c, start + b);
    if (base >= y) return;
    for (const q of p) vertex(q.x, base, q.y, color);
    for (let i = 0; i < p.length; i++) {
      const a = start + i, b = start + (i + 1) % p.length;
      idx.push(a + p.length, a, b, b, b + p.length, a + p.length);
    }
  }
  function ribbon(points, width, y, color) {
    const left = [], right = [];
    points.forEach(([x, z], i) => {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(i + 1, points.length - 1)];
      const dx = b[0] - a[0], dz = b[1] - a[1], k = width / (2 * (Math.hypot(dx, dz) || 1));
      left.push(fromBase(x - dz * k, z + dx * k));
      right.push(fromBase(x + dz * k, z - dx * k));
    });
    polygon(left.concat(right.reverse()), y, color);
  }
  polygon([{ x: -370, z: edge }, { x: 360, z: edge }, { x: 360, z: 245 }, { x: -370, z: 245 }], -.12, 0);
  for (const line of model.waterways) ribbon(line, 17, -.06, 1);
  for (const [line, width] of model.drives) ribbon(line, width, 0, 2);
  for (const line of model.roads) ribbon(line, 3.2, .04, 3);
  for (const building of model.D.buildings) for (const part of building.parts) {
    if (building.id === 'duxian-bridge' || building.id === 'jixian-bridge') continue;
    const solid = part.kind === 'mass' || part.kind === 'roof';
    const top = part.h * scale;
    polygon(part.p.map(p => fromBase(...model.xy(p))), top, colors[part.kind] ?? 5, solid ? part.base * scale - .12 : top);
  }
  // 自南向北畫出實際橋面縱坡，換場後橋身仍在正確的標高。
  function deck(points, half) {
    const start = col.length;
    for (const { x, z, y } of points) {
      const h = y ?? model.ground(x, z, 10);
      vertex(x - half, h, z, 2);
      vertex(x + half, h, z, 2);
    }
    for (let i = start; i < col.length - 2; i += 2) idx.push(i, i + 2, i + 1, i + 1, i + 2, i + 3);
  }
  const [x, y, z] = PLACE.teaching.downhill.at;
  deck([{ x: -112 - x, z: 147 - z, y: .05 - y }, fromBase(-22.9, 196), fromBase(-25.07, 174.3)], 3.45);
  deck([78.29, 35, -26.99].map(v => fromBase(146.15, v)), 2.68);
  // 樹幹在白模的平面碰撞是邊長 .46 倍樹木尺寸的正方形。
  for (const b of model.walls) {
    if (b.w !== b.d || b.s !== 0 || b.w < .17 || b.w > .39) continue;
    const p = fromBase(b.x, b.z), s = scale * b.w / .23;
    if (p.z > edge + 4) list.push([p.x, 2.4 * s, p.z, 2.9 * s, 5 * s, list.length % 3, 2.55 * s]);
  }
  return encode({ map: 'downhill', palette, leaf: ['#679b4b', '#619247', '#74a759'],
    solids: [{ pos, col, idx, to }], lands: [], crowns: [{ to, list }] });
}
