import {BufferGeometry,Float32BufferAttribute,ShapeUtils,Vector2,Vector3} from 'three';
import {informationCourt,aerialRoads} from './aerial.js';
import {asphalt,halfPlaza,siweiZ} from './road-materials.js';

// 位置沿用空照白模，柏油與人行道的分界參照街景。更新範圍依總務處
// 115.04.23「全校地坪及空間景觀改善計畫」第 8 至 18、20 頁。
// https://drive.google.com/file/d/1yxnJW8HQuDjwvmvMMyYY67PWVhAa982H/view
// 這是基本設計，斜角、緩坡、停車格及標線尺寸依圖面估算。只畫地表，不改可走高度。
const white='#f9f5e6',yellow='#f7c557',red='#c85e51',green='#83b969';
// PHOTO2 第 18 級空照，第 112270 至 112273 列、第 219598 至 219603 欄。
// 依 survey/道路取樣.csv，四維道與八德道近乎平行，環山三道在廣場東端。
const westEdge=145.78-6.85/2;
export const roadPlan=[];

// 共用轉角座標，斜向路口只有一片柏油。磚縫在相鄰多邊形上沿用相同的世界座標。
function surface(k,points,y,color){
 const outline=points.map(([x,z])=>new Vector2(x,-z));
 const indices=ShapeUtils.triangulateShape(outline,[]).flat();
 const geo=new BufferGeometry();
 geo.setAttribute('position',new Float32BufferAttribute(points.flatMap(([x,z])=>[x,0,z]),3));
 if(color.map)geo.setAttribute('uv',new Float32BufferAttribute(points.flatMap(([x,z])=>[x,-z]),2));
 geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingBox();
 const center=geo.boundingBox.getCenter(new Vector3());
 const m=k.flat(center.x,y,center.z,1,1,color);
 m.rotation.set(0,0,0);m.geometry=geo.translate(-center.x,0,-center.z);
 roadPlan.push([points,color===asphalt?'#859095':color===green?'#96c277':'#f5edda'])
}

