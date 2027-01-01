/**
 * 沿二樓窗下繞中庭。深色窗框上緣做成實體分段拱，後方角窗凸入花園；
 * 左右兩道落地門各通往同一條庭園步道。
 */
import { DoubleSide, Object3D } from 'three';
import { basic } from '../../../render/kit.js';
import { P, SIDE, surface } from './fabric.js';
import { ceiling, tile, frontage, octagonalFrame, drink, fluorescent, door, notice, flier, extinguisher, BACK } from './fittings.js';
import { ID, gardenSteps, H, stairs, cornerAt } from './plan.js';
import { gardenFlight } from './staircases.js';
import { garden } from './garden.js';

// 走廊一面是粉刷牆，庭內見到的是較冷的灰色小口磚和深色拱框。
const brickGrid={col:1.906,row:1.749,offset:.008};
function facing(){
  return surface('中庭灰磚',128,128,g=>{
    g.fillStyle='#848b8e';g.fillRect(0,0,128,128);
    for(let j=0;j<16;j++)for(let i=0;i<6;i++){
      g.fillStyle=['#a9b4bc','#b2babe','#a9b2b7','#adb7bc'][(i+3*j+j*i)%4];
      g.fillRect(i*32+(j%2)*16-32,j*8,31,7);
    }
  });
}
function glassBay(b,side,z,w,gate=false){
  const x=side*4.65,ry=side*SIDE;
  const f=frontage(b,x,z,ry),span=w-.30,rad=span/2;
  const face=(u,y,width,height,d)=>{
    const [px,pz]=f.xy(u,-d);
    // 以整面廊牆為原點，牆面分段後磚縫仍然接得起來。
    const {col,row,offset}=brickGrid;
    const u0=(side*pz-width/2)/col,v0=(y-height/2+offset)/row;
    b.quad(px,y,pz,width,height,facing(),-ry,0,[u0,v0,u0+width/col,v0+height/row]);
  };
  for(const i of [-1,1]){
    f.box(i*(w/2-.073),1.641,0,.148,3.293,.302,P.wall,.009);
    f.box(i*rad,1.354,0,.069,2.689,.116,P.frame,.005);
    face(i*(w/2-.073),1.641,.147,3.282,.163);
  }
  f.box(0,2.227,0,span,.093,.117,P.frame);
  // 牆底落在斜框內，從走廊與中庭兩面仰看都不露白。弧形窗框每段只留
  // 外角接到下一段所需的長度，深色框本身收邊，不再逐段放大描邊。
  const n=10,thick=.087;
  const arc=Array.from({length:n},(_,i)=>{
    const a=Math.PI*i/n,d=Math.PI*(i+1)/n;
    const u=-Math.cos(a)*rad,v=-Math.cos(d)*rad;
    const lo=2.245+.553*Math.sin(a),hi=2.245+.553*Math.sin(d);
    return {u,v,lo,hi,t:Math.atan2(hi-lo,v-u)};
  });
  for(let i=0;i<n;i++){
    const {u,v,lo,hi,t}=arc[i],c=Math.cos(t);
    const l=i?thick*.5*Math.tan((arc[i-1].t-t)*.5)+.0002:.021;
    const r=i<n-1?thick*.5*Math.tan((t-arc[i+1].t)*.5)+.0002:.021;
    const shift=(r-l)*.5;
    f.box((u+v)/2+shift*c,(lo+hi)/2+shift*Math.sin(t),0,
      Math.hypot(v-u,hi-lo)+l+r,thick,.286,P.frame,0,t);
    // 以垂直於窗框的距離量牆角。斜率較大的段落才拆成兩塊。
    const count=Math.max(1,Math.ceil(Math.abs(hi-lo)*c/(thick-.007)));
    for(let j=0;j<count;j++){
      const left=u+(v-u)*j/count-(i===0&&j===0?.0045:0);
      const right=u+(v-u)*(j+1)/count+(i===n-1&&j===count-1?.0045:0);
      const bottom=lo+(hi-lo)*(j+.5)/count;
      f.box((left+right)/2,(bottom+3.2535)/2,0,right-left,3.2535-bottom,.268,P.wall,0);
      face((left+right)/2,(bottom+3.2365)/2,right-left,3.2365-bottom,.137);
    }
  }
  if(gate){
    // 玻璃門已推至兩旁。留一整段能步行的開口，門上緣才有玻璃。
    b.overhang(x,z,.286,span,2.18);
    f.box(0,2.52,0,span,.55,.02,'glass',0);
    for(const i of [-1,1]){
      f.box(i*(rad-.111),1.097,-.038,.222,2.181,.035,'glass',0);
      f.box(i*(rad-.199),1.089,-.032,.046,2.177,.061,P.frame);
      f.box(i*(rad-.233),1.137,.012,.033,.464,.14,P.metal);
      f.solid(i*(rad-.019),0,.436,.228,2.274);
    }
    f.sign('中庭',0,2.521,.079,.784,.299,P.green);
    for(const k of [-1,1])f.box(k*.35,2.521,.022,.053,.169,.044,P.frame);
    // 共用正面的牌體。反面文字貼在玻璃與背板之間，避開兩個固定扣。
    b.text('2F 走廊',x+side*.027,2.521,z,.582,.159,-ry,'#fffdf7');
    f.box(0,.015,0,span,.027,.182,P.metal);
    b.stations.push({name:'中庭',x:x+side*1.12,z,ry});
    return;
  }
  f.box(0,.297,0,span,.604,.276,P.wall,.01);
  f.box(0,.611,0,span+.08,.081,.369,'#9a938c');
  f.box(0,.092,.138,w,.178,.057,'#60544a');
  f.box(0,1.708,0,span,2.107,.026,'glass',0);
  f.solid(0,0,w,.369,3.32);
  for(const i of [-1,1])f.box(i*span/6,1.433,0,.056,1.608,.097,P.frame);
  face(0,.297,span,.597,.15);
}

