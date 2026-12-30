/** 綜院北側前場。往院名牆走時 d = -z 逐漸增加，右手邊是無階坡道。 */
import * as THREE from 'three';
import {courtWall as boxC} from '../../../../walk/zh-frame.js';
import { cameraWall } from '../../building-kit.js';
import { tile, paving, signage } from './finish.js';

const PINK = '#e5c8c1', TRIM = '#f5e7db', STONE = '#dedad2', EDGE = '#f7f3e6';
const UP=[55,60], RUN=.4;
const ramp = d => 0.04 + 0.96 * Math.min(1, Math.max(0, (d - 54.5) / 6.7));

export function approachHeight(x, z) {
  const d = -z;
  if (x < 111 || x > 126.6 || d < 54 || d > 68) return null;
  if (d >= 61.2) return 1;
  if (x >= 123.8) return ramp(d);
  let height=.04;
  for (const [j,start] of UP.entries()){
    const count=j?3:4;
    if(d>=start)height+=.48*Math.min(count,1+Math.floor((d-start)/RUN+1e-7))/count;
  }
  return height;
}

function screen(x0, x1, d0, d1, y) {
  cameraWall([[x0, -d0], [x1, -d0], [x1, -d1], [x0, -d1]], y).userData.cameraOccluder = true;
}

function plaza(b) {
  // 兩個前角切退，階緣採淺灰磁磚和深色止滑線。
  function slab(left, right, d, end, cut, y) {
    b.prism([[left + cut, -d], [right - cut, -d], [right, -d - cut], [right, -end],
      [left, -end], [left, -d - cut]], 0, y, '#bbaea7', { top: STONE, out: 0 });
  }
  slab(111, 126.6, 54, 54.5, 0.34, 0.04);
  b.box([117.4, 0.02, -54.75], [1, 0], 12.8, 0.04, 0.5, STONE, 0);
  for (const [j, start] of UP.entries()) {
    const count=j?3:4;
    for(let i=0;i<count;i++){
      const d=start+i*RUN,y=.04+j*.48+(i+1)*.48/count;
      slab(110.85,123.15,d,d+RUN,.36,y);
      tile(117,y-.24/count,-d+.001,0,11.53,.48/count);
      b.box([117, y - 0.022, -d - 0.028], [1, 0], 11.7, 0.053, 0.072, EDGE, 0);
      b.cap([[111.2, -d - 0.08], [122.8, -d - 0.08], [122.8, -d - 0.111], [111.2, -d - 0.111]], y + 0.004, '#8d8076');
    }
  }
  slab(110.75, 123.25, 56.6, 60, 0.31, 0.52);
  slab(110.75, 126.85, 61.2, 68, 0.3, 1);
  paving(111, 123, -60, -56.61, 0.524);
  paving(111, 126.6, -64.3, -61.21, 1.004);
  paving(114,120,-65,-64.3,1.004);
  paving(123, 126.6, -68, -64.3, 1.004);

  // 坡道與寬階在上平台匯合，東西兩側由連續的花台和矮牆收邊。
  b.beam([125.2, -0.46, -54.5], [125.2, 0.5, -61.2], 2.8, 1, '#d1c5b5', 0);
  for (let i = 1; i < 29; i++) {
    const d = 54.5 + i * 6.7 / 29;
    b.box([125.2, ramp(d), -d], [1, 0], 2.46, 0.014, 0.029, '#aea193', 0);
  }
  b.beam([126.8, -0.18, -54.5], [126.8, 0.78, -61.2], 0.4, 1.6, PINK, 0.015);
  b.beam([126.8, 0.64, -54.5], [126.8, 1.6, -61.2], 0.4, 0.07, TRIM, 0.01);
  b.beam([126.68, 0.91, -54.5], [126.68, 1.87, -61.2], 0.063, 0.065, '#766866', 0.01);
  for (let i = 0; i <= 4; i++) {
    const d = 54.57 + i * 1.63;
    b.box([126.68, ramp(d) + 0.76, -d], [1, 0], 0.048, 0.31, 0.048, '#766866', 0);
  }
  boxC(126.6, 127, -61.2, -54.5);
}

