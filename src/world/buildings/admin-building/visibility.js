/**
 * 行政大樓的批次篩選。原始實例留給碰撞、樓板與鏡頭檢查。
 * 只從繪製資料略過畫面外或可證明背向的三角形。透明面保留原有順序和材質。
 */
import * as T from 'three';

const batches=new WeakMap();
let corner;
function halfBox(geometry){
  if(!corner){
    corner=new T.BufferGeometry();
    corner.setAttribute('position',geometry.attributes.position);
    corner.setAttribute('normal',geometry.attributes.normal);
    // Three r149 的 BoxGeometry 依序是正負 X、正負 Y、正負 Z。
    const a=geometry.index.array;
    corner.setIndex([...a.slice(0,6),...a.slice(12,18),...a.slice(24,36)]);
  }
  return corner;
}

// 按原始順序將鄰近構件成組測試，不改變任何實例順序。只有外框碰到的裁切面才要逐件檢查。
const blockSize=32;
function tileBounds(boxes,count){
  const ranges=new Float32Array(6*Math.ceil(count/blockSize));
  for(let i=0,r=0;i<count;i+=blockSize,r+=6){
    const end=Math.min(count,i+blockSize)*6;
    for(let k=0;k<6;k++)ranges[r+k]=boxes[6*i+k];
    for(let j=(i+1)*6;j<end;j+=6)for(let k=0;k<3;k++){
      ranges[r+k]=Math.min(ranges[r+k],boxes[j+k]);
      ranges[r+k+3]=Math.max(ranges[r+k+3],boxes[j+k+3]);
    }
  }
  return ranges;
}
function partial(planes,a,j){
  let mask=0;
  for(let f=5;f>=0;f--){
    const p=planes[f],v=p.normal;
    if(outside(p,a,j))return -1;
    if(v.x*a[j+3-p.ix]+v.y*a[j+5-p.iy]+v.z*a[j+7-p.iz]+p.constant<0)mask|=1<<f;
  }
  return mask;
}
// 三維圓柱的側面、上蓋、下蓋在 Three r149 是三個連續索引區段。
// 一整批共用一個索引。只要有一個構件需要某個端面，整批就保留它。
const cylinders=new WeakMap();
function capVariants(g){
  if(cylinders.has(g))return cylinders.get(g);
  const list=[];
  for(let mask=0;mask<4;mask++){
    const geo=new T.BufferGeometry(),idx=[];
    for(const name in g.attributes)geo.setAttribute(name,g.attributes[name]);
    for(const {materialIndex:k,start,count} of g.groups){
      if(k&&!(mask&k))continue;
      // 蓋中心的所有頂點位置、法線與 UV 一致，重用第一個中心頂點。
      const a=g.index.array;
      for(let i=start;i<start+count;i+=3)idx.push(a[i],a[i+1],a[k?start+2:i+2]);
    }
    geo.setIndex(idx);list.push(geo);
  }
  cylinders.set(g,list);
  return list;
}
// 以整批原始實例判斷，端蓋材質與朝向不受視錐、牆面遮擋或任一實例當幀是否送繪影響。
function requiredCaps(b,eye){
  const a=b.matrices.array,n=b.count;
  let mask=0;
  for(let i=0;i<n*16&&mask!==3;i+=16){
    const x=a[i+4],y=a[i+5],z=a[i+6];
    const d=x*(eye.x-a[i+12])+y*(eye.y-a[i+13])+z*(eye.z-a[i+14]);
    const half=(x*x+y*y+z*z)*.5,margin=half*.0002+.00001;
    if(b.backCaps?d<=half+margin:d>=half-margin)mask|=1;
    if(b.backCaps?d>=-half-margin:d<=-half+margin)mask|=2;
  }
  return b.caps[mask];
}

