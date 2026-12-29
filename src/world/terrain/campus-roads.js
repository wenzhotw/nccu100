/**
 * 四維道：紅磚帶（行政大樓到側門那條路）、行政大樓前庭、往西的柏油車道，以及八德道。
 */
import * as THREE from 'three';
import { scene } from '../../core/engine.js';
import { GRAD, canvasTex, flat, mk, toon } from '../../render/kit.js';
import { circC, colliders } from '../../core/collision.js';
import { SIWEI, WEST_LANE, bdZ, swZ } from '../layout.js';
import { Batch } from '../batch.js';
import { CAR_COLORS, parkCar } from '../parked-cars.js';
import { tree, shadeTree } from '../vegetation.js';
import { Strips, at, point, smooth } from './ribbon.js';

/* ---------- 四維道：四維堂、圖書館、行政大樓前的東西向紅磚帶 ---------- */
const diaTex=canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#c26a55'; g.fillRect(0,0,w,h);
  g.strokeStyle='#a85744'; g.lineWidth=1.5; for(let y=0;y<h;y+=8){ g.beginPath(); g.moveTo(0,y); g.lineTo(w,y); g.stroke(); for(let x=(y/8)%2?0:8;x<=w;x+=16){ g.beginPath(); g.moveTo(x,y); g.lineTo(x,y+8); g.stroke(); } }
  for(let i=0;i<500;i++){ g.fillStyle='rgba(120,50,30,.15)'; g.fillRect(Math.random()*w,Math.random()*h,2,2); }
  g.strokeStyle='#5d5f63'; g.lineWidth=16; g.lineCap='square';
  [[0,0,w,h],[w,0,0,h],[-w,0,w,2*h],[0,-h,2*w,h],[2*w,0,0,2*h],[w,-h,-w,h]].forEach(([x0,y0,x1,y1])=>{ g.beginPath(); g.moveTo(x0,y0); g.lineTo(x1,y1); g.stroke(); }); },[40,4]);
/** 沿著四維道方向（swZ）鋪一段平面：x 從 x0 到 x1，寬 w */
function alongSw(x0,x1,w,mat,y,edge){
  const xc=(x0+x1)/2, len=(x1-x0)*Math.hypot(1,0.18), g=new THREE.Group(); g.position.set(xc,0,swZ(xc)); g.rotation.y=-Math.atan(0.18); scene.add(g);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(len,w),mat); m.rotation.x=-Math.PI/2; m.position.y=y; m.receiveShadow=true; g.add(m);
  if(edge) [-w/2-0.1,w/2+0.1].forEach(dz=>{ const e=new THREE.Mesh(new THREE.PlaneGeometry(len,0.35),toon(edge)); e.rotation.x=-Math.PI/2; e.position.set(0,y+0.002,dz); g.add(e); });
}
// 紅磚段：行政大樓西側到側門那條路（照片上實際的四維道範圍），東端收在人行道邊，不壓到馬路
{ const t=diaTex.clone(); t.repeat.set((SIWEI.x1+85.4)/9,1.1); t.needsUpdate=true;
  alongSw(-85.4,SIWEI.x1,10,new THREE.MeshToonMaterial({map:t,gradientMap:GRAD}),0.016);
  // 收邊：北緣整條，南緣只到行政大樓前庭之前，前庭和四維道是同一片磚
  const e=new Strips('四維道收邊'), l=smooth([[-85.4,swZ(-85.4)],[SIWEI.x1,swZ(SIWEI.x1)]],4), k=l.at(-1).s*(27.6+85.4)/(SIWEI.x1+85.4); e.band(l,4.93,5.28,0.018,'#9c5446'); e.band(l,-5.28,-4.93,0.018,'#9c5446',0,k); e.build(); }
/* 八德道：校門內東西向車道 */
function roadSeg(x0,x1,zf,w,plain){ const z0=zf(x0), z1=zf(x1), len=Math.hypot(x1-x0,z1-z0), g=new THREE.Group(); g.position.set((x0+x1)/2,0,(z0+z1)/2); g.rotation.y=-Math.atan2(z1-z0,x1-x0); scene.add(g);
  const r=new THREE.Mesh(new THREE.PlaneGeometry(len,w),toon('#5b6270')); r.rotation.x=-Math.PI/2; r.position.y=0.021; r.receiveShadow=true; g.add(r);
  if(plain) return;   // 標線另外畫（bade-road.js）
  for(let k=-len/2+1;k<len/2;k+=4){ const d=new THREE.Mesh(new THREE.PlaneGeometry(2,0.12),toon('#f4f4ee')); d.rotation.x=-Math.PI/2; d.position.set(k+1,0.024,0); g.add(d); }
  [-w/2,w/2].forEach(dz=>{ const e=new THREE.Mesh(new THREE.PlaneGeometry(len,0.12),toon('#f4f4ee')); e.rotation.x=-Math.PI/2; e.position.set(0,0.024,dz*0.92); g.add(e); }); }
