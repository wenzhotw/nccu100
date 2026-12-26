import test from 'node:test';
import assert from 'node:assert/strict';
import {heightAt,walkHeightAt,walkSurfaceQuads,triangleHeight,along,validateWalk,clampWalk} from '../src/world/buildings/uphill-teaching/terrain.js';
import {PATHS,ROADS} from '../src/world/buildings/uphill-teaching/layout.js';

test('teaching floor matches rendered triangle interiors and edges',()=>{
  let checked=0;
  for(const {id,quad:[a,b,c,d]} of walkSurfaceQuads())for(const triangle of [[a,b,c],[a,c,d]]) {
    const [p,q,r]=triangle;
    for(const [u,v,w] of [[1/3,1/3,1/3],[.5,.5,0],[0,.5,.5],[.9,.05,.05]]) {
      const x=p[0]*u+q[0]*v+r[0]*w,z=p[2]*u+q[2]*v+r[2]*w,y=p[1]*u+q[1]*v+r[1]*w;
      if(!validateWalk({x,z})) continue;
      assert.ok(walkHeightAt(x,z)>=y-1e-6,id);
      checked++;
    }
  }
  assert.ok(checked>16000);
});
test('known detached roads no longer separate visual road from player floor',()=>{
  for(const [x,z] of [[33.97973260118973,-23.279588357795035],[-47.5008,51.0176],[194.25885006679098,-133.48775058299475]]) {
    let drawn=-Infinity;
    for(const {quad:[a,b,c,d]} of walkSurfaceQuads()) drawn=Math.max(drawn,triangleHeight(a,b,c,x,z),triangleHeight(a,c,d,x,z));
    assert.ok(Number.isFinite(drawn));
    assert.ok(walkHeightAt(x,z)>=drawn-1e-6);
    assert.ok(drawn-heightAt(x,z)<.3,'道路不能再浮到基礎地形上方超過30公分');
  }
});
test('authored road and stair centerlines do not gain new blocking high steps',()=>{
  for(const path of [...ROADS,...PATHS.filter(p=>p.step&&p.id!=='銅像臺階')]) {
    const pts=along(path,.1);
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i];
      if(!validateWalk(a)||!validateWalk(b))continue;
      const ay=walkHeightAt(a.x,a.z),by=walkHeightAt(b.x,b.z);
      assert.ok(Math.abs(by-ay)<.5,path.id);
    }
  }
});
