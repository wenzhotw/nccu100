import { MathUtils as M, PerspectiveCamera, Plane, Vector2, Vector3 } from 'three';
import { camera, renderer, contextRecovery } from '../src/core/engine.js';
import { registerRoom, switchTo, carry } from '../src/core/rooms.js';
import { state } from '../src/core/state.js';
import { late } from '../src/core/late.js';
import { advance, dlg } from '../src/ui/dialog.js';
import { updateInteraction, updatePromptDisplay } from '../src/ui/interaction.js';
import { player, shadowBlob, animateHero } from '../src/actors/player.js';
import { createLibraryReaders } from '../src/world/buildings/library/readers.js';
import { toyLib } from '../src/actors/toy/parts.js';
import { resolve, isPositionClear, resetCollisionHistory } from '../src/core/collision.js';
import { POST, qualityTick, resetQualityMeasurement } from '../src/render/post.js';
import * as campus from 'virtual:campus65';
import { buildHall, loadInk } from '../src/world/buildings/library/hall.js';
import { prepareVisibility } from '../src/world/buildings/library/visibility.js';
import { drawPoemWall, poemName, poemText, floorHeight, libraryBounds, insideWall, onStairs } from '../src/world/buildings/library/interior.js';

// 僅預覽頁註冊，使用正式室內燈光和碰撞，合批內容限定為本頁的靜態場景。
Object.assign(state,{started:true,room:'library-preview',grounded:true,vy:0,time:0,walkPh:0});
document.body.classList.remove('title');
carry(player);
carry(shadowBlob);
const query=new URLSearchParams(location.search);
let plazaImage,gardenImage;
const plane=new Plane();
await loadInk();
campus.build();
let yard;
registerRoom({
  id:'library-preview', bounds:libraryBounds, background:'#bfe4f6',
  validatePosition:p=>Number.isFinite(p.x) && Number.isFinite(p.z),
  build() { yard=buildHall(campus); },
});
const scene=switchTo('library-preview');
renderer.shadowMap.enabled=false;
prepareVisibility(scene,yard,plane);
if(query.get('capture')==='plaza') {
  const eye=new PerspectiveCamera(61,7/4,.1,156);
  eye.position.set(.04,10,25);
  eye.lookAt(-2,1,49);
  const size=renderer.getSize(new Vector2());
  renderer.setSize(1120,640,false);
  renderer.render(scene,eye);
  plazaImage=renderer.domElement.toDataURL('image/png');
  renderer.setSize(size.x,size.y,false);
}
const {librarian,entranceReader,sofaReader,highReader,update:updateReaders}=createLibraryReaders(scene,state.room);
camera.near=.055;
camera.far=159;
camera.rotation.order='YXZ';
const $=id=>document.getElementById(id), canvas=renderer.domElement;
const dialog=document.querySelector('dialog'), stats=$('perf');
const photo=$('print'), image=photo.querySelector('img'), link=photo.querySelector('a');
stats.hidden=!query.has('perf');
renderer.info.autoReset=false;

