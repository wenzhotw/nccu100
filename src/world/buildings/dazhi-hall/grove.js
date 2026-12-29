/** 上層接自八階和二樓梯口，兩側高樹一路下到四維道。低層通道平行穿過中庭。 */
import * as THREE from 'three';
import { Batch } from '../../batch.js';
import { shadeTree } from '../../vegetation.js';
import { boxC, circC } from '../../../core/collision.js';
import { canvasTex, basic, plane } from '../../../render/kit.js';
import { sequence } from '../../exterior-materials.js';

const south=-40.8, bend=-23.5, north=-15.25, left=128.6, right=132.82;
const H=z=>.035+1.165*THREE.MathUtils.clamp((z-south)/(bend-south),0,1);
export function groveHeightAt(x,z) {
  return x>=left && x<=right && z>=south && z<north ? H(z) : null;
}

// 讓行動裝置關閉即時陰影時也有斑駁的林下暗部，透明邊緣不切過牆面。
function shadows(){
  const leafShade = basic({transparent:true, depthWrite:false, map:canvasTex(512,512,(g,w,h)=>{
    const rand=sequence(1206);
    for(let i=0;i<155;i++){
      const x=rand()*w,y=rand()*h,r=17+50*rand();
      const grad=g.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,'rgba(24,50,55,.17)');grad.addColorStop(1,'rgba(30,47,54,0)');
      g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
    }
    g.globalCompositeOperation='destination-out';
    for(let i=0;i<270;i++){
      const x=rand()*w,y=rand()*h;
      for(let k=0;k<10;k++){
        g.beginPath();g.ellipse(x+rand()*28,y+rand()*30,1+3*rand(),2+rand()*5,rand()*3,0,Math.PI*2);
        g.fillStyle='rgba(0,0,0,.6)';g.fill();
      }
    }
    for(const t of [0,1]){
      const gradient=g.createLinearGradient(0,0,t?w:0,t?0:h);
      for(const [q,alpha] of [[0,1],[.13,0],[.87,0],[1,1]])gradient.addColorStop(q,'rgba(0,0,0,'+alpha+')');
      g.fillStyle=gradient;g.fillRect(0,0,w,h);
    }
  })});
  const shadow=(x,z,width,depth,y,angle=0)=>{
    const m=plane(width,depth,leafShade,x,y,z,-Math.PI/2+angle);m.userData.noOcc=true;
  };
  for(const x of [131,138.5,147.7,156.5,164])shadow(x,5.54,12,10.1,.049);
  for(const x of [146.7,155.4,163.2])shadow(x,-21.34,11,7.8,.052);
  for(const z of [-6.4,-15,-22.2,-30,-37.2])shadow(136.75,z,8.5,10,.056);
  // 共用林蔭道的斑駁葉影，延伸到四維道的兩排大樹下。
  for(const x of [133,140.7,148.2,155.9,163.1])shadow(x,-47.24,12.6,16.4,.05);
  shadow(130.71,-19.35,4.5,8.3,1.217);
  for(const z of [-28,-36.3])shadow(130.71,z,4.56,9,H(z)+.021,Math.atan(1.165/(bend-south)));
}

