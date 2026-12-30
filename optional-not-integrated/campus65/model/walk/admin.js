/**
 * 行政大樓與前庭。座標沿四維道校正，樓體依白模 B14 分翼，平台與桌椅依三張現況照片估算。
 * 面向入口時畫面左方是正 X。下列 x 均以中央門廊軸線為零。
 */
const AXIS = -1.1, NORTH = Math.PI;
const wallTone = '#deded7', trim = '#f3efdf', granite = '#c8cbc8', edge = '#a1aeb2';
const glass = '#557086', steel = '#465565', oak = '#b27643', dark = '#34425a';
const apron = -36.08, deck = .96, landing = 2.04, joint = -30.44;
const topStart = -26.2, topEnd = -23.14;

// 樓層與場景使用同一份階深，木座避開中央通路。扶手旁有斜坡可到平台。
export function adminFloor(X, z) {
  const x = X - AXIS, ax = Math.abs(x);
  if (z < apron || z > -17.4 || ax > 15.54) return 0;
  if (z < joint) {
    if (x >= -9.52 && x <= 13.68) return .32 * Math.min(3, Math.floor((z-apron)/1.88)+1);
    if (x >= -14.28 && x < -9.52) return .12 * Math.min(8, Math.floor((z-apron)/.705)+1);
    if (x > 13.68 && x <= 15.54) return deck * (z-apron)/5.64;
    return 0;
  }
  if (z < topStart) return deck;
  if (z >= -20.9 && ax > 8.3) return 0;
  if (ax <= 8.3) return z < topEnd ? deck + .12 * Math.min(9, Math.floor((z-topStart)/.34)+1) : landing;
  return z < -24.45 ? deck : deck+(landing-deck)*Math.max(0,14.0-ax)/5.7;
}

// 每種牆板只畫一次，平窗與磚縫共用圖案，只有遮陽板和窗台凸出牆外。
function facade(k, nx, ny, top) {
  return k.paint(1024,512,(g,w,h)=>{
    g.fillStyle=wallTone; g.fillRect(0,0,w,h);
    const cw=w/nx, ch=h/ny;
    g.fillStyle='#cdd0cb';
    for (let j=0;j<ny*4;j++) g.fillRect(0,j*ch/4,w,1);
    for (let i=0;i<nx*2;i++) g.fillRect(i*cw/2,0,1,h);
    for (let i=0;i<3600;i++) {
      g.fillStyle=i%3?'#eae9df':'#c8cac4';
      g.fillRect(i*121.0733%w,i*57.5364%h,1.7,1.7);
    }
    for (let j=0;j<ny;j++) for (let i=0;i<nx;i++) {
      const center = top && i>3 && i<10;
      const slot = center && j===1;
      const x = (i+.5+(top?(i%2?-.102:.102):0))*cw;
      const y = (j+.48)*ch;
      const dx = cw*(slot?.19:center?.52:top?.41:.55),dy = ch*(top?.55:.5);
      const rect=(color,u,v,du,dv)=>{
        g.fillStyle=color;g.fillRect(x+dx*u,y+dy*v,dx*du,dy*dv);
      };
      rect('#aeb8b9',-.58,-.55,1.16,1.13);
      rect('#637783',-.55,-.53,1.1,1.01);
      rect('#364b60',-.43,-.49,.89,.96);
      rect([glass,'#7191a5','#557b92','#8b9ea2'][(i+j*3)%4],-.39,-.28,.81,.71);
      rect('#415974',-.39,-.4,.81,.1);
      rect('#98b5bf',-.39,-.27,.81,.13);
      rect('#cadad6',-.39,-.27,.37,.065);
      if(!slot) rect('#b3bdbe',-.02,-.47,.045,.9);
      rect('#f9f0d9',-.6,.49,1.2,.055);
    }
  });
}

