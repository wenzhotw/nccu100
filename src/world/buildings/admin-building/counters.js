/**
 * 三、四、五、八樓的訪客側。共用門楣及通行尺寸，桌面往內才分成
 * 開放諮詢、教務分櫃、收費窗。海報按各組業務繪製，不指定承辦次序。
 */
import { P,SIDE,surface } from './fabric.js';
import { ceiling,fluorescent,frontage,tile } from './fittings.js';

export const bayWidth=5.816,corridorEdge=14.89;
const bayDepth=3.63, top=1.068;
const palette={
  3:['#316766','#bf9266','#d6aa78'],
  4:['#305178','#8f795e','#d9c7a8'],
  5:['#286350','#775442','#aa7351'],
  8:['#2b605c','#986746','#c99d6d'],
};

// 訪客走到門楣下方仍看得到後牆的資料。圖樣共用一張小畫布，字另用全棟字版。
function illustrations(){
  return surface('洽公資料插圖',512,256,g=>{
    const rect=(c,...args)=>{g.fillStyle=c;g.fillRect(...args);};
    const dot=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();};
    const shape=(c,...points)=>{
      g.fillStyle=c;g.beginPath();
      for(const [x,y] of points)g.lineTo(x,y);
      g.fill();
    };
    // 山坡上的宿舍。
    rect('#a8d4e0',0,0,256,128);
    dot('#ffedab',208,32,19);
    shape('#5f9e80',[0,74],[56,19],[118,72],[173,36],[256,81],[256,128],[0,128]);
    for(const [x,y] of [[74,42],[145,66],[28,76]]){
      rect('#ffeaca',x,y,77,128-y);
      rect('#ab574a',x-3,y,83,7);
      for(let i=0;i<4;i++)for(let j=y+14;j<113;j+=17)rect('#50677c',x+7+i*17,j,11,10);
    }
    for(const [x,y] of [[9,123],[46,131],[75,141],[166,143],[210,124],[249,112]])dot('#306952',x,y,27);
    // 社團海報上的合唱譜。
    g.save();g.translate(256,0);
    rect('#9f4946',0,0,256,128);
    for(let i=0;i<5;i++){
      g.beginPath();g.moveTo(0,48+i*11);g.bezierCurveTo(93,95+i*11,157,i*11,256,33+i*11);
      g.strokeStyle='#f7ba6d';g.lineWidth=2;g.stroke();
    }
    for(const [x,y] of [[49,89],[124,72],[180,90]]){
      dot('#ffebc4',x,y,13);rect('#ffebc4',x+5,y-49,8,50);
    }
    rect('#ffebc4',129,23,64,10);g.restore();
    // 課表，不填未經查證的日期和教室。
    g.save();g.translate(0,128);rect('#b4c8ce',0,0,256,128);
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      const c=i===0||j===0?'#466988':(i*3+j)%5===0?'#e5ac57':(i+j)%3===0?'#64a698':'#f4efdc';
      rect(c,3+i*42,3+j*21,40,19);
    }
    g.restore();
    // 國合處交換資訊的經緯線與紙飛機。
    g.save();g.translate(256,128);
    rect('#274c78',0,0,256,128);
    dot('#488eac',96,64,56);
    g.strokeStyle='#93d9cf';g.lineWidth=2;
    for(const r of [24,45,56]){
      g.beginPath();g.ellipse(96,64,r,56,0,0,2*Math.PI);g.stroke();
    }
    for(const y of [-29,0,29]){
      const dx=y?48:56;
      g.beginPath();g.moveTo(96-dx,64+y);g.lineTo(96+dx,64+y);g.stroke();
    }
    shape('#edb95d',[122,64],[233,22],[149,78],[154,97]);
    shape('#fff2ca',[117,60],[233,22],[151,72]);
    shape('#fff2ca',[154,79],[233,22],[186,103]);
    g.restore();
  },false);
}
function poster(b,f,ry,u,index,caption,accent){
  const a=(index%2)*.5,v=index<2?.5:0,offset=index===3?-.238:0;
  f.box(u,1.952+offset,-3.113,1.63,1.16,.096,P.frame,.009);
  f.plate(u,1.952+offset,-3.06,1.563,1.095,'#faf3de');
  const [x,z]=f.xy(u,-3.051);
  b.quad(x,1.804+offset,z,1.488,.744,illustrations(),ry,0,[a+.003,v+.006,a+.497,v+.494]);
  f.text(caption,u,2.337+offset,-3.049,1.421,.247,accent);
}

