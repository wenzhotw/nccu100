// 山下校區的校舍立面。輸入是調正過轉角的白模，實際外輪廓與碰撞來自同一份折線。
// 水平 X 正方向在校門往內看的左側，Z 正方向往四維堂。縮放由整張地圖統一處理。
import * as T from 'three';
import {crown,southRoof} from './zh-crown.js';
import {north} from './north.js';
const pi=Math.PI, cream='#f0eee3', slate='#415367', brass='#d2ad63', sill='#c4c6bd', teal='#337d71';
const roman='"Noto Serif TC","Songti TC",serif';
// 首層入口由零起算的量體及邊號標定。確認折線轉向後才取邊，凹形開口也朝外。
const styles={
  3: ['stone','#d2cbbc',teal,2, 0,4],
  5: ['ribbon','#e2dccb','#39978d',3, 0,1],
  8: ['square','#dec9af','#ae674f',3, 0,16],
  9: ['ribbon','#b16f52','#dbc29e',7, 5,2],
  10:['slit','#e1d4bc','#b59c7d',8, 0,7],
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
  44:['kid','#efe0b9','#5aa999',4, 0,7],
  45:['rib','#ccb499','#975743',7, 1,2],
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
     r('#96afb0',0,0,128,128);
     for(let x=0;x<128;x+=16)for(let y=0;y<128;y+=16){
       r('#647d7e',x,y,14,14);r('#afc4bc',x+2,y+2,11,11);r('#dae3cf',x+3,y+3,9,2);r('#829c9b',x+4,y+9,7,3)
     }
   }else if(type==='lab-wide'||type==='lab-slim'){
     r('#e6dfce',0,0,128,128);
     for(let j=0;j<128;j+=6){r('#c9c2ae',0,j,128,1);r('#d6cfbd',j,0,1,128)}
     const wide=type==='lab-wide';
     const x=wide?8:30,sw=128-2*x;
     r('#b8ad9c',x-4,22,sw+8,79);r('#4a5f60',x,25,sw,70);r('#819c9b',x+3,26,sw-6,31);
     r('#ded5bd',x,60,sw,3);r('#ddd6c5',62,25,3,70);r('#6b6055',x-4,95,sw+8,5)
   }else if(type==='paired'||type==='bare'){
     r('#e2c3bd',0,0,128,128);
     r('#8f706d',0,0,128,4);r('#c2a29c',0,0,1,128);
     if(type==='paired')for(let u of [22,73]){
       r('#a58681',u-3,22,36,79);r('#393e45',u,25,30,73);r('#5d6e7b',u+4,32,21,58);r('#bfaaa1',u+3,86,24,3)
     }
   }else if(type==='tower'||type==='crown'){
     r('#9c7778',0,0,128,3);
     r('#bd9b93',29,30,70,63);r('#c2a49a',0,0,1,128);
     for(const x of (type==='crown'?[29,68]:[29])){
       const width=type==='crown'?31:70;
       r('#44404b',x,32,width,56);r('#566f7d',x+6,41,width-7,45);r('#90a1ad',x+7,42,width-8,11);r('#fbdfce',x-2,88,width+5,4)
     }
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
 let edges=p.map(([x,z],i)=>{const [u,v]=p[(i+1)%p.length];return [Math.hypot(u-x,v-z),Math.atan2(z-v,u-x)]});
 edges.sort((a,b)=>b[0]-a[0]);
 const w=edges[0][0]+3.9,d=edges.at(-1)[0]+5.12,rise=top-base,ang=edges[0][1];
 const x=p.reduce((a,b)=>a+b[0],0)/p.length,z=p.reduce((a,b)=>a+b[1],0)/p.length;
 const {box:B}=face(x,z,ang),half=w/2,t=d/2,r=half-t*.69;
 const pts=[[-half,0,-t],[half,0,-t],[half,0,t],[-half,0,t],[-r,rise,0],[r,rise,0]];
 const geo=new T.BufferGeometry();
 const arr=[];
 for(let [a,b,c] of [[0,4,5],[0,5,1],[1,5,2],[2,5,4],[2,4,3],[3,4,0]]){
   const A=pts[a],b1=pts[b],c1=pts[c];
   const y=(b1[2]-A[2])*(c1[0]-A[0])-(b1[0]-A[0])*(c1[2]-A[2]);
   if(y<0)[b,c]=[c,b];
   arr.push(...pts[a],...pts[b],...pts[c])
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.computeVertexNormals();
 const m=B(0,base,0,1,1,1,'#337d69',.038);m.geometry=geo;
 B(0,base-.115,0,w,.23,d,'#35645a',.023,.08);
 B(0,top,0,r*2+.24,.21,.3,'#488e78',.018,.1);
 k.near(70,()=>{
   for(const sign of [-1,1]){
     for(let j=1;j<7;j++){
       const f=j/7;
       B(0,base+rise*f,sign*t*(1-f),w-(half-r)*f*2,.052,.104,'#56997a')
     }
   }
 })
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

// 政大記憶網的正面與左面照片。學思樓方向的窗格、玻璃磚與題字分開配置。
function researchSide(k,F,j,len,H,mat,style){
 const {box:B,plane:P}=F;
 const fl=H/9, right=j===10,left=j===14, end=right||left, stone='#e6dfcc',cap='#796e5a',tile='#e1d9c5';
 const panels=end?2:3,pitch=(len-1.13)/panels;
 for(let n=0;n<panels;n++){
   const u=(n-(panels-1)*.5)*pitch;
   const inset=right&&n===0;
   B(u,H/2,.036,pitch-.15,H-.15,.127,stone);
   if(inset)continue;
   if(left&&n===0){
     P(u,H*.5,.143,pitch-.42,H-1.18,mat(style,'blockglass'),1,9);
     for(let i=1;i<9;i++)B(u,fl*i,.28,pitch-.27,.21,.61,stone,.012);
     continue
   }
   const wide=(!end&&((j===5&&n!==0)||(j===9&&n!==2)));
   P(u,H*.5,.159,pitch-.14,H-.42,mat(style,wide?'lab-wide':'lab-slim'),1,9);
   k.near(91,()=>{
    for(let i=0;i<9;i++)B(u,fl*(i+.86),.286,pitch-.13,.139,.49,cap,.006)
   })
 }
 if(right){
   const u=-pitch*.5;
   B(u,H*.5,.151,pitch-.18,H-.64,.21,tile,.009);
   // 東面較靠八德道的一緣。從學思樓前望過去可以讀到四個獨立的大字。
   P(u,H-6.06,.307,2.08,10.57,k.text('研究大樓',null,'#363434',192,876,roman))
 }
 B(0,H-.061,.17,len+.11,.33,.86,cap,.019,.04);
 B(0,.28,.16,len,.54,.46,'#a39985',.012);
 if(!end){
  B(0,fl*6.05,.37,len+.24,.56,.98,stone,.014);
  B(0,fl*6.05+.29,.4,len+.34,.085,1.03,cap);
  B(0,fl*5.12,.38,len+.17,.5,.99,'#b9ab8f',.019);
  for(let i=-3;i<=3;i++)k.ball(F.X(i*1.13,.44),fl*5.12+.44,F.Z(i*1.13,.44),.74,.32,.46,i%2?'#86a554':'#6d8c46')
 }
}

// 影片一 1636 至 1672 秒研究大樓正面有圍籬。沿用遊戲 research-building 的正常使用形態，
// 退台、分段圓柱與屋面花池對齊兩座塔翼，不把施工鷹架當成永久立面。
function researchPorch(k,F,style,mat,h){
 const {box:B,plane:P,wall:W,post:C,X,Z}=F;
 const cap='#625a50',coping='#ba9987',ecru='#efe6da',stone='#d1ac99',fl=h/9;
 P(0,h*.5,.058,13.33,h-.22,mat(style,'lab-wide'),6,9);
 for(let side of [-1,1]){
  const x=side*4.6;
  B(x,fl/2,.82,4.08,fl,1.71,ecru,.017);
  P(x,1.97,1.698,3.72,1.75,mat(style,'glass'),2);
  W(x,.82,4.08,1.67);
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
 // 正面只有白磁磚和方燈，樓名在高處東向牆。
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
 for(let i=0;i<6;i++)k.ball(X(2.39+i*.384,2.836),.551,Z(2.39+i*.384,2.836),.216,.193,.151,i%2?'#629657':'#92b65f');
 P(5.98,1.373,1.745,.913,2.416,mat(style,'door'));
 P(6.544,1.373,1.748,.208,2.416,mat(style,'blockglass'));
 entranceSteps(k,F,0,3.13,2.24,1.13,3,.42);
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

// 學思樓正門。影片一 1712 至 1730 秒的橋下深色題字牆、九級棕色石階、圓柱、
// 鐵灰色扶手及右側告示牌。保留原作 xuesi-hall 的題字字型與三道綠窗。
function xuesiPorch(k,F,style,mat,h){
 const {box:B,wall:W,plane:P,post:C,a,x,z}=F;
 const moss='#526562',metal='#8b999a',linen='#f2ebdb',u=.75;
 const panel=k.paint(512,256,g=>{
  g.fillStyle=moss;g.fillRect(0,0,512,256);
  g.fillStyle='#8f9f91';g.fillRect(0,134,512,37);
  g.textAlign='center';g.fillStyle='#fff5db';g.font='bold 88px '+roman;
  [...'學思樓'].forEach((c,i)=>g.fillText(c,90+166*i,117));
  g.fillStyle='#701f1c';g.font='bold 24px Arial, sans-serif';g.fillText('SYUE SIH BUILDING',256,159)
 },false);
 B(0,1.97,.027,15.91,4,.1,'#c9c4b6');
 P(0,2.51,.106,15.6,2.05,mat(style,'glass'),9);
 B(u,1.93,.23,4.04,3.86,.33,'#524e48',.018);
 P(u,2.36,.413,2.84,1.4,panel);
 B(u,1.52,.42,2.93,.44,.15,'#654a3d');
 entranceSteps(k,F,u,3.24,1.49,2.745,9,1.17,true);
 for(let s of [-1,1]){
  C(u+2.13*s,4.18,.272,3.8,cream);W(u+2.13*s,4.18,.54,.54);
  B(u+4.47*s,.26,6.18,1.26,.52,3.16,'#b7bbad',.017,.096);
  W(u+4.47*s,6.18,1.26,3.13);
  for(let i=0;i<4;i++){
   k.ball(F.X(u+4.47*s,5.1+i*.73),.67,F.Z(u+4.47*s,5.1+i*.73),.66,.56,.67,i%2?'#719651':'#849f50')
  }
 }
 // 二樓露台與白模橋頭共用標高，橋下不註冊空中的地面碰撞。
 const back=6.87;
 B(0,4.059,back/2,15.96,.52,back,'#dad6c9');
 for(let s of [-1,1]){
  const l=7.96-2.15-s*u,dx=u+s*(2.15+l/2);
  B(dx,4.667,6.75,l,.7,.24,'#dedbcf',.01);
  B(dx,5.05,6.75,l,.073,.29,cream);
  B(dx,4.55,5.88,l-.12,.47,1.3,'#8aab5e',0,.16);
  for(let j=0;j<4;j++)k.ball(F.X(dx+l*(j-1.5)/4,5.91),4.9,F.Z(dx+l*(j-1.5)/4,5.91),l*.15,.4,.57,j%2?'#719654':'#8ba654')
 }
 for(let i=0;i<3;i++){
  const y=4.32+(h-4.32)*i/3;
  P(0,y+1.32,.02,15.87,2.69,mat(style,'glass'),10);
  B(0,y+.46,.36,15.91,.77,.32,'#e0d6bf');
  B(0,y+.986,.36,15.91,.07,.12,linen);
  B(0,y+2.79,.21,15.96,.33,.72,linen,.01)
 }
 for(let i=-4;i<=4;i++)B(u+i*.213,7.34,.58,.089,6.04,.34,linen);
 // 側向平台沿右側外牆轉彎往路口下降，對應影片一 1750 至 1762 秒。
 const start=1.49,finish=8.27,len=finish-start,right=6.72;
 B(4.52,.585,.73,4.46,1.17,1.52,'#bdbdb3');
 B(right,.585,.73,1.28,1.17,1.52,'#bdbdb3');
 const slope=B(right,.513,(start+finish)/2,1.33,.145,Math.hypot(len,1.17),'#bdbdb3');
 slope.rotation.order='YXZ';slope.rotation.x=Math.atan2(1.17,len);
 const cos=Math.cos(a),sin=Math.sin(a);
 k.floor((px,pz)=>{
  const dx=(px-x)*cos-(pz-z)*sin,dv=(px-x)*sin+(pz-z)*cos;
  if(dx>=u+1.6&&dx<right+.65&&dv>=0&&dv<=start)return 1.17;
  if(Math.abs(dx-right)<.665&&dv>=start&&dv<=finish)return 1.17*(finish-dv)/len;
  return 0
 });
 for(let side of [-1,1]){
  const dx=right+side*.65;
  const bar=B(dx,1.448,(start+finish)/2,.066,.068,Math.hypot(len,1.17),metal,.007);
  bar.rotation.order='YXZ';bar.rotation.x=slope.rotation.x;
  for(let j=0;j<=11;j++)B(dx,.432+1.17*(1-j/11),start+len*j/11,.042,.865,.045,metal);
  W(dx,(start+finish)/2,.063,len)
 }
 B(4.18,2.04,1.456,3.82,.065,.064,metal);
 for(let i=0;i<8;i++)B(2.37+.535*i,1.61,1.456,.055,.87,.055,metal);
 W(4.18,1.456,3.82,.068);
 B(3.57,.86,4.36,.94,1.72,.18,slate,.013,.055);
 const sign=k.paint(128,256,g=>{
  g.fillStyle='#eff2ef';g.fillRect(0,0,128,256);
  g.fillStyle='#b76559';g.fillRect(0,39,128,5);
  g.fillStyle='#445464';g.font='bold 23px '+roman;g.fillText('學思樓',10,28);
  for(let i=0;i<8;i++)g.fillRect(12,77+13*i,i%3?86:61,4)
 });
 P(3.57,.88,4.469,.83,1.56,sign);
 W(3.57,4.36,.84,.18)
}

function xuesiWing(k,F,style,mat,len,h){
 const {plane:P,box:B}=F;
 B(0,2.14,.014,len,4.28,.053,'#d2cdc1');
 B(0,(h+4.28)/2,.014,len,h-4.28,.053,'#b48b69');
 for(let r=0;r<4;r++){
  const y=r===0?2.31:4.32+(r-.5)*(h-4.32)/3;
  B(0,y,.055,4.19,1.87,.079,'#33494b');
  P(0,y,.107,4.1,1.77,mat(style,'glass'),3);
  if(!r)for(let i=-1;i<=1;i++)B(i*1.39,y-.188,.119,1.201,1.143,.016,'#80ad9b');
  B(0,y-.94,.143,4.25,.09,.31,'#e0d6bf');
  B(0,y+.54,.11,4.26,.071,.23,'#f2ebdb');
 }
 for(let i=-1.5;i<=1.5;i++)B(i*1.39,7.09,.244,.134,12.04,.47,'#f2ebdb',.009);
 B(0,h,.08,len+.15,.235,.54,cream,.012);
}

function footbridge(k,face,p,y,h){
 // B09 第八塊是八角折線。扶牆沿每條露出的邊走，避開兩端入口，
 // 兩端各自接入原有的逸仙樓雨遮與學思樓露台。
 k.poly(p,y,h,'#aca99d');
 const deck='#a8a99f',rim='#dfdcca';
 for(let j of [0,2,3,4,6,7]){
  const [x,z]=p[j],[u,v]=p[(j+1)%p.length],len=Math.hypot(x-u,z-v);
  const {box:B}=face((x+u)*.5,(z+v)*.5,Math.atan2(z-v,u-x));
  B(0,h+.439,-.104,len+.012,.88,.22,deck);
  B(0,h+.89,-.103,len+.027,.068,.257,rim);
  for(let d of [-.156,.432])B(0,h+d,.014,len+.027,.041,.025,rim)
 }
 const x=(p[1][0]+p[2][0])*.5,z=(p[1][1]+p[2][1])*.5;
 // 影片一 1712、1715、1722 秒。學思樓側有一對承橋圓柱，前方四支紅黃短柱。
 for(let side of [-1,1]){
  k.cyl(x+side*1.78,y/2,z+.35,.296,.296,y,cream,.015,10);
  k.wall(x+side*1.78,z+.35,.57,.57);
  for(let d of [.628,3.27]){
   const dx=x+side*d;
   k.cyl(dx,.425,z+.63,.075,.099,.85,'#d75b4a',.006,8);
   k.cyl(dx,.54,z+.63,.093,.097,.19,'#f5ca53',0,8);
   k.wall(dx,z+.63,.161,.161)
  }
 }
 k.flat(x,.0205,z-3.31,15.74,9.21,'#c9c4b8');
 for(let j=-2;j<=2;j++)k.flat(x,.023,-103.1+j*.834,2.86,.424,'#fbf8eb');
 k.near(64,()=>{
  for(let i=0;i<10;i++){
   const dz=z+.85+i*1.03;
   k.flat(x,y-.012,dz,.54,.68,'#7b827e').rotation.x=pi/2;
   k.flat(x,y-.019,dz,.48,.51,i%2?'#9b9c91':'#d2cfbf').rotation.x=pi/2
  }
 })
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
   function covered(index,x,z,y,h){
     return volumes.some((v,i)=>{
       if(i===index||!v.solid||v.base>y+.09||v.h<h-.02)return false;
       let inside=false;
       for(let j=0,prev=v.p.length-1;j<v.p.length;prev=j++){
         const [a,b]=v.p[prev],[c,d]=v.p[j];
         if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
       }
       return inside
     })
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
    const H=h-y,tileStyle=col===wall?style:[kind,col,accent];
    const rows=n===8&&id===1?10:id===0?floors:Math.max(1,Math.round(H/3.19));
    if(n===28&&id===0){
      const [x,z]=p[1],[u,v]=p[2];
      gym(k,face((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x)),Math.hypot(u-x,v-z),Math.hypot(x-p[0][0],z-p[0][1]),h);
      continue
    }
    if(n===27&&id===2)crown(k,face,p,h);
    // 主塔嵌入折翼前，先退讓出玻璃門廳與後縮的上層窗帶。
    if(n===20&&id===0)for(const p0 of p)if(p0[1]>-59)p0[1]-=1.91;
    k.poly(p,y,h,col,(t.holes||[]).map(l=>l.map(k.xy)));
    if(!pitched&&H>2)k.poly(p,h,h+.072,'#b6c1be',(t.holes||[]).map(l=>l.map(k.xy)));
    for(let j=0;j<p.length;j++){
      const [x,z]=p[j],[u,v]=p[(j+1)%p.length],len=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x);
      if(len<.025)continue;
      const F=face((x+u)*.5,(z+v)*.5,a),{box:B,wall:W,plane:P,text:L}=F;
      if(y<1.3&&h>1)W(0,0,len+.016,.12);
      if(len<.62||H<1.4)continue;
      if(north(k,F,n,id,j,len,h,face,mat,style,entranceSteps))continue;
      // 校舍專屬立面沿用白模牆段及碰撞，不重疊通用窗格與門廊。
      if(n===5&&((id===0&&[0,1].includes(j))||(id===2&&j===12)) ||
         n===22&&id===0&&j===0 || n===23&&id===0&&[14,15].includes(j) ||
         n===24&&id===0&&[3,6].includes(j) || n===25&&((id===2&&j===1)||(id!==2&&j===0)))continue;
      if(n===40&&id===0&&j===6)continue;
      if(n===44&&(id===3||id===0&&[4,5,6,7,8].includes(j)))continue;
      if(n===10&&id===0&&[5,9,10,14].includes(j)){researchSide(k,F,j,len,h,mat,style);continue}
      // 影片一 08:21、08:28 及 15:52。端牆中段兩道窄窗，玻璃左側留大面實牆。
      if(n===27&&id===2&&j>=10&&j<=19)continue;
      if(n===27&&(id===8&&(j===5||j===4)||id===1&&[6,7,8].includes(j))){
        const rows=id===8?15:16;
        P(0,(y+h)/2,.108,len,H,mat(style,'bare'),Math.max(2,Math.round(len/1.69)),rows);
        if(id===8&&j===5||id===1&&j===7){
          P(0,(y+h)/2,.126,Math.min(len-.13,4.02),H,mat(style,'paired'),1,rows)
        }
        B(0,h-.23,.063,len+.18,.44,.44,'#b08e85',.02);
        continue
      }
      if(n===27&&id===4&&j===2){
        southRoof(k,F,len,h);
        const dy=H/12;
        P(0,(h+y)*.5,.082,len-.12,H,mat(style,'glass'),16,12);
        for(let i=0;i<=12;i++){
          B(0,y+i*dy,.281,len+.01,.196,.89,'#987b77',.009);
          B(0,y+i*dy+.569,.34,len+.023,1.037,.91,'#e6c9c3',.017)
          if(i<12)B(0,y+i*dy+1.496,.271,len+.025,.392,.739,'#eacdc7',.005)
        }
        continue
      }
      if(n===38 || n===46&&id===0 || n===45&&id===1&&[0,2].includes(j) ||
         n===47&&((id===0&&[3,19,25].includes(j))||(id===1&&j===0)||id===3))continue;
      // 改建後的正門與塔樓窗帶由原版零件依白模對位，在這些面略過通用窗格。
      if(n===8&&id<=1&&len>39&&z>-54 || n===20&&id===0&&len>14&&z>-59)continue;
      const isFront=n!==27&&id===main&&j===entry;
      if(n===9&&isFront){yixianPorch(k,F,style,mat,h);continue}
      if(n===10&&isFront){researchPorch(k,F,style,mat,h);continue}
      if(n===11&&isFront){xuesiPorch(k,F,style,mat,h);continue}
      if(n===11&&id===0&&(j===2||j===6)){xuesiWing(k,F,style,mat,len,h);continue}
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
       // 逸仙樓八德道兩肩為淡粉磚牆，東側有水平白色窗帶及挑簷。
       const l=(len-7.82)/2;
       for(let side of [-1,1]){
        const dx=side*(len-l)/2;
        B(dx,h*.5,.039,l,h,.103,'#c58f7d');
        for(let i=0;i<7;i++){
         const yy=(i+.58)*h/7;
         P(dx,yy,.113,l-1.09,1.51,mat(style,'glass'),3);
         B(dx,yy-.92,.16,l-.75,.35,.48,'#eadcd3');
         B(dx,yy+.9,.19,l-.73,.177,.55,'#f4e6db')
        }
       }
       B(0,h,.04,len+.07,.24,.41,cream,.011);
       continue
      }
      if(!isFront&&[-.46,0,.46].every(u=>covered(id,F.X(u*len,.077),F.Z(u*len,.077),y,h)))continue;
      const curt=false;
      let type=curt?'glass':kind;
      if(n===8)type=id===0?'arcade':'square';
      if((n===27&&(id===4||id===5))||n===20&&id===1)type='ribbon';
      if(n===27&&id>=8)type='slit';
      const bland=(n===9&&id===0&&j===3)||(n===39&&F.z<-123);
      const cols=Math.max(1,Math.round(len/(curt?1.4:n===27?2.48:pitched?2.57:n===37?2.82:3.21)));
      if(n===27&&(id<2||curt)&&len>1){
        zonghe(k,F,style,mat,h,len,j,curt,y);
        if(isFront)feature(k,n,name,F,mat,style,h);
        continue
      }
      if([39,41,42].includes(n)&&id===0&&len>3){
        dorm(k,F,n,style,mat,len,h,j,false);
        continue
      }
      if(!bland&&len>1.05){
        const t0=y+(y===0?.42:.1),tw=len-(curt?.02:Math.min(.48,len*.08)),th=h-t0-.24;
        if(th>1)k.near(180,()=>P(0,t0+th/2,.027,tw,th,mat(tileStyle,type),cols,rows))
      }
      // 屋簷與勒腳勾出輪廓。只有足夠長的牆面才加實體窗台。
      if(len>1.5){
        B(0,h-.06,.018,len+.12,.278,pitched?.68:.34,pitched?'#5c7866':n===25?accent:cream,.018);
        if(y===0&&len>4)k.near(69,()=>B(0,.22,.025,len,.44,.22,'#adb3ae',.009));
      }
      if((len>8&&!bland)||curt){
        k.near(90,()=>{
          const every=n===27?4:n===8&&id===1?3:1;
          for(let r=every;r<rows;r+=every){
            const yy=y+.25+(H-.52)*r/rows;
            B(0,yy,.1,len+.07,.18,.36,curt?slate:n===25?cream:n===9?'#dfc59d':cream,.009)
          }
          if(n===25&&len>12){
           for(let i=0;i<cols;i++)for(let r=0;r<rows;r++){
             const dx=(i+.5)*len/cols-len/2;
             const m=B(dx,(r+.84)*H/rows,.41,len/cols-.18,.143,.85,'#397e62',.009);
             m.rotation.order='YXZ';m.rotation.x=.28;
             B(dx,(r+.84)*H/rows-.15,.795,len/cols-.18,.19,.065,'#559d74')
           }
          }
          if(pitched){
            for(const x of range(cols,len))for(const z of [1,2])
              B(x,.42+(z-1)*(H-.35)/2+.35,.14,len/cols*.8,.105,.27,cream);
          }
          if((n===8&&id===1&&len>12)||(n===37&&len>20)){
            const count=Math.floor(len/(n===37?2.6:5));
            for(const u of range(count,len)){
              B(u,y+H*.58,.16,.237,H*.75,.41,n===37?accent:cream,.009)
            }
          }
        })
      }
      if(n===37&&id===0&&j===0){
        B(0,h*.58,.15,15.45,19.41,.51,cream,.032);
        B(0,h*.58,.45,13.88,17.28,.25,slate);
        for(const sy of [-1,1]){
          B(0,h*.58+sy*4.04,.81,10.53,5.83,1.04,accent,.033,.094);
          P(0,h*.58+sy*4.04,1.34,9.14,4.42,mat(style,'glass'),4,1)
        }
        L(0,h-.61,.615,13,1.56,'College of LAW')
      }

      if(n===8&&id===1&&j===16)B(0,h-.93,.35,len+1.24,.48,1.15,cream,.026,.094);
      if(n===27&&id===1&&j===5)B(0,h-1,.14,len,.48,.57,cream,.024);
      if(isFront)feature(k,n,name,F,mat,style,h);
    }
   }

 }
}

// 以遊戲 zonghe 的方窗比例、分色與挑出的格柵套回雙塔折線。
function zonghe(k,F,style,mat,top,len,j,curt,base){
 const h=top-base;
 const B=(u,y,...a)=>F.box(u,y+base,...a),P=(u,y,...a)=>F.plane(u,y+base,...a);
 if(!curt){
   const n=Math.max(1,Math.round(len/2.51)),rows=base>0?14:15,dy=(h-1)/rows;
   P(0,.3+dy*(rows-1)/2,.03,len,dy*(rows-1),mat(style),n,rows-1);
   P(0,.3+dy*(rows-.5),.03,len,dy,mat(style,'crown'),n,1);
   if(len>23)for(let i=1;i<rows;i++)B(0,dy*i+.26,.07,len+.03,.089,.155,'#987b77');
   B(0,h-.35,.08,len+.16,.69,.34,'#eed5ce',.018);
   B(0,h-1,.05,len,.14,.22,'#9c7778');
   B(0,.19,.03,len,.38,.22,'#e4ddcf');
   return
 }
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
     if(i%2===1&&len>15){
       B(u,fl*2.5,.05,pitch-.96,fl*5,.1,'#eee5cb');
       k.near(64,()=>{for(let t=1;t<20;t++)B(u,fl*t/4,.106,pitch-.96,.061,.028,'#b3a48a')})
     }else P(u,fl*2.5,.042,pitch,fl*5,mat(style,'shutter'),1,5)
   }
   for(let i=0;i<=count;i++){
     const u=Math.min(len-.26,Math.max(.26,i*pitch))-len/2;
     if(front&&Math.abs(u)<3)continue;
     C(u,.18,.26,h,'#b4b7b6');W(u,.18,.52,.52)
   }
 }else{
   const narrow=len<13;
   P(0,fl*2.5,.03,narrow?2.4:len,5*fl,mat(style,'dorm'),narrow?1:count,5);
   for(let i=1;i<=5;i++)B(0,i*fl,.05,len,.135,.13,n===39?'#a59b86':'#8f8c82')
 }
 if(n===41&&j===4){
   const FIN=['#b9743a','#bd9455','#a9683a','#6b8ea8','#c9cfcf','#93aab8','#c2a468','#b77a42'];
   const rnd=i=>{const v=Math.sin(i*127.1+3.7)*43758.5;return v-Math.floor(v)};
   W(0,.39,len,.78);
   for(let t=0;t<5;t++){
     const y0=t*fl+.25,y1=y0+fl-.35;
     for(let y of [y0,y1])B(0,y+.065,.69,len+.2,.13,.14,ochre,.012);
     for(let i=0;i<46;i++){
       if(rnd(i+t*53)<.46)continue;
       B(.25+i*(len-.5)/45-len/2,(y0+y1)/2,.64,.14,y1-y0,.28,FIN[Math.floor(rnd(i*7+t)*8)])
     }
   }
   const x=-len/2+3.62;
   B(x,h+1.37,-3.4,6.4,2.74,5.6,'#4a9c80',.028);
   for(let i=0;i<=8;i++)for(let s of [-1,1])B(x-3.2+i*.8,h+1.45,-3.4+s*2.82,.07,2.6,.05,'#cfe6da');
   for(let y of [.6,1.25,1.9,2.55])B(x,h+y,-3.4,6.5,.06,5.72,'#cfe6da');
   for(let i=0;i<6;i++)B(x-2.9+i*1.16,h+1.9,-.4,.16,4.2,.16,ochre,.012);
   for(let i=0;i<10;i++)B((i-4.5)*len/10,h-.2,.13,len/10,1.1+rnd(i+90)*.3,.26,i%2?'#6f6d66':'#7a776f',.02)
 }else B(0,h-.21,.19,len+.2,.74,.4,n===42?'#8b6a4d':n===39?pale:'#6f6d66',.019)
}

