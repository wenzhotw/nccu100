// 八成白模座標，店面門檻和兩段石階共用同一個完成高度。
export const JIYING_DECK=1.60;

// 麥側看集英樓，先從人行島上短梯，穿過支道後才是兩店共用的大階梯。
// 相片可辨踏步數與先後關係，寬深、高差依白模路幅估算。兩端接回平路。
const deck=JIYING_DECK,lane=.52,start=.022;
const north=-98,south=-85.7,low=-54.5,east=-55.85,west=-58.8,top=-61.5;
const yellow='#e8bd35',rail='#bcc8c6',curb='#c95d54',asphalt='#636975',cream='#f3eee3';
export function jiyingSteps(k,b){
 const {box,flat,poly,cyl,wall,near,ball}=k;
 const p=b.parts[0].p.map(k.xy);
 const landing=[p[4],p[5],p[6],[-71.7,-100.07],[-69.7,-100.68],[top,north],[top,south],[-62,-83.65]];
 poly(landing,0,deck,'#afa9a0');
 // 樓梯外側和平台斜邊以矮牆收頭，避免角色從花臺側面登上平台。
 function border([x,z],[u,v],h,col){
  const angle=-Math.atan2(v-z,u-x),len=Math.hypot(u-x,v-z),a=(x+u)/2,c=(z+v)/2;
  box(a,h/2,c,len,h,.17,col,.01,0,angle);
  wall(a,c,len,.18,angle)
 }
 for(const i of [3,4,6,7])border(landing[i],landing[(i+1)%8],deck+.19,i<5?yellow:'#cbc9b9');
 k.floor((x,z)=>{
  if(x<top&&x>=-71.7&&z>=-100.68&&z<=-83.65){
   let inside=false;
   for(let i=0,j=landing.length-1;i<landing.length;j=i++){
    const [a,c]=landing[i],[u,v]=landing[j];
    if((c>z)!==(v>z)&&x<a+(u-a)*(z-c)/(v-c))inside=!inside
   }
   if(inside)return deck
  }
  return 0
 });
 // 同一份踏步參數同時供角色、金屬扶手、踏鼻和立面使用。
 function flight(x,u,z,v,h,y,count,handle){
  const run=(x-u)/count,rise=(y-h)/count;
  for(let i=0;i<count;i++){
   const tread=h+(i+1)*rise,edge=x-run*i;
   box(edge-run/2,tread/2,(z+v)/2,run+.001,tread,v-z,i%2?'#a6a29c':'#a19e9a');
   near(50,()=>box(edge+.002,tread-.021,(z+v)/2,.012,.042,v-z,'#dedbd2'))
  }
  k.floor((a,c)=>a<=x&&a>=u&&c>=z&&c<=v?h+rise*Math.min(count,1+Math.floor((x-a)/run)):0);
  if(!handle)return;
  for(const side of [z,v]){
   wall((x+u)/2,side,x-u+.2,.105);
   near(66,()=>{
    for(let i=0;i<=count;i+=2)cyl(x-i*run,h+i*rise+.445,side,.032,.036,.89,rail,0,7);
    for(const lift of [.49,.893]){
     const r=box((x+u)/2,(h+y)/2+lift,side,Math.hypot(x-u,y-h)+.17,.054,.055,rail,.007);
     r.rotation.z=-Math.atan2(y-h,x-u)
    }
   })
  }
 }
 flight(low,east,-96.5,south,start,lane,5,false);
 flight(west,top,north,south,lane,deck,10,true);
 // 中間車道與兩端坡段。坡面左、右外緣各有花臺或護牆。
 const length=3.18,width=east-west,mid=(west+east)/2;
 box(mid,lane/2,(north+south)/2,width,lane,south-north,asphalt);
 k.floor((x,z)=>{
  if(x<west||x>east)return 0;
  const s=Math.max(north-z,z-south,0);
  return s>length?0:lane-(lane-start)*s/length
 });
 for(const [z,dir] of [[north,-1],[south,1]]){
  const pitch=dir*Math.atan2(lane-start,length),depth=Math.hypot(length,lane-start);
  function slope(x,w,thick,offset,col){
   const m=box(x,(lane+start)/2+offset-thick*Math.cos(pitch)/2,z+dir*length/2-thick*Math.sin(pitch)/2,w,thick,depth,col);
   m.rotation.x=pitch
  }
  slope(mid,width,.11,0,asphalt);
  for(const x of [west+.11,east-.11]){
   slope(x,.083,.012,.011,curb);
   if(dir<0)flat(x,lane+.008,(north+south)/2,.083,south-north,curb)
  }
  wall(mid-width/2-.12,z+dir*1.45,.24,3.06);
  wall(east+.12,z+dir*1.45,.24,3.06);
  for(const x of [west-.12,east+.12])slope(x,.24,.65,.12,'#b3aea1')
 }
 // 入口箭頭沿北坡，黑白柱在藍色圓形鋪面的兩側，避開支路軸線。
 const pitch=-Math.atan2(lane-start,length);
 for(const [x,z,w,d,turn] of [[mid,-99.7,.162,1.57,0],[mid-.2,-99.19,.15,.74,.612],[mid+.2,-99.19,.15,.74,-.612]]){
  const y=lane+(z-north)*(lane-start)/length;
  box(x,y+.012,z,w,.014,d,cream).rotation.set(pitch,turn,0,'XYZ')
 }
 cyl(-60.73,.032,-104.98,1.62,1.62,.019,'#75a6be',0,30);
 for(const z of [-104.78,-102.25]){
  cyl(-59.1,.49,z,.072,.091,.96,'#343c46',.009);
  for(const y of [.47,.8])cyl(-59.1,y,z,.079,.084,.08,cream);
  wall(-59.1,z,.16,.16)
 }
 // 南側花臺以及路口三角形分流島，向來車方向收尖。
 function planter(points,x,z,w,d,h,n=6){
  poly(points,0,h,'#b3ad9c');
  poly(points,h,h+.061,'#d7d3c8');
  poly(points.map(([a,c])=>[x+(a-x)*.86,z+(c-z)*.89 ]),h+.061,h+.074,'#806954');
  wall(x,z,w,d);
  near(68,()=>{
   for(let i=0;i<n;i++){
    const t=(i+.5)/n-.5;
    for(const s of [-1,1])ball(x+.52*s+.17*Math.cos(i*2.46),h+.24,z+t*d,.47,.31+.076*Math.sin(i),.47,i%2?'#728e4b':'#739b42')
   }
  })
 }
 planter([[-55.88,-96.5],[-55.88,-99.89],[-55.63,-100.25],[-54.92,-100.3],[-53.89,-99.78],[-53.21,-98.68],[-53.21,-97.17],[-53.6,-96.5]],-54.47,-98.28,2.37,3.57,.56);
 planter([[-55.86,south],[-53.81,south],[-53.14,-85.18],[-53.14,-82.49],[-53.87,-82.04],[-55.47,-82.04],[-55.86,-82.91]],-54.42,-83.96,2.5,3.45,.58);
 // 餐廳外的黃色窗井和弧形植床，入口右側留出凹口。
 box(-60.17,.96,-98.28,2.74,1.92,.52,yellow,.023);
 box(-60.17,1.18,-98.549,1.12,.55,.055,'#544c42');
 box(-60.17,1.51,-98.56,1.31,.074,.083,'#d59e34');
 wall(-60.17,-98.28,2.74,.52);
 near(60,()=>{
  for(let i=0;i<=5;i++)cyl(-61.44+.511*i,2.13,-98.28,.022,.024,.5,rail);
  box(-60.16,2.39,-98.28,2.66,.045,.045,rail)
 });
 planter([[-65.89,-99.28],[-64.5,-100.68],[-60.33,-100.68],[-59.4,-100.25],[-59.08,-99.67],[-59.08,-98.56],[-61.5,-98.56]],-61.69,-99.54,5.12,1.72,.67,0);
 k.tree(-64.08,-100.02,1.29,.65);
 near(70,()=>{
  for(let i=0;i<12;i++){
   const x=-63.6+i*.36,z=-99.83+Math.sin(i*2)*.25;
   ball(x,.84,z,.44,.22,.32,'#6a8949');
   for(let j=-1;j<2;j++)ball(x+j*.104,1.08,z,.136,.356,.14,i%3?'#953f52':'#b05662').rotation.z=-j*.57
  }
 });
 k.tree(-61.23,-82.65,1.42);
 border([top,south],[west,south],lane+.32,'#c0bbad');
 border([top,south],[-61.5,-83.62],deck,'#b5afa3');
 wall(-60.33,-84.46,2.98,2.21);
 // 轉到新聞館一側的樹叢把兩翼之間的空隙與車道分開。
 k.tree(-58.47,-75.73,1.47);
 k.tree(-64.76,-79.58,1.57);
 k.tree(-60.77,-72.5,1.79);
 k.tree(-57.65,-69.44,1.47);
 // 低枝與連續綠籬留在既有樹穴，不侵入支道出口。
 for(const [x,z] of [[-60.83,-83.59],[-58.47,-75.73],[-64.76,-79.58],[-60.77,-72.5],[-57.65,-69.44]]){
  wall(x,z,2.79,2.16);
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3;
   ball(x+Math.sin(a)*.91,.62,z+Math.cos(a)*.62,.74,.72+.29*Math.sin(i*2.6),.69,i%2?'#52814b':'#639146')
  }
 }
 // 黃牆外緣的扶手隨斜邊折向餐廳窗下。
 const [a,c]=landing[4],len=Math.hypot(top-a,north-c);
 near(57,()=>{
  const yaw=-Math.atan2(north-c,top-a);
  for(const y of [deck+.47,deck+.82])box((a+top)/2,y,(c+north)/2,len,.048,.055,rail,.006,0,yaw);
  for(let i=0;i<=8;i++)cyl(a+(top-a)*i/8,deck+.48,c+(north-c)*i/8,.025,.025,.68,rail,0,7)
 });
 for(const [x,z] of [[-55.13,-99.67],[-54.38,-84.4],[-62.81,-99.49],[-59.42,-85.06]]){
  cyl(x,1.86,z,.047,.085,3.67,'#d7d9d4',.008);
  cyl(x,3.82,z,.18,.32,.36,cream,.011,4).rotation.y=Math.PI/4;
  cyl(x,4.03,z,.19,.21,.085,rail,.009,4).rotation.y=Math.PI/4
 }
}
