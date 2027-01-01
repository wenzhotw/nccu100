/**
 * 行政大樓室內共用的構件。各樓層獨立成批，形體、色盤與字版全棟共用。
 * 碰撞與取景界線在擺放構件時建立，不必從合批後的網格猜牆面。
 */
import * as T from 'three';
import { boundBatch, boundSheet, boundSurface } from './visibility.js';
import { BOX, OUT, GRAD, SPH, basic, canvasTex, toon } from '../../../render/kit.js';

export const P = {
  ink:'#2a2c4a', wall:'#f1ede0', ivory:'#f2eee6', tile:'#ded9cb', frame:'#505663',
  stone:'#b5b1a9', dark:'#626269', wood:'#986644', brass:'#d5b16b', metal:'#b3bec1',
  blue:'#264876', green:'#246257', glow:'#fff6dc', burgundy:'#a34d43',
};
export const SIDE=Math.PI/2;
// 描邊另存一份。鏡頭切開前景時，描邊要比實體多切一截，才不會露出深色的內側。
// 玩家的描邊仍用原本的 OUT，不受影響。
export const EDGE=OUT.clone();
const white=toon('#ffffff');
const light=toon('#fff6dc',{emissive:'#ffe7ae',emissiveIntensity:.54});
const glass=toon('#b6dfeb',{transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide});
const footprint=basic({color:'#32293d',transparent:true,vertexColors:true,depthWrite:false});
const unlit=basic({vertexColors:true});
// 相同的色票在窗格、扶手和門框反覆使用。只轉換一次，再寫進各樓層自己的顏色陣列。
const palette=new Map();
function swatch(c){
  if(typeof c!=='string')return color.set(c);
  let value=palette.get(c);
  if(!value)palette.set(c,value=new T.Color(c));
  return value;
}
const types={box:BOX,ball:SPH,pipe:new T.CylinderGeometry(.5,.5,1,10),
  disc:new T.CylinderGeometry(.5,.5,1,18),oct:new T.CylinderGeometry(.5,.5,1,8),
  pot:new T.CylinderGeometry(.5,.335,1,10),leaf:new T.OctahedronGeometry(.5)};
const tileMaterials=new Map();
// 常見地材與標示各併成一張 1024×512 圖版。四邊保留邊界，遠處也不會吃到鄰圖。
// [圖版、橫向起點、縱向起點、區塊寬、高]
const sheets={
  地坪walk:[0,0,0,256,256],地坪hall:[0,256,0,256,256],
  地坪roof:[0,512,0,256,256],地坪steel:[0,768,0,256,256],
  車道混凝土:[0,0,256,256,256],淺色木紋:[0,256,256,256,256],
  陶壁前回紋:[0,512,256,256,256],車道斜紋:[0,768,256,128,128],
  中庭牆面小口磚:[0,896,256,128,128],電梯口圖章:[0,768,384,256,128],
  樓層索引:[1,0,0,768,288],洽公資料插圖:[1,0,288,448,224],
  外廊書畫:[1,448,288,448,224],八角地紋:[1,768,0,256,256],
  中庭灰磚:[1,896,288,128,128],飲料小樣:[1,896,416,128,96],
  // 沿用陶壁的底磚畫布，右側排兩列小海報和兩列餐盤。原本的底磚仍是 384 × 496。
  陶壁底磚:[2,0,0,392,504],環廊海報:[2,392,0,632,340],許願餐盤:[2,392,340,632,172],
};
const atlases=[];
function addArtwork(cell,w,h,draw){
  const [id,x,y,width,height]=cell,pad=4;
  if(!atlases[id]){
    const art=[];
    const map=canvasTex(1024,512,g=>{
      for(const item of art)item(g);
    });
    atlases[id]={art,mat:new T.MeshToonMaterial({map,gradientMap:GRAD,side:T.DoubleSide})};
  }
  const a=atlases[id],W=width-2*pad,H=height-2*pad;
  a.art.push(g=>{
    g.save();g.beginPath();g.rect(x,y,width,height);g.clip();
    g.translate(x+pad,y+pad);g.scale(W/w,H/h);draw(g,w,h);g.restore();
    const l=x+pad,t=y+pad,v=g.canvas;
    g.drawImage(v,l,t,1,H,x,t,pad,H);
    g.drawImage(v,l+W-1,t,1,H,l+W,t,pad,H);
    g.drawImage(v,x,t,width,1,x,y,width,pad);
    g.drawImage(v,x,t+H-1,width,1,x,t+H,width,pad);
  });
  a.dirty=true;
  return {atlas:a.mat,u:(x+pad+.25)/1024,v:1-(y+height-pad-.25)/512,w:(W-.5)/1024,h:(H-.5)/512};
}
export function surface(id,w,h,draw,lit=true,repeat=false){
  if(!tileMaterials.has(id)&&sheets[id])tileMaterials.set(id,addArtwork(sheets[id],w,h,draw));
  if(!tileMaterials.has(id)){
    const map=canvasTex(w,h,draw,repeat?[1,1]:undefined);
    const mat=lit?new T.MeshToonMaterial({map,gradientMap:GRAD,side:T.DoubleSide}):basic({map,side:T.DoubleSide});
    tileMaterials.set(id,mat);
  }
  return tileMaterials.get(id);
}

