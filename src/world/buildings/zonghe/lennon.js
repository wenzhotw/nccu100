/** 綜院穿堂。主牆、柱面、坡道與旗幟共用三張透明圖集，空白處保留原建築的磁磚。
 * 海報與留言為重畫的校園場景素材，沒有翻印照片或使用當事人肖像。
 */
import { canvasTex, basic, plane } from '../../../render/kit.js';
import { sequence } from '../../exterior-materials.js';

const ink = '#20222a', paper = '#f5f1e6', yellow = '#f9cd37', red = '#cc3839', green = '#158059';
const sans = '"Noto Sans TC","PingFang TC",sans-serif';
const marker = '"Kaiti TC","BiauKai","Noto Serif TC","Songti TC",serif';
const notes = ['#f4db7d', '#f3edd2', '#ebad9a', '#e2ddb8', '#f3c99d', '#f1bdbb', '#c8d7ba', '#b7cdd1', '#f4e9b0', '#e6d1b7'];
const replies = ['加油', '平安', '聽你說', '記住', '共勉', '盼自由', '要勇敢', '珍重', '不忘', '撐你', '一起走', '願平安'];

// 左上角與實際圖集尺寸，後兩欄是排版時的畫布寬高。各面間留白，避免遠處取樣滲色。
const pages = [
  [0, 4, 4, 544, 504, 544, 504],
  [1, 4, 4, 832, 504, 832, 504],
  [2, 4, 4, 1016, 292, 890, 506],
  [0, 556, 4, 224, 504, 224, 504],
  [0, 788, 4, 224, 504, 224, 504],
  [2, 4, 304, 1016, 204, 835, 334],
  [1, 844, 4, 172, 224, 172, 224],
  [1, 844, 236, 172, 272, 224, 504],
];

