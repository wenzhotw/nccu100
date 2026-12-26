/**
 * 兩條溪與四座橋：
 *   指南溪（醉夢溪）沿著校園南邊往西流，景美溪在最西邊由北往南流，兩條在棒球場南邊匯合。
 *   小紅橋（人行，封閉）、濟賢橋（往山上，施工中）、渡賢橋（過橋上山）、道南橋（指南路過景美溪）。
 * 走向依國土測繪中心電子地圖與 2024 年空拍，座標在 world/layout.js。地面在溪的位置挖空（ground.js），水面比岸邊低。
 * 擋路的圍籬與告示在 closures.js。
 */
import * as THREE from 'three';
import { scene } from '../../core/engine.js';
import { basic, block, hText } from '../../render/kit.js';
import { boxC, circC } from '../../core/collision.js';
import { WV, waterU } from '../../render/water.js';
import { registerHeight, registerZone } from '../registry.js';
import { DUXIAN, JIXIAN, RIV, onLine } from '../layout.js';
import { Batch } from '../batch.js';
import { TOP } from './creek-rise.js';
import { Strips, at, smooth } from './ribbon.js';
import { BANK, HW, JBANK, JW, WATER, big, small } from './river-shape.js';

const rivMat=new THREE.ShaderMaterial({uniforms:waterU,vertexShader:WV,
  fragmentShader:'uniform float t;varying vec3 vW;void main(){float f=sin((vW.x*0.6+vW.z*0.8)*0.9+t*2.2+sin(vW.x*1.3+t)*1.2);float g=sin(vW.z*0.35-t*1.3+vW.x*0.5);vec3 c=mix(vec3(0.20,0.56,0.70),vec3(0.46,0.81,0.86),0.5+0.25*g);c=mix(c,vec3(0.96,0.99,1.0),smoothstep(0.88,0.97,f)*0.85);gl_FragColor=vec4(c,1.0);}'});

// 景美溪河面寬，水紋放大、放淡，看起來比較平靜
const bigMat=new THREE.ShaderMaterial({uniforms:waterU,vertexShader:WV,
  fragmentShader:'uniform float t;varying vec3 vW;void main(){float f=sin(vW.x*0.9+sin(vW.z*0.16+t*0.5)*2.4)*sin(vW.z*0.42+t*0.9+sin(vW.x*0.5)*1.4);float g=sin(vW.z*0.11-t*0.5+vW.x*0.16);vec3 c=mix(vec3(0.19,0.50,0.60),vec3(0.36,0.69,0.74),0.5+0.32*g);c=mix(c,vec3(0.86,0.95,0.97),smoothstep(0.90,0.98,f)*0.6);gl_FragColor=vec4(c,1.0);}'});