function doors(k) {
  return k.paint(512,256,(g,w,h)=>{
    g.fillStyle='#455571';g.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){
      const x=i*64;
      g.fillStyle=['#658d9a','#719698','#467481','#59707c'][i%4];g.fillRect(x,5,60,h-12);
      g.fillStyle='#afd4cf';g.fillRect(x,5,60,32);g.fillRect(x,59,60,11);
      g.fillStyle='#436373';g.fillRect(x,135-(i%3)*6,60,h);
      g.fillStyle='#ccd1cb';g.fillRect(x,0,4,h);
      g.fillStyle='rgba(255,255,255,.19)';
      g.beginPath();g.moveTo(x+4,135);g.lineTo(x+60,78);g.lineTo(x+60,112);g.lineTo(x+4,169);g.fill();
    }
    for(const y of [42,185,243]){ g.fillStyle='#e3e2cf';g.fillRect(0,y,w,6); }
    for(const x of [80,395]) {
      g.fillStyle='#fbf2dc';g.fillRect(x,111,38,50);
      g.fillStyle=x===80?'#327b9d':'#c87757';g.fillRect(x,111,38,13);
      g.fillStyle='#92a5aa';for(let j=0;j<3;j++)g.fillRect(x+5,131+8*j,26,3);
    }
  });
}

