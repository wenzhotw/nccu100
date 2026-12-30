// 離線建一次山下校園，記下每個零件的形狀、位置、材質，以及它是由哪個檔案哪一行畫出來的。
// check.mjs 用它比對修改前後，find.mjs 用它查「這棟是誰畫的」。不開瀏覽器，也不寫入專案檔案。
// 單獨執行：node scripts/ai/model.mjs <model 資料夾> <輸出 json>
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire, SourceMap } from 'node:module';
import { fileURLToPath } from 'node:url';

const self = fileURLToPath(import.meta.url);
export const root = path.resolve(path.dirname(self), '../..');
export const MODEL = 'optional-not-integrated/campus65/model';
const md5 = s => createHash('md5').update(s).digest('hex').slice(0, 10);

/** 模型來源與本工具的內容指紋。任何一個檔案改了，快取就失效。toolOnly 只算工具本身。 */
export function digest(dir, toolOnly = false) {
  const h = createHash('md5').update(fs.readFileSync(self));
  if (toolOnly) return h.digest('hex').slice(0, 8);
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).forEach(e => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(js|cjs|json)$/.test(e.name)) h.update(path.relative(dir, p)).update(fs.readFileSync(p));
  });
  for (const d of ['walk', 'src']) walk(path.join(dir, d));
  return h.digest('hex').slice(0, 16);
}

// 只在這次離線打包時，於 kit.js 的兩個出口加上記錄。接線文字不符就停止，不猜測。
const HOOKS = [
  ['pending.push({m,out,far,zone});return m;', 'const rec={m,out,far,zone};pending.push(rec);globalThis.__ai.part(rec);return m;'],
  ['function wall(x,z,w,d,yaw=0,levels){', 'function wall(x,z,w,d,yaw=0,levels){globalThis.__ai.wall(zone,x,z,w,d,yaw,levels);'],
];

/** 不畫圖的畫布，把繪圖指令記成指紋，招牌文字改了也看得出來。 */
function fakeDocument() {
  const canvas = () => {
    const ops = createHash('md5');
    const note = (...a) => ops.update(JSON.stringify(a, (k, v) => (typeof v === 'function' ? undefined : ArrayBuffer.isView(v) ? v.length : v)) || '');
    const gradient = { addColorStop: (...a) => note('stop', a) };
    const known = {
      createLinearGradient: (...a) => (note('lg', a), gradient), createRadialGradient: (...a) => (note('rg', a), gradient),
      createPattern: () => ({}), measureText: t => ({ width: String(t).length * 10 }),
      getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
    };
    const g = new Proxy(known, {
      get: (o, k) => (k in o ? o[k] : (o[k] = (...a) => note(k, a))),
      set: (o, k, v) => { note('set', k, typeof v === 'object' ? '' : v); o[k] = v; return true; },
    });
    const c = { width: 0, height: 0, style: {}, getContext: () => g, addEventListener() {} };
    Object.defineProperty(c, 'print', { get: () => ops.copy().digest('hex').slice(0, 10) + c.width + 'x' + c.height });
    return c;
  };
  return { createElement: canvas };
}

