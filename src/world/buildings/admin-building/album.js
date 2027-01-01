/**
 * 集章的小圖案取自走過的地點。集章冊、明信片與牆上小海報共用畫法。
 * 線條座標共用 100 × 100 方格，讓印章、遊戲圖卡與完走明信片共用圖案。
 */
const ink=['','#2b658a','#b8462c','#6951a5','#177563','#255a9d','#9c3b58','#ac511b','#315493'];
const motif=[
  '',
  'M23 39H77L70 31H30ZM24 68H76M28 40V66M35 40V66M47 40V66M54 40V66M66 40V66M73 40V66M22 74H78',
  'M30 26L43 22L48 32L38 39L47 45L57 37L48 32M57 37L67 45L59 55L47 45M67 45L73 55L67 65L59 55L54 66L45 57L37 66L29 55L25 59L32 73L45 77L54 74L67 65M26 40H31V45H26ZM31 52H36',
  'M24 30V72M76 30V72M24 47H76V40H24ZM24 67H76V60H24ZM29 40V34H43V40M57 60V54H71V60M49 40V60M56 40V60M49 53H56',
  'M50 74V52Q28 56 25 27Q51 30 50 52Q55 26 76 30Q75 53 50 52M36 39L50 52L64 39M23 60Q38 58 49 66Q62 57 77 60V69Q62 67 50 74Q38 68 23 69Z',
  'M23 34H77V69H23ZM24 35L46 53Q50 56 54 53L76 35M24 68L42 51M76 68L58 51M31 27H69M39 20H60',
  'M29 29H71V72H26Q21 72 21 65V39H29M29 30V65Q29 72 26 72M36 38H63M36 45H63M36 53H47V64H36ZM53 53H64M53 62H64M71 33H78V64Q78 72 71 72',
  'M65 23Q70 20 74 24Q78 28 74 33L48 57L40 49ZM40 49Q30 48 29 61Q28 68 21 71Q45 77 48 57ZM54 61H73M54 70H64M40 26V41M32 34H47',
  'M22 33Q22 26 30 26H59Q66 26 66 33V49Q66 56 59 56H44L30 65V56Q22 56 22 48ZM34 48L41 34H44L51 48M37 44H49M72 43Q79 44 79 51V61Q79 69 72 69V76L61 69H51Q45 69 45 63',
  // 加繪圖樣供翻牌與七樓創作。
  'M26 57A15 15 0 1 1 47 36L64 19L77 32L71 38L66 33L60 39L64 43L59 48L54 43L50 47A15 15 0 0 1 26 57ZM34 48A4 4 0 1 0 34 56A4 4 0 1 0 34 48Z',
  'M21 48L50 24L79 48M29 42V72H71V42M43 72V54H57V72M67 37V26H60V31',
  'M19 51Q37 26 65 46L79 35L76 50L79 65L65 54Q37 74 19 51ZM45 39L51 30L59 43M46 62L52 69L58 58M37 40Q44 49 37 61M30 49H31',
];

export function sheet(width,height=width){
  const el=document.createElement('canvas');
  el.width=width;el.height=height;
  return el;
}
function stroke(g,d,color,width){
  g.lineJoin='round';g.lineCap='round';g.lineWidth=width;g.strokeStyle=color;
  g.stroke(new Path2D(d));
}
function title(g,text,x,y,size,tint,align='center'){
  g.font=`900 ${size}px "Noto Sans TC","PingFang TC",sans-serif`;
  g.fillStyle=tint;g.textAlign=align;g.textBaseline='middle';g.fillText(text,x,y);
}

export function emblem(g,n,x,y,size,tint=ink[n],ring=true){
  g.save();g.translate(x,y);g.scale(size/100,size/100);
  g.rotate(((n*19%13)-5)*.012);g.translate(-50,-50);
  if(ring){
    for(const r of [47,42]){
      g.beginPath();g.arc(50,50,r,0,Math.PI*2);
      g.strokeStyle=tint;g.lineWidth=r===47?3.6:1.3;g.stroke();
    }
    for(const a of [0,Math.PI]){
      g.save();g.translate(50,50);g.rotate(a);g.fillStyle=tint;
      g.fill(new Path2D('M34 0l3 -4 3 4 -3 4Z'));g.restore();
    }
    stroke(g,'M32 81Q50 90 68 81',tint,2.4);
  }
  stroke(g,motif[n],tint,3.8);
  g.restore();
}
export function seal(n,done=true){
  const img=sheet(192);
  const g=img.getContext('2d');
  if(done)emblem(g,n,96,96,187);
  else{
    g.beginPath();g.arc(96,96,80,0,Math.PI*2);g.strokeStyle='#8e948d';g.lineWidth=4;
    g.setLineDash([9,9]);g.stroke();title(g,n+'F',96,99,58,'#687582');
  }
  img.setAttribute('aria-hidden','true');
  return img;
}

