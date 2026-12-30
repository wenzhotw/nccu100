// 大智樓面向機車停車場的長牆。
import {ivory,signs,slate,stone} from '../../west-kit.js';

// 第一段 202、226 秒。第 2、3 段合成面向車場的長牆，從東北角往河堤排開。
export function scooterLotWall(k,N,p){
 const {B,P,W,w,h}=N,concrete='#a5aba4',rib='#858e8d',steel='#d2dbde';
 const glass=p.glass(2,'#d7dcd4','#8099a4',.8),pitch=(w-1.48)/25,step=(h-.66)/4;
 B(0,h/2,.077,w,h,.18,concrete,.016);
 W(0,.127,w,.25);
 B(0,h-.358,.18,w+.04,.706,.284,'#9a9f9a',.024);
 for(let i=0;i<=25;i++){
  const u=(i-12.5)*pitch;
  B(u,h/2,.214,.134,h+.09,.277,rib,.011);
  if(i===25)break;
  for(let r=0;r<4;r++){
   const y=r*step,x=u+pitch/2;
   // 一樓以短窗為主，二樓以上有上懸氣窗，外機只在部分窗下。
   P(x,y+step*.635,.182,pitch-.208,step*(r?.61:.38),glass);
   B(x,y+step*(r?.327:.44),.236,pitch-.129,.076,.21,stone);
   if(r&&[1,3,4,6,8,9,11,12,14,16,18,20,23].includes(i)&&(i+2*r)%5!==0)
    p.ac(N,x,y+.48,.084)
  }
 }
 for(const j of [7,11,15,19]){
  const u=(j-12.5)*pitch;
  for(let r=0;r<4;r++){
   B(u,r*step+.075,.379,2*pitch+.12,.136,.154,rib,.011);
   for(const sign of signs){
    const brace=B(u+sign*pitch*.45,(r+.5)*step,.392,.158,Math.hypot(step,.9*pitch),.126,steel,.01);
    brace.rotation.set(0,N.a,-Math.atan2(sign*.9*pitch,step),'YXZ')
   }
  }
 }
 // 東北角的排水立管和貼牆彎管，留出車格及轉角。
 const edge=-w/2;
 for(const [i,col] of [steel,'#b47762',ivory,'#9eaeb5'].entries())
  B(edge+.128+.145*i,h/2,.311,.118,h,.12,col,.008);
 k.near(42,()=>{
  for(let j=0;j<2;j++){
   const x=edge+1.63+j*.226,y=1.62+j*.184;
   B(x,y/2,.276,.073,y,.075,steel);
   B((edge+.56+x)/2,y,.276,x-edge-.52,.074,.075,steel)
  }
  for(let i=0;i<4;i++)B(edge+.334,1.13+step*i,.386,.62,.066,.051,slate)
 })
}
