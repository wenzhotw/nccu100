/**
 * 判斷鏡頭和角色之間被什麼擋住，以及要從哪裡切開。只做幾何計算，不碰場景，可以離線測試。
 * 座標以所在樓層的地面為 y=0，方塊格式和 fabric.js 的 sight 相同。
 */
// 視線半徑，以及切面離角色的最短距離。角色和背包都在切面前方。
export const pad=.16,nearest=.43;
// 比這個窄的柱子和立牌單獨切掉，不影響旁邊的牆。
export const narrow=1.7;

/** 從 (x,y,z) 沿 (dx,dy,dz) 走到 len 為止，第一次碰到方塊的水平距離。沒碰到是 Infinity。 */
export function firstHit(x,y,z,dx,dy,dz,len,x0,x1,z0,z1,lo,hi){
  let a=0,b=len;
  for(const [p,d,l,h] of [[x,dx,x0-pad,x1+pad],[z,dz,z0-pad,z1+pad],[y,dy,lo-pad,hi+pad]]){
    if(Math.abs(d)<1e-6){if(p<l||p>h)return Infinity;continue;}
    const s=(l-p)/d,e=(h-p)/d;
    a=Math.max(a,Math.min(s,e));b=Math.min(b,Math.max(s,e));
    if(a>b)return Infinity;
  }
  return a;
}

/**
 * 收集擋住視線的方塊。全部加起來仍然很窄，就回傳 column 只切那一件；
 * 有牆或多件分散的東西，從最近的表面 t 整片切開。
 */
export function blocker(ray,boxes){
  const {x,y,z,dx,dy,dz,len}=ray;
  const column={x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity};
  let t=Infinity;
  for(const q of boxes){
    const d=firstHit(x,y,z,dx,dy,dz,len,q.x0,q.x1,q.z0,q.z1,q.lo,q.hi);
    if(d>=len)continue;
    t=Math.min(t,d);
    column.x0=Math.min(column.x0,q.x0);column.x1=Math.max(column.x1,q.x1);
    column.z0=Math.min(column.z0,q.z0);column.z1=Math.max(column.z1,q.z1);
  }
  const wide=Math.max(column.x1-column.x0,column.z1-column.z0)>narrow;
  return t===Infinity?null:{t,column:wide?null:column};
}

/** 靠牆的飲水機、盆栽和椅子若跨在切面上，把切面移到它前面，避免只剩半件。 */
export function clearOf(boxes,x,z,dx,dz,gap){
  for(let pass=0;pass<2;pass++)for(const q of boxes){
    const w=(q.x1-q.x0)/2,d=(q.z1-q.z0)/2;
    if(w>narrow/2||d>narrow/2)continue;
    const u=(q.x0+q.x1)/2-x,v=(q.z0+q.z1)/2-z;
    const mid=u*dx+v*dz,reach=w*Math.abs(dx)+d*Math.abs(dz);
    if(Math.abs(u*dz-v*dx)<3&&mid-reach<gap&&mid+reach>gap)gap=Math.max(nearest,Math.min(gap,mid-reach-.08));
  }
  return gap;
}
