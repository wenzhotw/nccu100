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

// 指南路空拍。上兩層是窄窗和通長挑簷，兩翼外緣只開扁窗。
// 中央的兩層深廊在正中留空，下面六跨用淡粉色窗間牆連到菱形飾板。
function street(k,F,len,h){
 const {box:B,plane:P}=F, fl=h/8, bay=len/14;
 const blush='#d4b6a7',blue='#44566a',trim='#c0c8c4';
 // 一張圖畫出三種開窗和大片留白，橫向尺寸以開間、縱向尺寸以樓層計。
 const elevation=k.paint(896,512,(g,w,h)=>{
  g.scale(w/14,h/8);g.translate(7,0);
  const rect=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x-a/2,y,a,b)};
  const window=(x,y,a,b,split=false)=>{
   rect(blue,x,y,a,b);
   rect('#607b87',x,y+.09,a-.07,b-.11);
   rect('#a0b4b9',x,y+.09,a-.07,.053);
   if(split)rect(trim,x,y,.052,b);
   rect('#a6aba8',x,y+b,a+.03,.043)
  };
  rect(wall,0,0,14,8);
  for(let floor=0;floor<2;floor++){
   for(let j=-5;j<=5;j+=2)for(const s of [-1,1])window(j+s*.36,floor+.25,.43,.54);
   for(const s of [-1,1])window(s*6.36,floor+.24,.89,.28);
  }
  for(const s of [-1,1]){
   // 外側縫窗、梯間的小方窗與粉灰色窗間板。
   for(const i of [2,3,4,6,7])window(s*6.19,i+.25,1.24,.28);
   for(let i=2;i<8;i++){
    if(i!==5)window(s*5.11,i+.24,.51,.53);
    rect(i%2?'#c5b5ae':'#cdbeb5',s*3.89,i+.41,.85,.61);
    window(s*3.89,i+.03,.8,.46,true)
   }
   for(let j=.5;j<3;j++){
    const x=s*j;
    for(const offset of [-.19,.19])window(x+offset,4.17,.29,.61);
    for(const i of [5,6,7]){
     if(j===.5&&i>=6)continue;
     rect(blush,x,i+.69,.81,.39);
     window(x,i+.09,.81,.62,true);
    }
   }
  }
 });
 P(0,h/2,.055,len,h,elevation);
 for(const i of [6,7,8]){
  const y=i*fl;
  B(0,y-.13,.29,len+.19,.41,.87,wall,.016);
  B(0,y+.105,.35,len+.21,.092,.84,rim);
 }
 for(const s of [-1,1]){
  for(const col of [1,2,3,4.49]){
   const top=col<3?4:6;
   B(s*col*bay,fl*top/2,.115,col<3?.45:.54,fl*top,.29,wall,.014)
  }
  for(const i of [2,6])B(s*5*bay,i*fl,.171,bay*4,.17,.39,trim,.011);
 }
 // 兩側的廊板只探至中央缺口，頂部飾帶及下方花台跨接兩端。
 P(0,5*fl,.083,bay*6,2*fl,'#344550');
 for(const s of [-1,1]){
  for(const i of [4,5]){
   P(s*2*bay,(i+.6)*fl,.104,bay*1.89,fl*.62,blue);
   B(s*2*bay,i*fl+.47,.351,bay*2,.88,.72,stone,.017);
   B(s*2*bay,i*fl+.93,.688,bay*2,.13,.22,rim,.01);
   for(const x of [1,3])B(s*bay*x,(i+.5)*fl,.381,.35,fl,.68,wall,.018);
  }
 }
 B(0,4*fl,.331,bay*6.22,.29,.73,stone,.016);
 B(0,4*fl+.23,.63,bay*6.24,.21,.32,wall,.012);
 for(const s of [-1,1])for(let i=0;i<3;i++){
  k.ball(F.X(s*(1.46+i*.78),.53),4*fl+.45,F.Z(s*(1.46+i*.78),.53),.56,.217,.23,i%2?'#749655':'#699253')
 }
 B(0,fl,.123,bay*1.98,fl*2,.16,wall);
 const lozenge=B(0,fl,.23,bay*1.1,bay*1.1,.14,blush,.01);
 lozenge.rotation.order='YXZ';lozenge.rotation.z=Math.PI/4;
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
