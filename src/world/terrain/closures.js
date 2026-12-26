/**
 * 山下校區的邊界：封住還沒做的路。橋頭有 NPC 的地方（濟賢橋、道南橋）由 NPC 說明，
 * 其他路口放施工圍籬與告示。NPC 的台詞在 src/content/closures.json。
 */
import * as THREE from 'three';
import { scene } from '../../core/engine.js';
import { basic, canvasTex } from '../../render/kit.js';
import { obbC } from '../../core/collision.js';
import { Batch } from '../batch.js';
import { JIXIAN } from '../layout.js';
import { DAONAN } from './river.js';

const b = new Batch();
/** 紐澤西護欄加告示：從 p 到 q 排一列，告示朝 face（1 = 走過來時在左手邊那一面） */
function closed(p, q, text, sub, y = 0, face = 1, up = 0) {   // up：告示牌抬高，不被 NPC 的對話框擋住
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [-t[1] * face, t[0] * face], n0 = Math.max(1, Math.round(L / 1.7)), P = u => [p[0] + t[0] * u, p[1] + t[1] * u];
  for (let i = 0; i < n0; i++) { const [x, z] = P(L * (i + 0.5) / n0), c = i % 2 ? '#f4f1ea' : '#f08a3c', w = L / n0 - 0.08; b.box([x, y + 0.2, z], t, w, 0.4, 0.62, c, 0.03); b.box([x, y + 0.68, z], t, w, 0.58, 0.3, c, 0.03); b.box([x, y + 0.98, z], t, w * 0.5, 0.06, 0.32, '#ffd84a', 0); }
  const m = P(L / 2); for (const k of [-1.3, 1.3]) b.box([m[0] + t[0] * k, y + 1.3 + up / 2, m[1] + t[1] * k], t, 0.1, 2.6 + up, 0.1, '#8d939a', 0.015); b.box([m[0], y + 2.05 + up, m[1]], t, 3.2, 1.2, 0.1, '#f4f1ea', 0.03);
  const map = canvasTex(512, 192, (g, w, h) => { g.fillStyle = '#f7d23e'; g.fillRect(0, 0, w, h); g.fillStyle = '#26242c'; for (let x = -40; x < w; x += 56) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 28, h); g.lineTo(x + 48, h - 26); g.lineTo(x + 20, h - 26); g.fill(); } g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 72px "Noto Sans TC",sans-serif'; g.fillText(text, w / 2, 56); g.font = '700 36px "Noto Sans TC",sans-serif'; g.fillText(sub, w / 2, 126); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.16), basic({ map })); s.position.set(m[0] + n[0] * 0.07, y + 2.05 + up, m[1] + n[1] * 0.07); s.rotation.y = Math.atan2(n[0], n[1]); scene.add(s);
  obbC((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, L / 2, 0.45, -Math.atan2(t[1], t[0]));
}
/** 綠色鐵網圍籬 */
function fence(pts) {
  for (let i = 0; i + 1 < pts.length; i++) { const [p, q] = [pts[i], pts[i + 1]], L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    b.box([c[0], 0.25, c[1]], t, L, 0.5, 0.3, '#b9b4a8', 0.02); for (const y of [0.9, 1.6]) b.box([c[0], y, c[1]], t, L, 0.07, 0.07, '#4d7a5a', 0.01);
    const n = Math.max(1, Math.round(L / 1.1)); for (let k = 0; k <= n; k++) b.box([p[0] + t[0] * L * k / n, 1.08, p[1] + t[1] * L * k / n], t, k % 3 ? 0.05 : 0.12, 1.2, k % 3 ? 0.05 : 0.12, '#4d7a5a', k % 3 ? 0 : 0.012);
    obbC(c[0], c[1], L / 2, 0.3, -Math.atan2(t[1], t[0])); }
}
// 濟賢橋：橋上封住，橋頭有工地管理員
closed([JIXIAN.x - 2.9, JIXIAN.z0 - 3.4], [JIXIAN.x + 2.9, JIXIAN.z0 - 3.4], '施工中', '前方道路封閉', 0.4, 1, 1.9);
// 道南橋：車道和人行道都封住
closed([DAONAN.x0 - 1.4, 34.6], [DAONAN.x0 - 1.4, 12.4], '道路封閉', '請勿通行', 0, -1, 1.9);
fence([[DAONAN.x0 - 1.4, 12.2], [DAONAN.x0 + 7, 11.6]]);
// 小紅橋：兩端都封
closed([-47.5, -153.9], [-43.2, -154.9], '整修中', '暫停通行', 0, -1);
// 沿溪道路東端
closed([-193, -125.6], [-193.4, -130.8], '施工中', '前方道路封閉', 0, 1); fence([[-193, -125.4], [-192.2, -121.6]]);
// 指南路東端：垂直橫過整條路（含兩側人行道），北側沿人行道外緣、南側沿校園外圍圍起來
closed([-193.7, 15.4], [-178.2, -3.4], '施工中', '前方道路封閉', 0, 1);
fence([[-158, 31], [-172, 29.6], [-184, 23], [-193.8, 15.6]]);
fence([[-178, -3.6], [-192, -15.4], [-207, -28], [-236, -51.4], [-262, -71]]);
b.build('封路圍籬');
