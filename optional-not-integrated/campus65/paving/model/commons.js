/** 依 2026 年說明會第 9、11、20 頁配置。高程、椅數、標線與材質依遊戲尺度估算。 */
import * as THREE from 'three';
import { GRAD, SPH, canvasTex, mk, basic } from 'campus/render/kit.js';
import { Batch } from 'campus/world/batch.js';
import { swZ } from 'campus/world/layout.js';
import { Strips, at, point, smooth } from 'campus/world/terrain/ribbon.js';
import { tree } from 'campus/world/vegetation.js';

const pathY = .055, turf = '#8dbd61', iron = '#505960', steel = '#a4acaf';
const wood = ['#ae7747','#b88354','#c08a58','#9c6944'], axis = [1,0];
const white = '#fbf8e8', road = '#606772', yellow = '#f3c553';

// 兩區用相同世界座標分格，讓不規則邊界和斜向道路的磚縫銜接。
function paving(batch,red=false) {
  const tones = red ? ['#d17c58','#c5654e','#ae5746','#e19666','#cd7351','#d4805d']
                    : ['#d4d2cc','#c9cac6','#dcdad3','#bfc1be','#d2d2cd','#b5b7b5'];
  const map = canvasTex(256,256,g=>{
    g.fillStyle = red ? '#93564b' : '#999e9b'; g.fillRect(0,0,256,256);
    let seed = 75;
    for(let i=0;i<8;i++) for(let j=0;j<8;j++) {
      seed = seed*16807 % 2147483647;
      g.fillStyle = tones[seed%tones.length]; g.fillRect(32*i,32*j,31,31);
    }
  },[1,1]);
  const mat = new THREE.MeshToonMaterial({map,gradientMap:GRAD,vertexColors:true});
  const model = batch.build(red?'立體穿越道鋪面':'資訊大樓開放廣場',{shadow:false,mat});
  const g = model.children[0].geometry, p = g.attributes.position, uv = [];
  for(let i=0;i<p.count;i++) uv.push(p.getX(i)/(red?6.4:3.2),p.getZ(i)/3.2);
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
}

// 樹下木平台順著原樹偏心配置。每片木條依圓弧截短。
function deck(b) {
  const [x,z,r] = [38,-38.15,2.64];
  b.cyl(x,z,.46,.90,r-.1,r-.1,'#684d3a',48,.012);
  b.cyl(x,z,.90,1,r,r,'#795436',48,.012);
  for(let k=-16;k<=16;k++) {
    const dz = k*.16, w = 2*Math.sqrt(r*r-dz*dz);
    b.box([x,1.035,z+dz],axis,w,.07,.148,wood[(k+16)%4],.002);
  }
  b.cyl(37,-36.8,1.067,1.09,.59,.59,'#73583e',24,.007);
  b.cyl(37,-36.8,1.088,1.094,.52,.52,'#544330',24,0);
}

function lounge(b,x,z,y,angle) {
  const t = [Math.cos(angle),Math.sin(angle)];
  const p = (u,v,h)=>[x+t[0]*u-t[1]*v,y+h,z+t[1]*u+t[0]*v];
  // 腳靠、膝部、椅面至靠背
  const curve = [[-.94,.16],[-.48,.46],[.16,.35],[.67,1.13]];
  for(const side of [-.32,.32]) {
    for(let i=0;i<3;i++) b.beam(p(side,...curve[i]),p(side,...curve[i+1]),.07,.09,iron,.006);
    b.beam(p(side,-.45,.44),p(side,-.6,-.07),.07,.09,iron,.005);
    b.beam(p(side,.19,.35),p(side,.38,-.07),.07,.09,iron,.005);
  }
  for(let i=0;i<3;i++) {
    const [v,h]=curve[i], [end,top]=curve[i+1], steps = [5,6,8][i];
    for(let j=0;j<steps;j++) {
      const k=(j+.5)/steps;
      b.box(p(0,v+(end-v)*k,h+.067+(top-h)*k),t,.8,.05,(end-v)/steps*.89,wood[(i+j)%4],.003);
    }
  }
}

