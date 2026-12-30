import {adminFront} from './adapt.js';
import {solar, condenser} from './solar.js';
import D from './base.json';
/**
 * 行政大樓中庭與兩翼。樓名從右向左讀，寬高交由全區一起縮放。
 * 正面朝 −Z，正 X 在觀者左手。大階梯與門廊共用同一片 2.04 高的平台。
 */
export function miniadmin(k, percent) {
  const toy = percent === 55, scale = .8;
  const X = -1.1, north = Math.PI, door = -18.74, landing = 2.04;
  const front = -20.9, portico = -22.1, rear = -22.368 + 63.3 * scale;
  const half = 26.5 * scale, height = 29.45 * scale, back = -17.4;
  const edge = half * .802, axis = half * .373;
  const plinth = 4.38, crown = height * .743, rows = toy ? 3 : 4;
  const unit = (crown - plinth) / rows, r = toy ? .24 : .135, line = toy ? .042 : .033;
  const stone = toy ? '#e2ddcf' : '#d2d8dd', light = toy ? '#fff1d5' : '#eff1ee';
  const ash = toy ? '#bcbcb6' : '#b6bfc2', shade = '#8394a0', ink = '#34475e';
  const B = (x,...a) => k.box(X+x,...a);
  const P = (x,y,z,w,h,m,angle=north) => k.plane(X+x,y,z,w,h,m,angle);
  const W = (x,...a) => k.wall(X+x,...a);
  const grid = (n,pitch) => Array.from({length:n},(_,i)=>(i-(n-1)/2)*pitch);

  // 細斑只用於近景的石材。窗框、室內倒影與百葉共用一張小圖。
  const granite = k.paint(128,128,g=>{
    g.fillStyle = stone;
    g.fillRect(0,0,128,128);
    let t = 339;
    const rng = () => (t = t * 16807 % 2147483647) / 2147483647;
    for(let i=0;i<590;i++){
      g.fillStyle = i%2 ? '#63768628' : '#fffbeebe';
      g.fillRect(rng()*128,rng()*128,rng()*1.6+.6,rng()+.6);
    }
  });
  function glass(g,x,y,w,h,i){
    const fill = (col,u,v,a,b) => {g.fillStyle=col;g.fillRect(x+u*w,y+v*h,a*w,b*h)};
    fill('#34475a',0,0,1,1);
    fill('#577889',.07,.13,.86,.8);
    fill(['#89b8c6','#76a7bf','#a4c2c2','#79a0b8'][i%4],.07,.18,.86,.44);
    fill(i%7===3?'#f7ca83':'#516879',.07,.07,.86,.19);
    fill('#cfebec',.12,.29,.24,.06);
    fill('#b5dee4',.12,.38,.1,.05);
    fill('#415970',.07,.81,.86,.11);
    fill('#354d61',.456,.06,.08,.88);
    fill('#bfcdca',.49,.08,.034,.84);
  }
  const pane = k.paint(128,128,g=>glass(g,0,0,128,128,0));
  const flank = k.paint(512,512,(g,w,h)=>{
    const nx = toy?7:12, ny=rows+2;
    g.fillStyle=stone;g.fillRect(0,0,w,h);
    for(let row=0;row<ny;row++)for(let col=0;col<nx;col++){
      const u=w/nx,v=h/ny,x=u*col,y=v*row;
      g.fillStyle='#c1c4be';g.fillRect(x,y,u,1);g.fillRect(x,y,1,v);
      // 側翼依層分組。上層雙扇，下層有直梃和矮氣窗。
      for(const off of [.09,.53]){
        glass(g,x+u*off,y+v*.15,u*.36,v*(row<2?.58:.51),col+row*2);
        if(row>=2){
          g.fillStyle='#657687';g.fillRect(x+u*off,y+v*.72,u*.36,v*.13)
        }
      }
      g.fillStyle=light;g.fillRect(x,y+v*.91,u,v*.06);
    }
  });

  // 兩翼環抱下沉中庭，向後退縮的屋頂機房保留原本的不對稱輪廓。
  const rearStep = rear-8.85*scale, court = half*.33, focus = rearStep-7*scale;
  function block(x0,x1,z0,z1,h,base=0){
    const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
    B(x,(h+base)/2-.06,z,w,h-base-.12,d,base?ash:stone,line,r);
    B(x,h-.13,z,w,.26,d,light,.015,.1);
    B(x,h+.012,z,w-.47,.034,d-.47,base?shade:'#adc0c4');
    if(!base)W(x,z,w,d);
  }
  const well = back+(focus-back)*.48;
  block(-court,court,back,well,height);
  block(-court,court,well,focus,3.1);
  block(-court,court,focus,rearStep,height);
  block(-half*.67,half*.67,rearStep,rear,height);
  trackFace(k,B,P,half*.67,rear,plinth,crown,height,stone,light,ash);
  P(0,(height+3.2)/2,well+.018,court*1.91,height-4,flank,0);
  for(const s of [-1,1]){
    const mid=(half+court)*s/2,w=half-court;
    block(mid-w/2,mid+w/2,back,rearStep,height);
    P(s*half+s*.016,height*.5,(back+rearStep)/2,rearStep-back-.65,height-1,flank,s*north/2);
    P(s*court-s*.016,(height+3.2)/2,(well+focus)/2,focus-well-.6,height-4,flank,-s*north/2);
    for(const y of [plinth,crown]){
      B(s*(half-.055),y,(back+rearStep)/2,.11,.22,rearStep-back,light,.013,.05);
    }
    for(const a of grid(3,half*.096))
      for(let j=0;j<rows+1;j++)P(s*half*.828+a,plinth+.8+unit*j,rearStep+.02,1.13,1.41,pane,0);
  }

  // 市府白模機房的標高自地面起算，僅建出主體屋面以上部分。收邊和百葉依各段牆線旋轉。
  const admin=D.buildings.find(b=>b.code==='B14');
  for(const t of admin.parts.slice(4,8)){
    const p=t.p.map(k.xy),top=t.h*scale;
    k.poly(p,height,top,ash);
    const edges=p.map(([x,z],j)=>{
      const [u,v]=p[(j+1)%p.length];
      return {x:(x+u)*.5,z:(z+v)*.5,w:Math.hypot(u-x,v-z),a:Math.atan2(z-v,u-x)}
    });
    for(const {x,z,w,a} of edges)k.box(x,top-.135,z,w+.11,.236,.19,light,.014,.045,a);
    k.near(60,()=>{
      const {x,z,w,a}=edges.reduce((a,b)=>a.z<b.z?a:b);
      for(let j=0;j<4;j++)k.box(x,height+.58+j*.19,z,Math.min(2.06,w*.7),.083,.19,shade,0,0,a);
    })
  }

  // 天井護牆沿內圈，前端排列機組，另在天井內壁露出橫向梁帶。
  for(const z of [well,focus])B(0,height+.3,z,court*2+.14,.63,.15,light,.01);
  for(const s of [-1,1])B(s*court,height+.3,(well+focus)/2,.15,.63,focus-well,light,.01);
  for(let i=0;i<5;i++)B(0,4.76+3.77*i,well+.33,court*2,.31,.78,ash,.018);
  adminRoof(k,X,height+.029);
  adminFront(k,granite,pane);

  // 影片一 21:01–21:50。四維堂對面的東側廊柱、燈與玻璃布告欄，僅在既有外牆加細節。
  const gallery=k.paint(1024,128,g=>{
    const w=1536,h=192;g.scale(1024/w,128/h);
    const rect=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
    rect('#657280',0,0,w,h);
    for(let j=0;j<8;j++){
      const x=j*192;
      rect('#43505b',x,0,192,14);
      rect('#88939d',x+31,14,163,148);
      rect('#586774',x+28,53,170,92);
      rect('#c1c8ca',x+29,55,168,86);
      rect('#daddd6',x+34,60,161,76);
      for(let i=0;i<5;i++){
        const u=x+42+i*30,y=63+((i+j)%3)*4;
        if((i*3+j)%6===0)continue;
        const c=['#c08763','#7087a8','#809e86','#b45358','#e2ad49'][(j*3+i)%5];
        rect('#fff4df',u,y,24,43);
        rect(c,u+1,y+1,22,9);rect(c,u+3,y+19,12,8);
        for(let l=0;l<5;l++)rect('#a29d93',u+2,y+29+l*2.5,14+(l%2)*6,1.3)
      }
      rect('#adb3b6',x+107,57,3,82);
      rect('#dff6ff51',x+34,59,161,9);
      rect('#8c989d',x+7,167,185,25);
      rect('#606971',x+22,0,23,170);
      rect('#ccd0ce',x+2,0,29,177);
      rect('#a4b1b4',x+2,129,29,1);
      rect('#a4b1b4',x+2,64,29,1);
      rect('#384147',x+100,23,11,25);
      rect('#ffe8ac',x+102,26,7,19);
      rect('#e3e5d8',x+101,27,2,16)
    }
  });
  const span=rearStep-back-.64;
  P(half+.043,2.23,(back+rearStep)/2,span,4.41,gallery,north/2);
  k.near(48,()=>{
    for(let j=0;j<8;j++){
      const pos=rearStep-.32-span*(j+.086)/8;
      B(half+.048,2.29,pos,.112,4.16,.668,stone,0,.026);
      B(half+.064,1.164,pos-2.46,.133,.07,3.72,ash)
    }
  });

  // 影片二 15:47–15:58，門側八角窗，以及正門玻璃頂部的一排小氣窗。
  const octagon=k.paint(256,256,(g,w,h)=>{
    g.fillStyle='#aab3bb';g.fillRect(0,0,w,h);
    for(const [r,c] of [[113,'#667784'],[108,'#d9dfdb'],[100,'#49595e'],[93,'#354950']]){
      g.fillStyle=c;g.beginPath();
      for(let j=0;j<8;j++){
        const t=(j+.5)*north/4;
        g.lineTo(128+Math.sin(t)*r,128+Math.cos(t)*r)
      }
      g.closePath();g.fill()
    }
    g.save();g.clip();g.fillStyle='#6b8c84';g.fillRect(0,0,w,109);
    g.fillStyle='#839d92';g.fillRect(0,54,w,39);
    for(let i=0;i<10;i++){
      g.fillStyle=i%2?'#46685b':'#5d7969';g.beginPath();
      g.arc(20+i*26,141+Math.cos(i)*26,28,0,north*2);g.fill()
    }
    g.fillStyle='#e6dec8';g.fillRect(125,0,6,h);g.fillRect(0,151,w,6);
    g.restore()
  });
  const transom=k.paint(512,256,(g,w,h)=>{
    g.fillStyle='#b5acb0';g.fillRect(0,0,w,h);
    for(let j=0;j<8;j++){
      const u=j*64;
      g.fillStyle='#e0dfcf';g.fillRect(u,0,5,h);
      g.fillStyle=j===0||j===7?'#7f777e':'#8f9cb5';g.fillRect(u+6,0,56,h);
      g.fillStyle='#758698';g.fillRect(u+6,10,56,49);
      g.fillStyle='#dedfd6';g.fillRect(u,63,64,55);
      g.fillStyle='#495968';g.fillRect(u+8,70,52,41);
      g.fillStyle='#f6f1df';g.fillRect(u+25,104,17,6)
    }
  });
  for(const s of [-1,1])P(s*11.93,3.201,-17.565,3.684,3.709,octagon);
  P(0,6.846,-18.771,5.134,2.932,transom);
}

