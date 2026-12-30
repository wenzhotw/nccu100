// 2025 年 4 月指南路，街景 _G759nz3wgz9jsG51tqzdA，朝 191、342、62 度。
// 臨街面寬為透視估值。固定白模的巷口及校門兩端，重新分配店面，避免整排店家向西錯一戶。
import {macPanels,macDetails} from './mac-panels.js';

const black='#30353a',gray='#959b98',ivory='#e8e4d8',steel='#73828a',red='#c93336';
const half=Math.PI/2;
const bays={
 '32':[-59.82,-54.38,6.12,'#aa9c95'],
 '34':[-46.1,-39.48,6.22,'#dedacf'],
 '67':[-55.2,-50.5,11.1,black],
 '69':[-50.5,-47.03,11.1,'#a4a99f'],
 '71':[-47.03,-43.69,7.35,'#cbc5b4'],
 '75':[-43.69,-42.3,3.56,'#c5b694'],
 '79':[-37.7,-28.47,5.53,'#d8cbb5']
};

export function macFronts(front){
 const place=x=>-95.9+(x+95.9)*(bays['67'][0]+95.9)/(95.9-64.12);
 return front.map(u=>{
  const {no,left,right,south}=u;
  if(!south&&left>=-95.9&&right<=-64.12){
   const storefront={...u,left:place(left),right:place(right),counter:['61','63','65'].includes(no)};
   // 只辨識到藍底米字圖形，沿用原版已知的二樓店名。
   if(no==='65'){
    storefront.sign={bg:'#237bc6',fg:'#fff5d8',spokes:true};
    storefront.v={...storefront.sign}
   }
   return storefront
  }
  if(no==='28')return {...u,right:-64.98};
  if(no==='30')return {...u,left:-64.98,right:bays['32'][0]};
  if(!bays[no])return u;
  const [a,b,h,wall]=bays[no];
  return {...u,left:a,right:b,h,wall,mac:true,floors:no==='67'?3:u.floors}
 })
}