export function admin(k) {
  const B=(x,y,z,...a)=>k.box(x+AXIS,y,z,...a);
  const P=(x,y,z,w,h,c,r=NORTH)=>k.plane(x+AXIS,y,z,w,h,c,r);
  const C=(x,z,w,d)=>k.wall(x+AXIS,z,w,d);
  const panel=facade(k,4,4,false), crown=facade(k,14,2,true), front=doors(k);
  const side=facade(k,8,6,false);
  k.floor(adminFloor);

  // 建築背部保留中庭、設備塔與錯開的後翼。
  const solid=(x0,x1,z0,z1,h,c=wallTone,base=0)=>{
    const x=(x0+x1)/2, z=(z0+z1)/2, w=x1-x0,d=z1-z0;
    B(x,(base+h)/2,z,w,h-base,d,c,.04);
    B(x,h-.12,z,w+.1,.24,d+.1,trim,.018);
    B(x,h+.013,z,w-.25,.026,d-.25,edge);
    if (!base) C(x,z,w,d);
  };
  solid(-21.2,-6.9,-17.4,21.34,23.56);
  solid(6.9,21.2,-17.4,21.34,23.56);
  solid(-6.9,6.9,-17.4,-8.2,23.56);
  solid(-6.9,6.9,-8.2,-.55,17.75,granite);
  solid(-6.9,6.9,-.55,15.1,3.36);
  solid(-6.9,-4.26,-.55,13.35,6.48);
  solid(4.5,6.9,-.55,13.35,6.48);
  solid(-6.9,6.9,15.1,21.33,23.56);
  solid(-14.04,14.21,21.33,28.48,23.56);
  for(const [x0,x1,z0,z1,h] of [
    [-10.82,-6.84,8.2,13.85,28.75],[-10.96,-6.88,-5.25,-.44,27.06],
    [6.94,11.03,8.3,15.96,28.09],[5.49,11.07,16.96,20.33,26.53]
  ]) {
    solid(x0,x1,z0,z1,h,granite,23.56);
    k.near(60,()=>{
      for(let i=0;i<4;i++)B((x0+x1)/2,24.16+i*.15,z0-.02,(x1-x0)*.69,.073,.1,steel);
    });
  }
  for(const s of [-1,1]) {
    P(s*21.222,11.91,1.97,38.68,22.41,side,s*NORTH/2);
    P(s*6.883,14.91,7.3,15.6,16.2,panel,-s*NORTH/2);
    P(s*17.7,11.9,21.36,6.82,22.55,panel,0);
    B(s*21.22,4.67,2,.17,.27,38.77,trim,.02);
    B(s*21.22,17,2,.17,.27,38.77,trim,.02);
  }
  P(.09,11.93,28.51,27.92,22.65,side,0);
  P(0,13.1,-.52,13.64,8.2,panel,0);

  // 北向門廊。側間以四乘四方窗為主，中央保留巨柱、深窗、兩道長梁與右起書名。
  B(0,20.58,-19.88,42.56,5.96,5.14,wallTone,.052,.065);
  P(0,20.58,-22.467,42.47,5.92,crown);
  B(0,23.45,-20.05,42.83,.26,5.32,trim,.025,.065);
  B(0,17.54,-20.08,42.75,.38,5.31,trim,.028,.045);
  for(const s of [-1,1]) {
    B(s*12.05,11.04,-19.55,8.16,12.72,4.9,wallTone,.034);
    P(s*12.05,11.05,-22.02,8.12,12.68,panel);
    P(s*7.956,11.1,-19.72,4.39,12.42,panel,-s*NORTH/2);
    B(s*14.55,4.7,-19.6,13.3,.35,5.1,trim,.03);
    P(s*14.33,2.67,-17.43,13.32,3.62,front);
    // 開間柱列地面留空，旁側可通行。
    for(const u of [8.42,15.21,20.37]) {
      B(s*u,2.31,-21.06,1.02,4.62,1.18,wallTone,.034,.052);
      B(s*u,.33,-21.06,1.11,.66,1.28,granite,.02);
      C(s*u,-21.06,1.02,1.18);
    }
    for(let j=0;j<4;j++) {
      const y=4.94+3.14*j;
      B(s*18.67,y,-19.59,4.97,.32,4.94,granite,.02);
      B(s*18.67,y+.16,-22.03,4.95,.25,.28,trim,.014);
      k.near(63,()=>{
        for(let i=0;i<4;i++)B(s*(8.995+i*2.04),y+1.04,-22.1,1.39,.095,.27,trim);
      });
    }
    for(let k=0;k<3;k++) B(s*(17.05+1.8*k),11.08,-21.72,.44,12.62,.55,wallTone,.022);
    for(let k=0;k<2;k++) B(s*20.65,11.08,-18.52-1.55*k,.55,12.62,.44,wallTone,.022);
    const u=4.05;
    B(s*u,8.39,-21.48,1.27,12.71,1.51,wallTone,.032,.06);
    C(s*u,-21.48,1.27,1.51);
    B(s*u,2.35,-21.48,1.38,.62,1.66,granite,.024);
    B(s*7.61,9.56,-19.64,.77,15.16,4.53,wallTone,.025);
    C(s*7.61,-19.64,.77,4.53);
    B(s*3.14,6.01,-18.75,.5,7.94,.69,trim,.026);
    C(s*3.14,-18.75,.5,.69);
    P(s*5.62,4.55,-17.45,3.44,5.07,front);
    B(s*5.81,6.03,-18.65,2.92,.48,2.85,granite,.016);
    for (const dx of [4.93,6.49])B(s*dx,8.25,-18.38,.76,4.14,.86,granite,.016);
    k.near(52,()=>{
      B(s*.3,3.2,-18.93,.06,.65,.1,trim);
      for(const y of [2.94,3.46])B(s*.3,y,-18.855,.06,.06,.105,steel);
      for(let i=0;i<8;i++)B(s*u,3.53+1.25*i,-22.24,1.17,.019,.02,'#b3bab7');
    });
  }
  P(0,4.02,-18.81,5.89,3.98,front);
  C(0,-18.2,6.29,1.16);
  B(0,5.15,-18.95,6.09,.2,.55,trim,.018);
  B(0,7.38,-18.74,5.91,3.01,.29,glass,.018);
  for(let i=-4;i<=4;i++)B(i*.63,7.4,-18.92,.066,3.08,.13,granite);
  for(const y of [6.11,7.79,8.41,8.88])B(0,y,-18.93,5.92,.081,.19,trim);
  B(0,9.51,-18.79,6.15,1.24,1.32,trim,.024);
  P(0,13.03,-17.45,15.09,8.69,front);
  for(const [y,z] of [[11.33,-20.46],[14.61,-22.19]]) {
    B(0,y,(z-17.2)/2,16.23,1.33,-z-17.2,wallTone,.035,.053);
    B(0,y-.63,z,16.24,.11,.24,granite);
  }
  for(let i=-6;i<=6;i++) {
    B(i*1.13,16.31,-19.68,.25,2.32,4.65,trim,.018);
    B(i*1.13,12.99,-18.69,.23,2.09,2.61,trim,.016);
  }
  const title=k.text('樓　大　政　行',null,'#27344a',1024,128,'"Noto Serif TC","Songti TC",serif');
  P(0,14.61,-22.23,9.58,1.22,title);
  court(k,B,C);
}

