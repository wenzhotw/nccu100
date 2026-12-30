import { campus65, fromBase } from '../campus65/coords.js';
/** 只在讀檔、存檔或玩家主動救援時搜尋；不在每幀巡查。 */
export const MAIN_GATE = Object.freeze({...(campus65?fromBase(45.8,-133.3):{x:-2,z:21}),yaw:0,pitch:.3,face:Math.PI});
export const finiteSpot = s => !!s && Number.isFinite(s.x) && Number.isFinite(s.z) && Math.abs(s.x)<1000 && Math.abs(s.z)<1000;
// 自動換場景入口留一點餘裕，避免救援或讀檔後立刻跳回原房間。
export function nearAutoPortal(s,room,spots) {
  return spots.some(p=>p?.auto && Number.isFinite(p.x) && Number.isFinite(p.z) && (p.room??null)===(room??null) &&
    Math.hypot(s.x-p.x,s.z-p.z)<(p.r||0)+.15);
}
/** 使用作者設定的出生點或入口，先原位，再有限半徑內尋找合格站立點。 */
export function safeArrival(spawn,ground,clear) {
  if(!finiteSpot(spawn)) return null;
  for(const radius of [0,.5,1,1.5,2,3,4,6]) {
    const n=radius===0?1:Math.max(8,Math.ceil(radius*6));
    for(let i=0;i<n;i++){
      const a=i/n*2*Math.PI;
      // 保留小數精度，且讓儲存與讀檔使用同一個驗證位置。
      const x=+(spawn.x+radius*Math.cos(a)).toFixed(2), z=+(spawn.z+radius*Math.sin(a)).toFixed(2);
      const y=ground(x,z);
      const p={x,y,z};
      if(Number.isFinite(y)&&clear(p)) return {...spawn,...p};
    }
  }
  return null;
}
export function rescueBlocked(state, overlays) {
  if(!state.started) return '請先開始冒險。';
  if(state.busy||state.racing||state.inFountain||state.driving||state.holdPang||state.holdNaiwa||state.bzBoothBrowsing||overlays)
    return '請先結束轉場、對話、活動，或下車、放下角色再救援，以免中斷任務。';
  return '';
}