// 定點照片視角與影片秒數。書房後側和左側走廊另參考校方平面圖。
const stops=[
  { name:'入口門廳', x:.85,z:22.15, yaw:.074, pitch:.047, t:591, pin:[.076,18.02] },
  { name:'大廳休憩區', x:.33,z:15.94, pin:[-.42,13.96], yaw:-.04, pitch:.025, t:616 },
  { name:'流通櫃台', x:11.2,z:12.7, yaw:2.49, pitch:.018, t:719, pin:[13.88,12.29] },
  { name:'木柵四詠', x:11.53,z:7.781, yaw:.68, narrowYaw:1.022, pitch:.067, t:672,pin:[13.14,2.608] },
  { name:'陳芳明書房', x:11.44,z:-8.69, yaw:-.69, pitch:-.014, t:686 },
  { name:'圓形沙龍', x:5,z:-13.38, yaw:0, pitch:-.13, t:689, pin:[5,-16.5] },
  { name:'校史展廊', x:-10.12,z:15.67, yaw:-.075, pitch:-.05, t:731 },
  { name:'電梯與樓梯', x:10.8,z:14.55, yaw:Math.PI, pitch:.002, t:723, pin:[11.08,18.1] },
  { name:'大廳高桌區', x:5.53,z:11.56, yaw:Math.PI, pitch:.04, t:648,pin:[3.2,10.4] },
  { name:'保全與等候區', x:2.493,z:22.735, yaw:.825, pitch:-.121, t:739, pin:[2.864,21.586] },
  { name:'校史時光旅行', x:-5.106,portraitX:-2.77,z:21.906, yaw:-Math.PI/2, pitch:.096, t:599, pin:[-5.07,20.69] },
  { name:'列印與查詢', x:11.62,z:10.915, yaw:-1.57, pitch:-.134, t:714, pin:[10.72,9.91] },
  { name:'玻璃中庭', x:11.86,z:3.537, yaw:-1.242, pitch:.048, t:673, pin:[8.55,4.09] },
  { name:'商學院窗景', x:5.764,z:23.665, yaw:Math.PI+.277, pitch:.204, t:580, pin:[5.721,24.873] },
  { name:'窗邊等候沙發', x:5.432,z:22.887, yaw:.292, pitch:-.211, t:724, pin:[6.44,15.681] },
  { name:'電梯後下樓梯', x:7.918,z:23.44, yaw:Math.PI/2, pitch:-.554, t:739, pin:[11.19,23.45] },
  { name:'天井花木', x:9.708,z:3.836, yaw:-1.166, pitch:-.144, t:673, pin:[4.45,1.62] },
  { name:'四維道地坪', x:.562,z:23.641, yaw:Math.PI, pitch:-.154, t:576, pin:[-.514,24.42] },
  { name:'大廳聖誕樹', x:-.646,z:17.32, yaw:-.766, pitch:-.044, followYaw:-.286, portraitYaw:-.459, followPitch:.094, t:616, pin:[-4.692,14.646] },
  { name:'沙發旁花几', x:7.032,z:21.475, yaw:.485, pitch:-.635, t:724, pin:[7.245,20.031] },
  { name:'道南記右壁', x:5.36,z:11.16, yaw:0, narrowYaw:.326, pitch:.12, t:641, pin:[5.36,6.89] },
  { name:'道南記左壁', x:-6.99,z:10.7, yaw:.388, narrowYaw:.681, pitch:.135, t:626, pin:[-5.36,8.46] },
  { ...librarian, x:15.18,z:15.27, yaw:1.452, pitch:-.253, followYaw:.924, t:719, pin:[16.1,16.18] },
  { ...sofaReader, x:10.4,z:.32, yaw:-2.009, pitch:-.36, followYaw:-1.39, t:673, pin:[9.42,-.44] },
  { ...entranceReader, x:-1.5,z:13.83, yaw:-.399, pitch:-.32, followYaw:-.948, t:616, pin:[-2.03,10.36] },
  { ...highReader, x:6.31,z:14.37, yaw:.152, pitch:-.184, followYaw:-.366, t:648, pin:[7.15,11.84] },
];
const speakers=stops.filter(stop=>stop.actor);
const act=$('act'), actionLabel=$('actText'), prompt=$('prompt'), anchor=new Vector3();
const treeStop=stops[18];
const radius=.45;
const pos=player.position, keys=new Set();
let yaw=0, pitch=0, active=-1, pan=null, stick=null, dx=0, dy=0;
let firstPerson=false, boom=null;
const svg='http://www.w3.org/2000/svg';
stops.forEach(({name,x,z,pin:[px,pz]=[x,z]},i)=>{
  const button=document.createElement('button');
  const num=document.createElement('b'); num.textContent=i+1;
  button.append(num,name); button.onclick=()=>go(i);
  $('list').append(button);
  const pin=document.createElementNS(svg,'g');
  pin.dataset.place=i; pin.setAttribute('transform','translate('+px+' '+pz+')');
  const dot=document.createElementNS(svg,'circle'); dot.setAttribute('r',1.92);
  const text=document.createElementNS(svg,'text'); text.textContent=i+1;
  pin.append(dot,text); pin.addEventListener('click',()=>go(i));
  $('pins').append(pin);
  $('dots').append(document.createElement('i'));
});
function mark(i) {
  if(i===active) return;
  active=i;
  $('zone').textContent=stops[i].name;
  $('read-poem').hidden=i!==3;
  $('video').href='https://www.youtube.com/watch?v=oooZb-t85Ds&t='+stops[i].t+'s';
  $('video').textContent='影片 '+Math.floor(stops[i].t/60)+':'+String(stops[i].t%60).padStart(2,'0');
  [...$('dots').children].forEach((el,j)=>{
    el.classList.toggle('on',i===j);
    $('list').children[j].classList.toggle('active',i===j);
    $('pins').children[j].classList.toggle('active',i===j);
  });
}
function nearbyReader() {
  return speakers.find(({spot})=>{
    if(!spot.ok(pos)) return false;
    return Math.hypot(pos.x-spot.x,pos.z-spot.z)<spot.r;
  });
}
// 預覽沒有啟動正式遊戲主迴圈。沿用交談按鈕與對話模組，把提示投影到人物上方。
function placeTalkPrompt() {
  let spot=dlg.hidden?nearbyReader()?.spot:null;
  if(spot) {
    spot.actor.head.getWorldPosition(anchor);
    anchor.y+=.58;
    anchor.project(camera);
    if(anchor.z>1||Math.abs(anchor.x)>1.12) spot=null;
  }
  state.near=spot;
  updateInteraction(act,actionLabel,spot);
  updatePromptDisplay(prompt,!!spot);
  if(!spot) return;
  const x=anchor.x*.5+.5, y=.5-anchor.y*.5;
  prompt.style.left=M.clamp(x*innerWidth,90,innerWidth-90)+'px';
  prompt.style.top=M.clamp(y*innerHeight,innerHeight<520?116:150,innerHeight-170)+'px';
}
function interact() {
  const spot=state.near;
  if(!spot||!dlg.hidden||dialog.open||photo.open||document.body.classList.contains('clean')) return;
  release();
  state.talkFocus=spot.actor.position;
  spot.fn();
  updatePromptDisplay(prompt,false);
}
act.addEventListener('click',interact);

