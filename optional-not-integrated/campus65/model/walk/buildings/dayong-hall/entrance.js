// 大勇樓正門：門、紅篷、弓形格柵、外柱、扶手、階梯、左側平台、兩面直牌。
// 單位是建模座標，遊戲裡會再縮成 65/80。改會擋人的東西時，外觀和碰撞要用同一個數值。
import * as T from 'three';
import {ivory,rim,signs,stone} from '../../west-kit.js';

const red='#bc3647';
// 外柱中心離門中央的左右距離、離牆的前後距離、柱寬。柱身、柱帽、碰撞共用
const column={offset:3.86,front:2.1,size:.34};

function canopy(F,band){
 const {B}=F;
 B(0,3.38,1.27,8.71,.393,2.53,red,.036,.091);
 B(0,3.19,1.27,8.42,.106,2.41,band,.008);
 B(0,3.58,1.27,8.82,.118,2.61,'#61303b',.009);
 // 第一段 348、392、408 秒。紅篷上方露出分層弓形格子。
 const arch=new T.Shape();
 arch.moveTo(-3.42,0);
 arch.quadraticCurveTo(0,1.51,3.42,0);
 arch.closePath();
 const roof=new T.ExtrudeGeometry(arch,{depth:2.07,bevelEnabled:false,curveSegments:9});
 roof.translate(0,0,-1.035);
 B(0,3.61,1.35,1,1,1,'#812e3d',.021).geometry=roof;
 B(0,3.98,2.392,.127,.75,.184,red,.01);
 for(let i=1;i<=3;i++)B(0,3.581+i*.195,2.389,6.71*Math.sqrt(1-i*.247),.086,.115,red);
 for(let i=-4;i<4;i++){
  const f=t=>.755*(1-t*t/16),dy=f(i+1)-f(i);
  const rib=B((i+.5)*.847,3.622+(f(i)+f(i+1))/2,2.416,Math.hypot(.847,dy)+.027,.099,.149,red);
  rib.rotation.order='YXZ';rib.rotation.z=Math.atan2(dy,.847)
 }
}

function columnsAndRails(F,{pier,band}){
 const {B,W}=F,{offset,front,size}=column;
 for(const s of signs){
  // 階梯側牆的碰撞
  W(s*2.56,1.75,.083,1.57);
  // 外柱：柱身、柱帽、碰撞
  B(s*offset,1.61,front,size,3.22,size,pier,.021,.039);
  B(s*offset,3.06,front,.49,.21,.49,band,.013);W(s*offset,front,size,size);
  // 扶手
  B(s*2.56,1.12,1.1,.071,.92,.071,rim);B(s*2.56,.76,2.4,.071,.89,.071,rim);
  const rail=B(s*2.56,1.34,1.75,.08,.089,1.57,stone);rail.rotation.order='YXZ';rail.rotation.x=.264
 }
}

function ground(F,p){
 const {B,W}=F;
 // 四階階梯與門前紅白地坪
 F.steps(0,5.8,.404,4,.136,.91);
 const tiles=p.make('紅白地坪',256,128,R=>{
  R('#e6dccb',0,0,256,128);
  for(let i=0;i<9;i++)R('#c98f80',31.5*i,0,4,128);
  for(let i=0;i<5;i++)R('#c98f80',0,31*i,256,4)
 });
 F.A(0,.033,4.3,8.63,5.83,tiles);
 // 入口左側的平台與淺色橫向欄杆。
 B(-8.219,.253,1.302,10.522,.51,1.461,'#beb7ac',.024);
 W(-8.219,1.302,10.522,1.461);
 for(let j=0;j<9;j++)B(-13.437+j*1.288,.991,2.013,.069,.973,.066,ivory);
 for(const y of [.835,1.112,1.461])B(-8.219,y,2.013,10.522,.068,.074,ivory)
}

function nameBoards(F){
 const {B,W,label}=F;
 // 2023 年 3 月街景和第一段 348 秒，兩面直牌皆在上階時的右手邊。
 for(let i=0;i<2;i++){
  const u=4.69+i*.704,h=i?1.74:1.949;
  B(u,h/2,2.912,.506,h,.222,'#d27b56',.014,.042);W(u,2.912,.506,.222);
  B(u,h-.161,2.912,.516,.31,.23,'#70adb3',.009,.03);
  if(!i)label(u,.898,3.04,.431,1.377,'大勇樓','#503b37');
  else B(u,.861,3.032,.053,.698,.018,'#985242')
 }
}

export function entrance(k,F,p,colors){
 // 門框與玻璃門
 F.B(0,1.83,.327,6.26,2.86,.25,'#813844',.021);
 F.P(0,1.847,.473,4.89,2.69,p.door);
 canopy(F,colors.band);
 columnsAndRails(F,colors);
 ground(F,p);
 nameBoards(F)
}
