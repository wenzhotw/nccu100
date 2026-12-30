// 大勇樓的立面名稱。改了 base.json 的輪廓後，只需要在這裡重新對應。
// part 是第幾塊量體，from 到 to 是統一繞行方向後的頂點。center、width 供 ai:check 核對有沒有對到別面牆。
export const faces={
 mainEntrance:{part:0,from:14,to:16,center:[-125.34,-31.87],width:73.91},
};
// 這些牆面由本資料夾畫，facades.js 不再加通用窗格。
export const custom=['mainEntrance'];
