/** 綜院北側的院名牆右轉入側道，兩段坡道分別通往北棟和綜圖，南棟旁出操場。 */
import { passage, hallHeight } from './passage.js';
import { approach, approachHeight } from './approach.js';
import { finish, tile, title } from './finish.js';
import { box, barrier, HALF, PINK } from './kit.js';
import { skylights } from './skylights.js';
import { arcade } from './arcade.js';
import { boxC } from '../../../core/collision.js';
import { defineBuilding } from '../../registry.js';
import { cameraWall } from '../../building-kit.js';
import { Batch, wall } from '../../batch.js';
import { tree } from '../../vegetation.js';

const HEIGHT=4.54;
/** 南棟、連接棟、北棟的平面（x 往西、z 往北） */
const S = { x0: 109, x1: 125.5, z0: -119.5, z1: -96.5, h: 48 };
const LINK = { x0: 125, x1: 139, z0: -97, z1: -87.5, h: 30 };
const NORTH = [[141.2,-67.35],[141.2,-88],[128.5,-88],[127.2,-82.6],[126.5,-78],[126.5,-72],[126.5,-70.5],[126.5,-67.35]], NH = 46;
const C = { wall: '#e6c6c0', wallD: '#ccaaa5', line: '#9c7778', band: '#eed5ce', win: '#4e6171', winL: '#8ca5ad', frame: '#bd9b93', green: '#83b7c8', glass: '#6a92a9', stone: '#e4ddcf' };
const FL = 3;

