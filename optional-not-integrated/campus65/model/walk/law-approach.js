// 四維道轉角依 2025 年 11 月街景，入口依原版法學院照片。鋪面只接簷下及樹穴邊緣。
import {sequence} from '../src/world/exterior-materials.js';

const stone='#c9c8bf',cap='#e2e2d8',steel='#9ba7ad',iron='#475564';
function planter(k,x,z,length,side=false){
 const angle=side?Math.PI/2:0;
 k.box(x,.217,z,length,.43,1.03,stone,.019,0,angle);
 k.box(x,.442,z,length+.066,.092,1.09,cap,.008,0,angle);
 k.box(x,.553,z,length-.29,.23,.75,'#639450',.009,.074,angle);
 k.wall(x,z,length,1.08,angle);
 k.near(47,()=>{
  const n=Math.ceil(length/.68);
  for(let i=0;i<n;i++){
   const u=(i-(n-1)/2)*(length-.82)/(n-1);
   k.ball(x+(side?0:u),.649,z+(side?u:0),.393,.173+.044*(i%3),.386,i%2?'#709d45':'#81b24f')
  }
 })
}

function supportedTree(k,x,z,scale){
 k.flat(x,.037,z,1.12,1.04,'#879b59');
 k.tree(x,z,scale,.03);
 k.near(52,()=>{
  const post='#845d40';
  k.cyl(x,1.52,z,.237*scale,.237*scale,.148,iron,0,8);
  for(let i=0;i<3;i++){
   const a=i*Math.PI*2/3+.52;
   k.box(x+.31*Math.sin(a),.768,z+.31*Math.cos(a),.065,1.53,.068,post)
    .rotation.set(-.218,a,0,'YXZ')
  }
 })
}

function footLight(k,x,z){
 k.box(x,1.81,z,.102,3.59,.105,steel,.01);
 k.box(x,3.61,z,.63,.088,.44,iron,.008);
 k.box(x,3.545,z,.61,.075,.423,'#fff3cd');
 k.wall(x,z,.17,.17)
}

export function lawApproach(k){
 // 白模轉角下方原本露出草地。以淺暖灰碎石磚鋪到首層退縮的牆根。
 const gravel=k.paint(256,128,g=>{
  g.fillStyle='#b0b2af';g.fillRect(0,0,256,128);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   g.fillStyle=['#c2c3be','#babcb9','#cecfc8'][(i+2*j)%3];
   g.fillRect(1+i*64,1+j*32,62,30)
  }
  const rand=sequence(859);
  for(let i=0;i<410;i++){
   g.fillStyle=i%3?'#afb1ad':'#dde0d7';
   g.fillRect(rand()*256,rand()*128,1.72,1.58)
  }
 });
 gravel.map.wrapS=gravel.map.wrapT=1000;
 gravel.map.repeat.set(12,2);
 k.flat(188.14,.026,-38.218,53.2,4.306,gravel);
 k.flat(162.86,.026,-26.515,2.64,19.1,'#c2c3be');

 // 西端折回的花台，入口西側欄杆到院名碑為止，避免侵入樓梯及人行道。
 planter(k,162.19,-28.4,15.25,true);
 planter(k,168.85,-37.97,10.95);
 planter(k,198.98,-38.84,4.63);
 const railX=178.09,railZ=-39.91;
 for(const y of [.23,.92])k.box(railX,y,railZ,6.1,.064,.071,steel);
 for(let i=0;i<=5;i++)k.box(railX-3+i*1.2,.462,railZ,.071,.924,.071,iron);
 k.near(41,()=>{
  for(let i=1;i<30;i++)if(i%6)k.box(railX-3+i*.2,.57,railZ,.031,.66,.031,steel)
 });
 k.wall(railX,railZ,6.1,.1);

 // 立面前的支架小喬木依台階、石碑和側門分段，留出正面視線。
 for(const [x,z,s] of [[165.22,-39.88,.73],[173.19,-39.94,.79],[179.36,-38.64,.69],
  [201.62,-39.99,.72],[210.64,-40.31,.81]])supportedTree(k,x,z,s);
 footLight(k,168.7,-40.16);
 footLight(k,205.97,-40.24);
 for(const x of [197.31,197.66])k.cyl(x,.173,-39.82,.072,.084,.313,'#e8bd4e',.008,8);

 // 首層退縮後的柱位、側門兩個沿牆花台。
 for(const lx of [-25,-19.5,-14,8,13.5,19,24.5]){
  k.wall(188.44-lx*.955,-37.037+lx*.006,.764,1.032)
 }
 for(const lx of [-19.65,-24])k.wall(188.44-lx*.955,-36.689+lx*.006,3.39,1.23)
}
