/**
 * 三至八樓各自的門面與洽公區。方向是從廣場進樓後望向天井，
 * 左右兩側記 z，前後兩排記 x。門位能查到、用途未能核實的只留木門。
 */
import { P,SIDE,registerDirectory } from './fabric.js';
import { H,uses } from './plan.js';
import { counter,bayWidth,corridorEdge } from './counters.js';
import { BACK,bench,door,extinguisher,frontage,notice,planter,flier } from './fittings.js';

const colors=['','','','#316766','#305178','#286350','#794836','#285067','#2b605c'];
const wood=['','','','#a77250','#b7865e','#a67a59','#8c5639','#935e40','#b07649'];
const doors={
  3:{
    left:[[5.71,'學生安全輔導組'],[.71,'副學務長室'],[-12.73,'課外活動組'],[-18.81]],
    right:[[7.76,'第十會議室','160303'],[-1.81],[-6.54],[-18.118]],
    back:[[-6.68,'生活事務暨僑生輔導組'],[-.626],[5.236,'職涯發展中心']],
    front:[[-6.61,'學務長會議室'],[-.31,'學務長室'],[8.09]],
    desks:[[-1,-6.538,'學生事務處','學生事務'],[1,-12.741,'住宿輔導組','住宿輔導']],
    near:'←  學生安全輔導組　　住宿輔導組  →',far:'生僑組　　職涯發展中心',
  },
  4:{
    left:[[-4.61,'第二會議室','160406'],[-9.36,'教務處儲藏室','160412'],[-15.405,'第一會議室','160405'],[-20.01]],
    right:[[9.44],[-4.26,'註冊組資料室二'],[-9.05,'會議室'],[-15.914,'通識教育中心'],[-20.36]],
    back:[[-6.61,'綜合業務組'],[.5,'綜合業務組資料室一','160410'],[5.716,'綜合業務組資料室二','160411'],[10.32,'註冊組資料室三']],
    front:[[-7.29,'教務長室'],[-2.949,'教務處秘書辦公室'],[5.063,'教務長室'],[10.611]],
    desks:[[-1,3.873,'課務組','課務組'],[1,3.406,'註冊組','註冊組','402']],
    near:'←  課務組　　註冊組  →',far:'綜合業務組',
  },
  5:{
    left:[[5.047,'總機室','160513'],[-16.63,'會議室','160511']],
    right:[[7.12,'副總務長室（一）','160504'],[.646,'環境保護與職業安全衛生組','160505'],[-5.694,'副總務長室（二）','160523'],[-11.615,'校園規劃與發展組','160506'],[-18.97,'檔案室','160507']],
    back:[[-7.472,'財產組','160510'],[-.304,'檔案室','160509'],[6.411,'文書組','160508']],
    front:[[-10.821,'事務組','160514'],[-3.086,'總務長室','160501'],[3.478,'會議室','160515'],[10.07,'營繕組','160503']],
    desks:[[-1,-5.391,'出納組','出納組','160512']],
    near:'←  出納組　　營繕組  →',far:'財產組　　文書組',
  },
  6:{
    left:[[6.21,'簡報室','160614'],[.206,'會議室'],[-6.028,'人事室第三組'],[-14.38,'人事室第四組','160608'],[-19.44]],
    right:[[6.286,'秘書處'],[.63],[-6.662,'統計組'],[-14.235,'主計室'],[-19.963]],
    back:[[-10.1,'人事主任室'],[-4.21,'人事室第二組','160611'],[3.17,'會計組'],[8.784,'審核組']],
    // 校安圖的右前接待區在兩座電梯對面。以這一側的雙扇門供訪客辨認。
    front:[[-6.323,'副校長室'],[.162],[9.645,'校長室']],
    desks:[],
    near:'←  人事室　　秘書處  →',far:'人事室第二組　　主計室',
  },
  7:{
    left:[[5.644,'研究發展處'],[-4.628,'第三會議室','160711'],[-14.476,'第二會議室','160710'],[-20.398]],
    right:[[5.706,'第五會議室','160703'],[-2.289,'國際合作事務處','160704'],[-8.875],[-14.951],[-19.65]],
    back:[[-10.923,'第一會議室','160709'],[10.828,'第一會議室','160709']],
    front:[[-5.483,'研究發展處'],[-.218],[3.593]],
    desks:[],
    near:'←  第二、第三會議室　　第五會議室  →',far:'第一會議室',
  },
  8:{
    left:[[7.941],[.073],[-7.351],[-13.89,'英語教學資源中心','160812'],[-20.755]],
    right:[[7.644,'合作交流組'],[2.286],[-4.848,'教學發展中心'],[-10.76],[-16.84],[-20.894]],
    back:[[-10.218],[-6.86],[-3.056],[.717],[4.205],[7.764],[10.784]],
    front:[[-6.784,'副校長室'],[-2.683],[3.633,'國際教育組'],[8.766,'海外辦公室']],
    desks:[[1,12.359,'國際合作事務處','國際合作']],
    near:'←  英語教學資源中心　　國合處  →',far:'後側電梯',
  },
};
// 低處透過欄杆看到的門面，與走上樓後的實際門洞使用相同位置。
// 從中庭只能看見走廊對面。門扇、玻璃、把手和牌面以單面色塊合批。
// 色票與門牌讀同一樓層，實際走入走廊時由原本的整面牆遮住遠景。
export const farInks=['#736050','#55473d','#524744','#adc7ca','#e2be7c',P.frame,...wood.slice(3,8),...colors.slice(3,8)];
export function farDoors(b,n,y,z,front,paint){
  const side=front?-1:1,angle=front?BACK:0;
  const face=(x,h,d,w,t,c)=>paint(x,y+h,z+side*d,w,t,c,angle);
  face(0,.082,0,27.778,.164,'#736050');
  for(const [x,label=''] of front?frontDoors(n):rearDoors(n)){
    const meeting=label.includes('會議室'),w=meeting?2.21:label?1.824:1.099;
    face(x,1.15,.006,w+.175,2.3,'#55473d');
    const leaf=label?w/2:w;
    for(const s of label?[-1,1]:[-1]){
      const u=label?s*leaf*.5:0;
      face(x+side*u,1.114,.012,leaf-.027,2.208,wood[n]);
      if(!meeting&&n!==6){
        const sx=x+side*(u+s*leaf*.23);
        face(sx,1.53,.018,.221,1.057,'#524744');
        face(sx,1.53,.024,.15,.982,'#adc7ca');
      }
      if(meeting||s<0)face(x+side*(u-s*leaf*.35),1.047,.022,.069,meeting?.485:.164,'#e2be7c');
    }
    if(!label)continue;
    const span=Math.min(3.02,Math.max(1.45,[...label].length*.228+.2));
    face(x,2.533,.009,span,.36,colors[n]);
    b.text(label,x,y+2.533,z+side*.021,span-.09,.305,angle);
  }
}

