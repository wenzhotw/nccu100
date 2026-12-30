// 2026 年內政部地政司 20 公尺 DTM，由 foothills.py 取臺北市分幅內的校區網格。
// 只做指南溪對岸的近山。西緣漸低，原遊戲載入的教學區、宿舍和二格山仍沿用各自的地形。
import * as T from 'three';
import map from './foothills.json';

const clamp=t=>Math.max(0,Math.min(1,t));
const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;

// 與白模共用 80% 座標。回傳真實海拔公尺，轉遊戲高度只在建模時做一次。
export function elevation(x,z){
 const {origin,ref,dx,dz,cell,cm}=map;
 const grid=(i,n)=>Math.max(0,Math.min(n-1.00001,(ref[i]+dx[i]*x+dz[i]*z-origin[i])/cell));
 const u=grid(0,cm[0].length),v=grid(1,cm.length),i=Math.floor(u),j=Math.floor(v);
 const row=y=>mix(cm[y][i],cm[y][i+1],u-i);
 return mix(row(j),row(j+1),v-j)/100
}
// 白模相距 16 正好是實地 20 公尺，以中央差分取坡度比值。
export function gradient(x,z){
 return Math.hypot(elevation(x+8,z)-elevation(x-8,z),elevation(x,z+8)-elevation(x,z-8))/20
}

// 濟賢橋外環山三道。橋面標高照白模，過管制線後依空照彎向北政國中後側。
// 教學區遠景已含渡賢橋接環山一道的完整橋尾，西緣不另鋪第二條引道。
const approach=[
 [146.15,78.3,5.85],[146.15,83.6,5.85],[146.54,87.8,5.97],[147.95,92.1,6.31],
 [150.4,96.05,6.62],[153.94,99.69,6.97],[157.2,104,7.28],[158.1,109,7.66],
 [157.6,115,8.06],[155.1,122,8.68],[153.5,130,9.63],[153.9,137,10.49],
 [156,143,11.23],[161,148,12.02],[166.8,152.8,12.78],[172,159,13.88]
];
function shoulder(x,z){
 let distance=Infinity,y=0;
 for(let i=1;i<approach.length;i++){
  const [a,b,h]=approach[i-1],[u,v,H]=approach[i],dx=u-a,dz=v-b;
  const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz));
  const d=Math.hypot(x-a-t*dx,z-b-t*dz);
  if(d<distance){distance=d;y=mix(h,H,t)}
 }
 return [distance,y]
}

function path(k,shift){
 // 橫斷面順序依路緣、標線、車道、擋土面排列。無導航與碰撞，僅位於管制線之外。
 const edges=[-4.1,-3.315,-3.315,-3.05,-2.94,-.17,-.067,.067,.17,2.94,3.05,3.315,3.315,4.1];
 const asphalt='#5b6270',white='#f4f4ee',yellow='#f2d36b',wall='#a6a8a2';
 const colors=[wall,wall,asphalt,white,asphalt,yellow,asphalt,yellow,asphalt,white,asphalt,wall,wall];
 const strips=edges.map((d,j)=>shift(approach,-d).map(([x,z],i)=>{
  const h=approach[i][2];
  return [x,j===0||j===edges.length-1?0:j===1||j===edges.length-2?h-.32:h,z]
 }));
 const p=[],c=[];
 const palette=colors.map(v=>new T.Color(v));
 for(let i=1;i<approach.length;i++){
  for(let j=0;j<colors.length;j++){
   const a=strips[j],b=strips[j+1],tone=palette[j];
   for(const v of [a[i-1],a[i],b[i-1],b[i-1],a[i],b[i]]){
    p.push(...v);c.push(tone.r,tone.g,tone.b)
   }
  }
  for(const row of [strips[2],strips.at(-3)]){
   const [x,y,z]=row[i-1],[u,h,v]=row[i],length=Math.hypot(x-u,z-v);
   const railing=k.box((u+x)/2,(h+y)/2+.29,(z+v)/2,.18,.63,Math.hypot(length,h-y)+.1,'#cccbbf');
   railing.rotation.set(-Math.atan2(h-y,length),Math.atan2(u-x,v-z),0,'YXZ');
  }
 }
 mesh(k,p,c)
}
function mesh(k,points,colors,index){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 if(index)g.setIndex(index);
 g.computeVertexNormals();g.computeBoundingBox();
 const mid=g.boundingBox.getCenter(new T.Vector3());
 g.translate(-mid.x,0,-mid.z);
 const m=k.plane(mid.x,0,mid.z,1,1,'#ffffff');
 m.geometry=g;m.castShadow=false;
}

