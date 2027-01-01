/**
 * 正門在圖下，往中庭是負 z。公尺尺度以陶壁、柱距與角色淨寬對齊。
 * 來源及未能由舊圖確定的部分見 README。二樓陶壁背面為平面原點。
 */
export const ID='admin-building';
export const H=3.84;
export const level=n=>(n-1)*H;
export const bounds={x0:-19.25,x1:18.65,z0:-28.4,z1:15.78};
// 入口隨正式山下地圖。舊版瀏覽器工作台沒有啟用 Campus65，純 Node 走位檢查採正式版。
// 本檔也供離線幾何檢查直接讀取，座標為 campus65/coords.js 的 fromBase 換算值。
const legacy=typeof document!=='undefined'&&!(typeof __CAMPUS65__!=='undefined'&&__CAMPUS65__);
const apron=legacy?{
  ground:{x:34.56,z:-83.75},front:{x:45,z:-71.21},
  landing:{x:43.64,z:-68.18},drive:{x:32.22,z:-83.6,yaw:Math.PI/2,face:-Math.PI/2},
  start:{x:43.65,z:-59.58},
}:{
  ground:{x:27.519375,z:-93.925},                         // (16.02,-18.1) 兩柱間玻璃門
  front:{x:41.429375,z:-92.909375},                      // (-1.1,-19.35) 正門
  landing:{x:41.429375,z:-89.984375},                    // (-1.1,-22.95) 平台與坡道交會處
  drive:{x:27.519375,z:-91.885625,yaw:Math.PI,face:0},    // (16.02,-20.61) 騎樓柱列外緣
  start:{x:41.429375,z:-78.365625},                        // (-1.1,-37.25) 廣場下階前
};
export const groundDoor={...apron.ground,r:1.64,label:'進入行政大樓一樓'};
export const frontDoor={...apron.front,r:2.48,label:'進入行政大樓二樓'};
export const outside={...apron.landing,yaw:Math.PI,pitch:.26,face:0};
export const driveOutside={...apron.drive,pitch:.24};
export const plaza={...apron.start,yaw:0,face:Math.PI,pitch:.141};
export const entry={x:-2.38,z:9.65,y:level(2),yaw:0,face:Math.PI,pitch:.102};
export const driveEntry={x:-15.94,z:-4.24,y:0,yaw:-Math.PI/2,face:Math.PI/2,pitch:.19};
export const exits=[{x:-18.6,z:-4.24,r:1.82,label:'回到一樓騎樓'},{x:0,z:15.86,r:1.95,label:'回正門廣場'}];
export const lifts=[
  {id:'east',x:8.52,z:5.92,yaw:Math.PI,side:1},
  {id:'east-2',x:10.77,z:5.92,yaw:Math.PI,side:1},
  {id:'west',x:-8.22,z:-19.4,yaw:0,side:-1},
];
export const titles=['','一樓','二樓','三樓','四樓','五樓','六樓','七樓','八樓'];
export const uses=['','無障礙通路','正門大廳・中庭','學生事務處','教務處','總務處','校長室・人事室','研發處・會議室','國合處・教發中心'];
export const stairs=[
  {id:'central',name:'大廳樓梯',x:5.28,z:8.1,dir:-1,up:1,first:2,last:7,round:true},
  {id:'west',name:'左後樓梯',x:-9.65,z:-16.05,dir:1,up:1,first:1,last:8},
  {id:'east',name:'右後樓梯',x:9.65,z:-16.05,dir:1,up:-1,first:1,last:8},
];
export const gardenSteps=[-1,1].map(sign=>({
  id:sign<0?'garden-left':'garden-right',name:'中庭樓梯',x:sign*3.05,z:-9.65,dir:-1,first:2,last:3,straight:true,length:6.9,
}));
export const flightSteps=11;
export const run=3.45, turn=2.12, half=2.05, lane=1.025;
export const depth=(stair,z)=>(z-stair.z)*stair.dir;

// 二樓左股下方是大廳地面。右股從門口向內上行，折返後才在左股上方回到三樓。
const main=stairs[0];
export const stairBase={left:main.x-half,arc:main.z-run-.2,stop:main.z-run+.55};
export const stairCeiling=z=>H-.43-(H/2)*Math.min(1,Math.max(0,(main.z-z)/run));

