/**
 * 走廊和服務台使用的石材、門框、凳椅及指標。沿牆用 u 排列，v 指向走廊。
 * 面朝正門為 0，往圖右為 π/2。讓門牌、取景及實體範圍跟著同一次轉向。
 */
import { P, SIDE, surface } from './fabric.js';
import { emblem, scenes, prints, printUV } from './album.js';

export const BACK=Math.PI;
export const faces=[0,SIDE,BACK,-SIDE];
export function frontage(b,x,z,angle=0){
  const s=Math.sin(angle),c=Math.cos(angle);
  const X=(u,v)=>x+u*c+v*s,Z=(u,v)=>z-u*s+v*c;
  const w=(a,d)=>Math.abs(a*c)+Math.abs(d*s),h=(a,d)=>Math.abs(a*s)+Math.abs(d*c);
  return {
    xy:(u,v)=>[X(u,v),Z(u,v)],
    panel:(vs,v,tint)=>b.panel(tint,vs.map(([u,y])=>[X(u,v),y,Z(u,v)])),
    contact:(u,v,a,d,...args)=>b.contact(X(u,v),Z(u,v),w(a,d),h(a,d),...args),
    box:(u,y,v,a,k,d,color,out=.008,rz=0)=>b.box(X(u,v),y,Z(u,v),a,k,d,color,out,angle,0,rz),
    plate:(u,y,v,a,k,color,uv)=>b.quad(X(u,v),y,Z(u,v),a,k,color,angle,0,uv),
    text:(t,u,y,v,a,k,color)=>b.text(t,X(u,v),y,Z(u,v),a,k,angle,color),
    sign:(t,u,y,v,a,k,color,ink)=>b.sign(t,X(u,v),y,Z(u,v),a,k,angle,color,ink),
    solid:(u,v,a,d,k=3.8,lo=0,eye=true)=>b.solid(X(u,v),Z(u,v),w(a,d),h(a,d),k,lo,eye),
    overhang:(u,v,a,d,lo)=>b.overhang(X(u,v),Z(u,v),w(a,d),h(a,d),lo),
    screen:(u,v,a,d,k=3.8,lo=0)=>b.screen(X(u,v),Z(u,v),w(a,d),h(a,d),k,lo),
  };
}

// 左柱的活動單與上層電梯轉角的集章海報。八個圖樣共用地坪圖版的剩餘空間。
export function trailPrint(b,n,x,y,z,size,ry=0){
  const art=surface('電梯口圖章',400,200,g=>{
    g.fillStyle='#fff8db';g.fillRect(0,0,400,200);
    for(let i=0;i<8;i++)emblem(g,i+1,i%4*100+50,Math.floor(i/4)*100+50,91);
  });
  const a=(n-1)%4/4,c=1-Math.floor((n-1)/4)/2;
  b.quad(x,y,z,size,size,art,ry,0,[a,c-.5,a+.25,c]);
}

// 一組八角窗或門的截面。各段依序是向洞口內縮的距離、離牆面深度、到下一段的顏色。
// 斜邊與直邊共用轉角，正反兩面都連續。門的兩端各自封底，不在通行處加門檻。
export function octagonalFrame(b,f,half,bottom,top,cut,bands,door=false){
  const point=(u,h,v)=>{const [x,z]=f.xy(u,v);return [x,h,z];};
  const rings=bands.map(([m,v])=>{
    const w=half-m,c=cut-m*(2-Math.SQRT2),lo=bottom+m,hi=top-m;
    const y=door?bottom:lo,r=door?w-c-m:w-c;
    return [[-w,lo+c],[-r,y],[r,y],[w,lo+c],[w,hi-c],[w-c,hi],[c-w,hi],[-w,hi-c]]
      .map(([u,h])=>point(u,h,v));
  });
  for(const [j,a] of rings.entries()){
    const d=rings[(j+1)%rings.length];
    for(let i=0;i<8;i++){
      if(door&&i===1)continue;
      const k=(i+1)%8;
      b.panel(bands[j][2],[a[i],a[k],d[k],d[i]]);
    }
    if(door){
      b.panel(P.frame,[d[1],a[1],point(cut-half,bottom,0)]);
      b.panel(P.frame,[a[2],d[2],point(half-cut,bottom,0)]);
    }
  }
  return rings[rings.length-1];
}

