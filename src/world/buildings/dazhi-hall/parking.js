/** 大智樓北側機車場與南側林蔭中庭。空位不設碰撞，樹穴由車格之間留出。 */
import * as THREE from 'three';
import { scene } from '../../../core/engine.js';
import { circC, obbC } from '../../../core/collision.js';
import { basic, canvasTex, plane } from '../../../render/kit.js';
import { Batch } from '../../batch.js';
import { asPrefab } from '../../prefabs/index.js';
import { Strips } from '../../terrain/ribbon.js';
import { shadeTree } from '../../vegetation.js';

const ivory = '#f4f4ee', steel = '#526170', ink = '#303445', amber = '#efb332';
const red = '#db594b', lime = '#91c567', asphalt = '#646e79';
const paint = ['#e6e9e6', '#434d62', '#537598', '#c44b4a', '#8ec2b7', '#efbb5e'];
const shell = new THREE.IcosahedronGeometry(1, 0);
const rim = new THREE.CircleGeometry(0.112, 8);
const tyre = new THREE.CylinderGeometry(1, 1, 1, 8);
const contact = basic({ color: '#232943', transparent: true, opacity: 0.31, depthWrite: false });
const walker = basic({ transparent: true, depthWrite: false, map: canvasTex(128, 192, g => {
  g.fillStyle = ivory;
  g.beginPath(); g.arc(71, 23, 15, 0, 2 * Math.PI); g.fill();
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = ivory;
  for (const [w, ...a] of [[12, 23, 93, 33, 66, 62, 54, 79, 79, 105, 87], [27, 64, 55, 57, 101], [16, 54, 98, 42, 143, 20, 170], [16, 59, 102, 86, 128, 99, 175]]) {
    g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]);
    for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]);
    g.stroke();
  }
}) });
const parkingSign = basic({ map: canvasTex(256, 256, g => {
  g.fillStyle = '#285985'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = ivory; g.lineWidth = 6; g.strokeRect(8, 8, 240, 240);
  g.fillStyle = ivory; g.textAlign = 'center';
  g.font = '900 108px Arial,sans-serif'; g.fillText('P', 128, 106);
  g.font = '900 48px "Noto Sans TC",sans-serif'; g.fillText('機車停車場', 128, 168, 210);
  g.fillRect(120, 187, 16, 43);
  g.beginPath(); g.moveTo(98, 206); g.lineTo(128, 182); g.lineTo(158, 206); g.fill();
}) });

function box(b, x, y, z, w, h, d, color, out = 0) {
  b.box([x, y, z], [1, 0], w, h, d, color, out);
}

