// node --test src/world/buildings/library/tests/entry.test.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import test from 'node:test';
import '../../../../../tests/characters/register.mjs';
import campusGame from '../../../../../vite.campus65.config.js';
import { libraryRoom } from '../room.js';

// 讓正式版 install.js 裝入與 Vite 相同的山下模型、地面高度和牆面碰撞。
globalThis.__CAMPUS65__ = true;
const plugin = campusGame({ mode: 'production' }).plugins[0];
const source = await plugin.load.call({ addWatchFile() {} }, plugin.resolveId('virtual:campus65'));
const modelUrl = new URL('./campus65.mjs', import.meta.url).href;
const hooks = registerHooks({
  resolve(id, context, next) {
    return id === 'virtual:campus65' ? { url: modelUrl, shortCircuit: true } : next(id, context);
  },
  load(url, context, next) {
    return url === modelUrl ? { source, format: 'module', shortCircuit: true } : next(url, context);
  },
});
try {
  await import('../../../../campus65/install.js');
} finally {
  hooks.deregister();
}

const { fromBase } = await import('../../../../campus65/coords.js');
const { connectRooms } = await import('../../../../campus65/rooms.js');
const { colliders, isPositionClear } = await import('../../../../core/collision.js');
const { heightAt, installBuilding, world, zoneAt } = await import('../../../registry.js');
const { entranceRoom, exitDestination } = await import('../../../../core/room-navigation.js');
const { rooms } = await import('../../../../core/rooms.js');

installBuilding({ id: 'library', name: '中正圖書館', interior: libraryRoom });
const library = world.interiors.library;
// 其他房間只提供 connectRooms 所需的空白登記，不建立其他室內。
connectRooms({
  library, 'siwei-hall': {}, 'business-1f': {}, gym: {}, 'swimming-hall': {}, 'zonghe-library': {},
  'uphill-campus': {}, 'uphill-teaching': {}, 'dah-hsian': {},
});
const { entrance, returnTo, spawn, exit } = library;
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function walk(a, b, floor) {
  const count = Math.ceil(distance(a, b) / .05);
  let steps = 0, y = floor(a.x, a.z);
  for (let i = 0; i <= count; i++) {
    const x = a.x + (b.x - a.x) * i / count, z = a.z + (b.z - a.z) * i / count;
    const prev = y;
    y = floor(x, z, prev);
    assert.ok(isPositionClear({ x, y, z }), `無法站立 ${x}, ${y}, ${z}`);
    assert.ok(Math.abs(y - prev) < .16, `高差過大 ${prev} → ${y}`);
    if (Math.abs(y - prev) > .08) steps++;
  }
  return steps;
}

test('B07 由四維道走上兩段石階進館，離館時面向廣場，可沿原路下樓', () => {
  const plaza = fromBase(108.56, -39);
  assert.equal(entranceRoom(library), null);
  assert.deepEqual(exitDestination(library), { room: null, spawn: returnTo });
  assert.ok(!entrance.auto && !exit.auto);
  assert.equal(walk(plaza, entrance, heightAt), 16);
  assert.equal(walk(returnTo, plaza, heightAt), 16);
  for (const p of [entrance, returnTo]) {
    assert.ok(Math.abs((p.y ?? heightAt(p.x, p.z)) - 2.21) < .001);
  }
  assert.ok(distance(entrance, returnTo) > entrance.r);
  assert.ok(Math.cos(returnTo.face) > .99 && Math.cos(returnTo.yaw) < -.99);
});

test('中圖前庭、石階與進出館平台顯示中正圖書館，過街仍是四維道、商學院', () => {
  for (const p of [entrance, returnTo, fromBase(108.6, -34), fromBase(108.6, -29.7), fromBase(108.6, -26)]) {
    assert.equal(zoneAt(p), '中正圖書館');
  }
  assert.equal(zoneAt(fromBase(108.6, -39)), '四維道');
  assert.equal(zoneAt(fromBase(112.75, -44.12)), '四維道');
  assert.equal(zoneAt(fromBase(112.75, -55.95)), '商學院');
});

