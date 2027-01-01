/**
 * 二樓交誼廳。從大廳可透過八角窗看進店裡，沿走道進門後可走到收銀檯、
 * 出餐口或兩排長桌。店名依政大事務組 115 學年度第一學期公告。
 */
import { P, SIDE, surface } from './fabric.js';
import { frontage as frameAt, octagonalFrame } from './fittings.js';

const east=-11.65, high=3.15;
const stone='#989993', trim='#e1dbcc', walnut='#824b36', oak='#d98c51';
const iron='#383744', ash='#dcb37c', seat='#726253';

// 大廳與收銀檯兩側都看得見的八角框。每條邊共用斜接點，保留米色外框、內層深色壓條。
function octagon(b,z,half,bottom,top,door=false){
  const cut=.34;
  for(const s of [-1,1])for(const y of [bottom,top]){
    if(door&&y===bottom)b.box(east,.117,z+s*(half-.101),.204,.234,.202,stone);
    else b.box(east,y,z+s*half,.208,cut*Math.SQRT2,cut*Math.SQRT2,stone,0,0,Math.PI/4);
  }
  // 截面由大廳側折進門洞，再折回店內。兩側各有一道窄邊，不在接縫疊加描邊。
  const bands=[[-.0775,-.16,'#aaa494'],[-.0775,.16,P.ink],[-.066,.17,trim],[.065,.17,P.ink],
    [.0775,.16,'#c9bfab'],[.0775,.1275,P.frame],[.1095,.1275,'#434451'],[.1095,-.1275,P.frame],
    [.0775,-.1275,'#c9bfab'],[.0775,-.16,P.ink],[.065,-.17,trim],[-.066,-.17,P.ink]];
  octagonalFrame(b,frameAt(b,east,z,SIDE),half,bottom,top,cut,bands,door);
  for(const d of [-1.16,0,1.16]){
    for(const [x,r,c] of [[.127,.244,P.metal],[.149,.196,iron],[.165,.103,P.dark]])
      b.add('pipe',east+x,2.883,z+d,r,c===P.metal?.037:.023,r,c,0,0,0,-SIDE);
  }
}

function frontage(b){
  // 入口兩側固定玻璃磚，中央雙扇門採營業開啟狀態，保留 2.6 公尺淨寬。
  for(const [a,d] of [[-1.5,5.90],[9.50,11.52],[14.48,15.80]]){
    b.wall(east,(a+d)/2,.22,d-a,high,stone,.015);
    b.box(east-.119,high/2,(a+d)/2,.029,high,d-a,P.wall);
  }
  const door=7.7;
  octagon(b,door,1.8,0,2.41,true);
  b.box(east,2.78,door,.22,.74,3.60,stone);
  b.screen(east,door,.3,3.6,.82,2.33);
  // 店牌上緣由通長背座固定在門楣，背座兩面各嵌入 1 公分。
  b.box(east+.138,2.55,door,.076,.09,2.29,'#655347');
  b.sign('對味廚房料理實驗室',east+.21,2.485,door,2.41,.31,SIDE,'#56483a','#ffedbd');
  b.box(east-.147,2.58,door,.082,.125,.39,P.green,.008);
  b.text('出口',east-.195,2.58,door,.32,.126,-SIDE);
  for(const s of [-1,1]){
    const z=door+s*1.55;
    b.solid(east,z,.28,.50,2.41);
    b.box(east,1.15,z,.044,2.28,.47,'glass');
    b.box(east,1.155,door+s*1.34,.18,2.31,.08,P.frame,.007);
    for(let j=0;j<3;j++)b.box(east,1.13,z+s*(j-1)*.131,.073,2.15,.024,P.ivory);
    for(let j=0;j<16;j++)b.box(east,.16+j*.138,z,.077,.019,.39,P.ivory);
    b.box(east,.05,z,.23,.10,.49,stone);
  }

  const z=13;
  octagon(b,z,1.48,.94,2.33);
  b.box(east,.47,z,.22,.94,2.96,stone);
  b.box(east,2.74,z,.22,.82,2.96,stone);
  b.solid(east,z,.30,2.96,high);
  b.box(east,1.635,z,.028,1.39,2.96,'glass');
  for(const d of [-.68,0,.68])b.box(east,1.635,z+d,.082,1.25,d===0?.034:.068,P.metal,.005);
  b.box(east-.054,.983,z,.39,.055,2.22,P.tile,.005);

  // 兩個開口之間的消防箱。
  b.box(east+.125,1.025,10.47,.065,1.035,.69,'#ad3737',.009);
  b.box(east+.165,1.359,10.47,.024,.26,.58,'#ca4741');
  b.add('pipe',east+.191,1.37,10.62,.109,.041,.109,'#7e2533',0,0,0,-SIDE);
  b.add('pipe',east+.214,1.37,10.62,.067,.021,.067,'#ff7460',0,0,0,-SIDE);
  for(const [i,ch] of [...'消防栓'].entries())b.text(ch,east+.166,1.092-i*.155,10.47,.17,.152,SIDE);
}

