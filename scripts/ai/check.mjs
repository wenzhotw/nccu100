// 改完馬上看：這次動到哪幾棟、碰撞有沒有跟上、內容資料對不對。成功只印一行。
//   npm run --silent ai:check                      列出這條分支改了什麼
//   npm run --silent ai:check -- 大勇樓            只准大勇樓改變；沒變或動到別棟都算失敗
//   npm run --silent ai:check -- D26               只准日文系攤位的內容改變
//   npm run --silent ai:check -- D26 第1題         只改進階第一題的解說與引文，也可以寫 --question 1
//   npm run --silent ai:check -- --same            模型必須和修改前完全一樣（重構時用）
//   npm run --silent ai:check -- 大勇樓 --base HEAD  和指定版本比，預設是離開 main 的地方
// 結束碼：0 通過，1 有問題，2 沒辦法驗證或還有檔案沒檢查到。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { root, MODEL } from './model.mjs';
import { baseCommit, before, changedFiles, current, work } from './snapshot.mjs';
import { compare } from './compare.mjs';
import { boothErrors, contentChanges, questionErrors } from './content.mjs';
import { resolve } from './names.mjs';

const started = Date.now(), args = process.argv.slice(2);
const take = flag => { const i = args.indexOf(flag); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const has = flag => { const i = args.indexOf(flag); return i >= 0 && !!args.splice(i, 1); };
const wanted = take('--base'), same = has('--same');
const stamp = new Date().toISOString().replace(/[:.]/g, '-') + `-${process.pid}`, logFile = path.join(work, 'runs', `${stamp}.log`), log = [];
const done = (code, word, text, notes = []) => {
  fs.mkdirSync(path.dirname(logFile), { recursive: true }); fs.writeFileSync(logFile, [`${word} ${text}`, ...notes, ...log].join('\n') + '\n');
  fs.readdirSync(path.dirname(logFile)).sort().slice(0, -20).forEach(f => fs.rmSync(path.join(path.dirname(logFile), f), { force: true }));   // 只留最近 20 份
  console.log([`${word} ${text}（${((Date.now() - started) / 1000).toFixed(1)} 秒）`, ...notes.slice(0, 4).map(n => `  ${n}`), ...(code || notes.length > 4 ? [`  完整紀錄 ${path.relative(root, logFile)}`] : [])].join('\n'));
  process.exit(code);
};

try {
  const label = args.find(a => /^第.*題$/.test(a));
  const hasQuestion = args.includes('--question');
  const raw = hasQuestion ? take('--question') : label?.slice(1, -1);
  if (label) args.splice(args.indexOf(label), 1);
  const question = Number(raw);
  if ((label || hasQuestion) && ((label && hasQuestion) || !/^[1-9]\d*$/.test(raw) || !Number.isSafeInteger(question) || args.length !== 1 || same))
    done(2, 'UNKNOWN', '題號需搭配單一攤位，從 1 起算，例如 D26 第1題 或 日文系 --question 1');
  const targets = args.map(a => {
    const hit = resolve(a);
    if (hit.length !== 1) done(2, 'UNKNOWN', hit.length ? `「${a}」對到多個，請用代號指定` : `找不到「${a}」`, hit.map(h => `${h.code} ${h.name}`));
    return hit[0];
  });
  if (question && targets[0].kind !== 'booth') done(2, 'UNKNOWN', '題號只適用於攤位');
  const commit = baseCommit(wanted), files = changedFiles(commit);
  const isModel = f => f.startsWith(`${MODEL}/walk/`) || f.startsWith(`${MODEL}/src/`);
  const isContent = f => /^src\/(content|systems\/baozhong)\/[^/]+\.json$/.test(f);
  const errors = [], summary = [];

  // 山下模型
  let now;
  if (files.some(isModel)) {
    now = current();
    const { groups, lagging } = compare(before(commit), now);
    errors.push(...now.faceErrors);
    for (const g of groups) { summary.push(`${g.name} 幾何${g.parts}${g.skins ? ` 外觀${g.skins}` : ''} 碰撞${g.walls}${g.floor ? ' 高度變' : ''}`); log.push(`\n[${g.name}]`, ...g.detail); }
    errors.push(...lagging.map(l => `碰撞沒跟上：${l}`));
    if (same && groups.length) errors.push('應該完全相同，但模型有變');
    if (targets.length) {
      const allow = new Set(targets.filter(t => t.kind === 'building').map(t => t.name));
      const other = groups.filter(g => !allow.has(g.name));
      if (other.length) errors.push(`動到指定以外的地方：${other.map(g => g.name).join('、')}`);
      for (const name of allow) if (!groups.some(g => g.name === name)) errors.push(`${name}沒有任何變化，可能改到沒生效的程式。用 ai:find 查真正的位置`);
    }
  } else if (targets.some(t => t.kind === 'building')) errors.push('模型檔案沒有改動');

  // 內容資料
  const content = files.filter(isContent), changes = contentChanges(commit, content);
  const booths = targets.filter(t => t.kind === 'booth');
  if (changes.length) { summary.push(`內容 ${changes.length} 處`); log.push('\n[內容]', ...changes.map(c => `${c.file} ${c.path}\n  - ${JSON.stringify(c.from)?.slice(0, 200)}\n  + ${JSON.stringify(c.to)?.slice(0, 200)}`)); }
  if (content.length || booths.length) errors.push(...boothErrors());
  if (question) {
    const id = booths[0].code;
    summary.push(`${id} 第${question}題`);
    errors.push(...questionErrors(changes, id, question));
  } else if (booths.length) {
    const ids = new Set(booths.map(b => b.code)), other = changes.filter(c => !ids.has(c.booth));
    if (other.length) errors.push(`動到指定以外的內容：${other.slice(0, 3).map(c => `${path.basename(c.file)} ${c.path}`).join('、')}`);
    for (const id of ids) if (!changes.some(c => c.booth === id)) errors.push(`${id} 的內容沒有任何變化`);
  } else if (targets.length && changes.length) errors.push('只指定了建築，但內容資料也有改動');
  const run = (name, cmd) => { const r = spawnSync(process.execPath, cmd, { cwd: root, encoding: 'utf8' }); log.push(`\n[${name}] 結束碼 ${r.status}`, r.stdout, r.stderr); if (r.status !== 0) errors.push(`${name}沒過`); return r; };
  if (content.some(f => /baozhong/.test(f))) run('包種茶節流程測試', ['--test', 'tests/bz26-stage2.test.mjs', 'tests/baozhong-flow.test.mjs']);
  run('結構檢查', ['scripts/check.mjs']);

  // 沒檢查到的檔案要說清楚，不能當成通過
  const quiet = f => /\.(md|txt|csv|jpe?g|png)$/.test(f) || f.startsWith('scripts/ai/') || f === 'scripts/ai-tools.test.mjs' || f === 'package.json';
  const unused = files.filter(f => isModel(f) && !quiet(f) && now && !now.inputs.includes(f.slice(MODEL.length + 1)) && fs.existsSync(path.join(root, f)));
  const outside = files.filter(f => !isModel(f) && !isContent(f) && !quiet(f));
  const notes = [];
  if (unused.length) notes.push(`這些檔案不影響遊戲裡的山下模型：${unused.map(f => path.basename(f)).join('、')}`);
  if (outside.length) notes.push(`還沒檢查：${outside.slice(0, 5).join('、')}${outside.length > 5 ? ` 等 ${outside.length} 個` : ''}`, '請再跑 npm test；動到 src/ 另跑 npm run build 與 npm run smoke:production');

  const what = `${summary.join('；') || '模型與內容都沒有改變'}｜對照 ${commit.slice(0, 7)}`;
  if (errors.length) done(1, 'FAIL', what, [...errors, ...notes]);
  if (outside.length) done(2, 'PARTIAL', what, notes);
  done(0, 'PASS', what, notes);
} catch (e) {
  log.push(e.stack || String(e));
  done(2, 'ERROR', String(e.message || e).split('\n').slice(0, 3).join(' '));
}
