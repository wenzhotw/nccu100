// 山下校區的校舍立面。輸入是調正過轉角的白模，實際外輪廓與碰撞來自同一份折線。
// 水平 X 正方向在校門往內看的左側，Z 正方向往四維堂。縮放由整張地圖統一處理。
import * as T from 'three';
import {xuesiFace,footbridge} from './xuesi.js';
import {crown,southRoof,towerRoof,podium} from './zh-crown.js';
import {commerceSides} from './commerce-sides.js';
import {windowBands,gymAnnex} from './window-layout.js';
import {north} from './north.js';
import {researchFace} from './research.js';
import {hipTiles} from './hip-tiles.js';
const pi=Math.PI, cream='#f0eee3', slate='#415367', brass='#d2ad63', sill='#c4c6bd', teal='#337d71';
const roman='"Noto Serif TC","Songti TC",serif';
// 首層入口由零起算的量體及邊號標定。確認折線轉向後才取邊，凹形開口也朝外。
const styles={
  3: ['stone','#d2cbbc',teal,2, 0,4],
  5: ['ribbon','#e2dccb','#39978d',3, 0,1],
  8: ['square','#dec9af','#ae674f',3, 0,16],
  9: ['ribbon','#a77860','#dbc29e',7, 5,2],
  10:['lab-slim','#e6e6df','#a8b5b2',9, 0,7],
  11:['fins','#dfddcf','#617977',4, 0,4],
  13:['lattice','#e9d8c5','#aa765a',4, 0,4],
  15:['stone','#c5c3b9',teal,2, 0,12],
  16:['colour','#d2d1c7','#278a9a',3, 0,1],
  17:['shop','#ddd5bf','#465255',2, 0,0],
  18:['ribbon','#f6f2e7','#ad7357',2, 0,3],
  19:['arcade','#f0efe7','#78878c',6, 1,0],
  20:['slit','#e0dfd6','#717b82',7, 0,0],
  21:['alum','#a8ada9','#546675',4, 0,0],
  22:['alum','#dbd9ce','#698690',4, 0,0],
  23:['grid','#989d9b','#9d4642',4, 0,14],
  24:['ribbon','#b48566','#44577a',3, 0,6],
  25:['awning','#ece7db','#bd634b',2, 3,0],
  27:['tower','#e6c6c0','#9c7778',16, 0,7],
  28:['sport','#efefec','#5d6b78',4, 0,1],
  37:['law','#736963','#d38247',8, 0,8],
  38:['pool','#ebe1ca','#61aada',2, 1,3],
  39:['arch','#bcb4a2','#a59b86',5, 0,1],
  40:['rib','#e0d4bf','#ad7755',4, 0,6],
  41:['screen','#a9a69b','#b08a4a',5, 0,2],
  42:['wood','#e6dcc0','#8a5f3f',5, 0,5],
  44:['kid','#e4bba9','#5aa999',4, 0,7],
  45:['rib','#d29a8d','#975743',7, 1,2],
  46:['ribbon','#e2d7b5','#a1674f',4, 0,11],
  47:['fins','#d5cbb6','#6a7772',4, 0,3]
};
const range=(n,width)=>Array.from({length:n},(_,i)=>(i-(n-1)/2)*(width/n));

// 每一種窗格只繪製一張色塊材質。樓層和開間次數存在頂點 UV，避免沿長牆逐格建構。
function tile(k,type,wall,accent){
 const m=k.paint(128,128,g=>{
   const r=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
   const frame=(x,y,w,h,n=3,c=cream)=>{
     r('#536373',x-2,y-2,w+4,h+4);
     r(c,x,y,w,h);
     r('#547686',x+3,y+3,w-6,h-6);
     r('#83a6b4',x+3,y+6,w-6,h*.58);
     r('#bad6db',x+3,y+5,w-6,h*.19);
     r(c,x+2,y+h*.27,w-4,3);
     for(let i=1;i<n;i++)r(c,x+w*i/n-1.5,y,3,h);
   };
   r(wall,0,0,128,128);
   r('#59636f50',0,0,128,2);
   if(type==='glass'||type==='door'||type==='red'){
     const trim=type==='red'?'#a94b38':'#ced2c6';
     frame(1,1,126,126,2,trim);
     if(type!=='glass'){
       r(trim,0,112,128,16);
       r('#334858',6,60,116,49);
       r(trim,62,46,4,66);r(cream,55,72,3,19);r(cream,70,72,3,19);
       r('#e8dcb7',10,54,18,21);r('#dc6644',10,54,18,4);
       r('#9cc7c7',98,51,20,11);
     }
   }else if(type==='stone'){
     for(let i=0;i<12;i++){
       r('#766e5d24',0,11*i,128,1);
       for(let j=0;j<4;j++)r('#766e5d1e',j*32+(i%2)*16,11*i,1,11)
     }
     frame(19,19,90,81,4,'#eee9d8');
     r('#b6d3d5',24,46,16,48);r('#90b0be',47,47,15,48);
     r('#b3b1a4',14,102,100,7);r(cream,14,102,100,4)
   }else if(type==='blockglass'){
     r('#a3acb5',0,0,128,128);
     for(let x=0;x<128;x+=16)for(let y=0;y<128;y+=16){
       r('#85949f',x,y,14,14);r('#c3ced3',x+2,y+2,11,11);r('#e7edeb',x+3,y+3,9,2);r('#a6b0be',x+4,y+9,7,3)
     }
   }else if(type==='lab-wide'||type==='lab-slim'){
     r(wall,0,0,128,128);
     for(let j=0;j<128;j+=6){r('#d6dbd6',0,j,128,1);r('#dfe0dd',j,0,1,128)}
     const wide=type==='lab-wide';
     const x=wide?9:42,sw=128-2*x;
     r('#c2cecb',x-3,0,sw+6,128);
     r('#a4aea9',x-3,21,sw+6,78);r('#435766',x,25,sw,70);r('#728e92',x+3,37,sw-6,55);
     r('#a3bbc1',x+3,39,sw-6,14);
     r('#eee9d9',x,33,sw,3);r('#ddd6c5',62,25,3,70);r('#8f9189',x-4,95,sw+8,4)
   }else if(type==='lab-strip'){
     r('#516371',0,0,128,128);
     r('#8199a2',3,29,121,94);r('#afc5ca',3,29,121,21);
     for(let i=0;i<4;i++)r('#dcded5',i*32,0,4,128);
     r(cream,0,25,128,4);r(cream,0,120,128,7)
   }else if(type==='paired'||type==='bare'){
     r('#e2c3bd',0,0,128,128);
     r('#8f706d',0,0,128,4);r('#c2a29c',0,0,1,128);
     if(type==='paired')for(let u of [22,73]){
       r('#a58681',u-3,22,36,79);r('#393e45',u,25,30,73);r('#5d6e7b',u+4,32,21,58);r('#bfaaa1',u+3,86,24,3)
     }
   }else if(type==='zh-strip'){
     r('#3d3e4a',0,0,128,128);
     r('#585e69',4,14,120,96);r('#84949d',5,14,119,13);
     r('#8d8181',0,0,3,128);r('#ccc2b9',0,98,128,5)
   }else if(type==='tower'||type==='crown'){
     r('#9c7778',0,0,128,3);
     r('#bd9b93',23,31,82,61);r('#c2a49a',0,0,1,128);
     for(const x of (type==='crown'?[24,70]:[24])){
       const width=type==='crown'?34:80;
       r('#44404b',x,34,width,51);r('#546573',x+6,42,width-8,40);r('#88989f',x+7,42,width-9,9);r('#fbdfce',x-2,86,width+5,5)
     }
   }else if(type==='inner-dorm'){
     // 朝幼稚園的窄雙窗，褐色窗間牆內縮，兩邊留淺色柱帶。
     r('#d2bfaa',0,0,128,128);
     r('#87786e',22,0,84,128);r('#74675f',22,0,5,128);
     r('#b6a28e',22,6,84,11);r('#ecdfca',22,7,84,4);
     for(const x of [30,68]){
       r('#c9bcb1',x-2,23,35,72);r('#38434b',x,26,31,65);
       r('#72919b',x+2,29,27,12);r('#576974',x+2,46,27,31);
       r('#ddd4c7',x,42,31,3);r('#c3baaf',x+14,44,3,47)
     }
     r('#5b524c',26,94,76,8);r('#d2c3ad',26,94,76,4)
   }else if(type==='dorm'||type==='shutter'){
     r('#e6e7e2',26,30,76,67);r('#5b7078',29,33,70,61);r('#e6e7e2',62,32,4,63);
     if(type==='shutter'){
       r('#8a5f3f',21,96,86,32);
       for(let i=0;i<4;i++)r('#5f3f29',21,98+i*8,86,2)
     }
   }else if(type==='square'){
     r('#77635636',0,0,1,128);
     r('#948674',21,29,86,72);
     frame(25,33,78,64,2,'#adac9e');
     r('#dfded0',19,99,90,4);

   }else if(type==='fins'||type==='slit'||type==='law'){
     const law=type==='law';
     frame(16,law?7:16,96,law?109:90,3,law?'#dcc6a6':cream);
     r(cream,0,119,128,9);
     for(const x of (law?[4,116]:[4,63,116])){
       r('#707776',x,0,10,118);r(law?accent:cream,x,0,7,118)
     }
   }else if(type==='screen'){
     frame(2,9,124,104,3);
     let i=0;for(const x of [3,12,28,37,46,67,75,94,110,118])r([accent,cream,'#5995b4',cream][i++%4],x,0,6,128);
   }else if(type==='arch'||type==='lattice'||type==='wood'){
     frame(14,23,100,83,3);
     if(type==='arch'){
       g.lineWidth=9;g.strokeStyle=wall;g.beginPath();g.arc(64,60,52,pi,2*pi);g.stroke();
     }
     if(type==='lattice')for(let j=0;j<4;j++)for(let i=0;i<8;i++)r('#c6b69e',14+i*13,56+j*13,9,9);
     if(type==='wood')for(let i=0;i<10;i++)r(accent,7,11+10*i,34,6);
   }else if(type==='colour'||type==='kid'){
     for(let i=0;i<4;i++){
       r(['#e1a542','#6cbab8','#aecc67','#dc7550'][i],32*i,8,31,105);
       r(i===1?'#9bc2ca':slate,32*i+5,i%2?18:36,21,57)
     }
   }else if(type==='sport'){
     r(cream,0,0,128,15);r(accent,0,16,128,34);frame(6,63,116,46,4)
   }else if(type==='awning'){
     frame(11,23,106,79,4);r(teal,5,18,118,15);r('#63aa82',5,19,118,6);r(cream,5,104,118,5)
   }else if(type==='arcade'){
     frame(8,15,112,87,4,slate);r(wall,0,85,128,36);r('#798994',0,83,128,6);r(cream,0,0,11,128)
   }else if(type==='alum'||type==='grid'||type==='rib'){
     frame(11,13,106,78,4);r(cream,9,94,110,5);
     r(type==='grid'?'#737e80':'#999e94',0,0,6,128);
     r('#798b93',82,101,33,20);r(cream,84,102,30,17);r('#9babb1',87,105,13,12);
     for(let i=0;i<3;i++)r(sill,104,105+i*4,8,2)
   }else{
     frame(1,23,126,68,4);r(cream,0,94,128,8);
     r(type==='pool'?'#71b6da':type==='shop'?accent:'#f2e4cf',0,3,128,8)
   }
 });
 m.map.wrapS=m.map.wrapT=T.RepeatWrapping;
 return m
}
function tools(k){
 const tiles=new Map(),uvs=new Map();
 function mat(style,type=style[0]){
   const key=['glass','door','red'].includes(type)?type:[type,style[1],style[2]].join('/');
   if(!tiles.has(key))tiles.set(key,tile(k,type,style[1],style[2]));
   return tiles.get(key)
 }
 function face(x,z,a){
  const c=Math.cos(a),s=Math.sin(a);
  const X=(u,v)=>x+c*u+s*v,Z=(u,v)=>z-s*u+c*v;
  const box=(u,y,v,w,h,d,col,o=0,r=0)=>k.box(X(u,v),y,Z(u,v),w,h,d,col,o,r,a);
  const post=(u,v,r,h,col)=>k.cyl(X(u,v),h/2,Z(u,v),r,r,h,col,.017,10);
  const wall=(u,v,w,d)=>k.wall(X(u,v),Z(u,v),w,d,a);
  const plane=(u,y,v,w,h,m,n=1,l=1)=>{
    const t=k.plane(X(u,v),y,Z(u,v),w,h,m,a);
    if(n!==1||l!==1){
     const key=n+'/'+l;
     if(!uvs.has(key)){
       const geom=t.geometry.clone(),uv=geom.attributes.uv;
       for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*n,uv.getY(i)*l);
       uvs.set(key,geom)
     }
     t.geometry=uvs.get(key)
    }
    return t
  };
  const text=(u,y,v,w,h,name,col=slate)=>{
    const vert=h>w;
    const m=k.text(name,null,col,vert?96:512,vert?512:96,roman);
    plane(u,y,v,w,h,m)
  };
  const floor=(w,d,height,n=1)=>{
    for(let i=0;i<n;i++){
      const hh=height*(1-i/n);
      box(0,hh/2,(i+.5)*d/n,w,hh,d/n,i%2?'#c2c3bf':'#cfcfc8',.008);
      box(0,hh-.016,(i+1)*d/n,w,.033,.045,cream)
    }
    k.floor((px,pz)=>{
      const dx=px-x,dz=pz-z,v=dx*s+dz*c;
      return v<0||v>d||Math.abs(dx*c-dz*s)>w*.5?0:height*(1-Math.min(n-1,Math.floor(v*n/d))/n)
    })
  };
  return {x,z,a,X,Z,box,post,wall,plane,text,floor}
 }
 return {mat,face}
}

