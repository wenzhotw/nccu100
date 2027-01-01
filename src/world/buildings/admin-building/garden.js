/**
 * 二樓天井。兩側門之間鋪紅灰磚，沿兩座露天梯的內緣走到後窗前的木平台。
 * 校史館記載池裡有錦鯉，茶樹見校方訪談。池形、植栽間距和座位依窗景推估。
 */
import { P } from './fabric.js';
import { mountPondKoi } from './koi.js';

function paving(b){
  b.floor(0,-9.7,9.3,19.4,'#857f77',1,.006);
  // 以單面色塊共用同一批頂點，不為地磚另開貼圖。
  for(let row=0;row<23;row++){
    const z=-(row+.5)*.42;
    for(let i=0;i<12;i++){
      if(row>0&&row<14&&(i===1||i===10))continue;
      const color=row%3===0?'#cd8974':(row+i)%3===1?'#b7b6a9':'#c5c1b2';
      b.floor((i-5.5)*.775,z,.758,.405,color,1,.012);
    }
  }
  for(let i=0;i<39;i++){
    const c=['#947966','#a58970','#a08773'][i%3];
    b.floor(0,-9.66-(i+.5)*.2495,9.3,.236,c,1,.012);
  }
}

// 窗下花台有兩道磚縫和突出檯面的灰石壓頂。
function bed(b,x,z,w,d){
  b.solid(x,z,w,d,.42);
  // 矮牆與木地板相交時，放大的反面會露出尖角。改讓窄踢腳線貼住底邊。
  b.box(x,.17,z,w-.11,.34,d-.11,'#d6d1c1');
  b.box(x,.015,z,w-.104,.03,d-.104,'#75695b');
  for(const y of [.12,.23])b.box(x,y,z,w-.092,.016,d-.092,'#9d9c96');
  b.box(x,.365,z,w,.11,d,P.stone,.011);
  b.floor(x,z,w-.36,d-.36,'#6d6746',1,.424);
}

function seat(b,x,z,length){
  b.contact(x,z,length-.059,.47,.136,.186,.018);
  b.solid(x,z,length,.55,.46);
  for(const dx of [-1,1])b.box(x+dx*(length/2-.22),.19,z,.18,.38,.43,P.frame,.016);
  b.box(x,.36,z,length-.16,.1,.46,P.dark,.008);
  for(let i=-1;i<=1;i++)b.box(x,.437,z+i*.18,length,.08,.165,P.wood,.008);
}

// 八角池的長邊沿步道。外圈石板包住水面，魚身與尾鰭略高於水色面。
function pond(b){
  const x=-1.15,z=-3.65,angle=Math.PI/8;
  const oct=(y,h,r,c,out=0)=>b.add('oct',x,y,z,2*r/Math.cos(angle),h,2*r/Math.cos(angle),c,out,angle);
  b.contact(x,z,2.78,2.78,.129,.25,.018,true);
  oct(.16,.32,1.39,'#918e83',.022);
  oct(.318,.026,1.34,'#53babc');
  // 每塊延到八角形的外角，接縫各多留 0.2 mm。沿外緣收一圈暗線，
  // 頂面齊平，避免每塊背面的描邊穿上來。八角池形與尺寸依窗景推估。
  const rim=(a,r,d,y,h,c)=>b.box(x+r*Math.sin(a),y,z+r*Math.cos(a),
    (2*r+d)*Math.tan(angle)+.0004,h,d,c,0,a);
  for(let i=0;i<8;i++){
    const a=i*2*angle;
    rim(a,1.3595,.179,.349,.138,'#ded6be');
    rim(a,1.444,.012,.413,.014,P.ink);
  }
  // 順著削角分段碰撞，走過池角時不會被空白處擋住。
  for(const [w,d] of [[2.9,1.42],[2.4,2.4],[1.42,2.9]])b.solid(x,z,w,d,.42);

  b.koi=mountPondKoi(b);
  for(const [dx,dz,d] of [[-.54,-.66,.46],[-.16,-.76,.32],[-.73,-.38,.25],[.74,.45,.28]]){
    b.add('oct',x+dx,.34,z+dz,d,.016,d*.92,'#6fa94c');
  }
  flower(b,x-.51,.351,z-.63,.21,'#ff91a6');
  for(const [dx,dz,w] of [[-.36,.74,.26],[-.61,.83,.12],[.44,-.74,.38],[.74,-.65,.13],[-.17,-.18,.32]]){
    b.floor(x+dx,z+dz,w,.029,'#c0eee5',1,.34);
  }
}

