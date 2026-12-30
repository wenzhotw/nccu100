// 由整合後的可見網格往下打射線，以免視覺踏面與行走高度脫節。
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {worldX,worldZ,detail,hit,ground,factor,chunks} from './kit.js';

export function checkMac(){
 const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0));
 const at=(x,z)=>ground(worldX(x),worldZ(z))/factor;
 let n=0;
 function sample(x,z,y){
  const X=worldX(x),Z=worldZ(z);
  const expected=y*factor;
  assert.ok(Math.abs(at(x,z)-y)<.002&&!hit(X,Z,.4,expected),'集英樓通行高度 '+[x,z,y]);
  ray.ray.origin.set(X,expected+.33,Z);
  detail(ray.ray.origin,false);
  const [step]=ray.intersectObjects(chunks.map(c=>c.m).filter(m=>m.visible&&m.material.visible),false);
  assert.ok(step&&Math.abs(step.point.y-expected)<.018,'集英樓可見踏面 '+[x,z,y,step?.point.y]);
  n++
 }
 for(const z of [-95.46,-92.95,-89.56,-86.47]){
  for(let i=0;i<5;i++)sample(-54.5-.27*(i+.5),z,.022+.0996*(i+1));
  sample(-57.32,z,.52);
  for(let i=0;i<10;i++)sample(-58.8-.27*(i+.5),z,.52+.108*(i+1));
  sample(-62.85,z,1.6)
 }
 for(const [z,s] of [[-98,-1],[-85.7,1]])for(let i=1;i<=9;i++)sample(-57.79,z+s*.318*i,.52-.0498*i);
 for(const [x,z] of [[-64.95,-89.56],[-64.22,-95.46]])sample(x,z,1.6);
 for(const [x,z] of [[-60,-98],[-60,-85.7],[-54.47,-98.28],[-54.42,-83.96],[-53.53,-131.81],[-46.95,-131.81]]){
  assert.ok(hit(worldX(x),worldZ(z),.4),'集英樓階梯護欄、花臺及門柱 '+[x,z])
 }
 // 兩側入口從麥側門出發，抽查全段沒有反向高差或突然跳階。
 for(const [end,z,steps] of [[-62.85,-92.95,15],[-39.96,-88.91,12]]){
  let last=at(-50.2,z),count=0;
  for(let i=1;i<=450;i++){
   const x=-50.2+(end+50.2)*i/450,y=at(x,z);
   assert.ok(!hit(worldX(x),worldZ(z),.4)&&y>=last&&y-last<.17,'麥側階高或通行 '+[x,z,y]);
   if(y>last+.002)count++;
   last=y
  }
  assert.equal(count,steps,'可走踏階數 '+z)
 }
 console.log('集英樓兩段踏面、車道及店前平台',n,'點，護欄、花臺與門柱 6 點，集英樓及資訊大樓階梯動線 900 點通過')
}
