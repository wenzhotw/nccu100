// VID_20261228_131124_354，02:48–03:44。沿指南路走過新光路口，
// 在店屋西牆右轉。朝校內看，左為出口、右為入口，行人走更右側的綠帶。
const white='#f7f5e9',red='#df5b52',gold='#f5b737',steel='#515964',stone='#c7c7bc';
const mid=-118.56,gateZ=-127.83;

function curb(k){
 const {box,wall,flat,near,tree,cyl}=k;
 // 路角的混凝土矮牆從透空欄杆轉成棕色直柵。
 for(const [a,b,solid] of [[-140.8,-137.8,false],[-137.8,-125.24,true]]){
  const x=(a+b)/2,w=b-a,n=Math.ceil(w/3.12),step=w/n;
  const z=-136.42;
  box(x,.28,z,w,.56,.31,'#aaa69c',.013);
  wall(x,z,w,.34);
  for(let i=0;i<=n;i++){
   if(i||!solid)box(a+i*step,.841,z,.25,1.68,.355,stone,.015);
   if(!i)continue;
   const cx=a+(i-.5)*step;
   box(cx,1.53,z,step,.093,.15,solid?'#52463e':stone);
   for(let j=1;j<=11;j++)box(a+(i-1+j/12)*step,1.08,z,solid?.116:.053,1.11,solid?.233:.083,solid?'#815950':'#c5c5b9')
  }
 }
 // 路口電箱，退到行人動線後方。
 for(const x of [-146.88,-145.66]){
  box(x,.75,-132.57,1.07,1.5,.6,'#dddcd2',.023);
  wall(x,-132.57,1.07,.6);
  for(const d of [-.43,.43])for(let i=0;i<3;i++)box(x+d,.18+i*.19,-132.881,.14,.067,.023,red).rotation.z=.59
 }
 for(const [x,z,s] of [[-138,-134.96,1.97],[-132.22,-134.68,1.67],[-126.78,-134.16,1.93]])tree(x,z,s);
 // 下橋後經過紅線人行道。路口紅線和排水板已在 aerial.js 斷開。
 k.poly([[-123.57,-139.62],[-120.8,-135.66],[-120.8,-132],[-116.32,-132],
  [-116.32,-136.63],[-114.41,-139.62]],.021,.037,'#555d67');
 for(let i=0;i<6;i++)flat(-121.54+i*.985,.048,-137.96,.471,1.98,white);
 // 由轉角花台收口至店側鐵欄，封住梯腳後面的夾縫。
 box(-115,.041,-132.59,2.34,.039,1.32,stone);
 wall(-114.91,-126.45,1.82,11.28);
 for(const x of [mid-.112,mid+.112])flat(x,.046,-132.7,.077,9.04,white);
 for(let i=0;i<6;i++){
  const z=-132.09+i*.82;
  box(-116.29,.218,z,.422,.422,.797,stone,.014);
  box(-116.29,.44,z,.358,.03,.735,'#69584a');
  if(i%2)k.ball(-116.3,.514,z,.238,.143,.383,'#719844')
 }
 wall(-116.1,-127.05,.845,11.7);
 // 店側花台及防護欄，轉入時仍看得見左右兩股車道。
 for(const y of [.38,.931])box(-116.25,y,-130.26,.055,.05,4.17,steel);
 for(const z of [-132.3,-130.25,-128.2])cyl(-116.25,.5,z,.039,.039,.965,steel,0,6);
 for(const x of [-122.02,-126.38]){
  box(x,.224,-133.78,1.38,.438,1.86,stone,.019,.055);
  wall(x,-133.78,1.38,1.86);
  for(let i=-1;i<=1;i++)k.ball(x,.55,-133.78+i*.54,.68,.318,.43,i?'#649047':'#769f4e')
 }
 near(38,()=>{
  for(const [x,z] of [[-114.55,-138.77],[-124.64,-138.77]]){
   flat(x,.045,z,.43,.83,steel);
   for(let i=0;i<7;i++)flat(x,.051,z-.31+i*.101,.35,.036,'#303643')
  }
 })
}

