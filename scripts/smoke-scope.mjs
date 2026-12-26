// 以 PR 實際差異決定房間測試；不影響核心檢查，也不讓未知狀況偷偷略過測試。
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

let config;
try { config = JSON.parse(readFileSync(new URL('./smoke-scope.json', import.meta.url), 'utf8')); }
catch { config = null; }
const VERSION_FILES = new Set(['package.json', 'package-lock.json', 'index.html']);
const VERSION = /^\d+\.\d+\.\d+$/;
const ROOM = /^[a-z0-9-]+$/;
const pathMatches = (pattern, file) => pattern.endsWith('/**')
  ? file.startsWith(pattern.slice(0, -2)) : file === pattern;
const fallback = reasons => ({ rooms: 'all', reasons });

// JSON 的根版本欄位與 lockfile 根套件版本以外，任何實質差異仍走全量測試。
export function isVersionOnly(file, before, after) {
  if (before === after || !VERSION_FILES.has(file)) return false;
  try {
    if (file === 'index.html') {
      const re = /<div class="ver">v\d+\.\d+(?:\.\d+)?<\/div>/g;
      const old = [...before.matchAll(re)], current = [...after.matchAll(re)];
      return old.length === 1 && current.length === 1 && old[0][0] !== current[0][0] &&
        before.replace(re, '<div class="ver">VERSION</div>') === after.replace(re, '<div class="ver">VERSION</div>');
    }
    const old = JSON.parse(before), current = JSON.parse(after);
    if (!VERSION.test(old.version) || !VERSION.test(current.version) || old.version === current.version) return false;
    if (file === 'package-lock.json') {
      const o = old.packages?.[''], c = current.packages?.[''];
      if (!o || !c || o.version !== old.version || c.version !== current.version) return false;
      delete o.version;
      delete c.version;
    }
    delete old.version;
    delete current.version;
    return isDeepStrictEqual(old, current);
  } catch { return false; }
}

function validateConfig(c) {
  if (!c || !Array.isArray(c.knownRooms) || !c.knownRooms.length ||
      c.knownRooms.some(id => typeof id !== 'string' || !ROOM.test(id) || ['all', 'none'].includes(id)) ||
      new Set(c.knownRooms).size !== c.knownRooms.length ||
      !Array.isArray(c.fullPatterns) || !Array.isArray(c.rules)) throw new Error('房間設定無效');
  const patternValid = x => typeof x === 'string' && !!x && !x.slice(0, x.endsWith('/**') ? -3 : undefined).includes('*');
  if (c.fullPatterns.some(p => !patternValid(p)) || c.rules.some(r => !patternValid(r.pattern) ||
      !Array.isArray(r.rooms) || r.rooms.some(id => !c.knownRooms.includes(id)) || !r.reason)) throw new Error('路徑規則無效');
}

export function selectScope(changes, readPair, c = config) {
  const selected = new Set(), reasons = [];
  try {
    validateConfig(c);
    if (!changes.length) return fallback(['沒有可確認的檔案差異，保守全跑']);
    for (const { status, file } of changes) {
      if (status !== 'M') return fallback([...reasons, `${status} ${file}：新增、刪除、改名或未知狀態，全跑`]);
      if (VERSION_FILES.has(file)) {
        const { before, after } = readPair(file);
        if (isVersionOnly(file, before, after)) {
          reasons.push(`${file}：僅更新版本標記`);
          continue;
        }
      }
      if (c.fullPatterns.some(pattern => pathMatches(pattern, file))) {
        return fallback([...reasons, `${file}：共用程式或測試設定，全跑`]);
      }
      const matches = c.rules.filter(rule => pathMatches(rule.pattern, file));
      if (!matches.length) return fallback([...reasons, `${file}：未分類，全跑`]);
      // 戶外目錄若改成有室內、變更註冊或引用新的共用模組，不能只靠舊有路徑分類。
      if (matches.every(rule => rule.rooms.length === 0) && /\.[cm]?js$/.test(file)) {
        const { before, after } = readPair(file);
        const structural = source => source.split('\n').filter(line => /\b(import|interior|registerRoom|returnRoom|entrance|returnTo)\b/.test(line)).join('\n');
        if (structural(before) !== structural(after)) return fallback([...reasons, `${file}：戶外模組的引用、室內登記或入口有變，全跑`]);
      }
      for (const rule of matches) {
        for (const room of rule.rooms) selected.add(room);
        reasons.push(`${file}：${rule.reason}（${rule.rooms.join(',') || '僅核心'}）`);
      }
    }
    return { rooms: selected.size ? [...selected].sort().join(',') : 'none', reasons };
  } catch (error) {
    return fallback([...reasons, `分類失敗：${error.message}，全跑`]);
  }
}

