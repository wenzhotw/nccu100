import test from 'node:test';
import assert from 'node:assert/strict';
import { LAYOUT, SHANJU } from '../layout.js';
import { DORMS } from '../dorms-model.js';
import { heightAt, projectToPath } from '../terrain.js';
import { SPECIES, crownLumps, planting } from '../trees.js';

test('安九的兩棵樹幹在棚緣以外，九舍西北側的林木和高牆保持距離', () => {
  const { trees } = planting();
  const row = trees.filter(t => t.species === 'camphor' && t.x > 14 && t.x < 30 && Math.abs(t.z) < 1);
  assert.equal(row.length, 2);
  for (const t of row) {
    const wall = Math.sqrt(projectToPath(t.x, t.z, [[8.8, -2.6], [30.4, -3.1]]).distance);
    assert.ok(wall - SPECIES[t.species].trunk[1] * t.s > 2.88, '樹幹穿過橘色棚緣');
  }
  const grove = trees.filter(t => t.species === 'forest' && t.x > -12 && t.x < -4 && t.z > -50 && t.z < -36);
  assert.ok(grove.length > 0);
  for (const t of grove) for (const [dx, dz] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
    assert.ok(Math.abs(heightAt(t.x + dx, t.z + dz) - t.y) < 1, '樹幹切入平台邊緣');
  }
});

test('近遠景葉叢都避開五至八舍冷氣和山居西側圓弧陽台', () => {
  const { trees } = planting();
  const walls = DORMS.map(d => LAYOUT.buildings.find(b => b.osm === d.osm).pts);
  for (const l of crownLumps()) {
    const t = trees[l.tree];
    if (t?.species !== 'camphor') continue;
    // 考慮葉叢外擴、近景描邊及遠景放大。
    const r = 1.2 * (l.rx + (l.trimmed ? 0.055 : 0.22));
    for (const pts of walls) {
      assert.ok(projectToPath(l.x, l.z, pts).distance > (r + 0.4) ** 2, '樹冠遮住冷氣');
    }
    if (t.x < SHANJU.x0 && t.z > SHANJU.z0 && t.z < SHANJU.z1) {
      assert.ok(l.x + r < SHANJU.x0, '樹冠進入山居西牆');
      assert.ok(Math.hypot(l.x - SHANJU.x0, l.z - 1.2) > 1.32 + r, '樹冠碰到圓弧陽台');
    }
  }
});

test('大草坪對面的櫻花坡混植校方導覽所列的花木', () => {
  const slope = planting().trees.filter(t => t.x > 9 && t.x < 56 && t.z > 12 && t.z < 29);
  for (const species of ['cherry', 'peach', 'plum', 'camellia', 'ceiba']) {
    assert.ok(slope.some(t => t.species === species), SPECIES[species].name);
  }
});