// 從司令台看行政大樓，頂層十組上寬下窄的窗洞，下層為四層直窗及架空柱列。
function trackFace(k,B,P,half,z,plinth,crown,top,stone,light,ash){
  const band=k.paint(640,512,g=>{
    const r=(c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
    r(stone,0,0,640,512);
    for(let i=0;i<10;i++){
      const x=i*62+41;
      r('#405261',x-16,23,32,32);
      r('#64798a',x-13,26,26,12);
      r('#526270',x-7,55,14,54);
      r(ash,x-7,80,14,6);
    }
    for(let i=0;i<24;i++)for(let j=0;j<4;j++){
      const x=10+i*26,y=141+j*70;
      r('#3f5264',x,y,15,34);
      r('#70899a',x+1,y+5,13,15);
      r(ash,x+2,y+13,11,2);
      r('#536472',x,y+40,15,9)
    }
    r('#556879',0,427,640,85);
    for(let i=0;i<24;i++){
      const x=i*640/24;
      r(ash,x,431,2,71);
      r('#8399a5',x+3,444,22,17)
    }
  });
  P(0,top/2,z+.024,2*half-.29,top-.25,band,0);
  for(let i=0;i<=6;i++){
    const x=(i-3)*(half-.15)/3;
    B(x,plinth*.5,z+.105,.49,plinth,.35,ash,.018);
    B(x,(plinth+crown)*.5,z+.083,.29,crown-plinth,.27,light,.012);
  }
  B(0,crown,z+.12,half*2+.55,.38,.71,light,.024);
  B(0,plinth,z+.08,half*2,.21,.58,light,.014);
  B(0,top+.16,z,half*2+.11,.37,.24,ash,.018)
}

// 空拍 2、6、8。門廊上三排連續橫板，靠田徑場兩列縱板，後翼依退縮分段。
function adminRoof(k,X,y){
  for(const z of [-19.78,-15.86,-11.94])solar(k,X,y,z,40.55,3.52,.84);
  for(const x of [-19.62,-15.36])solar(k,x,y,5.21,29.46,3.93,.9,true);
  for(let i=0;i<7;i++)solar(k,14.96,y,-7.82+i*4.21,i<4?9.28:8.58,3.81,.81);
  for(const [x,z,w,d] of [[-11.34,24.46,6.24,5.64],[-4.89,24.46,6.02,5.64],
     [1.71,24.46,6.59,5.64],[8.85,24.46,6.94,5.64]]){
    solar(k,x,y,z,w,d,.85);
  }

  // 內側留設中庭、四座白模機房與管線檢修通道。
  for(const x of [-5.55,-3.61,-1.67,.27,2.21,4.15])condenser(k,x,y,-7.38);
  for(const x of [7.02,8.94])for(const z of [1.62,3.36,5.1])condenser(k,x,y,z);
  for(const z of [-5.84,-5.48])k.box(-.67,y+.19,z,15.47,.17,.18,'#d9dcd1');
  for(const [x,z] of [[-9.42,17.58],[7.83,-3.97]]){
    k.box(x,y+.93,z,3.56,1.86,4.32,'#e7e8dd',.021);
    for(const s of [-1,1]){
      const m=k.box(x+s*.97,y+2.03,z,1.98,.16,4.64,'#83b989',.014);
      m.rotation.z=-s*.14;
    }
  }
  for(const x of [-5.38,2.28]){
    k.cyl(x,y+.95,18.51,.89,.89,1.9,'#d9dad1',.02,12);
    k.cyl(x,y+1.97,18.51,.18,.93,.19,'#f1eedf',0,12);
  }
}