async function record(dir) {
  const require = createRequire(path.join(dir, 'walk/build.cjs'));
  const esbuild = createRequire(path.join(root, 'package.json'))('esbuild');
  const hook = {
    name: 'ai-record',
    setup(b) {
      b.onLoad({ filter: /[\\/]walk[\\/]kit\.js$/ }, ({ path: p }) => {
        let code = fs.readFileSync(p, 'utf8');
        for (const [from, to] of HOOKS) {
          if (code.split(from).length !== 2) throw Error(`kit.js 的接線已改變，請更新 scripts/ai/model.mjs：${from}`);
          code = code.replace(from, () => to);
        }
        return { contents: code, loader: 'js', resolveDir: path.dirname(p) };
      });
    },
  };
  // 一棟一個資料夾的立面名稱（walk/buildings/<id>/faces.js）
  const home = path.join(dir, 'walk/buildings');
  const named = fs.existsSync(home) ? fs.readdirSync(home).filter(id => fs.existsSync(path.join(home, id, 'faces.js'))) : [];
  const out = await esbuild.build({
    absWorkingDir: dir, write: false, bundle: true, format: 'cjs', platform: 'node', metafile: true, sourcemap: 'external', outfile: 'ai.js', logLevel: 'silent',
    stdin: { resolveDir: dir, sourcefile: 'ai-entry.js', contents: "import {build} from './walk/site.js';build();export {ground} from './walk/kit.js';export {xy} from './walk/kit.js';export {default as D} from './walk/base.json';" + named.map((id, i) => `export {faces as faces${i}} from './walk/buildings/${id}/faces.js';`).join('') },
    plugins: [hook, require('./build.cjs')], nodePaths: [path.join(root, 'node_modules')],
  });
  const js = out.outputFiles.find(f => f.path.endsWith('.js')).text;
  const map = new SourceMap(JSON.parse(out.outputFiles.find(f => f.path.endsWith('.map')).text));

  // 呼叫位置：打包後的行列先存起來，最後再一次換回原始檔案
  const parts = [], walls = [];
  const sites = () => {
    const keep = Error.prepareStackTrace, limit = Error.stackTraceLimit;
    Error.stackTraceLimit = 16; Error.prepareStackTrace = (_, s) => s;
    const s = new Error().stack;
    Error.prepareStackTrace = keep; Error.stackTraceLimit = limit;
    return s.slice(2).filter(f => f.getFileName() === 'ai-model.js' || f.isEval()).map(f => `${f.getLineNumber()}:${f.getColumnNumber()}:${f.getFunctionName() || ''}`);
  };
  globalThis.__ai = {
    part: rec => parts.push([rec, sites()]),
    wall: (zone, x, z, w, d, yaw, l) => walls.push([[zone, x, z, w, d, yaw, l?.bottom ?? '', l?.top ?? ''], sites()]),
  };
  globalThis.document = fakeDocument();
  let seed = 7; const random = Math.random;
  Math.random = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
  const { Script } = await import('node:vm');
  const mod = { exports: {} };
  const log = console.log; console.log = () => {};
  try { new Script(`(function(module,exports,require){${js}\n})`, { filename: 'ai-model.js' }).runInThisContext()(mod, mod.exports, createRequire(path.join(root, 'package.json'))); }
  finally { console.log = log; Math.random = random; }
  const { D, xy, ground } = mod.exports;

  const places = new Map(), frames = [], frameIds = new Map();
  const locate = pos => {
    if (places.has(pos)) return places.get(pos);
    const [l, c, fn] = pos.split(':'), e = map.findEntry(+l - 1, +c - 1 + (+l === 1 ? -'(function(module,exports,require){'.length : 0));
    const file = e.originalSource && path.relative(dir, path.resolve(dir, e.originalSource)).split(path.sep).join('/');
    const at = !file || file.startsWith('..') || file.includes('node_modules') || file === 'walk/kit.js' || file === 'ai-entry.js' ? null : [file, e.originalLine + 1, fn.split('.').pop().replace(/(\D)\d$/, '$1')];
    places.set(pos, at); return at;
  };
  const trail = list => {
    const key = list.map(locate).filter(Boolean).map(a => a.join('|')).join('>');
    if (!frameIds.has(key)) { frameIds.set(key, frames.length); frames.push(key ? key.split('>').map(s => { const [f, l, n] = s.split('|'); return [f, +l, n]; }) : []); }
    return frameIds.get(key);
  };

  // 零件歸屬：分區就是單棟時用分區名，其他依位置找最近的建築
  const n = v => (Math.abs(v) < 5e-6 ? 0 : v).toFixed(5);
  const buildings = D.buildings.map(b => ({ code: b.code, id: b.id, name: b.name, parts: b.parts.map(p => { const poly = p.p.map(xy), xs = poly.map(q => q[0]), zs = poly.map(q => q[1]); return Object.assign(poly, { box: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] }); }) }));
  const names = new Set(buildings.map(b => b.name));
  const distance = (poly, x, z) => {
    let inside = false, best = Infinity;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [a, b] = poly[j], [c, d] = poly[i];
      if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) inside = !inside;
      const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1)));
      best = Math.min(best, Math.hypot(x - a - t * (c - a), z - b - t * (d - b)));
    }
    return inside ? 0 : best;
  };
  const nearest = new Map();
  const near = (x, z) => {
    const key = `${x.toFixed(1)},${z.toFixed(1)}`;
    if (!nearest.has(key)) {
      let hit = '', best = 4;
      for (const b of buildings) for (const p of b.parts) { const [x0, x1, z0, z1] = p.box; if (x < x0 - best || x > x1 + best || z < z0 - best || z > z1 + best) continue; const d = distance(p, x, z); if (d < best) { best = d; hit = b.name; } }
      nearest.set(key, hit);
    }
    return nearest.get(key);
  };
  const owner = (zone, x, z) => (names.has(zone) ? zone : near(x, z) || zone);

  const shapes = new WeakMap(), skins = new WeakMap();
  const shape = g => {
    if (!shapes.has(g)) { const h = createHash('md5'); for (const k of ['position', 'color']) { const a = g.attributes[k]?.array; if (a) h.update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); } shapes.set(g, h.digest('hex').slice(0, 10)); }
    return shapes.get(g);
  };
  const skin = m => {
    if (!skins.has(m)) skins.set(m, md5([m.type, m.color?.getHexString(), m.map?.image?.print ?? '', m.map?.repeat?.toArray(), m.transparent, m.opacity, m.side].join()));
    return skins.get(m);
  };
  // 立面名稱要對到原本那面牆：中心差 0.5 或寬度差 0.5 以上就是對錯了
  const faceErrors = named.flatMap((id, i) => {
    const b = D.buildings.find(x => x.id === id);
    if (!b) return [`walk/buildings/${id}：base.json 沒有這個 id`];
    return Object.entries(mod.exports[`faces${i}`]).flatMap(([name, f]) => {
      const p = (b.parts[f.part]?.p ?? []).map(xy);
      if (p.reduce((sum, [x, z], j) => sum + x * p[(j + 1) % p.length][1] - z * p[(j + 1) % p.length][0], 0) > 0) p.reverse();
      const [x, z] = p[f.from] ?? [], [u, v] = p[f.to % p.length] ?? [], cx = (x + u) / 2, cz = (z + v) / 2, width = Math.hypot(x - u, z - v);
      return Math.hypot(cx - f.center[0], cz - f.center[1]) < .5 && Math.abs(width - f.width) < .5 ? []
        : [`${b.name} 的 ${name} 對到別面牆了：中心 (${cx.toFixed(2)}, ${cz.toFixed(2)}) 寬 ${width.toFixed(2)}，應為 (${f.center}) 寬 ${f.width}。請更新 walk/buildings/${id}/faces.js`];
    });
  });
  const result = { faceErrors, buildings: buildings.map(({ parts: _, ...b }) => b), frames, parts: [], walls: [], floors: {}, inputs: Object.keys(out.metafile.inputs).filter(f => /^(walk|src)\//.test(f)).sort() };
  for (const [{ m, far, out: line, zone }, s] of parts) {
    m.updateMatrix();
    const { x, y, z } = m.position;
    result.parts.push([owner(zone, x, z), zone, `${shape(m.geometry)} ${m.matrix.elements.map(n).join()} ${far} ${line}`, [].concat(m.material).map(skin).join(), +x.toFixed(4), +y.toFixed(4), +z.toFixed(4), trail(s)]);
  }
  for (const [[zone, x, z, ...rest], s] of walls) result.walls.push([owner(zone, x, z), zone, [x, z, ...rest].map(v => (v === '' ? '' : n(v))).join(), +x.toFixed(4), +z.toFixed(4), trail(s)]);
  // 可走高度：每棟外框外擴 6 公尺，每 0.8 公尺取一點。base 座標換成縮放後座標再問 ground()
  const { anchorX, anchorZ, factor } = { anchorX: 1.42, anchorZ: -46.6, factor: 65 / 80 };
  for (const b of buildings) {
    const all = b.parts.flat(), xs = all.map(p => p[0]), zs = all.map(p => p[1]), h = [];
    for (let x = Math.min(...xs) - 6; x <= Math.max(...xs) + 6; x += .8) for (let z = Math.min(...zs) - 6; z <= Math.max(...zs) + 6; z += .8) h.push(ground(anchorX + (x - anchorX) * factor, anchorZ + (z - anchorZ) * factor, 0).toFixed(3));
    result.floors[b.name] = md5(h.join());
  }
  return result;
}

if (process.argv[1] === self) {
  const [dir, out] = process.argv.slice(2).map(p => path.resolve(p));
  record(dir).then(r => fs.writeFileSync(out, JSON.stringify(r))).catch(e => { console.error(e.stack || String(e)); process.exit(2); });
}