// 後方只有這一處轉折。凸窗兩端仍可從樓梯口直接走到後排門面。
// 霧面窗貼是一張平面。厚玻璃仍保留分開的前後兩面。
const frost=basic({color:'#d8e4e3',transparent:true,opacity:.58,side:DoubleSide,depthWrite:false,forceSinglePass:true});
function bay(b){
  for(const side of [-1,1]){
    const x=side*3.45;
    b.wall(x,-19.41,2.4,.14,3.4,'#ece6d6');
    const f=frontage(b,side*1.986,-19.075,side*Math.PI*.25);
    f.box(0,1.572,0,1.002,3.127,.032,'glass',0);
    for(const y of [.076,2.16,3.095])f.box(0,y,0,1.037,.075,.117,'#757369');
    f.box(.47*side,1.556,0,.101,3.112,.109,P.frame);
    for(let k=0;k<4;k++)b.solid(side*(1.658+.171*k),-18.772-.175*k,.222,.217,3.18);
  }
  b.solid(0,-18.752,3.328,.123,3.148);
  b.box(0,1.57,-18.75,3.324,3.141,.032,'glass');
  b.quad(-.389,1.084,-18.777,.725,2.078,frost,BACK);
  b.box(-.699,1.098,-18.839,.027,.353,.071,'#7c8083');
  for(const h of [.974,1.222])b.box(-.699,h,-18.796,.025,.035,.091,'#7c8083');
  for(const x of [-1.628,-.796,0,.796,1.628])b.box(x,1.565,-18.75,.064,3.138,.092,'#777668');
  for(const y of [.063,2.168,3.106])b.box(0,y,-18.75,3.422,.081,.116,'#747163');
  b.floor(0,-19.046,4.654,.723,tile(),2.282,.016);
  ceiling(b,0,-19.036,4.698,.737);
  b.box(0,2.945,-18.697,3.473,.4,.177,'#b8b1a9');
  b.stations.push({name:'中庭後窗',x:0,z:-20.819,ry:BACK});
}

export function yardGates(b,n){
  for(const s of gardenSteps){
    if(n===2)gardenFlight(b,s,facing(),brickGrid);
    for(const side of [-1,1])b.solid(s.x+side*.916,s.z-s.length/2,.121,s.length,.99,0,false);
  }
}

