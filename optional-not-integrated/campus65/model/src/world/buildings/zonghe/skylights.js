/** 長窗邊連續兩座採光井。方柱上方的第三個天窗照到連儂牆。 */
import * as THREE from 'three';
import { toon } from '../../../render/kit.js';
import { Batch } from '../../batch.js';
import { CREAM, box, barrier } from './kit.js';

const roofGlass = toon('#d2edf4',{vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.41,depthWrite:false});
const holes=[[119.47,123.55,-80.9,-74.35],[119.47,123.55,-89.29,-83.35],[114.36,117.21,-81.65,-78.12]];
export function skylights(b,terrace=false){
  const glass=new Batch();
  function slab(a,c,d,e){
    box(b,(a+c)/2,4.339,(d+e)/2,c-a,.402,e-d,'#dedad0');
    barrier(a,c,d,e,4.54,4.13,false);
  }
  const bounds=[-96.51,...holes.flatMap(([, ,d,e])=>[d,e]).sort((a,b)=>a-b),-68];
  for(let i=1;i<bounds.length;i++){
    const d=bounds[i-1],e=bounds[i];
    let x=109;
    for(const [a,c] of holes.filter(p=>p[2]<=d&&p[3]>=e).sort((s,t)=>s[0]-t[0])){
      slab(x,a,d,e);x=c;
    }
    slab(x,126.72,d,e);
  }
  for(const [a,c,d,e] of holes){
    // 有上層露台時，沿用相同採光井，井口以平板夾膠玻璃收邊。上方兩座角錐罩另隨廣場轉向。
    if(terrace){
      const y=4.58;
      glass.quad([a,y,e],[c,y,e],[c,y,d],[a,y,d],'#afd1d6');
      for(const x of [a,(a+c)/2,c])box(b,x,y,(d+e)/2,.073,.102,e-d,'#93a5a7');
      for(const z of [d,(d+e)/2,e])box(b,(a+c)/2,y,z,c-a,.112,.076,'#93a5a7');
      continue
    }
    const h=5.48;
    for (const z of [d,e]) {
      box(b,(a+c)/2,4.69,z,c-a,1.16,.132,CREAM,.011);
      box(b,(a+c)/2,5.3,z,c-a,.12,.162,'#a1aeb0');
    }
    for(const x of [a,c])box(b,x,4.91,(d+e)/2,.11,1.57,e-d,CREAM,.01);
    const peak=(a+c)/2;
    for(const x of [a,c]){
      const P=z=>[x,5.44,z],Q=z=>[peak,h+.99,z];
      glass.quad(P(d),P(e),Q(e),Q(d),'#b3e1e8');
      for(let j=0;j<=5;j++){
        const z=d+(e-d)*j/5;
        b.beam(P(z),Q(z),.082,.095,'#bfc7c5',.006);
      }
      box(b,(x+peak)/2,5.955,(d+e)/2,.059,.071,e-d,'#bac7c3');
    }
    box(b,peak,6.47,(d+e)/2,.108,.11,e-d,CREAM,.01);
  }
  glass.build('綜院穿堂採光頂',{shadow:false,mat:roofGlass});
  // 拱廊面向操場的一側採深色方格，廳內改為淺色條板和嵌燈。
  const border=[[109.01,-96.51],[104.45,-96.51],[104.45,-81.55],[107.4,-76.4],[107.4,-73.2],[109.01,-73.2]];
  b.prism(border,4.14,4.92,'#dcbab4',{top:'#c3b9ac',out:.035});
  for(let i=1;i<border.length-1;i++){
    const [x,z]=border[i],[a,d]=border[i+1];
    b.beam([x,4.52,z],[a,4.52,d],.12,.68,'#dedcd6',.011);
  }
  for(let j=0;j<21;j++)for(let i=0;i<6;i++){
    const x=104.47+i*.75,z=-96.45+j*.75;
    b.quad([x,4.13,z],[x+.725,4.13,z],[x+.725,4.13,z+.724],[x,4.13,z+.724],'#45515d');
  }
  barrier(104.45,109,-96.5,-81,4.9,4.1,false);
  for(let j=0;j<149;j++){
    const z=-96.48+.191*j;
    let x=109;
    const line=(u,v)=>{if(v>u)b.quad([u,4.128,z],[v,4.128,z],[v,4.128,z+.014],[u,4.128,z+.014],'#999d9a');};
    for(const [a,c] of holes.filter(p=>p[2]<=z&&p[3]>=z).sort((s,t)=>s[0]-t[0])) {line(x,a);x=c;}
    line(x,126.67);
  }
  for(const z of [-94,-88,-84.85,-77.5,-72.2])for(const x of [106.5,111.75,118.33]){
    if(x<109&&z> -81)continue;
    box(b,x,4.101,z,.79,.057,.56,'#a4aaa8',.005);
    for(let i=-1;i<2;i++)box(b,x,4.062,z+i*.148,.699,.025,.115,'#fff4cf');
  }
}
