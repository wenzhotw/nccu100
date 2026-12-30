// 新聞館外觀：兩翼、中央高段、正門雨棚與階梯。
import {ivory,namedFace,signs} from '../../west-kit.js';
import {faces} from './faces.js';

// 兩翼保留原作的綠色遮陽棚。中央高段依新聞系「新聞館今昔」的紅白直板與金屬棚分層。
export function journalism(k,b,p){
 const pane=p.glass(4,'#fff9e9','#56747f');
 for(const wing of [faces.wing1,faces.wing2]){
  const F=namedFace(k,b,wing),{B,P,W,w,h}=F,n=6,dx=w/n,dy=h/2;
  B(0,.312,.065,w,.624,.16,'#a36755',.012);
  B(0,h-.024,.164,w+.21,.35,.64,'#af604b',.03);
  B(0,h+.125,.497,w+.236,.088,.167,ivory,.008);
  B(0,dy,.19,w,.162,.4,'#cdc4b6',.012);
  for(let i=0;i<=n;i++)B((i-n/2)*dx,h/2,.141,.204,h,.29,ivory,.013);
  for(let j=0;j<2;j++){
   const y=j*dy+.79;
   for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*dx;
    P(u,y+1.08,.035,dx-.24,2.18,pane);
    B(u,y-.049,.142,dx-.18,.116,.32,ivory,.01);
    const shade=B(u,y+2.205,.508,dx-.014,.103,1.012,'#59ae97',.009);
    shade.rotation.order='YXZ';shade.rotation.x=.216;
    B(u,y+2.055,.971,dx-.036,.145,.104,'#43896f',.009);
    if((i+j)%3===1)p.ac(F,u,y-.396,.18)
   }
  }
  for(let i=0;i<3;i++){
   const u=dx*(2*i-2);
   B(u,.34,1,3.78,.662,1.05,i===1?'#73ad56':'#5f9a48',.027,.24);W(u,1,3.78,1.05)
  }
 }
 // 第一段 446 至 457 秒。十三開間，上下留窗，館名由右往左分掛於中央三塊色板。
 const M=namedFace(k,b,faces.tower),top=M.h,low=b.parts[3].h*.8,dx=(M.w-.523)/13;
 const span=top-low-.25,middle=low+span*.483;
 M.B(0,top-.095,.247,M.w+.08,.278,.687,ivory,.021);
 M.B(0,top-.48,.123,M.w-.28,.158,.27,'#ad694e',.012);
 for(let i=-6;i<=6;i++){
  const x=i*dx;
  M.P(x,low+span*.48,.033,dx-.029,span*.962,p.glass(1,'#d9dcce','#7999a5',.46));
  M.B(x,middle,.239,dx-.114,span*.396,.415,'#e29a83',.018,.039);
  // 454 秒近照可見金屬字面與離牆的暗影，兩側落款只保留外形。
  if(i%2===0&&Math.abs(i)<=2){
   const name='館聞新'[i/2+1],font='"Kaiti TC","Noto Serif TC",serif';
   M.P(x+.017,middle-.078,.462,.68,.85,k.text(name,null,'#693a36',128,128,font));
   M.P(x,middle,.514,.68,.85,k.text(name,null,'#c99c74',128,128,font))
  }
  if(Math.abs(i)===3){
   M.B(x,middle,.461,.049,.413,.025,'#785545');
   M.B(x,middle-.298,.47,.09,.098,.032,'#8e4439')
  }
 }
 for(let i=0;i<=13;i++){
  const side=i===0||i===13;
  M.B((i-6.5)*dx,low+span/2,.354,side?.364:.143,span+.112,.742,ivory,side?.022:.009)
 }
 const F=namedFace(k,b,faces.mainEntrance),{w,B,P,W}=F;
 // 銅色水平雨棚是一整片懸臂，兩側的方柱貼牆。中央留出無柱的寬階。
 B(0,low/2,.058,w,low,.18,'#aa9b87',.014);
 P(0,2.128,.164,5.48,2.99,p.door);
 const boards=p.make('新聞館布告',128,128,R=>{
  R('#a19584',0,0,128,128);
  for(let i=0;i<5;i++){R('#e3d8c7',0,i*31,128,1);R('#e3d8c7',i*31,0,1,128)}
  R('#7c8e99',0,49,128,47);R('#eaf0e9',19,45,28,43);R('#c27266',19,65,28,7);
  R('#587386',22,48,21,12);R('#bfc9c8',23,74,19,4)
 });
 for(const s of signs){
  P(s*3.759,2.112,.17,2.051,2.964,boards);
  B(s*4.848,1.927,.269,.371,3.814,.585,'#d3c7b1',.02,.034);W(s*4.848,.277,.371,.59);
  k.near(49,()=>{
   for(let i=0;i<6;i++){
    const [x,z]=[F.X(s*(3+i*.286),.631),F.Z(s*(3+i*.286),.631)];
    k.cyl(x,.725,z,.127,.091,.195,i%3?'#ca704a':'#654b49',.009,7);
    k.cyl(x,.878,z,.076,.138,.156,i%2?'#62984f':'#83b64a',.009,7)
   }
  })
 }
 B(0,3.702,.943,w+.17,.384,2.14,'#b87c62',.026,.084);
 B(0,3.751,2.064,w+.114,.261,.243,'#a56952',.018,.107);
 B(0,3.53,1.011,w+.208,.067,2.13,'#d7ac8e');
 const soffit=p.make('金屬雨棚',512,128,(R,g)=>{
  R('#ba8f75',0,0,512,128);
  for(let i=0;i<=8;i++)R('#ebccaa',0,16*i,512,1);
  for(let i=0;i<=4;i++)R('#ebccaa',128*i,0,1,128);
  for(let i=0;i<4;i++)for(let z of [31,95]){
   g.fillStyle='#fff6dc';g.beginPath();g.arc(64+128*i,z,4,0,Math.PI*2);g.fill()
  }
 });
 P(0,3.486,1.017,w,2.03,soffit).rotation.set(Math.PI/2,F.a,0,'YXZ');
 F.steps(0,9.82,.337,5,.124,1.344);
 k.ball(F.X(4.84,.63),3.388,F.Z(4.84,.63),.093,.102,.107,'#b73135')
}
