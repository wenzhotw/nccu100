// 麥側門轉角的招牌與玻璃。共用一張圖集，兩側看見的字都朝外，窗格只畫在有開口的面。
import {sheetPanel} from './shop-signs.js';

export function macPanels(k){
 const names=[];
 const atlas=k.paint(1024,512,g=>{
  names.length=0;
  const cream='#fff9e9',ink='#263341',red='#c93336',gold='#ffd333',blue='#3076ac';
  function panel(name,bg,draw){
   const i=names.push(name)-1;
   g.save();g.translate(i%4*256,Math.floor(i/4)*128);
   rect(0,0,256,128,bg);
   draw();
   g.restore()
  }
  function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function label(t,x,y,w,size,c){
   g.font='900 '+size+'px "Noto Sans TC",sans-serif';g.fillStyle=c;
   g.textBaseline='middle';g.textAlign='center';g.fillText(t,x,y,w)
  }
  function circle(x,y,r,c){
   g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  // 上沿的金色拱門從路口正面就看得到，側吊牌另有紅色底板。
  for(const [name,bg] of [['arches','#30353a'],['blade',red]])panel(name,bg,()=>{
   // 左右鏡像共用同一條曲線，中心共用一根較短的拱柱。
   for(const dir of [-1,1]){
    g.save();g.translate(128,0);g.scale(dir,1);
    g.fillStyle=gold;g.beginPath();g.moveTo(0,45);
    g.bezierCurveTo(9,24,22,12,43,12);
    g.bezierCurveTo(82,12,109,50,114,115);
    g.lineTo(83,115);
    g.bezierCurveTo(81,62,63,22,43,22);
    g.bezierCurveTo(28,22,14,50,14,106);
    g.lineTo(0,106);g.closePath();g.fill();g.restore()
   }
  });
  panel('burgers',red,()=>label('McDonald’s',128,69,230,66,cream));
  panel('hi','#f6f4e7',()=>{
   for(const y of [4,101]){
    rect(0,y,256,12,'#e992a8');rect(0,y+12,256,10,'#87bfdc')
   }
   label('Hi',81,67,33,76,'#e13849');label('Life',153,67,73,76,blue);
   g.fillStyle='#e73954';g.beginPath();g.moveTo(107,78);
   g.bezierCurveTo(85,49,101,41,107,53);g.bezierCurveTo(114,41,129,49,107,78);g.fill()
  });
  panel('octopus','#353343',()=>{
   circle(40,53,25,cream);
   for(const x of [22,34,46,58])circle(x,76,7,cream);
   for(const x of [31,48])circle(x,49,4,ink);
   circle(40,61,7,ink);circle(40,61,4,cream);
   label('章魚燒',158,65,160,53,cream)
  });
  panel('straight','#24252d',()=>{
   rect(0,104,256,24,'#8763bc');rect(15,36,9,44,'#ae86dd');
   label('Straight A',138,57,196,51,cream)
  });
  panel('breakfast','#338c6a',()=>{
   rect(6,12,244,104,'#f8f0da');rect(6,90,244,14,'#ddac52');
   label('早餐',128,57,180,60,'#28795e')
  });
  panel('mos',red,()=>{
   label('摩斯漢堡',128,50,218,52,cream);
   rect(0,83,256,45,'#327658');label('MOS BURGER',128,105,203,26,cream)
  });
  panel('mosSide',red,()=>{
   label('MOS',128,54,209,60,cream);label('BURGER',128,93,169,23,cream)
  });
  panel('cos','#e66b32',()=>{
   label('康是美',128,59,197,64,cream);
   label('COSMED',128,100,134,25,cream)
  });
  panel('cosSide','#ec7134',()=>{
   // 長條牌橫著繪製，掛上時再轉正。
   g.translate(256,0);g.rotate(Math.PI/2);
   for(const [i,c] of [...'康是美'].entries())label(c,64,50+78*i,99,78,cream)
  });
  panel('door',ink,()=>{
   for(let i=0;i<4;i++){
    const x=5+i*62;
    rect(x,6,59,112,i===0||i===3?'#667f89':'#486271');
    rect(x,7,59,16,'#8ca5a9');rect(x,25,59,3,ink);
    for(let j=0;j<3;j++){
     rect(x+4+18*j,32,15,9,j===1?'#ecd498':'#c29363');
     rect(x+2+18*j,90,11,5,'#a78c6a')
    }
    rect(x,71,59,4,'#d4e2d6');rect(x,104,59,14,'#3e4c5b');
    if(i===1||i===2)rect(x+(i===1?51:5),60,3,23,cream)
   }
   for(const x of [13,202]){
    rect(x,40,39,51,'#e8b259');rect(x,44,39,9,red);
    circle(x+20,70,12,'#fcdd95');rect(x+6,68,28,5,'#79523a');
    rect(x+8,73,24,3,'#8aa04a');rect(x+12,86,17,2,cream)
   }
  });
  panel('corner','#e5e4d7',()=>{
   for(let i=0;i<4;i++){
    const x=4+i*63;
    rect(x,5,60,115,'#66848c');rect(x,8,60,14,'#c4d4ce');
    rect(x,24,60,3,'#edf3e6');rect(x,61,60,3,red);rect(x,64,60,3,blue);
    if(!i||i===3){
     rect(x+5,40,50,18,cream);rect(x+5,40,36,8,'#e28b54');
     for(let j=0;j<3;j++){
      rect(x+4,78+j*12,51,9,'#404f59');
      for(let t=0;t<6;t++)rect(x+6+t*8,79+j*12,6,7,['#acce8d','#d69766','#e5ded0','#e7c55d'][(j+t)%4]);
      rect(x+3,86+j*12,53,2,cream)
     }
    }else{
     rect(x+6,35,48,5,'#95b0b7');rect(x+7,40,23,4,'#829da9');
     rect(x+5,82,50,23,'#4b686e');rect(x+(i===1?46:3),56,9,9,cream)
    }
   }
  });
  panel('upper','#404953',()=>{
   for(let i=0;i<4;i++){
    const x=5+i*62;
    rect(x,5,59,117,i%2?'#506577':'#5b7281');
    rect(x,6,59,24,'#83919a');rect(x,31,59,3,ink);rect(x,105,59,17,'#435565');
    rect(x+3,38,34,3,'#8ca2ad');rect(x+40,38,8,3,'#8ca2ad');
    rect(x,98,59,4,'#3e4e58');rect(x+8,91,16,7,'#415764');
    rect(x+31,88,13,10,'#415764')
   }
  });
  panel('grille','#d7d2c4',()=>{
   for(let i=0;i<3;i++)rect(6+i*83,6,77,116,i===1?'#6d8288':'#526e79');
   for(let x=9;x<256;x+=11)rect(x,5,3,118,'#b4bdba');
   for(let y=20;y<124;y+=41)rect(0,y,256,5,'#bec7c3')
  });
  panel('shade','#559579',()=>{
   for(let i=0;i<256;i+=16)rect(i,0,4,128,'#a3c5aa');
   rect(0,110,256,18,'#38745d')
  })
 },false);
 const plane=sheetPanel(k,atlas,4,4,256,128);
 return (name,...args)=>plane(names.indexOf(name),...args)
}

// 校門內的貼磚、店內陳列和攤位菜單。顏色和零件取自原版指南路的櫥櫃與花車。
export function macDetails(k){
 const ink='#334354',pale='#f3f1df';
 const colors=['#dc6457','#e8bd55','#75a7c4','#79ac73','#dbdccb','#d88497'];
 const mat=k.paint(512,256,g=>{
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function cell(i,c,fn){
   g.save();g.translate(i%4*128,Math.floor(i/4)*128);rect(0,0,128,128,c);fn();g.restore()
  }
  for(const [i,c,line] of [[0,'#dcd8cb','#c7c3b8'],[1,'#ad9e97','#988b88'],[2,'#d6cbb6','#c4b8a4']]){
   cell(i,c,()=>{
    for(let y=3;y<128;y+=i===1?5:10){
     rect(0,y,128,1,line);
     for(let x=i===1&&y%10===3?12:3;x<128;x+=i===1?18:24)rect(x,y,1,i===1?5:10,line)
    }
   })
  }
  cell(3,'#818b8f',()=>{
   rect(4,4,120,120,'#babeb6');
   for(let y=11;y<119;y+=11)rect(8,y,112,6,'#606c70');
   rect(59,7,8,112,'#aeb4ae')
  });
  cell(4,pale,()=>{
   for(let j=0;j<4;j++){
    rect(5,j*30+5,118,27,'#546673');
    for(let t=0;t<6;t++){
     const x=10+t*18,y=j*30+11;
     rect(x,y,14,20,colors[(j*2+t)%6]);rect(x+2,y+6,10,5,pale)
    }
    rect(6,j*30+33,116,2,'#ba9b67')
   }
  });
  cell(5,'#f8edd5',()=>{
   rect(4,6,120,23,'#d37745');
   for(let i=0;i<3;i++){
    const x=9+38*i;
    rect(x,35,34,32,colors[1+i]);rect(x+5,38,23,21,pale);
    for(let y=75;y<116;y+=10)rect(x,y,30,4,y===75?'#cc624c':'#a79c82')
   }
  });
  cell(6,ink,()=>{
   rect(6,6,116,116,'#5d798b');rect(6,21,116,4,'#283a49');
   for(const x of [8,98]){
    rect(x,37,22,42,'#2f3240');rect(x+2,39,18,33,'#ae91d7');
    rect(x+5,45,11,24,'#7b70b8');rect(x+9,73,4,3,pale)
   }
   for(const x of [32,64,96])rect(x,25,2,96,ink);
   rect(6,81,116,4,'#c1b3de');
   for(const x of [58,69])rect(x,59,2,17,pale)
  });
  cell(7,'#434d58',()=>{
   rect(5,6,118,116,'#60818a');rect(5,101,118,21,'#3a4d56');
   for(const x of [8,89]){
    rect(x,36,31,57,pale);rect(x+1,37,29,10,'#c94746');
    for(let j=0;j<4;j++)rect(x+5,55+j*7,21,4,colors[j])
   }
   for(const x of [40,64,88])rect(x,6,3,116,ink);
   rect(5,25,118,5,ink);rect(41,72,46,4,'#ca5e55')
  })
 });
 return sheetPanel(k,mat,4,2,128,128)
}
