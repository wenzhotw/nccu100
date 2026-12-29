import * as T from 'three';
import {WalkBatch} from './navigation.js';
import {assignSeats} from './occupancy.js';
import {H,Surfaces,carpet,ceiling,windowView,books,ink,uv,labelUV} from './textures.js';

export const dark='#354052',oak='#c28e59',walnut='#916140',cream='#e0dbce',steel='#889aa4',jade='#337568';
export const pi=Math.PI;
export const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
export const along=(x,z,a)=> (u,v)=>[x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v];
const edge=(a,b)=>Math.atan2(a[1]-b[1],b[0]-a[0]);
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const seatHeight=k=>k==='window'?1.19:1.11;
const dir=a=>[Math.cos(a),-Math.sin(a)];
const each=(poly,f)=>poly.forEach((p,i)=>f(p,poly[(i+1)%poly.length],i));
export function group(parent,name,y=0){
  const o=new T.Group();o.name=name;o.position.set(0,y,0);parent.add(o);return o
}
export function box(b,x,y,z,w,h,d,c,out=.012,a=0){
  b.box([x,y,z],dir(a),w,h,d,c,Math.min(w*.09,h*.09,d*.09,out))
}
export function local(b,x,z,a=0){
  const loc=along(x,z,a);
  return (u,y,v,w,h,d,c,t=.012)=>{
    const [px,pz]=loc(u,v);box(b,px,y,pz,w,h,d,c,t,a);
  }
}