const doorCut=.407,sill=.054,doorLip=.096;
// 兩側和四個角共用斜接頂點。截面向門洞內折，從側面看不會露出長條的方頭。
function octagonalTrim(b,f,w,h,span){
  const shape=(margin)=>{
    const half=w*.5-margin,bottom=sill+margin,top=h-margin;
    const cut=doorCut-margin*(2-Math.SQRT2);
    return [[-half,bottom+cut],[cut-half,bottom],[half-cut,bottom],[half,bottom+cut],
      [half,top-cut],[half-cut,top],[cut-half,top],[-half,top-cut]];
  };
  // 用完整的門面繞出八角孔，門楣、牆角和兩側不再混用兩種受光方式。
  const opening=shape(0),lip=shape(doorLip),edge=span/2;
  const outside=[[-edge,0],[edge,0],[edge,H],[-edge,H]];
  const point=([u,y],v)=>{const [x,z]=f.xy(u,v);return [x,y,z];};
  for(let i=0;i<8;i++){
    const k=(i+1)%8,a=outside[i>>1],d=outside[k>>1];
    f.panel(a===d?[a,opening[k],opening[i]]:[a,d,opening[k],opening[i]],.095,P.wall);
    // 從飾條折到玻璃，斜看四個接點也有一段連續的內緣。
    b.panel('#626963',[point(lip[i],.108),point(lip[k],.108),point(lip[k],-.033),point(lip[i],-.033)]);
  }
  const band=(a,b,v,color)=>{
    const outer=shape(a),inner=shape(b);
    for(let i=0;i<8;i++){
      const k=(i+1)%8;
      f.panel([outer[i],outer[k],inner[k],inner[i]],v,color);
    }
  };
  band(-.045,doorLip,.108,P.frame);
  band(-.034,.081,.111,'#777973');
  band(-.031,-.011,.113,'#b9b5a7');
}

// 16:40 左後梯旁八角門和 17:02 右後廊盡端的玻璃雙門。保留關閉的門扇和室外借景，
// 不從門面推定能進入的區域。深窗洞厚度和金屬框都能從走廊側面看見。
function sideDoors(b,x,z,ry,span,octagon){
  const f=frontage(b,x,z,ry),w=octagon?3.124:2.977,half=w*.5,h=octagon?2.482:2.736;
  // 單獨包住凸出的推板，側窗和門扇能貼近實際的橫框。
  f.solid(0,.044,span,.12,H);
  f.solid(0,.137,.514,.119,1.188);
  f.box(0,(H+h)/2,0,span,H-h,octagon?.185:.194,P.wall,octagon?0:.011);
  f.box(0,.061,-.444,w,.122,.991,'#cdc5b1');
  f.box(0,h-.036,-.444,w,.112,.991,'#e2dfd4');
  // 西門的亮處在右邊，東門從右上方探入樹冠。遠處的校樹隔著外廊欄杆。
  f.plate(0,h*.5,-.962,w,h,octagon?'#e1f3f7':'#d7edf5');
  // 遠處輪廓依明暗推估。兩層山稜的前方留一道淺色矮牆，欄杆則靠近門扇。
  const ridge=(profile,v,tint)=>{
    const step=w/(profile.length-1);
    for(let i=1;i<profile.length;i++){
      const a=-half+(i-1)*step,d=a+step;
      f.panel([[a,.12],[d,.12],[d,profile[i]],[a,profile[i-1]]],v,tint);
    }
  };
  ridge(octagon?[1.78,1.84,1.703,1.61,1.655,1.84,1.785,1.9]:
    [1.88,1.783,1.849,1.62,1.58,1.74,1.837],-.951,'#b5d3ce');
  ridge(octagon?[1.37,1.49,1.295,1.173,1.272,1.221,1.307]:
    [1.31,1.175,1.248,1.348,1.322,1.507,1.427],-.937,'#98bca6');
  f.plate(0,.464,-.919,w,.926,'#dedecb');
  f.plate(0,.867,-.909,w,.034,'#b6bdab');
  const crown=[[.113,-.183,.664,.493],[.267,.081,.813,.671],[.131,.23,.677,.534],
    [.514,-.074,.56,.393],[.401,.299,.685,.441],[.637,.2,.379,.263]];
  for(const k of [-1,1]){
    f.box(k*(w+span)/4,h*.5,-.432,(span-w)*.5,h,1.049,P.wall,octagon?0:.008);
    const near=k===(octagon?-1:1),size=near?(octagon?.875:1.065):.564;
    const trunk=k*(near?1.324:1.286),y=near?(octagon?1.784:1.706):h-.517;
    const lean=k*(near?.123:.033);
    const treetop=trunk-(y-.104)*Math.tan(lean)*.5;
    f.box(trunk,(y+.104)*.5,-.763,.106,(y-.104)/Math.cos(lean),.101,'#8a7455',0,lean);
    f.box(treetop-k*.091*size,y-.228*size,-.738,.057,.527*size,.082,'#806a4b',0,k*.54);
    for(let i=0;i<(near?6:3);i++){
      const [du,dy,a,d]=crown[i],[px,pz]=f.xy(treetop-k*du*size,-.739+.032*i);
      b.add('leaf',px,y+dy*size,pz,a*size,d*size,.224,
        ['#5a9159','#74ad64','#86b951','#7fba61','#a5ce68','#9dc866'][i],0,ry,.12,k*(.29-.137*i));
    }
    const rise=octagon?sill:0,cut=octagon?doorCut:0;
    f.box(k*(half-.038),(h+rise)/2,0,.079,h-rise-2*cut,.169,P.frame);
    f.box(k*.88,(h+rise)/2,.043,.076,h-rise,octagon?.108:.139,P.metal);
    f.box(k*.049,1.121+rise*.5,.048,.073,2.242-rise,.11,'#707e7f');
    f.box(k*.132,1.048,.137,.25,.279,.119,P.frame);
    f.plate(k*.132,1.048,.198,.206,.241,'#a6a79d');
    f.plate(k*.07,1.048,.2,.033,.194,'#6c716f');
    for(const y of [.96,1.137])f.plate(k*.209,y,.2,.012,.012,P.frame);
    if(octagon){
      // 玻璃壓紋兩端收到實際的框邊。斜角處按內框分別裁上下兩個端點。
      const outer=half-doorLip,bend=outer-(cut-doorLip*(2-Math.SQRT2));
      const limit=y=>Math.min(outer,bend+Math.min(y-sill,h-y)-doorLip);
      const lower=u=>sill+doorLip+Math.max(0,u-bend);
      const rib=(points,v)=>f.panel(k>0?points:points.map(([u,y])=>[-u,y]).reverse(),v,'#a8b8b3');
      for(let j=0;j<9;j++){
        const lo=.4465+j*.201,hi=lo+.013;
        rib([[.918,lo],[limit(lo),lo],[limit(hi),hi],[.918,hi]],-.008);
      }
      for(const u of [1.086,1.266]){
        const l=u-.0075,r=u+.0075;
        rib([[l,lower(l)],[r,lower(r)],[r,2.228],[l,2.228]],-.005);
      }
    }
  }
  if(octagon)octagonalTrim(b,f,w,h,span);
  f.box(0,h*.5,-.016,w,h,.03,'glass',0);
  for(const y of [.122,1.047,2.228,h-.044]){
    const inset=octagon?Math.max(0,doorCut-Math.min(y-sill,h-y))+.023:0;
    f.box(0,y,.046,w-inset*2,.088,.116,'#777d79');
  }
  if(octagon){
    for(let j=-3;j<=3;j++)f.plate(j*.318,.564,-.445,.034,.902,'#b8c1b8');
    f.plate(0,.166,-.437,w-.366,.087,'#a4b1a7');
  }
  f.box(0,1.043,-.464,w,.062,.067,'#e3dfcf');
  for(const k of [-1,1])f.box(k*(half-.213),.568,-.464,.079,1.014,.08,'#dedbc8');
  if(!octagon){
    f.box(0,2.878,.106,.604,.199,.113,P.green);
    f.plate(0,2.877,.167,.412,.052,'#a2ead5');
  }
}

