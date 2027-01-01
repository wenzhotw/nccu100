/**
 * 對味廚房的遊戲許願餐。整盤直徑 46 cm；桌面是 y=0，正面朝 +z。
 * 由出餐口互動延後建立。選餐只切換可見物件，不為任一搭配再建幾何。
 */
import * as T from 'three';
import { BOX, toon } from '../../../render/kit.js';

const enamel = toon('#ffffff', { vertexColors:true });
const grain = new T.IcosahedronGeometry(1,0);
const bulb = new T.SphereGeometry(1,8,5);
const stalk = new T.CylinderGeometry(.76,1,1,6,1);
const shade = new T.Color();
const pos = new T.Vector3(), normal = new T.Vector3();
const matrix = new T.Matrix4(), normalMatrix = new T.Matrix3();
const model = new T.Object3D();
const foodY = .0145;

class DishMesh {
  points = [];
  normals = [];
  colors = [];
  index = [];

  vertex(x,y,z,nx,ny,nz,color) {
    this.points.push(x,y,z);
    this.normals.push(nx,ny,nz);
    this.colors.push(color.r,color.g,color.b);
  }
  patch(a,b,c,color) {
    const offset=this.points.length/3, tint=shade.set(color);
    const [ax,ay,az]=a, [bx,by,bz]=b, [cx,cy,cz]=c;
    normal.set((by-ay)*(cz-az)-(bz-az)*(cy-ay),(bz-az)*(cx-ax)-(bx-ax)*(cz-az),
      (bx-ax)*(cy-ay)-(by-ay)*(cx-ax)).normalize();
    for (const [x,y,z] of [a,b,c]) this.vertex(x,y,z,normal.x,normal.y,normal.z,tint);
    this.index.push(offset,offset+1,offset+2);
  }
  piece(geo, color, x,y,z, dx=1,dy=1,dz=1, yaw=0, tilt=0, roll=0) {
    model.position.set(x,y,z);
    model.rotation.set(tilt,yaw,roll,'YXZ');
    model.scale.set(dx,dy,dz);
    model.updateMatrix();
    matrix.copy(model.matrix);
    normalMatrix.getNormalMatrix(matrix);
    const positions=geo.attributes.position, normals=geo.attributes.normal;
    const offset=this.points.length/3, tint=shade.set(color);
    for (let i=0;i<positions.count;i++) {
      pos.fromBufferAttribute(positions,i).applyMatrix4(matrix);
      normal.fromBufferAttribute(normals,i).applyNormalMatrix(normalMatrix);
      this.vertex(pos.x,pos.y,pos.z,normal.x,normal.y,normal.z,tint);
    }
    if (geo.index) {
      for (const i of geo.index.array) this.index.push(offset+i);
    } else {
      for (let i=0;i<positions.count;i++) this.index.push(offset+i);
    }
  }
  make(name) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.points,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(this.normals,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    geo.setIndex(this.index);
    geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,enamel);
    mesh.name=name;
    return mesh;
  }
}

function ring(mesh, x,z, rx,rz, profile, sides) {
  for (let j=1;j<profile.length;j++) {
    const [ra,ya]=profile[j-1], [rb,yb,tint]=profile[j];
    const k=mesh.points.length/3, color=shade.set(tint);
    for (let i=0;i<=sides;i++) {
      const a=i*2*Math.PI/sides, s=Math.sin(a), c=Math.cos(a);
      normal.set((yb-ya)*s/rx,ra-rb,(yb-ya)*c/rz).normalize();
      mesh.vertex(x+s*ra*rx,ya,z+c*ra*rz,normal.x,normal.y,normal.z,color);
      mesh.vertex(x+s*rb*rx,yb,z+c*rb*rz,normal.x,normal.y,normal.z,color);
    }
    for (let i=0;i<sides;i++) {
      const n=k+i*2;
      if (rb) mesh.index.push(n,n+3,n+1);
      if (ra) mesh.index.push(n,n+2,n+3);
    }
  }
}

