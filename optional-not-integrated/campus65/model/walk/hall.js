import {siweiDoors,libraryDoors,lion} from './adapt.js';
import campus from './base.json';
/** 獨立示範區，四維堂與中正圖書館。底圖已依四維道旋轉，單位是遊戲公尺。 */
import { DoubleSide, PlaneGeometry } from 'three';

const N = Math.PI, title = '"Noto Serif TC","Songti TC",serif';
const ivory = '#eee9dc', sill = '#cbc1ab', steel = '#a9b6b5', slate = '#485766';
const sides = [-1, 1];

function glazing(g, w, h, nx, ny, blinds = false) {
  const u = w / nx, v = h / ny;
  g.fillStyle = '#e3e6df';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const x = i*u + 2, y = j*v + 2;
    g.fillStyle = ['#628698','#54768a','#7191a0','#587784'][(i+2*j)%4];
    g.fillRect(x, y, u-4, v-4);
    g.fillStyle = '#ceeeef55';
    g.beginPath();
    g.moveTo(x,y+v*.53); g.lineTo(x+u-4,y+v*.16);
    g.lineTo(x+u-4,y+v*.34); g.lineTo(x,y+v*.71);
    g.fill();
    if (blinds && !j) {
      g.fillStyle = '#e6d4ad';
      g.fillRect(x, y, u-4, v*[.23,.42,.06,.12,.37,.22][i%6]);
    }
  }
}

// 第二段 14:17 左邊是言論自由牆，14:38 右邊是深綠底的花圃解說板。
function hallBoards(k,open){
 return k.paint(768,192,(g,w,h)=>{
  const rect=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const circle=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*N);g.fill()};
  if(open){
   rect('#e0d0b4',0,0,w,h);
   g.textAlign='center';g.textBaseline='middle';g.font='900 26px '+title;
   [...'言論自由牆'].forEach((s,i)=>{
     const u=w/2+(i-2)*66;
     circle('#ad5343',u,22,19);circle('#fae8b5',u,22,17);g.fillStyle='#53483f';g.fillText(s,u,22)
   });
   for(let i=0;i<10;i++){
    const c=['#db755f','#558aa6','#8d9c60','#c9a664'][i%4];
    g.save();g.translate(49+i*73,110+28*Math.sin(i*5));g.rotate(Math.sin(i*3.32)*.18);
    rect('#b8a482',-17,-23,42,55);rect('#f6efd9',-20,-25,42,55);
    rect(c,-17,-21,35,10);circle(c,-6,-1,6);
    for(let j=0;j<4;j++)rect('#857b74',-15,9+j*4,32-j*4,2);
    rect('#f2c852',-7,-28,12,6);g.restore()
   }
  }else{
   rect('#386449',0,0,w,h);
   for(let j=0;j<150;j++)circle(j%3?'#508254':'#3a7654',(33.35*j)%w,(43.2*j)%h,6+j%7);
   for(let j=0;j<11;j++){
    const x=86+(j%6)*118+(j<6?0:53),y=46+(j%2)*9+(j<6?0:92);
    g.save();g.translate(x,y);g.rotate(.4*Math.cos(j));
    for(let i=0;i<5;i++){g.rotate(2*N/5);circle(i%2?'#ec7791':'#df5e83',13,5,15)}
    circle('#f1c777',0,0,6);g.restore();
    for(let i=0;i<4;i++)rect('#c0c68b',x+34,y-17+i*7,32-(i%2)*7,2)
   }
  }
 })
}

