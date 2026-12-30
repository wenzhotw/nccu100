/** 行政大樓前階梯。依正面與左右斜角實景估算，僅作視覺比較。 */
import * as THREE from 'three';
import { BOX, GRAD, SPH, canvasTex } from 'campus/render/kit.js';
import { Batch } from 'campus/world/batch.js';
import { tree, shadeTree } from 'campus/world/vegetation.js';

const ground = .055, rise = .324, deck = ground + 3 * rise, landing = 1.37, door = 1.84;
const stone = '#b7bbbf', edge = '#c3c7ca', dark = '#878a8f', joint = '#908c87';
const steel = '#9ba4a8', iron = '#424047', timber = ['#9b6743','#b77e4d','#a87348'];
const axis = [1,0];

// 碎石粒以世界座標平鋪，座階立面和頂面密度相同。
const mineral = new THREE.MeshToonMaterial({
  vertexColors:true, gradientMap:GRAD,
  map:canvasTex(128,128,ctx=>{
    let seed = 2309;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    ctx.fillStyle='#fbfaf9'; ctx.fillRect(0,0,128,128);
    for (let i=0;i<850;i++) {
      ctx.fillStyle=['#aaa9a6','#cdcdc8','#e2ded7','#edece4'][i%4];
      ctx.fillRect(random()*128,random()*128,1+random()*1.4,1+random()*1.5);
    }
  },[1,1])
});

function finishStone(batch) {
  const model = batch.build('行政大樓洗石子座階',{mat:mineral});
  const geo = model.children[0].geometry;
  const { position:p, normal:n } = geo.attributes;
  const uv = new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    uv[2*i] = (Math.abs(n.getX(i))>.8 ? z : x) / 1.48;
    uv[2*i+1] = (Math.abs(n.getY(i))>.8 ? z : y) / 1.48;
  }
  geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
}

// 以批次網格合併木座、細金屬構件及桌椅。
function seat(batch,x,z,y,t) {
  const part = (u,v,h,w,d,b,c) => batch.box([x+u*t[0]-v*t[1],y+h,z+u*t[1]+v*t[0]],t,w,b,d,c,.004);
  for (const u of [-.39,.39]) part(u,0,.035,.075,.4,.07,iron);
  for(let i=0;i<3;i++) part(0,(i-1)*.157,.096,1.1,.143,.052,timber[i]);
}

function lineSeats(batch,a,b,y,places) {
  const dx=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dx,dz), t=[dx/l,dz/l];
  for(const u of places) seat(batch,a[0]+t[0]*u+t[1]*.28,a[1]+t[1]*u-t[0]*.28,y,t);
  // 分塊伸縮縫，沿立面退至下一層。
  for(let u=2.55;u<l-.25;u+=2.55) {
    const x=a[0]+t[0]*u,z=a[1]+t[1]*u;
    batch.box([x,y-rise/2,z],t,.018,rise,.014,joint,0);
    batch.box([x+t[1]*.59,y+.002,z-t[0]*.59],t,.014,.005,1.18,'#afa99e',0);
  }
}

function cafe(batch,x,z,angle) {
  // 霧黑金屬方桌與鏤空排條靠背。
  const at = (x,z,a) => {
    const t = [Math.cos(a),Math.sin(a)];
    return (u,v,h,w,d,b,c=iron,out=0) =>
      batch.box([x+u*t[0]-v*t[1],deck+h,z+u*t[1]+v*t[0]],t,w,b,d,c,out);
  };
  const top = at(x,z,angle);
  top(0,0,.745,1.08,.74,.056,'#65605b',.005);
  for(const u of [-.43,.43]) for(const v of [-.285,.285]) top(u,v,.36,.043,.043,.72);
  for(const a of [angle,angle+Math.PI,angle+Math.PI/2,angle-Math.PI/2]){
    const off = a===angle||a===angle+Math.PI ? .86 : .705;
    const chair=at(x+Math.cos(a)*off,z+Math.sin(a)*off,a);
    chair(0,0,.426,.41,.436,.046,iron,.004);
    for(const v of [-.195,.195]){
      chair(.18,v,.427,.034,.034,.854);
      chair(-.18,v,.214,.034,.034,.428);
      chair(0,v,.61,.39,.028,.031);
      chair(-.16,v,.512,.029,.029,.18);
    }
    for(const h of [.65,.75,.85]) chair(.18,0,h,.033,.43,.07,'#514d4c',.002);
  }
}

