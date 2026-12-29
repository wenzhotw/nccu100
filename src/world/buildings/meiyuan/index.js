/**
 * 玫苑。依政大宿舍簡介第十頁及校園走拍三分二十五秒、四分五十秒的立面。
 * 正面朝集英樓，機車停車場在右手邊（世界座標正 x）。保留一樓門廊的淨空。
 */
import { boxC } from '../../../core/collision.js';
import { Batch } from '../../batch.js';
import { cameraWall, nameSign } from '../../building-kit.js';
import { defineBuilding } from '../../registry.js';
import { asPrefab } from '../../prefabs/index.js';
import { mk, SPH, toon } from '../../../render/kit.js';

const X0 = 105.8, X1 = 121.6, BACK = 10.46, WALL = 5.56, FRONT = 3.54;
const LEVEL = 3.04, ROOF = LEVEL * 4;
const tile = '#f0e0d6', rose = '#cfa598', edge = '#ad8378', cream = '#e9dfc5';
const stone = '#c2b5aa', metal = '#59636a', frame = '#bbb8ad', glass = '#57707d';
const box = (b, x, y, z, w, h, d, color, out = 0) => b.box([x, y, z], [1, 0], w, h, d, color, out);

function bands(b, x0, x1, z0, z1, start = 0) {
  const x = (x0 + x1) / 2, z = (z0 + z1) / 2;
  box(b, x, (ROOF + start) / 2, z, x1 - x0, ROOF - start, z1 - z0, tile, .032);
  for (let y = start + LEVEL; y <= ROOF + .001; y += LEVEL) {
    box(b, x, y - .18, z, x1 - x0 + .035, .76, z1 - z0 + .035, rose);
    box(b, x, y - 1.25, z, x1 - x0 + .04, .135, z1 - z0 + .04, rose);
  }
}

// 窗框、鐵窗和冷氣都併入樓身，轉九十度即可接到機車場側牆。
function windowBay(b, x, y, z, side, ac) {
  const piece = (u, v, p, w, h, d, color, out = 0) => b.box(
    [x + (side ? p : u), y + v, z + (side ? u : -p)], side ? [0, 1] : [1, 0], w, h, d, color, out);
  piece(0, 0, .043, 1.42, 1.56, .07, metal, .012);
  piece(0, 0, .085, 1.3, 1.41, .03, glass);
  piece(0, .48, .11, 1.32, .055, .035, frame);
  piece(0, -.81, .095, 1.57, .12, .27, stone, .01);
  for (let i = -3; i <= 3; i++) piece(i * .2, 0, .176, i ? .022 : .048, 1.5, .035, frame);
  for (const v of [-.42, .12]) piece(0, v, .18, 1.38, .028, .04, frame);
  if (ac) {
    piece(-1.35, .42, .23, .87, .57, .45, '#d0cfc4', .017);
    piece(-1.38, .43, .464, .63, .39, .026, metal);
    for (let i = -1; i <= 1; i++) piece(-1.38, .43 + .1 * i, .49, .62, .021, .026, frame);
    for (const u of [-1.61, -1.1]) piece(u, .095, .21, .052, .078, .52, metal);
  }
}

// 正面兩片錯層、往外側降低的女兒牆。
function parapet(b, a, d, ha, hd) {
  const f = FRONT + .04, z = WALL, l = ROOF - .04;
  b.quad([a,l,f],[a,ha,f],[d,hd,f],[d,l,f],tile);
  b.quad([a,l,z],[d,l,z],[d,hd,z],[a,ha,z],rose);
  b.quad([a,ha,f],[a,ha,z],[d,hd,z],[d,hd,f],cream);
  b.quad([a,l,f],[a,l,z],[a,ha,z],[a,ha,f],rose);
  b.quad([d,l,z],[d,l,f],[d,hd,f],[d,hd,z],rose);
  b.beam([a,ha,f],[d,hd,f],.19,.18,edge,.013);
}

function balconies(b) {
  bands(b,109.26,110.53,FRONT,WALL+.04);
  bands(b,116.97,117.32,FRONT,WALL+.04);
  box(b,113.24,ROOF-.05,4.56,8.05,.36,2.1,rose,.018);
  parapet(b,109.26,113.18,12.64,13.34);
  parapet(b,113.18,117.32,14.04,13.37);
  for (let i = 1; i <= 3; i++) {
    const y = LEVEL * i;
    box(b,113.64,y,4.57,6.38,.22,2.08,stone,.015);
    box(b,111.98,y+.47,3.75,2.94,.94,.23,tile,.015);
    box(b,111.98,y+.96,3.74,2.98,.1,.31,stone,.009);
    box(b,111.96,y+2.73,3.74,2.96,.54,.25,rose,.015);
    windowBay(b,111.79,y+1.52,WALL,false,false);
    box(b,115.22,y+1.19,5.5,2.7,2.38,.15,'#71675e');
    box(b,115.22,y+1.11,5.39,1.55,2.21,.09,metal);
    box(b,109.9,y+1.5,3.51,1.04,1.29,.075,'#eee6da',.008);
  }
  nameSign('玫',109.9,10.64,3.454,'-z',{w:1.38,h:1.22,color:'#424656'});
  nameSign('苑',109.9,7.6,3.454,'-z',{w:1.38,h:1.22,color:'#424656'});
  // 方孔前後打通，從側面可以看見花格厚度和樓層之間的陰影。
  const gx = 113.49, gz = 3.556, gy = 3.16, pitch = .677;
  for (let k = 0; k <= 5; k++) box(b,gx+k*pitch,gy+7*pitch,gz,.168,14*pitch+.17,.34,cream,.009);
  for (let k = 0; k <= 14; k++) box(b,gx+2.5*pitch,gy+k*pitch,gz,5*pitch+.17,.17,.337,cream,.008);
}

