import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {toon,outline,GRAD} from 'campus/render/kit.js';
import D from './data.json';
import EX from './outer.json';
import {nonCampus,allEx,matching,extraDetail,areaPanel,overlay} from './outerui.js';
import {streets} from './geometry.js';
import {land} from './land.js';
import {pt,campus,stripes,forecourt} from './geometry.js';
const $=s=>document.getElementById(s),all=s=>Array.from(document.querySelectorAll(s));
const {buildings:B,roads:R,mpp:M}=D;
let districtRegion=0;
const map=$('map'),old=$('old'),ov=$('overlay'),ctx=ov.getContext('2d'),oc=old.getContext('2d'),vp=$('viewport'),aside=document.querySelector('aside');
const renderer=new T.WebGLRenderer({canvas:map,antialias:true,preserveDrawingBuffer:true,alpha:false});
renderer.outputEncoding=T.sRGBEncoding;renderer.setClearColor('#e3eae9');renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.enabled=true;
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
const cam=new T.OrthographicCamera(-1,1,1,-1,.5,3500);
cam.position.set(-184,920,702);
const ctrl=new OrbitControls(cam,map);
ctrl.screenSpacePanning=false;ctrl.minPolarAngle=.00001;ctrl.maxPolarAngle=1.34;ctrl.minZoom=.28;ctrl.maxZoom=36;
let w=1,h=1,dpr=1,selected=null,mode='white',pending=false,region=0,ratio=.42,sx=50;
const compare=()=>mode==='mix'||mode==='split';
const blind=()=>mode==='split';
const kinds=['保留','局改','重建','待查'],tints=['#60bea2','#f3c477','#f58669','#879ab7'];
let mapScenes={w:new T.Scene(),a:new T.Scene()},scene=mapScenes.w;
const sun=new T.DirectionalLight('#fff6e7',.62);
sun.position.set(-420,620,205);sun.target.position.set(0,0,-110);scene.add(sun.target);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-633,right:633,bottom:-633,top:633,near:35,far:1650});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.26;sun.shadow.bias=-.00012;
scene.add(sun,new T.HemisphereLight('#deedff','#b2c2c8',.46));
const lineMat=new T.LineBasicMaterial({color:'#3f5659',transparent:true,opacity:.25});
const parts=[];
land(scene,mapScenes.a);
const model=campus(s=>toon(s),(m,t,b)=>{
  parts.push(m);m.userData={b,normal:m.material};m.castShadow=t.h>1;m.receiveShadow=true;
  if(t.h>1){
   if(t.h-t.base>2)outline(m,.055);
   const edges=new T.LineSegments(new T.EdgesGeometry(m.geometry,18),lineMat);
   m.add(edges);
  }
});
scene.add(model,forecourt(s=>toon(s)));stripes(scene);
const {city,past,fronts}=streets(s=>toon(s),(m,t,b)=>{
 parts.push(m);m.userData={b,normal:m.material};
 if(b.year===2022||b.pins.length||b.areaM>62)m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry,16),lineMat))
});
scene.add(city,past,fronts);