export function boundBatch(mesh,motion,short){
  const {geometry,material,instanceMatrix:matrices,instanceColor:colors,count}=mesh;
  // 所有批次都要能排除畫面外的構件。小批次保留完整方塊，省下判斷朝向的開銷。
  const small=short??(!motion&&count*(geometry.index?.count??geometry.attributes.position.count)<3*360);
  if(!count)return;
  const box=!small&&geometry.type==='BoxGeometry'&&geometry.index.count===36&&
    !material.map&&!material.transparent&&material.side!==T.DoubleSide;
  const back=box&&material.side===T.BackSide;
  // 飲料罐等可移動的圓柱可能翻轉，整批保留原有端蓋。
  const caps=!motion&&geometry.type==='CylinderGeometry'&&geometry.parameters.height===1&&
    geometry.groups.length===3&&!material.map&&!material.transparent&&material.side!==T.DoubleSide?
    capVariants(geometry):null;
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  // 仿射矩陣每一列都是線性組合。依係數符號選對應端點，直接求出八角中的最小和最大值。
  const {min,max}=geometry.boundingBox,a=matrices.array,boxes=new Float32Array(count*6);
  for(let i=0,j=0;j<boxes.length;i+=16,j+=6)for(let k=0;k<3;k++){
    const x=a[i+k],y=a[i+k+4],z=a[i+k+8],p=a[i+k+12];
    boxes[j+k]=x*(x<0?max.x:min.x)+y*(y<0?max.y:min.y)+z*(z<0?max.z:min.z)+p-.032;
    boxes[j+k+3]=x*(x<0?min.x:max.x)+y*(y<0?min.y:max.y)+z*(z<0?min.z:max.z)+p+.032;
  }
  const dynamic=a=>a&&new T.InstancedBufferAttribute(new Float32Array(a.array.length*(back?2:1)),a.itemSize)
    .setUsage(T.DynamicDrawUsage);
  batches.set(mesh,{mesh,geometry,motion,small,caps,backCaps:material.side===T.BackSide,compact:box?halfBox(geometry):geometry,back,box,
    ranges:tileBounds(boxes,count),occupancy:new Uint16Array(Math.ceil(count/blockSize)),
    boxes,count,matrices,colors,keep:new Uint8Array(count),clip:new T.Matrix4(),
    visible:0,draw:dynamic(matrices),tints:dynamic(colors)});
}

// X、Y 各保留朝向相機的一面，Z 保留兩面，避免交換座標軸讓方塊的斜切線翻轉。
// 描邊只畫背面。相機在一對平面之間時，兩側的面都要保留。
function faces(a,j,eye,back){
  const dx=eye.x-a[j+12],dy=eye.y-a[j+13],dz=eye.z-a[j+14];
  let code=8;
  for(let k=0;k<2;k++,j+=4){
    const x=a[j],y=a[j+1],z=a[j+2],dot=x*dx+y*dy+z*dz;
    if(dot<0)code|=1<<k;
    if(back&&Math.abs(dot)<=.5001*(x*x+y*y+z*z)+.000002)return 24;
  }
  return back?code^3:code;
}

// 保留兩個 Z 面且不交換軸，兩次單軸反轉維持繞序與對角線。
function orient(src,j,dst,t,code){
  const x=code&1?-1:1,y=code&2?-1:1,z=x*y;
  const a=t,b=t+4;
  for(let k=0;k<3;k++){
    dst[a+k]=x*src[j+k];dst[b+k]=y*src[j+4+k];
    dst[t+8+k]=z*src[j+8+k];dst[t+12+k]=src[j+12+k];
  }
  dst[t+15]=1;
}

function upload(attr,n,offset=0){
  if(!attr||!n)return;
  attr.updateRange.offset=offset*attr.itemSize;
  attr.updateRange.count=n*attr.itemSize;
  attr.needsUpdate=true;
}

// 《傳承》的背板是實心方塊。當整片背板在相機近裁切面前方，
// 從眼睛經過背板四邊向庭院延伸。只有外接框八角都在遮擋範圍內才略過。
// 局部座標若不再沿原來的軸排列，就不使用這片背板。
function shadow(m,eye,s){
  const a=m.elements;
  if(a[1]||a[2]||a[4]||a[6]||a[8]||a[9]||a[0]<=0||a[5]<=0||a[10]<=0)return;
  const z=a[14]+a[10]/2,d=eye.z-z;
  if(d<.1)return;
  s.z=z;
  s.l=a[12]-a[0]/2+.02;s.r=a[12]+a[0]/2-.02;
  s.b=a[13]-a[5]/2+.02;s.t=a[13]+a[5]/2-.02;
  s.dl=(s.l-eye.x)/d;s.dr=(s.r-eye.x)/d;
  s.db=(s.b-eye.y)/d;s.dt=(s.t-eye.y)/d;
  return s;
}
function behind(s,a,j){
  const near=s.z-a[j+5],far=s.z-a[j+2];
  return near>.08&&a[j]>s.l+s.dl*(s.dl>0?far:near)&&a[j+3]<s.r+s.dr*(s.dr<0?far:near)&&
    a[j+1]>s.b+s.db*(s.db>0?far:near)&&a[j+4]<s.t+s.dt*(s.dt<0?far:near);
}

