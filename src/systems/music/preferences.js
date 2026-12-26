export const MUSIC_PREF_KEY = 'nccu100-audio-v1'; // 與遊戲進度完全分開
const clamp = (n, fallback) => typeof n === 'number' && Number.isFinite(n) ? Math.max(0,Math.min(1,n)) : fallback;
export function normalizePreferences(value) {
  return { music:clamp(value?.music,1),sfx:clamp(value?.sfx,1),muted:value?.muted === true };
}
export function readPreferences(storage) {
  try { return normalizePreferences(JSON.parse(storage?.getItem(MUSIC_PREF_KEY) ?? 'null')); }
  catch { return normalizePreferences(null); }
}
export function writePreferences(storage,value) {
  try { storage?.setItem(MUSIC_PREF_KEY,JSON.stringify(normalizePreferences(value))); } catch { /* 私密瀏覽等不影響遊戲 */ }
}
export function musicGain(prefs, siren=false) { return prefs.music * (siren ? 0.16 : 0.38); }
export function sfxGain(prefs) { return prefs.sfx * 0.8; }