function zone() {
  // 同正式遊戲的 NPC，靠近 2.4 公尺只提供交談選項。
  const reader=nearbyReader();
  if(reader) return stops.indexOf(reader);
  if(pos.z>22.39&&pos.x>6.92) return 15;
  if(pos.z>21.64&&Math.cos(yaw)<-.68) return Math.abs(pos.x)<2.19?17:13;
  if(Math.hypot(pos.x-7.571,pos.z-20.63)<1.316&&pitch<-.22) return 19;
  if(pos.z>20&&pos.x>4.96) return 14;
  if(pos.x<-8) return 6;
  if(pos.z>19.51) {
    if(pos.x<-2.25) return 10;
    if(pos.x>2.25) return 9;
    return Math.cos(yaw)<-.5?13:0;
  }
  if(pos.x>8&&pos.z>=8&&pos.x<12.24&&pos.z<12.69) return 11;
  if(pos.x>8&&pos.z<8&&pos.z>-8&&Math.sin(yaw)<-.6) return pos.x<10.15?16:12;
  if(pos.z<-8) return Math.hypot(pos.x-5,pos.z+16.5)<4.78?5:4;
  if(pos.z<8) return 3;
  if(pos.x>8) return pos.z>=14.4&&pos.x<13.5?7:2;
  if(pos.z<14.6&&Math.abs(pos.x)>3.05&&Math.cos(yaw)>.65) return pos.x>0?20:21;
  if(Math.hypot(pos.x+2.99,pos.z-14.94)<3.5&&Math.sin(yaw)*(pos.x+2.99)<0) return 18;
  if(pos.x>3.3&&pos.z<14.6) return 8;
  return pos.z>19?0:1;
}
function release() {
  keys.clear(); pan=null; stick=null; dx=dy=0;
  $('stick').firstElementChild.style.transform='';
}
function viewAngles(stop,eye) {
  // 直視時把書留在對話框上方，跟隨時從側面看，讓兩個人的臉錯開。
  if(stop.actor) return eye?[stop.yaw,stop.pitch]:[stop.followYaw,-.19];
  if(eye||stop.followYaw==null) return [camera.aspect<.8?(stop.narrowYaw??stop.yaw):stop.yaw,stop.pitch];
  return [camera.aspect<.8?stop.portraitYaw:stop.followYaw,stop.followPitch];
}
function go(index) {
  const i=(index+stops.length)%stops.length, p=stops[i];
  if(dialog.open) dialog.close();
  release(); resetCollisionHistory();
  const x=camera.aspect<.8?(p.portraitX??p.x):p.x;
  pos.set(x,floorHeight(x,p.z),p.z);
  [yaw,pitch]=viewAngles(p,firstPerson);
  player.rotation.y=Math.PI-yaw;
  state.walkPh=0; boom=null;
  mark(i);
}
for(const p of stops) if(!isPositionClear({...p,y:floorHeight(p.x,p.z)},radius)) throw new Error(p.name+'的視角與家具重疊');
$('prev').onclick=()=>go(active-1);
$('next').onclick=()=>go(active+1);
$('place').onclick=()=>go(active);
$('close').onclick=()=>dialog.close();
$('photo').onclick=()=>{
  draw(performance.now());
  const title=plazaImage?'四維道與商學院':gardenImage?'中庭樹影':stops[active].name;
  $('shot-title').textContent=title;
  link.download='中正圖書館一樓・'+title+'.png';
  image.src=link.href=plazaImage||gardenImage||canvas.toDataURL('image/png');
  plazaImage=gardenImage=null;
  photo.showModal();
};
$('back').onclick=()=>photo.close();
photo.onclose=()=>{
  image.onload=null;
  image.removeAttribute('src'); link.removeAttribute('href');
  photo.classList.remove('scroll','detail'); image.alt='館內場景截圖';
  $('back').setAttribute('aria-label','關閉截圖');
};
$('read-poem').onclick=()=>{
  release();
  const print=document.createElement('canvas');
  print.width=3072; print.height=1012;
  const g=print.getContext('2d');
  g.scale(2,2); drawPoemWall(g);
  $('shot-title').textContent=poemName;
  $('back').setAttribute('aria-label','收起詩牆');
  link.download=poemName+'・其一　溪口.png';
  image.alt=poemText;
  // 圖片完成解碼後再取排版寬度。手機第一次開啟時也要對準序文。
  image.onload=()=>readSection(innerWidth<730?'title':'wall');
  image.src=link.href=print.toDataURL('image/png');
  print.width=print.height=1;
  photo.classList.add('scroll'); photo.showModal();
};
function readSection(section) {
  const sheet=$('sheet');
  photo.classList.toggle('detail',section!=='wall');
  const center={title:.71,verse:.28,wall:.5}[section];
  sheet.scrollLeft=sheet.clientWidth/2-(1-center)*image.clientWidth;
  for(const b of $('sections').children) b.setAttribute('aria-pressed',String(b.dataset.section===section));
}
for(const b of $('sections').children) b.onclick=()=>readSection(b.dataset.section);
$('guide').onclick=()=>{
  release();
  $('location').setAttribute('transform','translate('+pos.x+' '+pos.z+') rotate('+yaw*180/Math.PI+')');
  dialog.showModal();
  $('list').children[active].scrollIntoView({block:'nearest'});
};
function toggleView() {
  const stop=stops[active];
  if(stop.followYaw!=null&&Math.hypot(pos.x-stop.x,pos.z-stop.z)<.001) {
    const [a,b]=viewAngles(stop,firstPerson);
    if(yaw===a&&pitch===b) [yaw,pitch]=viewAngles(stop,!firstPerson);
  }
  firstPerson=!firstPerson;
  player.visible=shadowBlob.visible=!firstPerson;
  boom=null;
  const button=$('view'), title=firstPerson?'第三人稱':'第一人稱';
  if(button) {
    button.title='切換至'+title+'（V）';
    button.setAttribute('aria-label','切換至'+title);
    button.setAttribute('aria-pressed',String(firstPerson));
    button.querySelector('span').textContent=title;
  }
}
$('view')?.addEventListener('click',toggleView);
$('toggle').onclick=()=>{
  const clean=document.body.classList.toggle('clean');
  const title=clean?'顯示介面':'隱藏介面';
  $('toggle').title=title+'（H）';
  $('toggle').setAttribute('aria-label',title);
  $('slash').setAttribute('visibility',clean?'visible':'hidden');
};
dialog.addEventListener('click',e=>{
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
});
function resize() {
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight); POST?.size();
  if(photo.open&&photo.classList.contains('scroll')) {
    const selected=$('sections').querySelector('[aria-pressed=true]');
    if(selected) readSection(selected.dataset.section);
  }
  resetQualityMeasurement();
}
window.addEventListener('resize',resize);
window.addEventListener('blur',release);
window.addEventListener('nccu-context-lost',release);
canvas.addEventListener('webglcontextrestored',resize);
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||photo.open) return;
  const action=e.code==='KeyE'||e.code==='KeyF'||e.code==='Enter';
  if(!dlg.hidden) {
    if(action||e.code==='Space') {
      e.preventDefault();
      if(!e.repeat) advance();
    }
    return;
  }
  if(e.code==='KeyM'&&!e.repeat) { if(dialog.open) dialog.close(); else $('guide').click(); return; }
  if(dialog.open) return;
  if(action&&state.near&&!document.body.classList.contains('clean')) {
    e.preventDefault();
    if(!e.repeat) interact();
    return;
  }
  if(e.code==='KeyH'&&!e.repeat) $('toggle').click();
  if(e.code==='KeyV'&&!e.repeat) toggleView();
  if(/^Digit[1-9]$/.test(e.code)) go(Number(e.code.slice(-1))-1);
  if(/^(Key[WASDQE]|Shift(Left|Right)|Arrow(Up|Down|Left|Right))$/.test(e.code)) {
    keys.add(e.code); e.preventDefault();
  }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