export function buildGrove(){
  const b=new Batch(), deck=new Batch(), rng=sequence(318), leaf=new THREE.IcosahedronGeometry(1,0);
  const box=(x,y,z,w,h,d,c,o=0)=>b.box([x,y,z],[1,0],w,h,d,c,o);
  const edge='#626e70', cream='#eddcbb', steel='#465262';
  const patch=(x,X,z,Z,h,col)=>deck.quad([x,H(z)+h,z],[X,H(z)+h,z],[X,H(Z)+h,Z],[x,H(Z)+h,Z],col);
  // 配合上層平台的寬度，八階南側設擋牆，斜坡緩降到既有人行道。
  for(const [z,Z] of [[north,bend],[bend,south]]){
    patch(left,right,z,Z,0,z===north?'#90aead':'#bdbbac');
    for(const x of [left,right]){
      const a=[x,-.05,z],p=[x,H(z),z],q=[x,H(Z),Z],r=[x,-.05,Z];
      deck.quad(...(x===left?[a,p,q,r]:[r,q,p,a]),'#a09f8f');
      const u=x===left?x:x-.17;
      patch(u,u+.17,z,Z,.005,edge);
      for(let k=z-.03;k>Z+.1;k-=.147)patch(u+.01,u+.16,k,k-.066,.009,'#aaa795');
    }
  }
  deck.quad([left,0,north],[right,0,north],[right,1.2,north],[left,1.2,north],'#a8aaa3');
  for(let j=0;j<35;j++){
    const z=north-.73*j;
    patch(left+.18,right-.18,z,z-.019,.004,'#888f89');
    for(let k=0;k<4;k++){
      const x=left+.46+(j%2)*.45+.91*k;
      patch(x,x+.017,z,z-.73,.003,'#9c9e92');
    }
  }
  // 下層接綠色步行帶，進入中庭時順接兩旁停車區與大智樓柱廊。
  function slab(x,X,z,Z,y,c){deck.quad([x,y,Z],[X,y,Z],[X,y,z],[x,y,z],c)}
  slab(132.82,141,-41,-3.72,.027,'#636e7b');
  slab(141,167.2,-25.98,-14.48,.024,'#c8bfb3');
  slab(141,167.1,-7.53,-3.71,.026,'#bbbab3');
  slab(135.23,136.78,-16.7,-3.72,.032,'#759e89');
  slab(135.2,135.3,-16.65,-3.72,.038,'#f3e9cd');
  slab(136.78,136.9,-16.5,-3.72,.036,'#c25543');
  for(let i=0;i<6;i++)slab(134.7,136.66,-3.52+i*.7,-3.16+i*.7,.032,'#fff7df');
  slab(133.49,133.62,-37.9,-15.98,.037,'#cc5946');
  slab(137.7,140.92,-40.65,-36.4,.028,'#bfb8ac');
  slab(133,140.91,-11.32,-8.78,.0325,'#535d68');
  for(let i=0;i<27;i++)slab(141+i*.96,141.023+i*.96,-17.74,-14.89,.028,'#a09e94');
  for(let i=0;i<4;i++)slab(141,167.2,-17.74+i*.77,-17.715+i*.77,.029,'#a09e94');
  for(const [a,u,z,Z] of [[left,left,north,-39.97],[right,right,north,-39.97],[130.82,right,north,north]]){
    const n=Math.ceil(Math.hypot(a-u,z-Z)/1.42);
    for(let j=0;j<=n;j++){
      const x=a+(u-a)*j/n,p=z+(Z-z)*j/n,y=H(p);
      b.cyl(x,p,y,y+.935,.039,.039,steel,7,.003);
    }
    for(const [p,q] of (z>bend && Z<bend ? [[z,bend],[bend,Z]] : [[z,Z]])){
      for(const h of [.33,.69,.94]) b.beam([a,H(p)+h,p],[u,H(q)+h,q],.065,.062,h>.9?'#bfa177':'#657474',.005);
      b.beam([a,H(p)+.078,p],[u,H(q)+.078,q],.19,.16,'#c3bba6',.007);
    }
    boxC(Math.min(a,u)-.085,Math.max(a,u)+.085,Math.min(z,Z)-.09,Math.max(z,Z)+.09);
  }

  // 成熟樹冠跨過上下兩道。主枝粗細隨分叉遞減，低處留出足夠的視線。
  for(const [x,z,h] of [[139.04,-5.27,11.25],[139.04,-14.63,10.4],[133.28,-18.82,10.3],[139.04,-23.48,10.65],[128.03,-22.86,9.1],[133.25,-27.36,11.9],[127.52,-30.2,10.67],[139.04,-31.8,10.05],[128.05,-36.23,9.85],[133.33,-37.38,9.52],[141.43,-37.81,9.25]]){
    shadeTree(x,z,h);
    circC(x,z,.46);
    // 成熟的榕樹根鬚。上部枝杈伸向車道，懸根收在兩側。
    if(x>135 || z< -24){
      for(let j=0;j<16;j++){
        const a=j*2.4+h,r=.45+rng()*1.87,dx=Math.cos(a)*r,dz=Math.sin(a)*r;
        const end=3.32+rng()*2.2;
        b.cyl(x+dx,z+dz,end, h*.79,.013,.032,'#62533c',4,0);
      }
    }
    b.cyl(x,z,.033,.125,.55,.52,'#aaa995',10,.01);
    b.cyl(x,z,.115,.14,.457,.457,'#7d6b55',10,0);
    b.cyl(x,z,.13,h*.42,.43,.22,'#635044',9,.01);
    for(let j=0;j<5;j++){
      const a=j*2.4+rng(), c=Math.cos(a),s=Math.sin(a),y=h*(.4+rng()*.08);
      b.beam([x,y*.74,z],[x+c*1.24,y+.83,z+s*1.24],.26,.39,'#635044',.008);
      b.beam([x+c*1.2,y+.82,z+s*1.2],[x+c*2.41,y+2.18,z+s*2.41],.164,.2,'#5e5147',0);
    }
  }
  for(let j=0;j<31;j++){
    const x=133.16+rng()*.12,z=-16.3-.69*j;
    b.geo(leaf,new THREE.Matrix4().makeRotationY(j*.66).scale(new THREE.Vector3(.39,.32+.24*rng(),.63)).setPosition(x,.25,z),['#638553','#739745','#517e59','#92a854'][j%4],0);
  }
  boxC(132.85,133.49,-37.7,-15.96);
  for(const [x,z] of [[128.98,-20.22],[132.47,-25.13],[128.98,-32.44],[132.45,-37.2]]){
    const y=H(z);
    b.cyl(x,z,y,y+.33,.13,.13,steel,9,.005);
    b.cyl(x,z,y+.32,y+2.85,.057,.057,steel,8,.006);
    b.cyl(x,z,y+2.78,y+2.94,.1,.3,steel,9,.005);
    b.cyl(x,z,y+2.94,y+3.26,.248,.313,'#fff2cd',9,.008);
    b.cyl(x,z,y+3.26,y+3.45,.405,.043,steel,9,.005);
    circC(x,z,.15);
  }
  for(const x of [128.94,129.84,131.6,132.49]){
    const z=-39.66,y=H(z);
    b.cyl(x,z,y,y+.75,.084,.078,steel,8,.009);
    for(const d of [.29,.54])b.cyl(x,z,y+d,y+d+.109,.089,.087,cream,8,0);
    circC(x,z,.1);
  }
  for(let j=0;j<140;j++){
    const x=128.84+3.73*rng(),z=-15.59-24.7*rng(),y=H(z)+.013,d=.038+.041*rng(),t=(rng()-.5)*.08;
    deck.quad([x-d,y,z+t],[x-t*.42,y,z+d*.43],[x+d,y,z-t],[x+t*.42,y,z-d*.43],['#a3a34d','#918955','#d7ac57','#7a9045'][j%4]);
  }
  deck.build('林蔭道與中庭鋪面',{shadow:false});
  b.build('林蔭坡道樹列、欄杆、院燈');
  shadows();
}
