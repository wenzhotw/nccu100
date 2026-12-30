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

// 指南路側。上層長凹台由兩根方柱分隔，下層有窄長窗、米粉色窗間板與厚窗台。
function street(k,F,len,h,mat,style){
 const {box:B,plane:P}=F, strip=mat(style,'lab-strip'), floor=h/8, width=len*.46;
 const pink='#d6beb4';
 for(let i=0;i<8;i++){
  const y=floor*(i+.5), balcony=i===4||i===5;
  if(balcony){
   P(0,y,.052,width,2.21,strip,6);
   for(const side of [-1,1]){
    const w=(len-width)*.5;
    P(side*(width+w)/2,y,.65,w-.62,1.56,strip,3);
    B(side*(width+w)/2,y,.24,w,floor,.75,wall);
   }
  }else{
   if(i>5){
    // 指南路一側最上兩層沿長簷留短窗和實牆。
    for(let j=0;j<7;j++){
     const x=(j-3)*len/7;
     for(const sign of [-1,1])P(x+sign*.84,y+.07,.08,.96,1.46,metal)
    }
   }else P(0,y+.14,.08,len-.67,1.59,strip,12);
  }
  B(0,(i+1)*floor-.12,.27,len+.17,.38,.78,wall,.012);
  if(i<4)B(0,y-1.01,.098,len-.32,.63,.23,pink);
 }
 for(const side of [-1,1]){
  B(side*width/6,5*floor,.46,.42,2*floor,.58,metal,.025);
  B(side*width/2,5*floor,.55,.61,2*floor,.6,wall,.021);
  for(let j=1;j<=6;j++){
    B(side*j*(len-.67)/12,2*floor,.144,j===3?.87:.58,4*floor,.38,wall,.013);
  }
 }
 for(const i of [4,5,6]){
  B(0,i*floor,.48,width+.64,.33,.91,stone,.02);
  B(0,i*floor+.16,.95,width+.7,.135,.14,rim);
 }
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
 if(id===1&&j===10){street(k,F,len,h,mat,style);return true}
 if(id===0&&[5,9,10,14].includes(j)){wing(k,F,j,len,h,mat,style);return true}
 if(id===2){
  // 中央屋突四面為窄高百葉，僅露出主體屋頂以上的部分。
  F.plane(0,h-2.21,.05,len-.98,2.49,mat(style,'lab-strip'),2);
  coping(k,F,0,h+.36,.15,len+.38);
  return true;
 }
 return false;
}
