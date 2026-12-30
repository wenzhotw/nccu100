// 新聞館的立面名稱。改了 base.json 的輪廓後，只需要在這裡重新對應。
// part 是第幾塊量體，from 到 to 是統一繞行方向後的頂點。center、width 供 ai:check 核對有沒有對到別面牆。
export const faces={
 // 第一翼
 wing1:{part:0,from:0,to:1,center:[-67.90,-55.28],width:15.90},
 // 第二翼
 wing2:{part:1,from:0,to:1,center:[-94.29,-55.09],width:15.71},
 // 中央高段，掛館名
 tower:{part:2,from:1,to:2,center:[-81.15,-54.26],width:10.59},
 // 正門與金屬雨棚
 mainEntrance:{part:3,from:0,to:1,center:[-81.05,-52.91],width:10.11},
};
// 這些牆面由本資料夾畫，facades.js 不再加通用窗格。
export const custom=['wing1','wing2','tower','mainEntrance'];
