/** 橫跨接縫查詢實際三角面，補足沿道路中線與邊線的通行檢查。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { roadMarks, roadSurfaces } from '../road-model.js';
import { heightAt } from '../terrain.js';

const surfaces = roadSurfaces();
const { marks, gutters } = roadMarks(surfaces);
const paving = [surfaces.flat, surfaces.slope].map(g => new THREE.Mesh(g));
const edges = [...paving, new THREE.Mesh(gutters)];
const lines = [new THREE.Mesh(marks)];

function top(objects, x, z) {
  const ray = new THREE.Raycaster(new THREE.Vector3(x, 30, z), new THREE.Vector3(0, -1, 0));
  const hit = ray.intersectObjects(objects, false)[0];
  assert.ok(hit, '缺面（' + x + '，' + z + '）');
  return hit.point.y;
}

test('十舍短支路兩側都有柏油，九舍坡頂斜接面全寬不透空', () => {
  for (const [x, z] of [[70.42, -5.82], [70.5125, -5.6875], [70.55, -5.70], [75.55, -5.70]]) {
    assert.ok(Math.abs(top(paving, x, z) - 15.03) < 1e-4);
  }
  for (let i = 0; i <= 50; i++) {
    const x = -0.46 + 2.21 * i / 50, z = -34.79 + 1.73 * i / 50;
    assert.ok(Math.abs(top(paving, x, z) - 15.03) < 0.01);
  }
});

test('九舍坡道內彎斜接線兩側的柏油跟著腳底，轉角不會浮起二十公分', () => {
  for (const [x, z] of [[-9.03351, -19.31838], [-9.01343, -19.32193], [-10.49229, -19.84191]]) {
    assert.ok(Math.abs(top(paving, x, z) - heightAt(x, z)) < 0.06, '斜接面與腳底錯位');
  }
});

test('九舍坡腳兩側的落腳高度連續，西側路緣平順接回路面', () => {
  for (const [x, z, dx, dz] of [[-14.8525, -11, 0.005, 0], [-8.55, -10.75, 0, -0.05]]) {
    assert.ok(Math.abs(heightAt(x, z) - heightAt(x + dx, z + dz)) < 0.02);
  }
  const z = -11.0725;
  for (let i = 0; i <= 40; i++) {
    const x = -15.5 + i * 0.02;
    assert.ok(Math.abs(top(edges, x, z) - heightAt(x, z)) < 0.05);
  }
});

test('髮夾彎與九舍坡道標線貼著最上層柏油，路緣與圓弧交界無落差', () => {
  for (const [x, z] of [[-96.58, 31.74], [-95.38, 34.66], [-77.82, 58.61], [-13.74, -22.38]]) {
    const gap = top(lines, x, z) - top(paving, x, z);
    assert.ok(gap > 0 && gap < 0.05, '標線落差 ' + gap);
  }
  for (const [x, z, dx, dz] of [[-77.8225, 57.6175, 0.005, 0], [-94.0275, 29.7625, 0, 0.005]]) {
    assert.ok(Math.abs(top(edges, x, z) - top(edges, x + dx, z + dz)) < 0.03);
  }
});
