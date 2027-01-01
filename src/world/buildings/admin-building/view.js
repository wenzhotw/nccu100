/**
 * 室內跟隨鏡頭。由肩膀掃到預定鏡位，牆、石柱、樓板和櫃檯各依實際高度截短。
 * 近牆時借用原遊戲「鏡頭進頭內就隱藏角色」的處理；離開後平滑拉開。
 */
import { camera } from '../../../core/engine.js';
import { state } from '../../../core/state.js';
import { pos } from '../../../core/gameplay.js';
import { balconyZ } from './lookouts.js';
import { bounds, H, lifts, level, depth, stepHeight, run, turn, half, stairs, gardenSteps, cornerAt, stairBase, stairCeiling } from './plan.js';

const clip=(v,a,b)=>Math.max(a,Math.min(b,v));
// 電梯、辦公室和櫃檯都有直立門面。直走時，角色半徑 .4 公尺會先讓人停在牆外。
// 只有目前與預測位置都正對同一面才擋下這次預判，擦過牆角仍照原本視線判斷。
function stopsAtFace(bodies,x,z,u,v,dx,dz,vx,vz){
  const r=.4;
  for(const q of bodies){
    if(Math.abs(vx)<.18&&x>=q.x0&&x<=q.x1&&u>=q.x0&&u<=q.x1){
      if(dz>.97&&z>=q.z1+r-1e-6&&v<q.z1+r)return true;
      if(dz<-.97&&z<=q.z0-r+1e-6&&v>q.z0-r)return true;
    }
    if(Math.abs(vz)<.18&&z>=q.z0&&z<=q.z1&&v>=q.z0&&v<=q.z1){
      if(dx>.97&&x>=q.x1+r-1e-6&&u<q.x1+r)return true;
      if(dx<-.97&&x<=q.x0-r+1e-6&&u>q.x0-r)return true;
    }
  }
  return false;
}

// gallery.js 的短牆貼在主梯與電梯之間。八樓另有一層薄內襯。
const returnX=7.453+.217/2,returnZ=7.022+2.213/2;
function clipSight(list,x,y,z,dx,dy,dz,dist,under,corner=0){
  const ux=1/(Math.abs(dx)<.000001?.000001:dx);
  const uy=1/(Math.abs(dy)<.000001?.000001:dy);
  const uz=1/(Math.abs(dz)<.000001?.000001:dz);
  for(const q of list){
    const a=(q.x0-x-pad)*ux,b=(q.x1-x+pad)*ux;
    const c=(q.z0-z-pad)*uz,d=(q.z1-z+pad)*uz;
    const t0=Math.max(Math.min(a,b),Math.min(c,d),0);
    if(t0>dist)continue;
    const t1=Math.min(Math.max(a,b),Math.max(c,d));
    if(t0>t1)continue;
    // 角色繞過柱角時，方形安全邊可能包到人。若實際距離已足，且鏡頭一路向外，無須收至頭內。
    if(under&&t0<.49&&Math.abs(q.x0-stairs[0].x)<.45&&Math.abs(q.z1-stairs[0].z)<.52){
      const ox=x-clip(x,q.x0,q.x1),oz=z-clip(z,q.z0,q.z1);
      const l=Math.max(0,-ox*dx-oz*dz),rx=ox+dx*l,rz=oz+dz*l;
      if(rx*ox>0&&rz*oz>0&&rx*rx+rz*rz>pad*pad)continue;
    }
    // 斜穿外角時，方形安全邊的對角會比角色半徑還大。視線確實掠過
    // 兩條外緣之外才用圓角，最小半徑仍是 pad，貼近任一面仍用原本的硬限制。
    if(corner&&q.lo<y&&q.hi>y&&Math.abs(q.z1-returnZ)<.04&&Math.abs(q.x1-returnX)<.04){
      const ox=x-q.x1,oz=z-q.z1;
      const t=Math.max(0,-ox*dx-oz*dz);
      const rx=ox+dx*t,rz=oz+dz*t;
      const r=pad+.132*(1-corner);
      if(rx>0&&rz>0&&rx*rx+rz*rz>r*r)continue;
    }
    const e=(q.lo-y-.15)*uy,f=(q.hi-y+.15)*uy;
    const t=Math.max(t0,Math.min(e,f));
    if(t<=Math.min(t1,Math.max(e,f)))dist=Math.max(0,Math.min(t-.03,dist));
  }
  return dist;
}

// 高處的吊牌和門楣可從下方看過去。先投影到鏡頭軸線，靠近遮擋物時
// 逐漸降低後方鏡頭，保留原來的追蹤距離，不讓人物因為轉到吊牌邊緣突然放大。
function underSigns(list,x,y,z,dx,dz,len,slope){
  if(slope<=0||len<.8||y+slope*len<1.71)return slope;
  const ax=Math.abs(dx),az=Math.abs(dz);
  for(const q of list){
    const head=q.lo-y-.16;
    if(head<=.12||head>=len*slope)continue;
    const u=q.x-x,v=q.z-z,along=dx*u+dz*v,r=ax*q.hx+az*q.hz;
    const far=Math.min(len,along+r+.17);
    if(far<.3||head>=far*slope)continue;
    const wx=Math.max(0,Math.abs(u)-q.hx),wz=Math.max(0,Math.abs(v)-q.hz);
    const miss=Math.max(0,Math.abs(u*dz-v*dx)-az*q.hx-ax*q.hz-0.16,Math.sqrt(wx*wx+wz*wz)-len-.16);
    // 按離吊牌的淨距逐漸降低取景。避免斜看門面時，接近邊角的一幀突然俯衝。
    slope=Math.min(slope,(head+miss*.8)/far);
  }
  return slope;
}

// 直梯會放慢吊牌前的壓低速度。用最終眼位檢查視線到角色頭部，
// 在吊牌範圍內以最遠點限制視線高度，仍可貼著下緣保留原來的跟隨距離。
function overhangHeight(list,x,z,cx,cz,head,y){
  const dx=cx-x,dz=cz-z;
  for(const q of list){
    const ceiling=q.lo-.012;
    if(ceiling<=head||ceiling>=y)continue;
    const x0=q.x-q.hx,x1=q.x+q.hx,z0=q.z-q.hz,z1=q.z+q.hz;
    if(x0>Math.max(x,cx)||x1<Math.min(x,cx)||z0>Math.max(z,cz)||z1<Math.min(z,cz))continue;
    const near=Math.max(0,dx===0?0:((dx>0?x0:x1)-x)/dx,dz===0?0:((dz>0?z0:z1)-z)/dz);
    const far=Math.min(1,dx===0?1:((dx>0?x1:x0)-x)/dx,dz===0?1:((dz>0?z1:z0)-z)/dz);
    if(far>0&&near<=far)y=Math.min(y,head+(ceiling-head)/far);
  }
  return y;
}

// 從中庭梯回頭時，鏡頭即使沒有穿過吊牌，牌背仍可能短暫擋住視野。
// 越靠近牌邊越往下讓，超出牌底附近或轉向太急時，逐漸回到原有的跟隨軌跡。
function nearSignHeight(list,x,z,y,spin){
  const turn=clip((.155-Math.abs(spin))/.05,0,1);
  if(!turn)return y;
  const weight=turn*turn*(3-2*turn);
  for(const q of list){
    if(Math.min(q.hx,q.hz)>.15||q.lo-.15>=y||q.lo+.42<=y)continue;
    const a=Math.max(0,Math.abs(q.x-x)-q.hx),b=Math.max(0,Math.abs(q.z-z)-q.hz);
    const t=1-Math.min(1,Math.hypot(a,b)/.72);
    const u=1-clip((y-q.lo-.18)/.24,0,1);
    y+=(q.lo-.15-y)*t*t*(3-2*t)*u*u*(3-2*u)*weight;
  }
  return y;
}