// 影片二 14:24–14:35。保留原門框並按每扇窗格縮放彩字，辨識不清處用簡化圖案。
function hallDoor(k){
 const {plane:P,box:B,paint,wall:W,near}=k;
 const mat=paint(256,64,(g,w,h)=>{
   g.fillStyle='#3d4449';g.fillRect(0,0,w,h);
   for(let i=0;i<64;i++){g.fillStyle='#282f37';g.fillRect(i*4,0,1.2,h)}
 });
 k.flat(49,.132,-26.63,6.79,1.09,mat);
 const brush=[' 華為堂',' 形而上',' 美藝形','而生 的',' 意識 ','書   '];
 for(let i=0;i<3;i++){
   const x=49+(1-i)*2.68*.792;
   const art=paint(256,384,g=>{
     g.textAlign='center';g.textBaseline='middle';
     for(let col=0;col<2;col++)for(let j=0;j<5;j++){
       const t=brush[2*i+col][j-1],u=64+col*128,v=37+j*77;
       g.save();g.translate(u,v);g.rotate(.16*Math.cos(i+j*3.1));
       g.fillStyle=['#efbecd','#ed96b1','#b5cded','#cee0f3','#abdfdc','#cef3ee'][i*2+col];
       if(t){g.font='700 '+(48+Math.round(Math.cos(j*3)*5))+'px "Kaiti TC","BiauKai",serif';g.fillText(t,0,0)}
       else if(col===1){g.beginPath();g.arc(0,0,9,0,2*N);g.fill()}
       g.restore()
     }
   },false,true);
   P(x,1.216,-26.157,1.725,1.922,art,N);
   const lower=paint(192,256,g=>{
    g.textAlign='center';g.textBaseline='middle';g.font='bold 24px "Kaiti TC","BiauKai",serif';
    for(let j=0;j<7;j++)for(let l=0;l<2;l++){
      g.fillStyle=['#efbad3','#f3e6a8','#d5eaff','#bfdeda'][(i+j+l)%4];
      if((i*3+j+l)%4)g.fillText(brush[(i+j+l)%6][(j+l)%4],48+l*96,(j+.5)*256/7)
    }
   },false,true);
   P(x,4.913,-26.386,1.73,3.341,lower,N);
   for(let s of sides){
    const u=x+s*.145;
    B(u,1.18,-26.212,.036,.27,.038,'#d2d1c2');
    for(let t of sides)B(u,1.18+t*.144,-26.172,.039,.037,.137,'#c1c7be')
   }
 }
 // 左柱旁的紅色急救設備和西側兩方石牌。
 B(52.61,.797,-26.703,.308,1.592,.168,'#c13e3d',.009,.043);
 W(52.61,-26.703,.31,.17);
 B(52.61,1.177,-26.79,.419,.434,.216,ivory,.008,.031);
 P(52.61,1.186,-26.909,.307,.321,k.text('AED','#d33a3c','#fff4de',132,96),N);
 P(52.61,.765,-26.796,.264,.266,k.text('急救','#d8eee9',slate,126,98),N);
 B(43.85,1.43,-26.461,.279,.506,.035,'#4b4141',.007);
 B(43.85,.626,-26.461,.433,.607,.035,'#d7d6ce',.007);
 near(56,()=>{
   for(let s of sides){
     B(49+s*7.13,3.325,-25.06,.822,.608,.52,'#e2e1d5',.014,.046);
     k.cyl(49+s*7.13,3.32,-25.341,.242,.242,.055,'#748184',0,12).rotation.x=N/2;
     for(let i=0;i<4;i++)B(49+s*7.13,3.158+i*.112,-25.378,.396,.021,.021,ivory)
   }
 });
}

// 校門斜空拍可見門廳的分格平頂，主堂向後另起一道低坡雙斜屋頂。
function hallRoof(k,cx,stone) {
  const {box,paint}=k;
  const deck='#8e9692',cap='#d1d3c8',seam='#505f6c';
  // 補齊舊門廳和主堂間的缺口，兩側較低，正面匾額仍在前緣女兒牆上。
  box(49,3.74,-21.94,11.08,7.48,3.58,stone,.032);
  box(49,7.523,-23.17,11.03,.13,5.83,deck);
  for(const s of sides){
    const wing=49+s*8.32;
    box(wing,3.065,-21.34,5.63,6.13,2.35,stone,.036);
    box(wing,6.21,-22.38,5.6,.2,4.47,deck);
    box(wing,6.42,-24.66,5.69,.36,.19,stone,.016);
    box(wing+s*2.74,6.42,-22.39,.22,.36,4.69,stone,.016);
    const side=49+s*5.44;
    box(side,7.285,-23.16,.21,2.19,5.95,stone,.016);
    box(side,8.408,-23.16,.25,.084,5.99,cap);
    box(side,8.35,-20.27,.22,1.67,.32,stone,.012);
  }
  // 四道低隔樑將淡色門廳頂板分成五格，兩側為高起女兒牆。
  for(let j=-2;j<=2;j++){
    const x=49+j*2.122;
    box(x,7.617,-23.2,2.054,.097,5.68,j%2?'#cdc6af':'#d6d0bb');
    if(j<2)box(x+1.061,7.699,-23.2,.115,.276,5.76,'#80817c',.01);
    box(x,8.26,-20.26,1.28,.48,.18,slate,.014);
    box(x,8.26,-20.36,.06,.48,.07,cap);
  }
  // 金屬板細縫用同一張平塗圖，兩坡與山牆共用脊高和簷高。
  const metal=paint(256,512,(g,w,h)=>{
    g.fillStyle='#909ea2';g.fillRect(0,0,w,h);
    for(let j=0;j<7;j++){
      const z=j*h/7;
      g.fillStyle='#627178';g.fillRect(0,z,w,1.8);
      g.fillStyle='#ccd2c7';g.fillRect(0,z+2,w,1.1);
      for(let i=0;i<22;i++){
        const x=i*w/22;
        g.fillStyle='#64757b';g.fillRect(x,z,2.15,h/7);
        g.fillStyle='#bfcac7';g.fillRect(x+2,z,1.25,h/7);
        g.fillStyle='#7c8d92';g.fillRect(x+3,z+23+12*((i+j)%3),w/22-3,1.85)
      }
    }
  });
  const half=11.54,rise=1.08,eave=8.98,ridge=eave+rise;
  const span=Math.hypot(half,rise),front=-20.58,back=14.11;
  const depth=back-front,z=(front+back)/2;
  for(const s of sides){
    const tilt=-s*Math.atan2(rise,half),x=cx+s*half/2;
    box(x,eave+rise/2,z,span,.20,depth,metal,.016).rotation.z=tilt;
    box(cx+s*half,eave-.035,z,.16,.24,depth+.06,seam,.012);
    for(const end of [front,back]){
      box(x,eave+rise/2,end,span,.245,.12,seam,.009).rotation.z=tilt;
      // 山牆從簷底到屋脊封實，不另畫懸空端板。
      const g=box(cx+5.6225*s,eave+rise/2-.085,end===front?-20.16:13.93,11.245,rise+.08,.12,stone);
      g.geometry=g.geometry.clone();
      const p=g.geometry.attributes.position;
      for(let i=0;i<p.count;i++)if(p.getY(i)>0&&p.getX(i)*s>0)p.setY(i,-.45);
      g.geometry.computeVertexNormals();
    }
    for(let i=1;i<7;i++){
      box(x,eave+rise/2+.12,front+i*depth/7,span,.054,.093,seam).rotation.z=tilt;
    }
  }
  box(cx,ridge+.076,z,.29,.175,depth+.14,seam,.014);
}

