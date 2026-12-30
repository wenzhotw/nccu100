// ai:check、ai:find 本身的測試。只建一次模型，其餘用小資料。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { compare } from './ai/compare.mjs';
import { diff, explainErrors } from './ai/content.mjs';
import { drawnBy } from './ai/find.mjs';
import { format } from './ai/format-base.mjs';
import { root } from './ai/model.mjs';
import { BASE, resolve } from './ai/names.mjs';
import { current } from './ai/snapshot.mjs';

const part = (name, x, z, shape = 'a', skin = 's') => [name, name, `${shape} ${x} ${z}`, skin, x, 1, z, 0];
const wall = (name, x, z) => [name, name, `${x} ${z}`, x, z, 0];
const snap = (parts, walls, floors = {}) => ({ parts, walls, floors, frames: [[['walk/a.js', 3, 'porch']]] });

test('base.json 一棟一行，資料可還原', () => {
  const file = fs.readFileSync(path.join(root, BASE), 'utf8'), data = JSON.parse(file);
  assert.equal(file, format(data), '請跑 node scripts/ai/format-base.mjs');
  assert.equal(JSON.stringify(JSON.parse(format(data))), JSON.stringify(data));
  for (const b of data.buildings) assert.equal(file.split('\n').filter(l => l.startsWith('{') && l.includes(`"code":"${b.code}"`)).length, 1);
});

test('名稱解析：代號、簡稱、重名', () => {
  for (const [word, code] of [['大勇樓', 'B23'], ['b23', 'B23'], ['dayong-hall', 'B23'], ['商院', 'B08'], ['日文系', 'D26'], ['心理學系', 'D33']]) assert.deepEqual(resolve(word).map(e => e.code), [code], word);
  assert.ok(resolve('莊敬內舍').length > 1);
  assert.equal(resolve('沒有這棟').length, 0);
});

test('只移柱子沒移碰撞會被指出來', () => {
  const a = snap([part('甲樓', 1, 2), part('乙樓', 9, 9)], [wall('甲樓', 1, 2)]);
  const lag = compare(a, snap([part('甲樓', 3, 2), part('乙樓', 9, 9)], [wall('甲樓', 1, 2)]));
  assert.equal(lag.lagging.length, 1); assert.deepEqual(lag.groups.map(g => [g.name, g.parts, g.walls]), [['甲樓', 1, 0]]);
  const both = compare(a, snap([part('甲樓', 3, 2), part('乙樓', 9, 9)], [wall('甲樓', 3, 2)]));
  assert.equal(both.lagging.length, 0); assert.equal(both.groups[0].walls, 1);
});

test('只換顏色或只改高度也看得到，完全相同則沒有結果', () => {
  const a = snap([part('甲樓', 1, 2)], [], { 甲樓: 'x' });
  assert.deepEqual(compare(a, a).groups, []);
  const skin = compare(a, snap([part('甲樓', 1, 2, 'a', 't')], [], { 甲樓: 'x' })).groups[0];
  assert.deepEqual([skin.parts, skin.skins], [0, 1]);
  assert.equal(compare(a, snap([part('甲樓', 1, 2)], [], { 甲樓: 'y' })).groups[0].floor, true);
});

test('內容比對用 id 對應，解說題號重複與超出範圍會報錯', () => {
  assert.deepEqual(diff({ g: [{ booth: 'D01', t: 1 }, { booth: 'D02', t: 1 }] }, { g: [{ booth: 'D01', t: 1 }, { booth: 'D02', t: 2 }] }).map(d => d.path), ['g[D02].t']);
  const content = { booths: [{ id: 'D26', quiz: { questions: [{}, {}] } }] }, games = (...q) => ({ games: [{ booth: 'D26', advanced: { explain: q.map(question => ({ question, text: '字' })) } }] });
  assert.deepEqual(explainErrors(content, games(0, 1)), []);
  assert.equal(explainErrors(content, games(0, 0)).length, 1);
  assert.equal(explainErrors(content, games(2)).length, 1);
});

test('實際模型：立面名稱沒有對錯牆，已搬出的各棟由自己的資料夾畫出', () => {
  const now = current();
  assert.deepEqual(now.faceErrors, []);
  for (const [name, id] of [['大勇樓', 'dayong-hall'], ['大智樓', 'dazhi-hall'], ['新聞館', 'journalism-hall'], ['風雩樓', 'fengyu-hall']]) {
    const own = drawnBy(now, name).filter(g => g.own && g.file.startsWith(`walk/buildings/${id}/`));
    assert.ok(own.reduce((n, g) => n + g.count, 0) > 100, `${name} 應由 walk/buildings/${id}/ 畫出`);
  }
});
