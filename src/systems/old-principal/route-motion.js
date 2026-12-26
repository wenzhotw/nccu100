/** 老校長騎馬沿既定路線行走，不重新規劃全校導航。 */
export const HORSE_RADIUS = Object.freeze({track:.6,bade:1.15});
export const BLOCKED_SECONDS=1.2;
export function nextHorseWaypoint(route,wp,dir){
  const n=route.points.length;
  if(route.loop)return {wp:(wp+dir+n)%n,dir};
  if(wp+dir<0||wp+dir>=n)dir=-dir;
  return {wp:wp+dir,dir};
}
/** 不跨越障礙、不瞬移。被擋住時只回頭往上一個已通過的路點。 */
export function horseStep({route,wp,dir,blocked,p,dt,speed},clear,resolveCandidate){
  const target=route.points[wp];
  const dx=target[0]-p.x,dz=target[1]-p.z,d=Math.hypot(dx,dz);
  const still={x:p.x,z:p.z,wp,dir,blocked,moving:0,heading:null,rest:false};
  if(speed<=0||dt<=0)return still;
  if(d<1.2)return {...still,...nextHorseWaypoint(route,wp,dir),blocked:0};
  const distance=Math.min(d,speed*Math.min(dt,.05));
  const candidate={x:p.x+dx/d*distance,y:p.y,z:p.z+dz/d*distance};
  const radius=HORSE_RADIUS[route.id]??.6;
  // 八德道的馬沿道路中央走，不讓碰撞推離道路後繼續朝牆壁跑。
  // 田徑場保留原先的碰撞滑行；只接受驗證安全、沒有異常跨越的結果。
  if(route.id!=='bade'&&resolveCandidate)resolveCandidate(candidate,radius,p);
  const actual=Math.hypot(candidate.x-p.x,candidate.z-p.z);
  const progress=d-Math.hypot(target[0]-candidate.x,target[1]-candidate.z);
  if(actual<=distance+.01&&progress>=distance*.15&&clear(candidate,radius)){
    return {...still,x:candidate.x,z:candidate.z,blocked:0,moving:actual/Math.min(dt,.05),heading:Math.atan2(candidate.x-p.x,candidate.z-p.z)};
  }
  const waited=blocked+Math.min(dt,.05);
  if(waited<BLOCKED_SECONDS)return {...still,blocked:waited};
  const reverse=-dir,n=route.points.length;
  let back=wp+reverse;
  if(route.loop)back=(back+n)%n;
  else if(back<0||back>=n)return {...still,blocked:0,rest:true};
  return {...still,wp:back,dir:reverse,blocked:0,rest:true};
}