// 整條八德道的雙黃線、紅線、人行道都在 bade-road.js；這裡只鋪柏油。東端接電算中心後面的校內道路
roadSeg(-86,0,bdZ,4.4,true);
roadSeg(0,12,bdZ,4.4,true);
roadSeg(12,92.5,bdZ,4.4,true);
for(let x=-4.5;x<=4.6;x+=1) flat(0.5,3.6,'#f4f4ee',x,0.026,bdZ(x));
/* 行政大樓前庭：和四維道同一種紅磚、同一組菱形，中間不留草地縫。北緣貼著四維道，南緣到大樓門口 */
{ const x0=27.6, x1=66, z1=-68.6, N=x=>swZ(x)-4.9, W=9*Math.hypot(1,.18), p=[], uv=[], n=24;
  // 貼圖方向跟著四維道的斜度，菱形才接得起來
  const c=Math.cos(Math.atan(.18)), k=Math.sin(Math.atan(.18)), UV=(x,z)=>{ const dx=x+85.4, dz=z-swZ(-85.4); uv.push((dx*c+dz*k)/W, .55-(dz*c-dx*k)/(10/1.1)); };
  for(let i=0;i<n;i++){ const a=x0+(x1-x0)*i/n, b=x0+(x1-x0)*(i+1)/n; for(const [x,z] of [[a,N(a)],[b,z1],[a,z1],[a,N(a)],[b,N(b)],[b,z1]]){ p.push(x,0.0165,z); UV(x,z); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.computeVertexNormals();
  const t=diaTex.clone(); t.repeat.set(1,1); t.needsUpdate=true; const m=new THREE.Mesh(g,new THREE.MeshToonMaterial({map:t,gradientMap:GRAD,side:THREE.DoubleSide})); m.receiveShadow=true; m.name='行政大樓前庭'; scene.add(m);
  // 收邊：西緣一條石材，東緣就是車道的路緣石
  flat(0.35,swZ(x1)+5-z1,'#9c5446',x1,0.018,(swZ(x1)+5+z1)/2); }
/* ---------- 四維道西段：柏油車道，兩側紅磚人行道、大樹、黃線停車格（依街景） ---------- */
{ const line=smooth(WEST_LANE), L=line.at(-1).s, HW=2.7, s=new Strips('四維道西段'), b=new Batch(), S=x=>line.reduce((q,p)=>Math.abs(p.x-x)<Math.abs(q.x-x)?p:q).s;
  s.band(line,-HW,HW,0.0235,'#5b6270',0,L); 
  // 往西走，左手邊（正）是北。停車格：新聞館前、大勇樓前
  const PARK=[[-1,S(71),S(91)],[1,S(104.5),S(109.7)],[1,S(117.5),S(127.6)],[-1,S(134),S(143)],[-1,S(153),S(163)]];
  for(const [k,a,c] of PARK){ const d=[k*HW,k*(HW+2.3)].sort((m,n)=>m-n); s.band(line,d[0],d[1],0.0232,'#666d7a',a,c); for(let q=a;q<=c+.1;q+=5) s.seg(line,q-.06,q+.06,d[0],d[1],0.028,'#f2c84b'); s.band(line,k*(HW+2.24)-.06,k*(HW+2.24)+.06,0.028,'#f2c84b',a,c);
    let i=0; for(let q=a+2.5;q<c;q+=5,i++){ if((i+k+4)%4===1) continue; const p=point(line,q), [x,z]=at(p,k*(HW+1.15)); parkCar(b,x,z,Math.atan2(-p.nx,p.nz)+(k>0?Math.PI:0),CAR_COLORS[(i*3+(k>0?1:5))%8]); } }
  // 人行道：車道外 2.5 公尺起，讓出停車格
  const walk=(k,a,c)=>{ const d=(m,n)=>[k*m,k*n].sort((x,y)=>x-y); s.band(line,...d(HW+2.45,HW+4.1),0.0232,'#b46f5f',a,c); s.band(line,...d(HW+2.3,HW+2.45),0.04,'#cfcabd',a,c); for(let q=a+1.6;q<c;q+=1.6) s.seg(line,q,q+.06,...d(HW+2.45,HW+4.1),0.027,'#a35443'); };
  walk(1,S(104),L-5); walk(1,S(70.5),S(89.5)); walk(-1,S(70.5),L-5);
  // 路緣草帶：沒停車的地方，車道到人行道之間
  for(const [k,a,c] of [[1,S(128),L-5],[1,S(110),S(117)],[-1,S(92),S(133)]]) s.band(line,Math.min(k*HW,k*(HW+2.3)),Math.max(k*HW,k*(HW+2.3)),0.0205,'#7d9550',a,c);
  // 斑馬線：紅磚段的西端、校內道路口、大勇樓門口、西側道路口
  const zebra=q=>{ for(let d=-HW+.3;d<HW-.4;d+=.95) s.seg(line,q,q+2.2,d,d+.5,0.0285,'#f4f4ee'); }; [1.2,S(91),S(103),L-6.5].forEach(zebra);
  // 新聞館門口鋪到車道邊
  s.rect(111,116,-44.35,-40.6,0.0236,'#d8cdb9');
  // 大勇樓門口：黃網線，對面一條紅白地磚步道往北（街景）
  { const a=S(145), c=S(151); for(const q of [a,c-.14]) s.seg(line,q,q+.14,-HW,HW,0.0285,'#f2c84b'); for(const d of [-HW,HW-.14]) s.seg(line,a,c,d,d+.14,0.0285,'#f2c84b');
    for(let i=0;i<6;i++){ const P=(u,v)=>at(point(line,a+u),-HW+v), w=.14, x=(u0,v0,u1,v1)=>{ const l=Math.hypot(u1-u0,v1-v0), nu=-(v1-v0)/l*w/2, nv=(u1-u0)/l*w/2; s.patch([P(u0+nu,v0+nv),P(u1+nu,v1+nv),P(u1-nu,v1-nv),P(u0-nu,v0-nv)],0.0285,'#f2c84b'); }; if(i<3){ const u=i*2, e=Math.min(6-u,5.4); x(u,0,u+e,e); x(u,5.4,u+e,5.4-e); } } }
  // 羅馬廣場旁的步道原本是斷頭路，往西南接到田徑場外圈
  s.patch([[69,-84.6],[65.4,-88],[73.4,-94],[76.6,-92]],0.0212,'#d9d8d2');
  s.build(); b.build('四維道西段停車');
  // 大樹：街景是連成綠色隧道的老樹
  for(const x of [74,81.5,105,122.5,129.5,137,148,160,165]) tree(x,x>=137?-39.54:-40.2,1.2+(x%3)*.08);
  // 綜院新前場的寬階與旁側坡道口留空。兩棵樹等量移到前場兩側。
  for(const x of [72,79.5,87,95,110,118,126]) {
    tree(x===118?104.8:x===126?129.2:x,x===118?-56.8:x===126?-56.4:-54.6,1.15+(x%4)*.07);
  }
  // 大仁樓側沿路緣草帶排高樹，大勇樓側在停車格後方往路上展枝。
  // 兩排樹冠交疊，避開大仁樓階梯、對面紅白磚入口與路口黃網。
  const beds=new Batch();
  for(const [x,z,h,reach] of [
    [134.6,-43.15,11.4,-1.6],[140.25,-43.16,13.35,-1.15],[144,-43.16,11.8,-1.8],
    [151.2,-43.22,13.65,-1.48],[158.7,-43.37,12.55,-1.78],[164,-43.63,11.35,-1.34],
    [132.2,-54.62,10.85,3.7],[136.5,-54.6,12.4,4.3],[143,-54.6,11.3,4.15],
    [152.45,-54.48,12.85,4.6],[159.1,-54.5,11.8,4.1],[163,-54.6,10.65,3.84],
  ]){
    const crown=shadeTree(x,z,h,reach);
    circC(x,z,.46);
    crown.collider=colliders.at(-1);
    beds.cyl(x,z,.024,.096,.56,.58,'#bdb3a3',10,.006);
    beds.cyl(x,z,.095,.104,.485,.485,'#80734b',10,0);
  }
  beds.build('大仁樓與大勇樓行道樹座');
}
/**
 * 四維道旁的陽傘桌。v2.02 起收進具名 Group（userData.noOcc，不參與靜態烘焙），並登記在 UMBRELLAS，
 * 讓包種茶節會場把壓在帳篷底下的那幾張暫時收起（同 FOLIAGE 的 setVisible／collider 介面），離場再放回來。
 * 外觀與碰撞和原本相同。
 */
const UMBRELLAS=[];
function umbrella(x,z,col){
  const g=new THREE.Group(); g.name='umbrella-table'; g.userData.noOcc=true; scene.add(g);
  mk(new THREE.CylinderGeometry(0.04,0.04,2.4,6),toon('#dddddd'),x,1.2,z,{out:0.01,parent:g});
  mk(new THREE.ConeGeometry(1.3,0.6,8),toon(col),x,2.55,z,{out:0.03,parent:g});
  mk(new THREE.CylinderGeometry(0.5,0.5,0.05,12),toon('#f2f2f2'),x,0.75,z,{out:0.02,parent:g});
  mk(new THREE.CylinderGeometry(0.05,0.05,0.75,6),toon('#999999'),x,0.37,z,{parent:g});
  circC(x,z,0.6); const collider=colliders[colliders.length-1];
  UMBRELLAS.push({ x, z, collider, setVisible: v => { g.visible = !!v; }, isVisible: () => g.visible });
}
[[-19,-66.5],[-23,-70.5],[-27,-66.5],[-31,-70.5],[-35,-66.5]].forEach((p,i)=>umbrella(p[0],p[1],i%2?'#f4f1ea':'#d8433f'));

export { UMBRELLAS };
