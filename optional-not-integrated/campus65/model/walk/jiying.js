// 集英樓。白模的第 4、5 邊是凹入的白牆，書局與餐廳的招牌在第 5、6 邊相交的外角相接。
import {JIYING_DECK as deck} from './jiying-steps.js';

const ivory='#f4f3e9',tile='#eeeae0',brown='#b08a6a',trim='#85654f',steel='#435461';
const serif='"Noto Serif TC","Songti TC",serif';
const green='#1b6855',navy='#203556';

function boards(p){
 const book=p.make('麗文校園書局',512,96,(R,g)=>{
  R(green,0,0,512,96);
  for(const [x,y,r,col] of [[415,164,100,'#88bb6d'],[511,146,107,'#aed37c']]){
   g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  g.fillStyle=ivory;g.font='700 43px "Noto Sans TC",sans-serif';g.fillText('麗文校園書局',22,49);
  g.font='700 23px Arial,sans-serif';g.fillText('Liwen Campus Bookstore',23,80);
  R(ivory,427,10,70,22);
  g.fillStyle=green;g.font='700 17px "Noto Sans TC",sans-serif';g.fillText('政大店',436,27)
 },false);
 const food=p.make('集英樓餐廳',512,96,(R,g)=>{
  R('#18253a',0,0,512,96);
  for(let i=0;i<96;i+=12)R('#3e6490',0,i,512,3);
  g.font='900 68px '+serif;g.textAlign='center';g.textBaseline='middle';
  [...'集英樓餐廳'].forEach((c,i)=>{
   g.fillStyle='#12223d';g.fillText(c,74+i*92,55);
   g.fillStyle=ivory;g.fillText(c,72+i*92,51)
  })
 },false);
 return [book,food]
}

// 轉角燈箱與斜端板只移動自己的頂點，不變動其他建築共用的方塊。
function adjustEdge(mesh,side,shift,select){
 const geo=mesh.geometry=mesh.geometry.clone(),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
  if(side*pos.getX(i)>0&&select(pos,i))pos.setX(i,side*.5+shift)
 }
 geo.computeVertexNormals();geo.computeBoundingBox()
}

// 左側鋼棚、玻璃書局與右側餐廳的門檻同高。兩面燈箱沿外角平分線斜接，封住背面與底板。
function stores(k,p,book,dining,grate){
 const depth=1.39,offset=depth*Math.tan((dining.a-book.a)/2);
 const [left,right]=boards(p),top=deck+3.46;
 for(const [F,u,w,col,art] of [
  [book,book.w/2+offset-3.34,6.68,green,left],
  [dining,-dining.w/2-offset+2.94,5.88,navy,right]
 ]){
  const side=F===book?1:-1;
  for(const [y,h,tone] of [[top-.55,1.10,col],[top-1.13,.06,steel],[top+.022,.044,steel]]){
   adjustEdge(F.B(u,y,depth/2,w,h,depth,tone),side,-side*offset/w,(pos,i)=>pos.getZ(i)<0)
  }
  F.P(u,top-.55,depth+.012,w-.043,1.062,art);
 }
 const shop=p.make('書局入口',512,256,(R,g)=>{
  R('#42625f',0,0,512,256);
  R('#dfd7b7',33,5,446,35);
  g.fillStyle='#314353';g.font='700 28px Georgia,serif';g.textAlign='center';
  g.fillText('University Bookstore',256,32);
  R('#293e49',129,46,254,210);
  for(const x of [7,393]){
   R('#719690',x,46,110,206);R('#eeeae0',x+5,69,100,48);
   R('#a2c9bd',x+14,82,49,22);R('#efc366',x+68,82,23,22);
   R('#ece6ce',x+9,136,78,103);
   for(let j=0;j<4;j++)R(j%2?'#8ab7ab':'#7494a3',x+18,146+j*22,60,15)
  }
  for(let j=0;j<3;j++){
   const y=88+j*47;
   for(let i=0;i<7;i++)R(['#e4ab60','#b5d2bd','#b96047'][i%3],140+10*i,y,8,33);
   R('#cba379',136,y+33,82,7)
  }
  R('#60918a',239,46,136,210);R('#a8bfbd',239,46,136,40);
  R('#e7dec2',248,117,5,46)
 });
 book.P(-.36,deck+1.18,.059,3.97,2.36,shop);
 book.B(2.56,deck+1.2,.029,1.81,2.4,.145,tile,.014);
 book.B(2.56,deck+.31,.11,1.81,.62,.063,steel);
 const {B,P,W}=dining;
 B(-4.11,deck+1.2,.05,4.32,2.4,.158,'#344658',.014);
 P(-4.11,deck+1.18,.142,2.67,2.36,p.door);
 for(const u of [-2.08,2.08,6.13]){
  B(u,deck+1.3,.3,.32,2.6,.6,ivory,.026);W(u,.3,.32,.6)
 }
 for(const u of [0,4.1])P(u,deck+1.23,.064,3.78,2.41,grate);
 k.near(60,()=>{
  const notices=p.make('集英門口公告',128,256,R=>{
   R('#587776',0,0,128,256);
   R(ivory,6,7,116,86);R('#444d55',16,15,96,10);
   for(let i=0;i<4;i++)R('#9b9e94',16,35+i*13,i===3?61:93,5);
   R('#e6efd9',6,101,54,81);R('#eebc94',66,101,56,81);
   R('#7ab1a9',12,109,42,33);R('#c68158',71,109,46,33);
   for(const x of [13,73])for(let i=0;i<3;i++)R(steel,x,149+i*9,39,3);
   R('#f1e6c4',7,190,114,59);R('#8ca2b1',13,196,35,47);
   for(let i=0;i<5;i++)R('#7c7063',54,198+i*9,60,4)
  });
  P(-5.89,deck+1.25,.151,.618,1.83,notices);
  P(-2.51,deck+1.43,.151,.331,.75,notices);
  book.P(2.14,deck+1.27,.129,.692,1.39,notices);
  for(const u of [-2.39,1.66])book.B(u,deck+1.17,.117,.106,2.34,.18,steel,.01);
  for(const u of [-5.48,-2.74])B(u,deck+1.16,.19,.09,2.32,.136,ivory,.009);
  B(-4.11,deck+2.27,.182,2.76,.09,.14,ivory,.009);
  for(const u of [-4.23,-4])B(u,deck+1.02,.186,.04,.484,.071,'#ecd295');
  // 紅盆靠柱擺放，門前保持暢通。
  const x=dining.X(-2.08,.766),z=dining.Z(-2.08,.766);
  k.cyl(x,deck+.175,z,.211,.145,.35,'#ac4045',.01);
  k.cyl(x,deck+.337,z,.231,.231,.08,'#cb565d');
  for(let i=0;i<5;i++){
   const a=i*2*Math.PI/5;
   k.ball(x+.122*Math.sin(a),deck+.544,z+.122*Math.cos(a),.127,.229,.124,i%2?'#88a63d':'#608334').rotation.z=.591*Math.sin(-a)
  }
 })
}

