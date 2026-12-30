// 僅作人行尺度及動線試走，無劇情與存檔。
import * as T from 'three';
import {scene,camera} from '../src/core/engine.js';
import {toon,OUT} from '../src/render/kit.js';
import {hit,ground,worldX,worldZ} from './kit.js';
import {mergeBufferGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const low=new T.IcosahedronGeometry(1,0),orb=new T.IcosahedronGeometry(1,1),cube=new T.BoxGeometry(1,1,1).toNonIndexed();
const ink='#302d44',base=toon('#ffffff',{vertexColors:true});
function pupil(shirt,hair,bag,i){
 const root=new T.Group(),shapes=[],soles=[];
 const add=(geo,x,y,z,a,b,c,color,items=shapes)=>{
  const g=geo.clone();g.scale(a,b,c);g.translate(x,y,z);g.deleteAttribute('uv');
  const t=new T.Color(color),arr=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<arr.length;i+=3)t.toArray(arr,i);
  g.setAttribute('color',new T.BufferAttribute(arr,3));items.push(g)
 };
 add(low,0,.59,0,.248,.326,.17,shirt);
 add(orb,0,.48,0,.216,.148,.155,shirt);
 add(orb,0,.385,0,.21,.122,.153,'#384258');
 add(orb,0,1.082,0,.369,.352,.356,hair);
 add(orb,0,1.035,.078,.327,.304,.31,'#ffd7b7');
 add(orb,0,1.254,.024,.365,.204,.349,hair);
 add(orb,-.143,1.199,.24,.195,.122,.111,hair);
 if(i%2)add(orb,0,1.063,-.251,.286,.397,.211,hair);
 if(i%3===1){add(orb,0,1.31,.031,.38,.19,.365,bag);add(low,0,1.286,.29,.375,.041,.213,bag)}
 add(cube,0,.582,-.18,.322,.361,.169,bag);add(cube,0,.501,-.267,.27,.113,.04,'#f5dc91');
 add(cube,0,.95,.375,.047,.014,.014,'#b65d50');
 for(let j of [-1,1]){
  add(low,.122*j,1.044,.366,.028,.048,.023,ink);
  add(low,.196*j,.996,.312,.039,.015,.019,'#eb8b7c');
  add(low,.236*j,.62,0,.084,.158,.105,shirt);
  add(low,.243*j,.466,0,.065,.107,.07,'#ffd7b7');
  add(cube,.134*j,.673,.109,.045,.23,.067,bag);
  const leg=[];add(low,0,-.112,0,.083,.2,.084,ink,leg);
  add(low,0,-.285,.031,.097,.072,.15,'#fffbdb',leg);
  const shoe=new T.Mesh(mergeBufferGeometries(leg),base);
  shoe.position.set(j*.104,.357,0);root.add(shoe);soles.push(shoe)
 }
 const body=new T.Mesh(mergeBufferGeometries(shapes),base);
 root.add(body);
 const blob=new T.Mesh(new T.CircleGeometry(.29,9),new T.MeshBasicMaterial({color:ink,transparent:true,opacity:.19,depthWrite:false}));
 blob.rotation.x=-Math.PI/2;blob.position.y=.014;root.add(blob);
 scene.add(root);return {root,body,soles}
}
const routes=[
  [-16,-41.3,31,-41.3,'#ff8f62','#674133','#36849a'],
  [18,-47.6,77,-47.6,'#5fb9b1','#413237','#ffc454'],
  [113,-42.1,58,-42.1,'#ffca61','#282b3b','#cc6054'],
  [51.9,-68,51.9,-37,'#678dcc','#805732','#53b3b8'],
  [-51.63,-126,-51.63,-89,'#6bb176','#3f3032','#ffc457'],
  [-49,-73,-49,-110,'#ffe9ac','#694746','#39669c'],
  [51.8,-131,51.8,-90,'#d9734d','#413e43','#eeba54'],
  [45.8,-99,45.8,-130,'#cb7fa7','#803b2b','#3f8b7b'],
  [55.1,-92,55.1,-58,'#72b7d8','#3e3735','#e3a442'],
  [45,-86,45,-49,'#e28474','#503e32','#6189a1'],
  [103,-103.4,39,-103.4,'#a6bc62','#6b5038','#5f7982'],
  [-38,-102.2,39,-102.2,'#e5a440','#3b3035','#d95b45'],
  [-135,-43.5,-31,-43.5,'#87b2e4','#593837','#d4b085'],
  [-42,-44,-6,-44,'#99b451','#523f38','#c24c48'],
  [160,-46,232,-46,'#e19c60','#3f3936','#c15e4e'],
  [146.4,-109,146.4,-47,'#afd683','#674032','#f1945c'],
  [-49,-36,-49,-13,'#739ece','#674133','#60ac99'],
  [33.14,-20,33.14,42,'#ff996d','#59332a','#855481'],
  [-32,41,-68,88,'#e6755d','#3d373a','#ffe7a0'],
  [145.36,-24,145.36,32,'#a18bce','#704642','#45377f'],
];
export function stroll(){
 const actors=[];
 for(let [i,[x,z,u,v,...colors]] of routes.entries()){
   x=worldX(x);z=worldZ(z);u=worldX(u);v=worldZ(v);
   const d=Math.hypot(u-x,v-z);let start=0,stop=d,prev=0,len=0;
   for(let j=0;j<=d+.15;j+=.12){
    if(hit(x+(u-x)*j/d,z+(v-z)*j/d,.36)){prev=j+.19;continue}
    if(j-prev>len){start=prev;stop=j;len=j-prev}
   }
   if(len<3)continue;
   let item=pupil(...colors,i);
   item.root.scale.setScalar(.9+.046*(i%4));
   actors.push((t,p,enabled)=>{
    const phase=(t*(1+i%3*.13)+i*6.91+3)%(2*len),dir=phase<len?1:-1;
    const q=(start+(phase<len?phase:2*len-phase))/d,px=x+(u-x)*q,pz=z+(v-z)*q;
    let dist=Math.hypot(p.x-px,p.z-pz);
    item.root.visible=enabled&&dist<42&&dist>.96&&Math.hypot(camera.position.x-px,camera.position.z-pz)>3.6;
    if(!item.root.visible)return;
    item.root.position.set(px,ground(px,pz),pz);item.root.rotation.y=Math.atan2((u-x)*dir,(v-z)*dir);
    let f=Math.sin(t*(5+i%3*.43)+i);
    item.soles[0].rotation.x=f*.51;item.soles[1].rotation.x=-f*.51;
    item.body.position.y=.033*Math.abs(f)
   })
 }
 return (t,p,visible)=>actors.forEach(draw=>draw(t,p,visible))
}
