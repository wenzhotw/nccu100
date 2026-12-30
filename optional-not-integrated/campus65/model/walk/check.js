import {roads,drives} from './landscape.js';
import {checkDaonan} from './daonan-check.js';
import {checkMac} from './mac-check.js';
import {checkStreet} from './street-check.js';
import {checkEast} from './east-check.js';
import {checkEastRoute} from './east-route-check.js';
import {checkAerial} from './aerial-check.js';
import {checkWindows} from './window-check.js';
import {checkBridges} from './bridge-check.js';
import {checkWater} from './water-check.js';
import {checkRoads} from './road-check.js';
import {build,regions} from './site.js';
import {recordPolygons} from './kit.js';
import {auditWhiteModel} from './audit.js';
import {stats,hit,ground,chunks,detail,xy,walls,worldX,worldZ,baseX,baseZ,factor} from './kit.js';
import {within} from './guide.js';
import {places,paths} from './places.js';
import D from './base.json';
import assert from 'node:assert/strict';
const records=recordPolygons(build);
assert.equal(factor,.8125);
const audit=auditWhiteModel(D,records,factor);
if(audit.issues.length)process.exitCode=1;
console.log('區塊',chunks.length,'牆段',walls.length,regions.map(([n,a,b])=>n+' '+(b-a)));
console.log('全細節三角面數',Object.values(stats).reduce((a,x)=>a+x.tri,0),stats);
for(const q of chunks){
 assert.ok(q.m.scale.x===.8125);
 for(const [key,attr] of Object.entries(q.m.geometry.attributes)){
  assert.equal(attr.count,q.m.geometry.attributes.position.count,key);
  assert.ok(attr.array.every(Number.isFinite),key)
 }
}
const blocked=(x,z,r=.4)=>hit(worldX(x),worldZ(z),r);
for(const [id,name,x,z,a,t,d] of places){
 const X=worldX(x),Z=worldZ(z);
 assert.ok(Math.abs(baseX(X)-x)<1e-10&&Math.abs(baseZ(Z)-z)<1e-10);
 let behind=d;
 for(let u=.22;u<d;u+=.08)if(hit(X-u*Math.sin(a),Z-u*Math.cos(a),.15)){behind=u;break}
 console.log(id,name,blocked(x,z)?'起點阻擋':'站位正常',behind.toFixed(1),'/',d,ground(X,Z).toFixed(2));
 if(blocked(x,z)||!within(X,Z)){console.log('不可到達',id);process.exitCode=1}
 detail({x:X,z:Z},false);assert.equal(detail({x:X,z:Z},false),false)
}
function checkPath([name,p]){
 let failure=false,steps=0,last=ground(worldX(p[0][0]),worldZ(p[0][1]));
 for(let i=1;i<p.length;i++){
  const [x,z]=p[i-1],[u,v]=p[i],n=Math.ceil(Math.hypot(x-u,z-v)*12);
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,Y=ground(worldX(a),worldZ(b),last);
   if(!within(worldX(a),worldZ(b))||hit(worldX(a),worldZ(b),.4,last)||Math.abs(Y-last)>.39){
    if(!failure)for(const w of walls){
     const sx=a-w.x,sz=b-w.z;
     if(Math.hypot(Math.max(0,Math.abs(sx*w.c-sz*w.s)-w.w),Math.max(0,Math.abs(sx*w.s+sz*w.c)-w.d))<.5)
      console.log('牆段位置',[w.x,w.z,w.w*2,w.d*2].map(u=>u.toFixed(2)).join(' '))
    }
    if(!failure)console.log('遇阻',name,a.toFixed(3),b.toFixed(3),last.toFixed(2),Y.toFixed(2));
    failure=true;process.exitCode=1
   }
   last=Y;steps++
  }
 }
 if(!failure)console.log('通過',name,steps)
}
for(const p of paths)checkPath(p);
// 逐段走實際鋪出的折線，白模參考軸不會反映後來的轉彎、樹穴與車位。
for(const [i,line] of roads.entries())checkPath(['步道 '+(i+1),line]);
for(const [i,[line]] of drives.slice(0,4).entries())checkPath(['實際車道 '+(i+1),line]);
// 亭角原樹幹距欄杆不到一個角色半徑，只檢查是否仍有物體佔住樹心。
assert.ok(!blocked(19.4,64.6,.04),'八角亭樹幹穿頂');
checkPath(['八角亭入口至阿楠',[[16,54],[16,62.25],[14.05,62.25]]]);
checkPath(['電算中心正面階梯',[[-35.36,-53],[-35.36,-56.7]]]);
checkPath(['游泳館正面階梯',[[219.9,11],[219.9,18.4]]]);
for(const [x,z] of [[-39.57,-55.8],[216.51,14.99]])assert.ok(blocked(x,z),'階梯側緣 '+[x,z]);
for(const [x,z] of [[-121,-40],[-57,-40],[-76,-48.1],[22.35,-22],[72.8,34],[241,-43.2],
 [84.7,-106.31],[-128,76],[-22.3,-50.26],[42.4,-39],[78,-38],[-47.22,-106.41]]){
 assert.ok(blocked(x,z,.01),'路牌柱腳 '+[x,z])
}
// 不只查道路中心。避免重排路燈後，樹木又生成在原本被燈柱排除的黃網線上。
for(const [x,z] of [[12.58,52.93],[12,53],[21,53],[26,-23],[-166.13,-46.25],[-163.68,-46.97],
 [111,42],[-49.9,172.11],[-39.41,169.02],[23.4,57.5],[-157.31,91.88],[-159,253.33]]){
 assert.ok(!blocked(x,z),'路面或場地淨空 '+[x,z])
}
checkDaonan(checkPath);
// 以角色半徑橫掃四維道收邊與排水帶，避免院牌、臺階或花台又伸回路面。
for(const z of [-49.22,-50.18])for(let i=0;i<=510;i++){
 const x=87+i*.1;
 assert.ok(!blocked(x,z)&&ground(worldX(x),worldZ(z))<.03,'商院前動線 '+[x,z]);
}
assert.ok(blocked(124.4,-51.57)&&blocked(112.75,-56.9),'院牌和內縮的門牆須擋人');
for(let i=0;i<8;i++){
 const y=ground(worldX(112.75),worldZ(-51.05-(i+.5)*.275));
 assert.ok(Math.abs(y-(i+1)*.17*factor)<.001,'商院第 '+(i+1)+' 階');
}
console.log('商院前平面淨空 1022 點、院牌、門牆與 8 階高度通過');
const [outer,inner]=D.buildings[28].parts.map(t=>t.p.map(xy));
for(let i=0;i<8;i++){
 const a=(i+.5)/8;
 const lane=outer.map(([x,z],j)=>[x+(inner[j][0]-x)*a,z+(inner[j][1]-z)*a]);lane.push(lane[0]);
 checkPath(['第'+(i+1)+'跑道',lane])
}
for(const [key,n,p] of D.curves)checkPath([n,p.map(xy)]);




let seed=65;
const rnd=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
for(let i=0;i<5000;i++){
 const x=worldX(rnd()*560-210),z=worldZ(rnd()*409-140),r=[.136,.4,.64][i%3];
 assert.equal(hit(x,z,r),hit(x,z,r,0,true))
}
console.log('碰撞格網與逐牆判斷相符 5000 點');
checkRoads();
checkBridges();
checkWater();
checkWindows();
checkAerial();
checkEast();
checkEastRoute(checkPath);
checkStreet();

checkMac();