export function tile(kind='walk'){
  return surface('地坪'+kind,256,256,g=>{
    const hall=kind==='hall',roof=kind==='roof',steel=kind==='steel';
    const cell=hall?128:64;
    const colors=hall?['#868a92','#828691','#8b919b','#898e99']:roof?['#fffdf5','#f9f7ed','#f6f5ee','#f9f8f6']:
      steel?['#686865','#747272','#706e6a','#72716f']:['#bebebe','#bfc1c1','#bcbdbb','#c7c7c5'];
    g.fillStyle=roof?'#9a9892':steel?'#403d38':'#aca99f';g.fillRect(0,0,256,256);
    for(let i=0;i<256;i+=cell)for(let j=0;j<256;j+=cell){
      g.fillStyle=colors[(i/cell*3+j/cell*7)%4];
      g.fillRect(i+1,j+1,cell-2,cell-2);
      if(roof||steel)continue;
      if(hall){
        // 每片方格中間還有一道接縫，淺灰石帶交點落一塊近黑色的小方磚。
        g.fillStyle='#bcbfc6';
        g.fillRect(i+1,j+1,22,cell-2);g.fillRect(i+1,j+1,cell-2,22);
        g.fillStyle='#33343d';g.fillRect(i+1,j+1,22,22);
        g.fillStyle='#bcbcc34c';g.fillRect(i+75,j+23,1,cell-23);
        g.fillRect(i+23,j+75,cell-23,1);
      }
      // 只留下少量低反差石粒，遠看仍是大塊平塗。
      for(let k=0;k<91;k++){
        g.fillStyle=k%2?'#ffffff1b':'#5349400e';
        g.fillRect(i+(k*7+k*k*3)%cell,j+(k*29+k*k*7)%cell,1+k%3,1);
      }
    }
  },true,true);
}

// 紅褐石嵌入灰白格磚。二樓陶壁前為回紋，七樓有兩處八角輪廓。
export function inlay(b,x,z,size,oct=false){
  const mat=surface(oct?'八角地紋':'陶壁前回紋',512,512,g=>{
    const line=(pts,wide,color,closed=false)=>{
      g.strokeStyle=color;g.lineWidth=wide;g.beginPath();pts.forEach(([x,y])=>g.lineTo(x,y));
      if(closed)g.closePath();
      g.stroke();
    };
    g.fillStyle=oct?'#c5c0b8':'#89898b';g.fillRect(0,0,512,512);
    if(oct)for(let i=0;i<=8;i++){
      line([[i*64,0],[i*64,512]],1,'#b2a99a');line([[0,i*64],[512,i*64]],1,'#b2a99a');
    }
    g.translate(256,256);
    if(oct){
      for(const [r,w,col] of [[238,24,'#526376'],[208,7,'#a77b50'],[122,16,'#526376']]){
        const points=Array.from({length:8},(_,i)=>[Math.sin((i+.5)*Math.PI/4)*r,Math.cos((i+.5)*Math.PI/4)*r]);
        line(points,w,col,true);
      }
    }else{
      // 校方陶壁照下緣可見左右相對的石紋。影片 17:24 可見外框的階狀轉角。
      g.lineCap='square';
      const red='#713f3b';
      for(const u of [-1,1])for(const v of [-1,1]){
        g.save();g.scale(u,v);
        line([[0,242],[161,242],[161,216],[213,216],[213,162],[242,162],[242,0]],18,red);
        line([[47,26],[141,26],[141,142],[25,142],[25,78],[82,78],[82,91]],24,red);
        g.restore();
      }
      for(let i=-4;i<=4;i++){
        line([[i*57,-256],[i*57,256]],1.3,'#e2d3be38');
        line([[-256,i*57],[256,i*57]],1.3,'#e2d3be38');
      }
    }
  });
  b.quad(x,.009,z,size,size,mat,0,-SIDE);
}