// 取牆心截面，四周再內縮 2.5 公分。牆和被遮住的物件必須共用同一座標系。
// floor 從下仰視、deck 從樓上俯視、wing 從側面看，front、rear 從樓的前後端看。
function cover(record,mesh,eye,v,camera,s,reverse=false){
  if(!record)return;
  const {i,side}=record,a=mesh.instanceMatrix.array,j=i*16;
  if(i>=mesh.count||a[j+1]||a[j+2]||a[j+4]||a[j+6]||a[j+8]||a[j+9])return;
  const x=a[j+12],y=a[j+13],z=a[j+14],w=a[j]/2,h=a[j+5]/2,d=a[j+10]/2;
  if(!(w>.025&&h>.025&&d>.025))return;
  // 遮擋只認建模時的固定實體。若日後搬移牆柱，舊的外框與送繪資料均不得拿來遮擋。
  const bounds=batches.get(mesh)?.boxes,t=i*6;
  if(!bounds||bounds[t]!==Math.fround(x-w-.032)||bounds[t+3]!==Math.fround(x+w+.032)||
     bounds[t+1]!==Math.fround(y-h-.032)||bounds[t+4]!==Math.fround(y+h+.032)||
     bounds[t+2]!==Math.fround(z-d-.032)||bounds[t+5]!==Math.fround(z+d+.032))return;
  const wing=side==='wing',slab=side==='floor'||side==='deck';
  const sign=wing?(x>0?-1:1):side==='front'||side==='deck'||reverse?-1:1;
  const center=wing?x:slab?y:z,dist=sign*(center-(wing?eye.x:slab?eye.y:eye.z));
  const k=wing?0:slab?1:2,half=wing?w:slab?h:d;
  if(!(dist>half+.1))return;
  // 看出去的每條射線都從近裁切矩形開始。把它投到牆的法線方向，
  // 連最靠近牆的角也須在牆外。這樣轉身時，樓板在鏡頭後面延伸也安全。
  const a0=camera.projectionMatrix.elements;
  if(a0[1]||a0[4]||a0[2]||a0[6]||a0[11]!==-1)return;
  const rx=(1+Math.abs(a0[8]))/Math.abs(a0[0]),ry=(1+Math.abs(a0[9]))/Math.abs(a0[5]);
  const extent=rx*Math.abs(v[k])+ry*Math.abs(v[k+4])-sign*v[k+8];
  if(!(dist>half+.03+camera.near*extent))return;
  const bottom=slab?z-d:y-h,top=slab?z+d:y+h,height=slab?eye.z:eye.y;
  const left=wing?z-d:x-w,right=wing?z+d:x+w,at=wing?eye.z:eye.x;
  // 將斜率對應的遠近角與截距提到迴圈外。每個實例只剩四個乘加。
  s.n=k+(sign<0?3:0);s.u=wing?2:0;s.v=slab?2:1;s.record=record;
  s.min=sign*center+.08;s.sign=sign;
  s.dl=(left+.025-at)*sign/dist;s.dr=(right-.025-at)*sign/dist;
  s.db=(bottom+.025-height)*sign/dist;s.dt=(top-.025-height)*sign/dist;
  s.l=left+.025-s.dl*center;s.r=right-.025-s.dr*center;
  s.b=bottom+.025-s.db*center;s.t=top-.025-s.dt*center;
  s.li=k+(s.dl>0?3:0);s.ri=k+(s.dr<0?3:0);s.bi=k+(s.db>0?3:0);s.ti=k+(s.dt<0?3:0);
  // 反面的極點用來判斷一大組物件是否完全離開遮擋範圍。
  const opposite=2*k+3;
  s.nx=opposite-s.n;s.lx=opposite-s.li;s.rx=opposite-s.ri;
  s.bx=opposite-s.bi;s.tx=opposite-s.ti;
  return s;
}
function hidden(s,a,j){
  return a[j+s.n]*s.sign>s.min&&a[j+s.u]>s.l+s.dl*a[j+s.li]&&a[j+s.u+3]<s.r+s.dr*a[j+s.ri]&&
    a[j+s.v]>s.b+s.db*a[j+s.bi]&&a[j+s.v+3]<s.t+s.dt*a[j+s.ti];
}
// 同一樓層共用六個裁切面。係數方向只在進入這一層的批次前計算一次。
function directions(planes){
  for(let f=0;f<6;f++){
    const p=planes[f],v=p.normal;
    p.ix=v.x>0?3:0;p.iy=v.y>0?4:1;p.iz=v.z>0?5:2;
  }
}
function outside(p,a,j){
  const v=p.normal;
  return v.x*a[j+p.ix]+v.y*a[j+p.iy]+v.z*a[j+p.iz]+p.constant<0;
}
// 群組外框只要完全離開遮擋區的任一面，就略過逐件遮擋檢查。
function intersectsCover(s,a,j){
  return a[j+s.nx]*s.sign>s.min&&
    a[j+s.u+3]>s.l+s.dl*a[j+s.lx]&&
    a[j+s.u]<s.r+s.dr*a[j+s.rx]&&
    a[j+s.v+3]>s.b+s.db*a[j+s.bx]&&
    a[j+s.v]<s.t+s.dt*a[j+s.tx];
}
function intersectsPanel(s,a,j){
  const near=s.z-a[j+5],far=s.z-a[j+2];
  return far>.08&&a[j+3]>s.l+s.dl*(s.dl>0?near:far)&&a[j]<s.r+s.dr*(s.dr<0?near:far)&&
    a[j+4]>s.b+s.db*(s.db>0?near:far)&&a[j+1]<s.t+s.dt*(s.dt<0?near:far);
}
function subset(b,frustum,clip,eye,s,p,q){
  const motion=b.motion?.active?b.motion:null,covered=(s?1:0)+(p?2:0);
  let first=Infinity,last=0;
  // 陶壁和各樓層是獨立群組。即使鏡頭沒移動，兩組相對位置改變仍須重算。
  const moved=s&&(b.left!==s.l||b.right!==s.r||b.top!==s.t||b.bottom!==s.b||b.plane!==s.z);
  if(moved||!b.clip.equals(clip)||b.covered!==covered||b.moving!==motion||b.p!==p?.record||b.q!==q?.record){
    if(s){b.left=s.l;b.right=s.r;b.top=s.t;b.bottom=s.b;b.plane=s.z;}
    b.p=p?.record;b.q=q?.record;
    b.moving=motion;
    b.covered=covered;
    b.clip.copy(clip);
    const bounds=b.boxes,src=b.matrices.array,dst=b.draw.array;
    const planes=frustum.planes,clipNear=planes[5],clipTop=planes[3],clipBottom=planes[2];
    const clipRight=planes[0],clipLeft=planes[1],clipFar=planes[4];
    let n=0,previous=0,firstColor=Infinity,lastColor=0;
    for(let start=0,k=0;start<b.count;start+=blockSize,k++){
      const end=Math.min(start+blockSize,b.count),flags=partial(planes,b.ranges,k*6);
      const fixed=!motion||motion.end<=start||motion.first>=end;
      const range=k*6;
      const panel=s&&flags>=0&&intersectsPanel(s,b.ranges,range);
      const primary=p&&flags>=0&&intersectsCover(p,b.ranges,range);
      const other=q&&flags>=0&&intersectsCover(q,b.ranges,range);
      if(fixed&&(flags<0||panel&&behind(s,b.ranges,range)||
          primary&&hidden(p,b.ranges,range)||other&&hidden(q,b.ranges,range))){
        if(b.occupancy[k]){
          previous+=b.occupancy[k];b.occupancy[k]=0;b.keep.fill(0,start,end);
        }
        continue;
      }
      // 動畫結束後仍須把原位寫回。只有永遠固定且整段連續可見時，才沿用前一幀。
      if(!b.motion&&!flags&&!panel&&!primary&&!other&&!b.box&&n===previous&&b.occupancy[k]===end-start){
        n+=end-start;previous=n;
        continue;
      }
      const initial=n;
      for(let i=start,j=6*start;i<end;i++,j+=6){
        let code=flags<0||flags&&(
          (flags&32)&&outside(clipNear,bounds,j)||(flags&8)&&outside(clipTop,bounds,j)||
          (flags&4)&&outside(clipBottom,bounds,j)||(flags&1)&&outside(clipRight,bounds,j)||
          (flags&2)&&outside(clipLeft,bounds,j)||(flags&16)&&outside(clipFar,bounds,j))?0:1;
        if(code&&(panel&&behind(s,bounds,j)||primary&&hidden(p,bounds,j)||other&&hidden(q,bounds,j)))code=0;
        // 動畫位置可超出原來的外框。互動期間保留整段，結束後恢復一般篩選。
        if(motion&&i>=motion.first&&i<motion.end){
          if(i===motion.first)b.offset=n;
          code=2;
        }
        if(code&&b.box)code=faces(src,i*16,eye,b.back);
        const prior=b.keep[i];
        b.keep[i]=code;
        if(code){
          const end=n+(code===24?2:1);
          // 同一實例仍在同一個位置時，鏡頭移動至多改變朝向。只寫變化的矩陣。
          if(prior!==code||n!==previous){
            first=Math.min(first,n);last=end;
            for(let k=n;k<end;k++){
              if(b.box)orient(src,i*16,dst,k*16,k===n?code:code^3);
              else for(let t=0;t<16;t++)dst[k*16+t]=src[i*16+t];
            }
            if(b.tints&&(!prior||n!==previous||code===24)){
              firstColor=Math.min(firstColor,n);lastColor=end;
              for(let k=n;k<end;k++)for(let t=0;t<3;t++)b.tints.array[k*3+t]=b.colors.array[i*3+t];
            }
          }
          n=end;
        }
        if(prior)previous+=prior===24?2:1;
      }
      b.occupancy[k]=n-initial;
    }
    b.visible=n;
    if(b.caps)b.compact=requiredCaps(b,eye);
    if(lastColor>firstColor)upload(b.tints,lastColor-firstColor,firstColor);
  }
  if(motion){
    b.draw.array.set(motion.matrices,b.offset*16);
    first=Math.min(first,b.offset);last=Math.max(last,b.offset+motion.end-motion.first);
  }
  if(last>first)upload(b.draw,last-first,first);
  b.mesh.geometry=b.compact;
  b.mesh.count=b.visible;
  b.mesh.instanceMatrix=b.draw;
  if(b.tints)b.mesh.instanceColor=b.tints;
}