// 掛衣與扇形衣領，照影片裡由左至右的深、灰、米、深、淡黃五件排列。
function sweatshirt(b,x,c,print){
  const z=6.122;
  b.box(x,1.77,z,.384,.53,.094,c,.009);
  b.box(x,1.52,z+.007,.37,.045,.108,c,.004);
  for(const s of [-1,1]){
    b.box(x+s*.169,1.78,z-.02,.094,.495,.088,c,.008,0,0,s*.085);
    b.box(x+s*.068,2.002,z+.058,.179,.092,.048,c,.006,0,0,s*.46);
    b.box(x+s*.038,1.914,z+.078,.009,.126,.009,P.ivory);
  }
  b.box(x,2.095,z,.016,.129,.014,P.frame);
  if(print)b.text('NCCU',x,1.765,z+.055,.296,.105,0,print);
}

// 玻璃櫃背面為白色槽板，下方木櫃對齊四扇玻璃。牆面朝大廳正門。
function showcase(b){
  const x=-9.61;
  // 櫃前緣止於門洞北側，保留直走進店的淨寬。
  b.contact(x,6.171,3.899,.411,.14,.252);
  b.solid(x,6.17,3.92,.44,2.49);
  b.box(x,.293,6.17,3.90,.586,.401,'#ae663c',.02);
  b.box(x,2.39,6.17,3.90,.17,.407,oak,.015);
  b.box(x,.614,6.17,3.86,.056,.399,P.ivory,.005);
  b.box(x,1.478,5.99,3.85,1.67,.038,'#e7ece7');
  for(let i=0;i<14;i++)b.quad(x,.72+i*.115,6.014,3.8,.011,'#9aa8ae');
  for(const s of [-1,1]){
    for(const z of [6.004,6.34])b.box(x+s*1.913,1.46,z,.068,1.73,.071,oak,.006);
    b.box(x+s*1.909,1.46,6.172,.014,1.68,.27,'glass');
  }
  for(let i=0;i<8;i++){
    const u=x+(i-3.5)*.48;
    b.box(u,.308,6.37,.468,.503,.024,i%2?oak:'#d0844d',.005);
    b.box(u+.178,.498,6.385,.023,.025,.015,P.brass);
  }
  for(const y of [.957,1.345]){
    b.box(x,y,6.168,3.768,.028,.319,'glass');
    b.box(x,y,6.327,3.775,.014,.014,'#63999d');
  }
  b.box(x,2.148,6.122,3.79,.032,.032,P.metal);
  for(const s of [-1,1])b.box(x+s*1.828,2.227,6.122,.024,.173,.041,P.metal);
  for(const d of [-1.43,-.46,.46,1.43])b.box(x+d,2.252,6.243,.127,.116,.127,'light');
  sweatshirt(b,x-1.55,'#313444');
  sweatshirt(b,x-.704,'#a6afac',P.ink);
  sweatshirt(b,x-.224,'#dfd4bc');
  sweatshirt(b,x+.554,'#292c3d',P.ivory);
  sweatshirt(b,x+1.215,'#fff0ba',P.ink);

  // 櫃中央垂掛的藍色三角校旗。
  b.box(x+.168,2.134,6.137,.318,.024,.016,P.metal);
  for(let i=0;i<28;i++){
    b.quad(x+.168,2.122-i*.024,6.142,.321-i*.011,.024,P.blue);
  }
  for(const [i,ch] of [...'CHENGCHI'].entries())b.text(ch,x+.168,2.053-i*.062,6.15,.102,.057);
  b.box(x+1.682,1.749,6.032,.347,.682,.058,P.ivory,.005);
  b.text('政大紀念品中心',x+1.682,1.994,6.07,.303,.063,0,P.blue);
  for(const [dx,c] of [[-.08,P.burgundy],[.072,P.green]])b.quad(x+1.682+dx,1.808,6.068,.122,.163,c);
  for(const [dx,c] of [[-.83,P.green],[-.73,P.blue],[-.625,P.brass],[.597,'#59bdae'],[.703,'#8faad8'],[1.011,P.ink],[1.111,P.metal]]){
    b.add('pipe',x+dx,1.469,6.262,.084,.22,.084,c);
    b.box(x+dx,1.585,6.262,.079,.041,.079,P.frame);
  }
  const colors=[P.blue,P.ivory,P.burgundy,P.green,P.brass,'#84bbc8',iron];
  for(let i=0;i<10;i++){
    const u=x+(i-4.5)*.361;
    b.box(u,.658,6.176,.298,.032,.212,colors[i%7],0,(i%3-1)*.07);
    const h=[.093,.187,.127,.218][i%4];
    b.box(u,.971+h/2,6.211,i%2?.167:.235,h,.155,colors[(i+3)%7]);
    b.quad(u,.971+h/2,6.295,.112,.045,P.ivory);
  }
  b.box(x,1.47,6.344,3.775,1.663,.012,'glass');
  for(const d of [-.96,0,.96])b.box(x+d,1.47,6.347,.009,1.69,.018,P.metal);
}

