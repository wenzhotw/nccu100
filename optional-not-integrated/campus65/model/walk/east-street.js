// 由指南路入校看向環山三道。白模提供牆腳位置，依八德道、四維道口不同年份街景估算街具尺寸。
import {RepeatWrapping,Vector3} from 'three';
import {CROWN,foliageMaterial} from '../src/world/vegetation.js';
import {parked} from './air-district.js';
import {asphalt} from './road-materials.js';

const pi=Math.PI,ink='#394e52',silver='#aeb8b5',cream='#ffefd1',chalk='#f4f3e9',reed='#b89d73';
const up=new Vector3(0,1,0);

// 以長邊為局部 X，正面為局部 Z。座椅、斜棚與矮牆用同一方向產生碰撞。
function row(k,x,z,a=0){
 const c=Math.cos(a),s=Math.sin(a);
 const pt=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
 function box(u,y,v,w,h,d,col,r=0){
  const [X,Z]=pt(u,v);
  return k.box(X,y,Z,w,h,d,col,0,r,-a)
 }
 function wall(u,v,w,d){k.wall(...pt(u,v),w,d,-a)}
 return {pt,box,wall}
}

function hedge(k,x,z,len,a=pi/2){
 const {box,wall,pt}=row(k,x,z,a);
 box(0,.136,0,len,.27,.79,'#625e59');
 box(0,.269,0,len+.04,.072,.84,'#918879');
 box(0,.439,0,len-.085,.33,.699,'#4a823f',.106);
 wall(0,0,len,.79);
 k.near(56,()=>{
  const n=Math.ceil(len/.57);
  for(let i=0;i<n;i++){
   const [X,Z]=pt((i+.5-n/2)*len/n,.044*Math.sin(8*i));
   k.ball(X,.598,Z,.409,.193+.039*Math.sin(4*i),.406,i%3?'#6b9e44':'#87ae4e')
  }
 })
}

function fence(k,x,z,len,a=0,h=1.08){
 const {box,wall}=row(k,x,z,a),n=Math.ceil(len/1.72);
 for(const y of [.2,h])box(0,y,0,len,.063,.077,ink);
 for(let i=0;i<=n;i++)box(len*(i/n-.5),h*.51,0,.084,h*1.02,.084,ink);
 wall(0,0,len,.108);
 k.near(57,()=>{
  for(let i=1;i<n*8;i++)if(i%8)box(len*(i/(n*8)-.5),h/2+.1,0,.03,h-.2,.034,ink)
 })
}

function seat(k,x,z,a,sun=false){
 const {box,wall}=row(k,x,z,a),color=sun?'#edbf5c':chalk;
 for(const d of [-.81,.81]){
  box(d,.239,0,.092,.47,.54,silver);
  box(d,.636,-.215,.068,.67,.068,silver)
 }
 box(0,.426,0,2.1,.098,.53,color,.032);
 for(let i=0;i<3;i++)box(0,.576+i*.147,-.198-.022*i,2.09,.114,.078,color,.021);
 wall(0,0,2.1,.55);
 k.near(44,()=>{
  for(const d of [-.932,.932]){
   box(d,.548,.2,.048,.32,.055,silver);
   box(d,.698,0,.062,.059,.464,silver)
  }
 })
}

