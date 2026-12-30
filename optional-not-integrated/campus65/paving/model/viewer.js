import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {scene,renderer,camera,MOBILE} from 'campus/core/engine.js';
import {POST} from 'campus/render/post.js';
import {sun,sky,SUN,hemi} from 'campus/world/environment/sky.js';
import 'campus/world/terrain/ground.js';
import {tree,FOLIAGE} from 'campus/world/vegetation.js';
import 'campus/world/terrain/fountain.js';
import 'campus/world/terrain/avenue.js';
import {UMBRELLAS} from 'campus/world/terrain/campus-roads.js';
import 'campus/world/terrain/service-road.js';
import 'campus/world/terrain/outer-roads.js';
import 'campus/world/terrain/back-road.js';
import 'campus/world/terrain/bade-road.js';
import 'campus/world/environment/mountains.js';
import {flushPrefabs} from 'campus/world/prefabs/index.js';
import {flushBake} from 'campus/world/bake/index.js';
import {Batch} from 'campus/world/batch.js';
import {swZ} from 'campus/world/layout.js';
import buildings from 'buildings';
import {terrace} from './terrace.js';
import {paving} from './paving.js';
import {commons} from './commons.js';
import {ui} from './ui.js';

function landscape(){
  const trim=new Batch(), axis=[1,0], iron='#43474a';
  let seed=2026;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  function bed(x,z,size=1.25){
    trim.box([x,.056,z],axis,size,.012,size,'#897c67',0);
    trim.box([x,.063,z],axis,size-.07,.006,size-.07,'#73634c',0);
    for(let i=0;i<45;i++){
      let a=rand()*.05+.03;
      trim.box([x+(rand()-.5)*(size-.16),.069,z+(rand()-.5)*(size-.16)],axis,a,.009,a*.7,['#958978','#ab9e86','#655e56'][i%3],0);
    }
  }
  for(const x of [-72,-66,-60,-40,-34])for(const dz of [-3.2,3.2])bed(x,swZ(x)+dz,1.55);
  for(const [x,z] of [[-30,-62],[-44,-61.5],[-40,-61],[-40,-73]])bed(x,z);
  for(const [x,d,s] of [[14,3.8,1.25],[21,3.8,1.12],[28,3.8,1.19],[34,3.8,1.16],[56,3.8,1.3],[62,3.8,1.1],
      [17.5,-3.7,1.28],[23,-3.7,1.37],[-16,3.8,1.15],[-23,3.8,1.26],[-23,-3.9,1.15],[-16,-3.9,1.33],
      [-53,3.2,.91],[-47,3.2,1.14],[-78,3.2,.91],[-78,-3.2,1.17]]){
    const z=swZ(x)+d;bed(x,z);tree(x,z,s,true);
  }
  for(const [x,z] of [[28.75,-57.5],[56.8,-53.5],[20,swZ(20)+4.2],[-18,swZ(-18)+4],[-38,swZ(-38)+4],[-62,swZ(-62)+4]]){
    trim.cyl(x,z,.063,.33,.12,.115,iron,8,.008);
    trim.cyl(x,z,.33,3.65,.071,.045,iron,10,.006);
    trim.cyl(x,z,3.62,3.695,.26,.26,'#fbf3d8',14,.001);
    trim.cyl(x,z,3.695,3.81,.36,.12,iron,14,.006);
  }
  trim.build('樹穴、碎石與燈柱');
}
for(const def of buildings)def.build();
const before=scene.children.filter(o=>o.userData.oldFront);
const removed=FOLIAGE.filter(o=>[[28,-60],[45,-48],[31,-55],[79.5,-54.6],[74,-40.2],[81.5,-40.2]].some(([x,z])=>Math.hypot(x-o.x,z-o.z)<.1));
const start=scene.children.length,nTrees=FOLIAGE.length;
terrace();paving();commons();landscape();
const after=scene.children.slice(start), planted=FOLIAGE.slice(nTrees);
scene.remove(...before,...after);
flushPrefabs();flushBake();
const prior=new THREE.Group(), proposal=new THREE.Group();
prior.add(...before);proposal.add(...after);scene.add(prior,proposal);

