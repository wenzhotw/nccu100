import { campus65, fromBase } from './coords.js';
import { shiftScene } from './culture.js';

// 座標取自新版校名碑、八角亭折板、司令台簷口和河道。y 是遊戲內的公尺。
function point(u, y, v) {
  const { x, z } = fromBase(u, v);
  return [x, y, z];
}
export function campusFrame(spec) {
  if (!campus65) return spec;
  const { id, aim, count } = spec;
  if (id === 'stone-frame') {
    const stone = ([x, y, z]) => point(63.5 - (x + 18), y * 0.65, -129.6 - (z - 13.8));
    return { ...spec, aim: { ...aim, at: point(51, 1.8, -142), points: aim.points.map(stone), outline: aim.outline.map(path => path.map(stone)) } };
  }
  if (id === 'octagon-look') {
    const roof = 1.94, at = point(16, 0.62, 62.35);
    const faces = count.faces.map(face => face.map(([x, y, z]) => [x * 0.98, y * 0.68, z * 0.93]));
    const points = [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([u, v]) => [at[0] + 3.82 * u, 2.31, at[2] + 3.63 * v]);
    return { ...spec, pastAim: aim, count: { ...count, at, faces, roof, points },
      aim: { ...aim, at: point(12.4, 1.12, 63.12), points: [point(18.4, 1.94, 60), point(18.4, 1.94, 64.7)] },
      slide: { ...spec.slide, tags: spec.slide.tags.map(tag => ({ ...tag, at: point(49, 1.6, 65) })) } };
  }
  if (id === 'creek-frame' || id === 'local-ferry') {
    const creek = id === 'creek-frame', at = creek ? point(100, 4.2, 60) : point(-200, 3, -60);
    const path = creek ? [[86, 81], [76, 90], [66, 99], [56, 110], [46, 120]] : [[-219, -33], [-216, -12], [-213, 12], [-211, 34]];
    const outline = [-1, 1].map(s => path.map(([u, v]) => point(u + s * (creek ? 6 : 8), 0, v + (creek ? 6 * s : 0))));
    return { ...spec, pastAim: { ...aim, at: aim.at || [197.5, 2.6, -36] },
      aim: { ...aim, at, points: [creek ? point(50, 0, 116) : point(-214, 0, 5)], outline } };
  }
  if (id === 'sport-roof') {
    const a = y => point(-15, y, 40), b = y => point(-7.25, y, 50.6);
    return { ...spec, aim: { ...aim, points: [a(6.26), b(6.26)], outline: [[a(5.84), a(6.69), b(6.69), b(5.84), a(5.84)]] } };
  }
  if (['life-lion', 'life-pool', 'life-last'].includes(id)) {
    const view = lifeView(id, [...aim.at, ...aim.points[0]]);
    return { ...spec, aim: { ...aim, at: view.slice(0, 3), points: [view.slice(3, 6)] } };
  }
  return spec;
}

/** 招領箱支線的實拍與相簿共用相機。 */
export function lifeView(id, view) {
  if (!campus65) return view;
  if (id === 'life-lion') return [...point(101, 3.2, -24.4), ...point(97.84, 2.55, -26.85), ...view.slice(6)];
  if (id === 'life-pool') return [...point(45, 2.1, -90), ...point(49, 5, -26), ...view.slice(6)];
  return shiftScene('life', { x: 0, z: 0, view }).view;
}