// 取 gym 正面的梯形開口、柱間距、黃牆圖案及高窗。長度和朝向由體育館白模提供。
function gym(k,F,w,d,h){
 const {box:B,plane:P,wall:W}=F,white='#f4f4f1',trim='#5d6b78',top=h-1.3,b=w/2,t=b-3;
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
 B(0,top+.15,-d/2,2*t+.6,.35,d+.6,trim,.03);
 B(0,top+.8,-d/2,w-14,1,d-8,'#c9ced3',.04);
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
    for(let i=0;i<2;i++){
      const a=i?10.4:2.1,dx=b-3*(a-1.6)/(top-1.6);
      const m=B(s*dx,a,-d/2,.13,1.5,d-.36,i?'#4c5d6a':'#aab0b4');
      m.rotation.order='YXZ';m.rotation.z=e.rotation.z
    }
 }
 for(let i=-1;i<=1;i++)P(i*3.28,11.38,.056,1.51,1.772,k.text('館育體'[i+1],null,'#28242b',128,128,roman));
 B(0,1.7,-d-.06,w-.4,1.8,.1,'#aab0b4');
 B(0,10.4,-d-.06,29,1.5,.1,'#4c5d6a',.02);
 for(let x=-12;x<=12;x+=3)B(x,10.4,-d-.12,.2,1.5,.06,'#e6e6e2');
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
