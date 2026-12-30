// 風雩樓的立面名稱。改了 base.json 的輪廓後，只需要在這裡重新對應。
// part 是第幾塊量體，from 到 to 是統一繞行方向後的頂點。center、width 供 ai:check 核對有沒有對到別面牆。
export const faces={
 // 側廊
 side:{part:0,from:0,to:1,center:[60.12,28.77],width:20.36},
 // 和四維堂之間的穿廊
 passage:{part:0,from:1,to:2,center:[49.36,18.62],width:21.47},
 // 風雨走廊對面的入口，掛館名
 westEntrance:{part:0,from:2,to:3,center:[38.64,28.86],width:20.45},
 // 網球場側的練舞鏡牆
 mirrorWall:{part:0,from:3,to:4,center:[49.41,39.02],width:21.48},
 // 低層入口
 lowEntrance:{part:2,from:2,to:3,center:[38.66,14.26],width:4.31},
 // 只留實牆，不加通用窗格
 plainWall:{part:2,from:12,to:13,center:[49.28,9.80],width:22.50},
};
// 這些牆面由本資料夾畫，facades.js 不再加通用窗格。
export const custom=['side','passage','plainWall'];
