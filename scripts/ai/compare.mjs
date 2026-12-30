// 比對兩份模型記錄，依建築分組。只看結果，不需要替每一棟寫規則。
const minus = (a, b, key) => {
  const left = new Map();
  for (const v of b) left.set(key(v), (left.get(key(v)) || 0) + 1);
  return a.filter(v => { const k = key(v), n = left.get(k) || 0; if (n) left.set(k, n - 1); return !n; });
};
const where = (snap, item) => (snap.frames[item.at(-1)] ?? []).filter(f => !/^[A-Z]$/.test(f[2])).slice(0, 2).map(([f, l, n]) => `${f}:${l}${n ? ` ${n}` : ''}`).join(' ← ') || '（共用工具）';
const at = (x, z) => `${x.toFixed(2)},${z.toFixed(2)}`;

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

  // 柱子這類「零件中心＝碰撞中心」的東西：零件搬走了，碰撞還留在原地
  const still = new Set(b.parts.map(p => at(p[4], p[6]))), left = new Set(moved.gone.map(p => at(p[4], p[6])));
  const lagging = [...new Map(b.walls.filter(w => left.has(at(w[3], w[4])) && !still.has(at(w[3], w[4])) && !of(walls.added, w[0]).includes(w)).map(w => [at(w[3], w[4]), `${w[0]} (${w[3]}, ${w[4]}) ${where(b, w)}`])).values()];
  return { groups, lagging };
}