// 使用同一組中文字；每個字只佔一格，門牌、吊牌和電梯顯示不用各建貼圖。
const letters=new Map();
// 目前約 270 個不同字形，每字仍用 48 像素。先共用一張，日後超過才另起一頁。
const grid=48, columns=25, rows=11, pageSize=columns*rows;
// 預排只利用第一頁的空格，不另開貼圖。實際門牌若出現新字，text() 照常追加、更新或分頁。
function reserveLetters(text){
  const extra=new Set();
  for(const ch of text)if(ch.trim()&&!letters.has(ch))extra.add(ch);
  if(letters.size+extra.size>pageSize)return;
  for(const ch of extra)letters.set(ch,letters.size);
}
let directory;
export function registerDirectory(read){
  directory=read;
}
function lettering(index){
  const key='字版'+index;
  if(!tileMaterials.has(key)){
    const map=canvasTex(grid*columns,grid*rows,g=>{
      // 共用字版只在新增門牌時重畫，優先用可立即描繪的本機繁中字型，
      // 避免先進樓和稍後換層時，同一張牌因網路字型分批到達而改變字形。
      g.font='700 40px "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", "Noto Sans TC", sans-serif';
      g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
      letters.forEach((i,ch)=>{
        if(Math.floor(i/pageSize)!==index)return;
        g.fillText(ch,(i%columns+.5)*grid,(Math.floor(i/columns)%rows+.5)*grid+1,43);
      });
    });
    tileMaterials.set(key,basic({map,vertexColors:true,alphaTest:.068,transparent:true,depthWrite:false,side:T.FrontSide}));
  }
  return tileMaterials.get(key);
}
const Y=new T.Vector3(0,1,0);
const center=new T.Vector3(),size=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),color=new T.Color();
const euler=new T.Euler(),spin=new T.Quaternion();
// 門牌和窗格反覆使用同一朝向，直接共用四個方向的旋轉值。
const turns=[0,SIDE,-SIDE,Math.PI].map(y=>new T.Quaternion().setFromEuler(euler.set(0,y,0,'YXZ')));
function rotation(x,y,z){
  if(!x&&!z){
    if(!y)return turns[0];
    if(y===SIDE)return turns[1];
    if(y===-SIDE)return turns[2];
    if(y===Math.PI)return turns[3];
  }
  return spin.setFromEuler(euler.set(x,y,z,'YXZ'));
}
const normal=new T.Vector3();
const vtx=[[-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0]];

