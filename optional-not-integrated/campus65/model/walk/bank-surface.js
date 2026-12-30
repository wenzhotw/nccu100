import * as T from 'three';

// 從同一組斷面繪製岸坡和查詢腳下高度。依 z 分區，行走時僅檢查同一帶的三角形。
export function bankSurface(k,material,walkable=false){
 const pos=[],uv=[],rows=new Map();
 function triangle(a,b,c){
  for(const [x,y,z,u,v] of [a,b,c]){pos.push(x,y,z);uv.push(u,v)}
  if(!walkable)return;
  const dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2],det=dx*ez-dz*ex;
  if(Math.abs(det)<1e-8)return;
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
 function join(prev,next){
  for(let i=1;i<next.length;i++){
   triangle(prev[i],next[i],prev[i-1]);triangle(prev[i-1],next[i],next[i-1])
  }
 }
 function finish(){
  const mesh=k.flat(0,0,0,1,1,material),g=mesh.geometry=new T.BufferGeometry();
  mesh.rotation.set(0,0,0);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();g.computeBoundingBox();
  const center=g.boundingBox.getCenter(new T.Vector3());
  g.translate(-center.x,0,-center.z);mesh.position.set(center.x,0,center.z);
  if(walkable)k.floor((x,z)=>{
   const row=rows.get(Math.floor(z/8));
   if(row)for(const sample of row){const y=sample(x,z);if(y)return y}
   return 0
  });
 }
 return {join,finish}
}