// 文件架的兩層插袋和折頁，底座與桌面齊平。
function leaflets(f,u,accent){
  // 視線繞到櫃檯內側前先避開兩層折頁。矮桌面仍可從上方越過。
  f.screen(u,-2.096,.594,.35,.488,top);
  f.box(u,top+.022,-2.096,.594,.044,.35,P.frame,0);
  for(let j=0;j<2;j++){
    const v=-2.202+j*.149,y=top+.044,h=.444-j*.141;
    for(const s of [-1,1]){
      const x=u+s*.131,c=j?(s<0?'#df9665':accent):(s<0?'#6291ac':'#77ab96');
      f.box(x,y+h/2,v,.245,h,.059,c,.005);
      f.plate(x,y+h-.059,v+.034,.176,.039,'#faf0d2');
      f.plate(x,y+h-.108,v+.034,.11,.014,'#faf0d2');
    }
    f.box(u,y+(h-.139)/2,v+.055,.56,h-.139,.042,'#b9ced0',0);
  }
}
function display(f,u){
  // 走廊看到的是承辦人的螢幕背面。底座接到機頸，右側引線通往桌面的線孔。
  const v=-2.552;
  f.box(u,top+.019,v,.327,.038,.223,'#454b56',0);
  f.box(u,top+.126,v+.043,.092,.19,.088,'#646975',0);
  f.box(u,top+.333,v,.579,.357,.067,'#343949',.006);
  f.box(u,top+.289,v+.046,.244,.145,.061,'#454c5d',0);
  for(const side of [-1,1]){
    f.plate(u+side*.282,top+.333,v+.038,.009,.283,'#737a85');
    for(let j=0;j<3;j++)f.plate(u+side*.134,top+.463-j*.021,v+.036,.183,.008,'#76808a');
  }
  f.plate(u,top+.283,v+.079,.082,.017,'#99a2aa');
  f.box(u+.14,top+.085,v+.028,.014,.185,.016,'#343344',0,.181);
  f.screen(u,v,.584,.15,.369,top+.15);
}
function printer(f,u){
  // 由小開口送紙，右上方留狀態燈。出紙盤止於玻璃內緣。
  f.box(u,top+.153,-2.492,.535,.306,.407,'#a9b5b9',.009);
  f.box(u,top+.333,-2.477,.564,.078,.446,P.frame,.005);
  f.box(u-.036,top+.403,-2.541,.435,.067,.308,'#e0ddd1',.005);
  f.plate(u,top+.191,-2.285,.426,.117,P.ink);
  f.box(u,top+.138,-2.267,.376,.024,.095,'#7d8990',0);
  f.box(u-.021,top+.155,-2.256,.304,.011,.09,'#fff9e6',0);
  f.plate(u,top+.067,-2.285,.425,.016,'#647482');
  f.plate(u+.172,top+.335,-2.251,.103,.035,'#83d1bf');
  f.screen(u,-2.463,.57,.508,.448,top);
}
function documents(b,f,ry,u,accent){
  // 紙本申請夾的壓片、留白欄位和側邊筆槽，整疊放在檯面靠訪客側。
  const v=-2.084;
  f.box(u,top+.015,v,.396,.03,.331,accent,0);
  f.box(u-.023,top+.042,v,.273,.024,.303,'#fff8dd',0);
  f.box(u-.023,top+.056,v-.134,.106,.01,.041,P.metal,0);
  f.box(u+.15,top+.041,v,.018,.022,.206,P.ink,0);
  const sheet=(du,dv,width,depth,c)=>{
    const [x,z]=f.xy(u+du,v+dv);
    b.quad(x,top+.056,z,width,depth,c,ry,-SIDE);
  };
  sheet(-.023,-.093,.146,.018,accent);
  for(const d of [-.053,-.012,.029,.07])sheet(-.023,d,.216,.006,'#bcafa3');
  sheet(.041,.117,.082,.025,'#d67a64');
}
function tent(f,u,caption,accent){
  f.screen(u,-1.986,.69,.204,.236,top);
  f.box(u,top+.018,-1.986,.69,.036,.204,accent,0);
  f.box(u,top+.133,-2,.664,.206,.045,'#aac9d0',.004);
  f.plate(u,top+.133,-1.973,.628,.166,'#fff2d9');
  f.text(caption,u,top+.133,-1.966,.593,.14,accent);
}

