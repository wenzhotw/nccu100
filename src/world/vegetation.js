import { campus65 } from '../campus65/coords.js';
/**
 * 樹與椰子樹的產生器，以及大道兩旁的植栽。
 */
import * as THREE from 'three';
import { sequence } from './exterior-materials.js';
import { scene } from '../core/engine.js';
import { SPH, mk, toon } from '../render/kit.js';
import { circC, colliders } from '../core/collision.js';
import { inLot } from './layout.js';
import { asPrefab } from './prefabs/index.js';
import { inPhotoDistrict } from './photo-district.js';
import { TRUNK, CROWN, foliageMaterial, treeModel, palmModel, plantGeometries } from './vegetation-models.js';

/**
 * 會擋鏡頭的樹冠清單：{ x, z, r 樹冠半徑, y0 樹冠底, y1 樹冠頂, parts 會變透明的網格 }
 * systems/foliage-fade.js 每一幀檢查，擋在鏡頭和主角中間的樹冠會淡掉。
 */
const FOLIAGE=[];
// 加大行道樹的上層樹冠。樹幹僅位於原有的花台、綠籬裡，沿用其碰撞。
// 不呼叫 tree()，避免再建立樹幹碰撞或更動遊戲的亂數序列。
function shadeTree(x,z,h,reachZ=0){
  const parts=[];
  const pf=asPrefab(()=>{
    const trunk=mk(TRUNK,toon('#635044'),x,h*.34,z,{out:reachZ ? .03 : 0});
    trunk.scale.set(1.2,h*.68/2.6,1.2);
    const rand=sequence(Math.round(100*x+67*z));
    // 正門左側往校內伸展，留出看校名碑的視線。
    const lean=z>0&&x<0?3.65:0;
    for(let k=0;k<13;k++){
      const a=k*2.4+rand()*.66, d=(k<8?.23+.12*rand():.14*rand())*h;
      const u=Math.cos(a), v=Math.sin(a);
      // 臨校舍的行道樹向馬路展枝，靠牆面的一側收短。
      const dx=u*d+lean, dz=reachZ ? reachZ+v*d*(v*reachZ<0 ? .4 : 1) : v*d-lean*.43;
      const y=h*((k<8?.74:.98)+.2*rand());
      if(k<8){
        const fork=h*(reachZ ? .32+.035*(k%4) : .46);
        const branch=new THREE.Vector3(dx,y-fork,dz);
        const b=mk(TRUNK,toon('#635044'),x+dx*.5,fork+branch.y*.5,z+dz*.5);
        const width=reachZ ? .67 : .46;
        b.scale.set(width,branch.length()/2.6,width);
        b.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),branch.normalize());
      }
      const m=mk(CROWN,foliageMaterial,x+dx,y,z+dz);
      m.rotation.set(.12*rand(),a,.35*rand()-.18);
      m.scale.set((.19+.12*rand())*h,(.16+.1*rand())*h,(.15+.13*rand())*h); parts.push(m);
    }
  },{fade:()=>parts});
  const crown={x,z:z+reachZ,r:.67*h,y0:.46*h,y1:1.47*h,parts,setFade:pf.setFade,setVisible:pf.setVisible,isVisible:pf.isVisible};
  FOLIAGE.push(crown);
  return crown;
}
if(!campus65){
for(const s of [-1,1]){
  shadeTree(s*11.5,-68,10.4+s*.84);
  shadeTree(s*17.85,12,10.94+s*1.32);
}
shadeTree(23.5,12,11.9);
}

