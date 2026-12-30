// 綜院前庭的二樓露台。與院名牆共用區域座標，d 由羅馬廣場往帷幕加深。
import * as T from 'three';
import {toon} from '../src/render/kit.js';
import {Batch} from '../src/world/batch.js';
import {tile,paving} from '../src/world/buildings/zonghe/finish.js';

const rose='#e2c0b8',cap='#f2e3d6',alum='#adbcba',iron='#526b74';
const glazing=toon('#ffffff',{vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.82,depthWrite:false});
function pyramid(b,glass,x,d,r,base,peak){
 const apex=new T.Vector3(x,peak,-d);
 const corners=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>new T.Vector3(x+u*r,base,-d+v*r));
 for(let i=0;i<4;i++){
  const a=corners[i],c=corners[(i+1)%4],A=a.toArray(),C=c.toArray(),tip=apex.toArray();
  const tint=['#6598a9','#45798b','#547f8f','#89b6c5'][i];
  const normal=c.clone().sub(a).cross(apex.clone().sub(a)).normalize();
  glass.tri(A,C,tip,normal.toArray(),new T.Color(tint).toArray());
  b.beam(A,C,.102,.126,iron,0);
  b.beam(A,tip,.066,.082,alum,0);
  b.beam(a.clone().lerp(c,.5).toArray(),tip,.042,.047,iron,0);
  for(const t of [.34,.68])b.beam(a.clone().lerp(apex,t).toArray(),c.clone().lerp(apex,t).toArray(),.037,.047,alum,0)
 }
}
export function terrace(b){
 const B=(x,y,d,w,h,depth,col,rim=0)=>b.box([x,y,-d],[1,0],w,h,depth,col,rim);
 // 平台向後銜接原有穿堂天花，保留入口右側走道及三個採光井。
 B(116.84,4.354,71.37,18.37,.426,6.74,rose);
 paving(107.68,125.99,-74.728,-68.02,4.575);
 B(110.16,4.743,80.53,5.16,.509,11.59,rose);
 B(110.16,5.023,80.53,5.22,.072,11.59,cap);
 for(const s of [-1,1]){
  const x=117+s*6.05;
  B(x,4.93,69.65,.208,.836,3.384,rose);
  B(x,5.381,69.65,.243,.071,3.384,cap);
  tile(x-s*.113,4.93,-69.65,-s*Math.PI/2,3.384,.836);
 }
 // 梯頂後的兩座退縮花台，正面嵌深色圓燈。
 const leaf=new T.IcosahedronGeometry(1,0);
 for(const [x,w] of [[111.01,6.25],[122.84,5.84]]){
  B(x,5.083,72.17,w,1.14,1.65,rose,.011);
  B(x,5.676,72.17,w+.069,.087,1.72,cap);
  B(x,5.769,72.17,w-.19,.21,1.39,'#62864d');
  tile(x,5.083,-71.337,0,w,1.14);
  for(const s of [-1,1]){
   b.geo(leaf,new T.Matrix4().makeScale(.127,.127,.06).setPosition(x+s*w*.286,5.283,-71.317),'#4e4b49',0);
   tile(x+s*(w*.5+.006),5.083,-72.17,s*Math.PI/2,1.65,1.14)
  }
  const n=Math.ceil(w/.538);
  for(let i=0;i<n;i++){
   const mat=new T.Matrix4().makeScale(.442,.262+.057*(i%3),.731);
   mat.setPosition(x+(i+.5-n/2)*(w-.218)/n,5.84,-72.17+.043*Math.sin(i));
   b.geo(leaf,mat,['#688c48','#7da65b','#60824a','#88a94e'][i%4],0)
  }
 }
 leaf.dispose();
 const glass=new Batch();
 // 採光罩分立在走道兩邊。中央留出直望玻璃門與薄簷的空隙。
 B(109.978,5.332,77.45,4.966,.55,4.966,rose,.014);
 B(109.978,5.628,77.45,5.036,.083,5.036,cap);
 for(const s of [-1,1]){
  B(121.49+s*2.445,5.099,77.45,.152,1.112,4.972,rose);
  B(121.49,5.099,77.45+s*2.445,4.972,1.112,.152,rose)
 }
 pyramid(b,glass,109.978,77.45,2.459,5.661,7.872);
 pyramid(b,glass,121.49,77.45,2.459,5.661,7.872);
 glass.build('綜院前庭雙採光罩',{shadow:false,mat:glazing});
 // 最後一段短梯與上平台，玻璃門比院牌後退約十八個區域單位。
 const mid=116.26;
 for(let i=0;i<5;i++){
  const y=4.564+(i+1)*.165,d=73.073+i*.327;
  B(mid,(4.48+y)/2,d,5.47,y-4.48,.327,'#c2bcb4');
  B(mid,y-.017,d-.166,5.469,.041,.037,cap)
 }
 B(mid,4.95,78.75,5.47,.878,8.415,'#d7cebf');
 paving(mid-2.71,mid+2.71,-82.926,-74.575,5.395);
 B(mid,6.265,84.88,6.813,3.45,3.95,'#4a5d65',.019);
 B(mid,6.832,82.87,6.52,2.877,.113,'#233949');
 for(let i=-2.5;i<=2.5;i++){
  const x=mid+i*1.062;
  B(x,6.53,82.801,1.01,2.136,.047,Math.abs(i)===.5?'#37474f':'#577585');
  B(x,7.337,82.77,.978,.347,.027,'#7798a0');
  B(x-.529,6.519,82.737,.053,2.257,.066,alum);
  if(Math.abs(i)===.5)B(mid+i*.34,6.403,82.68,.054,.625,.092,'#dec397')
 }
 B(mid,7.701,82.74,6.567,.123,.143,alum);
 B(mid,7.973,82.75,6.359,.358,.072,'#883f39');
 for(const s of [-1,1])B(mid+s*3.32,6.836,82.771,.181,2.935,.303,alum);
 B(mid,8.259,83.589,8.036,.253,6.438,'#afa492',.025);
 B(mid,8.26,80.34,8.077,.283,.13,'#d8ccbd',.008);
 for(let i=-2;i<=2;i++)B(mid+i*1.501,8.106,81.656,.362,.037,.206,'#fff1cf')
}