function siwei(k) {
  const {box,plane,paint,text,wall,ball} = k;
  const x=49,cx=49.18,stone='#acada6',stone2='#a0a39e';
  const sky=paint(256,256,(g,w,h)=>glazing(g,w,h,4,5),false);
  const pane=paint(256,128,(g,w,h)=>glazing(g,w,h,4,2),false);
  // 上下層沿兩側柱列對齊。保留主牆碰撞和室內入口。
  box(cx,2.445,-5.2,22.49,4.89,30,stone2,.043);
  box(cx,6.92,-3.12,22.49,4.08,34.16,stone,.04);
  wall(cx,-5.2,22.49,30);
  siweiDoors(k);hallDoor(k);hallRoof(k,cx,stone);
  for(const s of sides){
    const flank=cx+11.3*s;
    // 影片一 21:30、第二段 13:43–14:00。兩側為高窗、低窗及朝中圖的側門。
    for(let j=0;j<8;j++){
      const z=-18.29+3.75*j;
      if(j>0&&j<7){
        plane(flank,6.97,z,3.26,3.12,sky,s*N/2);
        box(flank,5.37,z,.261,.101,3.36,ivory);
      }
      if(j===1&&s>0){
        box(flank,1.225,z,.11,2.45,2.95,slate);
        plane(flank+.074,1.25,z,2.76,2.31,sky,N/2);
        box(flank+.36,2.44,z,.94,.17,3.24,slate,.014);
        k.flat(64.02,.017,z,7.25,2.31,'#c3bda9')
      }else plane(flank,1.41,z,3.01,1.02,pane,s*N/2);
      box(flank,4.45,z+1.77,.26,8.9,.26,'#babbb1')
    }
    if(s<0)plane(flank-.06,3.34,8.45,.77,2.412,text('四維堂',null,'#4e4740',96,384,title),-N/2);
    box(flank,4.82,-5.20,.44,.17,30.1,slate);
    const mx=x+8.97*s,mz=-26.02,board=hallBoards(k,s>0);
    for(let dx of [-3.18,0,3.18])box(mx+dx,1.18,mz,.132,2.36,.133,'#71513e',.012);
    box(mx,1.33,mz,6.37,1.53,.153,'#633f32',.013,.035);
    plane(mx,1.33,mz-.087,6.23,1.356,board,N);
    box(mx,1.33,mz-.098,.084,1.47,.067,'#694336');
    for(let dir of sides)box(mx,2.25,mz+.284*dir,6.84,.103,.727,'#604339',.01).rotation.x=dir*.54;
    box(mx,2.443,mz,6.87,.11,.166,'#704738',.013,.041);
    wall(mx,mz,6.39,.24);
    const tx=mx+.42*s;
    k.flat(tx,.036,-28.42,3.46,2.78,'#998a76');
    k.tree(tx,-28.42,s<0?1.1:.82,.04);
    for(let n=0;n<7;n++)ball(tx+.75*Math.sin(n),.36,-28.42+.6*Math.cos(n),.63,.45,.543,n%2?'#7eac5b':'#5e8847')
  }
}

// 中圖空拍可見天井、樹冠和環繞的帶窗。沿用白模的實際開孔，外牆從面向四維道的左端開始。
const libraryShell=campus.buildings.find(b=>b.code==='B07').parts[0];

