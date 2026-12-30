import { campus65, fromBase } from './coords.js';

// 山下入口、地圖旗標與跨區任務共用白模站位。
export const campusStops = { 'gate-bus': [40, -129.55], 'bus-stop': [23.7, -16.3], 'duxian-bridge': [-21.45, 210.5] };
export function campusRoutes(routes) {
  if (!campus65 || !routes) return routes;
  return Object.fromEntries(Object.entries(routes).map(([id, via]) => {
    const stop = campusStops[id === 'uphill-teaching' ? 'duxian-bridge' : 'bus-stop'];
    return [id, via.room ? via : { ...via, ...fromBase(...stop) }];
  }));
}
