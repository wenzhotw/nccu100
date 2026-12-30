// 招牌共用橫、直兩張圖集。每格四周留底色，縮小時避免取到隔壁的字。
export function shopSigns(k,units){
 function sheet(items,vertical){
  const cols=vertical?16:4,rows=Math.ceil(items.length/cols);
  const w=vertical?60:240,h=vertical?240:60;
  const mat=k.paint(w*cols,h*rows,g=>{
   items.forEach(({bg,fg,t,top,bottom,side,side2,spokes},i)=>{
    const x=i%cols*w,y=Math.floor(i/cols)*h;
    const fill=(a,b,c,d,color)=>{g.fillStyle=color;g.fillRect(x+a,y+b,c,d)};
    fill(0,0,w,h,bg);
    if(top)fill(0,0,w,10,top);
    if(bottom)fill(0,h-10,w,10,bottom);
    if(side)fill(0,0,13,h,side);
    if(side2)fill(w-13,0,13,h,side2);
    if(t==='7-ELEVEN')fill(0,h-15,w,5,'#309262');
    g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
    if(spokes){
     g.save();g.translate(x+w/2,y+h/2);
     for(let j=0;j<4;j++){g.fillRect(-3,-22,6,44);g.rotate(Math.PI/4)}
     g.restore()
    }else if(vertical && !/[A-Z]/.test(t)){
     const size=Math.min(43,198/t.length);
     g.font='bold '+size+'px sans-serif';
     [...t].forEach((c,j)=>g.fillText(c,x+w/2,y+h/2+(j-(t.length-1)/2)*size*1.05,49))
    }else{
     g.font='bold '+(top||bottom?31:39)+'px sans-serif';
     g.save();g.translate(x+w/2,y+h/2);
     if(vertical)g.rotate(Math.PI/2);
     g.fillText(t,0,2,side?203:220);g.restore()
    }
   })
  },false);
  const panel=sheetPanel(k,mat,cols,rows,w,h);
  return (sign,...args)=>panel(items.indexOf(sign),...args)
 }
 const face=sheet(units.flatMap(u=>[u.sign,u.up]).filter(Boolean),false);
 const blade=sheet(units.map(u=>u.v).filter(Boolean),true);
 return (u,x,z,w,s,yaw)=>{
  const {sign,up,v}=u;
  if(sign){
   const h=sign.h||.94;
   k.box(x,2.83,z+s*.09,w-.09,h,.21,sign.bg,.018);
   face(sign,x,2.83,z+s*.207,w-.13,h-.036,yaw)
  }
  if(up)face(up,x,4.32,z+s*.12,w-.16,1.62,yaw);
  if(v){
   const a=x+s*(w*.5-.26),b=z+s*.98,h=Math.min(3.24,u.h-2.14);
   k.box(a,3.38+h/2,b,.17,h,.98,v.bg,.016);
   for(const side of [-1,1])blade(v,a+side*.092,3.38+h/2,b,.94,h-.04,side*Math.PI/2);
   for(const f of [.16,.84])k.box(a,3.38+h*f,z+s*.24,.09,.086,.53,'#596069')
  }
 }
}

// 招牌與店面共用同一種圖集取樣。先複製平面的幾何，避免污染共用的平面。
export function sheetPanel(k,mat,cols,rows,w,h){
 return (i,...args)=>{
  const [x,y,z,a,b,yaw]=args,m=k.plane(x,y,z,a,b,mat,yaw);
  m.geometry=m.geometry.clone();
  const uv=m.geometry.attributes.uv;
  for(let j=0;j<uv.count;j++){
   const s=(uv.getX(j)*(w-5)+2.5)/w,t=(uv.getY(j)*(h-5)+2.5)/h;
   uv.setXY(j,(i%cols+s)/cols,1-(Math.floor(i/cols)+1-t)/rows)
  }
  return m
 }
}
