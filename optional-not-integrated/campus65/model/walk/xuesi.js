// 學思樓與跨八德道的二樓連橋。外牆分成淺灰勒腳、褐色實牆和成組的直窗。
// 一樓沿用影片中的門廊和斜坡，座椅與花槽只在二樓，不給橋下增加碰撞。
import {RepeatWrapping,TorusGeometry} from 'three';
const pi=Math.PI,cream='#f0eee3',slate='#415367',stucco='#a37956',base='#d9dcda';
const roman='"Noto Serif TC","Songti TC",serif';
const floor2=4.32,materials=new WeakMap();
function finishes(k){
 if(materials.has(k))return materials.get(k);
 const window=k.paint(128,256,g=>{
  const rect=(c,...p)=>{g.fillStyle=c;g.fillRect(...p)};
  rect('#596863',0,0,128,256);
  rect('#e6e5d5',2,2,124,252);
  rect('#96c9c3',7,9,114,172);
  for(let i=0;i<7;i++)rect('#89bdb7',12+i*16,9,6,172);
  rect('#547d7f',7,188,54,59);
  rect('#476d70',67,188,54,59);
  rect('#92aeac',7,230,114,4)
 });
 const tile=k.paint(256,256,g=>{
  g.fillStyle='#858c8b';g.fillRect(0,0,256,256);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   g.fillStyle=['#a7aca9','#afb2ad','#aaafab'][(i+2*j)%3];g.fillRect(i*64+1,j*64+1,62,62)
  }
 });
 // 指南路側外掛的白色網罩。每兩個模組共用一塊托板。
 const grille=k.paint(128,128,g=>{
  g.scale(1,4/3);
  g.fillStyle='#859594';g.fillRect(0,0,128,96);
  g.fillStyle='#b4bdb6';g.fillRect(8,8,112,80);
  g.fillStyle='#e3e5dc';
  for(let i=0;i<15;i++)g.fillRect(8+i*8,6,3,84);
  for(let i=0;i<10;i++)g.fillRect(4,7+i*9,120,3);
  g.strokeStyle=cream;g.lineWidth=12;g.strokeRect(0,0,128,96)
 });
 for(const m of [window,tile,grille])m.map.wrapS=m.map.wrapT=RepeatWrapping;
 // 八德道 2024 年 10 月街景中，一樓三扇玻璃較深，二樓仍是淺色。
 const green=window.clone();green.color.set('#7ba998');
 const set={window,green,tile,grille};materials.set(k,set);return set
}

// 跨廊下方保留兩層後退窗帶，轉角白柱和欄牆立在前緣。最上層才連成整排高窗。
function courtyard(k,F,h,door){
 const {box:B,plane:P}=F;
 const bay=3.04,top=floor2+(h-floor2)*2/3,storey=(top-floor2)/2;
 const {window,green}=finishes(k);
 for(let i=0;i<2;i++){
  const y=floor2+i*storey;
  for(let j=-2;j<=2;j++){
   const u=j*bay;
   if(j||i)P(u,y+1.27,.03,bay-.08,1.77,green,4);
   if(!j)continue;
   B(u,y+.36,.89,bay-.05,.72,.19,base);
   for(const dy of [.79,.98,1.17])B(u,y+dy,.89,bay-.04,.037,.047,cream);
   for(const x of [-.8,0,.8])B(u+x,y+.95,.89,.04,.46,.045,cream)
  }
  B(0,y+storey-.16,.47,15.85,.32,1.03,base)
 }
 for(let j=-2.5;j<=2.5;j++)B(j*bay,(floor2+top)/2,.82,.24,top-floor2,.38,cream,.011);
 // 一樓的牌牆偏東，二樓入口則正對橋心。門上扁肋只跨過中間一開間。
 B(0,floor2+1.15,.082,2.74,2.29,.08,slate);
 P(0,floor2+1.16,.14,2.58,2.08,door);
 for(let j=0;j<2;j++)B(0,floor2+.07+j*.14,.64-j*.2,2.93,.14,1.25-j*.4,'#b99977');
 const sill=floor2+2.44;
 for(let j=-4;j<=4;j++)B(j*.293,(top+sill)/2,.92,.111,top-sill,.53,cream,.009);
 B(0,(top+h)/2,.56,15.9,h-top,1.17,stucco);
 const pitch=.865;
 P(0,top+1.58,1.158,pitch*17,1.47,window,17);
 B(0,top+.82,1.19,pitch*17+.12,.074,.16,cream);
 for(let j=-8.5;j<=8.5;j++)B(j*pitch,top+1.58,1.27,.078,1.71,.312,cream);
 B(0,h+.02,.56,15.91,.108,1.21,'#a79d8c')
}

