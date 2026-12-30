// 西區各棟共用的顏色與立面座標。只放共用的東西，單棟的數值寫在 buildings/<id>/。
export const ivory='#f4f3e9',stone='#d9d6c9',rim='#9a9f9a',slate='#405868',gold='#ceac70';
export const serif='"Noto Serif TC","Songti TC",serif';
export const signs=[-1,1];
// 取某一段外牆當局部座標：B 方塊、P 平面、W 碰撞、A 地面貼片，參數都是（左右、高、前後）。
export function face(k,b,id,j,last=j+1){
 const t=b.parts[id],p=t.p.map(k.xy);
 if(p.reduce((sum,[x,z],i)=>sum+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)>0)p.reverse();
 const [x,z]=p[j],[u,v]=p[last%p.length],width=Math.hypot(x-u,z-v);
 const a=Math.atan2(z-v,u-x),c=Math.cos(a),s=Math.sin(a),cx=(x+u)/2,cz=(z+v)/2;
 const X=(l,f)=>cx+c*l+s*f,Z=(l,f)=>cz-s*l+c*f;
 const local=(x,z)=>[c*(x-cx)-s*(z-cz),s*(x-cx)+c*(z-cz)];
 const B=(l,y,f,w,h,d,col,o=0,r=0)=>k.box(X(l,f),y,Z(l,f),w,h,d,col,o,r,a);
 const P=(l,y,f,w,h,col)=>k.plane(X(l,f),y,Z(l,f),w,h,col,a);
 const W=(l,f,w,d)=>k.wall(X(l,f),Z(l,f),w,d,a);
 const A=(l,y,f,w,d,col)=>k.flat(X(l,f),y,Z(l,f),w,d,col,a);
 function label(l,y,f,w,h,name,col=ivory,font=serif){
  P(l,y,f,w,h,k.text(name,null,col,h>w?128:512,h>w?512:128,font))
 }
 function steps(l,w,tread,count,step,landing=0){
  const d=tread*count+landing;
  if(landing)B(l,count*step/2,landing/2,w,step*count,landing,stone,.012);
  for(let i=0;i<count;i++){
   const y=(count-i)*step;
   B(l,y/2,landing+(i+.5)*tread,w,y,tread,i%2?'#bdb9ae':'#cbc7bc',.009);
   B(l,y-.025,landing+(i+1)*tread,w-.09,.05,.035,ivory)
  }
  k.floor((x,z)=>{
   if(Math.abs(x-cx)>d+w||Math.abs(z-cz)>d+w)return 0;
   const [u,f]=local(x,z);
   return f<0||f>d||Math.abs(u-l)>w/2?0:step*(count-Math.max(0,Math.floor((f-landing)/tread)))
  })
 }
 return {a,cx,cz,X,Z,local,B,P,W,A,label,steps,w:width,h:t.h*.8}
}

// 依名稱取立面。名稱定義在各棟的 faces.js。
export const namedFace=(k,b,f)=>face(k,b,f.part,f.from,f.to);
export const ownsEdge=(f,part,edge)=>part===f.part&&edge>=f.from&&edge<f.to;
