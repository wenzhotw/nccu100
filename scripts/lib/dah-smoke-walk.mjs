/** Native browser walking guard shared with the atrium smoke test. */
// Keep this callback self-contained: Playwright runs it in the browser realm.
export function observeNativeWalk({x,z,arrivalRadius=.12,touchPointerId}){
 const release=()=>{if(touchPointerId===undefined)dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW',key:'w',bubbles:true}));else document.getElementById('stick').dispatchEvent(new PointerEvent('pointerup',{pointerId:touchPointerId,pointerType:'touch',bubbles:true}));};
 const game=window.__game,dx=x-game.pos.x,dz=z-game.pos.z,d=Math.hypot(dx,dz);
 const t=game.state.time,previous=window.__dahSmokeWalk,same=previous&&previous.x===x&&previous.z===z;
 // 手機低幀率一格最多補走 150 ms（約 0.6 公尺），會直接跨過目標；改看上一格到這一格的線段。
 let nearest=d;
 if(same){
  const sx=game.pos.x-previous.px,sz=game.pos.z-previous.pz,l=sx*sx+sz*sz;
  const u=l?Math.max(0,Math.min(1,((x-previous.px)*sx+(z-previous.pz)*sz)/l)):0;
  nearest=Math.hypot(x-previous.px-sx*u,z-previous.pz-sz*u);
  previous.px=game.pos.x;previous.pz=game.pos.z;
 }
 game.state.yaw=Math.atan2(-dx,-dz);
 if(nearest<arrivalRadius){
  release();
  return 'arrived';
 }
 if(!same){window.__dahSmokeWalk={x,z,best:d,at:t,px:game.pos.x,pz:game.pos.z};return false;}
 if(d<previous.best-.05){previous.best=d;previous.at=t;return false;}
 if(t-previous.at>3){
  release();
  return 'stalled';
 }
 return false;
}
