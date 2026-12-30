// 2025 年 4 月指南路二段校側。依路口、牆角與白模對位，樹距與站柱數採近似值。
import {IcosahedronGeometry} from 'three';
import {asphalt} from './road-materials.js';
import {streetFixtures} from './street-fixtures.js';
const curb='#c35047',iron='#343f48',concrete='#989a90',wood='#b99365';
const bend=[[209.9,-139.51],[215.25,-138.92],[226.27,-134.91],[234.42,-131.45],[242.12,-127.51],[248.17,-123.73]];
const hedgeLine=[[151.48,-124.23],[151.48,-129.32],[153.19,-130.71],[172,-130.71],[194.71,-130.02]];
const eastLine=[[203.92,-129.72],[210.9,-129.37],[221.58,-128.19],[224,-127.34]];
const lastLine=[[228.08,-126.27],[232.33,-125.12],[241.68,-120.67],[245.65,-118.03]];
const gates=[[[194.71,-130.02],[198.54,-129.89]],[[224,-127.34],[228.08,-126.27]]];
const xuesi=[[110.7,-129.66],[139.82,-129.66]];

export function schoolWalk(k,patch,walk,cross,hatch){
 // 路磚直接收到研究大樓牆腳，中間通道接回原八德道側徑。校內各區地坪沿用原材質。
 patch(walk,[[58.23,-139.6],[140.25,-139.6],[142.355,-137.31],[142.355,-125.08],
  [139.82,-125.08],...xuesi.slice().reverse(),[110.7,-118.26],[109.52,-118.26],[109.52,-115.66],[110.86,-115.66],
  [110.86,-107.89],[104.13,-107.89],[104.08,-124.83],
  [104.08,-126.5],[71.65,-126.5],[71.65,-123.29],[65.6,-123.29],[65.6,-132.88],[58.23,-132.88]],.014);
 patch(walk,[[149.205,-137.31],[151.31,-139.6],...bend,...lastLine.slice().reverse(),
  ...eastLine.slice().reverse(),gates[0][1],...hedgeLine.slice().reverse(),[149.205,-124.23]],.014);
 // 東側門轉角不把車道收成草地。路口黃網與斑馬線各在自己的範圍內。
 for(const s of [-1,1]){
  const x=145.78+s*3.425;
  patch(asphalt,[[x,-139.6],[x+2.105*s,-139.6],[x,-137.31]],.018)
 }
 hatch(145.6,-145.11,7.81,8.91);
 cross(227.06,-138.19,6.24,.395,2.34);
 for(const [[a,b],[c,d]] of gates){
  const w=Math.hypot(c-a,d-b);
  k.flat((a+c)/2,.027,(b+d)/2,w,5.8,'#aaa89d',-Math.atan2(d-b,c-a))
 }
}

function segment(k,[x,z],[a,b]){
 const w=Math.hypot(a-x,b-z),sin=(b-z)/w,cos=(a-x)/w,yaw=-Math.atan2(b-z,a-x);
 const at=(u,d=0)=>[x+u*cos-d*sin,z+u*sin+d*cos];
 function beam(u,y,d,l,h,t,color,r=0){
  const [X,Z]=at(u,d);
  return k.box(X,y,Z,l,h,t,color,r,0,yaw)
 }
 function solid(d,t){
  const [X,Z]=at(w/2,d);
  k.wall(X,Z,w,t,yaw)
 }
 return {w,at,beam,solid,yaw}
}

// 低矮植栽沿用原版的二十面體。直接使用低面數幾何，省去每株的第二套遠景網格。
const leaves=new IcosahedronGeometry(1,0);
function greenery(k,seg,off,size,base){
 const {w,at}=seg,n=Math.max(1,Math.round(w/(size*1.37)));
 for(let i=0;i<n;i++){
  const [x,z]=at(w*(i+.5)/n,off+.08*Math.cos(i*3.7));
  const h=size*((size>.81?1.26:.67)+.29*Math.cos(x*2));
  const m=k.ball(x,base+h*.61,z,size*1.13,h,size*.93,
   (size>.81?['#37654b','#528151','#446c46']:['#598442','#628a41','#729d4d'])[i%3]);
  m.geometry=leaves;m.userData.small=false;m.rotation.y=i*2.64
 }
}

