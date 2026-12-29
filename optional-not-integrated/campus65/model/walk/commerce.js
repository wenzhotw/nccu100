// 由原作 business-school/index 拆出室外構件，安裝點與比例見 adapt.js。
import * as THREE from 'three';
import { scene } from '../src/core/engine.js';
import { GRAD, basic, block, canvasTex, flat, hText, plane, toon } from '../src/render/kit.js';
function entrance(x, z) {
  const silver = '#d2cbb8', bronze = '#70665a';
  const pane = canvasTex(768, 512, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    for (const [k, c] of [[0, '#2b3031'], [.38, '#758382'], [.69, '#b3ae99'], [1, '#5f594c']]) sky.addColorStop(k, c);
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    // 玻璃後的樑柱、樓板和格柵。
    for (const px of [66, 230, 520, 695]) {
      g.fillStyle = '#c5b69b95'; g.fillRect(px, 0, 34, h);
      g.fillStyle = '#48423bd9'; g.fillRect(px + 34, 0, 16, h);
    }
    for (const py of [51, 242, 430]) {
      g.fillStyle = '#36342be8'; g.fillRect(0, py, w, 17);
      g.fillStyle = '#e5d6b15c'; g.fillRect(0, py - 12, w, 12);
    }
    for (let i = 0; i < 15; i++) {
      g.fillStyle = '#efe2bf3d'; g.fillRect(i * 54, 69, 2, 168);
    }
    for (const [u, v, r] of [[54, 199, 122], [224, 282, 90], [552, 302, 76], [687, 215, 100]]) {
      g.fillStyle = '#272c26aa'; g.fillRect(u - 6, v, 12, 263);
      for (let j = 0; j < 75; j++) {
        const a = 2.4 * j, d = r * Math.sqrt(j / 75);
        g.fillStyle = ['#344936ad', '#536347a1', '#988e555c'][j % 3];
        g.beginPath(); g.arc(u + d * Math.cos(a), v + d * Math.sin(a) * .85, 12 + 10 * Math.cos(j), 0, 7); g.fill();
      }
    }
    for (let i = 0; i < 10; i++) {
      g.fillStyle = i % 3 ? '#bfdbe20e' : '#2029333d'; g.fillRect(i * w / 10, 0, w / 10, h);
    }
    g.fillStyle = '#20242b80'; g.fillRect(0, 0, w, 53);
  });
  // 玻璃分成左右與門楣，開口後方保留可看見的走廊深度。
  const glass = basic({ map: pane });
  for (const [left, right, bottom, top] of [[-6.4, -1.6, 1.4, 10], [1.6, 6.4, 1.4, 10], [-1.6, 1.6, 4.7, 10]]) {
    const mesh = plane(right - left, top - bottom, glass, x + (left + right) / 2, (bottom + top) / 2, z - .09, 0, Math.PI);
    const uv = mesh.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i,
      (6.4 - right + uv.getX(i) * (right - left)) / 12.8,
      (bottom - 1.4 + uv.getY(i) * (top - bottom)) / 8.6);
  }
  for (let i = -4; i <= 4; i++) {
    const low = i === 0 ? 4.7 : 1.4;
    block(x + i * 1.6, (low + 10) / 2, z - .17, .085, 10 - low, .185, silver);
  }
  for (const y of [4.7, 5.58, 6.86, 8.1, 9.37]) block(x, y, z - .18, 12.88, .082, .19, silver);
  block(x, 2.97, z + 3.27, 5.36, 3.5, .19, '#303735');
  block(x, 4.77, z + 1.52, 5.35, .22, 3.37, bronze);
  for (const dx of [-1.7, 0, 1.7]) block(x + dx, 2.96, z + 3.13, .066, 3.25, .1, bronze);
  for (const y of [2.35, 3.8]) block(x, y, z + 3.13, 5.3, .063, .12, bronze);
  for (const s of [-1, 1]) {
    block(x + s * 2.35, 3.01, z + 1.61, .51, 3.36, 3.3, '#a39380');
    for (const y of [1.53, 2.61, 3.58]) block(x + s * 4, y, z - .18, 4.81, .082, .19, silver);
    // 門扇沿門柱向外展，中央仍為原觸發點，角色可直行到門口。
    const door = new THREE.Group();
    door.position.set(x + s * 1.6, 1.42, z - .21);
    door.rotation.y = -s * .34;
    scene.add(door);
    const leaf = (u, y, d, w, h, l, mat) => block(u, y, -d, w, h, l, mat, 0, door);
    leaf(0, 1.61, .74, .04, 3.18, 1.42, '#78807a');
    for (const d of [.04, 1.46]) leaf(0, 1.61, d, .11, 3.22, .085, silver);
    for (const y of [.09, 1.77, 3.19]) leaf(0, y, .75, .11, .1, 1.47, silver);
    leaf(-s * .14, 1.24, 1.29, .062, .64, .056, silver);
    for (const h of [.94, 1.53]) leaf(-s * .08, h, 1.29, .18, .048, .048, silver);
  }
  // 同室內的交錯方磚和門墊，頂面保持在原平台高度。
  block(x, .7, z - 2.03, 16.4, 1.4, 10.34, '#a2937f', .027);
  const paving = canvasTex(256, 128, g => {
    g.fillStyle = '#807665'; g.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
      g.fillStyle = ['#d9cdb7', '#ada393', '#cabfae', '#b5ab9b'][(i + j * 3) % 4];
      g.fillRect(32 * i, 32 * j, 31, 31);
    }
  }, [2, 2.5]);
  flat(16.39, 10.31, new THREE.MeshToonMaterial({ map: paving, gradientMap: GRAD }), x, 1.414, z - 2.03);
  flat(2.86, 2.95, '#733e48', x, 1.435, z + .76);
  block(x, 1.447, z - .17, 3.17, .044, .21, silver);
}