// 兩翼朝八德道各三扇，保留窗組兩旁的大片實牆。側牆依折角分組，
// 短牆、樓梯間及屋頂突出物不外推開窗。內院冷氣格柵只在近處顯示。
function wing(k,F,j,len,h){
 const {box:B,plane:P}=F;
 B(0,floor2/2,.015,len,floor2,.058,base);
 B(0,(h+floor2)/2,.015,len,h-floor2,.058,stucco);
 B(0,h+.013,.01,len,.105,.133,'#947557');
 k.near(58,()=>{
  for(const y of [.84,1.68,2.52])B(0,y,.047,len,.018,.013,'#afb7b7')
 });
 const front=j===2||j===6,inner=j===3||j===5;
 const rear=j===12||j===20;
 if(!front&&!inner&&!rear&&![1,7,11,21].includes(j))return;
 const {window,green,grille}=finishes(k);
 const groups=rear?(j===12?2:3):1;
 const count=front?3:inner?4:rear?3:5,pitch=front?1.21:inner?1.06:rear?1.12:.9;
 for(let group=0;group<groups;group++){
  const u=(group-(groups-1)/2)*len/groups,w=count*pitch;
  for(let i=0;i<3;i++){
   const y=floor2+(h-floor2)*(i+.53)/3;
   B(u,y,.053,w+.06,1.88,.038,'#766049');
   P(u,y,.084,w,1.81,window,count);
   B(u,y-.934,.127,w+.06,.075,.209,cream);
   if(rear){
    B(u,y-1.36,.451,2.02,.676,.699,'#d8ded8',.016);
    P(u,y-1.36,.811,1.99,.638,grille,2);
    B(u,y-1.715,.423,2.13,.084,.815,'#b9c3bd');
    k.near(54,()=>{
     for(const s of [-1,1]){
      B(u+s*.987,y-1.36,.447,.055,.69,.737,cream);
      B(u+s*.87,y-1.811,.302,.064,.143,.526,'#889391')
     }
    })
   }
  }
  if(front||inner||rear){
   const y=3.14;
   P(u,y,.08,w,1.45,green,count);
   B(u,y+.35,.096,w,.061,.061,cream);
   B(u,y-.74,.119,w+.04,.066,.171,'#bdc6bf')
   if(rear){
    // 帶窗下方另有一排接近地面的氣窗，中間留出淺色實牆。
    B(u,.671,.064,w-.31,.497,.049,slate);
    P(u,.672,.103,w-.42,.39,green,4);
    B(u,.411,.123,w-.28,.076,.206,'#bcc5bf')
   }
  }else{
   for(const side of [-1,1])P(side*pitch*.5,3.32,.081,.43,1.05,green)
  }
  const start=front||inner||rear?2.03:2.61,end=h-.54;
  for(let i=0;i<=count;i++)B(u-w/2+i*pitch,(start+end)/2,.224,.112,end-start,.405,cream,.009)
 }
 if(j===6)F.text(2.46,4.58,.083,1.13,.29,'學思樓','#59423a');
 if(inner)k.near(65,()=>{
  const edge=j===3?1.91:-1.91;
  for(const y of [5.09,8.06]){
   B(edge,y,.42,1.31,.66,.61,'#7f8d8a');
   for(let i=-2;i<=2;i++)B(edge,y+i*.166,.743,1.46,.045,.069,cream);
   for(let i=-1;i<=1;i++)B(edge+i*.71,y,.444,.041,.82,.71,cream)
  }
 })
}

