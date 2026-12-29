import { Batch } from '../../../batch.js';

const CELL = 1.25, BODY = .4, EPS = 1e-6;
const cell = n => Math.floor(n / CELL);
const key = (u, v) => u * 65536 + v;
const blocks = (low, high) => high >= .09 && low <= 1.58;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

// 將牆與家具的垂直投影轉到局部座標，保留桌角的圓形淨距。
function contact(c, x, z, radius, push) {
  const dx=x-c.x, dz=z-c.z;
  let u=dx, v=dz, r=radius+c.radius;
  if (c.radius === 0) {
    const a=dx*c.tx + dz*c.tz, b=dz*c.tx - dx*c.tz;
    if (Math.abs(a) >= c.hx+r || Math.abs(b) >= c.hz+r) return false;
    const du=a-clamp(a,-c.hx,c.hx), dv=b-clamp(b,-c.hz,c.hz);
    u=du*c.tx - dv*c.tz;
    v=du*c.tz + dv*c.tx;
  }
  return overlaps(u,v,r,push);
}

function overlaps(dx,dz,r,push) {
  const d2=dx*dx+dz*dz;
  if (d2 >= (r-EPS)*(r-EPS)) return false;
  if (push) {
    const scale=r/Math.max(EPS,Math.sqrt(d2))-1;
    push[0]=dx*scale;
    push[1]=dz*scale;
  }
  return true;
}

// 同一套邊界檢查處理凹形地坪、挖空與沙發的切角。投影到最近的邊或角。
function hitsPolygon(poly, x, z, r, outer, push) {
  let inside=false, dist=Infinity, ux=0, uz=0;
  for(let i=0,j=poly.length-1; i<poly.length; j=i++){
    const p=poly[j], q=poly[i];
    const dx=q[0]-p[0], dz=q[1]-p[1], u=x-p[0], v=z-p[1];
    if ((p[1]>z)!==(q[1]>z) && u < dx*v/dz) inside=!inside;
    const t=clamp((dx*u+dz*v)/(dx*dx+dz*dz || 1),0,1);
    const a=u-t*dx, b=v-t*dz, d=a*a+b*b;
    if(d<dist){dist=d; ux=a; uz=b;}
  }
  return inside!==outer || overlaps(ux,uz,r,push);
}

export class WalkBatch extends Batch {
  cells = new Map();
  // 第三人稱鏡頭另外看高度。矮桌、椅腳及地板不應把鏡頭推到主角背上。
  cameraBoxes = [];
  solid(x,z,tx,tz,w,d,lo,hi){
    this.cameraBoxes.push({x,z,tx,tz,u:w*.5,v:d*.5,lo,hi})
  }

  setFloor(outer,holes=[]) {
    this.outer=outer;
    this.holes=holes;
  }

  // 常用角色半徑直接算進分格，查單格即可。較大的半徑再向外多查相鄰格。
  index(c,x0,z0,x1,z1) {
    for(let i=cell(x0-BODY);i<=cell(x1+BODY);i++){
      for(let j=cell(z0-BODY);j<=cell(z1+BODY);j++){
        const k=key(i,j);
        if(!this.cells.has(k))this.cells.set(k,[]);
        this.cells.get(k).push(c);
      }
    }
  }

  addObstacle(x,z,width,depth,tx=1,tz=0) {
    const hx=width/2,hz=depth/2;
    const w=Math.abs(tx)*hx+Math.abs(tz)*hz;
    const d=Math.abs(tz)*hx+Math.abs(tx)*hz;
    this.index({x,z,hx,hz,tx,tz,radius:0},x-w,z-d,x+w,z+d);
  }

  box(o,t,w,h,d,...rest) {
    super.box(o,t,w,h,d,...rest);
    if(o[1]+h/2>1.15&&o[1]-h/2<2.85&&Math.max(w,d)>.29)
      this.solid(o[0],o[2],t[0],t[1],w,d,o[1]-h/2,o[1]+h/2);
    if(blocks(o[1]-h/2,o[1]+h/2))this.addObstacle(o[0],o[2],w,d,t[0],t[1]);
  }
  beam(p,q,w,h,...rest) {
    super.beam(p,q,w,h,...rest);
    // 斜扶手只取角色高度範圍內的那一截。
    if(!blocks(Math.min(p[1],q[1])-h/2,Math.max(p[1],q[1])+h/2))return;
    const dx=q[0]-p[0],dz=q[2]-p[2],dy=q[1]-p[1],L=Math.hypot(dx,dz);
    if(!L)return;
    const a=dy?clamp((.09-h/2-p[1])/dy,0,1):0;
    const b=dy?clamp((1.58+h/2-p[1])/dy,0,1):1;
    const mid=(a+b)/2;
    this.addObstacle(p[0]+dx*mid,p[2]+dz*mid,L*Math.abs(a-b),w,dx/L,dz/L);
  }
  cyl(x,z,y0,y1,r0,r1,...rest) {
    super.cyl(x,z,y0,y1,r0,r1,...rest);
    const radius=Math.max(r0,r1);
    if(y1>1.24&&radius>.15)this.solid(x,z,1,0,radius*2,radius*2,y0,y1);
    if(blocks(y0,y1)&&radius>0)this.index({x,z,radius},x-radius,z-radius,x+radius,z+radius);
  }
  prism(poly,y0,y1,...rest) {
    super.prism(poly,y0,y1,...rest);
    if(!blocks(y0,y1))return;
    const xs=poly.map(p=>p[0]), zs=poly.map(p=>p[1]);
    this.index({poly},Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs));
  }

  clear(x,z,r=BODY,push=null) {
    if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(r)||r<=EPS)return false;
    if(this.outer){
      if(hitsPolygon(this.outer,x,z,r,true,push))return false;
      for(const hole of this.holes)if(hitsPolygon(hole,x,z,r,false,push))return false;
    }
    const offset=Math.max(0,r-BODY);
    for(let i=cell(x-offset);i<=cell(x+offset);i++){
      for(let j=cell(z-offset);j<=cell(z+offset);j++){
        const list=this.cells.get(key(i,j));
        if(!list)continue;
        for(const c of list){
          if(c.poly?hitsPolygon(c.poly,x,z,r,false,push):contact(c,x,z,r,push))return false;
        }
      }
    }
    return true;
  }

  move(x,z,dx,dz,r=BODY) {
    if(!Number.isFinite(dx)||!Number.isFinite(dz)||!this.clear(x,z,r))return [x,z];
    const steps=Math.ceil(Math.hypot(dx,dz)/Math.min(.08,r*.4));
    if(!steps)return [x,z];
    const a=dx/steps,b=dz/steps,push=[0,0];
    for(let step=0;step<steps;step++) {
      let u=x+a,v=z+b;
      // 小步不跨過薄牆。將每步推回接觸面，保留沿牆方向的分量。
      for(let i=0;i<8;i++) {
        push[0]=push[1]=0;
        if(this.clear(u,v,r,push))break;
        u+=push[0];v+=push[1];
      }
      if(!this.clear(u,v,r) || (u-x)**2+(v-z)**2 < 1e-14)break;
      x=u;z=v;
    }
    return [x,z];
  }
}