/* ---------- 水面與岸坡 ---------- */
{ const s = new Strips('景美溪與指南溪');
  // 匯合口：指南溪的水面疊在景美溪上面一點點，不會閃爍
  s.band(big, -JW - 0.6, JW + 0.6, WATER, bigMat); s.band(small, -HW - 0.4, HW + 0.4, WATER + 0.02, rivMat);
  const inBig = p => Math.min(...big.map(q => Math.hypot(p.x - q.x, p.z - q.z))) < JW + JBANK, inSmall = (p, d) => { const [x, z] = at(p, d); return small.some(q => Math.hypot(x - q.x, z - q.z) < HW + BANK); };
  // 指南溪是砌石護岸，景美溪是長草的緩坡
  for (let i = 0; i + 1 < small.length; i++) { const p = small[i], q = small[i + 1]; if (inBig(p) || inBig(q)) continue;
    for (const k of [-1, 1]) { const a = at(p, k * HW), b = at(q, k * HW), c = at(q, k * (HW + BANK)), d = at(p, k * (HW + BANK)); s.quad([a[0], WATER - 0.05, a[1]], [b[0], WATER - 0.05, b[1]], [c[0], 0, c[1]], [d[0], 0, d[1]], '#a8a091'); } }
  for (let i = 0; i + 1 < big.length; i++) { const p = big[i], q = big[i + 1];
    for (const k of [-1, 1]) { if (k < 0 && (inSmall(p, -JW - 1) || inSmall(q, -JW - 1))) continue;
      const a = at(p, k * JW), b = at(q, k * JW), c = at(q, k * (JW + JBANK)), d = at(p, k * (JW + JBANK)); s.quad([a[0], WATER - 0.05, a[1]], [b[0], WATER - 0.05, b[1]], [c[0], 0, c[1]], [d[0], 0, d[1]], '#7f9a55'); } }
  s.build();
  // 指南溪兩岸的矮石墩
  const b = new Batch();
  for (let i = 0; i + 1 < small.length; i++) { const p = small[i], q = small[i + 1]; if (inBig(p) || inBig(q) || p.x < -262) continue;
    for (const k of [-1, 1]) { if ([JIXIAN, DUXIAN].some(o => Math.abs((p.x + q.x) / 2 - o.x) < 4.2)) continue;
      const a = at(p, k * (HW + BANK + 0.2)), c = at(q, k * (HW + BANK + 0.2)); b.beam([a[0], 0.2, a[1]], [c[0], 0.2, c[1]], 0.5, 0.4, '#c6bdac', 0.03); } }
  b.build('指南溪護岸石墩');
}
/* ---------- 橋 ---------- */
// 小紅橋（原有的人行橋），沿溪道路就在它北端
const BR={x:-45,z:-158}, BD={x:0.973,z:-0.233}, BN={x:0.233,z:0.973};
{ const brG=new THREE.Group(); brG.position.set(BR.x,0,BR.z); brG.rotation.y=Math.atan2(BN.x,BN.z); scene.add(brG);
  block(0,0.2,0,4.6,0.4,9,'#b98552',0.04,brG);
  for(let z=-4.2;z<=4.21;z+=0.7) block(0,0.41,z,4.5,0.02,0.05,'#9c6c40',0,brG);
  [-2.2,2.2].forEach(x=>{ for(let z=-4.3;z<=4.31;z+=1.075) block(x,0.9,z,0.18,0.9,0.18,'#c9533d',0.025,brG); block(x,1.32,0,0.22,0.14,8.8,'#d95f45',0.025,brG); }); }


/**
 * 往正南過溪的車行橋（濟賢橋、渡賢橋）。欄杆依街景是白色、中間一格一格鏤空的水泥欄杆。
 * z0 北端接沿溪道路，z1 南端。
 */