function handrail(batch,from,to,n) {
  for (const h of [.57,.84]) {
    const lift=p=>[p[0],p[1]+h,p[2]];
    batch.beam(lift(from),lift(to),.048,.049,steel,.004);
  }
  for(let i=0;i<=n;i++) {
    const [x,y,z] = from.map((a,j)=>a+(to[j]-a)*i/n);
    batch.cyl(x,z,y-.03,y+.84,.027,.027,steel,7,.003);
  }
}

function steps(st,trim,x0,x1,z0,z1,y0,y1,count,color) {
  const run=(z0-z1)/count, dh=(y1-y0)/count;
  for(let i=0;i<count;i++){
    const z=z0-i*run,h=y0+dh*(i+1);
    st.box([(x0+x1)/2,(h+ground)/2,z-run/2],axis,x1-x0,h-ground,run,color,.006);
    trim.box([(x0+x1)/2,h-.017,z],axis,x1-x0,.026,.021,edge,0);
    if(x1-x0>8) for(let x=x0+2.8;x<x1-.2;x+=2.8) trim.box([x,h+.001,z-run/2],axis,.014,.004,run,joint,0);
  }
}

function ramps(st,trim,s) {
  // 左右折返坡道，靠大樓一側接上門廳。
  const X = u=>45+s*u, mid=(door+ground)/2;
  const slab = (a,b,z0,z1,y) => st.box([X((a+b)/2),(ground+y)/2,(z0+z1)/2],axis,b-a,y-ground,z1-z0,dark,.01);
  slab(6,16.4,-70,-67.96,door);
  slab(6,7.7,-67.96,-63.74,mid);
  for(const [z,outer] of [[-64.8,ground],[-66.91,door]]){
    st.beam([X(7.7),mid-.565,z],[X(16.4),outer-.565,z],2.11,1.13,dark,.008);
    const barZ=z+.94;
    handrail(trim,[X(7.7),mid,barZ],[X(16.4),outer,barZ],5);
    st.beam([X(7.7),mid+.055,barZ],[X(16.4),outer+.055,barZ],.16,.11,stone,.008);
  }
  handrail(trim,[X(6.07),mid,-63.86],[X(7.7),mid,-63.86],1);
  handrail(trim,[X(6.07),mid,-67.85],[X(6.07),mid,-63.86],3);
  handrail(trim,[X(6.08),door,-68.02],[X(16.38),door,-68.02],6);
  handrail(trim,[X(16.38),door,-69.94],[X(16.38),door,-68.02],1);
  handrail(trim,[X(5.84),door,-68],[X(5.84),landing,-65.62],2);
}

