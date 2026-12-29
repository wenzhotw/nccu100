// node --test src/world/buildings/zonghe/tests/library.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Group, PerspectiveCamera, Vector3 } from 'three';
import '../../../../../tests/characters/register.mjs';

// 沿用角色測試的畫布與引擎。註冊載入器後再載入遊戲，公仔讀本地零件。
const { loadToyParts, loadToyDetail } = await import('../../../../actors/toy/parts.js');
for (const [file, load] of [['toy-far.bin', loadToyParts], ['toy-near.bin', loadToyDetail]]) {
  const bytes = await readFile(new URL('../../../../actors/toy/' + file, import.meta.url), 'base64');
  await load('data:application/octet-stream;base64,' + bytes);
}
const { default: building } = await import('../index.js');
const { createLibrary } = await import('../library/model.js');
const { fillSeats } = await import('../library/readers.js');
const { createFollow } = await import('../library/follow.js');
const { nearestThought } = await import('../library/thoughts.js');
const { one, two, lower } = createLibrary(new Group());
const bodies = { '1F': one.b, '2F': two.b, B1: lower.b };
for (const room of [one, two, lower]) fillSeats(room);

test('從綜院入館，穿過閘門，走訪二樓西文書庫、地下兩翼再原路出館', async t => {
  const { late } = await import('../../../../core/late.js');
  const { isPositionClear, resolve } = await import('../../../../core/collision.js');
  const { registerRoom, switchTo } = await import('../../../../core/rooms.js');
  const { entrance, returnTo, spawn, exit } = building.interior;
  building.build();
  for (const { x, z } of [entrance, returnTo]) {
    assert.ok(isPositionClear({ x, z, y: building.heightAt(x, z) }), '門外進出站位受阻');
  }

  // 角色測試的畫布沒有氣泡掛載及卸載所用的 DOM 方法。
  const make = document.createElement;
  t.mock.method(document, 'createElement', tag => Object.assign(make(tag), { setAttribute() {}, remove() {} }));
  t.mock.method(document, 'getElementById', () => ({ before() {} }));
  const room = { ...building.interior, ...await building.interior.prepare() };
  registerRoom(room);
  const original = late.pos;
  const p = late.pos = new Vector3(spawn.x, 0, spawn.z);
  switchTo(room.id);
  room.onEnter();
  t.after(() => { room.onExit(); switchTo(null); late.pos = original; });
  assert.ok(isPositionClear(p));
  assert.ok(Math.hypot(p.x - exit.x, p.z - exit.z) > exit.r, '出生點不應直接觸發離館');

  function go(x, z) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x - p.x, z - p.z) / .11));
    const dx = (x - p.x) / steps, dz = (z - p.z) / steps;
    for (let i = 0; i < steps; i++) {
      const previous = { ...p };
      p.x += dx;
      p.z += dz;
      assert.ok(resolve(p, .4, previous) && isPositionClear(p));
      assert.ok(Math.abs(p.y - previous.y) < .12, '階梯高度突變');
      assert.ok(Math.abs(p.y - room.heightAt(p.x, p.z)) < 1e-6);
      if (Math.abs(p.y) > .001) assert.ok(!room.canExit(), '樓梯及其他樓層不可離館');
    }
    assert.ok(Math.hypot(p.x - x, p.z - z) < 1e-5, `無法抵達（${x}，${z}）`);
  }
  go(0, spawn.z - spawn.x / Math.tan(spawn.yaw));
  go(spawn.x, spawn.z);
  for (const [floor, route] of [
    [two, [[9.02, .5], [9.02, -7.35], [-2.4, -7.35], [-2.4, -9.25]]],
    [lower, [[6.83, .5], [6.83, -6.71], [-11.22, -6.71], [14.38, -6.71], [14.38, -9.01]]],
  ]) {
    // 先走到梯段中間折返，再完整走過平台與書架之間的通道。
    go(...route[0]);
    go(route[0][0], -3.7);
    assert.ok(!room.canExit());
    for (const point of route) go(...point);
    assert.ok(Math.abs(p.y - floor.group.position.y) < 1e-6);
    for (const point of route.slice(0, -1).reverse()) go(...point);
    assert.ok(room.canExit());
  }
  go(spawn.x, spawn.z);
  // 背向大門倒退到底，也能離館，門片要保持在跟隨鏡頭的裁切範圍外。
  p.x += Math.sin(spawn.yaw);
  p.z += Math.cos(spawn.yaw);
  assert.ok(resolve(p) && isPositionClear(p));
  assert.ok(p.x < 22.4 && Math.hypot(p.x - exit.x, p.z - exit.z) < exit.r);
  p.x = exit.x;
  p.z = exit.z;
  assert.ok(resolve(p) && isPositionClear(p));
  assert.ok(room.canExit() && Math.hypot(p.x - exit.x, p.z - exit.z) < exit.r);
});