// 對岸的校舍只留空照可辨認的紅頂、轉折與走廊。保留山下校區原有地坪與操場。
function school(k){
 const wing=(x,z,yaw,w,d,h)=>{
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const place=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  k.box(x,h/2+3.26,z,w,h,d,'#ecdbc5',.05,0,yaw);
  k.box(x,3.59,z,w+.08,.66,d+.1,'#b9a999',0,0,yaw);
  k.box(x,h+3.23,z,w+.18,.36,d+.24,'#f7dfba',0,0,yaw);
  k.box(x,h+3.49,z,w,.42,d*.59,'#f7dfba',0,0,yaw);
  // 兩翼的脊線跟著長邊轉向，微斜紅屋頂留出一小圈米色屋簷。
  for(const side of [-1,1]){
   const [u,v]=place(0,(d+.78)*side/4);
   const roof=k.box(u,h+3.58,v,w+.65,.33,(d+.9)*.51,'#d75b51',.04);
   roof.rotation.set(.123*side,yaw,0,'YXZ');
  }
  k.box(x,h+3.89,z,w+.69,.22,.36,'#b94742',0,0,yaw);
  for(const side of [-1,1]){
   const [u,v]=place(0,(d/2+.03)*side);
   for(let n=0;n<3;n++)k.box(u,4.9+n*2.45,v,w-.77,1.19,.16,'#71868a',0,0,yaw);
   const count=Math.ceil(w/3.9);
   for(let i=1;i<count;i++){
    const [px,pz]=place((i/count-.5)*w,(d/2+.09)*side);
    k.box(px,h/2+3.36,pz,.29,h,.19,'#ecd9ba',0,0,yaw)
   }
  }
 };
 const a=.065,c=Math.cos(a),s=Math.sin(a);
 wing(220.2,95.2,a,49,8,8.22);
 for(const [u,d] of [[-20.48,10.8],[20.48,17.62]]){
  const v=3.96+d/2;
  wing(220.2+c*u+s*v,95.2-s*u+c*v,a+Math.PI/2,d,8,8.15)
 }
}

export function foothills(k,bank,shift){
 // 南岸銜接標高由堤線決定。從渡賢橋東側逐段接回既有環山一道與遠景標高。
 const xs=[bank[0]];
 for(const b of bank.slice(1)){
  const a=xs.at(-1),n=Math.ceil((b[0]-a[0])/4.6);
  for(let i=1;i<=n;i++)xs.push([mix(a[0],b[0],i/n),mix(a[1],b[1],i/n),mix(a[2],b[2],i/n)])
 }
 const p=[],colors=[],ids=[];
 const low=new T.Color('#689f51'),dark=new T.Color('#497f4d'),high=new T.Color('#75a558'),haze=new T.Color('#60998b');
 const leaf=['#539445','#62a84e','#4c8e50','#6bad56','#478251'].map(v=>new T.Color(v));
 const tone=new T.Color(),crown=new T.IcosahedronGeometry(1,0),verts=crown.attributes.position;
 let seed=1927;
 const rnd=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 const point=(x,y,z,col)=>{p.push(x,y,z);colors.push(col.r,col.g,col.b)};
 const rows=39;
 const plants=[];
 for(const [i,[x,edgeHeight,start]] of xs.entries()){
  for(let j=0;j<rows;j++){
   const dz=j<15?j*3.2:48+(392-start-48)*(j-15)/(rows-16);
   const z=start+dz;
   const g=gradient(x,z),e=elevation(x,z);
   // 校地約海拔 18 公尺。溪邊狹長的擋土牆和橋頭在 20 公尺格網內須另行收邊。
   const fade=ease(392,314,z)*ease(360,328,x)*ease(-35,1,x)*ease(0,1,1-ease(184,226,z)*ease(70,0,x));
   const pad=Math.max(164-x,x-250,89-z,z-121);
   const [dist,y]=shoulder(x,z);
   let h=mix(1.24,Math.max(1.35,(e-18.15)*.8),ease(2,14,dz));
   h=mix(3.52,h,ease(0,10,pad));
   // 彎道深處網格變寬，路肩稍微放寬，避免兩側高地插進車道。
   if(dist<15&&z>71)h=mix(y-.57,h,ease(5.2+3.7*ease(106,137,z),15,dist));
   h=mix(edgeHeight,mix(-1.1,h,fade),ease(0,3,dz));
   if(x<-9&&z<226)h=Math.min(h,1.71);
   tone.copy(low).lerp(dark,clamp(g*1.13)).lerp(high,ease(30,95,e)*.5).lerp(haze,ease(169,355,dz)*.71);
   point(x,h,z,tone);
   if(i&&j){
    const n=i*rows+j;
    ids.push(n-rows-1,n-rows,n-1,n-1,n-rows,n)
   }
   // 同原版 mountains.js 的二十面體樹冠。跟地形一起合批，避免切換遠距模式時只剩光禿山體。
   if(dz<6||dist<7.1||pad<1||h<.88||fade<.71||x<-7||z>318)continue;
   if(rnd()>((dz<55 ? .42 : .23)+Math.min(.14,g*.2)))continue;
   const radius=(3.37+2.92*rnd())*(dz>62?1.51:1);
   const u=x+2.3*rnd()-1.15,v=z+2.3*rnd()-1.15;
   if(shoulder(u,v)[0]<radius+3.9||Math.abs(u-146.15)<radius+3.9&&v<80)continue;
   plants.push([u,h,v,radius,leaf[Math.floor(rnd()*leaf.length)]])
  }
 }
 // 影像中林下段不可辨，兩側樹冠在較高處合攏，遮住遠景的道路末端。
 for(const [x,z,r,i] of [[168,161.7,6.38,3],[175.6,155.8,6.45,1],[176,164,7.68,2],[181,161,6.64,4],[170,168.7,6.81,1]]){
  k.box(x,15,z,.46,8,.46,'#80593d');
  plants.push([x,17.5,z,r,leaf[i]])
 }
 for(const [x,h,z,r,col] of plants){
  const angle=rnd()*Math.PI*2,c=Math.cos(angle),s=Math.sin(angle);
  const tall=r*(.8+.36*rnd());
  tone.copy(col).lerp(haze,ease(161,349,z)*.54);
  for(let j=0;j<verts.count;j++){
   const u=verts.getX(j),v=verts.getZ(j);
   ids.push(p.length/3);
   point(x+r*(u*c+v*s),h+r*.37+tall*verts.getY(j),z+r*(v*c-u*s),tone)
  }
 }
 crown.dispose();
 mesh(k,p,colors,ids);
 path(k,shift);
 school(k);
}
