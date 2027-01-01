/**
 * 一樓車道接騎樓。校安圖的核心、後梯與柱列對齊樓上，車道只留通往各梯的步道。
 * 斜紋柱腳、配管、護欄、地坪與指標為依停車用途補的識別細節。
 */
import { P, SIDE, surface } from './fabric.js';
import { BACK, frontage, door, extinguisher } from './fittings.js';
import { exits, lifts, stairs, sideX, run, turn } from './plan.js';

const h=3.14, yellow='#f2c84b', paint='#f4f4ee', teal='#36877f';

// 只有天花挖出兩座後梯。地坪鋪到兩座梯間底下，避免從回折處往下看穿出建築。
function structure(b){
  const concrete=surface('車道混凝土',256,256,g=>{
    g.fillStyle='#aaa9a2';g.fillRect(0,0,256,256);
    g.fillStyle='#969790';g.fillRect(0,0,1,256);g.fillRect(0,0,256,1);
    for(let i=0;i<320;i++){
      g.fillStyle=i%2?'#b5b3ab':'#a09f97';
      g.fillRect(i*173%256,(i*i*13+47*i)%255,2,1);
    }
  },true,true);
  function bay(x0,x1,z0,z1){
    const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
    b.floor(x,z,w,d,concrete,3.25);
    b.quad(x,h,z,w,d,'#dad7cc',0,SIDE);
  }
  bay(-18.75,18.25,-27.7,-16.05);
  bay(-18.75,-11.7,-16.05,5.92);
  bay(11.7,18.25,-16.05,5.92);
  bay(-7.6,7.6,-16.05,-10.4);
  bay(-18.75,18.25,5.92,15.45);

  for(const z of [-27.6,15.35])b.wall(-.25,z,37,.2,h,'#cfcdc5');
  for(const x of [-18.65,18.15])b.wall(x,-6.125,.2,43.15,h,'#e4e1d7');
  b.wall(0,-2.24,23.4,16.32,h,P.wall);
  // 右前雙梯及左後單梯背牆。單梯後側留出一條橫向通道，接兩座後梯。
  b.wall(11.79,4.98,.18,1.88,h);
  b.wall(lifts[2].x,-18.9,2.58,1,h);
  for(const s of stairs.filter(s=>s.first===1)){
    const x=sideX(s,false);
    b.floor(s.x,s.z+s.dir*(run+turn)/2,4.1,run+turn,concrete,3.25);
    b.box(x,h/2,s.z+.111,1.97,h,.16,'#dbd8cc',.015);
    b.screen(x,s.z+.111,1.97,.16,h);
    b.box(x,.46,s.z+.02,1.96,.92,.03,teal);
    b.box(s.x,3.47,s.z+.025,4.08,.69,.14,P.tile,.012);
  }
  for(const [x,z,w,ry] of [[-11.7,-2.24,16.32,-SIDE],[-2.2,5.92,19,0],[0,-10.4,15.2,BACK],
    [lifts[2].x,-18.4,2.58,0],[-.25,15.25,36.6,BACK],[-.25,-27.5,36.6,0]]){
    const f=frontage(b,x,z,ry);
    f.box(0,.43,.012,w,.86,.024,teal,0);
    f.box(0,.958,.012,w,.072,.024,teal,0);
    f.box(0,.085,.023,w,.17,.046,P.frame,0);
  }
  for(const z of [-9.09,.07,4.76])door(b,-11.74,z,-SIDE,'','',{double:false,wood:'#879798',slit:false});
  extinguisher(b,-11.74,-10.04,-SIDE);
  extinguisher(b,6.9,5.96,0);
}

// 車道轉角防撞柱。四面共用一張防撞墊貼圖。
function column(b,x,z){
  const mat=surface('車道斜紋',128,128,g=>{
    g.fillStyle=P.ink;g.fillRect(0,0,128,128);
    g.fillStyle=yellow;
    for(let i=-128;i<144;i+=64){
      g.beginPath();g.moveTo(0,i);g.lineTo(128,i+128);g.lineTo(128,i+158);g.lineTo(0,i+30);g.fill();
    }
  });
  b.wall(x,z,.76,.76,h,'#e8e4d9',.028);
  b.box(x,.455,z,.802,.91,.802,P.frame,.017);
  b.box(x,2.96,z,1.02,.36,1.02,'#c6c4bc',.025);
  for(const a of [0,SIDE,BACK,-SIDE])frontage(b,x,z,a).plate(0,.47,.404,.789,.79,mat);
}

