/**
 * 七樓創意屋。外廊可透過銀色格窗看見工作桌、燈架與後側木座。
 * 會議期間才陳列的海報不留在常設空間內。
 */
import { P, SIDE, surface } from './fabric.js';
import { BACK,frontage } from './fittings.js';

export function veneer(){
  return surface('淺色木紋',256,256,g=>{
    const colors=['#d1b894','#ceb28b','#d4bc9c','#d7c09e','#ccb48e'];
    g.fillStyle='#af977a';g.fillRect(0,0,256,256);
    for(let j=0;j<8;j++){
      const x=j*32,y=j*115%251;
      g.fillStyle=colors[j%5];g.fillRect(x+1,0,31,y);g.fillStyle=colors[(j+2)%5];g.fillRect(x+1,y+1,31,256-y);
      for(let k=1;k<4;k++){
        g.fillStyle='#ffedd023';g.fillRect(x+6*k,17*j+3*k,k,56+k*11);
      }
    }
  },true,true);
}
// 原照只能辨識裝裱、幅數和朱印。用校園的山、竹與池魚入畫，不補寫未核實的題字。
function inkPanels(g){
  const ink='#273032',wet='#475753',pale='#9eaa9a',verm='#a44334';
  const fill=(d,c=ink)=>{g.fillStyle=c;g.fill(new Path2D(d));};
  const wash=(x,y,r,h,c,t=0)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,t,0,Math.PI*2);g.fill();
  };
  function stamp(x,y){
    g.save();g.translate(x,y);g.fillStyle=verm;g.fillRect(0,0,7,8);
    fill('M1 1h3v3H2v2h3V1h1v6H1V3h2V2H1Z','#f5ddbe');g.restore();
  }
  function bird(x,y,w){
    g.save();g.translate(x,y);g.scale(w,w);
    fill('M-7-3 Q-1-3 0 0Q3-5 8-4Q3-3 .5 2Q-2-1-7-3');g.restore();
  }
  g.fillStyle='#d3b68e';g.fillRect(0,0,448,224);
  g.fillStyle='#f6e8cf';g.fillRect(0,0,206,65);
  // 橫幅用五座山峰與一筆河道連成，近峰重墨，遠處留白。
  wash(145,18,7.4,7.4,'#c77955');
  fill('M9 42L31 27L36 30L52 13L67 27L74 24L88 32L102 17L126 32L136 26L158 38L173 27L196 39L181 35L134 38L95 34L55 40Z',pale);
  fill('M7 43L21 39L19 38L43 29L56 15L55 24L64 21L57 35L69 34L49 42L54 33L33 39L39 33Z',wet);
  fill('M75 36L94 16L93 19L105 9L103 16L112 22L122 24L130 37L104 30L94 36L98 27L89 30L101 15L87 24Z');
  fill('M112 42L131 39L155 31L168 19L166 25L176 22L188 34L178 32L158 37L162 30L151 39L129 41Z',wet);
  fill('M13 49Q54 36 98 40L69 42L79 44Q45 44 13 49M124 44Q157 39 173 43L154 43L159 45Z');
  fill('M69 55Q119 51 91 47Q80 43 120 41Q107 43 102 45Q143 50 69 55',pale);
  bird(75,17,.64);bird(82,13,.45);stamp(187,44);
  for(let j=0;j<3;j++){
    g.save();g.translate(209+j*80,0);
    g.fillStyle='#e7d1ab';g.fillRect(0,0,74,224);
    g.fillStyle='#f8edd7';g.fillRect(8,18,58,185);
    if(j===0){
      // 竹節與葉尖分別提筆。
      fill('M49 187Q46 103 26 41Q50 95 52 185Z',pale);
      fill('M16 177L24 137L27 136L20 179ZM24 134L33 91L36 91L28 134ZM33 89L43 48L45 47L36 89ZM43 46L51 27L45 46');
      for(const [x,y,t] of [[26,136,-1],[35,91,1],[44,48,-1],[46,143,1],[31,111,-1],[39,73,1]]){
        g.save();g.translate(x,y);g.scale(t,1);
        fill('M-2 0L1-2L5-.5L1 1Z');
        fill('M0 0Q6-11 19-13Q6-9 0 1M9-9Q16-24 23-23Q18-15 9-9M9-8Q19-9 24 4Q17-3 9-8');
        fill('M10-8Q18-4 15 14Q12-3 10-8M5-4Q-5-13-2-22Q4-14 5-4',wet);
        g.restore();
      }
    }else if(j===1){
      wash(42,46,8.5,8.5,'#c07959');
      bird(28,54,.68);bird(21,47,.47);
      fill('M10 132L12 82L26 60L28 80L36 73L49 108L60 93L64 117L55 135L51 113L31 122Z',pale);
      fill('M11 149L16 98L22 91L28 65L31 86L39 102L32 99L37 123L21 132L27 100L19 110L22 103Z',wet);
      fill('M61 91L49 103L47 112L42 110L36 137L49 127L46 144L55 134L62 150L59 133L64 127Z');
      fill('M12 153L29 150L18 154L40 155L14 157ZM32 166Q54 161 61 166L42 165Z',wet);
      fill('M24 173Q53 177 59 169Q55 178 33 178Z');
      fill('M40 173L40 157Q38 164 34 169L39 169L38 174Z',wet);
    }else{
      // 兩尾魚的頭尾方向相反，對應中庭八角池。
      wash(23,51,12,7,pale,-.45);wash(43,37,8,5,wet,.48);
      fill('M15 60L27 48L24 56L40 59L26 59ZM16 67Q28 69 47 62Q37 69 16 67',wet);
      for(const [x,y,t,c] of [[25,80,-.3,ink],[48,153,2.91,verm]]){
        g.save();g.translate(x,y);g.rotate(t);
        fill('M-4 3Q-5-6 3-4Q8-2 4 10Q-5 27-2 32Q-7 26-4 14ZM-2 30Q2 31 5 41L-2 36L-11 42Q-9 33-2 30',c);
        fill('M-3 5L-10 14L-3 12M4 6L10 14L4 11M-3 19Q1 8-2 5Q3 4-3 19','#ab9981');
        wash(-2,-1,.9,1.1,'#f3e1cb');g.restore();
      }
      fill('M17 166Q30 159 59 167L38 165L27 168ZM25 176Q44 175 50 172Q48 177 25 176',pale);
    }
    stamp(13,187);g.restore();
  }
}
function hanging(b,x,z,ry){
  const ink=surface('外廊書畫',448,224,inkPanels);
  const f=frontage(b,x,z,ry);
  for(let i=0;i<4;i++){
    const q=i===0?-1.506:-.214+i*.883,y=i===0?2.097:1.645,w=i===0?2.713:.813,h=i===0?.703:1.875;
    f.box(q,y,.046,w,h,.144,'#63362c',.012);
    f.box(q,y,.136,w-.084,h-.085,.033,'#dbc6a3');
    const [x1,z1]=f.xy(q,.158);
    b.quad(x1,y,z1,w-.142,h-.141,ink,ry,0,i===0?[.005,.712,.448,.992]:[(212+(i-1)*80)/448,.01,(276+(i-1)*80)/448,.99]);
  }
  for(const i of [-1,0,1]){
    const [x1,z1]=f.xy(i*1.791,.728);
    b.add('disc',x1,3.086,z1,.243,.118,.243,'#ded7c3',.009);
    b.add('disc',x1,3.012,z1,.167,.036,.167,'light');
  }
}
// 校方 2022 年英文系會議照。木窗台靠天井，捲簾落下的高度不同；下方兩層木座連成一體。
function windowSeat(f,w){
  const frame='#814d32',mahogany='#9d603c',beam='#593829';
  f.box(0,.217,-5.074,w-.538,.434,1.313,frame,0);
  f.box(0,.441,-5.064,w-.494,.064,1.336,'#b47848',.007);
  f.box(0,.657,-5.334,w-.532,.381,.827,mahogany,0);
  f.box(0,.869,-5.293,w-.438,.063,.894,'#bd7c45',.006);
  for(let j=-4;j<=4;j++){
    f.plate(j*1.019,.224,-4.414,.018,.39,beam);
    f.plate(j*1.019,.652,-4.916,.017,.355,frame);
  }
  for(const y of [.162,.344])f.plate(0,y,-4.412,w-.561,.014,'#74442d');
  f.box(0,1.647,-5.667,w-.553,1.515,.137,'#abc1c4',0);
  f.plate(0,1.079,-5.594,w-.618,.395,'#839d99');
  f.plate(0,1.333,-5.592,w-.548,.045,'#dddcd3');
  f.box(0,2.868,-5.684,w-.593,1.077,.088,'#9bb6c3',0);
  for(let j=-4;j<=4;j++){
    f.box(j*1.037,2.873,-5.621,.045,1.072,.067,P.frame,0);
    f.box(j*1.037,1.566,-5.561,.066,1.384,.123,mahogany,0);
  }
  for(let j=-2;j<=2;j++){
    const u=j*2.017,h=[.628,.279,.495,.194,.753][j+2];
    f.box(u,2.186-h/2,-5.428,1.956,h,.021,'#f0debb',0);
    f.box(u,2.176-h,-5.424,1.965,.035,.034,'#ad9471',0);
    f.plate(u,2.252-h,-5.415,1.949,.014,'#d4c099');
  }
  // 連續木楣把捲簾、窗框與後方木座收在同一幅寬內。
  f.box(0,2.242,-5.066,w-.476,.224,1.449,beam,.008);
  f.plate(0,2.252,-4.338,w-.488,.112,frame);
}