// 明信片左邊是面向《傳承》的挑高大廳。右邊收下八層印記和玩家在創意屋的畫。
export function postcard(mural,sketch){
  const img=sheet(1500,932),g=img.getContext('2d');
  const dark='#263354',paper='#fff8de',brass='#cb9c56';
  const rect=(x,y,w,h,tint)=>{g.fillStyle=tint;g.fillRect(x,y,w,h);};
  const art=(path,color,outline=dark,width=4)=>{
    g.fillStyle=color;g.fill(new Path2D(path));if(outline)stroke(g,path,outline,width);
  };
  rect(0,0,1500,932,paper);
  // 藍紅郵邊。
  for(let x=-5,i=0;x<1530;x+=66,i++){
    const c=i%2?'#335d90':'#c7523c';
    for(const y of [0,916])art(`M${x} ${y}h32l-11 16h-32Z`,c,null);
  }
  g.save();g.beginPath();g.rect(38,40,723,852);g.clip();
  rect(38,40,723,852,'#98d5e9');
  art('M30 412L104 304L153 344L244 257L465 405L657 318L764 397V807H30Z','#6cb7ac',null);
  for(let i=0;i<19;i++){
    const x=54+i*40,y=425+44*Math.sin(i*7.91);
    g.beginPath();g.arc(x,y,48+i%3*12,0,7);g.fillStyle=['#559663','#348467','#91c949'][i%3];g.fill();
  }
  rect(34,506,726,112,'#328477');
  // 寬窗與花崗石柱。
  for(const x of [48,129,205,571,644,735]){
    rect(x,107,15,508,dark);rect(x+3,107,9,506,brass);
  }
  for(const y of [127,261,554]){
    rect(34,y,730,16,dark);rect(34,y+4,730,9,brass);
  }
  art('M42 272L110 144H152L72 283Z M658 545L733 448V514L697 545Z','#fffcdd85',null);
  rect(186,40,439,584,dark);rect(192,40,427,581,'#f0dbb4');
  rect(206,70,400,523,'#805340');g.drawImage(mural,214,78,384,507);
  art('M38 40H761V92L629 125V68H181V125L38 93Z','#f8ebc9');
  for(const x of [40,720]){
    art(`M${x} 100h38v514h-38Z`,'#f1e3c8');rect(x+23,103,11,507,'#ac9f8a');
    for(const y of [183,297,431,537])rect(x+2,y,34,3,'#827767');
  }
  for(let i=0;i<9;i++){
    const x=565+i*26,y=600-i*39;
    art(`M${x} ${y}h65v22h-65Z`,'#fff3da');
    if(i%2===0)stroke(g,`M${x+10} ${y}v-86`,dark,6);
  }
  stroke(g,'M555 542L764 229',dark,16);stroke(g,'M555 538L764 225','#9d5b43',9);
  art('M30 617H765V903H30Z','#f9eccc');
  for(let i=-5;i<=5;i++)stroke(g,`M${401+i*86} 618L${401+i*179} 900`,'#79797a',3);
  for(const [y,gap] of [[659,102],[727,126],[828,155]]){
    stroke(g,`M35 ${y}H765`,'#79797a',3);
    for(let i=-4;i<=4;i++)art(`M${401+i*gap} ${y-7}l12 7 -12 7 -12 -7Z`,dark,null);
  }
  art('M265 635H530L579 700H219Z','#a84d3d',null);
  stroke(g,'M312 647H366L362 667H325L322 686H273L293 659H303M489 647H438L444 667H480L490 686H535L515 659H502',paper,9);
  art('M109 751H690L669 849H129Z',dark,null);
  title(g,'行 政 大 樓',400,801,54,paper);
  g.restore();g.strokeStyle=dark;g.lineWidth=6;g.strokeRect(38,40,723,852);
  title(g,'在政大，從二樓開始。',811,108,52,dark,'left');
  title(g,'《蓋亞造界》　行政大樓走訪紀念',814,178,31,'#236a60','left');
  stroke(g,'M812 218H1450',dark,3);
  for(let i=0;i<8;i++)emblem(g,i+1,883+(i%4)*162,326+Math.floor(i/4)*177,148);
  g.strokeStyle=brass;g.setLineDash([15,9]);g.strokeRect(810,633,644,204);g.setLineDash([]);
  if(sketch)g.drawImage(sketch,819,641,626,188);
  title(g,'七樓創意屋　我的畫',1454,874,23,'#79533f','right');
  img.setAttribute('aria-label','行政大樓紀念明信片。左邊是大廳陶壁，右邊有八枚章和你的畫。');
  return img;
}