function libraryRoof(k,opening,rows,h){
  const {box,plane,near,cyl}=k;
  const cap='#e8e7de',post='#b6b9b2';
  for(let i=0;i<opening.length;i++){
    const [x0,z0]=opening[i],[x1,z1]=opening[(i+1)%opening.length];
    const w=Math.hypot(x1-x0,z1-z0),a=-Math.atan2(z1-z0,x1-x0);
    const x=(x0+x1)/2,z=(z0+z1)/2,c=Math.cos(a),s=Math.sin(a);
    box(x,h+.33,z,w+.14,.59,.22,cap,.017,0,a);
    box(x,h+.64,z,w+.25,.085,.28,ivory,0,0,a);
    for(const y of [4.4,7.65,10.9,13.27]){
      for(const u of [-w/4,w/4])plane(x+c*u+.055*s,y,z-s*u+.055*c,w/2-.51,1.18,rows,a);
      box(x+.11*s,y-.67,z+.11*c,w,.16,.28,cap,0,0,a);
    }
    for(const u of [-w/2+.23,0,w/2-.23])box(x+c*u,7,z-s*u,.28,14,.39,post,0,0,a);
  }
  k.tree(105.92,8.92,1.75);
  k.tree(111.45,4.87,1.64);
  // 設備集中在正門一側，溪邊大片屋面保持淨空。屋突間的管槽折向天井邊。
  const units=[[96.3,-6.27],[102.3,-6.27],[108.3,-6.27],[113.7,-6.27],[122.72,-8.18]];
  // 天井右側的長機房與中央兩座設備箱接在同一道管溝上。
  for(const [x,z,w,d] of [[118.1,2.24,1.45,8.77],[120.25,7.27,5.76,1.31],[111.98,-2.04,5.58,1.17]]){
    box(x,h+.27,z,w,.41,d,post,.021);
    box(x,h+.52,z,w+.13,.1,d+.12,cap,.009);
  }
  for(const [x,z] of units){
    box(x,h+.67,z,3.65,1.21,1.64,'#d6d7cd',.036);
    box(x,h+1.28,z,3.79,.12,1.73,cap,.01);
    for(const dx of [-1.12,0,1.12]){
      cyl(x+dx,h+1.362,z,.46,.46,.08,slate,0,10);
      cyl(x+dx,h+1.425,z,.15,.15,.061,steel,0,8);
    }
    near(85,()=>{
      for(let j=0;j<4;j++)box(x,h+.44+j*.17,z-.844,3.43,.084,.08,'#889695');
    });
    box(x,h+.27,z+1.48,.27,.28,1.43,steel);
  }
  for(const [x,z,w,d] of [[106.02,-4.21,28.7,.39],[91.85,-7.47,.39,6.58],[112.16,-8.37,.39,8.44],[115.5,-12.43,6.78,.39],[122.8,-6.05,.45,2.53],[125.61,-6.97,5.9,.45],[128.36,-8.73,.45,3.83]]){
    box(x,h+.23,z,w,.29,d,'#a3aaa8',.014);
    box(x,h+.408,z,w,.078,d,cap);
  }
}

