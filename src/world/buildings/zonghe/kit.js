/** 穿堂用的牆、玻璃門、鋼管扶手。 */
import { boxC,obbC } from '../../../core/collision.js';
import { cameraWall } from '../../building-kit.js';
import { tile, label } from './finish.js';
export const HALF=Math.PI/2, PINK='#e2bdb5', METAL='#8c9da7', INK='#444452', CREAM='#f1eadd';
export const box=(b,x,y,z,w,h,d,c,o=0)=>b.box([x,y,z],[1,0],w,h,d,c,o);
export function barrier(a,b,c,d,h,base=0,solid=true) {
  if (solid) boxC(a,b,c,d);
  cameraWall([[a,c],[b,c],[b,d],[a,d]],h,base).userData.cameraOccluder=true;
}
export function enclosure(b,poly,h){
  b.prism(poly,0,h,PINK,{out:.032});
  cameraWall(poly,h).userData.cameraOccluder=true;
  for(let i=0;i<poly.length;i++){
    const [x,z]=poly[i],[u,v]=poly[(i+1)%poly.length],ang=Math.atan2(z-v,u-x),l=Math.hypot(u-x,v-z);
    obbC((x+u)/2,(z+v)/2,l/2,.05,ang);
    tile((x+u)/2+.012*Math.sin(ang),h/2,(z+v)/2+.012*Math.cos(ang),ang,l,h);
  }
}
export function column(b,x,z,w,d,H=4.14) {
  box(b,x,H/2,z,w,H,d,PINK,.026); barrier(x-w/2,x+w/2,z-d/2,z+d/2,H);
  for(const k of [-1,1]){
    tile(x,H/2,z+(d/2+.012)*k,k===1?0:Math.PI,w,H);
    tile(x+(w/2+.012)*k,H/2,z,HALF*k,d,H);
  }
}
export function rail(b,a,c){
  const [x0,y0,z0]=a,[x1,y1,z1]=c;
  const dist=Math.hypot(x1-x0,z1-z0),n=Math.ceil(dist/1.44);
  for(let i=0;i<=n;i++){
    const t=i/n,y=y0+(y1-y0)*t;
    box(b,x0+(x1-x0)*t,y+.48,z0+(z1-z0)*t,.056,.96,.056,METAL,.005);
  }
  for(const h of [.22,.63,.96])b.beam([x0,y0+h,z0],[x1,y1+h,z1],.064,.064,h===.96?'#d3d9d9':METAL,.006);
  barrier(Math.min(x0,x1)-.04,Math.max(x0,x1)+.04,Math.min(z0,z1)-.04,Math.max(z0,z1)+.04,Math.max(y0,y1)+1);
}
export function door(b,x,y,z,yaw,width,id){
  const dx=Math.cos(yaw),dz=-Math.sin(yaw);
  const part=(u,v,d,w,h,t,c,o=0)=>b.box([x+dx*u-dz*d,y+v,z+dz*u+dx*d],[dx,dz],w,h,t,c,o);
  const warm=id===2;
  part(0,1.27,.055,width+.24,2.54,.13,INK,.012);
  for(let i=0;i<4;i++){
    const u=(i-1.5)*width/4;
    part(u,1.18,.13,width/4-.068,2.23,.03,warm?'#9c8662':'#4d6472');
    part(u,1.81,.154,width/4-.078,.96,.02,warm?'#dfbd80':'#829397');
    part(u,2.392,.143,width/4-.068,.16,.024,'#bdccc8');
    if(i===1||i===2)part((i-1.5)*.255,1.08,.212,.047,.54,.088,'#f3daa4',.004);
    else {part(u,1.56,.183,.32,.413,.025,CREAM);part(u,1.663,.2,.285,.083,.014,'#5f869c');}
  }
  label(id,x-dz*.17,y+2.81,z+dx*.17,yaw,id===2?2.85:1.68,id===2?.47:.37);
}
