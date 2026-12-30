// B08。從四維道望向商院為白模的負 Z，正面沿第 16 邊。上層維持測繪輪廓，
// 低層玻璃牆退入塔樓下，台階與右側院牌均收在排水帶內側。尺寸依街景及正面照片估算。
const cx=112.75, doorZ=-56.9, toe=-51.05, step=.275, rise=.17, count=8;
const landing=toe-step*count, top=rise*count;
const stone='#e3dfd8', sill='#bab5b1', base='#a67f7c', seam='#876d6c', frame='#c8c8c0';

function tower(k){
  const B=k.box, P=k.plane, mid=113.39, width=42, bay=width/7;
  // 從上往下三層長陽台、五層成對寬窄窗。窗格合在一張圖上，另建挑板和端牆。
  const facade=k.paint(1008,512,g=>{
    g.scale(1008/1344,512/832);
    const r=(c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
    r(stone,0,0,1344,832);
    for(let i=0;i<1344;i+=8)r('#c6bcbc60',i,0,1,832);
    for(let j=0;j<832;j+=8)r('#c6bcbc60',0,j,1344,1);
    for(let i=0;i<7;i++)for(let j=0;j<8;j++){
      const x=i*192,y=j*104;
      if(j<3){
        r('#6d6665',x+3,y+1,186,97);
        for(let a=0;a<5;a++){
          r('#505769',x+9+a*35,y+13,33,73);
          r('#707a88',x+10+a*35,y+19,15,49);
        }
        for(let a=0;a<12;a++)r('#ccc7bd',x+6+a*16,y+71,2,32);
        r('#dad4cc',x+3,y+69,186,3);
      }else{
        for(const [u,w] of [[10,19],[40,49],[103,49],[163,19]]){
          r('#a8a39f',x+u-1,y+19,w+2,62);
          r('#4b4e59',x+u,y+20,w,58);
          r(i%3===j%3?'#646978':'#555e6e',x+u+2,y+23,w-4,53);
          r(frame,x+u,y+36,w,2);
          if(w>28)r(frame,x+u+w*.5,y+21,2,15);
          r('#eee9df',x+u,y+79,w,2);
        }
        r('#c7bcb5',x,y+103,192,1);
      }
    }
  });
  P(mid,26.82,-53.54,width,26,facade);
  B(mid,40.12,-53.52,42.27,1.07,.65,'#ae8881',.028);
  B(mid,39.55,-53.27,42.4,.16,.56,stone,.01);
  B(mid,40.83,-53.46,42.42,.13,.58,stone,.012);
  for(let i=0;i<3;i++){
    const y=30.07+3.25*i;
    B(mid,y,-53.03,42.05,.32,1.18,stone,.023);
    B(mid,y-.18,-52.56,42,.078,.28,seam);
    B(mid,y+.86,-52.56,42,.065,.082,'#776f6a');
    // 端面三道短橫簷。
    for(const s of [-1,1])B(mid+s*21.15,y,-56.1,.62,.37,4.86,'#c1a6a2',.023);
  }
  for(let i=0;i<=7;i++){
    const x=mid-width/2+i*bay;
    B(x,34.82,-53.01,.4,9.48,1.26,stone,.026);
    B(x,21.96,-53.47,.27,15.98,.21,'#e7e2dd');
  }
  // 低層左側兩跨是實牆開窗，右方五跨在挑高玻璃門廳之上。
  const band=k.paint(960,160,g=>{
    g.fillStyle='#525967';g.fillRect(0,0,960,160);
    g.fillStyle='#89949e';g.fillRect(0,39,960,41);
    g.fillStyle=frame;
    for(let i=0;i<5;i++)for(const a of [57,96,135])g.fillRect(i*192+a,0,3,160);
    for(const a of [34,80,124])g.fillRect(0,a,960,4);
  });
  P(mid+6,11.11,-53.55,30,3.37,band);
  for(let i=0;i<=5;i++)B(mid-9+i*bay,11.12,-53.31,.48,3.6,.66,stone,.022);
  B(mid,13.35,-53.27,width+.1,1.17,.83,stone,.023);
  B(mid,13.99,-53.17,width,.096,.71,'#bba49c');
  for(const [i,ch] of [...'院學商'].entries()){
    P(mid+(i-1)*5.78,13.35,-52.83,1.25,1.12,k.text(ch,null,'#524e51',128,128,'"Noto Serif TC","Songti TC",serif'));
  }
  const windows=k.paint(448,256,g=>{
    g.fillStyle='#525c66';g.fillRect(0,0,448,256);
    g.fillStyle='#738291';g.fillRect(0,0,448,72);
    g.fillStyle=frame;g.fillRect(0,72,448,9);
    for(const x of [109,219,329])g.fillRect(x,0,8,256);
    g.fillStyle='#e1d9d1';g.fillRect(0,242,448,14);
  });
  for(const x of [95.38,101.38])P(x,11.1,-53.54,4.34,2.01,windows);
  for(const [x,w] of [[95.46,16.59],[130.04,16.58]]){
    B(x,3.28,-53.565,w,6.56,.15,base);
    B(x,7.97,-53.58,w,2.78,.17,stone);
    for(let i=-1;i<=1;i++)for(const y of [1.71,4.83,7.99]){
      const u=x+i*5.34;
      P(u,y,-53.45,3.42,1.76,windows);
      B(u,y-.9,-53.42,3.55,.095,.22,y>6?sill:seam);
    }
  }
}

function lobby(k){
  const B=k.box, P=k.plane;
  const glass=k.paint(960,512,g=>{
    g.scale(960/1152,1);
    const r=(c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
    r('#334452',0,0,1152,512);
    for(let i=0;i<12;i++){
      const x=i*96;
      r(['#455b71','#435268','#52667b'][i%3],x,0,94,305);
      r('#74899a',x,74,94,43);
      r('#3f4853',x,230,94,46);
      r('#4b6661',x,314,94,110);
      r('#a4aeb0',x,0,3,512);
    }
    for(let i=0;i<11;i++)r('#aeb4b4',0,i*51,1152,3);
    // 中央玻璃門與兩旁側門。主門用較亮的門框和兩扇把手標示。
    for(const x of [201,576,951]){
      r(x===576?'#d6cebd':'#95999b',x-104,311,208,201);
      for(const u of [x-98,x+3]){
        r('#314251',u,317,95,185);
        r(x===576?'#58768a':'#3b505e',u+4,321,87,148);
        r(frame,u,381,95,4);
      }
      for(const s of [-1,1])r('#e3c589',x+s*12-2,403,5,47);
    }
  });
  P(cx,(top+9.35)/2,doorZ+.05,17.95,9.35-top,glass);
  B(cx,top/2,(doorZ+landing)/2,17.92,top,landing-doorZ,sill);
  k.flat(cx,top+.008,doorZ+.82,3.45,1.37,'#69505b');
  // 雨棚正面留白。兩根主柱分立於中央約一跨的位置，後方接退縮的梁柱。
  const ceiling=k.paint(512,256,g=>{
    g.fillStyle='#ded8d0';g.fillRect(0,0,512,256);
    g.fillStyle='#aaa49d';
    for(let i=0;i<=12;i++)g.fillRect(i*512/12,0,1.2,256);
    for(let i=0;i<=6;i++)g.fillRect(0,i*256/6,512,1.2);
    for(let i=0;i<6;i++)for(const y of [21,149,234])for(const [r,c] of [[4.4,'#92877d'],[2.8,'#fff4cd']]){
      g.fillStyle=c;g.beginPath();g.arc(21+i*85.33,y,r,0,Math.PI*2);g.fill()
    }
  },false);
  B(cx,8.64,-54.16,13.23,.65,5.46,stone,.042);
  P(cx,8.303,-54.16,13.19,5.43,ceiling).rotation.x=Math.PI/2;
  B(cx,7.82,-54.17,7.74,.74,.85,'#bcb1aa',.034);
  for(const s of [-1,1]){
    const x=cx+s*3.43;
    B(x,4.84,-54.17,.91,6.96,.92,'#c8bbb4',.031);
    k.wall(x,-54.17,.91,.92);
    B(x,7.82,-54.95,.74,.75,3.86,'#bcb1aa',.02);
    B(cx+s*7.69,6.55,-55.14,2.62,.32,3.45,stone,.025);
    for(const y of [2.42,3.75,5.08,6.41]){
      B(x,y,-54.17,.94,.085,.95,seam);
      B(x,y+.052,-54.17,.942,.023,.952,'#8b7970')
    }
  }
  for(let i=0;i<count;i++){
    const h=rise*(i+1), z=toe-step*(i+.5);
    B(cx,h/2,z,17.92,h,step,i%2?'#c0b6b0':'#c6bdb6',.009);
    B(cx,h-.022,z+step/2,17.91,.04,.017,'#ebe4d7');
  }
  k.floor((x,z)=>Math.abs(x-cx)<8.96&&z<=toe&&z>=doorZ?
    Math.min(count,1+Math.floor((toe-z)/step))*rise:0);
}

// 斜坡沿左翼上升，矮牆終點讓出橫向轉彎空間，接入階梯平台。
function ramp(k,tile){
  const lo=94.45,hi=102.65,span=hi-lo,d=1.94,end=cx-8.96;
  const slope=k.box((hi+lo)/2,top/2-.064,-52.61,Math.hypot(span,top),.13,d,'#ccbfb8',.012);
  slope.rotation.z=Math.atan2(top,span);
  k.box((end+hi)/2,top/2,-52.61,end-hi,top,d,sill);
  k.floor((x,z)=>x>=lo&&x<=end&&Math.abs(z+52.61)<d/2?top*Math.min(1,(x-lo)/span):0);
  for(const [x,w,h] of [[95.58,2.26,.88],[98,2.58,1.21],[100.59,2.6,1.64],[102.85,1.92,1.98]]){
    k.box(x,h/2,-51.32,w,h,.64,tile,.016);
    k.box(x,h,-51.32,w,.065,.67,sill,.008);
    k.wall(x,-51.32,w,.64);
  }
  k.box(103.67,.99,-51.92,.44,1.98,.56,tile,.015);
  k.wall(103.67,-51.92,.44,.56);
}

function plaque(k,tile){
  // 深色院牌嵌在右側花台上。背牆、徽章、石材都在行人動線之外。
  const sx=124.4, sz=-51.57;
  const B=k.box;
  B(sx,1.03,sz,5.5,2.06,.72,tile,.023);
  B(sx,2.08,sz,5.56,.088,.78,stone,.012);
  B(sx,1.12,sz-.52,5.42,2.21,.35,tile,.017);
  B(sx,1.13,sz+.41,4.91,1.43,.14,'#45434a',.014);
  B(132.55,.205,-51.18,10.8,.41,.46,tile,.017);
  B(132.55,.418,-51.18,10.85,.055,.51,stone,.009);
  k.wall(132.55,-51.18,10.8,.46);
  k.wall(sx,-51.77,5.5,1.4);
  B(121.86,.93,-52.38,.47,1.86,2.28,tile,.014);
  k.wall(121.86,-52.38,.47,2.28);
  const inscription=k.paint(960,256,(g,w,h)=>{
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
  },false);
  k.plane(sx,1.13,sz+.493,4.82,1.31,inscription);
}

export function commerce(k){
  const tile=k.paint(256,96,g=>{
    g.fillStyle='#ddd6c9';g.fillRect(0,0,256,96);
    g.fillStyle='#b3a89e';
    for(let x=0;x<=256;x+=8)g.fillRect(x,0,1,96);
    for(let y=0;y<=96;y+=8)g.fillRect(0,y,256,1);
  });
  tower(k);
  lobby(k);
  ramp(k,tile);
  plaque(k,tile);
}