function library(k) {
  const {box,plane,paint,text,wall,poly,near} = k, x = 108.6;
  const tan = '#d5bd9e', post = '#bdb5a6';
  const rows = paint(512,128,(g,w,h)=>glazing(g,w,h,6,2,true),false);
  const grid = paint(384,256,(g,w,h)=>{
    g.fillStyle=ivory;g.fillRect(0,0,w,h);
    for(let i=0;i<12;i++)for(let j=0;j<8;j++){
      const a=i*32, b=j*32;
      g.fillStyle='#c4b8a6';g.fillRect(a+2,b+2,28,28);
      g.fillStyle=(i+j*3)%7?'#577281':'#7a98a0';g.fillRect(a+6,b+6,21,21);
    }
  });
  const fins=paint(512,128,(g,w,h)=>{
    glazing(g,w,h,16,2,true);
    g.fillStyle=ivory;
    for(let i=0;i<=16;i++)g.fillRect(i*32-7,0,14,h);
    g.fillRect(0,86,w,42);
  });
  // 各凹角來自市府模型，凸出的四個方形翼和前門的兩個折角皆有獨立碰撞。
  const footprint=libraryShell.p.map(k.xy).reverse();
  const opening=libraryShell.holes[0].map(k.xy),h=libraryShell.h*.8;
  poly(footprint,0,h,'#ded8c8',[opening]);
  poly(footprint,h,h+.072,'#e7e6dc',[opening]);
  libraryRoof(k,opening,rows,h);
  for(let i=0;i<footprint.length;i++){
    const [x0,z0]=footprint[i], [x1,z1]=footprint[(i+1)%footprint.length];
    const w=Math.hypot(x1-x0,z1-z0), a=-Math.atan2(z1-z0,x1-x0);
    const c=Math.cos(a), s=Math.sin(a);
    const px=(u,d)=>(x0+x1)*.5+c*u-s*d, pz=(u,d)=>(z0+z1)*.5-s*u-c*d;
    const trim=(u,y,d,b,h,t,col,out=0)=>box(px(u,d),y,pz(u,d),b,h,t,col,out,0,a);
    const face=(u,y,d,b,h,m)=>plane(px(u,d),y,pz(u,d),b,h,m,a+N);
    wall(px(0,-.3),pz(0,-.3),w+.3,.74,a);
    trim(0,h+.29,-.085,w+.13,.48,.23,ivory,.014);
    trim(0,h+.54,-.085,w+.17,.08,.28,'#c9ccc3');
    if(i<=4){trim(0,14.29,.17,w+.12,.29,.71,ivory,.021);continue}
    trim(0,14.19,.12,w+.28,.38,.69,ivory,.032);
    trim(0,11.33,.06,w+.2,.20,.5,post,.015);
    trim(0,5.12,.035,w,.23,.27,ivory,.017);
    const fascia = i===5 || i===9 || i===15 || i===19;
    const n=w>16?2:1;
    for(let j=0;j<n;j++){
      const mid=w*((j+.5)/n-.5);
      face(mid,12.72,.025,w/n,2.58,fins);
      if(fascia || i===10 || i===14){
        face(mid,8.22,.04,w/n-.39,5.9,grid);
      } else {
        for(const y of [6.01,9.0])trim(mid,y,.035,w/n,1.52,.1,tan);
        for(const y of [7.5,10.52]){
          const bays=Math.ceil(w/n/4.75);
          for(let b=0;b<bays;b++)face(mid+w/n*((b+.5)/bays-.5),y,.041,w/n/bays-.09,1.29,rows);
        }
      }
      // 靠橋的淺灰色方孔遮陽格沿著二、三樓連續折回，上緣是大片白色懸板。
      if(fascia)face(mid,3.89,.046,w/n-.45,2.31,grid);
      if(!fascia){
        face(mid,3.88,.026,w/n-.16,1.98,rows);
        trim(mid,1.42,.04,w/n,2.84,.13,sill);
      }
    }
    if(i>=5) near(67,()=>{
      const bins = Math.round(w/.89);
      for(let j=0;j<bins;j++)trim(w*((j+.5)/bins-.5),12.63,.25,.116,2.63,.53,ivory);
      if(fascia){
        for(let j=0;j<=12;j++)trim((w-.38)*(j/12-.5),8.22,.12,.12,6.06,.29,ivory);
        for(let j=0;j<=8;j++)trim(0,8.22+(j-4)*5.9/8,.12,w-.28,.125,.30,ivory);
      }
    });
    if(i===7||i===12||i===17){
      const q=i===12?3:5;
      for(let j=1;j<q;j++)trim(w*(j/q-.5),6.96,.118,.36,8.67,.39,post,.016);
    }
    for(const u of [-w/2+.09,w/2-.09])trim(u,5.64,.067,.29,11.22,.35,post,.014);
  }
  for(const [u,z,w,d,h] of [[123.4,0,5.4,9.81,17.16],[88.9,-12.6,4.88,4.9,16.78],[118.5,-12.6,4.9,4.93,16.78],[128.3,-12.6,4.75,5,18.70]]){
    box(u,(14.37+h)/2,z,w,h-14.37,d,sill,.04);
    box(u,h-.09,z,w+.25,.18,d+.22,ivory,.015);
    box(u,h+.032,z,w-.2,.064,d-.18,'#d4d6ce');
    for(const s of sides){
      box(u+s*w/2,h+.089,z,.14,.18,d,ivory,.009);
      box(u,h+.089,z+s*d/2,w,.18,.14,ivory,.009);
    }
    near(85,()=>{
      box(u,15.44,z-d/2-.06,2,1.17,.14,slate);
      for(let i=0;i<6;i++)box(u,14.96+.19*i,z-d/2-.14,2.03,.067,.12,steel);
    });
  }
  // 館頂旗桿。以低分段保留旗面輪廓，自製圖樣與其背面共用。
  const flag = paint(192,128,g=>{
    g.fillStyle='#de363e'; g.fillRect(0,0,192,128);
    g.fillStyle='#1f3c8f'; g.fillRect(0,0,96,64);
    g.fillStyle='#ffffff'; g.translate(48,32);
    for(let j=0;j<12;j++){
      g.rotate(Math.PI/6);
      g.beginPath();g.moveTo(0,24);g.lineTo(-3,13);g.lineTo(3,13);g.fill();
    }
    g.beginPath();g.arc(0,0,11.5,0,2*N);g.fill();
  });
  flag.side=DoubleSide;
  k.cyl(x,17,-15.8,.044,.076,5.29,steel,.008,8);
  k.ball(x,19.69,-15.8,.094,.094,.094,'#dbb766');
  const cloth=plane(x-1.18,18.7,-15.8,2.34,1.56,flag,N);
  const mesh = new PlaneGeometry(1,1,5,1);
  for(let j=0;j<12;j++){
    const u=j%6;
    mesh.attributes.position.setZ(j,.21*Math.sin(u*1.2));
    mesh.attributes.position.setY(j,mesh.attributes.position.getY(j)-.013*u);
  }
  mesh.computeVertexNormals(); cloth.geometry=mesh;
  libraryDoors(k);
  court(k,x);
  balcony(k,footprint);
  details(k);
  bridgeHead(k);
}

