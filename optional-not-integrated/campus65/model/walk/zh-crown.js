// 以院名牆中線建立對稱的觀測座標。U 向拍攝者右手，D 為退後距離。
// 弧幕仍逐段取自 B27 第 2 量體，視覺構件不另外註冊地面碰撞。
import {bearing,court} from './zh-frame.js';
const A=bearing+Math.PI;
const peach='#edcec2',joint='#c4a199',edge='#fbdfd2',steel='#34424d',bronze='#756062';
const pos=(u,d)=>court(117+u/1.14099,-65-d/1.15);
export function crown(k,face,p,h){
 const [x,z]=pos(0,0),f=face(x,z,A);
 const B=(u,y,d,w,t,l,c,o=0)=>f.box(u,y,-d,w,t,l,c,o);
 const P=(u,y,d,w,t,m)=>f.plane(u,y,-d,w,t,m);
 // 從羅馬廣場面對玻璃，左右端牆均有獨立小窗。塔名由上而下分列。
 for(const side of [-1,1]){
   const right=side===1,w=right?4.42:3.94,u=right?8.65:-9.865,d=right?25.83:25.635;
   B(u,15.238,d+1.4,w,20.96,2.84,peach,.007);
   for(let i=0;i<6;i++)B(u,6.97+i*3.29,d-.029,w,.049,.051,joint);
   B(u,h-.018,d+1.32,w+.045,.127,2.84,edge,.009);
   B(u-.58*side,15.48,d-.036,.037,20.46,.042,joint);
   for(let i=0;i<5;i++){
     const a=u-side*1.395,y=22.43-i*3.29;
     B(a,y,d-.046,1.11,1.35,.069,'#b18e87');
     B(a,y,d-.092,.848,1.061,.069,'#413a40');
     B(a,y-.161,d-.132,.694,.62,.044,'#64808b');
     B(a,y-.566,d-.172,1.08,.079,.286,edge)
   }
   if(right)for(let i=0;i<4;i++){
    const ch='綜合院館'[i],y=22.56-i*3.29;
    for(const [ox,oy,dep,c] of [[.032,-.054,.083,'#80522d'],[0,0,.106,'#f7cb61']])
     P(u+.293+ox,y+oy,d-dep,1.55,1.91,k.text(ch,null,c,168,174,'"BiauKai","Kaiti TC","Songti TC",serif'))
   }
 }
 // 由內圈筒體往外展開，18 道放射狀鋼肋跨過挑空，曲線薄簷向前微翹。
 const point=(i,outer)=>{
   const t=i/18-.5;return [-.63+t*(outer?16.34:9.23),(outer?20.35:27.26)+t*t*(outer?5.84:2.39)]
 };
 function beam(a,b,y,thick,depth,c,dy=0){
  const [ax,az]=pos(...a),[bx,bz]=pos(...b),dist=Math.hypot(bx-ax,bz-az);
  const m=k.box((ax+bx)*.5,y+dy*.5,(az+bz)*.5,Math.hypot(dist,dy)+.043,thick,depth,c,0,0,Math.atan2(az-bz,bx-ax));
  m.rotation.order='YXZ';m.rotation.z=Math.atan2(dy,dist)
 }
 for(let i=0;i<=18;i++){
  const a=point(i,false),b=point(i,true);
  beam(a,b,h+1.42,.274,.161,i%3?bronze:steel,.626);
  if(i%3===0)B(a[0],h+.674,a[1],.29,1.471,.311,steel);
  if(i===18)break;
  const c=point(i+1,true);
  beam(b,c,h+2.052,.228,.68,steel);
  beam(b,c,h+2.18,.047,.699,'#c2aba0');
  beam(a,point(i+1,false),h+1.42,.334,.21,bronze)
 }
 for(let i=0;i<3;i++)B(-.63,h+1.648+i*.156,25.36-i*1.76,11.16+i*1.65,.11,.09,steel);
 B(-.64,h+.489,28.94,8.13,.93,2.86,'#496573');
 // 一張共用反光圖跨越折線各分段。兩側樑板、遠處山形在彎角連續。
 const glass=k.paint(1024,1024,g=>{
  const sky=g.createLinearGradient(0,0,0,1024);
  for(const [p,c] of [[0,'#608a9b'],[.27,'#88b1c1'],[.7,'#5c879b'],[1,'#3e697b']])sky.addColorStop(p,c);
  g.fillStyle=sky;g.fillRect(0,0,1024,1024);
  g.fillStyle='#3c5260';g.beginPath();g.moveTo(698,0);g.lineTo(1024,0);g.lineTo(1024,1024);g.lineTo(664,1024);g.fill();
  for(let i=-2;i<12;i++){
   g.fillStyle='#617079';g.beginPath();g.moveTo(699,i*93+40);g.lineTo(1024,i*93-30);g.lineTo(1024,i*93-4);g.lineTo(698,i*93+68);g.fill()
  }
  g.fillStyle='#38545e';
  for(let i=0;i<14;i++){const y=747+40*Math.sin(i*1.09)+i*8;g.fillRect(i*52,y,53,1024-y)}
  for(let i=0;i<17;i++){
   g.fillStyle=i%2?'#c5d6d7':'#b4cbcf';g.fillRect(0,i*64,1024,2);
   g.fillStyle='#ecfffe';g.fillRect(163+(i%4)*10,i*64,78,3);
  }
  for(let i=1;i<12;i++){g.fillStyle='rgba(222,235,236,.44)';g.fillRect(i*85,0,1.47,1024)}
 },false);
 let run=0;
 const lengths=p.slice(10,18).map(([x,z],i)=>Math.hypot(p[11+i][0]-x,p[11+i][1]-z));
 const total=lengths.reduce((a,x)=>a+x,0),base=4.79;
 for(let i=0;i<lengths.length;i++){
  const [x,z]=p[10+i],[u,v]=p[11+i],len=lengths[i];
  const F=face((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x));
  const panel=F.plane(0,(h+base)*.5,.085,len+.041,h-base,glass);
  panel.geometry=panel.geometry.clone();
  const uv=panel.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,(run+uv.getX(i)*len)/total);
  run+=len;
  F.box(0,h-.029,.121,len+.095,.186,.28,'#596469',.006)
 }
}
// 操場側可看到挑空的高層退台和淺色斜邊頂梁。
export function southRoof(k,F,len,top){
 const {box:B,plane:P}=F;
 const mid=top+3.61;
 B(0,top+.21,-3.92,len,.54,8.13,'#877275');
 B(0,mid,-6.41,len-.5,7.51,.29,'#605459');
 for(let j=0;j<2;j++){
  const y=top+2.21+j*2.87;
  for(let i=-3;i<=3;i++)B(i*2.13,y,-6.18,1.35,1.82,.16,steel);
  B(0,y-1.13,-5.75,len,.16,1.13,joint);
  B(0,y-.31,-5.21,len,.08,.09,edge)
 }
 B(0,top+7.559,-3.46,len+.173,.6,7.37,'#bda29c');
 B(0,top+7.298,-.16,len+.2,2.17,.59,peach,.018);
 for(let i=-4;i<=4;i++){
  B(i*2.05,top+7.354,.144,.034,1.95,.033,joint);
  B(i*2.05,top+6.536,-2.37,.169,.312,4.35,bronze)
 }
 for(let s of [-1,1]){
  B(s*(len*.5-.345),top+3.359,-1.661,.739,6.72,3.33,peach,.019);
  B(s*(len*.5-1.17),top+3.62,-3.2,.33,7.3,.392,steel)
 }
}

