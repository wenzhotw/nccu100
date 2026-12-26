import test from 'node:test';
import assert from 'node:assert/strict';
import { isVersionOnly, parseChanges, selectScope, resolveRooms, smokeVerdict } from './smoke-scope.mjs';

const manifest = version => JSON.stringify({ name: 'nccu100', version, scripts: { test: 'node test.js' } });
const lock = version => JSON.stringify({ name: 'nccu100', version, packages: { '': { name: 'nccu100', version }, 'node_modules/x': { version: '1.0.0' } } });
const html = version => '<button id="go">start</button><div class="ver">v' + version + '</div>';
const versions = {
  'package.json': { before: manifest('2.20.0'), after: manifest('2.21.0') },
  'package-lock.json': { before: lock('2.20.0'), after: lock('2.21.0') },
  'index.html': { before: html('2.20'), after: html('2.21') }
};
const pair = file => versions[file] || { before: 'const x = 1;', after: 'const x = 2;' };
const mod = (...paths) => paths.map(file => ({ status: 'M', file }));
const known = ['business-1f', 'dah-hsian', 'dah-hsian-2f', 'dah-hsian-hotpot', 'gym', 'siwei-hall', 'swimming-hall', 'uphill-campus', 'anjiu', 'uphill-teaching'];
test('版本檔只改版本欄位可分類，但任何其他實質變更全跑', () => {
  for (const file of Object.keys(versions)) assert.ok(isVersionOnly(file, pair(file).before, pair(file).after));
  assert.equal(selectScope(mod(...Object.keys(versions)), pair).rooms, 'none');
  for (const file of Object.keys(versions)) {
    const v = pair(file);
    const after = file === 'index.html'
      ? v.after.replace('start', '開始')
      : file === 'package.json' ? v.after.replace('node test.js', 'node another.js') : v.after.replace('1.0.0', '2.0.0');
    assert.equal(selectScope(mod(file), () => ({ before: v.before, after })).rooms, 'all');
  }
  assert.equal(isVersionOnly('package-lock.json', lock('2.20.0'), lock('2.21.0').replace('"version":"2.21.0"}', '"version":"2.20.0"}')), false);
  assert.equal(isVersionOnly('index.html', html('2.20') + html('2.20'), html('2.21') + html('2.21')), false);
});
test('#144 真實路徑類型：版本號雖可忽略，main.js 與 ground.js 仍使範圍全量', () => {
  const changed = mod(...Object.keys(versions), 'scripts/downhill-edges.test.mjs',
    'src/main.js','src/world/buildings/law-education-route/index.js','src/world/buildings/zhinan-street/braised.js',
    'src/world/buildings/zhinan-street/streetscape.js','src/world/terrain/ground.js','src/world/terrain/outer-roads.js','src/world/terrain/zhinan-road.js');
  assert.equal(selectScope(changed, pair).rooms, 'all');
  assert.equal(selectScope(mod(...Object.keys(versions), 'src/main.js'), pair).rooms, 'all');
  assert.equal(selectScope(mod(...Object.keys(versions), 'src/world/terrain/ground.js'), pair).rooms, 'all');
});
test('只有已驗證獨立戶外改動可不跑房間；不同區域取聯集', () => {
  assert.equal(selectScope(mod(...Object.keys(versions), 'src/world/buildings/zhinan-street/braised.js'), pair).rooms, 'none');
  assert.equal(selectScope(mod('src/world/buildings/dah-hsian/map.js'), pair).rooms, 'dah-hsian,dah-hsian-2f,dah-hsian-hotpot');
  assert.equal(selectScope(mod('src/world/buildings/uphill-campus/map.js','src/world/buildings/gym/interior.js'), pair).rooms, 'anjiu,gym,uphill-campus');
  assert.equal(selectScope(mod('src/world/terrain/fengyu-corridor.js'), pair).rooms, 'siwei-hall,uphill-teaching');
  assert.equal(selectScope(mod('src/world/terrain/river.js'), pair).rooms, 'uphill-teaching');
  assert.equal(selectScope(mod('src/world/buildings/zhinan-street/index.js'), () => ({before:'const x = 1;',after:'const interior = {};'})).rooms, 'all');
});
test('未分類、改名、刪除、新增、分類錯誤、壞設定一律全跑', () => {
  for (const changes of [
    mod('src/unknown.js'), mod('src/core/unknown.js'), mod('scripts/smoke.mjs'),
    [{status:'D',file:'src/world/buildings/gym/interior.js'}],
    [{status:'R100',file:'src/world/terrain/zhinan-road.js'}],
    [{status:'A',file:'src/world/buildings/zhinan-street/new.js'}], []
  ]) assert.equal(selectScope(changes, pair).rooms, 'all');
  assert.equal(selectScope(mod('package.json'), () => { throw Error('git show failed'); }).rooms, 'all');
  assert.equal(selectScope(mod('src/world/terrain/zhinan-road.js'), pair, {knownRooms:['x'],fullPatterns:[],rules:[{pattern:'src/world/terrain/zhinan-road.js',rooms:['unknown'],reason:'bad'}]}).rooms, 'all');
});
test('NUL 路徑解析能辨認不尋常檔名和 rename/delete', () => {
  assert.deepEqual(parseChanges('M\0a b\0R100\0old\0new\0D\0removed\0'), [{status:'M',file:'a b'},{status:'R100',file:'new'},{status:'D',file:'removed'}]);
  assert.deepEqual(parseChanges(''), []);
  assert.throws(() => parseChanges('R100\0old\0'));
});
test('實際房間新增、刪除、選錯或設定缺失不會被靜默略過', () => {
  assert.deepEqual(resolveRooms(known, undefined).ids, known);
  assert.deepEqual(resolveRooms(known, 'all').ids, known);
  assert.deepEqual(resolveRooms(known, 'none').ids, []);
  assert.deepEqual(resolveRooms(known, 'anjiu').ids, ['uphill-campus','anjiu']);
  assert.deepEqual(resolveRooms(known, 'dah-hsian-hotpot').ids, ['dah-hsian','dah-hsian-hotpot']);
  assert.deepEqual(resolveRooms(known, 'unknown').ids, known);
  const future = [...known, 'new-room'];
  assert.deepEqual(resolveRooms(future, 'none').ids, future);
  assert.deepEqual(resolveRooms(known.slice(1), 'none').ids, known.slice(1));
  assert.deepEqual(resolveRooms(known, 'none', null).ids, known);
});
test('門檻必須等待四個預定工作皆成功，failure/cancelled/skipped/missing 都失敗', () => {
  const success = {quick:'success','smoke-campus':'success','smoke-baozhong':'success','actor-parts-browser':'success'};
  assert.equal(smokeVerdict(success), true);
  for (const name of Object.keys(success)) for (const state of ['failure','cancelled','skipped',undefined]) assert.equal(smokeVerdict({...success,[name]:state}), false);
  assert.equal(smokeVerdict({}), false);
});
