// 名稱解析：代號、資料夾 id、全名、常用簡稱都可以。對到多個就全部列出，不自動挑第一個。
import fs from 'node:fs';
import path from 'node:path';
import { root, MODEL } from './model.mjs';

export const BASE = `${MODEL}/walk/base.json`;
const ALIAS = { B07: ['中圖', '圖書館'], B08: ['商院'], B27: ['綜院', '綜合院館'], B28: ['體育館'], B46: ['井塘樓', '教育學院'], B39: ['莊敬內舍'], B41: ['莊敬內舍'], B42: ['莊敬內舍'], B40: ['莊敬一舍'], B45: ['莊敬九舍'], B47: ['社資中心'] };

export function entities() {
  const base = JSON.parse(fs.readFileSync(path.join(root, BASE), 'utf8'));
  const booths = JSON.parse(fs.readFileSync(path.join(root, 'src/content/baozhong.json'), 'utf8')).booths;
  return [
    ...base.buildings.map((b, index) => ({ kind: 'building', code: b.code, id: b.id, name: b.name, alias: ALIAS[b.code] ?? [], index })),
    ...booths.map((b, index) => ({ kind: 'booth', code: b.id, id: b.id, name: b.dept, alias: [b.dept.replace(/學系$/, '系'), b.dept.replace(/語文學系$/, '文系').replace(/^日本文系$/, '日文系')], index })),
  ];
}
export function resolve(word) {
  const all = entities(), w = word.trim().toLowerCase();
  const exact = all.filter(e => [e.code, e.id, e.name, ...e.alias].some(v => v.toLowerCase() === w));
  return exact.length ? exact : all.filter(e => [e.id, e.name, ...e.alias].some(v => v.toLowerCase().includes(w)));
}