function court(k,x){
  const {box,wall,near,floor,poly,ball}=k;
  // 兩段各八階，踏面與步行高度共用基點，底座留有石獅平台。
  const start = -29.85, step = .305, run = 8*step, mid=start+run, upper=mid+1.13, top=upper+run;
  const stair=(z,w,y)=>{
    for(let j=0;j<8;j++){
      const h=y+.17*(j+1), v=z+j*step;
      box(x,h/2,v+step/2,w,h,step,j%2?'#adada9':'#b7b6af');
      box(x,h-.034,v,w,.055,.066,ivory);
    }
  };
  // 階梯右側的雙語導覽牌，2016 年 11 月中圖前 360 度全景。
  const board=k.paint(256,576,(g,w,h)=>{
    g.fillStyle='#eee5d3';g.fillRect(0,0,w,h);
    g.fillStyle='#ceb7a1';g.fillRect(0,0,w,101);
    g.fillStyle='#fff9eb';g.fillRect(0,0,16,h);
    g.fillStyle='#9c645b';g.fillRect(2,0,4,h);
    g.fillStyle='#533c2f';g.font='600 32px "Noto Sans TC",sans-serif';
    g.fillText('中正圖書館',32,53);
    g.font='600 17px Arial,sans-serif';g.fillText('Main Library',33,73);
    g.fillText('Bldg A6',33,94);
    g.fillStyle='#d06438';g.fillRect(63,94,193,9);
    // 上方兩段中文、下方兩段英文只保留行距和分段。
    g.fillStyle='#927c63';
    for(const [top,rows] of [[130,7],[198,8],[283,12],[396,12]]){
      for(let j=0;j<rows;j++)g.fillRect(33,top+9*j,j===rows-1?109:197-(j*17+top)%23,3)
    }
  },false);
  const bx=x-12.57,bz=-29.42;
  box(bx,1.086,bz,.945,2.172,.158,'#e9ddc8',.014,.033);
  box(bx,.059,bz,1.011,.118,.265,'#b0a591',.008,.025);
  k.plane(bx,1.122,bz-.09,.908,2.04,board,N);
  wall(bx,bz,1.01,.263);
  stair(start,22.6,0);
  box(x,.68,(mid+upper)/2,23.64,1.36,upper-mid,'#b9b6ae',.012);
  stair(upper,18.5,1.36);
  poly([[94.89,top],[122.32,top],[122.32,-22.95],[119.64,-22.92],[114.44,-18.13],[102.52,-18.1],[97.51,-22.9],[94.89,-22.9]],0,2.72,'#cac4b5');
  for(const s of sides){
    const p=x+10.72*s,v=(mid+upper)/2;
    box(p,1.83,v,.98,.94,.95,sill,.018);
    box(p,2.32,v,1.17,.17,1.08,ivory,.014,.052);
    wall(p,v,1.16,1.08);
    lion(p,v,s);
    const rx = x+9.25*s;

    wall(x+s*11.82,(mid+upper)/2,.10,upper-mid);
    wall(rx,(top+upper)/2,.16,run);
    box(rx,2.95,(top+upper)/2,.069,.069,Math.hypot(run,1.36),steel).rotation.x = -Math.atan2(1.36,run);
    for(let j=0;j<5;j++)box(rx,1.84+.34*j,upper+.61*j,.065,.95,.065,steel);

  }
  floor((u,v)=>{
    const d=Math.abs(u-x);
    if(v<start || v>-18.1 || d>13.7)return 0;
    if(v<mid)return d<11.3 ? .17*(1+Math.floor((v-start)/step)):0;
    if(v<upper)return d<11.82?1.36:0;
    if(v<top)return d<9.25?1.36+.17*(1+Math.floor((v-upper)/step)):0;
    return 2.72;
  });
}

export function hall(k) {
  siwei(k);
  library(k);
}