function shell(b){
  b.wall(-19.15,7.15,.20,17.30,high);
  b.wall(-15.40,-1.50,7.5,.20,high);
  // 面廣場的窗直接借用室外遠景。
  b.box(-15.40,.405,15.8,7.5,.81,.184,P.wall,.013);
  b.solid(-15.4,15.80,7.5,.184,high);
  b.box(-15.40,2.96,15.8,7.5,.38,.18,P.wall);
  b.box(-15.40,1.79,15.8,7.3,1.96,.027,'glass');
  for(const y of [.83,2.23,2.735])b.box(-15.4,y,15.8,7.34,.079,.13,P.frame);
  for(let i=0;i<=8;i++){
    const wide=i%2===0;
    b.box(-19.04+.91*i,wide?1.79:1.52,15.8,wide?.067:.036,wide?1.96:1.37,.124,P.frame);
  }

  // 西面窗景的對樓與樹冠僅為色塊剪影。靠料理區的牆保留給相片拼貼。
  for(const [z,n] of [[1.62,3],[11.22,5]]){
    const w=n*1.68;
    b.quad(-19.04,1.871,z,w,1.77,'#b8e3f4',SIDE);
    b.quad(-19.033,1.658,z,w,1.336,'#c9dadd',SIDE);
    for(let j=0;j<n*3;j++){
      const u=z-w/2+(j+.5)*.56;
      for(const y of [1.297,1.871,2.191])b.quad(-19.029,y,u,.482,y>2?.198:.391,'#86aec1',SIDE);
    }
    for(let j=0;j<n;j++){
      const u=z-w/2+(j+.5)*1.68;
      const h=[.84,1.56,1.21,.64,1.41][j];
      for(const [dx,dz,dy,r,c] of [[0,-.11,1,1.44,'#549278'],[.008,.23,.87,1.20,'#77af6b'],[.016,-.275,.55,.98,'#629d63']]){
        const height=h*dy;
        b.quad(-19.014+dx,1+height*.31,u+dz,r,height*.62,c,SIDE);
        for(let k=0;k<5;k++)b.quad(-19.014+dx,1+height*(.658+.076*k),u+dz,
          r*Math.sqrt(1-((k+.45)/5)**2),height*.077,c,SIDE);
      }
    }
    b.box(-18.957,1.871,z,.012,1.77,w,'glass');
    for(const y of [.978,2.264,2.762])b.box(-18.943,y,z,.118,.079,w+.059,P.frame);
    b.box(-18.922,.919,z,.254,.061,w+.122,P.tile,.006);
    for(let i=0;i<=2*n;i++){
      const wide=i%2===0;
      b.box(-18.941,wide?1.871:1.616,z-w/2+i*.84,.111,wide?1.77:1.264,wide?.063:.033,P.frame);
    }
    for(let i=1;i<n;i+=2)b.box(-18.958,1.86,z-w/2+i*1.68,.2,1.866,.182,P.wall,.012);
  }
  b.box(-18.917,.868,11.22,.274,.12,8.541,P.wall);

  // 木面長條板錯縫鋪設，色塊共用樓層的平面批次。
  b.floor(-15.38,7.15,7.34,17.12,'#b99771',1,.011);
  const wood=['#d7b891','#e1c6a4','#dbbe99','#ddbf9c'];
  for(let j=0;j<26;j++){
    const x=-19.05+(j+.5)*.282;
    for(let k=0;k<8;k++){
      const a=-1.4+2.62*k-.66*(j%4),start=Math.max(a,-1.4),end=Math.min(a+2.62,15.71);
      if(end>start)b.floor(x,(start+end)/2,.276,end-start-.008,wood[(k+3*j)%4],1,.016);
    }
  }
  // 燈板嵌在深淺相間的木格天花。
  b.quad(-15.4,3.048,7.15,7.34,17.1,'#534137',0,SIDE);
  for(let i=0;i<12;i++)for(let j=0;j<28;j++){
    const lit=i%4===1&&j%4===2;
    const color=lit?'#fff7d7':(j+3*i)%7===0?'#705746':'#d5b889';
    b.quad(-19.06+(i+.5)*.61,3.039,-1.4+(j+.5)*.61,.594,.594,color,0,SIDE);
  }
}

