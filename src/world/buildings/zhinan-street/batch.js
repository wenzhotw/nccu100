/**
 * 積木收集器：把很多純色方塊併成每 48 公尺一個網格（頂點顏色），描邊殼另外併一個。
 * 整條街上千塊積木只要十幾次繪製。沒有引擎依賴，可以在 Node 測試。
 */
import * as THREE from 'three';
import { mergeBufferGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const CHUNK = 48, BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 10), BALL = new THREE.IcosahedronGeometry(1, 0);
const q = new THREE.Quaternion(), e = new THREE.Euler();

export function createBatch() {
  const chunks = new Map();
  let boxes = 0;
  function put(kind, geo, matrix, color) {
    const key = kind + Math.floor(matrix.elements[12] / CHUNK);
    let g = geo.clone().applyMatrix4(matrix); if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    if (color) {
      const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) c.toArray(a, i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    }
    if (!chunks.has(key)) chunks.set(key, { kind, geos: [] });
    chunks.get(key).geos.push(g);
  }
  function shape(geo, x, y, z, sx, sy, sz, color, { out = 0, rx = 0, ry = 0, rz = 0 } = {}) {
    boxes++;
    q.setFromEuler(e.set(rx, ry, rz));
    const p = new THREE.Vector3(x, y, z);
    put('fill', geo, new THREE.Matrix4().compose(p, q, new THREE.Vector3(sx, sy, sz)), color);
    const k = geo === BOX ? 2 : 1;
    if (out) put('line', geo, new THREE.Matrix4().compose(p, q, new THREE.Vector3(sx + k * out, sy + k * out, sz + k * out)));
  }
  return {
    box: (x, y, z, sx, sy, sz, color, opt) => shape(BOX, x, y, z, sx, sy, sz, color, opt),
    cyl: (x, y, z, r, h, color, opt) => shape(CYL, x, y, z, r, h, r, color, opt),
    ball: (x, y, z, r, color, opt) => shape(BALL, x, y, z, r, r * 0.8, r, color, opt),
    get count() { return boxes; },
    /** 併好的網格。fill 純色材質（要開 vertexColors）、line 描邊材質 */
    build(fill, line) {
      const group = new THREE.Group();
      for (const { kind, geos } of chunks.values()) {
        const m = new THREE.Mesh(mergeBufferGeometries(geos, false), kind === 'fill' ? fill : line);
        m.castShadow = m.receiveShadow = kind === 'fill';
        group.add(m);
      }
      return group;
    },
  };
}