test('三層座位分配、書包與學生心聲相符，兩位館員站在櫃台後方', () => {
  const voices = new Set();
  for (const [room, count, expected] of [
    [one, 106, [18, 8, 3, 4, 5]], [two, 57, [18, 4, 2, 2, 0]], [lower, 20, [6, 2, 1, 0, 0]],
  ]) {
    const seats = room.b.seats;
    const readers = seats.filter(s => s.occupied);
    assert.equal(seats.length, count);
    assert.ok(seats.every(s => s.occupied || (!s.body && !s.thought)), '空位不應出現讀者或心聲');
    const kinds = ['desk', 'window', 'sofa', 'round', 'pc'];
    assert.deepEqual(kinds.map(k => readers.filter(s => s.kind === k).length), expected, room.name);
    for (const s of readers) {
      assert.ok(s.body?.isMesh && s.body.parent === room.readers);
      if (s.thought.kind === 'film') assert.equal(s.task, 'laptop');
      voices.add(s.thought.lines.join(''));
      if (['desk', 'round', 'pc'].includes(s.kind)) {
        assert.ok(s.bagSeat?.bagOwner === s && !s.bagSeat.occupied && s.bagSeat.bagTriangles > 0);
      } else assert.ok(!s.bagSeat);
    }
  }
  assert.equal(voices.size, 73);
  assert.equal(one.staff.length, 2);
  for (const member of one.staff) {
    const { x, z } = member.position;
    assert.ok(member.isMesh && member.parent === one.group && z > 3.42 && !one.b.clear(x, z, .24));
  }
});

test('桌機與直式鏡頭的氣泡在近距離顯示，遠離、換層或走梯時消失', () => {
  for (const [room, angle] of [[one, Math.PI / 6], [two, Math.PI], [lower, 5 * Math.PI / 12]]) {
    const seat = room.b.seats.find(s => s.kind === 'sofa' && s.occupied);
    for (const aspect of [16 / 9, 375 / 812]) {
      const eye = new PerspectiveCamera(57, aspect, .046, 130);
      const follow = createFollow(bodies, eye);
      function probe(distance, previous, flight = null, floor = room.name) {
        const x = seat.x + distance * Math.sin(angle), z = seat.z + distance * Math.cos(angle);
        assert.ok(room.b.clear(x, z), room.name + ' 觀察位置受阻');
        const p = { ...room.group.localToWorld(new Vector3(x, 0, z)), flight: null, floor: room.name };
        follow.reset(angle + room.group.rotation.y);
        follow.apply(p, true, .016);
        return nearestThought(room, { ...p, flight, floor }, eye, previous, follow.plane)?.seat;
      }
      assert.ok(probe(1.86) === seat);
      assert.ok(probe(1.89) !== seat);
      assert.ok(probe(2.06, seat) === seat);
      assert.ok(probe(2.08, seat) !== seat);
      assert.equal(probe(1.86, seat, 0), undefined);
      assert.equal(probe(1.86, seat, null, room === one ? '2F' : '1F'), undefined);
    }
  }
});