const presets=[['全區',779,357,1705,1430],['中軸',744,393,565,490],['四維道',649,392,825,438],['八德道',753,262,619,341],['運動區',401,657,613,610],['東側',1142,483,585,570],['指南路',688,155,785,355],['萬壽路',1060,17,840,475],['莊敬外舍',974,88,403,346],['校內',720,546,1430,1035]];
const px=(p,height=0)=>{const q=pt(p,height).project(cam);return [(q.x+1)*w/2,(1-q.y)*h/2]};
function fit(x,y,ww,hh){
 let dest=pt([x,y]);cam.position.add(dest.clone().sub(ctrl.target));ctrl.target.copy(dest);
 let flat=ctrl.getPolarAngle()<.01;
 cam.zoom=Math.max(.28,Math.min(18,(w-42)/(ww*M),(h-65)/(hh*M*(flat?1:.83))));
 cam.updateProjectionMatrix();ctrl.update();draw();
}
function preset(i,clear=true){
 $('legend').hidden=!(mode==='mix'||$('roads').checked);
 region=i;districtRegion=i;if(clear)selected=null;
 $('filter').value=({6:'指南路',7:'萬壽路',8:'莊敬外舍'})[i]||'全部';$('search').value='';
 all('#areas button').forEach((btn,k)=>btn.classList.toggle('active',i===k));
 fit(...presets[i].slice(1));details();recolor();list();
}
function changePOV(angle,az){
 cam.position.copy(ctrl.target).add(new T.Vector3().setFromSphericalCoords(1200,angle,az));
 ctrl.update();if(region!==null)fit(...presets[region].slice(1));else if(selected)focus(selected);draw()
}
function resize(){
 let a=vp.clientWidth,b=vp.clientHeight;if(!a||!b)return;
 w=a;h=b;dpr=Math.min(2,window.devicePixelRatio||1);
 renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
 for(let c of [ov,old]){c.width=map.width;c.height=map.height}
 ctx.setTransform(dpr,0,0,dpr,0,0);
 Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});cam.updateProjectionMatrix();
 if(region!==null)fit(...presets[region].slice(1));else if(selected)focus(selected);draw();
}
function focus(b){
 const p=mode==='game'&&!b.streetBlock?b.gamept:b.p,q=!b.streetBlock&&compare()&&$('pair').value.includes('g')?b.gamept:p;
 const size=Math.max(b.streetBlock?123:190,b.dims[0]/M*1.85,(b.gameDims?.[0]||0)/M*1.62,b.height*3.1);
 const a=ctrl.getAzimuthalAngle(),depth=Math.min(b.height*1.3,(b.mainH||b.height)*.45*Math.tan(ctrl.getPolarAngle())/M);
 fit((p[0]+q[0])/2-Math.sin(a)*depth,(p[1]+q[1])/2-Math.cos(a)*depth,size*1.35+Math.abs(p[0]-q[0]),size+Math.abs(p[1]-q[1]));
}
function choose(b){
 $('legend').hidden=!(compare()||$('roads').checked);
 if(!b)return;if(b.year===2022&&!$('history').checked){$('history').checked=true;past.visible=true;renderer.shadowMap.needsUpdate=true}if(b.streetBlock&&mode==='game')setMode('white');selected=b;region=null;all('#areas button').forEach(a=>a.classList.remove('active'));focus(b);
 recolor();details();list();aside.scrollTop=0;$('info').scrollTop=0;draw()
}
function recolor(){
 const color=$('color').checked;
 for(let m of parts){let b=m.userData.b;
  m.material=b===selected?toon('#ffe18a'):b.streetBlock?m.userData.normal:color?toon(tints[kinds.indexOf(b.decision)]):m.userData.normal;
 }
 draw()
}
function tag(b){if(b.streetBlock)return b.year===2022?'<span class="tag a4">歷史</span>':'<span class="tag a5">新建模</span>';return '<span class="tag a'+kinds.indexOf(b.decision)+'">'+b.decision+'</span>'}
function number(n){return Number(n).toFixed(1)}
const dims=d=>d.map(number).join(' × ');
function details(){
 const panel=$('info');let b=selected;
 if(b?.streetBlock)return extraDetail(panel,b,choose,()=>preset(0));
 if(!b&&[0,6,7,8].includes(region??districtRegion))return areaPanel(panel,region??districtRegion,choose);
 if(!b){
  const info=region===2?['四維道','11.52°','空照廣場段方位','10.32°','遊戲對位後角差','四維道廣場段與八德道西段的夾角僅約 0.11°。開啟道路軸線，俯視比較兩條路。']:
  region===3?['八德道','11.63°','西段方位','11.51°','東段方位','東西兩段近乎平行。空橋與出入口可先固定，整修計畫另分圖層驗證。']:
  region===4?['運動區','177 m','跑道外緣長邊','16.8°','遊戲方向差','遊戲跑道等比換算後約 90.1 × 50.4 公尺。體育館和司令台要一起定位。']:
  region===5?['東側及宿舍','65.1 m','法學院長邊','63.6 m','莊敬九舍長邊','法學院可沿用立面。宿舍群需先釐清連棟邊界，再調整走道和出入口。']:
  region===1?['校園中軸','89.93°','與八德道的夾角','29.45 m','行政大樓主樓高','先找校門、噴水池與四維堂。行政樓前的階梯與樹池需依現況照片細化。']:
  ['山下校區總覽','48 處','建物與設施','36 處','採用市府 3D 資料','點選建物查看實際尺度估算、遊戲投影及保留建議。選「疊圖」可比較位置。'];
  panel.innerHTML='<span class="overline">NCCU100　/　'+(region?'區域比較':'地圖對位研究')+'</span><h2>'+info[0]+'</h2><div class="metrics"><div><b>'+info[1]+'</b><small>'+info[2]+'</small></div><div><b>'+info[3]+'</b><small>'+info[4]+'</small></div></div><p class="data">'+info[5]+'</p><div class="stats">'+kinds.map((k,i)=>'<button class="tag a'+i+($('filter').value===k?' chosen':'')+'"><b>'+B.filter(b=>b.decision===k).length+'</b>'+k+'</button>').join('')+'</div>';
  all('.stats button').forEach((el,i)=>el.onclick=()=>{$('filter').value=$('filter').value===kinds[i]?'全部':kinds[i];$('search').value='';list();details();draw()});
  return
 }
 let height=b.mainH?'<b>'+b.mainH+'</b><small>主體參考高 m</small>':b.height>1?'<b>'+number(b.height)+'</b><small>模型最高 m</small>':'<b>'+Math.round(b.areaM).toLocaleString()+'</b><small>投影 m²</small>';
 panel.innerHTML='<div class="between"><span class="overline">'+b.code+'　/　'+b.area+'</span><button id="back" class="close" aria-label="返回全區">×</button></div><div class="between"><h2>'+b.name+'</h2>'+tag(b)+'</div><div class="metrics"><div style="flex:2"><b>'+dims(b.dims)+'</b><small>現實外接長寬估值 m</small></div><div>'+height+'</div></div><p class="data">遊戲投影　'+(b.gameDims?dims(b.gameDims)+' m':'未單獨提取')+'<br>對位點距離　'+number(b.dist/D.scale)+' m'+(b.ang==null?'':'　方向差 '+number(b.ang)+'°')+'</p><p class="callout">'+b.why+'</p><details><summary>'+b.method+'　·　輪廓可信度'+b.quality+'</summary><p>'+b.source+'</p><p>模型最高 '+b.height+' m　水平面積 '+Math.round(b.areaM).toLocaleString()+' m²</p><p>遊戲來源　'+b.src+'</p></details>'+(b.street?'<p class="data"><a target="_blank" rel="noopener" href="'+b.street+'">在 Google 街景核對 ↗</a></p>':'')+'<div class="between prevnext"><button id="prev">‹ 上一處</button><button id="locate">重新定位</button><button id="next">下一處 ›</button></div>';
 $('back').onclick=()=>preset(0);$('locate').onclick=()=>focus(b);
 let seq=filtered();if(!seq.includes(b)||seq.length===1)seq=B;
 $('prev').onclick=()=>choose(seq[(seq.indexOf(b)+seq.length-1)%seq.length]);$('next').onclick=()=>choose(seq[(seq.indexOf(b)+1)%seq.length])
}
const catalog=[...B,...nonCampus];
const filtered=()=>{let s=$('search').value.toLowerCase().trim(),f=$('filter').value;
 return (s?[...B,...allEx]:catalog).filter(b=>(f==='全部'||f===b.decision||(f==='莊敬外舍'&&b.year===2022)||b.pins?.some(t=>t.name.startsWith(f)))&&((b.code+b.name+b.area).toLowerCase().includes(s)||matching(b,s)))
};
function list(){
 let f=filtered();$('counts').textContent=f.length+' 筆';
 $('list').innerHTML=f.map(b=>'<button class="'+(b===selected?'on':'')+'"><small>'+b.code+'</small>'+b.name+tag(b)+'</button>').join('')||'<p class="data">沒有符合的項目。</p>';
 all('#list button').forEach((el,i)=>el.onclick=()=>choose(f[i]))
}
const names={a:'平面圖',g:'原遊戲',w:'白模'};
const layers=()=>compare()?$('pair').value:mode==='white'?'w':mode==='game'?'g':'a';
function curtain(){
 let s=blind()?sx:ratio*100;
 $('pct').textContent=blind()?'左 '+Math.round(s)+'%　右 '+Math.round(100-s)+'%':''+names[layers()[1]]+' 不透明度 '+Math.round(s)+'%';
 $('splitLine').style.left=s+'%';old.style.clipPath=blind()?'inset(0 0 0 '+s+'%)':'none';
 old.style.opacity=blind()?1:ratio;
}
function setMode(m){
 mode=m;let l=layers();
 all('#modes button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.m===m));
 $('mixctl').hidden=!compare();$('splitLine').hidden=!blind();old.hidden=!compare();
 $('legend').hidden=!(m==='mix'||$('roads').checked||selected&&compare());
 if(compare()){
  $('pctA').textContent=names[l[0]];$('pctB').textContent=names[l[1]];
  $('alpha').value=blind()?sx:ratio*100;curtain();
 }
 if(l.includes('g')&&!mapScenes.g){
  $('wait').textContent='正在載入遊戲場景…';$('wait').hidden=false;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   try{mapScenes.g=require('./game.js').default;draw()}catch(err){console.error(err);$('wait').textContent='遊戲載入失敗，請重新整理'}
  }))
 }
 draw();
}
function draw(){
 if(!pending){pending=true;requestAnimationFrame(render)}
}
const activeColors=['#007969','#d85126'];
let clicks=[];
function markup(l){
 clicks=[];const isGame=l==='g',isWhite=l==='w',mix=mode==='mix',clip=blind();
 ctx.clearRect(0,0,w,h);ctx.lineJoin='round';ctx.lineCap='round';
 function stroke(ps,col,width,dash=[],close=false){
  ctx.beginPath();ps.forEach((a,i)=>i?ctx.lineTo(...a):ctx.moveTo(...a));if(close)ctx.closePath();
  ctx.strokeStyle=col;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
 }
 const reserved=[];
 function label(pos,title,bg,fg,size=12,b=null,force=false){
  let [x,y]=pos;x=Math.round(x);y=Math.round(y);
  ctx.font='600 '+size+'px -apple-system,"PingFang TC",sans-serif';
  const r=Math.ceil(ctx.measureText(title).width/2)+7,sy=size/2+4;
  if(x<-r||x>w+r||y<0||y>h)return;
  if(!force&&(x+r>w-3||x-r<2||y<12||y>h-20||reserved.some(([X,Y,R,S])=>Math.abs(X-x)<r+R+4&&Math.abs(Y-y)<S+sy+4)))return;
  reserved.push([x,y,r,sy]);if(b)clicks.push([b,x,y,r,sy]);
  ctx.beginPath();ctx.roundRect(x-r,y-sy,r*2,sy*2,5);ctx.fillStyle=bg;
  ctx.shadowColor='#163d4230';ctx.shadowBlur=4;ctx.shadowOffsetY=1;ctx.fill();ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(title,x,y+.5)
 }
 function shapes(b,game,emph){
  const fill=game?b.shell:b.fp;
  for(const f of fill)for(const p of [f.p,...(f.holes||[])]){
   let pts=p.map(v=>px(v));
   if(emph)stroke(pts,'#ffffffc7',4.1,[],true);
   stroke(pts,activeColors[+game],emph?2.6:1.3,game?[5,3]:[],true)
  }
 }
 if(mix&&ratio>0&&ratio<1){
  ctx.globalAlpha=selected?.48:.77;
  for(let b of B){if(b===selected)continue;if(l.includes('w'))shapes(b,false,false);if(l.includes('g'))shapes(b,true,false)}
  ctx.globalAlpha=1
 }
 if($('plan').checked){
  let nodes=[[751,275],[672,259],[590,242],[525,228],[512,287],[499,357]].map(p=>px(p));
  stroke(nodes,'#fffc',13);stroke(nodes,'#8658b2bb',10);stroke(nodes,'#fff',1.5,[6,6]);
  label([nodes[1][0],nodes[1][1]-22],'八德道西段整修概位','#6b4299','#fff',12);
 }
 if($('roads').checked){
  R.forEach((r,i)=>{
   const a=r.line.map(p=>px(p)),b=r.overlay.map(p=>px(p));
   stroke(a,'#fffef0c7',5);stroke(a,activeColors[0],i<5?3:1.9);
   stroke(b,'#fffef0ce',5,[7,6]);stroke(b,activeColors[1],i<5?3:1.9,[7,6]);
  });
  for(let i of [2,0,1,3,4,5,6,7,8,9,10]){
   let r=R[i],[[x,y],[X,Y]]=r.line.map(p=>px(p)),u=i===4?.64:.5;
   if(cam.zoom>1.9||i<5)label([x*(1-u)+X*u,y*(1-u)+Y*u-10],r.name+(cam.zoom>1.65?' '+r.A.theta.toFixed(2)+'°':''),'#026c64','#fff',11)
  }
 }
 overlay({mode,zoom:cam.zoom,label,px,stroke,selected,l,core:B});
 if(selected&&!selected.streetBlock){
  let b=selected,game=l.includes('g'),real=l!=='g';
  if(real)shapes(b,false,true);if(game)shapes(b,true,true);
  const a=px(b.p),c=px(b.gamept);
  if(game&&real){
   stroke([a,c],'#fff',4);stroke([a,c],'#354453',2,[4,4]);
   if(Math.hypot(a[0]-c[0],a[1]-c[1])>58)label([(a[0]+c[0])/2,(a[1]+c[1])/2],number(b.dist/D.scale)+' m','#263c43','#fff',12,null,true);
   label([c[0],c[1]+15],'遊戲','#bf512c','#fff',11,b,true)
  }
  const p=isGame?c:px(b.p,l.includes('w')?(b.mainH||b.height):0);
  label([p[0],p[1]-13],b.name,'#006c60','#fff',13,b,true)
 }
 if($('names').checked){
  const first=[14,7,29,8,27,37,1,4,45,28,33,46,22,10,24,2,3,15,19,32,38,23,34,48,47,6,5,11];
  for(let id of [...first,...B.map((_,i)=>i+1).filter(n=>!first.includes(n))]){
   let b=B[id-1];if(b===selected)continue;
   if(cam.zoom<1.9&&!first.slice(0,cam.zoom<.95?10:19).includes(id))continue;
   if(kinds.includes($('filter').value)&&b.decision!==$('filter').value)continue;
   let p=px(isGame?b.gamept:b.p,isWhite||l[0]==='w'?b.mainH||b.height:0);
   if(clip&&l[1]==='g'){
    let s=sx*w/100,gp=px(b.gamept);
    if(p[0]>=s&&gp[0]<s)continue;
    if(p[0]>=s)p=gp;
   }
   label(p,b.name.split('（')[0],isGame?'#fff7eced':'#fffffff2',isGame?'#654226':'#1b4242',cam.zoom<1.65?11:12,b)
  }
 }
}
// 每一層都用同一個水平面中心。只有點選連結時才連線，離線頁不抓取也不保存圖磚。
function tileLinks(){
 const x=ctrl.target.x/M+768,z=ctrl.target.z/M+512;
 const col=219598+Math.floor(x/256),row=112270+Math.floor(z/256);
 const stamp=row+'/'+col;
 if($('tileKey').dataset.stamp===stamp)return;
 $('tileKey').dataset.stamp=stamp;
 $('tileKey').textContent='中心圖磚　18 / '+stamp;
 for(const name of ['PHOTO2','EMAP']){
  $('map-'+name).href='https://wmts.nlsc.gov.tw/wmts/'+name+'/default/GoogleMapsCompatible/18/'+stamp
 }
}
function render(){
 tileLinks();
 pending=false;let l=layers();if(l.includes('g')&&!mapScenes.g)return;
 let stats=[];
 function show(k){
  let scene=mapScenes[k];fronts.visible=cam.zoom>1.4;
  renderer.render(scene,cam);let r=renderer.info.render;
  stats.push(names[k]+' '+r.triangles.toLocaleString()+' 個三角形，'+r.calls.toLocaleString()+' 次繪製');
 }
 if(l.length===2){show(l[1]);oc.drawImage(map,0,0)}
 show(l[0]);markup(l);
 $('wait').hidden=true;$('perf').textContent=stats.join('。');
 $('needle').setAttribute('transform','rotate('+(Math.atan2(Math.sin(ctrl.getAzimuthalAngle()),Math.cos(ctrl.getAzimuthalAngle())*Math.cos(ctrl.getPolarAngle()))*180/Math.PI)+' 16 16)');
 const span=[200,100,50,25,20,10,5,2,1].find(v=>v*cam.zoom<(w<440?65:114))||1;
 document.querySelector('#scale i').style.width=span*cam.zoom+'px';
 document.querySelector('#scale b').textContent=span+' m';
 $('top').classList.toggle('active',ctrl.getPolarAngle()<.01);$('tilt').classList.toggle('active',ctrl.getPolarAngle()>=.01)
}
function slide(value){
 if(blind())sx=value;else ratio=value/100;
 $('alpha').value=value;curtain();markup(layers())
}
$('alpha').oninput=e=>slide(+e.target.value);
const knob=document.querySelector('#splitLine button');
let moving=null;knob.onpointerdown=e=>{moving=e.pointerId;knob.setPointerCapture(e.pointerId);ctrl.enabled=false;e.preventDefault();e.stopPropagation()};
knob.onlostpointercapture=knob.onpointercancel=knob.onpointerup=()=>{moving=null;ctrl.enabled=true};
knob.onpointermove=e=>{if(moving===e.pointerId&&e.buttons&&knob.hasPointerCapture(e.pointerId))slide(Math.max(1,Math.min(99,100*(e.clientX-vp.getBoundingClientRect().left)/w)))};
knob.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))slide(Math.max(0,Math.min(100,sx+(e.key==='ArrowLeft'?-4:4))))};
function zoom(f){cam.zoom=T.MathUtils.clamp(cam.zoom*f,ctrl.minZoom,ctrl.maxZoom);cam.updateProjectionMatrix();region=null;draw()}
$('plus').onclick=()=>zoom(1.38);$('minus').onclick=()=>zoom(1/1.38);
$('home').onclick=()=>{preset(0);changePOV(.64,-.206);aside.scrollTop=0};
$('north').onclick=()=>changePOV(ctrl.getPolarAngle(),0);$('top').onclick=()=>changePOV(.00001,0);$('tilt').onclick=()=>changePOV(.68,-.206);
$('guide').onclick=()=>$('help').showModal();document.querySelector('#help .close').onclick=()=>$('help').close();
$('wide').onclick=()=>document.querySelector('main').classList.toggle('wideview');
$('pins').onchange=draw;
$('history').onchange=()=>{past.visible=$('history').checked;renderer.shadowMap.needsUpdate=true;if(selected?.year===2022){selected=null;preset(8)}details();draw()};
$('plan').onchange=()=>{$('planNote').hidden=!$('plan').checked;if($('plan').checked){preset(3);changePOV(.00001,0)}draw()};
$('names').onchange=draw;$('roads').onchange=()=>{$('legend').hidden=!(mode==='mix'||$('roads').checked||selected&&compare());draw()};
$('color').onchange=()=>{if($('color').checked&&!layers().includes('w'))setMode('white');recolor()};$('pair').onchange=()=>setMode(compare()?mode:'mix');
$('search').oninput=()=>{if($('search').value)$('filter').value='全部';list()};$('filter').onchange=()=>{details();list();draw()};
$('areas').innerHTML=presets.map(p=>'<button>'+p[0]+'</button>').join('');
all('#areas button').forEach((a,i)=>a.onclick=()=>{preset(i);aside.scrollTop=0;$('info').scrollTop=0});
all('#modes button').forEach(el=>el.onclick=()=>setMode(el.dataset.m));
ctrl.addEventListener('change',draw);
let start=null;
map.addEventListener('wheel',()=>region=null,{passive:true});
map.addEventListener('pointerdown',e=>{start=e.button===0&&e.isPrimary?[e.clientX,e.clientY]:null});
map.addEventListener('pointermove',e=>{if(e.buttons&&(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5))region=null});
map.addEventListener('pointerup',e=>{
 if(!ctrl.enabled||!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return;
 start=null;
 let {left,top}=map.getBoundingClientRect(),x=e.clientX-left,y=e.clientY-top;
 const tag=clicks.find(([b,u,v,r,s])=>Math.abs(x-u)<r&&Math.abs(y-v)<s);
 if(tag)return choose(tag[0]);
 let l=layers(),side=blind()?(x/w<sx/100?l[0]:l[1]):l[0];
 if(side==='w'||mode==='mix'&&l.includes('w')){
  let rc=new T.Raycaster();rc.setFromCamera({x:2*x/w-1,y:1-2*y/h},cam);
  let hit=rc.intersectObjects(past.visible?parts:parts.filter(m=>m.userData.b.year!==2022),false)[0];if(hit)return choose(hit.object.userData.b)
 }
 const inside=p=>{let z=false;for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [u,v]=px(p[i]),[a,c]=px(p[j]);
  if((v>y)!==(c>y)&&x<(a-u)*(y-v)/(c-v)+u)z=!z
 }return z};
 const hit=(side==='g'?B:[...B,...allEx]).find(b=>(b.year!==2022||past.visible)&&(side==='g'?b.shell:b.fp).some(f=>inside(f.p)&&!f.holes?.some(inside)));
 if(hit)return choose(hit);
 if(selected){selected=null;details();list();recolor()}
});
map.addEventListener('pointermove',event=>{if(event.pointerType==='mouse'&&!event.buttons)event.stopImmediatePropagation()},{capture:true});
$('snap').onclick=()=>{
 if(layers().includes('g')&&!mapScenes.g)return;
 render();const out=document.createElement('canvas');out.width=map.width;out.height=map.height;
 const c=out.getContext('2d');c.drawImage(map,0,0);
 if(compare()){c.save();if(blind()){let x=sx/100*map.width;c.beginPath();c.rect(x,0,map.width,map.height);c.clip()}else c.globalAlpha=ratio;c.drawImage(old,0,0);c.restore()}
 c.drawImage(ov,0,0);c.scale(dpr,dpr);
 if(blind()){c.fillStyle='white';c.fillRect(sx/100*w-1,0,2,h)}
 c.fillStyle='#133e3af0';c.fillRect(0,h-35,w,35);
 c.fillStyle='#fff';c.font='bold 13px sans-serif';c.fillText('政大山下校區  /  '+layers().split('').map(k=>names[k]).join(blind()?'  |  ':' × ')+(selected?'　'+selected.name:''),12,h-13);
 if(w>580){c.textAlign='right';c.font='12px sans-serif';c.fillText('臺北市都發局、民政局  ·  國土測繪中心  ·  NCCU100 v2.41.0',w-12,h-13)}
 const a=document.createElement('a');a.download='NCCU-'+(selected?.code||presets[region??districtRegion][0])+($('history').checked&&layers().includes('w')?'-含莊外':'')+'-'+mode+'.png';out.toBlob(blob=>{a.href=URL.createObjectURL(blob);document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)},'image/png')
};
resize();preset(0);changePOV(.68,-.206);setMode('white');new ResizeObserver(resize).observe(vp);
const jump=new URLSearchParams(location.search).get('view');
if(jump==='shops'||jump==='wanshou'||jump==='dorm'){preset(jump==='shops'?6:jump==='dorm'?8:7);changePOV(.6,-.21)}
if(jump==='street'){preset(6);choose(EX.buildings.find(t=>t.pins.some(p=>p.num==='67'&&p.side==='北')));changePOV(1.04,-.201);zoom(1.7)}
if(jump==='siwei'){preset(2);changePOV(.00001,0);$('roads').checked=true;ratio=.36;setMode('mix')}
if(jump==='bade'){$('plan').checked=true;$('plan').onchange()}
if(jump==='track'){preset(4);changePOV(.00001,0);setMode('mix');choose(B[28])}
if(jump==='admin'){setMode('white');choose(B[13]);changePOV(.86,Math.PI-.206)}
if(jump==='plan'||jump==='air'){preset(1);changePOV(.00001,0);$('pair').value='aw';setMode('split')}
if(jump==='decisions'){preset(9);$('color').checked=true;recolor()}
