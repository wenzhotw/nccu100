/**
 * 存檔：把遊戲進度存在玩家自己的瀏覽器（localStorage），關掉網頁再打開可以繼續玩。
 *
 * 存什麼：道具（地圖、徽章、信函）、收集到的校園故事、和穿山甲講過話、變身雄鷹、
 * 在屋頂追到 Wenz、劇情旗標（例如商學院的同學支線）、最後站在戶外的位置（山下，或山上校區哪一張地圖）。
 * 什麼時候存：遊戲開始後每 3 秒自動存一次，切到別的分頁或關掉網頁時也會存。
 * 讀取：載入時就恢復狀態（不播音效、不跳提示），開始畫面的按鈕會變成「繼續冒險」，
 * 下面多一個「重新開始」可以清掉存檔。
 *
 * 只在同一台裝置、同一個瀏覽器有效；無痕模式或清除網站資料後存檔會消失。
 * 不認識的舊格式保留原檔，本次停用自動存檔，除非玩家明確選擇重新開始。
 */
import { state } from '../core/state.js';
import { $ } from '../core/dom.js';
import { pos, groundH, placeInRoom, sheltered, canStand, restoreOutdoorSpot } from '../core/gameplay.js';
import { crystals } from './stories.js';
import { toast } from '../ui/dialog.js';
import { setFlag } from '../content/index.js';
import { bubble } from '../actors/pangolin.js';
import { becomeEagle } from '../actors/player.js';
import { giveMap, giveBadge } from './items.js';
import { giveLetter } from './old-principal/index.js';
import { moveWenzToRoof, wenzCaught, restoreWenzCaught } from './eagle/index.js';

const KEY = 'nccu100-save';
const VERSION = 1;

// 無法讀取的格式或暫時不可用的 localStorage 不應被新遊戲覆寫。
function readRaw() {
  try {
    const raw=localStorage.getItem(KEY);
    if(raw===null) return {saved:null,unreadable:false};
    const d=JSON.parse(raw);
    if(!d||d.v!==VERSION) return {saved:null,unreadable:true};
    return {saved:sanitize(d),unreadable:false};
  }catch{ return {saved:null,unreadable:true}; }
}
/** 存檔是玩家瀏覽器裡的資料，可能被改壞或手動修改：只留格式正確的欄位，避免讀檔時座標變 NaN、旗標塞進奇怪的值 */
const MAX_LIST = 2000;
const RESERVED = new Set(['__proto__', 'constructor', 'prototype']);   // setFlag 會寫進 state[旗標名]
const isName = s => typeof s === 'string' && s.length > 0 && s.length <= 80 && !/[<>"'`\\]/.test(s) && !RESERVED.has(s);
const finite = n => typeof n === 'number' && Number.isFinite(n);
function sanitize(d) {
  const list = a => (Array.isArray(a) ? a : []).filter(isName).slice(0, MAX_LIST);
  const s = d.spot;
  const spot = s && finite(s.x) && finite(s.z) && Math.abs(s.x) < 1000 && Math.abs(s.z) < 1000 && (s.room==null || isName(s.room))
    ? { x: s.x, z: s.z, yaw: finite(s.yaw) ? s.yaw : 0, ...(isName(s.room) ? { room: s.room } : {}) } : null;   // 舊存檔沒有 room，就是山下
  return { ...d, flags: list(d.flags), stories: list(d.stories), spot };
}
function writeRaw(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* 存不了就算了 */ } }
function clearSave() { try { localStorage.removeItem(KEY); } catch { /* 同上 */ } }

/* ---------- 存 ---------- */
// 只記錄「站在戶外地面上、沒在忙」的位置，避免讀檔時出現在水裡、半空中或車上
let lastSpot = null, saveBlocked = false;
function rememberSpot() {
  if (sheltered() || state.recoveryOpen || state.busy || !state.grounded || state.swimming || state.driving || state.racing) return;
  if (Math.abs(pos.y - groundH(pos.x, pos.z)) > 0.3) return;
  const candidate = { x: +pos.x.toFixed(2), z: +pos.z.toFixed(2), yaw: +(state.yaw || 0).toFixed(3), ...(state.room ? { room: state.room } : {}) };
  if (canStand(candidate)) lastSpot = candidate;
  else {
    // 四捨五入可能把恰好貼邊的合法站立點推入牆；保留原精度而不是丟棄這個安全位置。
    const precise = { ...candidate, x: pos.x, z: pos.z };
    if (canStand(precise)) lastSpot = precise;
  }
}
function saveGame() {
  if (!state.started || saveBlocked) return;
  rememberSpot();
  writeRaw({
    v: VERSION,
    t: Date.now(),
    haveMap: !!state.haveMap,
    haveBadge: !!state.haveBadge,
    haveLetter: !!state.haveLetter,
    dogTalked: !!state.dogTalked,
    isEagle: !!state.isEagle,
    wenzCaught: wenzCaught(),
    stories: crystals.filter(c => c.got).map(c => c.id),
    flags: [...(state.flags || [])],
    spot: lastSpot,
  });
}