function bookstoreWing(k,F,G,glass){
 const y=deck+3.43,cap=F.h+.58;
 F.B(0,(y+cap)/2,.051,F.w+.07,cap-y,.26,tile,.024);
 F.P(1.19,cap-2.76,.206,1.12,4.15,k.paint(128,512,g=>{
  g.font='900 88px '+serif;g.textAlign='center';g.textBaseline='middle';
  [...'集英樓'].forEach((c,i)=>{
   g.fillStyle='#b5b1a2';g.fillText(c,69,89+i*166);
   g.fillStyle='#343542';g.fillText(c,64,84+i*166)
  })
 },false,true));
 // 鋼棚收在綠色招牌左邊，與燈箱留縫。
 const shelter=1.49;
 for(let j=0;j<3;j++){
  const x=(j-1)*F.w/3;
  F.B(x,deck+1.48,.049,F.w/3-.023,2.96,.107,'#dedfd6');
  F.P(x,deck+1.21,.12,F.w/3-.11,2.34,glass);
  F.B(x,deck+3.02,shelter/2,F.w/3+.01,.114,shelter,'#9caeaf',.01)
 }
 for(let j=0;j<=3;j++)F.B((j-1.5)*F.w/3,deck+2.95,shelter/2,.085,.128,shelter,steel);
 F.B(0,deck+2.94,shelter,F.w+.08,.15,.09,steel);
 F.B(0,deck+3.25,.069,F.w,.34,.19,brown);
 // 三樓白端板從挑廊底向屋頂逐漸挑出，底梁蓋住玻璃與牆體的交界。
 const bottom=7.68,overhang=1.52,span=G.w+overhang;
 G.B(0,(bottom+y)/2,.045,G.w,bottom-y,.24,ivory,.019);
 G.B(G.w/2,(bottom+y)/2,.051,.344,bottom-y,.421,ivory);
 G.B(overhang/2,bottom-.054,.062,span,.114,.448,'#d6d6c9');
 const fin=G.B(overhang/2,(cap+bottom)/2,.068,span,cap-bottom,.47,tile,.029);
 adjustEdge(fin,1,1.62/span,(pos,i)=>pos.getY(i)>0)
}

