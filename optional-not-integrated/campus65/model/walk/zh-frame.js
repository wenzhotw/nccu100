// 雙塔的座標不轉向。穿堂沿塔樓軸線，廣場沿弧面中點與羅馬廣場之間的步道。
// 影片 08:21 / 08:41 院名牆、玻璃帷幕和天台扇架重合，右側是北棟端牆。
import {k} from './kit.js';
export const sx=1.14099,sz=34.31/28.5,sy=1.055;
export const X=x=>-101.54-(x-109)*sx,Z=z=>-3.60-(z+68)*sz;
export const inverse=(x,z)=>[109-(x+101.54)/sx,-68-(z+3.6)/sz];
export const bearing=-Math.atan2(18.45,16.95);
const u=Math.sin(bearing),v=Math.cos(bearing),dx=-95.46,dz=4.34,depth=1.15;
export const court=(x,z)=>[dx-v*(x-117)*sx-u*(z+65)*depth,dz+u*(x-117)*sx-v*(z+65)*depth];
export const localCourt=(x,z)=>[117+(-v*(x-dx)+u*(z-dz))/sx,-65-(u*(x-dx)+v*(z-dz))/depth];
export function courtWall(a,b,c,d){
 const [x,z]=court((a+b)/2,(c+d)/2);
 k.wall(x,z,(b-a)*sx,(d-c)*depth,bearing+Math.PI);
}
export function boxC(a,b,c,d){k.wall(X((a+b)/2),(Z(c)+Z(d))/2,Math.abs(b-a)*sx,Math.abs(Z(c)-Z(d)))}
export function obbC(x,z,w,h,theta){
 const u=Math.cos(theta)*sx,v=Math.sin(theta)*sz,l=Math.hypot(u,v);
 k.wall(X(x),Z(z),w*2*l,h*2*sx*sz/l,Math.atan2(v,u));
}
export function cameraWall(){return {userData:{}}}
export const zhPos=(x,z)=>[X(x),Z(z)];
