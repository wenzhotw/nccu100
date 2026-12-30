// 階梯的中線可走之外，外緣也不能一步翻上高台。
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { isPositionClear } from '../../../../core/collision.js';
import { heightAt } from '../terrain.js';
import { hillColliders, hillRails, hillsideGeometry, stairBoxes } from '../hillside-model.js';
import { zq10Colliders } from '../zq10-model.js';
import { roadGap } from '../roads.js';

test('好漢坡和十舍的側面有實體保護，扶手收在車道外', () => {
  const colliders = [...hillColliders(), ...zq10Colliders()];
  const free = (x, z) => isPositionClear({ x, y: heightAt(x, z), z }, 0.4, { colliders, validate: () => true });
  for (const [x, z] of [[-51.35, -22], [-43.75, -41.6], [-37.75, -45.6], [61.05, -28.1]]) {
    assert.ok(!free(x, z), `能從側面穿越擋牆或扶手（${x}，${z}）`);
  }
  assert.ok(free(-61.84, -9.37), '上端扶手擋住五六舍前道路');
  for (const r of hillRails().filter(r => r.kind === 'stair' && r.b.x < -56)) {
    assert.ok(Math.min(roadGap(r.a.x, r.a.z), roadGap(r.b.x, r.b.z)) >= 0.45);
  }
  for (const x of [-47.35, -46.5]) {
    for (let z = -31; z < -29; z += 0.05) {
      assert.ok(Math.abs(heightAt(x, z + 0.05) - heightAt(x, z)) <= 0.301, '折角平台一次高出兩階');
    }
  }
});

test('好漢坡兩端、十舍草坡及西側緩坡的地面與腳底一致', () => {
  const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0);
  const surfaces = hillsideGeometry().grass.map(g => new THREE.Mesh(g));
  const step = new THREE.BoxGeometry();
  for (const b of stairBoxes()) {
    const obj = new THREE.Mesh(step);
    obj.position.set(b.x, b.y, b.z);
    obj.rotation.y = b.rot;
    obj.scale.set(b.length, b.height, b.width);
    obj.updateMatrixWorld();
    surfaces.push(obj);
  }
  for (const [x, z] of [[-51.35, -22], [-43.75, -41.6], [-43.703, -42.103], [-48.503, -23.303],
    [-15.103, -21.703], [-15.503, -20.903], [61.05, -28.08], [-91.75, 55.85], [-94.303, 54.697]]) {
    ray.set(new THREE.Vector3(x, 30, z), down);
    const hit = ray.intersectObjects(surfaces, false)[0];
    assert.ok(hit && Math.abs(hit.point.y - heightAt(x, z)) <= 0.05, `地表缺面或高度不合（${x}，${z}）`);
  }
  assert.ok(Math.abs(heightAt(-91.75, 55.85) - heightAt(-91.75, 55.8)) < 0.05);
});