// 西窗的照片牆用九種遊戲餐料重畫。加上第十格整盤搭配，橫幅和窄幅都沿用同一幅圖。
// 圖版每格有 124 × 82 個像素，只有第一次建店時繪製。
function dishes(g){
  const paper='#fff1cc',rust='#bc492f',gold='#f2ac33',leaf='#437347',tea='#63432d';
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const path=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d));};
  const dot=(x,y,w,h,c,a=0)=>{
    g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fillStyle=c;g.fill();
  };
  const stroke=(d,c,w)=>{
    g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke(new Path2D(d));
  };
  for(let i=0;i<10;i++){
    g.save();g.translate(i%5*124,Math.floor(i/5)*82);
    g.beginPath();g.rect(0,0,124,82);g.clip();
    rect(0,0,124,82,['#332832','#20292b','#502f28','#293644'][i%4]);
    g.translate(62,41);g.rotate([.18,-.13,.35,-.27][i%4]);
    rect(-49,-22,16,56,i%2?leaf:rust);
    rect(36,-20,3,50,'#d59852');rect(40,-20,3,50,'#c58644');
    dot(0,0,39,34,'#e9b75c');dot(0,0,36,31,'#fff4d9');dot(0,0,31,26,'#cfba93');
    if(i===0||i===9){
      const x=i===9?-10:0;
      dot(x,0,21,19,paper);
      for(let j=0;j<17;j++)dot(x+Math.sin(1.96*j)*(j+2),Math.cos(1.96*j)*(j+1),2.8,1.6,j%3?'#e2cc9c':'#765442',j);
      if(i===9){
        dot(11,3,13,20,'#dd6029',.31);
        stroke('M13 -8L5 -4L14 4M13 8L5 11L10 16','#ffc96a',2.3);
        for(let j=0;j<3;j++)dot(16-j*4,-14-j*3,7,6,j%2?leaf:'#89ac44');
      }
    }else if(i===1){
      dot(0,0,26,22,rust);
      stroke('M-22 8C-24 -22 26 -19 13 9S-18 -2 -8 -14S27 12 22 -9M-13 12Q-2 20 7 8Q20 -7 1 -10Q-10 -7 -17 1',gold,4);
      for(const j of [-1,1])dot(7*j,-4,9,5,leaf,-.6*j);
    }else if(i===2){
      for(const j of [-1,1]){
        g.save();g.translate(j*9,j*4);g.rotate(.22*j);
        path('M-14 15V-4C-23 -16 -9 -21 0 -19C12 -21 23 -16 14 -4V15Z','#98542c');
        path('M-11 11V-5C-17 -15 -9 -16 0 -16C9 -16 17 -15 11 -5V11Z',gold);
        stroke('M-7 -2L2 -11M-5 7L8 -6M4 8L9 3','#bd6534',2.7);g.restore();
      }
    }else if(i===3){
      path('M-23 12Q-35 0 -20 -10Q-18 -29 6 -21Q32 -25 25 -3C31 20 5 19 -5 22Q-22 23 -23 12Z','#fff9e7');
      dot(0,-2,14,13,'#ec811a');dot(2,-5,10,9,'#ffbf21');
      for(const a of [.1,1.1,2.5,4.4,5.8])dot(17*Math.cos(a),16*Math.sin(a),1.8,1.2,tea,a);
    }else if(i===4){
      path('M-27 -10Q-17 -18 16 -17Q32 -14 28 7L19 17L-29 12Z',tea);
      path('M-27 -13Q-11 -19 19 -16Q30 -12 28 5L18 13L-27 8Z','#e87539');
      stroke('M-11 -14L-19 -2L-12 7M5 -15L-3 -1L3 9M20 -13L13 -1L19 10','#ffcf82',3);
      dot(18,12,8,8,'#ffcd28');
    }else if(i===5){
      for(const j of [-1,0,1]){
        g.save();g.translate(13*j,-4*j);g.rotate(.27*j);
        dot(0,4,7,17,paper,.1);dot(0,-10,10,6,'#8a512e',.1);
        stroke('M-4 5L4 0M-4 13L4 8','#c07637',2.5);g.restore();
      }
    }else if(i===6){
      for(const j of [-1,0,1]){
        g.save();g.translate(j*14,Math.abs(j)*10);g.rotate(.53*j);
        rect(-4,-8,8,24,'#88ab54');
        for(const [x,y,c] of [[-6,-7,leaf],[6,-7,'#285b43'],[0,-13,'#7d9b37']])dot(x,y,8,8,c);
        g.restore();
      }
    }else if(i===7){
      for(const j of [2,1,0]){
        g.save();g.translate(j*7-7,0);g.rotate(.32*j);
        path('M-4 -23Q-31 4 -4 22L9 15Q-7 -4 7 -17Z',leaf);
        path('M-2 -23Q-24 3 -3 20L10 15Q-7 -4 7 -17Z','#ef8723');
        stroke('M1 -18Q-14 2 1 15',gold,4);g.restore();
      }
    }else{
      for(const [x,y] of [[-13,-9],[12,-7],[-2,11]]){
        dot(x,y,14,12,'#9d321e');dot(x,y-3,12,10,'#ed5030');
        dot(x,y-5,9,2,leaf,-.58);dot(x,y-4,6,2,leaf,.75);
      }
    }
    g.restore();
  }
}
function gallery(b){
  const art=surface('許願餐盤',620,164,dishes);
  b.box(-18.973,1.855,5.55,.176,1.86,2.743,'#544138',.014);
  b.quad(-18.88,1.855,5.55,2.667,1.776,'#ffedc6',SIDE);
  // 依交誼廳照片保留向兩側錯落的輪廓和中間兩張大幅，沒有價目或虛構店家菜單。
  for(const [u,v,w,h,i] of [
    [-1.083,.009,.287,.465,5],[-.76,.34,.302,.254,3],[-.76,-.058,.302,.456,4],
    [-.439,.532,.29,.277,7],[-.439,.105,.29,.545,1],[-.439,-.412,.29,.378,0],
    [-.029,.363,.468,.654,9],[-.029,-.354,.468,.69,4],
    [.384,.52,.311,.327,6],[.384,.142,.311,.367,3],[.384,-.336,.311,.49,8],
    [.772,.511,.415,.291,0],[.772,.182,.415,.308,2],[.757,-.196,.387,.385,7],
    [1.121,.413,.231,.315,8],[1.121,.054,.231,.354,1],[1.057,-.253,.171,.224,5],
  ]){
    const left=(i%5)*.2,top=1-Math.floor(i/5)*.5;
    const cut=Math.max(0,Math.min(.024,.098-.077*w/h));
    b.quad(-18.873,1.855+v,5.55-u,w,h,art,SIDE,0,[left+.003+cut,top-.493,left+.197-cut,top-.007]);
  }
}

