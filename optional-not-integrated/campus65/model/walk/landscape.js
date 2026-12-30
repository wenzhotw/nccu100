import * as T from 'three';
import {asphalt as road} from './road-materials.js';
const cream='#fff1d4',red='#c05947',teal='#246b6d',iron='#3b5362',stone='#d4d2c1',light='#f8f3dd',pi=Math.PI;
const mix=(a,b,u)=>a.map((x,j)=>x+(b[j]-x)*u);
const norm=([x,z])=>{const l=Math.hypot(x,z)||1;return [x/l,z/l]};
const delta=(a,b)=>[b[0]-a[0],b[1]-a[1]];
const dist=(a,b)=>Math.hypot(...delta(a,b));
const mid=(a,b)=>mix(a,b,.5);
function shift(p,offset){
 return p.map(([x,z],i)=>{
  const [u,v]=norm(delta(p[Math.max(i-1,0)],p[Math.min(i+1,p.length-1)]));
  return [x-offset*v,z+offset*u]
 })
}
function roundPath(p){
 let q=[p[0]];
 for(let i=1;i<p.length-1;i++){
  const a=p[i-1],b=p[i],c=p[i+1],d=Math.min(9,dist(a,b)*.27,dist(b,c)*.27);
  const m=mix(b,a,d/dist(a,b)),n=mix(b,c,d/dist(b,c));
  for(let t=0;t<1.001;t+=.25)q.push(mix(mix(m,b,t),mix(b,n,t),t));
 }
 return q.concat([p.at(-1)])
}
export const waterways=[],roads=[],drives=[];
export function landscape(k,D,hit,{walk}){
 const {box:B,flat:F,plane:P,ball,cyl,tree,wall,near,text}=k;
 let seed=945;const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 const [W,S,E,J]=D.curves.map(([,name,p])=>roundPath(p.map(k.xy)));
 const strip=(p,w,y,color,offset=0)=>{
   const a=shift(p,offset+w/2),b=shift(p,offset-w/2);
   // 用相鄰採樣點共用邊界，彎道不會出現缺口。
   const coords=[],uv=[];
   for(let i=1;i<p.length;i++){
    for(const [x,z] of [a[i-1],a[i],b[i-1],b[i-1],a[i],b[i]]){coords.push(x,0,z);if(color.map)uv.push(x,-z)}
   }
   const m=F(0,y,0,1,1,color);m.rotation.set(0,0,0);m.scale.setScalar(1);
   const g=m.geometry=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));if(color.map)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.computeVertexNormals();g.computeBoundingBox();
   const v=g.boundingBox.getCenter(new T.Vector3());g.translate(-v.x,0,-v.z);m.position.x=v.x;m.position.z=v.z;m.castShadow=false
 };
 const along=(p,step,fn)=>{
  let s=step*.5,n=0;
  for(let j=1;j<p.length;j++){
   const a=p[j-1],b=p[j],l=dist(a,b),[u,v]=delta(a,b);
   if(!l)continue;
   for(;s<l;s+=step)fn(...mix(a,b,s/l),-Math.atan2(v,u),n++);
   s-=l
  }
 };
 const blockLine=(p,width=.13)=>{
   for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i],c=mid(a,b);
    wall(...c,dist(a,b)+.04,width,-Math.atan2(b[1]-a[1],b[0]-a[0]))
   }
 };
 const foot=(p,w=3.2,y=.007)=>{
  strip(p,w,y,walk);roads.push(p)
 };
 // 社資中心階梯前，柏油與雙黃線一起北移。保留原始曲線供兩側樹列、碰撞及路徑測試使用。
 const eastAxis=D.curves[2][2].map(k.xy);
 eastAxis[0]=[145.78+6.85/2,eastAxis[0][1]];
 eastAxis.splice(4,0,[298,-51.12],[311,-51.12]);
 const eastRoad=roundPath(eastAxis);
 const drive=(p,w,y,marking='dashed')=>{
   strip(p,w,y+.002,road);
   for(const s of [-1,1]){
    strip(p,1.21,y,walk,s*(w/2+.605));
    strip(p,.103,y+.008,marking==='dashed'?light:red,s*(w/2-.24));
    if(marking==='double')strip(p,.11,y+.008,'#f7c557',s*.115)
   }
   if(marking==='dashed')along(p,5.1,(x,z,a)=>F(x,y+.008,z,2.4,.106,cream,a));
   drives.push([p,w])
 };
 drive(W,6.1,.009);drive(S,6.45,.010);drive(eastRoad,5.5,.012,'double');drive(J,4.6,.008,'none');
 const river=roundPath([[-242,-145],[-225,-62],[-211,34],[-199,118],[-197,198],[-202,246],[-173,270],[-117,211],[-75,196],[-36,196],...shift(S,17).filter((v,i)=>i%3===0)]);
 waterways.push(river);
 strip(river,24,.003,'#82bd87');strip(river,18,.004,'#e2d9bb');strip(river,16.8,.005,'#81d7ca');strip(river,13.4,.006,'#47b4ba');
 along(river,3.32,(x,z,a,i)=>{
   const u=Math.sin(a),v=Math.cos(a),d=(rand()-.5)*12;
   F(x+u*d,.011,z+v*d,1+rand()*3,.08+rand()*.17,i%3?'#92e1d2':'#64ccc8',a);
   if(i%3===0)ball(x+7.5*u,.08,z+7.5*v,.78,.54,.64,'#9ba595')
 });
 for(const p of [W,S,E,J])for(let side of [-1,1]){
  along(shift(p,side*5.36),11,(x,z,a,i)=>{
   if(x>341||x< -96&&x> -140&&z> -34&&z<33||x>187&&x<198&&z< -32||x>245&&x<256&&z< -28||hit(x,z,1.5)||Math.abs(x-146)<9||x< -20&&x>-32&&z>149||x>28&&x<64&&z>44&&z<94)return;
   if(i%4===0)lamp(x,z,a);
   else tree(x,z,.82+rand()*.45)
  })
 }
 // 接上草場和橋頭；靠溪步道留白色短欄。
 for(const line of [[[-168,54],[-141,53],[-128,64]],[[-162,91],[-139,95],[-117,95]],[[-129,130],[-149,159],[-155,191]],[[25,14],[28,46],[16,73],[11,120]],[[70,35],[82,35],[94,51]],[[21,2],[27,2],[34,2],[38,2]],[[-116,67],[-116,79],[-74,81],[-70,92]],[[-99,10],[-108,14],[-111,23]],[[141,-23],[131,-23]],[[153,-14],[174,-11],[195,-16]],[[185,-12],[192,0],[197,20]],[[223,-46],[224,-19],[225,8],[221,41]],[[278,-45],[274,-25],[272,16]],[[309,-44],[306,-21],[315,-7]],[[187,-46],[187,-78],[180,-82]],[[213,-46],[215,-59]],[[246,-47],[246,-58]],[[86,-105],[86,-77],[86,-51]],[[105,-129],[105,-98]],[[-47,-98],[-15,-98],[14,-98],[14,-53]],[[-5,-53],[-7,-75]],[[-20,-44],[-23,-66],[-21,-80]],[[-141,-45],[-141,-54.4]],[[-141,-65],[-141,-87.5]],[[-115,-44],[-115,-76]],[[-108,-76],[-163,-76],[-174,-69]],[[-93,-44],[-93,-36],[-126,-36]],[[-50,-110],[-74,-110],[-91,-109]],[[140,-78],[145,-79],[153,-83]],[[214,-25],[228,-19],[252,-21],[258,-8]]])foot(roundPath(line));
 // 綜合院館大門的分岔步道與草坪。
 const west=roundPath([[-49,-43],[-49,-34],[-65,-34],[-75,-30],[-81,-15],[-78,-8],[-85,8],[-98,21]]);
 foot(west,5.5);
 // 08:10 羅馬廣場西側步道分流往跑道與綜院，斜向穿過植栽島。
 foot(roundPath([[-49.2,-29.8],[-49.2,-34.7],[-64,-34.7],[-70,-29],[-70.91,-18.21],[-86.14,-4.2]]),6.47);
 foot([[-87,-14.7],[-103,-14.7],[-109,-15.59],[-124,-15.92],[-140,-14]],2.25);
 foot([[-82,-25],[-81,-10],[-57,-5],[-50,-12]],3.6);
 foot([[-119,15],[-97,27],[-93,50],[-101,68]],3.5);
 for(const [x,z] of [[-63,-16],[-90,-14],[-74,2],[-70,-4],[-98,-10],[-93,-9],[-58,-8],[-110,72],[-123,70],[-96,62],[-147,8],[-153,-17],[-162,-32],[-122,-51],[-132.72,-51],[-150,-51],[16,38],[18,47],[21,60],[66,29],[76,19],[71,45],[157,-15],[162,-3],[166,8],[168,23],[182,32],[207,-2],[213,5],[232,-27],[242,-12],[246,11],[282,3],[318,-25]]){
  if(!hit(x,z,1.55))tree(x,z,1.11+rand()*.49)
 }
 for(const [x,z,a,l] of [[-84,-21,.78,5.4],[-72,-13,.78,6],[-68,-8,.2,9],[-84,-34,0,8],[-84,5,.87,7],[85,-31,0,6],[124,-32,0,7]])hedge(x,z,a,l);
 function hedge(x,z,a,len){
  B(x,.33,z,len,.67,1.31,'#589d4e',.011,.23,a);
  B(x,.685,z,len-.18,.21,1.13,'#82bf49',0,.095,a);wall(x,z,len,1.31,a)
 }
 // 把入口、路肩和樹穴接回可走的鋪面。路緣採薄片，矮籬保留對應碰撞。
 foot([[149,-89.6],[155.7,-89.6]],4.35);
 foot([[192.2,-46],[192.2,-38]],7.58);
 foot(roundPath([[249,-46],[249,-32],[253,-27],[255,-12]]),4.54);
 foot([[245,-26],[272,-26]],2.94);
 // 井塘樓弧庭正中留步道，綠籬與座椅移到兩邊，接回主路和門前階梯。
 foot([[265.8,-47],[265.8,-10]],4.33,.009);
 foot([[146,-120],[155,-120]],2.8);
 foot([[-77.7,-45],[-80,-51],[-81,-54]],6.4);
 foot([[16,49],[16,60]],3.17);
 foot([[46.6,41],[48.67,48]],3.35);
 for(const [x,z,w,d] of [[147.7,-88,14,27],[192.3,-40.2,31,5.15],[256.5,-16,26.1,6.2],[146,-126,17,13.2],[-81,-51.9,15,3.8]])F(x,.005,z,w,d,'#d9d2c0');
 for(const [x,z,a,l] of [[-60.4,-131.4,0,12.2],[-39.9,-131.4,0,12.2],[136,-129.2,0,7.9],[153,-129,0,3.14],[153,-118,pi/2,5],[152.6,-95.3,pi/2,6],[152.6,-83.4,pi/2,6.6],[239,-23,.07,10],[260.5,-23,.03,4.1],[270.6,-23,.03,4.1],[260,-33,pi/2,7.2],[172,-40,0,11.5],[207.3,-40,0,5.8],[23.4,57.5,pi/2,5.4],[8.4,56,pi/2,6]]){
   if(!hit(x,z,.72))hedge(x,z,a,l)
 }
 for(const [x,z] of [[-59,-127],[-41,-127],[137,-127],[157,-129],[257.9,-29.1],[241,-28],[271,-24],[232,-21],[169,-40],[210,-40],[207,-52],[160,-58],[278,-28],[28,40],[36,44],[62,45]]){
   if(!hit(x,z,1.1))tree(x,z,1.19)
 }
 for(const [x,z] of [[247,-23],[260,-23],[156,-128],[136,-128],[-55,-130],[-45,-130],[12,53],[21,53],[182,-40],[205,-40],[153,-86]])if(!hit(x,z,.58))lamp(x,z);
 for(const [x,z] of [[243,-24],[260.5,-24.3],[270.6,-24.3],[171,-41.5],[208,-41.5],[-58,-130],[-42,-130]]){
   if(hit(x,z,1.27))continue;
   wall(x,z,2.4,.53);
   for(const d of [-1,1])B(x+d*.82,.22,z,.17,.44,.55,iron,.007,.045);
   B(x,.48,z,2.32,.12,.56,'#ad7046',.014,.042);
   B(x,.78,z+.21,2.32,.38,.09,'#c48b55',.008,.032)
 }
 // 兩側枝葉和低丘遮住校外，預覽止於校界。
 for(let i=0;i<34;i++){
  const a=i*2*pi/34;
  ball(75+455*Math.cos(a),-48,417*Math.sin(a)+23,103,99+rand()*96,114,['#6caa7f','#78a58a','#60a17e'][i%3])
 }
 for(let i=0;i<67;i++){
  const x=-218+i*8.15,z=-154-rand()*14;
  ball(x,-4,z,10+rand()*6,9+rand()*6,10,['#70a95b','#84b961','#82b670'][i%3])
 }
 for(let i=0;i<50;i++){
   let x=-160+10.8*i,z=x<-90?290:x<10?237:x<165?183-.49*x:180-.43*x;
   ball(x,-9,z+rand()*17,15,18+rand()*15,18,['#609f73','#6ba472','#7fb56b'][i%3]);
 }
 function lamp(x,z,a=0){
  cyl(x,1.96,z,.069,.098,3.92,iron,.011,7);
  cyl(x,3.86,z,.29,.14,.3,cream,0,8);
  cyl(x,4.07,z,.088,.39,.15,iron,.011,9);wall(x,z,.25,.25)
 }

 // 門樓外側僅留入口迴車及等候鋪面。
 F(48.8,.012,-139.25,89,12.5,'#d8c9b9');
 F(48.86,.021,-135.1,11.68,9,road);
 for(const d of [-1,1])F(48.86+5.69*d,.03,-135.1,.142,8.76,red);
 for(let i=-6;i<=6;i++)F(48.86+.84*i,.031,-137.64,.46,2.36,light);
 F(145.6,.012,-136,10.5,6,stone);
 strip([[-50,-139],[-50,-133.4]],10.5,.014,walk);
 // 東側門。三月街景中的反射鏡、藍色直牌、雙黃線與橘色短柱。
 const blue='#2a5982';
 const east=145.78;
 for(const side of [-1,1])strip([[east,-133.2],[east,-29.8]],1.675,.0125,walk,side*4.2625);
 F(east,.016,-84.7,6.85,109.8,road);
 for(const s of [-1,1]){
  // 八德道和井塘樓前路的開口，路邊線與雙黃線都不壓過行穿線。
  const side=s<0?[[-139,-105.3],[-100.9,-49.4],[-38.84,-29.8]]:[[-139,-47.97],[-42.47,-29.8]];
  for(const [a,b] of side)F(east+s*3.3,.024,(a+b)/2,.095,b-a,red);
  for(const [a,b] of [[-139,-105.64],[-96.42,-50.2],[-37.42,-29.8]])F(east+s*.107,.024,(a+b)/2,.1,b-a,'#f7ce68');
  for(let i=0;i<17;i++){
    let x=east+s*3.62,z=-129+.79*i;
    near(50,()=>{
     cyl(x,.39,z,.069,.102,.78,'#f28746',.007,7);
     for(const y of [.53,.68])cyl(x,y,z,.084,.084,.077,light,0,7)
    });
  }
  for(let i=0;i<9;i++){
   let x=east+s*4.72,z=-114+i*9.9;
   if((z>-111&&z<-97)||(z>-52&&z<-38))continue;
   if(i%3===0)lamp(x,z);else tree(x,z,.99+rand()*.31)
  }
  const x=east+s*1.64,z=-123;
  F(x,.023,z,.2,2.82,light);
  for(let d of [-1,1])F(x+.26*d,.0235,z+.96*s,.18,1.21,light,d*s*.54)
  F(x,.024,z-1.73*s,3.07,.21,light);
  const m=F(x,.023,-112.84,1.52,1.78,text('慢',null,light,192,192));m.rotation.y=s>0?pi:0;
 }
 for(let z of [-103,-44])for(let i=-2;i<=2;i++)F(east+i*1.07,.027,z+4.86,.63,2.7,light);
 const tx=east+4.1;
 cyl(tx,1.73,-128.5,.069,.086,3.47,iron,0,7);
 B(tx,1.6,-128.5,.92,2.04,.12,blue,.023,.048);
 P(tx+.21,1.6,-128.57,.42,1.96,text('國立政治大學',null,cream,84,512),pi);
 P(tx-.21,1.6,-128.57,.42,1.96,text('東側門',null,cream,84,512),pi);
 for(const [r,z,col] of [[.635,-128.54,'#d97748'],[.56,-128.64,'#83a7b5']]){
  const m=cyl(tx,3.31,z,r,r,.122,col,.009,14);m.rotation.x=pi/2
 }
 wall(tx,-128.5,.23,.21);
 // 影片一 29:26 東側門有兩道紅白柵欄和兩排減速丘。中間留步行淨寬。
 for(const side of [-1,1]){
   const post=east+3.15*side,z=-119.74;
   B(post,.569,z,.47,1.14,.48,'#efa938',.012,.069);
   B(post,.11,z,.53,.22,.52,iron,.014);
   B(post-side*1.21,.93,z,2.42,.126,.129,cream,.009,.021);
   for(let j=0;j<3;j++)B(post-side*(.53+j*.75),.935,z,.39,.131,.134,red);
   wall(post-side*1.2,z,2.4,.22);
   cyl(post,1.69,z+.47,.046,.065,3.37,iron,0,8);
   B(post,3.15,z+.56,.19,.17,.471,'#eee9de',.012,.048);
   B(post,3.16,z+.807,.135,.098,.05,iron);
   for(const Z of [-121.53,-120.72]){
    for(let i=0;i<4;i++){
      B(east+side*(.67+.59*i),.047,Z,.595,.08,.383,i%2?'#e7ba4b':'#53575c',0,.038)
    }
   }
 }
 for(let i=0;i<11;i++){
   const z=-119.12-i*.82;
   B(east-3.72,.396,z,.087,.78,.082,iron);
   B(east-3.72,.563,z,.091,.106,.089,'#e0b348')
 }
 for(let y of [.27,.735])B(east-3.72,y,-123.22,.082,.066,8.33,iron);
 // 濟賢橋坡道及兩側慢車道。橋頭與溪邊道路保留不同高度。
 const z0=-27,z1=40,z2=78.3,bridgeX=146.15,rise=4.67,grade=rise/(z1-z0);
 const elevation=z=>.024+Math.max(0,Math.min(z1-z0,z-z0))*grade;
 k.floor((x,z,level)=>!(z>=33&&z<46&&level<2.0)&&z>=z0&&z<=z2&&Math.abs(x-bridgeX)<3.38?elevation(z):0);
 k.floor((x,z)=>Math.abs(x+23-(z-195)*.1)<=4.65&&z>=174.6&&z<=214?.28:0);
 function slope(x,a,b,y,w,h,col,out=0){
  const dy=elevation(b)-elevation(a),run=b-a;
  const m=B(x,y+(elevation(a)+elevation(b))/2,(a+b)/2,w,h,Math.hypot(run,dy),col,out);
  m.rotation.x=-Math.atan2(dy,run)
 }
 F(bridgeX,.009,6,18,71,stone);
 F(bridgeX,.012,4.9,15.1,71,road);
 for(const [a,b] of [[z0,z1],[z1,z2]]){
  slope(bridgeX,a,b,-.19,6.63,.376,road);
  for(const s of [-1,1]){
   let x=bridgeX+s*3.24;
   slope(bridgeX+.091*s,a,b,.013,.104,.013,'#f1cc5b');
   slope(x,a,b,.164,.24,.328,light,.009);slope(x,a,b,.91,.32,.24,light,.009);
   for(let z=a;z<b;z+=2.7)B(x,elevation(z)+.534,z,.24,.51,.34,light);
   if(a===z0)wall(x,(a+33)/2,.25,33-a);
   else wall(x,(46+b)/2,.25,b-46);
   if(a===z0){
    for(let i=0;i<10;i++){
     let z=a+(b-a)*(i+.5)/11,h=elevation(z);
     B(x,h/2-.15,z,.21,h,6.091,'#b3b5a7');
    }
    F(x+4.05*s,.016,5,.11,65,red);
    for(let i=0;i<4;i++)F(x-s*1.65,.032,-28.2-i*.38,3.15,.16,light);
    for(let z of [-22,3,28,56]){const px=x-.16*s,y=elevation(z);
      cyl(px,y+2.48,z,.065,.095,4.96,iron,.008,7);
      B(px-.39*s,y+4.94,z,.84,.13,.2,iron);B(px-.74*s,y+4.89,z,.74,.14,.325,light)
    }
    const sx=bridgeX+5.28*s;
    for(let sign of [-1,1])F(sx+sign*.32,.023,-19,.18,1.25,light,-sign*.62);
    F(sx,.024,-18,.2,2.62,light)
   }
  }
 }
 wall(bridgeX,z2,6.3,.32);
 for(let i=0;i<2;i++)B(bridgeX,2.26,47+21*i,5.08,4.52,2.16,'#c6bfb0',.02,.14);
 cyl(149.63,1.36,-26.8,.057,.069,2.72,iron);
 cyl(149.63,2.54,-26.87,.54,.54,.13,'#d53d40',.012,16).rotation.x=pi/2;
 B(149.63,2.54,-26.95,.77,.17,.04,light);
 P(149.63,1.23,-26.91,.42,1.5,text('嚴禁逆向行駛',light,'#b14f45',96,512),pi);
 // 渡賢橋，橋面依白模方向。
 B(-23,.13,194.55,9.51,.29,40.3,'#b7ae99',.016,.052,.102);
 for(let s of [-1,1]){
  let x=-23+s*4.56;
  for(let dy of [.45,1.14])B(x,dy,194.55,.23,.21,40.3,cream,.01,0,.102);
  wall(x,194.55,.24,40.3,.102);
  for(let i=-7;i<=7;i++)B(x+i*.286,.78,194.55+i*2.75,.24,.79,.28,stone,0,.04)
 }
 wall(-21,214,9.6,.26);
 // 人行道、八德道兩旁的連續綠帶、指標與四維堂雙色校旗。
 for(let [x,z,str] of [[-121,-40,'大勇樓'],[-57,-40,'羅馬廣場'],[-76,-48.1,'新聞館'],[26,-23,'行政大樓'],[72.8,34,'醉夢溪'],[164,-41.4,'法學院'],[241,-43.2,'井塘樓'],[78,-106,'研究大樓'],[139,-99,'東側門'],[-128,76,'體育館']]){
  B(x,1.12,z,.113,2.24,.13,iron,.01);B(x,2.15,z,2.28,.57,.14,teal,.016,.06);
  const label=text(str,null,cream,512,128);
  for(let s of [-1,1])P(x,2.15,z+s*.08,2.06,.515,label,s>0?0:pi)
 }
 for(let x of [-33,-21,-9,6,23,34,66,77,93,101,113,127,137]){
  for(let s of [-1,1]){
   let z=-103+s*3.37;
   if(hit(x,z,.37)||s<0&&x<32||s<0&&Math.abs(x-88)<4||s<0&&x>90||s>0&&x>124)continue;
   B(x,.18,z,4.9,.36,.96,stone,.008,.1); B(x,.408,z,4.62,.431,.87,'#68a754',0,.16);wall(x,z,4.86,.9);
   near(47,()=>{for(let i=0;i<7;i++){
    const xx=x+i*.62-1.86;
    ball(xx,.657,z,.32,.19,.31,i%2?'#85bf52':'#a2c959');
    if(!(i%2))ball(xx,.82,z-.05,.096,.1,.098,i%3?'#f6c74e':'#ff9766')
   }})
  }
 }
 for(let x of [42.41,55.79]){
  let z=-32.33;lamp(x,z);
  B(x,3.63,z,1.94,.066,.072,iron);
  for(let d of [-1,1]){
   const c=d===1?'#cb504f':'#ecb74e',wx=x+d*.478;
   B(wx,2.86,z,.77,1.47,.049,c,.008,.019);
   P(wx,2.87,z-.031,.58,1.04,text('政大',null,cream,144,308),pi)
  }
 }
 // 行政樓旁乘車位置及站名，僅作戶外試走。
 const bx=23.25,bz=-16.3;
 strip([[bx,-20.225],[bx,-12.375]],2.52,.022,walk);
 for(const s of [-1,1]){
  B(bx-.72,1.54,bz+s*2.8,.14,3.08,.15,iron,.012);wall(bx-.72,bz+s*2.8,.15,.15)
 }
 B(bx-.8,1.51,bz,.1,1.96,5.4,'#96c1c5');
 B(bx,3.08,bz,2.76,.21,6.51,teal,.03,.089);
 B(bx,2.85,bz,2.73,.28,6.43,cream);
 B(bx-.18,.356,bz,.58,.175,4.7,'#c48349',.014,.05);
 wall(bx-.52,bz,.94,5.8);
 P(bx+1.41,2.85,bz,3.15,.36,text('行政大樓　校內公車',teal,cream,768,96),pi/2);
 for(let z of [-20,-11])F(27.4,.027,z,3.66,.14,'#edc044');
 for(let [x,z] of [[-145,-105],[-130,-102],[-63,-117],[98,-132],[118,-132],[81,-130],[111,42],[77,-8],[177,-49],[183,-50],[211,-52],[244,-51],[272,-52],[239,-40],[308,-41],[318,-41],[329,-54],[258,-18]]){
  if(!hit(x,z,1))tree(x,z,.86+rand()*.33)
 }
}
