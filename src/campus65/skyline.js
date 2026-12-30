// 原版遠山與 Campus65 接壤處。保留原山頭、色彩、距離與霧，修正兩處露出的斷面。
import { DORM_BLOCKS, FRAME, toSource } from '../world/far/placement.js';
import { scale, toBase } from './coords.js';

function underRiver(p, waterways) {
  // 遠山底面原在 -0.6，只壓低河道附近的平面頂點。範圍含最寬河口與相鄰網格各一格。
  const spans = [];
  for (const line of waterways) for (let i=1;i<line.length;i++) {
    const [x,z]=line[i-1], dx=line[i][0]-x, dz=line[i][1]-z;
    spans.push([x,z,dx,dz,dx*dx+dz*dz||1]);
  }
  for (let i=0;i<p.count;i++) {
    if (Math.abs(p.getY(i)+.6)>.001) continue;
    const {x,z}=toBase(p.getX(i),p.getZ(i));
    for (const [u,v,dx,dz,len2] of spans) {
      const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/len2));
      if ((x-u-dx*t)**2+(z-v-dz*t)**2<42*42) {
        p.setY(i,-7);
        break;
      }
    }
  }
  p.needsUpdate=true;
}

// 山上模型的西南岸原本較窄，三角面和樹幹會落到新河道。只在兩溪交會處往東南收邊。
// 白模 x＋z 為橫過河道的斜向座標。沿岸最近的車道路燈在 193.69，193 以上不動。
function insetBank(mesh) {
  const p=mesh.geometry.attributes.position, unit=mesh.scale.x;
  for (let i=0;i<p.count;i++) {
    const u=p.getX(i),v=p.getZ(i);
    const {x,z}=toBase(mesh.position.x+u*unit,mesh.position.z+v*unit);
    const t=Math.min(1,(x+171)/34,(-x-47)/27,(319-z)/24,(193-x-z)/39);
    if (t<=0) continue;
    const d=Math.round(13.8*t*scale/unit);
    p.setX(i,u-d); p.setZ(i,v-d);
  }
  p.needsUpdate=true;
}

const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const distance=(x,z,a,b,c,d)=>Math.hypot(Math.max(a-x,0,x-b),Math.max(c-z,0,z-d));

// 遠看版會整片挖掉教學區、宿舍外圍的舊山，從操場看出去會露出垂直切口。
// 沿原裁切邊界收坡。原版樹冠位於標高 45 以下，保留這些已植樹的格點。
export function joinRidge(land, waterways) {
  const full=land.geometry, p=full.attributes.position;
  underRiver(p,waterways);
  return scene => {
    if (land.geometry===full) return false;
    const teaching=scene.children.find(m=>m.userData.far?.[0]==='teaching');
    if (teaching) insetBank(teaching);
    const used=new Uint8Array(p.count), f=FRAME.teaching;
    for (const i of land.geometry.index.array) used[i]=1;
    for (let i=0;i<p.count;i++) {
      const h=p.getY(i);
      if (h<0 || used[i]&&h<45) continue;
      const point=[p.getX(i),0,p.getZ(i)];
      const [x,,z]=toSource('downhill','teaching',point);
      const [u,,v]=toSource('downhill','dorm',point);
      // 高山保留較長的坡腳過渡，避免百公尺落差集中在兩排頂點。
      const extra=Math.max(0,h-45);
      let t=distance(x,z,f.x0,f.x1,f.z0,f.z1)/(66+extra);
      for (const {box} of DORM_BLOCKS) t=Math.min(t,distance(u,v,...box)/(18+.76*extra));
      if (t<1) p.setY(i,-7+(h+7)*smooth(t));
    }
    full.computeVertexNormals();
    p.needsUpdate=true;
    land.geometry=full;
    return true;
  };
}
