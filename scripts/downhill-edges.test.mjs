/** 山下校區邊緣（v2.20）：道路、溪流、橋、側門的相對位置，之後有人改座標時不會又跑掉。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CREEK_ROAD, DUXIAN, JINGMEI, JIXIAN, MAP_BOUNDS, RIV, SIDE_ROAD, WEST_LANE, WEST_ROAD, onLine } from '../src/world/layout.js';
import { PLACED } from '../src/world/buildings/zhinan-street/layout.js';
import { readFileSync } from 'node:fs';

test('側門正對 147 巷：左全家、右 7-ELEVEN，路直通濟賢橋', () => {
  const lane = PLACED.find(u => u.braised), i = PLACED.indexOf(lane);
  assert.ok(Math.abs(lane.x - SIDE_ROAD.x) < 1.5, `巷口 ${lane.x}`);
  assert.match(PLACED[i - 1].name, /全家/); assert.match(PLACED[i + 1].name, /統一超商/);
  assert.equal(JIXIAN.x, SIDE_ROAD.x);
});
test('西側道路繞著體育館轉彎，沒有直角', () => {
  for (let i = 1; i + 1 < WEST_ROAD.length; i++) { const [a, b, c] = [WEST_ROAD[i - 1], WEST_ROAD[i], WEST_ROAD[i + 1]], u = Math.atan2(b[1] - a[1], b[0] - a[0]), v = Math.atan2(c[1] - b[1], c[0] - b[0]); assert.ok(Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u))) < 0.5, `轉折 ${b}`); }
  assert.deepEqual(CREEK_ROAD.at(-1), WEST_ROAD[0]); assert.ok(onLine(WEST_ROAD, ...WEST_LANE.at(-1))[0] < 0.1);
});
test('兩條溪匯合，兩座橋都跨過指南溪', () => {
  assert.ok(onLine(JINGMEI, ...RIV.at(-1))[0] < 22);
  for (const b of [JIXIAN, DUXIAN]) { assert.ok(onLine(RIV, b.x, (b.z0 + b.z1) / 2)[0] < 4); assert.ok(onLine(CREEK_ROAD, b.x, b.z0)[0] < 3.5); }
  assert.ok(MAP_BOUNDS.x1 > JINGMEI[3][0]);
});
test('擋路的 NPC 站在橋頭，台詞齊全', () => {
  const { guards } = JSON.parse(readFileSync(new URL('../src/content/closures.json', import.meta.url), 'utf8')); assert.equal(guards.length, 2);
  const j = guards.find(g => g.id === 'jixian-guard'); assert.ok(Math.abs(j.home.x - JIXIAN.x) < 1 && Math.abs(j.home.z - JIXIAN.z0) < 3);
  for (const g of guards) assert.ok(g.dialog[0].lines.length >= 2);
});
test('風雨走廊從四維堂連到渡賢橋，路爬到橋面一樣高', () => {
  const read = f => readFileSync(new URL('../src/world/terrain/' + f, import.meta.url), 'utf8');
  assert.match(read('fengyu-corridor.js'), /\[17, -104\.4\], \[17, -161\.4\]/);          // 接在 siwei-hall/corridor.js 的南端（z = -104）
  assert.match(read('river.js'), /carBridge\(DUXIAN, '渡賢橋', TOP, 0\)/);             // 橋面高度和坡頂是同一個值
  assert.ok(onLine(RIV, 35, -174.7)[0] > 11, '走廊和溪岸之間要留得下路堤');
});
test('側門往右、靠學校這一側是莊敬內舍，不是空地', () => {
  const src = readFileSync(new URL('../src/world/buildings/zhuangjing-inner/index.js', import.meta.url), 'utf8');
  for (const k of ['W', 'M', 'E']) { const m = src.match(new RegExp(`\\b${k} = \\{ x0: (-?[\\d.]+), x1: (-?[\\d.]+), z0: (-?[\\d.]+), z1: (-?[\\d.]+)`)).slice(1).map(Number);
    assert.ok(m[0] < m[1] && m[1] < SIDE_ROAD.x - SIDE_ROAD.hw - 4, `${k} 棟壓到側門的路`); assert.ok(m[3] < 10 && m[2] > -25, `${k} 棟要在指南路人行道和一舍之間`); }
});
