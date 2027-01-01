/**
 * 同達賢導覽，在樓內按 M 或點小地圖下的按鈕。本棟以當層門牌為目的地，
 * 可把查到的路徑留在小地圖上。校園地圖按鈕和任務標記沿用原系統。
 */
import { state } from '../../../core/state.js';
import { late } from '../../../core/late.js';
import { pos,vel } from '../../../core/gameplay.js';
import { player } from '../../../actors/player.js';
import { drawMiniMap } from '../../../ui/map/mini.js';
import { ownSpot,questSpot } from '../../../systems/guide/index.js';
import { AU } from '../../../systems/audio.js';
import { ID,stairs,gardenSteps,lifts,uses } from './plan.js';
import { planRoute,destinations } from './routes.js';
import { floorMap,cycleFocus } from './guide.js';
import { add,button } from './games.js';

const teal='#1b695a',navy='#263657',gold='#f9bd32',blue='#1a519b';
function line(g,path,scale=1){
  if(!path.length)return;
  g.beginPath();g.lineCap='round';g.lineJoin='round';
  for(const [x,z] of path)g.lineTo(x,z);
  g.lineWidth=1.03*scale;g.strokeStyle='#fffcee';g.stroke();
  g.lineWidth=.62*scale;g.strokeStyle=blue;g.stroke();
  const [X,Z]=path.at(-1);
  g.beginPath();g.arc(X,Z,1.05*scale,0,Math.PI*2);
  g.fillStyle=gold;g.fill();g.strokeStyle=navy;g.lineWidth=.32*scale;g.stroke();
}
function print(g,n,map,path,position,yaw){
  // 正門在上方，與原遊戲小地圖相同。
  const front=n===2||n>=7?16:12,rear=n===8?-28.5:-23;
  const unit=Math.min(17.5,765/(front-rear+3));
  g.save();g.fillStyle='#eee4ca';g.fillRect(0,0,800,858);
  g.translate(400,430+unit*(front+rear)/2);g.scale(-unit,-unit);
  const rect=(x,z,w,h,c)=>{g.fillStyle=c;g.fillRect(x-w/2,z-h/2,w,h);};
  rect(0,(front+rear)/2,38,front-rear+1.5,'#b0bec4');
  if(n>1)rect(0,-9.72,14.6,19.24,'#82b899');
  if(n===2){
    rect(0,-9.72,9.6,19.24,'#59a681');
    g.beginPath();g.arc(-1.15,-3.65,1.45,0,7);g.fillStyle='#358db2';g.fill();
    rect(0,1.077,4.05,1.212,'#a8513d');
  }
  g.fillStyle='#fffcf2';map.draw(g);
  function stair(x,z,w,h){
    rect(x,z,w,h,'#c07a33');
    for(let k=-h*.5+.27;k<h*.5;k+=.67)rect(x,z+k,w-.2,.205,'#f5cf8a');
  }
  for(const s of stairs)if(n>=s.first&&n<=s.last)stair(s.x,s.z+s.dir*2.793,4.11,5.586);
  if(n===2||n===3)for(const s of gardenSteps)stair(s.x,s.z+s.dir*s.length/2,1.84,6.9);
  if(n===1)rect(-18.477,-4.24,.685,3.545,teal);
  if(n===2)rect(0,15.589,4.221,.734,teal);
  for(const {x,z,side} of lifts){
    g.save();g.translate(x,z-side*.72);
    rect(0,0,2.04,2.355,navy);
    g.lineWidth=.17;g.strokeStyle='white';
    for(const i of [1,-1]){
      g.rotate(Math.PI);g.beginPath();g.moveTo(.394,.691);g.lineTo(.394,-.706);
      g.moveTo(.1,-.35);g.lineTo(.394,-.706);g.lineTo(.724,-.35);g.stroke();
    }
    g.restore();
  }
  line(g,path);
  g.translate(position.x,position.z);g.rotate(-yaw);
  g.beginPath();g.moveTo(0,-1.51);g.lineTo(1.23,1.22);g.lineTo(0,.662);g.lineTo(-1.23,1.22);g.closePath();
  g.fillStyle='#e84933';g.fill();g.lineWidth=.26;g.strokeStyle='#fffdf2';g.stroke();
  g.restore();
  g.fillStyle=navy;g.font='900 29px "Noto Sans TC",sans-serif';g.textAlign='center';
  g.fillText('廣場側',400,35);g.fillText('後廊',400,838);
}

