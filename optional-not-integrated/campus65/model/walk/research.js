// B10。白模座標的負 X 朝正門，負 Z 朝指南路。保持一樓的凹口及人行道淨寬。
const wall='#e6e6df', rim='#878f90', stone='#b6c4c1', metal='#53616b';
const serif='"Noto Serif TC","Songti TC",serif';

// 研究大樓各層外挑的捲圓簷口。共用八角圓柱，水平放到各面局部座標上。
function coping(k,F,u,y,v,w,r=.23){
 const m=k.cyl(F.X(u,v),y,F.Z(u,v),r,r,w,rim,.018,8);
 m.rotation.set(0,F.a,Math.PI/2,'YXZ');
}

// 校門側，u 從指南路往八德道。樓名右側正好是商院前的巷口。
function gateSide(k,F,h,mat,style){
 const {box:B,plane:P}=F, floor=h/9;
 const slim=mat(style,'lab-slim'), wide=mat(style,'lab-wide'), brick=mat(style,'blockglass');
 // 舊白模兩座翼樓中間保留一樓凹廊。二樓以上以玻璃磚樓梯間跨接。
 B(0,(h+floor)/2,-2.94,3.58,h-floor,6.09,wall,.03);
 B(0,h+.29,-2.93,3.52,.58,6.02,'#c0c9c7');
 P(0,1.52,-5.84,2.24,2.71,brick);
 for(const [u,count,width] of [[-10.77,8,2.77],[-7.79,5,2.77],[-5.26,5,2.16],[-2.98,8,2.16],[2.7,8,2.16],[5.04,8,2.16]]){
  P(u,count*floor/2,.13,width,count*floor-.22,slim,1,count);
  B(u,.34,.12,width,.68,.19,stone);
 }
 // 左上兩列凸窗跨越屋面高差，頂排和中央玻璃磚之間留白。
 for(const [u,rows] of [[-7.85,2],[-5.26,3]]){
  const y=floor*(5+rows*.5);
  B(u,y,.41,2.59,rows*floor,.89,stone,.024);
  P(u,y,.887,2.29,rows*floor-.04,wide,1,rows);
  for(let i=5;i<5+rows;i++)B(u,i*floor+.17,.86,2.39,.21,.31,stone,.009);
 }
 B(-6.55,floor*5,.32,5.23,.24,1.26,stone,.02);
 for(const u of [-5.26,-2.98,2.7,5.04]){
  P(u,floor*8.5,.163,2.14,floor-.22,wide);
 }
 B(0,floor*5,.11,2.17,8*floor,.24,stone,.019);
 P(0,floor*5,.26,1.93,8*floor-.11,brick,1,8);
 for(let i=1;i<9;i++)B(0,i*floor+.16,.3,2.17,.41,.38,stone,.012);
 B(7.18,h/2,.049,2.29,h,.166,wall);
 P(7.18,h-4.13,.183,2.34,7.21,k.text('研究大樓',null,'#333947',160,512,serif));
 // 從左向右的三段退層，捲簷在玻璃磚上緣斷開，頂部機房再向內退一層。
 B(1.05,h+.58,-.12,14.49,1.16,.45,wall,.026);
 P(0,h+.52,.127,2.04,.69,brick);
 coping(k,F,-10.76,8*floor+.41,.13,3.53);
 coping(k,F,-7.77,h+.47,.13,3.27);
 coping(k,F,-3.55,h+1.18,.16,5.48,.3);
 coping(k,F,4.59,h+1.18,.16,7.78,.3);
 B(.1,h+1.51,-2.33,6.63,3.06,2.86,wall,.036);
 B(.1,h+3.07,-2.33,6.92,.16,3.1,rim);
 P(.1,h+2,-.87,6.27,1.46,wide,3);
 coping(k,F,.1,h+3.05,-.84,6.97);
}