// 以一個車架、一個描邊、一個可變色的車殼，組成整場共用的機車。
// 車牌、燈面和鏡面用薄片，保留把手、輪胎、座墊與側面踏板的立體輪廓。
function scooter() {
  const b = new Batch(), body = new Batch();
  const solid = (batch, geo, color, x, y, z, w, h, d, out = 0) => {
    const mat = new THREE.Matrix4().makeRotationZ(geo === tyre ? Math.PI / 2 : 0);
    mat.scale(new THREE.Vector3(w, h, d)).setPosition(x, y, z);
    batch.geo(geo, mat, color, out);
  };
  const face = (x, y, z, w, h, color) => {
    b.quad([x - w, y - h, z], [x + w, y - h, z], [x + w, y + h, z], [x - w, y + h, z], color);
  };
  for (const z of [-0.58, 0.58]) {
    solid(b, tyre, ink, 0, 0.22, z, 0.21, 0.14, 0.21);
    for (const side of [-1, 1]) {
      const hub = new THREE.Matrix4().makeRotationY(side * Math.PI / 2).setPosition(side * 0.077, 0.22, z);
      b.geo(rim, hub, '#85949e', 0);
    }
  }
  box(b, 0, 0.265, 0.015, 0.405, 0.108, 1.14, ink, 0.009);
  solid(body, shell, ivory, 0, 0.475, 0.385, 0.338, 0.32, 0.555, 0.021);
  solid(b, shell, ink, 0, 0.738, 0.39, 0.324, 0.141, 0.548, 0.013);
  box(b, 0, 0.728, 0.373, 0.452, 0.078, 0.72, ink);
  box(body, 0, 0.485, 0.77, 0.415, 0.21, 0.154, ivory, 0.011);
  box(b, 0, 0.55, 0.856, 0.25, 0.085, 0.038, '#f64937');
  box(b, 0, 0.412, 0.86, 0.252, 0.119, 0.038, ivory, 0.007);
  for (const x of [-0.074, 0, 0.074]) face(x, 0.412, 0.884, 0.027, 0.018, steel);
  box(b, 0.215, 0.251, 0.494, 0.098, 0.1, 0.53, steel);
  body.beam([0, 0.3, -0.26], [0, 0.91, -0.56], 0.4, 0.163, ivory, 0.015);
  b.beam([0, 0.23, -0.575], [0, 0.9, -0.51], 0.139, 0.102, steel, 0);
  solid(body, shell, ivory, 0, 0.43, -0.615, 0.161, 0.083, 0.242);
  box(b, 0, 0.912, -0.515, 0.688, 0.064, 0.068, ink);
  solid(body, shell, ivory, 0, 0.938, -0.515, 0.275, 0.157, 0.185, 0.014);
  box(b, 0, 0.947, -0.668, 0.18, 0.077, 0.037, '#fff1bc');
  for (const side of [-1, 1]) {
    face(0.162 * side, 0.55, 0.853, 0.031, 0.032, amber);
    b.beam([0.192 * side, 0.93, -0.519], [0.291 * side, 1.165, -0.525], 0.021, 0.046, ink, 0);
    solid(b, shell, ink, 0.295 * side, 1.18, -0.525, 0.085, 0.057, 0.035);
    face(0.295 * side, 1.18, -0.494, 0.049, 0.029, '#b7d6e0');
  }
  b.out.push(...body.out); body.out.length = 0;
  const parent = new THREE.Group();
  const frame = b.build('機車車架', { parent });
  const skin = body.build('機車烤漆', { parent }).children[0];
  return { frame, skin };
}
const model = scooter();

function shadow(s, x, z, w, d, angle) {
  const a = Math.cos(angle), b = Math.sin(angle);
  const point = t => [x + a * w * Math.cos(t) + b * d * Math.sin(t), z - b * w * Math.cos(t) + a * d * Math.sin(t)];
  for (let i = 0; i < 6; i++) {
    const t = i * Math.PI / 3;
    s.patch([[x, z], point(t), point(t + Math.PI / 6), point(t + Math.PI / 3)], 0.041, contact);
  }
}