function beds(b) {
  const leaf = new THREE.IcosahedronGeometry(1, 0);
  const greens = ['#719856', '#638452', '#9bb958', '#7da654', '#558564'];
  function shrub(x, y, d, i) {
    const mat = new THREE.Matrix4().makeScale(0.39, 0.21 + (i % 3) * 0.055, 0.39);
    b.geo(leaf, mat.setPosition(x, y, -d), greens[i % greens.length], 0);
  }
  for (const [x, width, side] of [[110.5, 1, 1], [123.4, 0.8, -1]]) {
    const end = side === 1 ? 68 : 61.2;
    boxC(x - width / 2, x + width / 2, -end, -54.8);
    for (const [a, d, h] of [[54.8, 56.65, 0.94], [56.65, 60, 1.18], [60, end, 1.62]]) {
      const l = d - a, z = -(a + d) / 2;
      b.box([x, h / 2, z], [1, 0], width, h, l, PINK, 0.012);
      b.box([x, h, z], [1, 0], width + 0.04, 0.08, l, TRIM, 0.009);
      b.box([x, h + 0.04, z], [1, 0], width - 0.18, 0.025, l - 0.14, '#71614e', 0);
      tile(x + side * (width / 2 + 0.006), h / 2, z, side * Math.PI / 2, l, h);
      if (a === 54.8) tile(x, h / 2, -a + 0.006, 0, width, h);
      const n = Math.ceil(l / 0.54);
      for (let i = 0; i < n; i++) shrub(x + 0.065 * Math.cos(3 * i), h + 0.16, a + (i + 0.5) * l / n, i);
    }
  }
  // 小口磚外緣嵌圓壁燈，植栽縮在階梯兩旁，不遮住院牌和中央入口。
  for(const x of [110.5,123.4]){
    for(const d of [57.7,60.3]){
      const u=x<117?x+.522:x-.423;
      const mat=new THREE.Matrix4().makeScale(.048,.115,.115);
      b.geo(leaf,mat.setPosition(u,d>60?1.229:.876,-d),'#514844',0)
    }
  }
  leaf.dispose();
}

function sideFlight(b, x) {
  const front = 64.25, count = 11, run = (68 - front) / count;
  for (let i = 1; i <= count; i++) {
    const h = 3.5 * i / count, d = front + (i - 1) * run;
    b.box([x, 1 + h / 2, -d - run / 2], [1, 0], 2.68, h, run, i%2?'#c7c3bd':'#cfcbc4',0);
    tile(x,1+h-1.75/count,-d+.005,0,2.666,3.5/count);
    b.box([x, 0.99 + h, -d], [1, 0], 2.68,.044,.042,'#f3ece1',0);
  }
  for (const s of [-1, 1]) {
    const a = x + s * 1.42;
    // 斜牆的底邊沿著平台，頂邊跟著梯段。
    for (const dir of [-1, 1]) {
      const u = a + dir * 0.08, z0 = dir > 0 ? -front : -68, z1 = dir > 0 ? -68 : -front;
      b.quad([u, 1, z0], [u, 1, z1], [u, dir > 0 ? 5.2 : 1.7, z1], [u, dir > 0 ? 1.7 : 5.2, z0], PINK);
    }
    b.box([a, 1.35, -front], [1, 0], 0.16, 0.7, 0.04, PINK, 0.01);
    b.beam([a, 1.73, -front], [a, 5.23, -68], 0.19, 0.1, TRIM, 0.013);
    b.beam([a, 1.82, -front], [a, 5.32, -68], 0.082, 0.08, '#75605a', 0.01);
    for(const t of [.12,.5,.88]){
      b.box([a,1.77+3.5*t,-front-(68-front)*t],[1,0],.048,.161,.048,'#817778',0)
    }
  }
  // 僅復原樓梯外觀，二樓未開放，保留原穿堂動線。
  boxC(x - 1.5, x + 1.5, -68, -63.8);
  screen(x - 1.5, x + 1.5, front, 66, 3.15);
  screen(x - 1.5, x + 1.5, 66, 68, 4.7);
}

export function approach(b) {
  plaza(b);
  beds(b);

  b.box([117, 2.7, -66.5], [1, 0], 6, 3.4, 3, PINK, 0.02);
  tile(117, 2.7, -64.993, 0, 6, 3.4);
  b.box([117, 4.45, -66.47], [1, 0], 6, 0.1, 3.06, TRIM, 0.015);
  b.box([117, 2.692, -64.95], [1, 0], 4.52, 2.214, 0.1, '#514943', 0.02);
  boxC(114, 120, -68, -64.31);
  screen(114, 120, 64.9, 68, 4.5);
  for (const x of [112.5, 121.5]) sideFlight(b, x);
  for(const s of [-1,1]){
    tile(117+s*3.011,2.7,-66.5,s*Math.PI/2,3,3.4);
    // 由正面看到入口前的兩道斜向石紋收邊。
    b.beam([117+s*.1,1.015,-61.254],[117+s*3.96,1.015,-64.21],.192,.019,'#968f8a',0)
  }
  // 側道沿導盲磚轉向北棟。
  b.box([124.77,1.007,-64.65],[1,0],.32,.008,6.6,'#a3a39e',0);
  for(const u of [-.1,-.033,.033,.1])b.box([124.77+u,1.016,-64.65],[1,0],.035,.014,6.6,'#ccc8b5',0);
  signage();
}