// 八德道西翼牆邊的樹穴、低鋼架與停放的車。沿牆排列，避開入口和路緣。
function bicycleBay(k,F){
 const {box:B,post:C}=F;
 const iron='#667679',tyre='#36414c';
 k.near(65,()=>{
  for(const side of [-1,1]){
   const x=side*2.67;
   B(x,.068,.41,.88,.12,.72,'#a19987');
   B(x,.14,.41,.78,.035,.65,'#756c55');
   C(x,.37,.073,3.1,'#73614b');
   for(let i=-1;i<=1;i++)
    k.ball(F.X(x+i*.49,.56),3.95-.58*Math.abs(i),F.Z(x+i*.49,.56),.72,.98,.63,['#598340','#79a849','#639647'][i+1])
  }
  for(const y of [.12,.39])B(0,y,.24,4.26,.04,.04,iron);
  for(let i=-5;i<=5;i++)C(i*.42,.24,.022,.42,iron)
 });
 k.near(36,()=>{
  const hoop=new TorusGeometry(.296,.023,4,16);
  for(const [x,color] of [[-1.04,'#ab453c'],[1.01,'#476584']]){
   for(const dx of [-.5,.5]){
    const m=B(x+dx,.341,.46,1,1,1,tyre);
    m.geometry=hoop;
    for(let i=0;i<4;i++){
     const r=B(x+dx,.341,.46,.58,.009,.009,iron);
     r.rotation.order='YXZ';r.rotation.z=i*pi/4
    }
   }
   function tube(a,b,c,d){
    const r=B(x+(a+c)/2,(b+d)/2,.46,Math.hypot(c-a,d-b),.043,.04,color);
    r.rotation.order='YXZ';r.rotation.z=Math.atan2(d-b,c-a)
   }
   tube(-.5,.34,-.04,.31);tube(-.5,.34,-.18,.76);tube(-.04,.31,-.2,.89);
   tube(-.04,.31,.4,.77);tube(-.18,.76,.4,.77);tube(.5,.34,.35,.99);
   B(x-.2,.89,.46,.254,.058,.118,tyre);
   B(x+.35,1,.46,.054,.048,.48,iron)
  }
 })
}

// 臨街梯塔不沿用教室窗格。灰白牆面延續到地下室採光口和弧形雨棚。
function streetTower(F,j,len){
 const {box:B}=F;
 B(0,floor2/2,.015,len,floor2,.058,base);
 for(const y of [.84,1.68,2.52,3.36])B(0,y,.047,len,.018,.013,'#afb7b7');
 if(j!==4)return;
 B(0,.791,.087,2.33,1.31,.121,slate,.009);
 for(let i=0;i<4;i++)B((i-1.5)*.56,.788,.154,.52,1.19,.064,'#617d80');
 for(const y of [.202,1.39])B(0,y,.176,2.35,.069,.154,'#aab2ad');
 // 七段棚板和金屬壓條共用半徑，兩側收在梯塔的寬度內。
 const r=1.84,step=.228;
 for(let i=-3;i<=3;i++){
  const angle=i*step,u=r*Math.sin(angle),y=.245+r*Math.cos(angle);
  const width=2*r*Math.tan(step/2)+.009;
  for(const [v,d,t,c] of [[.54,.989,.049,'#9cb9bd'],[1.049,.071,.09,'#708789']]){
   const part=B(u,y,v,width,t,d,c);
   part.rotation.order='YXZ';part.rotation.z=-angle
  }
 }
 for(const s of [-1,1])B(s*1.3,1.5,.539,.061,.081,1.046,'#708789')
}

