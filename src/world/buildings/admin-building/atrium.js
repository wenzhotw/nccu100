/**
 * 二樓陶壁朝向正門。高窗對面是中庭另三面外牆，正門上方能望見挑空的迴廊。
 * 天井的連續立面、欄板和格柵在不同樓層都沿用同一份模型。
 */
import { Fabric, P, SIDE, surface } from './fabric.js';
import { H, level } from './plan.js';
import { curvedFront } from './lookouts.js';
import { addHeritage } from './heritage.js';
import { farDoors,farInks } from './offices.js';

const stone='#d7cdb8', joint='#998a78', brass='#a78a57', frame='#434653';
const depth=8.1,frontStart=-7.51,frontEnd=3.23;
export function railing(b,x,y,z,w,ry=0,detail=true){
  const u=t=>x+Math.cos(ry)*t,v=t=>z-Math.sin(ry)*t;
  // 兩頭的方柱以端點為中心，扶手與矮牆都要蓋過半柱寬。橫條各嵌入上下緣。
  const span=w+.144;
  b.box(x,y+.18,z,span,.365,.188,stone,.018,ry);
  b.box(x,y+.966,z,span,.097,.186,'#694533',.01,ry);
  b.box(x,y+.394,z,w,.073,.086,frame,0,ry);
  b.box(x,y+.89,z,w,.061,.086,frame,0,ry);
  const n=Math.max(1,Math.ceil(w/2.2));
  for(let i=0;i<=n;i++){
    const t=(i/n-.5)*w;
    b.box(u(t),y+.638,v(t),.121,.626,.153,stone,.009,ry);
  }
  if(detail)for(let i=1;i<n*7;i++){
    const t=(i/(n*7)-.5)*w;
    if(i%7)b.box(u(t),y+.639,v(t),.032,.483,.034,'#5a4c44',0,ry);
  }
}

// 走廊靠大廳的五跨欄杆，柱、金屬格柵和壓頂都從同一組柱心定位。
// 每跨橫條兩端各伸入石柱 11.5 mm。扶手連續跨過柱頂，走近不會看見柱頭穿出。
function hallRail(b,y){
  // 過道的可見寬度從西牆面量到右側梯柱。端柱嵌入兩側約 2 cm，兩端均在牆與梯柱內收尾。
  const west=frontStart+.21,east=frontEnd-.071,x=(west+east)/2,z=depth-.031;
  const width=east-west,pitch=width/5,span=width+.204;
  b.box(x,y+.18,z,span,.365,.162,stone,.005);
  b.box(x,y+.965,z,span,.092,.166,stone,.005);
  b.box(x,y+.394,z,width,.073,.086,frame);
  for(let i=0;i<=5;i++){
    const left=west+i*pitch;
    b.box(left,y+.638,z,.174,.626,.14,stone,.005);
    if(i===5)break;
    const mid=left+pitch/2;
    b.box(mid,y+.886,z,pitch-.151,.083,.086,frame);
    for(let k=1;k<5;k++)b.box(left+.087+k*(pitch-.174)/5,y+.639,z,.032,.483,.038,'#5a4c44');
    for(const h of [.57,.708])b.box(mid,y+h,z,pitch-.151,.022,.026,frame);
  }
}

