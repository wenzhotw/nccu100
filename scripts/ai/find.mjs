// 查「要改這個，該打開哪個檔案哪一段」。答案來自實際建出來的模型，沒生效的程式不會出現。
//   npm run --silent ai:find -- 大勇樓
//   npm run --silent ai:find -- 大勇樓 柱        在這棟的程式裡找關鍵字
//   npm run --silent ai:find -- --brief B23 柱   只看最相關的幾行與驗收指令
//   npm run --silent ai:find -- 日文系           攤位的題目、解說、介紹與正式位置
//   npm run --silent ai:find -- D26 第1題        直接看那一題的題目、答案與解說
import fs from 'node:fs';
import path from 'node:path';
import { root, MODEL } from './model.mjs';
import { current } from './snapshot.mjs';
import { BASE, resolve } from './names.mjs';

const text = f => fs.readFileSync(path.join(root, f), 'utf8');
const lines = f => text(f).split('\n');
const lineOf = (f, test) => lines(f).findIndex(test) + 1;
const short = s => (s.trim().length > 110 ? s.trim().slice(0, 109) + '…' : s.trim());

/** own 僅代表本次模型中沒有觀察到其他使用者，others 列出其他棟或區域。 */
export function drawnBy(snap, name) {
  const owners = new Map(), key = f => `${f[0]}|${f[2]}`;
  const trails = snap.frames.map(frames => frames.filter(f => f[2] && !/^[A-Za-z]$/.test(f[2]) && f[0] !== 'walk/site.js'));
  // 同一函式也可能只替另一棟建立碰撞。統計使用者時一併計入，顯示件數仍只算外觀。
  for (const p of [...snap.parts, ...(snap.walls ?? [])]) for (const f of trails[p.at(-1)]) {
    const k = key(f);
    if (!owners.has(k)) owners.set(k, new Set());
    owners.get(k).add(p[0]);
  }
  const picked = new Map();
  for (const p of snap.parts) {
    if (p[0] !== name) continue;
    const trail = trails[p.at(-1)];
    if (!trail.length) continue;
    // 優先選共用範圍最小的函式。範圍相同時保留離繪製位置最近的那一層。
    const f = trail.reduce((a, b) => owners.get(key(b)).size < owners.get(key(a)).size ? b : a);
    const k = key(f), users = owners.get(k);
    const g = picked.get(k) ?? { file: f[0], fn: f[2], own: users.size === 1, others: [...users].filter(n => n !== name), from: f[1], to: f[1], count: 0, sites: new Set() };
    g.sites.add(f[1]);
    g.count++; g.from = Math.min(g.from, f[1]); g.to = Math.max(g.to, f[1]); picked.set(k, g);
  }
  return [...picked.values()].sort((a, b) => a.others.length - b.others.length || b.count - a.count);
}

const coUsers = g => g.own ? '' : `（也用於${g.others.slice(0, 3).join('、')}${g.others.length > 3 ? `等 ${g.others.length} 處` : ''}）`;