const RAIL = '#eeece4';
/** DECK：橋面高度；RAMP：北端小斜坡的長度（渡賢橋的路已經爬到橋面高度，不用） */
function carBridge({ x, z0, z1 }, name, DECK = 0.4, RAMP = 1.7) {
  const K = DECK - 0.4;
  const len = z0 - z1, c = (z0 + z1) / 2, b = new Batch();
  b.box([x, K + 0.02, c], [1, 0], 6.8, 0.74, len, '#cfcabd', 0);
  b.box([x, K + 0.395, c], [1, 0], 5.2, 0.03, len, '#5b6270', 0);
  // 渡賢橋照街景：單條黃虛線，靠東紅線、靠西白線；濟賢橋是雙黃線
  if (K) { for (let z = z1 + 0.6; z < z0 - 1.5; z += 4) b.box([x, 0.415 + K, z + 1], [1, 0], 0.14, 0.02, 2, '#f2c84b', 0); for (const [d, col] of [[-2.36, '#d0524a'], [2.36, '#f4f4ee']]) b.box([x + d, 0.415 + K, c], [1, 0], 0.14, 0.02, len, col, 0); }
  else for (const s of [-0.14, 0.14]) b.box([x + s, 0.415, c], [1, 0], 0.1, 0.02, len, '#f2c84b', 0);
  // 橋墩：站在水裡
  for (const z of [c - len * 0.22, c + len * 0.22]) b.box([x, K / 2 - 0.4, z], [1, 0], 6, 0.6 + K, 0.9, '#a8a498', 0);
  for (const s of [-1, 1]) { const u = x + s * 3.1;
    b.box([u, K + 0.55, c], [1, 0], 0.34, 0.3, len, RAIL, 0.02); b.box([u, K + 1.3, c], [1, 0], 0.4, 0.18, len + 0.1, RAIL, 0.02);
    const n = Math.round(len / 1.5); for (let i = 0; i <= n; i++) b.box([u, K + 0.95, z1 + len * i / n], [1, 0], 0.3, 0.6, i % n ? 0.28 : 0.5, RAIL, 0.02);
    boxC(u - 0.25, u + 0.25, z1, z0); }
  b.build(name);
  // 橋名柱：北端兩側
  const t = hText(name, '#3e3a32', '900 110px "Noto Serif TC","Noto Sans TC",serif', 420, 150, 70);
  for (const s of [-1, 1]) { block(x + s * 3.1, K + 0.85, z0 + 0.35, 1.3, 1.7, 0.6, '#d8d3c6', 0.03); circC(x + s * 3.1, z0 + 0.35, 0.6);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.43), basic({ map: t, transparent: true })); p.position.set(x + s * 3.1, K + 1.15, z0 + 0.66); scene.add(p); }
  // 橋頭的小斜坡，車道從路面順著接上橋面
  if (RAMP) { const s = new Strips(name + '引道'), q = (za, ya, zb, yb, w, c, e) => s.quad([x - w, ya + e, za], [x + w, ya + e, za], [x + w, yb + e, zb], [x - w, yb + e, zb], c); q(z0 + RAMP, 0.03, z0 - 0.02, DECK + 0.012, 2.6, '#5b6270', 0);
    for (const k of [-1, 1]) s.quad([x + k * 2.6, 0.02, z0 + RAMP], [x + k * 2.6, 0.02, z0], [x + k * 2.6, DECK, z0], [x + k * 2.6, 0.03, z0 + RAMP], '#a8a498'); s.build(); }
  registerHeight((px, pz) => (Math.abs(px - x) > 2.75 || pz < z1 || pz > z0 + RAMP ? null : pz <= z0 ? DECK : DECK * (1 - (pz - z0) / RAMP)));
}
carBridge(JIXIAN, '濟賢橋');
carBridge(DUXIAN, '渡賢橋', TOP, 0);
// 過橋之後轉彎進山腳樹林，看不到盡頭
{ const s = new Strips('過橋後的路'); for (const p of [[[-88, -154], [-88, -166], [-93, -182], [-106, -199], [-126, -214], [-150, -226]]]) { const l = smooth(p); s.band(l, -2.6, 2.6, 0.02, '#5b6270'); for (const d of [-0.2, 0.08]) s.band(l, d, d + 0.12, 0.026, '#f2c84b'); for (const k of [-1, 1]) s.band(l, k * 2.4 - 0.06, k * 2.4 + 0.06, 0.026, '#f4f4ee'); } s.build(); }

