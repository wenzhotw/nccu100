import { Group, MathUtils } from 'three';
import { camera } from '../../../../core/engine.js';
import { state } from '../../../../core/state.js';
import { late } from '../../../../core/late.js';
import { roomScene } from '../../../../core/rooms.js';
import { player } from '../../../../actors/player.js';
import { createLibrary } from './model.js';
import { createWalk } from './walk.js';
import { createFollow } from './follow.js';
import { createBubble } from './bubble.js';
import { fillSeats, readerDetail } from './readers.js';
import { flights } from './climb.js';

const levels = { '1F':'一樓', '2F':'二樓', B1:'地下一樓' };
const bounds = { x0:-21.2, x1:23.3, z0:-22.2, z1:13.6 };

function stopMotion(){
  late.resetHeldInput?.();
  state.vy=0;
  state.grounded=true;
}

// 同一個房間內連續爬樓。先在獨立群組完成模型，避免載入中斷時留下一半的場景。
export function prepareLibrary(){
  const root=new Group();
  const library=createLibrary(root);
  const {one,two,lower}=library;
  for(const room of Object.values(library))fillSeats(room);
  const bodies={'1F':one.b,'2F':two.b,B1:lower.b};
  const {walker,reset,heightAt,clamp,validatePosition}=createWalk(bodies);
  const follow=createFollow(bodies,camera);
  const bubble=createBubble(library);
  const clipping=[follow.plane];

  function followPlayer(dt){
    follow.orbit.yaw=state.yaw;
    follow.orbit.pitch=MathUtils.clamp(state.pitch,.07,1.15);
    follow.orbit.distance=MathUtils.clamp(state.dist*.54,2.25,4.25);
    state.camD=follow.apply(walker,true,dt);
    bubble.update(state.busy?null:walker,camera,follow.plane,true);
  }

  return {
    bounds,
    background:'#e0e9e7',
    camera:{...bounds,follow:followPlayer},
    walk:{speed:2.7,run:4.4,enclosed:true,headroom:()=>walker.flight==null ? .85 : 0},
    heightAt,validatePosition,
    clamp(p,context){ if(p===late.pos)clamp(p,context); },
    canExit:()=>walker.floor==='1F'&&walker.flight==null,
    zone:()=> '綜圖'+levels[walker.floor],
    build(){
      const scene=roomScene(this.id);
      scene.add(root);
      // 只裁去跟隨鏡頭前的障礙。還原繪圖器，不讓前景裁切影響自拍、校園或其他房間。
      let original;
      scene.onBeforeRender=(renderer,scene,eye)=>{
        original=renderer.clippingPlanes;
        if(eye===camera&&!state.viewCam)renderer.clippingPlanes=clipping;
        readerDetail(library,walker.floor,eye);
      };
      scene.onAfterRender=renderer=>{renderer.clippingPlanes=original;};
    },
    onEnter(){
      stopMotion();
      reset(late.pos);
      follow.reset(state.yaw);
      bubble.mount();
    },
    onExit(){
      stopMotion();
      bubble.unmount();
    },
    update(){
      const {floor,flight,x,z}=walker;
      this.miniSub=levels[floor];
      two.group.visible=floor!=='B1'||flight===1;
      lower.group.visible=floor==='B1'||flight===1||
        (floor==='1F'&&Math.abs(x-6.83)<4.4&&z<2.5);
      if(state.viewCam||state.busy)bubble.update(null);
      // 踏面比走動用的連續斜坡略高，只微調模型的腳底，不改碰撞高度。
      if(flight!=null){
        const f=flights[flight];
        player.position.y+=.124*MathUtils.smoothstep(Math.min(f.z0-z,z-f.z1),-.08,.19);
      }else if(floor==='1F'){
        if(Math.abs(x)<5.06&&z>-1.94&&z<3.82)player.position.y+=.018;
        if(Math.abs(x-20.67)<.65&&Math.abs(z-.35)<2.3)player.position.y+=.039;
      }
    },
  };
}
