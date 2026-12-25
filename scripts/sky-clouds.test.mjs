// 天空：雲的形狀每次都一樣、不會畫出貼圖範圍，開頭畫面從第一刻就藏好遊戲介面。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { FAR, NEAR, cloudPuffs } from '../src/world/environment/clouds.js';

const sun = new THREE.Vector3(0.72, 0.6, 0.34).normalize();

test('雲的圓團固定、數量有上限，而且都在貼圖的仰角範圍內', () => {
  const a = cloudPuffs(sun), b = cloudPuffs(sun);
  assert.deepEqual(a, b);
  assert.ok(a.far.length + a.near.length < 60000, `圓團太多：${a.far.length + a.near.length}`);
  for (const [list, band] of [[a.far, FAR], [a.near, NEAR]]) {
    const top = Math.max(...list.map(p => p.el + p.r)), low = Math.min(...list.map(p => p.el - p.r * 0.5));
    assert.ok(top < band.el1, `雲頂 ${top.toFixed(1)} 度會被切平`);
    if (band === NEAR) assert.ok(low > band.el0, `雲底 ${low.toFixed(1)} 度會被切平`);
  }
});

test('開頭畫面在程式載入前就是標題與載入中狀態', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<body class="title loading">/);
  assert.match(fs.readFileSync(new URL('../src/core/loop.js', import.meta.url), 'utf8'), /classList\.remove\('loading'\)/);
});