export function buildRoads(k,{walk,plaza,permeable,avenue}){
 const F=k.flat;
 const patch=(color,p,y=.021)=>surface(k,p,y,color);
 const area=(color,x1,x2,z1,z2,y)=>patch(color,[[x1,z1],[x2,z1],[x2,z2],[x1,z2]],y);
 const line=(x,z,u,v,color,w=.105,y=.031)=>F((x+u)/2,y,(z+v)/2,Math.hypot(x-u,z-v),w,color,-Math.atan2(v-z,u-x));
 function cross(x,z,width,angle=0,length=2.65){
  const n=Math.round(width/.86),step=(width-.4)/n;
  for(let i=0;i<n;i++){
   const t=(i-(n-1)/2)*step;
   F(x-Math.sin(angle)*t,.034,z+Math.cos(angle)*t,length,step*.53,white,-angle)
  }
 }
 // 兩端短線為減速提示。行穿線與步道平接，保留原本的角色地面高度。
 function table(x,z,w,l,angle=0){
  const c=Math.cos(angle),s=Math.sin(angle);
  patch(permeable,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
   [x+c*u*l/2-s*v*w/2,z+s*u*l/2+c*v*w/2]),.026);
  cross(x,z,w,angle,l-.97);
  for(const side of [-1,1])for(let i=-2;i<=2;i++){
   const u=side*(l/2-.19),v=i*w/5;
   F(x+c*u-s*v,.033,z+s*u+c*v,.17,w*.12,yellow,-angle)
  }
 }
 function verge(a,b,z,depth){
  const h=depth/2;
  patch(green,[[a,z],[a+h,z-h],[b-h,z-h],[b,z],[b-h,z+h],[a+h,z+h]],.025)
 }
 roadPlan.length=0;

 // 四維道廣場的步行軸在環山三道西緣收頭。電算中心及資訊大樓前庭接到同一磚面。
 const north=siweiZ-halfPlaza,south=siweiZ+halfPlaza;
 area(walk,-46.6,40.99,-52.95,north,.016);
 area(walk,58.79,westEdge,-52.95,north,.016);
 area(walk,-46.6,westEdge,south,-24.6,.014);
 patch(walk,[[-46.6,north],[-42.8,north],[-42.8,-46.59],[-32.47,south],[-46.6,south]],.014);
 area(walk,-46.6,-25,-56.55,-52.95,.016);
 informationCourt(k,{area,line},walk);
 area(walk,10.6,12.1,-97.7,-52.95,.014);
 area(walk,16.3,17.5,-97.7,-52.95,.014);
 area(permeable,12.1,16.3,-97.7,-52.95,.018);
 for(const [a,b] of [[-73,-65],[-62,-55]]){
  area(green,8,10.52,a,b,.019);area(green,17.7,19.8,a,b,.019)
 }
 patch(plaza,[[-42.8,north],[westEdge,north],[westEdge,south],[-32.47,south],[-42.8,-46.59]]);
 for(const z of [north,south]){
  for(const [a,b] of z===north?[[-42.6,40.99],[58.79,westEdge]]:[[-32.47,westEdge]]){
   line(a,z,b,z,'#7d8589',.15,.025);
  }
 }
 for(const [a,b] of [[-22,-9],[8,15],[22,39],[59,75]])verge(a,b,-51.28,2.42);
 for(const [a,b] of [[-23,-16],[18,40],[60,67],[73,78],[84,90],[125,141]])verge(a,b,-34.8,2.17);

 // 商院兩翼樹穴放在排水溝後方。右側短牆與階梯底部齊平。
 for(const [a,b] of [[83,94.22],[127.2,138.28]])verge(a,b,-52.37,2.23);
 // 商院階梯、院牌在收邊線內。依街景留連續排水帶，四維道新地坪的寬度與花紋不變。
 line(87.16,north-.38,138.34,north-.38,'#7c8385',.32,.03);
 for(let x=89;x<138;x+=3.8){
  F(x,.039,north-.38,.56,.29,'#46535b');
  k.near(42,()=>{for(let i=-2;i<=2;i++)F(x+i*.094,.046,north-.38,.035,.26,'#999f9e')})
 }
 // 校園大道的南段是小磚步行廣場，車道到八德道為止。噴水池另有同心扇形石材。
 area(avenue,40.99,58.79,-100.9,north);
 for(const s of [-1,1]){
  const x=49.89+s*4.85;
  for(const [a,b] of [[-100.9,-81.24],[-67.72,north]]){
   line(x,a,x,b,'#92938f',.26,.026);
   line(x-s*.25,a,x-s*.25,b,'#e6e0d0',.15,.026)
  }
 }

 // 八德道沿街步道、麥側門到集英樓的等候區，及道南文學獎牆的透水磚與溝蓋。
 area(walk,-55.4,-44.7,-133.4,-105.3,.015);
 area(walk,-58.95,-55.4,-133.4,-121.5,.015);
 area(walk,-44.7,-41.8,-133.4,-121.5,.015);
 area(walk,-44.7,34.87,-107.22,-105.3,.013);
 area(walk,-55.4,34.87,-105.3,-97.7,.013);
 area(walk,34.87,40.99,-100.9,-97.7,.013);
 area(walk,58.79,westEdge,-100.9,-97.7,.013);
 area(walk,64.27,westEdge,-107.9,-105.3,.013);
 area(walk,118.38,134.12,-108.81,-107.9,.013);
 // 鋪到研究大樓退縮的門牆和商院兩翼，封住柱廊下原先露出的草地。
 area(walk,81.31,94.64,-109.46,-107.9,.013);
 area(walk,87.18,138.28,-53.62,-52.95,.016);
 area(permeable,17.22,20.38,-133.75,-105.3);
 line(17.52,-133.75,17.52,-105.3,'#a9aaa2',.52,.026);
 for(let i=0;i<35;i++)line(17.29,-133.6+i*.8,17.75,-133.6+i*.8,'#747e7d',.038,.03);
 for(const [a,b] of [[-41,-29],[-26,-16],[-13,-5],[22,37]])verge(a,b,-99.69,1.24);

 // 八德道向南轉至羅馬廣場的路緣。靠集英樓保留支路開口。
 area(walk,-55.4,-44.7,-97.7,-56.55,.013);
 // 八德道轉角補到資訊大樓的轉折牆腳。
 area(walk,-44.7,3.7,-97.7,-92.6,.0125);
 area(walk,-44.7,-39.12,-92.6,-81.35,.0125);
 area(walk,-44.7,-42.8,-81.35,-56.55,.0125);
 area(walk,-69.45,-55.4,-108.64,-98.65,.0062);
 area(walk,-55.4,-46.6,-56.55,-51.1,.013);
 area(walk,-168.7,-46.6,-51.1,-37.45,.013);
 area(walk,-30.6,-21.94,-24.6,14.6,.013);
 // 順著小舖階梯收窄柏油，行穿線落在階梯以西。斜彎保留羅馬廣場既有行道樹的樹穴。
 patch(asphalt,[[-55.4,-105.3],[-44.61,-105.3],[-43.98,-103.58],[-16.11,-103.58],[-9.44,-105.3],[westEdge,-105.3],[westEdge,-100.9],
  [-9.44,-100.9],[-16.11,-100.45],[-43.98,-100.45],
  [-45.41,-100.37],[-46.55,-99.82],[-47.13,-99.07],[-47.3,-97.92],
  [-47.3,-50.74],[-47.01,-49.36],[-46,-48.1],[-25.02,-32.365],[-23.72,-30.64],
  [-23.12,-28.6],[-23.12,14.6],[-28.32,14.6],[-28.32,-27.47],[-28.64,-28.48],
  [-29.36,-29.12],[-44.31,-40.33],[-46.05,-41.23],[-48.17,-41.55],
  [-158.4,-41.55],[-160.4,-40],[-164.45,-40],[-166.55,-42.1],[-166.55,-46.82],
  [-164.45,-48.92],[-160.4,-48.92],[-158.4,-47.45],[-110.94,-47.45],
  [-110.94,-51.1],[-106.28,-51.1],[-106.28,-47.45],[-54.8,-47.45],[-53.3,-48.06],
  [-52.7,-49.56],[-52.7,-98.7],[-53.46,-100.05],[-55.4,-100.85]]);
 // 八德西段是雙黃線。正門與東段留白，支路與穿越區斷開路緣紅線。
 for(const s of [-1,1]){
  const z=-102.015+s*.115,v=-103.1+s*.115;
  line(-43.77,z,-16.11,z,yellow);line(-16.11,z,-9.44,v,yellow);
  line(-9.44,v,16.45,v,yellow);line(21.15,v,39.85,v,yellow);
  const curb=-102.015+s*1.415;
  line(-43.77,curb,-16.11,curb,red,.135);
  line(-16.11,curb,-9.44,-103.1+s*2.05,red,.135)
 }
 for(const z of [-105.15,-101.05])for(const [a,b] of [[-9.44,16.45],[21.15,39.85],[57.75,86.4],[89.44,123.94],[128.55,138.18]])line(a,z,b,z,red,.135);
 table(-46.7,-103.1,4.4,3.74);
 table(18.8,-103.1,4.4,4.02);
 for(const x of [41.43,56.2,87.92,139.63])cross(x,-103.1,4.4,0,2.36);
 for(const x of [11.5,30.9,116.35,132.47])for(let i=0;i<4;i++)line(x+.48*i,-104.92,x+.48*i,-101.28,white,.14);
 // 集英樓前單向支道繞回幹道，轉角標線在兩個開口處中斷。
 const left=[[-58.8,-82.52],[-58.67,-81.37],[-58.19,-80.28],[-57.49,-79.27],[-56.26,-78.38],[-54.38,-77.75],[-53.19,-77.12],[-52.7,-76.36]];
 const right=[[-55.85,-82.52],[-55.55,-81.81],[-54.81,-81.35],[-53.48,-81.35],[-52.95,-81.62],[-52.7,-82.37]];
 patch(asphalt,[...left,...right.slice().reverse()],.021);
 area(walk,-58.8,-52.7,-101.24,-75.22,.0063);
 area(walk,-60,-58.8,-83.78,-77.79,.012);
 for(const pts of [left,right])for(let i=1;i<pts.length;i++)line(...pts[i-1],...pts[i],red,.102);
 for(const [a,b] of [[-97.51,-82.37],[-76.36,-52.65]])line(-52.55,a,-52.55,b,red,.135);
 line(-47.45,-97.51,-47.45,-52.65,red,.135);
 cross(-54.26,-79.54,3.51,0,1.86);
 for(let j=0;j<5;j++)line(-52.31,-83.23+j*.253,-50.2,-83.23+j*.253,white,.104);
 const slow=k.text('慢',null,white,164,164);
 for(const [x,z,r] of [[-48.69,-93.17,0],[-51.41,-86.3,Math.PI]])F(x,.035,z,1.37,2.02,slow,r);
 cross(-50,-98.89,5.4,Math.PI/2,1.96);
 for(const s of [-1,1])line(-50+.114*s,-96.87,-50+.114*s,-54.1,yellow,.085);
 for(const [x,z,s] of [[-51.33,-94.8,1],[-48.67,-89.1,-1]]){
  line(x,z-s*.91,x,z+s*.83,white,.183);
  for(const sign of [-1,1])line(x,z+s*.86,x+sign*.36,z+s*.22,white,.196)
 }
 cross(-50,-50.96,5.4,Math.PI/2);
 cross(-55.9,-44.5,5.9);
 const angle=Math.atan(.75);
 table(-40.35,-40.6125,5.12,3.8,angle);
 patch(green,[[-44.25,-38.66],[-43.4,-39.14],[-41.55,-37.76],[-41.92,-37.25],[-43.91,-37.54]],.025);
 cross(-25.72,-25.39,5.2,Math.PI/2);
 for(const x of [-28.17,-23.27])line(x,-23.42,x,13.97,red,.135);
 line(-36.62,-40.89,-25.89,-32.84,red,.135);
 line(-40.16,-37.39,-29.76,-29.59,red,.135);

 // 新聞館至大仁樓採單一車行帶。南側斜車格在入口中斷，西端保留迴車空間。
 for(const [a,b] of [[-158,-142.4],[-139.3,-115.7],[-112.5,-111.3],[-105.96,-82.5],[-79.42,-57.72]])line(a,-47.29,b,-47.29,red,.132);
 for(const [a,n] of [[-156,5],[-136.7,7],[-104.4,7],[-75.75,6]]){
  for(let i=0;i<=n;i++){
   const x=a+i*2.44;
   line(x,-43.84,x+1.27,-41.73,white,.087);
  }
  line(a+1.27,-41.73,a+1.27+2.44*n,-41.73,white,.087,.032)
 }
 for(const x of [-140.85,-114.07,-80.96])cross(x,-44.5,5.9);
 for(const [a,b] of [[-157,-146],[-135,-120],[-103,-87],[-76,-61]]){
  verge(a,b,-49.58,1.43);verge(a,b,-38.44,1.37)
 }
 // 行政樓乘車處及四維堂側車道到前庭為止，不延伸到四維道步行中軸。
 for(const [x,w,end] of [[27.4,6,35.75],[69.8,5.3,38.2]]){
  area(walk,x-w/2-1.45,x+w/2+1.45,-24.6,end,.013);
  area(asphalt,x-w/2,x+w/2,-24.6,end);
  // 車格、臨停區和停車場出入口中斷紅線。
  const edges=x===27.4
   ? [[[-20.92,21.87]],[[-20.92,.72],[22.94,end]]]
   : [[[-20.92,-15.8],[-3,1.1],[11.8,end-.42]],[[-20.92,-15.8],[-2.7,3],[14.8,20.97],[30,end-.42]]];
  for(const [i,runs] of edges.entries()){
   const u=x+(i?1:-1)*(w/2-.15);
   for(const [a,b] of runs)line(u,a,u,b,red,.12)
  }
  cross(x,-22.8,w,Math.PI/2)
 }
 // 空照上的乘車道到八角亭前（26.5，46.5）。車道於既有行道樹旁內收。
 area(walk,22.95,31.85,35.75,46.5,.013);
 patch(asphalt,[[24.4,35.75],[30.4,35.75],[27.43,39.12],[27.43,41.25],[28.51,44.17],
  [28.51,46.5],[24.49,46.5],[24.14,41.25],[24.14,39.12]]);

 line(30.25,35.75,27.28,39.12,red,.12);
 line(27.28,39.12,27.28,41.25,red,.12);
 line(27.28,41.25,28.36,44.17,red,.12);
 cross(26.5,45.01,4.02,Math.PI/2,2.02);
 for(const i of [-1,1])for(let j=0;j<4;j++){
  const z=-19.78+j*2.18;
  line(25.64,z+(i<0?2.18:0),29.16,z+(i>0?2.18:0),yellow,.089,i>0?.03:.032)
 }
 for(let i=0;i<6;i++)line(28.22,1+i*4.32,30.14,1+i*4.32,white,.105);
 line(28.22,1,28.22,22.6,white,.1,.032);
 aerialRoads(k,{area,patch,line,cross},walk);
}
