import * as THREE from 'three';
import {createDahCameraSweep} from './camera-volume.js';
import {createDahObstacleIndex} from './camera-obstacle-index.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// 預設跟隨距離約 3.4 公尺（state.dist 預設 6），滾輪最遠 5.2 公尺。
const FOLLOW=3.4/6,NEAREST=2,FARTHEST=5.2;
// 軟緩衝：旁邊有牆或樑時提早縮距的範圍。平地 1 公尺，走在大廳不會因路過的柱子忽遠忽近。
// 樓梯兩側和上方都很近，維持 3 公尺，才有足夠時間平順縮距。離梯段 1 公尺內逐漸放大。
// 範圍不能再大：上面樓層到處是樓梯，路過時鏡頭會在兩種距離之間來回。
const FLAT_BUFFER=1,STAIR_BUFFER=3;
/** 靠近梯段的程度：站在梯段上是 1，離開 1 公尺外是 0。stairs 為遊戲座標的梯段兩端與寬度。 */
function nearStairs(stairs,p){
 let best=0;
 for(const {a,b,width} of stairs){
  if(p.y<Math.min(a.y,b.y)-1||p.y>Math.max(a.y,b.y)+1)continue;
  const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz),0,1);
  const away=Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t)-width/2;
  best=Math.max(best,clamp(1-away,0,1));
 }
 return best;
}
/** 上下角度完全由玩家控制。遮擋只沿原軌道縮距，不切高位、不變焦。
 * 預看行進方向的遮擋，先縮距；後方持續淨空一小段時間才慢慢拉遠。
 */
export function createDahUserOrbit({camera,state,getPosition,obstacles=[],stairs=[]}){
 const index=createDahObstacleIndex(obstacles),sweep=createDahCameraSweep(),region=new THREE.Box3(),meshes=[],softMeshes=[],boxes=[],candidates=[];
 const target=new THREE.Vector3(),center=new THREE.Vector3(),previous=new THREE.Vector3(),motion=new THREE.Vector3(),back=new THREE.Vector3(),forecast=new THREE.Vector3();
 let time=null,distance=5,key=null,cached=null,waited=0,opening=false;
 return{reset(){time=null;key=null;cached=null;},update(){
  const p=getPosition();if(!p)return;
  const currentKey=[state.time,p.x,p.y,p.z,state.yaw,state.pitch,state.dist,camera.aspect,camera.fov,camera.zoom].join(':');
  if(currentKey===key&&cached){camera.position.copy(cached.cameraPosition);camera.quaternion.copy(cached.rotation);camera.updateMatrixWorld();return cached;}
  const dt=time===null?0:clamp(state.time-time,0,.1),warp=time===null||previous.distanceToSquared(p)>64;
  if(!warp&&dt>0)motion.subVectors(p,previous).divideScalar(dt).clampLength(0,10);else motion.set(0,0,0);
  const stairway=nearStairs(stairs,p),buffer=FLAT_BUFFER+(STAIR_BUFFER-FLAT_BUFFER)*stairway;
  previous.copy(p);time=state.time;sweep.beginFrame();
  if(warp)center.copy(p);else{const y=center.y+(p.y-center.y)*(1-Math.exp(-dt*10));center.copy(p);center.y=y;}
  target.copy(center);target.y+=1.05;
  const pitch=clamp(state.pitch??.22,-.05,1.15),yaw=state.yaw??0,desired=clamp((state.dist??6)*FOLLOW,NEAREST,FARTHEST);
  back.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  region.setFromCenterAndSize(target,forecast.set(2*(desired+1),2*(desired+1),2*(desired+1)));region.expandByPoint(forecast.copy(target).addScaledVector(motion,.6));
  meshes.length=softMeshes.length=boxes.length=0;for(const o of index.query(region,candidates)){if(o.mesh){if(!o.soft)meshes.push(o.mesh);if(o.bounds.max.y>target.y+.3)softMeshes.push(o.mesh);}else if(o.furniture)boxes.push(o);}
  const h=camera.near*Math.tan(camera.getEffectiveFOV()*Math.PI/360),radius=Math.hypot(camera.near,h,h*camera.aspect)+.02;
  const safeAt=point=>Math.max(.025,sweep(point,back,desired,radius,meshes,boxes)-.02);
  const safe=Math.min(desired,safeAt(target));let anticipated=safe;
  // 軟緩衝先感知樑邊與側牆；逐層擴張的球形成連續縮距區，
  // 不等到最小近面球擦到薄邊才一次退回數公尺。腳下樓板不參與軟區。
  const projectedTarget=target.dot(back);
  const facesOrbit=(normal,triangle)=>Math.abs(normal.dot(back))>.05&&Math.max(triangle.a.dot(back),triangle.b.dot(back),triangle.c.dot(back))-projectedTarget>.4;
  for(let padding=.1;padding<=buffer+.01;padding+=.1){const soft=sweep(target,back,desired,radius+padding,softMeshes,[],facesOrbit);anticipated=Math.min(anticipated,soft+padding);}
  if(!warp&&motion.lengthSq()>.01)for(const seconds of [.015,.025,.04,.06,.08,.1,.15,.2,.3,.4,.5,.6,.8,1,1.2]){forecast.copy(target).addScaledVector(motion,seconds);anticipated=Math.min(anticipated,safeAt(forecast)+seconds*.8);}
  // 舒適預判不是實體牆，不能在仍有空間時把相機推進人物頭部。
  // 只有真正硬碰撞可以短於近景下限。
  anticipated=Math.max(anticipated,Math.min(safe,1.3));
  const gap=anticipated-distance;
  if(warp||gap<.02){waited=0;opening=false;}
  else if(!opening){
   // 走過一排柱子時，柱間只空出一下子。等 0.4 秒再拉遠，避免一收一放。
   waited=gap>.35?waited+dt:0;opening=stairway>.5||waited>.4;
  }
  if(warp)distance=anticipated;
  else if(gap<0)distance=Math.max(anticipated,distance-dt*2.5);
  else if(opening)distance+=Math.min(dt*.8,gap*(1-Math.exp(-dt*3)));
  // 最後仍以實際近裁面為硬限制；不以平滑為由穿過牆或天花板。
  distance=Math.min(distance,safe);
  camera.position.copy(target).addScaledVector(back,distance);camera.lookAt(target);camera.updateMatrixWorld();
  let failed=false;for(const y of [.55,1.1,1.42]){forecast.set(p.x,p.y+y,p.z).project(camera);if(forecast.z<=-1||forecast.z>=1||Math.abs(forecast.x)>1||Math.abs(forecast.y)>1)failed=true;}
  key=currentKey;cached={position:p,center,target,back,distance,safe,anticipated,horizontalDistance:distance*Math.cos(pitch),highView:0,framingFailed:failed,failed,contact:null,furnitureLift:0,cameraPosition:camera.position.clone(),rotation:camera.quaternion.clone()};return cached;
 }};
}
