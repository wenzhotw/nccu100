// 指南路二段。街景辨識騎樓、招牌和退縮深度，白模供給街廓輪廓與樓高。
import {schoolEdge} from './school-edge.js';
import district from './zhinan.json';
import {shopSigns} from './shop-signs.js';
import {macFronts,macShops} from './mac-shops.js';
import {streetBlocks} from './street-blocks.js';

const ivory='#eee9d9',steel='#889698',tin='#b4c4c1',ink='#385565',glass='#5e8390';
const covers=['#a44c42',ivory,tin,'#7b9e9f','#904d44'];
export function gateStreet(k,strip){
 const {box,flat,plane,near,wall,cyl}=k;
 streetBlocks(k,district,strip);
 // 機車場入口的西端店面，實拍 03:12、03:18 為黃色直招，騎樓上方只有小色牌。
 const units=macFronts(district.front).map(u=>u.south&&u.no==='4'
  ?{...u,wall:'#e0dfce',trim:'#526474',sign:null,v:{t:'臺灣知識庫',bg:'#f4cf49',fg:'#282e3d'}}:u);
 const signs=shopSigns(k,units.filter(u=>!u.mac));
 const shutter=k.paint(32,128,g=>{
  g.fillStyle='#b1b9b5';g.fillRect(0,0,32,128);
  for(let j=0;j<128;j+=6){
   g.fillStyle='#879390';g.fillRect(0,j,32,2);
   g.fillStyle='#dadbd0';g.fillRect(0,j+2,32,1)
  }
 });
 const renderMac=macShops(k,shutter);
 for(const [i,u] of units.entries()){
  if(u.mac){renderMac(u);continue}
  const {left:a,right:b,south,kind,h,floors,win}=u,w=b-a,x=(a+b)/2;
  const yaw=south?Math.PI:0,s=south?-1:1,point=kind==='purple',post=kind==='post',campus=kind==='campus';
  const z=south?-133:post?-158:campus?-157.6:point?-153.9:u.ref==='S528'&&a<195?-159:-153.52;
  const d=south?12:point?2.28:170+z,back=z-s*d;
  const depth=post?2.1:point?.57:south?.94:1.54;
  const front=z-depth*s,paint=u.wall||'#ccbaa6',accent=u.trim||steel;
  const screen=(dx,y,out,width,height,color)=>plane(x+dx,y,z+s*out,width,height,color,yaw);
  const block=(dx,y,out,width,height,len,color,r=0)=>box(x+dx,y,z+s*out,width,height,len,color,r);
  // 二樓樓版跨在內縮的店面上。南排只擋住店內和柱，保留門口及兩個側門的淨空。
  box(x,1.42,(front+back)/2,w,2.84,d-depth,paint);
  box(x,(h+2.84)/2,(z+back)/2,w,h-2.84,d,paint,.027);
  if(south)wall(x,(front+back)/2,w,d-depth);
  flat(x,.024,z-s*depth*.5,w,depth+.6,'#c8c4b6');
  for(const dx of [-w/2+.12,w/2-.12]){
   block(dx,1.41,-.18,.22,2.82,.34,paint,.016);
   if(south)wall(x+dx,z-s*.18,.22,.34)
  }
  screen(0,1.32,-depth+.015,w-.22,2.6,u.closed?shutter:ink);
  if(u.counter){
   // 麥當勞西邊三家是開放櫃檯。上方燈箱、側柱和檯面之間保留取餐口。
   const t=u.no==='65'?.61:u.no==='63'?.99:.77;
   block(0,.468,-t,w-.56,.902,.642,accent,.015);
   block(0,.958,-t,w-.47,.111,.702,ivory,.01);
   block(0,2.02,-t,w-.53,.294,.451,'#efe6c6',.013);
   near(62,()=>{
    for(const side of [-1,1])block(side*(w/2-.354),1.445,-t,.066,.926,.073,steel);
    for(let j=0;j<3;j++){
     const u=w*.18+j*.159;
     cyl(x+u,1.157,z-t,.067,.05,.287,ivory,0,7)
    }
   })
  }else if(!u.closed){
   const count=Math.max(2,Math.round(w/1.28));
   for(let j=0;j<count;j++){
    const width=(w-.29)/count,dx=(j+.5-count/2)*width;
    screen(dx,1.25,-depth+.033,width-.064,2.2,j===Math.floor(count/2)?'#435f68':i%3?'#74989b':'#7394aa');
    screen(dx,.86,-depth+.055,width-.064,.13,accent)
   }
   near(73,()=>{
    block(0,2.01,-depth+.085,w-.31,.056,.04,ivory);
    block(0,.11,-depth+.075,w-.3,.16,.11,steel);
    if(i%3!==0&&!post&&!campus)block(-w*.26,.48,-depth+.26,w*.33,.96,.43,accent,.027)
   })
  }
  if(!point){
   block(0,2.41,.36,w-.04,.095,1.04,ivory).rotation.x=s*.105;
   block(0,2.33,.87,w-.04,.16,.08,accent,.012)
  }
  signs(u,x,z,w,s,yaw);
  if(post){
   block(0,h+.37,-1,w+.06,.63,2.2,'#528970',.05);
   block(0,2.36,1,w+.28,.12,2.4,'#3e8964');
   block(-w*.41,.74,1.35,.67,1.48,.64,'#308859',.035);
   continue
  }
  // 轉角玻璃、舊樓鐵窗與陽台分開配置。只有沿街有開口的面才處理。
  const pitch=(h-3.1)/Math.max(1,floors-1);
  for(let j=1;j<floors;j++){
   const y=3.1+(j-.5)*pitch;
   if(win==='none'||j===1&&u.up)continue;
   const full=win==='glass',rail=win==='balcony',slit=campus||win==='strip';
   const n=campus?3:point?3:full||slit||rail?1:Math.max(2,Math.floor(w/2.64));
   const width=(w-.32)/n,ww=width*(full?.985:slit||rail?.91:.73);
   const wh=pitch*(full?.87:slit?.44:.61);
   for(let c=0;c<n;c++){
    const dx=(c+.5-n*.5)*width;
    screen(dx,y,.024,ww,wh,full?ink:j%2?glass:'#557685');
    const m=Math.max(2,Math.round(ww/.97));
    near(88,()=>{
     for(let t=1;t<m;t++)block(dx+(t/m-.5)*ww,y,.05,.058,wh,.062,full?steel:ivory);
     block(dx,y+wh*.26,.05,ww,.05,.06,steel);
     if(win==='grille' || win==='ribs'){
      for(let l=-2;l<=2;l++)block(dx+ww*l*.161,y,.15,.036,wh,.043,'#bdc7bf');
      for(let side of [-1,1])block(dx,y+side*wh*.48,.099,ww,.053,.18,ivory)
     }
    })
   }
   if(rail||full||point){
    block(0,y-pitch*.4,.18,w-.08,.136,.42,full?paint:ivory,.012);
    if(!full){
     block(0,y-pitch*.32,.32,w-.15,.48,.14,paint);
     block(0,y-pitch*.14,.35,w-.15,.09,.09,steel)
    }
   }
   if(!full&&!point&&!campus && (j+i)%3===1)near(77,()=>{
    block(w*.28,y-wh*.5,.21,.76,.49,.384,ivory,.018);
    const m=cyl(x+w*.28,y-wh*.5,z+s*.409,.177,.177,.048,steel,0,9);
    m.rotation.x=Math.PI/2
   })
  }
  if(point)continue;
  const corrugated=u.roof==='tin'||south&&floors<3;
  if(corrugated){
   const roof=covers[i%5];
   block(0,h+.11,-d*.34,w-.02,.35,d*.71,roof,.02).rotation.x=s*.068;
   block(0,h+.18,-d*.85,w-.02,.32,d*.337,covers[(i+2)%5],.019).rotation.x=-s*.105;
   block(0,h+.411,-d*.689,w,.109,.22,steel);
   near(78,()=>{
    for(let j=1;j<7;j++)block((j/7-.5)*w,h+.3,-d*.34,.041,.046,d*.7,tin).rotation.x=s*.068
   })
  }else{
   block(0,h+.024,-d/2,w-.04,.1,d-.02,'#a49f96');
   block(0,h+.163,-.11,w,.337,.23,paint,.022);
   if(i%3===1)block(w*.08,h+.71,-d*.64,w*.66,1.42,d*.34,covers[(i+1)%5],.028);
   if(u.roof==='tank'||i%5===2)cyl(x-w*.21,h+.78,z-s*d*.29,.5,.49,1.44,tin,.014)
  }
 }
 schoolEdge(k);
}
