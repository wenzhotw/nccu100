import { campus65, model, fromBase, fromLegacy, safePoint } from '../campus65/coords.js';
/**
 * 校園故事（可收集的發光水晶）。
 */
import * as THREE from 'three';
import { state } from '../core/state.js';
import { scene } from '../core/engine.js';
import { mk, toon } from '../render/kit.js';
import { IX } from '../world/layout.js';
import { roomScene } from '../core/rooms.js';
import { STORIES } from '../content/index.js';
import { glowTex } from '../world/environment/particles.js';
import { HC } from '../actors/player.js';

/* ---------- 校園故事 ---------- */
const crystals=[];
const CRY=new THREE.OctahedronGeometry(0.34,0);
function crystal(x,y,z,name,lines,room){
  const g=new THREE.Group(); g.position.set(x,y,z); (room?roomScene(room):scene).add(g);
  const m=mk(CRY,toon('#93eedf',{emissive:'#36b8a8',emissiveIntensity:0.55}),0,0,0,{parent:g,out:0.03}); m.scale.y=1.45;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#9ff5e6',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); s.scale.set(2.4,2.4,1); g.add(s);
  const ring=mk(new THREE.TorusGeometry(0.55,0.025,6,32),toon(HC.gold,{emissive:'#a8812f',emissiveIntensity:0.5}),0,0,0,{parent:g,cast:false}); ring.rotation.x=Math.PI/2;
  const c={g,m,ring,base:y,name,lines,got:false,room:room||null}; crystals.push(c); return c;
}
// 故事內容在 src/content/stories.json
// inside: true 是四維堂室內（x 是相對室內中心）；也可以寫 room: '房間 id'
STORIES.forEach(st=>{ const room=st.room||(st.inside?'siwei-hall':null);
  let at={x:st.x,z:st.z}, pin=st.mapAt;
  if(campus65 && !room) {
    const point=fromLegacy(st.x,st.z);
    at=safePoint(point.x,point.z,.65);
  }
  if(campus65 && room==='siwei-hall') pin=fromBase(49,-26.9);
  const y=st.y+(campus65 && !room ? model.ground(at.x,at.z) : 0);
  const c=crystal(at.x+(st.inside?IX:0),y,at.z,st.title,st.lines,room);
  c.id=st.id; c.mapAt=pin||at;
});
state.found=0; state.dogTalked=false;

export { crystals };
