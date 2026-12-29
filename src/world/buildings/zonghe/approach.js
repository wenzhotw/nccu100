/** 綜院北側前場。往院名牆走時 d = -z 逐漸增加，右手邊是無階坡道。 */
import * as THREE from 'three';
import { boxC } from '../../../core/collision.js';
import { cameraWall } from '../../building-kit.js';
import { tile, paving, signage } from './finish.js';

const PINK = '#e2bdb5', TRIM = '#f5ded0', STONE = '#ded5c8', EDGE = '#ffcf50';
const UP = [55, 59.6], RUN = 0.4, RISE = 0.12;
const ramp = d => 0.04 + 0.96 * Math.min(1, Math.max(0, (d - 54.5) / 6.7));

export function approachHeight(x, z) {
  const d = -z;
  if (x < 111 || x > 126.6 || d < 54 || d > 68) return null;
  if (d >= 61.2) return 1;
  if (x >= 123.8) return ramp(d);
  let steps = 0;
  for (const start of UP) {
    if (d >= start) steps += Math.min(4, 1 + Math.floor((d - start) / RUN + 1e-7));
  }
  return 0.04 + steps * RISE;
}

function screen(x0, x1, d0, d1, y) {
  cameraWall([[x0, -d0], [x1, -d0], [x1, -d1], [x0, -d1]], y).userData.cameraOccluder = true;
}

function plaza(b) {
  // 兩個前角切退，階緣的黃漆與深色止滑條各一條。
  function slab(left, right, d, end, cut, y) {
    b.prism([[left + cut, -d], [right - cut, -d], [right, -d - cut], [right, -end],
      [left, -end], [left, -d - cut]], 0, y, '#bbaea7', { top: STONE, out: 0 });
  }
  slab(111, 126.6, 54, 54.5, 0.34, 0.04);
  b.box([117.4, 0.02, -54.75], [1, 0], 12.8, 0.04, 0.5, STONE, 0);
  for (const [j, start] of UP.entries()) {
    for (let i = 0; i < 4; i++) {
      const d = start + i * RUN, y = 0.04 + (4 * j + i + 1) * RISE;
      slab(110.85, 123.15, d, d + RUN, 0.15, y);
      b.box([117, y - 0.022, -d - 0.028], [1, 0], 11.7, 0.053, 0.072, EDGE, 0);
      b.cap([[111.2, -d - 0.08], [122.8, -d - 0.08], [122.8, -d - 0.111], [111.2, -d - 0.111]], y + 0.004, '#8d8076');
    }
  }
  slab(110.75, 123.25, 56.6, 59.6, 0.31, 0.52);
  slab(110.75, 126.85, 61.2, 68, 0.3, 1);
  paving(111, 123, -59.6, -56.61, 0.524);
  paving(111, 126.6, -64.3, -61.21, 1.004);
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
  boxC(126.6, 127, -68, -54.5);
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
    for (const [a, d, h] of [[54.8, 56.65, 0.94], [56.65, 59.6, 1.18], [59.6, end, 1.62]]) {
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
  b.box([117, 1.18, -64.66], [1, 0], 5.94, 0.36, 0.66, PINK, 0.018);
  b.box([117, 1.36, -64.66], [1, 0], 5.97, 0.07, 0.7, TRIM, 0.012);
  for (let i = 0; i < 11; i++) shrub(114.37 + i * 0.525, 1.49, 64.66, i);
  leaf.dispose();
}

function closedFlight(b, x) {
  const front = 64.25, count = 18, run = (68 - front) / count;
  for (let i = 1; i <= count; i++) {
    const h = 3.5 * i / count, d = front + (i - 1) * run;
    b.box([x, 1 + h / 2, -d - run / 2], [1, 0], 2.68, h, run, '#cabeb6', 0);
    b.box([x, 0.99 + h, -d], [1, 0], 2.68, 0.032, 0.042, '#907e74', 0);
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
    const cone = x + s * 1.08;
    b.box([cone, 1.033, -64.02], [1, 0], 0.43, 0.066, 0.43, '#5c5353', 0.01);
    b.cyl(cone, -64.02, 1.065, 1.75, 0.185, 0.035, '#fa6b2f', 9, 0.009);
    b.cyl(cone, -64.02, 1.4, 1.52, 0.118, 0.091, '#fff4d9', 9, 0, { cap: false });
  }
  b.box([x, 1.64, -63.97], [1, 0], 2.27, 0.103, 0.022, '#ffd957', 0.006);
  for (let i = -5; i <= 5; i++) {
    const u = x + i * 0.2;
    b.quad([u - 0.077, 1.589, -63.954], [u, 1.589, -63.954], [u + 0.077, 1.69, -63.954], [u, 1.69, -63.954], '#534943');
  }
  boxC(x - 1.5, x + 1.5, -68, -63.8);
  screen(x - 1.5, x + 1.5, front, 66, 3.15);
  screen(x - 1.5, x + 1.5, 66, 68, 4.7);
}

function sideWall(b) {
  b.box([126.8, 2.2, -64.6], [1, 0], 0.4, 4.4, 6.8, PINK, 0.016);
  tile(126.593, 2.69, -64.6, -Math.PI / 2, 6.8, 3.38);
  tile(126.8, 2.69, -61.193, 0, 0.4, 3.38);
  b.box([126.78, 4.45, -64.6], [1, 0], 0.44, 0.1, 6.8, TRIM, 0.01);
  b.box([126.54, 1.1, -64.6], [1, 0], 0.12, 0.2, 6.8, '#ae8984', 0);
  b.box([126.55, 2.55, -65.55], [1, 0], 0.08, 0.55, 2.21, '#faf4e9', 0.015);
  // 轉角廣角鏡用低面數凸面和亮邊，無須多畫一次場景。
  const dome = new THREE.SphereGeometry(1, 14, 8);
  b.box([126.39, 3, -67.23], [1, 0], 0.44, 0.072, 0.072, '#706667', 0);
  for (const [x, r, col] of [[126.23, 0.47, '#e77a41'], [126.19, 0.412, '#aecfda']]) {
    const m = new THREE.Matrix4().makeRotationY(0.44).scale(new THREE.Vector3(0.074, r, r));
    b.geo(dome, m.setPosition(x, 3, -67.23), col, 0);
  }
  dome.dispose();
  screen(126.6, 127, 61.2, 68, 4.5);
}

export function approach(b) {
  plaza(b);
  beds(b);
  sideWall(b);
  b.box([117, 2.7, -66.5], [1, 0], 6, 3.4, 3, PINK, 0.02);
  tile(117, 2.7, -64.993, 0, 6, 3.4);
  b.box([117, 4.45, -66.47], [1, 0], 6, 0.1, 3.06, TRIM, 0.015);
  b.box([117, 2.84, -64.95], [1, 0], 5.58, 2.13, 0.1, '#514943', 0.02);
  boxC(114, 120, -68, -64.31);
  screen(114, 120, 64.9, 68, 4.5);
  for (const x of [112.5, 121.5]) closedFlight(b, x);
  signage();
}