// git --name-status -z 同時取得檔案及狀態，避免 rename/delete 被當成普通修改。
export function parseChanges(raw) {
  if (raw === '') return [];
  const parts = raw.split('\0');
  if (parts.pop() !== '') throw new Error('git 差異格式不完整');
  const changes = [];
  while (parts.length) {
    const status = parts.shift(), file = parts.shift();
    if (!status || !file) throw new Error('git 差異欄位不完整');
    if (/^[RC]/.test(status)) {
      const destination = parts.shift();
      if (!destination) throw new Error('git 改名欄位不完整');
      changes.push({ status, file: destination });
    } else changes.push({ status, file });
  }
  return changes;
}

// 未指定或 all 跑全部；none 明確代表只跑核心。若執行時房間註冊與已知清單不同，
// 即使路徑本來有對照也恢復全跑，避免新增房間未加入分類規則。
export function resolveRooms(roomIds, raw, c = config) {
  const all = reason => ({ ids: roomIds, reason });
  try {
    validateConfig(c);
    if (raw === undefined || raw === '' || raw === 'all') return all('預設或要求全量');
    if (new Set(roomIds).size !== roomIds.length ||
        !isDeepStrictEqual([...roomIds].sort(), [...c.knownRooms].sort())) return all('實際房間清單與規則不同，全跑');
    if (raw === 'none') return { ids: [], reason: '已分類為僅核心' };
    const wanted = raw.split(',');
    if (wanted.some(id => !c.knownRooms.includes(id))) return all('不明房間代號，全跑');
    const needed = new Set(wanted);
    // 子房間會回到其所在父場景；一起測試而不是讓下一個測試在意外的狀態開始。
    if (needed.has('dah-hsian-2f') || needed.has('dah-hsian-hotpot')) needed.add('dah-hsian');
    if (needed.has('anjiu')) needed.add('uphill-campus');
    return { ids: roomIds.filter(id => needed.has(id)), reason: '依 PR 房間分類（保留原註冊順序）' };
  } catch (error) {
    return all(`房間規則錯誤：${error.message}，全跑`);
  }
}

// 合併門檻不得因 job 被跳過而變綠。此版的四個檢查在所有事件均必跑。
export function smokeVerdict(results) {
  return ['quick', 'smoke-campus', 'smoke-baozhong', 'actor-parts-browser']
    .every(name => results?.[name] === 'success');
}

function cli() {
  if (process.argv.includes('--verdict')) {
    try {
      const needs = JSON.parse(process.env.SMOKE_NEEDS || '{}');
      const results = Object.fromEntries(Object.entries(needs).map(([name, entry]) => [name, entry?.result]));
      console.log('合併門檻結果：' + JSON.stringify(results));
      if (!smokeVerdict(results)) { console.error('預定檢查未全數成功'); process.exitCode = 1; }
    } catch (error) { console.error('無法判讀合併門檻：' + error.message); process.exitCode = 1; }
    return;
  }
  let result;
  if (process.env.GITHUB_EVENT_NAME !== 'pull_request') result = fallback(['不是 PR 事件，全部房間']);
  else {
    try {
      const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
      const mergeBase = git('merge-base', 'origin/main', 'HEAD').trim();
      if (!mergeBase) throw new Error('未取得 main 的共同祖先');
      const changes = parseChanges(git('diff', '--name-status', '-z', '--find-renames', 'origin/main...HEAD'));
      result = selectScope(changes, file => ({ before: git('show', `${mergeBase}:${file}`), after: git('show', `HEAD:${file}`) }));
    } catch (error) { result = fallback([`取得 PR 差異失敗：${error.message}，全跑`]); }
  }
  console.log('SMOKE_ROOMS=' + result.rooms);
  for (const why of result.reasons) console.log('範圍理由：' + why);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `rooms=${result.rooms}\n`);
  else if (process.env.GITHUB_ENV) appendFileSync(process.env.GITHUB_ENV, `SMOKE_ROOMS=${result.rooms}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) cli();
