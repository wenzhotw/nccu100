// 由原作 law-school/index 拆出室外構件，安裝點與比例見 adapt.js。
import * as THREE from 'three';
import { scene } from '../src/core/engine.js';
import { GRAD, basic, block, canvasTex, plane, toon } from '../src/render/kit.js';
import {solar, condenser} from './solar.js';
const LAW = { x:0,z:0 };
const L = 54;          // 東西長
const D = 16;          // 南北寬
const GROUND = 4.5;    // 一樓高度
const BAND = 11.8;     // 白色挑出厚板的頂面高度（二三樓玻璃帷幕在它下面）
const TOP = 26.8;      // 主體頂面（屋頂板在上面）
const FLOOR = 3;       // 上面五層的樓高
const FRAME_CENTER = 4.42, FRAME_TOP = 24.06;

// 入口台階（北面）
const STEP = { lx: -4, w: 9 };

const COL = {
  wall: '#707885', dark: '#424958', white: '#efefea', fin: '#deaa77',
};

// 依原版照片 west-end-corner、entrance-north 和 aerial-northwest 分開畫三面。
// 尺寸採本館的局部公尺。玻璃橫檔落在每層上緣，格柵背後留出無窗跨。
function facade(side) {
  const west=side==='west',north=side==='north',span=west?D:L;
  const t=canvasTex(west?384:1024,512,(g,w,h)=>{
    const sy=h/(TOP-GROUND);
    g.setTransform((west||north?1:-1)*w/span,0,0,-sy,w/2,TOP*sy);
    const fill=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x-a/2,y,a,b)};
    function pane(x,y,a,b,n=2){
      fill(x,y,a,b,'#343d49');
      const pitch=(a-.09)/n;
      for(let i=0;i<n;i++){
        const u=x+(i-(n-1)/2)*pitch;
        fill(u,y+.09,pitch-.086,b-.18,i%2?'#8299a9':'#94a9b5');
        fill(u,y+b-.44,pitch-.086,.36,'#5a7181');
        fill(u,y+b-.53,pitch-.086,.09,'#343d49');
        fill(u,y+b-.65,pitch-.086,.11,'#adc0ca');
      }
    }
    fill(0,GROUND,span,TOP-GROUND,COL.wall);
    if(west){
      for(let i=0;i<7;i++){
        const y=i<2?GROUND+.42+i*3.3:BAND+(i-2)*FLOOR;
        for(const z of [-5.31,-4.09,-1.89,-.15])pane(-z,y+.5,.82,1.93,1);
        if(i<6)pane(-FRAME_CENTER,y+.36,5.46,2.23,5);
      }
      return
    }
    for(let row=0;row<5;row++){
      const y=BAND+row*FLOOR;
      for(let i=0;i<16;i++){
        const x=-25.5+i*3;
        if(north){
          if((row===1&&[3,10,13].includes(i))||(row===2&&i===5))continue;
          pane(x,y+.56,2.06,1.89);
        }else if(row===3&&i<7){
          pane(x,y+.21,3.02,2.58,3);
        }else if(row>=2||i<10){
          pane(x,y+.46,2.24,2.03);
        }
      }
    }
    for(let row=0;row<7;row++){
      const y=row<2?5.41+row*3.22:BAND+.51+(row-2)*FLOOR;
      for(const x of north?[22.1,23.38]:[22.1,23.38,25.2,26.32])pane(x,y,.83,1.96,1);
      if(row<2)for(const x of [-25.5,-22.5,19.5])pane(x,y,1.95,1.96);
    }
  });
  return new THREE.MeshToonMaterial({map:t,gradientMap:GRAD});
}

// 入口上方兩層帷幕，深色開扇、霧玻璃腰帶和透明氣窗各自分格。
function curtainTex(){
  return new THREE.MeshToonMaterial({gradientMap:GRAD,map:canvasTex(256,256,(g,w,h)=>{
    g.fillStyle='#354252';g.fillRect(0,0,w,h);
    for(let i=0;i<4;i++){
      const x=3+64*i;
      for(const [y,a,c] of [[3,37,'#627988'],[45,28,'#8296a1'],[78,44,'#c4d7da'],
        [127,42,'#b2cbd2'],[174,56,'#566d7e'],[235,19,'#9dbac2']]){
        g.fillStyle=c;g.fillRect(x,y,58,a);
        g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x,y,58,3)
      }
      if(i%2){
        g.strokeStyle='#333d4b';g.lineWidth=4;g.strokeRect(x+4,177,50,49)
      }
    }
  },[10,1])});
}