// 兩端框腳、薄石板桌面。椅背微微外傾，三段圍成木椅的彎背。
function chair(b,x,z,s){
  b.contact(x+.029*s,z,.451,.385,.142,.188,.021);
  b.box(x,.445,z,.427,.083,.437,seat,.009);
  for(const d of [-1,1]){
    b.box(x-s*.159,.226,z+d*.158,.04,.424,.04,ash);
    b.box(x+s*.183,.394,z+d*.158,.04,.773,.04,ash,0,0,0,-s*.082);
    b.box(x+s*.164,.765,z+d*.203,.155,.08,.041,ash,0,s*d*.45);
  }
  b.box(x+s*.221,.766,z,.053,.09,.356,ash,.005);
}

// 桌面餐具沿同一批純色網格描出形狀。碟緣外高內低，杯口比杯壁窄一圈。
function placeSetting(b,x,z,side){
  const cx=x+.15*side,cz=z+.206*side,px=x+.247*side;
  b.add('pipe',cx,.87,cz,.096,.11,.096,P.metal);
  b.top(cx,.926,cz,.041,'#485259');
  const oz=z-.202*side;
  b.floor(px,oz,.256,.14,'#fffdf0',1,.8175);
  // 用餐者左側是叉子，右側是湯匙。
  for(const k of [-1,1]){
    const u=oz+.03*k*side;
    b.floor(px+.029*side,u,.144,.014,'#808e8e',1,.819);
    if(k<0){
      b.floor(px-.05*side,u,.022,.031,'#808e8e',1,.819);
      for(const j of [-1,0,1])b.floor(px-.079*side,u+j*.013,.041,.006,'#808e8e',1,.819);
    }else b.top(px-.071*side,.82,u,.032,'#819090',8,.022);
  }
  const {points,colors,index}=b.paintsFlat(),start=points.length/3;
  for(const [j,[r,y,c]] of [[.117,.816,.41],[.113,.837,1],[.086,.829,.82]].entries()){
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      points.push(px+r*Math.sin(a),y,z+r*Math.cos(a));
      colors.push(c,c*.986,c*.92);
      if(j){
        const k=start+j*10+i,t=start+j*10+(i+1)%10;
        index.push(k-10,t-10,k,k,t-10,t);
      }
    }
  }
  for(let i=1;i<9;i++)index.push(start+20,start+20+i,start+21+i);
}