// 入口左右有立體柱腳，碰撞只註冊落地構件。連續窗和告示以圖面呈現。
function doorway(k,F,mat,style,name,w,opt={}){
 const {box:B,wall:W,plane:P,text:L,post:C,floor}=F;
 const {depth=1.2,h=3.15,steps=1,d=1.38,accent=style[2],round=false,stone=cream,letter=cream,doors=2}=opt;
 const y=steps*.116,ww=w*.5-.31;
 floor(w+.26,d,y,steps);
 B(0,(h+y)*.5,.09,w-.24,h-y,.18,slate,.015);
 P(0,(h+y)*.5,.196,w-.45,h-y-.13,mat(style,'glass'),Math.max(2,Math.round(w/2)),1);
 P(0,y+1.18,.209,Math.min(w-1.24,doors*1.79),2.37,mat(style,'door'),doors);
 for(const sign of [-1,1]){
   const u=sign*ww;
   if(round)C(u,.53,.27,h,stone);
   else B(u,h*.5,.46,.51,h,.84,stone,.023,.06);
   B(u,y+.125,.5,.58,.25,.93,sill,.01,.035);
   W(u,.48,.55,.9)
 }
 B(0,h,.44,w+.52,.37,depth+.72,accent,.027,.1);
 B(0,h-.17,.46,w+.36,.11,depth+.66,stone,.01);
 B(0,h-.36,.51+depth/2,Math.min(w,5.4),.67,.12,accent,.014,.04);
 L(0,h-.36,.58+depth/2,Math.min(w-.45,4.9),.58,name,letter)
}
// 兩翼順白模屋脊旋轉，四坡瓦屋面在四個角向外挑出。
function tiledRoof(k,face,p,base,top){
 // 空拍中兩側廂房與後進的正脊連成一體。依牆外緣留挑簷，避免各段獨立放大後露出平頂。
 const cx=p.reduce((a,b)=>a+b[0],0)/p.length,cz=p.reduce((a,b)=>a+b[1],0)/p.length;
 const east=cx>50,dir=east?-1:1,mid=east?-74.72:-74.56;
 const F=face(east?84.48:20.1,mid,0),{box:B}=F;
 const w=east?28:21.32,back=east?7.08:5.98,length=16.63,t=5.36;
 const wing=Math.abs(cz-mid)>10,side=Math.sign(cz-mid);
 const rise=top-base+(wing?0:.04);
 const pt=(u,v,h=0)=>[dir*u,h,v];
 const {slope,ridge,finish}=hipTiles(k,F,base,east?'#668f73':'#699e7c');
 const roll='#749374',main='#9abc94';
 if(wing){
   const end=side*length,outer=end+side*t,inner=end-side*t;
   const a=pt(0,outer),b=pt(w,outer),c=pt(w,inner),d=pt(back*2,inner);
   const left=pt(back,end,rise),right=pt(w-t,end,rise);
   slope(a,b,right,left);slope(b,c,right);slope(c,d,left,right);
   ridge(a,left,roll);ridge(b,right,roll);ridge(c,right,roll);ridge(d,left,roll);ridge(left,right,main);
   // 果夫樓面向四維堂的側翼，靠內庭有一個越過瓦面的短方形通風口。
   if(!east&&side>0){
    B(8.57,base+1.44,end-1.86,1.14,1.46,1.12,'#9a9b8b',.027);
    B(8.57,base+2.22,end-1.86,1.29,.14,1.26,'#c9c8af',.012);
    B(8.57,base+2.31,end-1.86,.88,.08,.86,slate);
   }
   B(dir*w/2,base-.125,end,w,.25,t*2,'#617960');
   for(const z of [outer,inner])B(dir*w/2,base-.07,z,w,.105,.109,'#adbc9e');
   B(dir*w,base-.07,end,.11,.105,t*2,'#adbc9e')
 }else{
   const a=pt(back,-length,rise),b=pt(back,length,rise);
   for(const sign of [-1,1]){
     const x=back*(1+sign),z=length-sign*t;
     slope(pt(x,-z),pt(x,z),b,a);
     B(dir*x,base-.07,0,.11,.105,z*2,'#adbc9e')
   }
   ridge(a,b,main);
   B(dir*back,base-.125,0,back*2,.25,2*(length-t),'#617960')
 }
 finish();
}
function oldHall(k,F,style,mat,name,zhixi,H){
 const {box:B,wall:W,plane:P,text:L,floor}=F;
 // 凹庭中央的石板路接到噴水池。保留寬闊的走路動線，兩側以矮籬收邊。
 const len=zhixi?9.75:9.14;
 k.flat(F.X(0,len/2),.011,F.Z(0,len/2),4.13,len,'#cabda9',F.a);
 k.flat(F.X(0,len/2),.012,F.Z(0,len/2),3.76,len,'#e7dac6',F.a);
 for(const s of [-1,1]){
   const u=s*4.08;
   B(u,.17,5.66,2.17,.31,5.72,'#d6cbb9',.012,.068);
   B(u,.3,5.66,1.94,.1,5.48,'#6a9c55');
   W(u,5.66,2.17,5.72);
   for(let i=0;i<3;i++)B(u,.51,3.95+i*1.69,1.87,.53,1.76,i===1?'#6cba4b':'#79bc5b',.012,.25);
   k.near(57,()=>{
    for(let j=0;j<7;j++)k.cyl(F.X(u+.55*Math.cos(j*2),3.65+j*.64),.81,F.Z(u+.55*Math.cos(j*2),3.65+j*.64),.123,.104,.094,j%2?'#ffca55':'#f98162',0,6);
   })
 }
 const top=H+.61,w=5.63,stone=zhixi?'#938d84':'#b5b2a7';
 floor(w+.28,1.9,.14);
 B(0,top*.5,.05,w,top,.31,stone,.024,.067);
 B(0,1.36,.24,4.89,2.53,.09,'#324554');
 B(0,top-.07,.5,w+.32,.23,1.35,cream,.025,.069);
 for(const s of [-1,1]){
   B(s*2.62,top/2,.49,.47,top,1.01,stone,.019,.051);W(s*2.62,.5,.47,1);
   B(s*1.98,1.39,.57,.64,2.78,.72,stone,.016,.04);W(s*1.98,.57,.64,.72);
   if(!zhixi&&s<0){
    B(-1.86,1.42,.945,.293,1.19,.04,brass);
    k.near(36,()=>L(-1.86,1.42,.972,.261,1.075,'心理學系','#342e26'))
   }
 }
 const cuts=zhixi?5:3;
 for(let i=0;i<cuts;i++){
   const u=zhixi?(i-2)*.925:(i-1)*1.75;
   P(u,3.98,.235,zhixi?.86:i===1?2.23:1.07,1.62,mat(style,'glass'),1)
 }
 P(0,1.41,.302,3.32,2.52,mat(style,'door'),zhixi?3:2);
 // 實拍 24:50 果夫樓有金色系牌。25:54 志希樓中央三道開門上方為理學院。
 if(zhixi){
   B(0,2.483,.482,3.3,.449,.18,'#594738',.01);
   L(0,2.48,.601,1.39,.4,'院 學 理','#ffdc83');
   for(let u of [-1.65,-.55,.55,1.65]){
     B(u,1.19,.62,.098,2.18,.55,'#e2dfd4',.009);
     B(u,1.354,.914,.044,.68,.044,'#9b957e')
   }
   B(-1.44,1.79,1.015,.52,.27,.046,'#91512f',.01);
   B(2.67,1.42,1.028,.591,.959,.048,'#386889',.008);
   B(2.67,1.34,1.065,.489,.624,.032,cream);
 }else{
   for(let u of [-1.86,1.86])B(u,2.522,.938,.49,.066,.26,'#fff4db',.007);
 }
 for(let i=0;i<cuts;i++){
  const u=zhixi?(i-2)*.925:(i-1)*1.75;
  for(let j=-1;j<=1;j++)B(u,3.96+j*.336,.266,zhixi?.89:i===1?2.25:1.12,.045,.046,'#f6f1e5')
 }
 B(0,.069,2.16,4.77,.051,.18,'#526164');
 k.near(35,()=>{for(let j=-19;j<=19;j++)B(j*.12,.101,2.16,.037,.029,.16,'#92978c')});
 if(!zhixi)for(const sign of [-1,1]){
   B(sign*1.38,1.28,.4,.41,2.21,.12,slate,.009);
   for(let i=0;i<5;i++)B(sign*1.38,.4+i*.39,.47,.42,.042,.04,sill)
 }
 B(0,2.827,.58,w,.28,1.19,zhixi?stone:'#746f65',.023,.041);
 B(0,top-.52,.578,w,.87,1.06,stone,.025,.055);
 [...name].reverse().forEach((v,i)=>P((i-1)*(zhixi?1.03:.974),top-.52,1.128,.58,.539,k.text(v,null,'#282732',128,128,roman)));
 for(const s of [-1,1]){
   B(s*2.78,.087,2.1,.32,.15,2.37,sill,.012,.043);
   for(let i=0;i<3;i++)k.ball(F.X(s*2.78,1.55+.62*i),.36,F.Z(s*2.78,1.55+.62*i),.38,.34,.4,['#5eac51','#82ba50','#60af58'][i])
 }
}
function feature(k,n,name,F,mat,style,h){
 const {box:B,post:C,plane:P,wall:W,text:L}=F;
 if(n===3||n===15)return oldHall(k,F,style,mat,name,n===3,h);


 const widths={5:9,9:6,10:10,11:7,13:3.7,16:5,17:7,18:5,19:7,21:6,22:6,23:9,24:8,25:6,27:10,28:15,37:13,38:9,39:6,40:6,41:6,42:6,44:5,45:6,46:5,47:6};
 const w=widths[n]||5;
 const narrow=[5,16,17,18,39,46].includes(n);
 const large=[10,19,23,27,28,37].includes(n);
 doorway(k,F,mat,style,name,w,{steps:narrow?1:large?4:2,d:narrow?1.23:large?2.53:1.87,
  h:n===37?5.3:large?3.86:3.16,depth:narrow?.83:large?2.15:1.54,
  round:[10,11,24,28,42].includes(n),doors:w>8?3:w<4?1:2});
 switch(n){
  case 5:
    B(0,3.27,.34,18,.21,1.32,teal,.018,.065);
    break;
  case 16:
    B(0,3.26,.47,22.75,.31,.95,cream,.024);
    break;
  case 21:case 22:case 23:
    for(const u of [-6,6]){
      B(u,h*.5,.29,.48,h,.67,'#c1c3bd',.023);
      W(u,.22,.45,.51)
    }
    if(n===23){
      B(0,4.08,.89,11,.47,3.03,'#a04640',.024,.079);
      k.near(62,()=>{for(let j=0;j<3;j++)for(let i=-6;i<=6;i++){
        const v=2.99+j*.72;
        k.flat(F.X(i*.72,v),.035,F.Z(i*.72,v),.71,.71,(i+j)%2?'#d88772':'#f1e9d3',F.a)
      }})
    }
    break;
  case 24:
    B(-4.43,h*.5,.23,3.07,h,.55,cream,.025,.077);
    W(-4.43,.24,3,.53);L(-4.43,h*.61,.518,1.13,5.26,'集英樓');
    B(2.78,2.56,.73,4.36,.55,.19,'#314e7d',.01);L(2.78,2.56,.835,3.9,.47,'集英樓餐廳',cream);
    break;
  case 25:
    B(0,h-.083,.12,10.42,.27,.61,'#ac5643',.014);
    break;
  case 37:
    for(const s of [-1,1]){
      B(s*8.3,5.47,.59,1.27,10.94,1.74,cream,.037,.13);W(s*8.3,.58,1.32,1.69)
    }
    B(0,10.68,.67,17.87,.85,2.12,cream,.044,.14);
    B(0,6.47,.37,10.71,2.32,.86,'#c8c5bb',.026,.052);L(0,6.47,.811,6.11,1.31,'法　學　院');
    break;
  case 38:
    B(-8.32,3.37,.29,5.1,2.31,.62,'#568ebd',.019,.12);
    L(-8.32,3.38,.611,4.3,1.37,'游泳館',cream);
    B(-8.32,2.18,.25,5.23,.38,.65,'#ed9346',.012,.09);
    break;

 }
}