/** 六面各自指定材質的方塊：順序 +x(西) -x(東) 上 下 +z(北) -z(南) */
function box6(parent, x, y, z, sx, sy, sz, mats) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mats);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}

/** 「College of LAW」白色立體字牌 */
function lawSignTex() {
  return canvasTex(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.font = '900 64px "Noto Sans TC", Arial, sans-serif';
    g.lineWidth = 10; g.strokeStyle = '#3a3d42'; g.strokeText('College of', w / 2, 62);
    g.fillStyle = '#ffffff'; g.fillText('College of', w / 2, 62);
    g.font = '900 150px Arial, sans-serif';
    g.lineWidth = 14; g.strokeText('LAW', w / 2, 172);
    g.fillText('LAW', w / 2, 172);
  });
}

export function lawParts() {
  const G = new THREE.Group();
  G.position.set(LAW.x, 0, LAW.z);
  scene.add(G);
  const W = toon(COL.white), DARK = toon(COL.dark), FIN = toon(COL.fin);

  /* 一樓：深色、往內退縮，前後各一排白柱 */
  block(0, GROUND / 2, 0, L - 3, GROUND, D - 3, DARK, 0.04, G);
  for (let lx = -L / 2 + 2; lx <= L / 2 - 2; lx += 5.5) {
    for(const s of [-1,1]){
      if(s===1&&Math.abs(lx-STEP.lx)<10)continue;
      block(lx,GROUND/2,s*7.3,.8,GROUND,.8,s===1?DARK:W,.018,G);
    }
  }
  // 影片二 01:22–01:24。從濟賢橋向東看，石碑在門的西側，館名位於一樓挑簷。
  const b=(x,y,z,w,h,d,m)=>block(x,y,z,w,h,d,m,0,G);
  const face=(x,y,z,w,h,mat,angle=0)=>{
    const m=plane(w,h,mat,0,0,0,0,angle);
    scene.remove(m);m.position.set(x,y,z);G.add(m);return m
  };
  const chrome=toon('#acb9bd'), bronze=toon('#755b3c'), window=toon('#506676');
  const entry=STEP.lx;
  b(entry,2.53,6.58,6.18,3.84,.16,'#354654');
  for(const u of [-2.5,-1.5,1.5,2.5])b(entry+u,2.36,6.676,.94,1.96,.031,window);
  for(let i=-3;i<=3;i++)b(entry+i,2.53,6.71,.058,3.84,.12,chrome);
  for(let y of [.67,1.46,3.31])b(entry,y,6.72,6.1,.072,.124,chrome);
  for(let s of [-1,1]){
    b(entry+s*.18,1.74,6.85,.065,.52,.13,chrome);
    b(entry+s*3.67,2.25,6.74,1.15,4.5,.55,DARK);
    b(entry+s*3.67,2.72,7.045,.74,.26,.043,bronze)
  }
  // 一樓文字貼在白色水平簷口上，向上接帷幕。整行排字保留自然字距。
  const name=canvasTex(768,128,(g,w,h)=>{
    g.font='italic 900 95px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#575d66';g.fillText('College of Law',w/2+4,72,w-30);
    g.fillStyle='#fffef9';g.fillText('College of Law',w/2,66,w-30)
  });
  face(entry,4.887,9.369,7.53,1.15,basic({map:name,transparent:true}));
  for(let i=-3;i<=3;i++)b(entry+2.25*i,4.075,8.88,.24,.05,.25,'#fff0c8');
  const groundWindow=basic({map:canvasTex(192,160,g=>{
    g.fillStyle='#303a45';g.fillRect(0,0,192,160);
    for(let i=0;i<4;i++){
      const x=5+i*46;
      g.fillStyle='#718896';g.fillRect(x,6,42,32);
      g.fillStyle=i%2?'#425565':'#4d626f';g.fillRect(x,43,42,111);
      g.fillStyle='#94a9b5';g.fillRect(x,43,42,5)
    }
  })});
  for(const x of [4.4,10.5,16.6,-19.7,-24]){
    face(x,2.19,6.62,3.5,2.84,groundWindow);
    b(x,.8,6.62,3.6,.13,.22,DARK)
  }
  // 街景 2025.11，深色側門與白石花台在主入口左側，均收在挑簷內。
  b(-14.3,1.8,6.57,3.6,3.6,.12,'#374149');
  for(let i=-5;i<=5;i++)b(-14.3+i*.302,1.79,6.7,.062,3.58,.12,chrome);
  for(let y of [.14,1.24,3.47])b(-14.3,y,6.7,3.58,.08,.12,chrome);
  for(let x of [-19.65,-24.0]){
    b(x,.26,7.03,3.46,.52,.89,'#cbc7bc');
    b(x,.54,7.03,3.55,.11,.96,'#eeeeea');
    for(let i=-1;i<2;i++)block(x+i, .69,7.02,1.12,.28+.08*(i+1),.68,i?'#719752':'#87ab5c',.012,G)
  }
  const H=TOP-GROUND;
  box6(G,0,GROUND+H/2,0,L,H,D,[facade('west'),DARK,toon('#cfd1cc'),DARK,facade('north'),facade('south')]);
  const curtain=curtainTex();
  for(const s of [1,-1]){
    const north=s===1;
    // 帷幕比挑簷後退一跨，北面文字挑簷與玻璃同寬。
    const base=north?5.24:5;
    face(-1.5,(base+10.9)/2,s*8.052,39,10.9-base,curtain,north?0:Math.PI);
    block(0,11.35,s*8.66,L+.2,.9,1.38,W,.033,G);
    if(north)block(-1.5,4.725,8.19,39.38,1.25,2.26,W,.031,G);
    else block(0,4.75,-8.16,L,.5,.36,W,.022,G);
    // 正面東側有密排直柵，西側以每開間一片分隔。背面另留橫向連窗。
    for(let i=0;i<=16;i++){
      const x=-27+3*i;
      if(!north&&i<7){
        b(x,16.3,-8.36,.225,9,.72,FIN);
        b(x,25.3,-8.36,.225,3,.72,FIN)
      }else b(x,(TOP+BAND)/2,s*8.36,.225,15,.72,FIN);
      if(i===16)break;
      if(north&&i<6){
        for(const d of [1,2])b(x+d,(TOP+BAND)/2,8.36,.182,15,.72,FIN)
      }else if(!north&&i>=10){
        for(const d of [1,2])b(x+d,14.8,-8.36,.182,6,.72,FIN)
      }
    }
    for(let j=1;j<=4;j++)b(-3,BAND+j*FLOOR,s*8.43,48.1,.16,.86,W);
  }

  // 02:42、03:13、03:21 的東端。中央兩跨後方是深色陽台，兩邊窗格透出白橫檔。
  const cloud=toon('#3c4655'),brass=toon('#c68850'),rail=toon('#323745');
  const side=(z,y,d,w,h,t,m)=>b(-27-d,y,z,t,h,w,m);
  side(0,15.65,.023,15.95,22.3,.046,cloud);
  for(let i=0;i<7;i++){
    const y=GROUND+i*3.17;
    side(0,y+.08,.35,6.85,.19,.67,rail);
    side(0,y+1.04,.59,6.85,.068,.1,chrome);
    for(let s of [-1,1]){
      side(s*5.71,y+.08,.31,4.51,.19,.64,W);
      side(s*5.71,y+1.63,.059,4.47,2.74,.052,window);
    }
  }
  for(let i=-10;i<=10;i++){
    const z=i*.78;
    if(Math.abs(i)>4)side(z,15.65,.285,.205,22.35,.52,FIN);
    else side(z,15.65,.77,.122,22.35,.25,brass);
  }
  for(let i=0;i<26;i++)side(-3.27+i*.261,15.65,.65,.036,22.35,.053,rail);
  // 淺灰側廊、消防紅管和散熱扇。風扇葉片與格柵合成同一小張貼圖。
  const fan=basic({map:canvasTex(96,96,g=>{
    g.fillStyle='#c6c9c8';g.fillRect(0,0,96,96);
    g.fillStyle='#515861';g.beginPath();g.arc(48,48,34,0,7);g.fill();
    g.fillStyle='#969d9f';for(let i=0;i<10;i++)g.fillRect(21,21+i*6,54,2);
    g.fillStyle='#f3eedd';g.beginPath();g.arc(48,48,6,0,7);g.fill()
  })});
  side(0,2.29,-1.45,14.45,4.47,.13,'#dbcdb5');
  for(let i=0;i<3;i++)side(-5.63+i*1.66,2.32,-1.35,1.02,2.58,.11,window);
  for(let i=0;i<4;i++)face(-25.77,2.42,1.83+i*1.13,.98,1.15,fan,-Math.PI/2);
  for(let y of [3.66,3.85])side(1.8,y,-.68,9.4,.09,.1,'#a24e3d');
  side(0,.51,.02,16,1.03,.22,DARK);
  for(let z of [-7.58,-.65,7.58])side(z,2.25,.05,.86,4.5,.31,DARK);
  /* 屋頂的白色挑出平板及下緣收邊。機房與設備在校正後的屋面座標定位。 */
  block(0, TOP + 0.45, 0, L + 2.2, 0.9, D + 2.2, W, 0.05, G);
  block(0, TOP + 0.02, 0, L + 1.8, 0.1, D + 1.8, toon('#8b8e93'), 0, G);

  // 西端朝中圖。白框收在頂層窗下，字架立在框頂和屋簷之間。
  const west=L/2,frameW=6.95,frameH=FRAME_TOP-GROUND;
  for(const s of [-1,1]){
    const z=FRAME_CENTER+s*(frameW/2-.36);
    block(west+.53,GROUND+frameH/2,z,1.1,frameH,.72,W,.032,G)
  }
  for(const y of [GROUND+.39,FRAME_TOP-.39])
    block(west+.53,y,FRAME_CENTER,1.1,.78,frameW,W,.031,G);
  for(const y of [12.77,18.77])
    block(west+.89,y,FRAME_CENTER,1.9,2,4.44,FIN,.024,G);
  for(const z of [2.18,4.4,6.62])b(west+.59,(FRAME_TOP+TOP)/2,z,.12,TOP-FRAME_TOP,.12,DARK);
  face(west+.78,(FRAME_TOP+TOP)/2,FRAME_CENTER,5.98,2.86,
       basic({map:lawSignTex(),transparent:true,depthWrite:false}),Math.PI/2);
  block(west+.81,11.43,-3.79,1.69,.51,9.11,W,.024,G);
  block(west+.81,4.87,-3.79,1.69,.74,9.11,W,.024,G);
  b(west+1.57,5.75,-3.79,.08,1,8.98,basic({color:'#97c7d0',transparent:true,opacity:.52}));
  b(west+1.58,6.29,-3.79,.09,.087,8.98,chrome);
  for(let i=0;i<=6;i++)b(west+1.58,5.76,.7-i*1.5,.071,1.05,.065,chrome);
  // 端牆底層的格柵和後退的柱腳。
  b(25.54,2.49,3.95,.11,2.25,4.61,'#273442');
  b(22.78,2.49,6.59,5.41,2.25,.135,'#273442');
  for(let i=0;i<=14;i++){
    b(25.65,2.49,1.78+i*.31,.135,2.25,.077,rail);
    b(20.17+i*.367,2.49,6.75,.088,2.25,.163,rail)
  }
  for(const y of [1.38,2.57,3.58]){
    b(25.65,y,3.95,.135,.084,4.61,cloud);
    b(22.78,y,6.75,5.41,.084,.164,cloud)
  }
  // 由環山三道沿四維道向東，直書院名在向北的灰牆轉角。
  const vertical=canvasTex(145,512,(g,w,h)=>{
    g.font='900 126px "Noto Serif TC","Songti TC",serif';g.textAlign='center';g.textBaseline='middle';
    for(const [i,t] of [...'法學院'].entries()){
      g.fillStyle='#334150';g.fillText(t,w/2+4,h*(i+.5)/3+4);
      g.fillStyle='#efefea';g.fillText(t,w/2,h*(i+.5)/3)
    }
  });
  face(25.42,20.55,8.08,1.89,6.67,basic({map:vertical,transparent:true}));

  // 四級磨石子台階，兩側斜扶手。門口的石牆鑄字朝向四維道延伸段。
  const run=.355, start=10.45;
  for(let i=0;i<4;i++){
    const h=.15*(i+1),z=start-(i+.5)*run;
    block(entry,h/2,z,STEP.w,h,run,i%2?'#aaa9a5':'#b6b7b1',.01,G);
    b(entry,h-.018,z+run/2,STEP.w,.027,.05,W)
  }
  b(entry,.3,7.78,STEP.w,.6,2.5,'#bdbdb5');
  for(let s of [-1,1]){
    const x=entry+4.2*s;
    for(let i=0;i<3;i++)b(x,.54+.23*i,10.26-i*.63,.059,.92,.059,chrome);
    b(x,1.24,9.62,.071,.071,1.61,chrome).rotation.x=Math.atan2(.46,1.26);
    b(x,1.47,8.56,.072,.072,.75,chrome)
  }
  const stoneX=entry+8.08;
  block(stoneX,1.3,10.14,7,2.6,.55,'#ded8cb',.018,G);
  const plate=canvasTex(768,288,(g,w,h)=>{
    g.clearRect(0,0,w,h);
    for(let i=0;i<4;i++){
      g.fillStyle='#aea89e';if(i)g.fillRect(w*i/4,0,1,h);
      for(let x of [15,177])for(let y of [21,48,241,268]){
        g.fillStyle='#8d887e';g.beginPath();g.arc(i*192+x,y,2.6,0,7);g.fill()
      }
    }
    g.font='900 144px "BiauKai","Kaiti TC","Songti TC",serif';g.textAlign='center';
    const cast='#89603d';
    for(let i=0;i<3;i++){
      const x=306+i*142,t='法學院'[i];
      g.fillStyle='#302e29';g.fillText(t,x+6,200);
      g.fillStyle='#48372a';g.fillText(t,x+3,197);
      g.fillStyle=cast;g.fillText(t,x,193)
    }
  });
  face(stoneX,1.3,10.431,6.95,2.58,basic({map:plate,transparent:true}));
}

