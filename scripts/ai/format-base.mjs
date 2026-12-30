// 把 base.json 排成一棟一行，方便搜尋、看差異和多人合併。只改排版，資料與順序不變。
//   node scripts/ai/format-base.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { root } from './model.mjs';
import { BASE } from './names.mjs';

export function format(data) {
  const row = v => (Array.isArray(v) && v.every(x => x && typeof x === 'object') ? `[\n${v.map(x => JSON.stringify(x)).join(',\n')}\n]` : JSON.stringify(v));
  return `{\n${Object.entries(data).map(([k, v]) => `${JSON.stringify(k)}:${row(v)}`).join(',\n')}\n}\n`;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = path.join(root, BASE), from = fs.readFileSync(file, 'utf8'), data = JSON.parse(from), to = format(data);
  if (JSON.stringify(JSON.parse(to)) !== JSON.stringify(data)) throw Error('排版前後資料不同，沒有寫入');
  if (to !== from) fs.writeFileSync(file, to);
  console.log(to === from ? 'base.json 已經是一棟一行' : 'base.json 已改成一棟一行');
}