// 只在出餐鏡頭出現。餐具、木托與瓷器併在同一批，無須再載貼圖。
function tray(b){
  const box=(x,y,z,w,h,d,c)=>b.piece(BOX,c,x,y,z,w,h,d);
  box(0,-.008,0,.842,.012,.575,'#995d3c');
  box(0,-.003,0,.808,.005,.542,'#cb864d');
  for(const s of [-1,1]){
    box(s*.414,.003,0,.016,.022,.575,'#723f30');
    box(0,.003,s*.28,.814,.022,.015,'#804631');
    box(0,.0142,s*.279,.814,.002,.005,'#c0834d');
  }
  // 折起的條紋餐巾和不鏽鋼餐具。
  for(const side of [-1,1]){
    const x=.316*side;
    box(x,.003,0,.126,.007,.349,'#f1e1ba');
    for(const z of [-.14,.145]){
      box(x,.0067,z,.126,.0005,.009,'#16817e');
      box(x,.0067,z-.011,.126,.0005,.003,'#1e4a66');
    }
    box(x,.013,.03,.024,.012,.217,'#3c5262');
    box(x,.015,.03,.021,.012,.214,'#a1b7c0');
    box(x-.005,.0214,.041,.004,.001,.135,'#deeff3');
  }
  box(-.316,.013,-.073,.055,.015,.04,'#6d879d');
  box(-.316,.018,-.075,.052,.009,.034,'#d8e2de');
  for(let j=0;j<4;j++){
    box(-.316+(j-1.5)*.015,.016,-.117,.008,.009,.064,'#71879f');
    box(-.317+(j-1.5)*.015,.021,-.117,.005,.002,.061,'#cbdce3');
  }
  b.piece(bulb,'#506883',.316,.016,-.096,.045,.011,.059);
  b.piece(bulb,'#d1dfe1',.316,.021,-.098,.042,.009,.056);
  b.piece(bulb,'#809cb0',.315,.025,-.10,.035,.006,.045);
}

function plate(b) {
  tray(b);
  ring(b,0,0,1,1,[
    [0,.0005], [.078,.0005,'#e7e2d7'], [.086,.004,'#c6cfca'], [.173,.008,'#e4e9e1'],
    [.218,.017,'#f2f5ee'], [.230,.025,'#335b63'], [.230,.029,'#213c54'],
    [.225,.033,'#fbfcf1'], [.219,.033,'#fcfff9'], [.213,.032,'#197a77'],
    [.208,.03,'#e4f1e8'], [.205,.029,'#416b78'], [.185,.017,'#405b77'],
    [.171,.014,'#375071'], [0,.014,'#3a6281'],
  ],32);
}

// 封閉的切片。輪廓依俯視時從近側左往右繞。
function layers(b, x,z, sx,sz, yaw, shape, bands) {
  const s=Math.sin(yaw), c=Math.cos(yaw);
  const at=(u,v,h,r)=>[x+(u*sx*c+v*sz*s)*r,h,z+(-u*sx*s+v*sz*c)*r];
  for (let j=1;j<bands.length;j++) {
    const [a,ha]=bands[j-1], [d,hd,color]=bands[j];
    for (let i=0;i<shape.length;i++) {
      const [u,v]=shape[i], [p,q]=shape[(i+1)%shape.length];
      const a0=at(u,v,ha,a), a1=at(p,q,ha,a), b0=at(u,v,hd,d), b1=at(p,q,hd,d);
      if (d) b.patch(a0,b1,b0,color);
      if (a) b.patch(a0,a1,b1,color);
    }
  }
}

function ovenMark(b,x,z, y,w,d,yaw,color) {
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(u,v)=>[x+u*c+v*s,y,z-u*s+v*c];
  const a=at(-w/2,-d/2), t=at(-w*.42,d/2), q=at(w/2,d*.45), r=at(w*.42,-d/2);
  b.patch(a,t,q,color); b.patch(a,q,r,color);
}

function strand(b,points,color,steps,width,sides=4) {
  const curve = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  const shape = new T.TubeGeometry(curve,steps,width,sides,false);
  b.piece(shape,color,0,0,0);
  shape.dispose();
}

function leaf(b,x,y,z,l,w,angle,color) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const at=(u,h,v)=>[x+c*u+s*v,y+h,z-s*u+c*v];
  const root=at(0,0,-l*.38), left=at(-w*.52,.002,l*.07);
  const right=at(w*.54,.002,l*.02), tip=at(w*.12,.003,l*.56), vein=at(0,.006,l*.10);
  b.patch(root,left,vein,color);
  b.patch(left,tip,vein,color);
  b.patch(root,vein,right,'#4b813d');
  b.patch(vein,tip,right,'#4b813d');
}