const underPad=.32;
// 斜板下看向陶壁時，以視線穿過梯板左緣的高度限制俯角。
// 沿斜面皆為直線，眼睛及穿出點都有淨空，兩點之間也不會穿板。
function underFlight(x,z,y,dx,dz,len,slope){
  const left=stairBase.left-underPad;
  // 靠近入口橫廊時，攝影機沿天花板邊緣平順壓低。
  if(slope>0&&len>.8){
    const miss=Math.max(0,7.89-z-dz*len,7.89-z,z-8.25,left-x,x-stairs[0].x);
    slope=Math.min(slope,(2.806-y+miss*miss*.55)/len);
  }
  if(dx>=-.001||slope<=0||x<=left||x>=stairs[0].x||z<stairBase.stop||z>stairs[0].z+1.1)return slope;
  const q=(left-x)/dx;
  const v=z+dz*q;
  const miss=Math.max(0,v-stairs[0].z-.233,stairBase.stop+.15-v,q-len);
  const ceiling=stairCeiling(Math.max(v,stairBase.stop+.15))-.38;
  // 斜向靠近梯角，留一小段調整俯角的距離，遠離斜板時自然鬆開。
  const lead=.25*Math.max(0,1.58-q)**2+.5*Math.max(0,-dz)*Math.max(0,1.55-x+left);
  // 越貼近梯板外緣，可用的前置距離越短，上限沿用梯板安全邊。
  const ahead=underPad*q/(q+underPad*.25);
  return Math.min(slope,(ceiling-y+miss*miss)/(q+Math.min(ahead,lead)));
}

function stairRange(x,z,dx,dz,slope,max,aim,n,viewStair,base){
  // 相鄰斜面與折返平台的上緣。轉身時不讓取景點換到樓板另一側。
  // 斜板下的高度限制也作用在鏡頭落點。即使最後剩不到一步，仍須檢查同一個邊界。
  const end=n===2&&!viewStair&&max>.085?max+.108:max;
  for(let t=.085;t<end;t+=.108){
    const q=Math.min(t,max);
    const u=x+dx*q,v=z+dz*q,py=aim+q*slope;
    let floor=level(n),ceil=floor+(n===1?2.51:2.82);
    if(n===2&&((Math.abs(u)<7.31&&v>=.2&&v<7.89)||(Math.abs(u)<4.43&&v<-.15&&v>-18.4)))ceil+=16;
    // 花台步道在雙梯之間。相機轉向茶樹或池畔時，不能從斜板的一側穿到另一側。
    if((n===2||n===3)&&v< -9.479&&v> -16.731&&Math.abs(Math.abs(u)-3.05)<1.149){
      const stair=gardenSteps[Number(u>0)],h=level(2)+stepHeight(stair,u,v)*H;
      if(viewStair!==stair&&py>h-.477&&py<h+1.191){return q;}
    }
    if(viewStair){
      const s=viewStair,dep=depth(s,v),corner=cornerAt(s,base);
      // 梯側和上方斜板共用同一個取樣點。先判斷淨高，避免在牆角多退一格。
      if(n===2&&s.round&&dep>0&&py>level(base)+H*stepHeight(s,u,v,base)+2.949)return Math.max(.085,q-.108);
      if(s.round&&dep>-.17&&Math.abs(u-s.x)>half-.24){return q;}
      if(s.straight){
        if(Math.abs(u-s.x)>.713&&dep>0&&dep<s.length){return q;}
        floor=level(base)+stepHeight(s,u,v)*H;
        ceil=v< -18.93?level(3)+2.758:floor+16;
      }else if(corner&&dep>0&&u*corner.side<=corner.edge){
        // 轉角的低天花只在進入梯口後生效。從三樓後廊經過時仍在三樓。
        floor=level(base);ceil=floor+2.82;
      }else if(dep>0){
        const same=(x-s.x)*(u-s.x)>=0;
        const side=corner&&dep<corner.length&&u*corner.side<Math.abs(s.x);
        if(dep>run+turn-.31||(!side&&Math.abs(u-s.x)>half-.257)||((!same||Math.abs(u-s.x)<.155)&&dep<run+.166)){
          return q;
        }
        if(s.round&&dep>run+.2&&Math.hypot(u-s.x,dep-run-.2)>half-.255){return q;}
        floor=level(base)+H*stepHeight(s,u,v,base);ceil=floor+2.949;
      }
    }else{
      for(const s of stairs){
        if(n<s.first||n>s.last)continue;
        const dep=depth(s,v);
        const corner=cornerAt(s,n);
        // 人從側面踏回走廊後，鏡頭可留在原來階梯上，直到視線離開梯口。
        if(corner&&x*corner.side<=corner.edge&&dep>0&&dep<corner.length&&u*corner.side<Math.abs(s.x)-.31){
          floor=level(n)+H*stepHeight(s,u,v,n);ceil=floor+2.949;
          continue;
        }
        if(n===2&&s.round){
          // 梯腹下是與大廳相連的平層。限制鏡頭貼近斜板和低平台，不把整側當成牆。
          if(dep<=-.233||dep>run+turn+.5||Math.abs(u-s.x)>=half+underPad)continue;
          if(v<stairBase.arc){
            if((u-s.x)**2+(v-stairBase.arc)**2<(half+underPad)**2)return Math.max(.03,q-.108);
            continue;
          }
          if(u<s.x-underPad&&v>stairBase.stop+.15){
            ceil=Math.min(ceil,floor+stairCeiling(v)-.375);
            continue;
          }
          return Math.max(.03,q-.108);
        }
        if(dep>-.233&&dep<run+turn&&Math.abs(u-s.x)<half+.21){
          return q;
        }
      }
    }
    if(py<floor+.275||py>ceil)return Math.max(.085,q-.108);
  }
  return max;
}

// 沿牆轉身時，靠近牆邊的視線會掠過櫃角。先依剩餘空隙限制跟隨距離，
// 減少剛起轉、還沒有上一幀速度可預估時的變化。
function graze(list,x,y,z,dx,slope,dz,max,under){
  if(max<=1.968)return max;
  const side=Math.abs(dx)<Math.abs(dz);
  const along=side?dz:dx,across=side?dx:dz;
  // 從二樓主梯往大門看，斜角也會掠過大廳方柱。斜角越大，越早開始收近。
  if(Math.abs(across)>.64&&!under)return max;
  const u=side?z:x,v=side?x:z;
  const k=under?7.3-4.3*clip((Math.abs(across)-.45)/.24,0,1):7.3;
  for(const box of list){
    const a=((side?box.z0:box.x0)-u-pad)/along;
    const b=((side?box.z1:box.x1)-u+pad)/along;
    const low=(side?box.x0:box.z0)-v-pad,high=(side?box.x1:box.z1)-v+pad;
    // 找最容易掠過的角落。t + k * 橫向間距 / t 在 t² = k * 起點間距時最小。
    const closest=Math.sqrt(k*Math.max(0,low,-high));
    // 往上看的射線可能在掠過櫃角前就高過櫃面。把最高還會碰到的點也算進去。
    const top=slope>0&&box.hi+.15>y?(box.hi+.15-y)/slope:Infinity;
    const t=clip(Math.min(top,Math.max(1.36,closest)),Math.min(a,b),Math.max(a,b));
    if(t>=max||t<.51)continue;
    const h=y+slope*t;
    const dy=Math.max(0,box.lo-.15-h,h-box.hi-.15);
    const q=across*t,gap=Math.max(0,low-q,q-high);
    // 擋到肩膀的直角，站定時就要為起轉留空。能從上方越過的矮櫃保持原來視野。
    const shoulder=box.lo<y&&box.hi>y;
    const span=shoulder?Math.max(t,1.05):t,near=shoulder ? .8 : 1.19;
    max=Math.min(max,Math.max(1.968,t+gap*k/span+dy*10+Math.max(0,near-t)**2*9));
  }
  return max;
}

