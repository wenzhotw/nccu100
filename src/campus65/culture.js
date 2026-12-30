import { campus65, fromBase, fromLegacy, model, safePoint } from './coords.js';
import { campusRoutes } from './stops.js';

// 長桌、粉筆圈、隊旗等是一組佈景。以同一個基準點平移，保留人物、道具與鏡頭間的公尺數。
// 每列依序是原遊戲基準點及新白模基準點。個別地標另行對準，不拉伸佈景。
const anchors = {
  academy: [87, -85, -54, -2],
  eco: [40, -161.5, 25, 87],
  // 人物和偽裝一起退到草帶，保留沿溪腳印、大樹和橋頭引導的原位置。
  'eco-yue-creek': [40, -161.5, 23.1, 87],
  // 粉筆圖對準噴水池前的鋪面，以真與各階段的長桌一起落在志希樓側草地，讓出四維道。
  history: [0, -18.4, 49.89, -81.5],
  'history-zhixi': [-14, -32, 59.5, -74.8],
  'history-guofu': [14, -32, 41, -74.5],
  'history-poster': [-7.1, -42.2, 54, -63],
  'history-library': [-33, -77.6, 103, -34],
  // 阿晴、失物招領攤和拍照演員成組退到中圖階梯旁。石獅和腳印固定在原平台。
  life: [-27.5, -78.3, 92.1, -30.7],
  'life-lion': [-33.2, -87, 99.8, -30.2],
  'life-pool': [8.5, -18.5, 45.7, -84],
  local: [189.9, 12.7, -186, -118],
  // 阿茶站在道南橋前的人行道邊，茶攤退入草地。河畔的取景點仍用 local。
  'local-acha': [189.9, 12.7, -195.6, -123.9],
  rollcall: [-167.5, -76, 264, -31],
  'roll-creek': [-168.5, -129.6, 270, 23],
  sport: [61.59, -116.72, -7.8, 44.8],
  'sport-xiaoen': [100.5, -147, -62, 110],
  aye: [3, -70.4, 46.5, -32],
  'name-stone-view': [-5, 33, 49, -131.7],
  // 亭內靠側邊，中央留給取景和進出，避開停車場黃網線。
  anan: [43.5, -142.8, 14.05, 62.25],
  'octagon-view': [41.5, -149.5, 16, 62.35],
  linbo: [-35.5, -149, 87, 62],
  'creek-view': [-40, -152.6, 91, 61],
};
const startIds = { sport: 'sport-xiaoen', eco: 'eco-yue-creek', local: 'local-acha' };
const propIds = {
  'history-letter': 'history-library', 'rollcall-mongoose': 'roll-creek',
  'life-hide': 'life-lion',
  'eco-bush': 'eco-yue-creek', 'eco-hat': 'eco-yue-creek',
  'local-cart': 'local-acha', 'local-baskets': 'local-acha',
};
const river = { 'local-leaf': [-229, -84], 'local-egret': [-222, -41] };

// 也給角色行為和暫時接管鏡頭的玩法用。室內以及山上有自己的原點。
export function shiftScene(line, p, id = '') {
  if (!campus65 || p.room || !Number.isFinite(p.x + p.z)) return p;
  const anchor = anchors[propIds[id] || id] || anchors[line];
  if (!anchor) return { ...p, ...fromLegacy(p.x, p.z) };
  const [a, b, u, v] = anchor, at = fromBase(u, v);
  const dx = at.x - a, dz = at.z - b, q = { ...p, x: p.x + dx, z: p.z + dz };
  for (const key of ['look', 'view', 'box', 'outroLook']) {
    const arr = p[key];
    if (!Array.isArray(arr)) continue;
    const out = q[key] = [...arr];
    out[0] += dx; out[2] += dz;
    if (out.length >= 6) { out[3] += dx; out[5] += dz; }
    // 司令台屋面較低。屋頂上的雄鷹及瞄準牠的鏡頭一起降下來。
    if (line === 'sport') for (const i of [1, 4]) if (out[i] > 7) out[i] -= 4.05;
  }
  return q;
}

// 攤子在中圖階梯旁。沿用整組的相對視角會把鏡頭推進館內，改從石獅後方拍向阿晴。
export function boothView(view) {
  const eye = fromBase(99.1, -26.9);
  const aim = shiftScene('life', { x: -28.9, z: -80.4 });
  return [eye.x, 3.65, eye.z, aim.x, 1.4, aim.z, ...view.slice(6)];
}

export function questPoint(line, p, id) {
  if (!campus65 || p.room) return p;
  const q = shiftScene(line, p, id);
  const { x, z } = safePoint(q.x, q.z);
  if (river[id]) {
    const bank = fromBase(...river[id]);
    q.look = [x, 2.6, z + 1, bank.x, 0.2, bank.z];
  }
  return { ...q, x, z, y: model?.ground(x, z) ?? 0 };
}
export function lineStart(line) {
  return campus65 && line.start ? { ...line, start: questPoint(line.id, line.start, startIds[line.id]) } : line;
}

/** 在安裝包時才換算，原始 JSON 仍供老版及小照片內部的相對座標使用。 */
export function campusPack(line, pack) {
  if (!campus65) return pack;
  const c = pack.content;
  const places = Object.fromEntries(Object.entries(c.places).map(([id, p]) => [id, questPoint(line, p, id)]));
  const chapters = c.chapters.map(ch => ({ ...ch, steps: ch.steps.map(step => {
    const id = step.place || step.items?.[0]?.place, p = c.places[id];
    if (!p || p.room || !(step.look || step.outroLook)) return step;
    const view = shiftScene(line, { x: p.x, z: p.z, look: step.look, outroLook: step.outroLook }, id);
    let outroLook = step.activity === 'life-last' ? boothView(step.outroLook) : view.outroLook;
    // 結尾從兩棵樹之間拍向桌心，避免棕櫚樹幹遮住立體書。
    if (step.activity === 'history-theme' && outroLook) {
      const [, , , x, , z] = outroLook;
      outroLook = [x + 3.75, 2.6, z - 1.18, ...outroLook.slice(3)];
    }
    return { ...step, look: view.look, outroLook };
  }) }));
  const props = pack.props?.map(prop => {
    // 以新地點為基準或已由玩法定位的群組不能二次平移。
    if (prop.place || prop.room || prop.id.startsWith('eco-to-bridge') || (line === 'academy' && prop.id !== 'academy-easel') ||
        (line === 'rollcall' && prop.id !== 'rollcall-desk') || ['sport-landed', 'sport-roof-eagle'].includes(prop.id)) return prop;
    const q = shiftScene(line, prop, prop.id.startsWith('local-tin-') ? 'local-acha' : prop.id);
    if (river[prop.id]) return { ...q, ...fromBase(...river[prop.id]), y: 0.02 };
    if (q.y === 0 || prop.id === 'local-pole') q.y = model.ground(q.x, q.z);
    if (line === 'sport' && q.y > 0 && prop.id.startsWith('sport-scrap-')) q.y += model.ground(q.x, q.z);
    return q;
  });
  return { ...pack, props, content: { ...c, chapters, places, routes: campusRoutes(c.routes) } };
}
