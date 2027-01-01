// 不開瀏覽器的樓層數值檢查。正常遊戲裡的走路、鏡頭與電梯操作另行實測。
import test from 'node:test';
import assert from 'node:assert/strict';
import {bounds,stairs,gardenSteps,sideX,level,liftArrival,lifts,entry,driveEntry,run,H,circulation} from './plan.js';
const eps=(a,b)=>assert.ok(Math.abs(a-b)<.00001,`${a} 應等於 ${b}`);
function walker(n){
  const log=[],nav=circulation(k=>log.push(k));
  nav.reset(n);
  let p;
  const go=(x,z,delta=.043)=>{
    if(!p){p={x,y:level(n),z};return;}
    const start={...p},d=Math.hypot(x-p.x,z-p.z),steps=Math.ceil(d/delta);
    for(let i=1;i<=steps;i++){
      const t=i/steps,v={x:start.x+t*(x-start.x),y:p.y,z:start.z+t*(z-start.z)};
      nav.move(v,p);
      assert.ok(Math.abs(v.y-p.y)<=delta*.58+.00001,`腳底高度突變 ${v.y-p.y}`);
      eps(nav.heightAt(v.x,v.z),v.y);
      p=v;
    }
  };
  const land=target=>{assert.equal(nav.floor,target);assert.equal(nav.flight,null);eps(p.y,level(target));};
  return {go,land,nav,log};
}
test('正門在二樓。一樓騎樓與三部電梯的到站方向正確',()=>{
  eps(entry.y,level(2));eps(driveEntry.y,level(1));assert.equal(lifts.length,3);
  for(let n=1;n<=8;n++)for(let i=0;i<lifts.length;i++){
    const d=liftArrival(i,n),l=lifts[i];eps(d.y,level(n));
    assert.ok(d.x>bounds.x0&&d.x<bounds.x1&&d.z>bounds.z0&&d.z<bounds.z1);
    assert.ok(l.side*(d.z-l.z)>2.152+.229);
    assert.ok(l.side*-Math.cos(d.yaw)>0);
  }
});
for(const s of stairs)for(let k=s.first;k<s.last;k++){
 test(s.name+' '+k+'、'+(k+1)+' 上下行、轉身與中途折返',()=>{
   for(const up of [true,false])for(const dx of [-.32,0,.32]){
     for(const step of [.041,.082,.157,.277]){
       const f=k+Number(!up),g=k+Number(up),a=sideX(s,up)+dx,b=sideX(s,!up)+dx;
       const {go,land,nav,log}=walker(f),move=(x,d)=>go(x,s.z+d*s.dir,step);
       move(a,-.89);move(a,run*.63);assert.equal(nav.flight,s);
       move(a,-.411);land(f);
       move(a,run+.69);move(b,run+.69);
       eps(nav.heightAt(b,s.z+s.dir*(run+.69)),level(k)+H/2);
       move(b,run*.34);move(b,run+.69);move(a,run+.69);move(a,-.937);land(f);
       move(a,run+.71);move(b,run+.71);move(b,-1.038);land(g);
       assert.deepEqual(log,[f,g,f,g]);
     }
   }
 });
}
for(const s of gardenSteps)test(s.id+' 兩方向走完全程與回頭，穿過半層時才切換',()=>{
  for(const up of [true,false])for(const dx of [-.33,0,.33]){
    const {go,land,nav,log}=walker(up?2:3),step=t=>go(s.x+dx,s.z+s.dir*s.length*(up?t:1-t),.104);
    step(-.15);step(.45);assert.equal(nav.flight,s);
    step(.72);step(-.07);land(up?2:3);
    step(1.19);land(up?3:2);assert.deepEqual(log,up?[2,3,2,3]:[3,2,3,2]);
  }
});
test('只沿梯口橫向經過或走在外側，不會突然換樓',()=>{
 for(let n=1;n<=8;n++)for(const s of stairs){
   const {go,land}=walker(n),z=s.z-s.dir*1.126;
   go(s.x-2.5,z);go(s.x+2.49,z);go(s.x+2.49,s.z+1.3*s.dir);land(n);
 }
});
test('右後梯從窗邊側上，繞平台往返，再由側面下回二樓',()=>{
  const s=stairs.find(v=>v.id==='east');
  for(const d of [.55,.69,.75])for(const delta of [.043,.11,.176,.277]){
    const {go,land,nav}=walker(2),pt=(x,t)=>go(x,s.z+t,delta);
    pt(6.12,d);pt(7.19,d);assert.equal(nav.flight?.id,'east');
    assert.ok(nav.heightAt(7.19,s.z+d)>level(2)+.16);
    pt(6.12,d);land(2);
    pt(8.625,d);pt(8.625,4.47);pt(10.675,4.47);pt(10.675,-1.25);land(3);
    pt(10.675,4.47);pt(8.625,4.47);pt(8.625,d);pt(6.12,d);land(2);
    pt(6.12,-1.2);pt(7.53,-1.2);pt(7.53,.804);assert.equal(nav.flight?.id,'east');
    pt(6.12,.536);land(2);
  }
});
test('左後梯從窗邊側上，繞平台往返，再由側面下回二樓',()=>{
  const s=stairs.find(v=>v.id==='west');
  for(const d of [.40,.47,.50])for(const delta of [.043,.11,.176,.277]){
    const {go,land,nav}=walker(2),pt=(x,t)=>go(x,s.z+t,delta);
    pt(-6.12,d);pt(-7.52,d);assert.equal(nav.flight?.id,'west');
    assert.ok(nav.heightAt(-7.52,s.z+d)>level(2)+.16);
    pt(-6.12,d);land(2);
    pt(-8.625,d);pt(-8.625,4.47);pt(-10.675,4.47);pt(-10.675,-1.25);land(3);
    pt(-10.675,4.47);pt(-8.625,4.47);pt(-8.625,d);pt(-6.12,d);land(2);
    pt(-6.12,-1.2);pt(-7.54,-1.2);pt(-7.54,.433);assert.equal(nav.flight?.id,'west');
    pt(-6.12,.427);land(2);
  }
});