const green=['#277353','#409855','#79bf50','#b4d45c'];
const crimson=['#632c53','#943560','#da4174','#ff7297'];

// 朱蕉新葉直立、下層葉子向四周展開。每片葉共用同一個八面體。
function spray(b,x,y,z,size,phase,colors=green){
  for(let i=0;i<10;i++){
    const a=phase+i*2.4,dx=Math.sin(a),dz=Math.cos(a),l=size*(i%3===0?.91:.79);
    // 靠玻璃和後方牆面的葉片朝上長，面向步道的低葉仍自然散開。
    let tilt=1.41-i*.14;
    if(Math.abs(x)>3.64&&dx*x>0)tilt*=1-.56*dx*dx;
    if(z< -18.3&&dz<0)tilt*=1-.51*dz*dz;
    const r=l*.48*Math.sin(tilt);
    b.add('leaf',x+r*dx,y+l*.46*Math.cos(tilt),z+r*dz,
      l*.36,l,l*.155,colors[Math.floor(i/3)],i%4===0?.008:0,a,tilt);
  }
}

function flower(b,x,y,z,size,c){
  for(let i=0;i<5;i++){
    const a=i*Math.PI*.4;
    b.add('leaf',x+Math.sin(a)*size*.32,y+size*.23,z+Math.cos(a)*size*.32,
      size*.56,size*.77,size*.26,c,0,a,.97);
  }
  b.add('leaf',x,y+size*.405,z,size*.43,size*.38,size*.43,'#ffd25b');
}

function tea(b,x,z,size,phase){
  const y=.42+size*.56;
  // 下層葉叢埋入土面，圓球與土相交處不另放大描邊。
  b.add('ball',x,y,z,.68*size,.71*size,.66*size,green[0],0,phase);
  for(let i=0;i<9;i++){
    const a=phase+2.4*i,r=size*(.54-i*.038);
    const dx=r*Math.cos(a),dz=r*Math.sin(a);
    b.add('leaf',x+dx,y+size*(i*.106-.18),z+dz,size*.84,size*.58,size*.7,
      green[i<6?1:2],0,a,.23);
    if(i===6)flower(b,x+dx*1.21,y+size*.598,z+dz*1.21,size*.15,'#fff4da');
  }
}

function border(b,side){
  const center=side<0?-3.58:3.35;
  bed(b,center,-3.08,side<0?1.86:2.32,5.66);
  // 同一排拱窗前，利用高低差讓後排的茶樹從紅葉後方露出。
  for(const [z,s] of [[-1.4,.93],[-3.09,1.25],[-4.86,.89]])tea(b,center-side*.32,z,s,z*side);
  for(const [z,h,s] of [[-1.2,.57,.78],[-2.23,1.1,.84],[-3.58,.77,.76],[-4.78,1.15,.9]]){
    const x=side*3.75;
    b.box(x,.42+h*.5,z,.052,h,.052,'#7a5040');
    spray(b,x,.42+h,z,s,z*side,crimson);
    spray(b,side*3.88,.44,z-.21,.79,h);
  }
  for(let i=0;i<9;i++){
    const a=i*2.4;
    b.add('leaf',center-side*.58,.56,-1.24-.48*i,.66,.43,.6,green[i%3],0,a,.25);
  }
  spray(b,center-side*.24,.43,-5.39,.82,side);
  b.screen(center,-3.08,side<0?1.56:1.97,5.23,1.79,.42);
}