let wall,ink;
// 小口磚的圖格高 120 像素。最下面 4 像素放遠處門窗色票，留 4 像素隔離，
// 取單色時四個點讀同一個座標。整排窗門跟牆磚共用既有圖版與繪製批次。
export function panels(){
  if(wall)return wall;
  const tiles=surface('中庭牆面小口磚',120,120,g=>{
    g.fillStyle='#b7aca1';g.fillRect(0,0,120,116);
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
      g.fillStyle=['#e6dcd2','#e7e0d8','#eee6dc','#ece0d9'][(i+j)%4];g.fillRect(i*15,j*28,14,27);
    }
    for(const [i,c] of farInks.entries()){
      g.fillStyle=c;g.fillRect(i*7,116,7,4);
    }
  },true,true);
  wall={...tiles,h:tiles.h-8/512,v:tiles.v+8/512};
  ink=new Map(farInks.map((c,i)=>{
    const u=tiles.u+(i*7+3.25)/1024,v=tiles.v+1.75/512;
    return [c,[u,v,u,v]];
  }));
  return wall;
}
function paint(b){
  const mat=panels().atlas;
  return (x,y,z,w,h,c,ry=0)=>{
    const uv=ink.get(c);
    if(!uv)throw Error('遠廊色票缺色 '+c);
    b.quad(x,y,z,w,h,mat,ry,0,uv);
  };
}
function facade(b,x,z,w,ry,j,open,n=Math.round(w/2.48),first=-w/2){
  const y=(j-2)*H;
  const c=Math.cos(ry),s=Math.sin(ry);
  const box=(u,h,v,a,d,depth,color,out=0)=>b.box(x+u*c+v*s,y+h,z-u*s+v*c,a,d,depth,color,out,ry);
  box(0,.467,0,w,.948,.191,stone,.01);
  if(open){
    // 四到六樓的後廊有大片玻璃。外窗楣下沿和室內看出去的窗楣對齊，
    // 正面的六根中柱與橫條在其他樓層也看得到，不另做一層玻璃。
    // 外窗楣頂面與上一層樓板齊平，保留實體厚度，不往地磚上擴線。
    box(0,H-.5395,.067,w,1.079,.166,stone);
    const face=paint(b);
    for(let i=-5;i<6;i+=2)face(i*1.219,y+1.830,-19.421,.081,1.890,P.frame);
    face(0,y+2.277,-19.420,14.63,.072,P.frame);
  }else box(0,H-.248,0,w,.496,.19,stone,.01);
  box(0,.953,.028,w,.083,.31,'#a59e92');
  for(let k=0;k<n;k++){
    const q=w/n,u=(k-(n-1)*.5)*q;
    box(k?u-q*.5:first,2.06,0,.224,2.83,.261,stone);
    if(!open){
      const col=['#50758b','#8ba5ad','#8197a7','#64899a'][(j+k)%4];
      box(u,2.157,-.036,q-.12,2.51,.112,col);
      box(u,2.695,.065,q-.15,.077,.082,frame);
      // 豎框下端埋入窗臺，上端抵住窗楣。
      box(u,2.15,.055,.068,2.388,.09,frame);
      if((k+j)%4===2)box(u,2.89,.044,q-.243,.954,.076,'#e6cfa9');
    }
  }
}
export function atrium(){
  const b=new Fabric('挑高大廳・玻璃帷幕及中庭立面');
  const total=6*H, xspan=frontEnd-frontStart, xx=(frontStart+frontEnd)/2;
  b.box(0,total*.5,-.046,9.3,total,.019,'glass');
  // 中庭窗楣兩面共用標高，保留原壓頂的 11 公分出挑。
  const sill=H-.5785,cap=H-.032,lip=.088,jointY=cap-lip/2;
  const drop=.045,headY=jointY-drop,flashing='#9b9185';
  for(const sign of [-1,1]){
    // 正門走向陶壁，柱間高窗後方露出紅葉和天井。
    for(const [x,w] of [[3.535,.68],[4.79,.54]]){
      b.box(x*sign,total/2,0,w,total,.68,stone,.021);
      for(let k=1;k<12;k++)b.box(x*sign,k*H*.5,0,w+.014,.025,.694,joint);
    }
    for(const x of [1.99,3.121,4.437])b.box(x*sign,total/2,.008,.069,total,.139,brass,.005);
    // 上層中庭兩翼退到外圍辦公室，兩側首層窗頂保留薄壓頂。
    // 窗楣的局部正面朝中庭、下沿朝池畔。長條面從池邊仰看時可直接沿用原三角形的頂點順序。
    b.box(sign*6.06,(sill+headY)/2,-9.69,2.96,headY-sill,19.43,stone,.02,0,sign<0?Math.PI:0,sign>0?Math.PI:0);
    b.box(sign*6.06,cap,-9.69,3.18,lip,19.47,flashing,.008);
    b.box(sign*4.65,H+.139,-9.68,.195,.364,19.39,'#bab5ab',.013);
    b.cover('wing',()=>b.box(sign*7.491,total/2+1.9,4.04,.248,total-H,8.24,'#cbbfae',.014));
    b.quad(sign*7.354,total/2+1.9,4.04,8.24,total-H,panels(),-sign*SIDE,0,[0,0,5.2,13.1]);
    // 立面碰到後側電梯井即止。三樓在這裡接中庭平台，不能把窗臺繼續畫到電梯外。
    b.box(sign*7.517,H*1.5,-9.61,.227,H,19.31,'#8d9896');
  }
  // 外緣下折 18 mm 滴水，內側 90 mm 斜收至石材上緣。斜板背厚沿法線量，
  // 朝下的兩端恰好落在滴水鼻內角和窗楣外角，石材不再穿到壓頂背面。
  const wallX=6.06-2.96/2,edgeX=6.06-3.18/2,fold=.02,nose=.018;
  const inside=edgeX+fold,run=wallX-inside,angle=Math.atan2(drop,run),thick=.039;
  const bx=(inside+wallX)/2+Math.sin(angle)*thick/2;
  const by=(jointY+headY)/2+Math.cos(angle)*thick/2;
  for(const sign of [-1,1]){
    // 承托上下各嵌 8 mm，兩端內退，外面不露出重疊的端板。
    b.box(sign*6.06,(jointY+headY)/2,-9.69,2.94,drop+.016,19.414,stone);
    // 斜板底面朝池，左右兩翼沿用原面的頂點順序，仰看時不用反轉長邊。
    b.box(sign*bx,by,-9.69,Math.hypot(run,drop),thick,19.43,flashing,0,0,
      sign<0?Math.PI:0,sign<0?-angle:Math.PI-angle);
    b.box(sign*(edgeX+fold/2),jointY-nose/2,-9.69,fold,nose,19.43,flashing);
  }
  b.box(0,total*.5,0,.112,total,.146,brass);
  for(let k=0;k<=12;k++){
    b.box(0,k*H*.5,.01,9.28,k%2?.081:.166,.135,brass,.006);
  }
  const doorFace=paint(b);
  for(let j=3;j<=8;j++){
    const y=(j-2)*H;
    for(const sign of [-1,1]){
      // 西側最後一扇窗在電梯井前的石柱內收尾，保留與對面相同的窗格數。
      const west=sign<0;
      if(j===3)facade(b,sign*7.33,west?-9.0925:-9.64,west?18.175:19.27,-sign*SIDE,j,false,8);
      else{
        facade(b,sign*7.33,west?-14.285:-14.823,west?7.79:8.866,-sign*SIDE,j,false,4);
        facade(b,sign*7.33,-3.519,7.041,-sign*SIDE,j,false);
        curvedFront(b,j,sign);
      }
    }
    // 後方落地窗，八樓接待室外牆不透入走廊。
    // 七、八樓的後側實牆在兩翼各縮入約四十公分，外窗須止於牆內。
    if(j>=7)facade(b,0,-19.454,14.132,0,j,false,6,-7.008); // 西端柱心與會議室牆心對齊。
    else if(j>=4)facade(b,0,-19.454,14.75,0,j,true);
    if(j>=3&&j<=6){
      // 從天井仰望時，透過窗格見到後廊本體和實牆。
      b.box(0,y-.166,-21.26,30.362,.31,3.86,'#b4b1ab');
      b.box(0,y+H/2,-23.173,30.36,H,.182,'#e2d7c5');
      farDoors(b,j,y,-23.057,false,doorFace);
      if(j===6)b.box(0,y+H-.166,-21.26,30.362,.31,3.86,'#b4b1ab');
    }
    if(j===8){
      // 頂層大廳的後緣。樓下的玻璃帷幕只到七樓樓頂。
      facade(b,0,.029,14.731,Math.PI,j,false);
      break;
    }
    // 梁頂離地面僅 1 mm，描邊會從欄杆兩端延伸到上層地磚。
    b.cover(j===3?'front':null,()=>b.box(xx,y-.351,depth,xspan,.70,.38,stone));
    b.box(xx,y-.055,depth-.18,xspan,.081,.178,'#ae8b61',.007);
    const back=j===7?15.95:12.273,span=back-8.1;
    b.cover(j===3?'floor':'deck',()=>b.box(0,y-.107,8.1+span/2,29.94,.165,span,'#d4ccb9'));
    if(j<7){
      hallRail(b,y);
    }else b.box(xx,y-.172,4.024,xspan,.302,8.125,'#cec3b3',.014);
    // 從樓下抬頭看得到外廊深處的牆，樓層未顯示時不讓天空穿出。
    b.box(0,y+1.77,back,30.26,H,.104,'#aea69b');
    // 位置略退到實際走廊牆後。站在二樓仰看時才會透過欄杆看見。
    farDoors(b,j,y,back-.088,true,doorFace);
    if(j===3){
      for(let k=0;k<5;k++)b.box(-4.914+k*.632,y+1.652,back-.123,.537,1.072,.028,
        ['#609b92','#c6a36a','#6b8395','#ae6860','#4d6058'][k]);
    }
    b.box(0,y+3.526,8.1+span/2,30.26,.238,span+.07,'#e5dcc7');
    for(const sign of [-1,1]){
      b.box(sign*15.099,y+1.784,8.1+span/2,.178,H,span,'#c3bcac');
      b.box(sign*11.462,y-.114,6.967,8.114,.218,2.303,'#b6b5aa');
      b.box(sign*9.531,y+1.819,5.739,4.151,H,.159,'#b6b6a4');
    }
    // 井道兩側外牆與柱帶。
    for(const sign of [-1,1]){
      b.box(sign*7.318,y-.16,4.04,.32,.535,8.22,'#bfb3a5',.014);
      b.box(sign*7.214,y+1.76,.004,.467,H,.714,stone,.02);
    }
  }
  // 四樓以上窗牆在後梯兩側轉九十度。柱角沿著窗洞接到同層的梁，
  // 從中庭仰看也不會透到建築背面。柱背停在電梯井外皮內。
  b.box(7.1985,4.5*H,-19.264,.597,5*H,.388,stone,.012);
  // 左邊由三樓平台旁的井壁起柱，和井道、踢腳板的外緣相接。
  b.box(-7.248,4*H,-18.734,.406,6*H,1.276,stone,.012);
  // 園內兩條露天梯的上平台，從二樓也是走廊立面的一部分。
  b.box(0,H-.137,-17.951,14.94,.236,2.944,'#cac4b6',.014);
  for(const sign of [-1,1]){
    railing(b,sign*5.665,H,-16.607,3.45);
    b.box(sign*6.77,H*1.435,-19.428,.58,H,.459,stone,.014);
  }
  railing(b,0,H,-16.607,4.283);
  b.box(0,2*H-.326,-19.448,14.66,.691,.402,stone,.023);
  // 六層高的採光格柵、淺色天花與玻璃牆上緣在抬頭時構成輪廓。
  b.box(0,total+.095,4.06,15.47,.201,8.42,'#efe3c7',.022);
  for(let i=-4;i<=4;i++)b.box(i*1.72,total-.154,4,.186,.319,8.22,'#cabba3',.009);
  for(let k=0;k<5;k++)b.box(0,total-.155,k*2.06,15.09,.35,.19,'#d7c7b2',.009);
  b.box(0,total-.45,-.014,15.14,.88,.31,stone,.015);
  b.box(0,total-.34,depth,15.12,.68,.306,stone);
  // 依現場挑空的防落網留出主梯所在的一側，細線以整面共用材質繪製。
  const net=surface('挑空安全網',128,128,g=>{
    g.strokeStyle='#7a6f65';g.lineWidth=1.41;
    for(let k=-8;k<=8;k++)for(const dir of [-1,1]){
      // 反向線從另一角起算。兩端越過圖邊，接縫處仍有完整線寬。
      const y=k*16+(dir<0?128:0);
      g.beginPath();g.moveTo(-2,y-dir*2);g.lineTo(130,y+dir*130);g.stroke();
    }
  },false,true);
  // 防落網只有一層薄面，由任一側看都只需畫一次。
  net.transparent=true;net.opacity=.465;net.depthWrite=false;net.forceSinglePass=true;
  // 左邊收進貼磚牆，右邊對齊 3.121 m 的窗柱，留在主梯扶手外。
  // 影片可見網線與拉索，承點、間距及高度依窗柱和四樓梁的位置推算。
  const x0=-7.366,x1=3.121,z0=.062,z1=7.945,wire='#756b60';
  const cx=(x0+x1)/2,cz=(z0+z1)/2,ny=H*1.596;
  b.quad(cx,ny,cz,x1-x0,z1-z0,net,0,-SIDE,[0,0,6,4.5]);
  for(const z of [z0,z1])b.box(cx,ny,z,x1-x0,.026,.024,wire);
  for(const x of [x0,x1])b.box(x,ny,cz,.028,.029,z1-z0+.02,wire);
  // 橫索在網底下，沿柱距分段的長索穿過網目。兩者都咬進邊索。
  b.box(cx,ny-.005,cz,x1-x0,.013,.014,wire);
  for(const x of [-4.79,-1.99,0])b.box(x,ny+.004,cz,.015,.014,z1-z0,wire);
  const top=2*H-.655;
  for(const x of [-4.79,-1.99,0,x1])b.box(x,(ny+top)/2,z1,.018,top-ny,.018,wire);
  b.group.position.y=level(2);
  addHeritage(b.group);
  return b.finish().group;
}
