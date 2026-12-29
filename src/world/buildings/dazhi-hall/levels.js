/**
 * 大智樓東側的雙層通道。
 * 校內側八階上平台，中間一跑上二樓，平台北端接回集英樓前的平路。
 * 長梯後半和機車道在同一平面位置，依腳底高度區分上下層。
 */
import { boxC, colliders } from '../../../core/collision.js';
import { basic, canvasTex, hText, plane } from '../../../render/kit.js';
import { cameraWall } from '../../building-kit.js';
import { Batch } from '../../batch.js';

const X0 = 128.6, X1 = 130.8, BRIDGE = 141, SPLIT = 133.4, MIN_Y = 2.45;
const RAMP = 123, RAMP_Z = -5.9, RAMP_HALF = 1.1;
const LANDING = 1.2, DECK = 3.6;
const SHORT = { z: -14.1, half: 1.15, start: 133.6, end: X1, low: 0, high: LANDING, n: 8 };
const LONG = { z: -10, half: 1.16, start: X1, end: 134.46, low: LANDING, high: DECK, n: 14 };
const SOUTH = SHORT.z - SHORT.half, NORTH = RAMP_Z + RAMP_HALF;
const stone = '#b9b5a8', light = '#d8d3c5', trim = '#eee9d9', dark = '#777e7e';
const amber = '#ffce5c', silver = '#bfc9ce', steel = '#576774', blue = '#35657a';
const rise = (s, i) => s.low + (s.high - s.low) * i / s.n;
const tread = (s, x) => rise(s, Math.min(s.n, Math.floor((x - s.start) / (s.end - s.start) * s.n) + 1));
const ramp = x => 0.035 + (LANDING - 0.035) * (x - RAMP) / (X0 - RAMP);

/** 未提供腳底高度時，跨道段預設採地面，讓路徑搜尋與地圖仍可下穿。 */
export function levelHeightAt(x, z, y = 0) {
  if (x < RAMP || x > BRIDGE || z < SOUTH || z > NORTH) return null;
  if (x < X0) return z >= RAMP_Z - RAMP_HALF ? ramp(x) : null;
  if (x <= X1) return LANDING;
  if (x <= SHORT.start && z <= SHORT.z + SHORT.half) return tread(SHORT, x);
  if (Math.abs(z - LONG.z) > LONG.half || (x >= SPLIT && y < MIN_Y)) return null;
  return x >= LONG.end ? DECK : tread(LONG, x);
}

const piece = (a, c, lo, hi, color) => ({ x: (a + c) / 2, z: (lo + hi) / 2, w: c - a, d: hi - lo, color });
export const levelMap = [
  piece(X0, X1, SOUTH, NORTH, '#9fb6b0'),
  piece(RAMP, X0, RAMP_Z - RAMP_HALF, NORTH, '#b4b8ac'),
  piece(X1, SHORT.start, SOUTH, SHORT.z + SHORT.half, '#c9c5b7'),
  piece(X1, BRIDGE, LONG.z - LONG.half, LONG.z + LONG.half, '#c9c5b7'),
];

const marker = basic({ map: canvasTex(512, 120, (g, w, h) => {
  g.fillStyle = '#315b71'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffc952'; g.fillRect(0, 0, 108, h);
  g.fillStyle = '#294050'; g.font = '900 65px Arial,sans-serif'; g.fillText('2F', 13, 84);
  g.fillStyle = '#fff9e8'; g.font = '900 70px "Noto Serif TC","Songti TC",serif'; g.fillText('大 智 樓', 161, 87);
}) });
const passage = basic({ transparent: true, map: hText('中庭通道', '#fff9e7', '700 80px "Noto Sans TC",sans-serif', 450, 112, 55) });

