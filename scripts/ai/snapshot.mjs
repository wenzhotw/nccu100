// 取得「現在」與「修改前」的模型記錄。結果放 test-results/ai/（已被 .gitignore 排除），來源一改就自動重建。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { root, MODEL, digest } from './model.mjs';

export const work = path.join(root, 'test-results/ai');
const cache = path.join(work, 'cache');
export const git = (...a) => execFileSync('git', ['-C', root, '-c', 'core.quotepath=false', ...a], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }).trim();

function build(dir) {
  fs.mkdirSync(cache, { recursive: true });
  const file = path.join(cache, `${digest(dir)}.json`);
  if (!fs.existsSync(file)) {
    const temp = `${file}.${process.pid}`;
    const run = spawnSync(process.execPath, [path.join(root, 'scripts/ai/model.mjs'), dir, temp], { encoding: 'utf8', timeout: 120000 });
    if (run.status !== 0) throw Error(`模型建不起來：\n${(run.stderr || run.error?.message || '').trim()}`);
    fs.renameSync(temp, file);
    // 只留最近 8 份，避免越積越多
    fs.readdirSync(cache).filter(f => f.endsWith('.json')).map(f => [fs.statSync(path.join(cache, f)).mtimeMs, f]).sort((a, b) => b[0] - a[0]).slice(8).forEach(([, f]) => fs.rmSync(path.join(cache, f)));
  }
  fs.utimesSync(file, new Date(), new Date());
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

export const current = () => build(path.join(root, MODEL));

/** 修改前的版本：預設是這條分支離開 main 的地方。 */
export function baseCommit(wanted) {
  if (wanted) return git('rev-parse', '--verify', `${wanted}^{commit}`);
  for (const main of ['origin/main', 'main']) try { return git('merge-base', 'HEAD', main); } catch { /* 沒有這個分支就試下一個 */ }
  return git('rev-parse', 'HEAD');
}
export function before(commit) {
  // 同一份來源樹只取一次：用 git 的樹指紋記住它對到哪一份快取
  const tool = digest(path.join(root, MODEL), true), link = path.join(cache, `${git('rev-parse', `${commit}:${MODEL}`).slice(0, 16)}-${tool}.link`);
  if (fs.existsSync(link)) {
    const file = path.join(cache, fs.readFileSync(link, 'utf8'));
    if (fs.existsSync(file)) { fs.utimesSync(file, new Date(), new Date()); return JSON.parse(fs.readFileSync(file, 'utf8')); }
  }
  const dir = path.join(work, `base-${process.pid}`);
  try {
    for (const file of git('ls-tree', '-r', '--name-only', commit, '--', `${MODEL}/walk`, `${MODEL}/src`).split('\n').filter(f => /\.(js|cjs|json)$/.test(f))) {
      const to = path.join(dir, path.relative(MODEL, file));
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.writeFileSync(to, execFileSync('git', ['-C', root, 'show', `${commit}:${file}`], { maxBuffer: 1 << 28 }));
    }
    const made = build(dir);
    fs.writeFileSync(link, `${digest(dir)}.json`);
    return made;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
/** 和修改前相比有動到的檔案，含還沒 commit 與新增的。 */
export function changedFiles(commit) {
  const list = [git('diff', '--name-only', '--no-renames', commit), git('ls-files', '--others', '--exclude-standard')].join('\n').split('\n').filter(Boolean);
  return [...new Set(list)].sort();
}
