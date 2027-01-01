/**
 * 三至六樓是環廊；七樓的後段止於第一會議室，八樓入口上方有大廳，
 * 並經兩側短廊轉進後方的接待室門廊。所有樓梯與吊牌使用相同平面坐標。
 */
import { P,SIDE } from './fabric.js';
import { H,uses } from './plan.js';
import { studio,veneer } from './studio.js';
import { lookout } from './lookouts.js';
import { yardGates,westWell } from './court.js';
import { BACK,bench,ceiling,door,drink,extinguisher,fluorescent,frontage,inlay,notice,planter,tile,trailPrint } from './fittings.js';
import { offices,frontZ,rearZ,corridorEdge as edge } from './offices.js';

const stone='#beb6a7',mainColor='#b6b4a9';
function strip(b,x0,x1,z0,z1,roof=true,trim=false){
  const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
  b.floor(x,z,w,d,trim?veneer():tile(),trim?2.862:2.282);
  if(roof)ceiling(b,x,z,w,d);
}
function marker(b,x,z,n,ry){
  const f=frontage(b,x,z,ry);
  f.box(0,1.822,-.036,2.167,1.544,.196,'#e4ddd0',.015);
  f.box(-.689,1.826,.068,.727,1.492,.082,P.green,.008);
  f.text(n+'F',-.689,1.824,.119,.626,.585,'#fcf4df');
  f.text(uses[n],.344,2.252,.075,1.27,.236,P.ink);
  for(let i=0;i<3;i++)f.plate(.343,1.958-i*.229,.066,.935,.031,'#a7895e');
  f.text('電梯 →',.337,1.836,.075,.91,.178,P.green);
  f.text(n===8?'後梯在兩側':'大廳梯 →',.337,1.621,.075,.923,.17,P.green);
}
function core(b,n,side){
  const x=side*11.693,ry=side*SIDE;
  // 大廳側的垂直核心，內側是中庭窗與樓梯，外側通往各樓辦公室。
  const lo=n===3?-10.417:-7.026;
  b.wall(x,(lo+5.695)*.5,.215,5.695-lo,H,P.wall);
  b.box(x+side*.109,.112,(lo+5.695)*.5,.081,.231,5.695-lo-.008,'#62534a');
  if(n>=4)lookout(b,n,side);
  b.wall(side*9.608,5.793,4.361,.248,H,side>0?'#737a78':stone);
  b.box(side*9.588,.083,5.926,4.368,.148,.066,'#736c60');
  if(side<0){
    marker(b,-9.531,6.004,n,0);
    bench(b,-9.517,6.389,0,3,n===7?'#55546a':'#4f7b7b');
  }
  // 洗手間和茶水間在兩側中段，僅做公共入口和飲水處。
  const tag=side<0&&n===5?'無障礙洗手間':'洗手間';
  door(b,x+side*.115,-1.29,ry,tag,'',{wood:'#b7b5a3',double:false,slit:false});
  door(b,x+side*.115,-4.382,ry,'茶水間','',{wood:'#c9b493',double:false});
  drink(b,x+side*.119,-6.031,ry);
  extinguisher(b,x+side*.121,4.516,ry);
  b.box(x+side*.12,1.47,2.629,.122,1.797,1.208,'#d9dbd0',.017);
  b.sign('消防栓',x+side*.222,1.476,2.629,.863,.221,ry,'#b14338');
  b.solid(x+side*.121,2.629,.212,1.246,2.398);
  // 兩座後梯的外側牆面也有連續牆腳。
  b.box(side*11.798,.101,-13.25,.061,.203,5.514,'#605342');
  notice(b,side*11.841,-13.257,ry,1.622,n===6?'#805239':P.green,n);
}