export function xuesiFace(k,F,id,j,len,h,style,mat,entranceSteps){
 if(id!==0){
  if(id===1&&[3,4,5].includes(j))streetTower(F,j,len);
  return
 }
 if(j===2)bicycleBay(k,F);
 if(j===4)xuesiPorch(k,F,style,mat,h,entranceSteps);
 else if(j<13||j>19)wing(k,F,j,len,h)
}

// 學思樓正門。影片一 1712 至 1730 秒的橋下深色題字牆、九級棕色石階、圓柱、
// 鐵灰色扶手及右側告示牌。保留原作 xuesi-hall 的題字字型與三道綠窗。
function xuesiPorch(k,F,style,mat,h,entranceSteps){
 const {box:B,wall:W,plane:P,post:C,a,x,z}=F;
 const moss='#526562',metal='#8b999a',u=.75;
 // 補足內院和兩翼牆腳至既有八德道步道的缺口，保留側門車道和步道鋪面。
 const apron=(l,r,b,f)=>tileDeck(k,F,(l+r)*.5,(b+f)*.5,r-l,f-b,.008);
 apron(-8.08,8.08,0,6.89);
 apron(-14.87,15.38,6.89,7.87);
 apron(14.43,15.38,-9.58,6.89);
 apron(10.97,14.43,-2.72,.18);
 const panel=k.paint(512,256,g=>{
  g.fillStyle=moss;g.fillRect(0,0,512,256);
  g.fillStyle='#8f9f91';g.fillRect(0,134,512,37);
  g.textAlign='center';g.fillStyle='#fff5db';g.font='bold 88px '+roman;
  [...'學思樓'].forEach((c,i)=>g.fillText(c,90+166*i,117));
  g.fillStyle='#701f1c';g.font='bold 24px Arial, sans-serif';g.fillText('SYUE SIH BUILDING',256,159)
 },false);
 B(0,1.97,.027,15.91,4,.1,'#c9c4b6');
 const {green}=finishes(k);
 for(const sign of [-1,1]){
  const width=5.74-sign*u;
  P(u+sign*(1.99+width/2),2.51,.106,width,2.05,green,4)
 }
 B(u,1.93,.23,4.04,3.86,.33,'#524e48',.018);
 P(u,2.36,.413,2.84,1.4,panel);
 B(u,1.52,.42,2.93,.44,.15,'#654a3d');
 entranceSteps(k,F,u,3.24,1.49,2.745,9,1.17,true);
 for(let s of [-1,1]){
  C(u+2.13*s,4.18,.272,3.8,cream);W(u+2.13*s,4.18,.54,.54);
  B(u+4.47*s,.26,6.18,1.26,.52,3.16,'#b7bbad',.017,.096);
  W(u+4.47*s,6.18,1.26,3.13);
  for(let i=0;i<4;i++){
   k.ball(F.X(u+4.47*s,5.1+i*.73),.67,F.Z(u+4.47*s,5.1+i*.73),.66,.56,.67,i%2?'#719651':'#849f50')
  }
 }
 // 二樓露台與白模橋頭共用標高，橋下不註冊空中的地面碰撞。
 const back=6.915;
 B(0,4.059,back/2,15.96,.52,back,'#dad6c9');
 tileDeck(k,F,0,back/2,15.88,back,floor2+.012);
 for(let s of [-1,1]){
  const l=7.96-2.15-s*u,dx=u+s*(2.15+l/2);
  B(dx,4.667,6.75,l,.7,.24,'#dedbcf',.01);
  B(dx,5.05,6.75,l,.073,.29,cream);
  B(dx,4.55,5.88,l-.12,.47,1.3,'#8aab5e',0,.16);
  for(let j=0;j<4;j++)k.ball(F.X(dx+l*(j-1.5)/4,5.91),4.9,F.Z(dx+l*(j-1.5)/4,5.91),l*.15,.4,.57,j%2?'#719654':'#8ba654')
 }
 courtyard(k,F,h,mat(style,'door'));
 // 側向平台沿右側外牆轉彎往路口下降，對應影片一 1750 至 1762 秒。
 const start=1.49,finish=8.27,len=finish-start,right=6.72;
 B(4.52,.585,.73,4.46,1.17,1.52,'#bdbdb3');
 B(right,.585,.73,1.28,1.17,1.52,'#bdbdb3');
 const slope=B(right,.513,(start+finish)/2,1.33,.145,Math.hypot(len,1.17),'#bdbdb3');
 slope.rotation.order='YXZ';slope.rotation.x=Math.atan2(1.17,len);
 const cos=Math.cos(a),sin=Math.sin(a);
 k.floor((px,pz)=>{
  const dx=(px-x)*cos-(pz-z)*sin,dv=(px-x)*sin+(pz-z)*cos;
  if(dx>=u+1.6&&dx<right+.65&&dv>=0&&dv<=start)return 1.17;
  if(Math.abs(dx-right)<.665&&dv>=start&&dv<=finish)return 1.17*(finish-dv)/len;
  return 0
 });
 for(let side of [-1,1]){
  const dx=right+side*.65;
  for(const dy of [.04,.58,.864]){
   const width=dy===.04?.128:.051;
   const bar=B(dx,.585+dy,(start+finish)/2,width,dy===.04?.106:.05,Math.hypot(len,1.17),dy===.04?'#a5a6a2':metal);
   bar.rotation.order='YXZ';bar.rotation.x=slope.rotation.x
  }
  for(let j=0;j<=11;j++)B(dx,.432+1.17*(1-j/11),start+len*j/11,.042,.865,.045,metal);
  W(dx,(start+finish)/2,.063,len)
 }
 B(4.18,2.04,1.456,3.82,.065,.064,metal);
 for(let i=0;i<8;i++)B(2.37+.535*i,1.61,1.456,.055,.87,.055,metal);
 W(4.18,1.456,3.82,.068);
 B(3.57,.86,4.36,.94,1.72,.18,slate,.013,.055);
 const sign=k.paint(128,256,g=>{
  g.fillStyle='#eff2ef';g.fillRect(0,0,128,256);
  g.fillStyle='#b76559';g.fillRect(0,39,128,5);
  g.fillStyle='#445464';g.font='bold 23px '+roman;g.fillText('學思樓',10,28);
  for(let i=0;i<8;i++)g.fillRect(12,77+13*i,i%3?86:61,4)
 });
 P(3.57,.88,4.469,.83,1.56,sign);
 W(3.57,4.36,.84,.18)
}

