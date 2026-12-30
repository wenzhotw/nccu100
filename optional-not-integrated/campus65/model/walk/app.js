import * as T from 'three';
import {renderer,scene,camera,MOBILE} from '../src/core/engine.js';
import {sky,skyU,sun,SUN,hemi} from '../src/world/environment/sky.js';
import {player,state,animateHero,shadowBlob} from '../src/actors/player.js';
import {build} from './site.js';
import {stroll} from './stroll.js';
import {guide,within} from './guide.js';
import {places} from './places.js';
import {detail,hit,ground,worldX,worldZ,baseX,baseZ} from './kit.js';
const $=id=>document.getElementById(id),canvas=renderer.domElement;
const pos=player.position,tmp=new T.Vector3(),stick=[0,0],keys=new Set();
let cam=0,heading,tilt,dist,targetY,last=0,shadowKey='',msgT,drag,joy;
const open=()=>$('panel').open||$('album').open;
function size(){
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,MOBILE?1.2:1.6));
 renderer.setSize(innerWidth,innerHeight);
 camera.aspect=innerWidth/innerHeight;camera.near=.09;camera.far=760;
}
function tell(t){clearTimeout(msgT);$('toast').textContent=t;$('toast').hidden=false;msgT=setTimeout(()=>$('toast').hidden=true,2000)}

