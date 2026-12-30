import {RepeatWrapping} from 'three';

// 白模以八成建模，烘焙後由 resizeCampus 一併縮放。各路段共用同一張圖及世界座標磚縫。
export const asphalt='#5b6270';
export const siweiZ=-44.12;
const cell=.4*.8;
export const halfPlaza=16.5*cell;

export function makePaving(k){
 function pattern(name,width,height,sx,sz,draw){
  const m=k.paint(width,height,draw);
  m.name='road:'+name;
  m.map.wrapS=m.map.wrapT=RepeatWrapping;
  m.map.repeat.set(1/sx,1/sz);
  return m
 }
 const plaza=pattern('plaza',1024,512,70*cell,2*halfPlaza,siwei);
 plaza.map.offset.set(.5,.5+siweiZ/(2*halfPlaza));
 const walk=pattern('walk',512,512,5.76,5.76,blocks(12,12,['#bcbeba','#c9c9c3','#b3b6b3','#d1cfc6','#c0c2bf']));
 const avenue=pattern('avenue',512,512,4.32,4.32,blocks(12,24,['#c4bfb4','#cecac1','#d5d0c4','#bdbab3','#d4cfc6'],true));
 const permeable=pattern('permeable',256,256,2.56,2.56,blocks(8,8,['#a6acaa','#b5b9b3','#999e9c','#c3c4bb'],false,true));
 return {plaza,walk,avenue,permeable}
}

// 位相固定，貼圖被釋放後重畫時保持一致。透水磚留寬縫和通水角。
function blocks(nx,nz,colors,stagger=false,porous=false){
 return (g,w,h)=>{
  let seed=1387;
  const dx=w/nx,dz=h/nz,grout=porous?2.4:1.4;
  g.fillStyle=porous?'#717e7b':'#8d9392';g.fillRect(0,0,w,h);
  for(let j=0;j<nz;j++){
   const shift=stagger&&j%2?.5:0;
   for(let i=0;i<nx;i++){
    seed=seed*16807%2147483647;
    g.fillStyle=colors[seed%colors.length];
    const x=(i-shift)*dx,z=j*dz;
    for(const u of x<0?[x,x+w]:[x]){
     g.fillRect(u,z,dx-grout,dz-grout);
     g.fillStyle=porous?'#66736f':'#ffffff3d';
     g.fillRect(u,z,porous?4:dx-grout,porous?4:1.2)
    }
   }
  }
 }
}

// 依校方 115.04.23 簡報第 8 頁與同案 paving/model/paving.js 的地坪實拍配比。
// 中軸每 14 格接續菱形，兩翼每 10 格調色。取公倍數 70 讓整張圖能無縫平鋪。
const mix=['1112222222','1111122222','0111111222','0001111222','0000011222'];
function siwei(g,w,h){
 let seed=200527;
 const random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 const palette=[[80,85,92],[149,153,154],[209,209,202]];
 const u=w/70,v=h/33;
 g.fillStyle='#858882';g.fillRect(0,0,w,h);
 function tile(i,j,tone){
  const tint=(random()-.5)*8;
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){
   const x=(i+a/2)*u,y=(j+b/2)*v,light=tint+(random()-.5)*10;
   g.fillStyle='rgb('+palette[tone].map(c=>Math.round(c+light)).join(',')+')';
   g.fillRect(x+.36,y+.36,u/2-.72,v/2-.72);
   g.fillStyle='rgba(255,250,231,.23)';g.fillRect(x+.62,y+.48,u/2-1.24,.62)
  }
 }
 for(let j=0;j<33;j++){
  const r=Math.abs(j-16);
  if(r<=7){
   for(let i=0;i<70;i++){
    const d=Math.abs(i%14-7)+r;
    tile(i,j,d===7||d<=1?0:2)
   }
  }else for(let x=0;x<70;x+=10){
   const row=[...mix[Math.floor((r-8)/2)]];
   for(let n=9;n>0;n--){
    const index=Math.floor(random()*(n+1));
    [row[n],row[index]]=[row[index],row[n]]
   }
   row.forEach((shade,i)=>tile(x+i,j,shade))
  }
 }
}
