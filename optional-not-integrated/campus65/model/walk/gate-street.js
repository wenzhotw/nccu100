// 由指南路朝四維堂看，校門右側黑瓦屋旁是窄面寬的低街屋。
// 依正門空拍估算分戶和棚頂，保留靠校舍的後巷及黑瓦屋旁通道。
export function gateStreet(k,hit){
 const {box,flat,plane,tree,near,wall}=k;
 const ivory='#ede6d4',tin='#b3bfbd',brick='#ae5651',rust='#8f5047',slate='#536377';
 const lots=[
  // 兩端、屋簷高、前後棚頂、遮簷色
  [10,16.5,4.2,ivory,brick,'#487e79'],
  [4.8,10,4,rust,tin,'#ad5546'],
  [1.1,4.8,3.7,ivory,ivory,'#d19958'],
  [-4,1.1,4.35,brick,rust,'#497582'],
  [-10.4,-4,4,tin,ivory,'#477a68'],
  [-15,-10.4,3.85,ivory,brick,'#a34743'],
  [-19.1,-15,4.3,rust,tin,'#d3924f'],
  [-25,-19.1,4.1,'#90a7ae',ivory,'#46758b'],
  [-28.6,-25,3.6,brick,rust,'#537562'],
  [-33,-28.6,4,tin,ivory,'#bf664d']
 ];
 for(const [i,[a,b,h,roof,rear,accent]] of lots.entries()){
  const x=(a+b)/2,w=b-a;
  box(x,h/2,-127,w,h,12,i%2?'#c4b4a0':'#d9d0bc');
  wall(x,-127,w,12);
  // 棚脊偏後，雨水由長坡往街面排。
  box(x,h+.072,-129.3,w-.02,.576,8.04,roof,.02).rotation.x=-.052;
  box(x,h+.112,-123.12,w-.02,.576,4.48,rear,.02).rotation.x=.076;
  box(x,h+.5,-125.31,w,.16,.2,'#948f88');
  plane(x,1.44,-133.02,w-.33,2.84,'#365462',Math.PI);
  box(x,3.02,-133.12,w-.15,.46,.34,accent,.014);
  box(x,2.78,-133.46,w-.08,.123,1.06,ivory,.014).rotation.x=-.1;
  near(75,()=>{
   for(const f of [-.23,0,.23])box(x+f*w,1.29,-133.05,.08,2.56,.07,'#b0bdba');
   for(const y of [.32,2.23])box(x,y,-133.057,w-.32,.1,.083,'#a4aaa2');
   for(let j=1;j<7;j++)box(a+w*j/7,h+.361,-129.3,.038,.039,7.82,roof).rotation.x=-.052;
   box(x,2.68,-133.97,w-.05,.16,.096,accent)
  })
 }
 for(const [x,w,h] of [[11,6.4,6.6],[-.5,9,6.15],[-14.2,6.8,5.8],[-28.2,7.5,6.4]]){
  box(x,h-1.4,-123.2,w,2.8,4.16,'#b9b3a6');
  box(x,h,-123.2,w+.19,.2,4.47,tin,.018);
  plane(x,h-.8,-125.31,w*.72,.78,slate,Math.PI)
 }
 // 研究大樓前補齊行道樹，在原有兩株樹之間留出支路。
 for(const [x,z,s] of [[71.8,-130,1.32],[76.5,-131.4,1.15],[85.6,-131,1.38],[89.8,-129.7,1.16],[93.6,-131.4,1.27],[101.8,-130.6,1.21]]){
  if(!hit(x,z,1.1))tree(x,z,s)
 }
 // 遊戲邊界外只留街廓剪影，讓出正門和兩側門的路口。
 for(const [start,end] of [[-161,-58],[-41,35],[62,136],[154,211]]){
  flat((start+end)/2,.01,-160.81,end-start,20.38,'#c9bcae');
  for(let i=0,a=start;a<end;i++){
   const w=Math.min(end-a,[10,8,11,9,12,8,10,8][i%8]);
   const h=[7.7,10.2,6.7,8.4,5.4,7.9,10.6,6.3][(i+(start>0?3:0))%8];
   const x=a+w/2,z=-153.2-(i%3)*.54,d=16-i%3;
   box(x,h/2,z-d/2,w,h,d,i%2?'#d4c6b1':'#e4dbc7');
   box(x,h,z-d/2,w,.25,d+.38,[ivory,tin,brick,tin][i%4]);
   if(i%3!==1)box(x-.7,h+.79,z-10,w*.56,1.58,4.5,'#b6b4ac');
   for(let y=1.65;y<h-.5;y+=3.36)plane(x,y,z+.038,w*.84,1.38,slate);
   a+=w
  }
 }
}