// 指南路二段 117 號對面，2025 年 4 月。金屬百葉門在偏校門的半側，
// 沿街的淺青色基座連到兩邊牆角，和八德道的正門分開處理。
function streetBase(k,F,len){
 const {box:B,plane:P}=F;
 const door=(79-F.x)/Math.cos(F.a);
 B(0,.99,.079,len,1.98,.18,'#bbcaca',.012);
 B(0,.082,.131,len,.164,.124,'#8d9c9b');
 for(const y of [.69,1.33])B(0,y,.171,len,.027,.015,'#819494');
 B(0,2,.136,len+.052,.099,.209,'#d8dfda');
 // 兩階都收在樓腳，門扇的水平百葉共用同一面。
 B(door,1.34,.198,1.78,2.25,.123,metal,.01);
 B(door,2.49,.168,1.96,.133,.371,stone,.011);
 for(let i=0;i<2;i++){
  const d=.61-.29*i;
  B(door,.074+i*.148,.095+d/2,1.99,.148,d,i?'#adb7b0':'#929d98',.011)
 }
 k.near(72,()=>{
  const louver=k.paint(128,256,g=>{
   g.scale(4/3,4/3);
   g.fillStyle='#b2bfc3';g.fillRect(0,0,96,192);
   g.fillStyle=metal;g.fillRect(6,6,84,176);
   for(let y=8;y<182;y+=6){
    g.fillStyle='#829398';g.fillRect(7,y,82,4);
    g.fillStyle='#c4cbca';g.fillRect(7,y,82,1)
   }
  });
  const notice=k.paint(128,128,g=>{
   g.scale(1,.8);
   g.fillStyle='#f6f4ea';g.fillRect(0,0,128,160);
   g.fillStyle='#334553';g.fillRect(26,63,62,11);g.fillRect(92,63,6,11);
   g.strokeStyle='#61737a';g.lineWidth=4;
   g.beginPath();g.moveTo(94,57);g.bezierCurveTo(94,42,71,46,75,31);g.stroke();
   g.strokeStyle='#d44b3a';g.lineWidth=10;
   g.beginPath();g.arc(64,61,49,0,Math.PI*2);g.stroke();
   g.beginPath();g.moveTo(29,26);g.lineTo(99,96);g.stroke();
   g.fillStyle='#b83c30';g.font='900 25px "Noto Sans TC",sans-serif';g.textAlign='center';
   g.fillText('禁止吸菸',64,146)
  },false);
  for(const s of [-1,1]){
   P(door+s*.411,1.35,.272,.808,2.08,louver);
   B(door+s*.107,1.22,.308,.049,.32,.09,'#dce1db');
   const u=s*(len/2-.89);
   B(u,1.45,.188,.59,.714,.064,metal);
   P(u,1.45,.231,.55,.682,notice)
  }
 })
}

// 靠街的兩層挑廊，中間跨兩層挑空。後排深色圓柱、金屬橫欄和外側方柱分層。
function gallery(k,F,bay,fl){
 const {box:B,plane:P}=F;
 P(0,5*fl,.083,bay*6,2*fl,'#344550');
 for(const s of [-1,1]){
  const u=s*2*bay;
  for(const j of [1,3])B(s*bay*j,5*fl,.444,.35,2*fl,.846,wall,.018);
  const x=s*.61*bay;
  k.cyl(F.X(x,.375),5*fl,F.Z(x,.375),.24,.24,2*fl,'#4a555a',.015,10);
  for(const i of [4,5]){
   const y=i*fl;
   P(u,y+.56*fl,.107,1.86*bay,fl*.78,'#4d6571');
   B(u,y+.45,.797,2*bay,.67,.21,stone,.016);
   B(u,y+.816,.796,2*bay,.088,.283,rim);
   for(const j of [-.5,0,.5])B(u+j*bay,y+.55*fl,.132,.076,.79*fl,.071,metal);
   if(i===5)B(u,y,.419,2*bay,.177,1.01,wall,.013);
   B(u,y+1.08,.795,2*bay,.057,.073,metal);
   k.near(65,()=>{
    for(const j of [-.75,-.25,.25,.75])B(u+j*bay,y+.96,.795,.05,.29,.055,metal)
   })
  }
 }
 B(0,4*fl,.416,bay*6.22,.29,1.02,stone,.016);
 B(0,4*fl+.23,.82,bay*6.24,.21,.32,wall,.012);
 B(0,6*fl-.17,.402,bay*6.18,.34,.974,wall,.017);
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const u=s*(1.46+i*.78);
  k.ball(F.X(u,.7),4*fl+.45,F.Z(u,.7),.56,.217,.23,i%2?'#749655':'#699253')
 }
}