canvas.addEventListener('pointerdown',e=>{
  if(!dlg.hidden||pan||e.button!==0) return;
  canvas.setPointerCapture(e.pointerId);
  pan={id:e.pointerId,x:e.clientX,y:e.clientY};
});
canvas.addEventListener('pointermove',e=>{
  if(pan?.id!==e.pointerId) return;
  const scale=2.4/Math.max(450,Math.min(innerWidth,innerHeight));
  yaw-=(e.clientX-pan.x)*scale;
  const next=pitch+(e.clientY-pan.y)*scale;
  pitch=firstPerson?M.clamp(next,-1.32,1.32):M.clamp(next,-.84,.23);
  pan.x=e.clientX; pan.y=e.clientY;
});
canvas.addEventListener('lostpointercapture',e=>{ if(pan?.id===e.pointerId) pan=null; });
const pad=$('stick');
function drag(e) {
  if(stick!==e.pointerId) return;
  const r=pad.getBoundingClientRect();
  const x=e.clientX-r.left-r.width/2, y=e.clientY-r.top-r.height/2;
  const len=Math.max(Math.hypot(x,y),r.width*.32);
  dx=x/len; dy=y/len;
  pad.firstElementChild.style.transform='translate('+dx*24+'px,'+dy*24+'px)';
}
pad.addEventListener('pointerdown',e=>{
  if(stick!=null) return;
  stick=e.pointerId; pad.setPointerCapture(stick); drag(e);
});
pad.addEventListener('pointermove',drag);
pad.addEventListener('lostpointercapture',()=>{ stick=null; dx=dy=0; pad.firstElementChild.style.transform=''; });