// 八德道東段。以外牆轉角為原點，正面、步階和碰撞共用門廊的局部座標。
function entranceSteps(k,f,u,width,landing,depth,count,rise,rails=false){
 const {box:B,a,x,z,wall:W}=f,step=depth/count;
 B(u,rise*.5,landing*.5,width,rise,landing,'#c4c2b4');
 for(let i=0;i<count;i++){
  const y=rise*(1-i/count),v=landing+(i+.5)*step;
  B(u,y*.5,v,width,y,step+.003,rails?'#ac8971':'#ccc9be');
  B(u,y-.02,v+step*.5,width,.04,.045,cream)
 }
 const c=Math.cos(a),s=Math.sin(a);
 k.floor((px,pz)=>{
  const v=(px-x)*s+(pz-z)*c;
  if(Math.abs((px-x)*c-(pz-z)*s-u)>width/2||v<0||v>landing+depth)return 0;
  return rise*(1-Math.max(0,Math.floor((v-landing)/step))/count)
 });
 if(rails)for(let side of [-1,1]){
  const dx=u+side*(width/2-.05);
  for(let i=0;i<=4;i++)B(dx,.39+rise*(1-i/4),landing+i*depth/4,.046,.8,.046,cream);
  const rail=B(dx,.8+rise*.5,landing+depth*.5,.08,.08,Math.hypot(depth,rise)+.08,cream,.006);
  rail.rotation.order='YXZ';rail.rotation.x=Math.atan2(rise,depth);
  W(dx,landing+depth*.5,.08,depth)
 }
}

