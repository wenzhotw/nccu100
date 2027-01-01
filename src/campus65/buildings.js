/** 候選入口只載入有房間的建築，避開舊版山下地形的模組副作用。 */
import { installBuilding, world } from '../world/registry.js';
import { libraryRoom } from '../world/buildings/library/room.js';
import { connectRooms, gate, mountTransit } from './rooms.js';

const definitions = import.meta.glob([
  '../world/buildings/siwei-hall/index.js',
  '../world/buildings/admin-building/index.js',
  '../world/buildings/business-school/index.js',
  '../world/buildings/gym/index.js',
  '../world/buildings/swimming-hall/index.js',
  '../world/buildings/zonghe/index.js',
  '../world/buildings/dah-hsian/index.js',
  '../world/buildings/uphill-campus/index.js',
  '../world/buildings/uphill-teaching/index.js',
], { eager: true, import: 'default' });

// 沿用房間的延遲建模、燈光及互動，山下的外觀和碰撞由新地圖提供。
for (const { id, name, interior } of Object.values(definitions)) {
  installBuilding({ id, name, interior });
}
// 舊中圖外觀會連帶建立舊版草地，這裡只登記一樓。
installBuilding({ id: 'library', name: '中正圖書館', interior: libraryRoom });
connectRooms(world.interiors);
// 手帳從建築資料找任務目的地，使用實際的門口或候車點。
for (const building of world.buildings) {
  if (!building.interior) continue;
  const rooms = [].concat(building.interior).map(r => world.interiors[r.id || building.id]);
  building.interior = Array.isArray(building.interior) ? rooms : rooms[0];
  const { x, z } = rooms[0].entrance ?? gate;
  building.map = [{ label: building.name, x, z }];
}
mountTransit();
