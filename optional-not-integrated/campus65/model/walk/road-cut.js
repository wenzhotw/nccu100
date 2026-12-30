import {BufferGeometry,Float32BufferAttribute,Vector3} from 'three';

// 先做平面差集再烘焙。近看不到一公分的高度差，在鳥瞰最遠端會落到相同的深度值。
// 各面沿用原有磚縫座標。只在建模時執行，標線、碰撞和橋梁的立體構件不參與。
function edge(a,b,p){return (b.z-a.z)*(p.x-a.x)-(b.x-a.x)*(p.z-a.z)}
const area=p=>p.slice(2).reduce((sum,v,i)=>sum+edge(p[0],p[i+1],v),0);
function subtract(face,mask){
 // 朝上三角形投影至 XZ 後為順時針。保留每次裁掉的外側，內側繼續裁下一條邊。
 let inside=face;
 const pieces=[];
 for(let i=0;i<3;i++){
  const a=mask[i],b=mask[(i+1)%3],inner=[],outer=[];
  let p=inside.at(-1),d=edge(a,b,p);
  for(const q of inside){
   const e=edge(a,b,q);
   if(d*e<0){
    const t=d/(d-e);
    const v={x:p.x+t*(q.x-p.x),z:p.z+t*(q.z-p.z),u:p.u+t*(q.u-p.u),v:p.v+t*(q.v-p.v)};
    inner.push(v);outer.push(v)
   }
   if(e>=0)inner.push(q);
   if(e<=0)outer.push(q);
   p=q;d=e
  }
  // 沒有交集時退回完整原面，避免把遠方延長線變成多餘三角形。
  if(inner.length<3||area(inner)<1e-9)return [face];
  if(outer.length>=3&&area(outer)>1e-9)pieces.push(outer);
  inside=inner
 }
 return pieces
}
function faces(m){
 m.updateMatrix();
 const {position:p,uv}=m.geometry.attributes,index=m.geometry.index;
 const vertices=[],result=[],v=new Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(m.matrix);
  vertices.push({x:v.x,z:v.z,u:uv?.getX(i)??0,v:uv?.getY(i)??0})
 }
 for(let i=0;i<(index?.count??p.count);i+=3){
  const tri=[0,1,2].map(j=>vertices[index?index.getX(i+j):i+j]);
  if(area(tri)<=1e-9)continue;
  const [a,b,c]=tri;
  result.push({tri,minX:Math.min(a.x,b.x,c.x),maxX:Math.max(a.x,b.x,c.x),
   minZ:Math.min(a.z,b.z,c.z),maxZ:Math.max(a.z,b.z,c.z)})
 }
 return result
}
export function cutRoads(items){
 const covered=[],visible=[];
 // 較高的穿越區先留，柏油再從底下的人行鋪面挖掉。既有羅馬廣場磚面在交界讓出車道。
 items.sort((a,b)=>b.m.position.y-a.m.position.y);
 for(const item of items){
  const {m}=item,triangles=faces(m),positions=[],uv=[];
  for(const f of triangles){
   let pieces=[f.tri];
   for(const mask of covered){
    if(f.maxX<=mask.minX||f.minX>=mask.maxX||f.maxZ<=mask.minZ||f.minZ>=mask.maxZ)continue;
    pieces=pieces.flatMap(piece=>subtract(piece,mask.tri));
    if(!pieces.length)break
   }
   for(const p of pieces)for(let i=2;i<p.length;i++){
    if(edge(p[0],p[i-1],p[i])<=1e-9)continue;
    for(const v of [p[0],p[i-1],p[i]]){
     positions.push(v.x-m.position.x,0,v.z-m.position.z);
     if(m.material.map)uv.push(v.u,v.v)
    }
   }
   covered.push(f)
  }
  if(!positions.length)continue;
  const g=m.geometry=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(positions,3));
  if(uv.length)g.setAttribute('uv',new Float32BufferAttribute(uv,2));
  g.computeVertexNormals();m.rotation.set(0,0,0);m.scale.setScalar(1);
  visible.push(item)
 }
 return visible
}