test('地圖帶到可進館的位置，入口與校史信封、石獅任務分開', async () => {
  const { campusPlaces } = await import('../../../../campus65/map.js');
  const { questPoint } = await import('../../../../campus65/culture.js');
  const { default: map } = await import('../../../../ui/map/places.json');
  const { default: history } = await import('../../../../systems/culture/lines/history/line.json');
  const { default: life } = await import('../../../../systems/culture/lines/life/line.json');
  const { d: [x, z], y } = campusPlaces(map.campus).places.find(p => p.id === 'library');
  assert.ok(isPositionClear({ x, y, z }) && distance(entrance, { x, z }) < entrance.r);
  for (const [line, id, place] of [
    ['history', 'history-library', history.places['history-library']],
    ['life', 'life-lion', life.places['life-lion']],
  ]) {
    const p = questPoint(line, place, id);
    assert.ok(isPositionClear(p));
    assert.ok(distance(entrance, p) > entrance.r + p.r && distance(returnTo, p) > p.r);
  }
});

test('首次點擊才建立一樓，可步行至出口，重進時不重複建立人物和碰撞', async () => {
  const { camera, renderer, scene } = await import('../../../../core/engine.js');
  const { state } = await import('../../../../core/state.js');
  const { late } = await import('../../../../core/late.js');
  // Node 不透過瀏覽器下載公仔，以本機資料載入正式零件。
  const { loadToyParts, loadToyDetail } = await import('../../../../actors/toy/parts.js');
  for (const [file, load] of [['toy-far.bin', loadToyParts], ['toy-near.bin', loadToyDetail]]) {
    const bytes = await readFile(new URL('../../../../actors/toy/' + file, import.meta.url), 'base64');
    await load('data:application/octet-stream;base64,' + bytes);
  }
  // 用獨立網址載入真正的 gameplay，讓角色測試的替身只負責其他模組的依賴。
  const { canStand, pos, spots, spotById, groundH } = await import('../../../../core/gameplay.js?entry');
  renderer.initTexture = () => {};
  state.dist = 6;
  async function activate(id, target) {
    const spot = spotById(id);
    assert.equal(spot.room, state.room);
    assert.ok(spot.ok() && !spot.auto);
    pos.set(spot.x, groundH(spot.x, spot.z), spot.z);
    assert.ok(canStand(pos));
    const opened = Promise.withResolvers();
    late.iris = (closed, ms, done) => {
      done();
      if (!closed) opened.resolve();
    };
    await spot.fn();
    assert.equal(state.room, target);
    await opened.promise;
    assert.ok(!state.busy && canStand(pos));
  }

  const outside = [scene.children.length, colliders.length, camera.near, camera.far, camera.fov];
  assert.equal(rooms.library.built, false);
  assert.ok(distance(spawn, exit) > exit.r);
  let inside;
  for (let visit = 0; visit < 2; visit++) {
    await activate('library-enter', 'library');
    assert.equal(distance(pos, spawn), 0);
    library.camera.follow(1 / 60);
    library.update(1 / 60);
    assert.ok(camera.position.toArray().every(Number.isFinite));
    assert.equal(walk(spawn, exit, library.heightAt), 0);
    const talks = spots.filter(s => s.room === 'library' && s.label === '交談');
    assert.equal(talks.length, 4);
    assert.ok(talks.every(s => !s.auto));
    // 合批會建立新的 geometry，但與原始 CROWN 共用頂點資料。只數館內實例，排除窗外場景。
    const { CROWN } = await import('../../../vegetation-models.js');
    const crowns = rooms.library.scene.children
      .filter(m => m.isInstancedMesh && m.geometry.attributes.position === CROWN.attributes.position)
      .reduce((n, m) => n + m.count, 0);
    assert.ok(crowns > 300, `中庭樹冠只剩 ${crowns} 個實例`);
    const counts = [rooms.library.scene.children.length, rooms.library.colliders.length];
    assert.ok(counts.every(n => n > 0));
    inside ??= counts;
    assert.deepEqual(counts, inside);
    await activate('library-exit', null);
    assert.equal(distance(pos, returnTo), 0);
    assert.deepEqual([scene.children.length, colliders.length, camera.near, camera.far, camera.fov], outside);
  }
});