// 每格是遊戲裡可看見或可動手做的一件事。照相機貼近時，也能認出魚紋、玻璃拱廊與筆觸。
export const prints=['廣場','傳承','錦鯉池','天井','分信','校史剪報','創意屋','傳話','住宿組','許願料理','茶籤','騎樓'];
const cols=6;
export function printUV(i,news=false){
  const l=i%cols/cols,t=1-Math.floor(i/cols)*.5;
  return [l+.0015,t-(news?.41:.498),l+1/cols-.0015,t-(news?.081:.002)];
}
export function scenes(g){
  g.save();g.scale(4/cols,1);
  for(let i=0;i<prints.length;i++){
    g.save();g.translate((i%cols)*156,Math.floor(i/cols)*166);
    paint(g,i);g.restore();
  }
  g.restore();
}
// 放大閱讀時用相同筆畫重繪當前那一張。關掉後不留下材質或每幀工作。
export function printOn(canvas,i){
  const g=canvas.getContext('2d');
  g.save();g.scale(canvas.width/156,canvas.height/166);
  paint(g,i);g.restore();
}
function paint(g,which){
  const ink='#24374d',rice='#fff3cf',rust='#bf462e',gold='#e9a53b',pine='#10574d',aqua='#55a99e';
  const fill=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d));};
  const oval=(x,y,a,b,c,t=0)=>{
    g.beginPath();g.ellipse(x,y,a,b,t,0,Math.PI*2);g.fillStyle=c;g.fill();
  };
  const paper=c=>{
    g.save();g.fillStyle=rice;g.fillRect(0,0,156,166);
    g.beginPath();g.rect(6,6,144,154);g.clip();
    g.fillStyle=c;g.fillRect(6,6,144,154);
  };
  // 木柵的層山，正門階梯順著坡勢展開。
  if(which===0){
    paper('#87c9ca');
    oval(107,41,23,23,'#ffe885');
    fill('M0 77L34 43L58 60L87 48L122 76L156 57V166H0Z',aqua);
    fill('M0 47L31 76L55 70L112 112L156 77V166H0Z',pine);
    fill('M13 93L26 79H129L143 93V99H13Z',ink);
    for(const x of [23,43,63,87,107,127]){
      g.fillStyle=rice;g.fillRect(x,99,7,31);
      g.fillStyle=gold;g.fillRect(x+5,99,3,31);
    }
    for(let i=0;i<5;i++){g.fillStyle=i%2?rice:'#c87c43';g.fillRect(18-i*5,130+i*7,120+i*10,7);}
    stroke(g,'M22 27Q28 26 33 32Q36 23 43 23M49 36L55 40L61 34',ink,3);
    g.restore();
  }
  // 陶壁的碎片和轉折。
  if(which===1){
    paper('#ecc48a');
    fill('M7 7H146V137L117 148L40 56L29 75L7 64Z','#315b8b');
    fill('M-3 21L20 9L47 40L72 19L106 51L77 79L41 46L23 62Z',rice);
    fill('M65 19L87 5L121 17L106 51Z','#97bcc7');
    fill('M112 41L150 18V59L127 77Z',gold);
    fill('M95 73L129 59L154 107L141 149L118 155L76 82Z',ink);
    fill('M57 62L88 42L106 57L76 82L94 102L58 132L21 99Z',rust);
    fill('M58 62L76 82L50 95L26 89ZM59 131L76 82L97 100ZM83 139L119 114L140 148Z',rice);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      g.fillStyle=[ink,gold,'#cc653d',rice,'#4d86ad'][(i*3+j*2)%5];
      g.fillRect(14+i*11,117+j*10-i*3,8,7);
    }
    g.restore();
  }
  // 中庭錦鯉，波紋沿著游向繞過魚身。
  if(which===2){
    paper('#136662');
    for(const [x,y] of [[112,109],[32,39]])for(const r of [25,37,49]){
      g.beginPath();g.ellipse(x,y,r*1.27,r*.78,-.35,0,Math.PI*2);
      g.lineWidth=2.8;g.strokeStyle='#66b7a5';g.stroke();
    }
    for(const [x,y,a,s] of [[63,78,-.62,1],[91,109,2.52,.72]]){
      g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
      fill('M-22 -8Q-31 -35 2 -16L25 -8L10 2Q3 33 -18 19Z',gold);
      fill('M-56 0Q-55 -23 -24 -21Q0 -19 21 -5Q40 7 56 -13Q58 2 50 5L57 19Q40 11 23 7Q-52 30 -56 0Z',rice);
      fill('M-51 -8Q-25 -34 -17 -3Q-20 14 -43 10ZM-4 -14Q13 -6 19 1Q10 17 -1 5Z',rust);
      oval(-44,-4,3,3,ink);oval(-24,11,5,3,ink);oval(6,-5,6,3,ink,.48);
      g.restore();
    }
    for(const [x,y] of [[94,25],[22,117],[121,146],[132,44]])oval(x,y,4,4,rice);
    g.restore();
  }
  // 天井，從欄杆望見綠意。
  if(which===3){
    paper('#d99755');
    for(const x of [38,119]){
      g.save();g.translate(x,0);
      fill('M-36 142V62C-36 1 36 1 36 62V142Z',rice);
      fill('M-30 142V61C-30 10 30 10 30 61V142Z','#68b6c5');
      stroke(g,'M-32 62H32M0 22V142M-31 48L0 62L31 48',rice,4);
      g.restore();
    }
    for(const [x,y,a] of [[30,152,-.43],[60,170,.42],[123,152,.4],[95,172,-.3]]){
      g.save();g.translate(x,y);g.rotate(a);
      fill('M0 5Q-44 -37 -1 -89Q25 -60 0 5',pine);
      fill('M0 5Q24 -68 -1 -89Q42 -45 0 5',aqua);
      g.restore();
    }
    stroke(g,'M0 126H156M0 142H156',ink,4);
    for(let x=10;x<150;x+=14)stroke(g,'M'+x+' 126v34',ink,3);
    g.restore();
  }
  // 五樓分信，信封上的圖章和集章冊相通。
  if(which===4){
    paper('#245c87');
    for(let i=0;i<7;i++){
      g.save();g.translate(i*23,-9);
      fill('M0 0H12L0 27H-12ZM0 153H12L0 180H-12Z',i%2?rice:rust);
      g.restore();
    }
    g.translate(78,81);g.rotate(-.19);
    fill('M-57 -12L-4 -57L57 -12V47H-57Z',gold);
    fill('M-42 -36H43V32H-42Z',rice);
    emblem(g,5,16,-12,42,rust);
    fill('M-57 -12L1 19L57 -12V47H-57Z','#f4ca83');
    fill('M-57 47L1 5L57 47Z',rice);
    stroke(g,'M-54 46L1 5L55 46',rust,2.7);
    oval(1,10,11,11,rust);g.restore();
  }
  // 校史剪報。主圖是窗外的層山和落日。
  if(which===5){
    paper('#a03b42');
    g.translate(77,80);g.rotate(.135);
    fill('M-48 -60H49V60H-48Q-61 58 -61 45V-38H-48Z','#dab584');
    fill('M-48 -60H49V58H-48Z',rice);
    stroke(g,'M-38 -28H38M-38 -39H38M-36 40H21',ink,3);
    for(const x of [-27,-9,9,27]){g.fillStyle=ink;g.fillRect(x-6,-52,12,11);}
    fill('M-38 -18H37V30H-38Z','#7cbabb');
    fill('M-38 20L-13 -5L0 5L12 -1L37 12V30H-38Z',pine);
    oval(19,-7,7,7,gold);emblem(g,6,43,41,47,rust);g.restore();
  }
  // 創意屋，弧形留白取自調色盤。
  if(which===6){
    paper('#f2bc54');
    fill('M38 30C100 -6 180 68 119 134C98 152 56 154 68 115Q75 90 38 91C5 96 7 49 38 30Z',rice);
    oval(93,106,11,17,'#f2bc54',.43);
    for(const [x,y,c] of [[38,61,rust],[62,40,ink],[94,46,aqua],[115,71,'#c95840']])oval(x,y,11,12,c);
    fill('M12 148Q35 129 26 122Q19 102 50 97L66 112Q61 144 12 148Z',ink);
    fill('M54 99L65 106L141 23Q146 11 133 14Z',rust);
    fill('M43 103L61 118L79 94L65 81Z',aqua);
    g.restore();
  }
  // 語言接力，對話泡泡的遠近用深藍和金色區分。
  if(which===7){
    paper('#237876');
    fill('M43 113V78Q43 65 58 65H124Q139 65 139 80V115Q139 129 124 129H119L123 147L98 129H57Q43 129 43 113Z',ink);
    fill('M16 44Q16 27 32 27H88Q104 27 104 44V79Q104 93 91 93H58L27 111L33 93Q16 93 16 77Z',rice);
    fill('M37 79L53 42H67L84 79H72L69 70H51L48 79ZM55 61H66L60 48Z',rust);
    for(const x of [82,98,114])oval(x,111,5,5,gold);
    stroke(g,'M119 27V48M110 38H129',gold,5);g.restore();
  }
  // 上下舖的梯子和窗外的月亮。兩支黃銅鑰匙對應住宿組的翻牌。
  if(which===8){
    paper('#353964');
    oval(107,49,28,28,'#787ab1');oval(113,45,20,20,rice);oval(105,39,19,18,'#787ab1');
    stroke(g,'M24 33V133M96 60V129M24 75H97M24 122H97',aqua,7);
    for(const h of [58,105]){
      fill('M28 '+h+'h65v13H28Z',rice);
      oval(42,h-3,11,6,'#fffceb');
      fill('M54 '+(h-3)+'h37v16H54Z','#d15340');
    }
    stroke(g,'M61 69V137M78 69V137M61 85H78M61 97H78M61 109H78',rice,4);
    for(const [x,y,a,c] of [[102,87,.35,'#d9802a'],[124,93,-.18,'#fec544']]){
      g.save();g.translate(x,y);g.rotate(a);g.scale(.86,.88);
      fill('M-5 10H5V47H16V57H-5ZM0 31H14V39H0Z',c);
      oval(0,0,15,15,c);oval(0,0,7,7,ink);g.restore();
    }
    stroke(g,'M102 86C95 55 135 61 125 92',rice,3.5);
    g.restore();
  }
  // 交誼廳的許願餐盤，後面站著一罐販賣機的茶籤。
  if(which===9){
    paper('#df6739');
    oval(41,43,29,29,gold);
    fill('M6 110L150 78V160H6Z','#92303a');
    fill('M91 29Q113 19 135 29V90H91Z',pine);
    oval(113,29,22,6,rice);oval(118,29,8,3,ink);
    fill('M113 63Q89 58 99 40Q117 44 113 63Q115 45 129 48Q128 66 113 63',gold);
    oval(75,109,61,43,ink);oval(75,104,61,43,rice);oval(75,105,51,35,'#d1b280');
    oval(56,103,29,27,'#fff6d7');
    for(let k=0;k<13;k++)oval(54+Math.sin(4*k)*(11+k),103+Math.cos(4*k)*(11+k),4,2,k%4?gold:ink,k);
    oval(93,109,19,27,rust,.33);
    stroke(g,'M93 91L102 102L87 103M87 111L98 119L83 122',gold,4);
    for(let i=0;i<3;i++)oval(84+i*13,81-i*2,10,14,i%2?pine:'#85a945',.6*i);
    stroke(g,'M13 25L42 57M26 21L48 52',ink,4);g.restore();
  }
  // 茶籤，紅色機身上的山脊與落下的綠罐。
  if(which===10){
    paper('#b43035');
    oval(97,58,37,37,gold);
    fill('M6 78L48 46L126 110L150 96V160H6Z','#752738');
    fill('M6 130L72 106L150 63V160H6Z',ink);
    g.translate(78,86);g.rotate(.27);
    fill('M-27 -44L-21 -53H21L27 -44V43L21 51H-21L-27 43Z',pine);
    fill('M-27 -43H-18V42H-27Z','#25826b');
    fill('M-24 -54H24V-48H-24ZM-24 46H24V52H-24Z',rice);
    oval(0,-5,21,21,gold);
    fill('M0 7Q-19 4 -14 -18Q4 -11 0 7Q-1 -11 16 -11Q17 6 0 7',pine);
    stroke(g,'M-16 26H15M-9 34H10',rice,3);g.restore();
  }
  // 從騎樓望出去，黃扶手和綠色通路一直延伸到出口。
  if(which===11){
    paper('#9bd6d8');
    oval(114,72,21,21,rice);
    fill('M5 96L28 52L55 85L88 62L150 101V131H5Z',aqua);
    fill('M6 88L42 68L81 99L118 86L150 99V159H6Z',pine);
    fill('M6 105H150V160H6Z','#aa9685');
    fill('M75 105H103L127 160H38Z','#5c9769');
    fill('M6 6H150V33L93 54H6Z',ink);
    fill('M20 32H47V126H20ZM54 47H67V109H54ZM116 43H128V110H116ZM132 35H150V128H132Z',rice);
    stroke(g,'M6 96L66 87M11 96V144M47 91V117M65 88V106M113 89L150 107M116 91V109M140 102V136',gold,6);
    stroke(g,'M88 118V137M76 127L88 115L103 127',rice,5);g.restore();
  }
}