function chair(b,x,z,face,out){
  const f=frontage(b,x,z,face),leg='#54575b',orange=out?'#c9642d':'#de772c';
  f.contact(0,0,.464,.401,.095,.178);
  f.box(0,.424,0,.487,.041,.437,leg,0);
  f.box(0,.462,0,.574,.064,.544,orange,.006);
  for(const side of [-1,1]){
    f.box(side*.209,.211,-.185,.036,.422,.036,leg,0);
    f.box(side*.209,.313,.204,.036,.626,.038,leg,0);
  }
  const [px,pz]=f.xy(0,.236);
  b.box(px,.739,pz,.574,.343,.056,orange,.007,face,.14);
  const [hx,hz]=f.xy(0,.284);
  b.quad(hx,.865,hz,.496,.016,'#efa05f',face,.14);
  const [tx,tz]=f.xy(0,.194);
  b.quad(tx,.658,tz,.472,.015,'#af4e27',face+BACK,-.14);
}

// 窗外可讀到的紅布隔板、鋁槽與插座，紙本工作資料只留在幾個座位上。
function workbench(b,f,x,z){
  const mid=-2.626,surface=.878,steel='#aea795';
  const panel=(u,v,y,w,d,c)=>b.floor(x+u,z+v,w,d,c,1,y);
  f.box(0,.816,mid,7.511,.124,1.632,'#cda579',.01);
  f.box(0,.757,mid,7.42,.082,1.451,'#986f57',0);
  for(const u of [-3.611,-2.091,-.697,.697,2.091,3.611]){
    for(const side of [-1,1])f.box(u,.371,mid+side*.671,.062,.742,.081,'#777a7a',0);
    if(Math.abs(u)<3)panel(u,mid,surface+.002,.011,1.627,'#a98563');
  }
  panel(0,mid,surface+.003,7.071,.339,'#817b6f');
  for(const s of [-1,1])panel(0,mid+s*.104,surface+.005,7.058,.113,'#c4baab');
  for(let i=-2;i<=2;i++){
    const u=i*1.394;
    f.box(u,1.048,mid,1.228,.246,.061,'#ad3d34',0);
    for(const s of [-1,1]){
      f.box(u+s*.624,1.041,mid,.032,.332,.088,steel,0);
      f.box(u,.918+(s+1)*.133,mid,1.235,.029,.089,'#c6beae',0);
      panel(u+.433*s,mid+s*.105,surface+.007,.235,.077,'#4b4744');
      for(const j of [-1,1])panel(u+.433*s+j*.051,mid+s*.105,surface+.009,.024,.044,'#b4a894');
    }
    const shift=[.174,-.037,0,-.037,.116][i+2];
    chair(b,x+u,z-1.498+shift,[.161,0,0,-.047,-.109][i+2],i===-2);
    chair(b,x+u,z-3.791-(i===1?.158:0),BACK+(i===1?.173:0),i===1);
  }
  for(const [u,side,c] of [[-2.326,1,'#d0833a'],[.296,1,'#458489'],[1.841,-1,'#466383']]){
    const v=mid+.514*side;
    f.box(u,.884,v,.362,.012,.231,'#f7ebcd',0);
    panel(u-.098,v,.892,.139,.19,c);
    for(const h of [-.054,0,.054])panel(u+.069,v+h,.892,.138,.011,'#b8a489');
  }
  f.box(.535,.886,mid+.505,.014,.016,.192,'#375579',0);
}