// 灰磚順著橋頭折角續至二樓廊下。接縫與兩端平台錯開少許高度，避免閃爍。
function tileDeck(k,F,u,v,w,d,y){
 const m=F.plane(u,y,v,w,d,finishes(k).tile,w/1.92,d/1.92);
 m.rotation.order='YXZ';m.rotation.x=-pi/2
}

function gardenBridge(k,face,p,h){
 const left=p[4][0],right=p[0][0],end=p[1][1],edge=right-.25;
 const F=face(0,0,0);
 function pave(x1,x2,z1,z2){
  tileDeck(k,F,(x1+x2)/2,(z1+z2)/2,x2-x1,z2-z1,h+.018)
 }
 pave(p[2][0],right,end,p[4][1]);
 pave(left,right,p[4][1],p[0][1]);
 pave(left,p[7][0],p[7][1],p[6][1]);
 const seat='#d5d6c9',wood='#b97f49';
 // 右側花槽兼作椅背，向西留出走道。木條在近景才細分。
 for(let v of [1.02,4.56,8.12]){
  const z=end+v;
  k.box(edge-.45,h+.195,z,.76,.38,1.7,seat,.015,.052);
  k.box(edge-.198,h+.61,z,.248,.56,1.7,seat,.013,.038);
  k.box(edge-.562,h+.418,z,.505,.063,1.47,wood);
  const back=k.box(edge-.402,h+.65,z,.071,.49,1.47,wood);
  back.rotation.z=-.206;
  k.near(55,()=>{
   for(let i=-1;i<=1;i++){
    k.box(edge-.564+.119*i,h+.452,z,.009,.007,1.47,'#755238');
    k.box(edge-.439+.023*i,h+.65+.11*i,z,.01,.012,1.47,'#755238').rotation.z=-.206
   }
  })
 }
 for(let v of [2.79,6.36]){
  const x=edge-.49,z=end+v;
  k.box(x,h+.339,z,.968,.651,1.73,seat,.015);
  k.box(x,h+.674,z,1.05,.089,1.78,cream,.007);
  k.box(x,h+.719,z,.887,.022,1.59,'#927857');
  for(let i=-1;i<=1;i++)k.ball(x,h+.79,z+i*.48,.4,.195,.385,i?'#72954b':'#80ad54');
  k.cyl(x,h+1.68,z,.054,.095,1.87,'#806041',.008,7);
  for(let i=-1;i<=1;i++){
   k.ball(x+i*.38,h+2.84-Math.abs(i)*.47,z+i*.36,.62,.69,.6,['#447f48','#79ac4c','#609748'][i+1])
  }
 }
}