function distance(path){
  let length=0;
  for(let i=1;i<path.length;i++)length+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
  return length;
}
export function bearings(path,p,yaw,destination){
  if(!path.length)return '走到平臺後再查路線。';
  const length=distance(path);
  const leg=destination?'電梯':'目的地';
  const end=destination?'，搭到 '+destination+'F。':'。';
  if(length<1.32)return '你已在'+leg+'附近'+end;
  const [x,z]=path.find(([x,z])=>Math.hypot(x-p.x,z-p.z)>.68)??path.at(-1);
  const dir=Math.atan2(x-p.x,p.z-z)+yaw;
  const turn=['正前方','右前方','右邊','右後方','正後方','左後方','左邊','左前方'][(Math.round(dir*4/Math.PI)%8+8)%8];
  return '回到遊戲畫面，往'+turn+'走。到'+leg+'約 '+Math.round(length)+' 公尺'+end;
}

export function wayfinder(nav,read,trail,mini,allFloors){
  let trigger=null,close=null,marked=null,transfer=null;
  const id=s=>document.getElementById(s);
  // 原快取只辨識移動、朝向和圖釘。原地換層或釘路線也要立刻重畫。
  function refreshMini(){
    if(state.room!==ID)return;
    const g=id('minic')?.getContext('2d');
    if(g)drawMiniMap(g,{room:ID,x:pos.x,z:pos.z,yaw:state.yaw,face:player.rotation.y,
      quest:questSpot(),own:ownSpot(),area:mini,dirty:true});
  }
  function clear(){marked=null;transfer=null;floorMap(nav.floor,mini());}
  function remember(goal,path){
    clear();marked=goal;
    const {canvas,x1,z1,k}=mini(),g=canvas.getContext('2d');
    g.save();g.translate(x1*k,z1*k);g.scale(-k,-k);line(g,path,1.42);g.restore();refreshMini();
  }
  function blocked(){
    return state.room!==ID||!state.started||state.busy||state.recoveryOpen||state.bzBoothBrowsing||
      !id('mapw')?.hidden||!id('audioSettings')?.hidden||document.querySelector('dialog[open]')||
      document.body.classList.contains('selfie')||document.body.classList.contains('talk');
  }
  function open(destination=0,goalName){
    if(blocked())return;
    late.resetHeldInput?.();state.busy=true;vel.set(0,0,0);
    const n=nav.floor,prior=document.activeElement;
    const returnFocus=prior?.matches(':focus-visible');
    const host=add(document.body,'dialog');host.id='admin-route';
    host.setAttribute('aria-labelledby','ab-route-title');
    const head=add(host,'header');
    const title=add(head,'h2','',n+'F　'+uses[n]);title.id='ab-route-title';
    function done(leaving=false){
      if(!host.isConnected)return;
      host.close();host.remove();close=null;late.resetHeldInput?.();
      if(!leaving){
        state.busy=false;
        if(prior?.isConnected&&returnFocus)prior.focus({preventScroll:true});
        else document.activeElement?.blur?.();
      }
    }
    close=done;
    const back=button(head,'返回探索',()=>done());
    const main=add(host,'div','ab-plan');
    const canvas=add(main,'canvas');
    canvas.width=800;canvas.height=858;
    const menu=add(main,'section');
    const model=read(n),map=planRoute(n,model.bodies,pos);
    const goals=destinations(n,model.stations);
    const riding=destination&&destination!==n;
    const next=riding?{floor:destination,place:goalName||trail.target(destination)}:(!destination?transfer:null);
    const text=add(menu,'label','','這一層想去哪裡？');
    const select=add(text,'select');
    select.setAttribute('aria-label','本層目的地');
    const target=goalName||trail.target(n);
    let choice=0,shortest=Infinity;
    for(const [i,place] of goals.entries()){
      const option=add(select,'option','',place.name);
      option.value=String(i);
      if(riding){
        if(place.kind!=='lift')continue;
        const length=distance(map.path(place));
        if(length<shortest){shortest=length;choice=i;}
      }else if(marked&&!destination?place.name===marked:place.name.includes(target))choice=i;
    }
    const bearing=add(menu,'p','ab-bearings');
    bearing.setAttribute('aria-live','polite');
    const legend=add(menu,'div','ab-legend');
    for(const [color,name] of [['#e84933','你的位置'],[gold,'目的地'],[navy,'電梯'],['#c07a33','樓梯']]){
      const key=add(legend,'span');add(key,'i').style.backgroundColor=color;add(key,'b','',name);
    }
    const choices=add(menu,'div','ab-route-buttons');
    let points=[];
    const pin=button(choices,'標在小地圖',()=>{
      remember(goals[choice].name,points);
      if(goals[choice].kind==='lift')transfer=next;
      done();
    },'ab-primary');
    if(marked)button(choices,'清除標記',()=>{clear();refreshMini();done();});
    button(choices,'樓層索引',()=>{done();allFloors();});
    button(choices,'集章冊　'+trail.total(),()=>{done();trail.album();});
    const refresh=()=>{
      choice=select.selectedIndex;
      const goal=goals[choice];
      points=nav.flight?[]:map.path(goal);
      print(canvas.getContext('2d'),n,map,points,pos,state.yaw);
      const connect=next&&goal.kind==='lift'&&points.length;
      text.firstChild.textContent=connect?'搭電梯去 '+next.floor+'F':'這一層想去哪裡？';
      pin.textContent=connect?'標出兩段路線':'標在小地圖';
      bearing.textContent=bearings(points,pos,state.yaw,connect?next.floor:null);
      canvas.setAttribute('aria-label',n+' 樓位置圖。'+goal.name+'。'+bearing.textContent);
      pin.disabled=!points.length;
    };
    select.selectedIndex=choice;
    select.onchange=refresh;
    host.oncancel=e=>{e.preventDefault();done();};
    host.onkeydown=e=>{
      e.stopPropagation();
      if(e.key==='Tab')cycleFocus(host,e);
      else if(e.key==='Escape'){e.preventDefault();done();}
    };
    host.onclick=e=>{
      if(e.target!==host)return;
      const r=host.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)done();
    };
    refresh();host.showModal();back.focus({preventScroll:true});AU.sfx('open');
  }
  function key(e){
    // 茶罐要分兩次按。按住互動鍵時，不會自動取罐或在關閉後又開啟同一個活動。
    if(e.repeat&&!e.defaultPrevented&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&
       (e.code==='KeyE'||e.code==='KeyF'||e.code==='Enter'||e.code==='KeyQ')&&
       state.near?.id?.startsWith(ID+'-')&&!blocked()){
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(e.defaultPrevented||e.cancelBubble||e.code!=='KeyM'||e.ctrlKey||e.altKey||e.metaKey||(!close&&blocked()))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat){if(close)close();else open();}
  }
  return {
    direct:open,
    enter(){
      const compass=id('mini');
      trigger=button(compass.parentElement,'樓層圖',()=>open(),'chip');
      compass.after(trigger);
      trigger.onkeydown=e=>{if(e.code==='Enter'||e.code==='Space')e.stopPropagation();};
      trigger.id='admin-wayfinder';trigger.setAttribute('aria-haspopup','dialog');
      trigger.setAttribute('aria-keyshortcuts','M');add(trigger,'kbd','','M');
      window.addEventListener('keydown',key,true);
    },
    target:()=>transfer?.floor,
    reset(){
      // 只續接玩家親自標過的跨樓路線。按原選層抵達後，才用新樓層的實體和出梯點找路。
      const next=transfer;transfer=null;marked=null;
      if(next&&nav.floor===next.floor&&!nav.flight){
        const model=read(nav.floor);
        const goal=destinations(nav.floor,model.stations).find(p=>p.name.includes(next.place));
        if(goal){
          const path=planRoute(nav.floor,model.bodies,pos).path(goal);
          if(path.length){remember(goal.name,path);return;}
        }
      }
      refreshMini();
    },
    leave(){
      close?.(true);trigger?.remove();trigger=null;marked=null;transfer=null;
      window.removeEventListener('keydown',key,true);
    },
  };
}
