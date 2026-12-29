import {Shape, Vector2} from 'three';
import {along, local} from './room.js';

// 主布、翻蓋或前袋、滾邊。圖樣和五金皆用共用批次的頂點色。
const fabric=[
  ['#38628c','#668fb0','#223e58'],
  ['#ca6950','#e19464','#7f4038'],
  ['#49928b','#87b7a0','#275553'],
  ['#736194','#a58ab4','#493856'],
  ['#d4963e','#f1bd5a','#905431'],
  ['#424763','#6c7189','#282f42'],
  ['#ae4e66','#de8190','#722f47'],
  ['#6f8862','#99aa75','#43573c'],
];
const brass='#ffd36b', canvas='#f1dfbd', leather='#865036', inside='#332e40';
const shape=pts=>new Shape(pts.map(p=>new Vector2(...p)));
const dome=shape([[-.151,0],[.151,0],[.159,.035],[.155,.269],[.132,.325],[.074,.36],
  [-.074,.36],[-.132,.325],[-.155,.269],[-.159,.035]]);
const tote=shape([[-.144,0],[.144,0],[.177,.305],[-.177,.305]]);
const sides=[-1,1];

export function studentBag(batch,seat,seed) {
  const hash=Math.imul(seed>>>0,0x9e3779b1)>>>0;
  const style=(hash>>>16)%3;
  const [main,light,trim]=fabric[(hash>>>10)%fabric.length];
  const sofa=seat.kind==='sofa';
  // 一般椅子面向走道，靠背上緣留出提把，下緣露出袋口。沙發改朝較空的前方。
  const yaw=seat.a+(sofa?0:Math.PI)+((hash>>>28)-7.5)*(sofa?.039:.022);
  const [x,z]=along(seat.x,seat.z,seat.a)(sofa?.021:0,sofa?.017:.005);
  const at=along(x,z,yaw), put=local(batch,x,z,yaw), base=seat.seatY;
  const pt=(u,y,v)=>{const [px,pz]=at(u,v);return [px,base+y,pz]};
  const box=(u,y,v,w,h,d,c,out=0)=>put(u,base+y,v,w,h,d,c,out);
  function patch(u,y,v,w,h,c) {
    const l=u-w/2,r=u+w/2,t=y+h/2,b=y-h/2;
    batch.quad(pt(l,b,v),pt(r,b,v),pt(r,t,v),pt(l,t,v),c);
  }
  function handle(y,v,w,h,c) {
    for(const side of sides)batch.beam(pt(side*w,y,v),pt(side*w*.72,y+h,v),.02,.019,c,0);
    box(0,y+h,v,w*1.55,.019,.02,c);
  }
  function label(y,v,c) {
    patch(0,y,v,.074,.039,canvas);
    patch(0,y+.003,v+.001,.049,.011,c);
    patch(0,y-.009,v+.001,.022,.005,c);
  }

  if(style===1) {
    // 撞色提把延伸到帆布袋底，兩本書從深色袋口露出。
    batch.plate({P:at,yaw},0,base,tote,.128,-.064,canvas,.004);
    box(0,.035,0,.304,.068,.136,main,.003);
    box(0,.309,0,.33,.008,.101,inside);
    for(const side of sides) {
      const v=side*.064;
      for(const s of sides)box(s*.087,.184,v,.026,.244,.012,main);
      handle(.302,v,.087,.105,main);
    }
    box(0,.327,-.018,.211,.046,.029,trim);
    box(.016,.339,-.018,.198,.023,.03,canvas);
    box(-.02,.319,.018,.236,.028,.029,light);
    box(0,.144,.069,.138,.123,.018,light,.0015);
    label(.177,.08,trim);
    return;
  }

  // 兩條弧形肩帶從背面垂下，帶面兩側都保留，從桌旁回望也看得到。
  for(const side of sides) {
    const path=[[.061,.318,-.067],[.079,.258,-.104],[.101,.132,-.11],[.107,.048,-.067]];
    for(let j=1;j<path.length;j++) {
      const [u,y,v]=path[j-1],[m,h,d]=path[j];
      const a=pt(side*u-.018,y,v),b=pt(side*u+.018,y,v);
      const c=pt(side*m+.018,h,d),e=pt(side*m-.018,h,d);
      batch.quad(a,b,c,e,trim);batch.quad(e,c,b,a,trim);
    }
    box(side*.1,.138,-.11,.042,.021,.011,brass);
  }

  if(style===0) {
    // 圓頂書包，前袋拉鍊、拉片和菱形皮標。
    batch.plate({P:at,yaw},0,base,dome,.143,-.072,main,.005);
    handle(.356,-.016,.048,.048,trim);
    box(0,.102,.088,.249,.153,.048,light,.004);
    patch(0,.15,.114,.23,.012,trim);
    patch(.076,.13,.116,.016,.044,brass);
    label(.091,.115,trim);
    batch.quad(pt(0,.213,.074),pt(.043,.258,.074),pt(0,.303,.074),pt(-.043,.258,.074),canvas);
    for(const side of sides)patch(side*.009,.258,.076,.006,.031,leather);
  } else {
    // 方形雙扣書包與捲口翻蓋。
    box(0,.168,0,.31,.336,.144,main,.005);
    box(0,.032,0,.315,.06,.15,trim,.003);
    box(0,.293,.004,.323,.112,.157,light,.004);
    box(0,.349,0,.329,.039,.156,trim,.003);
    handle(.363,-.011,.052,.039,leather);
    box(0,.116,.086,.268,.131,.043,main,.003);
    for(const side of sides) {
      box(side*.092,.218,.095,.029,.162,.029,leather);
      patch(side*.092,.19,.111,.047,.041,brass);
      patch(side*.092,.19,.113,.028,.02,trim);
    }
    label(.287,.084,trim);
  }
}