// 同一檔案常有多個繪製函式。每行只讀一次，保留最接近命中位置的函式。
function nearby(by, words, onlyBuilding) {
  const sources = new Map(), hits = new Map();
  for (const g of by) {
    if (!sources.has(g.file)) sources.set(g.file, lines(`${MODEL}/${g.file}`));
    const src = sources.get(g.file);
    for (let n = Math.max(1, g.from - 40); n <= Math.min(g.to + 10, src.length); n++) {
      const l = src[n - 1];
      if (!words.every(w => l.includes(w))) continue;
      const key = `${g.file}:${n}`, distance = Math.max(0, g.from - n, n - g.to);
      // 同一函式的首尾呼叫之間可能在畫別棟。共用檔只採用本棟實際呼叫行、緊鄰的註解或函式宣告。
      const definition = l.match(/^\s*(?:export\s+)?function\s+([\w$]+)\s*\(/)?.[1] === g.fn;
      if (onlyBuilding && !definition && !g.sites.has(n) && !g.file.startsWith(`walk/buildings/${onlyBuilding}/`)) {
        if (!l.trimStart().startsWith('//') || !g.sites.has(n + 1)) continue;
      }
      const previous = hits.get(key);
      if (previous && (previous.distance < distance || (previous.distance === distance && !previous.g.own))) continue;
      hits.set(key, { f: g.file, n, l, g, distance, src, definition });
    }
  }
  return [...hits.values()];
}

function briefBuilding(e, by, words, hits) {
  const out = [`${e.code} ${e.name}${words.length ? '｜' + words.join(' ') : ''}`];
  const show = g => `${MODEL}/${g.file}:${g.from}${g.own && g.to !== g.from ? '-' + g.to : ''} ${g.fn}()${coUsers(g)}`;
  if (hits.length) {
    // 優先顯示緊鄰繪製位置的註解和參數定義，不把整個函式印出來。
    const candidates = hits.map(h => {
      const comment = h.l.trim().startsWith('//'), next = h.src[h.n]?.trim() ?? '';
      const label = h.l.trim().replace(/^\/\/\s*/, '');
      const params = comment && words.some(w => label.slice(0, 4).includes(w)) && /^(?:const|let|var)\s+\w+\s*=\s*\{/.test(next);
      const end = params ? h.n + 1 : comment ? Math.min(h.n + (h.g.own ? 2 : 1), h.src.length) : h.n;
      const snippet = (params ? next : label).slice(0, 64);
      return { ...h, end, snippet, rank: params || h.definition ? -1 : h.distance };
    }).sort((a, b) => a.rank - b.rank || b.g.own - a.g.own || a.snippet.length - b.snippet.length);
    const first = candidates[0];
    out.push(`${MODEL}/${first.f}`);
    const visible = candidates.filter(h => h.f === first.f).slice(0, 2).sort((a, b) => a.n - b.n);
    for (const h of visible)
      out.push(`L${h.n}${h.end > h.n ? '-' + h.end : ''} ${h.snippet}${coUsers(h.g)}`);
    if (hits.length > visible.length) {
      const shared = candidates.some(h => !h.g.own && !visible.includes(h));
      out.push(`另有${shared ? '共用' : ''}命中，移除 --brief 展開`);
    }
  } else {
    if (words.length) out.push('無法確認命中，移除 --brief 查附近程式碼');
    if (by.length) out.push(show(by[0]));
    const shared = by.find(g => !g.own);
    if (shared && shared !== by[0]) out.push(show(shared));
    out.push(`輪廓 ${BASE}:${lineOf(BASE, l => l.includes(`"code":"${e.code}"`))}`);
  }
  out.push(`npm run --silent ai:check -- ${e.code}`);
  return out;
}

function building(e, words, brief) {
  const snap = current(), by = drawnBy(snap, e.name), out = [`${e.name} ${e.code} ${e.id}`];
  const hits = words.length ? nearby(by, words, brief && e.id) : [];
  if (brief) return briefBuilding(e, by, words, hits);
  const show = g => `${MODEL}/${g.file}:${g.from}-${g.to} ${g.fn}()，${g.count} 件`;
  const own = by.filter(g => g.own).slice(0, 6), shared = by.filter(g => !g.own).slice(0, 4);
  if (own.length) out.push('本次只觀察到這棟使用：', ...own.map(g => `  ${show(g)}`));
  if (shared.length) out.push('本次觀察到的共用程式：', ...shared.map(g => `  ${show(g)}${coUsers(g)}`));
  out.push(`輪廓、高度、位置：\n  ${BASE}:${lineOf(BASE, l => l.includes(`"code":"${e.code}"`))}`);
  const refs = [`${MODEL}/walk/places.js`, ...fs.readdirSync(path.join(root, 'src/campus65')).map(f => `src/campus65/${f}`)]
    .flatMap(f => lines(f).map((l, i) => [f, i + 1, l])).filter(([, , l]) => l.includes(`'${e.name}'`) || l.includes(`'${e.id}'`) || l.includes(`/${e.id}/`)).slice(0, 4);
  if (refs.length) out.push('門口、地圖與室內入口：', ...refs.map(([f, n, l]) => `  ${f}:${n} ${short(l).slice(0, 70)}`));
  const old = `src/world/buildings/${e.id}`;
  if (fs.existsSync(path.join(root, old))) out.push(text('src/campus65/buildings.js').includes(`/${e.id}/`) ? `注意：${old}/ 現在只用到室內，外觀請改上面的檔案` : `注意：${old}/ 是舊版外觀，正式版沒有載入，改了看不到`);
  if (words.length) {
    out.push(hits.length ? `附近程式碼「${words.join(' ')}」：` : `附近未找到「${words.join(' ')}」，請直接讀上面的函式`, ...hits.slice(0, 8).map(h => `  ${MODEL}/${h.f}:${h.n} ${short(h.l)}${coUsers(h.g)}`));
  }
  out.push(`改完跑：npm run --silent ai:check -- ${e.code}`);
  return out;
}

async function stand(id) {
  // 正式會場的排法寫在 festival.js，layout.json 的座標是重排前的
  const file = 'src/campus65/festival.js', { exchange, hallRow, gateRow } = await import('../../src/campus65/venue.js');
  const src = text(file), west = JSON.parse(src.match(/const west = (\[[^\]]+\])/)[1]);
  for (const [all, row, ids, xs] of src.matchAll(/placeRow\((hallRow|gateRow),(\[[^\]]+\]),\s*(west|\[[^\]]+\])\)/g)) {
    const i = JSON.parse(ids.replace(/'/g, '"')).indexOf(id);
    if (i < 0) continue;
    const list = xs === 'west' ? west : xs.slice(1, -1).split(',').map(v => (v.includes('exchange.x') ? exchange.x + Number(v.replace('exchange.x', '')) : Number(v)));
    return `${file}:${src.slice(0, src.indexOf(all)).split('\n').length}，帳篷中心 (${+list[i].toFixed(3)}, ${+(row === 'hallRow' ? hallRow : gateRow).toFixed(3)})`;
  }
  return `${file}（這攤不在排列表裡，請直接讀檔）`;
}
async function booth(e, words, brief) {
  const main = 'src/content/baozhong.json', games = 'src/content/baozhong-minigames.json';
  const b = JSON.parse(text(main)).booths[e.index], data = JSON.parse(text(games)).games, gi = data.findIndex(g => g.booth === e.code), g = data[gi];
  const query = words.join('').normalize('NFKC'), out = [`${e.name} ${e.code}`];
  const n = Number(query.match(/^第?(\d+)題?$/)?.[1]);
  if ((/\d/.test(query) || /^第|題$/.test(query)) && (!Number.isSafeInteger(n) || n < 1)) {
    process.exitCode = 2;
    return [...out, '題號從 1 起算'];
  }
  let check = e.code;
  if (n) {
    const q = b.quiz.questions[n - 1], ex = g?.advanced?.explain?.findIndex(x => x.question === n - 1) ?? -1;
    if (!q) { process.exitCode = 2; return [...out, `只有 ${b.quiz.questions.length} 題`]; }
    if (ex >= 0) check += ` 第${n}題`;
    const original = `${main} /booths/${e.index}/quiz/questions/${n - 1}`;
    const location = `${games} /games/${gi}/advanced/explain/${ex}`;
    if (brief) {
      out.push(`原題 ${original}（鎖定）`, ex < 0 ? '沒有解說，遊戲只顯示正確答案' : `解說 ${location}\n${short(g.advanced.explain[ex].text)}（核對 trace.quote）`);
    } else {
      out.push(`題目：${q.q}`, `答案：${q.options[q.answer]}`, `原題 ${original}（有雜湊鎖，不能改）`);
      out.push(ex < 0 ? '解說：沒有寫，遊戲只顯示正確答案' : `解說：${g.advanced.explain[ex].text}\n解說位置 ${location}（核對 trace.quote，必要時同步調整）`);
    }
  } else if (brief) {
    out.push(`題庫 ${main} /booths/${e.index}（鎖定）`, g ? `小遊戲 ${games} /games/${gi}` : '沒有小遊戲', `帳篷 ${await stand(e.code)}`);
  } else {
    const start = lineOf(games, l => l.includes(`"booth": "${e.code}"`));
    out.push(`原始題庫與系所介紹：${main} /booths/${e.index}（整檔一行，有雜湊鎖，不能改）`);
    out.push(g ? `初訪小遊戲與進階解說：${games}:${start}（${g.type}）` : '沒有小遊戲，走舊問答流程');
    out.push(`科系瀏覽面板：src/systems/baozhong/booth-browser-data.json:${lineOf('src/systems/baozhong/booth-browser-data.json', l => l.includes(`"${e.code}"`))}`);
    out.push(`帳篷位置：${await stand(e.code)}`);
    const decor = `src/systems/baozhong/decor/${e.code}.js`; if (fs.existsSync(path.join(root, decor))) out.push(`攤位裝飾：${decor}（有雜湊鎖，要改先問負責人）`);
  }
  out.push(`改完跑：npm run --silent ai:check -- ${check}`);
  return out;
}

if (process.argv[1]?.endsWith('find.mjs')) {
  const args = process.argv.slice(2), brief = args.includes('--brief');
  const [name, ...words] = args.filter(a => a !== '--brief');
  try {
    const hit = name ? resolve(name) : [];
    if (hit.length !== 1) { console.log(hit.length ? `「${name}」對到多個，請用代號：${hit.map(h => `${h.code} ${h.name}`).join('、')}` : `找不到「${name ?? ''}」。可用建築或攤位的名稱、代號，例如 大勇樓、B23、日文系、D26`); process.exitCode = 2; }
    else console.log((await (hit[0].kind === 'building' ? building : booth)(hit[0], words, brief)).join('\n'));
  } catch (e) { console.log(`查詢失敗，請改用一般搜尋：${String(e.message).split('\n')[0]}`); process.exitCode = 2; }
}
