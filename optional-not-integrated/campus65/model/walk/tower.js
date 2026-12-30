// 由原作 computer-center/index 拆出室外構件，安裝點與比例見 adapt.js。
import * as THREE from 'three';
import { scene } from '../src/core/engine.js';
import { GRAD, SPH, basic, block, canvasTex, mk, plane, toon } from '../src/render/kit.js';
const TOWER = { x: 0, z: 7, w: 18, d: 14 };
const WING = { x: 54, z: -28.3, w: 14, d: 9, h: 13 };
const INFO = { x: 40, z: -26.8, w: 14, d: 12, h: 15.5 };   // 往南退，讓出八德道邊的後棟和人行道
const STEPS = { w: 12, depth: 3.6 };   // 塔樓正面台階
// 背面（西側，面向電算中心後面的校內道路）：沿人行道的一長條後棟，前面一排白磁磚方柱撐著深色石材橫樑
const BACK = { x0: 80, x1: 87.4, z0: -39.5, z1: -19, h: 11.4 };
const PILLAR_X = 88.0;                        // 方柱中心線（在人行道邊上）
const DOOR = { z0: -31.3, z1: -27.7, x0: 85.6 };   // 後門：往裡退，前面五階台階
const BACK_STEP = 0.48, BACK_RISE = 0.16;
// 北面（面向八德道）：跟背面一樣的方柱框架後棟，沿著八德道排。x 是八德道中心線上的位置，v 是往南的偏移
const NORTH = { x0: 33, x1: 85.8, pillarV: 6.0, wallV: 7.0, backV: 11.0, bays: 13 };
const NDOOR = { bay: 7, doorV: 9.4, landV: 7.9 };   // 後門那一格
const nStep = (NORTH.x1 - NORTH.x0 - 0.6) / NORTH.bays;
const nPillarX = i => NORTH.x0 + 0.3 + i * nStep;

const C = { tile: '#e9eae7', trim: '#a9a8a2', dark: '#3a3d42', glass: '#9eb6c0', shadow: '#d9d8d2' };

/** 白色馬賽克磁磚（很淡的格紋，讓大片白牆不會太空） */
function tileMat(rx, ry) {
  const t = canvasTex(64, 64, (g, w, h) => {
    g.fillStyle = C.tile; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(150,150,140,.12)';
    for (let i = 0; i < w; i += 8) { g.fillRect(i, 0, 1, h); g.fillRect(0, i, w, 1); }
  }, [rx, ry]);
  return new THREE.MeshToonMaterial({ map: t, gradientMap: GRAD });
}

/** 一排窗戶（白牆上的深色窗框），一格 = 3 公尺寬、3 公尺高 */
function windowRowMat(rx, ry) {
  const t = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = C.tile; g.fillRect(0, 0, w, h);
    g.fillStyle = C.dark; g.fillRect(14, 40, 100, 56);
    g.fillStyle = C.glass; g.fillRect(20, 46, 42, 44); g.fillRect(66, 46, 42, 44);
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(20, 46, 88, 10);
  }, [rx, ry]);
  return new THREE.MeshToonMaterial({ map: t, gradientMap: GRAD });
}

/** 連接翼正面：一層層的開放走廊（白色樓板＋深色走廊＋藍色欄杆） */
function corridorMat(rx, ry) {
  const t = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#4b4f55'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#7d8a94'; g.fillRect(0, 30, w, 44);
    g.fillStyle = '#5c86b8'; g.fillRect(0, 74, w, 8);
    g.fillStyle = '#e9e8e3'; g.fillRect(0, 82, w, 46);
    g.fillStyle = '#cfcfca'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 6, 82);
  }, [rx, ry]);
  return new THREE.MeshToonMaterial({ map: t, gradientMap: GRAD });
}

/** 菱形裝飾（轉 45 度的小方塊） */
function diamond(parent, x, y, z) {
  const m = block(x, y, z, 1.1, 1.1, 0.25, C.trim, 0.02, parent);
  m.rotation.z = Math.PI / 4;
}