// 就近挑選一次，移動一公尺或換樓才重排。把預測期間可能走的距離、
// 鏡頭半徑及一公尺的更新間隔都算入，懸掛物再多留一段減緩俯角的距離。
const pad=.317,forecast=.30,slowLook=0.418,walkSpeed=5.6,lobbyRange=4.604;
const sightRadius=lobbyRange+slowLook*walkSpeed+pad+1;
function nearby(){
  const list={sight:[],overhangs:[]};
  let floor,px,pz;
  return (layer,x,z)=>{
    if(layer===floor&&Math.abs(x-px)<1&&Math.abs(z-pz)<1)return list;
    floor=layer;px=x;pz=z;
    list.sight.length=0;list.overhangs.length=0;
    for(const b of layer.sight){
      if(b.x0<=x+sightRadius&&b.x1>=x-sightRadius&&b.z0<=z+sightRadius&&b.z1>=z-sightRadius)list.sight.push(b);
    }
    for(const b of layer.overhangs){
      if(Math.abs(b.x-x)<=sightRadius+3+b.hx&&Math.abs(b.z-z)<=sightRadius+3+b.hz)list.overhangs.push(b);
    }
    return list;
  };
}

// 視野變寬時，畫面外角有機會先切進一旁的牆。只在附近的實體有碰到
// 眼睛到四角之間的空間時拉近裁切面，其餘位置保留引擎原有的深度精度。
function nearLimit(edges,stair,level,list,x,y,z,dx,dz,look,dist){
  const half=Math.tan(camera.fov*Math.PI/360)/camera.zoom,w=half*camera.aspect;
  const cos=1/Math.sqrt(1+look*look),sin=cos*look,h=Math.abs(sin)*half;
  const ax=dx*cos,az=dz*cos,rx=Math.abs(dx)*h+Math.abs(dz)*w,rz=Math.abs(dz)*h+Math.abs(dx)*w;
  const left=Math.max(.001,rx+ax),right=Math.max(.001,rx-ax);
  const back=Math.max(.001,rz+az),front=Math.max(.001,rz-az);
  const bottom=Math.max(.001,half*cos+sin),top=Math.max(.001,half*cos-sin);
  // 靠近梯口時，斜板、扶手和折返平台可能跨到下一層。依梯道內緣
  // 約束畫面外角，讓鏡頭跟著玩家從同一邊通過，仍可在平台轉進另一股。
  if(edges.active&&stair){
    const u=x-stair.x,facing=u<0?-1:1,along=depth(stair,z);
    const side=stair.straight?.815:stair.round?1.86:1.83;
    const end=stair.straight?stair.length:run+turn;
    const zone=rz+Math.abs(az),away=Math.max(.001,zone);
    for(let j=0;j<(stair.straight?1:2);j++){
      const inner=stair.round?.212:.119;
      const gap=j?Math.abs(u)-inner:side-Math.abs(u);
      const across=(j?-1:1)*facing;
      const rate=across>0?right:left;
      const miss=Math.max(-along-.18,along-(j?run+.19:end),0);
      if(miss>dist*away+.01||gap<-.135)continue;
      const guard=Math.max(0,miss-.052*away-.01);
      const wide=w*Math.abs(dz)+Math.abs(dx)*(dx*across>=0?half:Math.hypot(1,half));
      const move=Math.min(0,gap-.052*wide-.008+guard);
      if(move<0){x+=move*across;camera.position.x=x;}
      const fromSide=(gap-move-.008)/rate;
      dist=Math.min(dist,Math.max(.052,fromSide,(miss-.01)/away));
    }
  }
  const space=.018;
  for(const b of list){
    if(b.x0>x+right*dist+space||b.x1<x-left*dist-space||b.z0>z+front*dist+space||b.z1<z-back*dist-space||
       b.lo>y+top*dist+space||b.hi<y-bottom*dist-space)continue;
    const d=Math.max((b.x0-x-space)/right,(x-b.x1-space)/left,(b.z0-z-space)/front,
      (z-b.z1-space)/back,(b.lo-y-space)/top,(y-b.hi-space)/bottom);
    dist=Math.min(dist,Math.max(.052,d));
  }
  return edges.limit(x,y+level,z,dx,dz,cos,sin,w,half,dist);
}

// 紙張、陶片及號碼有些是直接貼在牆上的單面網格。取實際豎直
// 三角形的外框，與柱、梯板共用一個近距離查詢。相鄰兩片共邊時只算一次。
const marks=new WeakMap();
function wallPanels(mesh){
  if(marks.has(mesh))return marks.get(mesh);
  const g=mesh.geometry,p=g.attributes.position.array,index=g.index.array;
  const out=[];
  for(let j=0;j<index.length;j+=3){
    const i=index[j]*3,u=index[j+1]*3,v=index[j+2]*3;
    const flat=p[i]===p[u]&&p[i]===p[v]||p[i+2]===p[u+2]&&p[i+2]===p[v+2];
    if(!flat)continue;
    const x=Math.min(p[i],p[u],p[v]),z=Math.min(p[i+2],p[u+2],p[v+2]),y=Math.min(p[i+1],p[u+1],p[v+1]);
    const h=Math.max(p[i+1],p[u+1],p[v+1])-y;
    if(!h)continue;
    const w=Math.max(p[i],p[u],p[v])-x,d=Math.max(p[i+2],p[u+2],p[v+2])-z;
    const W=w||.002,D=d||.002,X=x+w*.5,Y=y+h*.5,Z=z+d*.5,n=out.length-16;
    if(n>=0&&out[n]===W&&out[n+5]===h&&out[n+10]===D&&out[n+12]===X&&out[n+13]===Y&&out[n+14]===Z)continue;
    out.push(W,0,0,0,0,h,0,0,0,0,D,0,X,Y,Z,1);
  }
  const data=new Float32Array(out);
  marks.set(mesh,data);return data;
}
// 每層的靜態方塊共用一組矩陣，樓梯也依同樣的方式組裝。只記眼睛附近
// 的索引。外角可能擦到一格凸出的踏階，不能把整座斜梯當作實心長方體。
function edgeBoxes(root){
  const items=[];
  let px,py,pz,reach=0,count=0;
  return {
    active:!!root,
    invalidate(){reach=0;},
    limit(x,y,z,dx,dz,c,s,w,h,dist,adjust=2){
      if(!root)return dist;
      const span=(dist+.002)*Math.sqrt(1+w*w+h*h);
      if(span>reach||Math.max(Math.abs(x-px),Math.abs(y-py),Math.abs(z-pz))+span>reach){
        reach=span+.62;px=x;py=y;pz=z;count=0;
        for(const group of root.children){
          if(!group.visible)continue;
          const base=group.position.y;
          for(const m of group.children){
            if(!m.isMesh||m.material.transparent||m.material.side===1)continue;
            const kind=m.geometry.type;
            let a;
            if(m.isInstancedMesh&&(kind==='BoxGeometry'||kind==='CylinderGeometry'||kind==='OctahedronGeometry'))a=m.instanceMatrix.array;
            else if(kind==='BufferGeometry'&&!m.matrixAutoUpdate&&m.geometry.index)a=wallPanels(m);
            else continue;
            for(let j=0;j<a.length;j+=16){
              if(Math.abs(x-a[j+12])>reach+.5*(Math.abs(a[j])+Math.abs(a[j+4])+Math.abs(a[j+8]))||
                 Math.abs(z-a[j+14])>reach+.5*(Math.abs(a[j+2])+Math.abs(a[j+6])+Math.abs(a[j+10]))||
                 Math.abs(y-base-a[j+13])>reach+.5*(Math.abs(a[j+1])+Math.abs(a[j+5])+Math.abs(a[j+9])))continue;
              const q=items[count]??={};
              q.a=a;q.j=j;q.base=base;count++;
            }
          }
        }
      }
      // 把視錐投影到方塊本身的三個軸，取最後可能碰到表面的距離。
      // 各軸直接使用帶尺寸的矩陣欄向量，斜板與斜放的招牌都適用。
      let push=0,mx=0,my=0,mz=0;
      for(let k=0;k<count;k++){
        const {a,j,base}=items[k];
        const u=a[j+12]-x,v=a[j+13]+base-y,t=a[j+14]-z;
        let depth=0,axis=0,offset=0;
        for(let i=j;i<j+12;i+=4){
          const X=a[i],Y=a[i+1],Z=a[i+2],p=X*u+Y*v+Z*t;
          const gap=Math.abs(p)-.5*(X*X+Y*Y+Z*Z);
          if(gap<=0)continue;
          const run=X*dx+Z*dz,side=X*dz-Z*dx;
          const rate=(p>0?-1:1)*(c*run+s*Y)+w*Math.abs(side)+h*Math.abs(c*Y-s*run);
          if(gap>=rate*(dist+.002)){depth=dist+.002;break;}
          const d=gap/rate;
          if(d>depth){
            depth=d;axis=i;
            if(d<.054)offset=(p>0?-1:1)*(.054*rate-gap)/(X*X+Y*Y+Z*Z);
          }
        }
        // 超寬畫面的四角即使貼近到 5.2 公分，仍可能先碰到橫梁。
        // 沿最近的分隔面法線退開差額，再以實際眼位核對其餘構件。
        if(adjust&&depth>0&&depth<.054){
          const a0=a[axis]*offset,a1=a[axis+1]*offset,a2=a[axis+2]*offset;
          const need=a0*a0+a1*a1+a2*a2;
          if(need>push){push=need;mx=a0;my=a1;mz=a2;}
        }
        dist=Math.min(dist,Math.max(.052,depth-.002));
      }
      if(push>1e-14){
        camera.position.set(x+mx,y+my,z+mz);
        return this.limit(x+mx,y+my,z+mz,dx,dz,c,s,w,h,dist,adjust-1);
      }
      return dist;
    }
  };
}