let map,crowd,people=true,loc,lift,stamp=0;
function go(i){
 loc=(i+places.length)%places.length;
 const [id,name,x,z,a]=places[loc];
 if($('panel').open)$('panel').close();
 $('help').hidden=true;keys.clear();endJoy();drag=null;
 pos.set(worldX(x),0,worldZ(z));targetY=pos.y=ground(pos.x,pos.z);
 heading=a;player.rotation.y=a;
 $('name').textContent=name;$('num').textContent=String(loc+1).padStart(2,'0')+' / '+places.length;
 $('nextName').textContent='下一站　'+places[(loc+1)%places.length][1];
 $('prev').title='上一站　'+places[(loc+places.length-1)%places.length][1];
 $('bar').style.width=(loc+1)/places.length*100+'%';
 map.select(loc);setCam(cam);map.update(pos,heading);crowd(state.time,pos,people);last=0
}
function setCam(i){
 cam=i;const p=places[loc];
 [dist,tilt,lift]=[[p[6],p[5],p[7]],[6,-.3,2.6],[68,-.76,0],[0,.05,1.39]][cam];
 for(const [j,b] of [...$('views').children].entries())b.setAttribute('aria-pressed',String(j===i));
 updateCamera()
}
function updateCamera(){
 const u=Math.sin(heading),v=Math.cos(heading);
 const game=cam===1,air=cam===2;
 // 隨鳥瞰高度調整近裁面，讓高處的地坪與標線保有深度精度。步行鏡頭仍能貼近建築。
 camera.near=air?T.MathUtils.clamp(-dist*Math.sin(tilt)*.04,.09,5):.09;
 scene.fog.near=air?148:57;scene.fog.far=air?323:149;
 let r=game?dist*Math.cos(tilt):dist;
 const h=game?.9-dist*Math.sin(tilt):lift;
 const desired=r;
 if(!air)for(let d=.32;d<r;d+=.145){
    const x=pos.x-d*u,z=pos.z-d*v;
    if(hit(x,z,.136,pos.y)||ground(x,z,pos.y)>pos.y+1){r=Math.max(0,d-.28);break}
 }
 player.visible=shadowBlob.visible=air||r>=1.98;
 // 八德道窄巷的預設取景需同時容納首層門牌和懸挑陽台，走離拍攝點後回到一般視角。
 const p=places[loc],wide=!cam&&p[8]?Math.max(0,1-Math.hypot(pos.x-worldX(p[2]),pos.z-worldZ(p[3]))/5):0;
 camera.fov=game?55:air?46:cam===3?67:56+wide*((p[8]||56)-56);
 if(!game&&camera.aspect<1.21){
   const x=(air?.464:.64)/camera.aspect;
   camera.fov=Math.min(93,Math.max(camera.fov,2*Math.atan(x)*180/Math.PI));
 }
 camera.updateProjectionMatrix();
 if(air){
  tmp.set(pos.x,4+pos.y,pos.z);
  camera.position.set(tmp.x-r*u*Math.cos(tilt),tmp.y-r*Math.sin(tilt),tmp.z-r*v*Math.cos(tilt));
 }else{
  if(!player.visible)r=0;
  const x=pos.x-u*r,z=pos.z-v*r;
  const up=Math.max(.5,ground(x,z,pos.y)+.36,pos.y+(r?h:1.45));
  camera.position.set(x,up,z);
  if(game&&r)tmp.set(pos.x,pos.y+.9,pos.z);
  else{
   const aim=r&&r<desired-.1?Math.min(tilt,.33-Math.atan(h/r)):tilt;
   tmp.set(x+u,up+Math.tan(aim),z+v)
  }
 }
 camera.lookAt(tmp);sky.position.copy(camera.position);
 let dx=Math.round((pos.x+u*10)/5)*5,dz=Math.round((pos.z+v*10)/5)*5;

 sun.target.position.set(dx,2,dz);sun.position.copy(sun.target.position).addScaledVector(SUN,88);
 shadowBlob.position.set(pos.x,targetY+.031,pos.z);
}
function draw(){
 const changed=detail(camera.position,false,cam===2),key=[sun.target.position.x,sun.target.position.z,cam].join('/');
 if(changed||key!==shadowKey){sun.shadow.needsUpdate=true;shadowKey=key}
 renderer.info.reset();renderer.render(scene,camera)
}
function move(dt){
 let f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)+stick[1];
 let t=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+stick[0];
 const a=Math.sin(heading),b=Math.cos(heading),l=Math.max(1,Math.hypot(f,t));
 let walking=false;
 if(f||t){
  const vx=(a*f-b*t)/l,vz=(b*f+a*t)/l;
  let speed=cam===2?11:keys.has('shift')?8.65:4.6;
  for(let i=0;i<4;i++){
   const step=dt*speed*.25;
   for(let [dx,dz] of [[vx*step,0],[0,vz*step]]){
     let x=pos.x+dx,z=pos.z+dz;
     if(!within(x,z))continue;
     if((hit(x,z,.4,targetY)||Math.abs(ground(x,z,targetY)-targetY)>.39))continue;
     targetY=ground(x,z,targetY);pos.x=x;pos.z=z;walking=true
   }
  }
  const rad=Math.atan2(vx,vz)-player.rotation.y;
  player.rotation.y+=Math.atan2(Math.sin(rad),Math.cos(rad))*Math.min(1,dt*15);
 }
 pos.y+=(targetY-pos.y)*Math.min(1,dt*25);state.time+=dt;

 animateHero(dt,walking?4.6:0,keys.has('shift'));skyU.t.value=state.time;crowd(state.time,pos,people);
}


function loop(t){
 if(!open()&&!document.hidden){
   let dt=Math.min(.045,last?(t-last)*.001:.016);last=t;
   move(dt);updateCamera();draw();
   if(t-stamp>95){
    stamp=t;map.update(pos,heading);
    let near=loc,value=Infinity;
    for(const [j,[,,a,b]] of places.entries()){
      const d=Math.hypot(worldX(a)-pos.x,worldZ(b)-pos.z);
      if(d<value){near=j;value=d}
    }
    $('location').textContent=places[near][1];
    if(!$('perf').hidden){
     const {calls,triangles}=renderer.info.render;
     $('perf').textContent=triangles.toLocaleString('en-US')+' 面　'+calls+' 次繪製　'+baseX(pos.x).toFixed(1)+' / '+baseZ(pos.z).toFixed(1)
    }
   }
 }
 requestAnimationFrame(loop)
}
function save(source,file){
 source.toBlob(blob=>{
  if(!blob)return tell('畫面輸出失敗');
  const a=document.createElement('a'),url=URL.createObjectURL(blob);
  a.download=file+'.png';a.href=url;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 },'image/png')
}
function endJoy(){stick.fill(0);joy=null;$('joy').firstChild.style.transform=''}

