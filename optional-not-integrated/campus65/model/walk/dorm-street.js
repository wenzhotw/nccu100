// 指南路二段，2025 年 4 月街景。依原作 zhuangjing-inner 的樓層與開間，
// 將遮陽構件掛在白模朝街的牆上。局部座標由東向西，正深度朝指南路。
import {RepeatWrapping} from 'three';

// 西棟的兩片實牆之間有一道凹縫。保留白模退縮，僅在凹入處開樓梯窗。
function westEnd(F,len,h,j,window){
 const {box:B,plane:P}=F,dy=(h-.52)/5;
 if(j===22){
  P(0,dy*2.5,.035,len,dy*5,window,1,5);
  for(let i=0;i<5;i++)B(0,dy*(i+.21),.11,len,.105,.24,'#e1d4b9');
  return
 }
 B(0,.47,.047,len,.94,.12,'#a9a18e');
 for(let i=1;i<=5;i++)B(0,i*dy,.035,len,.105,.091,'#a99f8b');
 B(0,h-.18,.047,len,.59,.22,'#e1d9c1',.014)
}

// 小方磚、鋁框及高氣窗為一開間。格柵外挑，留出冷氣和支架的厚度。
function panel(k,withWindow){
 const m=k.paint(128,128,g=>{
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  rect(0,0,128,128,'#d6d1bd');
  for(let i=0;i<16;i++)rect(i*8,0,1,128,'#c6c2b2');
  for(let i=0;i<13;i++)rect(0,i*10,128,1,'#bdb9ab');
  rect(0,123,128,5,'#ada99e');
  if(!withWindow)return;
  rect(30,22,68,77,'#686e71');
  rect(33,25,62,71,'#e7e8df');
  rect(36,28,56,65,'#526573');
  rect(36,29,56,14,'#8ca1a8');
  rect(36,47,56,19,'#71868c');
  rect(62,28,4,65,'#c0c5bf');
  rect(36,43,56,4,'#dbddd6');
  rect(28,98,72,4,'#ede8d8');
 });
 m.map.wrapS=m.map.wrapT=RepeatWrapping;
 return m
}

// 東端屋頂綠色採光棚。四周有細格，前方六支橘色斜撐在棚頂構成三角形。
function roofScreen(k,F,x,h){
 const {box:B}=F,frame='#bbd9c7',orange='#bd7935';
 const pane=k.paint(64,64,g=>{
  g.fillStyle='#459e83';g.fillRect(0,0,64,64);
  g.fillStyle='#83cbb2';g.fillRect(0,3,64,9);
  g.fillStyle=frame;g.fillRect(0,0,4,64);g.fillRect(0,0,64,4)
 },true,true);
 pane.map.wrapS=pane.map.wrapT=RepeatWrapping;
 pane.map.repeat.set(8,4);
 pane.opacity=.72;
 B(x,h+.22,-3.4,6.49,.29,5.71,'#928e80',.016);
 B(x,h+1.53,-3.4,6.4,2.36,5.6,pane);
 B(x,h+2.77,-3.4,6.56,.12,5.74,frame,.01);
 for(let i=0;i<6;i++){
  const u=x-2.92+i*1.168;
  B(u,h+1.88,-.39,.128,3.63,.126,orange,.01);
  B(u,h+2.8,-.74,.126,.128,.82,orange);
  const brace=B(u,h+3.21,-.75,.118,.112,1.09,orange);
  brace.rotation.order='YXZ';brace.rotation.x=-.85
 }
}