export const frontDoors=n=>doors[n].front;
export const rearDoors=n=>doors[n].back;
export const serviceCounters=n=>doors[n].desks;
export const frontZ=n=>n>=7?15.64:11.94;
export const rearZ=n=>n===8?-28.17:-22.85;
export { corridorEdge };

function wedge(b,x,z,ry,floor){
  const f=frontage(b,x,z,ry),color=colors[floor];
  // 證件與繳費用的自助機，螢幕、按鍵盤、退幣孔朝向走廊。
  f.box(0,.926,.339,.831,1.832,.662,'#dedac7',.017);
  f.box(0,.2555,.342,.859,.511,.697,color,.017);
  f.box(0,1.334,.672,.641,.541,.06,P.frame,.012);
  f.plate(0,1.342,.707,.551,.461,'#daecdf');
  f.plate(0,1.492,.711,.55,.147,'#28627b');
  f.text('繳費服務',0,1.494,.714,.411,.091,'#fff9e9');
  // 由左到右是紙本、讀卡、列印。只畫服務類型，無真實付款或個資。
  for(let i=0;i<3;i++)f.plate((i-1)*.166,1.272,.711,.148,.181,'#fffef2');
  f.plate(-.166,1.287,.715,.07,.096,'#3a8389');
  f.plate(-.166,1.294,.718,.051,.049,'#fff9dc');
  f.plate(0,1.294,.715,.105,.064,'#cb853c');
  f.plate(0,1.304,.718,.105,.014,'#6c3e38');
  f.plate(-.026,1.283,.718,.029,.016,'#fff285');
  f.plate(.166,1.29,.715,.107,.062,P.blue);
  for(const h of [1.324,1.256])f.plate(.166,h,.718,.068,.037,'#72b7bb');
  for(let i=0;i<3;i++)f.plate((i-1)*.166,1.21,.715,.07,.009,'#a4c3bf');
  f.box(0,.9745,.728,.814,.04,.232,'#b1b1a8',.002);
  const [sx,sz]=f.xy(-.207,.764);
  b.quad(sx,.996,sz,.28,.152,P.frame,ry,-SIDE);
  for(let j=-1;j<=1;j++)for(let k=0;k<4;k++)
    f.box(-.286+k*.052,1.001,.765+j*.041,.04,.013,.03,k===3?['#dda845','#bb4332','#408765'][j+1]:'#f3ecd9',0);
  f.box(.184,1.016,.742,.231,.043,.107,'#606374',0);
  f.plate(.184,1.015,.798,.184,.014,'#171c35');
  f.box(.172,.711,.691,.329,.12,.065,P.frame,0);
  f.plate(.172,.732,.725,.259,.032,'#292a3a');
  f.box(.172,.677,.739,.301,.012,.079,P.metal,0);
  f.plate(-.213,.684,.674,.148,.143,'#555666');
  f.plate(-.213,.711,.677,.112,.03,'#22233a');
  f.plate(-.213,.65,.677,.112,.035,'#a5aca9');
  f.plate(0,.109,.694,.801,.022,P.ink);
  // 背板下緣扣在機頂，正面連同下框都要越過機身描邊。
  f.sign('自動繳費機',0,1.977,.668,1.194,.302,color);
  f.contact(0,.342,.863,.693,.119,.237);
  f.solid(0,.439,.871,.898,2.128);
  const [px,pz]=f.xy(0,1.553);
  b.stations.push({name:'自動繳費機',x:px,z:pz,ry});
}

