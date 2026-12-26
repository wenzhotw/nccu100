import { TRACK_BY_ID } from './tracks.js';

export const CROSSFADE_SECONDS = 2;
export const MUSIC_VOICE_LIMIT = 48;
export const LOOKAHEAD_SECONDS = 0.16;
const hz=n=>440*Math.pow(2,(n-69)/12);
const styles={retro:{lead:'chip',bass:'pluck',chord:'mallet',drum:1},campus:{lead:'mallet',bass:'pluck',chord:'strum',drum:.75},river:{lead:'flute',bass:'pluck',chord:'mallet',drum:0},mountain:{lead:'flute',bass:'soft',chord:'soft',drum:.12},library:{lead:'piano',bass:'piano',chord:'piano',drum:0},festival:{lead:'brass',bass:'pluck',chord:'strum',drum:1.2},eagle:{lead:'chip',bass:'pulse',chord:'brass',drum:1.25},finale:{lead:'brassSoft',bass:'soft',chord:'soft',drum:.1}};
const scores=new Map();
/** 只在首次播放時整理曲譜；事件以實際秒數排序，旋律優先於背景。 */
export function scoreFor(id) {
  if(scores.has(id)) return scores.get(id);
  const T=TRACK_BY_ID[id]; if(!T) throw new Error('Unknown music track: '+id);
  const s=styles[T.style], b=60/T.bpm, events=[];
  const add=(type,t,d,volume,kind,n=0,priority=2)=>events.push({type,t,d,volume,kind,n,priority});
  const tone=(n,t,d,a,kind,priority=2)=>{if(n)add('tone',t,d,a,kind,n,priority);};
  const noise=(t,d,v,cut,high=true)=>{if(v>0)add('noise',t,d,v,high?'highpass':'lowpass',cut,3);};
  const kick=(t,v)=>add('kick',t,.16,v,'kick',0,3);
  T.melody.forEach((bar,i)=>{
    const t=i*4*b,c=T.harmony[i],quiet=T.style==='library',epic=T.style==='finale',airy=T.style==='mountain',river=T.style==='river',fast=T.style==='eagle'||T.style==='festival',verse=Math.floor(i/8);
    let pos=0;
    for(const [n,d] of bar){if(n){let inst=s.lead;if((T.style==='retro'||T.style==='campus')&&verse===1)inst='mallet';if(epic&&verse===0)inst='flute';
      tone(n,t+pos*b,d*b*(quiet||epic||airy?.94:.88),quiet?.13:.115,inst,0);
      if((epic&&verse>0)||(fast&&pos===0)) tone(n-12,t+pos*b,d*b*.85,.031,epic?'soft':'pulse');
    }pos+=d;}
    if(quiet||river){for(let j=0;j<4;j++){tone(j===0?c[0]-12:c[j],t+j*b,b*.9,quiet?.055:.065,s.bass,1);tone(c[(j+1)%4]+12,t+(j+.5)*b,b*.65,.028,s.chord);}}
    else if(airy||epic){tone(c[0]-12,t,4*b*.90,.085,'soft',1);for(let k=1;k<4;k++)tone(c[k],t+k*.018,4*b*.9,.033,'soft');
      if(epic&&verse>0){tone(c[0],t+2*b,1.9*b,.05,'brassSoft');kick(t,.095);}
      for(let j=0;j<4;j++)tone(c[(j+1)%4]+12,t+j*b,b*.67,.022,'mallet');
    } else {for(let j=0;j<4;j++){tone(j%2===0?c[0]-12:c[2]-12,t+j*b,b*.54,fast?.12:.095,s.bass,1);
      if(s.drum){if(j===0||j===2)kick(t+j*b,.08*s.drum);if(j===1||j===3)noise(t+j*b,.1,.04*s.drum,1600);noise(t+(j+.5)*b,.045,.016*s.drum,6500);}
      for(let k=1;k<4;k++)tone(c[k]+(k===1?12:0),t+(j+.5)*b,b*.28,.024,s.chord);
      if(T.style==='eagle')tone(c[0]-12,t+(j+.5)*b,b*.28,.038,'pulse');
    }}
    if(river||airy)noise(t,Math.min(1.1,b*2),river?.008:.005,river?1000:450,false);
  });
  events.sort((a,b)=>a.t-b.t||a.priority-b.priority);
  const score={events,duration:T.melody.length*4*b};scores.set(id,score);return score;
}
/** 共用 AudioContext；最多兩條樂曲交叉淡化、48 個正在排程或發聲的音源。 */
export function createMusicEngine(ctx, bus, noiseBuffer, voiceLimit=MUSIC_VOICE_LIMIT) {
  const nodes=new Map();let layers=[],wanted='gate',paused=true;
  function release(o){const r=nodes.get(o);if(!r)return;nodes.delete(o);try{o.disconnect();r.links.forEach(x=>x.disconnect());}catch{/* 資源可能已斷開 */}}
  function register(o,t,stop,layer,links){nodes.set(o,{stop,layer,links});o.onended=()=>release(o);o.start(t);o.stop(stop);}
  function clearNode(o){try{o.stop();}catch{/* 已停止 */}release(o);}
  function clearLayer(layer){for(const [o,r] of nodes)if(r.layer===layer)clearNode(o);try{layer.gain.disconnect();}catch{/* 同上 */}}
  function prune(now){for(const [o,r] of nodes)if(r.stop<=now)release(o);for(const l of [...layers])if(l.end<=now){clearLayer(l);layers=layers.filter(x=>x!==l);}}
  function playEvent(e,t,layer){
    if(nodes.size>=voiceLimit)return;
    const d=e.d,v=e.volume,kind=e.kind;
    if(e.type==='tone'){
      const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
      const slow=kind==='soft'||kind==='brassSoft',pl=['pluck','strum','piano','mallet'].includes(kind);
      o.type=kind==='chip'?'triangle':['brass','pulse','brassSoft'].includes(kind)?'sawtooth':['soft','pluck'].includes(kind)?'triangle':'sine';
      o.frequency.value=hz(e.n);f.type='lowpass';f.frequency.value=kind==='brass'?2200:kind==='brassSoft'?1250:kind==='pulse'?680:kind==='soft'?950:kind==='flute'?3500:kind==='piano'?2700:3800;
      const a=Math.min(d*.25,slow?.12:kind==='flute'?.075:.008),r=slow?.32:kind==='piano'?.3:kind==='flute'?.15:.08,hold=Math.max(a+.002,d*(pl?.3:.85));
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+a);g.gain.exponentialRampToValueAtTime(Math.max(.0001,v*(pl?.19:.62)),t+hold);g.gain.exponentialRampToValueAtTime(.0001,t+d+r);
      o.connect(f);f.connect(g);g.connect(layer.gain);register(o,t,t+d+r+.02,layer,[f,g]);
      // 高音泛音對主旋律的音色最重要；淡化時若已達上限，省略泛音，保留主音。
      if(nodes.size<voiceLimit&&['chip','mallet','piano','flute','brassSoft','soft'].includes(kind)){
        const h=ctx.createOscillator(),hg=ctx.createGain(),end=t+Math.max(.07,d*(pl?.4:.75)+.08);
        h.type='sine';h.frequency.value=hz(e.n)*(kind==='mallet'?3.01:2);hg.gain.setValueAtTime(.0001,t);hg.gain.exponentialRampToValueAtTime(Math.max(.0002,v*(kind==='piano'?.22:.1)),t+Math.min(a,.025));hg.gain.exponentialRampToValueAtTime(.0001,end);
        h.connect(hg);hg.connect(layer.gain);register(h,t,end+.02,layer,[hg]);
      }
    }else if(e.type==='noise'){
      const o=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();o.buffer=noiseBuffer;f.type=kind;f.frequency.value=e.n;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(f);f.connect(g);g.connect(layer.gain);register(o,t,t+d+.015,layer,[f,g]);
    }else{
      const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(115,t);o.frequency.exponentialRampToValueAtTime(48,t+.13);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g);g.connect(layer.gain);register(o,t,t+.18,layer,[g]);
    }
  }
  function gainAt(l,now){const p=Math.max(0,Math.min(1,(now-l.rampStart)/Math.max(.001,l.rampEnd-l.rampStart)));return l.from+(l.to-l.from)*p;}
  function ramp(l,goal,now,seconds){const current=gainAt(l,now);l.gain.gain.cancelScheduledValues(now);l.gain.gain.setValueAtTime(current,now);l.gain.gain.linearRampToValueAtTime(goal,now+seconds);Object.assign(l,{from:current,to:goal,rampStart:now,rampEnd:now+seconds});}
  function newLayer(id,now,fade){const gain=ctx.createGain(),score=scoreFor(id),from=fade?0:1;gain.gain.value=from;gain.connect(bus);
    const l={id,gain,score,origin:now+.04,index:0,end:Infinity,from,to:from,rampStart:now,rampEnd:now};
    if(fade)ramp(l,1,now,CROSSFADE_SECONDS);return l;}
  function switchTo(id){if(!TRACK_BY_ID[id])return;wanted=id;if(paused)return;const now=ctx.currentTime;prune(now);
    if(layers.at(-1)?.id===id)return;
    // 快速切換時，只保留上一條與新的一條，不堆積淺淡的舊聲部。
    while(layers.length>1)clearLayer(layers.shift());
    if(layers.length){ramp(layers[0],0,now,CROSSFADE_SECONDS);layers[0].end=now+CROSSFADE_SECONDS;}
    layers.push(newLayer(id,now,layers.length>0));}
  function pause(){if(paused)return;paused=true;layers.forEach(clearLayer);layers=[];}
  function resume(){if(!paused)return;paused=false;switchTo(wanted);}
  function tick(){
    if(paused||ctx.state!=='running')return;const now=ctx.currentTime;prune(now);
    for(const l of [...layers].reverse()){
      // 背景恢復或主執行緒停頓：跳過已錯過的事件，不補放整段。
      const {events,duration}=l.score,elapsed=now-l.origin;
      if(elapsed>=duration){l.origin+=Math.floor(elapsed/duration)*duration;l.index=0;}
      while(l.index<events.length&&l.origin+events[l.index].t<now-.015)l.index++;
      if(l.index===events.length&&l.origin+duration<now+LOOKAHEAD_SECONDS){l.origin+=duration;l.index=0;}
      let count=0;while(l.index<events.length&&count++<96){const e=events[l.index],t=l.origin+e.t;if(t>now+LOOKAHEAD_SECONDS||t>=l.end)break;
        playEvent(e,Math.max(now+.001,t),l);l.index++;}
    }
  }
  return {switchTo,pause,resume,tick,get track(){return wanted;},get activeVoices(){return nodes.size;},get activeLayers(){return layers.length;}};
}
