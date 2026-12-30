/** 由山下已載入的量體和道路產生遠景，沿用遠看版的單一網格及日夜材質。 */
import { ShapeUtils, Vector2 } from 'three';
import { fromBase, scale } from '../../campus65/coords.js';
import { encode } from './format.js';
import { PLACE } from './placement.js';

const to = ['teaching', 'dorm'];
const palette = ['#8bbd61', '#78c9ce', '#767e86', '#decfba', '#c4a790', '#e6cab2', '#c16a4f',
  '#5998c4', '#669a57', '#eee2cc', '#4e8891', '#c4beb0'];
const colors = { mass: 4, roof: 6, track: 7, field: 8, court: 10, paving: 3, bridge: 11, water: 1 };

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
    if (building.id === 'duxian-bridge') continue;
    const solid = part.kind === 'mass' || part.kind === 'roof';
    const top = part.h * scale;
    polygon(part.p.map(p => fromBase(...model.xy(p))), top, colors[part.kind] ?? 5, solid ? part.base * scale - .12 : top);
  }
  // 教學區自己的橋到 (-112,147) 為止。沿著白模原橋接上剩下的橋身。
  const [x, y, z] = PLACE.teaching.downhill.at;
  const tip = fromBase(-25, 175), turn = fromBase(-23, 195);
  for (const [u, v, h] of [[-112 - x, 147 - z, .05 - y], [turn.x, turn.z, .55], [tip.x, tip.z, .24]]) {
    vertex(u - 3.45, h, v, 11);
    vertex(u + 3.45, h, v, 11);
  }
  for (let i = col.length - 6; i < col.length - 2; i += 2) idx.push(i, i + 2, i + 1, i + 1, i + 2, i + 3);
  // 樹幹在白模的平面碰撞是邊長 .46 倍樹木尺寸的正方形。
  for (const b of model.walls) {
    if (b.w !== b.d || b.s !== 0 || b.w < .17 || b.w > .39) continue;
    const p = fromBase(b.x, b.z), s = scale * b.w / .23;
    if (p.z > edge + 4) list.push([p.x, 2.4 * s, p.z, 2.9 * s, 5 * s, list.length % 3, 2.55 * s]);
  }
  return encode({ map: 'downhill', palette, leaf: ['#679b4b', '#619247', '#74a759'],
    solids: [{ pos, col, idx, to }], lands: [], crowns: [{ to, list }] });
}
