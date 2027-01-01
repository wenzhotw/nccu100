/**
 * 室內跟隨鏡頭。平地和樓梯共用同一個距離，不因牆、柱或櫃檯忽近忽遠。
 * 擋在鏡頭和角色之間的東西只在繪製時切掉，碰撞和模型不變。地板與踏階保留。
 * 取景高度、角度和視野沿用中正圖書館一樓的數值。
 */
import { MathUtils as M, Plane, Vector3 } from 'three';
import { camera } from '../../../core/engine.js';
import { state } from '../../../core/state.js';
import { pos } from '../../../core/gameplay.js';
import { EDGE } from './fabric.js';
import { blocker, clearOf, nearest } from './cutaway.js';
import { balconyZ } from './lookouts.js';
import { bounds, H, half, level, run, turn, stairs, gardenSteps, stairMask, stepHeight } from './plan.js';

const clip=M.clamp;
// 貼在柱上的告示會凸出一些，單獨切柱子時多留一圈。
const around=.28;
// 梯道淨寬的一半。切口留在兩側的牆和欄杆以內。
const wellOf=s=>s.straight?.95:half-(s.round?.2:.09);

export function roomView(nav,read){
  // 六片都排除的部分才切掉。依序是角色身後、地面或踏階，以及 x、z 兩個方向的範圍。
  // 用不到的那幾片推到遠處，片數固定，著色器就不用換來換去。
  const planes=[[0,0,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]].map(n=>new Plane(new Vector3(...n),-1e5));
  // 描邊是包在外面的反面外殼，實體切掉一半時會看到它的內側。切面往前移，讓外殼先消失。
  const shell=[new Plane(),...planes.slice(1)];
  function within(k,a,b){planes[k].constant=-b;planes[k+1].constant=a;}
  const materials=new Set();
  let stale=true,cutting=false,rise=0,ready=false;
  let watchingPond=false,atCounter=false,overlook=null;
  let teaAngle=null,teaMix=0,teaSteady=false;
  let baseClip=0;
  function tea(on,still){
    teaAngle=on?{yaw:state.yaw,pitch:state.pitch}:null;
    if(still||teaSteady)teaMix=on?1:0;
    teaSteady=on&&still;
  }
  function restoreClip(update=true){
    if(!baseClip)return;
    camera.near=baseClip;baseClip=0;
    if(update)camera.updateProjectionMatrix();
  }

  function special(){
    if(overlook!==null){
      // 從同一個欄杆內側定點轉頭，兩翼看出去的前後方向相反。
      const side=pos.x<0?-1:1;
      camera.position.set(side*6.088,level(4)+1.712,balconyZ);
      camera.fov=clip((overlook===0?55:49)+Math.max(0,1.33-camera.aspect)*23,42,80);
      camera.updateProjectionMatrix();
      if(overlook===0)camera.lookAt(-side*6.5,level(4)-1.37,balconyZ);
      else if(overlook>0)camera.lookAt(-1.044,level(2)+.25,-3.596);
      else camera.lookAt(0,level(2)+2.047,-13.014);
      return true;
    }
    if(atCounter){
      // 鏡頭在出餐口外側，餐盤下方預留選單高度。保持和遊戲相同的透視與燈光。
      const x=-15.17,z=2.463,h=level(2)+1.112,d=.93,angle=.807,yaw=.163;
      const bottom=clip((innerHeight<520?113:153)/innerHeight,0,.4);
      const half=.312/Math.min(1-bottom,camera.aspect*.92);
      const tilt=angle+Math.atan(half*bottom);
      const u=Math.sin(yaw),v=Math.cos(yaw);
      camera.position.set(x+d*Math.cos(angle)*u,h+d*Math.sin(angle),z+d*Math.cos(angle)*v);
      camera.fov=Math.atan(half)*360/Math.PI;camera.updateProjectionMatrix();
      camera.lookAt(camera.position.x-Math.cos(tilt)*u,camera.position.y-Math.sin(tilt),
        camera.position.z-Math.cos(tilt)*v);
      return true;
    }
    if(watchingPond){
      // 池面寬 2.68 公尺。窄螢幕改垂直視角，保留兩側石緣。
      camera.fov=2*Math.atan(.568/Math.min(1,camera.aspect))*180/Math.PI;
      camera.updateProjectionMatrix();
      camera.position.set(-.243,level(2)+3.842,-2.918);
      camera.lookAt(-1.053,level(2)+.32,-3.56);
      return true;
    }
    return false;
  }

  // 鏡頭落點下方的踏面，和腳底的高度差。下樓時身後的階梯比較高，鏡頭要跟著抬。
  function ground(z,feet){
    const s=nav.flight;
    return s?level(nav.lower)+H*stepHeight(s,pos.x,z,nav.lower)-feet:0;
  }

  // 這一層會擋住視線的東西。樓梯的斜板和扶手不在建樓時的清單裡，視線穿過梯間就從那裡切開。
  const obstacles=[];
  let listed=0;
  function gather(n){
    if(listed===n)return obstacles;
    listed=n;obstacles.length=0;
    const layer=read(n);
    obstacles.push(...layer.sight);
    for(const q of layer.overhangs)obstacles.push({x0:q.x-q.hx,x1:q.x+q.hx,z0:q.z-q.hz,z1:q.z+q.hz,lo:q.lo,hi:q.lo+.5});
    for(const s of stairs)if(n>=s.first&&n<=s.last)obstacles.push({...stairMask(s,n),lo:0,hi:H});
    if(n===2)for(const s of gardenSteps)obstacles.push({x0:s.x-.9,x1:s.x+.9,z0:s.z-s.length,z1:s.z,lo:0,hi:H});
    return obstacles;
  }

  function follow(dt){
    restoreClip(!!state.viewFov);
    cutting=false;
    if(special()){ready=false;return;}
    const {x,z}=pos,n=nav.floor,feet=nav.heightAt(x,z);
    const s=Math.sin(state.yaw),c=Math.cos(state.yaw),tilt=clip(state.pitch,.08,1.15);
    const distance=clip(state.dist*3.4/6,2.25,4.25);
    let boom=distance*Math.cos(tilt);
    // 跳起時只跟一部分高度，畫面不會整個往上彈。
    const lift=clip(pos.y-feet,0,.968)*.62;
    const up=Math.max(0,ground(z+c*boom,feet))*.85;
    // 跑下樓每秒約抬升 3 公尺。在平台換邊時高度差會突然改變，也照這個速度慢慢接上。
    rise=ready?rise+clip((up-rise)*(1-Math.exp(-dt*9)),-dt*3.2,dt*3.2):up;
    ready=true;
    let height=.86+Math.min(1.94,distance*Math.sin(tilt));
    // 平地的鏡頭留在天花板以下。梯間上方會切開，不受這個限制。
    if(!nav.flight)height=Math.min(height,(n===1?2.51:2.82)-.2);
    height+=rise+lift;
    // 抬頭看中庭和高處的門牌時，鏡頭同時放低，角色留在畫面下緣。
    const look=clip((.12-state.pitch)/.17,0,1);
    height-=look*.55;
    const portrait=camera.aspect<1;
    let down=Math.atan2(height-.86-lift,boom)-(innerHeight<=480?.041:.108)-look*.42;
    let yaw=state.yaw;

    if(teaAngle||teaMix){
      // 按下飲料機時靠近看茶罐落到取物口。玩家轉頭或走遠就交還方向。
      const vx=x+8.491,vz=z+7.497,d=Math.max(.13,Math.hypot(vx,vz));
      if(teaAngle&&(n!==2||nav.flight||(vx*s+vz*c)<d*.28||
         Math.abs(teaAngle.yaw-state.yaw)>.045||Math.abs(teaAngle.pitch-state.pitch)>.04))tea(false);
      teaMix=clip(teaMix+(teaAngle?1:-1)*dt*4.22,0,1);
      const k=teaMix*teaMix*(3-2*teaMix),swing=Math.atan2(vx,vz)-yaw;
      boom+=(.46-boom)*k;height+=(1.5-height)*k;
      yaw+=Math.atan2(Math.sin(swing),Math.cos(swing))*k;
      down+=(Math.atan2(height-.655,Math.hypot(vx+s*boom,vz+c*boom))-down)*k;
    }
    const cx=x+s*boom,cz=z+c*boom;
    camera.position.set(cx,feet+height,cz);
    camera.rotation.set(-down,yaw,0,'YXZ');
    state.camD=Math.hypot(boom,height-.86);
    if(!state.viewFov)camera.fov=portrait?73:58;
    baseClip=camera.near;camera.near=.055;camera.updateProjectionMatrix();

    for(const p of planes)p.constant=-1e5;
    let slope=0,ease=.06;
    const stair=nav.flight;
    if(stair){
      // 梯間永遠切開頭頂的斜板和平台。兩側的牆留著，鏡頭轉到牆外時範圍才跟著放寬。
      const well=wellOf(stair);
      within(2,Math.min(stair.x-well,cx-.4),Math.max(stair.x+well,cx+.4));
      // 兩座後梯的平台後方是牆，同樣留著。大廳主梯的平台懸在挑空處，沒有這面牆。
      if(!stair.round&&!stair.straight)within(4,-1e5,Math.max(stair.z+run+turn-.05,cz+.4));
      behind(x,z,s,c,nearest);
      // 身後的地面可能先斜後平，或先平後斜。切面連到鏡頭下方的地面，再抬到整段輪廓以上，
      // 多留一階的高度，踏階和樓板就不會被削成碎片。
      slope=ground(cz,feet)/boom;
      let bump=0;
      for(let d=.25;d<boom;d+=.25)bump=Math.max(bump,ground(z+c*d,feet)-slope*d);
      ease=bump+.2;
      // 鏡頭還沒抬到踏階上方時，改從腳底水平切開，擋住視線的幾階整塊消失。
      if(ease+slope*boom>height-.35){slope=0;ease=.06;}
    }else{
      const list=gather(n),y=.95+feet-level(n);
      const hit=blocker({x,y,z,dx:s,dy:(height-.95)/boom,dz:c,len:boom},list);
      if(!hit)return;
      const q=hit.column;
      if(q){
        planes[0].normal.set(1,0,0);planes[0].constant=-1e5;
        within(2,q.x0-around,q.x1+around);
        within(4,q.z0-around,q.z1+around);
      }else behind(x,z,s,c,clearOf(read(n).sight,x,z,s,c,Math.max(nearest,hit.t-.18)));
    }
    cutting=true;
    planes[1].normal.set(slope*s,-1,slope*c);
    planes[1].constant=feet+ease-slope*(x*s+z*c);
    planes[1].normalize();
    shell[0].copy(planes[0]);shell[0].constant-=.9;
  }
  function behind(x,z,s,c,gap){
    planes[0].normal.set(-s,0,-c);
    planes[0].constant=x*s+z*c+gap;
  }

  // 材質全棟共用，只在主鏡頭畫這個房間時套上切面，畫完立刻還原。
  function mount(scene,root){
    const before=scene.onBeforeRender,after=scene.onAfterRender;
    let active=null,enabled=false;
    // 帶切面的著色器要另外編譯。進門後每幀先備妥一種材質，第一次切開時才不會一次等完。
    const spare=Array.from({length:planes.length},()=>new Plane(new Vector3(0,1,0),1e5)),ready=new Set();
    function apply(m,list){
      m.clippingPlanes=list;m.clipIntersection=true;ready.add(m);
    }
    function restore(){
      if(!active)return;
      for(const m of materials){m.clippingPlanes=null;m.clipIntersection=false;}
      active.localClippingEnabled=enabled;active=null;
    }
    scene.onBeforeRender=function(renderer,world,eye,target){
      restore();
      if(eye===camera&&!state.viewCam){
        if(stale){
          materials.clear();stale=false;
          root.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))materials.add(m);});
        }
        let next=null;
        if(!cutting&&!state.busy)for(const m of materials)if(!ready.has(m)){next=m;break;}
        if(cutting||next){
          active=renderer;enabled=renderer.localClippingEnabled;renderer.localClippingEnabled=true;
          if(next)apply(next,spare);
          else for(const m of materials)apply(m,m===EDGE?shell:planes);
        }
      }
      // 遮擋篩選看到切面就不會拿切掉的牆去隱藏後方物件，所以要先套好。
      before.call(this,renderer,world,eye,target);
    };
    scene.onAfterRender=function(renderer,world,eye){
      after.call(this,renderer,world,eye);
      restore();
    };
  }
  return {...bounds,follow,mount,tea,restoreClip,invalidate(){stale=true;},
    pond(v){watchingPond=v;},counter(v){atCounter=v;stale=true;},balcony(v){overlook=v;},
    reset(){teaAngle=null;teaMix=0;teaSteady=false;ready=false;rise=0;watchingPond=false;atCounter=false;overlook=null;}};
}
