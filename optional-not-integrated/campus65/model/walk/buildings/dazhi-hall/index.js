// 大智樓外觀：正門那一面、側門、門前黃緣石與紅鏈。停車場側在 scooter-lot-wall.js，外梯在 outside-stairs.js。
import * as T from 'three';
import {gold,ivory,namedFace,rim,serif,signs,slate,stone} from '../../west-kit.js';
import {faces} from './faces.js';
import {scooterLotWall} from './scooter-lot-wall.js';
import {outsideStairs} from './outside-stairs.js';

export function dazhi(k,b,p){
 const F=namedFace(k,b,faces.mainEntrance),{B,P,W,w,h,label}=F;
 const cap='#485f6d',rib='#858e8d',side=4.54,mid=w-side*2,dx=mid/10,h0=3.25,fl=(h-h0-.35)/3;
 const window=p.glass(3,'#576777','#75909d');
 for(let i=0;i<10;i++){
  const x=dx*(i-4.5);
  for(let r=0;r<3;r++){
   const y=h0+r*fl;
   P(x,y+fl*.554,.046,dx-.29,fl*.63,window);
   if([2,4,5,7].includes(i)&&(r+i)%3!==0)p.ac(F,x+(i%2?.25:-.25),y+.31);
  }
 }
 for(let i=0;i<=10;i++)B(dx*(i-5),(h+h0)*.5,.14,.18,h-h0,.28,rib,.012);
 for(let r=0;r<3;r++){
  const y=h0+r*fl;
  B(0,y+.568,.16,mid,.128,.34,ivory,.01);
  B(0,y+fl-.1,.19,mid,.22,.41,stone,.015);
  for(const s of signs)for(const t of signs){
   const beam=B(s*4*dx+t*.46*dx,y+fl/2,.45,.264,Math.hypot(fl,.92*dx),.39,'#e1e4db',.017);
   beam.rotation.order='YXZ';beam.rotation.z=-Math.atan2(t*.92*dx,fl)
  }
 }
 for(const s of signs){
  const x=s*(w-side)/2;
  B(x,h/2,.2,side,h,.5,'#e6e5db',.038,.055);W(x,.2,side,.5);
  const base=s>0?h/4:0;
  P(x,(h+base)/2,.463,side*.65,h-base-.8,p.glass(3,slate,'#8da3af'));
  for(let r=s>0?1:0;r<4;r++)B(x,.53+r*h/4,.54,side*.71,.166,.37,ivory,.013);
  B(x,h-.25,-1.55,side+.05,.92,3.53,stone,.036);
  B(x,h+.176,-1.55,side+.24,.164,3.69,rim,.013);
  for(const f of [.98,.636,.307]){
   const u=s*mid*f/2;
   B(u,1.45,.19,.49,2.9,.47,ivory,.026);
   B(u,.28,.24,.58,.56,.58,'#bdc1b8',.018);
   B(u,2.66,.22,.8,.39,.72,ivory,.024,.057);
   W(u,.23,.58,.58)
  }
 }
 B(0,h-.13,.14,w+.25,.3,.71,stone,.023);
 B(0,2.99,.62,mid+.1,.39,1.3,ivory,.03);
 B(0,3.18,.61,mid+.1,.103,1.36,rim,.008);
 for(const i of [-2,-1,1])P(Math.sign(i)*(Math.abs(i)+.46)*mid/6,1.56,.035,mid/6-.86,1.82,window);
 B(0,1.47,.238,6.77,2.94,.46,'#b67462',.034,.056);W(0,.23,6.77,.46);
 P(0,1.36,.483,5.87,2.62,p.door);
 B(0,2.89,1.03,7.13,.26,2.13,ivory,.02);
 B(0,3.25,1.98,7.16,.69,.24,cap,.017);
 B(0,3.61,1.98,7.23,.111,.32,gold,.009);
 label(0,3.25,2.113,3.36,.676,'大智樓','#fff7dc');
 // 街景樹蔭下不清楚的小指示牌，文字取自第一段影片 263 秒。
 const direction=p.make('大智側門吊牌',192,72,(R,g)=>{
  R('#82786d',0,0,192,72);R('#f3f1e5',3,3,186,66);
  g.fillStyle='#313b43';g.font='800 30px '+serif;g.textAlign='center';
  g.fillText('化妝室',112,38);g.font='600 15px Arial,sans-serif';g.fillText('Restroom',112,58);
  for(let i=0;i<2;i++){R(i?'#bc5148':'#496591',10+i*17,23,12,12);R(i?'#bc5148':'#496591',10+i*17,38,12,15)}
 });
 // 從外梯轉入樹下，先見東端的化妝室側門和梯間，再沿著黃緣石到主入口。
 const sideDoor=dx*5.5,green='#2f6856';
 B(sideDoor,2.49,1.407,.047,.334,.83,'#aaa59b');
 for(const s of signs)P(sideDoor+s*.032,2.49,1.407,.811,.321,direction).rotation.y=F.a+s*Math.PI/2;
 P(sideDoor-.899,1.18,.472,1.414,2.3,p.door);
 // 04:24，門左是玻璃雙扇，右為有深綠梯牆的內梯。退縮深度在白模外牆內壓縮。
 B(sideDoor+1.105,1.281,.477,1.945,2.503,.039,'#304044');
 for(let i=0;i<12;i++)B(sideDoor+.269+i*.15,1.66,.501,.029,1.47,.026,'#56635d');
 // 兩側牆裙在入口是水平的，上緣再沿斜扶手上升。
 const profile=new T.Shape();
 profile.moveTo(-.33,-.97);profile.lineTo(.33,-.97);profile.lineTo(.33,-.08);
 profile.lineTo(.209,-.08);profile.lineTo(-.33,.908);profile.closePath();
 const skirt=new T.ExtrudeGeometry(profile,{depth:.262,bevelEnabled:false});
 skirt.translate(0,0,-.131);skirt.rotateY(-Math.PI/2);
 for(const [u,side] of [[sideDoor,1],[sideDoor+2.198,-1]]){
  B(u,1.456,.737,.246,2.871,.624,ivory,.019);
  B(u,1.004,.798,1,1,1,green).geometry=skirt;
  B(u+side*.171,1.472,.772,.049,.055,1.122,'#a1aaa9',.005)
   .rotation.set(1.071,F.a,0,'YXZ')
 }
 for(let i=0;i<6;i++){
  const y=.191+i*.16,f=1.063-i*.102;
  B(sideDoor+1.105,y/2,f,1.922,y,.105,'#8b8b83');
  B(sideDoor+1.105,y,f,1.934,.028,.113,stone)
 }
 B(sideDoor,1.466,1.102,.262,.465,.034,ivory,.008);
 B(sideDoor,1.684,1.126,.267,.044,.012,'#8e4138');
 for(let j=0;j<2;j++)B(sideDoor-.904+.075*(j-.5),1.07,.508,.027,.366,.058,rim);
 W(sideDoor+1.17,.756,2.21,.659);
 // 第一段 257 至 263 秒，深綠牆裙、直立翼牆和分節黃緣石。
 for(const sign of signs){
  B(sign*3.05,1.45,.499,.786,2.8,.09,ivory);
  B(sign*3.05,.42,.558,.79,.799,.054,'#2f6856');
  for(let i=0;i<5;i++){
   const u=sign*dx*(1.5+i);
   B(u,(h-.19)/2,.632,.291,h-.19,.91,ivory,.026,.037);W(u,.632,.291,.91);
   if(i!==4||sign<0){
    B(u,.13,1.46,dx-.245,.18,.266,'#e8b642',.015);W(u,1.46,dx-.245,.27)
   }
   if(i%2)continue;
   const post=i===4&&sign>0?sideDoor+2.198:u;
   B(post,.607,1.48,.118,1.222,.118,'#df5b3e',.01);
   for(let y of [.4,.979])B(post,y,1.48,.124,.211,.124,'#f4c544');
   W(post,1.48,.127,.127)
  }
 }
 // 沿緣石的低垂紅鏈，門前開口不加鏈條。
 k.near(38,()=>{
  for(const sign of signs)for(let j=0;j<(sign>0?1:2);j++){
   const start=sign*dx*(1.5+2*j);
   for(let t=0;t<4;t++){
    const y=i=>.961-.283*Math.sin(i*Math.PI/4),dy=y(t+1)-y(t);
    B(start+sign*(t+.5)*dx/2,(y(t)+y(t+1))/2,1.48,Math.hypot(dx/2,dy),.027,.027,'#ab4246')
     .rotation.set(0,F.a,Math.atan2(dy*sign,dx/2),'YXZ')
   }
  }
 });
 F.A(0,.028,2.69,7.23,5.42,'#cfc8bb');
 for(const s of signs){B(2*s,.25,2.52,.52,.5,.51,'#bdb3a3',.019,.071);W(2*s,2.52,.52,.51)}
 scooterLotWall(k,namedFace(k,b,faces.scooterLot),p);
 outsideStairs(k,namedFace(k,b,faces.stairs),p)
}
