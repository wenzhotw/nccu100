import * as T from 'three';
import D from './data.json';
const M=D.mpp;
export const pt=([x,z],y=0)=>new T.Vector3((x-768)*M,y,(z-512)*M);
export const colours={mass:'#fafaf6',roof:'#e6ece8',bridge:'#d9ddd7',paving:'#d9d8c9',track:'#628eb6',court:'#74aaa2',field:'#92be86',water:'#56a8c1'};
export function solid(t){
 const points=a=>a.map(([u,v])=>new T.Vector2((u-768)*M,(512-v)*M));
 let shape=new T.Shape(points(t.p));for(let h of t.holes||[])shape.holes.push(new T.Path(points(h)));
 const geo=new T.ExtrudeGeometry(shape,{depth:t.h-t.base,bevelEnabled:false,steps:1});
 geo.rotateX(-Math.PI/2);geo.computeBoundingBox();const center=geo.boundingBox.getCenter(new T.Vector3());
 geo.translate(-center.x,-center.y,-center.z);center.y+=t.base;
 return [geo,center]
}
export function campus(mat,detail){
 const group=new T.Group();group.name='政大山下校區';
 for(let b of D.buildings){
  const item=new T.Group();item.name=b.code+' '+b.name;
  item.userData={decision:b.decision,source:b.source,mainHeight:b.mainH,span:b.dims,quality:b.quality};group.add(item);
  b.parts.forEach((t,i)=>{
   const [geo,center]=solid(t),mesh=new T.Mesh(geo,mat(b.code==='B33'&&t.kind==='court'?'#c88263':(colours[t.kind]||colours.mass),t,b));
   mesh.name=b.code+'_'+t.kind+'_'+i;mesh.position.copy(center);item.add(mesh);
   if(detail)detail(mesh,t,b);
  })
 }
 return group;
}
export function stripes(scene){
 const white=new T.LineBasicMaterial({color:'#f9faf5',opacity:.76,transparent:true});
 function line(p,h){const l=new T.Line(new T.BufferGeometry().setFromPoints(p.map(v=>pt(v,h))),white);scene.add(l)}
 const t=D.buildings[28].parts[0],d=t.holes[0],a=t.p;
 let c=d.reduce((s,[x,y])=>[s[0]+x/d.length,s[1]+y/d.length],[0,0]);
 let j=d.map(([x,y],i)=>[i,Math.hypot(x-a[0][0],y-a[0][1])]).sort((x,y)=>x[1]-y[1])[0][0];
 const dist=k=>Math.hypot(d[(j+k+d.length)%d.length][0]-a[1][0],d[(j+k+d.length)%d.length][1]-a[1][1]);
 const step=dist(1)<dist(-1)?1:-1;
 for(let lane=0;lane<=8;lane++){
  const strip=a.map((v,i)=>v.map((n,k)=>n+(d[(j+step*i+d.length)%d.length][k]-n)*lane/8));
  line([...strip,strip[0]],.24)
 }
 for(let b of D.buildings)for(let part of b.parts){
  if(part.kind!=='court'||part.p.length!==4)continue;
  const p=[...part.p],len=(x,y)=>Math.hypot(x[0]-y[0],x[1]-y[1]);
  if(len(p[0],p[1])<len(p[1],p[2]))p.push(p.shift());
  function xy(u,v){return [0,1].map(k=>(p[0][k]*(1-u)+p[1][k]*u)*(1-v)+(p[3][k]*(1-u)+p[2][k]*u)*v)}
  let n=b.code==='B32'&&len(p[0],p[1])>95?2:1;
  for(let k=0;k<n;k++){
   const draw=a=>line(a.map(([u,v])=>xy((u+k)/n,v)),part.h+.04);
   draw([[.08,.12],[.92,.12],[.92,.88],[.08,.88],[.08,.12]]);draw([[.5,.06],[.5,.94]]);
   if(b.code==='B06'){draw([[.25,.2],[.75,.2],[.75,.8],[.25,.8],[.25,.2]]);draw([[.25,.5],[.75,.5]])}
   else draw(Array.from({length:33},(_,i)=>[.5+.07*Math.cos(i*Math.PI/16),.5+.12*Math.sin(i*Math.PI/16)]))
  }
 }
}

