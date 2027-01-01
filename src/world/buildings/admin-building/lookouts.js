/**
 * 中庭兩側的小陽台：連接外側走廊，半圓石欄板上有兩道銀色橫欄。
 * 立面的重複部分跟著天井顯示，通路、碰撞與天花只在該層出現。
 */
import { SIDE } from './fabric.js';
import { H } from './plan.js';
import { tile,ceiling,fluorescent } from './fittings.js';

export const balconyZ=-8.707;
const R=1.494,segments=12,edge=7.456;
const point=(sign,t,r=R)=>[sign*(edge-r*Math.sin(t)),balconyZ-r*Math.cos(t)];
const halfStep=Math.PI/(2*segments),jointR=R/Math.cos(halfStep);
// 依外沿寬度斜接，兩端各多留 0.2 mm 給矩陣取整。柱心取相鄰兩條切線的交點。
const span=d=>(2*R+d)*Math.tan(halfStep)+.0004;
const north=-10.394,south=-7.021;
const pier={x:7.451,y:1.873,w:.712,d:.332};
export function curvedFront(b,n,side){
  const y=H*(n-2),face='#dadbd8';
  b.add('disc',side*edge,y-.133,balconyZ,R*2+.12,.238,R*2+.12,'#b7b4a7',.014);
  for(let j=0;j<segments;j++){
    const t=(j+.5)*Math.PI/segments,ry=side*t,[x,z]=point(side,t);
    // 不讓每段的背面描邊凸出相鄰的頂面。改在壓頂和金屬橫桿底緣收一條暗線，
    // 比上方本體稍窄，向上嵌入 0.5 mm，沿用同一批方塊。
    b.box(x,y+.204,z,span(.159),.754,.159,face,0,ry);
    b.box(x,y+.591,z,span(.223),.085,.223,'#aca89e',0,ry);
    b.box(x,y+.545,z,span(.218),.008,.218,'#39394e',0,ry);
    for(const h of [.818,1.072]){
      b.box(x,y+h,z,span(.063),.055,.063,'#bfcbd1',0,ry);
      b.box(x,y+h-.03,z,span(.061),.006,.061,'#384158',0,ry);
    }
  }
  // 立柱沿徑向擺正，底端埋入石壓頂 45.5 mm，兩端各接入門側石柱。
  for(let j=0;j<=segments;j+=2){
    const a=j*Math.PI/segments,[x,z]=point(side,a,jointR);
    // 兩個端點只有一側壓頂，沿切線退 14 mm，讓整個柱腳都坐在石材上。
    const end=j===0||j===segments;
    const cx=end?x-side*.014:x;
    b.box(cx,y+.857,z,.046,.538,.074,'#808d94',0,side*a);
    if(!end)b.box(cx,y+.639,z,.085,.022,.114,'#66717a',0,side*a);
  }
  for(const z of [north,south])b.box(side*pier.x,y+pier.y,z,pier.w,H,pier.d,face,.014);
  b.box(side*7.455,y+3.454,balconyZ,.674,.781,south-north,face,.019);
  // 別層的陽台依然看得到外廊。遠處的牆板收在實際走道與洽公檯以外。
  b.box(side*9.669,y-.116,balconyZ,4.48,.217,south-north,'#9b9b96');
  b.box(side*15.117,y-.163,balconyZ,6.846,.302,13.733,'#b4b1ab');
  if(n===4){
    const h=5*H;
    for(const z of [north,south])b.box(side*9.588,y+h/2,z,4.263,h,.173,'#d0cdc3');
    b.box(side*18.538,y+h/2,balconyZ,.154,h,13.733,'#c4b9a9');
  }
  if(n===8)b.box(side*13.015,y+H-.163,balconyZ,11.05,.302,13.733,'#b4b1ab');
}
export function lookout(b,n,side){
  for(const z of [north,south]){
    // 北牆背面是後梯。把陽台的飾面和描邊收進共牆，避免在半層露出一道樓板線。
    // 兩側共同的牆體仍完整擋住腳步和鏡頭，陽台一側維持原本的牆線與踢腳。
    if(z===north){
      b.solid(side*9.585,z,4.301,.224,H);
      b.box(side*9.585,H/2,z+.016,4.301,H,.192,'#d0cdc3',.016);
    }else b.wall(side*9.585,z,4.301,.224,H,'#d0cdc3');
    // 天井立柱比通道側牆多伸出一截。圓弧欄杆已擋住腳步，轉頭時仍要擋住鏡頭。
    b.screen(side*pier.x,z,pier.w,pier.d,H,pier.y-H/2);
    b.box(side*9.585,.117,z+(z<north+.01?.103:-.103),4.3,.232,.059,'#837869');
    b.box(side*11.705,1.517,z+(z<north+.01?.124:-.124),.262,3.042,.349,'#b1b3ab',.016);
  }
  b.floor(side*9.633,balconyZ,4.252,south-north,tile(),2.282);
  ceiling(b,side*9.574,balconyZ,4.311,south-north);
  fluorescent(b,side*10.081,balconyZ,false);
  b.box(side*11.71,2.973,balconyZ,.293,.355,south-north,'#ceccc0',.012);
  b.overhang(side*11.71,balconyZ,.293,south-north,2.7955);
  b.box(side*11.682,.02,balconyZ,.211,.04,3.163,'#9c998e');
  for(let i=0;i<=segments;i++){
    // 用與圓弧相切的斜框，直走到欄杆時不會被相鄰方塊的直角向側面推開。
    const t=i*Math.PI/segments,[x,z]=point(side,t);
    b.bodies.push({obb:true,cx:x,cz:z,hx:R*Math.tan(Math.PI/(2*segments))+.014,
      hz:.158,cs:Math.cos(t),sn:side*Math.sin(t)});
    b.screen(x,z,.316,.354,1.127);
  }
  b.stations.push({name:'中庭小陽台',x:side*7.047,z:balconyZ,ry:side*SIDE});
}
