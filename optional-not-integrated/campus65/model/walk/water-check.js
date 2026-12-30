// 測實際烘焙後的溪床與橋板。ground() 專供行走，水域的高度不能由它推算。
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {chunks,detail,worldX,worldZ,factor,ground,hit} from './kit.js';
import {within} from './guide.js';
import {waterways} from './landscape.js';

export function checkWater(){
 const ray=new Raycaster(),meshes=chunks.map(q=>q.m);
 let stations=0,crests=0,crossings=0,clearances=0;
 function cast(){
  detail(ray.ray.origin,false);
  return ray.intersectObjects(meshes.filter(m=>m.visible&&m.material.visible),false)[0]
 }
 function height(x,z,start,up=false){
  ray.ray.origin.set(worldX(x),start*factor,worldZ(z));
  ray.ray.direction.set(0,up?1:-1,0);
  ray.far=12*factor;
  const contact=cast();
  assert.ok(contact,'橋面或水道有缺口 '+[x,z,start]);
  return contact.point.y/factor
 }
 function wet(x,z,expected){
  // 從零稍上方開始，草皮、舊水面或下沉量不夠都應失敗。
  const y=height(x,z,.04);
  assert.ok(y<=-2.81&&y>=-5.15,'溪面高程錯誤 '+[x,z,y]);
  if(expected!==undefined)assert.ok(Math.abs(y-expected)<.01,'河槽深度不符 '+[x,z,y,expected]);
  return y
 }
 // 另以固定白模座標檢查，避免水道和導覽圖的軸線一起漂移。
 for(const [x,z] of [[-219,-35],[-214,60],[-225,184],[-177,289],[-114,273]])wet(x,z,-5.14);
 for(const [x,z] of [[32,135],[94,74],[145,58],[206,70],[250,56],[319,14]])wet(x,z,-2.82);
 for(const axis of waterways)for(let i=1;i<axis.length;i++){
  const [a,b]=axis[i-1],[u,v]=axis[i],dx=u-a,dz=v-b,d=Math.hypot(dx,dz);
  assert.ok(d>0,'水道中線有零長度段 '+i);
  const at=s=>[(a+u)/2-s*dz/d,(b+v)/2+s*dx/d];
  // 景美溪河面較寬，匯流處逐段過渡到指南溪的斷面。
  const west=Math.max(a,u)<-90,east=Math.min(a,u)>-45;
  const half=west?13.58:7.42,level=west?-5.14:east?-2.82:undefined;
  wet(...at(0),level);
  for(const sign of [-1,1]){
   const water=wet(...at((half-3)*sign),level);
   if(level===undefined)continue;
   const [x,z]=at((half-1.5)*sign),rise=height(x,z,.04)-water;
   assert.ok(rise>.12&&rise<.63,'低灘與溪面高差異常 '+[x,z,rise])
  }
  stations++;
  if(a<0||u>346||Math.abs(a-146)<12)continue;
  const [x,z]=at(-8.8),y=height(x,z,3);
  const X=worldX(x),Z=worldZ(z),floor=ground(X,Z,.1)/factor;
  assert.ok(within(X,Z)&&!hit(X,Z,.4,floor*factor),'指南溪堤頂無法通行 '+[x,z]);
  assert.ok(y>1.3&&Math.abs(y-floor)<.02,'指南溪堤頂與行走高度不符 '+[x,z,y,floor]);
  crests++
 }
 assert.ok(stations>0&&crests>0,'缺少水道斷面');
 function clear(name,start,end){
  ray.ray.origin.copy(start);
  ray.ray.direction.subVectors(end,start).normalize();
  ray.far=start.distanceTo(end);
  assert.ok(!cast(),name+'下方水路受阻 '+start.toArray());
  clearances++
 }
 // 道南橋在校外，從兩排橋墩之間探測橋面、板底與水位，不套用校內行走邊界。
 for(const x of [-241,-237,-233]){
  const center=-96.51-39.44/57.37*(x+273.87);
  for(const z of [center-4,center,center+4]){
   const water=wet(x,z,-5.14),soffit=height(x,z,water+.17,true),deck=height(x,z,3);
   assert.ok(Math.abs(deck-1.36)<.03&&Math.abs(soffit-.45)<.03,'道南橋高度異常 '+[x,z,soffit,deck]);
   crossings++
  }
  for(const h of [-3.3,.06]){
   const start=new Vector3(worldX(x),h*factor,worldZ(center-10));
   const end=new Vector3(worldX(x),h*factor,worldZ(center+10));
   clear('道南橋',start,end);clear('道南橋',end,start)
  }
 }
 // 濟賢橋另有可穿行的下層車道，由 checkBridges 驗證。此處只測兩橋下
 // 從一側穿至另一側的水路淨空，同時檢查其正上方可行走的橋板。
 for(const [name,cx,cz,span,slope,step] of [['濟賢橋',146.15,58.95,5,.03,.307],['渡賢橋',-23.54,190.04,6,-.415,.423]]){
  for(const lane of [-.43,.43]){
   const point=(s,h)=>new Vector3(worldX(cx+s),factor*h,worldZ(cz+lane+s*slope));
   for(const h of [-2.1,.3])for(const s of [-span,span]){
    clear(name,point(s,h),point(-s,h))
   }
   for(let i=-7;i<=7;i++){
    const dx=i*step,x=cx+dx,z=cz+lane+dx*slope;
    const X=worldX(x),Z=worldZ(z),water=wet(x,z,-2.82);
    const floor=ground(X,Z,4*factor);
    const deck=height(x,z,floor/factor+.42),soffit=height(x,z,water+.17,true);
    assert.ok(within(X,Z)&&!hit(X,Z,.4,floor),name+'上方遇阻 '+[x,z]);
    assert.ok(Math.abs(floor/factor-deck)<.03,name+'路面與行走高度不符 '+[x,z]);
    assert.ok(Math.abs(deck-soffit-.62)<.04&&soffit-water>3.8,name+'下方淨高異常 '+[x,z,water,soffit,deck]);
    crossings++
   }
  }
 }
 console.log('景美溪及指南溪斷面',stations,'處，堤頂',crests,'點，橋上與橋下對照',crossings,'點，水路淨空',clearances,'段通過')
}
