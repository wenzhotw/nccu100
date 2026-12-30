// ai:check、ai:find 本身的測試。只建一次模型，其餘用小資料。
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { compare } from './ai/compare.mjs';
import { diff, explainErrors, questionErrors } from './ai/content.mjs';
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

test('柱身、柱帽與碰撞要同步，別棟同座標的碰撞不能代替', () => {
  const body = x => part('甲樓', x, 2, '身'), cap = x => part('甲樓', x, 2, '帽'), w = x => wall('甲樓', x, 2);
  const a = snap([body(1), cap(1)], [w(1)]);
  const problems = (parts, walls) => compare(a, snap(parts, walls)).lagging;
  for (const [why, parts, walls] of [
    ['只移柱身', [body(3), cap(1)], [w(1)]],
    ['留下柱帽', [body(3), cap(1)], [w(3)]],
    ['只移碰撞', [body(1), cap(1)], [w(3)]],
    ['只刪碰撞', [body(1), cap(1)], []],
    ['搬移後漏掉碰撞', [body(3), cap(3)], []],
    ['碰撞位置偏差', [body(3), cap(3)], [w(3.004)]],
    ['別棟同座標', [body(3), cap(3)], [wall('乙樓', 3, 2)]],
  ]) assert.ok(problems(parts, walls).length, why);
  assert.deepEqual(problems([body(3), cap(3)], [w(3)]), []);
  assert.deepEqual(problems([], []), []);
  assert.deepEqual(problems([body(1), cap(1), part('甲樓', 7, 2, '裝飾')], [w(1)]), []);
});

test('共用函式即使九成零件屬於同一棟，兩邊都要看得到共用者', () => {
  const parts = Array.from({ length: 9 }, (_, i) => part('甲樓', i, 0));
  const single = drawnBy(snap(parts, []), '甲樓')[0];
  assert.equal(single.own, true);
  assert.deepEqual(single.others, []);
  const wallOnly = drawnBy(snap(parts, [wall('乙樓', 0, 2)]), '甲樓')[0];
  assert.equal(wallOnly.own, false);
  assert.deepEqual(wallOnly.others, ['乙樓']);
  const shared = snap([...parts, part('乙樓', 0, 2)], []);
  for (const [name, other] of [['甲樓', '乙樓'], ['乙樓', '甲樓']]) {
    const [fn] = drawnBy(shared, name);
    assert.equal(fn.own, false);
    assert.deepEqual(fn.others, [other]);
  }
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

test('指定題目按題號查核，原文相同、順序不同也不會放過錯題', () => {
  const file = 'src/content/baozhong-minigames.json';
  const games = (first, second) => ({ games: [{ booth: 'D26', advanced: {
    explain: [1, 0].map(question => ({ question, text: question ? second : first, trace: { quote: '同文' } })),
  } }] });
  const changes = (first, second) => diff(games('同文', '同文'), games(first, second)).map(c => ({ file, ...c }));
  const check = edits => questionErrors(edits, 'D26', 1);
  const right = changes('新解說', '同文');
  const quote = { file, path: 'games[D26].advanced.explain[題1].trace.quote', from: '同文', to: '新引文' };
  assert.deepEqual(check(right), []);
  assert.deepEqual(check([...right, quote]), []);
  for (const edits of [
    [], [quote], changes(' 同文 ', '同文'), changes('同文', '新解說'), changes('新解說', '新解說'),
    [...right, { ...quote, path: 'games[D26].advanced.explain[題1].trace.path' }],
    [...right, { ...quote, path: 'games[D27].advanced.explain[題1].text' }],
    [...right, { ...quote, file: 'src/content/baozhong.json' }],
  ]) assert.ok(check(edits).length, JSON.stringify(edits));
});

const find = (...args) => execFileSync(process.execPath, ['scripts/ai/find.mjs', ...args], { cwd: root, encoding: 'utf8', stdio: 'pipe' }).trim();
test('完整查詢保留題目和答案，精簡查詢仍指出解說位置、原題限制與題號', () => {
  const full = find('D26', '第1題'), brief = find('日文系', '第1題', '--brief');
  assert.match(full, /題目：.*\n答案：/);
  assert.match(full, /解說位置/);
  assert.match(brief, /原題 .*鎖定/);
  assert.match(brief, /baozhong-minigames\.json \/games\/\d+\/advanced\/explain\/\d+/);
  assert.match(brief, /trace\.quote/);
  for (const result of [full, brief]) assert.match(result, /ai:check -- D26 第1題$/);
  assert.ok(brief.length < full.length);
  assert.match(find('--brief', 'D26', '第２題'), /ai:check -- D26 第2題$/);
  assert.match(find('--brief', 'D26'), /ai:check -- D26$/);
});

test('精簡查詢不猜測無效題號或重名建築', () => {
  for (const args of [['D26', '第-1題'], ['D26', '第1.5題'], ['D26', '第99題'], ['莊敬內舍'], ['沒有這棟']])
    assert.throws(() => find('--brief', ...args), e => e.status === 2 && !e.stdout.includes('ai:check'));
});

test('實際模型：立面名稱沒有對錯牆，大勇樓由自己的資料夾畫出', () => {
  const now = current();
  assert.deepEqual(now.faceErrors, []);
  const own = drawnBy(now, '大勇樓').filter(g => g.own);
  assert.ok(own.length); assert.ok(own.every(g => g.file.startsWith('walk/buildings/dayong-hall/')), own.map(g => g.file).join());
});

test('精簡查詢優先列出大勇樓外柱參數與碰撞，位置由當前檔案取得', () => {
  const brief = find('--brief', 'B23', '柱');
  const file = brief.split('\n')[1];
  assert.match(file, /walk\/buildings\/dayong-hall\/entrance\.js$/);
  const src = fs.readFileSync(path.join(root, file), 'utf8').split('\n');
  const spans = [...brief.matchAll(/^L(\d+)-(\d+) /gm)].map(([, start, end]) => src.slice(start - 1, +end).join('\n'));
  assert.ok(spans.some(s => s.includes('offset:')));
  assert.ok(spans.some(s => s.includes('W(') && s.includes('碰撞')));
  assert.match(brief, /ai:check -- B23$/);
  assert.ok(brief.length < 320, brief);
});

test('共用程式保留警示，新聞館查詢不會把相鄰的集英樓當成命中', () => {
  assert.match(find('四維堂', 'hallRoof', '--brief'), /hallRoof.*也用於.*風雩樓/);
  assert.doesNotMatch(find('--brief', 'B25', '屋頂'), /集英樓各翼/);
  assert.match(find('--brief', 'B23', '沒有這個關鍵字'), /無法確認命中.*--brief/);
});

test('共用函式兩次呼叫之間的其他建築，不列為精簡查詢命中', () => {
  for (const code of ['B21', 'B22']) {
    const result = find('--brief', code, '柱');
    assert.doesNotMatch(result, /東側門|整列黃柱/);
    assert.match(result, new RegExp(`ai:check -- ${code}$`));
  }
  assert.doesNotMatch(find('--brief', 'B06', '階梯'), /法學院與游泳館間的草地斜徑/);
});