// 影片二 06:17–06:52、08:28、13:10。橋側先順行上到平台再右轉，另一面沿四維堂下樓。
// 外廊繞過四個凸角，後側投影按溪邊道路的淨寬收窄。
function balcony(k,footprint){
 const {box:B,wall:W,floor,poly,near}=k;
 const H=2.72;
 const out=[[80.61,-25.86],[99.35,-25.86],[99.35,-23.84],[117.85,-23.84],[117.85,-25.88],
  [136.52,-25.88],[136.54,-7.52],[131.66,-2.71],[131.66,17.14],[136.71,21.99],
  [136.71,39.49],[118.84,39.55],[113.91,35.36],[103.62,35.32],[98.86,40.17],
  [80.82,40.22],[80.78,21.99],[85.56,17.11],[85.56,-2.72],[80.59,-7.73]];
 // 在石獅平台旁銜接原有階梯。兩端板片避開正面已經依白模鋪設的位置。
 const deck=[...out.slice(3),...out.slice(0,3),[94.89,-23.84],[94.89,-23.18],
  footprint[0],...footprint.slice(5).reverse(),[122.32,-23.26],[122.32,-23.84]];
 poly(deck,0,H,'#d2cbba');
 floor((x,z)=>{
  if(x<80.52||x>136.77||z< -25.89||z>40.27)return 0;
  let inDeck=false;
  for(let j=0,i=deck.length-1;j<deck.length;i=j++){
   const [a,b]=deck[i],[u,v]=deck[j];
   if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inDeck=!inDeck
  }
  return inDeck?H:0
 });
 function edge([x,z],[a,b]){
  const len=Math.hypot(a-x,b-z),th=Math.atan2(z-b,a-x);
  const trim=(y,w,h,c)=>B((x+a)/2,y,(z+b)/2,len+.052,h,w,c,.009,0,th);
  trim(H+.425,.152,.89,'#e6dfce');trim(H+.891,.176,.046,ivory);
  trim(H-.14,.098,.25,'#eee9da');
  W((x+a)/2,(z+b)/2,len+.06,.16,th)
 }
 for(let i=0;i<out.length;i++){
  const a=out[i],b=out[(i+1)%out.length];
  if(i===2)continue;
  if(i===7||i===17){
    edge(a,[a[0],i===7?3.25:11.25]);edge([b[0],i===7?11.25:3.25],b);
  }else edge(a,b)
 }
 for(let [x,z] of [out[0],out[5],out[8],out[17],out[15],out[10]]){
   B(x,H+.89,z,.151,.16,.15,slate);
   k.cyl(x,H+1.03,z,.084,.115,.17,'#e84c37',.006,8)
 }
 for(let s of sides){
  const x0=s>0?131.66:85.56,x1=x0+s*3.24,x2=x1+s*2.75,zc=7.25;
  const lower=H*10/17;
  B((x1+x2)/2,lower/2,zc,2.75,lower,8,'#c3beb1');
  for(let j=0;j<10;j++){
    const h=(j+1)*lower/10,z=zc-s*(4+(9.5-j)*.321);
    B((x1+x2)/2,h/2,z,2.75,h,.321,j%2?'#acaba5':'#bdbab0');
    B((x1+x2)/2,h-.022,z-.152*s,2.75,.045,.053,ivory)
  }
  for(let j=0;j<7;j++){
    const h=lower+(H-lower)*(j+1)/7,x=x1-s*(j+.5)*3.24/7;
    B(x,h/2,zc,3.24/7,h,8,j%2?'#adabad':'#b5b2ab');
    B(x+.22*s,h-.021,zc,.042,.042,8,ivory);
  }
  floor((x,z)=>{
    const v=(z-zc)*s,u=(x-x0)*s;
    if(u<0||u>5.99||v>4||v< -7.21)return 0;
    if(u<3.24)return v< -4?0:H-Math.floor(7*u/3.24)*(H-lower)/7;
    return v< -4?lower*Math.ceil((v+7.21)/.321)/10:lower
  });
  const side=(x,z,w,d,h)=>{B(x,h/2,z,w,h,d,'#ede4d0');W(x,z,w,d)};
  side(x2,zc-s*1.605,.17,11.21,lower+.86);
  side(x1,zc-s*5.605,.17,3.21,lower+.86);
  side((x1+x2)/2,zc+s*4,2.75,.16,lower+.86);
  for(let t of sides){
    const x=(x1+x0)/2,z=zc+4*t;
    side(x,z,3.24,.17,lower+.87);
    B(x,lower+.72,z,Math.hypot(3.24,H-lower),1.16,.17,ivory).rotation.z=-s*Math.atan2(H-lower,3.24);
  }
  // 影片中樓梯邊緣的排風百葉和室外機。
  near(45,()=>{
   for(let i=0;i<3;i++){
    let z=s>0?13.18+i*1.08:1.1-i*1.07;
    const x=x0-s*2.29;
    B(x,H+.63,z,.54,1.26,.98,'#e4e1db',.007,.036);
    k.cyl(x+s*.29,H+.78,z,.321,.321,.052,slate,0,12).rotation.z=N/2;
    k.cyl(x+s*.33,H+.78,z,.088,.088,.04,ivory,0,8).rotation.z=N/2;
   }
  })
 }
 // 溪側折角的桃紅色九重葛盆栽，靠欄側排列。
 for(let j=0;j<4;j++){
   let x=105.01+j*2.59,z=34.86;
   k.cyl(x,H+.25,z,.395,.263,.51,'#ad7851',.012,9);
   W(x,z,.59,.56);
   near(62,()=>{
    B(x,H+.72,z,.09,.73,.09,'#866142');
    for(let i=0;i<5;i++){
      let dx=.33*Math.cos(i*2.31),dz=.21*Math.sin(i*2.31),y=H+1.15+Math.sin(i+j)*.34;
      k.ball(x+dx,y,z+dz,.37,.3,.344,i%2?'#66974b':'#95ac57');
      k.ball(x+dx,y+.201,z+dz-.13,.203,.178,.166,i%2?'#e94486':'#f487b2')
    }
   })
 }
}