// 八德道面。保留主入口的圓柱、玻璃磚、柱燈與花台，樓名改在朝校門的一側。
function researchPorch(k,F,style,mat,h){
 const {box:B,plane:P,wall:W,post:C,X,Z}=F;
 const cap='#737a79',coping='#b88d82',ecru='#e9e8df',stone='#cc9c89',fl=h/9;
 P(0,h*.5,.058,13.33,h-.22,mat(style,'lab-wide'),6,9);
 for(let side of [-1,1]){
  // 左窗退到柱廊後，讓出坡道到中央平台的連續淨寬。
  const x=side*4.6, depth=side<0?.76:1.67;
  B(x,fl/2,depth/2,4.08,fl,depth,ecru,.017);
  P(x,1.97,depth+.03,3.72,1.75,mat(style,'glass'),2);
  W(x,depth/2,4.08,depth);
  for(let off of [1.87,5.44]){
   C(side*off,2.76,.306,fl*4,stone);
   W(side*off,2.76,.58,.58);
   k.near(70,()=>{for(let i=0;i<4;i++)k.cyl(X(side*off,2.76),i*fl+1.07,Z(side*off,2.76),.317,.317,.076,coping,0,9)})
  }
  k.cyl(X(side*3.85,1.77),fl*4.5,Z(side*3.85,1.77),.275,.275,fl,stone,.015,10);
  B(side*4.12,fl*5,1.15,5.1,.29,2.52,cap,.011);
  B(x,fl*4+.57,2.03,3.62,.66,.94,'#7d815d',.012);
  for(let i=-2;i<=2;i++)k.ball(X(x+i*.66,2.04),fl*4+.96,Z(x+i*.66,2.04),.46,.34+(i%2)*.05,.4,i%2?'#789d53':'#628347')
 }
 for(let i=1;i<=4;i++){
  B(0,i*fl,1.55,13.37,.72,3.22,i===1||i===4?coping:ecru,.017);
  B(0,i*fl+.37,1.68,13.43,.097,3.14,cap,.01);
  if(i===4)break;
  B(0,(i+.5)*fl,.78,13.25,fl-.66,1.61,ecru);
  P(0,(i+.5)*fl,1.61,13.2,fl-.69,mat(style,'glass'),8);
  for(let j=-3;j<=3;j++)B(j*1.65,(i+.5)*fl,1.69,.168,fl-.66,.28,ecru)
 }
 B(0,1.61,.16,5.21,3.23,.38,'#363b39');
 P(0,1.58,.367,3.79,2.26,mat(style,'door'),2);
 // 正面只有白磁磚和方燈。
 const tile=k.paint(128,32,g=>{
  g.fillStyle='#eee8de';g.fillRect(0,0,128,32);g.fillStyle='#c3b9af';
  for(let i=0;i<16;i++)g.fillRect(i*8,0,.73,32);
  for(let i=0;i<4;i++)g.fillRect(0,i*8,128,.73)
 });
 tile.map.wrapS=T.RepeatWrapping;
 P(0,fl,3.18,3.61,.73,tile,2);
 for(const side of [-1,1]){
   B(side*1.87,2.317,3.071,.212,.235,.15,cap,.007);
   B(side*1.87,2.317,3.16,.15,.157,.04,'#ffeaac')
 }
 B(3.37,.238,2.836,2.39,.47,.49,'#836f64',.012);
 W(3.37,2.836,2.39,.49);B(3.37,.91,2.81,2.44,.075,.071,'#b6bbbe');
 for(const u of [2.23,4.51])B(u,.676,2.81,.063,.464,.063,'#b6bbbe');
 for(let i=0;i<6;i++)k.ball(X(2.39+i*.384,2.836),.551,Z(2.39+i*.384,2.836),.216,.193,.151,i%2?'#629657':'#92b65f');
 P(5.98,1.373,1.745,.913,2.416,mat(style,'door'));
 P(6.544,1.373,1.748,.208,2.416,mat(style,'blockglass'));
 entranceSteps(k,F,0,3.13,2.24,1.13,3,.42);
 // 左側坡道橫向藏在柱廊裡。坡頂在中央平台左緣，右側的花台仍在柱外。
 const top=-1.565, run=2.81, rise=.42, mid=top-run/2;
 const ramp=B(mid,rise/2-.06,1.57,Math.hypot(run,rise),.12,1.34,'#b3b2a7',.01);
 ramp.rotation.set(0,F.a,Math.atan2(rise,run),'YXZ');
 const rail=B(mid,.79+rise/2,.95,Math.hypot(run,rise),.06,.06,'#b6bbbe');
 rail.rotation.copy(ramp.rotation);
 for(let i=0;i<=3;i++)B(top-i*run/3,.39+rise*(1-i/3),.95,.05,.79,.05,'#b6bbbe');
 const c=Math.cos(F.a),s=Math.sin(F.a);
 k.floor((x,z)=>{
  const u=(x-F.x)*c-(z-F.z)*s,v=(x-F.x)*s+(z-F.z)*c;
  return u<top-run||u>top||Math.abs(v-1.57)>.67?0:rise*(1+(u-top)/run)
 });
 for(const d of [-1,1]){
   k.ball(X(d*2.23,.573),2.63,Z(d*2.23,.573),.159,.159,.111,'#fff2c3',.012);
   for(let i=0;i<3;i++){
    const u=d*(2.96+i*1.26);
    P(u,fl*6.76,.095,1.13,fl*1.83,mat(style,'blockglass'),1,2)
   }
   B(d*4.11,fl*6.06,.53,5.11,.5,1.42,stone,.012);
   for(let i=0;i<5;i++)k.ball(X(d*(2.38+i*.83),.66),fl*6.06+.44,Z(d*(2.38+i*.83),.66),.51,.26,.41,i%2?'#729357':'#7ca04a');
 }
 for(let i=-2;i<=2;i++)k.flat(X(i*.65,6.16),.036,Z(i*.65,6.16),.34,4.88,'#eee7ce',F.a);
 B(0,h,.01,13.6,.33,.74,cap,.014);
}