// 2mTG4w72zcBqlZ2ioCvNZA、auKSx_C5mvzgMAoJsovv1w，朝向 191°。
function longDorm(k,F,len,h){
 const {box:B,plane:P,wall:W}=F,dy=(h-.58)/5,pitch=len/8;
 const tiles=[panel(k,false),panel(k,true)];
 for(let i=0;i<8;i++){
  const u=(i-3.5)*pitch,blank=i===3||i===7;
  P(u,dy*2.5,.026,pitch,dy*5,tiles[blank?0:1],1,5);
  if(blank)continue;
  k.near(75,()=>{
   for(let j=1;j<=4;j++){
    if((i+j)%3===0)continue;
    const y=(j+.15)*dy;
    B(u+.38,y,.229,.83,.417,.423,'#d2d7d2',.014);
    B(u+.27,y,.447,.431,.281,.024,'#768389');
    B(u+.38,y-.24,.256,.98,.072,.53,'#989a92')
   }
  })
 }
 // 各組豎片的疏密不同。以開間為單位保留貫穿五層的垂直線，斜片繞豎軸偏轉。
 const colors=['#c08038','#dfa94a','#aebaba','#67899f','#e7ddc4','#bf8b47'];
 const groups=[[0,1,4,3],[4,2,0],[1,0,5,3,4],[2,4],[1,3,4,5],[0,4,2],[5,1,4,0],[3,2]];
 for(const [i,group] of groups.entries()){
  for(const [j,tone] of group.entries()){
   const u=(i-3.5)*pitch+(j-(group.length-1)/2)*.474;
   const blade=B(u,dy*2.5+.13,.618,.147,dy*5-.05,.308,colors[tone]);
   blade.rotation.y+=j%3===0?.32:j%3===1?-.18:0
  }
 }
 for(let i=0;i<=5;i++){
  const y=i*dy+.12;
  B(0,y,.81,len+.034,.118,.126,'#765039',.009);
  k.near(75,()=>{
   for(let j=0;j<=8;j++)B((j-4)*(len-.21)/8,y,.416,.09,.108,.78,'#896349')
  })
 }
 B(0,h-.038,.142,len+.1,1.023,.52,'#686966',.022);
 B(0,h+.495,.144,len+.16,.126,.59,'#555854',.01);
 roofScreen(k,F,-len/2+3.62,h);
 B(0,.119,.48,len,.238,.95,'#9d9e8f');
 W(0,.39,len,.78)
}

// 0UOATNMyM39V-NeVayzSFA，朝向 192°。腰牆與雙聯窗交替，低層柱後維持原牆線。
function eastDorm(k,F,len,h){
 const {box:B,plane:P,wall:W,post:C}=F,dy=(h-.51)/5;
 const bays=Math.round(len/3.8),pitch=len/bays;
 const panel=k.paint(128,128,g=>{
  g.fillStyle='#e4d9bd';g.fillRect(0,0,128,128);
  for(const x of [19,65]){
   g.fillStyle='#9e9e94';g.fillRect(x,16,45,85);
   g.fillStyle='#efefe7';g.fillRect(x+2,18,41,81);
   g.fillStyle='#4d626e';g.fillRect(x+5,21,35,75);
   g.fillStyle='#92aab4';g.fillRect(x+5,21,35,17);
   g.fillStyle='#d6d9d4';g.fillRect(x+5,38,35,3);g.fillRect(x+21,41,3,55)
  }
 });
 panel.map.wrapT=RepeatWrapping;
 const joints=k.paint(64,128,g=>{
  g.fillStyle='#e9e5d6';g.fillRect(0,0,64,128);
  for(let j=0;j<128;j+=32){g.fillStyle='#b2b1a9';g.fillRect(0,j,64,2)}
 });
 joints.map.wrapT=RepeatWrapping;
 B(0,dy/2,.038,len,dy,.081,'#596061');
 B(0,dy*3,.214,len,dy*4,.431,'#ddcfb1');
 for(let i=0;i<=bays;i++){
  const x=Math.min(len-.26,Math.max(.26,i*pitch))-len/2;
  C(x,.18,.26,dy,'#b4b7b6');W(x,.18,.52,.52);
  B(x,dy*3,.476,.371,dy*4,.12,'#acafaa');
  if(i===bays)break;
  const u=(i+.5)*pitch-len/2;
  if(i%2){
   P(u,dy*3,.451,pitch-.62,dy*4,joints,1,4);
   continue
  }
  P(u,dy*3,.451,pitch-.24,dy*4,panel,1,4);
  for(let r=1;r<5;r++){
   const y=(r+.13)*dy;
   B(u,y,.655,pitch*.707,.52,.46,'#8b5f42',.018);
   B(u,y+.27,.675,pitch*.733,.073,.54,'#b18256');
   k.near(75,()=>{
    for(let j=-1;j<=1;j++)B(u,y+j*.126,.898,pitch*.702,.041,.04,'#5d402e')
   })
  }
 }
 B(0,dy,.305,len+.13,.296,.722,'#cebf9f',.022);
 B(0,h-.217,.281,len+.21,.63,.683,'#886748',.026);
 B(0,.43,1.03,len,.86,.75,'#628d54',0,.17);
 W(0,1.03,len,.75)
}

export function dormStreet(k,F,n,style,mat,len,h,j){
 if(n===39&&j>=20&&j<=24){
  westEnd(F,len,h,j,mat(style,'dorm'));
  return true
 }
 if(n===41&&j===4)longDorm(k,F,len,h);
 else if(n===42&&j===7)eastDorm(k,F,len,h);
 else return false;
 // 圍籬改沿街道落位，舊貼牆基腳收作花台邊石，保留原有阻擋範圍。
 const v=n===41?1.08:1.57;
 F.box(0,.141,v,len,.282,.29,'#b9b8aa',.012);
 F.wall(0,v,len,.26);
 return true
}
