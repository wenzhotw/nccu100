import { fromLegacy, safePoint } from './coords.js';
import { GAME_KEY, playerKeys } from '../systems/cloud-save/snapshot.js';

export const campusKey = key => 'nccu100.campus65.' + key;

// 舊的山下高度不適用於新版。山上和房間各自有座標系，照原檔還原。
function migrate(raw) {
  let data;
  try { data = JSON.parse(raw); } catch { return raw; }
  const s = data?.spot;
  if (data?.v !== 1 || !s || s.room != null) return raw;
  if ([s.x, s.z].every(n => Number.isFinite(n) && Math.abs(n) < 1000)) {
    const p = fromLegacy(s.x, s.z);
    data.spot = { ...safePoint(p.x, p.z), yaw: s.yaw };
  } else data.spot = null;
  return JSON.stringify(data);
}

/** 只複製本機訪客的進度及衣櫃。獨立記錄已匯入，避免重新開始後又撿回舊檔。 */
export function createCampusStorage(local) {
  const imported = campusKey('imported');
  let ready = false;
  function prepare() {
    if (ready) return;
    if (local.getItem(imported) === null) {
      for (const key of playerKeys) {
        if (local.getItem(campusKey(key)) !== null) continue;
        const raw = local.getItem(key);
        if (raw !== null) local.setItem(campusKey(key), key === GAME_KEY ? migrate(raw) : raw);
      }
      local.setItem(imported, '1');
    }
    ready = true;
  }
  return {
    getItem(key) { prepare(); return local.getItem(campusKey(key)); },
    setItem(key, value) { prepare(); local.setItem(campusKey(key), value); },
    removeItem(key) { prepare(); local.removeItem(campusKey(key)); },
  };
}