// 逸仙樓。影片一 1688、1691、1702、1755 秒的斜角門廊、石牆、玻璃樓梯間及折返外梯。
function yixianPorch(k,F,style,mat,h){
 const {box:B,wall:W,plane:P,text:L,post:C,X,Z}=F;
 const pink='#dbc5b9',marble='#4b6967',linen='#f2ebdb';
 P(0,(h+4.3)/2,.04,7.76,h-4.3,mat(style,'glass'),6,6);
 for(let i=0;i<=6;i++)B((i-3)*1.29,(h+4.4)/2,.12,.106,h-4.4,.18,linen);
 B(0,h,.04,7.96,.28,.4,pink,.017);
 // 從校門上空看，中央玻璃梯廳頂上一塊紅色採光罩嵌在白色外框中。
 B(0,h+.76,-.98,7.78,1.54,1.98,linen,.035);
 B(0,h+1.63,-2.31,7.84,.219,4.92,linen,.019);
 B(0,h+1.76,-2.31,5.76,.15,4.63,'#8c514c');
 for(const s of [-1,1]){
  const sheet=B(s*1.395,h+2,-2.31,2.86,.212,4.42,'#cc6658',.019);
  sheet.rotation.order='YXZ';sheet.rotation.z=-s*.138;
  B(s*3.73,h+1.89,-2.31,.24,.37,4.92,linen,.014)
 }
 B(0,h+2.25,-2.31,.16,.17,4.53,'#d87b64',.014);
 B(0,2.09,.103,7.53,3.56,.24,'#465555');
 P(0,2.11,.239,5.62,3.1,mat(style,'glass'),3);
 P(0,1.72,.255,3.57,2.38,mat(style,'door'),2);
 B(-2.64,2.13,.49,1.29,3.77,.98,'#bdb7ac',.012,.041);
 L(-2.88,2.69,1.003,.37,1.36,'逸仙樓','#302f31');
 for(let i=0;i<4;i++){
  const u=-8+i*1.22;
  for(let sign of [-1,1]){
    const rod=B(u+sign*.31,5.91,3.03,1.571,.078,.087,'#f3ba45',.006);
    rod.rotation.order='YXZ';rod.rotation.z=sign*1.153;
  }
  k.ball(X(u,3.34),5.34,Z(u,3.34),.76,.28,.33,i%2?'#69a654':'#86b957')
 }
 B(-6.17,6.597,3.03,4.929,.078,.092,'#f3ba45');
 P(-2.53,1.61,1.004,.51,.54,marble);
 W(-2.64,.49,1.29,.97);
 // 斜切兩角與橋面銜接。正面兩道淡色分割線延續到側牆。
 const corners=[[-8.7,-1.97],[-8.7,3.81],[3.97,3.81],[5.99,2.14],[5.99,-1.96]];
 const world=([u,v])=>[X(u,v),Z(u,v)];
 // 上行梯穿越二樓平台處須留梯井，不能直接穿過實心樓板。
 const well=[[-7.62,.37],[-3.56,.37],[-3.56,2.01],[-7.62,2.01]];
 k.poly(corners.map(world),3.76,4.32,pink,[well.map(world)]);
 // 靠橋的一段打開至橋面，低牆只延伸到東緣。
 for(const [[u,v],[r,t]] of [[corners[0],corners[1]],[corners[1],[.98,3.81]],[corners[3],corners[4]]]){
  const bar=(y,hh,d,m)=>k.box(X((u+r)/2,(v+t)/2),y,Z((u+r)/2,(v+t)/2),Math.hypot(u-r,v-t)+.044,hh,d,m,0,0,F.a+Math.atan2(v-t,r-u));
  bar(4.843,1.05,.16,pink);
  for(const y of [4.14,4.57,5.01])bar(y,.044,.182,'#978d89')
 }
 for(let u of [3.6,-3.49]){
  C(u,2.88,.296,3.8,'#e6d6bd');W(u,2.88,.56,.56)
 }
 for(let u of [-8.35,-3.21]){
  B(u,1.9,3.18,.58,3.8,1.07,marble,.018,.036);
  W(u,3.18,.58,1.07)
 }
 entranceSteps(k,F,.12,6.08,2.43,1.52,4,.59);
 // 折返樓梯接上戶外平台，白模只開放地面與入口台階。
 B(-5.79,.28,1.32,5.11,.56,3.91,marble,.01);
 W(-5.79,1.32,5.11,3.91);
 B(-7.48,2.21,1.45,1.55,.22,2.63,linen,.012);
 for(let i=0;i<2;i++){
  const v=i?1.21:2.49;
  for(let j=0;j<9;j++){
   const y=.59+(i*9+j+1)*.206,u=i?-6.61+j*.34:-3.72-j*.34;
   B(u,y-.096,v,.36,.214,1.24,linen);
   k.near(54,()=>B(u,y+.329,v+.59,.047,.699,.045,linen))
  }
  for(let dy of [-.21,.72]){
   const piece=B(-5.168,1.542+i*1.854+dy,v+.601,3.58,dy<0?.37:.079,.108,linen,.008);
   piece.rotation.order='YXZ';piece.rotation.z=(i?1:-1)*.543
  }
 }
}

// 每段牆掌握自己的朝向，最後再將窗、柱、出入口置於同一局部座標。
export function facades(k,buildings){
 const {face,mat}=tools(k);
 for(const b of buildings){
   const n=+b.code.slice(1),style=styles[n];
   if(!style)continue;
   // 樂活館與大仁樓整棟採獨立模型，保留原作塔樓與大階梯。
   if(n===16||n===21)continue;
   const [kind,wall,accent,floors,main,entry]=style;
   // 相接或套疊的樓體只做露在外面的立面，避免兩組窗格同位置閃爍。
   const volumes=b.parts.map(t=>({p:t.p.map(k.xy),base:t.base*.8,h:t.h*.8,solid:t.kind==='mass'}));
   function covered(index,x,z,y){
     let top=y;
     for(const [i,v] of volumes.entries()){
       if(i===index||!v.solid||v.base>y+.09||v.h<=top)continue;
       let inside=false;
       for(let j=0,prev=v.p.length-1;j<v.p.length;prev=j++){
         const [a,b]=v.p[prev],[c,d]=v.p[j];
         if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
       }
       if(inside)top=v.h
     }
     return top
   }
   const name=({39:'莊敬內舍',40:'莊敬一舍',41:'莊敬內舍',42:'莊敬內舍',44:'附設幼兒園',46:'井塘樓'})[n]||b.name;
   const pitched=n===3||n===15;
   for(const [id,t] of b.parts.entries()){
    let p=t.p.map(k.xy),y=t.base*.8,h=t.h*.8;
    if(n===27&&[0,2,4,8,11,14].includes(id))y=4.54*1.055;
    const area=p.reduce((v,[x,z],j)=>v+x*p[(j+1)%p.length][1]-z*p[(j+1)%p.length][0],0);
    if(area>0)p.reverse();
    if(t.kind==='roof'){
      tiledRoof(k,face,p,b.parts[0].h*.8+.06,h);
      continue
    }
    if(t.kind==='bridge'){
      footbridge(k,face,p,y,h);continue
    }
    const col=n===8?(id===0?'#b78374':'#e0dacd'):wall;
    const H=h-y;
    const rows=id===0?floors:Math.max(1,Math.round(H/3.19));
    if(n===28&&id===0){
      const [x,z]=p[1],[u,v]=p[2];
      gym(k,face((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x)),Math.hypot(u-x,v-z),Math.hypot(x-p[0][0],z-p[0][1]),h);
      continue
    }
    if(n===27){
      if(id===2)crown(k,face,p,h);
      if([0,1,2,5,8,9,10,11].includes(id))towerRoof(k,p,id,h)
    }
    // 主塔嵌入折翼前，先退讓出玻璃門廳與後縮的上層窗帶。
    if(n===20&&id===0)for(const p0 of p)if(p0[1]>-59)p0[1]-=1.91;
    // 商院低層沿四維道第 16 邊開凹廊。牆段碰撞跟著內凹，塔樓維持原輪廓。
    if(n===8&&id===0)p.splice(17,0,[103.75,-53.62],[103.75,-56.9],[121.75,-56.9],[121.75,-53.61]);
    k.poly(p,y,h,col,(t.holes||[]).map(l=>l.map(k.xy)));
    if(!pitched&&H>2)k.poly(p,h,h+.072,'#b6c1be',(t.holes||[]).map(l=>l.map(k.xy)));
    for(let j=0;j<p.length;j++){
      const [x,z]=p[j],[u,v]=p[(j+1)%p.length],len=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x);
      if(len<.025)continue;
      const F=face((x+u)*.5,(z+v)*.5,a),{box:B,wall:W,plane:P,text:L}=F;
      if(y<1.3&&h>1)W(0,0,len+.016,.12);
      // 學思樓的凹角和逸仙樓各屋突分開收邊。逸仙樓頂紅色採光罩處中斷女兒牆。
      if(n===9&&id<3||n===11){
       const spans=n===9&&id===0&&j===3?[[-len/2,-4.88],[2.91,len/2]]:[[-len/2,len/2]];
       for(const [left,right] of spans){
        B((left+right)/2,h+.238,.01,right-left+.07,.36,.18,n===11?'#956d54':'#e5d7cc',.013);
        B((left+right)/2,h+.47,.01,right-left+.14,.109,.237,n===11?'#726c60':'#f1e8dc',.009)
       }
      }
      if(len<.62||H<1.4)continue;
      if(north(k,F,n,id,j,len,h,face,mat,style,entranceSteps))continue;
      // 校舍專屬立面沿用白模牆段及碰撞，不重疊通用窗格與門廊。
      if(n===5&&((id===0&&[0,1].includes(j))||(id===2&&j===12)) ||
         n===22&&id===0&&j===0 || n===23&&id===0&&[14,15].includes(j) ||
         n===24&&id===0&&[3,6].includes(j) || n===25&&((id===2&&j===1)||(id!==2&&j===0)))continue;
      if(n===40&&id===0&&j===6)continue;
      // 園舍弧窗與九舍錯層開口由 eastDetail 沿各翼輪廓另建。
      if(n===44||n===45)continue;
      if(n===10&&researchFace(k,face,F,id,j,len,h,mat,style))continue;
      // 影片一 08:21、08:28 及 15:52。端牆中段兩道窄窗，玻璃左側留大面實牆。
      if(n===27&&id===2&&j>=10&&j<=19)continue;
      if(n===27&&id===12&&j===3){podium(F,style,mat,id,h);continue}
      if(n===27&&(id===8||id===9||id===1&&[6,7,8].includes(j))){
        // 跑道側與河側的梯塔同樣是小雙窗。兩旁只有牆板接縫。
        const rows=id===8?15:16;
        P(0,(y+h)/2,.108,len,H,mat(style,'bare'),Math.max(2,Math.round(len/1.69)),rows);
        if(id===8&&j===5||id===9&&j===0||id===1&&j===7){
          P(0,(y+h)/2,.126,Math.min(len-.13,3.93),H,mat(style,'paired'),1,rows)
        }
        B(0,h-.23,.063,len+.18,.44,.44,'#b08e85',.02);
        continue
      }
      if(n===27&&(id===4&&j===2||id===5&&j===6)){
        // 兩座塔的內斜面都是後縮的水平窗帶，靠河一面從低座屋頂往上排。
        if(id===4)southRoof(k,F,len,h);
        const bottom=id===4?y:8.44,count=id===4?12:10,dy=(h-bottom)/count;
        P(0,(h+bottom)*.5,.082,len-.12,h-bottom,mat(style,'zh-strip'),21,count);
        for(let i=0;i<=count;i++){
          B(0,bottom+i*dy,.281,len+.01,.196,.89,'#987b77',.009);
          if(i===count)break;
          B(0,bottom+i*dy+.569,.34,len+.023,1.037,.91,'#e6c9c3',.017);
          B(0,bottom+i*dy+1.496,.271,len+.025,.392,.739,'#eacdc7',.005)
        }
        continue
      }
      if(n===27&&id===6&&j===2){
        P(0,2.4,.052,len-.62,4.74,mat(style),9,2);
        B(0,4.27,.275,len+.27,.16,.66,'#b99189',.012);
        B(0,5.75,.14,len+.19,.27,.43,'#edcec2',.014);
        continue
      }
      if(n===38 || n===46&&id===0 ||
         n===47&&((id===0&&[3,19,25].includes(j))||(id===1&&j===0)||id===3))continue;
      // 商院退縮門廊、塔樓窗帶有獨立立面，略過通用窗格。
      if(n===8&&id===0&&j>=16&&j<=20 || n===8&&id===1&&j===16)continue;
      const isFront=n!==27&&id===main&&j===entry;
      if(n===9&&isFront){yixianPorch(k,F,style,mat,h);continue}
      if(n===10&&isFront){researchPorch(k,F,style,mat,h);continue}
      if(n===11){xuesiFace(k,F,id,j,len,h,style,mat,entranceSteps);continue}
      if(n===9&&id===6&&j===1){
       // 影片一 1781 至 1792 秒，東側面向側門的小塔有成對外挑的淺色水平板。
       B(0,h*.5,.022,len,h,.092,'#bd8d7f');
       for(let r=0;r<7;r++){
        const y=(r+.61)*(h-.36)/7;
        P(0,y,.089,len-.36,1.77,mat(style,'glass'),4);
        B(0,y-1.16,.34,len+.14,.59,.77,'#eee7dd',.012,.046);
        B(0,y+1.12,.32,len+.14,.44,.74,'#e1d7ca',.01,.04)
       }
       B(0,h,.09,len+.12,.31,.65,cream,.011);
       continue
      }
      if(n===9&&id===0&&j===3){
       // 空拍左側的水平簷板成對，右側窄廊緊鄰玻璃梯廳，往商院的磚牆留白。
       const left=-len/2+2.72,right=len/2-5.61;
       for(let i=0;i<7;i++){
        const yy=(i+.55)*h/7;
        P(left,yy,.113,4.77,1.61,mat(style,'glass'),3);
        for(const s of [-1,1])B(left,yy+s*1.05,.39,5.25,.55,.95,'#efe4d9',.021);
        if(i<2)continue;
        P(right,yy,.11,3.24,2.52,'#465369');
        B(right,yy-.95,.42,3.3,.36,1.04,'#775951',.017);
        k.near(85,()=>{
         B(right,yy-.14,.86,3.18,.084,.078,'#a5a8a5');
         for(let j=-4;j<=4;j++)B(right+j*.34,yy-.49,.86,.046,.66,.055,'#989fa0')
        })
       }
       B(0,h,.04,len+.07,.24,.41,cream,.011);
       continue
      }
      if(!isFront&&[-.46,0,.46].every(u=>covered(id,F.X(u*len,.077),F.Z(u*len,.077),y)>=h-.02))continue;
      if(n===8){commerceSides(k,F,id,j,len,y,h,style,mat);continue}
      if(n===28){gymAnnex(F,id,j,len,h,mat(style,'glass'));continue}
      if(n===27&&id<2){
        // 高塔主窗列在牆角止住，短折面保留面板縫。朝羅馬廣場的雙窗另行處理。
        const end=id===0?[0,1,2,4,5,10,11]:[1,2,10,11,12];
        if(end.includes(j))P(0,(y+h)/2,.036,len,H,mat(style,'bare'),2,id?15:14);
        else zonghe(F,style,mat,h,len,y);
        if(id===1&&j===4)podium(F,style,mat,id,h);
        continue
      }
      if([39,41,42].includes(n)&&id===0&&len>3){
        dorm(k,F,n,style,mat,len,h,j,false);
        continue
      }
      if(isFront){feature(k,n,name,F,mat,style,h);continue}
      const bands=windowBands(n,id,j,len,y,h,rows,F,covered);
      const type=n===27&&id===5?'ribbon':n===27&&id>=8?'slit':n===41?'dorm':kind;
      for(const {x,w,cols,bottom,rows:count,step,pitch} of bands){
        const height=step*count;
        k.near(180,()=>P(x,bottom+height/2,.027,w,height,mat(style,type),cols,count));
        if(len<=8)continue;
        k.near(90,()=>{
          const every=n===27?4:1;
          for(let r=every;r<count;r+=every){
            B(x,bottom+step*r,.1,w+.09,.18,.36,n===9?'#dfc59d':cream,.009)
          }
          if(n===25||pitched)for(const dx of range(cols,w))for(let r=0;r<count;r++){
            const u=x+dx,by=bottom+r*step;
            if(pitched)B(u,by+.35,.14,pitch*.8,.105,.27,cream);
            else{
              const m=B(u,by+.84*step,.41,pitch-.18,.143,.85,'#397e62',.009);
              m.rotation.order='YXZ';m.rotation.x=.28;
              B(u,by+.84*step-.15,.795,pitch-.18,.19,.065,'#559d74')
            }
          }
        })
      }
      if(len>1.5){
        B(0,h-.06,.018,len+.12,.278,pitched?.68:.34,pitched?'#5c7866':n===25?accent:cream,.018);
        if(y===0&&len>4)k.near(69,()=>B(0,.22,.025,len,.44,.22,'#adb3ae',.009))
      }
    }
   }

 }
}

