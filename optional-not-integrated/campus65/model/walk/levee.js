import * as T from 'three';

// 外環道靠景美溪的護坡。由內至外依次為草坡、壓頂、格梁與堤外步道。
export function levee(k,W,strip,shift,walk){
 // 道南抽水站在大智樓西北側，低屋面沿外環彎道偏轉。留出樓側通道。
 const yaw=-1.23;
 for(const [x,z,w,d,h] of [[-173.2,-114,13.6,8.1,4.4],[-168.39,-101,13.75,7.9,6.4]]){
  k.box(x,h/2,z,w,h,d,'#c7bfb4',.027,0,yaw);
  k.wall(x,z,w,d,yaw);
  k.box(x,h,z,w+.34,.58,d+.36,'#805451',.015,0,yaw);
  k.box(x,h+.31,z,w-.34,.09,d-.32,'#bcb6ab',0,0,yaw);
  const s=Math.sin(yaw),c=Math.cos(yaw);
  k.plane(x+s*(d/2+.04),h-1.23,z+c*(d/2+.04),w*.86,1.17,'#555e68',yaw);
  for(let i=-2;i<=2;i++)k.box(x+c*i*2.28,h-.98,z-s*i*2.28,.27,1.87,d+.17,'#c7bfb4',0,0,yaw)
 }
 k.box(-168.34,7.64,-100.46,3.52,2.65,3.37,'#d1c9bd',.024,0,yaw);
 k.box(-168.34,9.02,-100.46,3.75,.22,3.53,'#8f8984',.016,0,yaw);
 // 綜院河側樹列外是狹長灰色鋪地，從格線估算分區，外側步道接回球場。
 const grid=k.paint(512,128,g=>{
  g.fillStyle='#929999';g.fillRect(0,0,512,128);
  g.strokeStyle='#cfd3c9';g.lineWidth=1.9;
  for(let i=0;i<16;i++){
   g.strokeRect(i*32,3,32,39);g.strokeRect(i*32,86,32,39)
  }
 });
 k.flat(-180.1,.005,3.9,68.24,13.6,grid,-1.19);
 strip([[-205,-71],[-199.7,-25],[-173.5,40],[-171,45]],3.1,.007,walk);
 strip([[-182,-41],[-190,-40],[-201,-35]],3.1,.007,walk);
 strip([[-172,36],[-166,38],[-150,41]],3.1,.007,walk);
 const path=W.filter(([x,z])=>x<-85&&z>-103);
 strip(path,2.72,.006,walk,12.75);
 strip(path,.085,.0145,'#ede9d3',14);
 const mat=k.paint(128,256,g=>{
  g.fillStyle='#697374';g.fillRect(0,0,128,256);
  g.fillStyle='#536166';g.fillRect(9,0,4,178);
  for(const y of [0,85])g.fillRect(0,y+9,128,5);
  g.fillStyle='#c5c6b7';g.fillRect(0,0,9,178);
  for(const y of [0,85,169])g.fillRect(0,y,128,9);
  g.fillStyle='#ded8c8';g.fillRect(0,177,128,23);
  g.fillStyle='#819f55';g.fillRect(0,200,128,56)
 });
 mat.map.wrapS=T.RepeatWrapping;
 const distances=[0],banks=[4.62,6.15,6.62,11.05].map(d=>shift(W,d));
 W.slice(1).forEach(([x,z],i)=>distances.push(distances[i]+Math.hypot(x-W[i][0],z-W[i][1])));
 function section(s,height){
  const j=distances.findIndex(d=>d>=s),t=(s-distances[j-1])/(distances[j]-distances[j-1]);
  return banks.map((line,i)=>{
   const [x,z]=line[j-1],[u,v]=line[j];
   return [x+(u-x)*t,.02+(i===1||i===2?height:0),z+(v-z)*t,s/2.33,[0,.22,.31,1][i]]
  })
 }
 // 腳下高度沿用坡面三角形，按 z 分區，避免移動時掃描整段堤岸。
 const pos=[],uv=[],rows=new Map();
 function triangle(a,b,c){
  for(const [x,y,z,u,v] of [a,b,c]){pos.push(x,y,z);uv.push(u,v)}
  const dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2],det=dx*ez-dz*ex;
  const sample=(x,z)=>{
   x-=a[0];z-=a[2];
   const u=(x*ez-z*ex)/det,v=(z*dx-x*dz)/det;
   return u>=-1e-6&&v>=-1e-6&&u+v<=1.000001?a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]):0
  };
  for(let i=Math.floor(Math.min(a[2],b[2],c[2])/8);i<=Math.floor(Math.max(a[2],b[2],c[2])/8);i++){
   if(!rows.has(i))rows.set(i,[]);
   rows.get(i).push(sample)
  }
 }
 // 距外環道起點的里程。橫向步道、球場出入口與候車棚處留平地，兩端漸降。
 for(const [start,end] of [[35,61],[71,189],[199,213],[248,270],[284,302],[327,337]]){
  let prev=section(start,0);
  for(const s of [start+2.8,...distances.filter(d=>d>start+2.8&&d<end-2.8),end-2.8,end]){
   const next=section(s,s===end?0:.97);
   for(let i=1;i<next.length;i++){
    triangle(prev[i],next[i],prev[i-1]);triangle(prev[i-1],next[i],next[i-1])
   }
   prev=next
  }
 }
 const mesh=k.flat(0,0,0,1,1,mat),g=mesh.geometry=new T.BufferGeometry();
 mesh.rotation.set(0,0,0);
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();g.computeBoundingBox();
 const center=g.boundingBox.getCenter(new T.Vector3());
 g.translate(-center.x,0,-center.z);mesh.position.set(center.x,0,center.z);
 k.floor((x,z)=>{
  if(x>-85||x< -200)return 0;
  const row=rows.get(Math.floor(z/8));
  if(row)for(const sample of row){const y=sample(x,z);if(y)return y}
  return 0
 });
 // 淺藍弧棚沿道路轉向，支柱靠後，中央讓出通往兩座球場之間的走道。
 const angle=-1.38,c=Math.cos(angle),s=Math.sin(angle);
 const point=(u,v)=>[-141+c*u+s*v,80-s*u+c*v];
 strip([point(-7,0),point(7,0)],4.6,.012,walk);
 strip([point(0,-2),point(0,6),[-161.5,76.8]],2.7,.008,walk);
 function beam(u,y,v,w,h,d,color,tilt=0){
  const [x,z]=point(u,v);
  k.box(x,y,z,w,h,d,color,0,0,angle).rotation.set(tilt,angle,0,'YXZ')
 }
 for(const u of [-5.6,-2.7,2.7,5.6]){
  beam(u,1.39,1.26,.18,2.78,.18,'#586870');
  k.wall(...point(u,1.26),.18,.18,angle);
  beam(u,2.73,0,.14,.14,3.54,'#e7e8dd')
 }
 for(const v of [-1.5,-.75,0,.75,1.5]){
  const y=3.1-.11*v*v;
  beam(0,y,v,12.95,.12,.81,'#76bfde',.22*v);
  for(let i=-5;i<=5;i++)beam(i*1.26,y+.071,v,.055,.04,.81,'#478499',.22*v)
 }
 for(const v of [-1.81,1.81])beam(0,2.74,v,13,.17,.11,'#e7e8dd')
}