// 依原始三角形索引分段，不變動頂點、材質與前後順序。每側再多留 3.2 公分。
function segmentBoxes(pos,src,span,t,segments){
  const bounds=[];
  const dx=t?.x??0,dy=t?.y??0,dz=t?.z??0;
  for(let start=0;start<src.length;){
    let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity;
    let end=Math.min(start+span,src.length);
    for(let i=start;i<end;i++){
      const k=src[i],a=pos.getX(k),b=pos.getY(k),c=pos.getZ(k);
      // 貼面通常兩個三角形一組。下一組首點距既有外框一側超過 1.5 公尺時切段。
      // 這只決定分組，能否略過仍須以整段每個頂點算出的外框為準。
      if(segments&&i>start&&i%6===0&&Math.max(X-a,a-x,Y-b,b-y,Z-c,c-z)>1.5){end=i;break;}
      x=Math.min(x,a);X=Math.max(X,a);
      y=Math.min(y,b);Y=Math.max(Y,b);
      z=Math.min(z,c);Z=Math.max(Z,c);
    }
    bounds.push(x+dx-.032,y+dy-.032,z+dz-.032,X+dx+.032,Y+dy+.032,Z+dz+.032);
    segments?.push(src.subarray(start,end));
    start=end;
  }
  return new Float32Array(bounds);
}
// 貼面橫跨走廊兩側。分段排除畫面以外的貼面，繪製完即還原原始網格。
const sheets=new WeakMap();
export function boundSheet(mesh){
  const source=mesh.geometry,src=source.index.array;
  // 半透明字面共用一張字版。維持整批的索引，避免字緣因抽掉前面的四邊形而發生取樣差異。
  if(src.length<3*216||mesh.material.transparent&&mesh.material.map)return;
  const segments=[],boxes=segmentBoxes(source.attributes.position,src,3*32,null,segments),count=segments.length;
  const compact=new T.BufferGeometry();
  for(const name in source.attributes)compact.setAttribute(name,source.attributes[name]);
  compact.setIndex(new T.BufferAttribute(new src.constructor(src.length),1).setUsage(T.DynamicDrawUsage));
  compact.setDrawRange(0,0);
  sheets.set(mesh,{mesh,source,segments,boxes,compact,clip:new T.Matrix4(),keep:new Uint8Array(count)});
}
function visibleSheet(data,planes,clip){
  const {mesh,boxes,compact,keep}=data;
  if(!data.clip.equals(clip)){
    data.clip.copy(clip);
    const dst=compact.index.array;
    const left=planes[1],right=planes[0],top=planes[3],bottom=planes[2],near=planes[5],far=planes[4];
    let changed=false,n=0,prior=0;
    for(let k=0,j=0;k<keep.length;k++,j+=6){
      const accept=outside(right,boxes,j)||outside(left,boxes,j)||outside(near,boxes,j)||
        outside(top,boxes,j)||outside(bottom,boxes,j)||outside(far,boxes,j)?0:1;
      const was=keep[k];
      if(!was&&!accept)continue;
      const slice=data.segments[k];
      keep[k]=accept;
      if(accept){
        if(!was||n!==prior){dst.set(slice,n);changed=true;}
        n+=slice.length;
      }
      if(was)prior+=slice.length;
    }
    if(changed)upload(compact.index,n);
    compact.setDrawRange(0,n);
  }
  mesh.geometry=compact;
}