// 以遊戲 zonghe 的方窗比例、分色與挑出的格柵套回雙塔折線。
function zonghe(F,style,mat,top,len,base){
 const h=top-base;
 const B=(u,y,...a)=>F.box(u,y+base,...a),P=(u,y,...a)=>F.plane(u,y+base,...a);
 const n=Math.max(1,Math.round(len/2.56)),rows=base>0?14:15,dy=(h-1)/rows;
 if(len>23){
   // 空拍可見方窗列兩端另有較細的窄窗，整列距牆角約一片實牆。
   const outer=3.17;
   P(0,.3+dy*(rows-1)/2,.03,len-outer*2,dy*(rows-1),mat(style),n-2,rows-1);
   for(const side of [-1,1]){
     P((len-outer)*side/2,.3+dy*(rows-1)/2,.03,outer,dy*(rows-1),mat(style,'bare'),2,rows-1);
     P((len/2-outer+.94)*side,.3+dy*(rows-1)/2,.045,1.56,dy*(rows-1),mat(style),1,rows-1)
   }
 }else P(0,.3+dy*(rows-1)/2,.03,len,dy*(rows-1),mat(style),n,rows-1);
 P(0,.3+dy*(rows-.5),.03,len,dy,mat(style,'crown'),n,1);
 B(0,h-.35,.08,len+.16,.69,.34,'#eed5ce',.018);
 B(0,h-1,.05,len,.14,.22,'#9c7778');
 B(0,.19,.03,len,.38,.22,'#e4ddcf');
}

