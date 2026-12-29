import * as T from 'three';
import {toyLook} from '../../../../actors/toy/looks.js';
import {toyLib} from '../../../../actors/toy/parts.js';
import {buildToyGeometry} from '../../../../actors/toy/build.js';
import {OUT,toon} from '../../../../render/kit.js';
import {Batch} from '../../../batch.js';

const staff=[
  {name:'盤髮圓框眼鏡館員',x:13.995,height:1.5,style:'updo',shirt:'shirt',
    hair:'#3b3036',glasses:'#64373c',skin:'#ffdbc1',top:'#287b75',tilt:.045,wave:true},
  {name:'栗色短髮館員',x:15.45,height:1.46,style:'bob',shirt:'crew',
    hair:'#764634',skin:'#f8c7aa',top:'#cc6150',tilt:-.065,wave:false}
];
const paint=toon('#ffffff',{vertexColors:true});
const palette=Float32Array.from({length:256},(_,i)=>new T.Color().setRGB(i/255,0,0).convertSRGBToLinear().r);

// 舊角色模式、網路延遲或瀏覽器無法解壓時，仍保留在座的學生與館員。
// 這些方塊人使用同一組座標，切換公仔不需更動碰撞或重建座位。
export function simpleFigure(look,seat){
  const {TOP,HAIR,SKIN,PANTS,SHOE,GLASS}=look.palette;
  const b=new Batch(),z=seat?.kind==='sofa'?.19:seat?.09:0;
  const hip=seat?seat.seatY+.058:.385;
  const box=(x,y,d,w,h,l,c,out=.008)=>b.box([x,hip+y,z+d],[1,0],w,h,l,c,out);
  box(0,.186,0,.338,.345,.215,TOP);
  box(0,.615,.019,.476,.467,.423,SKIN);
  box(0,.805,.005,.514,.144,.471,HAIR);
  box(0,.62,-.167,.491,.316,.115,HAIR);
  if(look.parts[0]==='head.updo')box(0,.891,-.142,.203,.166,.174,HAIR);
  for(const side of [-1,1]){
    box(side*.099,.58,.233,.036,.064,.014,'#312b3a',0);
    if(look.parts.some(p=>p.startsWith('glasses.')))box(side*.1,.647,.237,.175,.018,.018,GLASS,0);
    box(side*.24,.685,-.005,.041,.195,.379,HAIR);
    box(side*.089,0,seat?.1:0,.141,.108,seat?.286:.14,PANTS);
    box(side*.089,seat?-.067:-.155,seat?.199:0,.115,seat?.14:.279,.123,PANTS);
    box(side*.089,seat?-.155:-.332,seat?.239:.031,.144,.091,.177,SHOE);
    const hand=seat?seat.deskY+.056-hip:.089;
    box(side*.214,.223,.025,.103,.21,.12,TOP);
    b.beam([side*.214,hip+.163,z+.045],[side*.176,hip+hand,z+.214],.09,.095,TOP,.006);
    box(side*.176,hand,.232,.091,.083,.092,SKIN);
  }
  box(0,.484,.234,.077,.015,.014,'#a95153',0);
  return b.build('簡化人物',{parent:new T.Group(),shadow:false}).children.map(m=>m.geometry);
}

function pivot(x,y,rx,rz){
  return new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,0,rz))
    .setPosition(x,y,0).multiply(new T.Matrix4().makeTranslation(-x,-y,0));
}
function standingPose({tilt,wave}){
  const rest=new T.Matrix4(),head=pivot(0,.99,-.022,tilt);
  const hide=new T.Matrix4().makeScale(0,0,0).setPosition(0,.99,0);
  const joints={head,hair:head,eyes:head,brows:head,mouth:head,eyes2:hide,mouth2:hide};
  for(const side of [-1,1]){
    const suffix=side<0?'L':'R',x=side*.205,greet=wave&&side<0;
    const arm=pivot(x,.64,greet?.21:-.24,greet?-1.5:side*.136);
    joints['arm'+suffix]=arm;
    joints['fore'+suffix]=arm.clone().multiply(pivot(x,.55,greet?.28:-.53,greet?-1.04:0));
  }
  return toyLib().bones.map(b=>joints[b]||rest);
}