// 共用引擎在移動後依腳底位置限制跳高和飛行高度。保留造型與動作的斜向淨空。
export function jumpRoom(nav,p){
  if(nav.flight)return 0;
  const {x,z}=p,{left,arc}=stairBase;
  if(nav.floor!==main.first||z>main.z||z<arc-half-1.1||x<left-1.1||x>main.x+half+1.1||(x>main.x&&z>=arc))return .855;
  const gap=z<arc?Math.hypot(x-main.x,z-arc)-half:left-x;
  return Math.min(.855,Math.max(0,stairCeiling(z)-1.89)+Math.max(0,gap-.64)*2.1);
}

// 跨層坡面另由樓梯處理。同層尋路只排除右股，回程梯腹下仍可直接走到陶壁側。
export function stairMask(s,n){
  const open=s.round&&n===s.first,end=open?stairBase.arc:s.z+s.dir*5.7;
  return {x0:open?s.x:s.x-2.07,x1:s.x+2.07,z0:Math.min(s.z,end),z1:Math.max(s.z,end)};
}

// 影片 16:44 左後梯和 17:06 右後梯都能沿窗側踏上。右側轉角較深，左側短三階依畫面推算。
// edge 是距離中線的絕對值。兩面踏步共用同一組高度和斜率。
export const corner={side:1,edge:6.84,width:1.214,count:4,length:4*run/flightSteps};
export const westCorner={side:-1,edge:7.17,width:.9105,count:3,length:3*run/flightSteps};
export const cornerAt=(s,n)=>n!==2?null:s.id==='east'?corner:s.id==='west'?westCorner:null;
export const hasCorner=(s,n)=>!!cornerAt(s,n);
export const stepHeight=(s,x,z,base=0)=>{
  if(s.straight)return Math.min(1,Math.max(0,depth(s,z)/s.length));
  let d=depth(s,z);
  const corner=cornerAt(s,base);
  if(corner&&d<=corner.length&&x*corner.side<Math.abs(s.x)){
    d=Math.min(d,(x*corner.side-corner.edge)*corner.length/corner.width);
  }
  const f=Math.min(1,Math.max(0,d/run))*.5;
  return (x-s.x)*s.up>0?f:1-f;
};
// 實體階面與底下的連續通行坡共用層高、跑長和階數。
// 站定時，鞋底的中心在身體前方約三公分，把它放在當階中間。
const shoe=(distance,face)=>Math.max(-.154,Math.min(.154,distance-.03*face));
export function footing(out,nav,p,angle,speed){
  const s=nav.flight;
  out.x=out.y=out.z=0;
  if(!s)return p.y;
  const h=H/(flightSteps*2),u=(p.y-level(nav.lower))/h;
  const k=Math.ceil(u-1e-6),d=depth(s,p.z);
  if(k<=0||(!s.straight&&d>=run))return p.y;
  const sign=s.straight||(p.x-s.x)*s.up>0?1:-1;
  const slow=Math.max(0,Math.min(1,(1.8-speed)/1.55)),rest=slow*slow*(3-2*slow);
  const rise=k-u,top=k===(sign>0&&!s.straight?flightSteps:flightSteps*2);
  // 收腳時對正鞋底。走動時按腳掌前緣所跨的坡度留出抬腳空間，不讓視角逐階彈跳。
  // 站姿量得鞋底由身後約九公分延伸至前方十五公分。
  const c=cornerAt(s,nav.lower),tread=run/flightSteps;
  const bend=c&&sign>0&&d<c.length&&p.x*c.side<Math.abs(s.x);
  const across=bend&&(p.x*c.side-c.edge)*c.count/c.width<d/tread;
  const lead=across?c.side*Math.sin(angle):s.dir*sign*Math.cos(angle);
  const step=.5+(.12+.03*lead)/(across?c.width/c.count:tread);
  out.y=((top?Math.min(step,rise):step)*(1-rest)+rest*rise)*h;
  if(rest){
    if(!across)out.z=rest*shoe((rise-.5)*tread*sign*s.dir,Math.cos(angle));
    else out.x=rest*shoe((rise-.5)*c.width/c.count*c.side,Math.sin(angle));
  }
  return p.y+rise*h;
}