export function buildLevels() {
  const b = new Batch();
  const box = (x, y, z, w, h, d, color, out = 0) => b.box([x, y, z], [1, 0], w, h, d, color, out);
  const mask = (a, c, lo, hi, top, bottom) => {
    boxC(a, c, lo, hi, top);
    if (bottom !== undefined) colliders[colliders.length - 1].bottom = bottom;
  };
  // 扶手、立柱與擋腳板依同一條線定位，樓梯兩側不讓角色斜切踏面。
  function rail(x0, z0, y0, x1, z1, y1) {
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.06);
    for (let i = 0; i <= n; i++) {
      const f = i / n, y = y0 + (y1 - y0) * f;
      b.cyl(x0 + (x1 - x0) * f, z0 + (z1 - z0) * f, y - 0.04, y + 0.97, 0.037, 0.037, steel, 7, 0.003);
    }
    for (const [h, w, t, color] of [[0.08, 0.12, 0.16, light], [0.46, 0.046, 0.05, silver], [0.96, 0.084, 0.083, silver]]) {
      b.beam([x0, y0 + h, z0], [x1, y1 + h, z1], w, t, color, 0.004);
    }
    mask(Math.min(x0, x1) - 0.058, Math.max(x0, x1) + 0.058, Math.min(z0, z1) - 0.058, Math.max(z0, z1) + 0.058);
  }

  // 青石磚平台與北端斜坡。坡道底板略高於原地坪，避免交錯閃爍。
  const mx = (X0 + X1) / 2, mz = (SOUTH + NORTH) / 2;
  box(mx, 0.57, mz, X1 - X0, 1.14, NORTH - SOUTH, stone, 0.035);
  box(mx, 1.165, mz, X1 - X0, 0.07, NORTH - SOUTH, '#86a7ad');
  for (let i = 1; i < 4; i++) box(X0 + i * (X1 - X0) / 4, 1.202, mz, 0.021, 0.006, NORTH - SOUTH, '#c5d4d4');
  for (let z = SOUTH + 0.6; z < NORTH; z += 0.6) box(mx, 1.203, z, X1 - X0, 0.005, 0.022, '#c5d4d4');
  const rz = RAMP_Z - RAMP_HALF;
  b.beam([RAMP, ramp(RAMP) - 0.61, RAMP_Z], [X0, LANDING - 0.61, RAMP_Z], 2 * RAMP_HALF, 1.22, '#c3bfb3', 0);
  for (let x = RAMP + 0.26; x < X0; x += 0.27) box(x, ramp(x) + 0.004, RAMP_Z, 0.032, 0.009, 2 * RAMP_HALF - 0.14, '#9e9f97');
  for (const z of [rz, NORTH]) rail(RAMP, z, ramp(RAMP), X0, z, LANDING);
  rail(X0, NORTH, LANDING, X1, NORTH, LANDING);
  // 南緣與林蔭道緩坡齊平，中央留空。
  rail(X0, SOUTH, LANDING, X0, rz, LANDING);
  rail(X1, SHORT.z + SHORT.half, LANDING, X1, LONG.z - LONG.half, LANDING);
  rail(X1, LONG.z + LONG.half, LANDING, X1, NORTH, LANDING);

  // 低處朝東上八級，平台轉北後再向西上十四級，通往二樓平台。
  for (const s of [SHORT, LONG]) {
    const dx = (s.end - s.start) / s.n;
    for (let i = 0; i < s.n; i++) {
      const x = s.start + dx * (i + 0.5), h = rise(s, i + 1), d = s === SHORT ? h : 0.4;
      box(x, h - d / 2, s.z, Math.abs(dx), d, 2 * s.half - 0.06, i % 2 ? light : '#cdc7b9', 0.008);
      box(x - dx * 0.4, h + 0.005, s.z, 0.045, 0.011, 2 * s.half - 0.12, i === 0 || i === s.n - 1 ? amber : trim);
    }
  }
  for (const sign of [-1, 1]) {
    const z = SHORT.z + SHORT.half * sign;
    rail(SHORT.start, z, 0.12, X1, z, LANDING + 0.06);
  }

  // 梯下只封住東頭，最後一段架空，向大智樓側留出淨空。
  const L = LONG, width = L.half * 2;
  box((X1 + SPLIT) / 2, 0.61, L.z, SPLIT - X1, 1.22, width - 0.09, stone, 0.032);
  b.beam([X1, LANDING - 1.19, L.z], [SPLIT, LANDING - 1.19 + (SPLIT - X1) * (DECK - LANDING) / (L.end - X1), L.z], width - 0.09, 1.95, stone, 0);
  mask(SPLIT - 0.24, SPLIT, L.z - L.half, L.z + L.half, 2.1);
  b.beam([X1, LANDING - 0.24, L.z], [L.end, DECK - 0.24, L.z], width, 0.32, '#989687', 0.019);
  const mid = (BRIDGE + L.end) / 2;
  box(mid, DECK - 0.2, L.z, BRIDGE - L.end, 0.4, width, light, 0.026);
  for (const sign of [-1, 1]) {
    const z = L.z + L.half * sign;
    for (const [y, w, h, c] of [[0.38, 0.18, 1.28, stone], [1.01, 0.23, 0.1, trim], [-0.21, 0.21, 0.11, dark], [1.105, 0.078, 0.074, '#986549']]) {
      b.beam([X1, LANDING + y, z], [L.end, DECK + y, z], w, h, c, 0.007);
      box(mid, DECK + y, z, BRIDGE - L.end, h, w, c, 0.007);
    }
    mask(X1, SPLIT, z - 0.09, z + 0.09);
    mask(SPLIT, BRIDGE, z - 0.09, z + 0.09, undefined, MIN_Y);
  }
  // 只讓架空梁板的高度遮住鏡頭，低處行走時保留通道正前方視野。
  cameraWall([[L.end, L.z - L.half], [BRIDGE, L.z - L.half], [BRIDGE, L.z + L.half], [L.end, L.z + L.half]], DECK + 0.1, DECK - 0.4);
  // 鏡頭沿梯體收進。只封住梁板和兩側女兒牆，橋下仍可平視穿過。
  const occlude=(a,c,z0,z1,lo,hi)=>{
    const volume=cameraWall([[a,z0],[c,z0],[c,z1],[a,z1]],hi,lo);
    volume.userData.cameraOccluder=true;
  };
  for(const [a,c,n] of [[X1,SPLIT,5],[SPLIT,L.end,3],[L.end,BRIDGE,1]]){
    const top=x=>Math.min(DECK,LANDING+(x-X1)*(DECK-LANDING)/(L.end-X1));
    for(let i=0;i<n;i++){
      const from=a+(c-a)*i/n,to=a+(c-a)*(i+1)/n;
      if(a<L.end)occlude(from,to,L.z-L.half,L.z+L.half,a<SPLIT?0:top(from)-.41,top(to)+.04);
      for(const z of [L.z-L.half,L.z+L.half])occlude(from,to,z-.09,z+.09,top(from)-.27,top(to)+1.1);
    }
  }
  occlude(X0,X1,SOUTH,NORTH,0,LANDING);
  box(135.9, 3.975, L.z + L.half + 0.112, 2.04, 0.59, 0.078, blue, 0.007);
  plane(1.83, 0.46, passage, 135.9, 3.975, L.z + L.half + 0.164);
  for (const dz of [-0.69, 0.69]) box(mid, 3.17, L.z + dz, 4.32, 0.065, 0.16, '#fff2ce', 0.005);

  // 與大智樓東牆齊平的玻璃門。門後仍是原樓體，沒有切換室內。
  // 門把與上方樓名比牆面突出。把二樓站立邊界收在門把前，樓下仍然能沿牆走。
  mask(140.61,141,-11.16,-8.84,undefined,MIN_Y);
  occlude(140.63,141,-11.16,-8.84,3.61,6.69);
  occlude(139.86,141,-11.3,-8.7,6.685,6.89);
  box(140.94, 4.86, L.z, 0.14, 2.52, 2.02, steel, 0.012);
  for (const side of [-1, 1]) {
    box(140.85, 4.87, L.z + side * 0.48, 0.043, 2.26, 0.84, '#7396a5');
    box(140.81, 5.7, L.z + side * 0.48, 0.053, 0.46, 0.84, '#a8c6ce');
    box(140.78, 4.7, L.z + side * 0.14, 0.067, 0.41, 0.042, trim);
  }
  box(140.81, 4.58, L.z, 0.05, 0.075, 1.9, trim);
  box(140.85, 6.4, L.z, 0.27, 0.57, 2.24, blue, 0.021);
  plane(2.14, 0.49, marker, 140.7, 6.4, L.z, 0, -Math.PI / 2);
  box(140.46, 6.78, L.z, 1.17, 0.18, 2.58, trim, 0.016);
  b.build('大智樓東側雙層階梯');
}