function railing(b,x,z,endX,endZ,joined){
  const span=Math.hypot(endX-x,endZ-z),n=Math.ceil(span/2);
  const f=frontage(b,(x+endX)/2,(z+endZ)/2,endX===x?SIDE:0);
  f.box(0,.094,0,span,.188,.24,'#bcb8ac',.017);
  // 黃色扶手包住立柱和兩側描邊，避免每根柱頭都切進扶手側面。
  f.box(0,.99,0,span+.108,.093,.108,yellow);
  f.box(0,.553,0,span,.065,.068,P.frame,.005);
  // 每個直角只需一根方柱。沿 z 軸放置時，局部 u 正向指向 -z。
  const start=(endX===x?endZ>z:endX<x)?n:0;
  for(let i=0;i<=n;i++){
    if(joined&&i===start)continue;
    const u=span*(i/n-.5);
    f.box(u,.542,0,.09,.84,.09,P.frame,.007);
    f.box(u,.823,0,.098,.093,.098,yellow,0);
  }
  f.solid(0,0,span+.08,.24,1.05);
}

function barriers(b){
  // 從入口左門柱出發沿後側到右後梯，另一端從右門柱到前雙梯。
  for(const path of [
    [[-18.55,-6.44],[-16.7,-6.44],[-16.7,-23.45],[-5.55,-23.45],[-5.55,-19.65],[11.7,-19.65],[11.7,-16.05]],
    [[-18.55,-2.04],[-16.7,-2.04],[-16.7,10.3],[11.88,10.3],[11.88,5.92]],
    [[-7.6,-16.05],[7.6,-16.05]],
  ])for(let i=1;i<path.length;i++)railing(b,...path[i-1],...path[i],i>1);
}

function entry(b){
  const {x,z}=exits[0],f=frontage(b,x+.05,z,SIDE);
  // 銜接室外原有的玻璃騎樓，門邊以窄窗延續外牆。
  f.box(0,1.3,.062,4.35,2.6,.12,P.frame,.012);
  for(const k of [-1,1]){
    for(const u of [.636,1.7]){
      const width=u<1?1.17:.83;
      f.box(k*u,1.275,.127,width,2.42,.031,'#add3db',0);
      f.plate(k*u,1.124,.146,width,.097,paint);
      f.plate(k*u,1.028,.146,width,.032,teal);
    }
    f.box(k*.199,1.11,.202,.049,.58,.049,P.frame);
    for(const y of [.864,1.356])f.box(k*.199,y,.165,.048,.051,.077,P.frame,0);
    f.box(k*.637,.12,.155,1.175,.19,.04,P.metal);
  }
  f.sign('騎樓出口',0,2.696,.146,1.93,.443,P.green);
  f.solid(0,.087,4.35,.18,2.68);
  for(const u of [-13,-10,-7,-4,4,7,10,13,16]){
    f.box(u,1.59,.023,2.94,2.38,.046,P.frame,0);
    for(const k of [-1,1])f.plate(u+k*.72,1.59,.049,1.39,2.28,'#accbd4');
    f.box(u,1.073,.058,2.92,.058,.035,P.metal,0);
  }

  const board=frontage(b,-11.7,z,-SIDE);
  board.box(0,1.948,.047,4.32,1.608,.097,P.blue);
  board.plate(0,1.743,.096,3.95,.02,'#8fb2cc');
  board.text('1F',-1.472,2.201,.102,.97,.65,yellow);
  board.text('無障礙通路',.453,2.205,.102,2.76,.447);
  board.text('← 樓梯・電梯',-.889,1.452,.102,2.29,.35);
  board.text('電梯 →',1.227,1.452,.102,1.53,.35);
}