function diningWing(k,p,F,glass){
 const {B,P,w,h}=F,span=w/3,mid=deck+3.46;
 // 下層退到欄杆和室外機之後，上層窗帶向外伸出，轉角以白色端牆收邊。
 B(0,mid-.455,.644,w+.04,.91,1.303,brown,.035);
 B(0,mid,.668,w+.05,.102,1.38,trim,.01);
 B(0,8.213,.754,w,1.066,1.536,brown,.037);
 B(0,8.77,.77,w,.118,1.593,trim,.011);
 B(0,h-.012,1.446,w,.956,2.93,brown,.036);
 B(0,h+.505,1.518,w+.09,.137,3.119,trim,.012);
 for(let j=-1;j<=1;j++){
  const u=j*span;
  P(u,(7.68+mid)/2,.056,span-.23,7.68-mid,glass);
  P(u,10.34,1.35,span-.19,3.058,glass);
  p.ac(F,u-.5,mid+.363,.23);
  B(u,7.602,.725,.128,.18,1.43,ivory,.011)
 }
 for(let j=0;j<=3;j++){
  const u=(j-1.5)*(w-.27)/3;
  B(u,(7.68+mid)/2,.24,.27,7.68-mid,.6,ivory,.024);
  B(u,10.355,.726,.237,3.298,1.53,ivory,.023);
  B(u,8.23,1.522,.29,1.05,.087,tile)
 }
 B(0,mid+.921,1.296,w,.072,.071,steel);
 k.near(76,()=>{
  for(let j=0;j<=36;j++)B((j-18)*w/36,mid+.47,1.296,.034,.916,.041,steel);
  for(let j=1;j<=4;j++)B(-w/2,mid+.47,j*.31,.037,.916,.036,steel);
  B(-w/2,mid+.921,.65,.062,.072,1.31,steel)
 })
}

export function jiyingFacades(k,p,face){
 const white=face(4),book=face(5),dining=face(6);
 const glass=p.glass(4,steel,'#7e99a4');
 const grate=p.make('集英窗柵',128,128,R=>{
  R('#5d6a72',0,0,128,128);
  for(let x=0;x<128;x+=12)R('#d9d6cf',x,0,3,128);
  for(let y=0;y<128;y+=41)R('#d9d6cf',0,y,128,4)
 });
 stores(k,p,book,dining,grate);
 bookstoreWing(k,white,book,glass);
 diningWing(k,p,dining,glass);
 // 新聞館側的長翼延續咖啡色腰牆，與店面所在的三個轉角分開。
 const side=face(3),dx=side.w/4;
 for(let i=0;i<4;i++){
  const u=(i-1.5)*dx;
  side.P(u,2.44,.075,dx-.31,2.18,grate);
  side.P(u,6.32,.075,dx-.29,2.63,glass);
  side.P(u,10.31,.961,dx-.23,3.13,glass);
  side.B(u,4.56,.385,dx+.01,.966,.8,brown,.028);
  side.B(u,8.21,.558,dx+.01,1.08,1.16,brown,.029);
  side.B(u,12.245,.664,dx+.01,1.041,1.365,brown,.03)
 }
 for(let i=0;i<=4;i++)side.B((i-2)*(dx-.056),10.29,.5,.21,3.13,1.097,ivory,.018);
 // 其餘後翼僅沿舊白模開窗段配置，轉角短牆及樓梯間維持實牆。
 for(const [id,count] of [[0,3],[1,2],[2,1],[12,1],[13,2]]){
  const rear=face(id),step=(rear.w-.49)/count;
  for(let i=0;i<count;i++)for(const y of [2.47,6.29,10.28]){
   rear.P((i-(count-1)/2)*step,y,.067,Math.min(3.26,step-.48),1.92,glass)
  }
 }
 // 285、300 秒，朝大智樓一側，三層凸窗帶向上逐層挑出。
 const end=face(11),{w:span,h}=end;
 end.B(0,h/2,.276,span,h,.233,tile,.018);end.W(0,.218,span,.441);
 for(let i=-1.5;i<2;i++){
  const u=i*span/4;
  end.P(u,1.67,.413,span/4-.253,2.511,grate);
  end.P(u,6.33,.414,span/4-.322,2.39,glass);
  end.P(u,9.93,1.225,span/4-.136,2.55,glass);
  if(i<0)p.ac(end,u,5.74,.59)
 }
 for(const [y,d] of [[4.21,1.31],[8.26,1.62],[11.73,1.78]]){
  end.B(0,y,d/2,span,1.17,d,brown,.024,.047);
  end.B(0,y-.55,d-.014,span+.03,.084,.132,trim,.009)
 }
 for(let j=-2;j<=2;j++){
  end.B(j*(span-.22)/4,9.92,1.191,.202,4.63,.307,tile,.01);
  end.B(j*(span-.22)/4,6.22,.548,.219,3.54,.297,tile,.01)
 }
 end.B(0,5.595,1.242,span,.081,.079,steel);
 k.near(74,()=>{
  for(let u=-span/2;u<span/2;u+=.48)end.B(u,5.186,1.242,.031,.814,.042,steel);
  for(let u=-span/2;u<span/2;u+=.83)end.B(u,11.081,1.44,.083,.16,.634,ivory)
 })
}
