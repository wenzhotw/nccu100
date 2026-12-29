import {H,ink,uv} from './textures.js';
import {box,along,local,pi,oak,walnut,jade,dark,steel,chair} from './room.js';

export function sofa(b,x,z,a){
  const p=local(b,x,z,a),at=along(x,z,a);
  function cushion(u,v,w,d,lo,hi,c,top=c){
    let l=u-w/2,r=u+w/2,f=v+d/2,k=v-d/2,s=Math.min(.054,d/4,w/4);
    b.prism([[l+s,k],[r-s,k],[r,k+s],[r,f-s],[r-s,f],[l+s,f],[l,f-s],[l,k+s]].map(q=>at(...q)),lo,hi,c,{out:.009,top})
  }
  // 減少座深和扶手厚度，中央保留公仔雙肩與手肘的寬度。
  for(let i of [-1,1])for(let j of [-1,1])p(.296*i,.057,.248*j,.067,.098,.061,steel,.006);
  cushion(0,-.011,.782,.672,.092,.296,'#77734b');
  cushion(0,.047,.582,.55,.29,.383,'#8c8a5f','#98936a');
  const [sx,sz]=at(0,.059);
  b.seats.push({x:sx,z:sz,a,seatY:.383,deskY:.633,depth:.433,kind:'sofa'});
  cushion(0,-.28,.789,.175,.235,.816,'#7c7a4e','#969060');
  cushion(0,-.18,.577,.093,.381,.756,'#969165');
  for(let s of [-1,1])cushion(s*.338,.04,.117,.614,.23,.55,'#76764a','#948d60');
  const [tx,tz]=at(-.363,.236);
  p(-.363,.573,.236,.043,.08,.043,dark,0);
  b.cyl(tx,tz,.6,.63,.154,.154,'#edd196',14,.003);
}
export function plant(b,x,y,z,s=1){
  b.cyl(x,z,y,y+.31*s,.144*s,.204*s,'#a2583b',9,.009);
  b.cyl(x,z,y+.28*s,y+.336*s,.227*s,.225*s,'#d18354',9,0);
  for(let i=0;i<8;i++){
    const a=2*pi*i/8,dx=Math.sin(a)*s,dz=Math.cos(a)*s,t=.37*(i%2===0?.77:1);
    const l=[x+dx*.15+dz*.11,y+s*.526,z+dz*.15-dx*.11],r=[x+dx*.15-dz*.11,y+s*.526,z+dz*.15+dx*.11],mid=[x,y+s*.32,z];
    const tip=[x+dx*t,y+s*(i%2?.451:.751),z+dz*t];
    b.quad(mid,l,tip,r,'#7fb64d');b.quad(mid,r,tip,l,'#488451');
  }
}
export function roundDesk(b,x,z){
  b.cyl(x,z,0,.06,.338,.28,dark,10,.006);
  b.cyl(x,z,.05,.628,.088,.089,dark,8,.007);
  b.cyl(x,z,.598,.674,.769,.769,walnut,16,.007);
  b.cyl(x,z,.673,.689,.738,.738,jade,16,0);
  b.cyl(x,z,.68,1.11,.041,.04,oak,8,0);
  b.cyl(x,z,1.029,1.057,.223,.223,walnut,12,.002);
  b.cyl(x,z,1.05,1.18,.219,.17,'#f4dfb7',12,.012);
  b.cyl(x,z,1.18,1.24,.17,.068,'#f4dfb7',12,0);
  // 椅墊前緣與圓桌邊緣保留空隙，四席都面向桌心。
  for(let a of [0,H,-H,pi])chair(b,x+Math.sin(a)*1.065,z+Math.cos(a)*1.065,a+pi,oak,'round')
}
export function rail(b,p,q,base=0,rise=0){
  let L=Math.hypot(p[0]-q[0],p[1]-q[1]),n=Math.ceil(L/1.52);
  const at=(f,h)=>[p[0]+(q[0]-p[0])*f,base+rise*f+h,p[1]+(q[1]-p[1])*f];
  for(let i=0;i<=n;i++)box(b,...at(i/n,.532),.059,1.076,.059,steel,.004);
  for(let j=1;j<=4;j++){
    const w=j===4?.078:.036;
    b.beam(at(0,.272*j),at(1,.272*j),w,w,j===4?'#bbcbcf':'#81949d',j===4?.007:.003)
  }
}
export function stairs(r){
  const b=r.b;
  // 從中庭面向兩個梯口，左邊通往北棟地下一樓，右邊上二樓。
  for(const [x,z0,z1,y1,count] of [[9.02,-.95,-6.35,4,20],[6.83,-1.21,-5.55,-3.6,18]]){
    const rise=y1/count,run=(z0-z1)/count;
    for(let i=0;i<count;i++){
      const z=z0-(i+.5)*run,y=rise*(i+(rise>0?1:0));
      box(b,x,y-.151,z,1.746,.302,run+.004,'#b6afa0',.006);
      box(b,x,y-.016,z+Math.sign(rise)*(run/2-.026),1.753,.039,.054,(i===0||i===count-1)?'#edbf61':'#f7f0db',0);
    }
    for(const s of [-1,1]){
      rail(b,[x+s*.85,z0],[x+s*.85,z1],0,y1);
      b.beam([x+s*.85,1.126,z0],[x+s*.85,y1+1.126,z1],.094,.065,walnut,.006)
    }
  }
  // 樓梯井靠地下一樓的三面牆，平臺留口。
  for(const x of [5.918,7.742]){
    box(b,x,-1.8,-3.38,.1,3.6,4.34,'#ebe6db',.006);
    rail(b,[x,-1.21],[x,-5.55]);
  }
  box(b,6.83,-1.8,-1.158,1.92,3.6,.105,'#dedccb',.006);
  rail(b,[5.918,-5.55],[7.742,-5.55]);
  // 梯口的座位撤下，改用燈箱指示兩側樓層。
  r.sign('上二樓',9.02,2.68,-.29,0,1.58,'回一樓');
  r.sign('往地下一樓',6.83,2.68,-.29,0,1.7,'回一樓')
}
export function benches(b,x,z,width){
  box(b,x,.74,z,width,.08,.535,oak,.007);
  const n=Math.floor(width/1.24);
  for(let i=0;i<=n;i++){
    const xx=x-width/2+i*width/n;
    box(b,xx,.35,z,.074,.706,.49,walnut,.004);if(i===n)break;
    const sx=xx+width/n/2,sz=z+.561;
    const p=local(b,sx,sz);
    b.seats.push({x:sx,z:sz,a:pi,seatY:.4525,deskY:.78,depth:.44,kind:'window'});
    p(0,.414,.013,.456,.077,.348,dark,.007);p(0,.622,.176,.44,.356,.069,dark,.006);
    for(let u of [-.18,.18])for(let v of [-.127,.153])p(u,.193,v,.034,.386,.034,steel,0);
    p(0,.158,-.128,.387,.034,.038,steel,0);p(0,.799,-.696,.169,.035,.069,creamColor,0)
  }
}
const creamColor='#fff6e3';
export function floorMark(r,x,z){
  // 把樓層貓咪畫在圓柱朝入口的一面。
  for(let i=0;i<8;i++){
    const angle=H+(i/8-.5)*1.48, angle2=angle+1.48/8;
    const c=(a,h)=>[x+.399*Math.sin(a),h,z+.399*Math.cos(a)];
    r.s.face(ink,[c(angle,.456),c(angle2,.456),c(angle2,2.21),c(angle,2.21)],uv(332+14*i,360,16,152))
  }
}
