// 從實際站位串起通行路線。碰撞檢查外，再看角色身前是否有漏設碰撞的門、欄杆或街具。
import assert from 'node:assert/strict';
import {Raycaster} from 'three';
import {chunks,detail,factor,ground,hit,worldX,worldZ} from './kit.js';
import {places} from './places.js';

export function checkEastRoute(checkPath){
 const stop=id=>places.find(p=>p[0]===id).slice(2,4);
 const junction=[145.8,-103.1],turn=[145.8,-45.9],crossing=[179.2,-45.9],apron=[179.2,-53.2];
 const routes=[
  ['東側門經八德道口至莊敬內舍',[stop('east'),junction,stop('dorm')]],
  ['學思樓沿八德道向東',[stop('xuesi'),[126.25,-103.1],junction]],
  ['內舍經環山三道轉至莊敬一舍',[stop('dorm'),turn,crossing,apron,stop('one'),[176.22,-61.8]]],
  ['一舍經四維道至法學院門廊',[stop('one'),apron,crossing,[192.25,-45.9],[192.25,-37.6]]],
  ['法學院經九舍西側至內舍東棟',[stop('law'),[192.2,-45.9],[225.5,-45.9],stop('inner-east')]]
 ];
 const ray=new Raycaster(),model=chunks.map(q=>q.m);
 function first(){
  detail(ray.ray.origin,false);
  return ray.intersectObjects(model.filter(m=>m.visible&&m.material.visible),false)[0]
 }
 let lines=0,steps=0;
 for(const [name,points] of routes){
  checkPath([name,points]);
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i];
   ray.ray.direction.set(u-x,0,v-z).normalize();
   ray.far=Math.hypot(u-x,v-z)*factor;
   for(const y of [.8,1.4]){
    ray.ray.origin.set(worldX(x),y,worldZ(z));
    const face=first();
    assert.ok(!face,name+' 可見物擋路 '+[x,z,u,v,y,face?.distance]);
    lines++
   }
  }
 }
 // 各跨三條行走線，抽查每一階的可見踏面和門前平台。
 ray.ray.direction.set(0,-1,0);
 ray.far=.4;
 function tread(x,z,h){
  const X=worldX(x),Z=worldZ(z),Y=h*factor;
  assert.ok(!hit(X,Z,.4,Y)&&Math.abs(ground(X,Z)-Y)<.002,'入口台階通行 '+[x,z,h]);
  ray.ray.origin.set(X,Y+.33,Z);
  const face=first();
  assert.ok(face&&Math.abs(face.point.y-Y)<.015,'台階與腳底高度不符 '+[x,z,Y,face?.point.y]);
  steps++
 }
 // 側坡、頂部走道及一舍平台用同一條線走過，逆向也要能回到人行道。
 const side=[[145.81,-61.74],[154.78,-61.74],[154.78,-60.55],[173.23,-60.55],[173.23,-61.99],[176.22,-61.99]];
 checkPath(['候車亭後側坡往一舍',side]);
 checkPath(['一舍經側坡回環山三道',side.slice().reverse()]);
 for(let i=0;i<=32;i++){
  const x=156.55+i*.515,y=.022+.338*Math.min(1,(x-156.45)/8.1);
  tread(x,-60.55,y)
 }
 for(const x of [175,176.22,177.45]){
  for(let i=0;i<3;i++)tread(x,-60.73-(i+.5)*.284,(i+1)*.12);
  tread(x,-61.8,.36)
 }
 for(const x of [190.13,192.25,194.45]){
  for(let i=0;i<4;i++)tread(x,-40.27+(i+.5)*.334,(i+1)*.15*.967);
  tread(x,-37.6,.6*.967)
 }
 console.log('東側門、八德道、宿舍與法學院沿路淨空',lines,'段，入口踏面及平台',steps,'點通過')
}