function park(s) {
  const bikes = [], colors = [0, 1, 2, 1, 0, 3, 1, 4, 2, 1, 5, 1, 1, 2, 0, 0, 1, 3, 1, 4, 0, 1];
  // 第一排沿南北向走道，橫排沿東西向車道。空格的標線保留，樹穴處斷開。
  function row(x, z, count, yaw, empty, pits = []) {
    const dx = Math.cos(yaw), dz = -Math.sin(yaw), pitch = 1.04;
    const pt = (u, v) => [x + u * dx - v * dz, z + u * dz + v * dx];
    function mark(a, c, lo, hi) {
      s.patch([pt(a, lo), pt(c, lo), pt(c, hi), pt(a, hi)], 0.035, ivory);
    }
    for (let i = 0; i < count; i++) {
      if (pits.includes(i)) continue;
      const a = i * pitch;
      mark(a, a + 0.048, -1.015, 1.04);
      mark(a, a + pitch, 0.99, 1.04);
      if (i === count - 1 || pits.includes(i + 1)) mark(a + pitch, a + pitch + 0.048, -1.015, 1.04);
      if (empty.includes(i)) continue;
      const j = bikes.length, dir = yaw + 0.105 + 0.074 * Math.cos(j * 55);
      const [bx, bz] = pt(a + pitch * 0.5 + 0.045 * Math.cos(j * 43), 0.052 * Math.sin(j * 22));
      const scale = 0.966 + 0.044 * Math.sin(j * 4);
      bikes.push({ bx, bz, dir, scale });
      shadow(s, bx, bz, 0.36 * scale, 0.86 * scale, dir);
      obbC(bx, bz, 0.338 * scale, 0.852 * scale, dir, 1.24 * scale + 0.026);
    }
  }
  const right = Math.PI / 2;
  row(127.14, 1.42, 8, -right, [2], [5, 6]);
  row(131.52, 9.74, 8, right, [1], [4, 5]);
  row(138.53, 1.42, 8, -right, [2], [5, 6]);
  row(140.1, 2.51, 27, 0, [5, 9, 15, 23], [1, 2, 11, 12, 20, 21]);
  row(168.18, 8.56, 27, Math.PI, [3, 10, 20], [0, 1, 9, 10, 17, 18, 25, 26]);
  // 縱向車列在梯下延續。中間兩格留出樹穴，兩段間保留通往大智門廊的橫向開口。
  row(139.04, -4.23, 12, right, [7], [0, 1, 9, 10]);
  row(139.04, -19.32, 16, right, [6, 14], [3, 4, 11, 12]);
  row(145, -19.46, 4, right, [1]);
  row(149.25, -19.46, 4, right, [], [2, 3]);
  row(158.78, -23.62, 4, -right, [], [2, 3]);
  row(165.59, -23.62, 4, -right, [2]);

  // 車架及外框走原有的工具箱，車殼用實例色切換烤漆，不為每種顏色多開一批。
  const skins = new THREE.InstancedMesh(model.skin.geometry, model.skin.material, bikes.length);
  skins.name = '機車場車殼';
  skins.castShadow = skins.receiveShadow = true; skins.userData.noOcc = true;
  // r149 以幾何的包圍球測試視錐。使用整排的世界範圍，遠離機車場時可整批略過。
  const bounds = new THREE.Box3();
  bikes.forEach(({ bx, bz, dir, scale }, i) => {
    asPrefab(() => {
      const g = model.frame.clone();
      g.position.set(bx, 0.019, bz); g.rotation.y = dir; g.scale.setScalar(scale);
      g.updateMatrix(); scene.add(g);
      skins.setMatrixAt(i, g.matrix);
      bounds.expandByPoint(g.position);
      skins.setColorAt(i, new THREE.Color(paint[colors[(i * 5 + 2) % colors.length]]));
    });
  });
  skins.geometry.boundingSphere = bounds.expandByScalar(1.5).getBoundingSphere(new THREE.Sphere());
  skins.frustumCulled = true;
  scene.add(skins);
  // 鏡頭索引會略過細小的車架與後照鏡。用同一批車位的世界矩陣擋鏡頭，空格仍可看穿。
  const cameraBody = new THREE.BoxGeometry(.65, 1.05, 1.64).translate(0, .525, 0);
  const guard = new THREE.InstancedMesh(cameraBody, skins.material, bikes.length);
  guard.instanceMatrix.copy(skins.instanceMatrix);
  guard.name = '機車場鏡頭碰撞';
  guard.userData.noOcc = true; guard.userData.cameraOccluder = true;
  guard.visible = false;
  scene.add(guard);
  const parts = model.frame.children.map(o => o.geometry.attributes.position);
  queueMicrotask(() => {
    for (const m of scene.children) {
      if (m.isInstancedMesh && m.userData.prefab && m.geometry.boundingSphere &&
        parts.includes(m.geometry.attributes.position)) m.frustumCulled = true;
    }
  });
}

function planting(b, s) {
  // 高樹和低樹錯開，較低的側枝沿著車列伸展，正門中軸沒有樹幹。
  for (const [x, z, h] of [
    [127.14, 7.66, 10.2], [131.52, 4.54, 11.6], [138.53, 7.66, 10.5],
    [142.18, 2.51, 9.7], [141.14, 8.56, 7.4], [149.46, 8.56, 11.8],
    [152.58, 2.51, 9.8], [157.78, 8.56, 8.3], [161.94, 2.51, 11.7], [167.14, 8.56, 9.6],
    [147.12, -20.35, 8.1], [149.25, -22.58, 11.2],
    [158.78, -20.5, 11.7], [161.95, -23.14, 8.3],
  ]) {
    shadeTree(x, z, h);
    // 原本的行道樹沿用花台的碰撞。這裡獨立設樹穴與圍石。
    b.cyl(x, z, 0.02, 0.145, 0.75, 0.73, '#bdb3a3', 12, 0.012);
    b.cyl(x, z, 0.142, 0.159, 0.614, 0.614, '#80694d', 12, 0);
    circC(x, z, 0.74);
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4 + x, r = 0.91 + (i % 4) * 0.44;
      const u = x + Math.cos(a) * r, v = z + Math.sin(a) * r;
      if (v > 10.25 || (v > -19.1 && v < 0.91) || v < -23.89) continue;
      const dx = 0.058 * Math.cos(i), dz = 0.058 * Math.sin(i);
      s.patch([[u - dx, v - dz], [u - dz * 0.45, v + dx * 0.45], [u + dx, v + dz], [u + dz * 0.45, v - dx * 0.45]], 0.042, i % 3 ? '#9eaa60' : '#d9a85e');
    }
  }
}