// 10 種原創瓶罐。兩排共用字牌圖版右下角的 120×88 像素，輪廓外為櫃底色。
function drinks(g){
  const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const dot=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
  const leaf=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,3,1.6,r,0,Math.PI*2);g.fill();};
  const dark='#3e4153',paper='#fff4d8',steel='#bfd3ca';
  const labels=['#397e54','#cd4a38','#497ea9','#e3a231','#f0d793','#9b302e','#498e9d','#366974','#563b37','#79913a'];
  for(const [i,c] of labels.entries()){
    g.save();g.translate(24*(i%5),44*Math.floor(i/5));fill('#f2ead7',0,0,24,44);
    const can=i>=5,h=can?12:10,s=can?2:3;
    const body=[dark,'#b53b30','#abd6d4','#eca147','#ecdfaf'][i]||c;
    if(!can){
      fill(dark,8,1,8,9);fill(steel,9,3,6,6);
      fill(c,8,1,8,4);fill(paper,9,1,4,1);fill(dark,6,8,12,6);fill(body,7,9,10,5);
    }else fill(dark,4,10,16,32);
    fill(dark,s,h,24-s*2,42-h);fill(body,s+1,h+1,22-2*s,40-h);
    fill(steel,5,41,14,1);fill(c,s+1,15,22-2*s,21);
    if(can)fill(steel,4,11,16,2);
    fill('#fff7dc',s+1,16,22-2*s,1);fill('#30254565',16,14,5-s,26);
    switch(i%5){
      case 0:
        dot(paper,12,26,6);leaf('#2f6843',13,24,-.8);leaf('#609953',10,27,.7);break;
      case 1:
        g.strokeStyle=paper;g.lineWidth=3;g.beginPath();g.moveTo(4,31);
        g.bezierCurveTo(11,30,9,22,20,22);g.stroke();dot('#ffcf53',14,30,2);break;
      case 2:
        g.fillStyle=paper;g.beginPath();g.moveTo(4,30);g.lineTo(10,20);
        g.lineTo(14,26);g.lineTo(16,23);g.lineTo(20,30);g.fill();fill('#69bcbc',5,30,14,2);break;
      case 3:
        dot(paper,12,27,6);dot(can?'#af7549':'#dc6935',12,27,4);leaf('#2f6843',14,21,-.4);break;
      default:
        fill(can?'#305338':'#733c2f',5,21,14,12);
        for(let j=0;j<3;j++)leaf('#f7ce69',10+(j%2)*4,24+3*j,(j%2?-.72:.72));
    }
    fill('#fffbe575',s+1,h+3,2,23);fill('#fff4da',7,35,10,1);g.restore();
  }
}

