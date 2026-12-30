// 由烘焙完成的模型取樣。實牆與窗面要能從街道分辨，並防止回退到整面貼窗。
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {chunks,detail,factor,ground,hit,worldX,worldZ} from './kit.js';
import {windowBands} from './window-layout.js';

export function checkWindows(){
 const ray=new Raycaster();
 const model=chunks.map(q=>q.m);
 function sample(x,y,z,axis,far){
  ray.ray.origin.set(worldX(x),y*factor,worldZ(z));
  ray.ray.direction.copy(axis);
  ray.far=far*factor;
  detail(ray.ray.origin,false);
  const [face]=ray.intersectObjects(model.filter(m=>m.visible&&m.material.visible),false);
  assert.ok(face,'取樣處須有牆或鋪面 '+[x,y,z]);
  return face
 }
 const south=new Vector3(0,0,-1),west=new Vector3(-1,0,0),down=new Vector3(0,-1,0);
 const pane=(...args)=>!!sample(...args,1.5).object.material.map;
 for(const x of [114.3,136.75]){
  for(const dx of [-1.21,0,1.21])assert.ok(pane(x+dx,6,-107.8,south),'學思樓翼端三聯窗');
  for(const dx of [-2.35,2.35])assert.ok(!pane(x+dx,6,-107.8,south),'學思樓翼端實牆');
 }
 for(let i=1;i<=3;i++){
  const y=1.94+3.84*i;
  for(const dx of [-1.08,1.08])assert.ok(pane(-1.42+dx,y,-74.6,south),'資訊大樓題字塔成對窗');
  assert.ok(!pane(-1.42,y,-74.6,south),'窗組間白牆')
 }
 for(let i=0;i<5;i++){
  const y=5.48+3.49*i;
  assert.ok(!pane(-29.5,y,-62,west),'電算中心朝中庭的前段保留白牆');
  assert.ok(pane(-29.5,y,-67.8,west),'後段保留群窗')
 }
 // 二樓橋上的花槽與座椅不可跨入中央走道，灰磚不可掉回一樓。
 for(const x of [125,125.6,126.2])for(let i=0;i<=76;i++){
  const foot=sample(x,5.57,-96.2-i*.25,down,1.45);
  // 最後一公尺是入口前的兩級踏步。
  const expected=i<=72?4.32:i<=74?4.46:4.6;
  assert.ok(Math.abs(foot.point.y/factor-expected)<.03,'二樓連橋與門階 '+[x,i,foot.point.y/factor])
 }
 for(const z of [-102.3,-103.1,-103.9])for(let i=0;i<=300;i++){
  const x=worldX(110+i*.1),v=worldZ(z);
  assert.ok(!hit(x,v,.4)&&ground(x,v)<.1,'八德道橋下須維持平地通行')
 }
 // 屋突、門框、狹窄轉角和新增的未知邊，都不得自動補上一整棟樓的窗。
 const layout=(n,id,j,w=12,test=()=>0)=>windowBands(n,id,j,w,0,13,4,{X:x=>x,Z:()=>0},test);
 for(const addr of [[3,0,4],[5,1,0],[9,5,1],[10,0,6],[15,0,12],[23,1,0],[24,0,9],[25,2,0],
    [27,10,4],[27,11,1],[39,4,1],[40,1,1],[41,2,0],[42,1,0],[44,0,27],[46,2,4],[47,4,0],[22,0,99]]){
  assert.deepEqual(layout(...addr),[],'實牆誤加窗 '+addr)
 }
 const bands=layout(22,0,2,12,(_,x)=>x<0?6.5:0);
 assert.deepEqual(bands.map(b=>[b.cols,b.rows]),[[2,2],[2,4]]);
 console.log('學思樓、資訊大樓及電算中心窗牆抽查 29 點，二樓鋪面 231 點、八德道橋下 903 點、18 段禁貼窗與局部遮擋檢查通過')
}