function entry(b) {
  box(b,113.27,2.94,4.36,8.36,.42,2.71,'#e1dbcf',.026);
  box(b,113.19,.029,3.94,7.89,.035,3.27,'#cec2ad');
  box(b,112.62,1.4,3.77,.36,2.8,.43,rose,.024);
  boxC(112.44,112.8,3.555,3.985);
  box(b,114.03,1.28,5.47,2.39,2.56,.17,metal,.019);
  for (const x of [113.52,114.54]) {
    box(b,x,1.16,5.363,.98,2.25,.061,glass);
    box(b,x,2.377,5.354,.96,.13,.057,frame);
    box(b,x,1.06,5.317,.96,.065,.068,frame);
    box(b,x+(x < 114 ? .41 : -.41),1.15,5.272,.035,.45,.06,cream);
  }
  box(b,114.03,2.45,5.335,.67,.162,.04,'#89c6ac');
  box(b,111.41,1.36,5.45,1.68,1.86,.18,glass,.016);
  for (let k = 0; k <= 6; k++) box(b,110.6+k*.27,1.36,5.336,.03,1.85,.04,frame);
  for (const x of [110.35,113.53,116.15]) box(b,x,2.70,4.04,.33,.052,.23,'#fff4d8');
  boxC(109.26,110.53,FRONT,WALL);
  boxC(116.97,117.32,FRONT,WALL);
  boxC(112.82,115.23,5.27,WALL);
  boxC(110.56,112.29,5.315,WALL);
  cameraWall([[109.12,3.005],[117.45,3.005],[117.45,5.715],[109.12,5.715]],3.15,2.73);
}

// 入口左側弧形穿孔矮牆、右側花台。沿著人行道保留朝門廊的通路。
function garden(b) {
  const z = 3.91;
  box(b,119.4,.235,z,3.91,.47,.27,tile,.02);
  for (const x of [117.59,121.21]) box(b,x,.94,z,.29,1.78,.27,tile,.018);
  for (let i=0;i<14;i++) {
    const p = i-6.5, h = 1.56-.0053*p*p;
    box(b,119.4+p*.24,(h+1.84)/2,z,.241,1.84-h,.27,tile);
    box(b,119.4+p*.24,(h+.43)/2,z,.027,h-.43,.052,metal);
  }
  box(b,119.4,.97,z,3.48,.042,.056,metal);
  box(b,119.4,1.85,z,4,.09,.32,rose,.009);
  // 矮牆後面直到樓身是整排灌木，避免角色擠進枝葉裡把鏡頭推到臉上。
  boxC(117.42,121.38,3.755,WALL);
  box(b,107.45,.41,4.08,3.94,.82,.94,tile,.024);
  box(b,107.45,.84,4.08,4.02,.12,1.04,edge,.01);
  boxC(105.44,109.46,3.56,4.6);
  for (const x of [106.11,106.91,107.82,108.64,118.25,119.09,119.93,120.77]) {
    asPrefab(()=>{
      const shrub=mk(SPH,toon(x%1<.6?'#63964e':'#548745'),x,x > 117 ? .78 : 1.08,x>117?4.39:4.12,{out:.022});
      shrub.scale.set(.54,x > 117 ? .61 : .43,.45);
    });
  }
}

function build() {
  const b = new Batch();
  bands(b,X0,X1,WALL,BACK);
  box(b,113.7,ROOF+.14,8.01,15.91,.31,5.02,'#d4c8ba',.024);
  box(b,113.7,ROOF+.33,8.01,15.62,.09,4.77,'#bdbdb4');
  for (const x of [108.08,119.54]) {
    box(b,x,12.76,8.24,2.36,1.1,2.45,tile,.024);
    box(b,x,13.35,8.24,2.57,.16,2.64,rose,.012);
  }
  for (let i=0;i<4;i++) {
    const y = i*LEVEL+1.58;
    windowBay(b,108.35,y,WALL,false,i>0);
    windowBay(b,118.36,y,WALL,false,false);
    windowBay(b,120.46,y,WALL,false,false);
    windowBay(b,X1,y,7.71,true,i>0);
    windowBay(b,X1,y,9.61,true,false);
  }
  boxC(X0,X1,WALL-.18,BACK);
  boxC(X1,X1+.22,6.92,10.41);
  cameraWall([[X0,WALL],[X1,WALL],[X1,BACK],[X0,BACK]],ROOF);
  balconies(b);
  entry(b);
  garden(b);
  b.build('玫苑職務宿舍');
}

export default defineBuilding({
  id: 'meiyuan', name: '玫苑', build,
  zones: [{ priority: 18, test: p => p.x > X0-.8 && p.x < X1+1 && p.z > 1.75 && p.z < BACK ? '玫苑' : null }],
  map: [{ x: (X0+X1)/2, z: (FRONT+BACK)/2, w: X1-X0, d: BACK-FRONT, color: tile, label: '玫苑' }],
});
