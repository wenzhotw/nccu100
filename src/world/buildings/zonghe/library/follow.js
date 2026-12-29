import {MathUtils as M,Plane,Vector3,Euler} from 'three';
import {flights} from './climb.js';
const clamp=M.clamp, lerp=M.lerp, smooth=M.smoothstep;
const holiday=[{x:-.53,z:-.71,tx:1,tz:0,u:.77,v:.77,lo:0,hi:2.92},
  {x:19.02,z:-1.867,tx:1,tz:0,u:.45,v:.38,lo:0,hi:1.65}];

// 從主角胸口往後測試相機路徑，檢查牆、窗、書架、桌上隔板及鄰近讀者。
// 軸向完全平行時保留正負方向，避免除零。玻璃、窗景都算室內邊界。
function clearance(list,x,z,s,c,h,dy,limit){
  for(const box of list){
    const {tx,tz,u,v,lo,hi}=box;
    const dx=x-box.x,dz=z-box.z;
    if(Math.abs(dx)>u+v+limit+.18||Math.abs(dz)>u+v+limit+.18)continue;
    const a=dx*tx+dz*tz,b=dz*tx-dx*tz;
    const du=1/((s*tx+c*tz)||1e-10),dv=1/((c*tx-s*tz)||1e-10);
    const ua=(-u-.13-a)*du,ub=(u+.13-a)*du,va=(-v-.13-b)*dv,vb=(v+.13-b)*dv;
    const start=Math.max(0,Math.min(ua,ub),Math.min(va,vb));
    const end=Math.min(limit,Math.max(ua,ub),Math.max(va,vb));
    if(start>=end||h+dy*start>hi+.08||h+dy*end<lo-.08)continue;
    limit=Math.min(limit,Math.max(start,(lo-.08-h)/dy));
  }
  return limit
}
function roomLimit(bodies,p,s,c,slope,limit,decorated){
  const b=p.floor==='B1';
  if(b)limit=clearance(bodies.B1.cameraBoxes,1.18-p.x,-11.31-p.z,-s,-c,p.y+4.41,slope,limit);
  if(!b||p.flight===1){
    limit=clearance(bodies['1F'].cameraBoxes,p.x,p.z,s,c,p.y+.81,slope,limit);
    if(decorated)limit=clearance(holiday,p.x,p.z,s,c,p.y+.81,slope,limit);
  }
  if(p.y>.8)limit=clearance(bodies['2F'].cameraBoxes,p.x,p.z,s,c,p.y-3.19,slope,limit);
  return Math.max(.19,limit)
}

function stairHeight(f,z){return f.y1*clamp((z-f.z0)/(f.z1-f.z0),0,1)}
function stairCamera(p,c){
  for(const f of flights){
    if(Math.abs(p.x-f.x)>1.06||p.z>f.z0+2.9||p.z<f.z1-3.3||Math.abs(p.y-stairHeight(f,p.z))>.2)continue;
    const ahead=stairHeight(f,p.z-2.45*c),behind=stairHeight(f,p.z+2.45*c);
    return clamp((behind-ahead)/2.1,-1,1);
  }
  return 0;
}

export function createFollow(bodies,eye){
  const rotation=new Euler();
  const plane=new Plane(new Vector3(0,0,-1),1000);
  const orbit={yaw:0,pitch:.46,distance:3.25,boom:null};
  function reset(yaw){
    orbit.yaw=yaw;orbit.pitch=.46;orbit.distance=3.25;orbit.boom=null;
  }
  function apply(p,decorated,dt){
    const {yaw,pitch,distance}=orbit,c=Math.cos(yaw),s=Math.sin(yaw);
    const portrait=eye.aspect<.9,stairs=stairCamera(p,c);
    const elev=clamp(pitch+stairs*(stairs>0?.25:.16),.065,1.2);
    const preferred=distance*Math.cos(elev);
    const dy=Math.min(2.04,distance*Math.sin(elev));
    const space=roomLimit(bodies,p,s,c,dy/preferred,preferred,decorated);
    // 上下梯時保持在梯井中。兩端靠近天花及下方樓板時會自然靠近角色。
    let limit=Math.min(preferred,space);
    if(p.flight!==null){
      const f=flights[p.flight],along=(p.z-f.z0)/(f.z1-f.z0);
      if(along>.035&&along<.985){
        if(Math.abs(s)>.02)limit=Math.min(limit,Math.max(.23,(.77-Math.sign(s)*(p.x-f.x))/Math.abs(s)));
        if(stairs>0)limit=Math.min(limit,2.39);
        if(c>.05&&((p.y+dy+.81>3.04&&f.y1>0)||(p.y+dy+.81<.15&&f.y1<0)))
          limit=Math.min(limit,Math.max(.25,(f.z0-p.z-.14)/c));
        if(c<-.05&&p.y+dy+.81>-.57&&f.y1<0)
          limit=Math.min(limit,Math.max(.25,(p.z-f.z1-.14)/-c));
      }
    }
    // 走道狹窄時，只裁掉緊貼鏡頭的前景，避免只剩頭頂。保留角色背包空間。
    const cut=limit;
    limit=Math.max(limit,Math.min(preferred,2.24));
    plane.normal.set(-s,0,-c);
    plane.constant=p.x*s+p.z*c+Math.max(.421,cut+(cut<preferred-.002?-.26:.065));
    if(orbit.boom===null||limit<orbit.boom||limit-orbit.boom<.004)orbit.boom=limit;
    else orbit.boom=lerp(orbit.boom,limit,1-Math.exp(-dt*8.5));
    const back=orbit.boom;
    const close=1-smooth(back,1.37,2.97);
    let rise=lerp(dy,Math.max(dy,1.41),close);
    // 下梯背後是較高的踏階，鏡頭略抬升，始終能看到下一階。
    rise+=Math.max(0,stairs)*.066;
    const height=.81+rise,focus=lerp(.8,.86,close);
    eye.position.set(p.x+s*back,p.y+height,p.z+c*back);
    const fov=(portrait?73:57)+close*(portrait?13:10);
    const lift=(portrait?.123:.106)*(1-close*.75);
    eye.quaternion.setFromEuler(rotation.set(-Math.atan2(height-focus,back)+lift,yaw,0,'YXZ'));
    eye.fov=fov;eye.updateProjectionMatrix();
    return Math.hypot(back,rise);
  }
  return {orbit,plane,reset,apply};
}
