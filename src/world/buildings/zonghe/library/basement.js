import { sofa, plant } from './furniture.js';

/** 北棟地下室。依館方圖面配置兩翼，縮減書架列數，留出閱覽桌與走道。 */
const quarter = Math.PI / 2;
const outside = [
  [-22.05, -9.6], [-7.15, -9.6], [-7.15, -10.35], [22.3, -10.35],
  [22.3, 9.5], [15.8, 9.5], [15.8, 10.8], [7.45, 10.8], [7.45, -.45],
  [-7.1, -.45], [-7.1, 10.25], [-17.05, 10.25], [-17.05, 7.25],
  [-19.4, 7.25], [-19.4, 10.25], [-22.05, 10.25],
];
const stairs = [[-20.53, -4.28, 1]];
const metal = '#718695', dark = '#38495a', pale = '#e5e5da', wood = '#c59969';
function block(b, x, y, z, w, h, d, color, edge = .012) {
  b.box([x, y, z], [1, 0], w, h, d, color, Math.min(edge, w * .09, h * .09, d * .09));
}

function stairwell(b, x, z, dir) {
  const at = distance => z + dir * distance;
  const span = .37;
  for (let i = 0; i < 8; i++) {
    const depth = (i + .5) * span;
    // 回折的兩段梯，第一段從主走道起步。
    for (const side of [1, -1]) {
      const top = side === 1 ? (i + 1) * .2 : (16 - i) * .2;
      block(b, x + .66 * side, top - .124, at(depth), 1.27, .248, span, '#adb3b2', .009);
    }
  }
  block(b, x, 1.48, at(3.58), 2.6, .24, 1.24, '#c6c6b9');
  b.beam([x, .9, at(0)], [x, 2.5, at(2.96)], .074, .075, metal, .006);
  for (const i of [0, 4, 8]) block(b, x, i * .2 + .45, at(i * span), .055, .9, .055, metal, 0);
}

function windowSeats(b) {
  block(b, -12.55, .725, -9.04, 8.9, .09, .56, wood);
  for (let i = 0; i < 7; i++) block(b, -16.93 + 1.46 * i, .34, -9.04, .07, .68, .506, '#9c7750', 0);
  for (let i = 0; i < 6; i++) {
    const x = -16.2 + 1.46 * i;
    b.seats.push({x,z:-8.47,a:Math.PI,seatY:.45,deskY:.77,depth:.44,kind:'window'});
    block(b, x, .405, -8.457, .43, .09, .346, dark);
    block(b, x, .592, -8.275, .43, .32, .053, dark);
    for (const dx of [-.17, .17]) block(b, x + dx, .182, -8.47, .045, .364, .276, metal, 0);
  }
}

/** 手搖密集櫃，兩排操作面相對。以平面環繪製手輪，減少重複小零件的面數。 */
function archives(r) {
  const { b } = r;
  for (const side of [1, -1]) {
    // 扣掉兩側手輪與把手，通道淨寬約一點八四公尺。
    const front = 4.84 - side * 1.08;
    const z = front - side * 1.24;
    for (const offset of [-1.06, 0, 1.06]) block(b, -13.2, .016, z + offset, 7.1, .03, .07, metal, 0);
    for (let i = 0; i < 10; i++) {
      const x = -16.41 + .53 * i + (i >= 5 ? 1.65 : 0);
      const stripe = side > 0 || i < 5 ? '#d49e38' : '#be6549';
      r.shelf(x, z, 2.48, quarter, 'archive', 2.12);
      block(b, x, 1.84, front + side * .018, .39, .11, .02, stripe, 0);
      block(b, x, 1.63, front + side * .018, .29, .17, .02, '#fbf5dc', 0);
      block(b, x, 1.63, front + side * .032, .19, .027, .008, dark, 0);
      const rim = (i, radius) => [x + radius * Math.cos(i * Math.PI / 4), 1.07 + side * radius * Math.sin(i * Math.PI / 4), front + side * .069];
      for (let k = 0; k < 8; k++) b.quad(rim(k, .162), rim(k + 1, .162), rim(k + 1, .124), rim(k, .124), dark);
      block(b, x, 1.07, front + side * .06, .31, .04, .05, metal, 0);
      block(b, x, 1.07, front + side * .046, .074, .074, .092, dark, 0);
      block(b, x + .14, 1.07, front + side * .108, .052, .052, .102, dark, 0);
    }
  }
  r.sign('密集書庫', -14.37, 2.63, 4.84, quarter, 1.57);
}