function fence(k,seg){
 const {w,beam,solid}=seg;
 // 與原版相同的前低後高雙排綠籬。鐵欄分段共用兩道橫桿，遠處只保留骨架。
 beam(w/2,.14,0,w+.05,.27,.36,concrete,.014);
 for(const y of [.51,1.72])beam(w/2,y,0,w,.065,.081,iron);
 const n=Math.ceil(w/2.84);
 for(let i=0;i<n;i++)beam(w*i/n,1,0,.128,1.98,.141,iron,.008);
 k.near(75,()=>{
  const m=Math.round(w/.245);
  for(let j=0;j<m;j++)beam((j+.5)*w/m,1.05,0,.048,1.62,.052,iron);
  greenery(k,seg,-.55,.51,.05)
 });
 beam(w/2,.108,-.54,w,.165,.86,'#526d3d');
 greenery(k,seg,1.14,1.11,.14);
 solid(.56,2.48)
}

function slats(k,seg,gate){
 const {w,beam,solid,at,yaw}=seg;
 for(let j=0;j<10;j++)beam(w/2,.211+j*.18,0,w,.154,.141,j%3?wood:'#a58056');
 for(const u of [0,w/2,w])beam(u,1,0,.115,2,.182,iron,.011);
 solid(0,.21);
 if(gate){
  beam(w/2+.18,.99,-.13,.18,.068,.11,iron);
  const [x,z]=at(.76,-.083);
  k.plane(x,1.23,z,1.07,.78,k.paint(256,192,g=>{
   for(const [j,color] of ['#f2efe1','#edd576','#a9d093','#78afbb','#ea937f'].entries()){
    g.fillStyle=color;g.fillRect(0,j*39,256,39);
    g.fillStyle=iron;g.fillRect(14,j*39+12,178-9*j,5);g.fillRect(14,j*39+23,114+j*21,3)
   }
  }),Math.PI+yaw)
 }
}

