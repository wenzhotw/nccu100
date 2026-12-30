// 商院西望校門的兩個翼端、凹廊與八德道背面。牆段編號沿用門廊內縮後的折線。
// 四維道正面和轉角外挑的短簷由 commerce.js 處理。這裡只做附牆構件。
import {RepeatWrapping} from 'three';

const stone='#e3dfd8', rose='#b48c87', brick='#a67f7c', seam='#b9aaa3';
const finishes=new WeakMap();
function materials(k,mat){
 if(!finishes.has(mat)){
  const tile=k.paint(96,96,g=>{
   g.fillStyle=stone;g.fillRect(0,0,96,96);
   g.fillStyle='#d9d0cb';
   for(let i=0;i<96;i+=8){g.fillRect(0,i,96,1);g.fillRect(i,0,1,96)}
   g.fillStyle='#c6bcb6';g.fillRect(0,95,96,1);
  });
  const glass=k.paint(128,96,g=>{
   const r=(c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
   r('#978c8b',0,0,128,96);
   r('#454958',2,3,124,90);
   r('#576274',6,9,116,79);
   r('#73808c',6,9,116,18);
   r('#667383',6,31,56,56);
   r('#c6bfb8',62,8,3,81);
   r('#c6bfb8',3,27,122,3);
   r('#ddd4cf',0,91,128,5)
  });
  for(const m of [tile,glass])m.map.wrapS=m.map.wrapT=RepeatWrapping;
  finishes.set(mat,{tile,glass})
 }
 return finishes.get(mat)
}

// 空拍 10、21 和商院西側近照。凸出的短牆留整片磚面，窗集中在兩翼的單列直軸。
function westEnd(F,j,len,h,window){
 const {box:B}=F;
 const x=j===9?1.34:j===15?-1.75:.27;
 const width=j===9?6.53:j===15?5:5.72;
 for(let i=0;i<6;i++)window(x,i? h-(8.5-i)*3.25:11.1,1.38,1.79);
 for(let i=1;i<=3;i++){
  const y=h-3.25*i-.02;
  window(x,y+1.49,width-.32,2.29,3);
  B(x,y+.11,.33,width,.57,.8,'#d4c3bd',.017);
  B(x,y+.672,.614,width-.12,.066,.085,'#8c8383')
 }
 B(0,13.84,.057,len,.114,.083,seam)
}

// 從電算中心看過去，中間較深的牆上能看到錯層橫窗、窄氣口和上層內凹的直槽。
function recess(F,h,window){
 const {box:B,plane:P}=F;
 P(-4.34,h-4.94,.069,1.73,8.91,'#66616a');
 B(-5.29,h-4.94,.14,.23,9.12,.35,stone);
 for(let i=0;i<9;i++){
  const y=i?h-(8.5-i)*3.25:11.1;
  window(-.51,y,5.62,1.46,3);
  for(const s of [-1,1])P(4.24,y+.27+s*.38,.067,1.17,.186,'#706d72');
  if(i===2||i===5||i===8)B(-.51,y-.937,.236,6.17,.365,.58,stone,.012)
 }
}

// 背面同一面直牆被底圖切成三段。左右留邊，連續處不額外塞一列小窗。
function rear(F,x,y,h,window){
 const {box:B}=F;
 const bay=4.21;
 for(let i=-2;i<=2;i++){
  const u=x+i*bay;
  if(y===0){
   for(const level of [1.69,4.84,7.98])window(u,level,2.81,1.49,2);
   continue
  }
  window(u,11.1,2.8,1.58,2);
  for(let r=0;r<8;r++){
   const floor=h-(r+.5)*3.25;
   if(r<3){
    window(u,floor,3.86,2.08,2);
    B(u,floor-1.16,.21,3.94,.39,.51,stone,.01)
   }else{
    window(u-.636,floor,1.85,1.72);
    window(u+1.055,floor,.921,1.72)
   }
  }
 }
}

// 八德道側與逸仙樓之間開口按牆段安排，所有尺寸沿白模座標取值。
export function commerceSides(k,F,id,j,len,y,h,style,mat){
 const {plane:P,box:B}=F,{tile,glass}=materials(k,mat);
 const window=(u,v,w,t,n=1)=>P(u,v,.071,w,t,glass,n);
 if(!id){
  // 三層裙樓的粉磚只到二樓，第三層改淺色面磚。
  P(0,3.28,.024,len,6.56,brick);
  P(0,(h+6.56)/2,.024,len,h-6.56,tile,Math.max(1,Math.round(len/3)));
  B(0,h-.066,.038,len+.038,.212,.267,stone);
  if(j===0){rear(F,-6.34,y,h,window);return}
  const count=({1:1,5:1,7:2,9:1,11:1,15:1,23:2,24:6,25:3,27:1,31:1})[j];
  if(count){
   for(let i=0;i<count;i++){
    const u=len*((i+.5)/count-.5);
    for(const level of [1.69,4.84,7.98])window(u,level,2.68,1.51,2)
   }
  }
  return
 }
 P(0,(y+h)/2,.024,len,h-y,tile,Math.max(1,Math.round(len/3.25)),9);
 B(0,h+.269,.071,len+.014,1.057,.182,rose);
 if(j===9||j===15||j===17)westEnd(F,j,len,h,window);
 if(j===13)recess(F,h,window);
 if(j===8)rear(F,-6.34,y,h,window);
 // 天井東側留有實牆，樓梯間只開小氣窗。轉角退縮段不延續窗帶。
 if(j===3){
  for(let i=0;i<8;i++)window(0,h-(i+.5)*3.25,1.33,.89)
 }
 if(j===18||j===21){
  const bays=j===18?5:2;
  for(let i=0;i<bays;i++){
   const u=len*((i+.5)/bays-.5);
   for(let r=0;r<8;r++)window(u,h-(r+.5)*3.25,3.06,1.66,2);
   window(u,11.1,3.06,1.73,2)
  }
 }
}
