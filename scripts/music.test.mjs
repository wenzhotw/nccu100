import test from 'node:test';
import assert from 'node:assert/strict';
import { TRACKS, TRACK_BY_ID } from '../src/systems/music/tracks.js';
import { selectScene, createSceneSelector, isFestivalArea } from '../src/systems/music/scene.js';
import { normalizePreferences, readPreferences, writePreferences, MUSIC_PREF_KEY, musicGain, sfxGain } from '../src/systems/music/preferences.js';
import { scoreFor, createMusicEngine, MUSIC_VOICE_LIMIT, CROSSFADE_SECONDS } from '../src/systems/music/engine.js';

test('八首曲譜長度、節拍、事件順序和有效音高',()=>{
  assert.equal(TRACKS.length,8);
  assert.equal(new Set(TRACKS.map(t=>t.id)).size,8);
  for(const t of TRACKS){assert.equal(t.melody.length,t.harmony.length);
    for(const bar of t.melody){assert.equal(bar.reduce((s,n)=>s+n[1],0),4);assert.ok(bar.every(([n,d])=>Number.isInteger(n)&&n>=0&&n<=127&&d>0));}
    const s=scoreFor(t.id);assert.equal(s.duration,t.melody.length*4*60/t.bpm);
    assert.ok(s.events.every((e,i)=>e.t>=0&&e.t<s.duration&&e.d>0&&(i===0||e.t>=s.events[i-1].t)));
    assert.equal(s.events.filter(e=>e.priority===0).length,t.melody.flat().filter(([n])=>n).length);
  }
  assert.deepEqual(TRACK_BY_ID.finale.melody,TRACK_BY_ID.gate.melody.slice(0,16));
});
test('場景、特殊情境優先順序與回到原場景',()=>{
  const s=(props={})=>selectScene({started:true,room:null,zone:'四維道',x:0,z:-50,...props});
  assert.equal(s({started:false}),'gate');
  assert.equal(s({zone:'指南路二段',x:-2,z:21}),'gate');
  assert.equal(s(),'campus');assert.equal(s({zone:'指南溪畔'}),'river');
  assert.equal(s({room:'dah-hsian'}),'river');
  assert.equal(s({room:'dah-hsian-2f'}),'library');
  assert.equal(s({zone:'中正圖書館前'}),'library');
  assert.equal(s({room:'uphill-campus'}),'mountain');
  assert.equal(s({room:'uphill-teaching'}),'mountain');
  assert.equal(s({zone:'渡賢橋'}),'mountain');
  assert.equal(s({festival:true}),'festival');
  assert.equal(s({festival:true,room:'siwei-hall'}),'festival');
  assert.equal(s({festival:true,room:'dah-hsian-2f'}),'library');
  assert.equal(s({festival:true,x:100}),'campus');
  assert.equal(s({festival:true,flying:true}),'eagle');
  assert.equal(s({racing:true}),'eagle');
  assert.equal(s({racing:false}),'campus');
  assert.equal(isFestivalArea(null,NaN,0),false);
});
test('跨界短暫來回不切曲、停留超過門檻才切換',()=>{
  const c=createSceneSelector();
  assert.equal(c.update('river',0),'gate');assert.equal(c.update('river',1),'gate');
  assert.equal(c.update('campus',1.1),'gate');assert.equal(c.update('river',1.2),'gate');
  assert.equal(c.update('river',2.6),'river');
  assert.equal(c.update('campus',2.8),'river');assert.equal(c.update('river',3.1),'river');
  assert.equal(c.update('campus',4),'river');assert.equal(c.update('campus',5.4),'campus');
  assert.equal(c.update('library',1),'campus');
});
test('獨立音量與靜音偏好、損毀及私密瀏覽',()=>{
  const values=new Map();const storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
  assert.deepEqual(readPreferences(storage),{music:1,sfx:1,muted:false});
  writePreferences(storage,{music:.4,sfx:0,muted:true});assert.deepEqual(readPreferences(storage),{music:.4,sfx:0,muted:true});
  assert.equal(values.size,1);assert.ok(values.has(MUSIC_PREF_KEY));
  assert.deepEqual(normalizePreferences({music:9,sfx:-1,muted:'yes'}),{music:1,sfx:0,muted:false});
  values.set(MUSIC_PREF_KEY,'{');assert.equal(readPreferences(storage).music,1);
  assert.doesNotThrow(()=>writePreferences({setItem(){throw Error('blocked');}},{}));
  assert.equal(readPreferences({getItem(){throw Error('blocked');}}).sfx,1);
  assert.equal(musicGain({music:.5},true),.08);assert.equal(sfxGain({sfx:.5}),.4);
});
function fakeAudio(){
  const starts=[],ramps=[];
  const p=()=>({value:0,setValueAtTime(v,t){assert.ok(Number.isFinite(v)&&Number.isFinite(t));},exponentialRampToValueAtTime(v,t){assert.ok(v>0&&Number.isFinite(t));},linearRampToValueAtTime(v,t){ramps.push([v,t]);},cancelScheduledValues(){}});
  const ctx={currentTime:0,state:'running'};
  const node=()=>({frequency:p(),gain:p(),connect(){},disconnect(){},start(t){assert.ok(Number.isFinite(t));starts.push(t);},stop(t){if(t!==undefined)assert.ok(Number.isFinite(t));}});
  Object.assign(ctx,{createGain:node,createOscillator:node,createBiquadFilter:node,createBufferSource:node});
  return {ctx,starts,ramps,bus:node()};
}
test('所有曲目以短視窗循環排程、限制音源、停頓不補播',()=>{
  for(const T of TRACKS){const {ctx,bus,starts}=fakeAudio(),m=createMusicEngine(ctx,bus,{});
    m.switchTo(T.id);m.resume();
    const duration=scoreFor(T.id).duration;
    for(let time=0;time<duration+2;time+=.04){ctx.currentTime=time;m.tick();assert.ok(m.activeVoices<=MUSIC_VOICE_LIMIT);}
    assert.ok(starts.length>100);
    const before=starts.length;ctx.currentTime+=180;m.tick();
    assert.ok(starts.length-before<=MUSIC_VOICE_LIMIT);
    assert.ok(starts.slice(before).every(t=>t>=ctx.currentTime));
    m.pause();assert.equal(m.activeVoices,0);assert.equal(m.activeLayers,0);
  }
});
test('淡化只有兩條曲目、快速切換時不累積舊音源',()=>{
  const {ctx,bus,ramps}=fakeAudio(),m=createMusicEngine(ctx,bus,{});
  m.resume();m.tick();ctx.currentTime=.3;m.switchTo('library');m.tick();
  assert.equal(m.activeLayers,2);
  assert.ok(ramps.some(([v,t])=>v===0&&Math.abs(t-(.3+CROSSFADE_SECONDS))<1e-6));
  assert.ok(ramps.some(([v,t])=>v===1&&Math.abs(t-(.3+CROSSFADE_SECONDS))<1e-6));
  for(const id of ['river','mountain','eagle','festival']){ctx.currentTime+=.2;m.switchTo(id);m.tick();assert.equal(m.activeLayers,2);assert.ok(m.activeVoices<=MUSIC_VOICE_LIMIT);}
  ctx.currentTime+=3;m.tick();assert.equal(m.activeLayers,1);assert.equal(m.track,'festival');
  ctx.state='suspended';const old=m.activeVoices;m.tick();assert.equal(m.activeVoices,old);
  m.pause();m.switchTo('campus');assert.equal(m.activeVoices,0);ctx.state='running';m.resume();assert.equal(m.track,'campus');assert.equal(m.activeLayers,1);
});
