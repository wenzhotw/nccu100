/** 綜圖節日陳設。座標以各自的落地中心為準，牌面及星星皆朝正Ｘ。 */
import * as THREE from 'three';
import { Batch } from '../../../batch.js';
import { SPH } from '../../../../render/kit.js';

const tau = 2 * Math.PI;
const pearl = new THREE.IcosahedronGeometry(1, 0);
const oval = new THREE.SphereGeometry(1, 8, 4);
const red = '#d94145', snow = '#fff6e2', gold = '#ffd069';

function shapes(b) {
  const matrix = new THREE.Matrix4();
  const scale = new THREE.Vector3();
  function soft(x, y, z, rx, ry, rz, color, edge = 0, geometry = oval, tilt = 0) {
    matrix.makeRotationZ(tilt).scale(scale.set(rx, ry, rz)).setPosition(x, y, z);
    b.geo(geometry, matrix, color, edge);
  }
  const ab = new THREE.Vector3(), ac = new THREE.Vector3();
  function face(a, p, q, color) {
    ab.set(p[0]-a[0], p[1]-a[1], p[2]-a[2]);
    ac.set(q[0]-a[0], q[1]-a[1], q[2]-a[2]);
    b.tri(a, p, q, ab.cross(ac).normalize().toArray(), new THREE.Color(color).toArray());
  }
  return { soft, face };
}