// 河側空拍第七至九張。兩座塔在平面上互轉半圈，樓梯和電梯機房突出屋面。
// 外圍高牆依折線包住較低的屋面，不跨過雙塔間的空隙。
export function towerRoof(k,p,id,h){
 const tall=id<2;
 const height=tall?2.26:id===2?.85:.48;
 for(const [j,[x,z]] of p.entries()){
   // 與高出屋面的梯間或主塔共用牆的位置不重複築牆。
   if((id===0&&[4,5,6].includes(j))||(id===1&&[1,2,3].includes(j))||
      (id===2&&j>=7&&j<=20))continue;
   const [u,v]=p[(j+1)%p.length],len=Math.hypot(u-x,v-z);
   if(len<.2)continue;
   const a=Math.atan2(z-v,u-x);
   k.box((x+u)/2,h+.07+height/2,(z+v)/2,len+.11,height,.27,'#dfbfb8',0,0,a);
   k.box((x+u)/2,h+.14+height,(z+v)/2,len+.21,.14,.37,'#e9d7ce',.012,0,a)
 }
 if(tall){
   // 兩個高凸屋突已包含在量體內，沿內緣補設備間、風管和維修平台。
   const B=(x,y,z,w,t,d,c,o)=>k.box(id?-236.36-x:x,h+y,id?51.21-z:z,w,t,d,c,o);
   B(-130.35,1.31,7.64,4.21,2.48,6.18,'#e0bfb6',.027);
   B(-130.35,2.63,7.64,4.52,.2,6.43,edge,.013);
   B(-130.35,2.74,7.64,4.03,.075,5.98,'#8c8785');
   B(-129.24,.44,.5,4.84,.66,.97,'#aaa19e');
   B(-131.01,.44,2.61,.97,.66,4.31,'#aaa19e');
   B(-114.52,.41,-6.62,11.9,.58,.87,'#aaa19e');
   B(-120.1,.41,-5.3,.87,.58,2.66,'#aaa19e');
   for(let i=0;i<4;i++)B(-128.21,.87+i*.23,7.64,.12,.12,4.7,steel);
   for(let i=0;i<3;i++){
     const x=-126.21+i*2.04;
     B(x,.69,-6.58,1.76,1.24,1.57,'#d5d6cf',.021);
     B(x,1.34,-6.58,1.37,.09,1.13,'#737f85')
   }
 }
 if(id===2){
   // 弧幕後方的中央低座有兩組雙風扇。圓葉口向上，管路沿兩組間隙折回機房。
   for(const z of [25.14,31.2]){
     k.box(-130.73,h+.32,z,9.34,.53,4.57,'#797474');
     for(const x of [-133.02,-128.44]){
       k.box(x,h+1.97,z,4.13,2.84,4.14,'#aab3b6',.035);
       k.box(x,h+3.4,z,4.27,.16,4.24,'#d5d9d6',.013);
       k.cyl(x,h+3.59,z,1.74,1.79,.25,'#819198',0,16);
       k.cyl(x,h+3.73,z,1.49,1.53,.11,steel,0,16);
       k.cyl(x,h+3.81,z,.33,.33,.1,'#aeb9bb',0,8);
       for(let i=0;i<3;i++)k.box(x,h+3.8,z,2.83,.057,.104,'#70808b',0,0,i*Math.PI/3);
       for(const side of [-1,1])k.box(x+side*2.07,h+1.89,z,.072,1.96,3.48,'#6c7780')
     }
   }
   for(let i=0;i<2;i++)k.box(-128.1,h+.8,28+i*.49,13.45,.32,.29,'#bdc9ca')
 }
}

// 河堤面和健身房面都有低層凸窗牆，框線在上層收頭，兩側留實牆。
export function podium(F,style,mat,id,h){
 const {box:B,plane:P}=F;
 const gym=id===1,base=gym?5.84:6.01,top=gym?19.3:h;
 const center=gym?-2.47:0,w=gym?14.7:19.22,d=gym?1.47:0;
 if(gym)B(center,(top+base)/2,d/2,w,top-base,d,'#e4c5be',.026);
 P(center,(base+top)/2,d+.043,w,top-base,mat(style),gym?6:8,gym?4:6);
 for(const side of [-1,1])B(center+side*(w/2+.2),(base+top)/2,d+.113,.46,top-base+.34,.46,peach,.017);
 B(center,top+.09,d+.086,w+1.12,.49,.62,peach,.026);
 B(center,top+.39,d+.102,w+1.25,.13,.68,edge,.01);
 B(center,base+.05,d+.07,w+.94,.14,.57,joint)
}