function pot(b,x,z,size){
  const h=.61*size;
  b.contact(x,z,size*.536,size*.536,.158,.282,.018,true);
  b.solid(x,z,size*.72,size*.72,h);
  b.add('pot',x,h*.5,z,.8*size,h,.8*size,'#bf6545',.014);
  b.add('oct',x,h,z,.855*size,.11*size,.855*size,'#dd9161');
  b.add('leaf',x,h+.03,z,.74*size,.12*size,.74*size,'#6d6746',0,.75);
  spray(b,x,h+.04,z+.1,.86*size,2*x);
  return h+.043;
}

// 窗前枝葉有疏有密。樹幹留在花台裡，庭院中央的視線通到樓梯和後窗。
function canopy(b,x,z,h,r,a){
  const leaf=['#226345','#32794a','#5a9947','#89b64f','#9ac960'];
  const y=h*.57;
  // 依枝條伸展的半徑留出樹冠。視點能從枝葉下方看向池面，也不會退入盆栽。
  const crown=h*.611-r*0.41,diameter=r*2.08;
  b.overhang(x,z,diameter,diameter,crown);
  b.screen(x,z,diameter,diameter,h+r*.38-crown,crown);
  b.rod(x,.39,z,x+.058,y,z-.096,.067,'#775d39',.008);
  for(let i=0;i<7;i++){
    const u=a+i*2.401,d=r*(i===6?.084:.52+i%3*.123);
    const X=x+Math.sin(u)*d,Y=h*(.611+.059*i),Z=z+Math.cos(u)*d;
    b.rod(x+.058,y-.14,z-.096,X,Y,Z,.029,'#685333');
    b.add('leaf',X,Y,Z,1.055*r,.755*r,r,leaf[i%3],.008,u,.12);
    // 讓末端葉片扎進本枝的母葉，從池邊抬頭也看不到分離的葉片。
    for(let j=0;j<6;j++){
      const w=u+j*2.399,k=(.39+.06*Math.cos(w))*r;
      b.add('leaf',X+Math.sin(w)*k,Y+(j-2)*.06*r,Z+Math.cos(w)*k,
        .57*r,.258*r,.495*r,leaf[(j+i%2)%5],0,w,.27-(j%2)*.55);
    }
  }
}

export function garden(b){
  paving(b);
  for(const side of [-1,1]){
    border(b,side);
    canopy(b,side*3.047,side>0?-4.1:-4.93,side>0?3.49:4.09,1.049,side*.467);
    for(let i=0;i<4;i++){
      const x=side*(2.311+i*.538),z=-18.161+.622*Math.sin(i*2.09+side*.66);
      // 三層葉叢都從盆口長出。根部錯開，最外圈仍留在盆口內側。
      const y=pot(b,x,z,.583+i*.061+side*.045);
      spray(b,x-.072*side,y,z+.073,.821+i*.119+side*.109,i);
      spray(b,x-.101*side,y-.02,z+.01,.694+i*.13,2.94-i*.676,['#194843','#256047','#3c8455','#62954f']);
    }
    const tx=side<0?-1.88:1.744,tz=side<0?-17.715:-17.168;
    const rim=pot(b,tx,tz,.607);
    canopy(b,tx,tz,side<0?2.537:1.957,side<0?.779:.689,side*.508);
    spray(b,tx-side*.084,rim-.015,tz-.129,.885,side*1.208);
    b.screen(side*2.992,-17.868,2.629,1.416,1.863);
    spray(b,side*3.704,1.057,-5.241,1.028,1.63*side,crimson);
  }
  pond(b);
  seat(b,-.51,-.62,2.48);
  bed(b,-1.18,-12.46,1.54,5.44);
  for(let i=0;i<4;i++){
    const z=-10.52-i*1.23;
    tea(b,-1.18,z,i%2?.79:.71,i);
    spray(b,-.86,.43,z-.49,.69,i);
  }
  // 樹幹留在花台土面內，轉開最靠左梯的枝梢，讓扶手和梯面上方都保有淨空。
  canopy(b,-.75,-11.506,3.739,1.166,-2.094);
  b.screen(-1.18,-12.46,1.48,5.23,1.07,.42);
  seat(b,-1.12,-15.49,1.66);
}
