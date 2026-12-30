import { scene } from '../core/engine.js';
import { state } from '../core/state.js';
import { circC } from '../core/collision.js';
import { canvasTex, toon } from '../render/kit.js';
import { createGateBusStop } from '../world/buildings/dah-hsian/gate-bus-stop.js';
import { mountDahTransit } from '../world/buildings/dah-hsian/transit.js';
import { commerceDoor, fromBase } from './coords.js';
import { campusStops } from './stops.js';

export const gate = fromBase(...campusStops['gate-bus']);

// 各門廳的互動點和離開時的站立點。房內入口及返回上一層的座標沿用原定義。
const doors = {
  'siwei-hall': [49, -26.9, 49, -29.8],
  // B07 中央玻璃門前。出館後留在上平台，面向石階並避開進館提示。
  library: [108.56, -19.4, 108.56, -22.95],
  'business-1f': [...commerceDoor, 112.75, -54.18],
  'gym': [-67.588, 115.019, -65.16, 113.26],
  'swimming-hall': [219.92, 17.68, 219.92, 15.4],
  'zonghe-library': [-112.003, 29.41, -112.003, 26.918],
};

export function connectRooms(rooms) {
  for (const [id, [x, z, backX, backZ]] of Object.entries(doors)) {
    const room = rooms[id], door = fromBase(x, z), out = fromBase(backX, backZ);
    const face = Math.atan2(out.x - door.x, out.z - door.z);
    room.entrance = { ...room.entrance, ...door };
    room.returnTo = { ...room.returnTo, ...out, face, yaw: face + Math.PI };
  }
  const dorm = rooms['uphill-campus'], hill = rooms['uphill-teaching'];
  dorm.entrance = { ...dorm.entrance, ...fromBase(...campusStops['bus-stop']) };
  // 橋面寬約 7.7 公尺，貼著任一側欄杆走也要能觸發上山。
  hill.entrance = { ...hill.entrance, ...fromBase(...campusStops['duxian-bridge']), r: 3.6 };
  const byBus = { ...dorm.returnTo, ...fromBase(23.85, -14.41) };
  const onFoot = { ...hill.returnTo, ...fromBase(-22.42, 200.6) };
  dorm.returnTo = rooms['dah-hsian'].returnTo = byBus;
  // 教學區可搭公車也可步行下山，原房間在玩家選擇回程時才設定 ride.down。
  Object.defineProperty(hill, 'returnTo', {
    enumerable: true, get: () => hill.ride.down ? byBus : onFoot,
  });
}

export function mountTransit() {
  const texture = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#fffaef';
    g.fillRect(0, 0, w, h);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#232a4d';
    g.font = '800 42px "Noto Sans TC",sans-serif';
    g.fillText('校園公車', w / 2, 64);
    g.font = '900 56px "Noto Sans TC",sans-serif';
    g.fillText('達賢圖書館', w / 2, 155);
  });
  const sign = createGateBusStop({ texture, materialFor: toon });
  sign.position.set(gate.x, .02, gate.z);
  scene.add(sign);
  circC(gate.x, gate.z, .12);
  document.fonts?.load('900 56px "Noto Sans TC"', '達賢圖書館').then(() => texture.redraw());

  // 等房間登記完、gameplay 建好共用互動清單後才掛公車選單。
  Promise.all([import('../core/gameplay.js'), import('../core/input.js')])
    .then(([{ spots, enterRoom, vel }, { resetHeldInput }]) => {
      mountDahTransit({ spots, state, enterRoom, resetInput: resetHeldInput, stopMotion: () => vel.set(0, 0, 0) });
      Object.assign(spots.find(s => s.id === 'dah-gate-bus'), gate);
    });
}