export function tree(parent, x, z) {
  const b = new Batch();
  const { soft, face } = shapes(b);
  const point = (a, r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
  b.cyl(0, 0, .008, .16, .31, .27, '#a13240', 12, .008);
  b.cyl(0, 0, .15, .32, .11, .1, '#86533c', 8, .006);

  // 六重下垂的枝梢。相鄰兩層相錯半格，綵帶與樹梢共用外緣。
  const radius = y => .9 - .414 * (y - .33);
  const levels = [.33, .69, 1.035, 1.36, 1.68, 1.97];
  const greens = ['#17684e', '#24785a', '#22815f', '#338a60', '#358f61', '#42996a'];
  levels.forEach((base, k) => {
    const top = k === 5 ? 2.415 : levels[k+1] + .2;
    const n = k < 3 ? 24 : 18;
    const at = i => (i + k * 1.27) * tau / n;
    const skirt = i => point(at(i), radius(base) * (i%2 ? .88 : 1), base + (i%2 ? .051 : -.025));
    const neck = i => point(at(i), k === 5 ? .016 : radius(top) * .85, top);
    for (let i=0; i<n; i++) {
      const a = skirt(i), c = skirt(i+1);
      face(a, c, neck(i), greens[k]);
      face(c, neck(i+1), neck(i), greens[k]);
      face(c, a, [0, base + .055, 0], '#165040');
    }
  });

  // 三角形斷面的綵帶，外側雪白，從俯視角也有可見寬度。
  const cord = (i, dr, dy) => {
    const a = i * tau / 24;
    const y = .43 + i * 1.77 / 96 - .043 * Math.sin(a * 3);
    return point(a, radius(y) - .011 + dr, y + dy);
  };
  for (let i=0; i<96; i++) {
    const a = j => cord(j, -.021, -.037);
    const c = j => cord(j, .015, .009);
    const d = j => cord(j, -.045, .036);
    b.quad(a(i), a(i+1), c(i+1), c(i), '#dae9ee');
    b.quad(c(i), c(i+1), d(i+1), d(i), '#fff9ed');
    b.quad(d(i), d(i+1), a(i+1), a(i), '#e8eddf');
  }
  for (let i=0; i<28; i++) {
    const y = .396 + i * .061, r = .072 - i * .00084;
    const a = i * 2.4 + .5;
    const [u, , v] = point(a, radius(y) - .023, y);
    soft(u, y, v, r, r, r, [red, gold, '#ccdeec', '#f4594d', '#f7b741'][i%5], 0, pearl);
    const shine = (dx,dy) => point(a + dx / radius(y), radius(y) - .023 + r * .91, y + r*.38 + dy);
    b.quad(shine(0,-.015), shine(.012,0), shine(0,.015), shine(-.012,0), snow);
  }

  // 金星前後都做出折面，頂點高二點七公尺。
  const tip = i => {
    const a = i * tau / 10, r = i%2 ? .095 : .21;
    return [0, 2.49 + Math.cos(a) * r, Math.sin(a) * r];
  };
  for (let i=0; i<10; i++) {
    face([.068, 2.49, 0], tip(i), tip(i+1), i%2 ? '#ffd263' : '#f6a72d');
    face([-.068, 2.49, 0], tip(i+1), tip(i), i%2 ? '#f6a72d' : '#ffdf73');
  }
  // 盒蓋略大於紙盒，緞帶從正面折到上面。
  for (const [u, v, size, a, paper, ribbon] of [
    [.58,.27,.27,.31,red,gold], [.51,-.19,.23,-.22,'#e5af52',snow], [-.36,-.51,.25,.53,'#5c91ad',red]
  ]) {
    const axis = [Math.cos(a), Math.sin(a)];
    const pack = (y, w, h, d, color, edge=0) => b.box([u,y,v],axis,w,h,d,color,edge);
    pack(size*.39+.006,size,size*.78,size,paper,.006);
    pack(size*.77,size+.018,.059,size+.018,paper,.004);
    pack(size*.45,.045,size*.89,size+.021,ribbon);
    pack(size*.45,size+.021,size*.89,.045,ribbon);
    for (const s of [-1,1]) soft(u+s*.037, size*.77+.048, v, .05,.018,.026,ribbon,0,pearl,s*.37);
  }
  const group = b.build('綜圖節日樹', { parent, shadow:false });
  group.position.set(x, 0, z);
  return group;
}

export function mascot(parent, x, z) {
  const b = new Batch();
  const { soft } = shapes(b);
  const block = (x,y,z,w,h,d,c,e=0) => b.box([x,y,z],[1,0],w,h,d,c,e);
  const cocoa = '#774937', fur = '#925b40', cream = '#f4cf9c', ink = '#362636';

  // 四腳紅椅與矮椅背。
  for (const u of [-.177,.177]) for (const v of [-.204,.204]) {
    block(u,.183,v,.044,.36,.044,'#ac3844',.003);
  }
  block(0,.385,0,.465,.066,.526,red,.006);
  block(-.218,.563,0,.05,.334,.512,red,.005);
  soft(-.012,.633,0,.211,.248,.232,fur,.009,SPH);
  soft(.14,.632,0,.095,.19,.178,cream);
  for (const s of [-1,1]) {
    soft(.159,.456,.158*s,.192,.107,.118,cocoa,.007);
    soft(.31,.355,.17*s,.099,.117,.107,fur,.006);
    soft(.392,.35,.17*s,.024,.082,.076,cream);
    soft(.114,.696,.246*s,.206,.106,.101,cocoa,.007,SPH,-.24);
    soft(.025,.946,.246*s,.085,.096,.086,cocoa,.007);
    soft(.095,.949,.253*s,.032,.056,.058,'#daa777');
  }
  // 寬額、杏色眼窩、短鼻吻與縫線微笑。
  soft(.035,.972,0,.228,.238,.266,cocoa,.009,SPH);
  for (const s of [-1,1]) {
    soft(.214,.996,.082*s,.057,.093,.102,'#ebbf8c');
    soft(.267,1.006,.085*s,.016,.029,.024,ink);
    soft(.28,1.017,.085*s+.006,.007,.009,.008,snow,0,pearl);
  }
  soft(.26,.906,0,.091,.092,.146,cream,.004,SPH);
  soft(.329,.946,0,.03,.032,.061,'#5c392f');
  for (const s of [-1,1]) {
    soft(.353,.949,.022*s,.007,.009,.011,ink,0,pearl);
    b.beam([.351,.884,0],[.346,.886,s*.03],.007,.007,ink,0);
    b.beam([.346,.886,s*.03],[.341,.898,s*.049],.007,.007,ink,0);
  }

  // 彎向一旁的帽尖，白邊套在額頭上。
  const ring = ([u,y,v,w,d],i) => [u+w*Math.sin(i*tau/14),y,v+d*Math.cos(i*tau/14)];
  const hat = [
    [.021,1.135,0,.181,.22], [.02,1.226,-.019,.149,.169],
    [.029,1.309,-.087,.102,.117], [.038,1.35,-.163,.045,.065]
  ];
  for (let i=0; i<14; i++) {
    for (let j=1; j<hat.length; j++) {
      b.quad(ring(hat[j-1],i),ring(hat[j-1],i+1),ring(hat[j],i+1),ring(hat[j],i),red);
    }
  }
  b.cap(Array.from({length:14}, (_, i) => {
    const [u,,v] = ring(hat[3],i);
    return [u,v];
  }), 1.35, red);
  soft(.039,1.303,-.177,.07,.046,.103,red);
  soft(.052,1.263,-.229,.057,.063,.066,red);
  soft(.056,1.206,-.264,.069,.067,.068,snow,.004,SPH);
  soft(.021,1.145,0,.215,.06,.247,snow,.004,SPH);

  // 牌面法線朝正Ｘ，正面保留給入館提醒文字。
  block(.334,.628,0,.04,.346,.586,'#2f5590',.004);
  block(.356,.628,0,.008,.31,.55,'#fff1d8');
  for (const s of [-1,1]) soft(.327,.635,.291*s,.069,.066,.049,cream,.004);
  const group = b.build('綜圖紅椅猩猩布偶', { parent, shadow:false });
  group.position.set(x, 0, z);
  return group;
}
