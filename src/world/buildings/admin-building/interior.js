/**
 * 行政大樓採同一個遊戲房間。切換實際樓層時才換碰撞陣列和小地圖，走樓梯不轉場。
 * 牆面、字版及格磚共用；只在進樓時載入這個模組，每一層最多建一次。
 */
import * as THREE from 'three';
import { room,activeScene } from '../../../core/rooms.js';
import { renderer,camera as lens,contextRecovery } from '../../../core/engine.js';
import { POST } from '../../../render/post.js';
import { state } from '../../../core/state.js';
import { late } from '../../../core/late.js';
import { pos,vel,exitRoom,spots,transition } from '../../../core/gameplay.js';
import { setCameraColliderScene } from '../../../systems/camera-colliders.js';
import { resetCollisionHistory } from '../../../core/collision.js';
import { player,shadowBlob } from '../../../actors/player.js';
import { Fabric } from './fabric.js';
import { filterBatches,pairFlights } from './visibility.js';
import { ID,bounds,entry,driveEntry,exits,outside,driveOutside,lifts,liftArrival,level,stairs,gardenSteps,run,H,depth,half,flightSteps,footing,uses,circulation,cornerAt,jumpRoom } from './plan.js';
import { makeFlight,guardStair,rearLining } from './staircases.js';
import { liftBank,signal,direction } from './lifts.js';
import { drive } from './drive.js';
import { lobby } from './lobby.js';
import { ring2 } from './court.js';
import { atrium,panels } from './atrium.js';
import { gallery } from './gallery.js';
import { floorMap,directory } from './guide.js';
import { roomView } from './view.js';
import { walkabout } from './trail.js';
import { wayfinder } from './wayfinder.js';

// 鞋尖會比角色中心先碰到首階。只在預期會踏進上行開口時，
// 用最後一階的水平距離銜接抬腳。只調本棟的顯示高度，碰撞、鏡頭和換層仍走連續坡面。
const starts=[...stairs,...gardenSteps];
function landingRise(nav,p,v){
  if(Math.max(Math.abs(v.x),Math.abs(v.z))<=.25)return 0;
  const tread=run/flightSteps;
  function lead(gap,span,speed,cross){
    const t=1-gap/span;
    // 斜向掠過開口時，沿踏面平行方向的速度越大，預抬越少。
    const straight=Math.min(1,Math.max(0,2*speed/Math.max(.25,Math.abs(cross))-1));
    return H/(flightSteps*2)*.84*t*t*(3-2*t)*Math.min(1,(speed-.25)/1.55)*straight;
  }
  const landing=nav.flight;
  for(const s of starts){
    if(landing?landing!==s||s.straight:nav.floor<s.first||nav.floor>=s.last)continue;
    const d=depth(s,p.z),side=landing?-1:1;
    const bend=!landing&&cornerAt(s,nav.floor);
    if(bend&&d>=0&&d<bend.length){
      // 從窗邊橫向踏入後梯，改用轉角實際的級寬。
      const gap=bend.edge-p.x*bend.side,speed=v.x*bend.side,span=bend.width/bend.count;
      if(gap>=0&&gap<span&&speed>.25&&speed>=Math.abs(v.z)*.5){
        const reach=d+s.dir*v.z*gap/speed;
        if(reach>0&&reach<bend.length)return lead(gap,span,speed,v.z);
      }
    }
    const gap=landing?d-run:-d,speed=v.z*s.dir*side;
    if(gap<0||gap>=tread||speed<=.25||speed<Math.abs(v.x)*.5)continue;
    const x=p.x+v.x*gap/speed;
    if(s.straight){
      if(Math.abs(x-s.x)>.66)continue;
    }else{
      const limit=bend?Math.abs(s.x)-bend.edge:half-.31;
      const track=(x-s.x)*s.up*side;
      if(track<.32||track>=limit)continue;
    }
    return lead(gap,tread,speed,v.x);
  }
  return 0;
}