export const sideX=(s,ascending)=>s.x+s.up*(ascending?lane:-lane);
export function liftArrival(i,n){
  // 離開轎廂就看得到橫廊。停在按鈕的觸發半徑外，不會一落地又出現選層提示。
  const {x,z,side}=lifts[i];
  // 後方井道靠近後牆，出門面向橫廊。七樓在會議廳左翼，八樓另有一排後廊。
  const rear=n===8?.518:n===7||n===1?1.542:-1.536;
  const yaw=side>0?(n===8?2.078:1.753):rear;
  return {x,y:level(n),z:z+side*(side>0?2.72:2.535),yaw,face:yaw+Math.PI,pitch:.185};
}

// 兩條平行梯段共用一個轉向平台。只有真正在梯口跨過首階，才開始追蹤這一跨樓層。
// 往回走、半路轉身或在平台橫移時，都沿同一組上下兩層連續取高。
export function circulation(onFloor){
  let floor=2,flight=null,lower=0;
  const set=n=>{floor=n;onFloor(n);};
  function reset(n){flight=null;lower=0;set(n);}
  function heightAt(x,z){
    return flight?level(lower)+H*stepHeight(flight,x,z,lower):level(floor);
  }
  function move(p,prev){
    if(!prev)return;
    const old=heightAt(prev.x,prev.z);
    if(!flight){
      for(const s of gardenSteps){
        if(Math.abs(p.x-s.x)>.66)continue;
        const a=depth(s,prev.z),b=depth(s,p.z);
        if((floor===2&&a<=0&&b>0)||(floor===3&&a>=s.length&&b<s.length)){
          flight=s;
          lower=2;
          break;
        }
      }
      if(!flight)for(const s of stairs){
        const corner=cornerAt(s,floor);
        if(corner&&p.x*corner.side>corner.edge&&p.x*corner.side<Math.abs(s.x)&&
            depth(s,p.z)>0&&depth(s,p.z)<corner.length&&
            (prev.x*corner.side<=corner.edge||depth(s,prev.z)<=0)){
          flight=s;lower=floor;break;
        }
        if(floor<s.first||floor>s.last||Math.abs(p.x-s.x)>half-.31)continue;
        if(depth(s,prev.z)>.001||depth(s,p.z)<=0)continue;
        const bottom=floor-((p.x-s.x)*s.up>0?0:1);
        if(bottom<s.first||bottom>=s.last)continue;
        flight=s;
        lower=bottom;
        break;
      }
    }
    if(!flight)return;
    const s=flight,d=depth(s,p.z);
    // 透明護欄和曲面最外緣留出半個身位。直梯的中央扶手由實體碰撞處理。
    if(s.round&&d>run+.2){
      const dx=p.x-s.x,dz=d-run-.2,r=Math.hypot(dx,dz),limit=half-.47;
      if(r>limit){p.x=s.x+dx*limit/r;p.z=s.z+s.dir*(run+.2+dz*limit/r);}
    }
    const top=s.straight?d>=s.length:(p.x-s.x)*s.up<0;
    // 在回折平台換邊時改用接下來那一層的梯口，避免底層封口擋住上行的第二段。
    if(s.straight){
      // 下樓時在庭園梯中段先卸掉上層平台的封邊，底階才接得到庭院。
      const next=lower+Number(d>s.length*.5);
      if(next!==floor)set(next);
    }else if(d>=run&&floor!==lower+Number(top))set(lower+Number(top));
    const corner=cornerAt(s,lower);
    const leftSide=corner&&d<=corner.length&&p.x*corner.side<=corner.edge;
    if(d<=0||leftSide||(s.straight&&top)){
      flight=null;
      const n=lower+Number(top);
      if(floor!==n)set(n);
    }
    p.y+=heightAt(p.x,p.z)-old;
  }
  return {get floor(){return floor;},get flight(){return flight;},get lower(){return lower;},heightAt,move,reset};
}