const A=[-.081,-.033], B=[.073,-.053], C=[.014,.087];

function rice(b) {
  const [x,z]=A;
  ring(b,x,z,.063,.057,[
    [0,foodY], [.78,foodY,'#938e83'], [.97,.020,'#b7b296'],
    [1,.030,'#ccc29d'], [.86,.045,'#e5dab7'], [.62,.059,'#f6ebce'],
    [.36,.067,'#fbfaeb'], [0,.070,'#fffef6'],
  ],14);
  const flecks=['#fffef4','#dcc499','#cfbb95','#fffce6'];
  for (let i=0;i<17;i++) {
    const a=i*2.39996, r=.019+.034*((i*7)%17)/16;
    const y=.070-.024*Math.pow(r/.053,2);
    b.piece(grain,flecks[i%4],x+Math.sin(a)*r,y,z+Math.cos(a)*r*.92,
      .0046,.0028,.0094,a+i*.78);
  }
  for (const [dx,dz,a] of [[-.009,-.005,.75],[.005,.007,1.7],[.012,-.012,-.2]]) {
    b.piece(grain,'#424850',x+dx,.069,z+dz,.002,.0012,.0038,a);
  }
}

function pasta(b) {
  const [x,z]=A;
  ring(b,x,z,.055,.049,[
    [0,foodY],[.91,foodY,'#c86c30'],[1,.026,'#e69b3d'],[.74,.043,'#df9d43'],[0,.045,'#e9a443'],
  ],12);
  const noodles=['#fac766','#ffd277','#f4ad4e','#ffe28b'];
  for (let i=0;i<4;i++) {
    const turns=1.32+(i%2)*.12, points=[];
    for (let k=0;k<=12;k++) {
      const t=k/12, a=i*1.74+turns*t*2*Math.PI, r=.055-i*.008-t*.014+.004*Math.cos(2*a);
      points.push([x+Math.sin(a)*r,.028+.008*i+.003*Math.sin(.7*a),z+Math.cos(a)*r*.86]);
    }
    strand(b,points,noodles[i],15,.0042);
  }
  for (const [dx,y,dz,r] of [[-.026,.051,.01,.011],[.009,.061,-.002,.015],[-.005,.059,.011,.011],
    [.021,.051,-.020,.012],[.035,.044,.016,.009],[-.012,.056,-.025,.009]]) {
    b.piece(grain,'#c74226',x+dx,y,z+dz,r,.006,r*.74,dx*46);
  }
  leaf(b,x+.008,.064,z-.007,.027,.012,.5,'#2c7041');
  leaf(b,x+.01,.065,z-.005,.023,.012,2.33,'#378e49');
}

const loafShape=[[-.86,.76],[-.64,.96],[.68,.96],[.86,.75],[.86,-.39],[.97,-.60],
  [.67,-.82],[.26,-.94],[-.27,-.94],[-.70,-.80],[-.96,-.60],[-.86,-.40]];

function toast(b) {
  const [x,z]=A;
  for (const [u,w,y,a] of [[-.017,.014,foodY,-.17],[.015,-.019,.034,.16]]) {
    layers(b,x+u,z+w,.044,.048,a,loafShape,[
      [0,y],[.9,y,'#8c4628'],[1,y+.004,'#a7562d'],[1,y+.015,'#c06b2c'],
      [.91,y+.019,'#df903c'],[.80,y+.020,'#dda65c'],[0,y+.020,'#f4cd8b'],
    ]);
    for (const [dx,dz,l,s] of [[-.018,-.015,.013,.008],[.011,.012,.015,.006],[.013,-.016,.009,.006]]) {
      ovenMark(b,x+u+dx,z+w+dz,y+.0204,l,s,.38+a,'#d69053');
    }
  }
}

function egg(b) {
  const [x,z]=B;
  const shape=Array.from({length:16},(_,i)=>{
    const a=i*2*Math.PI/16, r=1+.10*Math.sin(3*a+.8)+.057*Math.cos(5*a);
    return [r*Math.sin(a),r*Math.cos(a)];
  });
  layers(b,x,z,.060,.049,-.31,shape,[
    [0,foodY],[.91,foodY,'#d9b067'],[1,.019,'#f0be70'],[.93,.026,'#fff0c1'],
    [.77,.030,'#fffbe9'],[0,.030,'#fffdf2'],
  ]);
  ring(b,x+.008,z-.004,.026,.023,[
    [0,.028],[.86,.028,'#d87a15'],[1,.032,'#df9115'],[.95,.043,'#f4ad1d'],
    [.69,.054,'#ffbd29'],[.34,.059,'#ffcb3c'],[0,.060,'#ffd64e'],
  ],14);
}

