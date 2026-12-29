/** 四維道與前庭。依影片採用五組拼花比例，漸層寬度與設施位置依現場影像估算。 */
import * as THREE from 'three';
import { scene } from 'campus/core/engine.js';
import { GRAD, canvasTex, flat } from 'campus/render/kit.js';
import { swZ } from 'campus/world/layout.js';

const ground=.055, moduleSize=.4;
const roadLen=Math.hypot(1,.18), lo=x=>swZ(x)-5.28*roadLen, hi=x=>swZ(x)+5.28*roadLen;

// 影片 01:01 的五組深灰、灰、白配比。每十格固定色數，保留若干相鄰雙格。
// 每組各排十八段，僅變動磚塊順序，不改變配比。
const sets=[
  ['11','1','22','2','22','22'],
  ['11','11','1','22','22','2'],
  ['0','11','11','1','1','22','2'],
  ['00','0','11','1','1','22','2'],
  ['00','00','0','11','22','2']
];
function stones(g,w,h) {
  let seed=200527;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const palette=[[73,76,81],[143,145,145],[198,197,191]];
  g.fillStyle='#646460'; g.fillRect(0,0,w,h);
  // 一格 40 公分。以四塊小方磚的接縫呈現行政樓實照的細分。
  function tile(i,j,shade) {
    const tone=(rand()-.5)*8;
    for(let u=0;u<2;u++) for(let v=0;v<2;v++) {
      const x=i*16+8*u, y=j*16+8*v;
      const bias=tone+(rand()-.5)*11;
      g.fillStyle='rgb('+palette[shade].map(c=>Math.round(c+bias)).join(',')+')';
      g.fillRect(x+.42,y+.42,7.16,7.16);
      g.fillStyle='rgba(246,240,222,.26)'; g.fillRect(x+.7,y+.57,6.6,.54);
      g.fillStyle='rgba(50,47,43,.12)'; g.fillRect(x+1+rand()*5.8,y+1+rand()*5.8,.8,.8);
    }
  }
  // 中軸白底菱形，內徑十三格、中心深灰十字，邊緣逐格以斜角相接。
  for(let i=0;i<64;i++) for(let j=0;j<16;j++) {
    const d=Math.abs(i%14-7)+Math.abs(j-7);
    tile(i,j,d===7||d<=1?0:2);
  }
  sets.forEach((set,k)=>{
    for(let n=0;n<18;n++){
      const pieces=[...set];
      for(let i=pieces.length-1;i>0;i--){
        const p=Math.floor(rand()*(i+1));
        [pieces[i],pieces[p]]=[pieces[p],pieces[i]];
      }
      const row=pieces.join(''), start=Math.floor(rand()*10);
      for(let i=0;i<10;i++) tile(10*(n%6)+i,16+k*3+Math.floor(n/6),row[(i+start)%10]);
    }
  });
  // 補滿圖集尾端，避免遠景縮圖時攤入空白底色。
  g.drawImage(g.canvas,0,256,64,240,960,256,64,240);
  g.drawImage(g.canvas,0,480,1024,16,0,496,1024,16);
}

// 把斜向道路裁到每個拼花單元，路面與廣場共用連續的磚縫。
function clip(polygon,axis,limit,dir) {
  const out=[];
  let a=polygon.at(-1);
  for(const b of polygon){
    if((a[axis]-limit)*(b[axis]-limit)<0){
      const t=(limit-a[axis])/(b[axis]-a[axis]);
      out.push([a[0]+t*(b[0]-a[0]), a[1]+t*(b[1]-a[1])]);
    }
    if((b[axis]-limit)*dir>=0) out.push(b);
    a=b;
  }
  return out;
}

function surface(name,position,uv,texture,alphaTest=0) {
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshToonMaterial({
    gradientMap:GRAD,map:texture,alphaTest,polygonOffset:alphaTest>0,polygonOffsetUnits:-2
  }));
  mesh.receiveShadow=true;
  mesh.name=name;
  scene.add(mesh);
}