// 09:40、12:34–12:49。前門有成排傘架，斜窗底是木座，靠柱一端是還書箱。
function details(k){
 const {box:B,plane:P,near,wall:W,paint}=k;
 const X=108.56,H=2.72;
 const bin=paint(128,144,g=>{
  g.fillStyle='#e3e2d8';g.fillRect(0,0,128,144);g.fillStyle='#203339';g.textAlign='center';
  g.font='900 28px sans-serif';g.fillText('NCCU',64,83);
  g.fillRect(16,88,96,3);g.fillRect(18,94,92,2);g.font='bold 12px Arial';g.fillText('LIBRARIES',64,111);
  for(let j=0;j<4;j++)g.fillRect(22+j*27,121,4,10);
  for(let [a,c] of [[0,'#fafafa'],[1,'#7fc9d1'],[2,'#f5c56b']]){
    g.fillStyle=c;g.fillRect(23+a*3,9+a*8,82-a*6,a?7:40)
  }
 });
 const window=paint(512,192,g=>{
   g.fillStyle='#d6e4dc';g.fillRect(0,0,512,192);
   for(let j=0;j<8;j++){
     g.fillStyle=j%2?'#a7c1b9':'#a2b9b4';
     g.fillRect(j*64+2,3,60,186);g.fillStyle='#859e9c';g.fillRect(j*64+2,3,60,7)
   }
   g.fillStyle='#f0efe5';for(let y of [44,121])g.fillRect(0,y,512,4)
 });
 const plaque=paint(224,296,g=>{
   g.fillStyle='#27252a';g.fillRect(0,0,224,296);
   g.fillStyle='#dfa755';g.textAlign='center';
   for(let [text,x,f]of [['中正圖書館落成',180,30],['鐫石誌念',143,30],['李元簇題',104,20]]){
     g.font='bold '+f+'px "Kaiti TC","Songti TC",serif';
     [...text].forEach((t,i)=>g.fillText(t,x,52+i*(f+3)))
   }
 });
 for(let s of sides){
   for(let j=0;j<9;j++){
     const x=X+s*(2.555+j*.371);
     B(x,H+.373,-19.04,.349,.742,.386,'#d2d2c6',.005);
     P(x,H+.37,-19.238,.337,.609,bin,N);
     B(x,H+.73,-19.04,.234,.046,.273,slate);
     if(j%3!==1)B(x,H+.834,-19.04,.038,.27,.056,j%2?'#c37279':slate)
   }
   W(X+s*4.03,-19.04,3.31,.401);
   const u=X+8.544*s, z=-20.89,a=s*N/4;
   const dx=(p,d)=>u+p*Math.cos(a)-d*Math.sin(a),dz=(p,d)=>z-p*Math.sin(a)-d*Math.cos(a);
   const trim=(p,y,d,w,h,t,c)=>B(dx(p,d),y,dz(p,d),w,h,t,c,.006,0,a);
   P(dx(0,.087),H+1.39,dz(0,.087),6.67,2.19,window,a+N);
   for(let j=-1;j<=1;j++){
      const p=j*1.29;
      trim(p,H+.19,.238,1.08,.361,.368,'#854e35');
      trim(p,H+.411,.281,1.18,.121,.45,'#a56847');
      W(dx(p,.281),dz(p,.281),1.18,.45,a)
   }
   if(s<0){
     trim(1.51,H+.88,.147,.58,.81,.122,slate);
     P(dx(1.51,.215),H+1.136,dz(1.51,.215),.545,.154,k.text('BOOK RETURN','#783833','#ffe7cc',256,60),N+a);
     P(dx(1.51,.218),H+.924,dz(1.51,.218),.393,.151,k.text('還書箱','#b84c4b',ivory,160,64),N+a);
     trim(-3.12,H+1.212,.145,.73,2.546,.29,'#d5d3c6');
     P(dx(-3.12,.304),H+1.235,dz(-3.12,.304),.54,.67,plaque,N+a)
   }
   // 低處的方形遮陽孔與原版上方六格相接。近處加實體窗框。
   for(let j of [-1,1]){
     const x=X+18.13*s+j*3.52;
     B(x,4.15,-23.48,6.59,2.7,.17,'#879191');
     near(58,()=>{
       for(let i=0;i<=6;i++)B(x+(i-3)*1.079,4.15,-23.69,.116,2.7,.367,ivory,.004);
       for(let i=0;i<=3;i++)B(x,2.84+.85*i,-23.69,6.58,.107,.38,ivory,.004)
     })
   }
 }
}

// 影片二 05:54 與 07:17，圖書館側慢行標示與橋下的反光導柱。
function bridgeHead(k){
 const x=141.93,z=-26.88;
 k.cyl(x,1.56,z,.05,.064,3.12,'#839295',.007,8);
 k.wall(x,z,.141,.15);
 for(let [r,v,c] of [[.39,0,'#d44541'],[.332,-.025,ivory]]){
   k.cyl(x,2.86,z+v,r,r,.045,c,.006,16).rotation.x=N/2
 }
 k.plane(x,2.86,z-.056,.479,.478,k.text('慢',null,slate,96,96),N);
 k.plane(x,2.11,z-.062,.35,.831,k.text('禮讓行人','#d34b43',ivory,96,288),N);
 for(let j=0;j<6;j++){
   const z=35.57;
   let x=137.22+j*.96;
   k.cyl(x,.31,z,.046,.057,.62,'#d8a438',0,7);
   k.cyl(x,.523,z,.055,.055,.09,ivory,0,7)
 }
}