// 出電梯後要看得到前廊。僅在接近牆端時提早收鏡，避免貼牆滑行的那一格
// 速度轉向，錯過即將繞過的牆角。上限由人和鏡頭在這一格的合計位移推回。
// 在同一間室內重用這組數字，走到其他區域時不必重算。
const unit=t=>clip(t,0,1);
const nearer=(range,limit,weight)=>range+Math.min(0,limit-range)*weight;

function landingMotion(){
  let coast=0,slide=0,angle=0,reach=0,ox=0,oz=0,tx=0,tz=0,end=false;
  let rear=false,rim=false;
  const motion={prepare,adjust,around:0,soften:0,rate:0,lobby:false};

  function prepare(n,x,z,dx,dz,prevX,prevZ,dt,ready,flight){
    tx=ready?x-prevX:0;
    tz=ready?z-prevZ:0;
    const moving=Math.abs(tx)+Math.abs(tz)>.068*dt;
    coast=!ready||flight?0:moving?1:Math.max(0,coast-dt*2);
    motion.soften=motion.around=slide=angle=0;
    rear=z<0;
    // 七、八樓後梯兩翼由實牆隔開。只在與後側電梯同邊的走廊避讓井道。
    end=!flight&&(rear?z<lifts[2].z&&z> -22.93&&x> -13.3&&x<(n>=7?-7.15:-4.8)
      :z>lifts[0].z&&z<9.65&&x>8.62&&x<14.77);
    ox=x-(n===2?stairs[0].x+half+underPad:returnX+pad);
    oz=z-(n===2?stairs[0].z+.233:returnZ+pad);
    rim=!flight&&n>1&&Math.abs(ox)<3.1&&Math.abs(oz)<3.1;
    motion.lobby=rim||(rear&&end);
    if(!rim)return 0;
    const side=Math.min(1.37-ox*3,2.54+ox*1.6);
    angle=unit(Math.max(-dx*3-.12,side))*unit(2.12+dz*1.87);
    reach=Math.sqrt(ox*ox+oz*oz);
    // 橫過梯口時保持距離。斜衝進窄口，或已到短牆的端面，才開始收近。
    const closing=-tz/Math.max(.001,dt);
    const approach=unit(Math.max((.218-oz)*9.6,(closing-.85)*1.06));
    slide=angle*coast*unit(2.54-reach)*approach;
    return n>2&&dx<0&&dz>0?slide:0;
  }

  function byLift(range,n,x,z,dx,dz,dt){
    // 後梯兩側繞過電梯井，正門側繞過右邊電梯外側的直牆。
    const center=rear?lifts[2].x:11.79;
    const u=(rear?Math.abs(x-center)-1.23:x-center)-pad;
    const v=(rear?lifts[2].z-z-.19:z-lifts[0].z)-pad;
    const r=Math.sqrt(u*u+v*v);
    const span=Math.sqrt(Math.max(-.31,u)**2+v*v);
    const toward=rear?dz:-dz,across=rear?dx*Math.sign(x-center):dx;
    const close=unit(toward*3.1)*unit(2.78+u*1.36)*unit((2.42-span)*1.51);
    const weight=close*(unit(1.8+v*1.2)*unit(1.85+across*2.57));
    const shoulder=unit(1.15+u*1.62)*unit((1.32-r)*3.35);
    range=nearer(range,1.58+r*.43,weight*shoulder);
    if(!rear&&u<.3){
      const inside=unit((1.19+u)*3.93)*unit((1.86-span)*3.56)*unit((.3-u)*3.26);
      range=nearer(range,1.95+v*.11,inside*close);
    }
    let around=weight*coast*unit(.79+Math.abs(dx)*2.7);
    range=nearer(range,.27+span*1.45,around);
    // 二樓這段牆多了凸出的門框，兩側預留的距離不同，離開時就交還操作。
    if(n===2&&!rear&&v<.98&&dz>.77){
      const outer=x>11.67;
      const gap=outer?x-11.795-pad:11.31-pad-x;
      const facing=outer?unit(1-dx*9.8):1;
      const along=facing*unit(1.66-Math.abs(dx)*3.8)*unit((.98-v)*5);
      const edge=unit((2.34-Math.abs(gap))*1.61)*along;
      if(outer)range=nearer(range,1.68+Math.max(0,gap)*.76,edge*unit(3.48-3.53*gap));
      const crossing=edge*coast*unit((outer?-tx:tx)/Math.max(dt,.001));
      range=nearer(range,.41+Math.max(0,gap)*1.37,crossing);
      around=Math.max(around,crossing);
    }
    motion.around=around;
    return range;
  }

  function adjust(range,n,x,z,dx,dz,stair,dt,slope,turn){
    if(!rim&&!end)return range;
    if(angle&&oz>0){
      const hold=unit(oz*5)*unit((1.45-reach)*3.5)*angle;
      range=nearer(range,2+reach*.28,hold);
    }
    // 橫看主梯側板時，用視線穿過側板延長線的位置，先保留越過外角的距離。
    // 讓角色貼牆橫移或剛結束滑牆時，也能在越過梯口前逐步收近。
    if(rim&&dx< -.6){
      const across=Math.max(0,ox)/(-dx);
      const outer=oz+across*dz;
      const aim=unit((-dx-.6)*4);
      const lip=unit(.46+outer*5)*unit(4+ox*3);
      range=nearer(range,.18+across+Math.max(0,outer)*1.72,aim*lip);
    }
    if(n===2&&rim&&oz>0&&dz<0&&stair?.round){
      // 主梯起步處要越過最外緣的側板。與 stairRange 的淨寬和進深一致。
      const gap=(stairs[0].x+half-.24-x)*(-dz)-dx*(z-stairs[0].z-.17);
      const weight=unit(2.5+ox*2)*unit(3-Math.abs(gap)*4.4)*unit(oz*3)*unit(4.1-2.14*oz);
      range=nearer(range,.21+oz+Math.max(0,gap)*4,weight);
    }
    if(end)range=byLift(range,n,x,z,dx,dz,dt);
    if(slide)range=nearer(range,.17+reach*1.5,slide);
    motion.soften=Math.max(slide,motion.around)*unit(1-8*Math.abs(turn));
    if(motion.soften){
      // 先扣掉角色的橫向位移與前移。低更新率衝刺才放寬單格收近量。
      const step=Math.sqrt(tx*tx+tz*tz);
      const distance=Math.min(dt*14.35,.455)+unit((dt-.033)*62)*unit((step-.04)*16)*.105;
      const across=tx*dz-tz*dx,forward=-tx*dx-tz*dz;
      const room=Math.sqrt(Math.max(.03,distance*distance-across*across))-forward;
      motion.rate=Math.max(Math.min(.18,dt*4.65),room/Math.sqrt(1+slope*slope));
    }
    return range;
  }
  return motion;
}

