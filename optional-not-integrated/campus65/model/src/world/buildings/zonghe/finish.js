/** 一樓的小口磚、灰格地坪和門牌。把相同材料的四邊形一起送進場景。 */
import * as THREE from 'three';
import { basic, canvasTex, GRAD } from '../../../render/kit.js';
import { scene } from '../../../core/engine.js';

function surface(map, unlit = false) {
  const material = unlit ? basic({ map, transparent:true }) : new THREE.MeshToonMaterial({ map, gradientMap: GRAD });
  const pos = [], uv = [];
  function face(points, u=1, v=1, x=0, y=0) {
    const coords = [[x,y],[x+u,y],[x+u,y+v],[x,y+v]];
    for (const i of [0,1,2,0,2,3]) { pos.push(...points[i]); uv.push(...coords[i]); }
  }
  function panel(x,y,z,yaw,w,h,...args) {
    const dx=Math.cos(yaw)*w/2, dz=-Math.sin(yaw)*w/2;
    face([[x-dx,y-h/2,z-dz],[x+dx,y-h/2,z+dz],[x+dx,y+h/2,z+dz],[x-dx,y+h/2,z-dz]],...args);
  }
  function finish() {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const m=new THREE.Mesh(g,material);
    m.receiveShadow=!unlit;
    scene.add(m); pos.length=uv.length=0;
  }
  return { panel,face,finish };
}
const ceramic=surface(canvasTex(128,128,g=>{
  g.fillStyle='#b5928d'; g.fillRect(0,0,128,128);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    g.fillStyle=['#e8c9c1','#e9c9c0','#e4c4bd','#e7c7bf'][(i+2*j+i*j)%4];
    g.fillRect(i*32+1,j*32+1,30,30);
  }
},[1,1]));
const pavement=surface(canvasTex(512,512,g=>{
  g.fillStyle='#9f9e98'; g.fillRect(0,0,512,512);
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
    const a=i%8,b=j%8;
    g.fillStyle=a===0||b===0?'#dad8cb':a===1||b===1||a===7||b===7?'#aaaead':
      a===4&&b===4?'#a6aba8':['#c4c5be','#d3cfc6','#c6c9c5','#c7c7c1'][(i*3+j+i*j)%4];
    g.fillRect(i*32+1,j*32+1,30,30);
  }
},[1,1]));
export function tile(x,y,z,yaw,w,h) { ceramic.panel(x,y,z,yaw,w,h,w/.58,h/.58); }
export function paving(a,b,c,d,y=.04) {
  pavement.face([[a,y,d],[b,y,d],[b,y,c],[a,y,c]],(b-a)/4.8,(d-c)/4.8,a/4.8,-d/4.8);
}
const labels = [
  ['北棟  1 F','NORTH WING'],['南棟  1 F','SOUTH WING'],['綜合院館圖書分館','SOCIAL SCIENCES LIBRARY'],
  ['出口　↖','EXIT'],['綜圖分館　←','LIBRARY'],['綜院咖啡','CAMPUS CAFÉ'],
  ['綜合院館',''],['270113　・　270114','LECTURE ROOMS']
];
const letters=surface(canvasTex(1024,512,g=>{
  g.save();g.scale(.61,.61);
    // 08:45 兩排中文、兩排英文。粗粒石材和金字共用原牌面的貼圖集。
    g.fillStyle='#453c37';g.fillRect(0,0,1024,392);
    let seed=731;
    const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(let i=0;i<34000;i++){
      g.fillStyle=['#695850','#746761','#302d2e','#39302d','#5c514e'][Math.floor(5*rnd())];
      g.fillRect(1024*rnd(),391*rnd(),1+4*rnd(),1+4*rnd())
    }
    g.fillStyle='#3c3331';g.fillRect(0,247,1024,2);
    g.textAlign='center';g.textBaseline='middle';
    const gold=g.createLinearGradient(0,0,0,384);
    for(const [i,c] of [[0,'#ffefb3'],[.31,'#ecbc6d'],[.49,'#ffe29b'],[.69,'#f6cc78'],[.95,'#ffdf9c']])gold.addColorStop(i,c);
    function stamp(t,x,y,w){
      g.fillStyle='#221914';g.fillText(t,x+4,y+5,w);
      g.fillStyle=gold;g.fillText(t,x,y,w)
    }
    g.font='800 100px "LiHei Pro","PingFang TC","Noto Sans TC",sans-serif';
    for(const [i,s] of ['社會科學學院','國際事務學院'].entries())
      [...s].forEach((ch,j)=>stamp(ch,512+(j-2.5)*164,72+i*118,114));
    g.font='600 48px Georgia,serif';
    stamp('College of Social Sciences',512,284,698);
    stamp('College of International Affairs',512,343,818);
    g.shadowOffsetY=0;
    g.fillStyle = '#215993'; g.fillRect(0, 392, 1024, 120);
    g.strokeStyle = '#edf6ff'; g.strokeRect(10, 402, 492, 100);
    g.fillStyle = '#fff'; g.font = 'bold 68px "PingFang TC",sans-serif';
    g.fillText('綜圖分館', 329, 455);
    g.lineWidth = 13; g.beginPath(); g.moveTo(152, 452); g.lineTo(50, 452);
    g.moveTo(86, 419); g.lineTo(50, 452); g.lineTo(86, 485); g.stroke();
  g.restore();
  g.save();g.translate(628,0);g.scale(.755,.5);
  g.textBaseline='middle';g.textAlign='center';
  labels.forEach(([a,b],i)=>{
    const x=0,y=i*128;
    if(i===6) {
      g.fillStyle='#ffdb86';g.font='900 108px "Noto Serif TC","Songti TC",serif';
      [...a].forEach((t,j)=>g.fillText(t,x+64+j*128,y+64));return;
    }
    g.fillStyle=i===5?'#413633':'#f5efe0';g.fillRect(x,y,512,128);
    g.fillStyle=i===5?'#ffe7ad':i===2?'#33404c':'#a03539';
    g.font='900 61px "Noto Sans TC",sans-serif'; g.fillText(a,x+256,y+46,476);
    g.font='700 23px Arial,sans-serif'; g.fillText(b,x+256,y+101,454);
  });
  g.restore();
}),true);
export function signage(){
  letters.panel(117,2.692,-64.882,0,4.46,2.164,1016*.61/1024,376*.61/512,4*.61/1024,1-380*.61/512);
}
export function label(id,x,y,z,yaw,w,h=w/4) {
  letters.panel(x,y,z,yaw,w,h,.371,.121,.616,.877-id*.125);
}
export function title(x,z) {
  for(let i=0;i<4;i++)letters.panel(x,22-i*2.16,z,-Math.PI/2,1.69,1.75,.093,.121,.614+i*.094375,.127);
}
export function finish() { ceramic.finish();pavement.finish();letters.finish(); }
