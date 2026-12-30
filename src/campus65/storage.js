import { fromLegacy, safePoint } from './coords.js';
import { CAMPUS_MAP, GAME_KEY, playerKeys } from '../systems/cloud-save/snapshot.js';

export const campusKey = key => 'nccu100.campus65.' + key;

// 只有獨立試走版初次匯入時轉換舊山下位置。正式版續玩改由正門開始。
function previewSpot(s) {
  if (!s || s.room != null || s.map === CAMPUS_MAP) return s;
  if (![s.x, s.z].every(n => Number.isFinite(n) && Math.abs(n) < 1000)) return null;
  const p = fromLegacy(s.x, s.z);
  return { ...safePoint(p.x, p.z), yaw: s.yaw, map: CAMPUS_MAP };
}

function migrate(raw) {
  let data;
  try { data = JSON.parse(raw); } catch { return raw; }
  if (data?.v !== 1) return raw;
  const spot = previewSpot(data.spot);
  return spot === data.spot ? raw : JSON.stringify({ ...data, spot });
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
