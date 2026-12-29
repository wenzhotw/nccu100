import {H,ink,uv,Surfaces,labelUV,prepareTextures} from './textures.js';
import {Room,rect,local,box,pi,oak,walnut,dark,steel,cream,monitor,group} from './room.js';
import {plant,sofa,roundDesk,rail,stairs,benches,floorMark} from './furniture.js';
import {basement} from './basement.js';
import {tree,mascot} from './season.js';
import {addStaff} from './staff.js';

const atrium=[[-4.87,-5.28],[4.87,-5.28],[4.87,-.97],[0,3.8],[-4.87,-.97]];
const stairwell=rect(8.04,-6.35,9.94,-.95);
const outline1=[[-11.7,-12.6],[23.25,-12.6],[23.25,4.76],[17.45,10.6],[11.6,10.6],[11.6,7.22],[8.8,7.22],[8.8,10.6],[6,10.6],[6,13.56],[-2.78,13.56],[-15.16,1.15],[-15.16,-6.34],[-16.52,-6.34],[-16.52,-9.84],[-11.7,-9.84]];
const outline2=[[-11.7,-12.6],[6,-12.6],[6,-15.38],[8.9,-18.3],[20.85,-18.3],[23.3,-15.77],[23.3,-.72],[11.6,-.72],[11.6,7.22],[8.8,7.22],[8.8,10.6],[1.32,10.6],[1.32,13.56],[-2.78,13.56],[-15.16,1.15],[-15.16,-6.34],[-17.95,-6.34],[-17.95,-9.42],[-11.7,-9.42]];
function lift(r){
  const p=local(r.b,10.2,5.9,pi);
  p(0,1.61,0,2.81,3.22,2.59,'#dcdacb');p(0,1.13,1.31,1.87,2.26,.147,dark);
  for(let i of [-.43,.43])p(i,1.068,1.396,.839,2.135,.074,'#bac4c4');
  p(1.13,1.1,1.321,.109,.336,.053,dark);p(1.13,1.15,1.352,.05,.05,.02,'#edcc6d',0);
  r.label('電梯',10.2,2.59,4.567,pi,1.23,.334);
}
function lounge(r){
  const b=r.b;
  // 從入口看，兩張椅背在前，長列在左，聖誕樹靠圓桌區。中間保留橫向空間。
  for(let [s,y,c] of [[1,.009,'#907765'],[.933,.015,'#79b749']]){
    b.cap([[-5.2,-2.01],[5.2,-2.01],[5.2,.52],[1.98,3.49],[0,4.04],[-1.98,3.49],[-5.2,.52]].map(([x,z])=>[x*s,(z-1)*s+1]),y,c);
  }
  r.s.face(ink,[[1.35,.022,.531],[-1.35,.022,.531],[-1.35,.022,1.717],[1.35,.022,1.717]],uv(0,360,328,152));
  for(const z of [-1.325,-.135])sofa(b,3.185,z,-H);
  for(const x of [-1.38,-.06,1.26])sofa(b,x,2.71,pi);
  for(const z of [-.998,.255])sofa(b,-3.322,z,H);
  tree(r.deco,-.53,-.71);
  for(let i of [-1,1])for(let j of [-1,1])r.column(i*4.87,j===-1?-5.28:-.97);
  r.column(0,-5.28);r.column(0,4.17);floorMark(r,4.87,-.97);
  for(let x of [-9.54,-2.47,3.92]){
    r.shelf(x,-4.465,2.66,H,'books',1.366);
    for(let z of [-5.294,-3.65])plant(b,x,1.416,z,.625);
  }
  for(let x of [-6.93,1.127])roundDesk(b,x,-4.02);
  r.sign('閱報區',-8.5,2.717,-1.626,0,1.79)
}
function entry(r){
  const b=r.b;
  for(let side of [-1,1]){
    const z=side<0?-2.416:2.8,offset=side<0?0:1.48;
    box(b,20.23+offset/2,1.609,z,5.427-offset,3.219,.072,walnut);
    box(b,20.23+offset/2,1.748,z-side*.053,5.267-offset,1.934,.071,'#94b8ad');
    box(b,20.23+offset/2,1.54,z-side*.092,5.274-offset,.06,.033,oak,0);
    for(let i=0;i<5;i++)r.s.panel(ink,18.48+offset+i*(.821-offset/4),2.071,z-side*.097,side<0?0:pi,.395,.565,uv(694+((i+1)%4)*82,363,78,146));
  }
  const p=local(b,20.67,.35,H);
  p(0,.021,0,4.47,.039,1.28,'#a5acab',0);
  for(let u of [-1.86,0,1.86]){
    p(u,.572,0,.235,1.089,.818,'#dfe5e1');
    p(u,.528,.464,.238,.981,.073,dark);
    p(u,1.144,0,.29,.097,.91,dark);
    p(u,1.21,.13,.214,.045,.23,'#87cebc',0)
  }
  // 右側通道打開，兩片閘翼收進機座，左邊保留出口桿。
  for(let j of [-1,1])p(.93+j*.78,.678,0,.065,.484,.693,'#a5c6ca',.004);
  p(-.93,.772,0,1.655,.128,.115,dark);p(-.93,.771,.073,1.34,.122,.027,'#eeebdf',0);
  p(1.86,.841,.513,.15,.158,.035,'#2b885c',0);
  for(let j of [-1,1])b.beam([21.211,.8,-1.51],[21.211,.865,-1.51+j*.056],.016,.023,'#c7ff91',0);
  p(-1.86,.851,.513,.168,.169,.035,'#d94437',0);p(-1.86,.851,.538,.127,.029,.019,'#fff6df',0);
  plant(b,21.333,.045,.375,.849);plant(b,20.614,0,-2.035,.956);plant(b,20.49,0,2.574,.825);
  // 布偶與座椅退到自助借書機旁的牆邊，轉向大門。
  const corner=group(r.deco,'靠牆的紅椅');corner.position.set(19.02,0,-1.867);corner.rotation.y=-.42;
  mascot(corner,0,0);const print=new Surfaces();
  print.panel(ink,.364,.628,0,H,.475,.24,labelUV('請勿攜帶飲食入館'));print.finish(corner);
  const door=local(b,23.1,.45,-H);
  // 把兩個把手前的淨空連成一線，倒退到門邊時鏡頭才不會切進門框。
  b.addObstacle(22.96,.45,.48,3.16);
  door(0,1.25,0,3.08,2.5,.15,'#454552');
  for(let x of [-1.131,-.38,.38,1.131]){
    door(x,1.26,.088,.698,2.344,.075,'#738c96');
    door(x,1.94,.132,.698,.496,.018,'#a6bdc3',0);
    if(Math.abs(x)<1)door(Math.sign(x)*.105,1.16,.206,.047,.609,.063,'#e4e6df',0)
  }
  r.label('綜合院館圖書分館',22.99,2.824,.45,-H,3.11,.67);
  r.wall([11.55,-6.72],[17.45,-6.72]);r.wall([11.55,-6.72],[11.55,-2.08],true);
  r.wall([11.55,-2.08],[13.485,-2.08],true);r.wall([15.115,-2.08],[17.45,-2.08],true);
  r.wall([17.45,-2.08],[17.45,-6.72]);
  for(let x of [12.963,15.993])r.table(x,-5.097,H,true);
  r.sign('檢索室',14.291,2.648,-1.83,0,1.44);
  r.wall([17.45,-2.08],[17.45,-2.56]);r.wall([17.45,-2.56],[23.25,-2.56]);r.wall([18.94,2.94],[23.25,2.94]);
  // 館員背後保留隔牆，電腦室入口移到櫃檯外側，讓讀者從右側通道進出。
  r.wall([18.94,2.94],[18.94,4.773]);r.wall([11.6,4.773],[16.79,4.773]);r.wall([18.486,4.773],[18.94,4.773]);
  for(let i=0;i<9;i++)for(let k=0;k<4;k++)box(b,18.2+i*.46,.35+k*.442,-2.781,.431,.425,.333,'#cca26d',.007);
  const desk=local(b,14.724,2.865),counterY=.79;
  desk(0,.366,0,4.032,.732,1.066,'#ac7042',.015);
  desk(0,counterY-.032,0,4.15,.064,1.112,'#34333b',.007);
  desk(0,.124,-.533,4.094,.072,.094,walnut,0);
  r.label('流通櫃台',14.73,.47,2.314,pi,1.61,.344);
  for(const x of [13.08,16.37])monitor(r,x,2.948,0,counterY);
  plant(b,14.724,counterY,3.109,.55);
  // 兩人中間放待借還的書，兩側留給讀者遞書。
  for(const [i,col] of ['#408079','#c0644f','#dfa851'].entries()){
    const book=local(b,14.724+(i-1)*.018,2.61,[.08,-.04,.14][i]),y=counterY+i*.046;
    book(0,y+.023,0,.316,.046,.226,col,.003);
    book(0,y+.023,-.009,.309,.028,.214,'#fff1ce',0);
  }
  r.staff=addStaff(r);
  for(let i=0;i<3;i++){
    const u=13.35+1.33*i;
    box(b,u,1.848,4.636,1.138,1.346,.113,walnut);
    box(b,u,1.848,4.562,1.029,1.211,.052,'#d9bd8d');
    for(let j=0;j<4;j++){
      r.s.panel(ink,u+(j%2-.5)*.441,1.849+(Math.floor(j/2)-.5)*.523,4.523,pi,.329,.44,uv(694+((j+i)%4)*82,363,78,146));
    }
  }
  plant(b,12.28,0,3.867,1.69);plant(b,16.51,0,4.048,1.36);
  r.sign('流通櫃台',14.82,2.614,2.561,0,2.06);
  box(b,18.16,.691,-1.84,.76,1.359,.703,'#ebeee8');box(b,18.16,1.35,-1.786,.65,.51,.662,dark);
  r.label('自助借書',18.16,1.433,-1.436,0,.593,.171);
  box(b,18.16,.878,-1.421,.757,.063,.45,dark,.004);
  const look=local(b,6.682,2.856,H);
  look(0,.482,0,1.166,.966,1.23,'#b87b4d');look(0,1,0,1.32,.091,1.393,'#3a3941',.008);
  monitor(r,6.82,2.808,H,1.047);monitor(r,6.421,2.808,-H,1.047);plant(b,6.608,1.045,3.242,.788);
  r.label('館藏查詢',7.305,.649,2.856,H,1.018,.281);
  r.sign('現期期刊區',5.485,2.774,-.107,H,2.122);
  stairs(r);
  b.addObstacle(9.02,-3.65,1.76,5.4);
}
function first(r){
  r.floor(outline1,[rect(5.93,-5.55,7.73,-1.21)]);r.ceiling(outline1,[atrium,stairwell]);
  r.shell(outline1,[0,10]); lift(r); lounge(r);entry(r);
  r.wall([-11.7,-6.8],[-6.82,-6.8]);r.wall([-6.82,-6.8],[-6.82,-12.6]);r.wall([-15.16,-4.09],[-11.36,-4.09]);
  r.wall([-11.36,-4.09],[-11.36,-5.14]);r.sign('洗手間',-11.921,2.612,-6.014,H,1.61);
  r.wall([0,4.803],[3.56,4.803],true);r.wall([5.361,4.803],[8.8,4.803],true);
  r.wall([0,4.803],[0,13.56],true);r.wall([6,10.6],[6,4.92]);
  for(let x of [1.326,4.657])for(let z of [7.598,11.648])r.table(x,z,H,true);
  r.sign('網路資源檢索室',4.51,2.671,4.565,pi,2.46);
  for(let x of [-4.53,-.323,12.583,16.61])r.table(x,-9.355,H);
  for(let x of [2.718,5.017,7.316,9.615,19.578,21.832])r.shelf(x,-9.586,2.499,H,'mag',1.793);
  benches(r.b,8,-12.157,28.56);
  r.sign('現期期刊區',7.311,2.68,-7.1,0,2.021);
  for(let i=0;i<4;i++)r.shelf(-12.06+3.252*i,1.371+3.252*i,2.957,pi/4,'books',1.642);
  for(let i=0;i<3;i++)r.table(-10.434+3.252*i,2.997+3.252*i,pi/4);
  r.shelf(-10.089,-.65,3.14,0,'books',1.41);
  r.table(-6.86,1.68);r.table(-2.93,5.91);
  for(let i=0;i<4;i++)r.shelf(-14.676,-3.276+i*1.22,1.137,H,'books',2.16);
  r.sign('參考書區',-6.617,2.61,.564,H,1.82);
  for(let x of [13.47,15.99])r.table(x,7.521,0,true);
  r.shelf(20.15,5.363,3.33);
  for(let [x,z] of [[-9.185,-6.646],[-13.809,-3.925],[12.38,4.641]]){
    box(r.b,x,1.146,z,1.043,2.292,.091,walnut);box(r.b,x,1.122,z+.056,.919,2.213,.047,oak,.004);
    box(r.b,x,1.585,z+.094,.349,.224,.042,'#397967');box(r.b,x+.301,1.01,z+.115,.178,.051,.081,steel);
  }
  plant(r.b,-.5,0,5.1,1.5);plant(r.b,-.73,0,5.98,.94);
  plant(r.b,.994,0,4.39,1.02);
}
function second(r){
  r.floor(outline2,[atrium,stairwell]);r.ceiling(outline2);r.shell(outline2,[0,3,13]);lift(r);
  for(let i=0;i<atrium.length;i++)rail(r.b,atrium[i],atrium[(i+1)%atrium.length]);
  for(let i=0;i<stairwell.length;i++)if(i!==0)rail(r.b,stairwell[i],stairwell[(i+1)%stairwell.length]);
  r.sign('回一樓',9.02,2.7,-6.83,pi,1.5,'上二樓');
  for(let x of [-4.87,0,4.87])r.column(x,-5.81);
  for(let x of [-5.42,5.42])r.column(x,-.975);
  for(let x of [-10.23,-8,-5.77,-3.54,-1.31,.92,3.15,5.38]){
    r.shelf(x,-9.617,2.687,H)
  }
  benches(r.b,-3.15,-12.19,16.5);
  for(let x of [-10.003,-7.72])r.shelf(x,-4.53,2.533,H);
  for(let i=0;i<4;i++){
    let x=-13.83+i*2.07,end=1.158+i*2.07;
    r.shelf(x,(-2.25+end)/2,end+2.25,H);
  }
  for(let i=0;i<2;i++)r.shelf(-2.402+i*2.136,8.832,3.283,H);
  r.shelf(-.665,12.992,3.012,0);
  r.wall([1.32,10.6],[1.32,6.12]);r.wall([1.32,6.12],[3.56,6.12]);r.wall([5.46,6.12],[8.8,6.12]);r.wall([8.8,6.12],[8.8,10.6]);
  for(let x of [2.941,6.133])r.table(x,8.287);
  for(let x of [5.986,8.121,10.256])r.shelf(x,1.83,2.027,H);
  r.table(-4.673,4.074);
  for(let x of [9.053,11.402,13.751,16.1,18.449,20.798])r.shelf(x,-15.787,3.128,H);
  for(let x of [10.72,14.78,18.84])r.table(x,-11.55);
  r.wall([9.94,-10.073],[19.302,-10.073]);r.wall([19.302,-10.073],[19.302,-5.84]);r.wall([19.302,-5.84],[11.99,-5.84],true);r.wall([10.19,-5.84],[9.94,-5.84],true);r.wall([9.94,-5.84],[9.94,-10.073]);
  r.wall([19.302,-5.84],[19.302,-4.001],true);r.wall([19.302,-4],[20.417,-4],true);r.wall([22.158,-4],[23.3,-4],true);
  r.table(21.945,-7.878,H);
  // 靠牆擺書架，把東側兩張書桌向內收，走道連通兩排靠牆座位。
  r.shelf(14.641,-9.605,7.19,0,'books',2.177);
  r.table(13.09,-8.022);r.table(16.95,-8.022);
  plant(r.b,18.47,0,-1.42,1.188);
  r.sign('研討室',20.871,2.67,-3.82,0,1.6);
  roundDesk(r.b,14.812,-4.255);
  for(const x of [12.926,16.904])sofa(r.b,x,-1.388,pi);
  for(let side of [-1,1]){
    if(side===1)for(let t of [1.875,3.24])sofa(r.b,t,4.885-t*.971,.754+pi);
    plant(r.b,side*5.369,0,-5.796,.835);
  }
  r.wall([-11.678,-9.412],[-11.678,-6.319]);r.wall([-15.182,-6.333],[-11.678,-6.333]);r.sign('洗手間',-11.07,2.65,-7.44,H,1.58);
  r.sign('西文書庫',1.42,2.656,-6.757,H,1.69);r.sign('西文書庫',7.512,2.68,-9.677,H,2.134);
}
export function createLibrary(scene){
  prepareTextures();
  const root=group(scene,'綜合院館圖書分館');
  const one=new Room(root,'1F');first(one);one.finish();
  const normal=one.b.cells;
  const holiday=one.b.cells=new Map([...normal].map(([k,v])=>[k,v.slice()]));
  one.b.index({x:-.53,z:-.71,radius:.9},-1.43,-1.61,.37,.19);
  one.b.addObstacle(19.065,-1.833,.905,.904);
  one.setSeason=on=>{one.deco.visible=on;one.b.cells=on?holiday:normal};
  const two=new Room(root,'2F',4);second(two);two.finish();
  const lower=new Room(root,'B1');basement(lower);

  lower.finish();
  lower.group.position.set(1.18,-3.6,-11.31);
  lower.group.rotation.y=Math.PI;
  return {one,two,lower};
}