/** force：照片街區裡面也要種（側門那條路的行道樹） */
function tree(x,z,s,force){
  if(!force&&inPhotoDistrict(x,z)) return;
  if(inLot(x,z)) return;
  // 樹、椰子樹、榕樹都是預製物件（world/prefabs）：同款一次畫完；擋視線時用 setFade 淡掉樹冠
  s=s||1; let parts;
  const canopy=Math.abs(x)<11&&z<0?1.6:1;
  const pf=asPrefab(()=>{
    const model=treeModel(x,s,canopy,Math.random);
    parts=model.parts;
    model.group.position.set(x,0,z);
    scene.add(model.group);
  },{fade:()=>parts});
  FOLIAGE.push({x,z,r:2.3*s*canopy,y0:1.9*s*canopy,y1:5.8*s*canopy,parts,setFade:pf.setFade,setVisible:pf.setVisible,isVisible:pf.isVisible});
  circC(x,z,0.4*s); FOLIAGE[FOLIAGE.length - 1].collider = colliders[colliders.length - 1];
}
const palms=[];
function palm(x,z,h,fan){
  if(inPhotoDistrict(x,z)) return;
  if(inLot(x,z)) return;
  h=h||9; let crown=null;
  const pf=asPrefab(()=>{
    const model=palmModel(h,fan,Math.random);
    crown=model.crown;
    model.group.position.set(x,0,z);
    scene.add(model.group);
  },{fade:()=>crown.children.map(p=>p.children[0]),sway:()=>crown});
  const top=crown.position.y;
  FOLIAGE.push({x,z,r:fan?2.6:3.4,y0:top-(fan?1.6:2.2),y1:top+1.4,parts:crown.children.map(p=>p.children[0]),setFade:pf.setFade,setVisible:pf.setVisible,isVisible:pf.isVisible});
  palms.push(crown); circC(x,z,0.4); FOLIAGE[FOLIAGE.length - 1].collider = colliders[colliders.length - 1];
}
if(!campus65){
[[-14,-68],[14,-68],[-17,-60],[16,-58]].forEach(p=>palm(p[0],p[1],8.5+Math.random()));
[-1,1].forEach(s=>{
  [[15,-22.5],[21,-23],[15,-41.5],[21,-41]].forEach(p=>palm(s*p[0],p[1],9+Math.random()*1.5));
  [[17.5,-27.5],[17.5,-36.5]].forEach(p=>palm(s*p[0],p[1],3.8+Math.random(),true));
});
[[-42,16.9],[-30,16.9],[16.6,9.2],[17,15.9]].forEach(p=>tree(p[0],p[1],0.95));
[[-36,7.5],[-29,7.5],[-21.5,7.3],[10,-5],[-10.5,-24.5],[10.5,-24.5],[-10.5,-39.5],[10.5,-39.5],[-9.5,-58],[9.5,-60],[-30,-62],[28,-60],[45,-48],[31,-55]].forEach(p=>tree(p[0],p[1],0.9+Math.random()*0.3));

}

/** 大榕樹：粗樹幹、垂下來的氣根、又寬又扁的樹冠（體育館前那棵） */
const ROOT=new THREE.CylinderGeometry(0.035,0.05,1,4);
function banyan(x,z,s){
  if(inLot(x,z)) return;
  s=s||1; const parts=[];
  const pf=asPrefab(()=>{
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=Math.random()*6; scene.add(g);
  const trunkMat=toon('#8a7a62');
  mk(new THREE.CylinderGeometry(0.55,0.85,4.2,9),trunkMat,0,2.1*s,0,{parent:g,out:0.05}).scale.setScalar(s);
  [[1.2,0.4],[-1,0.6],[0.3,-1.2]].forEach(([dx,dz])=>{ const b=mk(new THREE.CylinderGeometry(0.22,0.35,3.2,7),trunkMat,dx*0.9*s,3.6*s,dz*0.9*s,{parent:g,out:0.04}); b.rotation.set(dz*0.45,0,-dx*0.45); b.scale.setScalar(s); });
  [[0,5.2,0,3.4,0.6],[2.6,4.8,0.6,2.4,0.55],[-2.5,4.9,-0.4,2.5,0.55],[0.6,5,2.4,2.3,0.55],[-0.4,5.1,-2.5,2.3,0.55],[0,6.1,0,2.4,0.6]].forEach(([dx,y,dz,r,sy],i)=>{
    const m=mk(SPH,toon(['#6f8f4e','#7a9a55','#668548'][i%3]),dx*s,y*s,dz*s,{parent:g,out:0.1}); m.scale.set(r*s,r*sy*s,r*s); parts.push(m); });
  for(let i=0;i<14;i++){ const a=Math.random()*Math.PI*2, d=(1+Math.random()*3)*s, h=(1.6+Math.random()*2.2)*s;
    const r=mk(ROOT,toon('#8f8068'),Math.cos(a)*d,4.3*s-h/2,Math.sin(a)*d,{parent:g}); r.scale.y=h; }
  },{fade:()=>parts});
  FOLIAGE.push({x,z,r:4.2*s,y0:3.6*s,y1:7.4*s,parts,setFade:pf.setFade,setVisible:pf.setVisible,isVisible:pf.isVisible});
  circC(x,z,0.9*s); FOLIAGE[FOLIAGE.length - 1].collider = colliders[colliders.length - 1];
}

// three r149 的實例網格預設不做視錐裁切。待戶外預製物件同步建好後，
// 只啟用這裡的植栽批次。相機與陰影各用自己的視錐，未建立範圍的批次照舊繪製。
queueMicrotask(()=>{
  const plants=new Set([...plantGeometries(),ROOT]
    .map(geometry=>geometry.attributes.position));
  for(const mesh of scene.children){
    if(!mesh.isInstancedMesh||!mesh.userData.prefab)continue;
    const geometry=mesh.geometry;
    if(geometry.boundingSphere&&plants.has(geometry.attributes.position))mesh.frustumCulled=true;
  }
});

export { FOLIAGE, banyan, palm, palms, tree, shadeTree };