// 館員固定站在櫃台後。於建模時套用原公仔雙骨權重，保留臉部與細鏡框的描邊遮罩。
function librarian(person,lod){
  const {style,shirt,hair,glasses,skin,top}=person;
  const look=toyLook('library-'+style,{hair,glasses,rect:false,skin,top,pants:'#42405a',shoe:'#6a4238'});
  look.parts.splice(0,3,'head.'+style,'face.b','top.'+shirt);
  look.headScale=.91;
  const [body,outline]=lod===2?simpleFigure(look):standingFigure(look,person,lod);
  outline.computeBoundingBox();
  const {min,max}=outline.boundingBox;
  const scale=person.height/(max.y-min.y);
  return {body,outline,scale,y:-min.y*scale};
}

function standingFigure(look,person,lod){
  const src=buildToyGeometry(look,lod);
  const {position,normal,color,skinIndex,skinWeight}=src.attributes,pose=standingPose(person);
  const pos=new Float32Array(position.count*3),normals=new Float32Array(pos.length);
  const shell=new Float32Array(pos.length),rgb=new Uint8Array(pos.length);
  const p=new T.Vector3(),n=new T.Vector3(),q=new T.Vector3();
  for(let i=0;i<position.count;i++){
    const a=pose[skinIndex.getX(i)],b=pose[skinIndex.getY(i)],mix=skinWeight.getY(i);
    p.fromBufferAttribute(position,i).applyMatrix4(a);
    n.fromBufferAttribute(normal,i).transformDirection(a);
    if(mix>0&&a!==b){
      p.lerp(q.fromBufferAttribute(position,i).applyMatrix4(b),mix);
      n.lerp(q.fromBufferAttribute(normal,i).transformDirection(b),mix).normalize();
    }
    p.toArray(pos,3*i);
    n.toArray(normals,3*i);
    p.addScaledVector(n,.006*skinWeight.getZ(i)).toArray(shell,3*i);
    const ao=.76+.24*color.getW(i);
    for(let j=0;j<3;j++)rgb[3*i+j]=Math.round(255*palette[color.array[4*i+j]]*ao);
  }
  const body=new T.BufferGeometry(),outline=new T.BufferGeometry();
  body.setIndex(src.index);
  body.setAttribute('position',new T.BufferAttribute(pos,3));
  body.setAttribute('normal',new T.BufferAttribute(normals,3));
  body.setAttribute('color',new T.BufferAttribute(rgb,3,true));
  outline.setIndex(src.index);
  outline.setAttribute('position',new T.BufferAttribute(shell,3));
  return [body,outline];
}

function member(person){
  const versions=[];
  let current=toyLib()?1:2;
  const first=versions[current]=librarian(person,current);
  const figure=new T.Mesh(first.body,paint);
  figure.add(new T.Mesh(first.outline,OUT));
  figure.name=person.name;
  figure.scale.setScalar(first.scale);
  figure.position.set(person.x,first.y,3.785);
  figure.rotation.y=Math.PI;
  figure.userData.setDetail=camera=>{
    const near=!camera.isOrthographicCamera&&camera.position.distanceToSquared(figure.position)<39;
    const lib=toyLib(),lod=lib?(near&&lib.near?0:1):2;
    figure.children[0].visible=near;
    if(current===lod)return;
    const next=versions[lod]??=librarian(person,lod);
    figure.geometry=next.body;
    figure.children[0].geometry=next.outline;
    figure.scale.setScalar(next.scale);
    figure.position.y=next.y;
    current=lod;
  };
  return figure;
}

export function addStaff(room){
  return staff.map(person=>{
    const figure=member(person),{x,z}=figure.position,radius=.37;
    room.group.add(figure);
    room.b.index({x,z,radius},x-radius,z-radius,x+radius,z+radius);
    room.b.solid(x,z,1,0,.7,.65,0,person.height);
    return figure;
  });
}