function table(b,x,z,count,windowSeat){
  const len=.864*count;
  b.contact(x,z,.866,len-.098,.178,.177,.021);
  b.box(x,.704,z,.812,.064,len-.064,iron,.006);
  b.box(x,.775,z,.924,.081,len,'#e8e5dc',.009);
  for(const dir of [-1,1]){
    const t=z+dir*(len/2-.075);
    b.contact(x,t,.83,.047,.077,.217,.021);
    b.box(x,.042,t,.841,.056,.048,iron);
    for(const s of [-1,1])b.box(x+s*.393,.381,t,.053,.684,.048,iron);
    // 桌板上稀疏的細石紋。
    b.box(x,.816,z+dir*len*.27,.942,.003,.009,'#c1bcb9',0,dir*.45);
    b.box(x+.151,.816,z+dir*(len*.27-.008),.267,.003,.008,'#c1bcb9',0,dir*.09);
  }
  const sides=windowSeat?[1]:[-1,1];
  for(let j=0;j<count;j++){
    const u=z+(j-(count-1)/2)*.864;
    for(const s of sides)chair(b,x+s*.608,u,s);
    for(const s of [-1,1])placeSetting(b,x,u,s);
  }
  b.add('pipe',x,.958,z,.145,.288,.145,P.metal,.006);
  b.add('pipe',x,1.103,z,.122,.013,.122,P.frame);
  b.top(x,1.111,z,.038,'#e5e4d8');
  b.box(x,1.119,z,.049,.017,.027,iron);
  for(const y of [.89,1.05])b.box(x+.084,y,z,.05,.018,.029,iron);
  b.box(x+.108,.971,z,.026,.173,.034,iron);
  b.solid(x+(windowSeat?.189:0),z,windowSeat?1.318:1.698,len,.833);
}

function dining(b){
  b.contact(-18.654,9.538,.68,9.783,.141,.235,.021);
  b.solid(-18.661,9.538,.747,9.84,1.001);
  b.box(-18.652,.214,9.538,.667,.39,9.824,'#998577',.013);
  for(let j=0;j<12;j++){
    const z=4.618+(j+.5)*.82;
    b.box(-18.642,.424,z,.707,.147,.811,'#c8bba8',.013);
    b.box(-18.925,.74,z,.16,.57,.81,'#bcae9e',.012,0,0,.063);
    b.box(-18.836,.723,z,.011,.013,.802,'#978778');
  }
  table(b,-17.847,6.353,3,true);
  table(b,-17.847,11.978,5,true);
  table(b,-14.184,11.497,4,false);
}

