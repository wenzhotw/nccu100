/**
 * 前側雙機、後側單機。門洞、門楣與面板共用一個平面，銘板向外略高於不鏽鋼框。
 * 以兩扇門的中心距分配中間的牆，標牌不用再跨過框條。
 */
import { Color } from 'three';
import { P } from './fabric.js';
import { frontage, BACK } from './fittings.js';
import { lifts, uses, ID } from './plan.js';

const span=lifts[1].x-lifts[0].x;
const surround=1.386,opening=1.184;
const dark='#303938',steel='#b8bbb2',nickel='#e0dfcc',mint='#12584f',paper='#fffcee';
const screen='#1d242c',digits='#ff704d';
function callPanel(f,n,x){
  f.box(x,1.179,.081,.224,.615,.174,'#555f60',0);
  f.plate(x,1.179,.169,.197,.588,steel);
  for(const y of [.915,1.443])f.plate(x,y,.171,.018,.018,'#737870');
  for(const dir of [-1,1]){
    if((n===1&&dir<0)||(n===8&&dir>0))continue;
    const y=1.18+dir*.113;
    f.box(x,y,.178,.129,.129,.021,dark,0);
    f.plate(x,y,.19,.108,.108,'#4d595b');
    f.text(dir===1?'▲':'▼',x,y,.193,.088,.103,paper);
  }
}
function floorPlate(f,n,x,rear){
  const w=rear?.443:span-surround-.162;
  const names=uses[n].split('・');
  if(n===1)names.splice(0,1,'無障礙','通路');
  if(rear){
    f.box(x,1.876,.092,w,.397,.194,mint,0);
    f.text(n+'F',x,1.876,.197,w-.086,.265,paper);
    return;
  }
  const height=names.length===1?.65:.823;
  f.box(x,1.618+height/2,.092,w,height,.194,mint,0);
  f.plate(x,1.635+(height-.338)/2,.191,w-.037,height-.338,paper);
  f.text(n+'F',x,1.618+height-.151,.197,w-.092,.246,paper);
  const y=1.627+(height-.32)*.5;
  for(const [j,txt] of names.entries()){
    f.text(txt,x,y+((names.length-1)*.5-j)*.197,.197,w-.085,.163,P.green);
  }
}
export function liftBank(b,n){
  for(const [i,e] of lifts.entries()){
    const {x,z,side}=e,ry=side>0?0:BACK;
    const f=frontage(b,x,z,ry);
    // 兩片門縮在立框與門楣之後。冷色明暗帶模擬大廳門窗的反光。
    f.box(0,1.405,.045,surround+.022,2.83,.12,'#50595c',0);
    f.box(0,1.147,.098,opening+.054,2.294,.036,dark,0);
    const width=opening/2;
    for(const k of [-1,1]){
      const mid=k*width/2;
      f.box(mid,1.139,.117,width-.013,2.237,.025,k>0?'#507684':'#456a7b',0);
      f.plate(mid-.063,1.139,.131,k===1?.107:.065,2.2,k===1?'#62858c':'#567c89');
      f.plate(mid-.153,1.139,.131,.013,2.2,'#89a6aa');
      f.plate(k*.015,1.139,.131,.014,2.2,k>0?'#93a5a6':dark);
      const u=k*(surround-.085)/2;
      // 兩根框條從門檻頂面接到門楣底面，斜看接縫時不會反覆露出另一層金屬色。
      f.box(u,1.1515,.131,.085,2.249,.09,steel,0);
      f.plate(u-k*.027,1.1515,.178,.014,2.246,nickel);
      f.plate(u+k*.03,1.1515,.178,.012,2.246,'#878e8d');
    }
    f.box(0,.014,.149,surround,.026,.25,'#999788',0);
    for(const d of [.17,.211])b.floor(x,z+side*d,opening,.014,'#444c4e',1,.028);
    f.box(0,2.541,.129,surround,.53,.094,'#bcc0b7',0);
    f.plate(0,2.761,.178,surround-.006,.082,'#7e8988');
    f.plate(0,2.698,.178,surround-.006,.044,'#9fa7a3');
    f.plate(0,2.651,.178,surround-.006,.049,'#b8bcb2');
    f.plate(0,2.329,.178,surround-.008,.085,nickel);
    const [u,v]=f.xy(0,.182);
    b.lamp(u,2.33,v,.676,.04,ry,ID+'-lift-'+e.id);
    f.plate(0,2.491,.178,.418,.176,'#7b817d');
    f.plate(0,2.491,.181,.393,.154,screen);
    f.text(String(n),0,2.494,.185,.146,.146,digits);
    // 用原本一個字的兩片三角形做上下燈，各自與門楣共用同一批頂點色。
    // 樓層數字維持置中。燈號在數字左側，上下半片只共邊、不重疊。
    const sheet=b.paintsFlat(),door=sheet.lamps.at(-1);
    door.up=sheet.colors.length/3;
    f.panel([[-.18,2.491],[-.076,2.491],[-.128,2.556]],.185,screen);
    door.down=sheet.colors.length/3;
    f.panel([[-.076,2.491],[-.18,2.491],[-.128,2.426]],.185,screen);
    f.solid(0,.083,surround+.022,.214,2.82);
    if(i===1)continue;
    const rear=i===2,pt=rear?1.007:span/2;
    // 中柱實際連到背牆，按鍵前緣與門框差兩公分。按鍵和標牌都在這一面內。
    f.solid(pt,.094,rear?.456:span-surround-.015,.21,2.52);
    callPanel(f,n,pt);
    floorPlate(f,n,pt,rear);
  }
}

// 靠近、選樓和換層可能都在下一次重畫之前。合併尚未送出的色段，
// 避免每次移動到另一部電梯時把整層的貼面顏色重傳一次。
function paint(attr,start,count,c){
  for(let i=start;i<start+count;i++)attr.setXYZ(i,c.r,c.g,c.b);
  const r=attr.updateRange,lo=start*3,hi=(start+count)*3;
  const end=r.count<0?hi:Math.max(hi,r.offset+r.count);
  r.offset=r.count<0?lo:Math.min(lo,r.offset);
  r.count=end-r.offset;
}

// 亮燈對應螢幕上的互動目標，讓站在兩部電梯中間的人看得出會搭哪一部。
const on=new Color('#f8ca57'),off=new Color('#45515b');
export function signal(lamps,target){
  if(!lamps)return;
  const id=target===ID+'-clue'?ID+'-lift-east':target;
  const current=lamps.list.find(v=>v.id===id)||null;
  if(current===lamps.active)return;
  const {attr}=lamps;
  if(lamps.active)paint(attr,lamps.active.start,4,off);
  if(current)paint(attr,current.start,4,on);
  lamps.active=current;attr.needsUpdate=true;
}

// 選樓時遊戲會清除互動目標。方向由實際搭乘的電梯決定，直到換層才熄滅。
const lit=new Color(digits),idle=new Color(screen);
export function direction(lamps,lift,delta){
  if(!lamps)return;
  const door=lift&&lamps.list.find(v=>v.id===ID+'-lift-'+lift.id);
  const next=door&&delta?(delta>0?door.up:door.down):null;
  if(next===(lamps.arrow??null))return;
  if(lamps.arrow!=null)paint(lamps.attr,lamps.arrow,3,idle);
  if(next!=null)paint(lamps.attr,next,3,lit);
  lamps.arrow=next;lamps.attr.needsUpdate=true;
}
