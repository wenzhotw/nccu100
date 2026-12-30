// 風雩樓外觀：穿廊、側廊、低層入口、西側正立面與階梯、練舞鏡牆。
import {ivory,namedFace,rim,signs,slate,stone} from '../../west-kit.js';
import {faces} from './faces.js';

// 依政大記憶網紀錄，朝網球場的低層有一排供練舞用的鏡牆。用平塗色塊表達玻璃。
export function fengyu(k,b,p){
 const [F,low,side,back]=['passage','lowEntrance','side','mirrorWall'].map(name=>namedFace(k,b,faces[name]));
 const teal='#5fae9f',cap='#5e9a62',post='#8a8f86',pale='#efece5';
 for(const f of [F,side]){
  const {B,P,w,h}=f,gap=w/6;
  B(0,h-.235,.071,w+.16,.506,.338,'#c9c4b8',.029);
  for(let i=-2.5;i<=2.5;i++)for(const y of [4.49,7.01])P(i*gap,y,.036,gap-.259,1.86,p.glass(4,pale,'#8fb0bf'));
  for(const y of [3.24,5.82])B(0,y,.101,w,.25,.522,pale,.017);
  for(let i=-3;i<=3;i++)B(i*gap,h/2,.142,.213,h-.23,.292,pale,.013);
  for(let i=-2.5;i<=2.5;i++)P(i*gap,1.63,.035,gap-.252,2.43,Math.abs(i)===1.5?p.door:p.glass(3,stone))
 }
 // 保留白模標示的兩棟間狹長穿廊。四維堂後牆與前棟接合，入口另轉向風雨走廊。
 F.B(0,3.077,1.11,18.8,.219,2.23,teal,.021,.036);
 F.A(0,.031,1.11,F.w,2.22,'#cfc8bb');
 side.B(-5.59,2.955,1.04,9.22,.21,2.13,cap,.018,.042);
 side.A(-5.59,.031,1.04,9.22,2.13,'#c8c2b6');
 for(const u of [-9.94,-7.11,-4.28,-1.45]){
  side.B(u,1.459,1.861,.168,2.911,.168,post,.015);side.W(u,1.861,.18,.18)
 }
 const {B,P,W,w,h}=low;
 B(0,h/2,.134,w,h,.309,ivory,.022);
 B(0,h-.207,.26,w+.16,.466,.413,'#c9c4b8',.02);
 P(0,1.464,.319,w-.55,2.732,p.door);
 B(0,3.015,1.066,w+.43,.245,1.839,teal,.021,.058);
 B(0,2.918,1.966,w+.47,.179,.123,'#337d71',.01);
 for(const sign of signs){
  B(sign*(w/2-.182),1.45,1.737,.162,2.9,.162,post,.014);
  W(sign*(w/2-.182),1.737,.18,.18)
 }
 low.A(0,.032,1.78,w,3.573,'#cfc8bb');
 // 2023 年 3 月由風雨走廊對面所見。淺黃丁掛磚、棕字和挑高格窗同在西立面。
 const front=namedFace(k,b,faces.westEntrance),sand='#ddc7a7',top=front.h,offset=-.086;
 const brick=p.make('風雩面磚',256,256,R=>{
  R('#e8d2b2',0,0,256,256);
  for(let j=0;j<64;j++){
   R('#d6be9d',0,4*j,256,1);
   for(let x=j%2*7;x<256;x+=16)R('#d8c3a7',x,4*j,1,4)
  }
 });
 for(const u of [-.25,.25])front.P(front.w*u,top/2,.022,front.w/2,top,brick);
 for(const u of [-7.28,7.28])front.B(u,4.44,.051,.072,6.84,.069,'#bca98c');
 const tall=p.make('風雩格窗',128,192,R=>{
  R('#eee8d6',0,0,128,192);
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
   R(['#48616c','#526975','#697f88'][(i+j)%3],3+i*31,3+j*31,28,28);
   R('rgba(220,240,247,.21)',3+i*31,3+j*31,28,4)
  }
 });
 front.B(offset,5.993,.066,2.82,3.588,.103,'#927963',.014,.031);
 front.P(offset,5.946,.137,2.725,3.473,tall);
 for(let i=0;i<3;i++){
  front.P(-3.373,7.541-1.048*i,.077,.815,.801,k.text('風雩樓'[i],null,'#644438',128,128,'"Kaiti TC","Noto Serif TC",serif'))
 }
 front.B(offset,2.71,.068,3.355,2.616,.133,'#76644f',.017);
 front.P(offset,2.729,.149,3.209,2.471,p.door);
 front.steps(offset,3.222,.282,11,.135,.932);
 front.B(offset,4.195,3.488,3.853,.384,7.12,sand,.021,.037);
 front.B(offset,4.07,6.959,3.87,.775,.293,sand,.023,.043);
 front.B(offset,4.433,3.489,3.917,.089,7.251,'#95816b',.007);
 for(const s of signs){
  const u=offset+s*1.647;
  front.B(u,2.017,6.488,.264,4.034,.264,sand,.013,.028);front.W(u,6.488,.274,.274);
  const handrail=front.B(u,1.59,2.483,.066,.076,3.437,'#8a8780');
  handrail.rotation.order='YXZ';handrail.rotation.x=Math.atan2(1.485,3.102);
  for(const f of [.932,2.483,4.034])front.B(u,1.168-(f-2.483)*.4787,f,.058,.861,.058,'#8a8780');
  front.W(u,2.48,.076,3.14)
 }
 const tank=k.cyl(front.X(-5.8,-3.24),top+.846,front.Z(-5.8,-3.24),1.106,1.125,1.69,'#e4dfce',.018,12);
 for(const y of [.2,1.322])k.cyl(tank.position.x,top+y,tank.position.z,1.144,1.144,.106,rim,0,12);
 const mirror=p.make('練舞鏡',128,128,(R,g)=>{
  R('#96bec6',0,0,128,128);R('#bedcdf',0,0,128,39);R('#abcacb',0,85,128,43);
  R('#e5eee4',0,0,3,128);R('#6e919c',125,0,3,128);
  for(let j=0;j<2;j++){
   g.fillStyle='rgba(255,255,255,.25)';g.beginPath();
   const x=79+j*29;g.moveTo(x,3);g.lineTo(x+(j?7:21),3);g.lineTo(x-50+(j?7:21),125);g.lineTo(x-50,125);g.fill()
  }
 });
 back.B(0,1.42,.271,back.w,2.831,.36,slate,.031);
 for(let i=-4;i<=4;i++)back.P(i*back.w/9,1.43,.469,back.w/9-.04,2.424,mirror);
 back.W(0,.218,back.w,.457);back.A(0,.033,2.215,back.w,4.42,'#d1ccbb')
}