export function studio(b){
  const x=-2.133,w=10.621,z=8.042,steel='#b0b3af';
  const f=frontage(b,x,z,0),entry=.524,half=1.047,left=entry-half,right=entry+half;
  f.solid(0,0,w,.168,3.636);
  b.floor(x,z-2.893,w,5.794,veneer(),2.862);
  f.box(0,1.515,0,w,2.94,.043,'glass',0);
  // 每片門有完整一個人的寬度，把手與中縫相鄰，固定玻璃按剩餘寬度等分。
  for(let j=0;j<=5;j++)f.box(-w/2+(w/2+left)*j/5,1.505,0,.071,3.037,.093,steel,.006);
  for(let j=0;j<=4;j++)f.box(right+(w/2-right)*j/4,1.505,0,.071,3.037,.093,steel,.006);
  f.box(entry,2.712,0,.061,.616,.093,steel,.006);
  // 固定框止於左右門柱。門扇的下橫檔在門檻上方，只有一公分厚的壓條留在地面。
  f.box((left-w/2)/2,.043,0,w/2+left,.103,.137,steel,.008);
  f.box((right+w/2)/2,.043,0,w/2-right,.103,.137,steel,.008);
  f.box(entry,.005,0,2*half-.069,.012,.163,'#929691',0);
  f.plate(entry,1.186,.048,.007,2.339,P.frame);
  for(const s of [-1,1]){
    f.box(entry+s*.0165,1.186,0,.028,2.34,.093,steel,0);
    f.box(entry+s*.507,.0605,0,half-.039,.089,.098,steel,0);
    for(const y of [.209,2.162])f.box(entry+s*(half-.026),y,.049,.081,.116,.059,'#89918c',0);
    const u=entry+s*.126;
    for(const y of [.899,1.389])f.box(u,y,.063,.042,.039,.093,'#908369',0);
    f.box(u,1.144,.109,.037,.581,.041,'#796648',.004);
  }
  for(const y of [2.407,3.022])f.box(0,y,0,w,.103,.137,steel,.008);
  f.box(0,3.301,.012,w,.438,.276,'#aeaaa2',.011);
  f.box(-2.327,2.026,.043,2.785,.537,.028,'glass',0);
  f.text('creative',-2.327,2.026,.061,3.505,.495,'#eb842e');
  f.sign('創意屋',entry,2.704,.078,1.393,.376,P.green);

  f.box(0,1.875,-5.828,w,3.752,.212,'#c0c6c5',0);
  f.box(-w/2,1.85,-2.887,.156,3.71,5.861,'#bac1be',0);
  f.box(w/2,1.85,-2.887,.156,3.71,5.861,'#b8bcb6',0);
  f.box(0,3.512,-2.93,w,.201,5.986,'#b4b1a4',0);
  windowSeat(f,w);
  for(const u of [-3.796,-1.933,.391,2.824]){
    f.box(u,2.99,-2.815,.121,.139,5.539,steel,0);
    for(const v of [-1.104,-4.153])f.box(u,3.281,v,.032,.484,.034,P.frame,0);
  }
  for(const v of [-1.872,-3.821]){
    f.box(0,2.889,v,8.768,.092,.137,'#8f928d',0);
    f.box(0,2.835,v,8.722,.052,.116,'light',0);
  }
  f.box(2.824,2.904,-3.105,.096,.222,.117,P.frame,0);
  f.box(2.824,2.712,-3.105,.417,.242,.311,'#484853',.006);
  f.plate(2.824,2.711,-2.946,.369,.182,'#34333d');
  workbench(b,f,x,z);
  b.stations.push({name:'創意屋',x:x+entry,z:9.449,ry:0});
  hanging(b,9.324,15.622,BACK);
}