// 地名只隨換樓改變。縮短窄螢幕上的標籤交給樣式，避免旋轉手機重播抵達提示和鈴聲。
const floorNames=['','騎樓','大廳','學務處','教務處','總務處','校長室','會議室','國合處']
  .map((name,n)=>n+'F '+name);

// 擴充功能或系統中斷時，瀏覽器要到下一個事件才送出 webglcontextlost。
// 這一幀不可再查詢著色程式，否則 WebGL 的紀錄可能已經是 null。
const drawingPaused=()=>contextRecovery.lost||renderer.getContext().isContextLost();

// 原遊戲在轉場時暫停重繪。只在畫面變更時補畫一幀。
function repaint(id){
  if(!state.busy||state.room!==id||drawingPaused())return;
  const scene=activeScene();
  if(POST)POST.render(scene,lens,state.time,!!id);
  else renderer.render(scene,lens);
}
// 等鏡頭移到新站位，避免開幕時樓層字樣已更新，背景卻還留在上一層。
function reveal(id){
  requestAnimationFrame(()=>requestAnimationFrame(()=>repaint(id)));
}

function* storey(n){
  const b=new Fabric(n+'F・'+uses[n]);
  b.group.position.y=level(n);
  if(n===1){drive(b);yield;}
  else if(n===2){lobby(b);yield;ring2(b);panels();yield;}
  else{gallery(b,n);yield;}
  for(const s of stairs)guardStair(b,s,n);
  liftBank(b,n);
  b.group.userData.stations=b.stations;
  yield* b.prepareArt();
  return b.finish();
}

function light(scene){
  scene.add(new THREE.HemisphereLight('#fffaf2','#bfccda',.881));
  const sun=new THREE.DirectionalLight('#fffaf1',.509);
  sun.position.set(7,16,6);scene.add(sun);
}

// 進樓時燈光會換一組。趁關幕分批準備本棟實際會用到的材質，
// 避免第一張室內畫面一次等完所有著色程式。人物留給遊戲原本的繪製流程。
function* warmShaders(root,stop){
  const sample=new THREE.Scene(),seen=new Set(),queue=[];
  light(sample);
  for(const child of root.children)child.traverseVisible(m=>{
    if(!m.isMesh||Array.isArray(m.material))return;
    const kind=m.isInstancedMesh?(m.instanceColor?2:1):0;
    const key=m.material.id*3+kind;
    if(seen.has(key))return;
    seen.add(key);queue.push(m);
  });
  // 後製先畫至離屏目標，其色彩空間與直接畫到螢幕不同。只編譯，不畫入螢幕。
  const target=POST?.enabled?new THREE.WebGLRenderTarget(1,1,{depthBuffer:false}):null;
  try{
    for(const m of queue){
      if(performance.now()>stop||renderer.getRenderTarget()||drawingPaused())return;
      const probe=m.isInstancedMesh?new THREE.InstancedMesh(m.geometry,m.material,1):new THREE.Mesh(m.geometry,m.material);
      if(m.instanceColor)probe.instanceColor=m.instanceColor;
      sample.add(probe);
      try{
        if(target)renderer.setRenderTarget(target);
        renderer.compile(sample,lens);
      }finally{
        if(target)renderer.setRenderTarget(null);
        sample.remove(probe);
      }
      yield;
    }
  }finally{target?.dispose();}
}

