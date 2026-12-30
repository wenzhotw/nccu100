import {asphalt} from './road-materials.js';
import {cutRoads} from './road-cut.js';
import * as T from 'three';
import {scene} from '../src/core/engine.js';
import {toon, basic, OUT, BOX, SPH, canvasTex, GRAD} from '../src/render/kit.js';
import {CROWN,foliageMaterial} from '../src/world/vegetation.js';
import D from './base.json';
const a=11.52*Math.PI/180,c=Math.cos(a)*D.mpp*.8,s=Math.sin(a)*D.mpp*.8;
export function xy([u,v]){u-=590;v-=485;return [u*c+v*s,v*c-u*s]}
const cache=new Map(), pending=[],planes=new T.PlaneGeometry(),white='#ffffff';
function shared(id,build){if(!cache.has(id))cache.set(id,build());return cache.get(id)}
// 每個轉角三個頂點，僅保留倒角帶和大面。大面的 UV 不受圓角影響。
function round(w,h,d,r){
 let m=[w*.5,h*.5,d*.5];r=Math.min(...m,r)*.99;
 const p=[],n=[],uv=[],sign=b=>[0,1,2].map(i=>b&1<<i?1:-1);
 const point=([b,i])=>sign(b).map((k,l)=>k*(m[l]-(l===i?0:r)));
 function tri(...f){
  const [A,B,C]=f.map(t=>new T.Vector3(...point(t)));
  if(B.sub(A).cross(C.sub(A)).dot(A)<0)f.reverse();
  for(const v of f){
   const [b,i]=v,l=sign(b);p.push(...point(v));n.push(...l.map((e,j)=>i===j?e:e*.28));
   uv.push((1+(i===0?-l[2]*l[0]:i===1?l[0]:l[0]*l[2]))/2,(1+(i===1?-l[2]*l[1]:l[1]))/2)
  }
 }
 function quad(a,b,c,d){tri(a,b,c);tri(c,d,a)}
 for(let i=0;i<3;i++){
  const j=(i+1)%3,k=(i+2)%3;
  for(const b of [0,1<<i])quad([b,i],[b|1<<j,i],[b|1<<j|1<<k,i],[b|1<<k,i]);
  for(let b=0;b<8;b++)if(!(b&1<<k))quad([b,i],[b,j],[b|1<<k,j],[b|1<<k,i]);
 }
 for(let b=0;b<8;b++)tri([b,0],[b,1],[b,2]);
 const geo=new T.BufferGeometry();for(const [key,t,stride] of [['position',p,3],['normal',n,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(t,stride));
 geo.normalizeNormals();return geo
}
let far=Infinity,zone='校園';
function part(g,x,y,z,col,out,yaw=0,sx=1,sy=1,sz=1){
 const mat=col?.isMaterial?col:toon(col);
 const m=new T.Mesh(g,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=yaw;
 m.castShadow=g!==planes&&!mat.transparent&&mat.isMeshToonMaterial;m.receiveShadow=true;
 pending.push({m,out,far,zone});return m;
}
function box(x,y,z,w,h,d,col,out=0,r=0,yaw=0){
 if(!r)return part(BOX,x,y,z,col,out,yaw,w,h,d);
 const m=part(shared([w,h,d,r].join(':'),()=>round(w,h,d,r)),x,y,z,col,out,yaw);
 m.userData.lite=[w,h,d];return m
}
function cyl(x,y,z,rt,rb,h,col,out=0,n=10){
 let max=Math.max(rt,rb,.00001);
 return part(shared('C'+[rt/max,rb/max,n],()=>new T.CylinderGeometry(rt/max,rb/max,1,n)),x,y,z,col,out,0,max,h,max)
}
const LOW=new T.IcosahedronGeometry(1,0);
function ball(x,y,z,rx,ry,rz,col,out=0){
 const m=part(SPH,x,y,z,col,out,0,rx,ry,rz);if(rx<5)m.userData.small=true;return m
}
function plane(x,y,z,w,h,col,yaw=0){return part(planes,x,y,z,col,0,yaw,w,h,1)}
// 分區建模時暫存道路，等各區路口都齊了再一起裁切。仍保留每件的區名與顯示距離。
const roadParts=[];
function flat(x,y,z,w,d,col,yaw=0){
 const m=plane(x,y,z,w,d,col);
 m.rotation.set(-Math.PI/2,yaw,0,'YXZ');
 if(col===asphalt||col?.name?.startsWith('road:'))roadParts.push(pending.pop());
 return m
}
export function finishPaving(){
 pending.push(...cutRoads(roadParts));roadParts.length=0
}
// 僅供離線驗證。在建立網格當下擷取原參數，正常遊戲不留存額外輪廓。
let tracePoly;
export function recordPolygons(build){
 const records=[],prev=tracePoly;
 const copy=p=>p.map(([x,z])=>[x,z]);
 tracePoly=(p,base,top,holes)=>records.push({p:copy(p),base,top,holes:holes.map(copy),zone});
 try{build()}finally{tracePoly=prev}
 return records
}
function poly(points,base,top,col,holes=[]){
 tracePoly?.(points,base,top,holes);
 const map=p=>p.map(([x,z])=>new T.Vector2(x,-z)),sh=new T.Shape(map(points));
 for(let hole of holes)sh.holes.push(new T.Path(map(hole)));
 let g=new T.ExtrudeGeometry(sh,{depth:top-base,bevelEnabled:false,steps:1});
 g.rotateX(-Math.PI/2);g.computeBoundingBox();let mid=g.boundingBox.getCenter(new T.Vector3());g.translate(-mid.x,-mid.y,-mid.z);
 return part(g,mid.x,base+mid.y,mid.z,col,0)
}
function paint(w,h,draw,lit=true,transparent=false){
 const opts={map:canvasTex(w,h,draw),transparent,alphaTest:transparent?.18:0};
 return lit?new T.MeshToonMaterial({...opts,gradientMap:GRAD}):basic(opts)
}
function text(str,bg,fg,w=512,h=128,font='sans-serif'){
 return shared('T'+[str,bg,fg,w,h,font],()=>paint(w,h,(g,w,h)=>{
  if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
  let v=h>w*1.38,size=Math.round(Math.min((v?w:h)*.77,(v?h:w)*.90/Math.max(1,[...str].length)));
  g.font='900 '+size+'px '+font;g.shadowColor='rgba(38,32,56,.24)';g.shadowOffsetY=2;
  if(v)[...str].forEach((l,i)=>g.fillText(l,w/2,h/2+(i-(str.length-1)*.5)*size*1.05));else g.fillText(str,w/2,h*.52,w*.95)
 },false,!bg))
}
// 所有靜態資料先在 80% 白模座標建一次。四維道起點不動，角色、鏡頭、速度和碰撞半徑維持遊戲原尺度。
export const anchorX=1.42, anchorZ=-46.6;
export let factor=1;
export const worldX=x=>anchorX+(x-anchorX)*factor;
export const worldZ=z=>anchorZ+(z-anchorZ)*factor;
export const baseX=x=>anchorX+(x-anchorX)/factor;
export const baseZ=z=>anchorZ+(z-anchorZ)/factor;
// 完成建模後以格網限制每次步行、鏡頭試探的碰撞候選數量。
let index;
const empty=[], key=(x,z)=>x*4096+z;
function grid(){
 index=new Map();
 for(const b of walls){
   const w=Math.abs(b.c)*b.w+Math.abs(b.s)*b.d+1.101,d=Math.abs(b.c)*b.d+Math.abs(b.s)*b.w+1.101;
   for(let x=Math.floor((b.x-w)/8);x<=Math.floor((b.x+w)/8);x++)
    for(let z=Math.floor((b.z-d)/8);z<=Math.floor((b.z+d)/8);z++){
     const id=key(x,z);
     if(!index.has(id))index.set(id,[]);
     index.get(id).push(b)
    }
 }
}
export function resizeCampus(p){
 grid();
 factor=p/80;
 for(const {m} of chunks){
  m.position.set(anchorX*(1-factor),0,anchorZ*(1-factor));
  m.scale.setScalar(factor);
  m.updateMatrix();m.matrixAutoUpdate=false;m.updateMatrixWorld(true)
 }
}
export const walls=[],floors=[];
function wall(x,z,w,d,yaw=0){walls.push({x,z,c:Math.cos(yaw),s:Math.sin(yaw),w:w*.5,d:d*.5})}
export function hit(x,z,r=.4,level=0,all=false){
 if(level>1.8&&Math.abs(baseX(x)-146.15)<4&&baseZ(z)>=32&&baseZ(z)<=47&&Math.abs(baseX(x)-146.15)>3.13-r/factor)return true;
 x=baseX(x);z=baseZ(z);r/=factor;
 for(let b of (!all&&index&&r<=1.1?(index.get(key(Math.floor(x/8),Math.floor(z/8)))||empty):walls)){
  const dx=x-b.x,dz=z-b.z;
  if(Math.abs(dx)>b.w+b.d+r||Math.abs(dz)>b.w+b.d+r)continue;
  const u=Math.abs(dx*b.c-dz*b.s)-b.w,v=Math.abs(dx*b.s+dz*b.c)-b.d;
  if(u<r&&v<r&&(u<0||v<0||u*u+v*v<r*r))return true;
 }
 return false
}
export function ground(x,z,level=0){
 x=baseX(x);z=baseZ(z);
 let y=.022;for(const f of floors)y=Math.max(y,f(x,z,level/factor)||0);
 return y*factor
}
function near(d,fn){let prev=far;far=Math.min(d,prev);fn();far=prev}
function tree(x,z,s=1,y=0){
 wall(x,z,.46*s,.46*s);const rot=x*.56+z*1.3;
 cyl(x,y+1.6*s,z,.155*s,.285*s,3.25*s,'#875e41',.042,8);
 for(let i=0;i<4;i++){
  const a=rot+i*1.86,dx=Math.cos(a),dz=Math.sin(a);
  const b=cyl(x+.43*s*dx,y+(2.9+i*.22)*s,z+.43*s*dz,.075*s,.159*s,1.85*s,'#80593d',0,6);
  pending.at(-1).far=46;b.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx*.7,1,dz*.7).normalize());
 }
 // 依空照分段調整冠幅。只將枝葉往路心伸展，路口、噴水池和廣場中軸留空。
 let breadth=1,dx=0,dz=0;
 const jitter=.08*Math.cos(rot),eastZ=-45-4*Math.max(0,Math.min(1,(x-209)/78));
 if(x>=-160&&x<=-59&&Math.abs(z+44.5)<6.4&&Math.abs(x+109)>5){
  breadth=1.42+jitter;dz=Math.sign(-44.5-z)*1.41
 }else if(x>=160&&x<=331&&Math.abs(z-eastZ)<7.2){
  breadth=1.75+jitter;dz=Math.sign(eastZ-z)*1.68
 }else if(Math.abs(x+50)<=4.1&&z>=-125&&z<=-56&&Math.abs(z+103)>6){
  breadth=1.28+jitter;dx=Math.sign(-50-x)*1.13
 }else if(x>=-44&&x<37&&Math.abs(z+103.1)<4.6){
  breadth=1.39+jitter;dz=Math.sign(-103.1-z)*1.21
 }else if(x>=-22&&x<=140&&(Math.abs(z+51.22)<.05||Math.abs(z+34.8)<.05)){
  breadth=1.18+jitter;dz=Math.sign(-44.12-z)*.38
 }else if(x>25&&x<74&&z>=-32&&z<=-16&&s>.8){
  breadth=1.38+jitter
 }
 for(let [i,[u,v,w,r]] of [[0,5.28,0,2.35],[1.16,4.29,.83,1.8],[-1.36,4.52,.14,1.77],[.07,4.32,-1.42,1.68],[.28,6.06,-.27,1.47]].entries()){
  const reach=s*(1+(breadth-1)*.72),lean=i===0||i===4?1:.69;
  const h=breadth===1?v*s:Math.max(v*s+.19,2.84+r*s);
  const m=part(CROWN,x+reach*(u*Math.cos(rot)-w*Math.sin(rot))+dx*lean,y+h,z+reach*(w*Math.cos(rot)+u*Math.sin(rot))+dz*lean,foliageMaterial,0,i*1.7+rot,r*s*breadth,r*s,r*s*breadth);
  m.userData.leaf=true;
 }
}
export const k={xy,box,cyl,ball,plane,flat,text,paint,poly,tree,wall,floor:f=>floors.push(f),near,zone:n=>zone=n};
export const chunks=[],stats={};
// 只擷取本批新建的外觀零件。把原始模型局部頂點套入各立面的柱距與深度後，再與白模烘焙。
// 先攤平物件矩陣，再處理非等距折角及落差，避免巢狀群組和多材質錯位。
export function fit(build,remap,limit=Infinity){
 const start=scene.children.length;
 build();
 const roots=scene.children.slice(start);
 const v=new T.Vector3();
 for(const root of roots){
  root.updateMatrixWorld(true);
  root.traverseVisible(m=>{
   if(!m.isMesh)return;
   const mesh=m.geometry.index?m.geometry.toNonIndexed():m.geometry;
   const {position:p,uv,color}=mesh.attributes;
   const list=Array.isArray(m.material)?mesh.groups:[{start:0,count:p.count}];
   for(const a of list){
    const mat=Array.isArray(m.material)?m.material[a.materialIndex]:m.material;
    const g=new T.BufferGeometry();
    const vals=new Float32Array(a.count*3);
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(p,a.start+i).applyMatrix4(m.matrixWorld);
      remap(v).toArray(vals,i*3);
    }
    g.setAttribute('position',new T.BufferAttribute(vals,3));
    for(const [name,attr] of [['uv',uv],['color',color]]){
      if(!attr)continue;
      const d=attr.itemSize;
      g.setAttribute(name,new T.BufferAttribute(attr.array.slice(a.start*d,(a.start+a.count)*d),d));
    }
    g.computeBoundingBox();
    const mid=g.boundingBox.getCenter(v);
    const x=mid.x,y=mid.y,z=mid.z;
    g.translate(-x,-y,-z);
    if(mat!==OUT)g.computeVertexNormals();
    const t=part(g,x,y,z,mat,0);
    t.castShadow=m.castShadow&&mat!==OUT;
    const size=g.boundingBox.getSize(v);
    const span=Math.max(size.x,size.y,size.z);
    pending.at(-1).far=Math.min(far,limit,span<.16?39:span<.6?62:span<1.24?90:Infinity);
   }
  });
  scene.remove(root)
 }
}
// 按位置、細節級別、投影和材質分批。網格在啟動時一次生成。遠距簡化不影響碰撞。
export function bake(){
 const streams=new Map(),clr=new T.Color(),v=new T.Vector3(),norm=new T.Matrix3();
 const plain=toon(white,{vertexColors:true}),indexed=new WeakMap();
 function emit(m,far,out,mode,zone){
  const lite=mode<0, geo=lite?(mode===-1?BOX:LOW):m.geometry, mat=out?OUT:m.material;
  if(!indexed.has(geo))indexed.set(geo,geo.index?geo.toNonIndexed():geo);
  const {position:p,normal:n,uv,color}=indexed.get(geo).attributes;
  let rough=!out&&mat.isMeshToonMaterial&&!mat.map&&!mat.transparent&&!mat.emissive.getHex(),material=rough?plain:mat,cast=m.castShadow&&!out;
  const cell=mode?20:far!==Infinity?26:mat.map?60:34;
  let key=[Math.floor(m.position.x/cell),Math.floor(m.position.z/cell),material.id,cast,far,mode].join('_');
  if(!streams.has(key))streams.set(key,{cx:(Math.floor(m.position.x/cell)+.5)*cell,cz:(Math.floor(m.position.z/cell)+.5)*cell,p:[],n:[],uv:[],color:[],rough,material,cast,mode,far});
  const q=streams.get(key);
  if(!stats[zone])stats[zone]={tri:0,detail:0};
  if(!lite){stats[zone].tri+=p.count/3;if(mode===1||far!==Infinity)stats[zone].detail+=p.count/3}
  const sc=m.scale.clone();
  if(mode===-1)sc.multiply(new T.Vector3(...m.userData.lite));
  if(mode===-2&&m.userData.leaf)sc.multiply(new T.Vector3(1.16,.94,1.16));
  if(out){
   if(!geo.boundingBox)geo.computeBoundingBox();
   const size=geo.boundingBox.getSize(v);
   for(let j of ['x','y','z'])sc[j]+=2*out/Math.max(.01,size[j]);
  }
  const matrix=new T.Matrix4().compose(m.position,m.quaternion,sc);norm.getNormalMatrix(matrix);
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(matrix);q.p.push(v.x,v.y,v.z);
   if(!out&&mat!==OUT){v.fromBufferAttribute(n,i).applyNormalMatrix(norm);q.n.push(v.x,v.y,v.z)}
   if(mat.map)q.uv.push(uv.getX(i),uv.getY(i));
   if(!rough&&mat.vertexColors&&color)q.color.push(color.getX(i),color.getY(i),color.getZ(i));
   if(rough){clr.copy(mat.color);if(mode===-2&&m.userData.leaf){const h=.84+.22*n.getY(i);clr.set("#699948").multiplyScalar(h)}if(color){v.fromBufferAttribute(color,i);clr.r*=v.x;clr.g*=v.y;clr.b*=v.z}q.color.push(clr.r,clr.g,clr.b)}
  }
 }
 for(let {m,far,out,zone} of pending){
  const alt=(m.userData.small||m.userData.leaf)?2:(m.userData.lite&&far===Infinity&&m.geometry!==BOX?1:0);
  const detail=far===Infinity?Infinity:Math.ceil(far/15)*15;
  for(const o of (out?[0,out]:[0])){
    emit(m,detail,o,alt,zone);
    if(alt)emit(m,detail,o,-alt,zone)
  }
 }
 pending.length=0;cache.clear();
 for(const q of streams.values()){
  const g=new T.BufferGeometry();
  for(const [key,data,d] of [['position',q.p,3],['normal',q.n,3],['color',q.color,3],['uv',q.uv,2]])if(data.length)g.setAttribute(key,new T.Float32BufferAttribute(data,d));
  g.computeBoundingSphere();
  if(!Number.isFinite(g.boundingSphere.radius))throw Error('量體座標異常');
  const m=new T.Mesh(g,q.material);m.castShadow=q.cast;m.receiveShadow=q.material!==OUT;
  const center=g.boundingSphere.center;
  const cc=q.mode?16:0;
  const x=cc?q.cx:center.x;
  chunks.push({m,far:q.far,mode:q.mode,x,z:cc?q.cz:center.z,r:g.boundingSphere.radius});
  scene.add(m)
 }
}
export function detail(pos,full,air=false,compact=false){
 let changed=false;
 const x=baseX(pos.x),z=baseZ(pos.z);
 for(let q of chunks){
  if(q.off)continue;
  let d=Math.hypot(x-q.x,z-q.z);
  const radius=compact?(air?245:q.m.material===OUT?54:128):(air?415:q.m.material===OUT?98:186);
  const active=full||d-q.r<Math.min(q.far,radius);
  const close=full||q.feature||d<(Math.abs(q.mode)===1?36:26)*(compact?.72:1);
  const visible=active&&(!q.mode||close===(q.mode>0));
  if(q.m.visible!==visible&&q.m.castShadow)changed=true;
  q.m.visible=visible;
 }
 return changed
}
