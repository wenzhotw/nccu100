import {basic, canvasTex} from '../../../../render/kit.js';

// 每列四格，依序放電腦螢幕、鍵盤與上蓋、攤開的書頁。全館共用一張圖集。
const oat = '#d9c8a9', slate = '#50596a', ink = '#273349', green = '#29756b';
const themes = ['#38769c', '#bd644d', '#55846a', '#816490'];
function drawAtlas(g) {
  function rect(c, x, y, w, h) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function circle(c, x, y, r) {
    g.fillStyle = c;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  function triangle(c, x, y, w, h) {
    g.fillStyle = c;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + w / 2, y - h); g.lineTo(x + w, y); g.fill();
  }
  function textLines(x, y, w, count, c) {
    for (let i = 0; i < count; i++) rect(c, x, y + i * 6, w - (i * 11 + y) % 21, 2.2);
  }
  function graph(x, y, c) {
    for (let i = 0; i < 4; i++) rect('#d6dcd8', x, y - 10 * i, 75, 1);
    [18, 23, 13, 31, 26, 37].forEach((h, i) => rect(i === 3 ? '#edbb55' : c, x + 4 + i * 12, y - h, 8, h));
  }
  for (let i = 0; i < 4; i++) {
    g.save(); g.translate(i * 256, 0);
    const color = themes[i];
    rect(i === 0 ? ink : '#d7e5e9', 0, 0, 256, 144);
    rect(i === 0 ? '#182238' : color, 0, 0, 256, 16);
    ['#f5806e', '#f9d46b', '#6ec697'].forEach((c, k) => circle(c, 11 + k * 10, 8, 3));
    rect('#cfe1df', 76, 6, 99, 4);
    if (i === 0) {
      rect('#354358', 0, 16, 50, 128);
      textLines(8, 24, 36, 10, '#829caf');
      for (let k = 0; k < 12; k++) {
        const x = 60 + [0, 10, 20, 10][k % 4];
        rect(['#cd98f4', '#59bac2', '#e4ae7b'][k % 3], x, 24 + 8 * k, 27, 4);
        rect('#b6daed', x + 32, 24 + 8 * k, 20 + k * 19 % 76, 4);
      }
      rect('#7cd092', 60, 128, 48, 3);
    } else if (i === 1) {
      rect('#fff9ec', 10, 23, 236, 113);
      graph(21, 90, color); textLines(21, 102, 86, 4, slate);
      circle('#67afa1', 175, 77, 37); circle('#fff9ec', 175, 77, 20);
      rect('#fff9ec', 175, 36, 40, 41); rect('#edb653', 179, 41, 33, 32);
      rect(green, 136, 120, 76, 4);
    } else if (i === 2) {
      rect('#fdfcf4', 46, 19, 164, 125);
      rect(ink, 59, 32, 73, 7); rect('#ffe976', 82, 67, 77, 5);
      textLines(59, 44, 138, 6, slate); textLines(59, 87, 138, 8, slate);
      rect(green, 32, 39, 5, 35);
    } else {
      // 休息看影片的學生，畫面是原創山景與靜音播放列。
      rect('#9ddaf3',0,0,256,144);
      circle('#ffdd79',192,34,20);
      triangle('#6897a8',-35,124,202,102);
      triangle('#759654',76,125,189,81);
      triangle('#397c72',-55,133,235,67);
      rect('#21354a',0,117,256,27);
      rect('#eff3e7',12,122,232,3);rect('#ff8268',12,122,137,3);
      circle('#ff977a',149,123,4);
      for(const x of [13,19])rect('#fff6e4',x,130,3,9);
      rect('#d9ebe7',30,132,49,4);
      g.save();g.translate(128,62);circle('#203344a0',0,0,23);
      g.rotate(Math.PI/2);triangle('#faf4da',-11,7,22,19);g.restore();
    }

    g.translate(0, 148);
    const shell = i % 2 ? slate : oat;
    rect(shell, 0, 0, 256, 144);
    if (i < 2) {
      rect(i ? '#364051' : '#b3a795', 7, 6, 242, 87);
      for (let row = 0; row < 5; row++) {
        const y = 8 + row * 17;
        for (let k = 0; k < 15; k++) {
          if (row === 4 && k >= 5 && k <= 9) continue;
          rect(row === 0 && k === 0 ? '#df8c61' : '#242f41', 9 + k * 16, y, 14, 14);
          rect('#c6d0cc', 14 + k * 16, y + 6, 4, 2);
        }
      }
      rect(ink, 88, 76, 80, 14);
      rect(i ? '#738092' : '#ab9277', 79, 98, 98, 41);
      rect(shell, 81, 100, 94, 37);
    } else {
      // 上蓋的山景圓貼紙和小張書籤貼紙。
      g.save(); g.translate(i === 2 ? 51 : 205, 45); g.rotate(i === 2 ? -.18 : .18);
      circle('#fff9de', 0, 0, 26); circle('#80bdce', 0, 0, 22);
      circle('#ffd05b', 8, -9, 6);
      triangle(green, -17, 11, 26, 24); triangle('#96c468', -4, 11, 22, 15);
      triangle('#fff9de', -8, -5, 8, 8);
      g.restore();
      g.save(); g.translate(i === 2 ? 204 : 52, 112); g.rotate(-.17);
      rect('#fff8e4', -27, -11, 54, 22); rect('#db795e', -24, -8, 48, 16);
      for (let j = 0; j < 4; j++) rect('#ffe8ad', -17 + j * 10, -4, 6, 8);
      g.restore();
    }

    g.translate(0, 152);
    rect('#fff5d9', 0, 0, 256, 182);
    rect('#e1cdae', 124, 0, 8, 182); rect('#b69879', 127, 0, 2, 182);
    for (const x of [13, 143]) {
      rect(color, x, 12, 18, 4); rect('#cebba2', x + 22, 13, 76, 2);
      rect(ink, x, 24, 79, 6); rect('#ffe16e', x + 11, 55, 47 + i * 7, 5);
      textLines(x, 38, 100, 6, '#706858');
      textLines(x, 137, 99, 4, '#706858'); rect(color, x + 42, 167, 9, 3);
    }
    if (i % 2) graph(20, 123, color);
    else textLines(13, 80, 99, 8, '#706858');
    textLines(143, 80, 101, 8, '#706858');
    g.save(); g.translate(223, 99); g.rotate(.11);
    rect(i % 2 ? '#b6dfca' : '#ffdb75', -22, -18, 44, 40);
    rect('#ed9d7c', -11, -21, 22, 6); textLines(-16, -9, 33, 4, slate);
    g.restore();
    g.restore();
  }
}