// 取物口裡的茶罐與二樓原有圓柱合批。待機時整罐藏在櫃體內，
// 按下後沿斜槽滾到銀色托盤。只有這半秒要更新五段圓柱的位置。
function dispenser(b,f){
  const can=[[-.084,.011,.087,'#dce3d6'],[-.046,.067,.093,'#27634e'],
    [.002,.029,.093,'#f4d486'],[.048,.063,.093,'#27634e'],[.084,.01,.087,'#e7e6d5']];
  const [x,z]=f.xy(0,0);
  const motion=b.movingParts('disc',()=>{
    for(const [dx,w,d,c] of can)b.add('disc',x+dx,.526,z-.336,d,w,d,c,0,0,0,SIDE);
  });
  const tmp=new Object3D();
  let t=0;
  const draw=()=>{
    const u=Math.min(1,t/.36),v=Math.min(1,Math.max(0,t-.36)/.152);
    const y=.517-.113*u*u+.016*4*v*(1-v),depth=.336+.213*u*u+.009*v;
    can.forEach(([offset,w,d],i)=>{
      tmp.position.set(x+offset,y,z-depth);
      tmp.rotation.set((depth-.336)/.0465,0,SIDE);
      tmp.scale.set(d,w,d);tmp.updateMatrix();tmp.matrix.toArray(motion.matrices,i*16);
    });
  };
  return {
    start(reduce){t=reduce?.512:0;draw();motion.active=true;},
    get ready(){return t>=.512;},
    step(dt){if(t<.512&&dt>0){t=Math.min(.512,t+dt);draw();}},
    reset(){motion.active=false;t=0;},
  };
}