// 獨立的近期前庭示意組，不參與建築足跡及面積統計。
export function forecourt(mat){
 const group=new T.Group();group.name='行政樓前庭_照片推估';group.userData={basis:'使用者三張現況照片。階高、踏面、樹位、座板與平台尺寸待測。'};
 group.position.copy(pt([597.52,434.68]));group.rotation.y=-.203;
 const cube=new T.BoxGeometry(),slab=(x,y,z,w,h,d,col='#d1d4cf')=>{
  const m=new T.Mesh(cube,mat(col));m.position.set(x,y+h/2,z);m.scale.set(w,h,d);m.receiveShadow=m.castShadow=true;group.add(m);
 };
 slab(0,0,-5.3,39,1.22,10.6);
 for(let i=0;i<9;i++)slab(0,1.22+i*.15,-4.7+i*.415,23,.15,4.7-i*.415,i%2?'#dddcd2':'#cfd1cf');
 for(let r=0;r<3;r++){
  let z=-17.6+2.35*r;
  slab(2.6,0,z+1.18,29,(r+1)*.39,2.36,r===1?'#d5d7d3':'#e0e1df');
  for(let t=0;t<10;t++){
   let x=-10.5+2.88*t;
   if(t===6&&r===0||t===7&&r===2)continue;
   slab(x,(r+1)*.39,z+.26,1.25,.075,.44,'#74604c')
  }
 }
 for(let j=0;j<8;j++)slab(-14.9,0,-17.21+j*.9,5.8,.15*(j+1),.91,j%2?'#e8e5de':'#d7d8d3');
 for(let [x,z,Y,rad] of [[6.8,-16.2,.39,3.15],[9.8,-11.78,1.17,4.2]]){
  let stem=new T.Mesh(new T.CylinderGeometry(.17,.27,4.8,8),mat('#998b74'));stem.position.set(x,Y+2.4,z);group.add(stem);
  let crown=new T.Mesh(new T.DodecahedronGeometry(rad,1),mat('#87ad87'));crown.position.set(x,Y+6.1,z);crown.scale.y=.79;crown.castShadow=true;group.add(crown)
 }
 return group
}

import EX from './outer.json';
export function streets(mat,detail){
  let city=new T.Group(),past=new T.Group(),fronts=new T.Group();
  city.name='指南路與萬壽路街廓_2025';past.name='莊敬外舍_2022拆除前';fronts.name='門牌推估立面_示意';
  for(let b of [...EX.buildings,...EX.dorm]){
   let hist=b.year===2022,group=new T.Group();(hist?past:city).add(group);group.name=b.code+' '+b.name;
   group.userData={year:b.year,source:b.source,span:b.dims,baseHeight:b.mainH,addresses:b.pins.map(p=>p.name+p.num+'號')};
   for(let [j,t] of b.parts.entries()){
    let [geo,center]=solid(t);let m=new T.Mesh(geo,mat(hist?'#f6cf93':b.pins.length?'#fffaf1':'#e1e8e9'));
    m.position.copy(center);m.receiveShadow=m.castShadow=true;m.name=b.code+'_'+j;m.userData={sourceId:t.ref,roof:t.h};
    group.add(m);if(detail)detail(m,t,b)
   }
  }
  const cube=new T.BoxGeometry();
  for(let f of EX.facades){
   const a=pt(f.left),b=pt(f.right),len=b.distanceTo(a),h=f.h,root=new T.Group();
   root.name=f.road+f.no+'號_面寬推估';root.position.copy(a).lerp(b,.5);root.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);fronts.add(root);
   function box(x,y,w,v,d,col){let o=new T.Mesh(cube,mat(col));o.position.set(x,y,0);o.scale.set(w,v,d);root.add(o)}
   box(0,h*.4,len-.22,h*.8,.2,'#8da2a3');box(0,h*.87,len-.05,h*.17,.55,'#d3d6cb');
   box(0,h*.985,len-.02,h*.07,.7,'#f4f1e5');box(len*.18,h*.37,.09,h*.74,.29,'#dce4e2')
  }
  return {city,past,fronts}
}
