import {eastStreet} from './east-street.js';
import {foothills} from './foothills.js';
import {channels,riverCurve} from './waterways.js';
import {gateStreet} from './gate-street.js';
import {daonan} from './daonan.js';
import {dazhiLot} from './dazhi-lot.js';
import {levee} from './levee.js';
import {bridges} from './bridges.js';
import * as T from 'three';
import {asphalt as road} from './road-materials.js';
import {roadPlan} from './road-surfaces.js';
const cream='#fff1d4',red='#c05947',teal='#246b6d',iron='#3b5362',stone='#d4d2c1',light='#f8f3dd',pi=Math.PI;
const mix=(a,b,u)=>a.map((x,j)=>x+(b[j]-x)*u);
const norm=([x,z])=>{const l=Math.hypot(x,z)||1;return [x/l,z/l]};
const delta=(a,b)=>[b[0]-a[0],b[1]-a[1]];
const dist=(a,b)=>Math.hypot(...delta(a,b));
function shift(p,offset,scale){
 return p.map(([x,z],i)=>{
  const [u,v]=norm(delta(p[Math.max(i-1,0)],p[Math.min(i+1,p.length-1)]));
  const d=scale?offset*scale(x):offset;
  return [x-d*v,z+d*u]
 })
}
function roundPath(p,r=.27){
 let q=[p[0]];
 for(let i=1;i<p.length-1;i++){
  const a=p[i-1],b=p[i],c=p[i+1],d=Math.min(9,dist(a,b)*r,dist(b,c)*r);
  const m=mix(b,a,d/dist(a,b)),n=mix(b,c,d/dist(b,c));
  for(let t=0;t<1.001;t+=.25)q.push(mix(mix(m,b,t),mix(b,n,t),t));
 }
 return q.concat([p.at(-1)])
}
export const waterways=[],roads=[],drives=[];
export function landscape(k,D,hit,{walk}){
 const {box:B,flat:F,plane:P,ball,cyl,tree,wall,near,text}=k;
 // 舊版第一列行道樹的亂數起點，調整河道後維持校內樹高。
 let seed=1925051300;const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 const [W,S,E,J]=D.curves.map(([,name,p])=>roundPath(p.map(k.xy)));
 const strip=(p,w,y,color,offset=0,scale)=>{
   const a=shift(p,offset+w/2,scale),b=shift(p,offset-w/2,scale);
   if(scale&&color===road)roadPlan.push([[...a,...b.slice().reverse()],'#859095']);
   // 用相鄰採樣點共用邊界，彎道不會出現缺口。
   const coords=[],uv=[];
   for(let i=1;i<p.length;i++){
    for(const [x,z] of [a[i-1],a[i],b[i-1],b[i-1],a[i],b[i]]){coords.push(x,0,z);if(color.map)uv.push(x,-z)}
   }
   const m=F(0,y,0,1,1,color);m.rotation.set(0,0,0);m.scale.setScalar(1);
   const g=m.geometry=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));if(color.map)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.computeVertexNormals();g.computeBoundingBox();
   const v=g.boundingBox.getCenter(new T.Vector3());g.translate(-v.x,0,-v.z);m.position.x=v.x;m.position.z=v.z;m.castShadow=false
 };
 const along=(p,step,fn)=>{
  let s=step*.5,n=0;
  for(let j=1;j<p.length;j++){
   const a=p[j-1],b=p[j],l=dist(a,b),[u,v]=delta(a,b);
   if(!l)continue;
   for(;s<l;s+=step)fn(...mix(a,b,s/l),-Math.atan2(v,u),n++);
   s-=l
  }
 };
 const foot=(p,w=3.2,y=.007)=>{
  strip(p,w,y,walk);roads.push(p)
 };
 // 社資中心階梯前，柏油與雙黃線一起北移。保留原始曲線供兩側樹列、碰撞及路徑測試使用。
 const eastAxis=D.curves[2][2].map(k.xy);
 eastAxis[0]=[145.78+6.85/2,eastAxis[0][1]];
 eastAxis.splice(4,0,[298,-51.12],[311,-51.12]);
 const eastRoad=roundPath(eastAxis);
 // 保留原始曲線給樹列。中圖後方在橋墩前回正，泳池及井塘樓外沿牆退讓。
 const creek=D.curves[1][2].map(k.xy),access=D.curves[3][2].map(k.xy);
 const creekAxis=[...creek.slice(0,5),[103,46.5],[117,44.5],[137.7,44.7],[142.7,40.1],
  [151,40.8],[169.58,44.35],[186.5,54.6],[215,53.68],[229.7,53.68],[236,50.7],
  [250,34],[270,23.8],[284,16.6],[315,-1],[327,-6],creek.at(-1)];
 const alley=roundPath([...access.slice(0,2),[-105.6,-86.8],[-99.2,-89.8],[-96.81,-91.65],
  [-85.2,-102.52],[-82.52,-104.39],access[4],[-70.7,-104.5],access.at(-1)],.45);
 // 集英樓與玫苑斜巷最窄處兩牆僅隔 4.67 公尺。標線、路肩、地圖與柏油同步收窄。
 const taper=(center,radius,transition,amount)=>x=>1-amount*Math.min(1,Math.max(0,(radius-Math.abs(x-center))/transition));
 const drive=(p,w,y,marking='dashed',scale)=>{
   strip(p,w,y+.002,road,0,scale);
   for(const s of [-1,1]){
    strip(p,1.21,y,walk,s*(w/2+.605),scale);
    // 法學院和宿舍之間以平行車位為路肩，標線另在路口收尾。
    const edge=p===eastRoad?[[215,-45.69],...p.filter(([x])=>x>215)]:p===alley?p.filter(([x])=>x< -60).concat([[-59.15,-103.64]]):p;
    strip(edge,.103,y+.008,marking==='dashed'?light:red,s*(w/2-.24),scale);
    if(marking==='double')strip(edge,.11,y+.008,'#f7c557',s*.115)
   }
   if(marking==='dashed')along(p,5.1,(x,z,a)=>F(x,y+.008,z,2.4,.106,cream,a));
   drives.push([p,scale?w*Math.min(...p.map(([x])=>scale(x))):w])
 };
 // 只將外環路在小球場轉角外移，維持原堤頂和林帶的位置。
 const outerRoad=W.map(([x,z])=>[x,z+.42*Math.max(0,1-Math.abs(x+68)/13)]);
 drive(outerRoad,6.1,.009);
 drive(roundPath(creekAxis,.45),6.45,.010,'double',taper(141,18,12,.06));
 drive(eastRoad,5.5,.012,'double');
 drive(alley,4.6,.008,'none',taper(-84,16,14,.5));
 // 堤岸在橋下走緩弧，不跟著車道急轉，避免遠岸偏移後反折。
 const bank=riverCurve([...creekAxis.slice(0,6),[126,46.5],[149,41.7],...creekAxis.slice(10).map(([x,z])=>[x,z+.5])]);
 const south=channels(k,bank,shift,waterways);
 foothills(k,south,shift);
 for(const p of [W,S,E,J])for(let side of [-1,1]){
  along(shift(p,side*5.36),11,(x,z,a,i)=>{
   // 兩處新路口退到彎道外側。游泳館後方貼著車道，不在屋內種樹。
   if(p===S&&side===-1){
    if(x>181&&x<237)return;
    if(x>22&&x<34&&z>99){x=23;z=107}
    if(x>82&&x<88&&z>51&&z<57){x=81.7;z=54.22}
    if(x>90&&x<96&&z>42&&z<49){x=95.7;z=44.82}
   }
   if(x>341||x< -96&&x> -140&&z> -34&&z<33||x>187&&x<198&&z< -32||x>245&&x<256&&z< -28||hit(x,z,1.5)||Math.abs(x-146)<9||x< -20&&x>-32&&z>149||x>28&&x<64&&z>44&&z<94)return;
   if((p===W&&z< -94)||(p===S&&side===1)||(p===J&&x> -75)||(p===E&&x<215)){if(i%4)rand();return}
   if(p===W&&((side===1&&x<-85&&z>-103)||(side===-1&&z>84&&z<108))){
    if(i%4)rand();
    return
   }
   // 白模道路外推的點會落入後加的車列、集英樓轉角、球場或社資雨遮。
   // 這些區域已有獨立植栽，略過重複點時仍消耗原有樹高亂數。
   const lot=x>-116&&x< -111&&z>-89&&z< -66;
   const corner=x>-89&&x< -82&&z>-98&&z< -89;
   const practice=x> -53&&x< -35&&z>166&&z<175;
   const portico=x>302&&x<313&&z>-47&&z< -39;
   if(lot||corner||practice||portico){if(i%4)rand();return}
   if(x> -168&&x< -164&&z> -49&&z< -44)z=-51.85;
   if(i%4===0)lamp(x,z,a);
   else tree(x,z,.82+rand()*.45)
  })
 }
 // 大智、大仁、大勇之間兩條林蔭帶，讓出大智樓入口與橫向步道。
 for(const z of [-82,-69.5,-34.67]){
  for(const [i,x] of [-159.2,-151.7,-145.7,-136.2,-129.5,-120.2].entries()){
   if(!hit(x,z,1.24))tree(x,z,z>-40?1.25:1.51+.18*Math.sin(i*z))
  }
 }
 // 接上草場和橋頭；靠溪步道留白色短欄。
 for(const line of [
  [[-168,54],[-141,53],[-135.1,58]],
  [[-162,91],[-139,95],[-131,95]],
  [[-129,130],[-144,153.3]],
  [[70,35],[76.5,35],[80,42.5],[89,43],[94,51]],
  [[21,2],[27,2],[32.9,2]],
  [[-93.51,2.55],[-99.53,-4],[-103.94,.04],[-105.7,-1.54],[-109.8,-1.54],[-112.49,-1.19],[-112.49,10.85],[-113.29,16.38],[-110.21,20.12],[-98.8,18.07],[-94.12,18.07],[-93.55,28.9]],
  [[141,-23],[138.45,-23],[138.45,-27.8]],
  [[153,-14],[174,-11],[195,-16]],
  [[185,-12],[192,2.2],[202.08,11.28],[206,13.6]],
  [[187,-46],[187,-81.8],[180,-82]],
  [[213,-46],[213,-54.6],[206.2,-56.8],[206.2,-58.5]],
  [[246,-47],[246,-58]],
  [[85.35,-105],[85.35,-86.8],[86.52,-83.6],[86.52,-78.5],[85.3,-74],[85.3,-51]],
  [[105,-129],[105,-98.62]],
  [[-47,-97.52],[-15,-97.52],[14,-97.52],[14,-53]],
  [[-141,-45],[-141,-54.4]],
  [[-141,-65],[-141,-86.46]],
  [[-93,-44],[-93,-36],[-126,-36]],
  [[-50,-110],[-74,-110],[-84.9,-110.84],[-89.18,-110.1],[-89.18,-107.3]],
  [[140.42,-76.3],[147.2,-80.52],[153,-80.52]],
  [[215.3,-25],[228,-19],[243.4,-19.35]]
 ])foot(roundPath(line));
 // 亭後繞過花台再走向跑道，東側留出車格。井塘樓支線接回內院橫徑。
 foot(roundPath([[25,14],[28,46],[22.8,55],[22.8,69],[16,69.6],[15,78],[11,120]]));
 foot([[272.15,-46],[272,-26]]);
 // 入口前收頭，取消穿進泳館和社資中心量體的舊方磚線。
 foot(roundPath([[223,-46],[224,-19],[220,7],[220,12.7]]));
 // 林蔭道從最末一排機車南端繞入，保留整列黃柱及兩車道間的擋牆。
 foot([[-115,-44],[-115,-76]]);
 foot(roundPath([[-115,-66.75],[-123.5,-66.75],[-123.5,-76],[-163,-76],[-174,-69]]));
 // 大勇樓東側廣場鋪面由 westCourt 統一收邊，保留兩條連接步道的地圖軸線。
 roads.push([[-117.4,-97],[-117.4,-94],[-115,-92.3],[-115,-76]]);
 foot([[-49,-43],[-49,-34],[-64,-34],[-74,-29]],5.5);
 foot([[-67.3,-29.95],[-86.14,-4.2],[-93.51,2.55]],5.4);
 // 綜院後側接健身房停車場外緣，避免斜徑穿越車格。
 foot(roundPath([[-93.55,28.9],[-88.53,37.09],[-93,50],[-99,63],[-102.7,68.8],[-88.1,89]]),3.5);
 foot([[-133.8,83.6],[-126.38,84.23]],3.2);
 // 外野沿白模內縮，內野繞到兩座休息棚後方，留出本壘後方的入口。
 const field=D.buildings.find(b=>b.code==='B33').parts[0].p.map(k.xy);
 const arc=shift([field.at(-1),...field,field[0],field[1]],3.54).slice(1,-1);
 const entry=[-158,151.75],turn=arc[6];
 const loop=[
  ...roundPath([entry,[-149,150.8],[-139,155.8],[-132,163],[-125.9,175],[-122,186],turn]),
  ...arc.slice(7,26),
  ...roundPath([[-195.7,197.6],[-187.5,184],[-183.2,171],[-176.5,162],[-166,152.6],entry])
 ];
 // 棚後步道有一段在草皮基座外，路面與碰撞共用同一圈路緣。
 const outer=shift(loop,-1.41).slice(0,-1),inner=shift(loop,1.41).slice(0,-1);
 k.poly(outer,0,.129,'#687273',[inner]);roads.push(loop);
 k.floor((x,z)=>{
  if(x< -201||x> -94||z<149||z>260)return 0;
  let onPath=false;
  for(const edge of [outer,inner])for(let i=0,j=edge.length-1;i<edge.length;j=i++){
   const [a,b]=edge[i],[u,v]=edge[j];
   if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))onPath=!onPath
  }
  return onPath?.129:0
 });
 for(const d of [-1.26,1.26])strip(loop,.087,.137,light,d);
 foot(roundPath([[-140,95],[-152,118],entry]),3.42);
 foot(roundPath([turn,[-104,184],[-112.64,166.5],[-124,135]]),3.22);
 foot(roundPath([[-109.7,177.3],[-94,188],[-67,190.73],[-44.6,187.1],[-29.12,170.48]]),3.66);
 foot([[-87,-15.55],[-103,-15.55],[-109,-15.59],[-124,-15.92],[-140,-14]],2.25);
 for(const [x,z] of [[-90,-14],[-74,2],[-70,-4],[-98,-10],[-93,-9],[-58,-8],[-96,62],[-147,8],[-153,-17],[-162,-32],[-122,-51],[-132.72,-51],[-150,-51],[16,38],[18,47],[21,60],[66,29],[76,19],[74.3,42.7],[157,-15],[162,-3],[166,8],[168,23],[182,32],[207,-2],[213,5],[232,-27],[242,-12],[246,11],[282,3],[318,-25]]){
  if(!hit(x,z,1.55))tree(x,z,1.11+rand()*.49)
 }
 for(const [x,z,a,l] of [[85,-31,0,6],[124,-32,0,7]])hedge(x,z,a,l);
 function hedge(x,z,a,len){
  B(x,.33,z,len,.67,1.31,'#589d4e',.011,.23,a);
  B(x,.685,z,len-.18,.21,1.13,'#82bf49',0,.095,a);wall(x,z,len,1.31,a)
 }
 // 把入口、路肩和樹穴接回可走的鋪面。路緣採薄片，矮籬保留對應碰撞。
 foot([[192.2,-46],[192.2,-38]],7.58);
 foot(roundPath([[246,-46],[246,-41.72],[255.2,-41.72],[255.2,-26]]),4.54);
 foot([[245,-26],[272,-26]],2.94);
 // 井塘樓弧庭正中留步道，綠籬與座椅移到兩邊，接回主路和門前階梯。
 foot([[265.8,-47],[265.8,-10]],4.33,.009);
 foot([[-77.7,-45],[-81,-49.5],[-81,-52.14]],6.4);
 foot([[16,49],[16,60]],3.17);
 foot([[46.6,41],[48.67,48]],3.35);
 for(const [x,z,w,d] of [[256.5,-16,26.1,6.2],[146,-126,17,13.2],[-81,-51.9,15,3.8]])F(x,.005,z,w,d,'#d9d2c0');
 for(const [x,z,a,l] of [[239,-23,.07,10],[260.5,-23,.03,4.1],[270.6,-23,.03,4.1],[260,-33,pi/2,7.2],[8.4,58.5,pi/2,5.4]]){
   if(!hit(x,z,.72))hedge(x,z,a,l)
 }
 for(const [x,z] of [[257.9,-29.1],[241,-28],[271,-24],[232,-21],[278,-28],[35.4,40],[36,44],[62,45]]){
   if(!hit(x,z,1.1))tree(x,z,1.19)
 }
 for(const [x,z] of [[247,-23],[260,-23],[156,-128],[136,-128],[11.1,56.6],[20.85,56.6]])if(!hit(x,z,.58))lamp(x,z);
 for(const [x,z] of [[243,-24],[260.5,-24.3],[270.6,-24.3]]){
   if(hit(x,z,1.27))continue;
   wall(x,z,2.4,.53);
   for(const d of [-1,1])B(x+d*.82,.22,z,.17,.44,.55,iron,.007,.045);
   B(x,.48,z,2.32,.12,.56,'#ad7046',.014,.042);
   B(x,.78,z+.21,2.32,.38,.09,'#c48b55',.008,.032)
 }
 // 原先遮擋校外的球體移除後，沿用原本的行道樹排列。
 for(let i=0;i<34+67*3+50*2;i++)rand();
 function lamp(x,z,a=0){
  cyl(x,1.96,z,.069,.098,3.92,iron,.011,7);
  cyl(x,3.86,z,.29,.14,.3,cream,0,8);
  cyl(x,4.07,z,.088,.39,.15,iron,.011,9);wall(x,z,.25,.25)
 }

 // 門樓等候鋪面接外側道路，維持原本可步行界線。
 F(48.8,.009,-136.325,19,6.65,'#d8c9b9');
 F(48.86,.021,-135.1,11.68,9,road);
 for(const d of [-1,1])F(48.86+5.69*d,.03,-135.1,.142,8.76,red);
 for(let i=-6;i<=6;i++)F(48.86+.84*i,.031,-137.64,.46,2.36,light);
 // 東側門。三月街景中的反射鏡、藍色直牌、雙黃線與橘色短柱。
 const blue='#2a5982';
 const east=145.78;
 for(const side of [-1,1])strip([[east,-133.2],[east,-29.8]],1.675,.0125,walk,side*4.2625);
 F(east,.016,-84.7,6.85,109.8,road);
 for(const s of [-1,1]){
  // 八德道和井塘樓前路的開口，路邊線與雙黃線都不壓過行穿線。
  const side=s<0?[[-137.28,-105.3],[-100.9,-49.4],[-38.84,-29.8]]:[[-137.28,-58.5],[-42.47,-29.8]];
  for(const [a,b] of side)F(east+s*3.3,.024,(a+b)/2,.095,b-a,red);
  for(const [a,b] of [[-135.1,-105.64],[-96.42,-58.4],[-37.42,-29.8]])F(east+s*.107,.024,(a+b)/2,.1,b-a,'#f7ce68');
  for(let i=0;i<(s>0?9:24);i++){
    const x=east+s*3.51,z=-132+.56*i;
    near(50,()=>{
     cyl(x,.39,z,.069,.102,.78,'#f28746',.007,7);
     for(const y of [.53,.68])cyl(x,y,z,.084,.084,.077,light,0,7)
    });
  }
  const x=east+s*1.64,z=-125.95;
  if(s<0){
   F(x,.023,z,.2,2.82,light);
   for(const d of [-1,1])F(x+.274*d,.0235,z+.96,.18,1.21,light,-d*.54)
  }else{
   F(x,.023,z+.438,.202,1.824,light);
   for(const d of [-1,1]){
    F(x+.526*d,.025,z-.732,1.441,.18,light,d*.781);
    F(x+.693*d,.026,z-1.162,.663,.158,light,d*.242);
    F(x+.958*d,.026,z-.96,.154,.702,light,-d*.202)
   }
   F(x,.024,z+1.93,3.07,.21,light)
  }
  F(x,.023,-112.84,1.52,1.78,text('慢',null,light,192,192),s>0?0:pi);
 }
 for(let z of [-103,-44])for(let i=-2;i<=2;i++)F(east+i*1.07,.027,z+4.86,.63,2.7,light);
 const tx=east+4.1;
 cyl(tx,1.73,-130.431,.069,.086,3.47,iron,0,7);
 B(tx,1.769,-130.5,.92,2.04,.12,blue,.023,.048);
 P(tx-.21,1.769,-130.588,.42,1.96,text('國立政治大學',null,cream,84,512),pi);
 P(tx+.21,1.769,-130.588,.42,1.96,text('東側門',null,cream,84,512),pi);
 for(const [r,z,col] of [[.635,-130.54,'#d97748'],[.56,-130.64,'#83a7b5']]){
  const m=cyl(tx,3.423,z,r,r,.122,col,.009,14);m.rotation.x=pi/2
 }
 wall(tx,-130.5,.23,.21);
 // 影片一 29:26 東側門有兩道紅白柵欄和兩排減速丘。中間留步行淨寬。
 for(const side of [-1,1]){
   const post=east+3.15*side,z=-119.74;
   B(post,.569,z,.47,1.14,.48,'#efa938',.012,.069);
   B(post,.11,z,.53,.22,.52,iron,.014);
   B(post-side*1.21,.93,z,2.42,.126,.129,cream,.009,.021);
   for(let j=0;j<3;j++)B(post-side*(.53+j*.75),.935,z,.39,.131,.134,red);
   wall(post-side*1.2,z,2.4,.22);
   cyl(post,1.69,z+.47,.046,.065,3.37,iron,0,8);
   B(post,3.15,z+.56,.19,.17,.471,'#eee9de',.012,.048);
   B(post,3.16,z+.807,.135,.098,.05,iron);
   for(const Z of [-121.53,-120.72]){
    for(let i=0;i<4;i++){
      B(east+side*(.67+.59*i),.047,Z,.595,.08,.383,i%2?'#e7ba4b':'#53575c',0,.038)
    }
   }
 }
 eastStreet(k,strip,walk);
 bridges(k,strip,drives);
 // 人行道、八德道兩旁的連續綠帶、指標與四維堂雙色校旗。
 for(let [x,z,str] of [[-121,-40,'大勇樓'],[-57,-40,'羅馬廣場'],[-76,-48.1,'新聞館'],[22.35,-22,'行政大樓'],[72.8,34,'醉夢溪'],[241,-43.2,'井塘樓'],[84.7,-106.31,'研究大樓'],[-128,76,'體育館']]){
  wall(x,z,.113,.13);
  B(x,1.12,z,.113,2.24,.13,iron,.01);B(x,2.15,z,2.28,.57,.14,teal,.016,.06);
  const label=text(str,null,cream,512,128);
  for(let s of [-1,1])P(x,2.15,z+s*.08,2.06,.515,label,s>0?0:pi)
 }
 for(let x of [-33,-21,-9,6,23,34,66,77,93,101,113,127,137]){
  for(let s of [-1,1]){
   let z=-103+s*3.37;
   if(hit(x,z,.37)||s<0&&x<32||s<0&&Math.abs(x-88)<4||s<0&&x>90||s>0&&x>124)continue;
   B(x,.18,z,4.9,.36,.96,stone,.008,.1); B(x,.408,z,4.62,.431,.87,'#68a754',0,.16);wall(x,z,4.86,.9);
   near(47,()=>{for(let i=0;i<7;i++){
    const xx=x+i*.62-1.86;
    ball(xx,.657,z,.32,.19,.31,i%2?'#85bf52':'#a2c959');
    if(!(i%2))ball(xx,.82,z-.05,.096,.1,.098,i%3?'#f6c74e':'#ff9766')
   }})
  }
 }
 for(let x of [42.41,55.79]){
  let z=-32.33;lamp(x,z);
  B(x,3.63,z,1.94,.066,.072,iron);
  for(let d of [-1,1]){
   const c=d===1?'#cb504f':'#ecb74e',wx=x+d*.478;
   B(wx,2.86,z,.77,1.47,.049,c,.008,.019);
   P(wx,2.87,z-.031,.58,1.04,text('政大',null,cream,144,308),pi)
  }
 }
 // 行政樓旁乘車位置及站名，僅作戶外試走。
 const bx=23.25,bz=-16.3;
 strip([[bx,-20.225],[bx,-12.375]],2.52,.022,walk);
 for(const s of [-1,1]){
  B(bx-.72,1.54,bz+s*2.8,.14,3.08,.15,iron,.012);wall(bx-.72,bz+s*2.8,.15,.15)
 }
 B(bx-.8,1.51,bz,.1,1.96,5.4,'#96c1c5');
 B(bx,3.08,bz,2.76,.21,6.51,teal,.03,.089);
 B(bx,2.85,bz,2.73,.28,6.43,cream);
 B(bx-.18,.356,bz,.58,.175,4.7,'#c48349',.014,.05);
 wall(bx-.52,bz,.94,5.8);
 P(bx+1.41,2.85,bz,3.15,.36,text('行政大樓　校內公車',teal,cream,768,96),pi/2);
 for(let z of [-20,-11])F(27.4,.027,z,3.66,.14,'#edc044');
 for(let [x,z] of [[-146,-129.7],[-131,-132],[-63,-117],[101.6,-138.16],[118.2,-138.16],[81,-138.16],[107,38.75],[77,-8],[244,-51],[272,-52],[239,-40],[308,-41],[318,-41],[329,-54],[256.8,-22.14]]){
  if(!hit(x,z,1))tree(x,z,.86+rand()*.33)
 }
 for(const [x,z,size] of [[7.7,57.2,1.58],[10.5,67.8,1.53],[20.8,71.7,1.21],
  [-128.1,73.44,1.42],[-121.46,72.14,1.21],[-113.02,70.84,1.46],[-139,2,1.62],[-147.73,-12.72,1.65],
  [-154.2,-12.72,1.45],[-143,28,1.34],[-132.71,-12.5,1.52],[-123,-12.44,1.43],
  [-165.44,-59.42,1.29],[-163.55,-53.3,1.38],[-166,-83.6,1.55],[-164,-80.14,1.51],[-158.76,-100.06,1.65],[-151,-105.96,1.94],[-167.12,-92.51,1.27],[-168.47,-86.5,1.47]]){
   if(!hit(x,z,1.35))tree(x,z,size)
 }
 gateStreet(k,strip);
 levee(k,W,strip,shift,walk);
 daonan(k,strip,drives);
 dazhiLot(k,strip,drives)
}
