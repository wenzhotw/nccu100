// 大智樓的立面名稱。改了 base.json 的輪廓後，只需要在這裡重新對應。
// part 是第幾塊量體，from 到 to 是統一繞行方向後的頂點。center、width 供 ai:check 核對有沒有對到別面牆。
export const faces={
 // 正門與化妝室側門那一面
 mainEntrance:{part:0,from:0,to:1,center:[-141.03,-87.68],width:41.79},
 // 東端外牆，混凝土長梯
 stairs:{part:0,from:1,to:2,center:[-120.13,-92.90],width:10.31},
 // 面向機車停車場的長牆
 scooterLot:{part:0,from:2,to:4,center:[-141.06,-98.00],width:41.87},
};
// 這些牆面由本資料夾畫，facades.js 不再加通用窗格。
export const custom=['mainEntrance','scooterLot'];
