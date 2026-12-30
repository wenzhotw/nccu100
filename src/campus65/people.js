import { fromBase, model } from './coords.js';

// 和原版一樣以正門望向四維堂，右手為 +X。單位為遊戲公尺。
// 八德道以南才是行人鋪面，往返都在花臺內側，避開正門車道與噴水池環道。
const patrols = {
  chiang:[[3.55,-27.9],[3.55,-41.1]],
  'students-0':[[-3.35,-29.4],[-3.35,-41.8]],
  koko:[[-3.55,-56.3],[-3.55,-66.7]],
  'students-1':[[3.3,-55.4],[3.3,-65.8]],

  // 四維道中線 z 約 -72.8。學務長沿商院，兩位傳教士在中圖側結伴走。
  // 包種開場時一般居民會一起暫收，平日不必擠在攤位之間。
  dean:[[-33.4,-69.45],[-42.1,-69.45]],
  'missionary-a':[[-29.4,-76.25],[-42,-76.25]],
  'missionary-b':[[-29.8,-75.05],[-42.4,-75.05]],
  'students-2':[[-12,-75.7],[-23.9,-75.7]],
  'students-4':[[-37.3,-79.15],[-44,-79.15]],
  'warn-lion':[[-55.6,-83.7],[-51.5,-83.7]],

  // 四維堂前的同學在階梯旁往行政方向走，保留正對門的通道。
  'students-5':[[3.65,-78.7],[11.4,-78.7]],
  'students-3':[[30.2,-75.65],[56.4,-75.65]],
  'warn-track':[[50,-69.65],[59.3,-69.65]],
};
const posts = {
  // 商院階梯旁、警車車頭斜前方、四維堂靠行政大樓的外廊。
  fang:{ home:{x:-57.5,z:-68.8} },
  cop:{ home:{x:-10.65,z:-10.55}, face:Math.PI/3 },
  wenz:{ home:{x:11.9,z:-84.9} },
  // 濟賢橋的管制桿旁與道南橋前的人行道。
  'jixian-guard':{ home:fromBase(143.95,76.4), face:-.4 },
  'daonan-guard':{ home:fromBase(-197.95,-130.5), face:-2.5 },
};

export function campusResident(o) {
  if (o.room || o.indoorNPC) return o;
  const id = o.id ?? o.appearanceId;
  const path = patrols[id];
  if (path) return { ...o, path, home:{ x:path[0][0], z:path[0][1] } };
  return posts[id] ? { ...o, ...posts[id] } : o;
}

function gamePoint([u,v,...rest]) {
  const {x,z} = fromBase(u,v);
  return [x,z,...rest];
}

// 行政大樓前停車，沿四維堂旁的車道往返。第三欄是停車秒數。
export function busRoute() {
  // 在站牌外迴轉，靠風雩樓的一端避開風雨走廊的柱子，預留車尾掃過的空間。
  return [
    [26.2,-26.5],[26.2,-16.3,3.5],[26.2,19],[24.2,28],[25.4,31],
    [26.6,28],[28.6,19],[28.6,-25.5],[27.4,-28],
  ].map(gamePoint);
}

export function horseRoutes(routes) {
  // 與 sports.js 同用田徑場內、外圈的對應點，取兩圈中線。
  const [outer,inner] = model.D.buildings.find(b => b.code === 'B29').parts;
  const track = outer.p.map((p,i) => {
    const [x,z] = model.xy(p), [u,v] = model.xy(inner.p[i]);
    return gamePoint([(x+u)/2,(z+v)/2]);
  });
  // 八德道維持原本的騎馬路段，沿同側車道來回，過彎也避開雙黃線和路邊樹穴。
  const bade = [[30,-103.1],[-9.44,-103.1],[-16.11,-102.015],[-43,-102.015]]
    .map(([u,v]) => gamePoint([u,v-.85]));
  return routes.map(route => ({ ...route, points:route.id === 'track' ? track : bade }));
}