// 無障礙坡道沿果夫樓外牆折向四維道。轉折平台和兩邊的扶手共用中線。
function ramp(b) {
  const line = smooth([[32.08,-34.72],[32.08,-39],[32.08,-41.7],[32.54,-42.8],[36.6,-45.45]],.25);
  const length = line.at(-1).s, elevation = s=>.885-.818*s/length;
  const p = (s,d,h=0)=>{ const [x,z]=at(point(line,s),d); return [x,elevation(s)+h,z]; };
  for(let i=0;i<line.length-1;i++) {
    const s=line[i].s, e=line[i+1].s;
    b.quad(p(s,-.83),p(s,.83),p(e,.83),p(e,-.83),'#d7d5cf');
    for(const d of [-.81,.81]) {
      b.beam(p(s,d,.04),p(e,d,.04),.085,.12,'#9d9f98',0);
      for(const h of [.67,.9]) b.beam(p(s,d,h),p(e,d,h),.049,.046,steel,0);
      const a=p(s,d), c=p(e,d), u=[a[0],0,a[2]], v=[c[0],0,c[2]];
      b.quad(...(d<0?[a,c,v,u]:[a,u,v,c]),'#b6b5ae');
    }
  }
  for(const d of [-.81,.81]) for(let i=0;i<=10;i++)
    b.box(p(length*i/10,d,.44),axis,.052,.91,.052,iron,.004);
}

function garden(b,tiles) {
  const boundary = x=>swZ(x)+5.28*Math.hypot(1,.18);
  tiles.cap([[31,boundary(31)],[66.18,boundary(66.18)],[66.18,-53.6],[71,-55.6],[79,-55.5],
    [89,-53.5],[93,-50.6],[92.5,-39.5],[79,-39.5],[79,-37.8],[61,-37.8],
    [61,-32.8],[33,-32.8],[33,-31],[31,-31]],pathY,'#ffffff');
  // 保留資訊大樓門前的平台，以寬階銜接開放鋪面。
  b.prism([[31.25,-31],[33,-31],[33,-32.8],[43.1,-32.8],[43.1,-34.72],[31.25,-34.72]],
    .05,.885,'#b4b5b0',{top:'#d2cfc6',out:.01});
  for(let i=0;i<6;i++)
    b.box([43.34+i*.48,.055+.069*(6-i),-33.76],axis,.48,.138*(6-i),1.93,'#c4c3ba',.008);
  const rows = [
    // 每排依序給出 z、兩端 x 位置，以及草坡各部位的高度。
    [-34.72,32.87,43.1,.84,.84,.84],[-37,32.87,43.1,.66,.84,.82],
    [-39,32.87,43.1,.5,.79,.72],[-41,32.88,43,.38,.63,.48],
    [-42,33.05,42.67,.31,.49,.28],[-43.35,34.92,41.86,.23,.33,.14],
    [-44.27,36.3,40.7,.12,.19,.08],[-44.74,37.05,39.6,.07,.085,.065],
    [-44.89,37.68,38.84,.063,.064,.063]
  ];
  const rim = r=>[[r[1],r[3],r[0]],[34+(r[1]-32.87)*.83,r[4],r[0]],
      [(r[1]+2*r[2])/3,r[4],r[0]],[r[2]-Math.min(.62,.16*(r[2]-r[1])),r[5],r[0]],[r[2],.062,r[0]]];
  for(let i=1;i<rows.length;i++) {
    const a=rim(rows[i-1]), d=rim(rows[i]);
    for(let j=0;j<4;j++) b.quad(a[j],a[j+1],d[j+1],d[j],j===3?'#78ac51':turf);
  }
  b.cap([[31,-32],[32.9,-32],[32.9,-41.8],[37.3,-45.4],[35.7,-47.5],[31,-47.65]],.064,'#77ac52');
  deck(b); ramp(b);
  lounge(b,34.26,-36.04,.85,-.22); lounge(b,34.13,-38.33,.81,-.15);
  lounge(b,34.8,-40.62,.68,-.28);
  const shrub = (x,z,y,s,i)=>b.geo(SPH,new THREE.Matrix4().makeScale(s,s*.61,s*.92).setPosition(x,y,z),
    ['#5d9c4c','#77b34c','#558d4f','#88b958'][i%4],.008);
  for(let i=0;i<9;i++) shrub(41.45+.25*Math.cos(i),-35.2-i*.65,.93-i*.028,.36+(i%3)*.06,i);
  // 原有的兩棵行道樹留在低矮植栽中，石牌外側留寬敞的人行淨空。
  b.cap([[48,-34],[58.4,-34],[58.4,-38.4],[63.8,-38.4],[63.8,-42.4],[57.8,-42.4],
    [56.9,-41.6],[56.9,-39.8],[50,-38.8],[48,-37.6]],.073,'#80b458');
  for(let i=0;i<13;i++) shrub(49+i*.71,-34.9+.21*Math.sin(i),.29,.52+i%3*.08,i);
  for(let i=0;i<8;i++) shrub(58.4+i*.64,-40.1+.24*Math.sin(i),.31,.52+i%2*.14,i);
  // 將三棵喬木移到廣場邊緣的草帶，讓出跨越四維道的步行動線。
  b.cap([[67.4,-43.59],[67.9,-43.13],[80,-43.13],[80.56,-43.59],[80.56,-44.42],
    [80,-44.87],[67.9,-44.87],[67.4,-44.42]],.072,'#86b559');
  for(const x of [69,74,79]) {
    b.cyl(x,-44,.072,.08,.54,.54,'#827458',18,0);
    tree(x,-44,x===74?1.33:1.21);
  }
}