export function prepareAdmin(){
  const r=room(ID),root=new THREE.Group(),levels=new Map(),links=new Map();
  root.name='行政大樓・公共空間';
  // onEnter 直接把靜態建築群交給鏡頭系統。換場初掃先略過，避免掃兩次。
  root.userData.cameraCollider=false;
  const nav=circulation(changeLevel),camera=roomView(nav,model);
  let vertical=null,mini,arrival=2,closeGuide=null,roof=null,base=null;
  const drafts=new Map();
  let pending=null;
  function model(n,onePart=false){
    if(levels.has(n))return levels.get(n);
    if(!drafts.has(n))drafts.set(n,storey(n));
    const parts=drafts.get(n);
    let result=parts.next();
    if(onePart&&!result.done)return null;
    while(!result.done)result=parts.next();
    const b=result.value;
    drafts.delete(n);
    levels.set(n,b);root.add(b.group);
    return b;
  }
  // 只準備這次開門看得到的場景。借用原有關幕時間，不改轉場的長度。
  // 更新慢時，房間切換會接手同一份產生器，不必等待另一份工作。
  function* stage(n,where,stop){
    const view=layers(n,where);
    // 從騎樓先進一樓，再搭電梯上樓時，挑空和陶壁會在這時初次出現。
    const opening=!r.built||((view&256)!==0&&!vertical);
    while(!model(n,true))yield;
    if(view&512)while(!model(2,true))yield;
    yield;
    if((view&256)&&!vertical){vertical=atrium();root.add(vertical);yield;}
    for(const stair of stairs){
      if(!(view&stairFlag(stair)))continue;
      for(let i=stair.first;i<stair.last;i++){
        const detail=i===n||i===n-1;
        if(detail||stair.round)link(stair,i,detail);
      }
      yield;
    }
    if(opening)yield* warmShaders(root,stop);
  }
  // 走樓梯沒有黑幕。只準備即將踏入的那一層，真正跨入梯段後才顯示。
  // 從騎樓走後廊時提早準備二樓。其他樓層只在朝梯口移動時啟動。
  function nextLanding(n){
    const x=pos.x,z=pos.z,v=vel.z;
    if(n===1)return z< -10.85?2:0;
    if(n===2&&Math.abs(vel.x)>.3){
      const stair=stairs[x<0?1:2],turn=cornerAt(stair,n),gap=turn.edge-x*turn.side;
      if(vel.x*turn.side>0&&gap>0&&gap<1.95&&z>stair.z-.114&&z<stair.z+turn.length)return 3;
    }
    if(Math.abs(v)<.3)return 0;
    const garden=gardenSteps[x>0?1:0];
    if(Math.abs(x-garden.x)<.78){
      const progress=(z-garden.z)*garden.dir;
      if(n===2&&v<0&&progress<0&&progress> -2.3)return 3;
      if(n===3&&v>0&&progress>garden.length&&progress<garden.length+2.25)return 2;
    }
    const stair=stairs[z>0?0:x<0?1:2];
    const d=(stair.z-z)*stair.dir;
    if(v*stair.dir<0||d<0||d>1.95||Math.abs(x-stair.x)>1.855)return 0;
    const to=n+((x-stair.x)*stair.up>0?1:-1);
    return to>=stair.first&&to<=stair.last?to:0;
  }
  function* approaching(to){
    let b;
    while(!(b=model(to,true)))yield;
    b.group.visible=false;
    yield;
    if(to===2)yield* warmShaders(b.group,Infinity);
  }
  function schedule(n,where){
    if(levels.has(n)&&(vertical||!(layers(n,where)&256)))return;
    start(stage(n,where,performance.now()+490),true);
  }
  function start(next,transitioning){
    const from=nav.floor;
    pending?.return();pending=next;
    function step(){
      if(next!==pending)return;
      const leftApproach=!transitioning&&(state.room!==ID||nav.floor!==from||nav.flight);
      if(!!state.busy!==transitioning||leftApproach||drawingPaused()){
        next.return();pending=null;return;
      }
      // 小工作可連續處理，較大的工作完成一件就將時間還給動畫。
      const until=performance.now()+(transitioning?7:3);
      do {
        if(next.next().done){pending=null;return;}
      }while(performance.now()<until);
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function link(s,n,detail){
    const key=s.id+n+(detail?'實':'遠');
    if(!links.has(key)){
      const group=makeFlight(s,n,detail);
      root.add(group);links.set(key,group);
      if(!s.round&&detail){
        const peer=links.get((s.x<0?'east':'west')+n+'實');
        if(peer)pairFlights(peer,group);
      }
    }
    return links.get(key);
  }
  // 挑空處仍看得到樓下陶壁和跨樓梯段。外廊與車道不畫被牆壁遮住的遠處樓層。
  // 位置只要沒跨過可見界線，就沿用上次的清單。樓層切換與跨層樓梯段分開記錄。
  let visibleCode=-1,selfie=null,cameraWork=false;
  const stairFlag=s=>s.round?256:s.x<0?1024:2048;
  function layers(n,p){
    const lookout=n>=4&&p.z>-13&&p.z< -4.01;
    const atr=n>=2&&(lookout||n<8&&(n===2||Math.abs(p.x)<11.82||p.z>5.04||p.z< -17.11));
    const yard=atr&&(n===2||p.z>4.98||n===3||Math.abs(p.x)<7.64||lookout);
    // 二樓從大廳就能斜望左後梯的腰牆窗，以及右後梯伸向走廊的轉角踏步。
    // 只有交誼廳深處隔著整面實牆。其餘位置交給鏡頭的可見範圍判斷。
    const hall=n===2&&p.x> -12.8;
    const west=hall||p.z< -6.01&&Math.abs(stairs[1].x-p.x)<10.5;
    const east=hall||p.z< -6.01&&Math.abs(stairs[2].x-p.x)<10.5;
    return (atr?256:0)|(yard?512:0)|(west?1024:0)|(east?2048:0);
  }
  function visible(){
    const n=nav.floor,s=nav.flight;
    const code=n|(s?nav.lower<<4:0)|layers(n,pos);
    if(!s&&!pending&&!state.busy&&levels.size<8){
      const to=nextLanding(n);
      if(to&&!levels.has(to))start(approaching(to),false);
    }
    if(code===visibleCode)return;
    visibleCode=code;camera.invalidate();
    const atr=!!(code&256),yard=!!(code&512);
    if(atr&&!vertical){vertical=atrium();root.add(vertical);}
    if(vertical)vertical.visible=atr;
    const a=s?nav.lower:n,b=s?a+1:n;
    if(s){model(a);model(b);}
    if(yard)model(2);
    for(const [k,f] of levels)f.group.visible=k===a||k===b||k===2&&yard;
    for(const g of links.values())g.visible=false;
    const rear=!!(code&(1024|2048));
    // 從上層天井斜看二樓腰牆，也能看見一樓後梯。在遠景把既有下層收口移至二樓下方。
    // 只有未載入後梯、且玩家完全位於三樓以上才切換，不封住一、二樓的實際梯口。
    const distant=!rear&&yard&&a>=3;
    if((rear||distant)&&!roof){
      roof=rearLining(stairs,true);base=rearLining(stairs,false);
      root.add(roof,base);
    }
    if(roof){
      roof.visible=rear&&b<8;base.visible=(rear&&a>1)||distant;
      // 從三樓往下看得到二樓時，梯井下緣也移到二樓。保留左後梯的腰牆開口。
      roof.position.y=level(b);base.position.y=level(distant||a===3&&yard?2:a);
    }
    for(const stair of stairs){
      if(!(code&stairFlag(stair)))continue;
      for(let i=stair.first;i<stair.last;i++){
        const detail=stair.round?i===n||i===n-1:i>=a-1&&i<=b;
        if(detail||stair.round)link(stair,i,detail).visible=true;
      }
    }
    // 跟隨鏡頭由這棟樓自行處理，但遊戲的自拍會直接查共用鏡頭索引。
    // 場景換過可見樓層後，先在幾個畫格內補上。停在原地不用一直重掃。
    if(selfie){
      selfie.scan.restart();
      cameraWork=true;
    }
  }
  let lamps=null,focus=null;
  function switchLamps(next){
    signal(lamps,null);direction(lamps);
    lamps=next;focus=null;
  }
  function changeLevel(n){
    pending?.return();pending=null;
    const b=model(n);
    switchLamps(b.lamps);
    r.colliders.length=0;r.colliders.push(...b.bodies);
    r.def.returnTo=n===1?driveOutside:outside;
    mini=floorMap(n,mini);finder.reset();
    visible();
  }
  // 圓幕張開後取消固定像素半徑，沿用校園原有的 160vmax。
  // 這樣在室內放大視窗、旋轉或投到較寬的螢幕時，四角不會殘留轉場底色。
  // 走路、換層和鏡頭沿用連續坡面，僅讓本棟人物和腳下陰影落在實際踏面。
  const stepOffset=new THREE.Vector3(),targetFoot=new THREE.Vector3();
  function placeOnStep(dt){
    const rise=state.grounded&&!state.busy?landingRise(nav,pos,vel):0;
    if(!state.grounded||state.busy||(!rise&&!nav.flight&&stepOffset.lengthSq()<.000001)){
      stepOffset.set(0,0,0);return;
    }
    const surface=footing(targetFoot,nav,pos,player.rotation.y,Math.hypot(vel.x,vel.z));
    if(rise>0)targetFoot.y=rise;
    stepOffset.lerp(targetFoot,1-Math.exp(-dt*22));
    player.position.copy(pos).add(stepOffset);
    shadowBlob.position.set(player.position.x,surface+.03,player.position.z);
  }
  let resetIris=false;
  function stand(s){
    stepOffset.set(0,0,0);
    resetIris=true;
    late.resetHeldInput?.();resetCollisionHistory();
    pos.set(s.x,s.y,s.z);vel.set(0,0,0);
    state.yaw=s.yaw;state.pitch=s.pitch;state.vy=0;state.grounded=true;
    state.swimming=false;state.near=null;state.talkFocus=null;state.viewCam=null;
    player.rotation.y=s.face;player.position.copy(pos);
    camera.reset();
  }
  const free=()=>!nav.flight;
  const interactions=[];
  function spot(id,where,ok,fn){
    const action={id:ID+'-'+id,room:ID,avoidGoal:true,...where,ok,fn};
    interactions.push(action);
    return action;
  }
  const trail=walkabout({nav,spot,camera,read:model,guide:(n,goal)=>finder.direct(n,goal),repaint:()=>reveal(ID)});
  const finder=wayfinder(nav,model,trail,()=>mini,()=>{closeGuide=directory(nav.floor,null,trail);});
  for(const [i,lift] of lifts.entries()){
    const {x,z,side}=lift;
    const panel={x,z:z+.229*side,r:2.152,label:'搭電梯'};
    const beside=()=>free()&&side*(pos.z-z)>0&&Math.abs(pos.x-x)<1.372;
    const ride=()=>{
      closeGuide=directory(nav.floor,target=>{
        const to=liftArrival(i,target);
        // 只有確認不同樓層才進到這裡。關幕開始時先畫方向，再預載目的樓層。
        direction(lamps,lift,target-nav.floor);
        requestAnimationFrame(()=>repaint(ID));
        schedule(target,to);
        transition(()=>{stand(to);nav.reset(target);reveal(ID);});
      },trail,finder.target());
    };
    spot('lift-'+lift.id,panel,beside,ride);
    // 從橫廊直走到電梯保持「搭電梯」。靠左讀海報時，在同一座電梯的服務範圍內
    // 保留原生的第二個按鈕，走過頭也能用 Q 直接選層。
    if(i===0)spot('clue',{x:7.632,z:7.197,r:1.54,label:'看本層集章線索',avoidGoal:true,alt:{label:panel.label,fn:ride}},
      ()=>nav.floor>=3&&state.grounded&&pos.x>7.61&&pos.z>6.97&&
        (pos.x<8.24||pos.x<8.354&&pos.z>7.81)&&beside()&&
        Math.hypot(pos.x-panel.x,pos.z-panel.z)<panel.r,trail.clue);
  }
  spot('drive-exit',exits[0],()=>free()&&nav.floor===1,exitRoom);
  spot('index',{x:6.743,z:13.36,r:2.623,label:'查看樓層導覽'},()=>free()&&nav.floor===2&&pos.z<14.311,
    ()=>{closeGuide=directory(2,null,trail);});
  spot('window',{x:11.394,z:12.91,r:1.769,label:'查詢洽公位置'},()=>free()&&nav.floor===2,
    ()=>{closeGuide=directory(2,null,trail);});
  // 只看目前樓層已建好的幾塊板。以板面上最靠近玩家的一點，比對同一側的其他互動。
  let paper;
  const bulletin=spot('poster',{x:0,z:0,r:1.32,label:'看看海報'},()=>{
    const list=levels.get(nav.floor)?.notices;
    if(!list||!free()||!state.grounded)return false;
    for(const board of list){
      const {x,z,nx,nz,half}=board;
      const depth=(pos.x-x)*nx+(pos.z-z)*nz;
      if(depth<.085||depth>1.30)continue;
      const u=(pos.x-x)*nz-(pos.z-z)*nx;
      if(Math.abs(u)>half+.115)continue;
      const along=Math.max(-half,Math.min(half,u));
      bulletin.x=x+along*nz;
      bulletin.z=z-along*nx;
      paper=board;
      return true;
    }
    return false;
  },()=>trail.poster(paper));
  return {
    bounds,background:'#c5e8f3',camera,
    walk:{enclosed:true,speed:3.674,run:5.548,headroom:()=>jumpRoom(nav,pos)},
    light,
    build(){r.scene.add(root);filterBatches(r.scene,root);camera.mount(r.scene,root);},
    arrive(via){
      arrival=via==='drive'?1:2;this.spawn=arrival===1?driveEntry:entry;
      schedule(arrival,this.spawn);
    },
    onEnter(){
      visibleCode=-1;
      stand(arrival===1?driveEntry:entry);nav.reset(arrival);
      // 限本棟的固定場景。跟著玩家的地面陰影會移動，不能當成牆反覆加進索引。
      selfie=setCameraColliderScene(root,{id:ID,bounds,x:pos.x,z:pos.z,time:state.time});
      cameraWork=!selfie.scan.idle;
      spots.push(...interactions);finder.enter();
      document.getElementById('prompt')?.classList.add('admin-controls');
      reveal(ID);
    },
    onExit(){
      camera.restoreClip();
      switchLamps(null);
      selfie=null;cameraWork=false;pending?.return();pending=null;
      document.getElementById('prompt')?.classList.remove('admin-controls','admin-lift');
      finder.leave();trail.leave();closeGuide?.();closeGuide=null;
      reveal(null);
      for(const s of interactions){const i=spots.indexOf(s);if(i!==-1)spots.splice(i,1);}
    },
    heightAt:nav.heightAt,
    clamp(p,ctx){if(p===pos&&ctx?.previous&&ctx.clear(p))nav.move(p,ctx.previous);},
    validatePosition(p){return Number.isFinite(p.x+p.y+p.z);},
    canExit:()=>free()&&nav.floor===2,
    update(dt){
      if(state.viewCam)camera.restoreClip();
      placeOnStep(dt);
      if(resetIris&&!state.busy){
        document.getElementById('fade')?.style.removeProperty('--r');
        resetIris=false;
      }
      visible();
      if(cameraWork){
        // 步行時將單次掃描預算限制在 1.5 毫秒。切換中沿用原有的時間分配。
        if(state.busy)selfie.step(pos.x,pos.z,state.time);
        else selfie.scan.work(1.5,pos.x,pos.z);
        cameraWork=!selfie.scan.idle;
      }
      const target=state.near?.id??null;
      if(target!==focus){
        focus=target;signal(lamps,focus);
        document.getElementById('prompt')?.classList.toggle('admin-lift',!!target?.startsWith(ID+'-lift-'));
      }
      trail.update(dt);
    },
    miniMap:()=>mini,
    zone:()=>floorNames[nav.floor],
  };
}
