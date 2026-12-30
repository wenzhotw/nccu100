// B13、17、18、19、20。只換白模指定的牆面，凹凸輪廓、道路和樓頂仍取自量體資料。
// 面向建築時 u 向右，v 朝觀者。窗洞和室內反光畫在重複使用的小圖上。
import * as T from 'three';
import {information,computerWing} from './information.js';
import {hipTiles} from './hip-tiles.js';
const cream='#f5efe0',rose='#dba99b',ink='#334856',dark='#254753',steel='#496773';
const serif='"BiauKai","Kaiti TC","Songti TC",serif';
const tex=new Map();
function tile(k,key,fn){
 if(!tex.has(key)){
  const m=k.paint(192,192,g=>fn((x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},g));
  m.map.wrapS=m.map.wrapT=T.RepeatWrapping;
  tex.set(key,m)
 }
 return tex.get(key)
}
function script(k,F,u,y,v,w,h,ch,col=ink){
 F.plane(u,y,v,w,h,k.text(ch,null,col,160,160,serif))
}
function bar(B,u,y,v,len,w,col,angle){
 const m=B(u,y,v,len,w,w,col);m.rotation.order='YXZ';m.rotation.z=angle;
}
function roseHouse(k,F,j,l,h,face,steps,glass,door){
 // 玫苑的兩側鋸齒形輪廓取自白模，矮女兒牆隨每一道退折轉彎。
 F.box(0,h+.262,0,l+.133,.398,.156,'#cf9988',.013);
 F.box(0,h+.478,0,l+.193,.062,.211,cream);
 if(j===5)return;
 if(j!==4){
  const {box:B,plane:P}=F;
  if(j>=31&&j<=40){
   // 面對指南路的五跨粉磚牆。轉角留實牆，窗帶沿正面階梯狀錯開。
   const pink='#d7a99a',cap='#ebc1ab';
   const stripe=tile(k,'roseStripe',r=>{
    r(0,0,192,192,pink);r(0,0,192,57,cap);
    r(0,59,192,67,'#8e706f');r(18,61,150,60,'#4d5c69');r(20,76,146,42,'#667784');
    for(let x=18;x<169;x+=37)r(x,62,4,58,'#a29991');
    r(0,123,192,6,'#f4d1bd');
   });
   if(j%2)P(0,h/2,.025,l,h,stripe,1,4);
   else{
    B(0,h/2,.022,l,h,.089,'#b78079');
    for(let r=0;r<4;r++)B(0,(r+.82)*h/4,.086,l,.45,.095,'#c69185')
   }
   return
  }
  const windowed=l>2.28;
  const m=tile(k,'rose'+windowed,r=>{
   r(0,0,192,192,'#f2ddd1');r(0,0,192,37,rose);r(0,96,192,9,rose);
   if(!windowed)return;
   r(33,47,126,114,steel);r(38,51,116,105,'#72909a');r(38,51,116,26,'#557281');
   for(let i=0;i<7;i++)r(41+17*i,49,i===3?6:2,108,'#ded6bf');
   for(let y of [77,121,160])r(29,y,134,4,cream);
   r(111,126,70,39,'#beaaa2');r(109,122,69,38,'#ede6d3');
   for(let i=0;i<4;i++)r(118,129+i*7,39,3,steel);
  });
  P(0,h/2,.017,l,h,m,Math.max(1,Math.round(l/2.84)),4);
  B(0,h-.01,.037,l+.02,.166,.23,cream);
  if(j===18){
   P(0,1.36,.063,1.7,2.72,door);B(0,2.85,.49,2.43,.13,1.06,'#ac795e',.012);
   B(0,.085,.43,2,.17,.96,cream)
  }
  return
 }
 // 兩段略微錯開的正面共用一座格牆。
 const A=face(-104.16,-94.54,0),{box:B,plane:P,wall:W}=A;
 const fl=h/4;
 B(0,h*.5,.11,6.31,h,.29,rose,.015,.03);
 B(0,1.46,.3,5.91,2.89,.13,steel);
 P(0,1.48,.39,5.56,2.84,glass,4);
 P(.05,1.36,.42,2.62,2.54,door,2);
 for(const u of [-2.84,-1.45,1.5,2.84]){
  B(u,1.46,.82,.29,2.92,1.16,'#d1bfb1',.011,.04);W(u,.82,.29,1.16)
 }
 B(0,2.98,.94,6.59,.22,1.99,cream,.022,.052);
 B(0,3.12,.94,6.59,.079,1.99,rose);
 steps(k,A,0,6,1.52,.78,2,.28);
 P(-1.21,(h+3.08)/2,.32,3.72,h-3.08,glass,3,4);
 for(let i=0;i<=5;i++)B(-3.05+i*.724,(h+3.18)/2,.91,.115,h-3.18,.57,cream,.004);
 for(let i=0;i<=9;i++)B(-1.24,3.21+i*(h-3.21)/9,.91,3.72,.139,.58,cream,.004);
 for(let i=1;i<=3;i++){
  const y=fl*i;
  P(1.59,y+1.44,.32,1.98,2.93,glass,2);
  B(1.61,y+.2,.79,2.1,.46,1.16,'#f5dbc6',.014,.024);
  B(1.61,y+.94,1.24,2.04,.081,.14,cream);
  k.near(40,()=>{for(let m=0;m<8;m++)B(.71+.25*m,y+.682,1.24,.04,.55,.062,cream)})
 }
 B(2.758,(h+3.18)/2,.74,.87,h-3.15,1.12,'#e5b7a4',.017,.033);
 for(let i=0;i<2;i++)script(k,A,2.758,h-1.47-i*1.83,1.323,.94,1.09,'玫苑'[i],'#244877');
 B(0,h+.057,.63,6.59,.22,1.73,cream,.015,.051);
 // 屋頂小機房縮進正面，露出前方平臺。
 B(-.79,h+.84,-5.54,3.39,1.65,3.06,'#d9ad9a',.025);
 B(-.79,h+1.72,-5.54,3.58,.16,3.27,cream,.014);
 B(-.79,h+1.84,-5.54,3.19,.088,2.92,'#acac9e');
 B(-.79,h+1.05,-3.97,2.19,.47,.14,steel);
 for(const u of [-1.86,.28])B(u,h+1.104,-3.89,.163,1.18,.23,cream);
 P(-1.446,1.86,1.414,.296,.464,'#2d608c');
 // 將馬賽克嵌在地面，不會抬高碰撞面。
 for(const [x,z,w,c] of [[-104.38,-89.83,5.2,'#699ec0'],[-100.3,-91.63,2.62,'#77bc91']]){
  const m=k.paint(256,256,g=>{
   g.beginPath();g.arc(128,128,127,0,2*Math.PI);g.clip();g.fillStyle=c;g.fillRect(0,0,256,256);
   g.strokeStyle='#fff7d9';g.lineWidth=6;g.stroke();g.globalAlpha=.43;
   for(let t=0;t<=256;t+=14){g.fillStyle=cream;g.fillRect(t,0,1,256);g.fillRect(0,t,256,1)}
  },true,true);k.flat(x,.053,z,w,w,m)
 }
 k.flat(-104.1,.033,-89.83,11.6,9.61,'#e4ccb8')
}
function plaza(k,F,j,l,h,steps,glass,door){
 const {box:B,plane:P,wall:W}=F;
 const end=j===0;
 if(!end&&j!==3){
   P(0,h/2,.05,l,h,glass,Math.ceil(l/2.5),2);
   for(let y of [h/2,h])B(0,y-.17,.1,l+.044,.41,.39,cream);
   return
 }
 const mint='#9acfc3',rib='#307972';
 const screen=tile(k,'openwork',r=>{
   r(0,0,192,192,'#f5f3e6');
   for(let i=0;i<4;i++)for(let j=0;j<2;j++){
     const x=j*96+9+(i%2)*40,y=10+i*48;
     r(x,y,36,27,'#7e9592');r(x,y,30,22,'#42585e')
   }
 });
 const shop=tile(k,'shop',r=>{
   r(0,0,192,192,dark);
   for(let x of [3,67,131]){
    r(x,5,57,182,'#618d93');r(x,12,57,47,'#a8d6d0');r(x,90,57,54,'#345863');
    r(x+5,99,33,33,x===3?'#f6c26b':x===67?'#f6eeda':'#eb8976');
    r(x+7,129,28,2,ink);r(x+9,111,25,6,cream)
   }
   r(0,58,192,5,steel);r(0,142,192,7,'#a84e42')
 });
 const n=end?4:8,span=l/n;
 P(0,2.08,.029,l,3.88,shop,n);
 B(0,3.68,.067,l,.65,.22,'#735341');
 B(0,4,.09,l,.135,.27,cream);
 P(0,(h+4)*.5,.133,l,h-4,screen,Math.round(l/1.99),2);
 B(0,h-.039,.114,l+.12,.195,.49,cream,.019,.054);
 for(let i=0;i<=n;i++){
  const u=span*(i-n/2)*.979;
  B(u,1.93,1.23,.112,3.86,.126,rib,.008);W(u,1.23,.116,.144);
  B(u,3.39,1.18,.081,.09,2.54,rib);
  const strut=B(u,3.765,1.622,.054,.05,1.79,rib);strut.rotation.order='YXZ';strut.rotation.x=.361;
  if(i===n)continue;
  B(u+span*.5,3.45,1.22,span-.032,.071,2.49,mint);
 }
 B(0,3.42,2.456,l+.17,.116,.125,rib,.008);
 if(end){
  steps(k,F,0,7.85,1.54,1.71,5,.63);
  P(0,1.91,.117,5.46,2.64,door,3);
  for(const s of [-1,1]){
   B(s*5.23,.316,.82,2.66,.63,1.67,'#d5d2c5');
   W(s*5.23,.82,2.66,1.67);
   for(let t=0;t<=4;t++)B(s*3.79,1.04-.157*t,1.54+.421*t,.063,.831,.063,cream);
   const b=B(s*3.79,1.146,2.395,.09,.091,1.95,cream);
   b.rotation.order='YXZ';b.rotation.x=.351;W(s*3.79,2.395,.1,1.81)
  }
  // 理髮店的短牌與轉燈在綠棚下，貼著牆面，避免擋住進店的階梯。
  B(-2.42,2.84,.32,1.75,.47,.128,cream,.013);
  P(-2.42,2.84,.398,1.62,.397,k.text('男女理髮',null,'#ac4539',320,80));
  for(let i=0;i<10;i++)B(-3.48,1.83+i*.117,.29,.186,.117,.189,['#bd4d42',cream,'#367299',cream][i%4]);
  // 麥側正面的獨立彩字與下排英文。
  const m=k.paint(960,350,g=>{
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.font='900 222px '+serif;
    for(const [i,ch] of [...'樂活小舖'].entries()){
      const x=132+232*i;g.lineWidth=13;g.strokeStyle='#446759';g.strokeText(ch,x,143);
      g.lineWidth=6;g.strokeStyle=cream;g.strokeText(ch,x,139);
      g.fillStyle=['#fffdf4','#176098','#eda832','#6baf38'][i];g.fillText(ch,x,139)
    }
    g.font='900 57px sans-serif';g.fillStyle='#325d50';g.lineWidth=6;g.strokeStyle=cream;
    const s='L O H A S   P L A Z A';g.strokeText(s,480,300);g.fillText(s,480,300)
  },false,true);
  P(0,6.16,.203,7.83,2.98,m)
 }else{
  steps(k,F,0,l,1.87,.67,3,.42);
  for(let q=0;q<8;q++){
   const u=span*(q-3.5);
   if(q!==2&&q!==6){
    for(let y of [.89,1.23])B(u,y,1.78,span,.073,.08,'#e48e4d');
    for(let s of [-1,1])B(u+span*.45*s,.82,1.78,.064,.83,.065,'#de8141');
    W(u,1.78,span,.096)
   }
  }
  for(let [u,t] of [[-7.83,'電腦部'],[.26,'鐘錶'],[4.83,'隱形眼鏡']]){
   B(u,3.064,.199,2.29,.51,.16,cream,.012,.052);
   P(u,3.064,.294,2.12,.48,k.text(t,null,'#99483e',432,108,serif))
  }
 }
}
function center(k,F,j,l,h,steps,door){
 const {box:B,plane:P,wall:W}=F;
 if(j===0){
  // 正門斜空拍的指南路端牆。酒紅板偏店屋側，校名招牌位在另一邊的長廊。
  B(0,3.46,.027,l,6.92,.114,'#efece2');
  B(.97,3.65,.11,3.89,6.19,.135,'#8d4641',.012);
  k.near(77,()=>{
   for(let j=0;j<14;j++)B(.97,.76+j*.44,.181,3.88,.033,.025,'#aa6760');
   for(const s of [-1,1])B(.97+s*1.98,3.65,.118,.135,6.19,.24,'#c4beb2',.011)
  });
  B(3.67,1.18,.112,.52,1.41,.098,ink,.008);
 }
 // 舊白模只到二樓窗腰。由此往上封閉簷下，兩端的山牆和長廊共用同一高度。
 if(j!==3){
  B(0,(h+7)/2,-.083,l+.06,7-h,.23,'#efece2');
  B(0,6.92,.092,l+.35,.22,.62,dark,.016,.037);
  return
 }
 const wall=tile(k,'alum',r=>{
  r(0,0,192,192,cream);r(40,26,115,111,ink);r(46,33,103,98,'#599394');r(46,33,103,35,'#82bbbd');
  r(91,33,7,98,cream);for(let x of [44,103])for(let y of [144,163])r(x,y,46,14,'#b66747')
 });
 const green=tile(k,'green',r=>{
  r(0,0,192,192,dark);r(5,5,182,182,'#477977');r(5,5,182,124,'#608c89');
  r(8,7,5,174,'#a8cdba');r(0,120,192,6,dark)
 });
 P(0,1.57,.031,l,3.14,wall,8);
 P(0,5.28,1.875,l,3.29,green,13);
 for(let i=-3;i<=3;i++){
  const u=i*(l-.4)/6;
  B(u,1.57,1.56,.36,3.14,.48,'#47555a',.009,.038);W(u,1.56,.36,.48);
  B(u,5.09,1.889,.094,3.68,.17,dark)
 }
 for(let u of [-6.71,2.18,6.68]){
   B(u,1.4,.1,2.81,2.8,.091,'#eeebd8');
   P(u,1.57,.156,2.39,2.36,door);
   B(u+1.58,1.96,.103,.51,.366,.09,'#347799')
 }
 for(let s of [-1,1])k.plane(F.X(s*l/2,.91),5.08,F.Z(s*l/2,.91),1.89,3.59,green,F.a+s*Math.PI/2);
 B(0,3.18,.9,l,.24,2.18,dark,.01);
 B(0,6.94,.92,l+.48,.24,2.51,dark,.023,.037);
 // 長屋脊兩端向四角放坡，灰瓦向各簷垂直收頭。
 const roof=hipTiles(k,F,7.08,'#5b6775'),edge='#455366';
 const half=l/2+.51,tip=half-5.13;
 const a=[-half,0,-9.69],b=[half,0,-9.69],c=[half,0,2.44],d=[-half,0,2.44];
 const left=[-tip,1.43,-3.625],right=[tip,1.43,-3.625];
 B(0,6.988,-3.625,2*half,.183,12.13,edge,.017);
 roof.slope(a,b,right,left);roof.slope(b,c,right);roof.slope(c,d,left,right);roof.slope(d,a,left);
 for(const [u,v] of [[a,left],[b,right],[c,right],[d,left],[left,right]])roof.ridge(u,v,edge);
 roof.finish();
 // 門廊三格連續白帶。中央校徽只保留可辨識的藍色花形外框。
 const m=k.paint(2048,170,g=>{
  g.fillStyle='#fffdf1';g.fillRect(0,0,2048,170);
  for(let i of [0,1])for(let s of [0,1]){
   g.save();g.translate(2048*s,0);g.scale(s?-1:1,1);
   g.strokeStyle=i?'#c95247':'#3b6092';g.lineWidth=5;g.beginPath();g.moveTo(-20,57+77*i);
   g.bezierCurveTo(98,-4+70*i,129,193-103*i,273,52+90*i);g.stroke();g.restore()
  }
  g.fillStyle='#1d4475';g.textAlign='center';g.font='900 72px sans-serif';
  g.fillText('政大紀念品',461,97);g.fillText('校友服務中心',1584,97);
  g.font='bold 42px serif';g.fillText('Gift Shop',461,143);g.fillText('Alumni Service Center',1584,143);
  g.font='900 88px serif';g.fillText('NC',882,114);g.fillText('CU',1166,114);
  g.lineWidth=5;g.strokeStyle='#275d9a';
  for(let i=0;i<5;i++){g.beginPath();g.arc(1024+31*Math.sin(i*1.2566),86-31*Math.cos(i*1.2566),29,0,Math.PI*2);g.stroke()}
  g.fillStyle='#fffdf1';g.beginPath();g.arc(1024,86,29,0,Math.PI*2);g.fill();g.stroke()
 },false);
 B(0,3.821,1.995,19.4,1.49,.12,dark,.018);
 P(0,3.821,2.067,19.26,1.34,m);
 for(let s of [-1,1])B(s*3.236,3.821,2.08,.094,1.43,.059,dark);
 steps(k,F,0,l,2.59,.75,3,.363);
 // 面對八德道的小紅心與兩階基座。
 B(-12.14,.493,2.155,1.66,.286,.761,'#57b6b1',.016,.059);W(-12.14,2.155,1.66,.761);
 const shape=k.paint(256,256,g=>{
  g.lineWidth=34;g.strokeStyle='#c93641';g.beginPath();g.moveTo(128,219);
  g.bezierCurveTo(-72,87,78,-33,128,78);g.bezierCurveTo(178,-33,328,87,128,219);g.stroke()
 },true,true);
 const heart=k.plane(F.X(-12.14,2.18),1.401,F.Z(-12.14,2.18),1.87,1.92,shape,F.a-.71);
 heart.material.side=T.DoubleSide;
}
export function north(k,F,n,id,j,len,h,face,mat,style,steps){
 if(n===19){information(k,F,id,j,len,h,mat(style,'door'));return true}
 if(n===20){computerWing(k,F,id,j,len,h);return true}
 if(![13,17,18].includes(n)||id!==0)return false;
 const glass=mat(style,'glass'),door=mat(style,'door');
 if(n===13)roseHouse(k,F,j,len,h,face,steps,glass,door);
 if(n===17)plaza(k,F,j,len,h,steps,glass,door);
 if(n===18)center(k,F,j,len,h,steps,door);
 return true
}
