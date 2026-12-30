/**
 * 校園和中庭共用網格與材質。模型只掛在獨立群組，場景、碰撞與樹冠動態交給呼叫端。
 */
import * as THREE from 'three';
import { sequence } from './exterior-materials.js';
import { mk, toon } from '../render/kit.js';

const TRUNK=new THREE.CylinderGeometry(0.2,0.3,2.6,7);
const greens=['#46795a','#669350','#88a958'];
// 內層採二十面體，外圈用四個傾斜的八面體與八片葉尖。
// 以頂點色分出樹蔭和新葉。同區不同朝向的樹可以一起繪製與投影，仍可逐棵淡出。
function clusteredCrown(){
  const rand=sequence(711);
  const core=new THREE.IcosahedronGeometry(1,0).attributes.position;
  const lobe=new THREE.OctahedronGeometry(1,0).attributes.position;
  const v=[], colors=[];
  const palette=greens.map(c=>new THREE.Color(c));
  function vertex(x,y,z,value){
    v.push(x,y,z);
    const k=Math.min(1,Math.max(0,y+.42+.23*x));
    const c=palette[k>.52?1:0].clone().lerp(palette[k>.52?2:1],k>.52?(k-.52)/.48:k/.52);
    colors.push(c.r*value,c.g*value,c.b*value);
  }
  for(let i=0;i<core.count;i++){
    vertex(.98*core.getX(i),.74*core.getY(i),.98*core.getZ(i),.83);
  }
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+rand()*.5, y=rand()*.45-.18;
    const r=.42+.2*rand(), d=.6+.11*rand();
    for(let k=0;k<lobe.count;k++){
      const x=lobe.getX(k),z=lobe.getZ(k);
      vertex(Math.cos(a)*d+r*x,y+r*(.82*lobe.getY(k)+.22*x-.15*z),Math.sin(a)*d+r*z,1.01);
    }
  }
  for(let i=0;i<8;i++){
    const a=i*2.4,u=Math.cos(a),w=Math.sin(a),x=u*.67,z=w*.67,y=.14+rand()*.35;
    vertex(x-.12*w,y,z+.12*u,.97);
    vertex(x+.12*w,y,z-.12*u,.97);
    vertex(x+u*.31,y-.04+rand()*.19,z+w*.31,1.28);
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
  geom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geom.computeVertexNormals(); return geom;
}
const CROWN=clusteredCrown();
const foliageMaterial=toon('#f4f4ee',{vertexColors:true});

export function treeModel(x,s,canopy,rand) {
  const group=new THREE.Group(), parts=[];
  group.rotation.y=rand()*6;
  const trunk=mk(TRUNK,toon('#7a5a43'),0,1.3*s*canopy,0,{parent:group,out:.05});
  trunk.scale.set(s,s*canopy,s);
  [[0,3.6,0,1.8],[1.1,3.1,.3,1.25],[-.9,3.3,-.4,1.3],[.2,4.6,-.2,1.15]].forEach(([dx,y,dz,r],i)=>{
    const m=mk(CROWN,foliageMaterial,dx*s*canopy,y*s*canopy,dz*s*canopy,{parent:group});
    m.rotation.y=x*.57+i*1.7;
    m.scale.setScalar(r*s*canopy);
    parts.push(m);
  });
  return {group,parts};
}

// 一支葉軸加兩排逐漸下垂的小葉，所有椰樹共用幾何與原有的搖擺／淡出。
function palmLeaf() {
  const points=[];
  const stem=t=>[0,3.6*t*(1-t)-.42*t,3.42*t];
  for(let i=0;i<7;i++){
    const t=i/7;
    const a=stem(t), b=stem(t+1/7);
    for(const s of [-1,1]){
      const w=s*(.055+.28*Math.sin(Math.PI*t)**.7);
      const tip=[w,a[1]-Math.abs(w)*.9,a[2]+.54];
      const end=[w*.81,b[1]-Math.abs(w)*.97,b[2]+.26];
      points.push(...a,...tip,...b,...b,...tip,...end);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geo.computeVertexNormals();
  return geo;
}
const FROND=palmLeaf();

// 預製物件依實例原點與最大縮放建立區塊球體。葉片從葉柄伸向外側，
// 要用原點到最遠葉尖的半徑，才能涵蓋任意風向的旋轉與不對稱的樹冠。
for(const geometry of [CROWN,FROND]){
  const points=geometry.attributes.position;
  const point=new THREE.Vector3();
  let r2=0;
  for(let i=0;i<points.count;i++) r2=Math.max(r2,point.fromBufferAttribute(points,i).lengthSq());
  geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),Math.sqrt(r2));
}

const PALM_NECK=new THREE.CylinderGeometry(0.27,0.25,1.5,9);
const trunkCache=new Map();
function palmTrunk(fan,hh){ const k=(fan?'f':'p')+hh; if(!trunkCache.has(k)) trunkCache.set(k,new THREE.CylinderGeometry(fan?0.22:0.24,fan?0.3:0.34,hh,9)); return trunkCache.get(k); }

export function palmModel(h,fan,rand) {
  const group=new THREE.Group();
  // 樹幹高度取到半公尺，共用形狀才能合批。
  const hh=Math.round(h*2)/2;
  mk(palmTrunk(fan,hh),toon(fan?'#8f7c66':'#cfc7b8'),0,hh/2,0,{parent:group,out:.04});
  if(!fan) mk(PALM_NECK,toon('#7ea84c'),0,h+.7,0,{parent:group,out:.03});
  const crown=new THREE.Group();
  crown.position.y=fan?h:h+1.4;
  group.add(crown);
  const n=fan?13:9, off=rand()*6;
  for(let i=0;i<n;i++) {
    const p=new THREE.Group();
    p.rotation.order='YXZ';
    p.rotation.y=off+i/n*Math.PI*2;
    p.rotation.x=fan?(-.5+rand()*.9):(-.15+rand()*.8);
    crown.add(p);
    const f=mk(FROND,toon(i%2?'#337052':'#83a44e',{side:THREE.DoubleSide}),0,0,0,{parent:p});
    if(fan) f.scale.set(2.6,.63,.5+rand()*.15);
    else f.scale.set(1.7,.9,1+rand()*.25);
  }
  return {group,crown};
}

export function plantGeometries() {
  return [TRUNK,CROWN,FROND,PALM_NECK,...trunkCache.values()];
}

export { TRUNK, CROWN, foliageMaterial };