function draw(g, kind, W, H) {
  const rand = sequence(62331 + kind * 941);
  const pick = a => a[Math.floor(rand() * a.length)];
  const tilt = k => (rand() * 2 - 1) * k;
  const rect = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  function poly(c, ...pts) {
    g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.closePath(); g.fill();
  }
  function disc(c, x, y, r) {
    g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  function word(t, x, y, size, width, c = ink, font = sans) {
    g.font = '900 ' + size + 'px ' + font;
    g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(t, x, y + size * 0.035, width);
  }
  function turn(x, y, angle, drawContent) {
    g.save(); g.translate(x, y); g.rotate(angle); drawContent(); g.restore();
  }
  // 便條和傳單有大小、角度、折角與膠帶的差異。紙邊用平色線勾出。
  function sheet(x, y, w, h, c, angle, content) {
    turn(x + w / 2, y + h / 2, angle, () => {
      g.translate(-w / 2, -h / 2);
      const k = rand() < 0.32 ? Math.min(w, h) * 0.14 : 0;
      const path = [0, 0, w, 0, w, h - k, w - k, h, 0, h];
      poly(c, ...path);
      g.lineWidth = 0.9; g.strokeStyle = '#48413e69'; g.stroke();
      if (k) poly('#ad9e888c', w, h - k, w - k, h, w - k, h - k);
      content();
      if (w > 36 && rand() < 0.75) {
        const tw = Math.min(w * 0.29, 36);
        turn(w * (0.5 + tilt(0.27)), 0.3, tilt(0.1), () => rect('#f3e8c58c', -tw / 2, -2, tw, 5));
      }
    });
  }
  function memos(x, y, cols, rows, pitch = 26, density = 0.9) {
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
      if (rand() > density) continue;
      const w = pitch * (1.01 + tilt(0.17)), h = w * (0.97 + tilt(0.22));
      const px = x + i * pitch + tilt(4), py = y + r * pitch + tilt(5);
      sheet(px, py, w, h, pick(notes), tilt(0.16), () => {
        const c = pick(['#494144', '#7c5043', '#3d5362', '#8a5a58', '#595357']);
        if (rand() < 0.42) word(pick(replies), w / 2, h * 0.46, w * 0.34, w * 0.84, c, marker);
        else {
          g.strokeStyle = c; g.lineWidth = 0.86;
          for (let j = 0; j < 3; j++) {
            g.beginPath();
            const end = w * (0.78 + tilt(0.16));
            for (let a = 3; a < end; a += 1.4) g.lineTo(a, h * (0.24 + 0.19 * j) + tilt(1.75));
            g.stroke();
          }
        }
        if (rand() < 0.55) rect(c, 0.45 * w, 0.8 * h, w * 0.33, 1.1);
      });
    }
  }
  function umbrella(x, y, r, c, angle = 0) {
    turn(x, y, angle, () => {
      g.strokeStyle = c; g.lineWidth = r * 0.065;
      g.beginPath(); g.moveTo(0, -0.68 * r); g.lineTo(0, 0.58 * r);
      g.quadraticCurveTo(-0.09 * r, 0.8 * r, -0.27 * r, 0.57 * r); g.stroke();
      g.beginPath(); g.moveTo(-r, 0);
      g.bezierCurveTo(-0.8 * r, -0.82 * r, 0.8 * r, -0.82 * r, r, 0);
      for (let i = 0; i < 4; i++) g.quadraticCurveTo((0.75 - i / 2) * r, -r * 0.2, (0.5 - i / 2) * r, 0);
      g.fillStyle = c; g.fill();
    });
  }
  function flyer(x, y, w, h, mode, a = tilt(0.055)) {
    const dark = [0, 2, 5, 7].includes(mode);
    sheet(x, y, w, h, dark ? ink : mode === 3 ? yellow : paper, a, () => {
      const cx = w / 2, fit = w * 0.88;
      switch (mode) {
        case 0:
          umbrella(cx, h * 0.36, Math.min(w * 0.4, h * 0.34), yellow, -0.25);
          word('撐香港', cx, h * 0.79, h * 0.21, fit, paper); break;
        case 1:
          word('404', cx, h * 0.34, h * 0.52, fit, red, 'Arial,sans-serif');
          rect(ink, 4, h * 0.62, w - 8, h * 0.27);
          word('自由未找到', cx, h * 0.75, h * 0.15, fit, paper); break;
        case 2:
          word('光復', cx, h * 0.26, h * 0.4, fit, paper, marker);
          word('香港', cx, h * 0.7, h * 0.41, fit, yellow, marker); break;
        case 3:
          word('自由', cx, h * 0.35, h * 0.53, fit, ink, marker);
          rect(ink, 4, h * 0.65, w - 8, 2);
          word('FREEDOM', cx, h * 0.8, h * 0.18, fit); break;
        case 4:
          word('校園言論', cx, h * 0.19, h * 0.23, fit);
          rect(red, 5, h * 0.34, w - 10, h * 0.26);
          word('由誰決定？', cx, h * 0.47, h * 0.16, fit, paper);
          for (let k = 0; k < 4; k++) rect('#676370', 6, h * (0.68 + k * 0.064), (w - 12) * (0.86 + tilt(0.13)), h * 0.025);
          break;
        case 5:
          word('六四', cx, h * 0.26, h * 0.39, fit, paper);
          poly(red, cx, h * 0.46, cx + w * 0.066, h * 0.62, cx, h * 0.73, cx - w * 0.054, h * 0.62);
          rect(paper, w * 0.45, h * 0.73, w * 0.1, h * 0.2);
          break;
        case 6:
          word('不要', cx, h * 0.28, h * 0.34, fit, ink, marker);
          word('沉默', cx, h * 0.69, h * 0.37, fit, red, marker); break;
        case 7:
          word('我在政大', cx, h * 0.28, h * 0.35, fit, paper);
          word('撐香港', cx, h * 0.7, h * 0.36, fit, yellow); break;
      }
    });
  }


  // 影印剪報、剪影版畫、社團小海報共用版面元件，保留各張紙的尺寸與留白。
  function printout(x, y, w, h, headline, type, a = tilt(0.1)) {
    const bg = ['#f3f0e6', '#242835', '#e2e9df', '#f0ce52', '#dedbd2', '#f8f6ef'][type];
    sheet(x, y, w, h, bg, a, () => {
      g.save(); g.scale(w / 100, h / 132);
      const lines = (n, u, v, width, gap = 3.9) => {
        for (let i = 0; i < n; i++) {
          const end = i === n - 1 ? width * 0.62 : width - 2 * rand();
          for (let t = 0; t < end; t += 3) rect('#595a54', u + t, v + i * gap, 1.5 + rand(), 1 + rand());
        }
      };
      if (type === 0 || type === 4) {
        rect(ink, 5, 5, 90, 2);
        word(headline, 50, 19, 19, 90, ink, marker);
        rect(ink, 5, 31, 90, 1);
        const left = type === 0 ? 5 : 36;
        rect('#b2b3aa', left, 36, 59, 43);
        for (let i = 0; i < 7; i++) {
          const yy = 41 + rand() * 16;
          rect('#61666b', left + 2 + 8 * i, yy, 7, 78 - yy);
          for (let k = 0; k < 3; k++) rect('#d6d8cb', left + 4 + 8 * i, yy + 2 + k * 5, 3, 2);
        }
        for (let i = 0; i < 8; i++) {
          const u = left + 5 + i * 7, v = 66 + tilt(5);
          disc(ink, u, v, 3.3); rect(ink, u - 3.4, v + 2, 7.1, 77 - v);
        }
        lines(11, type === 0 ? 69 : 5, 36, 25);
        for (let k = 0; k < 3; k++) lines(10, 5 + k * 31, 85, 26);
      } else if (type === 1) {
        // 夜空中的飛鳥剪影。
        disc('#e8bc5d', 61, 38, 26);
        poly(paper, 7, 28, 41, 40, 70, 15, 57, 43, 90, 38, 69, 56, 35, 68);
        poly('#a6b7c5', 7, 28, 57, 43, 35, 68);
        word(headline, 50, 91, 21, 89, paper, marker);
        rect('#dbbd8c', 16, 109, 68, 1.5);
        word('影像放映會', 50, 119, 10, 75, paper);
      } else if (type === 2) {
        // 山稜與河谷。
        disc('#df774f', 30, 31, 18);
        poly('#84ac98', 0, 55, 23, 34, 45, 47, 70, 16, 100, 48, 100, 78, 0, 78);
        poly('#356253', 0, 57, 14, 50, 38, 40, 64, 62, 86, 44, 100, 40, 100, 81, 0, 81);
        poly('#d6e1c2', 41, 81, 60, 70, 42, 64, 53, 60, 49, 64, 72, 70, 63, 81);
        word(headline, 50, 100, 20, 91, '#22443a');
        word('走讀・文山', 50, 120, 11, 82, '#304645');
      } else if (type === 3) {
        // 擴音器與聲浪。
        turn(50, 48, -0.26, () => {
          rect(ink, -33, -9, 23, 20); rect(ink, -29, 8, 10, 22);
          poly(ink, -14, -9, 19, -28, 19, 27, -14, 11);
          for (let k = -1; k <= 1; k++) turn(23, 0, k * 0.61, () => rect(ink, 5, -1.8, 12, 4));
        });
        word(headline, 50, 94, 21, 88);
        word('開放麥克風', 50, 117, 12, 84);
      } else {
        rect('#9c302d', 5, 6, 5, 36);
        word(headline, 54, 24, 18, 79, ink, marker);
        lines(8, 8, 49, 83); lines(9, 8, 86, 81);
      }
      g.restore();
      // 小段牛皮膠帶斜壓紙角。
      if (rand() > 0.55) turn(w - 5, 5, 0.76, () => rect('#d5c195af', -11, -3, 22, 6));
    });
  }

  if (kind === 0) {
    memos(4, 37, 20, 13, 26.6, 0.34);
    // 三頁直式長信由右向左。每欄獨立排字，微調字距、行氣與筆勢。
    const letter = [
      ['致經過這面牆的你', '你也在趕往教室的路上嗎', '那天雨下得很大', '我把傘靠在牆角', '本來只想躲一會兒雨', '卻讀完了整整一面牆'],
      ['有些字寫在發票的背面', '有些字已經淡得看不清楚', '我和你也許從未見過面', '對自由也有不同的想像', '我想在下課鐘響之前', '把你的話好好聽完'],
      ['後來有人遞給我一支筆', '我才發現留下幾句話', '原來也需要一點勇氣', '如果你願意說說你的故事', '這張紙的旁邊還有空位', '一位路過的同學'],
    ];
    letter.forEach((cols, page) => {
      const y = 14 + tilt(6), h = 316 + tilt(10);
      sheet(W - 183 - page * 174, y, 171, h, ['#f7f4ec', '#f2eee3', '#faf7ee'][page], tilt(0.014), () => {
        cols.forEach((line, i) => {
          const x = 150 - i * 26, lead = i === 5 && page === 2 ? 120 : 22 + tilt(6);
          const title = i === 0 && page === 0;
          [...line].forEach((ch, j) => turn(x + tilt(1), lead + j * (title ? 27 : 23.2) + tilt(1.1), tilt(0.06), () => {
            g.font = (title ? '700 23px ' : '500 19px ') + marker;
            g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillStyle = title ? '#8e3335' : pick(['#303237', '#2c3042', '#483f3e']);
            g.fillText(ch, 0, 0, 23);
          }));
        });
        if (page === 2) {
          g.strokeStyle = '#b24d40'; g.lineWidth = 1.4; g.strokeRect(12, 262, 18, 18);
          word('記', 21, 271, 14, 15, '#b24d40', marker);
        }
      });
    });
    memos(4, 337, 21, 6, 25, 0.63);
    printout(11, 350, 101, 118, '校園週訊', 0);
    flyer(124, 330, 75, 93, 6, 0.06);
    printout(186, 368, 90, 124, '說出來', 3);
    printout(283, 333, 67, 88, '致同學', 5);
    printout(367, 367, 89, 110, '沒有邊界', 1);
    printout(449, 324, 83, 106, '街頭紀事', 4);
  }
  if (kind === 1) {
    memos(5, 13, 31, 17, 26.4, 0.84);
    // 遠處的天際線、近處的舉牌人潮與黃傘剪影。
    sheet(22, 11, 785, 156, paper, -0.006, () => {
      for (let x = 6; x < 765; x += 17) {
        const h = 24 + rand() * 77;
        rect('#c3c1b7', x, 141 - h, 17, h);
        if (h > 73) rect('#c3c1b7', x + 5, 124 - h, 2, 24);
      }
      for (const x of [40, 112, 610, 737]) turn(x, 87 + tilt(11), tilt(0.23), () => {
        rect(ink, -2, -35, 5, 81); rect(ink, -24, -49, 48, 34);
        rect(paper, -20, -44, 40, 23); rect(ink, -15, -39, 30, 5);
      });
      for (let x = 13; x < 773; x += 16) {
        const y = 110 + tilt(14);
        disc(ink, x, y, 9 + rand() * 3);
        poly(ink, x - 6, y + 7, x + 6, y + 7, x + 12, 147, x - 10, 147);
        if (rand() > 0.6) poly(ink, x - 6, y + 9, x - 17, y - 25, x - 12, y - 27, x + 1, y + 8);
      }
      for (const [x, y, r, a] of [[59, 101, 49, 0.24], [672, 70, 54, -0.2], [749, 104, 29, 0.26]]) umbrella(x, y, r, yellow, a);
      rect(ink, 151, 16, 448, 95);
      word('STAND WITH', 375, 37, 31, 405, paper, 'Arial,sans-serif');
      word('HONG KONG', 375, 80, 59, 419, yellow, 'Arial,sans-serif');
    });
    flyer(18, 194, 116, 142, 7);
    flyer(147, 170, 91, 116, 3);
    flyer(328, 201, 119, 140, 0);
    flyer(462, 183, 94, 121, 4);
    flyer(632, 215, 88, 114, 6);
    flyer(724, 178, 85, 150, 2);
    memos(13, 320, 33, 7, 24.5, 0.75);
    flyer(106, 355, 72, 97, 5);
    flyer(206, 333, 76, 97, 1);
    sheet(572, 357, 94, 110, ink, -0.018, () => {
      word('與你', 47, 32, 37, 80, paper);
      word('同行', 47, 77, 39, 81, yellow);
    });
    sheet(318, 377, 219, 57, ink, 0.038, () => word('反送中', 110, 28, 49, 207, paper, marker));
    sheet(422, 439, 135, 36, '#f9e187', -0.042, () => word('香港加油！', 67, 18, 24, 128, ink, marker));
  }
  if (kind === 2) {
    memos(8, 60, 32, 14, 27.4, 0.71);
    const title = '新中國言論自由改革示範區';
    [...title].forEach((t, i) => {
      const step = 841 / title.length;
      sheet(24 + step * i, 12 + tilt(5), step - 2, 78, paper, tilt(0.046),
        () => word(t, step / 2 - 1, 39, 55, step - 8, ink, marker));
    });

    printout(12, 143, 117, 142, '現場目擊', 0);
    flyer(145, 104, 103, 76, 3, 0.056);
    printout(114, 206, 93, 131, '書信展', 5);
    flyer(223, 153, 132, 160, 2, -0.034);
    printout(359, 109, 99, 125, '政見論壇', 3);
    flyer(463, 140, 144, 112, 1, 0.048);
    printout(594, 100, 106, 146, '記憶有聲', 1);
    printout(704, 145, 166, 113, '議場外的聲音', 4);
    flyer(48, 314, 88, 123, 5, 0.02);
    printout(170, 356, 98, 124, '哪裡是家', 2);
    printout(314, 327, 127, 138, '誰的自由', 4);
    flyer(460, 298, 91, 123, 4);
    printout(558, 340, 78, 108, '讀者來信', 5);
    printout(691, 301, 103, 121, '城裡的雨', 1);
    memos(8, 426, 31, 3, 27, 0.36);
    sheet(540, 251, 249, 53, ink, -0.025, () => word('校園裡有誰在聽？', 125, 26, 29, 232, paper));
  }
  if (kind === 3 || kind === 4 || kind === 7) {
    memos(3, 5, 9, 20, 24.3, 0.74);
    if (kind === 3) {
      printout(11, 23, 79, 110, '校園快訊', 4);
      printout(102, 44, 108, 113, '海的彼端', 1);
      printout(17, 323, 104, 139, '溪畔散步', 2);
      printout(124, 310, 87, 102, '聯署書', 5);
      // 教室方向牌位於柱子正面。箭頭以向量畫出，避免字型差異。
      rect('#972f34', 4, 168, 216, 130);
      rect(paper, 7, 171, 210, 124);
      rect('#af333d', 10, 174, 204, 75);
      poly(paper, 14, 211, 34, 195, 34, 204, 56, 204, 56, 218, 34, 218, 34, 227);
      word('270113教室', 134, 193, 28, 146, paper);
      word('270114教室', 134, 228, 28, 146, paper);
      word('綜圖分館', 83, 272, 32, 134, '#aa2832');
      poly('#aa2832', 210, 272, 190, 256, 190, 265, 163, 265, 163, 279, 190, 279, 190, 288);
    } else if (kind === 4) {
      printout(10, 42, 96, 120, '島上來信', 5);
      printout(103, 18, 109, 142, '青年觀點', 0);
      printout(78, 155, 102, 119, '大聲說', 3);
      printout(6, 271, 96, 120, '城市速寫', 4);
      printout(93, 316, 121, 144, '這片天空', 1);
    } else {
      printout(14, 10, 93, 125, '夜的聲音', 1);
      printout(99, 57, 107, 130, '議題筆記', 4);
      printout(10, 173, 104, 138, '一起上山', 2);
      printout(121, 232, 92, 112, '影評小刊', 5);
      printout(41, 316, 141, 152, '街頭訪談', 0);
    }
  }
  if (kind === 5) {
    // 一排排小張手作版畫拼成巴勒斯坦旗。各色紙張的缺口可透出牆面。
    for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) {
      if (rand() < 0.032) continue;
      const stripe = i < 6 - Math.abs(j - 4) * 1.43 ? red : j < 3 ? ink : j > 5 ? green : paper;
      const c = stripe === paper ? ink : paper;
      sheet(8 + i * 28.2 + tilt(1), 7 + j * 34.4 + tilt(1.5), 27, 33, stripe, tilt(0.036), () => {
        if ((i + j) % 3) {
          const h = 6 + rand() * 12;
          rect(c, 4, 27 - h, 8, h); rect(c, 14, 10, 8, 17);
          poly(c, 14, 10, 18, 5, 22, 10);
          for (let k = 0; k < 3; k++) rect(stripe, 16, 12 + k * 4, 3, 2);
        } else {
          disc(c, 13, 15, 9); disc(stripe, 13, 15, 7);
          rect(c, 12, 6, 2, 18); poly(c, 6, 21, 13, 13, 20, 21, 18, 22, 13, 17, 8, 22);
        }
      });
    }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
      const dark = (i + j) % 2, index = j * 2 + Math.floor(i / 2);
      sheet(471 + i * 89, (j ? 193 : 10) + tilt(7), 84, 111, dark ? ink : paper, tilt(0.05), () => {
        if (dark) {
          word(['立即', '拒絕', '讓愛', '孩子'][index], 42, 28, 34, 72, paper);
          word(['停火', '戰爭', '通過', '回家'][index], 42, 71, 38, 74, '#f15e55');
          word(['CEASEFIRE', 'NO WAR', 'LOVE', 'HOME'][index], 42, 98, 12, 74, paper);
        } else {
          word(['PEACE', 'HOPE', 'CARE', 'LIFE'][index], 42, 16, 20, 76, green);
          for (const [r, c] of [[37, green], [32, paper], [29, red]]) {
            g.fillStyle = c; g.beginPath(); g.arc(42, 34, r, 0, Math.PI); g.fill();
          }
          for (const [x, y] of [[25, 43], [44, 55], [53, 40], [61, 47], [36, 45]]) disc(ink, x, y, 1.7);
          word(['守護平民', '盼望和平', '人道救援', '珍惜生命'][index], 42, 92, 20, 72, ink);
        }
      });
    }
    sheet(404, 121, 417, 70, ink, -0.007, () => word('停止在加薩的戰火', 209, 35, 46, 394, paper));
  }
  if (kind === 6) {
    ['#df3944', '#f58a38', '#fbd44b', '#348b60', '#3866b4', '#704991'].forEach((c, j) => rect(c, 0, H * j / 6, W, H / 6 + 1));
    [ink, '#865335', '#69cced', '#f0adbe', '#fbf8f0'].forEach((c, i) => {
      const x = W * (0.72 - i * 0.124);
      const half = W * 0.45;
      poly(c, x - half, 0, x, H / 2, x - half, H, -W, H, -W, 0);
    });
  }
}

