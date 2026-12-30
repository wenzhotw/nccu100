// 比對兩份模型記錄，依建築分組。只看結果，不需要替每一棟寫規則。
const minus = (a, b, key) => {
  const left = new Map();
  for (const v of b) left.set(key(v), (left.get(key(v)) || 0) + 1);
  return a.filter(v => { const k = key(v), n = left.get(k) || 0; if (n) left.set(k, n - 1); return !n; });
};
const where = (snap, item) => (snap.frames[item.at(-1)] ?? []).filter(f => !/^[A-Z]$/.test(f[2])).slice(0, 2).map(([f, l, n]) => `${f}:${l}${n ? ` ${n}` : ''}`).join(' ← ') || '（共用工具）';
// 只追蹤原本有同心碰撞的零件。快照的中心已取到小數第四位，不再四捨五入到公分。
const partAt = p => `${p[0]}|${p[4]},${p[6]}`;
const wallAt = w => `${w[0]}|${w[3]},${w[4]}`;
// 形狀欄的第一段是幾何指紋，後面的矩陣包含位置。高度用來區分同心的柱身和柱帽。
const kind = p => `${p[0]}|${p[1]}|${p[2].split(' ', 1)[0]}|${p[5]}`;

function checkCenters(a, b, moved, walls) {
  if (!moved.gone.length && !walls.gone.length) return [];
  const oldWalls = new Map(a.walls.map(w => [wallAt(w), w]));
  const newWalls = new Set(b.walls.map(wallAt));
  const oldParts = new Set(a.parts.map(partAt)), newParts = new Set(b.parts.map(partAt));
  const errors = new Map(), detached = new Set();
  const report = (key, snap, item, why) => {
    const [name, pos] = key.split('|');
    errors.set(key, `${name} (${pos}) ${why} ${where(snap, item)}`);
  };
  // 包含只刪碰撞、只移碰撞，以及柱身移走卻留下柱帽的情形。
  for (const w of walls.gone) {
    const key = wallAt(w);
    if (oldParts.has(key) && newParts.has(key) && !newWalls.has(key))
      report(key, a, w, '零件仍在原處，碰撞已移走或刪除');
  }
  for (const p of moved.gone) {
    const key = partAt(p);
    if (!oldWalls.has(key)) continue;
    if (!newParts.has(key) && newWalls.has(key)) {
      report(key, a, oldWalls.get(key), '碰撞仍在原處');
    } else {
      detached.add(kind(p));
    }
  }
  // 在新中心驗證配對。整組移除沒有新增零件，不會因缺少碰撞而誤報。
  for (const p of moved.added) {
    const key = partAt(p);
    if (detached.has(kind(p)) && !newWalls.has(key))
      report(key, b, p, '移動後的零件中心沒有對應碰撞');
  }
  return [...errors.values()];
}

export function compare(a, b) {
  const shape = p => `${p[0]}|${p[2]}`, look = p => `${p[0]}|${p[2]}|${p[3]}`, solid = w => `${w[0]}|${w[2]}`;
  const gone = minus(a.parts, b.parts, look), added = minus(b.parts, a.parts, look);
  const moved = { gone: minus(gone, added, shape), added: minus(added, gone, shape) };   // 形狀或位置變了；剩下的只有顏色或貼圖
  const walls = { gone: minus(a.walls, b.walls, solid), added: minus(b.walls, a.walls, solid) };
  const names = new Set([...gone, ...added, ...walls.gone, ...walls.added].map(v => v[0]));
  for (const n of new Set([...Object.keys(a.floors), ...Object.keys(b.floors)])) if (a.floors[n] !== b.floors[n]) names.add(n);
  const of = (list, n) => list.filter(v => v[0] === n), most = (x, y, n) => Math.max(of(x, n).length, of(y, n).length);
  const groups = [...names].map(name => {
    const parts = most(moved.gone, moved.added, name), all = most(gone, added, name);
    const detail = [
      ...of(moved.gone, name).slice(0, 40).map(p => `- 零件 (${p[4]}, ${p[5]}, ${p[6]}) ${where(a, p)}`),
      ...of(moved.added, name).slice(0, 40).map(p => `+ 零件 (${p[4]}, ${p[5]}, ${p[6]}) ${where(b, p)}`),
      ...minus(of(added, name), of(moved.added, name), look).slice(0, 40).map(p => `~ 顏色或貼圖 (${p[4]}, ${p[5]}, ${p[6]}) ${where(b, p)}`),
      ...of(walls.gone, name).slice(0, 40).map(w => `- 碰撞 (${w[3]}, ${w[4]}) ${where(a, w)}`),
      ...of(walls.added, name).slice(0, 40).map(w => `+ 碰撞 (${w[3]}, ${w[4]}) ${where(b, w)}`),
    ];
    return { name, parts, skins: Math.max(0, all - parts), walls: most(walls.gone, walls.added, name), floor: a.floors[name] !== b.floors[name], detail };
  }).sort((x, y) => y.parts + y.walls - x.parts - x.walls);

  return { groups, lagging: checkCenters(a, b, moved, walls) };
}