const fishShape=[[-.94,.43],[-.64,.93],[.31,.87],[.82,.55],[1,.15],[.85,-.46],[.59,-.73],
  [-.17,-.91],[-.74,-.81],[-.97,-.43]];

function salmon(b) {
  const [x,z]=B, y=.049;
  layers(b,x,z,.062,.040,-.12,fishShape,[
    [0,foodY],[.92,foodY,'#494b49'],[1,.019,'#56504c'],[1,.025,'#7f6058'],
    [1,.039,'#d96f46'],[.91,y,'#ed8e58'],[0,y,'#f39661'],
  ]);
  for (const [dx,dz] of [[-.026,.004],[-.006,.007],[.016,.004],[.039,-.004]]) {
    const z0=z+dz,x0=x+dx;
    const a=[x0-.007,y+.0006,z0-.019], b0=[x0+.002,y+.0006,z0-.007], c=[x0+.002,y+.0006,z0+.013];
    const w=.004;
    const p=[a[0]+w,a[1],a[2]], q=[b0[0]+w,b0[1],b0[2]], r=[c[0]+w,c[1],c[2]];
    b.patch(a,b0,q,'#ffd0a2'); b.patch(a,q,p,'#ffd0a2');
    b.patch(b0,c,r,'#ffd0a2'); b.patch(b0,r,q,'#ffd0a2');
  }
  leaf(b,x-.031,y+.002,z-.009,.033,.02,-1.25,'#76a22d');
  leaf(b,x-.018,y+.003,z-.015,.03,.019,2.55,'#86b63d');
  for (const [dx,dz] of [[-.020,.013],[.001,.018],[.021,.009]]) {
    ovenMark(b,x+dx,z+dz,y+.0008,.006,.014,-.51,'#ad572f');
  }
}

const oyster=[[-.48,.77],[0,1],[.46,.78],[.53,.21],[.66,-.30],[.96,-.52],
  [.63,-.82],[0,-.94],[-.78,-.76],[-.91,-.51],[-.54,-.25],[-.55,.26]];

function mushrooms(b) {
  const [x,z]=B;
  for (const [dx,dz,y,a] of [[-.034,.008,foodY,-.39],[.023,-.016,foodY,-.07],[.003,.017,.0335,.27]]) {
    const u=x+dx,v=z+dz, cap=z+dz-.026;
    layers(b,u,v,.025,.043,a,oyster,[
      [0,y],[.84,y,'#b58054'],[1,y+.004,'#a36b41'],[1,y+.012,'#d6a565'],
      [.88,y+.019,'#d9aa72'],[0,y+.019,'#f0d3a0'],
    ]);
    b.piece(grain,'#ad753b',u-.014*Math.sin(a),y+.020,cap,.014,.0028,.012,a);
    for (const [m,n] of [[-.008,-.002],[.002,.010],[.008,.022]]) {
      ovenMark(b,u+m,v+n,y+.0196,.014,.005,a+.28,'#af7541');
    }
  }
}

function broccoli(b) {
  const [x,z]=C;
  for (const [dx,dz,y,s] of [[-.031,-.007,.037,.92],[.027,-.009,.041,1],[.003,.028,.034,.75]]) {
    const u=x+dx,v=z+dz;
    b.piece(stalk,'#729446',u,.0302,v,.013*s,.029,.011*s,.15,.11);
    b.piece(grain,'#2f733d',u,y+.013,v,.027*s,.018*s,.025*s,.35);
    const lobes=[[-.016,.014,0],[.014,.018,.006],[.008,.020,-.010],[-.008,.027,-.009],[-.006,.027,.012]];
    for (const [i,[a,h,d]] of lobes.entries()) {
      const colors=['#307747','#2f7e48','#3a9252','#48a34e','#5caa50'];
      b.piece(grain,colors[i],u+a*s,y+h*s,v+d*s,.013*s,.010*s,.012*s,i);
    }
  }
}