function pavement() {
  const position=[], uv=[];
  // 以行政樓正前方的十字為原點，沿四維道建立正交網格，單位為 40 公分。
  const ox=45, oz=swZ(ox);
  const grid=([x,z])=>[((x-ox)+.18*(z-oz))/(roadLen*moduleSize),(z-swZ(x))/(roadLen*moduleSize)];
  const world=(u,v)=>[ox+(u-.18*v)*moduleSize/roadLen,oz+(.18*u+v)*moduleSize/roadLen];
  function grade(u,v){
    // 商院、中圖及行政樓前庭較寬，依可見進深拉開五級漸層。
    const [x,z]=world(u,0);
    let depth=5.28;
    if(v>0 && x>=-60.75 && x<=-47.25) depth=(-59.3-z)*roadLen;
    if(v<0 && x>=-57.2 && x<=-34.8) depth=(z+78)*roadLen;
    if(v<0 && x>=27.6 && x<=66.18) depth=(z+61.5)*roadLen;
    return Math.min(4,Math.floor((Math.abs(v)-8)*5/(Math.max(5.28,depth)/moduleSize-7.5)));
  }
  function patch(poly) {
    const p=poly.map(grid);
    const vs=p.map(([,v])=>v);
    const first=Math.floor(Math.min(...vs)+.5), last=Math.ceil(Math.max(...vs)-.5);
    for(let j=first;j<=last;j++) {
      const mid=Math.abs(j)<=7;
      if(mid&&j!==Math.max(first,-7)) continue;
      const z=mid?-7.5:j-.5, depth=mid?15:1, span=mid?14:10;
      const strip=clip(clip(p,1,z,1),1,z+depth,-1);
      if(strip.length<3) continue;
      const us=strip.map(([u])=>u), offset=mid?7.5:.5;
      for(let i=Math.floor((Math.min(...us)+offset)/span); i*span-offset<Math.max(...us); i++){
        const x=i*span-offset;
        const cell=clip(clip(strip,0,x,1),0,x+span,-1);
        if(cell.length<3) continue;
        const variant=Math.floor(Math.abs(Math.sin(i*12.9898+j*78.233)*43758.5453%1)*18);
        const col=mid?14*(variant%4):10*(variant%6);
        const row=mid?0:16+grade(x+5,j)*3+Math.floor(variant/6);
        for(let k=2;k<cell.length;k++){
          const [a,b]=cell[0], [c,d]=cell[k-1], [e,f]=cell[k];
          if(Math.abs((c-a)*(f-b)-(d-b)*(e-a))<1e-7) continue;
          for(const [u,v] of [cell[0],cell[k-1],cell[k]]){
            const [px,pz]=world(u,v);
            position.push(px,ground,pz);
            uv.push((col+u-x)/64,1-(row+v-z)/32);
          }
        }
      }
    }
  }
  const band=(a,b,near,far)=>patch([[a,near(a)],[a,far(a)],[b,far(b)],[b,near(b)]]);
  const end=-85.4, cut=.18*5.28/roadLen;
  patch([[end+cut,lo(end+cut)],[end-cut,hi(end-cut)],[-6.2,hi(-6.2)],[-6.2,lo(-6.2)]]);
  band(-60.75,-47.25,hi,()=>-59.3);
  band(-57.2,-34.8,()=>-78,lo);
  band(6.2,27.6,lo,hi);
  band(27.6,66.18,()=>-69.8,hi);
  // 西段車道邊的紅磚斜角，止於柏油路緣。
  patch([[66.18,lo(66.18)],[66.18,-51],[66+cut,lo(66+cut)]]);
  surface('四維道、行政大樓與商院中圖前庭',position,uv,canvasTex(1024,512,stones,[1,1]));
}

// 深灰鑄鐵圓蓋與排水溝蓋，直接合併成一個網格。
function ironwork() {
  const map=canvasTex(256,128,g=>{
    g.fillStyle='#42484d';
    g.beginPath(); g.arc(64,64,63,0,2*Math.PI); g.fill();
    for(const r of [61,54,49,18]){
      g.lineWidth=r===54?4:2; g.strokeStyle=r===54?'#292c30':'#686e70';
      g.beginPath(); g.arc(64,64,r,0,2*Math.PI); g.stroke();
    }
    for(let x=-45;x<=45;x+=9)for(let y=-45;y<=45;y+=9) {
      const r=Math.hypot(x,y);
      if(r>46||r<21) continue;
      g.fillStyle='#65686a'; g.fillRect(61+x,62+y,6,3);
    }
    g.fillStyle='#6f7375'; g.fillRect(129,1,126,126);
    g.fillStyle='#363a40'; g.fillRect(133,5,118,118);
    g.fillStyle='#999b99';
    for(let q=0;q<11;q++) g.fillRect(138+10*q,4,4,120);
    g.fillRect(132,60,120,8);
  });
  const positions=[], uv=[];
  function cover(x,z,w,d,kind) {
    for(const [u,v] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){
      positions.push(x+w*(u-.5),ground+.007,z+d*(v-.5));
      uv.push((u+kind)/2,1-v);
    }
  }
  for(const [x,z] of [[38.9,-50.2],[49.1,-53.4],[29.2,-55.6],[-46,-70.3],[-66,-72.5]]) cover(x,z,.68,.68,0);
  for(const [x,z] of [[29.1,-57.8],[36.4,-56.35],[44.5,-55.55],[53.5,-55.15],[-51.7,-75.4],[-40.3,-75.4]]) cover(x,z,.55,.29,1);
  surface('圓形人孔蓋、排水格柵',positions,uv,map,.52);
}

export function paving(){
  pavement();
  ironwork();
  flat(22.32,.25,'#908e87',-46,.068,-76.06);
  const cut=.18*5.16/roadLen;
  for(const [a,b,side] of [[-85.4-cut,-60.75,1],[-47.25,-6.22,1],[-85.4+cut,-57.2,-1],[-34.8,-6.22,-1],[6.22,27.6,-1],[6.22,66,1]]){
    const x=(a+b)/2;
    const curb=flat((b-a)*roadLen,.19,'#9e9f99',x,.064,swZ(x)+side*5.16*roadLen);
    curb.rotation.order='YXZ'; curb.rotation.y=-Math.atan(.18);
  }
}