/* 道南橋：指南路過景美溪。街景是深灰水泥欄杆、紅磚人行道、路緣紅線 */
const DAONAN = { x0: 204, x1: 244, z: 25 };
{ const { x0, x1, z } = DAONAN, len = x1 - x0, c = (x0 + x1) / 2, b = new Batch(), t = [1, 0];
  b.box([c, -0.1, z], t, len, 0.3, 21.5, '#aaa69a', 0.04);
  b.box([c, 0.06, z], t, len + 8, 0.02, 14, '#444d58', 0);
  for (const s of [-0.3, 0.3]) b.box([c, 0.075, z + s], t, len + 8, 0.02, 0.14, '#f2d36b', 0);
  for (const s of [-1, 1]) {
    b.box([c, 0.12, z + s * 8.6], t, len + 2, 0.12, 3.1, '#b3604f', 0); b.box([c, 0.14, z + s * 7.15], t, len + 2, 0.16, 0.3, '#d0524a', 0);
    const u = z + s * 10.35; b.box([c, 0.3, u], t, len, 0.3, 0.5, '#8f8d85', 0.02); b.box([c, 1.2, u], t, len + 0.2, 0.22, 0.56, '#a3a097', 0.03);
    for (let x = x0; x <= x1 + 0.1; x += 2) b.box([x, 0.78, u], t, 0.42, 0.72, 0.4, '#8f8d85', 0.02);
    for (const x of [x0, x1]) { b.box([x, 0.95, u], t, 0.9, 1.9, 0.9, '#a3a097', 0.03); b.box([x, 1.98, u], t, 1.1, 0.18, 1.1, '#c4c0b4', 0.02); }
    for (let x = x0 + 8; x < x1; x += 14) { b.box([x, 3.2, u - s * 0.5], t, 0.14, 5.4, 0.14, '#8d939a', 0.02); b.box([x, 5.9, u - s * 1.4], t, 0.3, 0.12, 1.9, '#8d939a', 0.02); }
  }
  // 對岸：指南路一段，過不去，只是背景
  b.box([284, 0.0, z], t, 82, 0.02, 14, '#444d58', 0);
  const H = [11, 15, 9, 13, 17, 10], C = ['#cfc6b4', '#b9c0be', '#d9cdbd', '#c2b3a4', '#cdd0c8', '#bfb6a6'];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = 254 + i * 11.5, h = H[(i + (s > 0 ? 0 : 3)) % 6], w = 10.6, zz = z + s * 17;
    b.box([x, h / 2, zz], t, w, h, 11, C[(i * 2 + (s > 0 ? 0 : 1)) % 6], 0.08);
    for (let y = 2.6; y < h - 1; y += 3) for (const k of [-3.2, 0, 3.2]) b.box([x + k, y, zz - s * 5.55], t, 2, 1.3, 0.08, '#6f8794', 0);
    for (let y = 2.6; y < h - 1; y += 3) for (const k of [-2.6, 2.6]) b.box([x - 5.35, y, zz + k], [0, 1], 2, 1.3, 0.08, '#6f8794', 0); }
  b.build('道南橋');
  const tex = hText('道南橋', '#2f2d29', '900 110px "Noto Serif TC","Noto Sans TC",serif', 420, 150, 70);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.32), basic({ map: tex, transparent: true })); p.position.set(x0 - 0.47, 1.4, z + s * 10.35); p.rotation.y = -Math.PI / 2; scene.add(p); }
}

/* ---------- 碰撞：溪走不進去 ---------- */
for (const p of small) { if ([JIXIAN, DUXIAN].some(o => Math.abs(p.x - o.x) < 6.6) || Math.hypot(p.x - BR.x, p.z - BR.z) < 6 || p.x < -268) continue; circC(p.x, p.z, HW + BANK - 0.2); }
// 橋兩側補小圓，不能從橋邊掉進水裡
for (const o of [JIXIAN, DUXIAN]) for (const p of small) if (Math.abs(p.x - o.x) < 7 && Math.abs(p.x - o.x) > 4.9) for (const d of [-2.6, 0, 2.6]) { const [x, z] = at(p, d); circC(x, z, 1.7); }
for (let i = 0; i < big.length; i += 2) if (big[i].z < 40 && big[i].z > -262) circC(big[i].x, big[i].z, JW + 1.4);
for(let v=-4.4;v<=4.41;v+=0.8) [-2.2,2.2].forEach(u=>circC(BR.x+u*BD.x+v*BN.x,BR.z+u*BD.z+v*BN.z,0.22));
const riverDist = (x, z) => onLine(RIV, x, z)[0];

// 小紅橋橋面可以走上去
registerHeight((x,z)=>{ const dx=x-BR.x, dz=z-BR.z, u=dx*BD.x+dz*BD.z, v=dx*BN.x+dz*BN.z; return (Math.abs(u)<2.3&&Math.abs(v)<4.5)?0.4:null; });
registerZone(25, p => (Math.abs(p.x - JIXIAN.x) < 4 && p.z < JIXIAN.z0 + 1.5 && p.z > JIXIAN.z1 - 12 ? '濟賢橋' : null));
registerZone(26, p => (Math.abs(p.x - DUXIAN.x) < 4 && p.z < DUXIAN.z0 + 1.5 && p.z > DUXIAN.z1 - 12 ? '渡賢橋' : null));
registerZone(9, p => (p.x > 194 && p.z > 12 ? '道南橋' : null));
registerZone(30, p => (riverDist(p.x, p.z) < 6 ? '指南溪畔' : null));

export { BD, BN, BR, DAONAN, RIV, riverDist };
