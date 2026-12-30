import {BufferGeometry,Float32BufferAttribute,RepeatWrapping} from 'three';

// 正門空拍中，志希、果夫是綠瓦，校友中心為灰瓦。瓦壟隨各坡轉向屋簷。
const tiles=new Map();
function tile(k,color){
 if(tiles.has(color))return tiles.get(color);
 const m=k.paint(128,128,(g,w,h)=>{
  g.fillStyle=color;g.fillRect(0,0,w,h);
  for(let i=0;i<4;i++){
   g.fillStyle='#30475763';g.fillRect(0,32*i,w,3);
   g.fillStyle='#dfedc445';g.fillRect(0,32*i+3,w,2)
  }
  for(let i=0;i<6;i++){
   const x=i*w/6;
   g.fillStyle='#3047576c';g.fillRect(x,0,5,h);
   g.fillStyle='#e1f3cf31';g.fillRect(x+5,0,4,h)
  }
 });
 m.map.wrapS=m.map.wrapT=RepeatWrapping;
 tiles.set(color,m);
 return m
}

export function hipTiles(k,F,base,color){
 const positions=[],uv=[],{box:B}=F;
 // 每坡從簷線的兩端起算，共邊沿用相同頂點，三角坡和四邊坡都向上。
 function slope(a,b,c,d){
  const across=Math.abs(a[0]-b[0])>Math.abs(a[2]-b[2]);
  for(const tri of d?[[a,b,c],[a,c,d]]:[[a,b,c]]){
   const [p,q,r]=tri;
   if((q[2]-p[2])*(r[0]-p[0])<(q[0]-p[0])*(r[2]-p[2]))tri.reverse();
   for(const [x,y,z] of tri){
    positions.push(x,y,z);
    uv.push((across?x:z)/1.38,Math.hypot(across?z-a[2]:x-a[0],y-a[1])/1.27)
   }
  }
 }
 function ridge([x,y,z],[u,h,v],col){
  const run=Math.hypot(u-x,v-z);
  const m=B((x+u)/2,base+(h+y)/2+.053,(z+v)/2,Math.hypot(run,h-y)+.1,.166,.204,col,.011);
  m.rotation.set(0,F.a+Math.atan2(z-v,u-x),Math.atan2(h-y,run),'YXZ')
 }
 function finish(){
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  B(0,base,0,1,1,1,tile(k,color),.018).geometry=geo
 }
 return {slope,ridge,finish}
}
