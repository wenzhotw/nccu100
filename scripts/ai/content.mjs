// 內容 JSON 的比對與包種茶節題目檢查。陣列用 id 對應，換順序不會被當成整份改掉。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { root } from './model.mjs';
import { indexGames, traceErrors } from '../../src/systems/baozhong/stage2/stage-core.js';

const read = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const keyOf = v => (v && typeof v === 'object' ? v.booth ?? v.boothId ?? v.id ?? (Number.isInteger(v.question) ? `題${v.question + 1}` : undefined) : undefined);

/** 回傳 [{path, from, to}]；path 例如 games[D26].advanced.explain[題1].text */
export function diff(a, b, at = '') {
  if (Object.is(a, b)) return [];
  if (Array.isArray(a) && Array.isArray(b)) {
    const ka = a.map(keyOf), kb = b.map(keyOf);
    const keyed = [...ka, ...kb].every(k => k !== undefined) && new Set(ka).size === ka.length && new Set(kb).size === kb.length;
    if (keyed) {
      const out = [...new Set([...ka, ...kb])].flatMap(k => diff(a[ka.indexOf(k)], b[kb.indexOf(k)], `${at}[${k}]`));
      return out.length || ka.join() === kb.join() ? out : [{ path: at, from: '順序', to: '順序改變' }];
    }
    return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => diff(a[i], b[i], `${at}[${i}]`)).flat();
  }
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b))
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap(k => diff(a[k], b[k], at ? `${at}.${k}` : k));
  return [{ path: at, from: a, to: b }];
}

export function contentChanges(commit, files) {
  const out = [];
  for (const file of files) {
    let from, to;
    try { from = JSON.parse(execFileSync('git', ['-C', root, 'show', `${commit}:${file}`], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }).toString()); } catch { from = undefined; }
    try { to = read(file); } catch (e) { if (fs.existsSync(path.join(root, file))) throw Error(`${file} 讀不進來：${e.message}`); }
    for (const d of diff(from, to)) out.push({ file, ...d, booth: d.path.match(/\[([DF]\d\d)\]/)?.[1] });
  }
  return out;
}

/** 指定某一題時，依原題號檢查解說，不靠陣列位置或兩題可能相同的原文。 */
export function questionErrors(changes, id, number) {
  const prefix = `games[${id}].advanced.explain[題${number}]`, out = [];
  const allowed = new Set([`${prefix}.text`, `${prefix}.trace.quote`]);
  const other = changes.filter(c => c.file !== 'src/content/baozhong-minigames.json' || !allowed.has(c.path));
  if (other.length) out.push(`動到指定題目以外的內容：${other.slice(0, 3).map(c => `${path.basename(c.file)} ${c.path}`).join('、')}`);
  const text = changes.find(c => c.file === 'src/content/baozhong-minigames.json' && c.path === `${prefix}.text`);
  if (typeof text?.from !== 'string' || typeof text.to !== 'string' || !text.to.trim() || text.from.trim() === text.to.trim())
    out.push(`${id} 第${number}題沒有可驗收的解說文字變更，請確認題號與 text`);
  return out;
}

/** 題庫的既有測試不會抓到的錯：重複題號會被後一筆蓋掉、題號超出範圍。 */
export function explainErrors(content, data) {
  const booths = new Map(content.booths.map(b => [b.id, b])), out = [];
  for (const g of data.games) {
    const seen = new Set(), total = booths.get(g.booth)?.quiz?.questions?.length ?? 0;
    for (const e of g.advanced?.explain ?? []) {
      if (!Number.isInteger(e.question) || e.question < 0 || e.question >= total) out.push(`${g.booth} 解說的 question=${e.question} 對不到題目（共 ${total} 題，從 0 起算）`);
      else if (seen.has(e.question)) out.push(`${g.booth} 第 ${e.question + 1} 題有兩則解說，後面那則會蓋掉前面的`);
      seen.add(e.question);
      if (typeof e.text !== 'string' || !e.text.trim()) out.push(`${g.booth} 第 ${e.question + 1} 題的解說是空的`);
    }
  }
  return out;
}
export function boothErrors() {
  const content = read('src/content/baozhong.json'), data = read('src/content/baozhong-minigames.json');
  const out = [...explainErrors(content, data), ...traceErrors(content, data).map(e => `引文對不上原文 ${e}`)];
  try { indexGames(data, content); } catch (e) { out.push(e.message); }
  return out;
}