function wayfinding(b){
  function strip(x0,x1,z0,z1,color=teal,y=.006){
    b.floor((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,color,1,y);
  }
  // 與地面齊平的導引色帶。電梯前和梯口警示磚留出各自的淨空。
  strip(-15,-13,-22.47,9);
  strip(-13,11.74,7,9);
  strip(-13,-7.17,-22.47,-20.47);
  strip(-9.28,-7.17,-20.47,-19.74);
  strip(-13,9.55,-18.33,-16.65);
  strip(7.48,11.74,6.27,7);
  for(const [x0,x1] of [[-15,-14.92],[-13.08,-13]]){
    strip(x0,x1,-16.65,-5.65,paint,.012);
    strip(x0,x1,-2.83,7,paint,.012);
  }
  strip(-13,11.74,8.92,9,paint,.012);
  strip(-13,7.48,7,7.08,paint,.012);
  strip(-13,-7.17,-22.47,-22.39,paint,.012);
  strip(-13,9.55,-18.33,-18.25,paint,.012);
  for(let i=0;i<6;i++)strip(-18.17+i*.534,-17.91+i*.534,-5.46,-3.02,paint);
  for(const [x,z,ry] of [[-14,-19.98,0],[-14,5.68,BACK],[5.12,8,-SIDE],[-11.46,-21.47,-SIDE]]){
    b.text('↑',x,.016,z,1.05,1.05,ry,paint,-SIDE);
  }

  function hanging(x,z,ry,label,w,back){
    const f=frontage(b,x,z,ry);
    for(const k of [-1,1])f.box(k*w*.39,2.986,0,.047,.31,.047,P.frame,0);
    f.sign(label,0,2.615,0,w,.474,P.green);
    if(back)b.text(back,x-.055*Math.sin(ry),2.615,z-.055*Math.cos(ry),w-.13,.399,ry+BACK);
  }
  hanging(-14,-15.3,0,'↑ 電梯　樓梯 →',3.25,'↑ 騎樓出口');
  hanging(-14,6.97,BACK,'← 電梯',2.05,'↑ 騎樓出口');
  hanging(-12.29,-17.55,SIDE,'← 騎樓出口',2.512,'樓梯 ↑');
  hanging(-12.29,8,SIDE,'騎樓出口 →',2.512,'電梯 ↑');
  hanging(-12.29,-21.47,SIDE,'← 騎樓出口',2.512,'電梯 ↑');
  b.sign('← 電梯',lifts[2].x,1.86,-18.36,1.67,.437,0,P.blue);
  b.sign('停車場',0,1.81,5.96,2.245,.53,0,P.blue);
  b.sign('1F',0,1.836,-10.44,1.18,.72,BACK,P.blue);
}

// 車身沿護欄平行，車位外側保留車道。以車身為準，u 是橫向，v 正向指向車頭。
// 門窗、燈和輪圈都併入樓層原有的色塊批次，不新增材質或貼圖。
function parkedCar(b,x,z,ry,color,hatch){
  const f=frontage(b,x,z,ry);
  const point=(u,y,v)=>{const [a,c]=f.xy(u,v);return [a,y,c];};
  const low=.847,high=hatch?1.428:1.358;
  const width=t=>.814-.059*t,height=t=>low+(high-low)*t;
  const front=t=>1.056-.529*t,rear=t=>hatch?-1.716+.335*t:-1.453+.483*t;
  f.contact(0,0,1.78,3.86,.178,.322);
  f.box(0,.566,0,1.676,.564,3.8,color,.022);
  // 兩側車窗之間的 B 柱從腰線接到車頂，頂端收在車頂板內。
  f.box(0,(.833+high)/2,-.227,1.512,high-.833,.075,P.frame,0);
  f.box(0,high,(front(1)+rear(1))/2,1.545,.076,front(1)-rear(1)+.044,color,.008);
  // 步行仍以護欄為界。鏡頭抬頭時能越過欄杆，分開限制車身和較高的車窗。
  f.screen(0,0,1.78,3.8,.859);
  f.screen(0,(front(0)+rear(0))/2,1.628,front(0)-rear(0),high+.048);
  const wheelY=.305*Math.cos(Math.PI/10);
  for(const k of [-1,1]){
    // 左右兩側的外法線分別朝向負 u 和正 u。每一片都從車外看逆時針繞行。
    const side=(u,c,path)=>{
      const vs=path.map(([v,y])=>point(k*u,y,v));
      b.panel(c,k>0?vs.reverse():vs);
    };
    const windowBand=(d,c,path)=>{
      const vs=path.map(([v,t])=>point(k*(width(t)+d),height(t),v));
      b.panel(c,k>0?vs.reverse():vs);
    };
    windowBand(0,color,[[rear(0),0],[front(0),0],[front(1),1],[rear(1),1]]);
    windowBand(.003,P.ink,[[rear(.052)+.065,.052],[front(.052)-.065,.052],[front(.875)-.065,.875],[rear(.875)+.065,.875]]);
    windowBand(.006,'#416074',[[rear(.09)+.1,.09],[-.27,.09],[-.27,.841],[rear(.841)+.1,.841]]);
    windowBand(.006,'#45687c',[[-.184,.09],[front(.09)-.097,.09],[front(.841)-.097,.841],[-.184,.841]]);
    windowBand(.009,'#7395a5',[[.411,.134],[.491,.134],[.174,.814],[.094,.814]]);
    side(.843,P.frame,[[-.233,.356],[-.216,.356],[-.216,.846],[-.233,.846]]);
    side(.842,P.ink,[[-1.86,.289],[1.86,.289],[1.86,.361],[-1.86,.361]]);
    for(const v of [-1.005,-.021])side(.844,P.frame,[[v-.115,.718],[v+.104,.718],[v+.136,.757],[v-.115,.757]]);
    f.box(k*.889,.966,.794,.233,.119,.159,P.ink,0);
    side(1.008,color,[[.735,.942],[.852,.942],[.852,.998],[.735,.998]]);
    for(const v of [-1.226,1.226]){
      // 十邊輪胎旋轉後兩個最低頂點都貼地。輪軸隨車身方向轉動。
      const [wx,wz]=f.xy(k*.785,v);
      b.add('pipe',wx,wheelY,wz,.61,.201,.61,P.ink,0,ry,0,SIDE);
      side(.889,'#b8c9cf',Array.from({length:8},(_,j)=>{
        const a=Math.PI*(j+.5)/4;
        return [v+.175*Math.cos(a),wheelY+.175*Math.sin(a)];
      }));
      side(.892,'#627480',[[v-.058,wheelY-.058],[v+.058,wheelY-.058],[v+.058,wheelY+.058],[v-.058,wheelY+.058]]);
    }
    // 擋風玻璃依車頂與車腰的位置斜收。尾門分成短尾掀背和轎車兩種輪廓。
    const edge=k>0?front:rear;
    function end(c,a,t,w,d){
      const line=s=>point(s*(width(a)-w),height(a),edge(a)+k*d);
      const top=s=>point(s*(width(t)-w),height(t),edge(t)+k*d);
      const vs=[line(-1),line(1),top(1),top(-1)];
      b.panel(c,k>0?vs:vs.reverse());
    }
    end(color,0,1,0,0);
    end(P.ink,.025,.89,.066,.004);
    end(k>0?'#55798d':'#3d5a71',.078,.85,.095,.009);
    const plate=(u,y,w,h,c,d=.004)=>f.panel([
      [k*(u-w),y-h],[k*(u+w),y-h],[k*(u+w),y+h],[k*(u-w),y+h],
    ],k*(1.9+d),c);
    plate(0,.407,.816,.087,P.frame);
    plate(0,.445,.224,.069,paint,.011);
    if(k>0)plate(0,.671,.348,.071,P.ink);
    else plate(0,.674,.366,.021,P.metal);
    for(const s of [-1,1]){
      plate(.606*s,.674,.197,.097,P.ink);
      plate(.606*s,.674,.174,.074,k>0?'#ffebbf':'#e65547',.008);
    }
    side(.843,'#e65547',[[-1.9,.602],[-1.733,.631],[-1.72,.74],[-1.9,.74]]);
    side(.843,'#f3c767',[[1.781,.61],[1.9,.61],[1.9,.737],[1.758,.713]]);
  }
  // 路邊長格兩端留出進退距離，車道側開口不放輪擋。
  for(const k of [-1,1])b.floor(x+k*2.744,z,.082,2.31,paint,1,.006);
}

function parking(b){
  parkedCar(b,-7.15,11.7,SIDE,'#bb5044',true);
  parkedCar(b,7.47,11.7,SIDE,'#e4e1d4',false);
  parkedCar(b,7.03,-24.19,-SIDE,'#48769a',true);
  for(const x of [-11.65,-2.48,2.48,11.65])column(b,x,-25.91);
  for(const x of [-11.65,-2.48,2.48,12.9])column(b,x,10.74);
  for(const x of [-2.48,2.48])column(b,x,-15.41);
  for(const z of [-11.82,-6.51,-1.99,5.78])column(b,-16.87,z);
  for(const [x,z] of [[-17.71,-7.35],[-17.71,-1.15],[-12.69,10.92],[-10.46,10.92]]){
    b.box(x,.046,z,.44,.092,.44,P.frame,.009);
    for(const [y,d,c] of [[.203,.32,'#e65a36'],[.38,.216,paint],[.499,.145,'#e65a36']]){
      b.add('pot',x,y,z,d,d*.8,d,c,.01,0,BACK);
    }
  }
}

function services(b){
  // 主管從後牆沿騎樓走到前廊，在轉角接彎頭。後側橫管由電梯井道牆接至對面外牆。
  // 管頂低於橫梁底緣，吊架貼住天花。
  const bendX=-16.03,bendZ=9.72,py=2.736;
  for(const k of [-1,1]){
    const x=bendX+k*.157,z=bendZ-k*.157,rear=-19.12-k*.157;
    const r=k===1?.088:.062,c=k===1?'#bd5846':P.metal;
    b.rod(x,py,-27.6,x,py,z,r,c,.005);
    b.rod(x,py,z,18.15,py,z,r,c,.005);
    b.rod(-7,py,rear,18.15,py,rear,r,c,.005);
    b.add('ball',x,py,z,r*2.18,r*2.18,r*2.18,c);
  }
  for(const [x,z,len,ry] of [[bendX,bendZ,34.18,SIDE],[-7,-19.12,25.15,SIDE],[bendX,-27.6,37.32,0]]){
    const f=frontage(b,x,z,ry);
    for(let off=1.22;off<len-.48;off+=3.56){
      f.box(0,py-.107,off,.647,.056,.078,P.frame,.005);
      f.box(-.157,py-.071,off,.102,.031,.071,P.frame,0);
      for(const k of [-1,1])f.box(k*.302,2.885,off,.037,.521,.044,P.frame,0);
    }
  }
  function tubes(x,z,ry=0){
    const f=frontage(b,x,z,ry);
    f.box(0,3.081,0,2.035,.118,.384,'#9fa4a1');
    for(const k of [-1,1])f.box(0,3.003,k*.093,1.938,.061,.093,'light',0);
  }
  for(const z of [-19.42,-12.47,-8.38,-4.24,.08,4.4])tubes(-14,z,SIDE);
  for(const x of [-9,-4,1,6,10])tubes(x,8);
  for(const x of [-5.33,0,5.33,10])tubes(x,-17.62);
  tubes(-8.22,-21.47);
  for(const x of [-11.66,-2.48,2.48,12.9]){
    b.box(x,2.997,10.675,.65,.286,9.51,'#c6c4bc',.022);
  }
  for(const z of [-25.91,10.74])b.box(-.25,2.984,z,36.6,.312,.54,'#c6c4bc',.021);
  b.box(0,2.984,-15.4,15.2,.312,.54,'#c6c4bc',.021);
}

export function drive(b){
  structure(b);
  barriers(b);
  entry(b);
  wayfinding(b);
  parking(b);
  services(b);
}
