// 資訊大樓與電算中心共用中庭。開口按各翼所在的白模牆段配置，窄折面保留素牆。
const white='#eeeef0',edge='#a4a49d',slate='#44515d',shadow='#465466',rail='#cdc5ad';
const level=15.36/4;

// 一組深框窗共用一張材質，窗與窗之間由原牆面分隔。
let pane;
function glazing(k){
 if(!pane)pane=k.paint(128,128,g=>{
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  r(0,0,128,128,'#314151');
  r(6,6,116,113,'#73919c');
  r(6,6,116,16,'#4a6172');
  r(6,25,116,55,'#8fa9af');
  r(6,25,116,12,'#bcd0cb');
  r(6,80,116,4,'#526a73');
  r(6,97,116,17,'#557180');
  r(0,21,128,4,slate);
  r(61,0,5,128,slate);
  r(0,118,128,6,edge)
 });
 return pane
}

function porthole(k,F,u,y){
 for(const [r,v,c] of [[.78,.08,slate],[.66,.15,edge],[.56,.21,'#354e5b']]){
  const m=k.cyl(F.X(u,v),y,F.Z(u,v),r,r,.1,c,0,20);
  m.rotation.set(Math.PI/2,F.a,0,'YXZ')
 }
}

// 空拍 17 的圓梯位在白塔左後方。弧形欄板與連廊樓板同高，梯段在內側暗面之前。
function stairs(k,h){
 const x=-9.04,z=-81.89;
 const drum=(y,r,d,c,o=0)=>k.cyl(x,y,z,r,r,d,c,o,18);
 drum(h/2,1.75,h,'#36414e');
 for(const side of [-1,1])k.box(x+side*1.47,h/2,z+1.05,.14,h,.22,white);
 for(let i=0;i<=4;i++){
  const y=i*level;
  drum(y+.46,1.96,.92,white,.013);
  drum(y+.94,1.97,.065,edge);
  if(i===4)break;
  // 梯段沿弧面收進上下層欄板。斜梁和扶手每三階取一段弦，踏面與立桿近看才顯示。
  const sweep=1.46,rise=2.96;
  function flight(f,r,dy,w,d,t,c){
   const a=f*sweep;
   return k.box(x+r*Math.sin(a),y+dy+f*rise,z+r*Math.cos(a),w,d,t,c,0,0,a)
  }
  for(let t=0;t<4;t++){
   const f=(t-1.5)/4;
   for(const [r,dy,d,depth,c] of [[1.76,2.07,.21,.32,white],[1.89,2.85,.054,.061,rail]]){
    const run=2*r*Math.sin(sweep/8);
    const m=flight(f,r*Math.cos(sweep/8),dy,Math.hypot(run,rise/4)+.026,d,depth,c);
    m.rotation.order='YXZ';m.rotation.z=Math.atan2(rise/4,run)
   }
  }
  k.near(45,()=>{
   for(let t=0;t<12;t++){
    const f=(t-5.5)/12;
    flight(f,1.75,2.27,.23,.255,.305,'#b6b7af');
    if(t%2===0)flight(f,1.89,2.57,.037,.61,.037,rail)
   }
  })
 }
 drum(h+.08,1.94,.18,white,.012);
 drum(h+.2,1.95,.076,slate);
 k.cyl(x,h+.65,z-2.46,.72,.75,1.43,'#c8c9bf',.013,12);
 k.cyl(x,h+1.41,z-2.46,.76,.76,.09,edge,0,12)
}

// 白塔的四字分列在壓頂下。兩側百葉只出現在開窗帶內，不從屋頂一直拉到地面。
function southTower(k,F,l,h,door){
 const {box:B,plane:P}=F;
 B(0,h-.035,.055,l+.13,.22,.26,slate,.011);
 B(0,h+.11,-5.98,l-.23,.072,11.42,'#94968d');
 for(const side of [-1,1])B(side*(l/2-.12),h+.235,-5.95,.17,.39,11.86,white);
 for(let i=0;i<4;i++){
  P((i-1.5)*1.56,h-1.43,.047,1.37,1.42,k.text('資訊大樓'[i],null,'#2b3e53',160,160,'"BiauKai","Kaiti TC","Songti TC",serif'))
 }
 B(0,h-2.74,.04,6.83,.072,.11,edge);
 for(let i=0;i<4;i++){
  const y=1.94+level*i;
  if(i===0){
   P(0,1.45,.049,3.95,2.89,door);
   B(0,2.97,.15,4.22,.18,.38,white);
   continue
  }
  for(const s of [-1,1]){
   P(s*1.08,y,.031,1.93,1.99,glazing(k));
   P(s*2.84,y,.031,1.04,1.99,shadow);
   B(s*2.2,y,.071,.16,2.09,.19,white);
   B(s*1.08,y-1.05,.063,1.96,.125,.19,slate);
   for(let t=-2;t<=2;t++)B(s*2.84,y+t*.355,.079,1.09,.159,.18,'#c6ccc6')
  }
 }
}

