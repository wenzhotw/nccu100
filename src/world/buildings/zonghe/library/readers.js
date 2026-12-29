import * as T from 'three';
import {buildToyGeometry} from '../../../../actors/toy/build.js';
import {toyLook} from '../../../../actors/toy/looks.js';
import {toyLib} from '../../../../actors/toy/parts.js';
import {OUT,toon} from '../../../../render/kit.js';
import {Batch} from '../../../batch.js';
import {Surfaces} from './textures.js';
import {studyProp} from './study-props.js';
import {assignThoughts} from './thoughts.js';
import {studentBag} from './student-bags.js';
import {simpleFigure} from './staff.js';

const hair=['side1','bob','long1','short2','short3','updo','bowl','long2','side2','short1','curly','buzz'];
const colors=['#4979a4','#cd7755','#568679','#875f7e','#6c789e','#c99b47','#b34f57','#5889a4','#e6d8c1','#526381','#6e8762','#8882aa'];
const hairTones=['#423133','#594237','#342c35','#845745','#413a45','#2b2c38','#50352e','#644444'];
const skin=['#ffdcc3','#f7c7ab','#ffdfc7','#eab28e','#ffdac2','#f3c6a7','#d69772'];
const outfits=['crew','hood','tee','shirt','stripe','shirtS'];
const avatarMat=toon('#ffffff',{vertexColors:true});
const v=(...p)=>new T.Vector3(...p),clamp=(t)=>Math.min(1,Math.max(0,t));
const palette=Float32Array.from({length:256},(_,i)=>new T.Color().setRGB(i/255,0,0).convertSRGBToLinear().r);
const cache=new Map(),details=new Map(),inUse=new Set();
// 按原公仔的支點轉動各段。沿用原來的骨骼長度與每個頂點的兩個權重。
const joint=(pivot,where,rx,ry=0,rz=0)=>new T.Matrix4()
  .makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(where)
  .multiply(new T.Matrix4().makeTranslation(-pivot.x,-pivot.y,-pivot.z));