const atlases = [0, 1, 2].map(index => basic({
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  map: canvasTex(1024, 512, g => {
    pages.forEach(([page, x, y, w, h, W, H], kind) => {
      if (page !== index) return;
      g.save(); g.translate(x, y); g.scale(w / W, h / H);
      g.beginPath(); g.rect(0, 0, W, H); g.clip();
      draw(g, kind, W, H);
      g.restore();
    });
  }),
}));

/** 正面朝向由牆面提供。將圖集的左上角換算為平面的紋理座標。 */
export function paste(kind, x, y, z, yaw, width, height) {
  // 隔壁兩個柱面交替取用不同的拼貼，圖集右下角容納較窄的版本。
  const alternate = kind === 4 && (yaw < 0 || Math.abs(Math.cos(yaw)) > 0.9);
  const [page, left, top, w, h] = pages[alternate ? 7 : kind];
  const mesh = plane(width, height, atlases[page], x, y, z, 0, yaw);
  const uv = mesh.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (left + 0.5 + uv.getX(i) * (w - 1)) / 1024, 1 - (top + 0.5 + (1 - uv.getY(i)) * (h - 1)) / 512);
  }
  mesh.name = '綜院連儂牆圖面' + kind;
  mesh.userData.noOcc = true;
  return mesh;
}