// 厚薄不同的檔案夾背脊、抽取孔和橫放的資料卷。淺層架不佔用後方的站立空間。
function files(f,u,accent){
  f.box(u,1.732,-3.107,1.408,1.322,.107,'#8b6246',0);
  f.plate(u,1.732,-3.049,1.36,1.282,'#674c40');
  for(const s of [-1,1])f.box(u+s*.689,1.732,-3.036,.046,1.322,.238,'#a57a56',0);
  for(const y of [1.104,1.731,2.369])f.box(u,y,-3.036,1.398,.054,.23,'#bb956d',0);
  const colors=[accent,'#73939e','#b3814b','#a8543e','#4b8075'];
  for(let j=0;j<2;j++){
    const y=1.131+j*.627;
    let left=u-.632;
    for(let i=0;i<(j?5:7);i++){
      const w=[.118,.133,.166,.127][(i+j)%4],x=left+w*.5;
      const h=[.417,.439,.469][(i+2*j)%3],c=colors[(j*3+i)%5];
      f.box(x,y+h/2,-2.989,w,h,.119,c,0);
      f.plate(x,y+h-.132,-2.927,w*.606,.148,'#f5ebd6');
      f.plate(x,y+h-.103,-2.924,w*.432,.011,'#927a5c');
      f.plate(x,y+.068,-2.927,.031,.032,'#4d4644');
      left+=w+.011;
    }
    const count=j?3:2,w=u+.625-left;
    for(let i=0;i<count;i++){
      const cx=left+w*.5+(i%2)*.018;
      f.box(cx,y+.032+i*.064,-2.99,w-.035,.064,.133,i===1?accent:'#dbc89b',0);
      f.plate(cx,y+.032+i*.064,-2.921,w-.067,.047,'#f9edd7');
    }
  }
}

// 由同層既有的側邊辦公區進入櫃後。門的推算位置不另掛單位名或房號。
function staffDoor(b,frame,ry,side){
  const [x,z]=frame.xy(side*(bayWidth/2-.099),-3.009);
  const f=frontage(b,x,z,ry-side*SIDE);
  f.box(0,1.059,.014,.951,2.118,.039,'#6f6255',0);
  f.box(0,1.034,.041,.857,2.068,.029,'#b68760',0);
  f.plate(0,1.544,.058,.548,.665,'#82664d');
  f.plate(0,1.544,.061,.487,.604,'#b2c2be');
  f.box(-.314,1.052,.072,.07,.155,.044,P.metal,0);
  f.box(-.277,1.063,.098,.154,.029,.028,'#545d66',0);
}

// 收費與註冊玻璃窗的傳遞口正對各自的托盤。
function windows(f,cash,accent){
  f.screen(0,-2.118,5.452,.338,2.369);
  for(const u of [-2.697,-.899,.899,2.697]){
    f.box(u,1.708,-2.182,.048,1.28,.064,P.metal,.004);
    if(cash)f.box(u,1.412,-2.038,.053,.688,.298,'#789697',.005);
  }
  f.box(0,2.321,-2.182,5.452,.074,.078,P.frame,.007);
  for(const u of [-1.798,0,1.798]){
    const base=cash?1.219:1.319;
    f.box(u,(base+2.287)/2,-2.185,1.75,2.287-base,.019,'glass',0);
    f.box(u,base,-2.182,1.759,.031,.036,P.metal,.003);
    if(cash){
      for(const s of [-1,1])f.box(u+s*.564,1.14,-2.182,.619,.145,.041,'#729797',.003);
      f.box(u,top+.016,-2.175,.516,.032,.542,P.metal,.003);
      f.box(u,top+.033,-2.137,.455,.009,.414,'#516677',0);
      for(const s of [-1,1])f.box(u+s*.238,top+.05,-2.175,.035,.042,.542,P.metal,.003);
    }
  }
  if(cash){
    f.sign('出納組',-.898,2.195,-2.117,3.544,.324,accent);
    f.sign('第一銀行',1.798,2.195,-2.117,1.743,.324,'#167462');
    f.box(1.798,2.017,-2.112,1.742,.036,.056,P.brass,0);
    f.plate(1.798,1.816,-2.169,1.269,.27,'#fff6dd');
    f.text('現金收費',1.798,1.816,-2.159,1.135,.224,'#176552');
  }else{
    f.sign('各系所服務櫃檯',0,2.195,-2.117,5.417,.336,accent);
  }
}

