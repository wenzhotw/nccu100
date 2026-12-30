import {asphalt} from './road-materials.js';
import {basic,canvasTex,GRAD,hText,vText} from '../src/render/kit.js';
import {MeshToonMaterial,BufferGeometry,Float32BufferAttribute,TorusGeometry,MirroredRepeatWrapping,RepeatWrapping} from 'three';

// 政大正門與都會林蔭廣場。基準為試走版八成座標，與場景一起等比換算。
// 由校外望向四維堂時，畫面左側為正 X，入口朝負 Z。
const pi=Math.PI, tau=pi*2, ink='#304056',iron='#516070',ivory='#f4efe1',sand='#c8b8a1',
  concrete='#92918a',brick='#b46250',wine='#783b41',yellow='#f5c542',
  serif='"Noto Serif TC","Songti TC",serif';
const signs=[-1,1];
const angle=s=>s<0?pi:0;
// 由遊戲 main-gate 的正門資產移入，使用原本的明暗材質、字型、格線、校徽及外翻屋簷。
// 外牆序列與遊戲 exterior-materials 相同。花崗石雜點固定種子以便重繪。
function sequence(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function materials({paint,text}){
  const graniteTex=canvasTex(256,256,(g,w,h)=>{ const rand=sequence(315); g.fillStyle='#663940'; g.fillRect(0,0,w,h);
    for(let i=0;i<1600;i++){ g.fillStyle=['#743e46','#73302f','#79454c','#682a2c'][i%4]; g.fillRect(rand()*w,rand()*h,2,2); }
    g.strokeStyle='#5f2628'; g.lineWidth=3; for(let y=0;y<=h;y+=64){ g.beginPath(); g.moveTo(0,y); g.lineTo(w,y); g.stroke(); } g.beginPath(); g.moveTo(w/2,0); g.lineTo(w/2,h); g.stroke(); },[1,4]);
  const GRANITE=new MeshToonMaterial({map:graniteTex,gradientMap:GRAD});
  const graniteTex2=graniteTex.clone();
  graniteTex2.repeat.set(3,1);
  graniteTex2.needsUpdate=true;
  const GRANITE2=new MeshToonMaterial({map:graniteTex2,gradientMap:GRAD});
  const badgeTex=canvasTex(256,256,(g)=>{ g.fillStyle='#f4f2ec'; g.beginPath(); g.arc(128,128,120,0,7); g.fill();
    g.strokeStyle='#2457a4'; g.lineWidth=14; g.beginPath(); g.arc(128,128,104,0,7); g.stroke();
    g.fillStyle='#2457a4'; for(let i=0;i<5;i++){ const a=i/5*Math.PI*2-Math.PI/2; g.beginPath(); g.arc(128+Math.cos(a)*42,128+Math.sin(a)*42,36,0,7); g.fill(); }
    g.fillStyle='#f4f2ec'; g.beginPath(); g.arc(128,128,28,0,7); g.fill(); g.fillStyle='#2457a4'; g.font='900 34px "Noto Serif TC",serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('政',128,130); });
  const nameTex=vText('國立政治大學','#ffd779','900 100px "Noto Serif TC","Songti TC",serif',128,118);
  const enTex=hText('NATIONAL CHENGCHI UNIVERSITY','#ffd779','700 39px "Noto Serif TC",Georgia,serif',1024,66,22);
  const tileTex=canvasTex(256,256,(g,w,h)=>{
    const rand=sequence(64);
    g.fillStyle='#a88073'; g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=16) for(let y=0;y<h;y+=16){
      g.fillStyle=['#a05c4e','#aa655a','#a46258','#a76352'][Math.floor(rand()*4)];
      g.fillRect(x+1,y+1,15,15); g.fillStyle='#ffd9be4d'; g.fillRect(x+1,y+1,15,1);
    }
  },[3,1]);
  const TILE=new MeshToonMaterial({map:tileTex,gradientMap:GRAD});
  function eave(){
    const points=[];
    let lower;
    for(const [y,w,d] of [[5.06,3.5,2.5],[5.2,4.15,3.1],[5.66,4.85,3.8],[6.31,5.12,4.08]]){
      const upper=[[-w,y,d],[w,y,d],[w,y,-d],[-w,y,-d]];
      if(lower) for(let i=0;i<4;i++) {
        const j=(i+1)%4;
        points.push(...lower[i],...lower[j],...upper[j],...lower[i],...upper[j],...upper[i]);
      }
      lower=upper;
    }
    const geo=new BufferGeometry();
    geo.setAttribute('position',new Float32BufferAttribute(points,3));
    geo.computeVertexNormals();
    return geo;
  }
  const bevel=eave();
  const numTex=canvasTex(128,64,(g,w,h)=>{ g.fillStyle='#2f5f9e'; g.fillRect(0,0,w,h); g.fillStyle='#fff'; g.font='700 44px "Noto Sans TC",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('64',w/2,h/2+2); });
  const panes=paint(256,256,g=>{
    g.fillStyle=ink;g.fillRect(0,0,256,256);
    for(let i=0;i<3;i++){
      let x=6+84*i;g.fillStyle='#aad4db';g.fillRect(x,7,76,62);
      g.fillStyle=['#6095a7','#648fa1','#557f93'][i];g.fillRect(x,77,76,172);
      g.fillStyle='#d9f4ec77';g.fillRect(x,80,76,28);g.fillRect(x,8,76,11);
    }
    g.fillStyle='#c4d1cc';g.fillRect(0,248,256,8);
  });
  // 影片一 24:34、25:31，藍白對旗與五瓣校徽。
  const ribbons=['#f6f6ee','#6788c6'].map((color,n)=>paint(128,384,g=>{
    g.fillStyle=color;g.fillRect(0,0,128,384);
    g.translate(64,192);g.textAlign='center';g.textBaseline='middle';
    if(!n){
      g.rotate(pi/2);g.fillStyle='#596e93';g.font='500 30px Georgia,serif';
      g.fillText('NATIONAL CHENGCHI',0,14,353);
      g.fillText('UNIVERSITY',0,-18)
    }else{
      g.strokeStyle='#f9fbff';g.lineWidth=3;
      for(const radius of [20,23,26]){
        g.beginPath();
        for(let j=0;j<5;j++){
          const a=tau*j/5-pi/2;
          g.arc(Math.cos(a)*24,Math.sin(a)*24,radius,a-1.48,a+1.48)
        }
        g.closePath();g.stroke()
      }
      g.fillStyle='#f7f5ec';g.beginPath();g.arc(0,0,31,0,tau);g.fill();
      g.fillStyle='#5d78af';g.font='900 39px '+serif;g.fillText('政',0,1)
    }
    g.setTransform(1,0,0,1,0,0);g.fillStyle='#e3e6df';g.fillRect(0,376,128,8)
  },false));
  const label=map=>basic({map,transparent:true,alphaTest:.18});
  return {grid:TILE,granite:GRANITE,base:GRANITE2,bevel,panes,ribbons,
    crest:label(badgeTex),number:basic({map:numTex}),tower:label(nameTex),wallName:label(enTex),
    manual:text('人工收費車道',null,ivory,96,512)};

}

// 以同一個幾何套用靜態材質，納入預覽器的分區合批與遠近裁切。
function shape(k,geo,x,y,z,col,cast=true){
  const m=k.box(x,y,z,1,1,1,col);
  m.geometry=geo;m.castShadow=cast;
  return m
}

function obelisk(k,mat){
  const {box,cyl,plane,near,wall}=k;
  const X=63.9,Z=-128.7,a=-pi+pi/4,co=Math.cos(a),si=Math.sin(a);
  const XZ=(u,v)=>[X+co*u+si*v,Z-si*u+co*v];
  function block(u,y,v,w,h,d,c,out=.024,r=.058){
    const [x,z]=XZ(u,v);
    return box(x,y,z,w,h,d,c,out,r,a)
  }
  block(0,.21,0,5.13,.42,3.05,'#ad9281');
  block(0,1.28,0,4.76,1.96,2.86,mat.base,.045,.085);
  block(0,2.25,0,4.65,.14,2.89,'#975250',.01);
  block(-.37,2.83,0,3.09,1.41,2.62,mat.base,.035,.09);
  wall(X,Z,4.94,3.05,a);
  const ob=block(1.92,2.82,0,1.19,5.48,2.43,mat.granite);
  ob.rotation.set(0,a,.38,'YXZ');
  const [x,z]=XZ(-.37,0);
  const tower=cyl(x,8.58,z,.78*Math.SQRT2,1.17*Math.SQRT2,11.96,mat.granite,.049,4);
  tower.rotation.y=a+pi/4;
  for(const [y,w,h,material] of [[11.53,1.46,1.46,mat.crest],[7.61,1.12,5.83,mat.tower]]){
    const [cx,cz]=XZ(-.37,1.17-(y-2.6)*.39/11.96+.034);
    plane(cx,y,cz,w,h,material,a).rotation.set(-Math.atan(.39/11.96),a,0,'YXZ')
  }
  box(57.46,.673,-129.69,9.94,1.36,.72,mat.base,.03,.071);
  box(57.46,.14,-129.69,10.10,.25,.81,'#92544f',.024,.051);
  plane(57.46,.818,-130.067,9.47,.628,mat.wallName,pi);
  wall(57.46,-129.69,9.95,.77);
  // 低花台讓金色英文校名保持完整可見。
  box(59.74,.139,-130.74,14.35,.28,1.14,sand,.018,.072);
  box(59.74,.33,-130.74,14.10,.26,.94,'#68a73d',.009,.13);
  wall(59.74,-130.74,14.35,1.13);
  near(45,()=>{
    for(let i=0;i<34;i++){
      const x=52.86+i*.414,z=-130.67-.17*Math.cos(i*1.71);
      cyl(x,.463+.048*Math.cos(i*2.4),z,.156,.113,.134,i%4?'#ffd242':'#ffac31',0,6)
    }
  });
  // 原版入口信號燈及修剪成錐形的兩棵灌木。
  cyl(67.92,2.6,-132.81,.1,.12,5.2,'#8e9499',.016,8);
  box(66.52,4.8,-132.81,2.8,.14,.14,'#8e9499');
  box(65.22,4.55,-132.81,.9,.4,.35,'#2e3a33',.02,.052);
  k.ball(64.97,4.55,-133.005,.11,.11,.054,basic({color:'#52e08a'}));
  wall(67.92,-132.81,.26,.26);
  for(const x of [65.74,66.8]){
    cyl(x,1.25,-130.18,.07,.59,2.22,'#38864c',.031,9);wall(x,-130.18,.85,.88)
  }
}

function paintGateStrip(k){
  return k.paint(64,320,(g,w,h)=>{
    g.fillStyle='#285791';g.fillRect(0,0,w,h);
    g.fillStyle='#f3f7ee';
    for(let j=0;j<7;j++){
      const y=25+j*40;
      g.fillRect(20,y,24,4);g.fillRect(24,y+10,16,4);g.fillRect(20,y+21,24,4);
      g.fillRect(28+4*(j%2),y-3,4,27)
    }
  },false)
}
// 白模屋頂投影為 8.6 × 10 公尺。兩側紅磚門房靠車道留設穿堂。
function lodge(k,mat,x,side){
  const {box,plane,wall,near}=k;
  const z=-115.52,w=6.86,d=6.36,main=x+side*1.17,pier=x-side*3.09;
  const tile=mat.grid,metal='#333c40',seam='#6e3733';
  box(main,1.34,z,4.52,2.68,d,tile,.021);
  wall(main,z,4.52,d);
  box(pier,1.34,z,.68,2.68,d,tile,.024);
  wall(pier,z,.68,d);
  box(x,3.674,z,w,2.11,d,tile,.033);
  box(x,2.65,z,w+.09,.13,d+.06,'#975446',.01);
  // 原版正面牆墩的五道橫縫、室外小燈和窗套。
  near(55,()=>{
    for(const y of [.15,.71,1.25,1.79,2.34]){
      box(main,y,z,4.567,.074,d+.07,seam);
      box(pier,y,z,.722,.074,d+.07,seam);
    }
    for(const dx of [-1.68,1.68]){
      box(main+dx,1.28,z-d*.5-.145,1.086,2.56,.315,tile,.018);
      box(main+dx*.672,1.29,z-d*.5-.222,.072,2.47,.196,seam);
    }
    box(main,.42,z-d*.5-.23,2.26,.84,.31,tile);
    box(main,.89,z-d*.5-.24,2.34,.11,.46,'#686664',.01);
    box(main,1.69,z-d*.5-.045,2.28,1.57,.115,'#67453b');
    for(const dx of [-.68,0,.68])box(main+dx,1.71,z-d*.5-.191,.075,1.56,.07,metal);
    box(main,1.02,z-d*.5-.19,2.16,.09,.13,metal);
    box(main,2.51,z-d*.5-.25,2.46,.17,.6,seam,.012);
    box(main,2.41,z-d*.5-.36,2.26,.037,.32,metal);
    box(x,2.85,z-d*.5-.06,.29,.17,.15,metal);
    box(x,2.85,z-d*.5-.143,.21,.086,.05,'#ffebba')
  });
  plane(main,1.72,z-d*.5-.139,2.1,1.32,mat.panes,pi);
  for(const i of signs){
    for(const off of [-2.43,-1.37,1.37,2.43]){
      const px=x+off,pz=z+i*(d*.5+.016);
      plane(px,4.09,pz,.845,.90,mat.panes,angle(i));
      plane(x+i*(w*.5+.016),4.09,z+off*.89,.79,.89,mat.panes,i*pi/2);
      near(50,()=>{
        box(px,3.61,pz,.915,.086,.205,concrete);
        box(px,3.17,pz,.81,.711,.051,'#8d483e');
        box(px,3.15,pz+.039*i,.69,.57,.054,'#b7634a');
        box(x+i*(w*.5+.048),3.61,z+off*.89,.17,.087,.88,concrete);
        box(x+i*(w*.5+.03),3.17,z+off*.89,.05,.711,.806,'#9c4d41')
      })
    }
    const face=z+i*3.18;
    if(i===1){
    box(main,1.67,face,2.89,1.65,.17,'#794039');
    plane(main,1.64,face+i*.10,2.64,1.45,mat.panes,angle(i));
    box(main,.86,face,3.07,.125,.63,'#ccc4ae',.011);
    box(main,2.51,face,3.09,.156,.68,'#93473a',.011);
    for(const sign of signs)box(main+sign*1.428,1.31,face,.22,2.62,.485,brick,.012);
    }
    const inner=main-2.269*side;
    plane(inner,1.57,z+i*1.436,1.90,1.48,mat.panes,-side*pi/2);
    box(inner,.787,z+i*1.436,.36,.136,2.19,'#bda894',.01);
  }
  // 指南路向內看，右側門房臨車道的柱上有長條藍牌，文字太小只畫白色筆畫。
  if(side<0){
    const blue=paintGateStrip(k);
    box(pier,1.51,z-3.246,.348,1.712,.048,'#c9d4dc',.009,.018);
    plane(pier,1.51,z-3.281,.317,1.68,blue,pi)
  }else plane(pier,1.86,z-3.24,.57,.33,mat.number,pi);
  // 向外翻的混凝土帽簷，頂緣收深色金屬細條。
  const eave=shape(k,mat.bevel,x,.744,z,'#777572');
  eave.scale.set(8.60/10.24,.75,9.85/8.16);
  box(x,4.65,z,7.22,.095,6.77,metal,.009);
  box(x,5.473,z,8.605,.072,9.898,metal);
  box(x,5.58,z,8.67,.205,9.91,'#aea99e',.021,.075);
  box(x,5.72,z,8.72,.11,9.94,iron,.011,.045);
  box(x,5.8,z,8.13,.07,9.35,'#bfc1b9');
  near(66,()=>{
    for(const s of signs){
      for(let j=-5;j<=5;j++)box(x+.767*j,5.54,z+4.957*s,.04,.28,.043,metal);
      for(const dx of [-3.12,-1.565,0,1.565,3.12])box(x+dx,5.191,z+s*4.79,.034,.678,.035,metal).rotation.x=s*.41;
      box(x+3.31*s,5.87,z-4.33,.062,.28,.06,ink);
      box(x+3.31*s,6.045,z-4.34,.53,.126,.434,iron,.01,.045).rotation.x=-.34;
    }
  });
  // 背面的外掛樓梯及扶手。
  const left=x-side*.08,last=left+side*3.38;
  wall((left+last)*.5,z+3.875,3.4,1.43);
  for(let i=0;i<10;i++){
    const h=(i+1)*.263;
    box(left+side*(.169+i*.338),h/2,z+3.86,.341,h,1.34,'#e1dccd',.009)
  }
  box((left+last)*.5,1.83,z+4.47,4.29,.91,.164,'#d1cbbc',.016,.04).rotation.z=.655*side;
  box(last,1.796,z+4.47,.286,3.58,.204,'#d1cbbc',.016,.036)
}

// 沿大道方向錯半磚，外圈與門房步道共用灰色石材。
function stoneWalk(g,x,z,w,d){
  const rand=sequence(431),tones=['#c4c3bb','#c9c8bf','#b8bab6','#d1cec5','#bfc1ba'];
  g.fillStyle='#999d99';g.fillRect(x,z,w,d);
  for(let i=0;i<w/.36;i++){
    for(let j=0;j<d/.72+(i%2)*.5;j++){
      g.fillStyle=tones[Math.floor(rand()*tones.length)];
      g.fillRect(x+i*.36+.009,z+(j-(i%2)*.5)*.72+.009,.342,.702)
    }
  }
}

// 安全島留在白模中線。兩側是車道，另可從門房穿堂入校。
function booth(k,mat){
  const {box,cyl,wall,plane,near,flat}=k;
  const x=48.84,z=-116.33;
  const walk=k.paint(512,512,(g,w,h)=>{
    g.scale(w/4.32,h/4.32);stoneWalk(g,0,0,4.32,4.32)
  });
  walk.name='road:gate';
  walk.map.wrapS=walk.map.wrapT=RepeatWrapping;
  walk.map.repeat.set(2,6.4);
  const junction=-105.3,entry=-130.6;
  flat(48.86,.021,(entry+junction)/2,11.68,junction-entry,asphalt);
  for(const [a,b] of [[34.87,43.02],[54.7,64.27]]){
    flat((a+b)/2,.021,(-133+junction)/2,b-a,133+junction,walk)
  }
  wall(x,z,2.72,6.00);
  box(x,.17,z,2.73,.34,6.04,'#ccc2af',.023,.16);
  box(x,.623,z,2.208,.677,5.24,'#dbd9cc',.024,.105);
  box(x,1.779,z,2.144,1.663,5.03,ink,.022,.113);
  box(x,.97,z,2.331,.134,5.35,'#a9aaa1',.012,.04);
  for(const i of signs){
    plane(x,1.79,z+2.535*i,1.9,1.52,mat.panes,angle(i));
    for(const j of signs)plane(x+1.084*i,1.79,z+j*1.218,2.35,1.52,mat.panes,i*pi/2);
    box(x+1.095*i,1.775,z,.087,1.60,.124,'#d8d5c4');
    box(x+1.19*i,.79,z+3.15,.483,1.55,.514,yellow,.012,.053);
    wall(x+1.19*i,z+3.15,.5,.53);
    const rod=box(x+1.19*i,2.514,z+3.15,.121,2.8,.125,yellow,.01,.029);
    rod.rotation.x=.04;
    near(47,()=>{
      for(let j=0;j<5;j++)box(x+1.19*i,1.78+j*.45,z+3.15+.04*(j*.45-.736),.133,.188,.134,ink).rotation.x=.04;
      for(let j=0;j<3;j++)box(x+1.19*i,.38+j*.36,z+3.15,.49,.106,.525,ink);
    });
    for(let j=0;j<3;j++){
      const u=x+4.64*i,v=-123.31+1.78*j;
      cylinderCone(u,v);wall(u,v,.34,.34)
    }
    function cylinderCone(u,v){
      box(u,.07,v,.456,.124,.456,'#d96436',0,.048);
      cyl(u,.426,v,.043,.194,.661,'#f37537',.008,7);
      cyl(u,.502,v,.09,.113,.111,ivory,0,7)
    }
    for(let j=0;j<2;j++)flat(x+2.946*i,.036,-126.91+j*.32,3.46,.127,ivory);
    for(let j=0;j<3;j++)flat(x+5.39*i,.035,-113.8-j*5,.134,4.67,'#fff7c1')
  }
  // 中央警衛亭保留五道壓條、正面窗框、四盆栽和收費車道直牌。
  box(x,2.86,z,3.20,.54,6.09,'#a9a9a1',.034,.13);
  for(let i=0;i<5;i++)box(x,2.61+i*.122,z,3.236,.036,6.13,'#333c40');
  near(54,()=>{
    for(const i of signs)for(const j of [-1,0,1]){
      box(x+j,1.79,z+i*2.565,.065,1.55,.08,'#333c40');
      box(x+i*1.117,1.79,z+j*2.407,.08,1.53,.065,'#333c40')
    }
    for(let j=0;j<4;j++){
      const u=x-.87+j*.58;
      cyl(u,.493,z-2.786,.22,.16,.33,'#66544a',.01,9);
      k.ball(u,.772,z-2.786,.26,.22,.25,j%2?'#56783f':'#365c43');
    }
  });
  cyl(x-1.28,1.28,z-3.13,.053,.058,2.56,'#9aa0a6',.009,6);
  box(x-1.28,1.95,z-3.13,.474,1.675,.085,'#1f4fa3',.016,.032);
  for(const dir of signs)plane(x-1.28,1.95,z-3.13+dir*.049,.398,1.527,mat.manual,angle(dir));
  wall(x-1.28,z-3.13,.32,.16);
  box(x,3.17,z,3.34,.146,6.22,iron,.016,.064);
  box(x,3.27,z,2.96,.078,5.92,'#b7b8ae');
  box(x,.172,-109.53,1.92,.38,6.81,'#c5bca7',.016,.131);
  wall(x,-109.53,1.92,6.81);
  for(let i=0;i<5;i++)k.ball(x,.517,-112.04+1.26*i,.824,.524,.813,i%2?'#479653':'#6ca348');
  for(const s of signs){
    let left=s===1?63.25:30.98;
    const n=s===1?5:3;
    box(left+n/2,.44,-115.51,n,.81,.56,'#b55d49',.029,.063);
    wall(left+n/2,-115.51,n,.58);
    box(left+n/2,1.63,-115.51,n,.12,.128,ink,.009);
    for(let j=0;j<n*4;j++)box(left+j*.25,.93,-115.51,.05,1.60,.061,ink)
  }
}

// 延用原遊戲椰樹葉軸結構，合併為八片緊湊的雙面葉組。
function frond(){
  const points=[];
  const stem=t=>[0,3.6*t*(1-t)-.42*t,3.42*t];
  for(let i=0;i<6;i++){
    const t=i/6,a=stem(t),b=stem(t+1/6);
    for(const s of signs){
      const w=s*(.064+.28*Math.sin(pi*t)**.7);
      const tip=[w,a[1]-Math.abs(w)*.9,a[2]+.54],end=[w*.81,b[1]-Math.abs(w)*.97,b[2]+.26];
      points.push(...a,...tip,...b,...b,...tip,...end,...a,...b,...tip,...b,...end,...tip)
    }
  }
  const geo=new BufferGeometry();geo.setAttribute('position',new Float32BufferAttribute(points,3));geo.computeVertexNormals();
  return geo
}
export function palmRow(k){
  const {wall,cyl,near}=k;
  const leaf=frond();
  return function palm(x,z,h){
    wall(x,z,.65,.65);
    cyl(x,h/2,z,.223,.336,h,'#bcae96',.032,8);
    cyl(x,h+.509,z,.252,.237,1.21,'#7ea84c',.019,8);
    for(let i=0;i<8;i++){
      const m=shape(k,leaf,x,h+1.08,z,i%2?'#348558':'#78b147');
      m.rotation.set(i%2?.34:-.09,x*.52+i*pi/4,0,'YXZ');m.scale.set(1.69,.86,1.03+.158*Math.sin(i*1.3))
    }
    near(45,()=>{for(let i=0;i<4;i++)cyl(x,h-.33-i*.729,z,.247+i*.012,.255+i*.012,.057,'#a48d70',0,8)})
  }
}
function boulevard(k,mat){
  const {box,cyl,plane,near,tree,wall}=k;
  const palm=palmRow(k);
  function lamp(x,z){
    wall(x,z,.367,.367);
    box(x,.239,z,.216,.466,.216,iron,.014,.035);
    box(x,2.4,z,.122,4.51,.122,'#92a0a9',.008);
    box(x,4.621,z,.39,.093,.39,iron);
    cyl(x,4.791,z,.122,.463,.258,'#748799',.011,4).rotation.y=pi/4;
    for(const y of [2.456,4.498])box(x,y,z,1.613,.044,.057,iron);
    for(const s of signs)for(const dir of signs)plane(x+s*.466,3.477,z+dir*.022,.632,2.026,mat.ribbons[+(s===1)],angle(dir))
  }
  for(const s of signs){
    for(const z of [-98.1,-86.13,-63.29,-52.21])lamp(49.89+s*5.86,z);
    for(const z of [-90.52,-58.30]){
      const x=49.90+s*6.173;
      box(x,.205,z,1.526,.398,5.935,sand,.022,.138);
      box(x,.402,z,1.341,.051,5.717,'#786246');
      wall(x,z,1.55,5.94);
      tree(x,z,s<0?1.27:1.35,.437);
      for(const j of signs){
        box(x,.744,z+1.586*j,1.24,.677,2.23,j<0?'#65b352':'#60a946',.012,.278);
        near(43,()=>{
          for(let i=0;i<5;i++)cyl(x+.27*Math.sin(i*2),1.094,z+j*(.976+.299*i),.124,.096,.107,i%2?'#ffce45':'#ff8266',0,5)
        })
      }
    }
    // 兩院凹庭各有兩座固定花臺，椰樹樹幹收在花臺內，避開中軸、側門和活動場地。
    for(const z of [-78.76,-70.6])palm(49.72+s*11.66,z,s<0?6.64:7.39);
    for(const z of [-83.34,-65.47])palm(49.962+s*8.67,z,s<0?7.62:8.24);
    for(const z of [-96.21,-54.92])palm(49.93+s*6.222,z,s<0?6.42:6.13);
    for(const z of [-80.19,-68.84]){
      const x=50+s*7.33;
      box(x,.16,z,1.62,.308,2.43,'#d6cfb6',.019,.121);
      box(x,.374,z,1.368,.405,2.191,'#84bd4e',0,.175);
      wall(x,z,1.62,2.43);
      tree(x,z,s<0?1.08:1.14,.43)
    }
    for(const z of [-107.48,-125.92])tree(49.81+s*(z<-120?15.76:11.985),z,1.124);
    lamp(48.886+s*6.708,-123.58)
  }
}

function fountain(k){
  const {cyl,near,wall,paint}=k,x=49.956,z=-74.488;
  // 半張橢圓鏡射成整圈。格柵和扇形石磚畫在同一底面，避免細柵條遠看閃爍。
  const rx=8.871,rz=8.014;
  const plaza=paint(1024,512,(g,w,h)=>{
    const rand=sequence(114),tones=['#bdb2a2','#b4a796','#cabba7','#ada59c','#c2b5a8','#afa192'];
    g.translate(w/2,0);g.scale(w/(2*rx),h/rz);
    stoneWalk(g,-rx,0,2*rx,rz);
    function band(r,color,width){
      g.beginPath();g.ellipse(0,0,5+r,3.21+r,0,0,pi);
      g.strokeStyle=color;g.lineWidth=width;g.stroke()
    }
    // 每排依周長分格，磚縫隨相鄰排交錯。
    const pitch=.17,rows=13;
    band(rows*pitch+.035,'#928b81',.09);
    for(let j=0;j<rows;j++){
      const r=j*pitch,n=Math.round(pi*(4.19+r)/.205);
      band(r+pitch/2,'#8e877e',pitch+.006);
      for(let i=0;i<n+(j%2);i++){
        const a=(i-(j%2)*.5)*pi/n,b=a+pi/n;
        g.beginPath();
        g.ellipse(0,0,5+r+.009,3.21+r+.009,0,a+.002,b-.002);
        g.ellipse(0,0,5+r+pitch-.009,3.21+r+pitch-.009,0,b-.002,a+.002,true);
        g.closePath();g.fillStyle=tones[Math.floor(rand()*tones.length)];g.fill()
      }
    }
    band(-.15,'#444b50',.35);
    band(.005,'#778082',.034);
    for(let i=0;i<=160;i++){
      const a=i*pi/160,u=Math.cos(a),v=Math.sin(a);
      g.beginPath();g.moveTo(4.71*u,2.92*v);g.lineTo(4.98*u,3.19*v);
      g.strokeStyle=i%10?'#838986':'#a2a59c';g.lineWidth=i%10?.032:.056;g.stroke()
    }
  });
  // 圓柱頂面的 U 沿 Z 軸、V 沿 X 軸，轉回大道的方向再鏡射。
  plaza.map.rotation=pi/2;
  plaza.map.wrapT=MirroredRepeatWrapping;
  plaza.map.repeat.y=2;
  plaza.map.offset.y=2;
  function disc(a,b,y,d,col,out=0){
    const m=cyl(x,y,z,a,a,d,col,out,40);
    m.scale.z=b;return m
  }
  // 以略高的鋪磚圓盤銜接大道地坪。
  const base=disc(rx,rz,.017,.032,plaza);base.castShadow=false;
  // 25:40、26:32 水池為靜水。保留原外徑及碰撞，淺色水面烘入樹影和碎光。
  const grit=paint(256,256,(g,w,h)=>{
    const rnd=sequence(242);
    g.fillStyle='#c9ab88';g.fillRect(0,0,w,h);
    for(let i=0;i<5500;i++){
      g.fillStyle=['#f4dcc2','#9d856d','#856c5b','#b9967c','#e1c09d'][i%5];
      g.fillRect(w*rnd(),h*rnd(),.7+rnd()*1.4,.8+rnd()*2.3)
    }
    g.fillStyle='#795d4f88';for(let i=0;i<8;i++)g.fillRect(i*32,0,.82,h)
  });
  const water=paint(512,384,(g,w,h)=>{
    const rnd=sequence(2604);
    const c=g.createLinearGradient(53,33,453,315);
    c.addColorStop(0,'#718f78');c.addColorStop(.31,'#92b7aa');c.addColorStop(.62,'#a5c7c1');c.addColorStop(1,'#d3c9a3');
    g.fillStyle=c;g.fillRect(0,0,w,h);
    for(let i=0;i<260;i++){
      const a=rnd()*tau,r=.93+rnd()*.28;
      g.fillStyle=i%3?'#34584412':'#76938d20';g.beginPath();
      g.ellipse((1+r*Math.sin(a))*256,(1+r*Math.cos(a))*192,21+rnd()*33,rnd()*30,0,0,tau);g.fill()
    }
    for(let i=0;i<110;i++){
      const x=rnd()*w,y=rnd()*h;
      g.fillStyle=i%3?'#f6feee89':'#42796133';
      g.fillRect(x,y,3+rnd()*15,.7+rnd()*2)
    }
    const c2=g.createRadialGradient(181,258,4,181,258,42);
    c2.addColorStop(0,'#fffff1');c2.addColorStop(.31,'#fcfff984');c2.addColorStop(1,'#f5f4e000');
    g.fillStyle=c2;g.fillRect(137,215,88,88)
  },false);
  disc(4.707,2.956,.207,.344,grit);
  disc(4.445,2.766,.398,.022,water).castShadow=false;
  const rim=shape(k,new TorusGeometry(4.548,.219,8,48),x,.424,z,grit);
  rim.rotation.x=-pi/2;rim.scale.y=.624;rim.scale.z=.854;
  for(let i=-5;i<=5;i++){
    const t=i/5.5;
    wall(x+4.492*t,z,.825,5.955*Math.sqrt(1-.895*t*t))
  }
  near(48,()=>{
    for(let i=0;i<8;i++){
      const a=i*pi/4,dx=3.817*Math.sin(a),dz=2.19*Math.cos(a);
      cyl(x+dx,.406,z+dz,.107,.13,.021,'#435b59',0,9);
      cyl(x+dx,.421,z+dz,.054,.068,.016,'#dde5cd',0,8)
    }
  })
}

export function avenue(k){
  const mat=materials(k);
  obelisk(k,mat);
  lodge(k,mat,39.08,-1);lodge(k,mat,58.665,1);
  booth(k,mat);
  boulevard(k,mat);
  fountain(k)
}
