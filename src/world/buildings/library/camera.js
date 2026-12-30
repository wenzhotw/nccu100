import { Euler, MathUtils as M, Plane, Vector3 } from 'three';
import { camera } from '../../../core/engine.js';
import { isPositionClear } from '../../../core/collision.js';
import { late } from '../../../core/late.js';
import { state } from '../../../core/state.js';
import { floorHeight, insideWall, onStairs } from './interior.js';

/** 沿用一樓預覽的跟隨視角。遊戲的水平轉角方向相反，俯角則直接由玩家控制。 */
export function createLibraryCamera() {
  const plane=new Plane(new Vector3(0,0,-1),1000);
  const rotation=new Euler(), probe=new Vector3();
  const sight={pos:new Vector3(),yaw:null,pitch:null,dist:null,wall:0,space:0};
  let boom=null, outside=null, restoreClipping;

  function enter() {
    outside??={near:camera.near,far:camera.far,fov:camera.fov};
    camera.near=.055;
    camera.far=159;
    camera.updateProjectionMatrix();
    boom=null;
    sight.yaw=null;
  }
  function exit() {
    restoreClipping?.();
    if(!outside) return;
    Object.assign(camera,outside);
    camera.updateProjectionMatrix();
    outside=null;
    plane.constant=1000;
  }

  function follow(dt) {
    const pos=late.pos, {yaw,pitch,dist}=state;
    const s=Math.sin(yaw), c=Math.cos(yaw), steps=onStairs(pos.x,pos.z);
    const slope=pos.z>17.8?floorHeight(pos.x+s,pos.z+c)-floorHeight(pos.x-s,pos.z-c):0;
    const tilt=M.clamp(pitch+slope*.22,.08,1.15);
    const distance=M.clamp(dist*3.4/6,2.25,4.25);
    const preferred=distance*Math.cos(tilt), rise=Math.min(steps?2.18:1.94,distance*Math.sin(tilt));
    // 拖曳、縮放或移動時才重算。鏡頭可以越過矮家具，但不能穿過實牆。
    if(yaw!==sight.yaw||pitch!==sight.pitch||dist!==sight.dist||!pos.equals(sight.pos)) {
      sight.pos.copy(pos);
      sight.yaw=yaw; sight.pitch=pitch; sight.dist=dist;
      sight.space=sight.wall=preferred;
      for(let t=.12;t<preferred+.08;t+=.08) {
        probe.set(pos.x+t*s,pos.y+.75+t*rise/preferred,pos.z+t*c);
        if(insideWall(probe.x,probe.z)) { sight.wall=t-.08; break; }
        if(t<sight.space&&!isPositionClear(probe,.16)) sight.space=t;
      }
    }
    const {wall,space}=sight, descent=M.smoothstep(slope,0,.89);
    const limit=Math.min(wall,preferred-descent*.43,Math.max(2.25,space));
    boom=boom===null||limit-boom<.001?limit:M.lerp(boom,limit,1-Math.exp(-dt*8.5));
    plane.normal.set(-s,0,-c);
    plane.constant=pos.x*s+pos.z*c+Math.max(.43,space+(space<preferred?-.18:.07));

    // 上平台時留在梯間，下樓時抬高到背後踏階上方。
    const close=1-M.smoothstep(boom,2.25,3.15), tight=1-M.smoothstep(boom,.42,2.2);
    const x=pos.x+s*boom, z=pos.z+c*boom;
    let height=.86+Math.max(rise,1.17*close+.73*tight,descent*2.13);
    height=Math.max(height,floorHeight(x,z)+.35-pos.y);
    if(steps) height=Math.min(height,3.12+2.03*M.smoothstep(z,19.16,20.64)-pos.y);
    camera.position.set(x,pos.y+height,z);
    state.camD=Math.hypot(boom,height-.86);
    const byTree=1-M.smoothstep(Math.hypot(pos.x+.646,pos.z-17.32),0,1.8);
    const lift=(innerHeight<=480?.041:M.lerp(.108,.067,close))+.113*byTree;
    camera.quaternion.setFromEuler(rotation.set(-Math.atan2(height-.86,boom)+lift+tight*.108,yaw,0,'YXZ'));
    const fov=(camera.aspect<1?73:58)+close*10;
    if(camera.fov!==fov) { camera.fov=fov; camera.updateProjectionMatrix(); }
  }

  // 地板保留到畫面下緣。共用材質只在主鏡頭畫這個房間時套用局部裁切。
  function mount(room) {
    const materials=new Set(), clipping=[plane];
    room.traverse(obj=>{
      if(!obj.isMesh) return;
      for(const mat of Array.isArray(obj.material)?obj.material:[obj.material]) {
        if(!mat.userData.libraryFloor) materials.add(mat);
      }
    });
    const previous=new Array(materials.size), before=room.onBeforeRender, after=room.onAfterRender;
    let activeRenderer=null, enabled;
    // 即使繪製中斷，也能在下一幀或離館時恢復材質和繪圖器。
    restoreClipping=()=>{
      if(!activeRenderer) return;
      let i=0;
      for(const mat of materials) mat.clippingPlanes=previous[i++];
      activeRenderer.localClippingEnabled=enabled;
      activeRenderer=null;
    };
    room.onBeforeRender=function(renderer,scene,eye,target) {
      restoreClipping();
      // 自拍時可見性篩選也要看得到主角身後的物件。
      if(eye!==camera||state.viewCam) {
        const constant=plane.constant;
        plane.constant=1000;
        try { before.call(this,renderer,scene,eye,target); }
        finally { plane.constant=constant; }
        return;
      }
      before.call(this,renderer,scene,eye,target);
      activeRenderer=renderer;
      enabled=renderer.localClippingEnabled;
      renderer.localClippingEnabled=true;
      let i=0;
      for(const mat of materials) {
        previous[i++]=mat.clippingPlanes;
        mat.clippingPlanes=clipping;
      }
    };
    room.onAfterRender=function(renderer,scene,eye) {
      restoreClipping();
      after.call(this,renderer,scene,eye);
    };
  }
  return {enter,exit,follow,mount,plane};
}