function pumpkin(b) {
  const [x,z]=C;
  const arc=Array.from({length:7},(_,i)=>{
    const a=-1.08+i*.36;return [Math.sin(a),Math.cos(a)-.37];
  });
  const crescent=[[0,-.69],...arc];
  for (const [dx,dz,y,a] of [[-.025,-.012,foodY,-.37],[.032,.006,foodY,.42],[-.009,.018,.034,-.01]]) {
    const u=x+dx,v=z+dz, radius=.039, depth=.033;
    const scale=(e,f,h)=>[e*Math.cos(a)+f*Math.sin(a)+u,h,-e*Math.sin(a)+f*Math.cos(a)+v];
    // The orange flesh shares the cross section with a thin dark skin around the outer arc.
    layers(b,u,v,radius,depth,a,crescent,[
      [0,y],[.92,y,'#a66932'],[1,y+.005,'#b37531'],[1,y+.016,'#ef9a32'],
      [.96,y+.020,'#ffb746'],[.70,y+.021,'#ffc35a'],[0,y+.021,'#ffbd49'],
    ]);
    for (let i=1;i<arc.length;i++) {
      const [p,q]=arc[i-1], [r,s]=arc[i];
      const a1=scale(p*radius*1.008,q*depth*1.008,y+.004), a2=scale(r*radius*1.008,s*depth*1.008,y+.004);
      const b1=scale(p*radius*1.008,q*depth*1.008,y+.016), b2=scale(r*radius*1.008,s*depth*1.008,y+.016);
      const tip1=scale(p*radius*.96,q*depth*.96,y+.0203),tip2=scale(r*radius*.96,s*depth*.96,y+.0203);
      b.patch(a1,a2,b1,'#3b5834'); b.patch(a2,b2,b1,'#3b5834');
      b.patch(b1,b2,tip1,'#5e6f36'); b.patch(b2,tip2,tip1,'#5e6f36');
    }
  }
}

function tomato(b) {
  const [x,z]=C;
  const shape=[[0,-.73],[-.78,.11],[-.73,.49],[-.43,.76],[.12,.83],
    [.58,.66],[.81,.38],[.72,.05]];
  for (const [u,v,y,a] of [[-.034,-.005,foodY,-.67],[.028,-.006,foodY,.63],[.007,.024,.0415,-.18]]) {
    const dx=x+u,dz=z+v;
    layers(b,dx,dz,.035,.042,a,shape,[
      [0,y],[.92,y,'#a73929'],[1,y+.005,'#bc3d2e'],[1,y+.018,'#d74934'],
      [.92,y+.024,'#ee6445'],[.76,y+.027,'#e44833'],[0,y+.027,'#fd7054'],
    ]);
    for (const d of [-1,1]) {
      const s=.010*d;
      b.piece(grain,'#d94934',dx+s,y+.027,dz+.010,.007,.0016,.011,a+.35*d);
      for (const k of [0,1]) {
        b.piece(grain,'#fff0a2',dx+s+.002*d*k,y+.029,dz+.006+.006*k,.0022,.0012,.0037,a+.35*d);
      }
    }
  }
}

function meshFor(name,build) {
  const batch = new DishMesh();
  build(batch);
  return batch.make(name);
}

const menu = [
  [['白飯',rice],['番茄義大利麵',pasta],['烤麵包',toast]],
  [['太陽蛋',egg],['烤鮭魚',salmon],['香煎杏鮑菇',mushrooms]],
  [['花椰菜',broccoli],['南瓜',pumpkin],['番茄',tomato]],
];

export function supper() {
  const group = new T.Group();
  group.name='許願料理';
  group.add(meshFor('白瓷盤',plate));
  const choices=menu.map((items,i)=>{
    const family=new T.Group();
    family.name=['主食','主菜','蔬果'][i];
    const [x,z]=[A,B,C][i];
    const meshes=items.map(([name, build])=>{
      const m=meshFor(name,build);
      const k=1.19;
      m.geometry.translate(-x,-foodY,-z);
      m.geometry.scale(k,1.14,k);
      m.geometry.translate(x,foodY,z);
      return m;
    });
    family.add(...meshes);
    group.add(family);
    return meshes;
  });
  function choose(a=-1,b=-1,c=-1) {
    const selections=[a,b,c];
    for (const [i, options] of choices.entries()) {
      for (const [j,mesh] of options.entries()) mesh.visible = j===selections[i];
    }
  }
  choose();
  return {group,choose};
}