function readingPose(seat,id){
  const {seatY,deskY,task,kind}=seat;
  const sofa=kind==='sofa',book=task==='book',high=kind==='window',delta=id%3-1;
  const hips=v(0,seatY+(sofa?.066:.062),sofa?.225:high?.122:.106);
  const body=joint(v(0,.33,0),hips,sofa?-.095:.025+.013*delta);
  const headPos=v(0,.99,0).applyMatrix4(body);
  const nod=(task==='pc'?.107:book?.284:.194)+(id%4)*.013;
  const head=new T.Matrix4().makeRotationFromEuler(new T.Euler(nod,.05*(id%5-2),delta*.038,'YXZ'));
  head.scale(v(.95,.95,.95)).setPosition(headPos).multiply(new T.Matrix4().makeTranslation(0,-.99,0));
  const joints={body,head};
  for(const s of [-1,1]){
    const side=s<0?'L':'R',pelvis=v(s*.085,.33,0),knee=v(s*.085,.203,0);
    const leg=joint(pelvis,pelvis.clone().applyMatrix4(body),-1.506+.014*s*delta);
    joints['leg'+side]=leg;
    joints['shin'+side]=joint(knee,knee.clone().applyMatrix4(leg),-.286+.068*s*delta+.018*(id%4),s*.062);
    const shoulder=v(s*.21,.65,0),elbow=v(s*.21,.558,0);
    const arm=joint(shoulder,shoulder.clone().applyMatrix4(body),sofa?-.89:high?-1.35:-1.07,-s*.076);
    const elbowPos=elbow.clone().applyMatrix4(arm);
    const handY=deskY+(sofa?.035:book?.066:.061)+s*.004*delta;
    const bend=-Math.acos(T.MathUtils.clamp((elbowPos.y-handY)/.152,-1,1));
    joints['arm'+side]=arm;
    joints['fore'+side]=joint(elbow,elbowPos,bend,-s*(book?.265:.496));
  }
  // 閉眼與說話的替用表情收在頭部內。
  const off=new T.Matrix4().makeScale(0,0,0).setPosition(headPos);
  return toyLib().bones.map(name=>joints[name]??(name==='eyes2'||name==='mouth2'?off:head));
}
function seated(seat,lod=1){
  const {seed,task,seatY,kind}=seat;
  const id=seed%32,key=[kind,seatY,task,id,lod].join('/');
  const pool=lod?cache:details;
  if(pool.has(key))return pool.get(key);
  const style=hair[(id*7+3)%hair.length];
  const look=toyLook('study'+id,{top:colors[(id*5+Math.floor(id/4))%colors.length],skin:skin[id%skin.length],
    hair:hairTones[(id*5+2)%hairTones.length],pants:['#3d4862','#575467','#74584d','#415976'][id%4],glasses:id%5===1?'#35364c':null,rect:id%2===0});
  look.parts[0]='head.'+style;look.parts[1]='face.'+(['bob','long1','long2','updo'].includes(style)?'b':id%4?'a':'c');
  look.parts[2]='top.'+outfits[(id*5+Math.floor(id/6))%outfits.length];
  if(!toyLib())return simpleFigure(look,seat);
  const src=buildToyGeometry(look,lod),{position,skinIndex,skinWeight,color,normal}=src.attributes;
  const joints=readingPose(seat,id);
  const N=position.count,pos=new Float32Array(3*N),rgb=new Uint8Array(pos.length);
  const p=v(),q=v(),temp=v(),n=v(),normals=new Float32Array(pos.length);
  for(let i=0;i<N;i++){
    const a=skinIndex.getX(i),b=skinIndex.getY(i),mix=1-skinWeight.getX(i);
    p.fromBufferAttribute(position,i);q.copy(p).applyMatrix4(joints[a]);
    n.set(normal.getX(i),normal.getY(i),normal.getZ(i));
    temp.copy(n).transformDirection(joints[a]);
    if(mix>0&&a!==b){
      q.lerp(p.applyMatrix4(joints[b]),mix);
      temp.lerp(n.transformDirection(joints[b]),mix).normalize();
    }
    q.toArray(pos,i*3);temp.toArray(normals,i*3);
    const ao=.76+.24*color.array[4*i+3]/255;
    for(let j=0;j<3;j++)rgb[i*3+j]=Math.round(255*palette[color.array[i*4+j]]*ao);
  }
  const geo=new T.BufferGeometry();geo.setIndex(src.index);
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('color',new T.BufferAttribute(rgb,3,true));
  geo.setAttribute('normal',new T.BufferAttribute(normals,3));geo.computeBoundingSphere();
  const outline=new T.BufferGeometry(),line=pos.slice();
  for(let i=0;i<N;i++)if(skinWeight.array[4*i+2])for(let j=0;j<3;j++)line[3*i+j]+=.005*normals[3*i+j];
  outline.setAttribute('position',new T.BufferAttribute(line,3));outline.setIndex(geo.index);
  const result=[geo,outline];pool.set(key,result);return result
}
const light=new WeakMap();
// 只給俯瞰或十二公尺外的人物使用。相鄰頂點共用位置、法線與色彩。
function distant(geo){
  if(light.has(geo))return light.get(geo);
  const {position,color,normal}=geo.attributes,merge=new Map(),pos=[],rgb=[],nor=[],ids=[],idx=[],nums=[];
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    const key=Math.round(x*15)+Math.round(y*15)*64+Math.round(z*15)*4096;
    let n=merge.get(key);
    if(n===undefined){
      n=nums.length;merge.set(key,n);nums.push(0);
      pos.push(0,0,0);rgb.push(0,0,0);nor.push(0,0,0)
    }
    ids.push(n);nums[n]++;
    for(let j=0;j<3;j++){
      pos[n*3+j]+=position.array[i*3+j];nor[n*3+j]+=normal.array[i*3+j];rgb[n*3+j]+=color.array[i*3+j]
    }
  }
  for(let n=0;n<nums.length;n++){
    const k=n*3,scale=Math.hypot(nor[k],nor[k+1],nor[k+2])||1;
    for(let j=k;j<k+3;j++){pos[j]/=nums[n];rgb[j]/=nums[n];nor[j]/=scale}
  }
  const triangles=geo.index.array;
  for(let i=0;i<triangles.length;i+=3){
    const a=ids[triangles[i]],b=ids[triangles[i+1]],c=ids[triangles[i+2]];
    if(a!==b&&b!==c&&a!==c)idx.push(a,b,c)
  }
  const g=new T.BufferGeometry();g.setIndex(idx);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
  g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true));
  g.computeBoundingSphere();light.set(geo,g);return g;
}
export function fillSeats(room){
  if(room.readers)return;
  const props=new Batch(),surfaces=new Surfaces(),people=new T.Group();
  people.name='閱覽學生和桌面用品';room.group.add(people);room.readers=people;
  const seats=room.b.seats;
  assignThoughts(room);
  for(let i=0;i<seats.length;i++){
    const seat=seats[i],{x,z,a,kind}=seat;
    if(!seat.occupied)continue;
    seat.seed=(i*13+Math.floor(i/7)*5+(room.name==='1F'?8:room.name==='B1'?13:26))%137;
    seat.task=kind==='pc'?'pc':kind==='sofa'?'book':(seat.seed%7)<3?'laptop':'book';
    if((room.name==='1F'&&i===43)||(room.name==='2F'&&i===17))seat.task='laptop';
    if((room.name==='1F'&&i===46)||(room.name==='2F'&&i===20))seat.task='book';
    if(seat.bagSeat){
      const before=props.pos.length;
      studentBag(props,seat.bagSeat,seat.seed);
      seat.bagSeat.bagTriangles=(props.pos.length-before)/9;
    }
    studyProp(props,surfaces,seat);
    const [body,line]=seated(seat);
    const person=new T.Mesh(body,avatarMat),edge=new T.Mesh(line,OUT);
    person.position.set(x,0,z);person.rotation.y=a;person.add(edge);people.add(person);
    person.name=room.name+' 閱覽學生 '+(i+1);
    seat.body=person;seat.edge=edge;seat.full=body;seat.line=line;
    seat.far=toyLib()?distant(body):body;
  }
  props.build('閱讀用品',{parent:people,shadow:false});surfaces.finish(people);
}
const local=v();
export function readerDetail(library,floor,camera){
  const lib=toyLib();
  inUse.clear();
  for(const room of Object.values(library)){
    if(!room.group.visible||!room.readers)continue;
    for(const member of room.staff??[]){
      member.visible=floor!=='B1';
      if(member.visible)member.userData.setDetail(camera);
    }
    local.copy(camera.position);room.group.worldToLocal(local);
    const own=room.name===floor;
    const onFlight=camera.position.x>5.85&&camera.position.x<10&&camera.position.z<-.91&&camera.position.z>-6.39&&(camera.position.y>1.55&&camera.position.y<5.48||camera.position.y<1.48&&camera.position.y>-2.08);
    const lowerPair=floor==='B1'||room.name==='B1';
    room.readers.visible=own||!lowerPair||floor==='1F'||room.name==='1F';
    if(!room.readers.visible)continue;
    for(const seat of room.b.seats){
      if(!seat.occupied)continue;
      if(lib&&seat.full===seat.far){
        // 遠看版零件晚於入館才載入，原地換掉暫時的方塊人。
        seat.full.dispose();seat.line.dispose();
        [seat.full,seat.line]=seated(seat);
        seat.far=distant(seat.full);
      }
      const dist=(local.x-seat.x)**2+(local.z-seat.z)**2;
      // 相鄰樓層只有穿過中庭或梯井的視線能看見人。計算投影範圍時預留頭腳空間。
      let visible=own||onFlight;
      if(!visible){
        const plane=lowerPair?(room.name==='B1'?3.4:-.21):floor==='1F'?-.4:3.55;
        const t1=clamp((plane-local.y)/(.05-local.y)),t2=clamp((plane-local.y)/(1.76-local.y));
        const u=seat.x-local.x,w=seat.z-local.z;
        const x0=local.x+Math.min(t1*u,t2*u)-.61,x1=local.x+Math.max(t1*u,t2*u)+.61;
        const z0=local.z+Math.min(t1*w,t2*w)-.61,z1=local.z+Math.max(t1*w,t2*w)+.61;
        visible=lowerPair?(room.name==='B1'?x0<=-4.75&&x1>=-6.55&&z0<=-5.76&&z1>=-10.10:
          x0<=7.73&&x1>=5.93&&z0<=-1.21&&z1>=-5.55):x0<=4.9&&x1>=-4.9&&z0<=3.9&&z1>=-5.3||x0<=10&&x1>=8&&z0<=-.9&&z1>=-6.4
      }
      seat.body.visible=visible;
      seat.edge.visible=dist<38&&!camera.isOrthographicCamera;
      if(lib?.near&&visible&&dist<10&&seat.edge.visible){
        const [body,line]=seated(seat,0);
        inUse.add(body);
        seat.body.geometry=body;seat.edge.geometry=line
      }else{
        seat.body.geometry=(camera.isOrthographicCamera?camera.zoom<2.2:dist>144)?seat.far:seat.full;
        seat.edge.geometry=seat.line
      }
    }
  }
  // 保留附近剛看過的幾人，走遍三層時不會累積整館的近看版。
  if(details.size>8)for(const [key,[body,line]] of details){
    if(inUse.has(body))continue;
    body.dispose();line.dispose();details.delete(key);
    if(details.size<=8)break;
  }
}