function bridge(b,n){
  const front=frontZ(n);
  // 挑高區留完整梯井，靠電梯的 2.18 m 深平臺接到外迴廊。
  strip(b,-11.7,11.7,8.1,front,true,n===7);
  for(const side of [-1,1]){
    strip(b,side<0?-11.7:7.334,side<0?-7.334:11.7,5.922,8.1);
    b.wall(side*7.453,7.022,.217,2.213,H,mainColor);
    b.box(side*7.457,.123,7.074,.245,.248,2.242,'#695e55');
  }
  // 三至七樓挑空側的連續牆比電梯短牆厚。依實際朝走廊的牆面貼活動單，
  // 八樓挑空結束，只剩這層的短牆。圖案與文字共用同一個貼面。
  const paperX=(n<8?7.491+.248/2:7.453+.217/2)+.0125;
  const paper=frontage(b,paperX,7.197,SIDE);
  const label=['','','','住宿輔導組','通識教育中心','公文信件交換中心','秘書處','創意屋','160812'][n];
  paper.plate(0,1.666,0,.802,1.17,P.ink);
  paper.plate(0,1.666,.005,.769,1.131,'#fffae6');
  paper.plate(0,2.116,.01,.769,.222,P.green);
  paper.text(n+'F　集章',0,2.118,.014,.662,.149);
  // 先讀樓層和站名。靠近時玩家的頭頂會到達圖章下半部。
  paper.text(label,0,1.883,.015,.705,.121,P.ink);
  trailPrint(b,n,paperX+.015,1.444,7.197,.586,SIDE);
  if(n<8){
    b.solid(-2.139,8.137,10.741,.21,1.064,0,false);
    b.screen(-2.139,8.137,10.741,.21,1.006);
    b.screen(-2.139,7.997,10.741,.36,2.88,-2.886);
    b.box(-2.138,3.276,8.088,10.742,.423,.311,stone,.02);
  }else{
    b.wall(0,7.973,15.097,.259,H,'#d2c9b7');
    for(const x of [-3.18,3.18]){
      b.box(x,1.732,8.179,.574,3.463,.466,stone,.017);
      b.solid(x,8.179,.587,.481,3.463);
    }
    marker(b,0,8.184,n,0);
    for(const x of [-5.317,5.317])bench(b,x,8.625,0,4);
  }
  for(const x of [-10.02,-5.42,-.37,4.81,10.123])fluorescent(b,x,10.057,false);
  if(n>=7){
    for(const x of [-11.025,-6.02,-1.412,3.467,9.426])fluorescent(b,x,13.88,false);
    if(n===7){
      studio(b);
      for(const k of [-1,1]){
        inlay(b,k*3.481,12.57,3.69,true);
        b.box(k*3.481,1.638,11.227,.637,3.276,.638,stone,.022);
        b.solid(k*3.481,11.227,.667,.667,3.313);
        for(const y of [.186,2.937])b.box(k*3.481,y,11.227,.768,.243,.758,'#937454',.02);
      }
      for(const x of [-10.402,10.402])bench(b,x,15.139,BACK,4,'#346978');
    }
  }
}
function outdoorLanding(b){
  // 露天梯上端：階梯兩側與中段都是欄杆，正後方接回三樓。
  strip(b,-7.462,7.462,-19.4,-16.55,false);
  for(const sign of [-1,1]){
    // 中庭窗頂向上突出三樓地面，從後廊低角度抬頭時也要留出壓頂的厚度。
    b.screen(sign*4.65,-9.68,.195,19.39,.364,-.043);
    b.solid(sign*5.665,-16.607,3.45,.197,1.01);
    b.solid(sign*6.77,-19.428,.58,.459,H);
    b.wall(sign*7.478,-17.936,.198,2.923,H,'#a4abab');
    planter(b,sign*5.77,-17.203,1.114);
  }
  b.solid(0,-16.607,4.283,.197,1.013);
  yardGates(b,3);
  b.solid(0,-9.501,14.954,.312,1.03,0,false);
  b.solid(0,-13.028,4.211,6.79,1.052,0,false);
  for(const sign of [-1,1])b.solid(sign*5.728,-13.016,3.584,6.841,1.056,0,false);
  b.sign('中庭',0,2.695,-19.536,1.364,.377,BACK,P.green);
  b.text('3F 學務處',0,2.695,-19.483,1.256,.255);
  for(const x of [-.454,.454])b.box(x,2.997,-19.536,.034,.341,.034,P.frame);
}
function rear(b,n){
  const rear=rearZ(n);
  westWell(b);
  for(const side of [-1,1]){
    const x0=side>0?7.601:-11.7,x1=side>0?11.7:-7.601;
    strip(b,x0,x1,-19.4,-16.05);
    fluorescent(b,side*9.579,-17.449,false);
    // 護住後梯靠中庭的邊，後梯口位於此牆與外環之間。
    if(side<0){
      // 左邊內襯的尾端收在井道裡，碰撞仍沿著原來完整的梯側牆。
      b.box(-7.56,H/2,-17.7,.139,H,3.309,'#dfd9c9',.023);
      b.solid(-7.56,-17.731,.139,3.371,H);
    }else b.wall(7.56,-17.731,.139,3.371,H,'#dfd9c9');
  }
  if(n<7){
    strip(b,-11.7,11.7,rear,-19.4);
    if(n===3)outdoorLanding(b);
    else{
      b.solid(0,-19.438,14.995,.215,H);
      b.box(0,.448,-19.448,14.984,.887,.253,'#c3baab');
      b.box(0,2.991,-19.452,15.106,.46,.263,'#c9c0ae');
      b.box(0,1.834,-19.452,14.732,1.896,.059,'glass');
      for(let i=-6;i<=6;i++)b.box(i*1.219,1.829,-19.476,.081,1.888,.106,P.frame);
      b.box(0,2.277,-19.47975,14.63,.072,.1155,P.frame);
      b.box(0,.913,-19.516,14.881,.109,.346,'#9d8e7c');
      // 左右兩盆轉到短葉朝窗，避開窗台外緣，保留原本走道淨寬。
      for(const k of [-1,1])planter(b,k*6.344,-19.937,.929,k<0?-.46:-1.38);
    }
    for(const x of [-9.75,-4.91,-.109,4.749,9.645])fluorescent(b,x,-21.175,false);
  }else{
    for(const side of [-1,1]){
      const x0=side>0?7.12:-11.7,x1=side>0?11.7:-7.12;
      strip(b,x0,x1,rear,-19.4);
      fluorescent(b,side*9.825,-21.513,false);
      b.wall(side*7.008,(n===7?-21.09:-22.208),.234,n===7?3.649:5.901,H,'#d1cabc');
    }
    // 右後梯的內側短牆和兩層縮入的會議室／接待室牆面錯開，補實轉角。
    // 左側同位置已有後側電梯井。
    b.wall(7.286,-19.367,.641,.226,H,'#d1cabc');
    if(n===8){
      strip(b,-7.12,7.12,rear,-25.081);
      b.wall(0,-24.97,14.15,.239,H);
      for(const x of [-10.012,-5.031,-.134,4.91,10.016])fluorescent(b,x,-26.627,false);
      b.sign('↑  後側電梯',.311,2.651,-26.487,2.112,.348,SIDE,P.green);
      b.sign('↑  教發中心、國合處',.202,2.651,-26.487,2.112,.348,-SIDE,P.green);
      for(const z of [-25.645,-27.314])b.box(.254,2.993,z,.028,.373,.028,P.frame);
      for(const k of [-1,1]){
        const f=frontage(b,k*7.146,-22.104,k*SIDE);
        f.box(0,1.706,0,2.177,1.05,.077,'#37645a');
        f.text('8F',0,1.924,.044,1.483,.357,'#fff9ed');
        f.text(k===1?'←  正門側電梯':'正門側電梯  →',0,1.478,.044,2.019,.248,'#f6e5ad');
      }
    }
  }
}
export function gallery(b,n){
  const rearEdge=rearZ(n),front=frontZ(n);
  for(const side of [-1,1]){
    const a=side>0?11.7:-edge,d=side>0?edge:-11.7;
    strip(b,a,d,rearEdge,front);
    for(const z of [-20.663,-15.716,-10.324,-5.136,.185,5.569,10.636])fluorescent(b,side*13.232,z);
    if(n>=7)fluorescent(b,side*13.388,13.781);
    if(n===8)fluorescent(b,side*13.381,-25.406);
    for(const x of [a+.369,d-.369])b.box(x,.006,(front+rearEdge)/2,.135,.016,front-rearEdge,'#b4a692');
    core(b,n,side);
  }
  bridge(b,n);rear(b,n);offices(b,n);
}