export function schoolEdge(k){
 const {box,wall,tree,near}=k;
 // 校門碑旁保留樹叢。研究大樓側通道的告示靠學思樓一側，不堵住通道中心。
 along([[60.7,-132.36],[65.38,-132.36]],seg=>{greenery(k,seg,.21,.96,.14);seg.solid(.21,1.22)});
 near(54,()=>{
  const x=109.58,z=-126.84;
  for(const s of [-1,1])box(x,.583,z+s*.227,.817,1.19,.08,iron,.012).rotation.x=s*.338;
  k.plane(x,.59,z-.289,.697,.94,k.paint(128,160,(g,w,h)=>{
   g.fillStyle='#faf6e9';g.fillRect(0,0,w,h);
   g.strokeStyle='#b84e41';g.lineWidth=9;
   g.beginPath();g.arc(64,57,39,0,Math.PI*2);g.moveTo(37,30);g.lineTo(91,84);g.stroke();
   g.fillStyle=iron;g.font='bold 24px sans-serif';g.fillText('禁止停車',15,136)
  }),Math.PI).rotation.set(.338,Math.PI,0,'YXZ')
 });
 wall(109.58,-126.84,.83,.9);

 function along(path,fn){
  for(let i=1;i<path.length;i++)fn(segment(k,path[i-1],path[i]))
 }
 for(const p of [[[60.3,-139.51],[140.25,-139.51],[142.355,-137.31]],
  [[149.205,-137.31],[151.31,-139.51],...bend]]){
  along(p,({beam,w})=>{
   beam(w/2,.049,0,w+.039,.105,.183,curb);
   beam(w/2,.022,-.382,w+.06,.019,.56,'#888987')
  })
 }
 for(const p of [hedgeLine,eastLine,lastLine])along(p,seg=>fence(k,seg));
 for(const p of gates)along(p,seg=>slats(k,seg,true));
 along([gates[0][1],eastLine[0]],seg=>slats(k,seg,false));
 // 學思樓是植栽矮牆，保留通往研究大樓東邊的開口和東側門人行道。
 along(xuesi,seg=>{
  const {w,beam,solid}=seg;
  beam(w/2,.255,0,w,.5,.38,concrete,.021);
  beam(w/2,.527,0,w,.089,.425,'#c6c4b6',.011);
  for(const u of [.15,w-.15])beam(u,.244,2.23,.32,.49,4.63,concrete);
  greenery(k,seg,1.18,.78,.16);
  solid(1,2.33)
 });
 for(const [x,z,h] of [[67.23,-129.1,1.38],[114.1,-127.84,1.19],[123.5,-127.62,.97],[131.5,-127.74,1.31],[137.6,-127.96,1.08],
  [155,-127.44,1.24],[160,-126,.98],[164.8,-127.4,1.37],[173.39,-128.17,1.01],[182.11,-127.96,.9],[189.7,-127.55,1.12],
  [203.38,-127.49,1.31],[211.35,-127.1,1.19],[218.62,-126.81,1.26],[231.6,-122.69,1.31],[237.33,-121.14,1.23],[243.19,-116.9,1.48]])tree(x,z,h);
 // 大樓前臨街植穴。三株既有樹仍由 landscape 的亂數序列決定樹高。
 for(const [a,b,trees] of [[63.35,68.4,[65.57]],[70.61,82.52,[72,76.44]],[84.23,94.03,[87.74,92.65]],
  [96,104.17,[97.29]],[117.34,118.94,[]],[127.37,129.53,[128.44]],[160.46,162.36,[161.33]],
  [176.32,177.47,[176.92]],[185.46,195.11,[187.45,193.54]],[198.53,210.42,[201.68,208.18]]]){
  const x=(a+b)/2,w=b-a,z=-138.16;
  box(x,.088,z,w,.094,1.92,'#73864b',.012);
  wall(x,z,w,1.92);
  for(const u of trees)tree(u,z,.89+.19*Math.cos(u*2),.11);
  near(87,()=>{
   const seg=segment(k,[a,z],[b,z]);
   for(const d of [-.49,.46])greenery(k,seg,d,.517,.1)
  })
 }
 for(const [x,z,s] of [[216.95,-136.31,.96],[222.57,-134.91,1.13],[236.41,-128.65,1.06]]){
  box(x,.087,z,1.73,.11,1.69,'#728947',.012,0,-.39);
  for(const side of [-.39,.39])greenery(k,segment(k,[x-.63,z-.24],[x+.63,z+.24]),side,.44,.12);
  tree(x,z,s,.11)
 }
 // 同一張低對比樹影在無動態陰影時仍讓植栽帶貼地。
 const shade=k.paint(128,128,(g,w,h)=>{
  const grad=g.createRadialGradient(64,64,10,64,64,64);
  grad.addColorStop(0,'rgba(42,63,68,.29)');grad.addColorStop(.57,'rgba(42,63,68,.225)');
  grad.addColorStop(1,'rgba(42,63,68,0)');g.fillStyle=grad;g.fillRect(0,0,w,h)
 },false,true);
 shade.alphaTest=.007;shade.depthWrite=false;
 near(74,()=>{
  for(const x of [65.57,72,76.44,81,87.74,92.65,97.29,101.6,118.2,128.44,161.33,176.92,187.45,193.54,201.68,208.18]){
   k.flat(x+1.11,.055,-136.45,6.6,5.18,shade,x*.37)
  }
 });
 streetFixtures(k)
}