export function macShops(k,shutter){
 const {box,wall,near,plane}=k,panel=macPanels(k),tile=macDetails(k);
 return ({no,sign:source,left:a,right:b,h,south,wall:clad})=>{
  const w=b-a,x=(a+b)/2,s=south?-1:1,yaw=south?Math.PI:0;
  const hi=no==='32',mc=no==='67',closed=no==='69',mos=no==='71';
  const z=south?(hi?-133.4:-133.42):-153.52;
  const back=south?(hi?-124.71:-122.32):-170;
  const inset=south?.51:mc?2.21:closed?.62:1.54;
  const front=z-s*inset,depth=(z-back)*s;
  const block=(u,y,d,W,H,D,c,r=0)=>box(x+u,y,z+s*d,W,H,D,c,r);
  const card=(name,u,y,d,W,H)=>panel(name,x+u,y,z+s*d,W,H,yaw);
  const decal=(index,u,y,d,W,H)=>tile(index,x+u,y,z+s*d,W,H,yaw);
  function sign(name,u,y,W,H,c){
   block(u,y,.15,W,H,.36,c,.016);
   card(name,u,y,.342,W-.04,H-.04)
  }
  function blade(name,u,y,W,H,c,rotate=false){
   block(u,y,W/2+.41,.18,H,W,c,.015);
   for(const dir of [-1,1]){
    const m=panel(name,x+u+dir*.101,y,z+s*(W/2+.41),
     (rotate?H:W)-.04,(rotate?W:H)-.04,dir*half);
    if(rotate)m.rotation.z=half
   }
   for(const d of [-.29,.29])block(u,y+H*d,.211,.097,.087,.46,steel)
  }
  function bracket(u,y){
   near(66,()=>{
    block(u,y,.195,.758,.51,.37,ivory,.015);
    const fan=k.cyl(x+u,y,z+s*.394,.168,.168,.047,gray,0,9);
    fan.rotation.x=half
   })
  }

  // 店前凹廊連到騎樓，校側牆面和柱各自有碰撞，留出中間的校門。
  const floor=mc?3:2.72;
  box(x,floor/2,(back+front)/2,w,floor,depth-inset,clad);
  box(x,(h+floor)/2,(back+z)/2,w,h-floor,depth,clad,.026);
  block(0,h+.066,-depth/2,w-.04,.15,depth-.04,'#a5a29a');
  block(0,h+.15,-.106,w,.28,.22,clad,.018);
  k.flat(x,.025,z-s*inset/2,w,inset+.18,'#bdbdb4');
  if(south)wall(x,(back+front)/2,w,depth-inset);
  for(const u of [-w/2+.127,w/2-.127]){
   block(u,floor/2,-.15,.244,floor,.297,mc?black:clad,.015);
   if(south)wall(x+u,z-s*.15,.244,.297)
  }

  if(south){
   // 兩塊轉角招牌沿側牆折回，站在校內也看得見。
   const dir=hi?1:-1,side=hi?b:a,label=hi?'hi':'straight',tone=hi?ivory:'#25262b';
   const length=hi?4.24:3.05,W=hi?w:4.38,mid=hi?0:(W-w)*.5;
   if(hi)card('corner',mid,1.28,-inset+.018,W-.148,2.47);
   else decal(6,mid,1.28,-inset+.018,W-.148,2.47);
   block(mid,.15,-inset+.064,W-.16,.204,.129,steel);
   block(mid,2.186,-inset+.063,W-.16,.093,.116,tone);
   sign(label,mid,2.82,W,1.01,tone);
   box(side+.122*dir,2.82,z+length/2-.01,.32,1.01,length,tone,.017);
   panel(label,side+.296*dir,2.82,z+length/2-.01,length-.04,.965,dir*half);
   const pane=[side+.022*dir,1.23,z+inset+length/2,length,2.33,dir*half];
   if(hi)panel('corner',...pane);else tile(6,...pane);
   block(mid,2.31,.13,W,.104,.71,steel,.01);
   for(const t of [.12,length-.16])box(side+dir*.048,1.17,z+inset+t,.09,2.32,.093,steel);
   // 側牆樓板收邊與背面落水管。冷氣外機及門扇由校門區共用配置。
   const solid=depth-length-inset,midZ=back-solid/2,upper=(h+floor)/2;
   tile(hi?1:0,side+.011*dir,upper,z+depth/2,depth,h-floor,dir*half);
   tile(hi?1:0,side+.011*dir,floor/2,midZ,solid,floor,dir*half);
   box(side+dir*.042,.205,midZ,.087,.379,solid,'#827f79');
   box(side+dir*.065,2.695,midZ,.144,.146,solid,steel,.01);
   box(side+dir*.072,h-.05,z+depth/2,.164,.227,depth,'#777878',.012);
   near(69,()=>{
    const tx=side+dir*.087,tz=back-.328;
    k.cyl(tx,h/2,tz,.065,.065,h,'#8d938f',0,8);
    for(const y of [.624,2.78,5.42])box(tx,y,tz,.182,.093,.171,steel);
    tile(3,side+.032*dir,.86,tz-1,.87,.44,dir*half);
    for(const u of [-.239,.239])block(mid+W*u,1.226,-inset+.055,.047,2.224,.067,tone)
   });
   if(hi){
    // 舊磚貼面二樓的店招沿氣窗上緣橫跨，短招伸向步道，正反兩面都有字。
    decal(1,0,4.385,.01,w,3.29);
    card('grille',0,4.141,.028,w-.67,1.305);
    sign('octopus',0,5.39,4.49,.924,'#353343');
    block(0,5.974,.064,w,.165,.268,'#6c7170',.014);
    bracket(-1.88,3.78);
    box(side+.62,4.07,z+1.264,1.17,.68,.16,'#524959',.014);
    for(const t of [-1,1])panel('octopus',side+.62,4.07,z+1.264+t*.092,1.118,.641,t<0?Math.PI:0);
    box(side+.35,4.474,z+1.264,.72,.076,.079,steel)
   }else{
    // 朝校內通道的三扇細長窗，窗頂是連續的深灰浪板和三角撐桿。
    for(const p of [-129.25,-128.46,-127.67]){
     box(side-.044,4.34,p,.085,1.916,.636,ivory);
     box(side-.096,4.34,p,.046,1.81,.518,'#486073');
     box(side-.134,4.818,p,.061,.065,.523,ivory)
    }
    box(side-.556,5.613,-128.11,1.26,.114,9.85,'#475662',.01).rotation.z=.138;
    box(side-1.175,5.485,-128.11,.085,.181,9.85,black);
    for(const p of [-132.62,-129.88,-127.12,-123.56]){
     box(side-.516,5.47,p,1.1,.087,.083,steel);
     box(side-.515,5.168,p,1.167,.078,.082,steel).rotation.z=-.55
    }
    near(63,()=>{
     for(let j=0;j<43;j++)box(side-.553,5.68,-132.94+j*.23,1.242,.041,.056,'#596970').rotation.z=.138
    });
    card('upper',mid,4.65,.031,W-.68,1.53);
    block(mid,3.81,.11,W-.38,.13,.35,ivory,.012);
    const v=W/2,L=w-W;
    // 早餐攤低櫃收進店界內，不佔用側門步道。
    block(v,1.27,-.447,L-.19,2.49,.137,'#536d70');
    block(v,.476,-.17,L-.2,.89,.536,'#3d9678',.016);
    block(v,.936,-.157,L-.128,.109,.674,ivory,.009);
    wall(x+v,z+.17,L-.2,.536);
    sign('breakfast',v,2.61,L,.719,'#398b6d');
    decal(5,v-.317,1.676,-.368,.9,.757);
    block(v,.228,.111,L-.23,.067,.046,'#b9d3bd');
    card('grille',v,4.62,.02,L-.41,1.41);
    near(62,()=>{
     for(const t of [-.7,.7])block(v+t,1.6,.06,.047,1.33,.045,steel);
     for(let j=-1;j<=1;j++)block(v+j*.392,1.058,.017,.32,.138,.27,j?'#dfb977':ivory)
    })
   }
   return
  }

  if(mc){
   // 三層黑框，二、三樓各四格高窗。白橫梁與小紅牌裝在凹廊外端。
   card('door',0,1.47,-inset+.027,w-.32,2.84);
   block(0,.112,-inset+.059,w-.32,.173,.122,black);
   near(68,()=>{
    for(const d of [-1,1]){
     block(d*(w/2-.242),1.36,-1.373,.178,2.71,1.67,black);
     block(d*1.423,2.556,-1.414,.237,.107,.961,'#f8e8be');
     block(d*1.475,1.079,-inset+.159,.719,1.008,.143,black,.011);
     decal(5,d*1.475,1.079,-inset+.246,.658,.936)
    }
   });
   for(const y of [4.69,7.98]){
    card('upper',0,y,.021,w-.417,2.814);
    block(0,y-1.455,.083,w,.123,.263,black,.012);
    for(const j of [-1,0,1])block(j*(w-.417)*.25,y,.058,.067,2.83,.127,black)
   }
   for(const dir of [-1,1])block(dir*(w/2-.117),5.5,-.011,.232,11,.333,black,.016);
   block(0,2.92,.18,w,.668,.47,ivory,.016);
   card('burgers',0,2.92,.425,2.05,.546);
   card('arches',0,10.29,.034,1.76,1.497);
   blade('blade',w/2-.15,6.01,1.43,1.54,red);
   return
  }
  if(closed){
   for(let j=-1;j<=1;j++){
    const u=j*w/3;
    plane(x+u,1.34,front+.025,w/3-.078,2.59,shutter);
    block(u,1.362,-inset+.033,w/3-.051,.117,.062,'#88918e');
    if(j<1)block(u+w/6,1.351,-inset+.05,.089,2.672,.159,'#6a7675')
   }
   card('grille',0,4.27,.024,w-.32,2.047);
   block(0,5.36,.435,w,.114,1.17,'#458667',.009).rotation.x=.251;
   card('shade',0,5.13,1.021,w,.288);
   block(0,5.13,.968,w,.289,.087,'#438264');
   for(const y of [7.01,9.56])card('grille',0,y,.024,w-.54,1.47);
   bracket(-.985,6.4);
   return
  }
  if(mos){
   decal(7,0,1.34,-inset+.027,w-.19,2.63);
   block(-.895,.235,-.44,.984,.375,.462,'#b36250',.015);
   near(62,()=>{
    for(let i=0;i<4;i++)k.ball(x-1.25+i*.24,.519,z-.444,.176,.149,.16,i%2?'#77a35d':'#528450')
   });
   for(const y of [4.27,6.34]){
    card('upper',0,y,.022,w-.22,1.807);
    block(0,y-.941,.063,w,.137,.29,ivory,.012)
   }
   sign('mos',0,2.88,w,.91,red);
   blade('mosSide',.99,4.73,1.13,1.12,red);
   return
  }
  if(no==='75'){
   block(0,2.58,.128,w-.04,.692,.26,source.bg,.014);
   plane(x,2.58,z+.268,w-.097,.613,k.text(source.t,source.bg,source.fg,128,64));
   block(0,1.29,-.63,w-.17,2.52,.17,'#384d59');
   block(0,.469,-.255,w-.199,.929,.384,steel,.018);
   block(0,.982,-.264,w-.088,.115,.56,ivory,.01);
   decal(5,0,1.757,-.519,.852,.767);
   block(0,2.217,.118,w,.093,.758,'#97ac93').rotation.x=.132;
   return
  }
  // 康是美橘色直招位於機車巷的轉角。棚內兩段櫥窗共用同一張圖。
  for(const dir of [-1,1])card('corner',dir*w/4,1.264,-inset+.022,w/2-.146,2.45);
  // 巷道側保留封閉貼面。橘色簷帶折到轉角，貨架和花車留在騎樓內。
  for(let j=0;j<3;j++)tile(2,a-.014,2.71,front-(depth-inset)*(j+.5)/3,(depth-inset)/3,5.38,-half);
  box(a-.062,.254,(front+back)/2,.152,.481,depth-inset,'#868684');
  box(a-.076,3.309,z-2.65,.195,1.51,5.64,'#e66b32');
  panel('cos',a-.186,3.31,z-2.65,5.56,1.44,-half);
  box(a-.061,4.27,z-2.65,.204,.19,5.648,ivory);
  box(a-.054,2.51,z-2.65,.175,.161,5.648,ivory);
  for(const j of [-1,1]){
   block(j*w*.363,.767,-.718,1.024,1.48,.523,ivory,.012);
   decal(4,j*w*.363,.757,-.436,.94,1.394)
  }
  sign('cos',0,3.31,w,1.51,'#e66b32');
  blade('cosSide',-w/2+.22,4.8,1.08,3.71,'#e66b32',true);
  block(0,2.51,.48,w,.147,1.134,ivory,.013);
  block(0,4.27,.17,w,.19,.385,ivory,.012)
 }
}