// 圓弧梯板、陶壁浮雕的單面三角網。以三角形繞序直接計算面向，不用平滑後的頂點法線。
// 各層相同的梯板共用平面資料。每一層只保留各自的索引與上次檢查位置。
const surfaces=new WeakMap(),planesOf=new WeakMap();
function facePlan(g){
  if(planesOf.has(g))return planesOf.get(g);
  const pos=g.attributes.position;
  const src=g.index?.array??Uint16Array.from({length:pos.count},(_,i)=>i);
  const planes=new Float32Array(src.length/3*4);
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  for(let i=0,j=0;i<src.length;i+=3,j+=4){
    a.fromBufferAttribute(pos,src[i]);
    b.fromBufferAttribute(pos,src[i+1]).sub(a);
    c.fromBufferAttribute(pos,src[i+2]).sub(a);
    const normal=b.cross(c).normalize();
    planes[j]=normal.x;planes[j+1]=normal.y;planes[j+2]=normal.z;planes[j+3]=-normal.dot(a);
  }
  const plan={src,planes};
  planesOf.set(g,plan);
  return plan;
}
export function boundSurface(mesh){
  if(!mesh.isMesh||mesh.isInstancedMesh||mesh.isSkinnedMesh||Array.isArray(mesh.material))return;
  const {geometry:g,material:m}=mesh;
  if((g.index?.count??g.attributes.position.count)<900||g.attributes.position.count>65535||
     m.transparent||m.map||m.side===T.DoubleSide||g.drawRange.start||Number.isFinite(g.drawRange.count)||mesh.morphTargetInfluences)return;
  if(!mesh.matrixAutoUpdate||mesh.castShadow)return;
  mesh.updateMatrix();
  const a=mesh.matrix.elements;
  if(a[0]!==1||a[5]!==1||a[10]!==1||a[1]||a[2]||a[4]||a[6]||a[8]||a[9])return;
  const {src,planes}=facePlan(g),compact=new T.BufferGeometry();
  for(const name in g.attributes)compact.setAttribute(name,g.attributes[name]);
  compact.setIndex(new T.BufferAttribute(new src.constructor(src.length),1).setUsage(T.DynamicDrawUsage));
  if(!g.boundingBox)g.computeBoundingBox();
  const {min,max}=g.boundingBox,t=mesh.position;
  const boxes=new Float32Array([min.x+t.x-.032,min.y+t.y-.032,min.z+t.z-.032,max.x+t.x+.032,max.y+t.y+.032,max.z+t.z+.032]);
  const parts=segmentBoxes(g.attributes.position,src,3*64,t);
  surfaces.set(mesh,{mesh,source:g,src,compact,planes,boxes,parts,local:mesh.matrix.clone(),side:m.side,
    point:new T.Vector3(Infinity,0,0),count:0});
}
// 折返梯的整體外框有大塊空角。只在外框跨越畫面邊緣時，確認是否連各段都在畫面外。
// 任一段可能入鏡就沿用原有的正背面判定，不因鏡頭轉動重寫索引。
function partsInView(planes,parts,flags){
  next:for(let j=0;j<parts.length;j+=6){
    for(let k=5;k>=0;k--)if((flags&(1<<k))&&outside(planes[k],parts,j))continue next;
    return true;
  }
  return false;
}
function visibleSurface(data,frustum,eye){
  const {mesh,src,compact,planes,boxes,point}=data;
  if(!mesh.matrix.equals(data.local)||mesh.material.side!==data.side||mesh.material.wireframe)return false;
  const flags=partial(frustum.planes,boxes,0);
  if(flags<0||(flags&&!partsInView(frustum.planes,data.parts,flags))){
    compact.setDrawRange(0,0);
  }else{
    // 鏡頭離背面至少 58 公分才省略。沿任一方向移動 55 公分，依然留有至少 3 公分餘量。
    if(point.distanceToSquared(eye)>.55*.55){
      point.copy(eye);
      const x=eye.x-mesh.position.x,y=eye.y-mesh.position.y,z=eye.z-mesh.position.z;
      const back=data.side===T.BackSide;
      const dst=compact.index.array;
      let n=0,changed=false;
      for(let i=0,j=0;i<src.length;i+=3,j+=4){
        const d=x*planes[j]+y*planes[j+1]+z*planes[j+2]+planes[j+3];
        if(back?d>.58:d<-.58)continue;
        if(!changed&&(src[i]!==dst[n]||src[i+1]!==dst[n+1]||src[i+2]!==dst[n+2]))changed=true;
        if(changed){dst[n]=src[i];dst[n+1]=src[i+1];dst[n+2]=src[i+2];}
        n+=3;
      }
      if(changed||n>data.count)upload(compact.index,n);
      data.count=n;
    }
    compact.setDrawRange(0,data.count);
  }
  mesh.geometry=compact;
  return true;
}