// 樹冠從斜牆前伸至路口，氣根集中在主幹旁，餘下淨寬接到東側通道。
function banyan(k,x,z){
 k.tree(x,z,1.94);
 k.cyl(x,.124,z,1.31,1.41,.242,'#a59a84',.01,16);
 k.cyl(x,.256,z,1.21,1.21,.044,'#6a5743',0,16);
 k.wall(x,z,2.36,2.36);
 for(let i=0;i<7;i++){
  const a=i*2*pi/7,dx=Math.cos(a),dz=Math.sin(a),r=4.41+.63*Math.sin(i*3.52),h=5.72+.87*Math.cos(i*2.4);
  const v=new Vector3(dx*r,h-2.43,dz*r);
  const b=k.cyl(x+v.x/2,2.43+v.y/2,z+v.z/2,.139,.339,v.length(),'#78533e',.012,7);
  b.quaternion.setFromUnitVectors(up,v.normalize());
  const crown=k.ball(x+r*dx,h+1.18,z+r*dz,3.12,1.89,2.93,foliageMaterial);
  crown.geometry=CROWN;crown.userData.small=false;crown.userData.leaf=true;crown.rotation.y=3*a;
  k.near(59,()=>{
   k.cyl(x+dx*.47,1.48,z+dz*.47,.17,.37,2.8,'#73533f',0,6);
   for(let j=0;j<3;j++){
    const f=.56+j*.1,l=.79+.61*Math.sin(i*13+j*1.72);
    k.cyl(x+r*f*dx,2.43+(h-2.43)*f-l/2,z+r*f*dz,.032,.014,l,'#69523f',0,5)
   }
  })
 }
 for(const [u,v,a] of [[-2.7,-1.47,1.28],[-2.69,1.22,1.86],[.06,2.77,-.08],[2.59,1.04,-1.09],[.22,-2.58,pi]]){
  seat(k,x+u,z+v,a)
 }
}

// 凸鏡的色塊只表示天空、樹影和路面，避免逐幀更新環境貼圖。
function mirror(k,x,z,a){
 const paint=k.paint(128,128,g=>{
  g.fillStyle='#afd3de';g.fillRect(0,0,128,128);
  g.fillStyle='#45715c';g.fillRect(0,46,128,82);
  g.fillStyle='#818d96';g.beginPath();g.moveTo(61,58);g.lineTo(77,58);g.lineTo(141,128);g.lineTo(-14,128);g.fill();
  g.fillStyle=cream;g.fillRect(62,84,4,18);
  g.globalCompositeOperation='destination-in';g.beginPath();g.arc(64,64,63,0,pi*2);g.fill()
 },false,true);
 const red='#e87341';
 k.cyl(x,1.47,z,.056,.068,2.94,red,.008,8);
 k.cyl(x,.258,z,.094,.124,.51,'#888881',.009,8);
 k.wall(x,z,.22,.22);
 for(const [r,d,c] of [[.487,0,red],[.425,.044,ink]]){
  k.cyl(x+d*Math.sin(a),2.86,z+d*Math.cos(a),r,r,.106,c,.008,20).rotation.set(pi/2,a,0,'YXZ')
 }
 k.plane(x+.104*Math.sin(a),2.86,z+.104*Math.cos(a),.808,.808,paint,a)
}

function light(k,x,z,flags=false){
 const h=flags?4.61:3.76;
 k.cyl(x,h/2,z,.061,.096,h,silver,.008,7);
 k.cyl(x,h,z,.28,.14,.34,cream,0,6);
 k.cyl(x,h+.228,z,.046,.392,.202,ink,.009,6);
 k.wall(x,z,.21,.21);
 if(!flags)return;
 k.box(x,h-.47,z,.068,.06,1.96,ink);
 const flag=k.paint(128,256,g=>{
  g.fillStyle='#23385a';g.fillRect(0,0,128,256);
  g.textAlign='center';g.fillStyle=chalk;g.font='800 36px sans-serif';g.fillText('政大',64,112);
  g.font='700 16px sans-serif';g.fillText('N C C U',64,139);
  for(const y of [29,222])g.fillRect(12,y,104,4)
 });
 for(const s of [-1,1]){
  k.box(x,h-1.29,z+s*.467,.045,1.55,.741,'#234b74');
  for(const d of [-1,1])k.plane(x+d*.03,h-1.29,z+s*.467,.568,1.18,flag,d*pi/2)
 }
}