// 空拍校對上部的窄窗與通長挑簷，白磚分縫及鋁框沿用原作研究大樓的比例。
// 近街的一排長窗高於實牆，細鐵欄和窗框畫在同一張立面圖。
function street(k,F,len,h){
 const {box:B,plane:P}=F, fl=h/8,bay=len/14;
 const blush='#d6b4a8',blue='#405565',trim='#c0c8c4';
 const elevation=k.paint(1024,512,(g,w,h)=>{
  g.scale(w/14,h/8);g.translate(7,0);
  const rect=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x-a/2,y,a,b)};
  const window=(x,y,a,b,panes=1)=>{
   rect(blue,x,y,a,b);
   rect('#68828b',x,y+.083,a-.052,b-.11);
   rect('#a5c1c1',x,y+.083,a-.052,.059);
   rect('#d0d5cd',x,y+.069,a-.02,.024);
   for(let i=1;i<panes;i++)rect(trim,x+a*(i/panes-.5),y,.027,b);
   rect('#a6aba8',x,y+b,a+.03,.043)
  };
  rect(wall,0,0,14,8);
  for(let i=0;i<224;i++)rect('#d9dedb',i/16-7,0,.012,8);
  for(let i=0;i<160;i++)rect('#d3d8d5',0,i/20,14,.014);
  for(let floor=0;floor<2;floor++){
   for(let j=-5;j<=5;j+=2)for(const s of [-1,1])window(j+s*.36,floor+.25,.43,.54);
   for(const s of [-1,1])window(s*6.36,floor+.24,.89,.28,2)
  }
  for(const s of [-1,1]){
   for(const i of [2,3,4,6])window(s*6.19,i+.25,1.24,.28,3);
   for(let i=2;i<7;i++){
    if(i!==5)window(s*5.11,i+.24,.51,.53);
    rect('#ccbdb7',s*3.89,i+.41,.85,.61);
    window(s*3.89,i+.03,.8,.46,2)
   }
   for(let j=.5;j<3;j++){
    const x=s*j;
    for(const offset of [-.19,.19])window(x+offset,4.17,.29,.61);
    for(const i of [5,6]){
     if(j===.5&&i===6)continue;
     rect(blush,x,i+.69,.81,.35);
     window(x,i+.09,.81,.62,2)
    }
   }
   for(const [centre,width] of [[2,1.81],[3.89,.82],[5.84,1.97]]){
    const x=s*centre;
    window(x,6.995,width,.288,width>1?5:2);
    const bars=Math.round(width*13);
    for(let i=1;i<bars;i++)rect('#394b56',x+width*(i/bars-.5),7.01,.017,.294)
   }
  }
 });
 P(0,h/2,.055,len,h,elevation);
 for(const i of [6,7,8]){
  const y=i*fl;
  B(0,y-.13,.29,len+.19,.41,.87,wall,.016);
  B(0,y+.105,.35,len+.21,.092,.84,rim)
 }
 for(const s of [-1,1]){
  for(const col of [1,2,3,4.49]){
   const top=col<3?4:6;
   B(s*col*bay,fl*top/2+1,.113,col<3?.39:.48,fl*top-2,.216,wall,.014)
  }
  for(const i of [2,6])B(s*5*bay,i*fl,.171,bay*4,.17,.39,trim,.011);
  B(s*bay*4,fl+.035,.131,bay*6,.115,.255,trim,.009);
  B(s*bay*4,fl-.208,.136,bay*6,.046,.06,metal);
  k.near(70,()=>{
   for(let i=2;i<7;i++)B(s*3.89*bay,(7.49-i)*fl,.097,.83*bay,.077,.187,stone)
  })
 }
 gallery(k,F,bay,fl);
 B(0,fl+1,.107,bay*1.98,fl*2-2,.16,wall);
 const lozenge=B(0,fl+1,.23,bay*1.1,bay*1.1,.14,blush,.01);
 lozenge.rotation.order='YXZ';lozenge.rotation.z=Math.PI/4;
 streetBase(k,F,len);
 coping(k,F,0,h+.4,.13,len+.41);
}

// 八德道入口兩翼與學思樓側。近地保留無窗基座，玻璃磚只用在樓梯間。
function wing(k,F,j,len,h,mat,style){
 const {box:B,plane:P}=F, pitch=(len-.68)/3;
 for(let i=-1;i<=1;i++){
  const u=i*pitch;
  if((j===5&&i===-1)||(j===9&&i===1)){
   P(u,h/2,.066,pitch-.43,h-.58,mat(style,'blockglass'),1,9);
   for(let r=1;r<=9;r++)B(u,h*r/9-.15,.123,pitch-.08,.32,.42,stone,.013);
  }else{
   P(u,h/2,.061,pitch-.11,h-.23,mat(style,'lab-slim'),1,9);
  }
 }
 B(0,.35,.071,len,.69,.2,stone,.012);
 coping(k,F,0,h+.45,.14,len+.36);
}

export function researchFace(k,face,F,id,j,len,h,mat,style){
 if(id===0&&j<=4){
  // 這五段圍住梯間凹口，共用一個面對正門的座標系。原輪廓仍註冊每段底層碰撞。
  if(j===0)gateSide(k,face(71.66,-114.23,-Math.PI/2),h,mat,style);
  return true;
 }
 if(id===1&&j===11)return true;
 if(id===1&&j===10){street(k,F,len,h);return true}
 if(id===0&&[5,9,10,14].includes(j)){wing(k,F,j,len,h,mat,style);return true}
 if(id===2){
  // 從指南路看，白色屋突的正中央有一道垂直灰帶，百葉只放其餘三面。
  if(j===2){
   F.box(0,h-3.79,.052,len*.24,7.58,.18,'#9dabad');
   F.box(0,h-.11,.059,len+.18,.34,.46,metal,.023);
   for(const s of [-1,1])F.box(s*(len-.23)/2,h-3.82,.09,.22,7.32,.31,stone)
  }else F.plane(0,h-2.21,.05,len-.98,2.49,mat(style,'lab-strip'),2);
  coping(k,F,0,h+.36,.15,len+.38);
  return true;
 }
 return false;
}