function wayfinding(b) {
  const x=94.1, z=-51.2;
  b.cyl(x,z,.05,2.02,.066,.066,iron,10,.006);
  for(const [row,text] of ['← 行政大樓','羅馬廣場 →'].entries()) {
    const y = 1.93-row*.39;
    b.box([x,y,z],axis,2.1,.36,.085,'#42666c',.009);
    const map=canvasTex(384,64,g=>{
      g.font='bold 42px sans-serif'; g.textAlign='center'; g.textBaseline='middle';
      g.fillStyle=white; g.fillText(text,192,34);
    });
    mk(new THREE.PlaneGeometry(2.06,.34),basic({map,transparent:true}),x,y,z+.046,{cast:false});
  }
}

// 順著道路中線把路面抬升。斜坡、警示色塊與白色標線跟著同一條曲線。
function crossing(line,start,end,width,paint,brick,approaches=true) {
  const half=width/2, top=.196, low=approaches ? .082 : .033;
  const pos=(s,d,h)=>{ const [x,z]=at(point(line,s),d); return [x,h,z]; };
  const face=(a,b,y1,y2)=>{
    brick.quad(pos(a,-half,y1),pos(a,half,y1),pos(b,half,y2),pos(b,-half,y2),'#ffffff');
    for(const d of [-half,half]){
      const side=[pos(a,d,y1),pos(b,d,y2),pos(b,d,.02),pos(a,d,.02)];
      brick.quad(...(d<0?side:side.reverse()),'#bd9983');
    }
  };
  if(approaches) face(start-1,start,low,top);
  const n=Math.ceil((end-start)*2);
  for(let i=0;i<n;i++) face(start+i*(end-start)/n,start+(i+1)*(end-start)/n,top,top);
  face(end,end+1,top,low);
  const count=Math.round(width/.85);
  for(let i=0;i<count;i++) {
    const m = ((i+.5)/count-.5)*width;
    paint.seg(line,start+.28,end-.28,m-.245,m+.245,top+.007,white);
    for(const s of approaches?[start-.8,end+.3]:[end+.3]) {
      const height = p=>top+.008-(top-low)*Math.max(start-p.s,0,p.s-end);
      paint.seg(line,s,s+.5,m-.36,m+.36,height,i%2?yellow:iron);
    }
  }
}