// 正面深廊。大框集中在中間三間，左端保留折角欄杆，右端接圓梯。
function gallery(k,F,l,h,door){
 const {box:B,plane:P}=F;
 P(0,h/2,.022,l,h,shadow);
 const left=-3.67,span=3.63;
 for(let i=0;i<4;i++){
  const y=i*level;
  for(let j=0;j<3;j++){
   const u=left+(j+.5)*span;
   if(!i&&j===1)P(u,1.44,.05,2.81,2.88,door);
   else P(u,y+1.97,.051,1.96,1.56,glazing(k));
   B(u-1.44,y+1.78,.048,.43,3.56,.04,'#788388')
  }
  B(-7.44,y+1.38,.071,1.3,2.75,.084,'#966556');
  P(-7.44,y+1.44,.119,1.07,2.6,'#674338');
  B(-7.06,y+1.13,.145,.16,.049,.058,rail);
  if(!i)continue;
  B(0,y-.04,.47,l,.23,.98,white,.013);
  B(1.77,y+.32,.83,10.89,.54,.18,white);
  for(const dy of [.73,1.01]){
   B(1.78,y+dy,.85,15.98,.057,.072,rail);
   B(-8.59,y+dy,.286,2.49,.057,.072,rail);
   k.box(F.X(-6.8,.571),y+dy,F.Z(-6.8,.571),1.36,.057,.072,rail,0,0,F.a-.43)
  }
  k.near(60,()=>{
   for(let t=0;t<=13;t++)B(-6.16+t*1.216,y+.53,.85,.047,.97,.049,rail);
   for(const u of [-9.72,-8.5,-7.32])B(u,y+.53,.286,.047,.97,.049,rail)
  })
 }
 for(let j=0;j<=3;j++){
  const w=j===0||j===3?.51:.29;
  B(left+j*span,h/2,.74,w,h,.53,white,.014)
 }
 B(1.77,14.36,.776,11.3,.69,.46,white,.013);
 B(0,h-.58,.48,l+.13,1.27,1.09,white,.015);
 B(0,h+.1,.48,l+.15,.112,1.11,slate);
 // 空拍可見的平屋頂、設備與後側護欄。
 B(-.07,h+.108,-4.9,l-.36,.068,9.34,'#92958e');
 for(const x of [-.14,l/2-.18])B(x,h+.32,-5.31,.17,.59,10.64,'#c6c4b9');
 for(let i=0;i<=9;i++)B((i/9-.5)*(l-.38),h+.54,-.16,.054,.88,.054,edge);
 for(const y of [.53,.91])B(0,h+y,-.16,l,.047,.068,edge);
 for(let i=0;i<3;i++){
  const u=-6.8+i*1.86;
  B(u,h+.59,-7.8,1.52,.94,1.01,'#dbdbd0',.013);
  B(u,h+.61,-7.26,1.24,.65,.049,slate)
 }
}

function back(k,F,l,h){
 const {box:B,plane:P,wall:W}=F;
 for(let i=-4.5;i<=4.5;i++)B(i*2.88,3.119,.23,.28,6.238,.545,white,.009);
 B(0,.27,.63,l,.55,.834,'#c18d76',.012);
 B(0,.651,.616,l-.24,.32,.793,'#6c9e58',0,.122);
 W(0,.63,l,.84);
 B(0,6.43,.206,l,.53,.59,slate);
 for(let i=-4;i<=4;i++){
  for(const y of [2.12,4.89]){
   P(i*2.88,y,.027,2.34,1.77,glazing(k));
   B(i*2.88,y-.93,.092,2.61,.119,.26,edge)
  }
  if(i===0)continue;
  for(const y of [8.98,12.64]){
   const w=Math.abs(i)%2===0?1.14:2.23;
   P(i*2.88,y,.027,w,1.67,glazing(k));
   B(i*2.88,y-.902,.084,w+.16,.131,.21,edge)
  }
 }
 B(0,h,.037,l+.12,.17,.24,slate)
}