// zhuangjing-inner 三段各自採用新測繪輪廓，窗及遮陽板沿每段牆重新排列。
function dorm(k,F,n,style,mat,len,h,j,front){
 const {box:B,plane:P,wall:W,post:C}=F,fl=(h-.52)/5;
 const count=Math.max(1,Math.round(len/(n===39?4.33:n===42?3.8:3))),pitch=len/count;
 const dark='#4b4a45',pale='#e6dcc0',ochre='#b08a4a';
 if(n===39&&len>=10){
   P(0,fl*3,.03,len,4*fl,mat(style,'dorm'),count,4);
   for(const [i,u] of range(count,len).entries()){
     const r=Math.min(1.16,pitch*.34),y=fl-r+.04;
     if(!front||Math.abs(u)>4){
       B(u,(y+.33)/2,.04,2*r,y-.33,.08,dark);
       P(u,y,.08,2*r,2*r,dark).geometry=new T.CircleGeometry(.5,14,0,pi);
       B(u,.33,.075,2*r+.4,.14,.19,pale,.01)
     }
     k.near(75,()=>{
        for(let a=1;a<5;a++){
          B(u,a*fl+.49,.15,pitch*.67,.14,.33,pale,.01);
          if((3*i+a)%4===0)B(u,a*fl+.24,.27,.9,.4,.47,'#d9dcd6',.01)
        }
     })
   }
   for(let i=0;i<=count;i++){
     const u=Math.min(len-.3,Math.max(.3,i*pitch))-len/2;
     if(front&&Math.abs(u)<3)continue;
     B(u,h/2,.16,.6,h,.32,'#a59b86',.02);W(u,.16,.6,.32)
   }
 }else if(n===42){
   for(const [i,u] of range(count,len).entries()){
     if(j===0||j===5){
       P(u,fl*2.5,.042,pitch,fl*5,mat(style,'inner-dorm'),1,5);
       k.near(72,()=>{
         for(let r=1;r<5;r++){
           B(u,(r+.23)*fl,.134,pitch*.6,.085,.25,'#d8c9b8');
           if((i+r)%3===1)continue;
           B(u+pitch*.12,(r+.126)*fl,.206,.74,.38,.348,'#bebfbb');
           B(u+pitch*.076,(r+.126)*fl,.394,.294,.274,.027,'#777a7b')
         }
       })
     }else if(i%2===1&&len>15){
       if(j===7)continue;
       B(u,fl*2.5,.05,pitch-.96,fl*5,.1,'#eee5cb');
       k.near(64,()=>{for(let t=1;t<20;t++)B(u,fl*t/4,.106,pitch-.96,.061,.028,'#b3a48a')})
     }else if((j!==6&&j!==8)||i===1)P(u,fl*2.5,.042,pitch,fl*5,mat(style,'shutter'),1,5)
   }
   for(let i=0;i<=count;i++){
     const u=Math.min(len-.26,Math.max(.26,i*pitch))-len/2;
     if(front&&Math.abs(u)<3)continue;
     C(u,.18,.26,h,'#b4b7b6');W(u,.18,.52,.52)
   }
 }else if(n===41&&j===4){
   // 指南路沿街長牆每組窗間隔一段實牆。外層黃白格柵只由 rearDorm 建立。
   for(const u of range(5,len))P(u,fl*2.5,.042,2.67,fl*5,mat(style,'dorm'),1,5)
 }else{
   const narrow=len<13;
   if(len>4.5)P(0,fl*2.5,.03,narrow?2.4:len,5*fl,mat(style,'dorm'),narrow?1:count,5);
   for(let i=1;i<=5;i++)B(0,i*fl,.05,len,.135,.13,n===39?'#a59b86':'#8f8c82')
 }
 if(n===41&&j===4){
   W(0,.39,len,.78);
   const x=-len/2+3.62;
   B(x,h+1.37,-3.4,6.4,2.74,5.6,'#4a9c80',.028);
   for(let i=0;i<=8;i++)for(let s of [-1,1])B(x-3.2+i*.8,h+1.45,-3.4+s*2.82,.07,2.6,.05,'#cfe6da');
   for(let y of [.6,1.25,1.9,2.55])B(x,h+y,-3.4,6.5,.06,5.72,'#cfe6da');
   for(let i=0;i<6;i++)B(x-2.9+i*1.16,h+1.9,-.4,.16,4.2,.16,ochre,.012);
   B(0,h-.18,.36,len+.1,.68,.93,'#706e68',.018)
 }else B(0,h-.21,.19,len+.2,.74,.4,n===42?'#8b6a4d':n===39?pale:'#6f6d66',.019)
}

// 取 gym 正面的梯形開口、柱間距、黃牆圖案及高窗。長度和朝向由體育館白模提供。
function gym(k,F,w,d,h){
 const {box:B,plane:P,wall:W}=F,white='#f4f4f1',trim='#5d6b78',top=h-.62,b=w/2,t=b-3;
 const gTile=k.paint(64,64,g=>{
   g.fillStyle='#efefec';g.fillRect(0,0,64,64);g.fillStyle='#d8d8d4';
   for(let i=0;i<64;i+=8){g.fillRect(i,0,.74,64);g.fillRect(0,i,64,.74)}
 });
 gTile.map.wrapS=gTile.map.wrapT=T.RepeatWrapping;
 gTile.map.repeat?.set(.5,.5);
 B(0,.8,-d/2,w,1.6,d,'#e6e6e2');
 function prism(z,depth,opening){
   const s=new T.Shape();
   s.moveTo(-b,1.6);
   if(opening){
     s.lineTo(-9.4,1.6);s.lineTo(-9.4,9.5);s.lineTo(9.4,9.5);s.lineTo(9.4,1.6)
   }
   s.lineTo(b,1.6);s.lineTo(t,top);s.lineTo(-t,top);s.closePath();
   B(0,0,z,1,1,1,gTile,.035).geometry=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false})
 }
 prism(-d,d-4,false);prism(-4,4,true);
 W(0,-(d+4)/2,w,d-4);
 // 空拍俯視主館是一整面細肋鋼板，只有四周一圈窄收邊。
 const sheet=k.paint(128,128,g=>{
   g.fillStyle='#9ca8b1';g.fillRect(0,0,128,128);
   for(let i=0;i<128;i+=8){
     g.fillStyle='#8997a4';g.fillRect(0,i,128,1.4);
     g.fillStyle='#aeb9c1';g.fillRect(0,i+2,128,1.6)
   }
 });
 sheet.map.wrapT=T.RepeatWrapping;
 sheet.map.repeat?.set(1,11);
 B(0,top+.14,-d/2,2*t+.6,.36,d+.6,trim,.03);
 k.flat(F.X(0,-d/2),top+.33,F.Z(0,-d/2),2*t+.24,d+.24,sheet,F.a);
 for(const s of [-1,1]){
   B(s*(t+.19),top+.46,-d/2,.2,.32,d+.6,'#d9deda',.014);
   B(0,top+.46,-d/2+s*(d/2+.19),2*t+.18,.32,.2,'#d9deda',.014)
 }
 B(0,top+.36,-d/2,.082,.065,d+.18,trim);
 gymWells(k,F);
 // 影片第一段 974–1010 秒，白色挑梁下的深灰玻璃門與雙層高窗。
 const gl=k.paint(256,128,g=>{
   g.fillStyle='#27313a';g.fillRect(0,0,256,128);g.fillStyle='#4c5d6a';
   for(let x=0;x<256;x+=32)g.fillRect(x+4,10,24,108);
   g.fillStyle='#3a4650';g.fillRect(0,61,256,6)
 });
 gl.map.wrapS=T.RepeatWrapping;
 P(0,5.55,-3.98,18.8,7.9,gl,3);
 P(0,8.96,-.07,18.8,1.08,k.paint(512,64,g=>{
    g.fillStyle=white;g.fillRect(0,0,512,64);g.fillStyle='#293947';
    for(let x=4;x<512;x+=24)g.fillRect(x,7,19,49)
 }));
 B(0,8.176,-.18,18.8,.502,.42,white,.018);
 B(0,7.947,-2.11,18.8,.172,3.8,'#344450');
 B(0,9.449,-.065,18.8,.124,.174,white);
 const door=k.paint(256,192,g=>{
    const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    r('#536472',0,0,256,192);
    for(let i=0;i<4;i++){
      const u=64*i+3;
      r('#243849',u,5,58,181);r('#344d60',u,6,58,69);
      r('#7396aa',u,131,58,36);r('#90b86f',u,132,58,9);
      r('#6488a4',u,142,58,10);r('#d5ddd9',u,153,58,2);
      r('#52677a',u,121,58,8)
    }
    for(const u of [114,138]){r('#182731',u,67,6,56);r('#d6dedc',u,68,4,52)}
 });
 for(let i=-2;i<=2;i++){
   const u=i*3.125;
   P(u,2.735,-3.938,3.11,2.27,door);
   B(u,4.21,-3.806,3.12,.736,.38,'#435063',.013);
   for(const y of [3.85,4.57])B(u,y,-3.59,3.12,.063,.117,'#303d50');
   k.flat(F.X(u,-3.325),1.629,F.Z(u,-3.325),1.52,.845,'#7c3743',F.a);
   if(i!==0)for(const dx of [-.798,0,.798])B(u+dx,4.2,-3.596,.148,.088,.086,'#a4afb0',0,.032)
 }
 // 簷下顯示器採用錄影當時的 18°C，僅作靜態展示。
 B(0,4.21,-3.571,1.58,.696,.172,'#253040',.016,.051);
 P(0,4.21,-3.478,1.36,.614,k.text('18°C',null,'#ffb23b',192,86,'monospace'));
 const piers=[-7.8,-4.7,-1.6,1.6,4.7,7.8];
 for(const x of piers){
   B(x,4.733,-2.948,.63,6.266,2.045,white,.023);
   W(x,-2.948,.64,2.065);
 }
 for(let j=-5;j<=5;j++){
   const x=j*1.56;
   B(x,7.64,-1.957,.22,.467,4.097,white,.011);
   const brace=B(x,7.247,-2.048,.221,.255,1.94,white);
   brace.rotation.order='YXZ';brace.rotation.x=-.456
 }
 // 兩側銀色設備箱、告示與入口墊保留在柱間，中央留通道。
 for(const s of [-1,1]){
   B(s*2.215,2.034,-3.445,.872,.86,.504,'#8c9eaa',.014,.06);
   B(s*2.215,2.448,-3.405,.948,.144,.584,'#647989',.01,.035);
   W(s*2.215,-3.429,.916,.553);
   B(s*4.7,2.972,-1.849,.56,.932,.09,'#6f8f9d',.01);
   for(let i=0;i<3;i++)B(s*4.7+(i-1)*.148,3.12-(i%2)*.19,-1.796,.117,.31,.025,i===2?'#edcc83':white)
 }
 const stripe=k.paint(128,256,g=>{
    g.fillStyle='#efc21b';g.fillRect(0,0,128,256);
    let r=7;const rnd=()=>{r=(r*9301+49297)%233280;return r/233280};
    for(let c=0;c<5;c++)for(let j=0;j<3;j++){
      const x=10+c*24+rnd()*6,y=10+j*80+rnd()*30,l=26+rnd()*22;
      g.fillStyle=(c+j)%2?'#ffffff':'#1d1d1d';g.fillRect(x,y,4,l)
    }
 });
 for(let s of [-1,1]){
    P(s*11.28,5.55,.03,3.75,7.9,stripe);
    k.plane(F.X(s*9.385,-1.992),5.55,F.Z(s*9.385,-1.992),3.98,7.9,stripe,F.a-s*pi/2);
    W(s*(b+9.4)/2,-2,b-9.4,4);
    const e=B(s*(b+t)/2,(top+1.6)/2,.1,.45,Math.hypot(3,top-1.6),.4,trim,.019);
    e.rotation.order='YXZ';e.rotation.z=s*Math.atan(3/(top-1.6));
    const rear=B(s*(b+t)/2,(top+1.6)/2,-d-.06,.4,Math.hypot(3,top-1.6),.32,trim,.018);
    rear.rotation.order='YXZ';rear.rotation.z=e.rotation.z;
    // 兩側高窗沿斜牆延伸，窗台向外挑出。附翼屋簷以上留白。
    for(const [a,width,height,col] of [[2.1,.13,1.5,'#aab0b4'],[10.44,.16,1.13,'#4c5d6a'],[9.8,.6,.17,'#b6bec2']]){
      const dx=b-3*(a-1.6)/(top-1.6);
      const m=B(s*dx,a,-d/2,width,height,d-.36,col);
      m.rotation.order='YXZ';m.rotation.z=e.rotation.z
    }
    for(let i=-4;i<=4;i++){
      const dx=b-3*(10.44-1.6)/(top-1.6);
      const m=B(s*(dx+.09),10.44,-d/2+i*d/10,.055,1.13,.09,'#d9deda');
      m.rotation.order='YXZ';m.rotation.z=e.rotation.z
    }
 }
 for(let i=-1;i<=1;i++)P(i*3.28,11.38,.056,1.51,1.772,k.text('館育體'[i+1],null,'#28242b',128,128,roman));
 B(0,1.7,-d-.06,w-.4,1.8,.1,'#aab0b4');
 const artWidth=w*.49;
 B(0,9.82,-d-.06,artWidth,.92,.1,'#4c5d6a');
 for(let i=-8;i<=8;i++)B(i*artWidth/18,9.82,-d-.125,.084,.92,.06,'#b6bec2');
 // 空拍 14 從河堤看見的山形彩繪，深色高窗下方不再延續一般樓層窗。
 const hills=k.paint(512,128,g=>{
   g.fillStyle='#8fcfdb';g.fillRect(0,0,512,128);
   g.fillStyle='#f7f8e9';
   for(const [x,y] of [[68,32],[214,56],[345,29],[452,48]])g.fillRect(x,y,23,5);
   for(const [x,y,w,c] of [[35,37,80,'#437260'],[267,33,103,'#42845e'],[471,37,84,'#4a7960'],
     [134,77,52,'#7c774c'],[326,77,55,'#928759'],[64,82,76,'#d6c156'],[432,81,94,'#d6bf59']]){
     g.fillStyle=c;g.beginPath();g.moveTo(x-w,128);
     g.bezierCurveTo(x-30,128,x-31,y,x,y);g.bezierCurveTo(x+31,y,x+37,128,x+w,128);g.fill()
   }
 });
 k.plane(F.X(0,-d-.03),6.55,F.Z(0,-d-.03),artWidth,5.64,hills,F.a+pi);
 // 996、1001 秒。先走上外側寬梯，經過灰米色格紋平台，再上三階至玻璃門。
 const apron=k.paint(256,128,g=>{
   g.fillStyle='#e2d7bf';g.fillRect(0,0,256,128);g.fillStyle='#7a8491';
   g.fillRect(0,0,20,128);g.fillRect(0,0,256,10);g.fillStyle='#55555587';
   for(let i=0;i<256;i+=10){g.fillRect(i,0,1,128);g.fillRect(0,i,256,1.09)}
 });
 apron.map.wrapS=apron.map.wrapT=T.RepeatWrapping;apron.map.repeat.set(12,1);
 const rows=[[0,.245,1.6],[.245,.49,1.44],[.49,.735,1.28],[.735,1.927,1.12]];
 for(let i=0;i<6;i++)rows.push([1.927+i*.278,1.927+(i+1)*.278,.96-.16*i]);
 for(const [a,b,y] of rows){
   B(0,y/2,(a+b)/2,w+.25,y,b-a,'#cdd0ca',.008);
   B(0,y-.025,b,w+.25,.044,.028,'#edf0ed');
   if(b-a>.8)k.flat(F.X(0,(a+b)/2),y+.008,F.Z(0,(a+b)/2),w+.24,b-a,apron,F.a)
 }
 const porch=apron.clone();porch.map=apron.map.clone();porch.map.repeat.set(6,2);porch.map.needsUpdate=true;
 k.flat(F.X(0,-2),1.612,F.Z(0,-2),18.8,4,porch,F.a);
 k.floor((x,z)=>{
  const dx=x-F.x,dz=z-F.z,c=Math.cos(F.a),s=Math.sin(F.a),v=dx*s+dz*c,u=Math.abs(dx*c-dz*s);
  if(v<0)return v>=-4&&u<9.4?1.6:0;
  if(v>3.596||u>w/2+.125)return 0;
  for(const row of rows)if(v<row[1])return row[2];
  return 0
 })
}

