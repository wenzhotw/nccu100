// 校外街廓。只在量體有足夠依據時補屋頂，背面和巷內不套用通用窗格。
import {streetDetails} from './street-details.js';
const asphalt='#606876',slate='#545d65',ivory='#e3dfd2';
export function streetBlocks(k,{rear,lanes,curve,corner,faces},strip){
 const {poly,flat,box,tree}=k;
 const palette=['#c1bbb1','#d0b9a1','#ccc8ba','#dbd2c0','#bcaea3','#b59c92'];
 const roofs=['#938984','#acb3ad','#9e9991','#b7b6ac','#a5a9a3'];
 for(const [j,[,h,p]] of rear.entries()){
  if(p.some(([x,z])=>x>=240 && z> -122)){
   for(const [i,[x,z]] of p.entries()){
    const [a,b]=p[(i+1)%p.length];
    k.wall((x+a)/2,(z+b)/2,Math.hypot(a-x,b-z)+.03,.16,-Math.atan2(b-z,a-x))
   }
  }
  poly(p,0,h-.105,palette[j%palette.length]);
  poly(p,h-.105,h,roofs[j%roofs.length])
 }
 // 指南路彎角白模 B43，沿不規則外牆設碰撞。
 const [h,p]=corner;
 poly(p,0,h,'#cdb89c');poly(p,h,h+.22,'#b4b0a2');
 // 彎道只在原作看得到的多角樓大面開窗。折角與設備面維持實牆。
 const sash=k.paint(128,96,g=>{
  g.fillStyle='#b6b8b3';g.fillRect(0,0,128,96);
  g.fillStyle='#516873';g.fillRect(6,6,116,84);
  g.fillStyle='#809693';g.fillRect(6,6,116,21);
  g.fillStyle='#d9d9c9';g.fillRect(62,6,4,85);g.fillRect(5,27,118,4)
 });
 for(const [i,[x,z]] of p.entries()){
  const [a,b]=p[(i+1)%p.length],length=Math.hypot(a-x,b-z),yaw=-Math.atan2(b-z,a-x);
  k.wall((x+a)/2,(z+b)/2,length+.02,.2,yaw);
  if([0,13,14,17,20].includes(i)){
   const w=Math.min(length*.64,1.94);
   for(const y of [1.32,3.69,6.05]){
    k.plane((x+a)/2+.06*Math.sin(yaw),y,(z+b)/2+.06*Math.cos(yaw),w,1.14,sash,yaw);
    box((x+a)/2,y-.59,(z+b)/2,w+.14,.11,.426,ivory,0,0,yaw)
   }
  }
  for(const y of [2.38,4.76,h+.38])box((x+a)/2,y,(z+b)/2,length+.08,.31,.24,ivory,.018,0,yaw)
 }
 box(234.6,h+.85,-111,4.4,1.7,4.52,ivory,.032);
 // 三角地後方依街廓收邊，避免把道路外側的樹地全鋪上水泥。
 poly([[-198,-153],[-207,-212],[-180,-300],[23,-294],[105,-270],[152,-273],[178,-205],[210,-164],[210,-151],[-163,-151]],-.21,.003,'#bab9ad');
 streetDetails(k,rear,faces);
 for(const [,w,path] of lanes)strip(path,w,.014,asphalt);
 for(const path of [[[-40,-150.54],[-40,-177],[-40.28,-218.87]],[[92,-150.5],[92,-179]],[[144.5,-150.5],[144.5,-184]]]){
  strip(path,4.37,.012,asphalt)
 }
 const bend=[[210.8,-145.11],...curve.filter(p=>p[0]>211)];
 // 彎道漸縮，兩側貼近白模的街屋都留在車道外。
 strip(bend,6.42,.021,asphalt);
 poly([[210.75,-150.62],[216.53,-146.27],[227.53,-141.62],[226,-137],[215,-138.83],[210.75,-139.6]],-.22,.017,asphalt);
 for(const s of [-1,1]){
  // 197 巷斑馬線到達兩側路緣，中央黃線在穿越處斷開。
  strip([bend[0],bend[1],[225.72,-138.69]],.104,.033,'#f5cb66',s*.12);
  strip([[228.34,-137.67],...bend.slice(3)],.104,.033,'#f5cb66',s*.12);
  strip(bend,.114,.032,ivory,s*3.09);
  strip(s>0?[[248,-127.8],...bend.slice(5)]:bend,1.5,.012,'#b6b8b3',s*3.97)
 }
 // 道南橋沿舊白模橋軸，銜接新光路口附近已加寬的道路。橋面在兩側落地。
 const spans=[[-344,-53,0],[-300.2,-80.44,0],[-273.87,-96.51,1.36],[-216.5,-135.95,1.36],
  [-203.97,-145.11,3.46],[-182,-145.11,3.46],[-152,-145.11,.021]];
 for(let i=1;i<spans.length;i++){
  const [x,z,h]=spans[i-1],[a,b,y]=spans[i],l=Math.hypot(a-x,b-z),r=-Math.atan2(b-z,a-x);
  const c=Math.cos(r),s=Math.sin(r),dx=(a+x)/2,dz=(b+z)/2;
  const beam=(off,up,w,t,col)=>{
   const m=box(dx+s*off,(h+y)/2+up-t/2,dz+c*off,Math.hypot(l,h-y)+.08,t,w,col);
   m.rotation.set(0,r,Math.atan2(y-h,l),'YXZ')
  };
  beam(0,0,11.02,.14,asphalt);
  beam(0,-.14,13.94,.77,'#b6b4a9');
  for(const side of [-1,1]){
   beam(side*.13,.012,.113,.02,'#efcc67');
   beam(side*5.31,.012,.114,.02,ivory);
   beam(side*6.24,.025,1.5,.14,'#b77562');
   beam(side*5.555,.064,.142,.085,'#d95851');
   if(i===1)continue;
   // 橋頭南側樓梯上端留出一個開口。彎折處的欄杆在轉角前收頭。
   const gap=i===5&&side===1;
   const start=i===5&&side===1?2.27:0,end=i===4&&side===1?l-2.27:l;
   for(const [lo,hi] of gap?[[start,11.97],[13.53,end]]:[[start,end]]){
    const t=(lo+hi)/2,px=x+c*t+s*side*6.82,pz=z-s*t+c*side*6.82;
    for(const [u,d] of [[.83,.19],[.139,.225]]){
     box(px,h+(y-h)*t/l+u,pz,(hi-lo)*Math.hypot(l,h-y)/l,d,.327,u>.5?'#aba89e':'#8c8c84')
      .rotation.set(0,r,Math.atan2(y-h,l),'YXZ')
    }
    const count=Math.ceil((hi-lo)/1.73);
    for(let j=0;j<=count;j++){
     const t=lo+.12+(hi-lo-.24)*j/count;
     box(x+c*t+s*side*6.82,h+(y-h)*t/l+.48,z-s*t+c*side*6.82,.241,.53,.207,'#99998e')
    }
   }
  }
 }
 // 用橋台收掉引道轉入市區的斜角。
 poly([[-208.09,-150.75],[-203.97,-152.08],[-203.97,-145.12]],-.38,3.31,'#b6b4a9');
 poly([[-207.23,-149.59],[-203.94,-150.62],[-203.94,-145.1]],3.3,3.456,asphalt);
 box(-205.9,3.91,-151.27,4.35,.91,.37,'#aaa99f',.01,0,.315);
 const yaw=Math.atan2(39.44,57.37);
 for(const n of [15,54])box(-273.87+Math.cos(yaw)*n,-2.5,-96.51-Math.sin(yaw)*n,1.35,6.1,10,ivory,.02,0,yaw);
 strip([[-195.18,-149],[-195.18,-154.4],[-200.23,-155.5],[-204,-178],[-211,-207],[-215,-228]],5.3,.013,asphalt);
 strip([[-146.93,-153],[-146.9,-148]],6.5,.012,asphalt);
 for(const [x,z,s] of [[-172.7,-126.3,1.43],[-163,-129.5,1.48],[-151,-130,1.29],[-209,-121,1.52],[-205,-98,1.37]])tree(x,z,s);
 // 堤後的樹列沿河道向北延伸。保留橋上視線，避免在水中放樹。
 for(let j=0;j<17;j++){
  const z=-158-j*6.5,x=-241-j*1.48;
  for(const d of [-1,1])tree(x+d*(21+1.27*Math.cos(j)),z,1.33+.29*Math.sin(j))
 }
 // 路口楔形街角。正面兩戶在騎樓列，後段逐漸收窄，不擋住任一支路。
 poly([[27.21,-156.16],[43.9,-156.16],[38.49,-168.15],[34.91,-168.15]],0,7.96,'#a582aa');
 poly([[27.21,-156.16],[43.9,-156.16],[38.49,-168.15],[34.91,-168.15]],7.96,8.16,'#8a848c');
 for(const [a,b] of [[-147,-101],[-95.9,-42.3],[-37.7,17],[26.6,44.5],[59.7,87.7],[98.3,141.6],[147.4,206.48]]){
  flat((a+b)/2,.016,-152.13,b-a,3.012,'#cfb99f');
  if(b===-42.3){
   // 麥當勞以西轉黃線，在行穿線與機車巷留缺口。
   for(const [u,v,c] of [[a,-55.2,'#eabe52'],[-55.2,-51.56,'#c75e4b'],[-48.44,b,'#c75e4b']]){
    flat((u+v)/2,.028,-150.78,v-u,.16,c);
    flat((u+v)/2,.025,-150.45,v-u,.308,'#858988')
   }
  }else flat((a+b)/2,.022,-150.78,b-a,.16,'#c75e4b')
 }
 flat(73.7,.011,-155.64,28,4.48,'#ceccbc');
 for(const [x,z,f] of [[59.88,-154,1.24],[73.8,-154,1.6],[86.97,-154.51,1.3],[128.6,-152.5,.87],[-139,-152.63,1.25],[196.5,-152,1.17]])tree(x,z,f);
 // 紅棚與二樓外挑處的樹穴退到紅線內側，讓出騎樓。
 for(const [x,z,f] of [[-117.2,-151.46,1.18],[186.4,-151.51,1.33]]){
  flat(x,.03,z,1.29,1.05,'#779e4d');
  tree(x,z,f)
 }
 // 郵局和身心健康中心前成排機車，面向人行道停放。
 k.near(69,()=>{
  for(let i=0;i<15;i++){
   const x=67.68+1.21*i;
   if(i===5||i===8)continue;
   for(const z of [-154.01,-152.94]){
    const m=k.cyl(x,.239,z,.237,.237,.16,'#434851',0,8);
    m.rotation.z=Math.PI/2
   }
   box(x,.5,-153.46,.48,.45,1.31,['#647b9b',ivory,'#b74d45','#525965'][i%4],.023,.088);
   box(x,.74,-153.26,.45,.125,.79,'#4a4e51');
   box(x,.83,-154,.45,.59,.14,slate);
   box(x,1.1,-154,.76,.09,.1,slate)
  }
 })
}
