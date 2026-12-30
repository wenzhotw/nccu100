/** 候選入口只建山下場景。引擎、人物、鏡頭與換場仍由遊戲掌管。 */
import * as THREE from 'three';
import * as walk from 'virtual:campus65';
import { scene, MOBILE } from '../core/engine.js';
import { colliders, obbC } from '../core/collision.js';
import { land } from '../world/environment/mountains.js';
import { joinRidge } from './skyline.js';
import { alignCampusBridge } from '../world/far/placement.js';
import { registerHeight, registerZone } from '../world/registry.js';
import { bindModel, fromBase, toBase, scale } from './coords.js';
import { registerNativeCharacter } from '../actors/character-part-sources.js';

walk.setLionActor((lion,u,v,side)=>{
  const {x,z}=fromBase(u,v);
  lion.name=side>0?'石獅-右':'石獅-左';
  lion.userData.noOcc=true;
  lion.position.set(x,2.402*scale,z);
  lion.scale.setScalar(1.15*scale);
  scene.add(lion);
  registerNativeCharacter({id:side>0?'library-lion-right':'library-lion-left',label:lion.name,
    kind:'lion',root:lion,anchors:{head:lion.userData.head}});
});
walk.build();
let finishRidge=joinRidge(land,walk.waterways);
const root = new THREE.Group();
root.name = 'Campus65';
const X = walk.worldX(49.89), Z = walk.worldZ(-133.7);
root.position.set(X,0,Z);
root.rotation.y = Math.PI;
for(const {m} of walk.chunks) {
  m.name = 'Campus65 地景';
  root.add(m);
}
scene.add(root);
root.updateMatrixWorld(true);

const ground=(x,z,h=0)=>walk.ground(X-x,Z-z,h);
const within=(x,z)=>walk.within(X-x,Z-z);
const hit=(x,z,r=.4,h=0)=>walk.hit(X-x,Z-z,r,h);
const focus={x:0,z:0};
let lastX=Infinity,lastZ=Infinity,lastAir=false;
let savedNear;
function update(camera,state) {
  if(finishRidge?.(scene)) finishRidge=undefined;
  const {x,y,z}=camera.position, air=y>35;
  // 鳥瞰時拉遠近裁切面，保留地面深度精度。靠近角色、回室內或其他地圖即還原。
  const clearance=state.viewCam ? Math.abs(y-state.viewCam[4]) : state.camD;
  const high=!state.room && (!state.started || (air && clearance>3));
  if(high) {
    savedNear ??= camera.near;
    const near=state.started ? Math.min(y*.04,5,clearance*.3) : 1.2;
    if(Math.abs(camera.near-near)>.01){camera.near=near;camera.updateProjectionMatrix();}
  } else if(savedNear!==undefined) {
    camera.near=savedNear;
    camera.updateProjectionMatrix();
    savedNear=undefined;
  }
  if(state.room) return;
  if(air===lastAir && Math.abs(lastX-x)+Math.abs(lastZ-z)<.6) return;
  lastAir=air; lastX=x; lastZ=z;
  focus.x=X-x; focus.z=Z-z;
  walk.detail(focus,false,air,MOBILE);
}
// 標題先選取遠景，避免預熱時同時上傳近、遠兩版。
walk.detail({x:X,z:Z+69},false,true,MOBILE);
bindModel({...walk,ground,within,hit,update});
alignCampusBridge(ground);
registerHeight((x,z,h)=>{
  const y=ground(x,z,h);
  return y>.02 ? y : null; // 留給游泳等劇情註冊水面高度
});
for(const b of walk.walls) {
  const {x,z}=fromBase(b.x,b.z);
  obbC(x,z,b.w*scale,b.d*scale,Math.atan2(b.s,b.c));
  const c=colliders.at(-1);
  c.campus65=true;
  // 與試走版共用橋欄與橋台的垂直範圍，保留濟賢橋下的沿溪道路。
  if(b.bottom!==undefined)c.bottom=b.bottom*scale;
  if(b.top!==undefined)c.top=b.top*scale;
  if(Math.abs(b.z+74.488)<.001 && Math.abs(b.w-.4125)<.001) c.fountain=true;
}
const landmarks=walk.places.slice(0,26).concat(walk.places.filter(([key])=>
  ['one','dayong','daren','lohas','pool','nine','dazhi','library','fengyu','social','stand'].includes(key)));
registerZone(10,p=>{
  const {x,z}=toBase(p.x,p.z);
  if(z<-138&&x>-198.4&&x<-192) return '道南橋下';
  if(z<-130&&x<-143) return '道南橋頭';
  if((z>=-135.7&&z< -107.6&&x>=-128.39&&x< -113.55) ||
     (z>=-107.6&&z< -98&&x>=-168&&x< -112.2) ||
     (z>=-98&&z< -77.68&&x>=-120&&x< -112.2) ||
     (z>=-84.4&&z< -77.68&&x>=-162&&x< -120)) return '大智樓機車停車場';
  if(z>=-130&&z<-104&&x<-173&&x>-199) return '道南抽水站';
  if(z>174 && Math.abs(x+23)<7) return '渡賢橋';
  if(z>32 && z<79 && Math.abs(x-146)<5) return '濟賢橋';
  if(Math.hypot(x-49.956,z+74.488)<10) return '噴水池';
  if(Math.abs(x-49)<13 && z>-38 && z<12) return '四維堂';
  if(Math.abs(x-49.89)<6 && z<-49 && z>-119) return '校園大道';
  // 麥側兩棟的臺階和門廊才顯示樓名，避開中間的車道與平面人行道。
  if(x< -58.8 && x> -71.7 && z> -100.68 && z< -83.65 && ground(p.x,p.z)>.43) return '集英樓';
  if(x> -45 && x< -39 && z> -93 && z< -82 && ground(p.x,p.z)>.03) return '資訊大樓';
  // 試走鏡位在對面，不能拿鏡位距離判斷這兩座門廊。
  // B07 前庭只取石階正前方；兩段石階和外廊沿用模型的抬高地面，保留兩側平地。
  if(Math.abs(x-108.6)<11.3 && z>=-38.84 && z< -29.85) return '中正圖書館';
  if(x>=80.52 && x<=136.77 && z>=-29.85 && z<=40.27 && ground(p.x,p.z)>.1) return '中正圖書館';
  if(x>87.16 && x<138.34 && z>-56.9 && z<=-49.4) return '商學院';
  if(x>71 && x<104.5 && z>-110 && z<=-105.3) return '研究大樓';
  if(x>87.16 && x<138.34 && z>-49.4 && z<-38.84) return '四維道';
  if(x>71 && x<142.355 && z>-105.3 && z<-100.9) return '八德道';
  if(Math.abs(z+44.12)<3.5 && x>8 && x<146) return '四維道';
  if(Math.abs(z+103)<4 && x>-45 && x<42) return '八德道';
  if(x<-88&&x>-129&&z>-14&&z<53) return '綜合院館';
  let best=25*25, name='山下校區';
  for(const [,label,u,v] of landmarks) {
    const d=(u-x)**2+(v-z)**2;
    if(d<best) { best=d;name=label; }
  }
  return name;
});
