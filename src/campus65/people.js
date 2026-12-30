import { fromBase, model } from './coords.js';

// 只覆寫山下舊角色。室內、包種和另外註冊的角色已各有自己的座標。
// 兩列帳篷之間要留一條不受會場開關影響的步行帶。
const patrols = {
  dean:[[-32,-72.3],[-41,-72.3]],
  chiang:[[3.1,-8],[3.1,-36]],
  koko:[[-2.5,-54],[-2.5,-67]],
  'warn-track':[[52,-73.2],[63,-73.2]],
  'warn-lion':[[-53,-79],[-46,-79]],
  'missionary-a':[[-28,-73.2],[-38,-73.2]],
  'missionary-b':[[-28.4,-72.3],[-38.4,-72.3]],
  'students-0':[[-1.6,-6],[-1.6,-37]],
  'students-1':[[2,-54],[2,-65]],
  'students-2':[[-19,-72.8],[-30,-72.8]],
  'students-3':[[29,-72.6],[55,-72.6]],
  'students-4':[[-32,-84],[-44,-84]],
  'students-5':[[1,-81.8],[2,-65]],
};
const homes = {
  fang:{x:-51,z:-72.6}, cop:{x:-9,z:-9.5}, wenz:{x:14,z:-83},
  'jixian-guard':fromBase(146.15,74), 'daonan-guard':fromBase(-196,-128),
};

export function campusResident(o) {
  const id = o.id ?? o.appearanceId;
  const path = patrols[id];
  if (path) return { ...o, path, home:{ x:path[0][0], z:path[0][1] } };
  return homes[id] ? { ...o, home:homes[id] } : o;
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
  const bade = [[30,-103.1],[-9.44,-103.1],[-16.11,-102.015],[-43,-102.015]].map(gamePoint);
  return routes.map(route => ({ ...route, points:route.id === 'track' ? track : bade }));
}