function dormCourt(k,strip,walk){
 const brick=k.paint(256,256,g=>{
  g.fillStyle='#a57762';g.fillRect(0,0,256,256);
  for(let i=0;i<16;i++)for(let j=-1;j<8;j++){
   g.fillStyle=['#c88566','#c98869','#d29573','#c78264'][(i*7+j*3+8)%4];
   g.fillRect(32*j+16*(i%2),16*i,30.7,14.9)
  }
 });
 brick.name='road:dorm-brick';
 brick.map.wrapS=brick.map.wrapT=RepeatWrapping;
 brick.map.repeat.set(1/3.2,1/3.2);
 strip([[150.65,-127.3],[150.65,-59.1]],2.87,.017,brick);
 strip([[152,-80.99],[161.41,-80.99]],10.56,.016,brick);
 strip([[150.3,-87.27],[153,-87.27],[154.91,-85.02]],1.86,.018,brick);
 strip([[149.28,-102.98],[154.51,-102.98],[159.82,-97.73],[160.41,-85.02]],1.91,.011,walk);
 strip([[139.4,-75.71],[141.61,-75.71]],8.81,.011,walk);
 strip([[225.5,-46.78],[225.5,-99.22]],1.54,.009,walk);
 fence(k,151.48,-121.04,6.38,pi/2);
 for(const [z,len] of [[-121.32,6.28],[-113.82,6.8],[-107.4,4.87],[-99.66,3.97],[-93.72,6.57],[-84.72,6.92],[-76.12,7.32],[-66.8,7.94]])hedge(k,149.83,z,len);
 for(const [x,z,s] of [
  [152.67,-127.77,1.38],[152.97,-120.95,1.31],[152.87,-114.18,1.65],[152.48,-110.18,1.65],
  [132.46,-105.99,1.15],[139.47,-98.56,1.22],[141.06,-112.4,1.14],[140.33,-90.42,1.29],
  [153.57,-105.28,1.84],[154.12,-100.69,1.67],[158.64,-94.38,1.45],[153.47,-93.81,1.5],
  [141.08,-68.61,1.47],[139.77,-56.9,1.61],[152.83,-70.84,1.27]
 ])k.tree(x,z,s);
 banyan(k,157.43,-81.65);
 mirror(k,149.81,-79.23,-1.83);
 mirror(k,149.81,-77.33,-3.04);
 light(k,150.07,-82.94,true);
 for(const [x,z] of [[141.71,-106.49],[149.83,-116.8],[141.66,-79.22],[149.85,-70.42],[141.7,-52.5]])light(k,x,z);
 // 東側門入口的限行牌及下方附牌。
 const px=149.91,pz=-118.82;
 // 入口右邊，學思樓東翼北端低牆的綠色雨棚，沿牆縮到窗口前。
 k.box(140.5,2.91,-123.31,1.16,.122,3.64,'#458560').rotation.z=-.14;
 k.box(141.06,2.757,-123.31,.108,.212,3.64,'#2f7554');
 for(const z of [-124.81,-121.82])k.box(140.46,2.62,z,.99,.078,.068,ink).rotation.z=.324;
 k.cyl(141.56,1.31,-124.47,.053,.055,2.62,silver,0,7);
 k.box(141.56,1.89,-124.47,.467,1.48,.073,'#274665');
 k.plane(141.56,1.89,-124.52,.453,1.43,k.text('國立政治大學',null,chalk,96,384),pi);
 k.wall(141.56,-124.47,.184,.18);
 k.cyl(px,1.23,pz,.042,.051,2.46,silver,0,7);
 for(const [r,d,c] of [[.372,0,'#c34335'],[.288,.026,chalk]])k.cyl(px,2.32,pz-d,r,r,.055,c,0,16).rotation.x=pi/2;
 k.box(px,1.576,pz,.636,.548,.058,chalk);
 k.box(px,2.32,pz-.095,.613,.062,.024,'#c34335').rotation.z=-.79;
 k.wall(px,pz,.13,.13);
 k.near(44,()=>{
  for(const d of [-.13,.13])k.cyl(px+d,2.236,pz-.066,.06,.06,.032,ink,0,9).rotation.x=pi/2;
  k.box(px,2.304,pz-.069,.309,.071,.037,ink);
  k.box(px-.103,2.389,pz-.073,.053,.185,.029,ink);
  for(let i=-1;i<=1;i++)k.box(px,1.58+.099*i,pz-.034,.401,.032,.018,silver)
 })
}

