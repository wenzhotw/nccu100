// 由原作 law-school/index 拆出室外構件，安裝點與比例見 adapt.js。
import * as THREE from 'three';
import { scene } from '../src/core/engine.js';
import { GRAD, basic, block, canvasTex, hText, plane, toon } from '../src/render/kit.js';
import {solar, condenser} from './solar.js';
const LAW = { x:0,z:0 };
const L = 54;          // 東西長
const D = 16;          // 南北寬
const GROUND = 4.5;    // 一樓高度
const BAND = 11.8;     // 白色挑出厚板的頂面高度（二三樓玻璃帷幕在它下面）
const TOP = 26.8;      // 主體頂面（屋頂板在上面）
const FLOOR = 3;       // 上面五層的樓高
const FIN_FROM = -L / 2, FIN_TO = L / 2 - 12;   // 有橘色格柵的範圍（西端 12 公尺是素面灰牆）

// 入口台階（北面）
const STEP = { lx: -4, w: 9 };

const COL = {
  wall: '#666a71', dark: '#43464c', white: '#efefea', fin: '#d4915a', glass: '#a9c2cc', stone: '#c9cac5',
};

/** 灰牆＋窗戶，一格 = 3 公尺寬、一層樓高 */
function windowTex(rx, ry, offY) {
  const t = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = COL.wall; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2f3237'; g.fillRect(22, 34, 84, 66);
    g.fillStyle = '#8fa6b2'; g.fillRect(28, 40, 34, 54); g.fillRect(66, 40, 34, 54);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(28, 40, 34, 10);
  }, [rx, ry]);
  t.offset.y = offY || 0;
  return new THREE.MeshToonMaterial({ map: t, gradientMap: GRAD });
}