/* ---------- 讀 ---------- */
function loadGame(d) {
  if (d.haveMap) giveMap(true);
  if (d.haveBadge) giveBadge(true);
  if (d.haveLetter) giveLetter(true);
  if (d.dogTalked) state.dogTalked = true;
  (d.flags || []).forEach(setFlag);   // 劇情旗標（npcs.json 裡 then 寫的 set:旗標）
  const got = new Set(d.stories || []);
  crystals.forEach(c => { if (got.has(c.id)) { c.got = true; c.g.visible = false; } });
  state.found = crystals.filter(c => c.got).length;
  $('fragn').textContent = state.found;
  if (state.found === crystals.length) bubble.visible = true;   // 跟收集完最後一個故事時一樣，穿山甲頭上冒泡泡
  if (d.isEagle) { becomeEagle(); moveWenzToRoof(); if (d.wenzCaught) restoreWenzCaught(); }
  // 所有系統（包含動態車輛碰撞）載入後，按開始才驗證位置。
  // 進度已還原，先不把舊座標寫到玩家位置。
}

const {saved,unreadable}=readRaw();
if(unreadable) saveBlocked=true;
if (saved||unreadable) {
  try { if(saved)loadGame(saved); }
  catch(e) {
    // 非座標錯誤亦不能刪除原始紀錄；本次暫停自動儲存，避免覆寫尚未成功還原的進度。
    saveBlocked=true;
    console.warn('[存檔] 未能完整還原，已保留原始存檔',e);
  }
  // 開始畫面：繼續冒險＋重新開始
  const go = $('go');
  if(saved)go.firstChild.textContent='繼續冒險';
  if(unreadable)go.firstChild.textContent='暫時遊玩（不存檔）';
  const again = document.createElement('button');
  again.type = 'button'; again.id = 'newGame'; again.textContent = '重新開始（清除存檔）';
  again.addEventListener('click', () => {
    if (!confirm('確定要清除存檔、從頭開始嗎？')) return;
    clearSave(); location.reload();
  });
  go.after(again);
  // input.js 的開始處理先跑（state.started 已經是 true），這裡再換到山上
  go.addEventListener('click', () => {
    if(saveBlocked){
      toast(unreadable?'存檔格式無法辨識，本次暫停自動存檔，原存檔仍保留。':'讀取未完成，本次暫停自動存檔，原存檔仍保留。');
      return;
    }
    if(saved.spot?.room){
      let restored=false;
      try { restored=placeInRoom(saved.spot.room,saved.spot); }
      catch(e){ saveBlocked=true; console.warn('[存檔] 地圖還原失敗，保留原始紀錄',e); }
      if(restored) lastSpot=saved.spot;
      else{
        if(saveBlocked){toast('地圖還原未完成，本次暫停自動存檔，原存檔仍保留。');return;}
        if(restoreOutdoorSpot(null)){
          rememberSpot(); toast('舊位置已失效，返回政大正門，保留原本的進度。');
        }else{saveBlocked=true;toast('找不到安全入口，原先的存檔仍保留。');}
      }
    }else{
      const spot=saved.spot;
      const good=spot&&canStand(spot,null);
      if(restoreOutdoorSpot(good?spot:null)){
        rememberSpot();
        if(spot&&!good) toast('舊位置已失效，返回政大正門，保留原本的進度。');
      }else{
        saveBlocked=true; toast('找不到安全入口，原先的存檔仍保留。');
      }
    }
  }, {once:true});
}

setInterval(saveGame, 3000);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
window.addEventListener('pagehide', saveGame);
window.addEventListener('nccu-context-lost', saveGame);

export { saveGame, clearSave };
