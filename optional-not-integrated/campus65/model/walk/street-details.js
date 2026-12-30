// 只在白模有門牌定位線的面上畫臨街開口。窗扇、格柵與遮簷以小圖塊共用，樓梯側留白。
export function streetDetails(k,rear,faces){
 const {box,plane,flat,tree,cyl}=k;
 const heights=new Map(rear.map(([id,h])=>[id,h]));
 const tile=['#647e85','#55717e','#476275','#789491'].map((tone,i)=>k.paint(128,96,g=>{
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  fill(0,0,128,96,'#e2dbca');fill(4,4,120,88,tone);
  for(let j=1;j<=3;j++)fill(3+j*30,4,2,88,'#c2c9be');
  fill(2,26,124,3,'#d0d0c3');
  if(i===2)for(let j=5;j<120;j+=9)fill(j,0,2,94,'#a0a49d');
  if(i===1)fill(0,63,128,33,'#bba48b')
 }));
 for(const [i,[code,[a,b],[u,v]]] of faces.entries()){
  const x=(a+u)/2,z=(b+v)/2,h=heights.get(code),w=Math.hypot(u-a,v-b);
  const yaw=-Math.atan2(v-b,u-a),s=Math.sin(yaw),c=Math.cos(yaw);
  if(w<1.15||h<2.25)continue;
  box(x+s*.1,1.23,z+c*.1,w*.87,2.4,.22,'#596873',0,0,yaw);
  box(x+s*.31,2.52,z+c*.31,w-.04,.19,.74,['#a74a46','#eee5cd','#577673'][i%3],.016,0,yaw);
  const floors=Math.max(1,Math.round(h/2.82));
  for(let j=1;j<floors;j++){
   const y=(j+.5)*h/floors;
   plane(x+s*.115,y,z+c*.115,w*(i%2?.63:.78),1.38,tile[i%4],yaw);
   if(i%4===1)box(x+s*.2,y-.72,z+c*.2,w*.87,.14,.47,'#dbd6c8',0,0,yaw)
  }
 }
 // 三角地的歷史外舍已拆。依舊址範圍示意捷運工區，不重建舊校舍。
 // 政大第 233 次校務會議紀錄，https://financial.nccu.edu.tw/wordpress/wp-content/uploads/2025/10/REC233-3.pdf#page=6
 const fence=k.paint(192,96,g=>{
  g.fillStyle='#d1e1df';g.fillRect(0,0,192,96);
  g.fillStyle='#519896';g.fillRect(0,71,192,25);g.fillRect(0,14,192,4);
  for(let j=0;j<192;j+=32){g.fillStyle='#a8bdbc';g.fillRect(j,0,2,96)}
 });
 const p=[[100,-183],[174,-183],[150,-254],[99,-242]];
 k.poly(p,0,.024,'#b4a083');
 for(const [i,[x,z]] of p.entries()){
  const [a,b]=p[(i+1)%p.length],w=Math.hypot(a-x,b-z),n=Math.ceil(w/5.7),yaw=-Math.atan2(b-z,a-x);
  box((a+x)/2,1.19,(b+z)/2,w,2.37,.18,'#c3d6d2',.016,0,yaw);
  for(let j=0;j<n;j++)plane(x+(j+.5)*(a-x)/n+Math.sin(yaw)*.11,1.18,
   z+(j+.5)*(b-z)/n+Math.cos(yaw)*.11,w/n,2.32,fence,yaw)
 }
 for(const [x,z,w,d] of [[117,-212,20,43],[137,-213,14,48]]){
  flat(x,.046,z,w,d,'#71685e');
  for(const s of [-1,1])box(x+s*w/2,.45,z,.4,.95,d,'#b3b4ad');
  for(let i=-3;i<=3;i++)box(x,1.01,z+i*5.8,w+.4,.37,.49,'#996456')
 }
 for(let j=0;j<3;j++)box(150,1.28,-191-4.28*j,7.18,2.56,3.93,j%2?'#7f9ba5':'#d4cdc3',.036);
 for(const [x,z] of [[96,-185],[97,-218],[111,-180],[130,-181],[159,-180],[186,-182],[203,-172],[218,-161],[229,-155],[238,-173],[237,-182],[80,-201],[55,-173],[54,-182],[14,-173],[-39,-183]])tree(x,z,1.21);
 // 147 巷的綠棚靠超商側，攤面轉向巷道。
 box(146.58,2.47,-156.12,1.95,.12,4.99,'#469552',.016).rotation.z=.26;
 box(145.65,2.13,-156.12,.1,.32,4.98,'#408552');
 for(const s of [-1,1])box(145.74,1.1,-156.12+2.34*s,.078,2.2,.078,'#788587');
 box(146.6,.5,-156.22,.81,1,4.32,'#bcc4c2',.022);
 box(146.6,1.3,-154.93,.8,.6,1.47,'#86a7b0');
 for(const z of [-156.47,-157.33])cyl(146.58,1.19,z,.34,.32,.38,'#899da2',.017);
 // 路口橫桿和訊號箱朝向過街的人，不延伸進校內。
 k.near(92,()=>{
  for(const [x,dir] of [[-55,1],[-43,-1],[16,-1],[44,1],[59.14,-1],[137.35,1],[151.12,-1]]){
   const z=-151.28;
   cyl(x,2.52,z,.077,.115,5.04,'#667681',.01,8);
   box(x+dir*1.81,4.87,z,3.73,.093,.13,'#667681');
   box(x+dir*3,4.62,z,1.22,.5,.37,'#39474d',.024,.05);
   for(let i=-1;i<=1;i++){
    const light=cyl(x+dir*3+i*.365,4.61,z+.201,.136,.136,.075,i===-1?'#ed6258':'#586164',0,10);
    light.rotation.x=Math.PI/2
   }
  }
 })
}