function timber(b,n,x,z,ry,entry){
  const [,label='',number='']=entry,conference=label.includes('會議室');
  const width=conference?2.21:label?1.824:1.099;
  const opt={wood:wood[n],color:colors[n],slit:!conference&&n!==6,width,double:!!label,
    latch:!conference&&number!=='160812'};
  if(number==='160812'){
    opt.longGlass=true;opt.wood='#b9885c';opt.bilingual='EMI Resource Center';
  }
  door(b,x,z,ry,label,number,opt);
  const f=frontage(b,x,z,ry);
  if(conference){
    f.box(0,2.261,.101,2.353,.082,.187,'#b59457');
    for(const u of [-.115,.115])f.box(u,1.111,.19,.036,.52,.107,'#ddb971');
  }
  if(n===6&&label){
    f.box(0,2.873,.107,width+.38,.053,.1,'#c4a359');
    for(const j of [-1,1])f.box((width/2+.196)*j,1.422,.081,.102,2.846,.103,'#916547');
  }
  if(number==='160704'){
    f.box(-1.937,1.657,.071,1.573,.759,.165,'#d7d2c6',0);
    f.box(-1.937,1.657,.1455,1.591,.777,.008,P.ink,0);
    f.plate(-1.937,1.652,.162,1.484,.708,'#f6efe2');
    f.text('發展策劃組',-1.937,1.799,.172,1.268,.21,P.green);
    f.text('大陸事務組',-1.937,1.515,.172,1.268,.21,P.green);
  }
  if(number==='160812'){
    // 面向門，校方來訪照的綠色側牌與藍色雙柱告示架都在右手邊。
    // 同一只藍架改掛遊戲的傳話插畫，不把當天人名或迎賓海報畫進常設場景。
    const board=1.853;
    for(const side of [-1,1]){
      const x=board+side*.426;
      f.contact(x,.409,.078,.45,.071,.311);
      f.box(x,.041,.409,.084,.082,.447,P.frame);
      f.box(x,.986,.411,.055,1.918,.076,'#3b3a42');
      f.box(side*.117,1.134,.2,.181,.047,.128,P.metal);
      f.plate(side*.116,1.288,.158,.101,.125,'#fffdf0');
      f.text('推',side*.116,1.288,.164,.096,.101,'#b84833');
    }
    f.box(board,1.301,.407,.802,1.253,.086,'#315481');
    flier(f,board,1.307,.454,.569,7);
    f.solid(board,.407,.913,.466,1.961);
    for(const u of [.159,1.347,2.502])f.box(u,2.976,.307,.15,.172,.169,'light');
    f.box(1.332,3.092,.307,3.281,.109,.069,P.metal);
  }
}

