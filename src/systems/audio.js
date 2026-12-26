/** 音樂與音效：共用 Web Audio，即時合成，不下載音檔。 */
import { createMusicEngine } from './music/engine.js';
import { createSceneSelector, selectScene } from './music/scene.js';
import { normalizePreferences, readPreferences, writePreferences, musicGain, sfxGain } from './music/preferences.js';
const AU=(()=>{
  let storage;try{storage=window.localStorage;}catch{/* 私密瀏覽 */}
  let prefs=readPreferences(storage),ctx=null,master,musicBus,sfxBus,noiseBuf=null,timer=null,musicEngine=null,eng=null,sir=null,sirOn=false;
  let override=null;const selector=createSceneSelector();
  const N=n=>440*Math.pow(2,(n-69)/12);
  function desired(){return override==='battle'?'eagle':override==='finale'?'finale':selector.current;}
  function mix(){if(!ctx)return;const t=ctx.currentTime;master.gain.setTargetAtTime(prefs.muted?0:0.7,t,.05);musicBus.gain.setTargetAtTime(musicGain(prefs,sirOn),t,.3);sfxBus.gain.setTargetAtTime(sfxGain(prefs),t,.08);}
  function syncMusic(){
    if(!musicEngine)return;musicEngine.switchTo(desired());
    if(prefs.muted||prefs.music===0||document.hidden){musicEngine.pause();stopTimer();}else{musicEngine.resume();startTimer();}
  }
  function stopTimer(){if(timer!==null){clearInterval(timer);timer=null;}}
  function startTimer(){if(timer===null&&!document.hidden&&!prefs.muted&&prefs.music>0)timer=setInterval(()=>musicEngine?.tick(),40);}
  function wake(){
    if(!ctx||document.hidden)return;
    if(ctx.state==='running'){syncMusic();startTimer();return;}
    try{const p=ctx.resume();p?.then(()=>{if(!document.hidden){syncMusic();startTimer();}}).catch(()=>{});}catch{/* 音效裝置可能暫時無法使用 */}
  }
  function init(){
    if(ctx){wake();return;}
    try{ctx=new (window.AudioContext||window.webkitAudioContext)();}catch{return;}
    master=ctx.createGain();master.gain.value=prefs.muted?0:0.7;master.connect(ctx.destination);
    musicBus=ctx.createGain();musicBus.gain.value=musicGain(prefs,sirOn);musicBus.connect(master);
    sfxBus=ctx.createGain();sfxBus.gain.value=sfxGain(prefs);sfxBus.connect(master);
    noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
    const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    musicEngine=createMusicEngine(ctx,musicBus,noiseBuf);
    syncMusic();wake();startTimer();
  }
  // 原戰鬥系統沿用 field/battle；field 恢復當前區域而非固定的單曲。
  function music(name){const next=name==='battle'||name==='finale'?name:null;if(next===override)return;override=next;syncMusic();}
  function scene(snapshot,now){const prev=selector.current,next=selector.update(selectScene(snapshot),now);if(prev!==next)syncMusic();}
  function setVolume(which,value){if(which!=='music'&&which!=='sfx')return;prefs=normalizePreferences({...prefs,[which]:value});writePreferences(storage,prefs);mix();syncMusic();}
  function toggle(){prefs={...prefs,muted:!prefs.muted};writePreferences(storage,prefs);mix();syncMusic();return prefs.muted;}
  // 背景停掉排程與音訊裝置；回前景不追趕數秒前的音符。
  document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){stopTimer();musicEngine.pause();try{ctx.suspend()?.catch(()=>{});}catch{/* 同上 */}}else wake();});
  // iOS 的中斷狀態可由下一次真正的互動恢復；不在未啟動前建立 AudioContext。
  document.addEventListener('pointerdown',()=>{if(ctx&&ctx.state!=='running')wake();},{passive:true,capture:true});
  function voice(type,freq,t,dur,vol,bus,att=0.005,rel=0.08,glide){
    const o=ctx.createOscillator(), g=ctx.createGain(); o.type=type; o.frequency.setValueAtTime(freq,t);
    if(glide) o.frequency.exponentialRampToValueAtTime(glide,t+dur);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+att); g.gain.exponentialRampToValueAtTime(0.0001,t+dur+rel);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t+dur+rel+0.02); }
  function noise(t,dur,vol,bus,hp,lp){
    const s=ctx.createBufferSource(); s.buffer=noiseBuf; const g=ctx.createGain(), f=ctx.createBiquadFilter(); f.type=hp?'highpass':'lowpass'; f.frequency.value=hp||lp;
    g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t+dur+0.02); }

  const SFX={
    jump:t=>voice('square',330,t,0.12,0.12,sfxBus,0.003,0.04,760),
    land:t=>noise(t,0.06,0.12,sfxBus,0,600),
    step:t=>noise(t,0.035,0.05,sfxBus,0,900+Math.random()*400),
    blip:t=>voice('square',880+Math.random()*120,t,0.025,0.035,sfxBus,0.002,0.015),
    open:t=>{ voice('triangle',660,t,0.06,0.12,sfxBus); voice('triangle',990,t+0.06,0.08,0.12,sfxBus); },
    gem:t=>[72,76,79,84,88].forEach((n,i)=>voice('triangle',N(n),t+i*0.06,0.14,0.14,sfxBus,0.003,0.2)),
    chime:t=>{ voice('sine',N(84),t,0.3,0.08,sfxBus,0.01,0.4); voice('sine',N(91),t+0.12,0.35,0.07,sfxBus,0.01,0.5); },
    grab:t=>{ voice('square',N(84),t,0.05,0.08,sfxBus,0.002,0.03,N(91)); voice('square',N(88),t+0.07,0.06,0.08,sfxBus,0.002,0.03,N(96)); },
    whistle:t=>{ for(let i=0;i<2;i++){ const o=ctx.createOscillator(), l=ctx.createOscillator(), lg=ctx.createGain(), g=ctx.createGain(), s0=t+i*0.32;
      o.type='sine'; o.frequency.value=2900; l.frequency.value=38; lg.gain.value=180; l.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001,s0); g.gain.exponentialRampToValueAtTime(0.16,s0+0.02); g.gain.setValueAtTime(0.16,s0+(i?0.45:0.2)); g.gain.exponentialRampToValueAtTime(0.0001,s0+(i?0.5:0.25));
      o.connect(g); g.connect(sfxBus); o.start(s0); l.start(s0); o.stop(s0+0.55); l.stop(s0+0.55); } },
    door:t=>{ noise(t,0.08,0.25,sfxBus,0,400); voice('square',120,t,0.05,0.12,sfxBus,0.002,0.04,70); },
    scream:t=>voice('sawtooth',900+Math.random()*300,t,0.35,0.05,sfxBus,0.01,0.1,380),
    horn:t=>{ voice('sawtooth',392,t,0.35,0.07,sfxBus,0.01,0.05); voice('sawtooth',494,t,0.35,0.06,sfxBus,0.01,0.05); },
    toot:t=>{ voice('square',523,t,0.08,0.06,sfxBus); voice('square',659,t+0.09,0.12,0.06,sfxBus); },
    /* 戰鬥用 */
    encounter:t=>{ voice('square',N(88),t,0.07,0.1,sfxBus,0.002,0.03); voice('square',N(95),t+0.08,0.16,0.1,sfxBus,0.002,0.06); },
    select:t=>voice('square',N(84),t,0.04,0.07,sfxBus,0.002,0.02),
    hit:t=>{ noise(t,0.16,0.35,sfxBus,0,1200); voice('square',200,t,0.1,0.12,sfxBus,0.002,0.05,60); },
    crit:t=>{ noise(t,0.22,0.4,sfxBus,0,2200); voice('sawtooth',300,t,0.18,0.1,sfxBus,0.002,0.05,50); },
    water:t=>{ noise(t,0.9,0.22,sfxBus,0,2600); for(let i=0;i<6;i++) voice('sine',N(84+i*2),t+i*0.07,0.08,0.05,sfxBus,0.002,0.05,N(96+i*2)); },
    sand:t=>{ noise(t,1.1,0.28,sfxBus,0,700); noise(t+0.3,0.8,0.18,sfxBus,3000); },
    holy:t=>[84,88,91,96,100].forEach((n,i)=>voice('sine',N(n),t+i*0.05,0.5,0.06,sfxBus,0.01,0.4)),
    sword:t=>{ noise(t,0.25,0.3,sfxBus,2500); voice('sawtooth',1400,t,0.22,0.06,sfxBus,0.002,0.05,180); },
    heal:t=>[72,76,79,84,79,84,88].forEach((n,i)=>voice('triangle',N(n),t+i*0.07,0.1,0.09,sfxBus,0.003,0.12)),
    flee:t=>[79,74,70,67].forEach((n,i)=>voice('square',N(n),t+i*0.06,0.05,0.07,sfxBus,0.002,0.03)),
    thunder:t=>{ noise(t,1.6,0.5,sfxBus,0,180); noise(t+0.05,0.5,0.25,sfxBus,0,900); },
    rain:t=>noise(t,0.45,0.025,sfxBus,2500),
    splash:t=>{ noise(t,0.5,0.35,sfxBus,0,2200); noise(t+0.1,0.8,0.2,sfxBus,1200); },
    neigh:t=>{ voice('sawtooth',N(83),t,0.45,0.05,sfxBus,0.01,0.2,N(71)); voice('square',N(90),t+0.05,0.25,0.025,sfxBus,0.01,0.12,N(78)); },
    clop:t=>noise(t,0.035,0.07,sfxBus,0,1500+Math.random()*500),
    faint:t=>voice('square',N(72),t,0.6,0.09,sfxBus,0.005,0.1,N(48)),
    win:t=>[[72,0],[76,0.12],[79,0.24],[84,0.36],[79,0.6],[84,0.72]].forEach(([n,d])=>voice('square',N(n),t+d,d>0.5?0.3:0.1,0.09,sfxBus,0.003,0.1)),
    lowhp:t=>{ voice('square',N(91),t,0.07,0.05,sfxBus,0.002,0.02); voice('square',N(91),t+0.14,0.07,0.05,sfxBus,0.002,0.02); },
    over:t=>[[67,0],[63,0.35],[60,0.7],[55,1.05]].forEach(([n,d])=>voice('triangle',N(n),t+d,0.4,0.12,sfxBus,0.005,0.3))
  };

  return {
    init,
    music, scene, setVolume,
    sfx(n){ if(!ctx||ctx.state!=='running'||document.hidden||prefs.muted||prefs.sfx===0||!SFX[n]) return; SFX[n](ctx.currentTime+0.005); },
    engine(on,speed){ if(!ctx||document.hidden) return;
      if(on&&!eng){ const o=ctx.createOscillator(), o2=ctx.createOscillator(), f=ctx.createBiquadFilter(), g=ctx.createGain(); o.type='sawtooth'; o2.type='square'; f.type='lowpass'; f.frequency.value=600; g.gain.value=0;
        o.connect(f); o2.connect(f); f.connect(g); g.connect(sfxBus); o.start(); o2.start(); eng={o,o2,g}; }
      if(eng){ const t=ctx.currentTime, sp=Math.abs(speed||0); eng.o.frequency.setTargetAtTime(45+sp*5,t,0.08); eng.o2.frequency.setTargetAtTime(22.5+sp*2.5,t,0.08);
        eng.g.gain.setTargetAtTime(on?0.045+sp*0.004:0,t,0.08);
        if(!on){ const e=eng; eng=null; setTimeout(()=>{ try{ e.o.stop(); e.o2.stop(); }catch(_){} },400); } } },
    siren(on){ if(!ctx||on===sirOn) return; sirOn=on;
      if(on){ const o=ctx.createOscillator(), l=ctx.createOscillator(), lg=ctx.createGain(), g=ctx.createGain(); o.type='square'; o.frequency.value=760; l.type='square'; l.frequency.value=1.4; lg.gain.value=170;
        l.connect(lg); lg.connect(o.frequency); g.gain.value=0.035; o.connect(g); g.connect(sfxBus); o.start(); l.start(); sir={o,l,g}; mix(); }
      else if(sir){ const e=sir; sir=null; e.g.gain.setTargetAtTime(0,ctx.currentTime,0.05); setTimeout(()=>{ try{ e.o.stop(); e.l.stop(); }catch(_){} },300); mix(); } },

    toggle,
    get muted(){return prefs.muted;},
    get preferences(){return {...prefs};},
  };
})();
export { AU };
