// node --test src/world/buildings/library/tests/readers.test.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { Scene, Vector3 } from 'three';
import '../../../../../tests/characters/register.mjs';

test('中正一樓只有四處手動交談，對話時抬頭，換場與回訪不重複登記', async t => {
  // 保留測試用渲染器，讓對話框讀取真正的 dialog.js 和相同的 DOM 節點。
  const nodes = new Map(), element = document.getElementById;
  t.mock.method(document, 'getElementById', id => {
    if (!nodes.has(id)) nodes.set(id, { ...element(id), hidden: true });
    return nodes.get(id);
  });
  const hooks = registerHooks({
    resolve(id, context, next) {
      return next(id.endsWith('/ui/dialog.js') ? id + '?library-test' : id, context);
    },
  });
  t.after(() => hooks.deregister());
  // 先建預覽，再完成零件載入，最後進正式室內。
  let release;
  const loading = new Promise(resolve => { release = resolve; });
  t.mock.method(globalThis, 'fetch', async url => {
    await loading;
    return new Response(await readFile(new URL(url)));
  });
  const { createLibraryReaders, installReaders } = await import('../readers.js');
  const { toyFor } = await import('../../../../actors/toy/index.js');
  const { loadToyParts } = await import('../../../../actors/toy/parts.js');
  const { state } = await import('../../../../core/state.js');
  const { late } = await import('../../../../core/late.js');
  const { camera, renderer } = await import('../../../../core/engine.js');
  const { dlg, advance } = await import('../../../../ui/dialog.js');
  renderer.domElement.height = 850;
  renderer.getPixelRatio = () => 1;
  state.started = true;
  state.room = 'library-preview';
  late.pos = new Vector3(15.18, 0, 15.27);
  late.spots = [];
  const preview = createLibraryReaders(new Scene(), state.room);
  assert.ok(preview.librarian.spot.ok() && !late.spots.length);
  release();
  await loadToyParts(new URL('../../../../actors/toy/toy-far.bin', import.meta.url));

  const room = new Scene(), update = installReaders(room);
  assert.equal(update, installReaders(room));
  assert.equal(room.children.length, 5);
  assert.ok(room.getObjectByName('入口保全'));
  assert.equal(late.spots.length, 4);
  assert.ok(late.spots.every(s => !s.ok() && !s.auto && s.room === 'library' && s.label === '交談'));
  state.room = 'library';
  camera.position.set(8, 2, 16);
  function tick() { update(.016); late.toyTick(.016); }
  for (let i = 0; i < 40; i++) tick();
  assert.ok(room.children.every(g => toyFor(g).shown));
  assert.ok(!preview.librarian.spot.ok());

  for (const [x, z, name, text] of [
    [15.18, 15.27, '流通館員', ['大學圖書館']],
    [-1.5, 13.83, '門口看書的同學', ['跨域']],
    [10.4, .32, '沙發上的同學', ['緬甸']],
    [6.31, 14.37, '高桌旁的同學', ['誤會', '別讓世界定義你']],
  ]) {
    late.pos.set(x, 0, z);
    tick();
    const spot = late.spots.find(s => s.ok() && Math.hypot(x - s.x, z - s.z) < s.r);
    assert.ok(spot && dlg.hidden);
    const { head, rest, g } = spot.actor;
    assert.equal(head.rotation.x, rest.x);
    // 模擬 gameplay.interact() 複製熱點座標後才呼叫 fn()。
    state.talkFocus = { x: spot.x, z: spot.z };
    spot.fn();
    tick();
    assert.ok(head.rotation.x < rest.x && toyFor(g).pose().talking);
    assert.equal(nodes.get('dname').textContent, name);
    for (const phrase of text) {
      advance();
      assert.ok(nodes.get('dtext').textContent.includes(phrase));
      advance();
    }
    assert.ok(dlg.hidden && !state.talkFocus);
    for (let i = 0; i < 70; i++) tick();
    assert.ok(Math.abs(head.rotation.x - rest.x) < .001);
  }
  late.pos.set(8.2, 0, 12.25);
  assert.ok(!late.spots.find(s => s.id === 'library-high-reader').ok());
  camera.position.set(-50, 0, -25);
  tick();
  assert.ok(room.children.every(g => !g.visible));
});
