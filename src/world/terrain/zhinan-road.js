/**
 * 指南路對面的行道樹、公車站、機車。
 */
import * as THREE from 'three';
import { scene } from '../../core/engine.js';
import { BOX, mk, outline, toon } from '../../render/kit.js';
import { boxC } from '../../core/collision.js';
import { tree } from '../vegetation.js';

/* ---------- 指南路對面：行道樹、公車站、機車 ---------- */
// 商店街那一段（buildings/zhinan-street）的人行道沒有行道樹，只種在西端之外
for(let x=165;x<=190;x+=11) tree(x,37,0.9);
[[-138,41],[-143,37],[-141,47],[-148,43],[-137,52]].forEach(([x,z])=>tree(x,z,1.05));   // 東端收尾
// 公車站牌在側門口的萊爾富前面，見 buildings/zhinan-street/streetscape.js
const WHEEL=new THREE.CylinderGeometry(0.22,0.22,0.12,12);
for(let i=0;i<6;i++){
  const g=new THREE.Group(); g.position.set(-38+i*1.3,0,14.6); g.rotation.y=Math.PI+(Math.random()-.5)*.15; scene.add(g);
  const c=['#e9eef2','#d6463a','#f0c94a','#5b8ed6','#9fd6c2','#2c2f38'][i%6];
  const b=mk(BOX,toon(c),0,0.52,0,{parent:g}); b.scale.set(0.42,0.5,1.3); outline(b,0).scale.set(1.12,1.1,1.04);
  const s=mk(BOX,toon('#2d2b33'),0,0.83,-0.2,{parent:g}); s.scale.set(0.36,0.1,0.6);
  [-0.5,0.55].forEach(z=>{ const w=mk(WHEEL,toon('#26242c'),0,0.22,z,{parent:g}); w.rotation.z=Math.PI/2; });
  const hb=mk(BOX,toon('#3a3d45'),0,1.05,0.55,{parent:g}); hb.scale.set(0.6,0.06,0.06);
}
boxC(-38.5,-31,13.8,15.4);