// 同高的兩座後梯仍是兩個獨立的場景群組。只在兩者都需繪製時，共用一次實例提交。
// 不跨樓層，不合併透明面，順序沿用原有模型。原始群組留給相機、碰撞和單邊換層。
const pairs=new WeakMap();
export function pairFlights(first,second){
  for(const m of first.children){
    const one=batches.get(m);
    if(!one||one.motion||m.material.transparent||m.children.length)continue;
    const mate=second.children.find(q=>q.material===m.material&&q.geometry===m.geometry);
    const two=batches.get(mate);
    if(!two||two.motion||mate.children.length||one.small!==two.small||!!one.colors!==!!two.colors)continue;
    const count=one.count+two.count;
    const combined=(a,b)=>{
      const attr=new T.InstancedBufferAttribute(new Float32Array(count*a.itemSize),a.itemSize);
      attr.array.set(a.array);attr.array.set(b.array,a.array.length);
      return attr;
    };
    const staged={count,geometry:m.geometry,material:m.material,
      instanceMatrix:combined(one.matrices,two.matrices),
      instanceColor:one.colors&&combined(one.colors,two.colors)};
    boundBatch(staged,null,one.small);
    const joined=batches.get(staged);
    joined.mesh=m;
    pairs.set(m,{joined,two});
  }
}