// 2025 年 11 月，從環山三道望東北。棚子沿轉角斜放，靠一舍一側接圍欄、緩升的花台和提款機。
function shelter(k){
 const a=.693,{box,wall,pt}=row(k,156.29,-55.44,a);
 const r=2.2,span=.785;
 for(let j=0;j<10;j++){
  const t=span*((j+.5)/5-1);
  box(0,1.42+r*Math.cos(t),r*Math.sin(t),13.1,.091,r*span/5+.012,j%2?'#e4d4ac':'#eaddb6')
    .rotation.set(t,-a,0,'YXZ')
 }
 for(const side of [-1,1])box(0,2.967,side*1.533,13.22,.139,.12,reed);
 for(let j=-3;j<=3;j++){
  const u=j*2.129;
  if(j%2||!j)for(const d of [-1,1]){
   box(u,1.516,d*1.31,.121,3.016,.118,reed);
   box(u,.21,d*1.31,.23,.42,.23,'#bdb6a6');
   wall(u,d*1.31,.233,.233)
  }
  k.near(73,()=>{
   for(let i=-5;i<5;i++){
    const t=(i+.5)*span/5;
    box(u,1.42+r*Math.cos(t),r*Math.sin(t),.07,.182,.36,reed).rotation.set(t,-a,0,'YXZ')
   }
  })
 }
 for(const u of [-4.28,-1.33,1.64])seat(k,...pt(u,-.73),a,true);
 // 靠柱的站牌，玻璃後方以色帶表示路線表。
 box(-6.31,1.48,.09,.113,2.96,.092,ink);
 box(-6.31,2.42,.09,.94,.65,.094,'#364e63');
 wall(-6.31,.09,.14,.14);
 const [sx,sz]=pt(-6.31,.145);
 k.plane(sx,2.42,sz,.89,.54,k.text('莊敬一舍',null,cream,384,144),-a);
 const atmAngle=.421,atm=row(k,162.72,-52.81,atmAngle);
 atm.box(0,1.351,0,2.06,2.68,1.68,'#d2d7cd');
 atm.box(0,1.24,.845,1.81,2.47,.063,'#425f64');
 atm.box(0,2.724,0,2.22,.49,1.95,'#166960');
 atm.box(0,2.44,0,2.24,.081,1.98,'#f0c962');
 atm.box(.23,.891,.96,.858,1.71,.32,'#a4b9af');
 atm.box(.23,1.281,1.131,.587,.483,.05,'#355c72');
 atm.box(.21,.946,1.178,.812,.114,.226,'#d4dfd7');
 atm.wall(0,.14,2.06,1.96);
 const [x,z]=atm.pt(0,1.014);
 k.plane(x,2.737,z,1.92,.45,k.text('第一銀行 ATM','#166960',chalk,576,135),-atmAngle);
 fence(k,159.41,-56.154,7.21,a,1.24);
 fence(k,168.87,-53.87,12.07,0,1.14);
 fence(k,182.57,-54.88,5.17,0,1.16);
 hedge(k,169.49,-54.57,8.72,0);
 hedge(k,182.54,-55.55,5.24,0);
 hedge(k,154.27,-69.28,10.27);
 fence(k,153.62,-69.22,10.61,pi/2,.84);
 // 一舍的側坡在候車亭後方。街景可辨認斜欄，坡長依原有門前平台高差及管線淨寬估算。
 dormRamp(k);
 const angle=Math.atan(.52/3.22);
 for(const [x,w] of [[167.23,12.38],[182.25,4.48]]){
  k.box(x,.014,-57.41,w,.46,3.25,'#7fab5a').rotation.x=angle;
  for(const d of [-1,1]){
   k.box(x+d*w/2,.078,-57.41,.144,.509,3.25,'#aea999').rotation.x=angle;
  }
  k.wall(x,-57.41,w+.14,3.23)
 }
 for(const [x,z,h] of [[165.16,-53.16,1.33],[172.34,-55.42,1.16],
  [182.38,-52.49,1.49],[190.17,-52.69,1.72],[197.28,-51.99,1.32],[205.6,-53.8,1.26],[215.31,-52.82,1.24]]){
  k.tree(x,z,h)
 }
 light(k,173.44,-51.05);
 light(k,195.32,-51.98)
}