// 空拍 4。從院名端朝東看，左為小片光電與冷凝機列，右為沿溪側長條植栽。
export function lawRoof(k,topScale){
  const y=(TOP+.9)*topScale;
  const stone='#535965',trim='#e4e5de';
  k.box(188.48,y+.064,-27.64,50.91,.13,20.42,'#b7bab1');
  k.box(188.48,y+.19,-20.69,48.89,.14,5.89,'#9da85e');
  for(const z of [-37.68,-23.74,-17.6]){
    k.box(188.48,y+.56,z,50.93,1.09,.23,stone,.018);
    k.box(188.48,y+1.12,z,51.08,.09,.32,trim);
  }
  for(const x of [163.13,213.83])k.box(x,y+.56,-27.64,.23,1.09,19.84,stone,.018);
  k.box(164.45,y+1.25,-31.43,2.4,2.5,11.98,stone,.036);
  k.box(164.45,y+2.54,-31.43,2.56,.11,12.03,trim);
  solar(k,174.02,y+.129,-34.11,13.95,5.11,.48);
  for(const x of [171.55,181.83]){
    k.box(x,y+.65,-27.53,6.5,1.08,4.56,stone,.028);
    const cap=k.cyl(x,y+1.87,-27.53,.16,1,1.4,'#5287b8',.021,4);
    cap.scale.set(6.99/Math.SQRT2,1.4,5/Math.SQRT2);
    cap.rotation.y=Math.PI/4;
  }
  for(let i=0;i<4;i++){
    const x=184.12+i*3.87;
    for(const z of [-35.23,-33.77,-32.31])condenser(k,x,y+.129,z);
    k.box(x,y+.32,-30.7,.16,.15,1.97,'#d4d8d1');
  }
  k.box(191.57,y+.32,-29.76,15.1,.15,.18,'#d4d8d1');
}