let atlas;
function surface(s, corners, tile, y, height, start=0, end=1) {
  atlas ??= basic({map:canvasTex(1024, 512, drawAtlas)});
  const x = tile * 256 + 2;
  s.face(atlas, corners, [(x + start * 252) / 1024, 1 - (y + height - 2) / 512,
    (x + end * 252) / 1024, 1 - (y + 2) / 512]);
}

// 所有面直接併入室內批次。桌椅已經有碰撞，不讓小物增加額外障礙。
function sides(b, top, bottom, color) {
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    b.quad(top[i], bottom[i], bottom[j], top[j], color);
  }
}

function laptop(b, s, at, seed, video) {
  const dark = (seed >>> 3) % 2;
  const shell = dark ? slate : oat;
  const base = h => [at(-.19, -.13, h), at(.19, -.13, h), at(.19, .108, h), at(-.19, .108, h)];
  const top = base(.019), bottom = base(.001);
  sides(b, top, bottom, shell);
  b.quad(...bottom.reverse(), ink);
  b.quad(...top, shell);
  surface(s, [at(-.179, -.12, .021), at(.179, -.12, .021), at(.179, .084, .021), at(-.179, .084, .021)], dark, 148, 144);

  // 上蓋略向後傾。正面朝讀者，背面貼紙朝過道。
  const lid = (u, h, offset) => at(u, .088 + (h - .013) * .145 + offset, h);
  const panel = (w, low, high, v) => [lid(-w, low, v), lid(w, low, v), lid(w, high, v), lid(-w, high, v)];
  const front = panel(.19, .013, .246, 0), back = panel(.19, .013, .246, .008);
  sides(b, front, back, shell);
  b.quad(...front, '#1c2639');
  surface(s, panel(.177, .032, .23, -.002), video?3:seed%3, 0, 144);
  surface(s, [back[1], back[0], back[3], back[2]], dark + 2, 148, 144);
}

function book(b, s, at, seed) {
  const cover = themes[seed % 4];
  const plane = h => [at(-.19,-.13,h), at(.19,-.13,h), at(.19,.13,h), at(-.19,.13,h)];
  const bottom = plane(.001), top = plane(.009);
  sides(b, top, bottom, cover);
  b.quad(...bottom.reverse(), cover);
  b.quad(...top, cover);

  // 中央訂口下凹，內頁在書背兩側拱起。
  const profile = [[-.183,.024],[-.047,.035],[0,.018],[.047,.035],[.183,.024]];
  const paper = '#efdbb3';
  const points = profile.map(([x,h]) => [at(x,-.124,h),at(x,.124,h),at(x,.124,.009),at(x,-.124,.009)]);
  b.quad(...points[0], paper);
  b.quad(...points[4].slice().reverse(), paper);
  for (let i = 0; i < 4; i++) {
    const a = points[i], c = points[i + 1];
    b.quad(a[0], a[3], c[3], c[0], paper);
    b.quad(c[1], c[2], a[2], a[1], paper);
    surface(s, [a[0], c[0], c[1], a[1]], seed % 4, 300, 182,
      profile[i][0] / .366 + .5, profile[i + 1][0] / .366 + .5);
  }
}

export function studyProp(b, surfaces, seat) {
  if (seat.task === 'pc') return;
  const {x,z,a,depth,deskY} = seat;
  const ca = Math.cos(a), sa = Math.sin(a);
  // 讀者面向正Ｚ軸，右手在負Ｘ側。膝上的書靠身體一側較低。
  const tilt = seat.kind === 'sofa' ? .4 : 0;
  const at = (u,v,h) => [x - u * ca + (depth + v) * sa, deskY + h + v * tilt, z + u * sa + (depth + v) * ca];
  if (seat.task === 'laptop' && !tilt) laptop(b, surfaces, at, seat.seed >>> 0,seat.thought?.kind==='film');
  else book(b, surfaces, at, seat.seed >>> 0);
}