function serviceCart(b,x,z){
  for(const s of [-1,1]){
    for(const side of [-1,1]){
      b.add('pipe',x+s*.373,.114,z+side*.158,.20,.091,.20,iron,0,0,SIDE);
      b.add('pipe',x+s*.414,.114,z+side*.158,.114,.029,.114,P.metal,0,0,SIDE);
    }
    b.box(x+s*.44,1.373,z,.055,.982,.048,walnut,.005);
  }
  b.contact(x,z,.899,.527,.129,.255,.021);
  b.box(x,.544,z,.911,.717,.544,walnut,.016);
  b.box(x,.916,z,.98,.078,.588,'#613831',.009);
  b.quad(x,.56,z+.276,.783,.548,'#fff4ce');
  b.text('對味廚房',x,.611,z+.284,.68,.16,0,walnut);
  b.box(x,1.849,z,.988,.24,.597,walnut,.017);
  b.quad(x,1.849,z+.303,.898,.187,'#fff0d6');
  b.text('The MATCH Kitchen Lab.',x,1.849,z+.312,.83,.114,0,walnut);
  b.box(x-.206,1.071,z+.119,.239,.237,.039,P.ivory,.005,0,-.25);
  b.text('許願',x-.206,1.113,z+.133,.173,.065,0,walnut,-.25);
  b.text('料理',x-.206,1.038,z+.152,.173,.065,0,walnut,-.25);
  b.box(x+.207,1.012,z,.242,.117,.172,P.brass,.008);
  b.floor(x+.207,z,.216,.144,walnut,1,1.072);
  b.box(x+.207,1.085,z,.177,.041,.127,'#fff0c3',.004);
  b.solid(x,z,.98,.588,1.97);
}