/** 整面方窗：每層一條分割線，每格一扇窗，外框比牆深一階 */
function squareWindows(b, f, n, floors, { m0 = 1.2, m1 = 1.2, ww = 1.25, top = false, from = 0 } = {}) {
  const pitch = (f.len - m0 - m1) / n;
  for (let k = 0; k <= floors; k++) f.pane(0, f.len, from + k * FL + 2.94, from + k * FL + 3.02, 0.015, C.line);
  for (let k = 0; k < floors; k++) for (let i = 0; i < n; i++) { const u = m0 + pitch * (i + 0.5), y = from + k * FL + 0.95;
    f.pane(u - ww / 2 - 0.12, u + ww / 2 + 0.12, y - 0.12, y + 1.42, 0.02, C.frame); f.pane(u - ww / 2, u + ww / 2, y, y + 1.3, 0.035, C.win); f.pane(u - ww / 2, u + ww / 2, y + 0.92, y + 1.3, 0.05, C.winL); }
  if (top) for (let i = 0; i < n; i++) for (const e of [-0.42, 0.42]) { const u = m0 + pitch * (i + 0.5) + e, y = from + floors * FL + 0.95; f.pane(u - 0.27, u + 0.27, y, y + 0.7, 0.035, C.win); }
}
function build() {
  const b = new Batch();
  /* ---------- 南棟 ---------- */
  { const { x0, x1, z0, z1, h } = S, p = [[x1, z1], [x1, z0], [x0, z0], [x0, z1]];
    b.prism(p, 0, h, C.wall, { top: '#c4b2a6', out: 0.1 }); b.prism([[x1 - 3, z1 - 3], [x1 - 3, z0 + 6], [x0 + 5, z0 + 6], [x0 + 5, z1 - 3]], h, h + 3, C.wallD, { top: '#c4b2a6', out: 0.06 });
    const E = wall(b, [x0, z0], [x0, z1]), W = wall(b, [x1, z1], [x1, z0]), So = wall(b, [x1, z0], [x0, z0]), N = wall(b, [x0, z1], [x1, z1]);
    squareWindows(b, E, 10, 15, { top: true, m1: 2.6 }); squareWindows(b, W, 10, 15, { top: true }); squareWindows(b, So, 7, 15, { top: true });
    for(let k=2;k<16;k++)for(const u of [2.18,3.39,13.2]){
      const y=k*3+.68;
      N.pane(u-.39,u+.39,y,y+1.52,.026,C.frame);
      N.pane(u-.31,u+.31,y+.12,y+1.41,.043,C.win);
    }
    for (let k = 0; k < 16; k++) N.pane(0, N.len, k * FL + 2.94, k * FL + 3.02, 0.015, C.line);
    for (const f of [E, W, So, N]) { f.pane(0, f.len, h - 0.35, h, 0.02, C.band); f.box(0, f.len, 0, 0.7, 0, 0.12, '#b98f80', 0); }
    boxC(x0, x1, z0, z1); }
  /* ---------- 北棟：朝廣場那側是內凹的折面 ---------- */
  { b.prism(NORTH, 0, NH, C.wall, { top: '#c4b2a6', out: 0.1 }); b.prism([[138, -70], [138, -84], [131, -84], [131, -70]], NH, NH + 4.4, C.wallD, { top: '#c4b2a6', out: 0.06 });
    const P = NORTH; for (let i = 0; i < P.length; i++) {
      const q = P[i], r = P[(i + 1) % P.length], mid = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]; let f = wall(b, q, r); const c = [131, -75]; if ((mid[0] - c[0]) * f.n[0] + (mid[1] - c[1]) * f.n[1] < 0) f = wall(b, r, q);
      if (i >= 2 && i <= 5) { for (let k = 2; k < 15; k++) { const y = k * FL; f.pane(0.12, f.len - 0.12, y + 0.95, y + 2.35, 0.03, C.win); f.pane(0.12, f.len - 0.12, y + 1.95, y + 2.35, 0.045, C.winL); f.box(0, f.len, y + 2.62, y + 3.02, 0, 0.34, C.band, 0.02); for (let u = 1.5; u < f.len; u += 1.5) f.pane(u - 0.05, u + 0.05, y + 0.95, y + 2.35, 0.055, C.frame); } }
      else if (i === 7) {
        // 北棟端牆成對的長窄窗，兩側留下寬實牆。
        for (let k = 0; k < 15; k++) {
          const y = k * FL;
          f.pane(0, f.len, y + 2.94, y + 3.01, 0.015, C.line);
          for (const u of [1.51, 3, 4.49, 6.02, 9, 12]) f.pane(u - 0.02, u + 0.02, y, y + 2.94, 0.017, C.frame);
          for (const u of [2.25, 3.75, 11.5, 13.1]) {
            f.pane(u - 0.56, u + 0.56, y + 0.66, y + 2.48, 0.025, C.frame);
            f.pane(u - 0.465, u + 0.465, y + 0.745, y + 2.389, 0.039, C.win);
            f.pane(u - 0.465, u + 0.465, y + 1.954, y + 2.389, 0.05, C.winL);
          }
        }
      }
      else squareWindows(b, f, Math.max(2, Math.round(f.len / 2.3)), 13, { top: true });
      f.pane(0, f.len, NH - 0.35, NH, 0.04, C.band); }
    b.beam([128.5,NH-.52,-88.2],[126.3,NH-.52,-67.45],.84,1.28,C.wall,.05);
    barrier(126.5,141.2,-71.8,-67.35,NH);
    box(b,126.45,2.11,-69.91,.22,4.21,3.82,PINK,.013);
    tile(126.32,2.11,-69.91,-HALF,3.82,4.21);
  }
  /* ---------- 連接棟與弧形玻璃帷幕 ---------- */
  { const { x0, x1, z0, z1, h } = LINK;
    b.prism([[x1, z1], [x1, z0], [x0, z0], [x0, z1]], HEIGHT, h, C.wallD, { top: '#c4b2a6', out: 0.06 });
    squareWindows(b, wall(b, [x1, z1], [x1, z0]), 4, 7, { from: 6 });


    const cx = 124.6, cz = -92, R = 4.8, y0 = 4.56, y1 = 24.4, N = 14, A = i => Math.PI * (0.5 + 0.06) + Math.PI * 0.88 * i / N, at = (i, r) => [cx + Math.cos(A(i)) * r, cz + Math.sin(A(i)) * r];
    // 弧面上的深淺藍玻璃，窗框由平面組成。
    for (let i = 0; i < N; i++) {
      const p = at(i, R), q = at(i + 1, R), light = i >= N * 0.52;
      const f = wall(b, q, p);
      f.pane(0, f.len, y0, y1, 0, light ? (i % 2 ? C.green : '#a2ccdb') : (i % 2 ? C.glass : '#77a3b9'));
      wall(b, p, q).pane(0, f.len, y0, y1, 0, C.glass);
      for (let y = y0; y < y1; y += 1.82) {
        f.pane(0, f.len, y, y + 0.09, 0.025, light ? '#dcefe4' : '#50677a');
      }
      b.box([p[0], (y0 + y1) / 2, p[1]], [1, 0], 0.09, y1 - y0, 0.09, light ? '#dcefe4' : '#829aab', 0);
    }
    b.cap(Array.from({ length: N + 1 }, (_, i) => at(i, R)), y1, '#8a8f94');
    // 扇形遮陽板：一道弧形外框、一根根放射狀的板
    for (let i = 0; i <= N; i++) { const p = at(i, 4.4), q = at(i, 7.3); b.beam([p[0], y1 + 1.5, p[1]], [q[0], y1 + 1.9, q[1]], 0.22, 0.42, '#a87f72', 0.02); }
    for (let i = 0; i < N; i++) { const p = at(i, 7.3), q = at(i + 1, 7.3); b.beam([p[0], y1 + 2.05, p[1]], [q[0], y1 + 2.05, q[1]], 0.7, 0.8, '#94695d', 0.04); }
    for (const i of [2, 7, 12]) { const p = at(i, 4.6); b.box([p[0], y1 + 0.7, p[1]], [1, 0], 0.2, 1.6, 0.2, '#8a8f94', 0.01); }
    // 玻璃左邊（南棟那側）一小段牆的三扇窗
    const f = wall(b, [124.9, -98.4], [124.9, -96.6]); for (const y of [15, 18, 21]) f.pane(0.3, 1.4, y, y + 1.3, 0.03, C.win); }

  box(b,125.8,15.95,-85.5,4.2,22.7,2.7,C.wall,.047);
  title(123.66,-85.5);
  const footprint=o=>[[o.x0,o.z0],[o.x1,o.z0],[o.x1,o.z1],[o.x0,o.z1]];
  cameraWall(footprint(S),S.h); cameraWall(NORTH,NH); cameraWall(footprint(LINK),LINK.h,HEIGHT);
  approach(b);
  passage(b);
  skylights(b);
  arcade(b);
  b.build('綜合院館');
  finish();
  for(const [x,z] of [[130,-101],[134,-108],[131,-115],[142.6,-96.7],[128.5,-121.5],[108.95,-61.8],[109.14,-67.65]])tree(x,z,1.15);
}