export function ceiling(b,x,z,w,d,h=3.14,kind='roof'){
  b.quad(x,h,z,w,d,tile(kind),0,SIDE,[(x-w/2)/2.48,(z-d/2)/2.48,(x+w/2)/2.48,(z+d/2)/2.48]);
}
export function fluorescent(b,x,z,along=true,h=3.14){
  b.box(x,h-.026,z,along?.58:1.19,.055,along?1.19:.58,'#b6b7b0',.006);
  b.box(x,h-.059,z,along?.51:1.13,.027,along?1.13:.51,'light');
}
export function bench(b,x,z,ry,count=3,c='#538793'){
  const f=frontage(b,x,z,ry),span=count*.595;
  f.contact(0,-.01,span-.086,.497,.156,.179);
  f.box(0,.354,0,span,.082,.11,P.frame);
  for(const i of [-1,1]){
    f.contact(i*(span*.5-.17),0,.073,.512,.06,.181);
    f.box(i*(span*.5-.17),.188,0,.07,.372,.12,P.metal);
    f.box(i*(span*.5-.17),.04,0,.085,.08,.53,P.frame,0);
  }
  for(let i=0;i<count;i++){
    const q=.595*(i-(count-1)/2);
    f.box(q,.442,0,.557,.11,.56,c,.015);
    f.box(q,.71,-.242,.559,.458,.095,c,.015);
    f.box(q,.865,-.185,.441,.023,.021,'#ffffff',0);
    f.box(q,.38,-.18,.27,.105,.095,P.metal);
  }
  f.solid(0,0,span,.63,.99);
}
export function planter(b,x,z,scale=1,ry=0){
  const g=scale;
  b.contact(x,z,.391*g,.391*g,.137*g,.31,.005,true);
  // 底圈直接貼地。盆身不另擴大描邊，以免低角度露出兩道尖角。
  b.add('pot',x,.254*g,z,.56*g,.508*g,.56*g,'#a05943');
  b.add('pipe',x,.013*g,z,.396*g,.026*g,.396*g,'#714235');
  b.add('pipe',x,.51*g,z,.598*g,.088*g,.598*g,'#e5b87b',.007);
  // 土面與盆口齊高，留 1 mm 給深度緩衝，葉根仍埋入土中。
  b.add('pipe',x,.549*g,z,.51*g,.012*g,.51*g,'#514438');
  for(let i=0;i<8;i++){
    const a=ry+i*2.4,px=Math.sin(a),pz=Math.cos(a),l=(.74+(i%3)*.145)*g;
    b.add('leaf',x+.21*g*px,.49*g+l*.43,z+.21*g*pz,.26*g,l,.14*g,['#387153','#558352','#80a754','#326b57'][i%4],.005,a,.22+i%3*.18);
  }
  b.solid(x,z,.57*g,.57*g,1.34*g);
}

