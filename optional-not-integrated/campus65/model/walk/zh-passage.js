// 沿用遊戲穿堂的分段、欄杆、告示和局部步行高度。所有舊座標僅在轉接時換算一次。
import {approach,approachHeight} from '../src/world/buildings/zonghe/approach.js';
import {passage,hallHeight} from '../src/world/buildings/zonghe/passage.js';
import {skylights} from '../src/world/buildings/zonghe/skylights.js';
import {arcade} from '../src/world/buildings/zonghe/arcade.js';
import {finish,tile} from '../src/world/buildings/zonghe/finish.js';
import {Batch} from '../src/world/batch.js';
import {fit} from './kit.js';
import {terrace} from './zh-terrace.js';
import {X,Z,sy,boxC,inverse,court,localCourt,bearing} from './zh-frame.js';
export function zhPassage(k){
 // 以兩次 fit 對應不同的水平軸，對齊地面模型、貼圖及腳底採樣。
 fit(()=>{
  const b=new Batch();
  approach(b);terrace(b);b.build('綜院院名牆及廣場');finish();
 },v=>{const [x,z]=court(v.x,v.z);return v.set(x,sy*v.y,z)},140);
 fit(()=>{
  const b=new Batch();
  passage(b);skylights(b,true);arcade(b);
  // 兩翼接回新的首層。讓側道轉角和往綜圖的兩段斜坡保持淨空。
  for(const [a,c,d,e] of [[126.56,138.12,-71.8,-68],[109,114.65,-98.85,-96.51]]){
   const x=(a+c)*.5,z=(d+e)*.5;
   b.box([x,2.27,z],[1,0],c-a,4.54,e-d,'#dfbcb2',.014);
   boxC(a,c,d,e);
   tile(x,2.27,e+.024,0,c-a,4.54);
   tile(a-.017,2.27,z,-Math.PI/2,e-d,4.54);
  }
  // 北棟靠前庭的端牆及走道地坪。
  b.box([120,2.27,-68.07],[1,0],14,4.54,.14,'#e0bab3',.012);
  boxC(113,127,-68.14,-68);
  tile(120,2.27,-68.151,Math.PI,14,4.54);
  b.build('綜院穿堂');finish();
 },v=>v.set(X(v.x),v.y*sy,Z(v.z)),104);
 k.floor((x,z)=>{
  if(x< -140||x> -73||z< -33||z>36)return 0;
  const [u,v]=inverse(x,z),[a,d]=localCourt(x,z);
  const join=x>=-105.9&&x<=-100.8&&z>=-3.6&&z<=.97;
  return sy*Math.max(approachHeight(a,d)||0,hallHeight(u,v)||0,join?1:0)
 });
 k.flat(-110.2,.014,-15.62,22.39,1.56,'#c2bcb1');
 // 北翼首層的側牆一路接到廣場，牆前保留連續的人行通道。
 k.box(-128.22,2.394,-7.625,12.94,4.79,8.05,'#e1bfb5',.018);
 k.wall(-128.22,-7.625,12.94,8.05);
 for(let i=0;i<6;i++){
   k.box(-133.51+i*2.1,2.21,-11.69,1.73,2.56,.11,'#566d7a',.013);
   k.box(-133.51+i*2.1,2.9,-11.76,1.63,.732,.04,'#8ca5ad');
   k.box(-133.51+i*2.1,.91,-11.82,1.91,.11,.39,'#eed5ce');
 }
 for(let j=-5;j<=5;j++)k.flat(-110.2+1.865*j,.016,-15.62,.052,1.55,'#9a968e');
 // 右轉繞過梯身，再循觸覺磚左轉。實拍 08:56 至 09:15。
 const B=k.box,Y=sy,rose='#e1bab2',trim='#fae0cf',metal='#465265';
 B(-113.86,2.393,-7.625,15.84,4.79,8.05,rose,.012);
 B(-103.94,2.393,-9.025,4.05,4.79,5.25,rose,.012);
 k.wall(-103.94,-9.025,4.05,5.25);
 k.wall(-113.86,-7.625,15.84,8.05);
 for(let i=0;i<8;i++){
  const x=-120.76+i*2.37;
  B(x,2.34,-11.7,1.59,2.7,.17,metal,.012);
  B(x,2.67,-11.81,1.42,1.81,.08,'#84aab4');
  B(x,1.05,-11.83,1.79,.16,.33,trim);
 }
 // 轉角處沿用原作的導引標誌和凸面鏡。
 B(-103.47,.526,-1.34,5.26,1.052,4.52,'#d7d1be');
 B(-102.2,4.55,-1.39,3.34,.43,4.42,'#dfbcb2',.016);
 B(-104.75,1.46,-3.38,1.38,.84,.26,rose,.017);
 for(let i=0;i<5;i++)B(-104.75,1.18+i*.133,-3.233,1.19,.077,.085,metal);
 B(-108.19,2.69,-3.4,1.12,2.25,.2,'#6e7f89',.018);
 B(-108.19,2.69,-3.28,.92,1.96,.07,'#354551');
 for(let i=0;i<11;i++)B(-108.19,1.82+i*.17,-3.21,.97,.036,.045,'#93a39b');
 k.plane(-106.32,2.71,-3.374,1.79,.49,k.text('←  綜圖分館','#f8faf5','#266694'),0);
 for(const [r,z,col] of [[.49,-3.25,'#d66037'],[.423,-3.16,'#809ca5']])k.ball(-107.22,3.68,z,r,r,.133,col,.009);
 k.near(55,()=>{
   for(let i=0;i<4;i++){
     const d=(i-1.5)*.073;
     k.flat(-108.57,1.078,-1.5+d,8.6,.046,'#c4beae');
     k.flat(-112.67+d,1.078,.72,.046,4.5,'#c4beae')
   }
   for(let i=0;i<9;i++)B(-102.72,4.274,-3.45+i*.49,3.45,.112,.11,metal);
 });
 const stair=(x,z)=>court(x,z);
 const [xx,zz]=stair(117,-68.69);
 B(xx,2.39,zz,13.99,4.78,1.58,rose,.02,0,bearing+Math.PI);
 k.wall(xx,zz,13.99,1.58,bearing+Math.PI);
 // 廳內不加光源。中性明亮的磁磚和格柵以共用日光及天空光著色。
}