function junction(b,tiles) {
  const paint=new Strips('羅馬廣場轉角及標線'), brick=new Batch();
  const lane=smooth([[93,-47.3],[87,-50.3],[78,-55.65],[71.5,-59.3],
    [68,-62.2],[67.26,-65.7],[67.26,-77],[67.26,-87.5]],.29);
  const length=lane.at(-1).s, hw=2.2;
  // 人行道與草帶。路口轉角保留低草地，讓視線穿透。
  tiles.cap([[66.18,-53.52],[70,-54.48],[79,-54.6],[89,-52.8],[94,-50],[102,-50],
    [102,-56.98],[70.1,-56.98],[70.1,-68],[66.18,-68]],.049,'#ffffff');
  tiles.cap([[61.35,-69.82],[66.18,-69.82],[66.18,-67.94],[69.9,-67.94],[69.9,-87.5],[61.35,-87.5]],.048,'#ffffff');
  b.cap([[89,-45.2],[89.6,-45.7],[88.8,-48.4],[82.5,-45.2]],.071,'#82b657');
  b.cap([[92,-50.1],[99.9,-50.1],[99.9,-52.7],[92,-52.7],[83,-57],[80,-57],[80.6,-55]],.07,'#8dc265');
  b.cap([[67.1,-54.7],[69.8,-54],[74.3,-54.5],[77,-55.4],[73.7,-57.3],[68,-59.7],[67,-59]],.074,'#90be62');
  paint.band(lane,-hw,hw,.081,road);
  for(const d of [-1,1]) {
    paint.band(lane,d*hw,d*(hw+.16),.092,'#c6c4bb');
    paint.band(lane,d*(hw-.14),d*(hw-.05),.088,white,6);
  }
  paint.dash(lane,0,.095,.089,yellow,1.45,1.28,6,length-.5);
  // 行政大樓側的卸貨區保留黃色網線。
  const edge=65.34, span=3.84, near=-82;
  for(const d of [0,span]) paint.rect(edge+d-.05,edge+d+.05,near,near+7.68,.10,yellow);
  for(const z of [near,near+7.68]) paint.rect(edge,edge+span,z-.05,z+.05,.10,yellow);
  for(let i=0;i<2;i++) for(const s of [-1,1]) {
    const z=near+i*span+(s<0?span:0);
    paint.patch([[edge,z-.06],[edge,z+.06],[edge+span,z+s*span+.06],[edge+span,z+s*span-.06]],.10,yellow);
  }
  // T 字路口與兩個行人通行點。
  brick.prism([[92.5,-44.33],[92.5,-43.35],[99.5,-43.35],[99.5,-44.35],
    [100.9,-44.35],[100.9,-49.79],[93.55,-49.79],[89.44,-51.71],[87.38,-47.6]],
    .02,.196,'#bd9983',{top:'#ffffff',out:0});
  const feeder=smooth([[96,-43.35],[96,-37.7]],.22);
  const west=smooth([[100.9,-47.07],[105.8,-47.07]],.22);
  crossing(feeder,0,3.95,7,paint,brick,false);
  crossing(west,0,3.75,5.4,paint,brick,false);
  crossing(lane,17,20.9,4.4,paint,brick);
  crossing(lane,32.5,35.6,4.4,paint,brick);
  // 一端銜接 T 字路口，另一端落到斜向車道。
  const foot=d=>{const [x,z]=at(point(lane,6.6),d);return [x,.082,z];};
  brick.quad([87.38,.196,-47.6],[89.44,.196,-51.71],foot(hw),foot(-hw),'#ffffff');
  paving(brick,true);
  paint.build();
  wayfinding(b);
}

export function commons() {
  const furniture=new Batch(), tiles=new Batch();
  garden(furniture,tiles);
  junction(furniture,tiles);
  paving(tiles);
  furniture.build('資訊大樓草坡、木平台、躺椅、折返坡道與路口指標');
}