export function extinguisher(b,x,z,ry,label=true,rise=0){
  const f=frontage(b,x,z,ry),[cx,cz]=f.xy(0,.127),black='#2f303e';
  // 17:08 的兩對紅瓶懸掛在金屬架上，留出牆腳。其他樓層採落地托盤。
  if(rise){
    f.box(0,rise+.603,.018,.091,.279,.073,P.frame,0);
    f.box(0,rise+.645,.092,.082,.044,.154,P.metal,0);
  }else b.contact(cx,cz,.221,.221,.069,.252,.004,true);
  b.add('pipe',cx,rise+.36,cz,.216,.593,.216,'#bb2a31',.007);
  b.add('pipe',cx,rise+.659,cz,.183,.052,.183,'#a42c31');
  b.add('pipe',cx,rise+.047,cz,.229,.094,.229,rise?'#862530':'#592f34');
  f.box(0,rise+.392,.231,.145,.26,.014,'#fff5d9',0);
  f.plate(0,rise+.486,.239,.144,.068,'#ecbf5d');
  f.text('ABC',0,rise+.486,.242,.124,.048,'#462e33');
  f.plate(0,rise+.353,.24,.113,.144,'#a42031');
  f.panel([[-.033,rise+.321],[-.016,rise+.408],[.027,rise+.375],[.034,rise+.321],[0,rise+.302]].reverse(),.242,'#ffd784');
  f.panel([[-.019,rise+.308],[.009,rise+.364],[.021,rise+.308]].reverse(),.244,'#fffbda');
  f.box(0,rise+.711,.122,.056,.092,.06,P.metal,0);
  f.box(.019,rise+.749,.131,.184,.027,.047,black,0);
  f.box(.039,rise+.779,.131,.161,.026,.042,black,0,.214);
  f.box(-.072,rise+.724,.132,.117,.031,.034,black,0,.22);
  f.box(-.128,rise+.676,.132,.033,.092,.037,black,0,-.132);
  f.box(-.132,rise+.524,.132,.032,.251,.037,black,0,.013);
  f.box(-.136,rise+.341,.132,.052,.13,.053,black,0,-.057);
  f.plate(-.027,rise+.746,.16,.028,.032,'#f8cb40');
  if(label){
    f.box(0,1.42,-.029,.359,.118,.156,'#8c2927',0);
    f.sign('滅火器',0,1.42,.067,.46,.18,'#b73338');
  }
  f.solid(0,.117,.33,.256,.85+rise,rise);
}
export function drink(b,x,z,ry){
  const f=frontage(b,x,z,ry);
  f.contact(0,.315,.693,.625,.117,.239);
  f.box(0,.695,.32,.69,1.39,.615,'#899392',.017);
  f.box(0,1.37,.34,.706,.34,.65,P.frame,.016);
  f.plate(0,1.44,.671,.298,.087,'#1c3445');
  f.text('飲用水',0,1.44,.675,.258,.072,'#83f0d1');
  f.box(0,1.017,.637,.585,.397,.055,'#434654');
  f.box(0,.81,.702,.6,.052,.24,P.metal);
  const [a,d]=f.xy(0,.744);
  b.quad(a,.837,d,.545,.14,'#394353',ry,-SIDE);
  for(let i=-3;i<=3;i++){
    const [p,q]=f.xy(i*.073,.742);
    b.quad(p,.839,q,.016,.14,'#939d9d',ry,-SIDE);
  }
  for(const [u,c,t] of [[-.176,'#ad3329','熱'],[0,'#f1ecd3','溫'],[.176,'#3a6ca0','冰']]){
    f.box(u,1.285,.683,.121,.089,.06,c,.003);
    f.text(t,u,1.285,.717,.094,.074,u?'#fff9e3':P.ink);
    f.box(u,1.166,.7,.055,.092,.124,P.metal,0);
    f.box(u,1.11,.74,.052,.049,.05,'#b2b6b0',0);
    f.plate(u,1.11,.767,.035,.017,c);
  }
  f.plate(0,.706,.632,.589,.006,'#424e5a');
  for(let j=0;j<4;j++)f.plate(0,.147+j*.026,.632,.445,.013,'#434e59');
  f.solid(0,.399,.712,.86,1.56);
}
// 海報取材自玩家能做的事，不把遊戲活動冒充學校公文。
// 依每層公告欄的製作順序列出由左到右的圖號，中間的大張呼應附近能玩的事。
// 走廊中的小提示和遊戲其他地區一樣，按互動鍵就能讀，不影響集章順序。
const boards={
  2:[
    ['91','穿過大廳找八角門，去吧檯配一盤菜。'],
    ['320','海報上有兩尾錦鯉，中庭池裡能喚來幾尾？'],
    ['0a32','過了左後梯，找紅色飲料機抽茶籤。'],
  ],
  3:[
    ['823','下到二樓，去中庭喚喚池裡的錦鯉。'],
    ['481','轉身到住宿組，翻出一對鑰匙。'],
    ['7486','寄給住宿組的信，五樓該投哪一格？'],
    ['2486b3','往後梯走，找住宿組櫃檯玩翻翻牌。'],
  ],
  4:[
    ['23b','往課務組走，先去陽台上天井觀察課。'],
    ['325','會議室對面有陽台，試著找錦鯉池。'],
    ['4312','通識中心和陽台，兩站合蓋一枚章。'],
    ['52438','上五樓找木信櫃，有封信要給通識中心。'],
  ],
  5:[
    ['743','沿後廊找文書組，右邊就有木信櫃。'],
    ['846','走到後廊左轉，三封信等你分。'],
    ['6314','走到小陽台，找找天井對面的另一半。'],
    ['3625','想把天井畫進卡片？七樓創意屋有畫筆。'],
  ],
  6:[
    ['345','五樓文書組旁，三封信要分給誰？'],
    ['451','沿這側往正門走，找秘書處排剪報。'],
    ['31564','秘書處的三張剪報，《傳承》排第幾？'],
  ],
  7:[
    ['632','在陽台挑個景，回前廊創意屋畫下來。'],
    ['726','走過國合處，到前廊蓋個錦鯉圖章。'],
    ['236157','在格窗前畫一筆，集滿八枚章，帶走你的明信片。'],
  ],
  8:[
    ['471','轉身找綠牌 160812，把話傳下去。'],
    ['731','往教發中心走，先到小陽台俯瞰天井。'],
    ['64713','沿左廊找英語中心，把三個單字排成一句。'],
    ['170b46','想回廣場？搭後側電梯到二樓。'],
    ['374862','五樓分信時，哪封信要送到頂樓？'],
  ],
};
export function flier(f,u,y,v,w,i){
  const art=surface('環廊海報',624,332,scenes);
  f.plate(u,y,v,w,1.39*w,'#fff4d3');
  f.plate(u,y+.143*w,v+.002,w,1.064*w,art,printUV(i));
  f.text(prints[i],u,y-.542*w,v+.005,w*.9,.285*w,P.ink);
}
export function notice(b,x,z,ry,w=1.52,c='#26564f',floor=2){
  const f=frontage(b,x,z,ry);
  f.box(0,1.58,-.051,w,1.14,.184,'#ceb38a',0);
  // 深色嵌條繞過四邊。牆厚不一，背面描邊一旦埋牆，斜看會剩兩個尖角。
  f.box(0,1.58,.033,w+.016,1.156,.008,P.ink,0);
  f.box(0,1.58,.043,w-.075,1.07,.048,c);
  const list=b.notices??=[];
  const [row,hint]=boards[floor][list.length];
  const items=Array.from(row,ch=>parseInt(ch,16));
  const count=items.length,main=Math.floor((count-1)*.5);
  list.push({x,z,nx:Math.sin(ry),nz:Math.cos(ry),half:w*.5,hint,main,items});
  const slot=(w-.112)/(count+.27);
  let left=-(w-.112)*.5;
  for(let j=0;j<count;j++){
    const theme=items[j],lead=j===main,dir=(theme+j+floor)%3;
    const span=slot*(lead?1.27:1);
    const u=left+span*.5,sz=(span-.031)*(lead?1:[1,.94,.89][dir]);
    const y=1.58+(lead?.036:[-.044,.052,-.069][dir]);
    flier(f,u,y,.071,sz,theme);
    if(lead){
      f.plate(u,y+sz*.676,.077,.096,.034,'#a03228');
      f.plate(u,y+sz*.676+.017,.079,.044,.023,'#fac75f');
    }else f.plate(u,y+sz*.657,.077,.022,.022,theme%2?'#992f2d':'#2c3f4e');
    left+=span;
  }
  // 鋁製紙槽沿木框兜住下緣，不擋圖文。
  f.box(0,1.059,.065,w-.042,.05,.076,'#a88a61',0);
}

