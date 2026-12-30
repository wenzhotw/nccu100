// 大智樓東端外梯：上段混凝土、下段鋼梯。外觀、碰撞和可走高度都在這裡，要一起改。
import {rim,signs,slate,stone} from '../../west-kit.js';

// 第一段 230 至 248 秒。東牆外混凝土長梯在半層平台轉向，南端金屬梯落地。
// 局部 u 朝北，v 朝東。平台位置按白模巷寬推估，地面往南可從上層橋板下穿。
export function outsideStairs(k,S,p){
 const {B,P,W,w,h}=S,cement='#c3c2b9',red='#945345',metal='#a7b4ba';
 const high=3.76,low=1.52,deck=4.12,turn=7.32,end=8.7,mid=(turn+end)/2;
 const half=.91,foot=3.19,run=turn-deck,rise=high-low,span=foot-half;
 const longSteps=12,shortSteps=8;
 const stop=(u,v,width,depth,levels)=>k.wall(S.X(u,v),S.Z(u,v),width,depth,S.a,levels);
 B(0,h/2,.231,w,h,.42,'#c5c4be',.034);W(0,.24,w,.42);
 P(0,high+1.123,.461,1.914,2.224,p.door);
 for(const s of signs)B(s*(w/2-.387),h/2,.53,.116,h,.116,rim,.009);
 k.near(43,()=>{
  for(let i=0;i<3;i++){
   const u=w/2-1.39-i*.42,y=.85+i*.13;
   B(u,y/2,.631,.08,y,.08,metal);
   B(u,.669,.65,.25,.198,.191,rim,.012);
   B(u,y+.33,.647,.143,.039,.145,red);
   B(u,y+.208,.647,.043,.234,.044,slate);
   B((u+w/2-.393)/2,y,.616,w/2-u-.31,.078,.073,metal)
  }
  B(-1.45,2.19,.527,.589,.67,.196,stone,.014)
 });
 // 連續斜板遮住混凝土階梯底面。東端梯墩只擋住淨高不足的區段。
 const slope=(u,y,width,t,col,o)=>B(u,(high+low)/2+y,(deck+turn)/2,width,t,Math.hypot(run,rise),col,o)
  .rotation.set(Math.atan2(rise,run),S.a,0,'YXZ');
 B(0,high-.127,deck/2,2*half,.254,deck,cement,.018);
 slope(0,-.105,2*half,.21,cement,.016);
 B(0,low/2,(turn+end-.48)/2,2*half,low,end-turn+.48,cement,.036);
 stop(0,(turn+end-.48)/2,2*half,end-turn+.48,{top:1.1});
 for(let i=0;i<longSteps;i++){
  const y=high-rise*i/longSteps;
  B(0,y-.1,deck+(i+.5)*run/longSteps,1.74,.2,run/longSteps+.003,i%2?stone:cement,.008)
 }
 for(const s of signs){
  const u=half*s,limit=s>0?end:turn;
  for(const [y,t,col] of [[.424,1.09,cement],[.993,.08,red]]){
   B(u,high+y,deck/2,.146,t,deck+.08,col,.012);
   slope(u,y,.146,t,col,.012);
   if(s>0)B(u,low+y,mid,.146,t,end-turn+.08,col,.012)
  }
  stop(u,limit/2,.146,limit,{bottom:1.1});
  // 轉角下樓為鋼梯，兩側扶手從平臺延伸到最後一階。
  const v=mid+s*(end-turn)/2;
  for(const [y,t] of [[.015,.147],[.46,.046],[.91,.078]]){
   B(-(foot+half)/2,low/2+y,v,Math.hypot(span,low),t,.062,metal,.005)
    .rotation.set(0,S.a,Math.atan2(low,span),'YXZ')
  }
  for(let i=0;i<=3;i++)B(-foot+i*span/3,low*i/3+.466,v,.062,.953,.062,metal);
  W(-(foot+half)/2,v,span,.068)
 }
 // 從車場看斜梯，配管沿斜板下緣折向牆面，紅色排水管從平台轉直。
 k.near(52,()=>{
  for(const [y,col] of [[-.057,'#5a6063'],[.011,'#9daca9'],[.643,'#8b908e']]){
   const u=half+.105;
   B(u,high+y,deck/2,.052,.049,deck+.045,col);
   slope(u,y,.055,.049,col,0);
   B(u,low+y,mid,.052,.049,end-turn+.03,col)
  }
  for(let i=1;i<=4;i++){
   const v=deck+run*i/5;
   B(half+.113,high-rise*i/5-.016,v,.077,.17,.055,'#6a6d70')
  }
  B(half+.106,1.26,end-.19,.106,2.52,.106,red,.006);
  B(half+.111,2.691,end-.423,.096,.107,.742,red).rotation.set(.622,S.a,0,'YXZ')
 });
 B(0,low+.444,end,2*half,.936,.136,cement,.012);
 B(0,low+.955,end,2*half+.09,.091,.154,red,.008);
 W(0,end,2*half,.136);
 for(let i=0;i<shortSteps;i++)
  B(-foot+(i+.5)*span/shortSteps,low*(i+1)/shortSteps-.038,mid,span/shortSteps-.023,.076,end-turn,metal,.006);
 k.floor((x,z,level)=>{
  if(Math.abs(x-S.cx)>end+1||Math.abs(z-S.cz)>foot+1)return 0;
  const [u,v]=S.local(x,z);
  if(u>=-foot&&u< -half&&v>=turn&&v<=end)
   return low*Math.min(shortSteps,1+Math.floor((u+foot)*shortSteps/span))/shortSteps;
  if(level<1.1||Math.abs(u)>half||v<0||v>end)return 0;
  if(v>=turn)return low;
  return high-rise*Math.max(0,Math.floor((v-deck)*longSteps/run))/longSteps
 })
}
