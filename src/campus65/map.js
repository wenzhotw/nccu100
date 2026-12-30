import { campus65, commerceDoor, fromBase, model, safePoint } from './coords.js';
import { campusStops } from './stops.js';

// 正式遊戲的兩軸都朝白模反方向。大地圖和小地圖共用同一份俯視投影。
const zoom = 3, left = -235, top = -160;
const px = x => (x - left) * zoom, py = z => (z - top) * zoom;
const axis = (a, b) => [zoom / (b - a), -a * zoom / (b - a)];
export function mapShots(shots) {
  if (!campus65) return shots;
  const a = fromBase(left, top), b = fromBase(left + 1, top + 1);
  const frame = { W: 630 * zoom, H: 455 * zoom, x: axis(a.x, b.x), z: axis(a.z, b.z) };
  return { ...shots, campus: { ...frame, name: shots.campus.name, room: null, y: 0, mini: frame, edge: '#b4cd9b' } };
}

let paper;
/** 從建模時的道路、河道和建物輪廓畫一次，不用下載舊版山下空拍。 */
export function campusMap(shot) {
  if (!campus65 || shot.room || !model) return null;
  if (paper) return paper;
  paper = document.createElement('canvas'); paper.width = shot.W; paper.height = shot.H;
  const g = paper.getContext('2d');
  g.fillStyle = shot.edge; g.fillRect(0, 0, shot.W, shot.H);
  g.scale(zoom, zoom); g.translate(-left, -top); g.lineCap = g.lineJoin = 'round';
  const trace = (points, color, width = 0) => {
    g.beginPath(); for (const [x, z] of points) g.lineTo(x, z);
    if (width) { g.lineWidth = width; g.strokeStyle = color; g.stroke(); }
    else { g.closePath(); g.fillStyle = color; g.fill(); }
  };
  for (const path of model.waterways) trace(path, '#72c2c2', 18);
  for (const path of model.roads) trace(path, '#f5edca', 3.7);
  for (const [path, w] of model.drives) trace(path, '#859095', w);
  for (const [path, color] of model.roadPlan) trace(path, color);
  trace([[48.86, -133.7], [48.86, -105.3]], '#859095', 11.68);
  trace([[145.78, -137.2], [145.78, 29.5]], '#859095', 6.85);
  const colors = { field: '#87bc77', court: '#609da8', water: '#5cbaea', track: '#609dd1', bridge: '#fff9e5', paving: '#fbf0cf' };
  for (const b of model.D.buildings) for (const part of b.parts) {
    if (part.kind === 'roof') continue;
    const path = part.p.map(model.xy);
    if (part.kind === 'mass') trace(path.map(([x, z]) => [x + 1, z + 1.2]), '#719c83');
    trace(path, colors[part.kind] || '#e7b994');
    trace([...path, path[0]], part.kind === 'mass' ? '#aa9376' : '#f6eac3', 0.48);
  }
  return paper;
}

// 文字放在建物中心，帶路則走到門口或試走已驗過的站位。
const destinations = {
  'main-gate': 'gate', 'siwei-hall': [49, -26.9], library: [108.6, -22], 'business-school': commerceDoor,
  'admin-building': 'admin', gym: [-67.588, 115.019], 'law-school': 'law', zonghe: 'zh-front', track: 'field',
  'computer-center': 'computer', 'info-building': 'info', 'jiying-hall': 'jiying', 'research-building': [87.98, -108.24],
  'fengyu-hall': 'fengyu', 'lohas-hall': 'lohas', 'swimming-hall': [219.92, 17.68], jingtang: 'education',
  shezi: 'social', 'zhuangjing-1': 'one', 'roman-plaza': 'roman', 'octagon-pavilion': 'octagon',
  'guofu-hall': 'guofu', 'zhixi-hall': 'zhixi', 'daren-hall': 'daren', 'dayong-hall': 'dayong',
  'shady-walk': 'west', 'zonghe-passage': 'zh-wall', 'dazhi-hall': 'dazhi', 'dazhi-steps': [-113.8, -89.2], 'journalism-hall': 'journal',
  'xuesi-hall': 'xuesi', 'yixian-hall': 'yixian', 'zhuangjing-inner': 'dorm', 'zhuangjing-9': 'nine',
  'scooter-court': [-123.53, -117.96], 'daonan': [-193.1, -128.3],
  'siwei-tennis': 'tennis', baseball: [-151, 201], basketball: [-170, 76], ...campusStops,
};
const footprints = { jingtang: 'jing-tang', shezi: 'social-science-center', 'zhuangjing-1': 'zhuangjing-one', 'zhuangjing-inner': 'zhuangjing-inner-west', 'zhuangjing-9': 'zhuangjing-nine' };
export function campusPlaces(old) {
  const stations = new Map(model.places.map(([id, , x, z]) => [id, [x, z]]));
  const buildings = new Map(model.D.buildings.map(b => [b.id, b]));
  const list = [...old.places, { id: 'fountain', n: '噴水池', r: 2 }, { id: 'side', n: '麥側門', r: 2 }, { id: 'east', n: '東側門', r: 2 },
    { id: 'daonan', n: '道南抽水站', aka: '道南抽水站（道南橋下）', r: 2 }];
  const places = [];
  for (const { id, n, aka, r } of list) {
    const to = destinations[id] || id, point = Array.isArray(to) ? to : stations.get(to);
    if (!point) continue;
    const at = fromBase(...point), { x, z } = safePoint(at.x, at.z);
    const b = buildings.get(footprints[id] || id);
    const hull = b ? b.parts.flatMap(p => p.p.map(model.xy)) : [[point[0] - 3, point[1] - 3], [point[0] + 3, point[1] + 3]];
    const u = hull.map(p => px(p[0])), v = hull.map(p => py(p[1]));
    places.push({ id, n, aka, r, d: [x, z], y: model.ground(x, z), box: [Math.min(...u), Math.min(...v), Math.max(...u), Math.max(...v)] });
  }
  const labels = [['四維道', 4, -44], ['八德道', 18, -103], ['濟賢橋', 146, 61], ['醉夢溪', 79, 81, 'water'], ['景美溪', -205, 15, 'water', -86]]
    .map(([n, x, z, kind = 'road', deg = 0]) => ({ n, kind, deg, at: [px(x), py(z)] }));
  return { places, labels };
}
