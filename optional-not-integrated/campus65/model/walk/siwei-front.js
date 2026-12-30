// 由原作 siwei-hall/exterior 拆出室外構件，安裝點與比例見 adapt.js。
/**
 * 四維堂外觀。
 */
import * as THREE from 'three';
import { CAMPUS_GUIDE } from '../src/world/campus-guide-layout.js';
import { basic, block, canvasTex, flat, hText, mk, plane, toon } from '../src/render/kit.js';

import { glass, sequence, stone, facadePanes } from '../src/world/exterior-materials.js';

export function buildExterior() {
  const { pane, finish } = facadePanes();
  /* ---------- 四維堂外觀 ---------- */
  const SW=stone('#b5b5ad',[3,3]), SW2=stone('#a4a69f',[2,2]);
  const frame='#eeefe8', edge='#c1c2b9', sill='#565e61';
  // 中央門廳的前緣是女兒牆，後方留三格凹頂。門窗、簷下與踏階仍在原位。
  const hall=CAMPUS_GUIDE.hallFront;
  block(hall.x,7.33,hall.z,hall.width,6.98,hall.depth,SW,.045);
  block(hall.x,11.41,-76.12,hall.width,1.18,.24,SW,.018);
  block(hall.x,1.92,hall.z-.29,hall.width,3.84,hall.depth-.58,SW);
  for(const sign of [-1,1]) {
    block(sign*5.46,1.92,-76.3,3.08,3.84,.6,SW,.027);
    block(sign*3.95,1.88,-76.24,.15,3.76,.82,edge);
    block(sign*1.34,1.87,-76.18,.28,3.74,.76,edge);
  }
  for(const s of [-1,1]) {
    const x=s*10.5;
    block(x,4.5,-79.08,7.2,9,2.66,SW2,.045);
    block(x,.38,-77.95,7.22,.76,.17,'#6d6960');
    block(x,8.54,-77.88,7.22,.24,.34,edge);
    for(let r=0;r<2;r++) for(let k=-1;k<=1;k++) {
      const u=x+k*2.2,y=2.6+r*3.4;
      block(u,y,-77.95,1.63,2.28,.19,sill);
      pane(1.42,2.04,u,y,-77.81);
      block(u,y-1.13,-77.79,1.81,.12,.45,edge);
      block(u,y+1.13,-77.78,1.81,.15,.48,edge);
      block(u,y,-77.75,.062,2.06,.07,frame);
      block(u,y+.42,-77.75,1.43,.064,.07,frame);
    }
    block(s*13.78,4.4,-77.82,.105,8.8,.16,sill);
  }
  // 三組白色格窗。自製的彩字隔著玻璃顯露，窗框和分隔牆是真的立體構件。
  plane(7.76,4.8,glass(6,7),0,7.03,-75.945);
  for(const x of [-2.68,0,2.68]){
    for(const u of [-1.15,0,1.15]) block(x+u,7.03,-75.83,.104,4.91,.17,frame);
    for(let i=0;i<=7;i++) block(x,4.63+i*4.8/7,-75.84,2.34,.084,.15,frame);
  }
  for(const s of [-1,1]){
    block(s*1.34,7.03,-75.76,.43,5.01,.45,SW);
    block(s*4.19,7.06,-75.76,.66,5.2,.45,edge);
    block(s*5.86,2.1,-75.91,1.77,1.86,.23,sill);
    pane(1.58,1.68,s*5.86,2.1,-75.75);
    block(s*5.86,1.16,-75.73,1.83,.08,.32,edge);
    block(s*5.86,3.17,-75.82,.48,.15,.12,'#964339');
    block(s*6.88,5.87,-75.93,.22,11.72,.21,'#827c6f');
  }
  block(0,9.73,-75.72,9.04,.56,.59,edge);
  block(0,11.79,-75.84,14.02,.06,.36,'#736f64');
  block(0,11.91,-75.96,14.1,.16,.36,sill);
  // 右讀三字分列在三道高窗頂上。字心與窗心一一對齊。
  const swName=hText('堂維四','#232729','900 106px "Noto Serif TC","Songti TC",serif',800,160,80);
  plane(6.7,1.52,basic({map:swName,transparent:true}),0,10.93,-75.91);
  block(0,4.1,-74.93,14.68,.44,2.52,SW,.03);
  block(0,4.36,-74.92,14.82,.092,2.61,sill);
  block(0,3.86,-74.96,14.24,.12,2.32,edge);
  for(let i=0;i<5;i++) block(0,3.764,-74.04-i*.38,14.06,.065,.073,sill);
  for(const x of [-3.86,3.86]) block(x,3.68,-75.18,.12,.15,2.24,'#79776b');
  // 入口門扇、氣窗、黃銅把手與簷下燈
  const light=basic({color:'#ffe2a6'});
  for(const x of [-2.68,0,2.68]) {
    block(x,1.97,-76.5,2.47,3.71,.21,'#47423d');
    pane(2.22,3.38,x,1.98,-76.34);
    for(const dx of [-1.11,0,1.11]) block(x+dx,1.98,-76.27,.091,3.46,.12,frame);
    for(const y of [.37,.92,1.45,2,2.55,3.1,3.67]) block(x,y,-76.25,2.3,.07,.12,frame);
    for(const s of [-1,1]) block(x+s*.16,1.58,-76.15,.049,.81,.082,'#d4a762');
    block(x,3.76,-74.68,1.45,.065,.14,light);
  }
  block(0,.09,-75.27,8.06,.18,2.49,'#747471');
  block(0,.058,-73.89,8.32,.116,.33,'#bcb7a7');
  finish();
}