// 木門有窄玻璃、銀色門把及凸出的綠底指示牌。僅在有來源時加上房號。
export function door(b,x,z,ry,name='',number='',options={}){
  const {double=true,wood='#ab7855',color=P.green,tall=false,slit=true,latch=true,width=double?1.83:1.03}=options;
  const f=frontage(b,x,z,ry);
  f.box(0,1.15,.029,width+.175,2.3,.123,'#433932',.016);
  const leaf=double?width/2:width;
  for(let k=0;k<(double?2:1);k++){
    const u=double?(k-.5)*leaf:0;
    f.box(u,1.109,.112,leaf-.019,2.211,.067,wood,.007);
    f.box(u,.088,.151,leaf-.029,.115,.017,'#886449',0);
    if(slit){
      const sx=u+(double&&k?1:-1)*leaf*.23;
      const sy=options.longGlass?1.295:1.53,sh=options.longGlass?1.621:1.057;
      f.box(sx,sy,.15,.21,sh,.043,P.frame);
      f.box(sx,sy,.18,.145,sh-.073,.021,'#b8d1d1',0);
    }else for(const y of [.62,1.74])f.box(u,y,.151,leaf-.14,.012,.017,'#896750',0);
    if(k===0&&latch){
      const offset=u+leaf*.34;
      f.box(offset,1.008,.178,.064,.19,.067,'#a78c58');
      f.box(offset-.048,1.025,.231,.166,.036,.048,'#e8d49f');
    }
  }
  f.solid(0,.113,width+.1,.214,2.32);
  if(!name)return;
  const size=Math.min(3.02,Math.max(1.45,[...name].length*.228+.2)),y=tall?2.64:2.533;
  f.sign(name,0,y,.021,size,.36,color);
  if(number||options.flag){
    // 側牌的字區全部留在門框外。門楣較長時，固定臂跟著外移。
    const pt=Math.max(width*.5+.172,size*.5+.172);
    f.box(pt,2.146,.142,.049,.123,.329,P.frame,0);
    if(options.bilingual){
      f.box(pt,2.179,.688,.054,.402,.8,'#214734');
      f.screen(pt,.539,.066,1.113,.424,1.967);
      for(const dir of [-1,1]){
        const [xx,zz]=f.xy(pt+.037*dir,.688);
        const sign=frontage(b,xx,zz,ry+dir*SIDE);
        sign.plate(0,2.284,0,.762,.131,'#fff0cb');
        sign.text(number,0,2.284,.007,.696,.136,'#1a3c30');
        sign.text(name,0,2.166,0,.745,.101,'#fff6db');
        sign.text(options.bilingual,0,2.072,0,.735,.082,'#fff6db');
      }
    }else{
      const [px,pz]=f.xy(pt,.563);
      f.box(pt,2.147,.563,.054,.318,.556,color);
      f.overhang(pt,.416,.054,.852,1.984);
      const txt=number||options.flag;
      for(const dir of [-1,1])b.text(txt,px+Math.cos(ry)*.037*dir,2.147,pz-Math.sin(ry)*.037*dir,.51,.18,ry+dir*SIDE,'#ffffff');
    }
  }
  const [px,pz]=f.xy(0,1.38);
  b.stations.push({name,number,x:px,z:pz,ry});
}
