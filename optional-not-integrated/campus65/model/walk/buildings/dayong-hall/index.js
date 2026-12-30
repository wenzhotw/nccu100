// 大勇樓外觀。入口的門、篷、柱、階梯與直牌在 entrance.js，這裡是整面窗牆。
import {namedFace,rim,stone} from '../../west-kit.js';
import {faces} from './faces.js';
import {entrance} from './entrance.js';

export function dayong(k,b,p){
 // 白模這一面分成兩段，依全長置中門廊，避免入口偏在一側。
 const F=namedFace(k,b,faces.mainEntrance),{B,P,W,w,h}=F;
 const base=.5,fl=(h-base-.47)/4,count=22,dx=w/count,pier='#92969a',band='#777f85';
 const pane=p.glass(3,'#f5f2e8','#63808a');
 B(0,h/2,.083,w,h,.248,'#797973',.021);
 // 四層窗：玻璃、冷氣、斜撐、窗台
 for(let r=0;r<4;r++){
  const y=base+r*fl;
  for(let i=0;i<count;i++){
   const u=(i+.5-count/2)*dx;
   if(!r&&Math.abs(u)<dx)continue;
   P(u,y+fl*.52,.235,dx-.48,fl*.59,pane);
   if((3*i+5*r)%7<4||Math.abs(u)<12)p.ac(F,u+(i%2?.59:-.59),y+.296,.213);
   if(r===1&&Math.abs(u)<17)p.ac(F,u+(i%2?-.54:.54),y+.296,.213);
   if([4,5,13,14,19,20].includes(i)){
    const brace=B(u,y+fl*.47,.524,.141,Math.hypot(dx,fl*.88)-.16,.173,'#a9ada7',.01);
    brace.rotation.order='YXZ';brace.rotation.z=(i%2?-1:1)*Math.atan2(dx,fl*.88)
   }
   k.near(76,()=>B(u,y+fl*.22,.257,dx-.47,.1,.2,stone))
  }
  B(0,y+fl*.906,.287,w,.247,.312,band,.016);
  B(0,y+fl*.953,.454,w,.054,.037,rim)
 }
 // 窗間直柱，正中央那根讓出入口高度
 for(let i=0;i<=count;i++){
  const y0=i===count/2?3.4:0;
  B((i-count/2)*dx,(y0+h)/2,.337,.36,h-y0,.388,pier,.02);
 }
 // 牆腳碰撞與屋頂收邊
 W(0,.183,w,.384);
 B(0,h-.15,.235,w+.18,.585,.64,pier,.035);B(0,h+.144,.31,w+.36,.112,.635,'#d7d3c3',.009);
 entrance(k,F,p,{pier,band})
}