/** 二三樓的玻璃帷幕：深色窗框格子 */
function curtainTex(rx, ry) {
  const t = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#9db8c1'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 0, w, 30);
    g.fillStyle = '#34363b';
    for (let x = 0; x <= w; x += 32) g.fillRect(x - 3, 0, 6, h);
    for (let y = 0; y <= h; y += 42) g.fillRect(0, y - 3, w, 6);
  }, [rx, ry]);
  return new THREE.MeshToonMaterial({ map: t, gradientMap: GRAD });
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
  b(entry,2.53,6.58,6.18,3.84,.16,window);
  for(let i=-3;i<=3;i++)b(entry+i,2.53,6.71,.058,3.84,.12,chrome);
  for(let y of [1.64,3.31])b(entry,y,6.72,6.1,.072,.124,chrome);
  for(let s of [-1,1]){
    b(entry+s*.18,1.74,6.85,.065,.52,.13,chrome);
    b(entry+s*3.67,2.25,6.74,1.15,4.5,.55,DARK);
    b(entry+s*3.67,2.72,7.045,.74,.26,.043,bronze)
  }
  b(entry,4.64,8.23,16.36,.85,2.66,W);
  const name=basic({map:hText('College of Law','#ffffff','900 88px Arial, sans-serif',1024,132,49),transparent:true});
  const shadow=basic({map:hText('College of Law','#706d67','900 88px Arial, sans-serif',1024,132,49),transparent:true});
  face(entry+.038,4.62,9.57,8.5,1.04,shadow);
  face(entry,4.664,9.61,8.5,1.04,name);
  for(let i=-3;i<=3;i++)b(entry+2.25*i,4.205,8.88,.24,.05,.25,'#fff0c8');
  for(const x of [4.4,10.5,16.6,-19.7,-24]){
    b(x,2.19,6.57,3.5,2.84,.084,curtainTex(1,1));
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
  /* 主體（二樓到頂樓）：灰牆＋窗戶 */
  const H = TOP - GROUND, ry = H / FLOOR, off = Math.ceil(ry) - ry;
  const longWall = windowTex(L / 3, ry, off), endWall = windowTex(D / 3, ry, off);
  const ROOFC = toon('#cfd1cc');
  box6(G, 0, GROUND + H / 2, 0, L, H, D, [toon(COL.dark), endWall, ROOFC, DARK, longWall, longWall]);

  /* 二三樓玻璃帷幕（南北兩面，格柵段）與上方白色挑出厚板 */
  const cw = FIN_TO - FIN_FROM, cmid = (FIN_TO + FIN_FROM) / 2;
  [1, -1].forEach(s => {
    block(cmid, (GROUND + BAND - 0.9) / 2 + 0.2, s * (D / 2 + 0.06), cw, BAND - 0.9 - GROUND - 0.4, 0.1, curtainTex(cw / 4, 2), 0, G);
    block(0, BAND - 0.45, s * (D / 2 + 0.45), L + 0.2, 0.9, 0.9, W, 0.03, G);
    block(0, GROUND + 0.25, s * (D / 2 + 0.15), L, 0.5, 0.3, W, 0, G);
  });

  /* 上面五層：白色橫線板＋橘色直格柵（用 InstancedMesh，手機比較順） */

  const fins = [];
  for (let lx = FIN_FROM + 0.8; lx <= FIN_TO - 0.4; lx += 1.6) [1, -1].forEach(s => fins.push([lx, s]));
  for(const [lx,s] of fins)block(lx,(BAND+TOP)/2,s*(D/2+.35),.28,TOP-BAND,.7,FIN,0,G);

  [1, -1].forEach(s => {
    for (let y = BAND + FLOOR; y < TOP - 0.1; y += FLOOR) block(cmid, y, s * (D / 2 + 0.4), cw, 0.25, 0.8, W, 0, G);
  });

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

  /* 西端：白色大框（北半部）、框內兩個橘色凸盒、框頂字牌 */
  const ex = L / 2 + 0.45, f0 = 0.2, f1 = 7.6;
  [f0, f1].forEach(lz => block(ex, (GROUND + TOP + 2.4) / 2, lz, 0.9, TOP + 2.4 - GROUND, 1, W, 0.03, G));
  block(ex, TOP + 1.9, (f0 + f1) / 2, 0.9, 1, f1 - f0 + 1, W, 0.03, G);
  block(ex, GROUND + 0.5, (f0 + f1) / 2, 0.9, 1, f1 - f0 + 1, W, 0.03, G);
  block(L / 2 + 0.05, (GROUND + TOP) / 2, (f0 + f1) / 2, 0.1, TOP - GROUND, f1 - f0 - 1, windowTex(2, ry, off), 0, G);
  [14.5, 20.5].forEach(y => block(L / 2 + 0.7, y, (f0 + f1) / 2, 1.4, 2.4, 4.6, FIN, 0.03, G));
  const sign = plane(8, 4, basic({ map: lawSignTex(), transparent: true, depthWrite: false }), 0, 0, 0, 0, Math.PI / 2);
  scene.remove(sign); sign.position.set(ex + 0.1, TOP + 4.6, (f0 + f1) / 2); G.add(sign);
  // 西端南半部：二樓的玻璃欄杆陽台
  block(L / 2 + 1, GROUND + 0.6, -4, 2, 0.15, 7.6, W, 0, G);
  block(L / 2 + 1.95, GROUND + 1.15, -4, 0.08, 1, 7.6, basic({ color: '#7fc8c4', transparent: true, opacity: 0.55 }), 0, G);

  // 四級磨石子台階，兩側斜扶手。門口的石牆鑄字朝向四維道延伸段。
  const run=.355, start=10.45;
  for(let i=0;i<4;i++){
    const h=.15*(i+1),z=start-(i+.5)*run;
    b(entry,h/2,z,9,h,run,i%2?'#b8b7b1':'#c6c6bf');
    b(entry,h-.018,z+run/2,9,.027,.05,W)
  }
  b(entry,.3,7.78,9,.6,2.5,'#cccac3');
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
    const cast=g.createLinearGradient(270,170,650,67);
    for(const [p,color] of [[0,'#584139'],[.35,'#755239'],[.53,'#a0754b'],[.67,'#68482d'],[1,'#c49564']])cast.addColorStop(p,color);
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