// 廣場下三階看台和兩側通路分別建模，保留原有樹位。
function court(k,B,C,mini=false) {
  const warm='#e7e3d8', step='#c7cecf', below='#b3bdbf', sill='#f3f0e3';
  const ramp=(x0,x1,z0,z1,y0,y1,w,thick,color,out=0)=>{
    const alongX=x0!==x1, len=Math.hypot(x1-x0,z1-z0,y1-y0);
    const m=B((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,alongX?len:w,thick,alongX?w:len,color,out);
    if(alongX)m.rotation.z=Math.atan((y1-y0)/(x1-x0));
    else m.rotation.x=-Math.atan((y1-y0)/(z1-z0));
  };
  // 斜板下方以三角柱封側，避免斜坡底下透空。
  function wedge(x0,x1,z0,z1,y0,y1,w){
    const alongX=x0!==x1,u=alongX?x0:z0,v=alongX?x1:z1;
    const side=k.poly([[u,y0],[v,y0],[v,y1-.04]],-w/2,w/2,granite);
    side.rotation.set(-Math.PI/2,alongX?0:-Math.PI/2,0,'YXZ');
    side.position.set((x0+x1)/2+AXIS,(y0+y1-.04)/2,(z0+z1)/2);
  }
  for(let i=0;i<3;i++){
    const h=(i+1)*.32,z=apron+1.88*i;
    B(2.08,h/2,z+.94,23.2,h,1.88,step,.014,.028);
    B(2.08,h-.023,z,23.14,.039,.042,sill);
    for(let j=0;j<10;j++){
      const x=-8.4+2.304*j;
      if ((j===6&&i===0)||(j===7&&i===2)) continue;
      B(x,h+.073,z+.19,mini?1.22:1.055,mini?.092:.069,mini?.44:.38,mini?'#c98245':oak,.006,mini?.047:.025);
      k.near(45,()=>{
        B(x,h+.022,z+.19,.84,.044,.29,steel);
        for(const d of [-1,1])B(x,h+.106,z+.19+d*.069,1.02,.005,.011,'#89593c');
        B(x,h-.16,z-.007,.012,.26,.013,edge);
      });
    }
  }
  for(let i=0;i<8;i++){
    const h=.12*(i+1), z=apron+i*.705;
    B(-11.9,h/2,z+.3525,4.76,h,.705,i%2?step:granite,.01);
    B(-11.9,h-.02,z,4.76,.038,.047,sill);
  }
  ramp(14.61,14.61,apron,joint,-.09,deck-.09,1.86,.177,warm);
  wedge(14.61,14.61,apron,joint,0,deck,1.83);
  for(const x of [13.73,15.5]) {
    ramp(x,x,apron,joint,.036,deck+.036,.12,.13,granite,.009);
    if(x>15) {
      ramp(x,x,apron,joint,.68,deck+.68,.049,.05,steel);
      for(let j=0;j<=5;j++)B(x,.34+deck*j/5,apron+1.128*j,.045,.68,.048,steel);
      C(x,(apron+joint)/2,.1,5.64);
    }
  }
  // 上平台及扶手。兩條斜面採單一旋轉方體，坡度與腳底高度相同。
  B(0,.48,(joint+topStart)/2,31.08,deck,topStart-joint,warm,.012);
  for(let i=0;i<9;i++){
    const h=deck+.12*(i+1), z=topStart+i*.34;
    B(0,h/2,z+.17,16.6,h,.34,i%2?edge:below,.009);
    B(0,h-.016,z,16.59,.028,.05,sill);
  }
  B(0,landing/2,(topEnd-17.4)/2,16.6,landing,-17.4-topEnd,step,.022);
  for(const s of [-1,1]){
    B(s*11.92,.48,(topStart-20.9)/2,7.24,deck,-20.9-topStart,step,.014);
    ramp(s*14,s*8.3,-22.675,-22.675,deck-.113,landing-.113,3.55,.224,step);
    wedge(s*14,s*8.3,-22.675,-22.675,deck,landing,3.52);
    C(s*11.15,-24.46,5.7,.12);
    ramp(s*14,s*8.3,-24.46,-24.46,deck+.028,landing+.028,.19,.31,granite,.018);
    for(const y of [.45,.75]){
      ramp(s*14,s*8.34,-24.46,-24.46,deck+y,landing+y,.056,.056,steel);
      ramp(s*8.33,s*8.33,topStart,topEnd,deck+y,landing+y,.056,.056,steel);
    }
    for(let i=0;i<=5;i++)B(s*(14-1.13*i),deck+.37+.216*i,-24.46,.06,.77,.061,steel);
    for(let i=0;i<4;i++)B(s*8.33,deck+.375+.36*i,topStart+i*1.02,.05,.75,.05,steel);
    C(s*8.33,(topStart+topEnd)/2,.08,3.04);
  }
  // 樹池、戶外桌椅和保留植栽。
  for(const [x,z,y,sc] of [[5.44,-34.96,.32,.85],[7.84,-31.43,.96,1.15]]) {
    B(x,y+.013,z,1.34,.028,1.29,'#8c715a',.008);
    for(const s of [-1,1]){
      B(x+s*.675,y+.035,z,.046,.07,1.4,edge);
      B(x,y+.035,z+s*.665,1.4,.07,.046,edge);
    }
    if(mini)modelTree(k,x+AXIS,z,sc,y);
    else k.tree(x+AXIS,z,sc,y);
  }
  k.near(75,()=>{
    for(const x of [2.65,10.38]){
      const z=-29.58;
      k.cyl(x+AXIS,deck+.673,z,.58,.58,.074,steel,.007,14);
      k.cyl(x+AXIS,deck+.32,z,.061,.071,.64,dark,0,7);
      for(const a of [0,NORTH,NORTH/2]){
        const u=x+.915*Math.cos(a), v=z+.915*Math.sin(a);
        B(u,deck+.335,v,.44,.058,.435,steel,.005,.023,a);
        for(const dx of [-1,1])for(const dz of [-1,1]){
          const outer=dx===1,h=outer?.678:.32;
          B(u+.182*(dx*Math.cos(a)-dz*Math.sin(a)),deck+h/2,v+.182*(dx*Math.sin(a)+dz*Math.cos(a)),.031,h,.031,dark);
        }
        for(let i=0;i<3;i++)B(u+.182*Math.cos(a),deck+.509+.082*i,v+.182*Math.sin(a),.04,.055,.413,steel,0,0,-a);
        C(u,v,.38,.38);
      }
      C(x,z,1.04,1.04);
    }
  });
}


export function front(k,p){
 const B=(x,y,z,...a)=>k.box(x+AXIS,y,z,...a);
 const C=(x,z,w,d)=>k.wall(x+AXIS,z,w,d);
 k.floor(adminFloor);court(k,B,C,p)
}
// 兩棵老樹的樹根與舊版一致，枝幹向兩側展開，樹冠用大小不同的球塊交疊。
function modelTree(k,x,z,s,y){
 const lean=s<1?-.22:.16;
 k.wall(x,z,.58*s,.53*s);
 function branch(x1,y1,x2,y2,r1,r2){
  const h=Math.hypot(x2-x1,y2-y1);
  const m=k.cyl(x+s*(x1+x2)/2,y+s*(y1+y2)/2,z,r2*s,r1*s,h*s,'#966038',.021,9);
  m.rotation.z=-Math.atan2(x2-x1,y2-y1);
 }
 branch(0,-.04,lean,2.05,.35,.21);branch(lean,1.96,lean*2,4.18,.227,.145);
 for(const dir of [-1,1])branch(lean,1.74,lean*2+dir*1.51,3.84,.17,.09);
 for(const [a,b,c,r,color] of [
   [0,3.88,.1,2.01,'#42964f'],[1.52,3.84,.09,1.38,'#72ae46'],[-1.48,3.96,.14,1.46,'#64af52'],
   [.44,5.08,.07,1.98,'#83be45'],[-.83,4.67,-.77,1.53,'#78ba42'],[.38,3.91,-1.24,1.18,'#59ac49'],
   [1.35,4.64,-.75,.94,'#a1ca46'],[-.43,5.84,-.15,1.24,'#9dce48']
 ]){
  k.ball(x+(a+lean*3)*s,y+b*s,z+c*s,r*s,r*s*.89,r*s,color);
 }
}
