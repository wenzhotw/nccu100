// 參考空照 6、7、13。校園地坪不抬高，挖出河槽，斷面由山側擋牆接到溪水再回堤頂。
// 高差以內政部 2026 年 20 公尺 DTM 約束，窄小的牆、欄杆、灘地寬度依空拍估算。
import * as T from 'three';
import {bankSurface} from './bank-surface.js';

function soften(p){
 const q=[p[0]];
 for(let i=1;i<p.length;i++){
  const [x,z]=p[i-1],[a,b]=p[i];
  for(const t of [.25,.75])q.push([x+(a-x)*t,z+(b-z)*t])
 }
 return q.concat([p.at(-1)])
}
export const riverCurve=p=>soften(soften(p));

// 從兩層草地分別挖空同一條水道，避免水下看到原始平面或橋墩浮在水面上。
function grass(k,edge){
 const points=p=>p.map(([x,z])=>new T.Vector2(x,-z));
 function lawn(boundary,y,color,hole){
  const shape=new T.Shape(points(boundary));
  if(hole)shape.holes.push(new T.Path(points(hole)));
  const m=k.flat(0,y,0,1,1,color);
  m.geometry=new T.ShapeGeometry(shape)
 }
 const rim=edge.map(([x,,z])=>[x,z]);
 lawn([[-625,-625],[625,-625],[625,625],[-625,625]],-.08,'#8bbd61',rim);
 // 舊淺草色的南界在 z=160，與溪槽交於兩處，西側留下河濱。
 function clip(p,i,max){
  const q=[];
  for(let j=0;j<p.length;j++){
   const a=p[(j+p.length-1)%p.length],b=p[j];
   if((a[i]<=max)!==(b[i]<=max)){
    const t=(max-a[i])/(b[i]-a[i]);
    q.push(a.map((u,l)=>u+t*(b[l]-u)))
   }
   if(b[i]<=max)q.push(b)
  }
  return q
 }
 lawn([[-350,-260],[350,-260],[350,160],[-350,160]],0,'#99cd66',clip(clip(rim,0,350),1,160))
}

export const creekEdge=[];
export function channels(k,S,shift,waterways){
 const west=riverCurve([[-262,-245],[-235,-128],[-219,-49],[-212,54],[-218,125],
  [-228,193],[-224,255],[-198,286],[-144,294],[-97,261],[-66,218],[-46,200]]);
 // 近岸起點在渡賢橋北端。讓兩河交界繞開棒球場外圈。
 const axis=[...west,[-34,196],...shift(S,17),[396,-10]];
 waterways.push(axis);
 const sides=[shift(axis,-1),shift(axis,1)];
 const water=k.paint(128,256,g=>{
  for(const [y,c] of [[0,'#a0bd6d'],[10,'#b5b6a9'],[16,'#747f83'],[45,'#899498'],[56,'#6a9463'],[63,'#c7bc94'],[70,'#74c3b8'],[79,'#3da6ae'],[96,'#359ca9'],[160,'#3da6ae'],[177,'#74c3b8'],[186,'#c7bc94'],[193,'#6a9463'],[200,'#788887'],[235,'#a9afa5'],[241,'#73845c']]){
   g.fillStyle=c;g.fillRect(0,y,128,256-y)
  }
  for(const y of [16,33,48,202,217,232]){
   g.fillStyle='#606d70';g.fillRect(0,y,128,1);g.fillRect(y%2?0:64,y,1,15)
  }
  g.fillStyle='#7fcac4';
  for(let i=0;i<8;i++)g.fillRect(i*47%110,87+i*11,9+i,1);
 });
 const path=k.paint(128,128,g=>{
  g.fillStyle='#7ba752';g.fillRect(0,0,128,128);
  g.fillStyle='#adb3a8';g.fillRect(0,0,128,56);
  g.fillStyle='#d6d4c3';g.fillRect(0,0,128,12);
  g.fillStyle='#e0dec8';g.fillRect(0,48,128,5);
  g.fillStyle='#808882';g.fillRect(0,4,2,48)
 });
 water.map.wrapS=path.map.wrapS=T.RepeatWrapping;
 const river=bankSurface(k,water),top=bankSurface(k,path,true);
 const inside=[],outside=[],south=shift(S,27);
 let last,crest,length=0;
 for(const [i,[x,z]] of axis.entries()){
  if(i)length+=Math.hypot(x-axis[i-1][0],z-axis[i-1][1]);
  const [dx,dz]=sides[1][i].map((v,j)=>v-axis[i][j]);
  const w=Math.min(1,Math.max(0,(west.length-i-3)/6));
  const depth=2.82+2.32*w,half=7.42+6.16*w;
  const raised=Math.max(0,Math.min(1,(i-west.length-1)/3,(axis.length-i-2)/3));
  const h=(1.8+.42*Math.cos(x*.035))*raised;
  const v=(d,y,t)=>[x+dx*d,y,z+dz*d,length/5.1,t];
  // 留一條靠河的平臺，外側陡壁與低灘分開。水面比校地低。
  const a=i>=west.length+1&&i<axis.length-1?south[i-west.length-1]:null;
  const far=a?[a[0],1.24,a[1],length/5.1,0]:v(half+3,.025,0);
  const p=[v(-half,h+.024,1),v(-half+.15,h+.024,.955),v(-half+.84,-depth+.56,.78),
   v(-half+1.59,-depth+.34,.75),v(-half+2.09,-depth,.726),v(half-2.09,-depth,.274),
   v(half-1.43,-depth+.38,.24),v(half-.74,-depth+.46,.22),v(half+.4,far[1],.053),far];
  if(last)river.join(last,p);
  last=p;inside.push(p[0]);outside.push(far);
  if(i>=west.length+1&&i<axis.length-1){
   const q=[v(-12.49,.022,1),v(-9.94,h+.024,.44),v(-half,h+.024,0)];
   creekEdge.push([p[0][0],p[0][2]]);
   if(crest)top.join(crest,q);
   crest=q
  }
  if(i){
   // 堤緣的矮牆只約束走在岸邊的人，兩座橋上都能沿原路通行。
   const [a,b,c]=inside[i-1],[u,y,r]=p[0],d=Math.hypot(u-a,r-c),yaw=-Math.atan2(r-c,u-a);
   const X=(a+u)/2,Z=(c+r)/2;
   // 渡賢橋北端已由橋台封住，該段坡面很低，不能再橫跨一條岸牆。
   if(i<axis.length-1 && Z> -135 && X> -206 && !(Z>163 && X> -36 && X< -17)){
    const m=k.box(X,(y+b)/2+.23,Z,Math.hypot(d,b-y)+.04,.54,.19,'#b9bab0');
    m.rotation.set(0,yaw,Math.atan2(y-b,d),'YXZ');
    k.wall(X,Z,d+.03,.2,yaw,{top:3.2})
   }
  }
 }
 river.finish();top.finish();
 grass(k,inside.concat([...outside].reverse()));
 return outside.slice(west.length)
}