const views=[
 ['行政大樓',[42.6,2.8,-39.9],[42,4.23,-64],49,'依現場照片重現','三層座階繞過兩棵樹，右側小階梯通往入口。'],
 ['樹下座階',[53,2.3,-52],[37,2.05,-59.9],55,'依現場照片重現','近看木坐板、分段石階與上層的戶外桌椅。'],
 ['斜看廣場',[25.5,2.25,-53.1],[42,4.32,-62.65],56,'依現場照片重現','看前庭的折角、座階旁的坡道和樹穴。'],
 ['四維道',[19,2.3,-56.6],[48,1.4,-51.45],59,'依現場影片重現','中軸保留十字與菱格，兩側用深、灰、白三色做出樹影。'],
 ['中圖前',[-29,8,-64],[-50,1.1,-71],58,'依影片及圖說推估','四維道經過中正圖書館與商學院，樹穴與鋪面一併更新。'],
 ['前庭鳥瞰',[41,28,-41],[41,0,-56.5],54,'依影像及圖說推估','從上方看新座階和四維道拼花的相對位置。'],
 ['資訊大樓',[45.5,7.7,-50.4],[36,.8,-39.25],55,'依基本設計推演','依第 9 頁模擬草坡、圓形平台和折返坡道。'],
 ['羅馬廣場',[85,22,-37],[78,0,-56.4],57,'依基本設計推演','依第 11 頁模擬路口、斜向穿越道與人行空間。']
];
const ctl=new OrbitControls(camera,renderer.domElement);
ctl.maxPolarAngle=Math.PI*.548;ctl.zoomSpeed=.85;ctl.rotateSpeed=.62;ctl.screenSpacePanning=false;
ctl.minDistance=1.7;ctl.maxDistance=68;ctl.enableDamping=false;
renderer.info.autoReset=false;
renderer.shadowMap.autoUpdate=false;
sun.intensity=1.1;sun.color.set('#fffbf0');hemi.intensity=.82;
SUN.set(-.65,.78,.13).normalize();
if(POST)POST.bloom=false;
const perf=new URLSearchParams(location.search).has('perf');
const metrics=document.getElementById('perf');
const prev=document.getElementById('previous'),line=document.getElementById('divider');
let current=0, updated=true, tick=0, compare=false, fraction=.5;
function split(f){
  fraction=f;
  prev.style.clipPath='inset(0 '+(100-100*f)+'% 0 0)';
  line.style.left=100*f+'%';
}
function show(i){
  compare=i===2;
  prev.hidden=line.hidden=!compare;split(.5);
  change(i>0);request();
}
function pass(){
  if(POST)POST.render(scene,camera,0,false);else renderer.render(scene,camera);
}
function render(){
  tick=0;
  if(camera.position.y<.65)camera.position.y=.65;
  sky.position.copy(camera.position);
  if(sun.target.position.distanceToSquared(ctl.target)>81) light();
  renderer.info.reset();
  if(compare){
    change(false);pass();
    if(prev.width!==renderer.domElement.width||prev.height!==renderer.domElement.height){
      prev.width=renderer.domElement.width;prev.height=renderer.domElement.height;
    }
    prev.getContext('2d').drawImage(renderer.domElement,0,0);
    change(true);
  }
  pass();
  if(perf)metrics.textContent=renderer.info.render.calls+' 次繪製 · '+renderer.info.render.triangles.toLocaleString()+' 三角形';
}
function request(){if(!tick)tick=requestAnimationFrame(render)}
function light(){
  sun.target.position.copy(ctl.target);sun.target.position.y=0;
  sun.position.copy(sun.target.position).addScaledVector(SUN,78);
  renderer.shadowMap.needsUpdate=true;
}
function change(mode){
  updated=mode;prior.visible=!mode;proposal.visible=mode;
  for(const o of [...removed,...UMBRELLAS])o.setVisible(!mode);
  for(const o of planted)o.setVisible(mode);
  renderer.shadowMap.needsUpdate=true;
}
function frame(){
  camera.aspect=innerWidth/innerHeight;
  camera.fov=views[current][3]+Math.max(0,Math.min(19,(1.35-camera.aspect)*22));
  camera.updateProjectionMatrix();
}
function go(i){
  current=i;const v=views[i];
  ctl.target.fromArray(v[2]);camera.position.fromArray(v[1]);frame();ctl.update();light();request();
}
function size(){
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,MOBILE?1.4:1.65,2400/innerWidth));
  renderer.setSize(innerWidth,innerHeight,false);POST?.size();frame();request();
}
// 借用原有相機和渲染器，渲染完即恢復拖曳、模式和光源位置。
function preview(canvas,index,renovated){
  const pos=camera.position.clone(),target=ctl.target.clone(),fov=camera.fov;
  const priorMode=updated,v=views[index],source=renderer.domElement;
  try{
    change(renovated);
    camera.position.fromArray(v[1]);ctl.target.fromArray(v[2]);
    camera.fov=v[3]+Math.max(0,Math.min(19,(1.35-camera.aspect)*22));
    camera.updateProjectionMatrix();ctl.update();light();
    sky.position.copy(camera.position);pass();
    canvas.width=source.width;canvas.height=source.height;
    canvas.getContext('2d').drawImage(source,0,0);
  }finally{
    change(priorMode);
    camera.position.copy(pos);ctl.target.copy(target);camera.fov=fov;
    camera.updateProjectionMatrix();ctl.update();light();request();
  }
}
function photo(){
  const link=document.getElementById('jpg'),shot=document.getElementById('shot'),img=document.getElementById('still');
  if(shot.open)return;
  const ratio=Math.max(camera.aspect,4/3),W=MOBILE?1440:1920,H=Math.round(W/ratio);
  const old=renderer.getPixelRatio();
  renderer.setPixelRatio(1);renderer.setSize(W,H,false);POST?.size();
  camera.aspect=ratio;camera.updateProjectionMatrix();
  link.download='NCCU-'+(updated?'new':'original')+'-'+(current+1)+'.jpg';
  render();let canvas=renderer.domElement;
  if(compare){
    link.download=link.download.replace('new','compare');
    const out=document.createElement('canvas');out.width=canvas.width;out.height=canvas.height;
    const g=out.getContext('2d'),w=out.width*fraction,h=out.height;
    g.drawImage(canvas,0,0);g.drawImage(prev,0,0,w,h,0,0,w,h);g.fillStyle='#fff';g.fillRect(w-1,0,2,h);
    canvas=out;
  }
  const snapshot=canvas.toDataURL('image/jpeg',.964);
  const bytes=Uint8Array.from(atob(snapshot.split(',')[1]),c=>c.charCodeAt(0));
  const src=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
  link.href=img.src=src;
  document.getElementById('shotName').textContent=views[current][0]+'　'+(compare?'遊戲原貌與模擬對照':updated?'改造模擬':'遊戲原貌');
  document.getElementById('dismiss').onclick=()=>shot.close();
  shot.onclose=()=>{URL.revokeObjectURL(src);img.removeAttribute('src');link.removeAttribute('href')};
  shot.showModal();
  renderer.setPixelRatio(old);size();
}
ctl.addEventListener('change',request);
window.addEventListener('resize',size);
renderer.domElement.addEventListener('webglcontextrestored',()=>{light();size()});
size();change(true);go(0);render();
ui(views,go,show,photo,split,preview);
document.getElementById('loading').hidden=true;