function longWall(b,side,lo,hi){
  if(hi-lo<.041)return;
  const mid=(hi+lo)/2,z=hi-lo,x=side*(corridorEdge+.105);
  b.wall(x,mid,.212,z,H,P.wall,.013);
  b.box(x-side*.121,.101,mid,.073,.199,z,'#655a4f');
  b.box(x-side*.097,3.052,mid,.189,.17,z,'#a99c8a');
}
// 以實際辦公室門牌、櫃台和樓層名稱做字形索引，不另存第二份門牌表。
// 額外涵蓋櫃台告示、英文字樣、繳費機、樓梯和騎樓指示。備用字僅供預排。
function directoryText(){
  const names=Object.values(doors).flatMap(layout=>Object.values(layout).flat(2))
    .filter(label=>typeof label==='string');
  return names.join('')+uses.join('')+
    '傳話社團文化盃宿舍租屋課程資訊借用各系所櫃檯學生證補發證明文件'+
    '自動繳費交換第一銀行現金收費creative策劃大陸後梯在兩側Resource推學位走廊經往騎樓停車';
}
let indexed=false;
export function offices(b,n){
  if(!indexed){registerDirectory(directoryText);indexed=true;}
  const layout=doors[n],front=frontZ(n),rear=rearZ(n);
  for(const side of [-1,1]){
    const ry=-side*SIDE,wallX=corridorEdge*side;
    let prev=rear;
    for(const entry of layout.desks){
      if(entry[0]!==side)continue;
      const [,z]=entry;
      longWall(b,side,prev,z-bayWidth*.5);
      counter(b,n,entry);
      prev=z+bayWidth*.5;
    }
    longWall(b,side,prev,front+.032);
    for(const entry of side<0?layout.left:layout.right)timber(b,n,wallX,entry[0],ry,entry);
    // 轉角配一處座椅和實體樓層字，讓出電梯前、樓梯口的旋轉空間。
    const y=n===3&&side>0?10.308:front>12?9.788:9.739;
    if(!(side>0&&(n===4||n===8)))bench(b,side*14.458,y,ry,3,n===6?'#875f47':'#51808b');
    for(const u of [-.412,.412])b.box(side*13.292+u,2.915,5.335,.028,.47,.035,P.frame);
    b.sign(n+'F',side*13.292,2.521,5.391,1.247,.403,0,colors[n]);
    b.sign(n+'F',side*13.292,2.521,5.279,1.247,.403,BACK,colors[n]);
  }
  // 七樓會議室的兩扇門分處外環末端，中央不另接一條後廊。
  b.wall(0,front+.105,corridorEdge*2+.1,.212,H,P.wall);
  b.wall(0,rear-.105,corridorEdge*2+.1,.212,H,P.wall);
  for(const [z,ry,t] of [[front,BACK,layout.front],[rear,0,layout.back]]){
    b.box(0,.094,z+Math.cos(ry)*.039,2*corridorEdge,.188,.066,'#615247');
    for(const entry of t)timber(b,n,entry[0],z,ry,entry);
  }
  // 電梯口可先讀兩個方向，另外在各組門面和轉彎處複核名稱。
  const signX=n===7?5.656:0;
  b.sign(layout.near,signX,2.717,9.56,5.14,.421,0,colors[n]);
  if(n===7){
    // 從梯段走上來，面向前廊時左轉到電梯、右轉到研發處。柱後留白。
    b.box(signX,2.717,9.449,5.14,.421,.088,colors[n],.009,BACK);
    b.overhang(signX,9.449,5.14,.088,2.5065);
    // 背面朝著上樓的人。較大的 x 在畫面左方，箭頭朝向各自的走廊。
    b.text('← 正門側電梯',7.261,2.717,9.397,1.674,.254,BACK);
    b.text('研發處 →',4.323,2.717,9.397,1.335,.254,BACK);
  }else{
    const returnSign=n===8?'←  電梯　　後梯在兩側走廊':'←  電梯、主樓梯　　'+uses[n];
    b.sign(returnSign,signX,2.717,9.449,5.14,.421,BACK,colors[n]);
  }
  for(const x of [-2.03,2.03])b.box(signX+x,3.014,9.507,.033,.327,.035,P.frame);
  for(const side of [-1,1]){
    // 八樓後廊比其餘樓層深。右側直行到底再轉，左側先右轉才到後電梯。
    const text=n===7?layout.far+'  ↑':n===8&&side===1?'↑  經後廊往後側電梯':
      side===1?'←  '+(n===6?'審核組、會計組':layout.far):layout.far+'  →';
    b.sign(text,side*13.266,2.579,-17.495,2.899,.376,0,colors[n]);
    const returnTo=n===8?(side<0?'↑  英語教學資源中心':'↑  教發中心、國合處'):'↑  正門側電梯';
    b.sign(returnTo,side*13.266,2.579,-17.605,2.899,.376,BACK,colors[n]);
    for(const u of [-.91,.91])b.box(side*13.266+u,2.929,-17.55,.034,.442,.041,P.frame);
  }
  if(n===3){
    notice(b,-14.821,-10.746,SIDE,1.959,P.green,n);
    notice(b,14.821,3.983,-SIDE,2.887,'#26766f',n);
    b.sign('學生事務處',-10.611,1.888,front-.033,3.256,.614,BACK,P.green);
    bench(b,-3.359,front-.436,BACK,4);
  }else if(n===4){
    wedge(b,14.833,-.782,-SIDE,n);
    notice(b,14.817,-12.459,-SIDE,2.01,P.green,n);
    bench(b,1.134,front-.414,BACK,4);
    notice(b,12.483,rear+.08,0,2.43,P.green,n);
  }else if(n===5){
    notice(b,-14.803,-10.303,SIDE,2.038,P.green,n);
    notice(b,14.808,-8.563,-SIDE,1.823,P.green,n);
    exchange(b,rear);
  }else if(n===6){
    const office=layout.front[2][0];
    for(const side of [-1,1])planter(b,office+side*2.315,front-.603,1.115);
    bench(b,-9.94,front-.466,BACK,4,'#7d543f');
    notice(b,-1.051,rear+.071,0,2.463,'#674536',n);
    bench(b,-14.495,-10.783,SIDE,3,'#835a3d');
  }else if(n===7){
    for(const sign of [-1,1]){
      planter(b,sign*13.289,rear+.724,1.14);
      bench(b,sign*14.441,sign>0?-11.691:-10.047,-sign*SIDE,4,'#635f79');
    }
    notice(b,-9.839,front-.125,BACK,2.67,'#31476c',n);
  }else{
    for(const x of [-4.811,-.641,4.735])door(b,x,-25.096,BACK,'','',{double:false});
    notice(b,-10.956,front-.139,BACK,2.52,'#2f5997',n);
    bench(b,.201,front-.456,BACK,3);
    planter(b,6.345,front-.753,1.21);
    // 依校安圖保留舊招待室的門洞節奏。內外兩排入口錯開，現用途不明不掛名牌。
    for(const x of [-8.53,-1.195,6.009]){
      b.box(x,1.49325,rear+.201,.414,2.9935,.421,'#d1ccc3',.016);
      b.box(x,.114,rear+.222,.452,.228,.445,'#705748',.008);
      b.solid(x,rear+.201,.417,.432,H);
      b.box(x,2.852,rear+.317,3.672,.322,.519,'#d5cab8',.01);
      for(const k of [-1,1])b.add('disc',x+1.522*k,2.68,rear+.452,.189,.046,.189,'light');
    }
    for(const x of [-11.991,12.926])planter(b,x,rear+.667,.991);
    notice(b,-14.787,-24.769,SIDE,2.783,'#275d58',n);
    b.sign('8F',-14.861,2.473,-24.765,1.118,.382,SIDE,colors[n]);
    b.box(14.772,1.72,-24.721,.263,1.102,2.737,'#afab9c',.01);
    for(const z of [-25.505,-24.734,-23.966])b.box(14.629,1.724,z,.089,.896,.682,'#afc7ce');
    notice(b,-14.81,-3.011,SIDE,2.965,P.green,n);
    bench(b,14.464,-1.072,-SIDE,3);
    extinguisher(b,11.178,front-.07,BACK);
  }
}
// 5F 文書組旁的交換櫃。分格尺寸與紙件是推算，樓層籤只對應「今天我分信」的三個目的地。
function exchange(b,rear){
  const x=9.858,f=frontage(b,x,rear,0),wood='#99603d',edge='#c28a56',ink='#684533';
  const shelf=i=>.168+i*.373,col=j=>(j-2)*.52;
  // 深色背板、兩片側板與四塊豎隔板形成真的開口，從側邊可看到格內的文件。
  f.contact(0,.279,2.773,.562,.142,.214);
  f.box(0,.886,.064,2.683,1.696,.096,'#583b30',0);
  f.box(0,.076,.278,2.693,.152,.497,ink,0);
  for(const side of [-1,1])f.box(side*1.345,.909,.309,.084,1.556,.55,wood,.008);
  for(let j=0;j<4;j++)f.box(col(j)+.26,.914,.344,.034,1.525,.481,'#ab7148',0);
  for(let i=0;i<=4;i++){
    const y=shelf(i);
    f.box(0,y,.328,2.614,.038,.522,wood,0);
    f.plate(0,y,.591,2.606,.024,edge);
    b.floor(x,rear+.321,2.601,.416,'#724e37',1,y+.020);
  }
  f.box(0,1.708,.299,2.776,.082,.566,wood,.008);
  f.plate(0,1.705,.584,2.737,.017,'#daaa70');
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
    const u=col(j),y=shelf(i);
    const marker=i===2&&j>=1&&j<=3;
    if(marker){
      f.box(u,y,.593,.265,.113,.034,ink,0);
      f.plate(u,y,.613,.245,.093,['#306864','#315785','#295e53'][j-1]);
      f.text(['3F','4F','8F'][j-1],u,y,.616,.18,.085,'#fffae4');
    }else{
      f.plate(u,y,.593,.217,.037,'#825737');
      f.plate(u,y,.595,.187,.031,'#f8e6be');
      f.plate(u-.014,y,.597,.106-(i+j)%3*.015,.008,'#877a67');
    }
  }
  // 收到的公文夾錯開，讓紙緣、裝訂邊和露出的分頁籤能從走廊斜角看到。
  const tabs=['#c36442','#3a8382','#3c668c'];
  for(const [row,j,num,shift] of [[0,1,2,-.026],[0,4,1,.015],[1,0,1,-.017],[1,2,3,.014],
    [1,3,1,-.043],[2,4,2,-.021],[3,0,1,-.034],[3,2,2,-.014],[3,3,1,.038]]){
    const u=col(j)+shift,t=shelf(row)+.019;
    for(let k=0;k<num;k++){
      const a=u+.018*(k%2),y=t+k*.049,v=.341+.014*((row+j+k*5)%4);
      const c=tabs[(row+j+k)%3];
      f.box(a,y+.022,v,.342,.044,.363,'#f5e9cd',0);
      f.box(a,y+.046,v+.006,.355,.006,.372,k%2?c:'#d4a554',0);
      f.plate(a-.148,y+.024,v+.184,.033,.05,c);
      f.box(a+.082,y+.041,v+.191,.081,.026,.02,c,0);
    }
  }
  // 三封待取信件放在格口的木製信插，前面有低唇，後緣靠在背托頂角。
  // 信件移到伸手可取的位置，讓站在格口的人能讀到封套，毋須蹲低。
  const base=shelf(2)+.019,back=.463,support=.166;
  f.box(0,base+support/2,back-.025,1.562,support,.05,'#805038',0);
  f.box(0,base+.014,.583,1.562,.028,.011,'#ae754a',0);
  for(let j=1;j<=3;j++){
    const u=col(j)+[.026,-.021,.018][j-1];
    const a=[-.36,-.476,-.3][j-1],h=[.241,.225,.247][j-1],d=.029,w=.362;
    const c=Math.cos(a),s=Math.sin(a),y=base+(h*c-d*s)/2;
    const v=back-support*s/c+(h*s+d*c)/2;
    b.box(x+u,y,rear+v,w,h,d,j===2?'#deb26e':'#f6eccf',0,0,a);
    const face=(du,dy,width,height,color,off=.016)=>{
      b.quad(x+u+du,y+c*dy-s*off,rear+v+s*dy+c*off,width,height,color,0,a);
    };
    face(0,h*.287,w-.009,h*.405,j===2?'#edc87c':'#fff7e1');
    face(0,h*.08,w-.009,.008,'#b4966b');
    face(-.114,-.036,.078,.028,tabs[j-1]);
    face(.028,-.036,.161,.009,'#9d856a');
    face(.009,-.057,.122,.007,'#b3997e');
  }
  f.solid(0,.305,2.776,.612,1.752);
  f.sign('公文信件交換中心',0,2.028,.033,2.74,.344,P.green);
  // 交換流程的紙本簽收夾。空白表格不填入真實公文資料。
  f.box(1.847,1.378,.033,.412,.573,.078,'#704931',.007);
  f.plate(1.847,1.368,.074,.37,.517,'#fff3d7');
  f.box(1.847,1.628,.078,.178,.068,.029,P.metal,0);
  f.plate(1.847,1.535,.077,.285,.045,P.green);
  for(let j=0;j<6;j++)f.plate(1.847,1.467-j*.058,.077,.309,.007,'#b4b5a9');
  for(const a of [-.052,.076])f.plate(1.847+a,1.322,.077,.005,.291,'#b4b5a9');
  b.stations.push({name:'公文信件交換中心',x,z:rear+1.566,ry:0});
}