// 主館正面朝跑道，局部橫軸正側為綜院停車場，負側為籃排球場。
// 兩翼的端部由白模提供，沿端牆之間補上低位天井、女兒牆、排氣及冷氣設備。
// 天井下方仍留足淨高，沿用原有南側步道和地面碰撞。
function gymWells(k,F){
 const {box:B,X,Z}=F;
 const concrete='#dedfd8',rim='#b9c0c2',metal='#63717b',deck='#8997a4';
 for(const s of [-1,1]){
   const fitness=s>0, level=fitness?5.488:6.88;
   const z=fitness?-28.96:-29.11;
   // 主牆和側翼交接處的長簷。南側後端的走道以挑簷銜接。
   if(!fitness){
     B(-20.22,level-.22,z,3.92,.54,29.26,concrete,.024);
     B(-25.22,level-.29,-41.19,7.1,.77,5.12,concrete,.027);
     B(-25.22,level+.142,-43.69,7.1,.32,.21,rim,.014)
   }
   const floor=level-2.41;
   B(s*26.12,floor-.14,z,9.86,.28,19.23,deck,.017);
   for(const side of [-1,1]){
     const u=s*(26.12+side*4.8);
     // 天井下的簷板不落地，露出深色窗帶與淺色框。
     B(u,floor+1.02,z,.27,2.13,18.95,metal);
     B(u,level-.132,z,.45,.51,19.14,concrete,.02);
     B(u,level+.255,z,.2,.43,19.05,rim,.012);
     for(let i=-4;i<=4;i++)B(u,floor+1,z+i*2.05,.33,2.02,.12,rim);
     const end=z+side*9.51;
     B(s*26.12,level+.25,end,9.54,.46,.2,rim,.013);
     B(s*26.12,floor+1.1,end,9.54,2.27,.2,concrete)
   }
   for(let i=-4;i<=4;i++)B(s*26.12,floor+.017,z+i*1.98,9.3,.035,.081,rim);
   // 兩端的屋突和通風設備成組排列，中央保持鏤空的屋頂輪廓。
   for(const end of [-1,1]){
     const v=z+end*11.92;
     const u=s*25.67;
     B(u,level+.78,v,3.42,1.42,2.64,concrete,.03);
     B(u,level+1.535,v,3.62,.145,2.84,rim,.01);
     for(let j=-1;j<=1;j++)B(u+s*1.73,level+.78+j*.21,v,.092,.117,1.96,metal);
     for(let i=0;i<2;i++){
       const x=s*(28.45+i*1.17);
       B(x,level+.462,v,.95,.78,1.18,concrete,.015);
       k.cyl(X(x,v),level+.889,Z(x,v),.37,.37,.068,metal,0,8)
     }
   }
 }
 // 健身房沿停車場伸出一層較低的翼樓，屋頂分布小型機房。
 for(const v of [-45.91,-12.1]){
   B(29.38,3.57,v,3.9,1.41,2.81,concrete,.024);
   B(29.38,4.34,v,4.08,.14,2.99,rim,.011)
 }
 for(let i=-1;i<=1;i++){
   const v=-28.98+i*4.35;
   B(36.96,3.26,v,1.57,.79,1.85,concrete,.02);
   k.cyl(X(36.96,v),3.686,Z(36.96,v),.595,.595,.09,metal,0,10)
 }
}