function sheet(){
 if(open()){$('panel').close();return}
 keys.clear();endJoy();drag=null;$('help').hidden=true;map.update(pos,heading);map.paint();$('panel').showModal()
}
let page=0;
function photos(n){
 page=mod(n,places.length/6);
 pausePlay();const oldLoc=loc,oldCam=cam,oldPose=[heading,dist,lift,tilt,player.rotation.y,targetY],oldPos=pos.clone();
 const w=912,h=526,pad=18,title=87,foot=59;
 const proof=$('proof');proof.width=3*pad+2*w;proof.height=title+3*(h+foot+pad);
 const g=proof.getContext('2d');
 g.fillStyle='#fffdf2';g.fillRect(0,0,proof.width,proof.height);
 const text=(t,x,y,size,c)=>{g.font='800 '+size+'px system-ui,"PingFang TC",sans-serif';g.fillStyle=c;g.fillText(t,x,y)};
 text('政大散步誌　 /　'+['從正門到四維道','商院、中圖與八德道','西側校園與運動場','醉夢溪與東側校園','綜院前庭與穿堂','校舍正面與入口','八德道與校園東側','校門、八德道與西區','學思樓、莊敬內舍與社資中心','樓名與廊下近景','綜合院館　前庭與塔樓','東側門、莊敬宿舍與法學院'][page],30,58,39,'#153a51');
 text('NCCU    ·    65%     /     '+String(page+1).padStart(2,'0'),proof.width-340,55,27,'#1b786a');
 try{
  renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;cam=0;
  for(let i=0;i<6;i++){
    const at=page*6+i;go(at);crowd(state.time,pos,false);draw();
    const x=pad+(w+pad)*(i%2),y=title+(h+foot+pad)*Math.floor(i/2);
    g.drawImage(canvas,x,y,w,h);
    text(String(at+1).padStart(2,'0'),x+8,y+h+42,29,'#148373');
    text(places[at][1],x+70,y+h+42,32,'#173953')
  }
 }finally{
   size();cam=oldCam;go(oldLoc);pos.copy(oldPos);[heading,dist,lift,tilt,player.rotation.y,targetY]=oldPose;
   updateCamera();crowd(state.time,pos,people);map.update(pos,heading);draw()
 }
 if(!$('album').open)$('album').showModal()
}
function mod(a,n){return (a+n)%n}
function pausePlay(){keys.clear();endJoy();drag=null;last=0}
function inputs(){
 $('photos').onclick=()=>photos(Math.floor(loc/6));$('before').onclick=()=>photos(page-1);$('after').onclick=()=>photos(page+1);
 $('export').onclick=()=>save($('proof'),'NCCU65-Album-'+(page+1));$('return').onclick=()=>$('album').close();
 $('album').onclose=()=>{if(!$('album').open){$('proof').width=1;last=0}};

 for(const [i,b] of [...$('views').children].entries())b.onclick=()=>setCam(i);
 for(const id of ['miniBtn','map','pick'])$(id).onclick=sheet;
 $('prev').onclick=()=>go(loc-1);$('next').onclick=()=>go(loc+1);
 $('close').onclick=()=>$('panel').close();$('panel').onclose=pause;
 $('panel').onclick=e=>{if(e.target===$('panel'))$('panel').close()};
 $('reset').onclick=()=>go(loc);$('tips').onclick=()=>{$('help').hidden=!$('help').hidden};
 $('shot').onclick=()=>{draw();save(canvas,'NCCU65-'+places[loc][0]+'-'+cam);tell('已匯出無介面的場景')};
 $('people').onclick=()=>{people=!people;$('people').textContent=people?'隱藏散步學生':'顯示散步學生'};
 addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  const v=e.key.toLowerCase();
  if(open()){if(v==='m'&&$('panel').open)sheet();return}
  if(v.startsWith('arrow'))e.preventDefault();
  keys.add(v);if(e.repeat)return;
  if(/^[1-9]$/.test(v))go(Number(v)-1);
  if(v==='f')setCam(0);if(v==='v')setCam((cam+1)%4);if(v==='r')go(loc);if(v==='m')sheet();if(v==='t')setCam(2);
  if(v==='q')go(loc-1);if(v==='e')go(loc+1);
  if(v==='n')$('people').click();if(v==='p')$('perf').hidden=!$('perf').hidden;
  if(v==='h')$('hud').hidden=!$('hud').hidden;
  if(v==='escape'){$('hud').hidden=false;$('help').hidden=true}
 });
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 function pause(){keys.clear();endJoy();drag=null;last=0}
 document.addEventListener('visibilitychange',pause);addEventListener('blur',pause);
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,e.pointerId];canvas.setPointerCapture(e.pointerId);$('help').hidden=true};
 canvas.onpointermove=e=>{
   if(drag?.[2]!==e.pointerId||e.buttons===0)return;
   const dx=e.clientX-drag[0],dy=e.clientY-drag[1],clamp=T.MathUtils.clamp;

   heading+=dx*.0055;
   tilt=cam===2?clamp(tilt-dy*.004,-1.52,-.04):cam===1?clamp(tilt-dy*.004,-1.15,.05):clamp(tilt+dy*.0034,-.55,.96);
   drag=[e.clientX,e.clientY,e.pointerId]
 };
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 canvas.onwheel=e=>{
  e.preventDefault();const clamp=T.MathUtils.clamp,f=Math.exp(clamp(e.deltaY,-130,130)*.0024);
  if(cam===3)return;
  dist=cam===2?clamp(dist*f,22,275):cam===1?clamp(dist+e.deltaY*.006,3.5,14):clamp(dist*f,4.5,20);
 };
 $('joy').onpointerdown=e=>{joy=e.pointerId;$('joy').setPointerCapture(joy);$('joy').onpointermove(e)};
 $('joy').onpointermove=e=>{
  if(joy!==e.pointerId)return;
  let r=$('joy').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,n=Math.max(33,Math.hypot(x,y));
  stick[0]=x/n;stick[1]=-y/n;$('joy').firstChild.style.transform='translate('+stick[0]*30+'px,'+(-stick[1]*30)+'px)'
 };
 $('joy').onpointerup=$('joy').onpointercancel=endJoy;

 addEventListener('resize',()=>{size();last=0});
}

function start(){
 renderer.info.autoReset=false;scene.fog=new T.Fog('#d7edfa',64,160);
 sun.intensity=.82;hemi.intensity=.73;
 player.traverse(m=>m.castShadow=false);sun.shadow.autoUpdate=false;
 scene.background=new T.Color('#b5e4ff');size();build();crowd=stroll();map=guide(go);inputs();
 const query=new URLSearchParams(location.search);people=!query.has('quiet');
 cam=Math.max(0,['walk','game','air','eye'].indexOf(query.get('camera')));
 go(Math.max(0,places.findIndex(p=>p[0]===query.get('view'))));
 $('people').textContent=people?'隱藏散步學生':'顯示散步學生';
 move(.016);updateCamera();draw();$('load').hidden=true;
 if(query.has('album'))photos(Number(query.get('album'))-1||0);else if(query.has('map'))sheet();if(query.has('perf'))$('perf').hidden=false;
 requestAnimationFrame(loop)
}
requestAnimationFrame(start)