export function filterBatches(scene,root){
  const frustum=new T.Frustum(),clip=new T.Matrix4(),cameraView=new T.Matrix4(),active=[],paints=[];
  const inverse=new T.Matrix4(),eye=new T.Vector3();
  const identity=new T.Matrix4(),first={},second={},relative=new T.Matrix4(),occlusion={};
  let panel,groups=-1;
  const before=scene.onBeforeRender,after=scene.onAfterRender;
  // Three r149 對零實例的批次仍會綁定材質與上傳資料。只有本幀提交數量為零的葉節點能跳過。
  const empty=[];
  function omitEmpty(mesh){
    if(mesh.children.length)return;
    mesh.visible=false;empty.push(mesh);
  }
  function restore(){
    for(const b of active){
      b.mesh.geometry=b.geometry;
      b.mesh.instanceMatrix=b.matrices;
      b.mesh.instanceColor=b.colors;
      b.mesh.count=b.count;
    }
    for(const {mesh,source} of paints)mesh.geometry=source;
    for(const m of empty)m.visible=true;
    paints.length=empty.length=active.length=0;
  }
  scene.onBeforeRender=function(renderer,scene,camera,target){
    // 若上次繪圖因 WebGL 中斷沒有進入 onAfterRender，仍從原始模型重新開始。
    if(active.length||paints.length||empty.length){
      // 中斷時，暫存矩陣與色彩可能還沒寫進顯示卡。下一次顯示該批時，完整更新可見段。
      for(const b of active){
        const joined=pairs.get(b.mesh)?.joined;
        const used=joined&&b.mesh.instanceMatrix===joined.draw?joined:b;
        if(b.mesh.instanceMatrix!==used.draw)continue;
        used.covered=-1;
        used.keep.fill(0);used.occupancy.fill(0);
      }
      restore();
    }
    before.call(this,renderer,scene,camera,target);
    if(scene.visible===false||root.visible===false||camera.isArrayCamera||!camera.isPerspectiveCamera)return;
    cameraView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    if(!panel&&groups!==root.children.length){
      groups=root.children.length;
      panel=root.getObjectByName('傳承・背板');
    }
    let mask=false;
    const back=panel?.material;
    if(panel?.visible&&panel.parent?.visible&&panel.layers.test(camera.layers)&&
       back?.visible&&back.depthTest&&back.depthWrite&&!back.transparent&&!back.wireframe&&!back.alphaTest&&!back.alphaMap&&
       !back.clippingPlanes?.length&&!renderer?.clippingPlanes?.length&&!scene.overrideMaterial){
      const v=relative.multiplyMatrices(camera.matrixWorldInverse,panel.matrixWorld).elements;
      mask=v[14]+.5*(Math.abs(v[2])+Math.abs(v[6])+Math.abs(v[10]))< -camera.near-.03;
    }
    for(const g of root.children){
      if(!g.visible)continue;
      frustum.setFromProjectionMatrix(clip.multiplyMatrices(cameraView,g.matrixWorld));
      directions(frustum.planes);
      eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inverse.copy(g.matrixWorld).invert());
      const s=mask&&shadow(relative.multiplyMatrices(inverse,panel.matrixWorld),eye,occlusion);
      let p,q;
      // 在正門與後梯朝樓內看，二樓用面前的牆柱，挑空處用樓板和橫梁。
      // 主梯前從二樓平台朝內看。保留橫梁前的近距空間，兩個遮面都確定有效才略過後方物件。
      const mark=g.userData.covers,forecourt=eye.z>10&&eye.z<=12;
      // 電梯前看向挑空處時，沿用已在場景內的側牆和樓板。只略過二樓的物件。
      const high=mark?.entry&&eye.y>=3.84&&Math.abs(eye.x)>7.8;
      if(mark&&(high||eye.y>0&&eye.y<3&&(eye.z< -15||eye.z>10))&&!renderer?.clippingPlanes?.length&&!scene.overrideMaterial){
        const base=high?panel?.parent:g,source=base?.userData.covers;
        const m=source&&base.children[source.child],mat=m?.material;
        if(m&&base.visible&&base.parent===root&&base.matrixWorld.equals(g.matrixWorld)&&m.id===source.id&&m.geometry.type==='BoxGeometry'&&m.geometry.index?.count===36&&
           m.visible&&m.layers.test(camera.layers)&&m.matrix.equals(identity)&&mat.colorWrite&&
           mat.visible&&mat.depthTest&&mat.depthWrite&&!mat.wireframe&&mat.side===T.FrontSide&&!mat.transparent&&!mat.map&&
           !mat.alphaTest&&!mat.alphaMap&&!mat.clippingPlanes?.length){
          const v=relative.multiplyMatrices(inverse,camera.matrixWorld).elements;
          if(high){
            const upper=source.upper;
            p=cover(upper?.wings?.[eye.x>0?1:0],m,eye,v,camera,first);
            if(p&&upper.decks)for(let j=upper.decks.length-1;j>=0&&!q;j--)q=cover(upper.decks[j],m,eye,v,camera,second);
          }else{
            const pair=eye.z>12&&mark.entry?.length===2?mark.entry:mark.parts;
            const reverse=forecourt&&pair[0]?.side==='rear'&&pair[1]?.side==='rear';
            p=cover(pair[0],m,eye,v,camera,first,reverse);
            q=p&&cover(pair[1],m,eye,v,camera,second,reverse);
          }
          if(!p||!q)p=q=undefined;
        }
      }
      for(const m of g.children){
        if(!m.visible||!m.layers.test(camera.layers))continue;
        const original=batches.get(m);
        if(original){
          let b=original;
          const pair=pairs.get(m),mate=pair?.two.mesh;
          if(mate?.visible&&mate.parent?.visible&&mate.parent.parent===root&&mate.layers.test(camera.layers)&&
             mate.geometry===m.geometry&&mate.material===m.material&&m.matrixWorld.equals(mate.matrixWorld)&&
             (!b.caps||requiredCaps(b,eye)===requiredCaps(pair.two,eye))){
            b=pair.joined;
            mate.count=0;active.push(pair.two);omitEmpty(mate);
          }
          if(b.small)subset(b,frustum,clip,eye);
          else subset(b,frustum,clip,eye,s,p,q);
          if(b.caps&&(scene.overrideMaterial||m.material.wireframe||
             m.material.side!==(b.backCaps?T.BackSide:T.FrontSide)))m.geometry=b.geometry;
          active.push(original);
          if(!m.count)omitEmpty(m);
        }else{
          const surface=surfaces.get(m);
          if(surface&&!scene.overrideMaterial&&visibleSurface(surface,frustum,eye)){
            paints.push(surface);
            if(!m.geometry.drawRange.count)omitEmpty(m);
            continue;
          }
          const sheet=sheets.get(m);
          if(sheet&&m.matrix.equals(identity)){
            visibleSheet(sheet,frustum.planes,clip);
            paints.push(sheet);
            if(!m.geometry.drawRange.count)omitEmpty(m);
          }
        }
      }
    }
  };
  scene.onAfterRender=function(renderer,scene,camera){
    restore();
    after.call(this,renderer,scene,camera);
  };
}