export function footbridge(k,face,p,y,h){
 // B09 第八塊是八角折線。扶牆沿每條露出的邊走，避開兩端入口，
 // 兩端各自接入原有的逸仙樓雨遮與學思樓露台。
 k.poly(p,y,h,'#aca99d');
 gardenBridge(k,face,p,h);
 const deck='#deddd1',rim='#f0eee3';
 for(let j of [0,2,3,4,6,7]){
  const [x,z]=p[j],[u,v]=p[(j+1)%p.length],len=Math.hypot(x-u,z-v);
  const {box:B}=face((x+u)*.5,(z+v)*.5,Math.atan2(z-v,u-x));
  B(0,h+.419,-.104,len+.012,.84,.22,deck);
  B(0,h+.866,-.103,len+.027,.086,.285,rim);
  for(let d of [-.156,.432])B(0,h+d,.014,len+.027,.041,.025,rim)
 }
 const x=(p[1][0]+p[2][0])*.5,z=(p[1][1]+p[2][1])*.5;
 // 影片一 1712、1715、1722 秒。學思樓側有一對承橋圓柱，前方四支紅黃短柱。
 for(let side of [-1,1]){
  k.cyl(x+side*1.78,y/2,z+.35,.296,.296,y,cream,.015,10);
  k.wall(x+side*1.78,z+.35,.57,.57);
  for(let d of [.628,3.27]){
   const dx=x+side*d;
   k.cyl(dx,.425,z+.63,.075,.099,.85,'#d75b4a',.006,8);
   k.cyl(dx,.54,z+.63,.093,.097,.19,'#f5ca53',0,8);
   k.wall(dx,z+.63,.161,.161)
  }
 }
 // 橋下沿用八德道的柏油與兩側鋪磚，行穿線對準天橋入口。
 for(let j=-2;j<=2;j++)k.flat(x,.034,-103.1+j*.834,2.86,.424,'#fbf8eb');
 k.near(64,()=>{
  for(let i=0;i<10;i++){
   const dz=z+.85+i*1.03;
   k.flat(x,y-.012,dz,.54,.68,'#7b827e').rotation.x=pi/2;
   k.flat(x,y-.019,dz,.48,.51,i%2?'#9b9c91':'#d2cfbf').rotation.x=pi/2
  }
 })
}