function paving(b, s) {
  s.rect(125, 169, 0.8, 10.35, 0.026, asphalt);
  s.rect(143, 167, -24, -17.75, 0.026, asphalt);
  s.rect(135.27, 136.78, 0.8, 10.35, 0.031, lime);
  s.rect(135.22, 135.31, 0.8, 10.35, 0.036, red);
  for (const z of [2.59, 7.58]) plane(1.03, 1.47, walker, 136.04, 0.044, z, -Math.PI / 2);
  for (const x of [132.87, 137.12]) s.rect(x, x + 0.09, 1.21, 10.04, 0.033, red);
  for (let i = 0; i < 5; i++) s.rect(133.06 + i * 0.45, 133.31 + i * 0.45, 1.24, 2.42, 0.034, ivory);
  s.rect(133.06, 135.08, 2.65, 2.78, 0.034, ivory);
  s.rect(133.99, 134.17, 5.32, 7.1, 0.034, ivory);
  s.patch([[133.61, 5.43], [134.55, 5.43], [134.08, 4.62]], 0.034, ivory);
  for (const z of [3.79, 7.22]) s.rect(140.02, 168.35, z, z + 0.09, 0.033, red);
  for (let x = 141; x < 167; x += 3.4) s.rect(x, x + 1.58, 5.51, 5.61, 0.033, ivory);
  for (const x of [150.48, 157.46]) s.rect(x, x + 0.09, -23.9, -19.33, 0.033, red);
  for(const x of [137.79,140.21])s.rect(x,x+.075,-36.34,-4.11,.035,red);
  for(let i=0;i<8;i++)s.rect(136.51,136.63,-34.78+i*3.98,-33.12+i*3.98,.045,ivory);
  for(let j=0;j<12;j++){
    const x=133.77,z=-16.6-j*1.65;
    if(z>-19.5) continue;
    b.cyl(x,z,.026,.72,.066,.061,amber,9,.005);
    for(const y of [.33,.51])b.cyl(x,z,y,y+.102,.072,.071,ivory,9,0);
    circC(x,z,.08);
  }
  // 入口藍牌旁留出視線，兩端的反光柱靠車格，不占綠色步道。
  box(b, 132.95, 1.44, 8.88, 0.12, 2.84, 0.12, steel, 0.011);
  box(b, 132.95, 2.55, 8.88, 1.12, 1.12, 0.12, '#29475c', 0.012);
  plane(1.065, 1.065, parkingSign, 132.95, 2.55, 8.953);
  circC(132.95, 8.88, 0.1);
  for (const [x, z] of [[132.95, 1.48], [137.34, 1.48], [137.34, 9.83], [150.31, -19.63], [157.69, -19.63]]) {
    b.cyl(x, z, 0.026, 0.124, 0.176, 0.168, ink, 8, 0.009);
    b.cyl(x, z, 0.116, 0.826, 0.099, 0.092, amber, 8, 0.009);
    for (const y of [0.51, 0.669]) b.cyl(x, z, y, y + 0.074, 0.103, 0.103, ivory, 8, 0);
    circC(x, z, 0.15);
  }
}

export function buildParking() {
  const b = new Batch(), s = new Strips('大智樓兩側機車場標線與車輪接地');
  paving(b, s);
  park(s);
  planting(b, s);
  s.build();
  b.build('機車場入口與樹穴');
}