// 二樓舊圖的左後梯靠前一格，影片 16:40 可見飲料機、八角門、門旁梯間腰牆。
function westBay(b){
  b.floor(-9.671,-8.473,4.111,4.012,tile(),2.282);
  ceiling(b,-9.668,-8.473,4.126,4.017);
  b.wall(-9.641,-6.391,4.274,.201,H);
  b.box(-9.641,.084,-6.507,4.212,.167,.043,'#605045');
  b.box(-9.628,.007,-10.212,4.108,.013,.238,'#9d9084');
  b.box(-11.452,.0065,-8.363,.223,.014,3.456,'#9d9084');
  b.box(-7.626,3.049,-8.473,.157,.204,4.034,'#605045');
  b.box(-9.689,3.093,-10.331,4.075,.101,.093,'#605045');
  b.box(-9.689,3.093,-6.611,4.075,.101,.093,'#605045');
  b.box(-11.615,3.093,-8.473,.086,.101,3.688,'#605045');
  fluorescent(b,-9.841,-8.391);
  sideDoors(b,-11.798,-8.462,SIDE,4.061,true);
  const f=frontage(b,-8.491,-6.939,BACK);
  f.solid(0,.088,1.137,1.044,1.964);
  b.contact(-8.491,-6.969,1.157,.896,.12,.242);
  f.box(0,1.029,0,1.126,1.86,.856,'#b53838',.018);
  f.box(0,.066,.023,1.078,.132,.858,P.frame,.008);
  const art=surface('飲料小樣',120,88,drinks);
  f.box(0,1.412,.424,1.025,.899,.066,'#f2ead7',.008);
  f.box(0,.455,.439,.751,.239,.065,'#302e3b');
  f.plate(0,.471,.473,.694,.153,'#5c6064');
  f.plate(0,.513,.476,.663,.019,'#929898');
  f.plate(0,.404,.476,.574,.019,'#40454e');
  f.box(0,.344,.516,.746,.027,.182,P.metal,0);
  f.box(0,.357,.601,.746,.042,.014,'#585b67',0);
  for(const u of [-.363,.363])f.box(u,.39,.516,.019,.077,.18,'#7f888e',0);
  b.dispenser=dispenser(b,f);
  f.box(.306,.798,.452,.372,.205,.073,'#435361',.005);
  f.plate(.23,.829,.493,.175,.078,'#1a3442');
  f.text('冷飲',.23,.829,.497,.157,.068,'#96fcda');
  f.plate(.405,.827,.493,.104,.081,'#b8b7ae');
  f.plate(.405,.827,.495,.013,.062,'#28253a');
  f.plate(.233,.745,.493,.164,.032,'#aebebf');
  f.plate(.407,.747,.493,.063,.032,'#dc7346');
  f.box(-.422,.768,.436,.094,.14,.034,P.metal,0);
  const [dx,dz]=f.xy(-.422,.456);
  b.lamp(dx,.773,dz,.06,.066,BACK,ID+'-tea');
  f.text('茶籤',-.229,.778,.434,.206,.084,'#ffdfa3');
  f.text('取物',0,.635,.434,.286,.069,'#f8e4cb');
  const rows=[[0,0,2,2,3,4],[1,1,5,6,8,8],[9,9,7,7,4,3]];
  for(const [r,row] of rows.entries()){
    const y=1.005+.282*(2-r);
    f.box(0,y+.007,.458,.984,.066,.046,'#999c9f',0);
    for(const [i,k] of row.entries()){
      const u=(i-2.5)*.159,v=k<5?.5:0,l=k%5/5;
      f.plate(u,y+.15,.46,.114,.209,art,[l+.003,v+.005,l+.197,v+.495]);
      f.plate(u,y+.004,.483,.104,.035,'#495260');
      f.plate(u,y+.008,.485,.078,.018,'#acf0d0');
    }
  }
  // 實景紅色側版從走廊最先映入眼簾。用山稜、茶葉與實際會滾出的綠罐替代商業廣告。
  const m=frontage(b,-7.928,-6.939,SIDE);
  m.plate(0,1.076,.005,.788,1.52,'#a82f32');
  const face=(poly,v,tint)=>m.panel(poly,v,tint);
  const cream='#fff1ca',green='#1c614c';
  // 山與夕陽。輪廓按正面逆時針順序接合。
  face(Array.from({length:18},(_,k)=>[.064+Math.cos(k*Math.PI/9)*.285,1.282+Math.sin(k*Math.PI/9)*.285]),.008,'#ed9c48');
  face([[-.394,.557],[.394,.557],[.394,.862],[-.394,1.251]],.011,'#762536');
  face([[-.394,.444],[.394,.444],[.394,1.161],[-.394,.87]],.014,'#5c2839');
  face([[-.394,.523],[.394,.611],[.394,.691],[-.394,.603]],.016,cream);
  m.text('茶籤',0,1.701,.009,.565,.19,cream);
  const leaf=(x,y,a,w,h,c,v)=>{
    const co=Math.cos(a),si=Math.sin(a);
    face([[-1,0],[-.4,-.76],[.28,-.85],[1,0],[.5,.66],[-.14,.88]]
      .map(([u,t])=>[x+co*u*w-si*t*h,y+si*u*w+co*t*h]),v,c);
  };
  leaf(-.187,1.202,-.74,.212,.083,green,.018);
  leaf(-.229,.942,-.33,.164,.087,'#78aa56',.019);
  leaf(.218,1.237,.85,.21,.072,'#315749',.017);
  leaf(.247,1.016,.42,.147,.067,'#adc769',.018);
  const stripe=(y,w,h,v,c)=>{
    const s=.315,t=.949;
    face([[-w,-h],[w,-h],[w,h],[-w,h]].map(([a,b])=>[.016+t*a+s*(y+b),1.098-s*a+t*(y+b)]),v,c);
  };
  stripe(0,.157,.343,.02,'#183d3a');
  stripe(0,.139,.33,.022,green);
  for(const k of [-1,1]){
    stripe(k*.334,.129,.022,.024,cream);
    stripe(k*.279,.138,.008,.024,'#f2b74f');
  }
  stripe(-.016,.14,.083,.024,'#f3c558');
  leaf(.021,1.058,-.42,.056,.027,green,.027);
  leaf(-.024,1.092,.75,.036,.019,'#45754c',.028);
  stripe(.123,.082,.016,.024,cream);
  stripe(.176,.071,.008,.024,cream);
}