export default defineBuilding({
  id:'zonghe',name:'綜合院館',build,
  interior:{
    id:'zonghe-library',name:'綜合院館圖書分館',avoidGoal:true,
    entrance:{x:118.17,z:-95.42,r:1.8,label:'進入綜圖'},
    returnTo:{x:118.17,z:-93.35,face:0,yaw:Math.PI,pitch:.29},
    spawn:{x:21.95,z:-.694,face:-Math.PI/2+Math.atan(.092),yaw:Math.PI/2+Math.atan(.092),pitch:.37},
    exit:{x:22.82,z:.18,r:1.18,label:'離開綜圖'},
    prepare:async()=> (await import('./library/interior.js')).prepareLibrary(),
  },
  heightAt:(x,z)=>approachHeight(x,z)??hallHeight(x,z),
  zones:[
    { priority:36,test:({x,z})=>{
      if(x>108.55&&x<119.25&&z< -78.5&&z> -87.2)return '綜院連儂牆';
      if(x>107&&x<115.4&&z< -90.8&&z> -96.5)return '綜合院館南棟';
      if(x>=115.4&&x<123.6&&z< -90.8&&z> -96.5)return '綜合院館圖書分館前';
      if(x>116&&x<126.6&&z< -68&&z> -76)return '綜合院館北棟';
      return null;
    }},
    { priority:38,test:({x,z})=>x>103.45&&x<123.6&&z< -73.2&&z> -96.5?'綜合院館穿堂':null },
    { priority:39,test:({x,z})=>x>=110&&x<127&&z<=-53.15&&z>=-68?'綜合院館前廣場':x>98&&x<110&&z> -95.9&&z< -76?'綜合院館前':null },
    { priority:40,test:({x,z})=>x>104.5&&x<143&&z< -65&&z> -121&&!(x<107&&z< -97)?'綜合院館':null },
    // 南側穿堂出口接田徑場的步道，進入田徑場（優先序 50）即讓出地名。
    { priority:51,test:({x,z})=>x>98&&x<107&&z<= -95.9&&z>= -100.5?'綜合院館前':null }
  ],
  map:[{draw(g,mx,my){
    const rect=o=>[[o.x0,o.z0],[o.x1,o.z0],[o.x1,o.z1],[o.x0,o.z1]];
    const path=points=>{g.beginPath();points.forEach(([x,z],i)=>g[i?'lineTo':'moveTo'](mx(x),my(z)));};
    g.save();
    for(const [pts,color] of [[NORTH,'#eccabc'],[rect(LINK),'#a6cbd2'],[rect(S),'#e9cdbd'],[[[110,-68],[123,-68],[123,-96.5],[105,-96.5],[105,-80]],'#dbcec1']]){
      path(pts);g.closePath();g.fillStyle=color;g.fill();g.strokeStyle='#765944';g.lineWidth=2;g.stroke();
    }
    path([[117,-54],[117,-62.7],[124.8,-62.7],[124.8,-70],[121,-70],[118.6,-73.4],[118.6,-80],[119.3,-84.6],[116.6,-87.7],[105.35,-89.69],[102,-95],[97.6,-101.8]]);
    g.lineJoin='round';g.lineWidth=9;g.strokeStyle='#fff2cf';g.stroke();
    g.lineWidth=3;g.strokeStyle='#25685d';g.setLineDash([5,4]);g.stroke();
    g.fillStyle='#41312d';g.font='700 20px "Noto Sans TC",sans-serif';g.textAlign='center';
    g.fillText('綜合院館',mx(130),my(-79)+7);g.restore();
  }}]
});