export function counter(b,n,[sign,z,name,short,num]){
  const ry=-sign*SIDE,x=sign*corridorEdge,frame=frontage(b,x,z,ry);
  const [accent,wood,panel]=palette[n],w=bayWidth,d=bayDepth;
  b.floor(x+sign*d/2,z,d,w,tile(),2.282);
  ceiling(b,x+sign*d/2,z,d,w);
  fluorescent(b,x+sign*1.571,z);
  frame.box(0,1.704,-d,w,3.41,.217,'#ded8c6',.013);
  frame.solid(0,-d,w,.21,3.42);
  for(const k of [-1,1]){
    frame.box(k*w/2,1.781,-d/2,.201,3.56,d,P.wall,.018);
    frame.solid(k*w/2,-d/2,.21,d,3.56);
    frame.box(k*(w/2-.087),1.61,0,.281,3.216,.291,'#b9b4a9',.016);
    frame.solid(k*(w/2-.087),0,.291,.314,3.246);
    frame.box(k*2.799,.096,-.883,.05,.192,1.546,'#6d594d',.004);
  }
  frame.box(0,2.882,0,w,.559,.24,'#bab4a7',.013);
  frame.overhang(0,0,w,.276,2.6025);
  // 金色收邊跨過兩端的柱面，背面仍嵌進門楣。
  frame.box(0,2.734,.1435,w,.066,.053,'#c7a75a');
  frame.sign((num?num+'　':'')+name,0,2.432,.158,Math.max(2.511,[...name].length*.312+1.426),.486,accent);
  // 依四、五樓辦公區配置推估工作深度。檯面前緣距外廊 1.585m，後方仍有 1.03m 供人通過。
  staffDoor(b,frame,ry,n===4&&short==='課務組'?1:-1);
  const f=frontage(b,...frame.xy(0,.245),ry),wall=frontage(b,...frame.xy(0,3.262-d),ry);
  // 木作收邊及內凹踢腳，口沿薄，檯面保持齊高。
  f.contact(0,-2.286,5.421,.764,.211,.241);
  f.box(0,.082,-2.394,5.507,.164,.692,'#644d43',.014);
  f.box(0,.557,-2.369,5.547,.83,.756,wood,.018);
  f.box(0,.926,-1.967,5.532,.068,.068,accent,.006);
  f.box(0,1.014,-2.2835,5.61,.108,.907,n===5?'#c7cdc2':'#e3dcc9',.01);
  f.box(0,.993,-1.83,5.588,.022,.013,n===5?P.metal:wood,0);
  f.solid(0,-2.277,5.63,.92,1.119);
  const count=n===3?6:n===8?1:3,step=5.394/count;
  for(let i=0;i<count;i++){
    const u=step*(i-(count-1)/2);
    f.box(u,.532,-1.977,step-.039,.648,.052,n===8?'#2f5568':panel,.005);
    if(n===5)f.box(u,.536,-1.943,step-.155,.523,.028,'#486e64',.002);
  }
  if(n===3){
    const housing=short==='住宿輔導';
    wall.sign(name,.094,2.217,-3.111,1.736,.358,accent);
    poster(b,wall,ry,-1.712,housing?0:1,housing?'學生宿舍':'社團活動',accent);
    files(wall,1.879,accent);
    display(f,-.558);display(f,1.094);
    leaflets(f,-2.247,accent);
    tent(f,-1.445,housing?'校外租屋':'文化盃',accent);
    documents(b,f,ry,.146,accent);
    leaflets(f,2.314,'#a65245');
  }else if(n===4&&short==='課務組'){
    wall.sign(name,-.116,2.217,-3.111,1.572,.358,accent);
    poster(b,wall,ry,1.685,2,'課程資訊',accent);
    files(wall,-1.883,accent);
    printer(f,-2.21);
    display(f,-.91);display(f,.704);
    tent(f,1.846,'教室借用',accent);
    leaflets(f,2.491,accent);documents(b,f,ry,-.18,accent);
  }else if(n===4){
    windows(f,false,accent);
    files(wall,-1.799,accent);files(wall,1.799,accent);
    for(const u of [-1.798,0,1.798])display(f,u-.337);
    printer(f,2.289);
    documents(b,f,ry,0,accent);
    tent(f,-1.296,'學生證補發',accent);
    tent(f,1.392,'證明文件',accent);
  }else if(n===5){
    windows(f,true,accent);
    files(wall,-1.62,accent);
    // 工作區的百葉隔屏。
    wall.box(.938,1.921,-3.127,3.276,1.172,.069,P.frame,.006);
    wall.plate(.938,1.921,-3.087,3.182,1.094,'#9eaead');
    for(let i=0;i<9;i++)wall.plate(.938,1.45+i*.119,-3.081,3.142,.089,'#d0d7cd');
    for(const u of [-1.798,0,1.798])display(f,u-.448);
    printer(f,.57);printer(f,2.368);
    const [px,pz]=frame.xy(1.798,-1.11);
    b.stations.push({name:'第一銀行現金收費櫃台',x:px,z:pz,ry});
  }else{
    poster(b,wall,ry,1.707,3,'交換學生',P.blue);
    wall.box(-1.473,2.087,-3.113,2.251,.761,.094,'#2f5568',.009);
    wall.text('NCCU  OIC',-1.473,2.111,-3.059,1.947,.376,'#fff2d0');
    wall.plate(-1.473,1.835,-3.058,1.946,.027,P.brass);
    f.box(0,.321,-1.948,5.276,.026,.021,P.brass,0);
    display(f,-1.237);display(f,.613);
    leaflets(f,-2.286,P.blue);leaflets(f,2.34,accent);
    tent(f,-1.596,'國際學位生',P.blue);
    documents(b,f,ry,1.431,accent);
  }
  const [px,pz]=frame.xy(0,-.837);
  b.stations.push({name,number:num||'',x:px,z:pz,ry});
}