export function buildTower() {
  const G = new THREE.Group(); G.position.set(TOWER.x, 0, TOWER.z); scene.add(G);
  const { w: W, d: D } = TOWER, F = -D / 2;   // F = 正面的 lz
  const TILE = tileMat(W / 2, 8), TRIM = toon(C.trim);

  /* 一樓：退縮的玻璃門廳、柱子、石材基座 */
  block(0, 2.1, 1, W - 3, 4.2, D - 3, toon('#5d6168'), 0.03, G);
  block(0, 1.8, F + 1.56, 8, 3, 0.1, basic({ color: C.glass }), 0, G);
  block(-6, 1.8, F + 1.56, 2.6, 3, 0.1, basic({ color: '#7fa7b5' }), 0, G);
  [-W / 2 + 0.6, -3.4, 3.4, W / 2 - 0.6].forEach(lx => block(lx, 2.1, F + 0.6, 1.1, 4.2, 1.1, TILE, 0.03, G));
  block(0, 0.4, F + 1.2, W, 0.8, 0.5, toon('#8d8c86'), 0.02, G);
  /* 二樓：帶狀窗，上面一道灰色石材線板 */
  block(0, 5.9, 0, W, 3.4, D, windowRowMat(W / 3, 1), 0.04, G);
  block(0, 7.75, 0, W + 0.6, 0.3, D + 0.6, TRIM, 0.02, G);
  /* 中段：白色實牆，正面灰色石框、四扇窗、兩個菱形 */
  block(0, 13.3, 0, W, 11, D, TILE, 0.05, G);
  const fz = F - 0.05;
  [[-3.3, 0.4], [3.3, 0.4]].forEach(([lx]) => block(lx, 13.3, fz, 0.6, 8.6, 0.25, TRIM, 0.02, G));
  [8.7, 17.9].forEach(y => block(0, y, fz, 7.2, 0.6, 0.25, TRIM, 0.02, G));
  block(0, 13.3, fz, 0.15, 8, 0.15, toon(C.shadow), 0, G);
  const win = basic({ color: '#7f9aa6' });
  [[-1.6, 16], [1.6, 16], [-1.6, 10.8], [1.6, 10.8]].forEach(([lx, y]) => {
    block(lx, y, fz - 0.02, 2.2, 2.2, 0.12, toon(C.dark), 0, G);
    block(lx, y + 0.1, fz - 0.06, 1.9, 1.7, 0.06, win, 0, G);
  });
  diamond(G, -1.6, 13.4, fz - 0.1); diamond(G, 1.6, 13.4, fz - 0.1);
  block(0, 18.95, 0, W + 0.6, 0.3, D + 0.6, TRIM, 0.02, G);
  /* 頂部兩層：往內退。左右兩格是白框窗，中間兩根高柱一路伸到帽頂 */
  block(0, 22.3, 1.2, W, 6.4, D - 2.4, windowRowMat(W / 3, 2), 0.04, G);
  [-W / 2 + 0.6, W / 2 - 0.6].forEach(lx => block(lx, 22.3, F + 0.6, 1.2, 6.4, 1.2, TILE, 0.03, G));
  [-1, 1].forEach(sx => {
    const bx = sx * 6.1;   // 左右兩格的中心
    block(bx, 20.1, F + 0.8, 4.6, 0.5, 1, TILE, 0.02, G);
    block(bx, 22.6, F + 0.9, 4.6, 0.25, 0.6, TILE, 0, G);
    block(bx, 22.3, F + 0.9, 0.25, 4.8, 0.6, TILE, 0, G);
  });
  // 中央：疊兩層的線腳托住上面
  block(0, 19.4, F - 0.15, 8.6, 0.5, 0.9, TILE, 0.02, G);
  block(0, 19.85, F + 0.05, 7.8, 0.4, 0.7, TILE, 0.02, G);
  block(0, 21.6, F + 0.7, 7.2, 0.9, 1.3, TILE, 0.02, G);
  for (let lx = -2.2; lx <= 2.2; lx += 2.2) block(lx, 23.6, F + 1.2, 0.35, 3.4, 0.35, TILE, 0, G);
  [-3.6, 3.6].forEach(lx => block(lx, 24.1, F + 0.6, 1.3, 10, 1.3, TILE, 0.03, G));
  block(0, 25.65, 0, W, 0.7, D, TILE, 0.04, G);
  /* 帽頂：兩根高柱之間的凸起量體，下緣通風格柵，上緣挑出的蓋板 */
  block(0, 27.3, 0.4, 7.2, 2.6, D - 3.2, TILE, 0.04, G);
  block(0, 26.6, F + 1.12, 6.2, 0.7, 0.1, toon('#55585d'), 0, G);
  for (let lx = -2.8; lx <= 2.8; lx += 0.4) block(lx, 26.6, F + 1.08, 0.1, 0.6, 0.06, TILE, 0, G);
  block(0, 29.15, 0.4, 9, 0.6, D - 2, TILE, 0.04, G);
  // 從資訊大樓前庭看，扇窗、圓飾和窄窗都沿圓塔朝向中庭。
  const CX = -W / 2 - 0.6, CZ = F + 2.4, CR = 2.2, turn = .95;
  mk(new THREE.CylinderGeometry(CR, CR, 30.4, 32), TILE, CX, 15.2, CZ, { parent: G, out: 0.04 });
  mk(new THREE.CylinderGeometry(2.32, 2.32, .25, 32), TRIM, CX, 30.5, CZ, { parent: G });
  function curvedWindow(map, height, y, span) {
    const shell = new THREE.CylinderGeometry(CR+.045, CR+.045, height, 12, 1, true, Math.PI+turn-span/2, span);
    mk(shell, basic({map, alphaTest:.22}), CX, y, CZ, {parent:G});
  }
  const fan = canvasTex(128, 128, g => {
    for(const [radius,inner,col] of [[118,50,'#42515c'],[112,55,'#b3afa3'],[106,62,'#405966']]){
      g.beginPath();
      g.arc(64,124,radius,-2.12,-1.02);
      g.arc(64,124,inner,-1.02,-2.12,true);
      g.closePath();
      g.fillStyle=col;
      g.fill();
    }
  });
  curvedWindow(fan,3.4,26.3,1.86);
  const circle=mk(new THREE.TorusGeometry(.42,.105,6,18),TRIM,
    CX-(CR+.06)*Math.sin(turn),23.94,CZ-(CR+.06)*Math.cos(turn),{parent:G});
  circle.rotation.y=turn;
  const slit=canvasTex(64,256,g=>{
    g.fillStyle='#97948b';g.fillRect(0,0,64,256);
    g.fillStyle='#313a3f';g.fillRect(10,2,44,252);
    for(let i=0;i<6;i++){
      g.fillStyle='#516773';g.fillRect(14,4+i*42,36,33);
      g.fillStyle='#cbc8bc';g.fillRect(11,38+i*42,42,3);
    }
  });
  curvedWindow(slit,21.28,12.28,.49);
  /* 正面台階 */
  for (let i = 0; i < 3; i++) block(0, 0.1 * (i + 1), F - (STEPS.depth - i * 1.2) / 2, STEPS.w, 0.2 * (i + 1), STEPS.depth - i * 1.2, toon('#b9b7b0'), 0.01, G);
  // 由四維道看，階梯右側的深色基座上另有一片淺石色長牌。
  const sx=-8.5, sz=F-5.5;
  block(sx,.32,sz,4.43,.64,.44,toon('#595853'),.018,G);
  block(sx,.615,sz,4.46,.06,.47,toon('#77756f'),.009,G);
  block(sx,1.145,sz,4.29,1.015,.329,toon('#c8c8c0'),.016,G);
  const inscription=canvasTex(880,224,(g,w,h)=>{
    g.fillStyle='#deded9';g.fillRect(0,0,w,h);
    // 用少量色塊表現街景左側的藍白球面，牌面上的小字取自中心英文名稱。
    g.save();g.translate(112,112);
    g.beginPath();g.arc(0,0,85,0,Math.PI*2);g.clip();
    g.fillStyle='#f2f5f4';g.fillRect(-87,-87,174,174);
    g.rotate(-.33);
    for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
      const a=(i*5+j*3+60)%7;
      const x=i*21*Math.cos(j*.13)+2*Math.sin(j*2);
      const y=j*20.5+5*Math.cos(i*.54);
      if((j===-1||j===0)&&i>-2&&i<4)continue;
      g.fillStyle=['#528dbe','#3575b1','#89bdd4','#3c75a3'][a%4];
      g.fillRect(x-9,y-9,18,18)
    }
    g.restore();
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#2a3034';
    g.font='600 75px "Noto Sans TC","PingFang TC",sans-serif';
    [...'電子計算機中心'].forEach((c,i)=>g.fillText(c,533+(i-3)*90,90));
    g.fillStyle='#57616a';g.font='bold 29px Georgia,serif';
    g.fillText('National Chengchi University Computer Center',533,159,618)
  });
  const sign=plane(4.244,.973,basic({map:inscription}),sx,1.145,sz-.178,0,Math.PI);
  G.add(sign);
}
