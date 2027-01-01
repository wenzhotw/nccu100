/**
 * 按樓層圖才在當層找路。使用玩家所在樓層的實體牆、櫃檯、柱子及出入口，
 * 封住跨層的梯井，不預先建立未到的樓層，也不在玩家走動時重新搜尋。
 */
import { bounds,entry,driveEntry,liftArrival,lifts,stairs,gardenSteps,sideX,cornerAt,stairMask } from './plan.js';

const q=4,width=164,height=188,size=width*height;
const X=k=>(k%width-82)/q,Z=k=>(Math.floor(k/width)-118)/q;
const at=(x,z)=>Math.round(x*q)+82+(Math.round(z*q)+118)*width;
const pad=.41;
const rect=(x,z,w,d,cs=1,sn=0)=>({x,z,u:w+pad,v:d+pad,cs,sn});

export function destinations(n,stations){
  const result=[];
  function put(name,x,z,kind='place'){result.push({name,x,z,kind});}
  if(n===1){
    put('1F 無障礙通路指標',-13.27,-4.24);
    put('騎樓出口',-17.35,-4.24,'exit');
  }
  if(n===2)put('正門廣場出口',0,14.72,'exit');
  for(const {x,z,ry,name,number} of stations){
    const dupe=stations.some(a=>a.name===name&&(a.x!==x||a.z!==z));
    const label=dupe?(Math.abs(Math.sin(ry))>.5?(x>0?'右廊':'左廊'):z>0?(x<0?'前廊左側':'前廊右側'):x<0?'左門':'右門')+'　':'';
    put(label+name+(number?'　'+number:''),x,z);
  }
  if(n===2){
    put('對味廚房料理實驗室',-13.405,7.74);
    put('交誼廳・許願料理',-15.17,3.67);
    put('左後梯・茶籤飲料機',-8.49,-8.714);
    put('入口方柱・集章冊',-3.549,9.543);
    put('錦鯉池',1.14,-4.098);put('中庭茶樹',1.14,-13.58);
  }
  for(const [i,l] of lifts.entries())put(['正門側電梯・左','正門側電梯・右','後側電梯'][i],l.x,l.z+l.side*1.57,'lift');
  for(const s of stairs){
    if(n<s.first||n>s.last)continue;
    const z=s.z-s.dir*.98;
    if(n<s.last)put(s.name+'　往 '+(n+1)+'F',sideX(s,true),z,'stairs');
    if(n>s.first)put(s.name+'　往 '+(n-1)+'F',sideX(s,false),z,'stairs');
  }
  if(n===2||n===3)for(const s of gardenSteps){
    put('中庭'+(s.x<0?'左':'右')+'梯　往 '+(5-n)+'F',s.x,s.z+(n===2?.97:-s.length-.87),'stairs');
  }
  return result;
}

// 房間內有旋轉過的櫃檯，先將線段轉到物件局部座標，保守地按方角留出半徑。
function pass(list,x,z,X,Z){
  for(const b of list){
    const dx=x-b.x,dz=z-b.z,ux=dx*b.cs-dz*b.sn,uz=dx*b.sn+dz*b.cs;
    const vx=(X-x)*b.cs-(Z-z)*b.sn,vz=(X-x)*b.sn+(Z-z)*b.cs;
    const ix=Math.abs(vx)<1e-9?1e9:1/vx,iz=Math.abs(vz)<1e-9?1e9:1/vz;
    const l=(-b.u-ux)*ix,r=(b.u-ux)*ix,t=(-b.v-uz)*iz,d=(b.v-uz)*iz;
    if(Math.max(0,Math.min(l,r),Math.min(t,d))<=Math.min(1,Math.max(l,r),Math.max(t,d)))return false;
  }
  return true;
}

export function planRoute(n,bodies,player){
  const mask=new Uint8Array(size),prev=new Int32Array(size),queue=new Uint32Array(size);
  const blocks=bodies.map(b=>b.obb?rect(b.cx,b.cz,b.hx,b.hz,b.cs,b.sn):
    rect((b.x0+b.x1)/2,(b.z0+b.z1)/2,(b.x1-b.x0)/2,(b.z1-b.z0)/2));
  for(const s of stairs)if(n>=s.first&&n<=s.last){
    const {x0,x1,z0,z1}=stairMask(s,n);
    blocks.push(rect((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2));
  }
  if(n===2)for(const stair of stairs){
    const turn=cornerAt(stair,n);
    if(turn)blocks.push(rect(turn.side*(turn.edge+7.6)/2,stair.z+turn.length/2,(7.6-turn.edge)/2,turn.length/2));
  }
  if(n===2||n===3)for(const s of gardenSteps)blocks.push(rect(s.x,-13.1,.91,3.45));
  // 每個障礙只掃自己的外框，不逐格掃全層物件。
  for(const b of blocks){
    const w=Math.abs(b.u*b.cs)+Math.abs(b.v*b.sn),d=Math.abs(b.u*b.sn)+Math.abs(b.v*b.cs);
    for(let j=Math.ceil((b.z-d)*q);j<=(b.z+d)*q;j++)for(let i=Math.ceil((b.x-w)*q);i<=(b.x+w)*q;i++){
      if(i< -82||i>=82||j< -118||j>=70)continue;
      const x=i/q-b.x,z=j/q-b.z;
      if(Math.abs(x*b.cs-z*b.sn)<=b.u&&Math.abs(x*b.sn+z*b.cs)<=b.v)mask[at(i/q,j/q)]=1;
    }
  }
  const anchor=n===1?driveEntry:n===2?entry:liftArrival(0,n);
  function fill(start){
    let count=0;
    const insert=(k,parent)=>{
      if(mask[k]||prev[k]||X(k)<bounds.x0||X(k)>bounds.x1||Z(k)<bounds.z0||Z(k)>bounds.z1)return;
      prev[k]=parent;queue[count++]=k;
    };
    insert(start,-1);
    for(let i=0;i<count;i++){
      const k=queue[i];
      insert(k-1,k);insert(k+1,k);insert(k-width,k);insert(k+width,k);
    }
    return count;
  }
  const count=fill(at(anchor.x,anchor.z));
  function closest(p){
    let best=Infinity,hit=-1;
    for(let i=0;i<count;i++){
      const k=queue[i],distance=(X(k)-p.x)**2+(Z(k)-p.z)**2;
      if(distance<best){best=distance;hit=k;}
    }
    return hit;
  }
  const from=closest(player);
  prev.fill(0);
  if(from!==-1)fill(from);
  function path(to){
    if(from===-1)return [];
    let end=closest(to);
    const list=[];
    while(end>0){list.push(end);end=prev[end];}
    list.reverse();
    // 只去掉視線和行走空間都完全足夠的轉折點。
    const points=[[X(from),Z(from)]];
    for(let i=0;i<list.length-1;){
      const a=list[i];
      let next=list.length-1;
      while(next>i+1&&!pass(blocks,X(a),Z(a),X(list[next]),Z(list[next])))next--;
      i=next;points.push([X(list[i]),Z(list[i])]);
    }
    return points;
  }
  function draw(g){
    for(let i=0;i<count;i++){
      const k=queue[i];
      g.fillRect(X(k)-.163,Z(k)-.163,.326,.326);
    }
  }
  return {draw,path,count};
}