function service(r) {
  const { b } = r;
  // 電梯與影印機位於西翼。
  r.wall([-19.4, 7.25], [-19.4, 5.25]);
  r.wall([-17.05, 7.25], [-17.05, 5.25]);
  block(b, -18.225, 1.61, 5.29, 2.35, 3.22, .22, '#d8d6ca', .015);
  block(b, -18.225, 1.12, 5.14, 1.72, 2.24, .15, dark);
  for (const x of [-18.62, -17.83]) block(b, x, 1.08, 5.04, .78, 2.16, .08, '#b8c5c8', .003);
  block(b, -17.28, 1.19, 5.14, .11, .31, .09, dark);
  block(b, -17.28, 1.2, 5.086, .05, .05, .02, '#f2c84b', 0);
  r.sign('電梯', -18.225, 2.58, 4.82, 0, 1.18);
  // 影印機收進樓梯旁的凹室，讓出電梯前的轉彎空間。
  block(b, -19.57, .435, 2.23, .8, .87, 1.12, pale, .018);
  block(b, -19.57, .91, 2.23, .83, .085, 1.13, dark);
  block(b, -19.62, 1, 2.16, .62, .115, .86, pale);
  block(b, -19.57, 1.1, 2.06, .54, .1, .56, pale);
  block(b, -19.15, .93, 2.5, .22, .15, .42, dark);
  block(b, -19.13, 1.01, 2.5, .13, .02, .3, '#75afbe', 0);
  for (const y of [.21, .44, .67]) block(b, -19.162, y, 2.23, .026, .033, .48, metal, 0);

  // 東翼德法俄文合訂本旁的後勤區與洗手間，僅做隔間及門面。
  const wallLine = (...points) => points.slice(1).forEach((p, i) => r.wall(points[i], p));
  wallLine([7.45, -.45], [7.45, -1.05], [9.1, -1.05], [9.1, -3.22], [15.8, -3.22], [15.8, 3.15], [13.6, 3.15], [13.6, -1.05], [9.1, -1.05]);
  wallLine([7.45, 5.65], [10.79, 5.65], [10.79, 6.62], [12.38, 6.62], [12.38, 10.8]);
  wallLine([12.38, 6.62], [14.13, 6.62], [14.13, 5.74], [15.8, 5.74], [15.8, 9.5]);
  wallLine([14.13, 6.62], [14.13, 10.8]);
  wallLine([14.13, 8.25], [15.8, 8.25]);
  for (const [x, z, color] of [[11.58, 6.62, '#d58b92'], [13.25, 6.62, '#719ec1'], [14.94, 5.74, '#759886']]) {
    block(b, x, 1.07, z - .13, 1.06, 2.14, .105, dark);
    block(b, x, 1.04, z - .2, .96, 2.08, .07, '#cfac82');
    block(b, x, 1.51, z - .249, .32, .32, .03, color);
    block(b, x + .32, .98, z - .255, .21, .05, .09, dark, 0);
  }
  r.sign('洗手間', 15.2, 2.62, 5.15, 0, 1.48);
  for (const x of [8.21, 9.53]) sofa(b, x, 4.96, Math.PI);
  plant(b, 10.5, 0, 4.93, .89);
  r.label('閱覽區', 9.09, 1.88, 5.531, Math.PI, 1.82, .398);
}

export function basement(r) {
  r.floor(outside);
  r.shell(outside, [0]);
  r.ceiling(outside, [[[-6.55,-10.10],[-4.75,-10.10],[-4.75,-5.76],[-6.55,-5.76]], ...stairs.map(([x, z, d]) => [[x - 1.3, z], [x + 1.3, z], [x + 1.3, z + d * 4.2], [x - 1.3, z + d * 4.2]])]);
  r.b.addObstacle(-5.65,-7.93,2.99,4.34);
  for (const [x, z, d] of stairs) stairwell(r.b, x, z, d);
  r.wall([-19.02, -4.53], [-19.02, 1.2]);
  r.wall([-19.02, 3.36], [-19.02, 5.25]);
  r.wall([-22.05, .35], [-19.02, .35]);
  r.wall([-22.05, 4.2], [-19.02, 4.2]);
  r.wall([-7.15, -9.6], [-7.15, -5.63]);
  r.wall([-4.15, -10.35], [-4.15, -5.63]);
  r.sign('回一樓', -5.65, 2.58, -5.3, 0, 1.47, '往地下一樓');
  windowSeats(r.b);
  service(r);
  archives(r);

  const stacks = (xs, z0, z1, kind = 'books') => {
    for (const x of xs) r.shelf(x, (z0 + z1) / 2, z1 - z0, quarter, kind);
  };
  // 主走道橫貫兩翼。開架中心距至少兩公尺。
  stacks([-21.45, -19.22], -9.2, -6.74);
  stacks([-16.26, -14.08, -11.9, -9.72], -6.9, -5.71);
  stacks([-16.53, -14.42, -12.31, -10.2, -8.09], -3.32, -.12, 'journals');
  r.sign('合訂期刊', -12.6, 2.58, -4.24, 0, 1.96);

  // 中文書庫沿主走道與東側回折，閱覽桌嵌在書架空隙。
  for (const x of [-.6, 6, 12.6, 19.2]) r.shelf(x, -9.73, 4.86, 0, 'books', 2.25);
  stacks([-2.43, -.26, 5.34, 7.48, 9.62, 15.24], -7.985, -5.71);
  stacks([-1.2, .95, 3.1, 5.25], -3.3, -1.93);
  for (let i = 0; i < 8; i++) r.shelf(20.13, -7.6 + i * 2.15, 3.85);
  for (const [x, z] of [[2.54, -7.02], [12.43, -7.02], [-5.2, -2.03]]) r.table(x, z, quarter);
  r.sign('中文書庫', 8.02, 2.63, -4.84, quarter, 2.1);
  r.sign('中文書庫', 16.66, 2.63, .01, 0, 1.96);

  stacks([8.43, 11.84], -.56, 1.37, 'journals');
  for (const [x, z] of [[-7.69, -6.18], [16.34, 8.94], [-7.64, 2.27]]) r.column(x, z);
}