function barriers(k){
 const {box,cyl,wall,flat,plane}=k;
 const label=k.text('車牌辨識', '#af4233',white,192,56);
 // 兩支落下的短柵與中央黑黃分隔桿。可步行的通道在閘機外。
 for(const s of [-1,1]){
  const x=mid+s*2.2;
  box(x,.625,gateZ,.408,1.25,.454,gold,.017,.036);
  box(x,.134,gateZ,.466,.241,.506,'#373a40');
  plane(x,1.048,gateZ-.231,.361,.106,label,Math.PI);
  box(x-s*1.09,.88,gateZ,1.95,.104,.081,white,.008);
  for(let i=0;i<4;i++)box(x-s*(.406+.46*i),.88,gateZ,.222,.107,.089,red);
  wall(x-s*1.014,gateZ,2.48,.462);
  // 雙向感應框，鏡頭朝向進出方向。
  const lane=mid+s*1.12,z=gateZ-s*2.12;
  for(const d of [-1,1]){
   flat(lane+d*.664,.043,z,.067,1.558,gold);
   flat(lane,.043,z+d*.775,1.39,.066,gold)
  }
  const camX=x+s*.218,camZ=gateZ+s*1.085;
  cyl(camX,1.334,camZ,.039,.055,2.664,steel,0,7);
  wall(camX,camZ,.15,.15);
  box(camX,1.265,camZ,.33,.619,.273,stone,.013);
  for(const [h,d] of [[2.444,1],[1.896,-1]]){
   box(camX,h,camZ+d*.083,.198,.159,.414,white,.011).rotation.x=.29*d;
   box(camX,h-.055,camZ+d*.286,.127,.112,.057,'#37414e').rotation.x=.29*d
  }
 }
 const z=gateZ-1.41;
 for(let j=0;j<6;j++){
  const v=z-2.087+j*.835;
  cyl(mid,.407,v,.056,.059,.814,steel,0,7);
  cyl(mid,.05,v,.112,.112,.079,steel,0,7);
  for(const y of [.3,.661])cyl(mid,y,v,.061,.061,.095,gold,0,7)
 }
 for(const h of [.315,.688])box(mid,h,z,.051,.051,4.17,gold);
 wall(mid,z,.19,4.23)
}

// 池畔白柵的紅扶手、橘黃及粉色葉飾。只有近距離要畫逐根細柵。
function blossomRail(k){
 const x=-128.39,z=-118.88;
 for(const h of [.123,1.028,1.136])k.box(x,h,z,.113,.08,22.56,h>1.1?'#a24b44':white);
 k.wall(x,z,.18,22.56);
 for(let i=0;i<=12;i++)k.box(x,.562,z-11.28+i*1.88,.115,1.124,.109,white,.01);
 k.near(48,()=>{
  for(let i=0;i<12;i++){
   const v=z-11.28+i*1.88;
   for(let j=1;j<10;j++)k.box(x,.56,v+j*.188,.054,.901,.049,white);
   for(const [d,h,col] of [[.54,.66,'#f6bb63'],[1.27,.431,'#e9a4a7']]){
    for(let b=0;b<3;b++)k.box(x+.066,h,v+d,.038,.11,.47,col,0,.021).rotation.x=b*Math.PI/3
   }
  }
 })
}

function arrow(k,x,z,turn=false){
 const s=turn?1:-1;
 k.flat(x,.05,z,.119,1.72,white);
 const tip=(u,v,a,b)=>k.poly([[u,v],[u-.36*a+.238*b,v-.238*a-.36*b],[u-.36*a-.238*b,v+.238*a-.36*b]],.043,.052,white);
 tip(x,z+s*1.414,0,1.68*s);
 if(turn){
  k.flat(x-.221,.05,z,.76,.113,white,.72);
  tip(x-1,z+.245,-1.51,.04)
 }
}

export function motoEntry(k,strip){
 curb(k);
 barriers(k);
 blossomRail(k);
 const {flat,box,wall}=k;
 // 車道分隔線在丁字口偏移，接上外梯下的窄巷。
 strip([[mid,-106.33],[-117.6,-103.34],[-116.1,-99.44],[-116.1,-97.8]],.082,.044,white);
 for(const z of [-126,-123.24,-120.48,-115.46,-112.74,-110.02,-107.3])
  flat(mid,.044,z,.087,1.46,white);
 for(const z of [-122.78,-109.38,-96.16]){
  const x=z>-100?-116.1:mid;
  arrow(k,x-.935,z,true);arrow(k,x+.935,z)
 }
 for(let i=0;i<4;i++)flat(-116.1,.044,-97.06+i*1.69,.092,1.07,white);
 // 兩段抬高的分隔緣石在紅底行穿線前後斷開。
 for(const [a,b] of [[-132.74,-118.63],[-117.22,-106.83]]){
  const z=(a+b)/2;
  box(-120.82,.114,z,.169,.187,b-a,stone,.012);
  wall(-120.82,z,.17,b-a);
  flat(-120.66,.044,z,.088,b-a,red);
  box(-121.76,.114,b,1.96,.187,.17,stone,.013);
  wall(-121.76,b,1.96,.17)
 }
 for(const [cx,cz,n] of [[-118.6,-117.96,15],[-125.35,-102.07,5]]){
  flat(cx,.054,cz,n*.515,1.14,'#db7451');
  for(let i=0;i<n;i++)flat(cx+(i+.5-n/2)*.515,.057,cz,.295,.954,white)
 }
 strip([[-116.58,-132.75],[-116.58,-121.33],[-116.4,-120.71],[-116.4,-105.15],[-115.66,-104.11],[-114.59,-103.36],[-114.14,-100.6],[-114.14,-92.7]],.103,.042,red);
 strip([[-120.66,-106.94],[-120.92,-106.58],[-121.43,-106.33],[-128.04,-106.33]],.106,.045,red)
}