function garden(st,trim) {
  // 階梯右緣的三角緩坡。
  const turf='#82b455', A=[53.1,ground+.03,-55.35], B=[61.4,ground+.03,-63.74];
  const C=[53.1,deck,-63.74], D=[53.1,deck,-59.85];
  // 在小平台位置折向三角形外角。
  const patch=(a,b,c)=>{
    const normal = new THREE.Triangle(...[a,b,c].map(p=>new THREE.Vector3(...p))).getNormal(new THREE.Vector3());
    trim.tri(a,b,c,normal.toArray(),new THREE.Color(turf).toArray());
  };
  patch(A,B,D);
  patch(D,B,C);
  const base=p=>[p[0],ground,p[2]];
  trim.quad(C,B,base(B),base(C),'#719853');
  trim.quad(A,base(A),base(B),B,'#719853');
  st.beam([53.15,ground,-55.35],[53.15,deck,-59.85],.18,.19,stone,.009);
  st.beam([53.15,deck,-59.85],[53.15,deck,-63.74],.18,.19,stone,.009);
  for(let i=0;i<6;i++)for(let j=0;j<=i;j++){
    const x=53.57+j*.94,z=-57.1-i*1.15;
    const t=(x-53.1)/8.3;
    const h=ground+.03+(deck-ground-.03)*Math.min(1-t,(-z-55.35-8.39*t)/4.5);
    trim.geo(SPH,new THREE.Matrix4().makeScale(.59,.34+.1*((i+j)%3),.62).setPosition(x,h+.05,z),['#6c9d47','#8bab4d','#94b65c'][(i+2*j)%3],.009);
  }
}

export function terrace() {
  const st=new Batch(), trim=new Batch();
  // 三排向左收角的寬座階。右側分成九個較低的踏步。
  for(let i=0;i<3;i++) {
    const y=ground+(i+1)*rise, a=[29.15+i*1.27,-61.85-i*.71], b=[32.7+i*.73,-57.34-i*1.41], c=[49.3,-55.35-i*1.5];
    st.prism([a,b,c,[49.3,-63.74],[a[0],-63.74]],y-rise,y,stone,{out:.011});
    lineSeats(trim,a,b,y,[[1.16,2.85,4.57],[1.35,3.35],[1.06,2.76]][i]);
    lineSeats(trim,b,c,y,[[1.03,3.15,7.04,9.58,12.12,14.66],[1.18,3.66,6.14,8.62,11.1,13.58],[.9,5.32,7.82,10.32,12.82]][i]);
  }
  steps(st,trim,49.3,53.1,-55.35,-59.85,ground,deck,9,stone);
  st.box([51.2,(ground+deck)/2,-61.795],axis,3.8,deck-ground,3.89,stone,.01);
  steps(st,trim,39,51,-63.74,-65.28,deck,landing,3,stone);
  st.box([45,(ground+landing)/2,-65.45],axis,12,landing-ground,.34,stone,.006);
  steps(st,trim,39,51,-65.62,-68,landing,door,6,dark);
  st.box([45,(1.2+door)/2,-69.6],axis,12,door-1.2,3.2,dark,.009);
  trim.box([45,door+.025,-71],axis,4.46,.05,.31,steel,.004);
  for(const side of [-1,1]) ramps(st,trim,side);
  cafe(trim,34.55,-62.42,.02);
  cafe(trim,41.85,-61.96,-.16);
  garden(st,trim);
  for(const [x,z,y,s,r] of [[37.72,-57.49,ground+rise,1.39,.68],[38.46,-61.39,deck,1.9,.81],[29.42,-59.64,ground,.67,.51]]){
    trim.cyl(x,z,y+.003,y+.016,r,r,'#827668',16,0);
    trim.cyl(x,z,y+.016,y+.024,r-.066,r-.066,'#665545',16,0);
    if(s>1)shadeTree(x,z,s>1.5?8.8:6.15,s>1.5?-.48:.45,s>1.5?.83:.52);
    else tree(x,z,s);
  }
  for(const a of [0,2.1,4.2]) {
    const x=29.42+.6*Math.cos(a), z=-59.64+.6*Math.sin(a);
    const v = new THREE.Vector3(29.42-x,1.46-ground,-59.64-z);
    const pose = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0,1,0),v.clone().normalize()
    )).scale(new THREE.Vector3(.06,v.length(),.06)).setPosition(x+v.x*.5,ground+v.y*.5,z+v.z*.5);
    trim.geo(BOX,pose,timber[0],.004);
  }
  finishStone(st);
  trim.build('行政大樓平台座椅與植栽');
}
