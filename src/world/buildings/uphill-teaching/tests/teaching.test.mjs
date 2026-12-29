// 山上校區教學區：高低落差、每棟建築前都走得到、出入口座標。
import test from 'node:test';
import assert from 'node:assert/strict';
import { FOOT, GATE, PADS, PATHS, ROADS, SPAWN, STATUE, STOP, W, Y } from '../layout.js';
import { along, blocked, heightAt, insidePoly, onLine, polyDistance, roadSurface, walkable, walkHeightAt, walkSurfaceQuads } from '../terrain.js';

test('主路從橋頭爬到山頂再下到銅像，跟實際海拔的起伏一致', () => {
  const pts = along(ROADS.find(r => r.id === '環山一道'), 1), top = Math.max(...pts.map(p => p.y));
  assert.ok(pts[0].y < 2 && top > 22 && pts.at(-1).y < top - 4, `${pts[0].y} ${top} ${pts.at(-1).y}`);
  for (let i = 1; i < pts.length; i++) assert.ok(Math.abs(pts[i].y - pts[i - 1].y) / Math.max(0.1, pts[i].s - pts[i - 1].s) < 0.22);
});
test('從出發點走得到每一塊可走的平臺', () => {
  const s = W([SPAWN.x, SPAWN.z]).map(v => Math.round(v * 2)), seen = new Set([s.join()]), q = [s];
  while (q.length) { const [a, b] = q.pop(), h = heightAt(a / 2, b / 2); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [a + i, b + j], k = n.join(); if (seen.has(k) || !walkable(n[0] / 2, n[1] / 2) || blocked(n[0] / 2, n[1] / 2) || heightAt(n[0] / 2, n[1] / 2) - h > 0.5) continue; seen.add(k); q.push(n); } }
  for (const p of PADS.filter(p => p.walk)) { let hit = 0; for (const k of seen) { const [a, b] = k.split(',').map(Number); if (insidePoly(p.poly, -a / 2, -b / 2)) hit++; } assert.ok(hit > 20, `${p.id} 只走得到 ${hit} 格`); }
});
test('出發點、公車站在路上，且離下山的出口夠遠，不會一進來就彈回去', () => {
  for (const p of [SPAWN, STOP]) { const g = W([p.x, p.z]); assert.ok(walkable(...g) && !blocked(...g)); }
  assert.ok(Math.hypot(SPAWN.x - GATE.x, SPAWN.z - GATE.z) > 5);
});
test('道路不穿過建築，銅像臺階一階一階往上', () => {
  for (const r of [...ROADS, ...PATHS]) for (const p of along(r, 1)) for (const [k, f] of Object.entries(FOOT)) assert.ok(polyDistance(f, -p.x, -p.z) > 0.2, `${r.id} 穿過 ${k}`);
  const g = d => heightAt(...W([STATUE.x + d, STATUE.z]));
  assert.ok(g(0) > g(4.4) && g(4.4) > g(5.3) && g(0) - Y(STATUE.y) > 1);
});

test('車道全寬、接縫與地形保持一致，路肩不切入建築', () => {
  for (const road of ROADS) {
    // 每一片柏油都要落在同一個地形平面上。檢查對角線與四邊，含原本會露出草地的轉角。
    for (const { quad } of roadSurface(road).patches) {
      const [x, y, z] = quad[0], lift = y - heightAt(x, z);
      assert.ok(lift > 0.03 && lift < 0.1, road.id);
      for (let i = 0; i < 4; i++) {
        const p = quad[i], q = quad[(i + 1) % 4];
        for (const other of [q, quad[0]]) {
          const h = heightAt((p[0] + other[0]) / 2, (p[2] + other[2]) / 2);
          assert.ok(Math.abs((p[1] + other[1]) / 2 - h - lift) < 0.002, road.id);
        }
        // 支路是平頭收尾，直接量鋪面到外牆的距離，保留 24 公分路緣石的位置。
        for (const [id, poly] of Object.entries(FOOT)) {
          assert.ok(polyDistance(poly, -p[0], -p[2]) > 0.24, `${road.id} 的路緣侵入 ${id}`);
        }
      }
    }
  }
});

test('國際大樓和藝文中心的步道與踏板止於路緣外', () => {
  const entries = ['季陶樓停車場', '國際大樓往藝文中心', '藝文中心階梯', '百年廣場階梯', '禮堂前階梯'];
  for (const id of entries) {
    const segments = walkSurfaceQuads().filter(o => o.id === id);
    assert.ok(segments.length, id);
    for (const { quad } of segments) for (const [x, , z] of quad) for (const r of ROADS) {
      assert.ok(onLine(r, -x, -z)[0] >= r.hw, `${id} 侵入${r.id}（${x}, ${z}）`);
    }
  }
});

test('階梯踏面兩端與中間不被山坡蓋住', () => {
  const stairs = new Set(PATHS.filter(p => p.step).map(p => p.id));
  for (const { id, quad } of walkSurfaceQuads()) {
    if (!stairs.has(id)) continue;
    for (let i = 0; i < 4; i++) {
      const a = quad[i], b = quad[(i + 1) % 4];
      for (const t of [0, 0.25, 0.5, 0.75]) {
        const [x, y, z] = a.map((v, k) => v + (b[k] - v) * t);
        // 前後踏板重疊時，以較高的那一階為準。
        assert.ok(Math.max(y, walkHeightAt(x, z)) > heightAt(x, z) + 0.001, `${id}（${x}, ${z}）`);
      }
    }
  }
});
