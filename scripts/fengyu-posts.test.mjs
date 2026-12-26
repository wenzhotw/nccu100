import test from 'node:test';
import assert from 'node:assert/strict';
import { POST_ATLAS, POST_CHUNK, appendPostHull, postTileSpec, paintPostTiles, postChunkKey } from '../src/world/terrain/fengyu-posts.js';

test('貼圖沿用一般柱與門架柱的縫數、寬度與垂直高度', () => {
  for (const [h, w, rows] of [[2.62, 0.44, 8], [4.3, 0.5, 14]]) {
    const s = postTileSpec(h, w);
    assert.equal(s.rows.length, rows);
    assert.equal(s.columns.length, 2);
    for (const [a,b] of s.rows) {
      assert.ok(Math.abs((b - a) * (h + 0.2) / (s.y1 - s.y0) - 0.022) < 1e-12);
    }
    for (const [a,b] of s.columns) {
      assert.ok(Math.abs((b - a) * w / (s.x1 - s.x0) - 0.018) < 1e-12);
    }
    assert.ok(s.y0 < s.verticalBottom && s.verticalBottom < s.y1);
  }
  const fills = [];
  paintPostTiles({ fillStyle: '', fillRect(...args) { fills.push([this.fillStyle, ...args]); } }, '#cdc8bd', '#99938a');
  assert.deepEqual(fills[0], ['#cdc8bd', 0, 0, POST_ATLAS.width, POST_ATLAS.height]);
  assert.equal(fills.length, 27);
});

test('柱體與原方塊相同的頂底、旋轉四角和描邊，三角形朝外', () => {
  for (const [h, w] of [[2.62, 0.44], [4.3, 0.5]]) for (const t of [[1, 0], [0, -1], [Math.SQRT1_2, -Math.SQRT1_2]]) {
    const p = { x: 15.3, z: -168.4, y: 1.4, t, h, w };
    for (const out of [0, 0.03]) {
      const b = { position: [], normal: [], uv: [], index: [] };
      appendPostHull(b, p, out);
      assert.equal(b.position.length, 24 * 3);
      assert.equal(b.index.length, 12 * 3);
      assert.equal(b.normal.length, 24 * 3);
      assert.equal(b.uv.length, 24 * 2);
      assert.ok(b.uv.every(v => v >= 0 && v <= 1));
      const v = Array.from({ length: 24 }, (_, i) => b.position.slice(3*i, 3*i+3));
      for (const [x,y,z] of v) {
        const u = (x-p.x)*t[0] + (z-p.z)*t[1];
        const q = -(x-p.x)*t[1] + (z-p.z)*t[0];
        assert.ok(Math.abs(Math.abs(u) - w/2 - out) < 1e-10);
        assert.ok(Math.abs(Math.abs(q) - w/2 - out) < 1e-10);
        assert.ok(Math.abs(y - (p.y-0.2-out)) < 1e-10 || Math.abs(y - (p.y+h+out)) < 1e-10);
      }
      for (let i=0; i<b.index.length; i+=3) {
        const [a,c,d] = b.index.slice(i,i+3).map(j=>v[j]);
        const u=c.map((e,j)=>e-a[j]), q=d.map((e,j)=>e-a[j]);
        const cross=[u[1]*q[2]-u[2]*q[1],u[2]*q[0]-u[0]*q[2],u[0]*q[1]-u[1]*q[0]];
        const n=b.normal.slice(b.index[i]*3,b.index[i]*3+3);
        assert.ok(cross.reduce((s,e,j)=>s+e*n[j],0)>0);
      }
      appendPostHull(b,p,out);
      assert.equal(b.position.length, 48*3);
      assert.ok(b.index.slice(36).every(i=>i>=24&&i<48));
    }
  }
});

test('以世界座標分區，負座標及跨越邊界一致', () => {
  assert.equal(postChunkKey({x:0,z:0}), '0,0');
  assert.equal(postChunkKey({x:POST_CHUNK-0.001,z:-0.001}), '0,-1');
  assert.equal(postChunkKey({x:POST_CHUNK,z:-POST_CHUNK-0.001}), '1,-2');
});