function dormRamp(k){
 const start=156.45,end=164.55,z=-60.55,w=1.88,h=.36,run=end-start,rise=h-.022;
 const mid=(start+end)/2,pitch=Math.atan2(rise,run),length=Math.hypot(rise,run);
 const ramp=row(k,mid,z);
 ramp.box(0,.011,0,length,.36,w,'#b9b4a8').rotation.z=pitch;
 k.box(169.12,.18,z,9.14,h,w,'#c8c3b6');
 k.box(173.12,.18,-61.87,1.14,h,.79,'#c8c3b6');
 k.floor((x,v)=>{
  if(x<start||x>173.69||v>z+w/2||v<(x>172.55?-62.26:z-w/2))return 0;
  return x<end?.022+rise*(x-start)/run:h
 });
 for(const d of [-1,1]){
  const v=d*(w/2-.04),l=d<0?7.97:9.14;
  for(const t of [.47,.94]){
   ramp.box(0,t+.191,v,length,.059,.064,ink).rotation.z=pitch;
   k.box(end+l/2,h+t,z+v,l,.059,.064,ink)
  }
  for(let i=0;i<6;i++){
   ramp.box((i/6-.5)*run,.488+i*rise/6,v,.067,.94,.067,ink);
   k.box(end+l*i/6,.83,z+v,.067,.94,.067,ink)
  }
  ramp.wall(0,v,run,.104);
  k.wall(end+l/2,z+v,l,.104);
 }
}

// 行穿線和車格隨四維道微彎。門前、宿舍側徑和九舍西側留空。
function parking(k,strip,walk){
 const at=x=>-45.26-(x-185.22)*(x<185.22?.05/37.11:.8/55.96);
 for(const side of [-1,1]){
  const p=[164.43,185.22,211.33].map(x=>[x,at(x)]);
  strip(p,2.04,.014,asphalt,side*3.74);
  for(const shift of [2.81,2.96,4.63])strip(p,.065,.037,chalk,side*shift)
 }
 for(const [x,side,paint] of [
   [166.88,-1,0],[171.37,-1,2],[175.86,-1,-1],[182.81,-1,1],[189.36,-1,-1],[195.21,-1,0],[199.7,-1,4],[204.19,-1,1],
   [166.88,1,0],[171.37,1,2],[175.86,1,-1],[180.35,1,3],[184.84,1,-1],[198.55,1,-1],[204.51,1,0],[209,1,-1]
 ]){
  const a=x<185.22?.00135:.0143;
  for(const d of [-1,1])k.flat(x+d*2.088,.038,at(x+d*2.088)+side*3.8,.082,1.65,chalk,a);
  if(paint>=0)parked(k,x,at(x)+side*3.72,side*pi/2+a,paint)
 }
 strip([[149.18,-49.79],[164.53,-49.79]],3.65,.013,walk);
 strip([[149.17,-61.81],[155.37,-61.81]],4.62,.013,walk);
 strip([[149.22,-59.49],[161.9,-49.01]],4.94,.013,walk,-1.41);
 strip([[164,-51.93],[185.22,-51.95],[214.52,-52.4]],4.28,.013,walk);
 strip([[176.78,-50.01],[176.78,-60.78]],5.62,.014,walk);
 strip([[149.22,-41.82],[164.21,-41.82]],1.19,.012,walk);
}

export function eastStreet(k,strip,walk){
 dormCourt(k,strip,walk);
 shelter(k);
 parking(k,strip,walk)
}
