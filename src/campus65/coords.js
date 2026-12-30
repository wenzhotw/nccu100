/** 山下以正門為原點，保持遊戲的 -Z 朝向四維堂。室內、山上不用換算。 */
// 隨建模外掛啟用。獨立工作台及純 Node 測試沒有裝載山下場景。
export const campus65 = typeof __CAMPUS65__ !== 'undefined' && __CAMPUS65__;
export const campus65Preview = import.meta.env?.MODE === 'campus65';
export const scale = 65 / 80;
// B08 玻璃門前的平台。入口、導航與舊存檔轉換共用同一站位。
export const commerceDoor = [112.75, -55.95];
export const fromBase = (x,z) => ({x:(49.89-x)*scale, z:(-133.7-z)*scale});
export const toBase = (x,z) => ({x:49.89-x/scale, z:-133.7-z/scale});
export let model;
export function bindModel(value) { model = value; }

// 依路口、門廳及兩座橋頭作局部平移。遠離地標時仍保有街廓的方向及距離。
// 前兩欄為舊遊戲座標，後兩欄為白模座標。
// 舊門口取自遊戲 places.json 的 d、各房間 entrance 與回程位置。
// 過橋換場範圍整段回到橋面，避免載入後再次觸發自動過橋。
const ties = [
  [-2,21,45.8,-133.3], [-15.6,17.4,65.2,-129.6], [0,10,49.89,-122], [8,16.5,40,-128],
  [0,-12.8,49.9,-103.1], [0,-32,49.956,-74.488], [0,-60.2,49.89,-44.12],
  [0,-74.8,49,-26.9], [0,-95,49,-10],
  [-46,-93.5,108.6,-22],
  [-54,-52.6,...commerceDoor],
  [26,-73.5,1.42,-46.6],
  [32.2,-88.5,23.85,-14.41], [48,-12.8,-9.44,-103.1], [80,-12.8,-43,-102.015],
  [71.5,-63,-49.2,-29.8], [113.5,-42.1,-81,-43], [109,-68,-101.54,-3.6],
  [118.17,-95.42,-112,29.4], [148,-53.5,-125.39,-43.1], [154,-40.6,-140.85,-42.1],
  [-88,15,145.81,-131], [-88,-144.2,146.15,32], [-88,-154.6,146.15,72],
  [-88,-100,192.2,-49.5], [-125.4,-118.7,219.92,17.68], [-222.5,-105,304.16,-53.23],
  [1,-127,48.67,46], [66,-104,-40.7,70.5], [102.4,-152.2,-67.588,115.019],
  [41.5,-142.5,15.8,54], [88,-193.2,-23,190], [88,-201.5,-22.42,200.6], [-45,-158,99,82],
].map(([x,z,u,v])=>{ const p=fromBase(u,v); return {x,z,dx:p.x-x,dz:p.z-z}; });
export function fromLegacy(x,z) {
  if(Math.abs(x-88)<4 && z<=-201) return fromBase(-22.42,200.6);
  let dx=0,dz=0,total=0;
  for(const t of ties) {
    const d2=(x-t.x)**2+(z-t.z)**2;
    if(d2<1e-8) return {x:x+t.dx,z:z+t.dz};
    const weight=1/(d2*d2);
    total+=weight; dx+=weight*t.dx; dz+=weight*t.dz;
  }
  return {x:x+dx/total,z:z+dz/total};
}

/** 限安裝內容及遷移舊點時使用，移動仍交給正式碰撞系統。 */
export function safePoint(x,z,r=.5) {
  if(!model || !Number.isFinite(x+z)) return {x,z};
  const free=(a,b)=>model.within(a,b)&&!model.hit(a,b,r,model.ground(a,b));
  if(free(x,z)) return {x,z};
  for(let d=.5;d<=48;d+=.5) {
    const n=Math.ceil(d*8);
    for(let i=0;i<n;i++) {
      const a=x+d*Math.cos(i*2*Math.PI/n), b=z+d*Math.sin(i*2*Math.PI/n);
      if(free(a,b)) return {x:a,z:b};
    }
  }
  return fromBase(45.8,-133.3);
}