export function businessParts(){
const BZ={x:0,z:11};
  function bizFacade(bays,nBal,nWin,W,H){ return canvasTex(W,H,(g)=>{
    g.fillStyle='#d8d6d0'; g.fillRect(0,0,W,H);
    g.strokeStyle='rgba(0,0,0,.05)'; g.lineWidth=1; for(let i=0;i<W;i+=8){ g.beginPath(); g.moveTo(i,0); g.lineTo(i,H); g.stroke(); } for(let j=0;j<H;j+=8){ g.beginPath(); g.moveTo(0,j); g.lineTo(W,j); g.stroke(); }
    const nF=nBal+nWin, fh=H/nF, bw=W/bays;
    for(let f=0;f<nF;f++){ const y=f*fh;
      for(let b=0;b<bays;b++){ const x=b*bw;
        if(f<nBal){ g.fillStyle='#6f6a63'; g.fillRect(x+bw*0.06,y+fh*0.12,bw*0.88,fh*0.62);
          g.fillStyle='#8a929a'; for(let k=0;k<3;k++) g.fillRect(x+bw*(0.12+k*0.27),y+fh*0.2,bw*0.22,fh*0.42);
          g.fillStyle='#efe9df'; g.fillRect(x,y+fh*0.74,bw,fh*0.14);
          g.fillStyle='#c9c1b4'; for(let k=0;k<=8;k++) g.fillRect(x+bw*(0.06+k*0.11),y+fh*0.56,2,fh*0.18); g.fillRect(x+bw*0.06,y+fh*0.56,bw*0.88,2);
        } else {
          for(let k=0;k<3;k++){ const wx=x+bw*(0.1+k*0.28), wy=y+fh*0.22, ww=bw*0.22, wh=fh*0.56;
            g.fillStyle='#c4bbad'; g.fillRect(wx-3,wy-3,ww+6,wh+6);
            g.fillStyle='#4d5a64'; g.fillRect(wx,wy,ww,wh);
            g.fillStyle='rgba(255,255,255,.18)'; g.fillRect(wx,wy,ww*0.4,wh);
            g.fillStyle='#c4bbad'; g.fillRect(wx+ww/2-1.5,wy,3,wh); }
        }
      }
      g.fillStyle='#cfc6b8'; g.fillRect(0,y+fh-3,W,3);
    }
    for(let b=0;b<=bays;b++){ const x=b*bw; g.fillStyle='#e8e2d7'; g.fillRect(x-bw*0.04,0,bw*0.08,H); g.fillStyle='rgba(0,0,0,.12)'; g.fillRect(x+bw*0.04,0,3,H); }
  }); }
  function podTex(W,H,reps,glassBay){ return canvasTex(W,H,(g)=>{
    g.fillStyle='#b28775'; g.fillRect(0,0,W,H);
    g.strokeStyle='rgba(80,40,30,.15)'; g.lineWidth=1; for(let i=0;i<W;i+=8){ g.beginPath(); g.moveTo(i,0); g.lineTo(i,H); g.stroke(); } for(let j=0;j<H;j+=8){ g.beginPath(); g.moveTo(0,j); g.lineTo(W,j); g.stroke(); }
    const fh=H/3; for(let f=0;f<3;f++){ const y=f*fh;
      g.fillStyle='#a77d70'; g.fillRect(0,y+fh-6,W,6);
      for(let b=0;b<reps;b++){ const x=b*W/reps, bw=W/reps; g.fillStyle='#485e63'; g.fillRect(x+bw*0.12,y+fh*0.22,bw*0.76,fh*0.5); g.fillStyle='#d9cbc0'; for(let k=1;k<4;k++) g.fillRect(x+bw*(0.12+k*0.19),y+fh*0.22,3,fh*0.5); g.fillRect(x+bw*0.12,y+fh*0.45,bw*0.76,3); }
    }
  }); }
  const tmB=t=>new THREE.MeshToonMaterial({map:t,gradientMap:GRAD});
  plane(40,30,tmB(bizFacade(8,3,7,768,768)),BZ.x,25,BZ.z-7.04,0,Math.PI);
  // 樓名字帶在塔樓第一道層間梁，後退到雨棚之後，向外伸過窗間柱。
  const highName=hText('院學商','#87633c','900 103px "Noto Serif TC","Songti TC",serif',768,128,91);
  block(BZ.x,13.26,BZ.z-7.41,9.28,1.21,.246,'#e4dbc8',.012);
  plane(7.46,1.105,basic({map:highName,transparent:true}),BZ.x,13.26,BZ.z-7.556,0,Math.PI);
  // 校史館全景可見高樓正面連續陽台與中央開間，細刻薄板形成投影。
  for (let i = 0; i < 10; i++) {
    const y = 10.25 + 3 * i;
    const depth = i < 7 ? .48 : 1.22;
    block(BZ.x, y, BZ.z - 7 - depth / 2, 40.12, .165, depth, '#dcd4c4');
    block(BZ.x, y - .11, BZ.z - 7 - depth + .12, 40.12, .065, .24, '#826c5e');
    if (i >= 7) block(BZ.x, y + .86, BZ.z - 8.12, 40.06, .073, .11, '#776656');
  }
  for (let i = -4; i <= 4; i++) {
    block(BZ.x + 4.96 * i, 25, BZ.z - 7.17, .37, 30, .4, '#e4dac8');
    block(BZ.x + 4.96 * i, 35.46, BZ.z - 7.82, .28, 9.12, .89, '#d6c5ae');
  }
  for(const s of [-1,1])plane(17,10,tmB(podTex(768,384,4)),BZ.x+s*14.5,5,-.04,0,Math.PI);
  /* 入口與原有四柱，先用未縮放的座標組裝，再隨整棟縮至 BZK */
  const ENZ = BZ.z - 11;
  entrance(BZ.x, ENZ);
  block(BZ.x, 10.6, ENZ - 3.8, 15, 1, 7.8, '#d8d3ca', .05);
  block(BZ.x, 10.21, ENZ - 7.71, 15.06, .095, .11, '#978774');
  { const ceil=canvasTex(256,128,(g,w,h)=>{ g.fillStyle='#ebe7df'; g.fillRect(0,0,w,h); g.strokeStyle='#d6d1c7'; g.lineWidth=2; for(let x=0;x<w;x+=21){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,h); g.stroke(); } for(let y=0;y<h;y+=21){ g.beginPath(); g.moveTo(0,y); g.lineTo(w,y); g.stroke(); } g.fillStyle='#fff8e2'; for(let x=20;x<w;x+=42) for(let y=20;y<h;y+=42){ g.beginPath(); g.arc(x,y,4,0,7); g.fill(); } });
    plane(15,7.8,basic({map:ceil}),BZ.x,10.09,ENZ-3.8,Math.PI/2); }
  const PIL='#dfd4c1', PBAND='#996856';
  [-6,-2,2,6].forEach(dx=>{ const x=BZ.x+dx, z=ENZ-6.6;
    block(x,6,z,1.2,9.2,1.2,PIL,0.04);
    block(x, 1.64, z, 1.27, .45, 1.27, '#958572');
    for(const y of [3.25,5.16,7.07,8.98]) block(x,y,z,1.23,.099,1.23,PBAND);
     });
  [-6,6].forEach(dx=>block(BZ.x+dx,9.2,ENZ-3.4,1,1,6.2,'#d2cdc4',0.03));
  block(BZ.x,9.2,ENZ-6.6,13.2,1,1,'#d2cdc4',0.03);
  /* 階梯、兩側磁磚矮牆 */
  for(let i=1;i<=7;i++){ const h=1.4-0.2*i; if(h<=0) break; block(BZ.x,h/2,ENZ-7.2-0.5*(i-0.5),16.4,h,0.5,i%2?'#bdb8af':'#c8c3ba',0.01); }
  const tileWall=canvasTex(128,64,(g,w,h)=>{ g.fillStyle='#e7dfcf'; g.fillRect(0,0,w,h); g.strokeStyle='#cfc5b2'; g.lineWidth=2; for(let x=0;x<=w;x+=16){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,h); g.stroke(); } for(let y=0;y<=h;y+=16){ g.beginPath(); g.moveTo(0,y); g.lineTo(w,y); g.stroke(); } },[1,1]);
  [-1,1].forEach(s=>{ const x=BZ.x+s*8.6; block(x,0.9,ENZ-5.4,0.8,1.8,10.8,new THREE.MeshToonMaterial({map:tileWall,gradientMap:GRAD}),0.03);  });
  // 2023 年 3 月街景。由四維道看，右側磁磚牆內嵌深色石碑。
  // 中文金屬字板、圓徽與兩行英文共用一張圖面，避免板件互相遮擋。
  const sx=BZ.x-13.5, sz=ENZ-12.2;
  const wallMaterial=new THREE.MeshToonMaterial({map:tileWall,gradientMap:GRAD});
  block(sx,1.62,sz,8.6,3.24,1.6,wallMaterial,.03);
  block(sx,3.26,sz,8.69,.10,1.65,'#dfd2bc',.015);
  block(sx,1.83,sz-.841,7.95,2.32,.13,'#444340',.022);
  const inscription=canvasTex(960,256,(g,w,h)=>{
    g.fillStyle='#363635';g.fillRect(0,0,w,h);
    g.fillStyle='#b6b3a8';g.fillRect(206,20,727,101);
    g.fillStyle='#dedbd1';g.fillRect(206,20,727,4);
    g.fillStyle='#817e76';g.fillRect(206,117,727,4);
    g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#262827';g.font='900 66px "Noto Serif TC","Songti TC",serif';
    [...'國立政治大學商學院'].forEach((c,i)=>g.fillText(c,569+(i-4)*78,72));
    g.fillStyle='#efeee7';g.font='bold 48px Georgia,serif';
    g.fillText('College of Commerce',569,159,715);
    g.fillText('National Chengchi University',569,215,715);
    g.translate(105,124);
    for(const [radius,color] of [[88,'#827f76'],[83,'#d5d2c9'],[74,'#807f77'],[70,'#bebcb2']]){
      g.fillStyle=color;g.beginPath();g.arc(0,0,radius,0,2*Math.PI);g.fill()
    }
    g.strokeStyle='#666760';g.lineWidth=5;
    for(let i=0;i<5;i++){
      g.beginPath();g.arc(0,-30,25,Math.PI*.82,Math.PI*2.18);g.stroke();
      g.rotate(Math.PI*.4)
    }
    g.fillStyle='#595d5b';g.font='bold 40px "Noto Serif TC","Songti TC",serif';
    g.fillText('政',0,1)
  });
  plane(7.89,2.25,basic({map:inscription}),sx,1.83,sz-.918,0,Math.PI);
}