export function roomView(nav,read,root){
  const edges=edgeBoxes(root);
  const filter=nearby();
  const landingView=landingMotion();
  let last=0,ready=false,first=false,eyeMix=0,previousSlope=0,offset=0,clearing=0,sweepTime=0;
  let px=0,pz=0,turnFrom=0,lowered=null;
  let widen=0,up=0,previousAspect=0,previousHeight=0;
  let watchingPond=false,atCounter=false,overlook=null;
  let teaAngle=null,teaMix=0,teaSteady=false;
  function tea(on,still){
    teaAngle=on?{yaw:state.yaw,pitch:state.pitch}:null;
    if(still||teaSteady)teaMix=on?1:0;
    teaSteady=on&&still;
  }
  let baseClip=0;
  function restoreClip(update=true){
    if(!baseClip)return;
    camera.near=baseClip;baseClip=0;
    if(update)camera.updateProjectionMatrix();
  }
  function follow(dt){
    restoreClip(!!state.viewFov);
    if(overlook!==null){
      // 從同一個欄杆內側定點轉頭，兩翼看出去的前後方向相反。
      const side=pos.x<0?-1:1;
      camera.position.set(side*6.088,level(4)+1.712,balconyZ);
      camera.fov=clip((overlook===0?55:49)+Math.max(0,1.33-camera.aspect)*23,42,80);
      camera.updateProjectionMatrix();
      if(overlook===0)camera.lookAt(-side*6.5,level(4)-1.37,balconyZ);
      else if(overlook>0)camera.lookAt(-1.044,level(2)+.25,-3.596);
      else camera.lookAt(0,level(2)+2.047,-13.014);
      return;
    }
    if(atCounter){
      // 鏡頭在出餐口外側，餐盤下方預留選單高度。保持和遊戲相同的透視與燈光。
      const x=-15.17,z=2.463,h=level(2)+1.112,d=.93,angle=.807,yaw=.163;
      const bottom=clip((innerHeight<520?113:153)/innerHeight,0,.4);
      const half=.312/Math.min(1-bottom,camera.aspect*.92);
      const tilt=angle+Math.atan(half*bottom);
      const u=Math.sin(yaw),v=Math.cos(yaw);
      camera.position.set(x+d*Math.cos(angle)*u,h+d*Math.sin(angle),z+d*Math.cos(angle)*v);
      camera.fov=Math.atan(half)*360/Math.PI;camera.updateProjectionMatrix();
      camera.lookAt(camera.position.x-Math.cos(tilt)*u,camera.position.y-Math.sin(tilt),
        camera.position.z-Math.cos(tilt)*v);
      return;
    }
    if(watchingPond){
      // 池面寬 2.68 公尺。窄螢幕改垂直視角，保留兩側石緣。
      camera.fov=2*Math.atan(.568/Math.min(1,camera.aspect))*180/Math.PI;
      camera.updateProjectionMatrix();
      camera.position.set(-.243,level(2)+3.842,-2.918);
      camera.lookAt(-1.053,level(2)+.32,-3.56);
      return;
    }
    const x=pos.x,z=pos.z,n=nav.floor,flight=nav.flight;
    // 入口走廊接挑高大廳。沿主梯前後行走時也讓仰角隨距離連續變化。
    const open=n===2&&Math.abs(x)<7.3&&z>=0?clip((8.605-z)/1.1,0,1):0;
    const garden=n===2&&Math.abs(x)<4.55&&z<0&&z>-19.1;
    const balcony=n>2&&n<8&&x>-7.4&&x<3.23&&z>8.06&&z<10.94;
    const h=nav.heightAt(x,z);
    if(!state.viewFov){
      // 在挑高大廳讓入口的側櫃、陶壁和主梯能入同一景。戶外由原遊戲恢復視角。
      const extra=n===2?clip(z/4,0,1)*clip((12.5-Math.abs(x))*.29,0,1):0;
      camera.fov=Math.min(83,camera.fov+7.7+5.05*extra+clip((1.25-camera.aspect)*20,0,17));
    }
    let pitch=state.pitch;
    const spacious=garden||balcony?1:open;
    if(pitch<.12)pitch=.12-(.12-pitch)*(2.92+2.30*spacious);
    const dx=Math.sin(state.yaw),dz=Math.cos(state.yaw);
    const lift=clip(pos.y-h,0,.968);
    // 站在斜板下跳起時，第三人稱不跟著撞向斜板，第一人稱仍照實抬頭。
    const low=n===2&&!flight&&lift>0?clip(Math.min(x-stairBase.left+1.2,stairs[0].x+.5-x,z-stairBase.stop+.75,stairs[0].z+1.25-z),0,1):0;
    const aim=h+1.219+.62*lift*(1-.7*low);
    // 腳已踏上走廊時，身後的鏡頭仍可能在樓梯上。沿同一梯段判定淨高，
    // 直到取景點也離開梯井，避免才走過首階就把鏡頭猛拉回來。
    let viewStair=flight,base=nav.lower,blend=flight?1:0;
    if(!flight)for(const s of stairs){
      const dep=depth(s,z);
      if(dep>0||dep< -4.65||Math.abs(x-s.x)>half-.075)continue;
      // 從電梯橫越梯口時，先確認鏡頭真的會經過樓梯。
      // 看向外側走廊的視線應繼續留在同一層。
      const facing=dz*s.dir;
      const atMouth=facing>0?x-dx*dep/facing:x;
      const inset=half+.21-Math.abs(atMouth-s.x);
      if(dep<-.24&&inset<0)continue;
      const lower=n-Number((x-s.x)*s.up<0);
      if(lower<s.first||lower>=s.last)continue;
      viewStair=s;base=lower;
      // 沿著橫廊左右看時，正側向不突然改用整段樓梯的坡度。
      const angle=clip(Math.min(Math.abs(facing)*2.5,inset/.72),0,1);
      blend=clip(1+dep/2.25,0,1)*clip((half-.075-Math.abs(x-s.x))/.78,0,1)*Math.max(angle,1+dep/.65);
      // 一樓無下行階梯。從平層橫過後梯中央扶手時，依腳下到分界的距離漸變。
      if(n===1)blend*=clip((x-s.x)*s.up/.94,0,1);
      break;
    }
    if(!flight&&(n===2||n===3))for(const s of gardenSteps){
      const gap=n===2?-depth(s,z):depth(s,z)-s.length;
      if(Math.abs(x-s.x)>.835||gap<0||gap>3.85)continue;
      viewStair=s;base=2;blend=clip(1-gap/2.25,0,1);
    }
    const regular=n===2&&z>.2?lobbyRange:4.259;
    const d=regular+(3.39-regular)*blend;
    const desired=Math.min(state.dist*.88,d)*Math.cos(pitch);
    const grade=Math.tan(pitch);
    let slope=grade,steps=0;
    if(viewStair){
      const k=viewStair.straight||(x-viewStair.x)*viewStair.up>0?1:-1;
      steps=viewStair.dir*k*.379*blend;
      // 俯看時減去已經由玩家提供的坡度，避免後梯口的鏡頭被上層樓板擋住。
      if(n===1)steps*=clip((.39-pitch)*5,0,1);
      slope+=dz*steps;
    }
    // 車道側橫欄延伸到兩座後梯外。沿走廊轉身時也要平順越過欄頂。
    // 走入梯間後，鏡頭只有留在車道那側才需限制最低仰角。
    const relax=n!==1||flight?0:Math.max(0,z+16)*.47+Math.max(0,dz+.43)*.112;
    const rail=n===1?(1.869-aim)/Math.max(1,desired)-relax:-Infinity;
    if(dz<0||!flight)slope=Math.max(slope,rail);
    const rearStair=n===1&&viewStair;
    // 下中庭梯時，身後的鏡頭還在三樓走廊。沿著天花板下緣移動，越過梁邊再抬高。
    if(viewStair?.straight&&dz<0&&n===3&&slope>0&&desired>.8){
      const past=Math.max(0,z+dz*desired+18.93);
      slope=Math.min(slope,(level(3)+2.758-aim+past*past*0.62)/desired);
    }
    // 由一樓走上第一段時，身後是車道天花。鏡位越過梯井開口後才抬高。
    if(rearStair&&dz<0&&desired>.8){
      const past=Math.max(0,z+dz*desired-viewStair.z);
      slope=Math.min(slope,(2.428-aim+Math.max(0,viewStair.z-z)*.55+past*past*0.52)/desired);
    }
    // 離開吊牌邊緣時緩慢抬回，避免先撞天花板再縮短。手動俯仰和樓梯照常跟隨。
    const restoring=ready&&!viewStair&&lowered===state.pitch,rise=restoring?2.5:4.4;
    if(ready)slope=previousSlope+clip(slope-previousSlope,-dt*4.4,dt*rise);
    const layer=filter(read(n),x,z),start=aim-level(n);
    const before=slope;
    slope=underSigns(layer.overhangs,x,start,z,dx,dz,desired,slope);
    // 走直梯時，兩側樹冠和吊牌的下緣可能從肩下移到肩上。
    // 只放慢預先低頭，真正的遮擋仍由下方視線和梯面檢查即時截短。
    if(ready&&viewStair?.straight)slope=Math.max(slope,Math.min(before,previousSlope-dt*1.15));
    // 下樓回到一樓時，鏡位可能還在折返平台上。沿鏡頭軸檢查上坡的最高點。
    if(rearStair&&dz>0&&desired>.8){
      const end=clip((viewStair.z+run-z)/dz,.8,desired);
      const deck=clip((z+dz*end-viewStair.z)/run,0,1)*H*.5;
      slope=Math.max(slope,(deck+0.395-aim)/end);
    }
    // 踏離最後一階時，後方的鏡頭仍在斜板上方。依鏡頭落點的實際階面保留淨高。
    if(viewStair?.straight&&desired>.8){
      const deck=level(2)+H*stepHeight(viewStair,x+dx*desired,z+dz*desired);
      const clearance=(deck+0.315-aim)/desired;
      slope=Math.max(slope,Math.min(grade+dz*steps+0.15,clearance));
    }
    if(n===2&&!viewStair)slope=underFlight(x,z,start,dx,dz,desired,slope);
    lowered=!viewStair&&(slope<before||restoring&&slope<grade)?state.pitch:null;
    const under=n===2&&!viewStair&&Math.abs(x-stairs[0].x)<half+1&&Math.abs(z-stairs[0].z)<run;
    const corner=landingView.prepare(n,x,z,dx,dz,px,pz,dt,ready,flight);
    let max=clipSight(layer.sight,x,start,z,dx,slope,dz,desired,under,corner);
    max=stairRange(x,z,dx,dz,slope,max,aim,n,viewStair,base);
    // 一樓後梯橫廊與電梯背牆相接，橫向擦過牆角前，依角色和牆的淨距收近。
    const service=n===1&&z< -15.3&&!flight;
    if(service&&dz<0){
      const across=Math.max(0,Math.abs(x-lifts[2].x)-1.29-pad);
      const gap=Math.max(0,z-(lifts[2].z+1)-pad);
      const margin=Math.hypot(across,gap)*1.09+Math.max(0,dz+.6)*8;
      max=Math.min(max,Math.max(.27,margin));
    }
    // 提早避開轉角只改變跟隨距離。視線仍然通暢時，不因此切成第一人稱。
    const visibleRange=max;
    const falling=ready&&under&&slope<previousSlope-.016;
    previousSlope=slope;
    // 俯視角度越大，同樣後退一公尺的高度差越大，依坡度調整靠近速度。
    const pace=clip(.55/Math.max(.1,Math.abs(slope)),.55,1);
    const ease=Math.min(dt,.03)*pace;
    // 後梯平層橫走時，讓收近和拉遠的速度對稱。玩家主動轉向時恢復平常的避讓速度。
    const bayWalk=service?clip(1.5-Math.abs(state.yaw-turnFrom)/Math.max(dt,.001),0,1):0;
    // 上下梯時，玩家和鏡頭的位移會疊加。停在梯口轉身時解除跟隨速度限制。
    const alongSteps=ready&&Math.abs(z-pz)>.08*dt;
    const rearWalk=rearStair&&alongSteps;
    const rearCap=rearWalk?Math.max(.075,0.347-Math.abs(z-pz)):Infinity;
    let pull=15*ease,spin=0,sx=dx,sz=dz;
    let targetRange=graze(layer.sight,x,start,z,dx,slope,dz,max,under);
    targetRange=landingView.adjust(targetRange,n,x,z,dx,dz,viewStair,dt,slope,state.yaw-turnFrom);
    // 斜著看一樓後梯時，先算會碰到中央立柱或外牆的距離。
    // 越過梯口後逐漸放寬，讓鏡頭能跟著人走回車道。
    if(rearStair&&Math.abs(dx)>.02&&Math.abs(dz)>.6){
      const u=(x-viewStair.x)*viewStair.up;
      const centre=dx*viewStair.up<0;
      const width=centre?u-.117:half-u-.085;
      const reach=Math.max(.51,(width-pad)/Math.abs(dx));
      const beyond=(z+dz*reach-viewStair.z)*(dz>0?1:-1);
      const fade=Math.max(0,beyond-0.46)*0.14;
      targetRange=Math.min(targetRange,reach-0.06+fade);
    }
    // 接近主梯平台時，快跑比走路提早約半公尺收近，站穩後歸還原視野。
    // 轉向時按拉遠距離估算兩側淨空。內側扣掉半根柱寬和原有的攝影機安全邊。
    const landing=flight?.round&&z<flight.z-run;
    const crossing=landing&&(Math.abs(x-px)>Math.max(.08*dt,Math.abs(z-pz))||Math.abs(state.yaw-turnFrom)>.12*dt);
    // 有些裝置相隔兩、三幀才回報轉角。短暫保留轉向趨勢，避免鏡頭一收一放。
    if(landing)sweepTime=crossing ? .1 : Math.max(0,sweepTime-dt);
    else sweepTime=0;
    let reserve=.25;
    const landingRange=2.18,forward=pz-z;
    const closing=last<=landingRange;
    const advancing=forward>(closing ? .05 : .3)*dt;
    const sprint=forward>walkSpeed*.75*dt;
    if(flight?.round&&z<flight.z-run+(sprint ? .91 : .4)&&dz>Math.abs(dx)&&(sweepTime||advancing)){
      const u=x-flight.x;
      let cap=landingRange+Math.max(0,half-pad-Math.abs(u)-.53)*9;
      if(sweepTime){
        const side=Math.abs(u+2.538*dx);
        // 橫放的手機近裁切面較寬。半寬再留一格樓梯取樣距離。
        const nearHalf=camera.near*Math.tan(camera.fov*Math.PI/360)*camera.aspect/camera.zoom;
        const margin=Math.max(pad,nearHalf+.108);
        cap=Math.min(cap,landingRange+1.6*(half-margin-side));
        if(u*dx<=0||Math.abs(x-px)>Math.abs(z-pz))cap=Math.min(cap,1.36+2.4*(side-.205-pad));
        cap=Math.max(1.968,cap);
      }
      // 跑到平台後煞車，等前進速度降到停步門檻才拉開，避免剛拉遠就遇到中央柱。
      if(sprint||(advancing&&closing))cap=Math.min(cap,landingRange);
      // 沿梯行進和鏡頭收近會疊在一起，這裡只限制提早收近量，不鬆動碰撞限制。
      reserve=Math.max(.1,.25-.6*Math.abs(z-pz));
      targetRange=Math.min(targetRange,Math.max(last-reserve,cap));
    }
    // 折回另一梯段時，鏡頭沿弧形外欄掃過。向外轉時退回一格取樣距離。
    if(sweepTime&&dz<0&&!first)targetRange=Math.min(targetRange,Math.max(last-.25,max-.108));
    // 回程梯下的低平台是固定轉角。往陶壁正側看時保留第三人稱，轉向內側則提前收近。
    if(under&&dx<0){
      const a=x-stairBase.left+underPad,b=z-stairBase.stop-.15;
      if(a>0&&b>0&&dz<.46){
        const r=Math.sqrt(a*a+b*b);
        const gap=Math.max(0,dz*a-dx*b);
        // 以轉角的實際角距離判定，不在靠外側時提早切成近身視角。
        // 近於一個玩家半徑才限制分母，避免轉角正下方失去穩定性。
        const side=.68*clip(gap/.25,0,1)*clip(1+dz*5,0,1);
        targetRange=Math.min(targetRange,r-.07+4.45*gap/Math.max(.4,r)+side);
      }
    }
    if(ready&&!flight&&dt>.001){
      const angle=state.yaw-turnFrom,tx=x-px,tz=z-pz;
      const moving=Math.abs(angle)>.0001||tx*tx+tz*tz>.000004;
      // 突然轉進牆角，當下正後方只剩近身距離，仍須知道方才轉了多少才能讓肩。
      if(moving||max<=.81)spin=Math.atan2(Math.sin(angle),Math.cos(angle));
      if(max>.81&&moving){
        const t=Math.max(dt,.01);
        // 快速甩頭時，依轉過的角度分攤必須收近的距離。
        pull+=clip((Math.abs(spin)-.046)*5,0,.23);
        const rate=clip(spin/t,-4.5,4.5);
        const vx=clip(tx/t,-walkSpeed,walkSpeed),vz=clip(tz/t,-walkSpeed,walkSpeed);
        // 依正在進行的動作提早收近。只限制跟隨距離，保留玩家控制的方向。
        // 越晚才會遇到的障礙，留給下一幀的移動空間越大。原地不動時略過。
        // 前兩次跟著畫格間距，避免轉頭時錯過只在下一幀掠過的櫃角。
        // 更遠的預判沿用原本的間距，不隨螢幕更新率增加次數。
        const step=Math.min(t,.025);
        // 低更新率下每格收鏡量有上限。電梯旁橫向擦過門框時多看半步，
        // 補上慢一格、來不及在牆前退讓的距離。停步或原地轉向沿用原本的間隔。
        const crossing=landingView.lobby&&Math.abs(spin)<.012&&Math.abs(tx*dz-tz*dx)>t*1.4&&(z<0||dx<-.1);
        const retreat=crossing?Math.min(12.5,0.41/t):12.5;
        const horizon=retreat<12.5?slowLook:forecast;
        let next=max;
        for(let s=step;s<horizon&&s*retreat*pace<next;s+=s<2*step?step:.025){
          const a=state.yaw+rate*s,ax=Math.sin(a),az=Math.cos(a);
          let u=x+vx*s,v=z+vz*s;
          // 角色半徑 .4 加中央扶手半寬 .252。避免預測角色會穿到柱內。
          if(under&&x<stairs[0].x){
            if(u>stairBase.left&&z>=stairBase.stop+.4)v=Math.max(stairBase.stop+.4,v);
            if(v>=stairBase.stop&&v<stairs[0].z)u=Math.min(u,Math.max(x,stairs[0].x-.652));
          }
          // 一樓預判也要越過橫欄，否則即使沿梯口直走也會提前縮近。
          const future=Math.max(grade+steps*az,rail);
          const gradient=slope+clip(future-slope,-s*4.4,s*rise);
          let tilt=underSigns(layer.overhangs,u,start,v,ax,az,desired,gradient);
          if(n===2&&!viewStair)tilt=underFlight(u,v,start,ax,az,desired,tilt);
          const d=clipSight(layer.sight,u,start,v,ax,tilt,az,next,under);
          // 當下鏡頭已受限時，保留原本的避讓，讓它有時間在下一道牆前收近。
          // 視線目前通暢、未來站位會穿進正前方的牆，才停止直行預判。
          if(d===0&&visibleRange===desired&&!viewStair&&!under&&Math.abs(spin)<.012&&vx*dx+vz*dz<0&&
             Math.abs(vx*dz-vz*dx)<.18&&stopsAtFace(read(n).bodies,x,z,u,v,dx,dz,vx,vz))break;
          const range=stairRange(u,v,ax,az,tilt,d,aim,n,viewStair,base);
          next=Math.min(next,range+s*retreat*pace);
        }
        // 起轉時若來不及收近，提早分攤不足的距離，避免最後一幀被迫跳到牆前。
        pull+=clip((last-next-pull)*.14,0,.055);
        targetRange=Math.min(next,targetRange);
      }
    }
    // 同時壓低和收近時分配速度，靠近低平台的外角則多預留半步。
    if(falling&&slope>.32&&last>1.65)pull*=.74;
    if(under&&dx<-.8&&z<stairBase.stop+.87&&dz<0&&dz>-.45)pull+=.052;
    // 人在平層且轉得夠快才讓肩，含面向梯口的走廊。梯段上和斜板下仍沿用原來的淨空。
    if(ready&&!flight&&!under&&(offset||Math.abs(spin)>.046)){
      const shoulder=.199,sweep=Math.abs(spin)*last;
      const lead=clip((sweep-.282)/.11,0,1);
      // 俯視時同時下降及前移，把斜向位移換算成水平距離。
      let limit=clip(.65-last*.08,.372,.45)/Math.sqrt(1+slope*slope);
      // 上面較長的預測有轉速上限。急轉時另按這次轉量估算至多四步。
      // .414 是一般每次收近量的中間值，先扣掉肩側可讓出的距離，估算尚需收近多少。
      for(let i=1;i<=4&&last>0.414*(i+1)+.48&&Math.abs(spin)>.046;i++){
        const reach=last-0.414*(i+1);
        const a=state.yaw+i*spin-clip(offset+(i+1)*spin,-shoulder/reach,shoulder/reach);
        const ax=Math.sin(a),az=Math.cos(a);
        const free=clipSight(layer.sight,x,start,z,ax,slope,az,reach,false);
        const safe=stairRange(x,z,ax,az,slope,free,aim,n,viewStair,base);
        if(safe>=reach)continue;
        // 每步先均攤。當鏡頭一次掃過約一個安全邊寬時，提前消化一小部分，
        // 若均攤已近一公尺就保持等速，以免第一步過猛。
        const need=(last-safe)/(i+1);
        limit=Math.max(limit,need*(1+0.21*lead*clip((.98-need)/.27,0,1)));
      }
      if(limit>.45){pull=limit;targetRange=Math.min(targetRange,last-limit);}
      else pull=Math.min(pull,limit);
      // 換向先收回上次偏移，不把相機往反方向甩。朝向始終跟著玩家輸入。
      const travel=offset+spin,reverse=spin*travel<0;
      const len=reverse?Math.min(max,last+ease*12,shoulder/Math.abs(travel)):last-limit;
      offset=0;
      // 柱角就在前面時可預先偏半肩。實際採用的每個鏡位仍檢查吊牌、斜板和牆柱。
      const cue=max>=len&&!reverse&&limit>.45;
      if((max<len||reverse||cue)&&len>.35){
        const bank=cue?0.092:shoulder;
        const angle=clip(travel,-bank/len,bank/len),a=state.yaw-angle;
        const ax=Math.sin(a),az=Math.cos(a);
        if(underSigns(layer.overhangs,x,start,z,ax,az,len,slope)>=slope&&
           (n!==2||underFlight(x,z,start,ax,az,len,slope)>=slope)){
          const free=clipSight(layer.sight,x,start,z,ax,slope,az,len,false);
          const range=stairRange(x,z,ax,az,slope,free,aim,n,viewStair,base);
          if(range>max||reverse||(cue&&range>=len)){
            offset=angle;sx=ax;sz=az;max=range;
          }
        }
      }
    }else offset=0;
    if(landingView.soften)pull+=(landingView.rate-pull)*landingView.soften;
    if(rearWalk)pull=Math.min(pull,rearCap);
    if(bayWalk)pull-=Math.max(0,pull-7.7*ease)*bayWalk*(1-landingView.around*.95);
    // 中庭梯的上平台有橫梁。往走廊跑時，前進和收近的速度不能直接相加。
    if(alongSteps&&viewStair?.straight)pull=Math.min(pull,Math.max(.08,ease*9.9-Math.abs(z-pz)));
    max=ready?Math.min(max,Math.max(last-pull,targetRange)):targetRange;
    // 走廊側看門牌時收至眼高，轉回較寬處再平滑拉遠。
    const close=(under?visibleRange:max)<(first?2.538:2.145);
    // 主梯兩個轉角間，身後會短暫變寬。已收近時，停穩 0.2 秒再拉開，踏離平台就照常跟隨。
    if(first&&!close&&last<.81&&landing&&z<stairBase.arc&&clearing<.2){
      clearing=crossing||Math.abs(x-px)+Math.abs(z-pz)>.08*dt?0:clearing+dt;
    }
    // 持續甩頭掠過門縫，淨空維持約 50 毫秒才重新拉開。放手或慢轉時立即恢復。
    else if(first&&!close&&last<.81&&Math.abs(spin)>.046&&clearing<.05)clearing+=dt;
    else{first=close;clearing=0;}
    const target=first?Math.min(.538,max):max;
    let shrink=landing&&max<visibleRange&&visibleRange>2.538?Math.min(ease*15,reserve):ease*15;
    let grow=ease*12;
    const {soften,rate:cornerRate,around}=landingView;
    if(soften){
      shrink+=(cornerRate-shrink)*soften;
      grow*=1-.32*soften;
    }
    if(bayWalk){shrink-=7.3*ease*bayWalk*(1-around);grow-=4.3*ease*bayWalk;}
    if(rearWalk){grow=Math.min(grow,rearCap);shrink=Math.min(shrink,rearCap);}
    // 順著主梯往上退時，鏡頭還要從眼睛高度升回肩後。用兩種高度
    // 內插後的斜率換算每幀的長度，避免一邊拉近一邊猛降。
    if(ready&&viewStair?.round&&slope>0&&Math.max(last,target)>.673&&last-shrink<2.267){
      const d=Math.min(2.267,last+(target>last?grow:0));
      const g=slope*(d-.673)/1.594+(aim+slope*d-h-1.544-lift*.79)/1.594;
      const cap=0.45/Math.hypot(1,g);
      shrink=Math.min(shrink,cap);grow=Math.min(grow,cap);
    }
    const delta=target-last;
    const settled=viewStair?.round&&x===px&&z===pz&&state.yaw===turnFrom&&Math.abs(delta)<.0002;
    const len=ready&&!settled?Math.min(max,last+clip(delta,-shrink,grow)*(Math.abs(delta)<.86?.45:1)):target;
    px=x;pz=z;turnFrom=state.yaw;
    const eye=clip((2.267-len)/1.594,0,1);
    const eyeStep=under&&len>1.45&&slope>.4?dt*.33:Math.abs(spin)>.046?dt*.6:dt;
    eyeMix=ready?eyeMix+clip(eye-eyeMix,-dt*9,eyeStep*10):eye;
    const resuming=ready;
    last=len;ready=true;
    const third=aim+slope*len;
    const cx=x+sx*len,cz=z+sz*len;
    let y=third+(h+1.544+lift*.79-third)*eyeMix;
    if(n===2&&!flight&&cx>stairBase.left-underPad&&cx<stairs[0].x-underPad&&cz>stairBase.stop+.15&&cz<stairs[0].z){
      // 近牆時跟隨鏡頭會混合到眼高。跳躍時再為鏡頭近裁切面留一段淨空。
      y=Math.min(y,h+stairCeiling(cz)-.375);
    }
    if(viewStair?.straight){
      const floorY=level(n);
      if(n===3)y=floorY+nearSignHeight(layer.overhangs,cx,cz,y-floorY,spin);
      y=floorY+overhangHeight(layer.overhangs,x,z,cx,cz,pos.y+1.275-floorY,y-floorY);
    }
    camera.position.set(cx,y,cz);
    // 看著實體門楣或電梯時，讓最上方的號碼與手帳之間留出空間。
    // 自然抬頭、轉向遠離或拉開距離時，視野隨操作連續回到原來的範圍。
    const upright=clip((1.08-camera.aspect)*1.96,0,1);
    const height=globalThis.innerHeight||800;
    const short=clip((655-height)*.0036,0,1);
    const small=Math.max(short,upright);
    const side=n>2&&!flight?clip((Math.abs(x)-11.69)*.633,0,1)*Math.max(0,-Math.sign(x)*dx)**2:0;
    let liftView=0;
    if(small&&!flight){
      for(const d of lifts){
        const a=(z-d.z)*d.side;
        if(a>.1&&a<3.8)liftView=Math.max(liftView,
          clip((3.8-a)*.731,0,1)*clip((2.65-Math.abs(x-d.x))*.87,0,1)*clip((d.side*dz+.011)*1.55,0,1));
      }
    }
    const reading=side*eyeMix;
    const smallTall=upright*short;
    let zoom=0,tilt=0;
    if(!state.viewFov&&(reading||liftView)){
      const freeLook=clip((state.pitch+.14)*6,0,1)*clip((.73-state.pitch)*3.13,0,1);
      const room=reading*(9+small*3+upright*(16+clip((.567-camera.aspect)*89,0,10)));
      const panel=liftView*(8*short+upright*4);
      zoom=Math.min(116-camera.fov,Math.max(room,panel)*freeLook);
      tilt=(reading*(.058+short*.082+upright*.066)+
        liftView*(.048*short+.16*smallTall))*freeLook;
    }
    // 近牆時的自動取景不影響玩家轉頭。限制由建築產生的額外變焦和抬頭速度。
    if(!resuming||state.viewFov||previousAspect!==camera.aspect||previousHeight!==height){
      // 畫面旋轉時直接採用新比例，不能把直式的廣角延用到橫式。
      previousAspect=camera.aspect;previousHeight=height;widen=zoom;up=tilt;
    }else if(widen!==zoom||up!==tilt){
      const k=1-Math.exp(-dt*14);
      widen+=clip((zoom-widen)*k,-dt*68,dt*68);
      up+=clip((tilt-up)*k,-dt*.79,dt*.79);
      if(Math.abs(widen-zoom)<.005)widen=zoom;
      if(Math.abs(up-tilt)<.00005)up=tilt;
    }
    const raise=pitch<0?(-.56-.38*spacious)*pitch:0;
    const look=(slope-raise)*(1-eyeMix)+clip((slope-.302)*.858,-.913,1.237)*eyeMix-up;
    if(!state.viewFov){
      widen=Math.min(116-camera.fov,widen);
      camera.fov+=widen;
      if(!teaAngle&&!teaMix){
        const near=nearLimit(edges,viewStair,level(n),layer.sight,cx,y-level(n),cz,dx,dz,look,camera.near);
        if(near<camera.near){baseClip=camera.near;camera.near=near;}
      }
      camera.updateProjectionMatrix();
    }
    // 後梯旁按下飲料機時，視線順著茶罐落到取物口。仍用原來的安全鏡位。
    // 玩家拉動鏡頭、轉身或走遠就交還方向，不改實際朝向或輸入。
    if(teaAngle||teaMix){
      const vx=cx+8.491,vz=cz+7.497,d=Math.max(.13,Math.hypot(vx,vz));
      if(teaAngle&&(n!==2||flight||len>.79||(vx*dx+vz*dz)<d*.28||
         Math.abs(teaAngle.yaw-state.yaw)>.045||Math.abs(teaAngle.pitch-state.pitch)>.04))tea(false);
      teaMix=clip(teaMix+(teaAngle?1:-1)*dt*4.22,0,1);
      const k=teaMix*teaMix*(3-2*teaMix),a=1-k;
      camera.lookAt(cx-dx*a-k*vx/d,y-look*a-k*(y-h-.655)/d,cz-dz*a-k*vz/d);
    }else camera.lookAt(camera.position.x-dx,camera.position.y-look,camera.position.z-dz);
    state.camD=len;
  }
  return {...bounds,follow,tea,restoreClip,invalidate:edges.invalidate,pond(v){watchingPond=v;},counter(v){atCounter=v;},
    balcony(v){overlook=v;},
    reset(){teaAngle=null;teaMix=0;teaSteady=false;ready=false;first=false;offset=0;clearing=0;sweepTime=0;watchingPond=false;atCounter=false;overlook=null;}};
}
