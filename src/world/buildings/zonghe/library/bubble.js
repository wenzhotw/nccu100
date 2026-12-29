import {nearestThought} from './thoughts.js';
import {state} from '../../../../core/state.js';

// 各類心聲用小圖記區分。氣泡只在換人或調整視窗大小時繪製。
const symbols={
  law:['#97432c','#ffdecc','M12 3v17M8 21h8M3 7l9-2 9 2M5 7l-3 7h6L5 7M19 7l-3 7h6l-3-7M2 14q3 5 6 0M16 14q3 5 6 0'],
  public:['#306359','#cde8d8','M8 5H5v16h14V5h-3M9 3h6v4H9zM8 13l3 3 5-6'],
  film:['#964462','#ffdae1','M3 5h18v14H3zM10 9l5 3-5 3z'],
  diplomacy:['#375d92','#d4e8fc','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18'],
  abroad:['#725326','#ffe5a8','M2 10l20-7-6 18-5-7-5 3 1-5zM7 12 22 3 11 14']
};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

export function createBubble(rooms){
  const byName=Object.fromEntries(Object.values(rooms).map(r=>[r.name,r]));
  const image=document.createElement('canvas'),g=image.getContext('2d');
  image.style.cssText='position:fixed;top:0;left:0;pointer-events:none';
  image.setAttribute('role','status');
  image.hidden=true;
  const icons={};
  let seat=null,w=0,h=0,left=0,top=0,key='',width=0,height=0;
  function circle(x,y,r,color,border=null){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);
    g.fillStyle=color;g.fill();
    if(border){g.strokeStyle=border;g.stroke()}
  }
  function render(x,y){
    const compact=innerWidth<680||innerHeight<490;
    const font=compact?14:16,dot=compact?20:24,margin=6;
    const pad=compact?12:16,icon=compact?30:36;
    const {kind,lines}=seat.thought,[fg,tint,symbol]=symbols[kind];
    const face='600 '+font+'px "PingFang TC","Noto Sans TC",sans-serif';
    g.font=face;
    const textWidth=Math.ceil(Math.max(...lines.map(s=>g.measureText(s).width)));
    const bodyW=Math.min(innerWidth-22,2*pad+icon+10+textWidth);
    const bodyH=2*pad+font*2.75;
    w=bodyW+2*margin;h=bodyH+2*margin+dot;
    const px=innerWidth*x,py=innerHeight*y;
    const side=x>.5?-1:1;
    const minY=Math.max(compact?72:85,Math.min(innerHeight*.35,(state.hudBottom||0)-34));
    let target=clamp(px+side*bodyW*.18-w*.5,3,innerWidth-w-3);
    top=Math.max(minY,py-h);
    if(top<199&&innerWidth>550)target=clamp(target,127,innerWidth-w-131);
    if(innerWidth<=550&&top<155)target=clamp(target,Math.min(90,innerWidth-w-3),innerWidth-w-3);
    const goal=state.goalRect;
    if(goal&&target+w>goal.left&&target<goal.right)
      top=Math.max(top,Math.min(goal.bottom+2,innerHeight-h));
    left=target;
    const dotX=clamp(px-target,margin+4,w-margin-4);
    const pin=clamp(dotX+side*16,margin+26,w-margin-26);
    const tail=Math.round(dotX/2)*2;
    const stamp=[w,h,tail,side,kind].join('/');
    if(stamp!==key){
      key=stamp;
      const density=Math.min(3,Math.max(2,devicePixelRatio));
      image.width=Math.ceil(w*density);image.height=Math.ceil(h*density);
      image.style.width=w+'px';image.style.height=h+'px';
      g.setTransform(density,0,0,density,0,0);
      g.lineJoin='round';g.lineCap='round';
      g.lineWidth=1.7;
      const border='#334644',paper='#fffdf5';
      g.shadowColor='#14261f40';g.shadowBlur=3*density;g.shadowOffsetY=2*density;
      g.beginPath();g.roundRect(margin,margin,bodyW,bodyH,bodyH*.43);
      g.fillStyle=paper;g.fill();g.shadowColor='transparent';
      g.strokeStyle=border;g.stroke();
      circle(pin,bodyH+margin+dot*.29,compact?5.1:6.1,paper,border);
      circle(tail,bodyH+margin+dot*.91,compact?3.1:3.8,paper,border);
      const cx=margin+pad+icon/2,cy=margin+bodyH*.5;
      circle(cx,cy,icon/2,tint);
      g.save();g.translate(cx,cy);g.scale(icon/38,icon/38);g.translate(-12,-12);
      g.lineWidth=1.85;g.strokeStyle=fg;g.stroke(icons[kind]??=new Path2D(symbol));g.restore();
      g.font=face;g.fillStyle='#213b37';g.textBaseline='middle';
      const start=margin+pad+icon+10;
      lines.forEach((line,i)=>g.fillText(line,start,cy+(i===0?-.704:.745)*font,bodyW-pad*2-icon-10));
    }
    image.style.transform='translate3d('+Math.round(left)+'px,'+Math.round(top)+'px,0)';
  }

  function update(walker,camera,plane,decorated){
    const found=walker&&nearestThought(byName[walker.floor],walker,camera,seat,plane,decorated);
    if(!found){
      if(seat){image.hidden=true;image.textContent='';seat=null}
      return;
    }
    const changed=seat!==found.seat;
    if(changed||width!==innerWidth||height!==innerHeight){
      seat=found.seat;key='';width=innerWidth;height=innerHeight;
      image.textContent=seat.thought.lines.join('');
    }
    render(found.x,found.y);
    image.hidden=false;
    if(changed&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
      image.animate?.([{opacity:0,scale:'.91'},{opacity:1,scale:'1'}],{duration:160,easing:'ease-out'});
  }

  return {
    update,
    mount(){ document.getElementById('hud').before(image); },
    unmount(){ update(null);image.remove(); }
  };
}