// 影片 17:08 至 17:12 的設備門。門扇、告示、兩側滅火器貼著原有走廊牆。
function eastCabinet(b){
  const x=7.515,z=-12.523,f=frontage(b,x,z,-SIDE);
  f.solid(0,.058,1.901,.132,2.375);
  f.box(0,1.176,.031,1.885,2.352,.075,P.frame,.011);
  for(const side of [-1,1]){
    f.box(side*.455,1.124,.076,.893,2.238,.066,'#b4bdbe');
    f.box(side*.049,1.048,.121,.056,.196,.076,'#565647');
    f.box(side*.459,1.691,.114,.584,.724,.025,'#a93736',.002);
    for(const off of [-1,1])extinguisher(b,x, z+side*1.378+off*.175,-SIDE,off===side,.337);
  }
  for(const [u,line] of [[.577,'高壓危險'],[.333,'請勿靠近']]){
    for(let k=0;k<4;k++)f.text(line[k],u,1.927-k*.157,.133,.16,.143,'#fff5e9');
  }
  f.text('CAUTION',-.459,1.778,.133,.514,.16,'#fff5e9');
  f.text('HIGH VOLTAGE',-.459,1.596,.133,.514,.162,'#fff5e9');
}

// 後側單部電梯有獨立井道，從兩側接近樓梯的路都留在它前方。
export function westWell(b){
  b.wall(-8.335,-18.83,2.494,1.137,H,'#777876');
  b.box(-8.322,.134,-18.24,2.493,.26,.087,'#655b52');
}
export function ring2(b){
  garden(b);yardGates(b,2);westBay(b);eastCabinet(b);
  for(const side of [-1,1]){
    const mid=side*6.133,x=side*7.595,dir=-side*SIDE;
    b.floor(mid,-9.7,2.966,19.4,tile(),2.282);
    ceiling(b,mid,-9.703,2.965,19.397);
    const stair=stairs[side>0?2:1],corner=cornerAt(stair,2),foot=stair.z,knee=foot+corner.length;
    b.box(side*7.215,.01,knee*.5,.443,.019,-knee,'#998978');
    b.box(side*7.123,.009,knee+.14,.753,.016,.28,'#887766');
    b.box(side*(corner.edge-.076),.009,(foot+knee)*.5,.156,.016,knee-foot,'#887766');
    b.box(side*9.212,.009,foot-.078,5.058,.016,.156,'#887766');
    b.box(side*4.95,.009,-13.996,.261,.018,10.668,'#918376');
    // 壓條與天花交接時，讓朝走廊及朝下的長面在篩選前後都沿用原三角形順序。
    for(const k of [4.738,7.442]){
      const towardX=side*k<mid;
      b.box(side*k,3.097,-9.71,.179,.143,19.376,'#604d40',.007,0,towardX?Math.PI:0,towardX?0:Math.PI);
    }
    for(let j=0;j<4;j++)fluorescent(b,mid,-2.414-4.622*j);
    // 窗格在第一個轉門左右收尾，樑柱留在窗與窗之間。
    for(const [z,w] of [[-1.498,2.996],[-4.573,3.154],[-7.4,2.5],[-10.416,3.532],[-13.95,3.536],[-17.559,3.682]])
      glassBay(b,side,z,w,z===-7.4);
    const wallEnd=side>0?-10.487:-6.377;
    b.wall(x,wallEnd/2,.216,-wallEnd,H);
    b.box(x-side*.108,.099,wallEnd/2,.063,.198,-wallEnd,'#5f4e42');
    b.box(x-side*.108,.099,(knee-10.489)/2,.063,.198,-10.489-knee,'#5f4e42');
    b.floor(side*9.662,-17.725,4.096,3.35,tile(),2.282);
    ceiling(b,side*9.65,-17.723,4.113,3.354);
    b.wall(side*11.823,-17.726,.263,3.353,H);
    fluorescent(b,side*10.135,-17.318,false);
    b.box(side*9.693,3.269,-16.161,4.176,.369,.19,P.wall,.014);
    if(side>0)notice(b,x-side*.127,-5.596,dir,1.281,'#893f3d');
    // 各側茶水、洗手間的入口只見門面。
    door(b,x-side*.107,-2.422,dir,'洗手間','',{double:false,slit:false,wood:'#cbbeaa'});
    for(const k of [-1,1])b.box(side*6.247+k*.507,3.003,-15.902,.024,.285,.024,P.frame);
    b.box(side*4.85,2.979,-19.42,.393,.27,.218,'#c2bbad');
  }
  // 後排門洞以影片 17:38 導覽牌的圖向對回正門，左起是哺乳、媒體、校務研究。
  b.floor(0,-21.124,23.658,3.45,tile(),2.282);
  ceiling(b,0,-21.124,23.661,3.45);
  for(const x of [-9.8,-4.84,0,4.84,9.8])fluorescent(b,x,-21.115,false);
  b.wall(0,-22.953,23.899,.214,H);
  b.box(0,.095,-22.814,23.69,.191,.063,'#604f43');
  for(const side of [-1,1]){
    if(side>0){
      sideDoors(b,11.841,-21.182,-SIDE,3.58,false);
      b.wall(9.354,-19.434,4.981,.184,H);
      b.wall(7.231,-18.848,.421,1.25,H);
      extinguisher(b,10.32,-22.84,0);
    }else{
      b.wall(-11.841,-21.182,.177,3.58,H);
      door(b,-11.738,-21.164,SIDE,'','',{wood:'#bbc6bd',slit:false});
    }
  }
  westWell(b);
  door(b,-6.192,-22.833,0,'哺（集）乳室','160214',{wood:'#b29f88',slit:false});
  door(b,-3.16,-22.833,0,'媒體接待室','160213',{double:false,wood:'#a57852'});
  door(b,5.36,-22.833,0,'校務研究辦公室','160206',{wood:'#905931'});
  notice(b,7.976,-22.819,0,1.919);
  b.box(-7.88,1.523,-22.831,.516,.844,.038,P.frame);
  flier(frontage(b,-7.88,-22.808),0,1.523,0,.498,2);
  b.sign('←  樓梯',-6.247,2.72,-15.902,1.367,.308,0,'#e7e4d9',P.green);
  b.sign('樓梯  →',6.247,2.72,-15.902,1.367,.308,0,'#e7e4d9',P.green);
  // 玻璃門在前方 8.56 公尺，兩側都是封閉拱窗。先直走再由綠色門牌認入口。
  b.text('↑  中庭',-6.247,2.72,-15.955,1.217,.248,BACK,P.green);
  b.text('↑  中庭',6.247,2.72,-15.955,1.217,.248,BACK,P.green);
  const center=-5.918;
  b.sign('↑ 哺乳室　媒體接待室・校務研究辦公室 →',center,2.738,-20.241,2.55,.314,0,'#f6f5e8',P.green);
  b.sign('← 電梯',-8.335,1.984,-18.22,1.659,.373,0,P.blue);
  b.text('大廳  ↑',center,2.738,-20.294,1.216,.247,BACK,P.green);
  for(const side of [-1,1]){
    b.box(center+side*1.271,2.737,-20.187,.044,.312,.032,P.green);
    b.box(center+side*.961,3.012,-20.241,.025,.263,.025,P.frame);
  }
  // 16:54 後廊飲水機對面。外圈灰色斜邊，裡面另有兩橫兩豎的深色窗格。
  const win=frontage(b,.64,-22.85);
  const pane=octagonalFrame(b,win,1.181,.59,2.34,.372,[
    [0,.002,'#817b73'],[0,.152,P.ink],[.009,.16,'#cdc6b6'],[.024,.17,'#a7a296'],
    [.121,.17,'#827c72'],[.135,.154,'#706a64'],[.135,.114,'#464449'],[.176,.114,'#353337'],
    [.176,.014,'#787369'],
  ]);
  b.panel('#a3b0ac',pane);
  // 橫豎窗格連到背牆，霧面板嵌在格內；兩端各插入內框 27 mm。
  for(const s of [-1,1]){
    win.box(s*.36,1.465,.04975,.062,1.452,.0955,'#484649',0);
    win.box(0,1.465+s*.255,.053,2.064,.054,.102,'#514d4d',0);
  }
  drink(b,3.025,-19.545,BACK);
  b.add('disc',1.868,.915,-19.833,.921,.064,.921,'#dfd9ca',.012);
  b.add('pipe',1.868,.464,-19.833,.104,.908,.104,P.metal);
  b.add('disc',1.868,.044,-19.833,.543,.071,.543,P.frame,.009);
  b.solid(1.868,-19.833,.932,.932,.98);
  bay(b);
}