function kitchen(b){
  // 外場沿白磚吧檯止步，裡側只建從用餐區看得到的設備與層架。
  // 出餐口上下同一列，離開檯前時跟隨鏡頭也留在訪客這一側。
  b.contact(-15.4,2.437,7.211,.693,.171,.235,.021);
  b.solid(-15.4,2.429,7.35,.69,3.083);
  b.box(-15.4,2.813,1.01,7.34,.462,3.647,walnut,.019);
  // 校方交誼廳照裡，出餐口上方的黑色吊架有盆栽，後面能看進料理區。
  b.box(-16.14,2.136,2.461,4.545,.074,.368,iron,.009);
  for(let i=0;i<=7;i++)b.box(-18.39+i*.643,2.393,2.573,.028,.462,.035,iron);
  for(const x of [-17.374,-15.68]){
    b.box(x,2.237,2.444,.235,.14,.214,'#a16342');
    b.box(x,2.302,2.444,.251,.038,.227,'#c18862');
    for(let k=0;k<5;k++){
      const t=k-2;
      b.add('leaf',x+.082*t,2.347+.019*(2-Math.abs(t)),2.456+(k%2)*.044,
        .126,.263,.093,k%2?'#468044':'#798f45',0,0,.29,-t*.494);
    }
  }
  b.box(-13.419,2.463,1.437,.613,1.14,.696,P.metal,.017);
  b.box(-13.419,2.112,1.675,2.44,.38,1.287,'#c6cfca',.024);
  b.box(-13.419,1.932,1.684,2.48,.079,1.325,P.frame,.007);
  for(let i=0;i<9;i++)b.quad(-13.442,1.888,1.236+i*.116,2.27,.063,'#647173',0,SIDE);
  for(let i=0;i<3;i++)b.quad(-12.413+i*.063,2.12,2.324,.035,.043,i?'#525867':'#e67241');
  b.box(-15.396,.444,-.723,7.232,.855,.914,'#a1adad',.015);
  b.box(-15.396,.903,-.723,7.272,.09,.935,P.metal,.01);
  for(let i=0;i<6;i++){
    const x=-18.216+1.158*i;
    b.box(x,.438,1.342,1.128,.876,.743,'#99a6a9',.013);
    b.box(x,.908,1.342,1.142,.083,.779,'#d2dbd7',.006);
    b.box(x,.729,1.718,.733,.059,.048,P.frame);
    b.add('pipe',x,1.051,1.332,.481,.22,.481,i%2?P.burgundy:P.metal);
    b.add('pipe',x,1.164,1.332,.49,.04,.49,P.frame);
    b.box(x,1.208,1.332,.122,.050,.09,iron);
  }
  for(const x of [-18.578,-16.312,-14.046,-12.022]){
    b.box(x,1.421,-1.348,.033,1.313,.051,iron);
    for(const y of [1.321,1.784])b.box(x,y,-1.119,.032,.048,.47,iron);
  }
  for(const y of [1.362,1.825]){
    b.box(-15.3,y,-1.137,6.777,.057,.562,iron,.005);
    for(let i=0;i<13;i++){
      const c=[ash,P.ivory,P.green,P.brass][i%4];
      const h=[.184,.258,.136][i%3];
      // 階梯斜角看得到層架側面。櫃上容器有深度、蓋緣和一枚淺色標籤。
      const x=-18.12+i*.453;
      b.box(x,y+.028+h/2,-1.113,.238,h,.197,c);
      b.quad(x,y+.006+h,-1.009,.236,.04,P.frame);
      b.quad(x,y+.021+h*.48,-1.009,.103,.054,'#ead8ae');
    }
  }
  for(const x of [-18.413,-16.21,-14.036])b.box(x,1.563,2.535,.046,1.153,.042,iron);
  b.box(-16.6,.494,2.43,4.92,.972,.637,P.ivory,.015);
  b.box(-16.6,1.003,2.43,4.936,.078,.686,iron,.007);
  for(let i=0;i<8;i++){
    const y=.074+i*.116;
    b.quad(-16.6,y,2.754,4.892,.009,'#cfc7b6');
    for(let j=0;j<12;j++)b.quad(-18.966+j*.397+(i%2)*.198,y+.054,2.755,.008,.109,'#cfc7b6');
  }
  b.box(-12.953,.477,2.43,2.313,.917,.651,P.wood,.015);
  b.box(-12.953,.953,2.43,2.346,.073,.681,'#e2bd93',.007);
  for(const y of [.201,.527]){
    b.box(-12.953,y,2.764,2.208,.284,.046,'#6b4130',.005);
    for(let j=0;j<3;j++){
      const x=-13.678+j*.725;
      b.box(x,y,2.792,.704,.261,.019,'#a76b47',.004);
      b.box(x,y+.064,2.816,.226,.021,.029,P.brass);
    }
  }
  for(let i=0;i<6;i++){
    const x=-13.807+i*.347;
    b.add('pot',x,1.049,2.404,.192,.121,.192,P.ivory);
    b.top(x,1.111,2.404,.081,'#bcaf94');
  }
  serviceCart(b,-16.998,3.134);

  // 收銀檯在入口旁，檯前與料理區之間留出點餐動線。
  // 櫃面朝客人一側不變，背面讓開八角門壓框。
  b.contact(-12.229,5.334,.78,1.486,.131,.226,.021);
  b.box(-12.229,.516,5.334,.771,1,1.483,'#cbc9c3');
  b.box(-12.229,1.031,5.334,.793,.077,1.511,P.ivory,.008);
  b.text('Cashier',-12.626,.833,5.334,1.19,.225,-SIDE,P.ink);
  b.text('Cashier',-11.803,1.93,5.224,1.135,.246,-SIDE,P.ink);
  b.box(-12.246,1.142,5.174,.131,.187,.208,P.frame);
  b.box(-12.248,1.293,5.174,.064,.285,.418,iron,.009,0,0,-.194);
  b.box(-12.292,1.293,5.174,.013,.218,.345,'#9dcacc',0,0,0,-.194);
  b.box(-12.379,1.122,5.762,.213,.105,.176,P.green,.008);
  b.floor(-12.379,5.762,.149,.033,'#313039',1,1.176);
  b.box(-12.382,1.202,5.756,.11,.068,.009,P.ivory,0,.1);
  b.quad(-12.621,.661,5.334,.919,.015,'#847b68',-SIDE);
  for(const [z,w] of [[5.101,.127],[5.215,.053],[5.283,.052]])b.box(-12.309,1.284,z,.014,.041,w,'#385360',0,0,0,-.194);
  b.solid(-12.209,5.334,.833,1.511,1.435);
}

export function cafe(b){
  shell(b);
  frontage(b);
  showcase(b);
  kitchen(b);
  dining(b);
  gallery(b);
}