const down=(a,b)=>Number(keys.has(a)||keys.has(b));
const previous=new Vector3();
function move(dt) {
  yaw+=(down('KeyE')-down('KeyQ'))*1.9*dt;
  const x=dx+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
  const z=dy+down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
  const run=down('ShiftLeft','ShiftRight')||Math.hypot(dx,dy)>.92;
  let speed=0;
  if((x||z)&&dt>0) {
    const length=(run?4.4:2.7)*dt/Math.max(1,Math.hypot(x,z)), c=Math.cos(yaw), s=Math.sin(yaw);
    previous.copy(pos);
    pos.x+=(x*c-z*s)*length; pos.z+=(z*c+x*s)*length;
    resolve(pos,radius,previous);
    pos.y=floorHeight(pos.x,pos.z);
    const vx=pos.x-previous.x, vz=pos.z-previous.z;
    speed=Math.hypot(vx,vz)/dt;
    if(speed>.1) {
      const angle=Math.atan2(vx,vz)-player.rotation.y;
      player.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*14));
    }
    mark(zone());
  }
  shadowBlob.position.set(pos.x,pos.y+.024,pos.z);
  animateHero(dt,speed,run);
}

// 比照綜圖裁掉主角背後的遮擋。使用局部裁切，地板保留到畫面下緣。
const clipping=[plane], probe=new Vector3();
renderer.localClippingEnabled=true;
scene.traverse(obj=>{
  if(!obj.isMesh||obj.material.userData.libraryFloor) return;
  obj.material.clippingPlanes=clipping;
});

