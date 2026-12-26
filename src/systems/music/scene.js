/** 只讀遊戲狀態，不改玩家位置、劇情或存檔。 */
export const SCENE_HOLD_SECONDS = 1.3;
const LIBRARY_ROOMS = new Set(['dah-hsian-2f']);
const MOUNTAIN_ROOMS = new Set(['uphill-campus', 'anjiu', 'uphill-teaching']);
const RIVER_ZONES = new Set(['指南溪畔','醉夢溪畔道路','思賢橋','濟賢橋','景美溪畔','河濱步道']);
const MOUNTAIN_ZONES = new Set(['風雨走廊','渡賢橋','環山一道','環山二道','好漢坡']);
export function isFestivalArea(room, x, z) {
  // 包種茶節帳篷 layout.json 的範圍（-83 至 68.5、-83.27 至 -26），另留入口緩衝。
  return room === 'siwei-hall' || (!room && Number.isFinite(x) && Number.isFinite(z) && x >= -90 && x <= 76 && z >= -91 && z <= -18);
}
export function selectScene({ started, room, zone = '', x, z, flying, racing, festival }) {
  if (!started) return 'gate';
  if (flying || racing) return 'eagle';
  if (festival && isFestivalArea(room,x,z)) return 'festival';
  if (LIBRARY_ROOMS.has(room) || (!room && /中正圖書館/.test(zone))) return 'library';
  if (MOUNTAIN_ROOMS.has(room) || (!room && MOUNTAIN_ZONES.has(zone))) return 'mountain';
  if ((!room && (RIVER_ZONES.has(zone) || /溪畔|河濱|河堤|思賢橋/.test(zone))) || room === 'dah-hsian') return 'river';
  if (!room && (zone === '正門' || zone === '正門前' || (Number.isFinite(x) && Number.isFinite(z) && Math.abs(x) <= 9 && z >= 9 && z <= 23))) return 'gate';
  return 'campus';
}
export function createSceneSelector(initial = 'gate', hold = SCENE_HOLD_SECONDS) {
  let current=initial, candidate=initial, since=0, previous=-Infinity;
  return {
    update(next, now) {
      if (!Number.isFinite(now)) return current;
      // 同一場景在不同幀率下仍須穩定停留；時鐘重置時重新開始。
      if (now < previous) { candidate=current; since=now; }
      previous=now;
      if (next !== candidate) { candidate=next; since=now; }
      if (candidate !== current && now-since >= hold) current=candidate;
      return current;
    },
    get current() { return current; },
  };
}
