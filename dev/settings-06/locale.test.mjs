import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {preference, preferenceKey, makePreference, tr} from './locale.js';

test('Language is separate from existing game and appearance data',()=>{
  const storage=new Map([['nccu100-save','{"stories":["name-stone"]}'],['appearance','keep']]);
  const port={getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)};
  const pref=makePreference(port);
  const changes=[];
  pref.listen(value=>changes.push(value));
  assert.equal(pref.value,'zh-Hant');
  assert.equal(pref.select('bogus'),false);
  assert(pref.select('en'));
  assert(pref.select('en'));
  assert.equal(makePreference(port).value,'en');
  assert(pref.select('zh-Hant'));
  assert.deepEqual(changes,['en','zh-Hant']);
  assert.deepEqual([...storage],[['nccu100-save','{"stories":["name-stone"]}'],['appearance','keep'],[preferenceKey,'zh-Hant']]);
});
test('Language works for this session even if storage is blocked',()=>{
  const reject=()=>{throw Error('blocked')};
  const pref=makePreference({getItem:reject,setItem:reject});
  assert.equal(pref.value,'zh-Hant');
  assert.equal(pref.select('en'),false);
  assert.equal(pref.value,'en');
});
const read=name=>JSON.parse(readFileSync(new URL('../../src/content/'+name+'.json',import.meta.url),'utf8'));
test('Original principal, pangolin and crystal content maps in both languages',()=>{
  const principal=read('npcs').npcs.find(n=>n.id==='principal');
  const {pangolin,toasts}=read('dialogs');
  const {stories}=read('stories');
  const {ask,choices,grant,decline,afterToast,roof}=read('eagle');
  const lines=[...ask,...choices,...grant,...decline,afterToast,...roof.shout,...roof.caught,principal.tag,principal.title,pangolin.title,...Object.values(toasts),
    ...principal.dialog.flatMap(d=>d.lines),
    ...pangolin.dialog.flatMap(d=>d.lines),...stories.flatMap(s=>[s.title,...s.lines]),
    '進入四維堂','離開四維堂','拾取','交談','茶香邀請人','好，我要參加','下次再說'
  ].map(s=>s.replaceAll('{found}','2').replaceAll('{total}','3').replaceAll('{left}','1'));
  preference.select('en');
  for(const line of lines)assert.doesNotMatch(tr(line),/[\u4e00-\u9fff]/,line);
  assert.equal(tr('沒有列在試玩範圍的支線'),'沒有列在試玩範圍的支線');
  preference.select('zh-Hant');
  for(const line of lines)assert.equal(tr(line),line);
});