function sheet(s,material,outer,holes,y,up){
  const outerPts=outer.map(p=>new T.Vector2(...p));
  const voids=holes.map(poly=>poly.map(p=>new T.Vector2(...p)));
  const ids=T.ShapeUtils.triangulateShape(outerPts,voids);
  let all=[outer,...holes].flat();
  for(const face of ids){
    const [a,b,c]=face.map(i=>all[i]);
    if(((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0)!==up)face.reverse();
    const pts=face.map(i=>all[i]);
    s.tri(material,pts.map(([x,z])=>[x,y,z]),pts.map(([x,z])=>up?[x/2.4,-z/2.4]:[x/4.8,z/2.4]));
  }
}
export function chair(b,x,z,a=0,color=oak,kind='desk'){
  const p=local(b,x,z,a);
  p(0,.348,-.044,.455,.069,.374,color,.008);
  // 椅背在局部負Ｚ，坐下時望向正Ｚ。高度取坐墊和桌面的上緣。
  const depth=kind==='round'?.49:kind==='pc'?.41:.44;
  b.seats.push({x,z,a,seatY:.3825,deskY:kind==='round'?.689:.6795,depth,kind});
  p(0,.666,-.194,.475,.158,.075,color,.008);
  for(let i of [-1,1]){
    p(.177*i,.35,-.188,.048,.7,.055,walnut,0);
    p(.177*i,.16,.115,.048,.32,.048,walnut,0);
  }
}
export function monitor(r,x,z,a,height=.8){
  const p=local(r.b,x,z,a), [u,v]=along(x,z,a)(0,.043);
  p(0,height+.02,0,.32,.038,.18,dark,0);p(0,height+.15,0,.06,.27,.058,dark);
  p(0,height+.35,0,.54,.337,.068,dark);
  r.s.panel(ink,u,height+.351,v,a,.491,.297,uv(460,364,228,144));
  p(0,height+.018,.253,.42,.026,.145,'#475362',0)
}
export class Room{
  b=new WalkBatch();s=new Surfaces();panels=new Surfaces();
  constructor(root,name,y=0){
    this.b.seats=[];
    this.group=group(root,name,y);this.top=group(this.group,'照明天花');this.deco=group(this.group,'節慶陳設');
    this.name=name;this.ceilHeight=3.22;
  }
  floor(outer,holes=[]){
    this.b.setFloor(outer,holes);
    sheet(this.s,carpet,outer,holes,0,true);
    for(const poly of [outer,...holes])each(poly,(a,b)=>{
      let bottom=holes.includes(poly)&&this.name==='2F'?-.78:-.23;
      this.b.beam([a[0],bottom/2,a[1]],[b[0],bottom/2,b[1]],.1,-bottom,'#e1ded5',.008);
      this.b.beam([a[0],bottom+.03,a[1]],[b[0],bottom+.03,b[1]],.12,.065,walnut,.005);
    })
  }
  ceiling(outer,holes=[]){sheet(this.panels,ceiling,outer,holes,this.ceilHeight,false)}
  wall(a,b,glass=false){
    const p=local(this.b,(a[0]+b[0])/2,(a[1]+b[1])/2,edge(a,b)),w=len(a,b);
    if(glass){
      p(0,.435,0,w,.87,.14,'#e1dfd1');
      p(0,2.95,0,w,.55,.14,cream);
      const n=Math.ceil(w/1.65);for(let i=0;i<=n;i++)p(-w/2+i*w/n,1.76,0,.063,1.85,.12,'#edebe3',.005);
      for(let h of [.89,2.47,2.655])p(0,h,0,w,.063,.16,'#fff2db',.004);
    }else p(0,1.61,0,w,3.22,.19,cream,.018);
    p(0,.06,0,w,.12,.22,'#736254',0);
    p(0,3.09,0,w,.185,.23,glass?walnut:'#e2dbcd',0)
  }
  shell(outer,windows=[]){
    each(outer,(a,b,i)=>{
      let w=len(a,b);if(!windows.includes(i)){this.wall(a,b);return}
      const yaw=edge(a,b),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
      const p=local(this.b,x,z,yaw),at=along(x,z,yaw);
      p(0,.3,0,w,.6,.23,'#e3ddcd',.018);p(0,.63,.035,w,.06,.33,oak,.004);
      p(0,3,0,w,.44,.27,walnut,.018);
      let n=Math.ceil(w/2.1);
      for(let j=0;j<=n;j++)p(-w/2+w*j/n,1.7,.02,.08,2.25,.19,'#655748',.007);
      p(0,1.43,.05,w,.065,.13,'#635645',.004);
      const [xx,zz]=at(0,-.023);
      this.b.solid(x,z,Math.cos(yaw),-Math.sin(yaw),w,.15,0,3.2);
      this.s.panel(windowView,xx,1.68,zz,yaw,w,2.27,[0,0,w/6,1]);
      for(let j=0;j<n;j++){
        const h=[.53,.53,.98,.67,.35][j%5];
        p((j+.5)*w/n-w/2,2.84-h/2,.152,w/n-.055,h,.044,'#fcf5dc',0);
        p((j+.5)*w/n-w/2,2.84-h,.158,w/n-.045,.036,.054,'#bfb59f',0);
      }
    });
  }
  column(x,z){this.b.cyl(x,z,0,3.22,.39,.39,'#e8e8e4',16,.018);this.b.cyl(x,z,0,.12,.407,.407,steel,16,0)}
  label(l,x,y,z,a,w,h){this.s.panel(ink,x,y,z,a,w,h,labelUV(l))}
  sign(l,x,y,z,a=0,w=2,reverse=l){
    let p=local(this.b,x,z,a),at=along(x,z,a);
    p(0,y,0,w,.406,.086,'#214641',.008);
    for(let s of [-1,1]){
      let [xx,zz]=at(0,s*.05);this.label(s<0?reverse:l,xx,y,zz,a+(s<0?pi:0),w-.034,.377);
      if(y<2.99)p(s*w*.365,(3.22+y+.203)/2,0,.02,3.22-y-.203,.02,steel,0);
    }
  }
  shelf(x,z,L,a=0,kind='books',h=2.05){
    const p=local(this.b,x,z,a),at=along(x,z,a);
    const archive=kind==='archive',display=kind==='mag',d=archive?.48:.68;
    p(0,h/2,0,L,h,d,archive?'#e4e6dc':oak,.018);
    p(0,.067,0,L+.008,.128,d+.01,dark,0);
    p(0,h-.04,0,L+.022,.09,d+.026,archive?steel:walnut,.006);
    if(archive)return;
    for(let side of [1,-1]){
      const [xx,zz]=at(0,side*(d/2+.004));
      const n=Math.max(3,Math.round((h-.2)/(display?.36:.303)));
      const k=Math.abs(Math.floor(x*11+z*3+L))%4;
      for(let j=0;j<n;j++){
        const row=display?3:kind==='journals'?2:(j+k+side+3)%2;
        let v=1-(row+1)/4,u=((j+k)*.37)%1;
        if(display)u=0;
        const ht=(h-.22)/n;
        this.s.panel(books,xx,.13+(j+.5)*ht,zz,a+(side<0?pi:0),L-.117,ht,[u,v+.001,u+(L-.117)/3.15,v+.249]);
      }
      const [tx,tz]=at(side*(L/2+.01),0);
      this.s.panel(ink,tx,h-.4,tz,a+side*H,.27,.395,uv(694+k*82,363,78,146));
    }
  }
  table(x,z,a=0,computers=false){
    let p=local(this.b,x,z,a),at=along(x,z,a);
    p(0,.63,0,2.09,.068,1.154,walnut,.008);
    p(0,.671,0,2.045,.017,1.126,jade,0);
    p(0,.94,0,2.05,.531,.048,'#a9c8ca',.004);
    p(0,1.223,0,2.09,.047,.056,dark,0);
    for(let i of [-1,1]){
      p(i*1.014,.94,0,.055,.54,.065,dark,0);
      for(let j of [-1,1]){
        p(i*.92,.3,j*.467,.081,.6,.08,walnut,.004);
        const [cx,cz]=at(i*.52,j*.862);
        chair(this.b,cx,cz,a+(j>0?pi:0),oak,computers?'pc':'desk');
        if(computers){const [mx,mz]=at(i*.52,j*.2);monitor(this,mx,mz,a+(j<0?pi:0),.68);continue}
        p(i*.83,.697,j*.182,.166,.034,.11,'#48515b',0);
        p(i*.83,.853,j*.182,.027,.302,.027,'#b59454',0);
        p(i*.83,1.016,j*.182,.24,.09,.115,'#286b49',.009);
        p(i*.83,.968,j*.182,.217,.014,.09,'#fff1c4',0)
      }
    }
  }
  finish(){
    assignSeats(this.name,this.b.seats);
    for(const {x,z,a,kind,occupied} of this.b.seats){
      if(!occupied)continue;
      const [hx,hz]=along(x,z,a)(0,kind==='sofa'?.163:.127),r=.329;
      this.b.solid(hx,hz,1,0,.6,.6,seatHeight(kind)-.3,seatHeight(kind)+.36);
      this.b.index({x:hx,z:hz,radius:r},hx-r,hz-r,hx+r,hz+r);
      if(kind==='sofa'){
        const [u,v]=along(x,z,a)(0,.456);
        this.b.addObstacle(u,v,.36,.326,Math.cos(a),-Math.sin(a))
      }
    }
    this.b.build(this.name,{shadow:false,parent:this.group});this.s.finish(this.group);this.panels.finish(this.top);
    return this
  }
}
