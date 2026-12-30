import {creekEdge} from './waterways.js';
import D from './base.json';
import {xy,baseX,baseZ} from './kit.js';
import {roadPlan} from './road-surfaces.js';
import {roads,waterways,drives} from './landscape.js';
import {court} from './zh-frame.js';
import {places} from './places.js';
const $=id=>document.getElementById(id);
// 棒球場東南角沿外野草皮外緣折回，避免用一條斜線截斷步道。
const bands=[[-226,-136],[-202,132],[-208,242],[-148,270],[-124,250.2],[-92.8,219.1],[-93.2,208.6],[-38,187],[-26,176],[40,116],[82,75],[119,52],[174,56],[226,63],[290,23],[361,-7],[357,-58],[288,-65],[225,-134]];
// 只容許校內散步；橋面延伸至對岸前的預覽邊界。
export function within(X,Z){
 const x=baseX(X),z=baseZ(Z);
 // 道南橋頭可走的是橋下涵洞及南側回折道。橋面仍在散步邊界外。
 if(z< -134&&((x>=-198.4&&x<=-143.1&&z>=-137.85)||(x>=-198.3&&x<=-192.2&&z>=-152.6)))return true;
 // 指南路校側的步道接機車場入口。北界停在紅線內，不開放穿越車流。
 if(x>=-143.1&&x<=-114&&z>=-139.22&&z< -134)return true;
 // 第一段外側階梯的坡腳在舊邊界以西約一公尺。
 if(x>=-205&&x< -202&&z>=-119&&z<=-104)return true;
 if(z< -134||x>359||x< -202||z>260)return false;
 if(x>142.76&&x<149.52&&z<78.3&&z>32)return true;
 if(z>170&&z<=214&&Math.abs(x+23-(z-195)*.1)<4.68)return true;
 // 舊邊界用幾條直線切斷兩處堤頂。用建模時的壓頂外緣界定可走範圍。
 if(x>=-19&&z>-23&&creekEdge.length){
  let i=0,j=creekEdge.length-1;
  while(i+1<j){
   const m=(i+j)>>1;
   if(creekEdge[m][0]<x)i=m;else j=m
  }
  const [a,b]=creekEdge[i],[u,v]=creekEdge[j];
  if(x>=a&&x<=u)return z<=b+(x-a)*(v-b)/(u-a)
 }
 let ok=false;
 for(let i=0,j=bands.length-1;i<bands.length;j=i++){
  const [a,b]=bands[i],[u,v]=bands[j];
  if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)ok=!ok
 }
 return ok
}
export function guide(go){
 const cv=$('mini'),atlas=$('atlas'),ctx=cv.getContext('2d'),paper=document.createElement('canvas');
 paper.width=1890;paper.height=1365;
 const g=paper.getContext('2d'),color='#fff6d8',ink='#244857';
 g.scale(3,3);g.translate(235,160);g.lineCap=g.lineJoin='round';
 function route(p,size,c,fill=false){
  g.beginPath();for(const [x,z] of p)g.lineTo(x,z);
  if(fill){g.closePath();g.fillStyle=c;g.fill()}
  if(size){g.lineWidth=size;g.strokeStyle=c;g.stroke()}
 }
 g.fillStyle='#b4cd9b';g.fillRect(-235,-160,630,455);
 route(bands,0,'#cee3ad',true);
 for(let p of waterways)route(p,18,'#72c2c2');
 for(let p of roads)route(p,3.7,'#f5edca');
 // 示意圖沿用實際鋪面外緣，斜路、麥側門和步行廣場不再沿舊中心線畫。
 for(const [p,w] of drives)route(p,w,'#859095');
 for(const [p,c] of roadPlan)route(p,0,c,true);
 route([[48.86,-133.7],[48.86,-105.3]],11.68,'#859095');
 route([[145.78,-137.2],[145.78,29.5]],6.85,'#859095');
 // 前庭在羅馬廣場與玻璃帷幕的視線上，雙側階梯與通道隨入口一起旋轉。
 route([[-49.2,-34.7],[-64,-34.7],[-70,-29],[-70.91,-18.21],court(117,-54),court(117,-62.7),court(124.8,-62.7),court(124.8,-68),[-112.7,-1.54]],4.85,color);
 route([[110,-54],[127,-54],[127,-68],[110,-68]].map(p=>court(...p)),.4,'#f3dfc1',true);
 route([court(114,-65),court(120,-65)],1.27,'#936452');
 const all=D.buildings.filter(b=>b.code!=='B43');
 for(const b of all){
  for(const t of b.parts){
   const p=t.p.map(xy),mass=t.kind==='mass';
   if(t.kind==='roof')continue;
   if(mass)route(p.map(([x,z])=>[x+1,z+1.2]),.7,'#719c834e',true);
   route(p,.48,mass?'#aa9376':'#f6eac3',false);
   route(p,0,({field:'#87bc77',court:'#609da8',water:'#5cbaea',track:'#609dd1',bridge:'#fff9e5',paving:'#fbf0cf'})[t.kind]||'#e7b994',true);
  }
 }
 for(let [x,z,t] of [[-132,-5,'綜院'],[47,4,'四維堂'],[108,13,'中圖'],[2,0,'行政'],[-41,69,'田徑場'],[190,-22,'法學院'],[109,-80,'商院'],[46,-124,'正門'],[-91,117,'體育館'],[243,-66,'莊敬'],[3,-102,'八德道'],[-49,-43,'四維道'],[146,63,'濟賢橋'],[259,0,'井塘樓']]){
  g.font='800 6.1px system-ui';g.textAlign='center';g.lineWidth=1.8;g.strokeStyle='#fff9dd';g.fillStyle=ink;g.strokeText(t,x,z);g.fillText(t,x,z)
 }
 const top=atlas.getContext('2d');
 const px=x=>3*(x+235),pz=z=>3*(z+160);
 // 靠近的觀景點用導線標出實際位置，點選範圍和編號一起移動。
 const pins=places.map(([, ,x,z])=>[x,z]);
 for(let i=0;i<100;i++){
  for(let j=0;j<pins.length;j++)for(let l=0;l<j;l++){
   const a=pins[l],b=pins[j],dx=a[0]-b[0],dz=a[1]-b[1],d=Math.hypot(dx,dz);
   if(d>=19)continue;
   const kn=(19-d)*.501/(d||1);
   a[0]+=dx*kn;a[1]+=dz*kn;b[0]-=dx*kn;b[1]-=dz*kn;
  }
 }
 let active=0,hover=-1,position;
 function paint(){
   top.drawImage(paper,0,0);
   for(const [i,[x,z]] of pins.entries()){
    const [,,a,b]=places[i];
    if(Math.hypot(a-x,b-z)<5)continue;
    top.beginPath();top.moveTo(px(x),pz(z));top.lineTo(px(a),pz(b));top.strokeStyle='#305954';top.lineWidth=3;top.stroke();
    top.beginPath();top.arc(px(a),pz(b),4,0,Math.PI*2);top.fillStyle='#305954';top.fill()
   }
   for(const [i,[x,z]] of pins.entries()){
    const sel=(hover>=0?hover:active)===i;
    if(!sel&&hover>=0)top.globalAlpha=.63;
    top.beginPath();top.arc(px(x),pz(z),sel?26:20,0,Math.PI*2);top.fillStyle=sel?'#f6b533':'#196a69';top.fill();top.strokeStyle='#fffbec';top.lineWidth=3.2;top.stroke();
    top.textAlign='center';top.fillStyle=sel?ink:color;top.textBaseline='middle';top.font='850 23px system-ui';top.fillText(i+1,px(x),pz(z)+.5);top.globalAlpha=1
   }
   if(position){
    const [x,z]=position;
    top.beginPath();top.arc(px(x),pz(z),10,0,Math.PI*2);top.fillStyle='#ea6044';top.fill();top.lineWidth=3;top.strokeStyle='white';top.stroke()
   }
 }
 const btns=places.map(([,name],i)=>{
   const el=document.createElement('button');el.innerHTML='<em>'+String(i+1).padStart(2,'0')+'</em>'+name;
   el.onclick=()=>go(i);el.onmouseenter=()=>{hover=i;paint()};el.onmouseleave=()=>{hover=-1;paint()};
   $('stops').appendChild(el);return el
 });
 function nearest(e){
   const b=atlas.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*paper.width,z=(e.clientY-b.top)/b.height*paper.height;
   let best=39,n=-1;
   for(const [i,[u,v]] of pins.entries()){const d=Math.hypot(px(u)-x,pz(v)-z);if(d<best){best=d;n=i}}
   return n
 }
 atlas.onpointermove=e=>{const n=nearest(e);if(n!==hover){hover=n;paint();btns.forEach((b,i)=>b.classList.toggle('hover',n===i))}};
 atlas.onclick=e=>{const i=nearest(e);if(i>=0)go(i)};
 atlas.onpointerleave=()=>{hover=-1;btns.forEach(b=>b.classList.remove('hover'));paint()};
 function select(i){
  hover=-1;active=i;
  btns.forEach((b,n)=>b.classList.toggle('on',n===i));paint()
 }
 function update(pos,a){
   const x=baseX(pos.x),z=baseZ(pos.z);position=[x,z];
   ctx.fillStyle='#a4d1b2';ctx.fillRect(0,0,320,320);
   ctx.drawImage(paper,px(x)-199,pz(z)-199,398,398,0,0,320,320);
   ctx.save();ctx.translate(160,160);ctx.rotate(Math.PI-a);ctx.fillStyle='#dd572f';ctx.lineWidth=5;ctx.lineJoin='round';ctx.strokeStyle='#fffce8';
   ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(16,16);ctx.lineTo(0,10);ctx.lineTo(-16,16);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
 }
 return {select,update,paint}
}
