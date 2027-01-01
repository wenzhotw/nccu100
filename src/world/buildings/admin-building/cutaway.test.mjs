// 不開瀏覽器，檢查鏡頭切面的判斷。畫面另以實際走動確認。
import test from 'node:test';
import assert from 'node:assert/strict';
import {blocker,clearOf,nearest} from './cutaway.js';
// 角色在原點，鏡頭在 +z 方向 3.3 公尺外、眼睛高 1.6 公尺。
const ray=(x=0,z=0,yaw=0)=>({x,y:.95,z,dx:Math.sin(yaw),dy:.65/3.3,dz:Math.cos(yaw),len:3.3});
const box=(x,z,w,d,hi=3.84,lo=0)=>({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,lo,hi});

test('空曠處不切，鏡頭後方和角色前方的東西也不切',()=>{
  assert.equal(blocker(ray(),[]),null);
  assert.equal(blocker(ray(),[box(0,5,.8,.8),box(0,-2,6,.2),box(1.4,1.5,.8,.8)]),null);
});
test('柱子只切自己，牆從最近的表面整片切開',()=>{
  const pillar=blocker(ray(),[box(0,1.6,.8,.8)]);
  assert.ok(pillar.column&&Math.abs(pillar.column.x1-.4)<1e-9&&pillar.t>1&&pillar.t<1.2);
  const wall=blocker(ray(),[box(0,1.5,8,.2)]);
  assert.equal(wall.column,null);assert.ok(wall.t>1.1&&wall.t<1.4);
  assert.equal(blocker(ray(),[box(-.9,1.4,.6,.6),box(.1,2.4,.6,.6),box(1,2.9,.8,.6)]).column===null,false);
});
test('貼著柱角走過，視線朝外時不會誤判成擋住',()=>{
  // 舊鏡頭在這裡把距離歸零，畫面會在一幀內跳進角色頭裡。
  const pillar=box(-.4-.283,-.4-.283,.8,.8);
  for(let a=0;a<=90;a+=5)assert.equal(blocker(ray(0,0,a*Math.PI/180),[pillar]),null,a+' 度');
});
test('矮櫃擋不到視線就不切，吊牌只在視線高度才算',()=>{
  assert.equal(blocker(ray(),[box(0,2,3,.5,.8)]),null);
  assert.equal(blocker(ray(),[box(0,2,1.5,.1,2.9,2.4)]),null);
  assert.ok(blocker({...ray(),dy:1.9/3.3},[box(0,2.6,1.5,.1,2.9,2.3)]));
});
test('切面避開只露出一半的飲水機，但不會切到角色',()=>{
  const fountain=box(1,1.1,.6,.6);
  const gap=clearOf([fountain],0,0,0,1,1.2);
  assert.ok(gap<.8&&gap>=nearest);
  assert.equal(clearOf([box(1,.3,.6,.6)],0,0,0,1,.5),nearest);
  assert.equal(clearOf([box(0,1.1,9,.6)],0,0,0,1,1.2),1.2);
});