export function information(k,F,id,j,l,h,door){
 const {box:B,plane:P}=F;
 if(id===2){
  if(j===8)stairs(k,h);
  return
 }
 if(id===1&&j===0)return southTower(k,F,l,h,door);
 if(id===0&&j===15)return gallery(k,F,l,h,door);
 if(id===0&&j===13)return back(k,F,l,h);
 if(l>1.48)B(0,h,.02,l+.025,.145,.184,slate);
 if(id===1&&j===1){
  porthole(k,F,-4.36,h-1.87);
  for(const u of [-4.36,2.68])for(let i=0;i<4;i++)P(u,1.94+level*i,.036,1.55,1.89,glazing(k))
 }
 if(id===0&&j===3){
  P(0,h/2,.026,l,h,shadow);
  for(let i=1;i<=4;i++){
   B(0,i*level-.09,.194,l,.32,.48,white);
   if(i<4)for(const y of [.72,1.01])B(0,i*level+y,.388,l,.052,.065,rail)
  }
 }
 if(id===0&&j===8){
  for(let i=0;i<4;i++)P(1.34,1.94+level*i,.034,2.28,1.76,glazing(k))
 }
}

// 西面朝環山道路，外牆上部只留一排小窗，靠端部為兩層內凹陽台。
function westWing(k,F,l,h){
 const {box:B,plane:P}=F;
 for(let i=-2;i<=2;i++)P(i*2.05-1.14,h-2.44,.033,.87,1.05,glazing(k));
 P(5.72,11.8,.036,2.71,5.67,shadow);
 for(const y of [9.02,11.96]){
  B(5.72,y,.08,2.79,.46,.34,white);
  for(const dy of [.49,.76])B(5.72,y+dy,.187,2.75,.054,.082,rail);
  for(const u of [5.13,6.31])B(u,y+.5,.18,.052,.49,.066,rail)
 }
 B(0,6.64,.11,l,.35,.39,slate);
 for(let i=-2;i<=2;i++){
  const u=i*3.07;
  P(u,4.96,.037,2.21,1.84,glazing(k));
  P(u,1.55,.037,2.66,3.05,shadow);
  B(u-1.43,3.23,.116,.29,6.46,.32,white)
 }
}

// 西側轉角的扇形高窗與頂樓窗帶分離。
function fanWindow(k,F,h){
 const fan=k.paint(128,128,g=>{
  for(const [r,inner,c] of [[106,48,slate],[100,53,edge],[95,58,'#58727e']]){
   g.beginPath();
   g.arc(64,144,r,-2.15,-.992);
   g.arc(64,144,inner,-.992,-2.15,true);
   g.closePath();g.fillStyle=c;g.fill()
  }
 },true,true);
 F.plane(.33,h-2.44,.04,3.54,4.31,fan)
}

export function computerWing(k,F,id,j,l,h){
 const {box:B,plane:P}=F;
 // 正面菱飾與圓塔由 tower.js 建立。
 if(id===0&&j===0)return;
 if(id>3||l<2)return;
 if(id===0&&j===3){
  // 從前庭看，塔樓前半為實牆，後半才有窗。第二道上層空框收住屋頂。
  for(let i=0;i<5;i++){
   const y=5.48+3.49*i;
   P(2.32,y,.037,2.31,1.69,glazing(k));
   P(4.27,y,.037,1.22,1.69,glazing(k));
   B(3.03,y-.92,.062,3.81,.153,.19,edge)
  }
  B(5.15,12.44,.063,.24,16.1,.21,white);
  P(3.03,1.62,.037,3.73,.77,slate);
  B(3.42,h-1.15,.085,5.63,.171,.25,edge);
  for(const u of [-.69,2.14,5.85])B(u,h+.79,-.68,.41,1.52,.68,white);
  B(2.58,h+1.83,-.68,6.98,.78,.69,white,.013);
  B(2.58,h+2.26,-.68,7.04,.096,.73,slate)
 }
 if(id===0&&j===5){
  for(let i=0;i<6;i++){
   const y=1.99+3.49*i;
   P(-1.45,y,.037,2.56,1.69,glazing(k));
   P(.73,y,.037,1.29,1.69,glazing(k));
   B(-.67,y-.91,.062,4.21,.147,.216,edge)
  }
  B(.2,h-1.15,.084,7.26,.17,.26,edge);
  B(2.83,18.91,.069,.22,4.34,.225,white)
 }
 if(id===0&&j===7){
  for(const u of [-3.62,.22,4.06]){
   for(const y of [17.11,19.73])P(u,y,.034,3.34,1.22,glazing(k));
   B(u-1.83,18.58,.097,.19,5.79,.274,white)
  }
 }
 if(id===0&&j===9)fanWindow(k,F,h);
 if(id===2&&j===2)westWing(k,F,l,h);
 if(id===1&&(j===2||j===5)){
  B(0,6.43,.16,l,.53,.49,slate);
  for(const u of [-1.32,1.32])for(const y of [2.12,4.89,8.98,12.64])P(u,y,.039,1.83,1.69,glazing(k))
 }
 if(id===3&&j===2)P(0,h-1.91,.025,4.35,.63,slate);
 B(0,h,.021,l+.04,.15,.18,slate)
}