export class Fabric {
  constructor(name){
    this.group=new T.Group();
    this.group.name=name;
    this.series=new Map();
    this.sheets=new Map();
    this.bodies=[];
    this.sight=[];
    this.overhangs=[];
    this.stations=[];
    this.lettersAtStart=letters.size;
  }
  // 留給可行走範圍的實體，也阻擋鏡頭。薄玻璃可另設只擋行走。
  solid(x,z,w,d,h=3.8,lo=0,eye=true){
    const rect={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2};
    this.bodies.push(rect);
    if(eye)this.sight.push({...rect,lo,hi:lo+h});
    return rect;
  }
  screen(x,z,w,d,h=3.8,lo=0){
    this.sight.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,lo,hi:lo+h});
  }
  overhang(x,z,w,d,lo){
    this.overhangs.push({x,z,hx:w*.5,hz:d*.5,lo});
  }
  add(type,x,y,z,w,h,d,c,out=0,ry=0,rx=0,rz=0,quaternion=null){
    const mat=c==='light'?light:c==='glass'?glass:white;
    const key=type+mat.id;
    if(!this.series.has(key))this.series.set(key,{geo:types[type],mat,parts:[]});
    const batch=this.series.get(key);
    const flat=!quaternion&&!ry&&!rx&&!rz;
    const q=flat?null:quaternion||rotation(rx,ry,rz);
    const matrix=new T.Matrix4();
    if(flat)matrix.makeScale(w,h,d).setPosition(x,y,z);
    else matrix.compose(center.set(x,y,z),q,size.set(w,h,d));
    batch.parts.push([matrix,mat===white?c:null]);
    // 玻璃只描實體窗框。背面描邊材質本身不透明，包住整片玻璃會擋住窗後。
    if(out>0&&mat!==glass){
      const k=type+EDGE.id;
      if(!this.series.has(k))this.series.set(k,{geo:types[type],mat:EDGE,parts:[]});
      const r=Math.min(out,Math.min(w,h,d)*.098)*2;
      const edge=new T.Matrix4();
      if(flat)edge.makeScale(w+r,h+r,d+r).setPosition(x,y,z);
      else edge.compose(center,q,size.set(w+r,h+r,d+r));
      this.series.get(k).parts.push([edge,null]);
    }
  }
  // 錦鯉與飲料罐各自沿用同形狀的批次。互動時只重寫該種構件中連續的一小段。
  movingParts(type,add){
    const key=type+white.id;
    const first=this.series.get(key)?.parts.length||0;
    add();
    const batch=this.series.get(key);
    const end=batch.parts.length;
    return batch.motion={first,end,active:false,matrices:new Float32Array((end-first)*16)};
  }
  box(...args){this.add('box',...args);}
  // 僅登記本次加上的一塊不透明白底實體。遮擋使用合批後的真實尺寸和位置。
  cover(side,add){
    const key='box'+white.id,i=this.series.get(key)?.parts.length??0;
    add();
    const batch=this.series.get(key);
    if(!side||batch?.parts.length!==i+1)return;
    if(side==='wing'||side==='deck'||side==='floor'){
      const upper=batch.upper??={wings:[],decks:[]};
      if(side==='wing')upper.wings.push({side,i});
      else upper.decks.push({side:'deck',i});
      if(side!=='floor')return;
    }
    if(side==='entry')(batch.entry??=[]).push({side:'front',i});
    else (batch.covers??=[]).push({side,i});
  }
  wall(x,z,w,d,height=3.8,c=P.wall,out=.023){
    this.box(x,height/2,z,w,height,d,c,out);
    this.solid(x,z,w,d,height);
  }
  rod(x,y,z,x2,y2,z2,r,c,out=0){
    a.set(x2-x,y2-y,z2-z);
    const len=a.length();
    if(len<.0001)return;
    const q=new T.Quaternion().setFromUnitVectors(Y,a.normalize());
    this.add('pipe',(x+x2)/2,(y+y2)/2,(z+z2)/2,2*r,len,2*r,c,out,0,0,0,q);
  }
  // 圖案、格磚與文字只佔單面，每批共用貼圖並保留各自的貼圖座標。
  quad(x,y,z,w,h,material,ry=0,rx=0,uv=[0,0,1,1],tint='#ffffff'){
    if(material.atlas){
      // 只有越過整個貼圖格的平面才裁開，字版與單面圖案不需要每幀運算。
      const m=material,[u0,v0,u1,v1]=uv;
      const c=Math.cos(ry),s=Math.sin(ry),sin=Math.sin(rx),cos=Math.cos(rx);
      for(let i=Math.floor(u0);i<u1-1e-8;i++)for(let j=Math.floor(v0);j<v1-1e-8;j++){
        const l=Math.max(i,u0),r=Math.min(i+1,u1),b=Math.max(j,v0),t=Math.min(j+1,v1);
        const sw=w/(u1-u0),sh=h/(v1-v0);
        const a=(l+r-u0-u1)*sw*.5,d=(t+b-v0-v1)*sh*.5;
        this.quad(x+c*a+s*sin*d,y+cos*d,z-s*a+c*sin*d,(r-l)*sw,(t-b)*sh,m.atlas,ry,rx,
          [m.u+(l-i)*m.w,m.v+(b-j)*m.h,m.u+(r-i)*m.w,m.v+(t-j)*m.h],tint);
      }
      return;
    }
    const mat=typeof material==='string'?unlit:material;
    const {points,normals,tex,colors,index}=this.paints(mat);
    const offset=points.length/3;
    const color=colors&&swatch(typeof material==='string'?material:tint);
    const q=rotation(rx,ry,0);
    if(normals)normal.set(0,0,1).applyQuaternion(q);
    for(let i=0;i<4;i++){
      b.set(vtx[i][0]*w,vtx[i][1]*h,0).applyQuaternion(q);
      points.push(x+b.x,y+b.y,z+b.z);
      if(normals)normals.push(normal.x,normal.y,normal.z);
      if(colors)colors.push(color.r,color.g,color.b);
    }
    if(tex)tex.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]);
    index.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
  }
  // 小物和地面相接處用一圈頂點透明度。只在建樓時寫入，地磚的格線在邊緣仍然連著。
  // 全層同一批次，保留原本室內燈，不建立會逐幀更新的陰影圖。
  contact(x,z,w,d,edge=.13,alpha=.23,y=.004,round=false){
    const {points,colors,index}=this.contacts??={points:[],colors:[],index:[]};
    const start=points.length/3;
    for(const spread of [0,edge]){
      const a=w*.5+spread,c=d*.5+spread,t=round?.586*Math.min(a,c):Math.min(.04,a*.3,c*.3)+spread*.53;
      for(const [px,pz] of [[t-a,-c],[-a,t-c],[-a,c-t],[t-a,c],[a-t,c],[a,c-t],[a,t-c],[a-t,-c]]){
        points.push(x+px,y,z+pz);colors.push(1,1,1,spread?0:alpha);
      }
    }
    for(let k=1;k<7;k++)index.push(start,start+k,start+k+1);
    for(let k=0;k<8;k++){
      const a=start+k,c=start+(k+1)%8;
      index.push(a,a+8,c+8,a,c+8,c);
    }
  }
  // 杯口與淺碟接到現成的純色網格，只畫看得見的上表面。
  paintsFlat(){return this.paints(unlit);}
  // 平塗的異形飾面，例如八角窗的斜接。點的順序為從正面逆時針。
  panel(c,vertices){
    const {points,colors,index}=this.paintsFlat();
    const offset=points.length/3;color.set(c);
    for(const point of vertices){
      points.push(...point);colors.push(color.r,color.g,color.b);
    }
    for(let i=1;i<vertices.length-1;i++)index.push(offset,offset+i,offset+i+1);
  }
  top(x,y,z,r,c,segments=10,depth=r){
    const {points,colors,index}=this.paintsFlat();
    const first=points.length/3,color=swatch(c);
    for(let i=0;i<segments;i++){
      const angle=i*Math.PI*2/segments;
      points.push(x+r*Math.sin(angle),y,z+depth*Math.cos(angle));
      colors.push(color.r,color.g,color.b);
    }
    for(let i=1;i<segments-1;i++)index.push(first,first+i,first+i+1);
  }
  paints(mat){
    // 色塊和文字不用光照，地坪與壁面依貼圖著色。僅製作材質會讀取的欄位。
    if(!this.sheets.has(mat))this.sheets.set(mat,{
      points:[],index:[],normals:mat.isMeshBasicMaterial&&!mat.envMap?null:[],
      tex:mat.map?[]:null,colors:mat.vertexColors?[]:null,
    });
    return this.sheets.get(mat);
  }
  // 樓層內已有的色塊批次。只有接近或離開電梯才更新燈號的四個頂點。
  lamp(x,y,z,w,h,ry,id){
    this.quad(x,y,z,w,h,'#45515b',ry);
    const list=this.sheets.get(unlit);
    (list.lamps??=[]).push({id,start:list.colors.length/3-4});
  }
  floor(x,z,w,d,mat,size=1,y=0){
    this.quad(x,y,z,w,d,mat,0,-SIDE,[(x-w/2)/size,(-z-d/2)/size,(x+w/2)/size,(-z+d/2)/size]);
  }
  text(str,x,y,z,maxWidth,h,ry=0,c='#fffdf5',rx=0){
    const chars=[...str];
    const widths=chars.map(ch=>/[ -~]/.test(ch)?.63:1);
    const s=Math.min(h,maxWidth/widths.reduce((a,b)=>a+b,0));
    const m=widths.reduce((a,b)=>a+b*s,0);
    let dx=-m/2;
    for(let j=0;j<chars.length;j++){
      const ch=chars[j],cw=widths[j]*s;
      if(ch.trim()){
        if(!letters.has(ch))letters.set(ch,letters.size);
        const i=letters.get(ch),u=(i%columns)/columns,v=1-(1+Math.floor(i/columns)%rows)/rows;
        const px=dx+cw/2;
        this.quad(x+px*Math.cos(ry),y,z-px*Math.sin(ry),s,s,lettering(Math.floor(i/pageSize)),ry,rx,
          [u+.0007,v+.0014,u+1/columns-.0007,v+1/rows-.0014],c);
      }
      dx+=cw;
    }
  }
  sign(str,x,y,z,w,h,ry=0,base=P.green,ink='#fffdf7'){
    this.box(x,y,z,w,h,.088,base,.009,ry);
    if(y-h/2>1.87){
      const a=Math.abs(Math.cos(ry)),c=Math.abs(Math.sin(ry));
      this.overhang(x,z,w*a+.088*c,w*c+.088*a,y-h/2);
    }
    this.text(str,x+.052*Math.sin(ry),y,z+.052*Math.cos(ry),w-.09,h*.86,ry,ink);
  }
  *prepareArt(){
    for(const a of atlases)if(a?.dirty){
      a.mat.map.redraw();a.dirty=false;
      yield;
    }
    if(directory&&this.lettersAtStart<letters.size){
      reserveLetters(directory());
      directory=null;
    }
    while(this.lettersAtStart<letters.size){
      const index=Math.floor(this.lettersAtStart/pageSize);
      lettering(index).map.redraw();
      this.lettersAtStart=Math.min(letters.size,(index+1)*pageSize);
      yield;
    }
  }
  finish(){
    // 走樓梯時可在當下完成，其餘入口利用關幕時間先處理圖案。
    if(this.lettersAtStart<letters.size||atlases.some(a=>a?.dirty)){
      const art=this.prepareArt();
      while(!art.next().done){/* 補完這一層 */}
    }
    for(const mesh of this.group.children)boundSurface(mesh);
    for(const {geo,mat,parts,motion,covers,entry,upper} of this.series.values()){
      const inst=new T.InstancedMesh(geo,mat,parts.length);
      parts.forEach(([matrix,c],i)=>{
        inst.setMatrixAt(i,matrix);
        if(c)inst.setColorAt(i,swatch(c));
      });
      boundBatch(inst,motion);
      if(covers)this.group.userData.covers={child:this.group.children.length,id:inst.id,parts:covers,entry,upper};
      // 固定在樓層原點的網格不逐幀重算局部矩陣。樓層、梯段、游魚和燈號仍可更新。
      inst.matrixAutoUpdate=false;
      inst.frustumCulled=false;
      this.group.add(inst);
    }
    for(const [mat,data] of this.sheets){
      const g=new T.BufferGeometry();
      for(const [key,array,size] of [['position',data.points,3],['normal',data.normals,3],['uv',data.tex,2],['color',data.colors,3]])
        if(array)g.setAttribute(key,new T.Float32BufferAttribute(array,size));
      g.setIndex(data.index);
      if(data.lamps)this.lamps={list:data.lamps,attr:g.getAttribute('color'),active:null};
      const mesh=new T.Mesh(g,mat);
      mesh.matrixAutoUpdate=false;
      boundSheet(mesh);this.group.add(mesh);
    }
    if(this.contacts){
      const {points,colors,index}=this.contacts,field=new T.BufferGeometry();
      field.setAttribute('position',new T.Float32BufferAttribute(points,3));
      field.setAttribute('color',new T.Float32BufferAttribute(colors,4));
      field.setIndex(index);
      const patch=new T.Mesh(field,footprint);
      patch.matrixAutoUpdate=false;
      patch.name='地面接觸';boundSheet(patch);this.group.add(patch);this.contacts=null;
    }
    this.series.clear();
    this.sheets.clear();
    return this;
  }
}
