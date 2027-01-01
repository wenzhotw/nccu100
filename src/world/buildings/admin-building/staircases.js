/**
 * 主梯的圓弧平台和後方兩座回折梯。每一跨有來、回兩條實體斜板與踏面。
 * 踏面、扶手與腳底公式共用同一個梯口、跑長、層高和轉向點。
 */
import * as T from 'three';
import { P, SIDE, Fabric } from './fabric.js';
import { level, H, flightSteps, run, turn, half, lane, sideX, cornerAt, stairBase } from './plan.js';
import { toon } from '../../../render/kit.js';

const rise=H/2, count=flightSteps, tread=run/count, dh=rise/count;
const grey='#a59f97',edge='#d1b674',hand='#674337',cream='#d5cfc0';
// 半圓平台從右側低梯接到左側高梯。以平台中心為原點，兩端的斜率相反。
// 依斷面連續收邊，讓扶牆、檐口、上緣在斜直轉折處共用頂點，不外露方塊端面。
const stoneMat=toon('#ffffff',{vertexColors:true}),platforms=new Map();
const dock=.2,lip=dock+run;
function mainStructure(base,detail){
  const key=Number(base)*2+Number(detail);
  if(platforms.has(key))return platforms.get(key);
  const xyz=[],rgb=[],idx=[],tone=new T.Color();
  const face=(c,...ps)=>{
    const i=xyz.length/3;tone.set(c);
    for(const p of ps){xyz.push(...p);rgb.push(tone.r,tone.g,tone.b);}
    idx.push(i,i+1,i+2);
    if(ps.length===4)idx.push(i,i+2,i+3);
  };
  // 方柱與挑台下的三角斜撐。前緣的樑腳和上方沿梯主樑相接。
  function beam(cx,width,zy,c,sides=[]){
    const L=zy.map(([z,y])=>[cx-width/2,y,z]);
    const R=zy.map(([z,y])=>[cx+width/2,y,z]);
    for(let j=0;j<L.length;j++){
      const k=(j+1)%L.length;face(sides[j]||c,L[j],R[j],R[k],L[k]);
    }
    // 輪廓由下緣朝入口畫起，全部都是凸面。
    for(let j=2;j<L.length;j++){
      face(c,L[0],L[j-1],L[j]);face(c,R[0],R[j],R[j-1]);
    }
  }
  const pieces=20;
  const path=[[1,0,lip,-rise],[1,0,dock,0]];
  for(let j=0;j<=pieces;j++){
    const a=j*Math.PI/pieces;path.push([Math.cos(a),-Math.sin(a),0,0]);
  }
  path.push([-1,0,dock,0],[-1,0,lip,rise]);
  // 連續兩條內外邊線的側面，以及平台圓弧上的頂面與下緣。
  function band(r,w,lo,hi,c,top=c,bottom=c,start=0,end=path.length-1){
    let prior;
    for(let i=start;i<=end;i++){
      const [x,z,d,y]=path[i];
      const p=(u,v)=>[x*u,y+v,z*u+d];
      const A=p(r,lo),B=p(r,hi),C=p(r-w,hi),D=p(r-w,lo);
      if(prior){
        const [a,b,f,g]=prior;
        face(c,a,A,B,b);face(top,b,B,C,f);face(c,f,C,D,g);face(bottom,g,D,A,a);
      }else face(c,A,B,C,D);
      prior=[A,B,C,D];
    }
    face(c,...prior.reverse());
  }
  const earth='#807e7b',shade='#75777a',stone='#b0aea9',edgeColor='#6a6968';
  const floor='#c7c2b7',trim='#584039',rail='#44302e';
  // 挑台頂面與下緣，各以一圈三角面收至圓心，平台水平接到第一個踏步。
  const dy=-.225;
  const front=[0,0,dock],back=[0,dy,dock];
  let a=[half,0,dock],b=[half,dy,dock];
  for(let j=2;j<path.length-1;j++){
    const [ux,uz,d]=path[j],A=[ux*half,0,uz*half+d],B=[ux*half,dy,uz*half+d];
    face(floor,front,a,A);face(earth,back,B,b);face(stone,b,B,A,a);a=A;b=B;
  }
  face(earth,b,[half,dy,dock],[half,0,dock],a);
  // 外側石扶牆與環形壓頂。右側起步靠電梯的是整片石欄，轉彎後用深木框。
  band(half+.006,.177,-.239,.36,cream,'#c8c1b3',shade);
  band(half+.01,.185,-.401,-.235,shade,shade,edgeColor);
  band(half+.017,.199,-.229,-.183,base?'#c78539':'#938d7f',undefined,undefined,1,path.length-2);
  band(half-.006,.164,.358,.993,'#b9b5ac',stone,stone,0,1);
  band(half+.004,.186,.989,1.067,'#d2ccbd','#ded7c9','#776b60');
  band(half-.034,.104,.906,.992,trim,trim,rail,1);
  band(half-.039,.095,.36,.414,trim,trim,rail,1);
  if(detail)for(const y of [.515,.645,.775])band(half-.071,.027,y,y+.019,rail,rail,rail,1);
  for(const side of [-1,1]){
    const slope=-side*rise;
    const sideSpan=(x,width,from,to,c)=>beam(x,width,[[dock,from],[lip,slope+from],[lip,slope+to],[dock,to]],c);
    sideSpan(side*.083,.162,-.399,.292,'#928e88');
    sideSpan(side*.086,.179,.285,.379,'#775043');
    sideSpan(side*.094,.168,.374,.693,'#d1c9bd');
    sideSpan(side*.092,.184,.68,.744,'#54413b');
  }
  // 中央固定柱有實際厚度。轉折平台和另一段梯子之間維持通透。
  beam(0,.41,[[.195,-rise],[.69,-rise],[.69,rise],[.195,rise]],'#a19d96');
  if(base){
    beam(0,.43,[[-.246,-rise],[.197,-rise],[.197,dy],[-1.482,dy]],'#8b8987',['#757372','#83817b','#6a6969','#aa7146']);
    beam(0,.466,[[-1.483,dy-.073],[.28,dy-.073],[.28,dy+.003],[-1.483,dy+.003]],'#716e69');
  }
  // 樓下仰望遠處的梯段仍有逐階折線，只畫底面與踢面，毋須再放實心方塊。
  if(!detail)for(const side of [-1,1]){
    const L=lane*side-.889,R=lane*side+.889;
    for(let i=0;i<count;i++){
      const z=dock+i*tread,Y=(side>0?-i:i+1)*dh-.38;
      face('#d2d0c9',[L,Y,z],[R,Y,z],[R,Y,z+tread],[L,Y,z+tread]);
      const h=Y+.18,v=side>0?z:z+tread;
      if(side>0)face('#d2d0c9',[R,Y,v],[L,Y,v],[L,h,v],[R,h,v]);
      else face('#d2d0c9',[L,Y,v],[R,Y,v],[R,h,v],[L,h,v]);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(idx);geometry.computeVertexNormals();geometry.computeBoundingSphere();
  platforms.set(key,geometry);return geometry;
}

// 半圓平台下淨高不足。貼地的暖銅色嵌條與接觸界線共用座標，側向接回大廳。
// 限制只在二樓地面生效。上半層沿圓弧內緣轉身，腳底已高過這段低矮區。
function stairFoot(b,s){
  const {x,z}=s,{left,arc,stop}=stairBase;
  b.contact(x,z-run+.095,.432,.937,.229,.26);
  b.contact(x,z-.307,.415,.977,.123,.217);
  const top=level(s.first)+1.12,line='#b07e45',w=.054,h=.009;
  b.solid(x+half,(z+arc)/2,.155,z-arc,3.72,0,false);
  b.solid(x-lane,(arc+stop)/2,half,stop-arc,H/2,0,false).top=top;
  b.floor(x-lane,(stop-w/2),half,w,line,1,h);
  b.floor(left+w/2,(arc+stop-w)/2,w,stop-arc-w,line,1,h);
  const pieces=10,R=half-w/2,hx=half*Math.tan(Math.PI/(2*pieces));
  // 碰撞邊界沿用原有切線。銅條用共點的內外弧，兩端恰好接上直線，轉折不留階差。
  const mark=(i,r)=>[x+r*Math.cos(i*Math.PI/pieces),h,arc-r*Math.sin(i*Math.PI/pieces)];
  for(let i=0;i<pieces;i++){
    const a=(i+.5)*Math.PI/pieces,cs=Math.sin(a),sn=-Math.cos(a);
    const cx=x-R*sn,cz=arc-R*cs;
    b.bodies.push({obb:true,cx,cz,hx,hz:w/2,cs,sn,top});
    b.panel(line,[mark(i,half),mark(i+1,half),mark(i+1,half-w),mark(i,half-w)]);
  }
}

// 左後梯和二樓八角門之間是腰牆，上方的水平開口能看到真正的梯段。
function wellWall(b,s,n){
  const {x}=s,z=s.z+run+turn+.07;
  const west=s.id==='west',window=west&&n===2;
  if(window){
    // 石檯朝候位區多伸出 12 公分，梯井側維持原有淨寬。
    b.solid(x,z+.06025,4.21,.3005,H);
    b.box(x,.437,z,4.21,.874,.18,P.wall);
    b.box(x,3.463,z,4.21,.754,.18,P.wall);
    b.box(x,2.433,z,3.372,1.312,.027,'glass');
    for(const k of [-1,1]){
      b.box(x+k*1.889,1.981,z,.436,2.231,.182,P.wall);
      b.box(x+k*.568,1.329,z,.155,.856,.179,'#817e74',.009);
      b.box(x,1.323+k*.43,z+.05,3.436,.135,.321,'#918c7f',.011);
    }
    // 16:40 的上方開口可見梯段。平台側加上護欄，木扶手接到兩端牆柱。
    b.box(x,2.904,z-.154,3.406,.098,.093,hand,.008);
    for(const side of [-1,1])b.box(x+side*1.687,2.904,z-.097,.079,.079,.153,hand);
    for(let k=-1;k<=1;k++)b.box(x+k*1.587,2.372,z-.154,.041,1.019,.043,P.frame);
    b.text('2',x-1.829,2.73,z+.1,.195,.227,0,'#6f6553');
    b.box(x,.069,z+.103,4.177,.138,.061,'#604f43');
    b.box(x,-.964,z-.001,4.122,1.931,.172,P.wall);
    b.box(x,4.728,z-.001,4.122,1.79,.172,P.wall);
  }else{
    b.wall(x,z,4.21,.18,H,P.wall,0);
    // 一樓頂到二樓石檯下，三樓只下伸到二樓過梁，別在跨層時蓋住玻璃。
    const high=west&&n===1?H+.836:5.626;
    const low=west&&n===3?-.75:-1.93;
    b.cover(s.id==='east'&&n===2?'rear':null,()=>
      b.box(x,(high+low)/2,z-.002,4.122,high-low,.17,P.wall));
  }
}

// 只在未顯示的相鄰樓層接上遠端梯井。每組兩個井道共用一個平面批次。
// 跨上第一階時，收口移至完整梯段以外，兩個實際樓層之間不用轉場或假牆。
export function rearLining(stairs,above){
  const b=new Fabric(above?'後梯上層樓底':'後梯下層地坪');
  const lo=above?3.116:-H,hi=above?H+rise-.17:0,mid=(lo+hi)/2;
  const length=run+turn+.167;
  for(const {x,z,round} of stairs){
    if(round)continue;
    const cz=z+(run+turn)*.5;
    b.quad(x,above?hi:lo,cz,4.22,length,above?'#d3cfc4':'#b6afa0',0,above?SIDE:-SIDE);
    b.quad(x,mid,z-.082,4.22,hi-lo+.018,'#ded9ce');
    // 相鄰樓層暫不繪製時，牆皮只退 4 mm。牆側托架、平台石腳都要貼實。
    b.quad(x,mid,z+run+turn-.016,4.22,hi-lo+.018,P.wall,Math.PI);
    for(const side of [-1,1])b.quad(x+side*(half-.081),mid,cz,length,hi-lo+.018,'#e6e0d2',-side*SIDE);
  }
  return b.finish().group;
}

// 梯板以外的走廊依圖銜接到同一層，平台後方有擋牆，頂底層封住沒有梯段的一側。
export function guardStair(b,s,n){
  if(n<s.first||n>s.last)return;
  const {x,z,dir,round}=s;
  const length=run+turn,corner=cornerAt(s,n),bent=!!corner,open=round&&n===s.first;
  if(open)stairFoot(b,s);
  else{
    for(const side of [-1,1]){
      const start=bent&&side===-corner.side?corner.length:0;
      b.solid(x+side*half,z+dir*(length+start)/2,.155,length-start,3.72,0,false);
    }
    b.solid(x,z+dir*length,half*2,.16,3.72,0,false);
  }
  if(round){
    const a=z-run,bottom=a+.49,top=z-.17;
    b.solid(x,a+.2425,.41,.495,H);
    b.solid(x,(bottom+top)/2,.504,top-bottom,H);
    b.solid(x,z+.02,.34,.38,H);
  }else b.solid(x,z+dir*(run-.09)/2,.14,run+.02,3.7,0,false);
  for(const up of [true,false]){
    if(!open&&(up?n===s.last:n===s.first)){
      const sx=sideX(s,up);
      b.solid(sx,z+dir*run/2,2*lane-.15,run-.06,3.72,0,false);
      if(n===s.last){
        b.box(sx,.51,z+dir*.07,1.95,1.02,.16,cream,.013);
        b.box(sx,1.06,z+dir*.07,2,.088,.21,hand,.007);
      }
    }
  }
  if(!round){
    // 後梯梯間封閉，中央扶手與平台後牆各自留出滿一個人的旋轉空間。
    wellWall(b,s,n);
    for(const side of [-1,1]){
      const start=bent&&side===-corner.side?corner.length:0;
      const stretch=length-start,mid=z+dir*(length+start)/2;
      b.wall(x+side*half,mid,.17,stretch,H,'#e6e0d2',0);
      // 從上層梯口仰看，鏡頭會降到樓板以下。側牆的鏡頭範圍也要跟著加長。
      // 二樓側梯口保留轉彎空間，不讓上、下兩層的延伸部分封住開口。
      const cut=side===s.up&&n<=3?cornerAt(s,2):null;
      const span=cut?length-cut.length:stretch;
      const center=cut?z+dir*(length+cut.length)/2:mid;
      // 內襯和牆面同色，往內藏 3 mm。從梯口單看相鄰樓層時，牆面也要接到托架。
      b.box(x+side*(half+.01),1.848,center,.184,7.556,span-.018,'#e6e0d2');
      b.screen(x+side*half,center,.17,span,7.538,1.857-7.538/2);
    }
    if(bent){
      const end=z+corner.length,{edge,side}=corner,span=Math.abs(x)-half+.1-edge;
      const wall=Math.abs(x)-half;
      b.cover(side>0?'rear':null,()=>b.wall(side*(edge+span*.5),end+.086,span,.17,H,'#e6e0d2',0));
      b.box(side*wall,3.506,z+corner.length*.5,.181,.669,corner.length,P.wall);
      // 靠窗側牆扶手從轉角第一階起，接到牆側的上行扶手。立管落在白色底座。
      // 底座內端不動，外端承住立管與描邊，管底低於石座頂 22 mm。
      b.box(side*(edge+.059),.132,end+.123,.259,.264,.304,P.wall,.011);
      b.add('pipe',side*(edge+.024),1.698,end+.124,.149,2.912,.149,P.metal,.005);
      const start=side*(edge+.072),finish=side*(wall+.194),y=.93+corner.count*dh;
      b.rod(start,.974,end-.091,finish,y,end-.091,.043,P.metal,.006);
      // 兩端用同一種套管。十邊形內半徑 52.3 mm，包住斜管及接續方桿的切口。
      for(const [u,v] of [[start,.974],[finish,y]])b.rod(u,v,end-.148,u,v,end+.02,.055,P.metal);
      for(const t of [.158,.718]){
        const u=start+(finish-start)*t,v=.974+(y-.974)*t;
        b.box(u,v-.075,end-.084,.031,.112,.028,P.frame);
        b.box(u,v-.123,end-.044,.036,.031,.104,P.frame);
        b.box(u,v-.123,end-.008,.092,.108,.025,'#747c82');
      }
      // 斜踢腳沿四階和三階的轉彎方向折到梯井側面。交界處用垂直切口。
      const a=edge+.166,d=wall+.122,m=y-.93+.266,c='#878078';
      const p=(u,v,l=0)=>[side*u,v,end+l-.032];
      const face=(t,vs)=>b.panel(t,side===1?vs.reverse():vs);
      face(c,[p(a,.081),p(d,m-.49),p(d,m),p(a,.352)]);
      face('#aba499',[p(a,.352),p(d,m),p(d,m,.036),p(a,.352,.036)]);
      face(c,[p(d,m-.49),p(d,m-.49,.036),p(d,m,.036),p(d,m)]);
      face(c,[p(a,.081,.036),p(a,.081),p(a,.352),p(a,.352,.036)]);
    }
    if(n===s.last)b.box(x,H-.244,z+dir*length/2,4.2,.32,length-.012,'#eee9da',.011);
  }
  const markerZ=z-dir*.12;
  if(!round)b.solid(x,markerZ,.234,.285,3.215);
  if(!round||n>2){
    if(!round)b.box(x,1.571,markerZ,.22,3.142,.27,P.stone,.018);
    if(!round)b.sign(n+'F',x,2.2,markerZ-dir*.16,.68,.5,dir>0?Math.PI:0,P.blue);
    else{
      // 雙面樓層字都收到方柱內，避免從背面看到伸出的底板。
      b.sign(n+'F',x,2.055,z+.252,.332,.307,0,P.blue);
      if(n===s.last){
        b.box(x,1.606,z+.225,.332,.225,.041,'#e7e8db',.003);
        b.quad(x,1.608,z+.248,.294,.166,'#305778');
        b.text('↓ 6F',x,1.608,z+.251,.261,.113);
      }
      b.box(x,2.055,z-.184,.332,.297,.035,P.blue,.004);
      b.text(n+'F',x,2.055,z-.206,.272,.209,Math.PI);
    }
  }
  if(!round){
    for(const up of [true,false]){
      if(up?n===s.last:n===s.first)continue;
      const sx=sideX(s,up),label=up?'↑ '+(n+1)+'F':'↓ '+(n-1)+'F';
      b.sign(label,sx,2.76,z-dir*.18,1.286,.355,dir>0?Math.PI:0,P.green);
      b.text(n+'F',sx,2.76,z-dir*.127,.922,.279,0);
      for(const k of [-1,1])b.box(sx+k*.46,3.018,z-dir*.18,.021,.26,.019,P.frame);
    }
    if(bent){
      const start=corner.edge-.45,tip=Math.abs(x)+half,shape='#ce8e30',pad='#efb64f',side=corner.side;
      b.box(side*(start+tip)/2,.015,z-.323,tip-start,.027,.293,shape);
      const span=corner.length+.301;
      b.box(side*(start+.147),.015,z-.176+span*.5,.294,.027,span,shape);
      for(let u=start+.079;u<tip-.02;u+=.119)for(const t of [.261,.38])
        b.box(side*u,.034,z-t,.047,.015,.047,pad);
      for(let v=-.142;v<corner.length+.112;v+=.119)for(const off of [.079,.198])
        b.box(side*(start+off),.034,z+v,.047,.015,.047,pad);
    }else{
      b.box(x,.013,z-dir*.39,4.1,.026,.36,'#edb340');
      for(let i=-15;i<=15;i++)for(const t of [.31,.46])
        b.box(x+i*.128,.032,z-dir*t,.05,.017,.05,'#ffd36c');
    }
  }
}

function curvedLanding(b,s,n,detail){
  const {x,z,dir}=s,zc=z+dir*(run+dock);
  const slab=new T.Mesh(mainStructure(n===s.first,detail),stoneMat);
  slab.position.set(x,rise,zc);b.group.add(slab);
  if(n===s.last-1){
    b.box(x,1.5*H,zc+.4425,.41,H,.495,'#a19d96');
    b.box(x,1.5*H,z+.02,.34,H,.38,'#b4b1a9',.012);
  }
  const R=half-.087;
  // 外緣由石墩切成四個大開間，木框與立桿都接入下方牆面。
  const post=(sx,y,sz,angle,pier,reach=0)=>{
    if(pier)b.box(sx,y+.671,sz,.162+reach,.696,.182,cream,0,angle);
    else b.box(sx,y+.655,sz,.029,.535,.041,'#564038',0,angle);
  };
  const m=detail?16:4;
  for(let j=0;j<=m;j++){
    const a=j*Math.PI/m;
    // 半圓兩端各留有一小段水平平台，端柱從圓弧收口一路接到斜梯。
    const joint=j===0||j===m?dock:0;
    post(x+R*Math.cos(a),rise,zc-R*Math.sin(a)+joint/2,Math.PI/2+a,j%(m/4)===0,joint);
  }
  for(let j=1;j<=8;j++){
    const t=j/8;
    if(j%4===0||detail)post(x-R,rise+rise*t,zc+dock+t*run,Math.PI/2,j%4===0);
  }
  post(x+R,0,z,Math.PI/2,true);
  // 兩側金屬握桿錨在方柱與轉折立柱上。支腳接實木壓條，沒有懸空的端點。
  for(const side of [-1,1]){
    const u=x+side*.218,sz=zc+.493,ez=z-.097;
    const climb=v=>rise-side*rise*(v-zc-dock)/run;
    const h=v=>climb(v)+.943;
    const steel='#a4aeb1';
    const angle=side*Math.atan2(rise,run);
    b.box(u,h((sz+ez)/2),(sz+ez)/2,.053,.056,(ez-sz)/Math.cos(angle)+.043,steel,0,0,angle);
    for(const v of [sz,ez])b.box(x+side*.185,h(v),v,.113,.055,.058,steel);
    if(detail)for(let k=1;k<=3;k++){
      const v=sz+(ez-sz)*k/4;
      b.box(u,h(v)-.123,v,.036,.235,.037,P.frame);
      b.box(x+side*.181,h(v)-.232,v,.102,.036,.037,P.frame);
    }
  }
  // 入口中央柱承到樓板。和上層交接時不因玩家樓層改變而消失。
  b.box(x,H/2,z+.02,.34,H,.38,'#b4b1a9',.012);
  if(n===s.first){
    b.box(x,.054,z+.02,.359,.108,.395,'#797670');
    b.box(x,.058,zc+.44,.437,.116,.516,'#7b7973');
    b.box(x,1.606,z+.225,.357,.225,.041,'#e7e8db',.003);
    b.quad(x,1.608,z+.248,.302,.166,'#305778');
    b.text('↑ 3F',x,1.608,z+.251,.261,.113,0,'#ffffff');
  }
}

// 後梯沿牆一圈。握桿採四面折光的斷面，斜托、踏腳與直管共用原有方材批次。
function rearRail(b,s,n,up,bend){
  const {x,z}=s,sign=up?1:-1,side=s.up*sign;
  const wall=half-.085,rail=half-.194,gap=wall-rail,rx=x+side*rail;
  const start=bend?bend.length:0,grade=rise/run,slope=Math.atan(grade);
  const foot=d=>rise+sign*(d-run)*grade;
  const end=run+turn-.02,window=s.id==='west'&&n===2;
  const fold=window?run+turn-.084:end-gap,y=rise+.93;
  const bendUp=window?2.904-y:0,angle=Math.atan2(bendUp,fold-run);
  // 轉角入口既有的短管在第一段側牆內，其他樓層的握桿起點向牆內折回。
  const shaft=(cx,h,d,len,yaw,pitch)=>b.box(cx,h,z+d,.062,.062,len,P.metal,.004,yaw,pitch,Math.PI/4);
  shaft(rx,(foot(start)+rise)/2+.93,(start+run)/2,(run-start)/Math.cos(slope)+.024,0,-sign*slope);
  // 轉角短扶手與梯口握桿都用圓套管收頭。切口包進管內，另一端接入牆面。
  if(!bend){
    const h=foot(start)+.93-sign*.004;
    b.rod(rx-side*.054,h,z-.007,rx+side*(gap+.013),h,z-.007,.057,P.metal);
  }
  shaft(rx,y+bendUp/2,(run+fold)/2,Math.hypot(fold-run,bendUp)+.015,0,-angle);
  // 壁側斜托的上端咬入握桿，下端在握桿下方約 14 公分入牆，從對側仍看得到。
  const bracket=(cx,h,d,dir=side,ry=0)=>
    b.box(cx,h-.079,z+d,.18,.038,.044,'#59616b',0,ry,0,-dir*.865);
  for(const t of [.08,.5,.92]){
    const d=start+(run-start)*t;
    bracket(rx+side*gap/2,foot(d)+.93,d);
  }
  bracket(rx+side*gap/2,y+bendUp/2,(run+fold)/2);
  if(window){
    // 二樓左後梯的開口已有木欄。兩端接在木欄上，不另橫架一支金屬桿。
    const tip=1.683;
    b.box(x+side*(rail+tip)/2,2.904,z+fold,rail-tip+.018,.065,.062,P.metal,.003);
  }else if(up){
    shaft(x,y,fold,2*rail+.023,SIDE,0);
    for(const u of [-1.2,0,1.2])bracket(x+u,y,fold+gap/2,1,-SIDE);
  }
  // 石腳從高出斜線 26.6 公分的頂點接入平台，低端埋在踏面內。
  // 轉平的位置依上、下行反向計算。起點收在梯口內，讓出側向開口。
  const stone='#878078',flat=.167,top=.266,h=.294*Math.cos(slope);
  const shift=h*Math.sin(slope)/2,tip=run-sign*(top-flat)/grade;
  const a=start+shift,c=tip+sign*shift,mid=(a+c)/2;
  const bx=x+side*(wall-.014),p=Math.min(tip,run)-.008;
  b.box(bx,foot(mid)+top-.147,z+mid,.044,h,(c-a)/Math.cos(slope),stone,0,0,-sign*slope);
  // 梯口的石腳往內退 3 mm，避開同一位置的牆端面。
  const toe=top-(up?0:2*shift*grade);
  b.box(bx-side*.003,foot(start)+toe/2-.01,z+start+.071,.044,toe+.02,.136,stone);
  b.box(bx-side*.003,rise+flat/2-.01,z+(end+p)/2,.044,flat+.02,end-p,stone);
  if(up)b.box(x,rise+flat/2-.013,z+end-.014,wall*2,flat+.02,.044,stone);
  // 四樓以上天井的端柱伸進後梯約 12 公分，繞回柱底留出轉角。
  if(up&&n>=4)b.box(x+side*1.88,rise+.074,z+end-.044,.179,.176,.077,stone);
}

export function makeFlight(s,n,detail=true){
  const b=new Fabric(s.name+'・'+n+'樓至'+(n+1)+'樓');
  const {x,z,dir,round}=s;
  b.group.position.set(0,level(n),0);
  const zz=z+dir*run/2, slope=Math.atan2(rise,run), hyp=Math.hypot(run,rise);
  if(round)curvedLanding(b,s,n,detail);
  else{
    b.box(x,rise-.085,z+dir*(run+turn/2),4.08,.17,turn,grey);
    b.box(x,rise+.008,z+dir*(run+turn-.25),3.92,.018,.26,'#d2c4ae');
  }
  for(const up of [true,false]){
    const sx=sideX(s,up),sy=up?rise/2:rise*1.5,sign=up?1:-1;
    const inclination=-dir*sign*slope;
    const corner=cornerAt(s,n),bent=corner&&up;
    const slab=round?.155:.16;
    if(bent){
      const lead=corner.length,step=corner.width/corner.count;
      const right=Math.abs(sx)+.985,side=corner.side;
      // 切去斜板低端斜出的部分，讓板端收在牆面後，由轉角末階下的短托板承接。
      // 板底仍在樓梯斜線下方，端面沿牆內側切齊。
      const recess=slab*.5*Math.sin(slope)+.0014;
      b.box(sx,sy+corner.count*dh/2-.15+recess*rise/(2*run),zz+(lead+recess)*.5,
        2.052,slab,hyp*(1-(lead+recess)/run),'#999894',0,0,inclination);
      // 每一塊踏面同時向兩條廊道退縮。止滑條沿整個直角連續收邊。
      const lip=.013,width=.05,join=width-lip,rail=right-.01;
      for(let k=0;k<corner.count;k++){
        const left=corner.edge+step*k,y=(k+1)*dh,v=z+k*tread,span=lead+.006-k*tread;
        const mid=side*(left+right)*.5;
        // 石面嵌進梯身，不讓薄板側邊和踢面重疊。
        b.box(mid,y-dh*.5,v+span*.5,right-left,dh,span+.003,'#908980',.0015);
        b.box(mid,y-.0105,v+span*.5,right-left-.01,.026,span-.01,'#b3aca0');
        // 正面止滑條包住方角，另一支從它的內緣接續。兩邊一律外挑 13 mm。
        b.box(side*(left-lip+rail)/2,y-.014,v+width/2-lip,rail-left+lip,.037,width,'#cba457');
        b.box(side*(left+width/2-lip),y-.014,v+(join+span)/2,width,.037,span-join,'#cba457');
      }
      // 短托板從最後一階延至內牆，補滿側向踏階和轉身後第一階之間的窄縫。
      const start=Math.abs(x)-half+.075,stop=right-.004;
      b.box(side*(start+stop)*.5,corner.count*dh-.103,z+lead+.064,stop-start,.191,.123,grey);
    }else b.box(sx,sy-.15,zz,round?1.785:2.052,slab,hyp,round?'#a4a098':'#999894',0,0,inclination);
    if(detail)for(let k=bent?corner.count:0;k<count;k++){
      const sh=(up?k+1:2*count-k)*dh,stepZ=z+dir*(k+.5)*tread;
      // 轉角後的第一階往內收 6 mm，描邊也退入牆端。
      const inset=bent&&k===corner.count?.006:0;
      // 後梯在每階前端也須壓進梯板。踏面高度仍低於標高 1 mm，向下
      // 覆蓋 62 mm，連止滑條下方都接得到斜板。階沿用原本的黃邊勾勒。
      const under=round?.027:.062;
      b.box(sx,sh-(dh+under+.001)/2,stepZ+inset/2,round?1.805:1.97,dh+under-.001,tread+.003-inset,round?'#c9c5bc':'#b1aaa0');
      // 轉角後第一階的黃條也包住踏面前端，靠牆一端只收到踢腳內。
      const cut=inset?.06:0;
      b.box(sx+(cut?corner.side*cut/2:0),sh-.016,stepZ+inset-sign*dir*(tread/2-.012),round?1.734:1.95-cut,round?.028:.043,.065,round?'#968876':edge);
      // 從大廳回望主梯時，踏步底面也有一道道折線。
      if(round)b.box(sx,sh-.29,stepZ,1.781,.18,tread+.002,'#d2d0c9');
    }
    if(!round)for(const side of [-1,1]){
      const cx=sx+side*(lane-.068);
      const h=up?0:H,outer=side===s.up*sign,wood=s.id==='west'&&!outer;
      if(outer)rearRail(b,s,n,up,bent?corner:null);
      else{
        b.rod(cx,h+.93,z,cx,rise+.93,z+dir*run,wood?.052:.045,wood?hand:P.metal,.003);
        b.box(cx,sy+.471,zz,.032,.034,hyp,wood?P.frame:P.metal,0,0,inclination);
        for(const t of [0,.25,.5,.75,1]){
          const d=z+dir*run*t;
          b.box(cx,sy+.454+rise*(t-.5)*sign,d,.055,.973,.055,wood?P.frame:P.metal);
          // 首尾靠梯口柱和橫接頭。中段底板要壓在實際踏面上，避開前緣止滑條。
          if(detail&&t>0&&t<1){
            const top=h+dh*Math.ceil(sign*count*t);
            b.box(cx-side*.0055,top+.004,d+sign*.01,.066,.014,.077,'#687078');
          }
        }
        if(up){
          // 平台內角的一體式接頭，連斜管兩端的描邊都要包進去。
          b.box(x,rise+.93,z+dir*run,wood?.26:.246,wood?.116:.106,.104,wood?hand:P.metal,.003);
          b.box(x,rise+.471,z+dir*run,.179,.032,.032,wood?P.frame:P.metal);
        }
      }
    }
  }
  return b.finish().group;
}

// 兩條露天直梯穿過中庭植栽，盡端落在三樓後側平台。
export function gardenFlight(b,s,brick,{col,row,offset}){
  const {x,z,length}=s,m=flightSteps*2, dz=length/m,cy=H/2,cz=z-length/2;
  const slope=Math.atan2(H,length),diag=Math.hypot(H,length);
  b.box(x,cy-.15,cz,1.9,.2,diag,'#aaa99e',.016,0,slope);
  for(let i=0;i<m;i++){
    const y=(i+1)*H/m,sz=z-(i+.5)*dz;
    b.box(x,y-H/m/2-.014,sz,1.82,H/m+.025,dz+.004,'#af9e8e',.008);
    b.box(x,y-.012,sz+dz/2-.012,1.81,.037,.053,'#e6e1d2');
  }
  // 白石壓頂在第一階前垂直落地，另一端接到三樓平台端柱。
  // 順梯向上量 u，直接用剖面作兩片側牆。沿用拱窗的灰磚，磚縫和兩側牆對齊。
  const grade=H/length,sec=diag/length,start=-.018,lip=.069,foot=lip-.002,end=length-.018;
  const base=.3-.385*sec,top=.3+.385*sec,soffit=.732-.039*sec,cap=.732+.039*sec;
  const crown=top+grade*end;
  // 灰磚只佔共用圖版的一格。沿圖格邊界切開斜牆，避免跨格讀到門牌。
  const {points,normals,colors,tex,index}=b.paints(brick.atlas);
  function clip(poly,axis,limit,side){
    const out=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],d=poly[(i+1)%poly.length];
      const p=(a[axis]-limit)*side,q=(d[axis]-limit)*side;
      if(p>=0)out.push(a);
      if(p*q<0)out.push([a[0]+(d[0]-a[0])*p/(p-q),a[1]+(d[1]-a[1])*p/(p-q)]);
    }
    return out;
  }
  const wall=[[foot,0],[-base/grade,0],[end,base+grade*end],[end,crown],[foot,top+grade*foot]];
  const pieces=[];
  for(let i=Math.floor((foot-z)/col);i<(end-z)/col;i++){
    const slice=clip(clip(wall,0,z+i*col,1),0,z+(i+1)*col,-1);
    for(let j=0;j<(crown+offset)/row;j++){
      const part=clip(clip(slice,1,j*row-offset,1),1,(j+1)*row-offset,-1);
      if(part.length>=3)pieces.push({i,j,part});
    }
  }
  for(const sign of [-1,1]){
    const sx=x+sign*.9;
    const point=([u,y],w)=>[sx+w,y,z-u];
    const sides=(profile,w,c)=>{
      const [anchor,...rest]=profile;
      b.panel(c,profile.map(v=>point(v,w)));
      b.panel(c,[anchor,...rest.reverse()].map(v=>point(v,-w)));
    };
    const border=(profile,w,colors)=>{
      for(let i=0;i<profile.length;i++){
        const a=profile[i],d=profile[(i+1)%profile.length];
        b.panel(colors[i],[point(a,-w),point(d,-w),point(d,w),point(a,w)]);
      }
    };
    border(wall,.065,[P.ink,P.ink,'#89939e','#a5abb1','#89939e']);
    for(const {i,j,part} of pieces)for(const side of [-1,1]){
      const first=points.length/3;
      for(const [u,y] of part){
        // 正 x 面向右是負 z，反面圖案沿水平翻轉，方位與對應的拱窗一致。
        const a=(u-z)/col-i,v=(y+offset)/row-j;
        points.push(sx+side*.065,y,z-u);
        if(normals)normals.push(side,0,0);
        if(colors)colors.push(1,1,1);
        tex.push(brick.u+(side>0?a:1-a)*brick.w,brick.v+v*brick.h);
      }
      for(let k=1;k<part.length-1;k++){
        if(side>0)index.push(first,first+k,first+k+1);
        else index.push(first,first+k+1,first+k);
      }
    }
    // 起點選在壓頂最前端的上角，兩側扇形分面都完整留在 L 形截面內。
    const trim=[[start,cap+grade*start],[start,0],[lip,0],[lip,soffit+grade*lip],
      [end,soffit+grade*end],[end,cap+grade*end]];
    sides(trim,.084,'#e8e3d5');
    border(trim,.084,['#dbd5c8',P.ink,'#998d82','#423f54','#dbd5c8','#fff7e0']);
    // 上端短管轉平，整個管口埋入平台原有石柱，不從扶手木蓋冒出。
    const toe=.035,bend=length-.16,h=.98+grade*bend;
    b.rod(sx,.98+grade*toe,z-toe,sx,h,z-bend,.045,P.metal);
    b.rod(sx,h,z-bend,sx,h,z-length-.018,.045,P.metal);
    // 套筒沿折角平分線接合，兩段管口都藏在裡面。
    const ay=.018*Math.sin(slope/2),az=.018*Math.cos(slope/2);
    b.rod(sx,h-ay,z-bend+az,sx,h+ay,z-bend-az,.049,P.metal);
    for(const u of [.10,length*.25,length*.5,length*.75])
      b.box(sx,grade*u+.854,z-u,.047,.248,.047,P.frame);
  }
}