// 館內牆面和家具不會移動。原地站立時重用前次探測距離，鏡頭仍逐幀緩動。
const sight={pos:new Vector3(),yaw:null,pitch:null,wall:0,space:0};
function follow(dt) {
  const portrait=camera.aspect<1;
  let fov=portrait?83:66;
  const byTree=1-M.smoothstep(Math.hypot(pos.x-treeStop.x,pos.z-treeStop.z),0,1.8);
  if(firstPerson) {
    plane.constant=100;
    camera.position.copy(pos);
    camera.position.y+=1.56;
    if(!portrait) fov+=byTree*(innerHeight<=480?13:5);
    if(!portrait&&(active===20||active===21)) fov=Math.max(fov,M.radToDeg(2*Math.atan(.88/camera.aspect)));
    camera.rotation.set(pitch,-yaw,0,'YXZ');
  } else {
    const s=Math.sin(yaw), c=Math.cos(yaw);
    const steps=onStairs(pos.x,pos.z);
    const slope=pos.z>17.8?floorHeight(pos.x-s,pos.z+c)-floorHeight(pos.x+s,pos.z-c):0;
    const tilt=M.clamp(.31-pitch+slope*.22,.08,1.15);
    const preferred=3.4*Math.cos(tilt), rise=Math.min(steps?2.18:1.94,3.4*Math.sin(tilt));
    if(yaw!==sight.yaw||pitch!==sight.pitch||!pos.equals(sight.pos)) {
      sight.pos.copy(pos);
      sight.yaw=yaw; sight.pitch=pitch;
      sight.space=sight.wall=preferred;
      for(let t=.12;t<preferred+.08;t+=.08) {
        probe.set(pos.x-t*s,pos.y+.75+t*rise/preferred,pos.z+t*c);
        if(insideWall(probe.x,probe.z)) { sight.wall=t-.08; break; }
        if(t<sight.space&&!isPositionClear(probe,.16)) sight.space=t;
      }
    }
    const {wall,space}=sight;
    // 上平台時鏡頭要留在梯間，下樓時要高過背後的踏階。
    const descent=M.smoothstep(slope,0,.89);
    const limit=Math.min(wall,preferred-descent*.43,Math.max(2.25,space));
    boom=boom===null||limit<boom?limit:M.lerp(boom,limit,1-Math.exp(-dt*8.5));
    plane.normal.set(s,0,-c);
    plane.constant=pos.z*c-pos.x*s+Math.max(.43,space+(space<preferred?-.18:.07));
    const close=1-M.smoothstep(boom,2.25,3.15);
    const tight=1-M.smoothstep(boom,.42,2.2);
    let height=.86+Math.max(rise,1.17*close+.73*tight,descent*2.13);
    const behindZ=pos.z+c*boom, behindX=pos.x-s*boom;
    height=Math.max(height,floorHeight(behindX,behindZ)+.35-pos.y);
    if(steps) height=Math.min(height,3.12+2.03*M.smoothstep(behindZ,19.16,20.64)-pos.y);
    camera.position.set(pos.x-s*boom,pos.y+height,pos.z+c*boom);
    const lift=(innerHeight<=480?.041:M.lerp(.108,.067,close))+.113*byTree;
    camera.rotation.set(-Math.atan2(height-.86,boom)+lift+tight*.108,-yaw,0,'YXZ');
    fov=(portrait?73:58)+close*10;
  }
  if(camera.fov!==fov) { camera.fov=fov; camera.updateProjectionMatrix(); }
}

function draw(now) {
  renderer.info.reset();
  if(POST) POST.render(scene,camera,now*.001,true);
  else renderer.render(scene,camera);
  if(!stats.hidden) {
    const {triangles,calls}=renderer.info.render;
    stats.textContent=triangles.toLocaleString()+' 三角形 · '+calls+' 次繪製\n'+
      'X '+pos.x.toFixed(2)+'   Z '+pos.z.toFixed(2);
  }
}
let last=0, capturePending=query.has('capture');
function frame(now) {
  const dt=Math.min(.055,(now-last)/1000);
  last=now;
  if(contextRecovery.lost||dialog.open||photo.open||document.hidden) return;
  state.time+=dt;
  move(dt);
  follow(dt);
  updateReaders(dt,pos);
  late.toyTick?.(dt);
  draw(now);
  placeTalkPrompt();
  if(capturePending&&toyLib()) {
    capturePending=false;
    if(query.get('capture')==='garden') {
      // 一次性在玻璃外側取景，不移動角色或變更碰撞。
      const size=renderer.getSize(new Vector2()), eye=new PerspectiveCamera(54,1.6,.07,68);
      eye.position.set(7.74,1.83,2.07);
      eye.lookAt(.36,2.289,.88);
      const clipD=plane.constant;
      try {
        plane.constant=100;
        renderer.setSize(1440,900,false);
        renderer.render(scene,eye);
        gardenImage=canvas.toDataURL('image/png');
      } finally {
        plane.constant=clipD;
        renderer.setSize(size.x,size.y,false);
      }
    }
    if(query.get('capture')==='poem') $('read-poem').click();
    else $('photo').click();
  }
  if(keys.size||pan||stick!=null) qualityTick(dt);
}
resize();
const first=Number(query.get('view'));
go(Number.isInteger(first)&&first>=1&&first<=stops.length?first-1:0);
if(query.get('camera')==='eye') toggleView();
renderer.setAnimationLoop(frame);
