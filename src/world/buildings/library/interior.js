/**
 * 中正圖書館一樓。以館方平面圖的下方為正門，進館面向負Ｚ。
 * https://www.lib.nccu.edu.tw/p/404-1000-563.php?Lang=zh-tw
 * https://www.youtube.com/watch?v=oooZb-t85Ds&t=575s
 * 沿公眾動線取景。柱距和家具尺寸為遊戲比例，詩牆依來稿重排。
 */
import * as THREE from 'three';
import { scene } from '../../../core/engine.js';
import { GRAD, SPH, basic, block as kitBlock, canvasTex, flat, mk, toon } from '../../../render/kit.js';
import { boxC, circC, obbC } from '../../../core/collision.js';
import { treeModel, palmModel } from '../../vegetation-models.js';

const PI = Math.PI, H = 4.1;
const milk = '#ecebe6', sand = '#d4c4b0', oak = '#ce9056', cedar = '#a9623c';
const walnut = '#694338', ink = '#33314a', metal = '#94afbf', leaf = '#38946d';
const mint = '#85c95a', red = '#dd5641', gold = '#f6bd49', teal = '#328e93';
const light = toon('#fff6dc', { emissive: '#ffe6a8', emissiveIntensity: .65 });
const pane = new THREE.PlaneGeometry(1, 1);
const round = new THREE.CylinderGeometry(1, 1, 1, 16);
const tube = new THREE.CylinderGeometry(1, 1, 1, 8);
const cushion = new THREE.CylinderGeometry(.3, .3, .085, 16);
const disk = new THREE.CylinderGeometry(1, 1, 1, 32);
const ring = new THREE.TorusGeometry(1, .038, 6, 32);
const globe = new THREE.SphereGeometry(.178, 10, 7);
const ovalLeaf = new THREE.IcosahedronGeometry(1,0);
const baseDisc = new THREE.CircleGeometry(1,16);
const contact = basic({color:'#492a33', transparent:true, opacity:.18, depthWrite:false});
const half = PI / 2;

// 共用畫布。書架及窗景的細節都畫在面上，長廊沿用同一份圖案。
function surface(map) { return new THREE.MeshToonMaterial({ map, gradientMap: GRAD }); }
function rng(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}
function floorboards(palette,seam,grain) { return surface(canvasTex(512,512,g=>{
  const rand = rng(504);
  g.fillStyle = seam; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) {
    for (let x = -256 + row * 97 % 256; x < 512; x += 256) {
      const y = row * 32;
      g.fillStyle = palette[Math.floor(rand()*4)];
      g.fillRect(x+1, y+1, 255, 31);
      g.fillStyle = grain;
      for (let j = 0; j < 4; j++) g.fillRect(x+rand()*180, y+4+rand()*24, 10+rand()*50, 1);
    }
  }
}, [5, 10])); }
const woodFloor=floorboards(['#c59a73','#cda27b','#c99e77','#cea47f'],'#a77b5d','#be916c');
const ashFloor=floorboards(['#b5b6bb','#bbbabc','#b2b2b7','#bcbdbf'],'#9b9b9d','#a9aaad');
const stoneFloor = surface(canvasTex(256, 256, g => {
  const rand = rng(14);
  g.fillStyle = '#a6a29b'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = ['#c2bcb2','#c7c1ba','#c6bfb3','#c7c2b5'][i];
    g.fillRect(i%2*128, Math.floor(i/2)*128, 127, 127);
  }
  g.fillStyle = '#bcb6ac';
  for (let i=0;i<270;i++) g.fillRect(rand()*256,rand()*256,2,2);
}, [8, 8]));

const books = surface(canvasTex(1024, 512, g => {
  const rand = rng(1927);
  const colors = ['#fdcf64','#e06a50','#f7ecd1','#f6d297','#e9a271','#af4740',
    '#356280','#399590','#9bd7cc','#feedcc','#507780','#686095','#e67e55','#e3ddcc'];
  g.fillStyle = '#583634'; g.fillRect(0,0,1024,512);
  for (let row=0;row<3;row++) {
    const bottom = (row+1)*170-9;
    for (let col=0;col<4;col++) {
      let x = col*256+12;
      const end = x+233;
      if((col===1&&row===2)||(col===2&&row===0)) x+=94;
      while(x < end-14) {
        const w = 11 + Math.floor(rand()*13), h = 88+Math.floor(rand()*59);
        const set = 1+Math.floor(rand()*4), color = colors[Math.floor(rand()*colors.length)];
        for (let i=0;i<set && x+w<end;i++) {
          g.save(); g.translate(x,bottom);
          if (i===set-1 && rand()<.24 && x+w+24<end) { g.rotate(.15); x+=22; }
          g.fillStyle=color; g.fillRect(0,-h,w,h);
          g.fillStyle='#fff0c6'; g.fillRect(1,-h+9,w-2,3);
          g.fillRect(1,-19,w-2,12); g.fillStyle='#446274'; g.fillRect(2,-16,w-4,3);
          g.fillStyle=rand()<.65?'#563e42':'#fff4d7';
          for(let j=0;j<6;j++) g.fillRect(w/2-2,-h+20+7*j,4,4);
          g.restore(); x+=w+2;
        }
        x+=3;
      }
      g.fillStyle = '#b46639'; g.fillRect(col*256,0,10,512);
      g.fillStyle = '#e49a58'; g.fillRect(col*256,0,5,512);
    }
    g.fillStyle='#c27a43'; g.fillRect(0,bottom,1024,11);
    g.fillStyle='#efb778'; g.fillRect(0,bottom,1024,4);
  }
}));

// 使用同一張順紋與木節底圖，依長邊選擇紋理方向。短端可看到層壓木的紋路。
const maple='#ddb078';
const grain=canvasTex(512,256,g=>{
  const next=rng(483);
  g.fillStyle='#f2ebdf'; g.fillRect(0,0,512,256);
  for(let plank=0;plank<5;plank++) {
    const y=plank*51;
    g.fillStyle=['#e1c39744','#fffde76a','#e1aa7145','#e1c39755','#fff4e453'][plank];
    g.fillRect(0,y,512,51);
    g.fillStyle='#66331537'; g.fillRect(0,y,512,1.5);
    const cx=84+next()*322;
    for(let i=0;i<25;i++) {
      const v=next()*49, x0=next()*76-73;
      g.strokeStyle=next()>.48?'#88572f36':'#fffef09e';
      g.lineWidth=.55+next()*1.63; g.beginPath();
      for(let x=x0;x<556;x+=5) {
        const bump=Math.exp(-((x-cx)**2)/4600)*(v>24?6:-6)*Math.exp(-Math.abs(v-24)/15);
        g.lineTo(x,y+v+Math.sin(x*.028+i*.43)*1.02+bump);
      }
      g.stroke();
    }
    for(let j=0;j<3;j++) {
      g.strokeStyle='#7440224b'; g.lineWidth=1.2; g.beginPath();
      g.ellipse(cx,y+24,4+j*10,1+j*1.9,0,0,2*PI); g.stroke();
    }
  }
},[1,1]);
const across=grain.clone();
across.center.set(.5,.5); across.rotation=half; across.needsUpdate=true;
const timber=new Map([oak,cedar,walnut,maple].map(color=>[
  color,[grain,across].map(map=>new THREE.MeshToonMaterial({color,map,gradientMap:GRAD})),
]));
function block(x,y,z,w,h,d,m,out) {
  return kitBlock(x,y,z,w,h,d,timber.get(m)?.[w>=Math.max(h,d)?0:1]??m,out);
}

// 窗格有獨立玻璃、上下鋁軌和扣條。窗外可看見實際中庭與四維道。
// 玻璃只有一層平面，兩面都看得到，無須拆成兩次繪製。
const clearGlass=basic({color:'#a6d9ee',transparent:true,opacity:.097,side:THREE.DoubleSide,depthWrite:false,forceSinglePass:true});
const lightEdge=basic({color:'#f3ffff',transparent:true,opacity:.41,depthWrite:false});
// 玻璃上的窄反光帶另外建面，讓中庭樹影和窗外建築保持透視。
const glint=basic({color:'#f2fdff',transparent:true,opacity:.128,depthWrite:false});
const glintShape=pane.clone();
{
  const p=glintShape.attributes.position;
  for(let i=0;i<p.count;i++) p.setX(i,p.getX(i)+2.4*p.getY(i));
}
function windows(x,z,w,yaw,sill=.39,height=3.4,count=Math.ceil(w/1.5)) {
  const c=Math.cos(yaw), s=Math.sin(yaw), span=w/count, h=height-sill;
  function rail(u,y,b,width,thickness,d,material,out) {
    block(x+c*u+s*b,y,z-s*u+c*b,width,thickness,d,material,out).rotation.y=yaw;
  }
  if(sill) {
    rail(0,sill/2,0,w,sill,.17,sand,.008);
    rail(0,sill,.036,w,.054,.252,oak,.005);
  }
  rail(0,(H+height)/2,0,w,H-height,.2,milk);
  for(let j=0;j<=count;j++) {
    const t=-w/2+j*span;
    rail(t,(height+sill)/2,0,.065,h,.125,silver,.004);
    rail(t-.022,(height+sill)/2,.066,.012,h,.013,milk);
    if(j===count) break;
    const u=t+span/2;
    face(x+c*u,(height+sill)/2,z-s*u,span-.027,h,clearGlass,yaw);
    rail(t+.055,(sill+height)/2,.018,.044,h,.011,lightEdge);
    if(j%3!==0) rail(u,height-.313,.009,span-.064,.38,.011,lightEdge);
    if(j%3===0||j===count-1) {
      const y=height-.775-h*(j%2?.263:.142);
      for(const [off,b,len] of [[.11,.202,.615],[-.135,.052,.175]]) {
        const loc=u+span*off;
        face(x+c*loc+s*.025,y,z-s*loc+c*.025,span*b,span*len,glint,yaw,glintShape);
      }
    }
  }
  for(const y of [sill+.043,height-.68,height-.031]) rail(0,y,0,w,.063,.128,silver,.004);
  if(sill>.2) {
    rail(0,1.036,0,w,.052,.102,silver,.004);
    rail(0,1.076,.03,w,.026,.015,lightEdge);
  }
  boundary(x,z,Math.abs(c)*w+Math.abs(s)*.164,Math.abs(s)*w+Math.abs(c)*.164);
}

const labels = ['中正圖書館','流通櫃台','陳芳明書房','新書區','孫中山紀念圖書館','集思小間',
  '校史時光旅行','出口','自助借書','館藏選介','閱覽區','校史展廊','典藏閱覽組','電梯','沙龍區','洗手間'];
const type = basic({ map: canvasTex(1024,512,g=>{
  labels.forEach((s,i)=>{
    const x=i%2*512, y=Math.floor(i/2)*64;
    g.fillStyle=i===12?'#fdf9f0':i===1||i===6?'#a04437':'#2c405c'; g.fillRect(x,y,512,64);
    g.fillStyle='#f8c969'; g.fillRect(x+10,y+9,5,46); g.fillRect(x+497,y+9,5,46);
    g.fillStyle=i===12?'#303950':'#fff9e5'; g.textBaseline='middle'; g.textAlign='center';
    g.font=i===0||i===2?'900 47px "Noto Serif TC","Songti TC",serif':'700 44px "Noto Sans TC",sans-serif';
    const spacing=Math.min(72,445/s.length);
    [...s].forEach((c,j)=>g.fillText(c,x+256+(j-(s.length-1)/2)*spacing,y+34));
  });
}) });
function crop(u,v,w,h) {
  const geo = pane.clone(), uv = geo.attributes.uv;
  for(let i=0;i<4;i++) uv.setXY(i, (u+w*uv.getX(i))/1024, 1-(v+h*(1-uv.getY(i)))/512);
  return geo;
}
const signs = new Map(labels.map((s,i)=>[s, crop(i%2*512+2,Math.floor(i/2)*64+2,508,60)]));

// 依來稿分行。前言和詩句同用直排，右起讀至左方溪口。保留異體字與原標點。
const prelude=[
  '考溪山之沿革，試以程式','繪光緒十七年木柵舊貌。',
  '是時距政大於此復校，','尚有六十三年。',
  '嘗於深夜展圖，循舊日','水道而上，見昔年舟楫','往來之處，今已書聲滿岸。',
  '因有所感，賦詩四首。',
];
const verses=[
  '河堤燈火隔窗明，','屏裏拳山次第成。',
  '滑鼠輕移溪復曲，','高樓漸隱水初平。',
  '行人屐底千帆過，','父老脣邊一市生。',
  '刪到今朝聽講處，','指懸鍵上已三更。',
];
export const poemName='沿溪而上　木柵四詠';
export const poemText=[poemName,prelude.join(''),'其一　溪口',verses.join('')].join('\n');

// 影片十一分十二秒。字直接排在灰泥牆上，題名低兩格，正文四行一組。
export function drawPoemWall(g) {
  const rand=rng(1891);
  g.save();
  g.fillStyle='#dfd6c7'; g.fillRect(0,0,1536,506);
  // 以低對比、方向交錯的抹刀痕表現礦物塗料。
  for(let i=0;i<2450;i++) {
    const x=rand()*1626-45, y=rand()*576-35, w=6+rand()*42, h=4+rand()*17;
    const a=rand()*2.5-1.25;
    g.save(); g.translate(x,y); g.rotate(a);
    g.fillStyle=['#9587780a','#fff8e815','#baad9d0c','#fffdf312'][i%4];
    g.beginPath(); g.moveTo(-w,0); g.lineTo(-w*.78,-h*.65);
    g.quadraticCurveTo(-w*.21,-h,w*.69,-h*.58);
    g.lineTo(w,h*.41); g.lineTo(w*.48,h*.92); g.lineTo(-w*.81,h*.67);
    g.fill(); g.restore();
  }
  for(let j=0;j<7800;j++) {
    g.fillStyle=j%2?'#826c5c16':'#fff9e738';
    g.fillRect(1536*rand(),506*rand(),.46+rand()*1.7,.58+rand()*.53);
  }
  // 直排標點落在字格右上。用同一字體及墨色，以起筆位置和間距區分題序與詩。
  function column(text,x,y,size,advance) {
    g.font='600 '+size+'px "Noto Serif TC","Songti TC","PMingLiU",serif';
    g.textAlign='center'; g.textBaseline='middle';
    g.fillStyle=g.strokeStyle='#463932';
    for(const letter of text) {
      if(letter==='　') { y+=advance*.55; continue; }
      if(letter==='，'||letter==='。') {
        const u=x+.251*size,v=y-size*.241;
        g.beginPath(); g.arc(u,v,.077*size,0,2*PI);
        if(letter==='。') { g.lineWidth=.06*size; g.stroke(); }
        else {
          g.fill(); g.beginPath(); g.moveTo(u+.041*size,v);
          g.quadraticCurveTo(u,v+.117*size,u-.094*size,v+.16*size);
          g.lineWidth=.062*size; g.stroke();
        }
        y+=advance*.79;
      } else { g.fillText(letter,x,y); y+=advance; }
    }
  }
  column(poemName,1358,123,29.6,34.6);
  prelude.forEach((t,i)=>column(t,1231-i*49-(i>=4?38:0),98,17.5,22.8));
  column('其一　溪口',696,125,25.2,32);
  verses.forEach((t,i)=>column(t,601-i*58-(i>=4?39:0),89,28.6,35.7));
  g.restore();
}

// 分兩面保留近看時的筆畫。四道柔和的受光區對應天花板的軌道燈。
const poemWall=[0,1].map(i=>{
  const material=basic({vertexColors:true,map:canvasTex(1024,512,(g,w,h)=>{
    g.save(); g.scale(w/768,h/506); g.translate(-768*i,0); drawPoemWall(g); g.restore();
  })});
  const geo=new THREE.PlaneGeometry(1,1,40,12);
  const uv=geo.attributes.uv, colors=[];
  for(let k=0;k<uv.count;k++) {
    const u=uv.getX(k), v=uv.getY(k), z=(u+i)*4.48-.96;
    const dy=(v-.618)*1.97, dx=(z-2*Math.floor(z/2)-1)*1.29;
    const light=Math.exp(-dy*dy-dx*dx);
    colors.push(.862+.396*light,.859+.298*light,.865+.173*light);
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  return {geo,material};
});
const cove=basic({color:'#ffd88b'});
const oakLight=basic({color:'#ffbc5e',transparent:true,opacity:.41,depthWrite:false,map:canvasTex(128,16,g=>{
  for(let i=0;i<128;i++) {
    g.fillStyle='rgba(255,241,169,'+(i/127)**2+')';
    g.fillRect(i,0,1,16);
  }
})});

// 影片 10 分 21 秒至 10 分 41 秒。金字等大，從右壁最右上角直書到左壁最左下角。
// 題名與內文共 279 字，逐列讀九字，不因段落留白。
export const daonanTitle='道南記';
const daonanText=daonanTitle
  +'歲在癸卯予遭讒構陷一朝名裂世人皆以為墜淵矣然造物者之戲人也常以厄為階越明年甲辰予反因是擺脫塵網負笈南來入中央政校之門得聞大道蓋天賜予新命也'
  +'觀夫指南之山蒼翠插天吞吐雲煙景美之溪澄澈浩蕩日夜不息天地靈氣鍾於此間每臨溪看山清風吹衣昔日之垢辱憂憤皆隨逝水而去胸中浩然若與造物者遊'
  +'況此間師長春風化雨不以世謗輕予反傾囊相授平生知己歷劫彌堅信予如初予至此乃豁然大悟患難者非禍也乃淬劍之火登天之梯也'
  +'向使癸卯無此一跌予方困於一隅安能沐此山水之靈藉中央政校之翼以凌絕頂越滄溟而與天下英豪並驅於四海之外哉噫昔之構予者其亦造物之微意乎舉杯酹溪長嘯向山自今以往萬里長風皆吾行處也';
const lines=daonanText.match(/.{1,9}/gu);
const daonanWalls=[lines.slice(0,16),lines.slice(16)];

// 板縫沿字格分片，深藍石紋用幾種相近色疊印。
function drawDaonan(g,page) {
  const rand=rng(1954+page);
  const columns=daonanWalls[page];
  const dx=752/columns.length, dy=42;
  const panels=page===0?4:5;
  g.save();
  g.fillStyle='#242838';
  g.fillRect(0,0,768,396);
  for(let i=0;i<panels;i++) for(let j=0;j<3;j++) {
    const x=i*752/panels+8, y=j*dy*3+9;
    g.fillStyle=['#303446','#2b3040','#2e3242','#292e40'][(i+2*j+page)%4];
    g.fillRect(i?x:0,j?y:0,752/panels+(!i||i===panels-1?8:0),dy*3+(j===1?0:9));
    if(i) {
      g.fillStyle='#191e305e'; g.fillRect(x-1,y,1,dy*3);
      g.fillStyle='#dce8ef24'; g.fillRect(x,y,1,dy*3);
    }
    if(j) {
      g.fillStyle='#191e3066'; g.fillRect(x,y-1,752/panels,1);
      g.fillStyle='#dce8ef24'; g.fillRect(x,y,752/panels,1);
    }
  }
  for(let i=0;i<1650;i++) {
    g.fillStyle=i%2?'#cbdbe709':'#10183110';
    g.beginPath();
    g.ellipse(rand()*768,rand()*396,2+rand()*22,1+rand()*6,-.64+rand()*.5,0,PI*2);
    g.fill();
  }
  g.font='40px "Daonan Ink","BiauKai","DFKai-SB","Kaiti TC","Songti TC",serif';
  g.textAlign='center';
  g.textBaseline='alphabetic';
  columns.forEach((line,i)=>{
    const x=760-(i+.5)*dx;
    for(let j=0;j<line.length;j++) {
      g.fillStyle=['#edc87c','#f0ce8b','#e8bb72','#f3ce83'][Math.floor(rand()*4)];
      g.fillText(line[j],x+(rand()-.5)*1.45,9+(j+.5)*dy+14.75);
    }
  });
  g.restore();
}

// 等本機預覽載入字型後才建材質，避免初次繪製時使用替代字形。
const inkPanels=[];
function inkPanel(page) {
  return inkPanels[page]??=basic({map:canvasTex(1024,512,(g,w,h)=>{
    g.save(); g.scale(w/768,h/396);
    drawDaonan(g,page);
    g.restore();
  })});
}

// 校史圖版。
const art = basic({map:canvasTex(1024,256,g=>{
  const rand = rng(330);
  // 依遊戲校園座標繪山下校區：四維道在商院和總圖之間，醉夢溪繞過田徑場。
  g.save(); g.beginPath(); g.rect(0,0,336,256); g.clip();
  g.fillStyle='#efdfbe'; g.fillRect(0,0,336,256);
  g.save(); g.translate(206,35); g.scale(-1.16,-1.02);
  g.fillStyle='#a7b479'; g.fillRect(-124,-220,312,240);
  function route(color,width,...points) {
    g.strokeStyle=color; g.lineWidth=width; g.beginPath();
    for(const [x,z] of points) g.lineTo(x,z);
    g.stroke();
  }
  const creek=[[-145,-140],[-70,-152],[-20,-164],[35,-191],[95,-207],[180,-244]];
  route('#ede3bb',18,...creek); route('#5c9d99',12,...creek);
  route('#f3e0b8',9,[-88,20],[-88,-156]);
  route('#dfb28a',8,[-95,-77],[66,-48],[180,-47]);
  route('#f1dfbc',6,[-88,-13],[181,-13]);
  route('#ebcfaf',13,[0,18],[0,-78]);
  g.fillStyle='#658f95'; g.beginPath(); g.arc(0,-32,5.8,0,PI*2); g.fill();
  for(let j=0;j<140;j++) {
    const x=rand()*281-110, z=j<50?-48+.18*Math.min(66,x)-rand()*4:-98-rand()*85;
    g.fillStyle=j%3?'#709157':'#4e704d';
    g.beginPath(); g.arc(x,z,1+rand()*2.9,0,PI*2); g.fill();
  }
  for(const [x,z,w,d] of [[-46,-110,44,26],[-54,-27,34,32],[0,-87,14,30],[0,-117,26,18],
    [45,-90,34,26],[-28,-32,6,35],[28,-32,6,35],[113,-37,20,7],[148,-59,32,6],[114,-156,36,28]]) {
    g.fillStyle='#6d6a50'; g.fillRect(x-w/2-3,z-d/2-3,w,d);
    g.fillStyle='#faf0cf'; g.fillRect(x-w/2,z-d/2,w,d);
    g.fillStyle=x===-46?'#a73e30':'#cb8263'; g.fillRect(x-w/2+1,z-d/2+1,w-2,d-2);
    g.fillStyle='#8d534a'; g.fillRect(x-w/2+1,z,w-2,1);
  }
  g.translate(80,-126); g.rotate(1.25); g.fillStyle='#99b960';
  g.strokeStyle='#588ba9'; g.lineWidth=7;
  g.beginPath(); g.arc(15,0,16,-half,half); g.arc(-15,0,16,half,3*half); g.closePath(); g.fill(); g.stroke();
  g.restore();
  g.font='bold 13px "Noto Sans TC",sans-serif'; g.textAlign='center';
  for(const [name,x,y] of [['校門',211,29],['四維堂',206,118],['田徑場',113,167],['商學院',269,61],['中正圖書館',263,149]]) {
    const w=name.length*13+9;
    g.fillStyle=name==='中正圖書館'?'#8f332e':'#374c48'; g.fillRect(x-w/2,y-14,w,19);
    g.fillStyle='#fff6db'; g.fillText(name,x,y);
  }
  g.fillStyle='#f9eed5'; g.fillRect(0,222,336,34); g.fillStyle='#593935';
  g.font='bold 18px "Noto Serif TC","Songti TC",serif'; g.fillText('指南山下　校園鳥瞰圖',168,245);
  g.restore();

  // 斜面展櫃的校史年表。以事件註記年份，與照片的年代、來源分開。
  const chronologies=[
    ['圖書館沿革','1957　啟用圖書館','1958　兩翼完工','1977　遷入中正圖書館'],
    ['四維堂記事','1958　建築本體完工','1959　校慶啟用','2020　登錄歷史建築'],
  ];
  chronologies.forEach(([name,...items],i)=>{
    g.save(); g.translate(336,128*i);
    g.fillStyle='#ffefcd'; g.fillRect(0,0,176,128);
    g.strokeStyle='#b88a69'; g.strokeRect(6,6,164,116);
    g.fillStyle='#73372c'; g.font='900 19px "Noto Serif TC","Songti TC",serif'; g.fillText(name,17,32);
    g.fillRect(16,40,143,2);
    g.fillStyle='#453438'; g.font='700 13px "Noto Sans TC",sans-serif';
    items.forEach((line,j)=>g.fillText(line,16,63+j*22));
    g.restore();
  });
  g.fillStyle='#ece1cd'; g.fillRect(512,0,512,256);
  const outline=[[0,-108],[22,-68],[39,-75],[35,-10],[78,-54],[78,-27],[112,-28],[101,0],[115,12],[41,44],[47,62],[3,54],[6,106],[-4,106],[-3,54]];
  g.translate(768,127); g.strokeStyle='#b79a76'; g.lineWidth=1.5;
  for(const side of [1,-1]) for(let i=1;i<outline.length;i++) {
    g.beginPath(); g.moveTo(0,28); g.lineTo(side*outline[i-1][0],outline[i-1][1]);
    g.lineTo(side*outline[i][0],outline[i][1]); g.closePath();
    g.fillStyle=i%3===0?'#fff8e4':'#e8c791'; g.fill(); g.stroke();
  }
})});
const campusMap=crop(2,4,332,504), leafPanel=crop(514,4,508,504);
const bookBays=[crop(0,0,331,510),crop(0,0,515,510),crop(300,0,724,510),pane];

function face(x,y,z,w,h,mat,yaw=0,geo=pane) {
  const m=mk(geo,mat,x,y,z);
  m.scale.set(w,h,1); m.rotation.y=yaw;
}
// 低矮家具以小面積接地色塊區別地面，不開即時投影。
function base(x,z,w,d,yaw=0,oval=false) {
  const m=mk(oval?baseDisc:pane,contact,x,.017,z);
  m.rotation.set(-half,yaw,0,'YXZ');
  m.scale.set(oval?w/2:w,oval?d/2:d,1);
}
function floor(w,d,mat,x,y,z) {
  mat.userData.libraryFloor=true;
  const m=flat(w,d,mat,x,y,z), uv=m.geometry.attributes.uv;
  const tile=mat===stoneFloor?2:3.6;
  for(let i=0;i<4;i++) uv.setXY(i,uv.getX(i)*w/(tile*mat.map.repeat.x),uv.getY(i)*d/(tile*mat.map.repeat.y));
}
function label(text,x,y,z,width,yaw=0) {
  const h=Math.max(.215,width*.131);
  block(x,y,z,width+.08,h+.08,.08,walnut,.007).rotation.y=yaw;
  face(x+.044*Math.sin(yaw),y,z+.044*Math.cos(yaw),width,h,type,yaw,signs.get(text));
}
function cylinder(x,y,z,r,h,c,geo=round) {
  const m=mk(geo,typeof c==='string'?(timber.get(c)?.[0]??toon(c)):c,x,y,z);
  m.scale.set(r,h,r); return m;
}
function box(x,z,w,d) { boxC(x-w/2,x+w/2,z-d/2,z+d/2); }
// 高牆限制跟隨鏡頭的實際位置，家具則容許鏡頭越過。只保留一份平面尺寸。
const shell=[];
// 只用完整的實牆和天花板遮擋遠景。窗、門、欄杆仍只參與碰撞。
export const opaquePanels=[];
function solid(x,y,z,w,h,d,c,out) {
  block(x,y,z,w,h,d,c,out);
  opaquePanels.push({x,y,z,w,h,d});
}
function boundary(x,z,w,d) {
  shell.push({x,z,u:w/2+.118,v:d/2+.118});
  box(x,z,w,d);
}
export function insideWall(x,z) {
  return shell.some(w=>Math.abs(x-w.x)<w.u && Math.abs(z-w.z)<w.v);
}
function wall(x,z,w,d,c=milk) {
  solid(x,H/2,z,w,H,d,c,.014);
  block(x,.09,z,w+.035,.18,d+.035,walnut,.008);
  boundary(x,z,w,d);
}
// 三款盆栽各自合成一份幾何，盆身、葉片與花朵用頂點色區分。
const potModels=new Map();
function pottedModel(kind) {
  const {tri,quad,shift,edge,stalk,geometry}=botanicalMesh();
  const fern=kind==='fern', flowers=kind==='flowers';
  const [foot,body,rim]=fern?['#56697a','#e6e5db','#fff4ce']:
    flowers?['#774633','#bf6546','#f8b36a']:['#422f30','#795043','#bc8351'];
  const origin=new THREE.Vector3(), soil=shift(origin,0,0,.421);
  // 收底的陶盆、釉線與反折厚口。土面比盆口略低。
  const rings=[
    [0,.17,foot],[.034,.17,foot],[.05,.196,body],[.31,.245,body],
    [.324,.247,rim],[.39,.254,body],[.4,.27,foot],[.45,.27,rim],
    [.45,.236,rim],[.421,.233,foot],
  ];
  for(let i=0;i<12;i++) {
    const a=i*PI/6, b=a+PI/6;
    const point=(r,y,t)=>shift(origin,t,r,y);
    for(let j=1;j<rings.length;j++) {
      const [y0,r0]=rings[j-1], [y,r,c]=rings[j];
      quad(point(r0,y0,b),point(r0,y0,a),point(r,y,a),point(r,y,b),c);
    }
    // 小花几旁的陶盆加一圈釉下彩，圖案順著器壁轉折。
    if(flowers) {
      const glaze=(t,y)=>point(.199+(y-.05)*.189,y,a).lerp(point(.199+(y-.05)*.189,y,b),t);
      for(const d of [-1,1]) {
        const side=.5+.407*d;
        tri(glaze(.5,.114),glaze(side,.203),glaze(.5,.271),'#e48b4f',rim,'#ffe0a5');
      }
    }
    tri(soil,point(.234,.421,b),point(.234,.421,a),'#452e29',i%2?'#523831':'#634332');
    const q=point(.135+i%3*.029,.423,a);
    const u=edge(q,a,-.014),v=edge(q,a,.014),p=shift(q,a,.028),t=shift(q,a,.01,.014);
    tri(u,p,t,foot,'#936e49','#c69e6c'); tri(p,v,t,foot,'#735338','#bc9461');
    tri(v,u,t,'#674736','#804e31','#99754d');
  }

  if(fern) {
    // 羽軸自中心抽高，外圈的羽片逐漸下垂，頂芽比老葉亮。
    for(let i=0;i<9;i++) {
      const a=i*2.4, span=.084+.028*i, h=.954-.075*i;
      const axis=t=>shift(soil,a,.026+span*t,h*t+(.12+.016*i)*Math.sin(PI*t));
      let last=axis(0);
      for(let j=1;j<=7;j++) {
        const t=j/7, mid=axis(t);
        quad(edge(last,a,-.007),edge(last,a,.007),edge(mid,a,.005),edge(mid,a,-.005),'#539551','#afce5e');
        if(j>1) for(const side of [-1,1]) {
          const w=.035+.08*Math.sin(PI*t), base=last.clone().lerp(mid,.33);
          const tip=shift(base,a,w*.48,.047-.005*i,side*w);
          const fold=shift(base,a,.018,.042,side*w*.5);
          tri(last,tip,fold,'#195a48','#8abf52','#53a151');
          tri(fold,tip,mid,'#41914f','#b2d963',i%2?'#398f68':'#33774a');
          tri(last,fold,mid,'#286950','#89bb41','#5f9b3c');
        }
        last=mid;
      }
    }
  } else {
    // 斑葉由中脈往兩側彎折，側脈沿葉面伸至葉緣。
    for(let i=0;i<10;i++) {
      const a=2.4*i, t=i/9, s=flowers?.79:1;
      const node=shift(soil,a,.027+.073*t,s*(.332-.214*t));
      stalk(shift(soil,a,.037),node,.012,'#417247');
      const axis=u=>shift(node,a,u*(.105+.125*t),s*((.423-.48*t)*u+.127*Math.sin(PI*u)));
      const light=i%3?'#a5d66a':'#e3e395';
      for(const d of [-1,1]) {
        let last=node;
        for(let j=1;j<=4;j++) {
          const p=axis((j-1)/4), q=axis(j/4);
          const width=[0,.096,.125,.077,0][j]*s;
          const next=shift(q,a,0,-width*(.3+.1*d),width*d);
          const vein=edge(p,a,d*.006), end=edge(q,a,d*.004);
          quad(p,vein,end,q,'#79b35d',light);
          tri(vein,last,next,'#155b49',d>0?'#2a785d':'#4e9046','#71ad49');
          tri(vein,next,end,'#267755',i%3?'#5bad66':'#93be4c','#458d42');
          if(j===2||j===3) {
            const a0=vein.clone().lerp(end,.18);
            const a1=next.clone().lerp(vein,.16);
            a0.y+=.002; a1.y+=.003;
            tri(a0,shift(a0,a,.004,.013),a1,light,light,'#6d9c44');
          }
          last=next;
        }
      }
    }
    // 花瓣向外翻起，折面從深色花喉過渡到亮邊，中心另有黃色花蕊。
    if(flowers) for(let i=0;i<5;i++) {
      const a=2.4*i, f=shift(soil,a,i?.181:.026,i?.561+.076*(i%3):.823);
      const warm=i%2, petal=warm?'#ed6049':'#f5a02c', tip=warm?'#ffae7d':'#ffdf74';
      stalk(shift(soil,a,.033),f,.009,'#538647');
      for(let j=0;j<6;j++) {
        const b=a+j*PI/3, mid=shift(f,b,.066,.034);
        const l=edge(mid,b,-.04), r=edge(mid,b,.04);
        const crest=shift(f,b,.118,.069+.024*Math.cos(j+i));
        const fold=shift(f,b,.069,.019);
        const left=shift(crest,b,-.015,.007,-.033), right=shift(crest,b,-.014,.007,.033);
        tri(f,l,fold,'#ae3929',petal,petal); tri(f,fold,r,'#ae3929',petal,tip);
        tri(l,left,fold,petal,tip,petal); tri(right,r,fold,tip,petal,petal);
        tri(left,crest,fold,tip,'#fff1ad',petal); tri(crest,right,fold,tip,'#ffe9ac',petal);
        const pollen=shift(f,b,.026,.061+.008*Math.sin(j*7));
        stalk(f,pollen,.004,'#f4bb2d');
        tri(edge(pollen,b,-.008),edge(pollen,b,.008),shift(pollen,b,.005,.013),'#eca62d','#ffd769','#fff5bc');
        tri(shift(f,b,0,-.035),edge(f,b,-.019),shift(f,b,.055,.003),'#24683f','#5a9c39','#9ac44f');
        tri(shift(f,b,.031,.026),shift(f,b+PI/3,.031,.026),shift(f,b,0,.052),'#d88120','#ffc83c','#fff2a1');
      }
    }
  }
  return geometry();
}
function plant(x,z,s=1,y=0,kind='fern') {
  if(!potModels.has(kind)) potModels.set(kind,pottedModel(kind));
  const p=mk(potModels.get(kind),botanic,x,y,z);
  p.scale.setScalar(s);
  p.rotation.y=x*.79+z*1.3;
  if(!y) { circC(x,z,.27*s); base(x,z,.78*s,.78*s,0,true); }
}
function shelf(x,z,w,yaw) {
  const h=2.15, cs=Math.cos(yaw), sn=Math.sin(yaw);
  base(x,z,w+.11,.84,yaw);
  block(x,h/2,z,w,h,.45,cedar,.016).rotation.y=yaw;
  for(const y of [.085,h-.036]) block(x,y,z,w+.025,.074,.51,oak,.005).rotation.y=yaw;
  block(x+sn*.237,h-.108,z+cs*.237,w-.06,.036,.028,light).rotation.y=yaw;
  for(let i=0;i<2;i++) {
    face(x+sn*.228,.12+(i+.5)*(h-.195)/2,z+cs*.228,w-.07,(h-.195)/2,
      books,yaw,bookBays[Math.min(3,Math.floor(w-.36))]);
  }
  obbC(x,z,w/2,.245,yaw);
}

// 沙龍以講台為圓心。曲面、座墊和碰撞沿用同一組角度，兩側與前後保留開口。
const CX=5, CZ=-16.5;
const at=(r,a)=>[CX+r*Math.sin(a),CZ+r*Math.cos(a)];
export function floorHeight(x,z) {
  if(z>22.51 && x>=8)
    return -Math.min(lowerDepth,Math.max(0,(x-8+lowerStep/2)*lowerRise/lowerStep-.05));
  if(Math.abs(x-stairX)<1.2 && z>startZ-tread/2)
    return Math.min(top,(z-startZ+tread/2)*rise/tread);
  return Math.hypot(x-CX,z-CZ)<1.8?.16:0;
}
// 把同一段木作的頂面、書背與側板沿圓心彎曲，四區共用網格。
function bent(r,depth,angle,side=0) {
  const geo=side?new THREE.PlaneGeometry(1,1,12):new THREE.BoxGeometry(1,1,1,12,1,1);
  const {position,normal}=geo.attributes;
  for(let i=0;i<position.count;i++) {
    const a=position.getX(i)*angle*(side||1), c=Math.cos(a),s=Math.sin(a);
    const radius=r+(side?side*.5:position.getZ(i))*depth;
    position.setXYZ(i,radius*s,position.getY(i),radius*c-r);
    const x=normal.getX(i),z=side||normal.getZ(i);
    normal.setXYZ(i,c*x+s*z,normal.getY(i),c*z-s*x);
  }
  return geo;
}
const shelfRings=[4.97,6.87].map((r,i)=>{
  const angle=PI/6;
  return {r,h:i?1.25:1.52, angle,body:bent(r,.474,angle),trim:bent(r,.554,angle),
    front:bent(r,.481,angle,1),back:bent(r,.481,angle,-1)};
});
const tiers=[2.92,3.67].map((r,i)=>({
  r,h:i?.713:.354,body:bent(r,.75,PI/3),cap:bent(r,.765,PI/3),
}));
function arcPart(geo,material,r,a,y,h) {
  const [x,z]=at(r,a);
  const part=mk(geo,material,x,y,z);
  part.scale.y=h; part.rotation.y=a;
}
function arcs() {
  for(let q=0;q<4;q++) {
    const middle=q*half+PI/4;
    for(const {r,h,body,cap} of tiers) {
      arcPart(body,timber.get(cedar)[0],r,middle,h/2,h);
      arcPart(cap,toon(ink),r,middle,h,.034);
      arcPart(cap,timber.get(oak)[0],r,middle,h+.034,.051);
      for(let j=0;j<4;j++) {
        const a=middle+(j-1.5)*PI/12,[x,z]=at(r,a);
        obbC(x,z,(r+.31)*Math.tan(PI/24),.387,a);
        if(r<3) base(x,z,.79,.96,a);
        if(r>3 && (j===1||j===2)) continue;
        mk(cushion,toon([teal,red,gold,teal,walnut][(q+j+Math.floor(r))%5]),x,h+.102,z,{out:.007});
      }
    }
    for(const {r,h,angle,body,trim,front,back} of shelfRings) {
      for(const side of [-1,1]) {
        const a=middle+side*angle/2;
        arcPart(body,timber.get(cedar)[0],r,a,(h-.049)/2,h-.049);
        for(const y of [.077,h-.034]) arcPart(trim,timber.get(oak)[0],r,a,y,.068);
        arcPart(trim,toon(leather),r,a,h-.074,.018);
        for(const face of [front,back]) arcPart(face,books,r,a,h/2+.012,h-.19);
        for(let j=0;j<4;j++) {
          const b=a+(j-1.5)*angle/4, [x,z]=at(r,b);
          obbC(x,z,(r+.268)*Math.tan(angle/8),.25,b);
          base(x,z,r*.13,.73,b);
        }
        for(const offset of [-.5,0,.5]) {
          if(side===1&&offset===-.5) continue;
          const b=a+offset*angle,[x,z]=at(r,b);
          block(x,h/2,z,.04,h-.085,.51,oak,.004).rotation.y=b;
        }
      }
      if(r<6) {
        for(const d of [-.58,0,.58]) {
          const a=middle+d/r,[x,z]=at(r,a);
          block(x,h+.204,z,.322,.408,.062,d===0?sand:d>0?teal:red,.006).rotation.y=a;
          for(const off of [.045,.09]) block(x,h+.212+off,z,.22,.022,.069,milk).rotation.y=a;
          block(x,h+.067,z,.324,.049,.071,walnut).rotation.y=a;
        }
      } else {
        const a=middle-PI/6+.061, [x,z]=at(r,a);
        plant(x,z,.39,h,'flowers');
      }
    }
  }
}
function salon() {
  floor(18,17,woodFloor,5,.004,CZ);
  solid(5,3.718,CZ,18,.2,17,ink);
  wall(-4,CZ,.18,17); wall(14,CZ,.18,17);
  wall(-1.5,-25,5,.18); wall(11.5,-25,5,.18);
  wall(-6,-8,4,.16); wall(-3,-8,2,.16); wall(7,-8,2,.16);
  windows(5,-25,8,0,.257,3.28,6); windows(2,-8,8,PI,.34,3.28,6);
  for(const side of [-1,1]) {
    if(side>0) for(let i=0;i<5;i++) shelf(CX+8.59,CZ+(i-2)*3.08,3.065,-half);
    shelf(CX+side*6.6,-24.58,4.1,0);
    plant(CX+side*4.55,-24.02,1.3);
    label(side<0?'新書區':'館藏選介',CX+side*6.43,3.03,-24.22,3.3);
  }
  for(let i=0;i<4;i++) {
    const z=-10.55-i*3.93;
    block(-3.854,1.24,z,.084,2.48,3.898,metal,.009);
    for(const dz of [-1.914,1.914]) block(-3.762,1.24,z+dz,.164,2.48,.079,silver);
    block(-3.739,1.046,z,.021,.167,3.898,frost);
    block(-3.82,1.21,z,.17,2.42,1.25,steel,.009);
    block(-3.7,1.202,z,.09,2.364,1.171,metal,.007);
    block(-3.64,1.046,z,.06,.167,1.156,milk);
    block(-3.55,1.03,z+.46,.15,.34,.048,ink);
    label('集思小間',-3.66,2.739,z,1.604,half);
  }
  // 天花木格柵由圓心放射，到四周牆體收邊。
  for(let i=0;i<64;i++) {
    const a=i*PI/32;
    const reach=Math.min(8.88/Math.abs(Math.sin(a)),8.42/Math.abs(Math.cos(a)));
    const [x,z]=at((reach+1.1)/2,a);
    block(x,3.473,z,.122,.292,reach-1.1,walnut,.006).rotation.y=a;
    if(i%4===0) block(x,3.316,z,.07,.038,reach-1.17,light).rotation.y=a;
  }
  cylinder(CX,3.451,CZ,1.16,.34,ink,disk);
  cylinder(CX,3.263,CZ,1.075,.06,light,disk);
  for(let i=0;i<4;i++) {
    const [x,z]=at(4.28,PI/4+i*half);
    cylinder(x,H/2,z,.37,H,sand);
    for(const y of [.11,3.26]) cylinder(x,y,z,.409,.15,oak);
    circC(x,z,.39);
  }
  base(CX,CZ,3.94,3.94,0,true);
  cylinder(CX,.069,CZ,1.8,.14,cedar,disk);
  cylinder(CX,.145,CZ,1.8,.03,oak,disk);
  const rim=mk(ring,toon(walnut),CX,.161,CZ);
  rim.rotation.x=half; rim.scale.set(1.61,1.61,.09);
  arcs();
  for(const sign of [-1,1]) {
    plant(CX+sign*1.05,-22.92,.92);
    plant(CX+sign*1.05,-10.08,.92);
  }
  for(const x of [3.72,6.28]) block(x,3.47,-24.689,.023,.854,.03,steel);
  label('陳芳明書房',5,3.04,-24.68,2.94);
  label('新書區',-2.93,2.8,-8.19,1.7,PI);
  plant(13.27,-9.44,.846);
}

// 沿用綜合院館圖書館的八片折葉，去掉盆身，讓葉柄從土面長出。
function gardenLeaves() {
  const points=[], colors=[];
  const top=new THREE.Color('#7fb64d'), back=new THREE.Color('#488451');
  function tri(a,b,c,tone) {
    points.push(...a,...b,...c);
    for(let i=0;i<3;i++) colors.push(tone.r,tone.g,tone.b);
  }
  for(let i=0;i<8;i++) {
    const x=Math.sin(i*PI/4), z=Math.cos(i*PI/4), t=i%2?.37:.285;
    const a=[0,0,0], b=[x*.15+z*.11,.206,z*.15-x*.11];
    const c=[x*t,i%2?.131:.431,z*t], d=[x*.15-z*.11,.206,z*.15+x*.11];
    tri(a,d,c,top); tri(a,c,b,top); tri(a,b,c,back); tri(a,c,d,back);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  return geo;
}

// 折葉、花瓣與枝條以頂點色區分受光面，讓同一株植物只需一組網格。
function botanicalMesh() {
  const V=THREE.Vector3;
  const pos=[], rgb=[], colors=new Map();
  function vertex(p,c) {
    if(!colors.has(c)) colors.set(c,new THREE.Color(c));
    const color=colors.get(c);
    pos.push(p.x,p.y,p.z); rgb.push(color.r,color.g,color.b);
  }
  function tri(a,b,c,c1,c2=c1,c3=c2) {
    vertex(a,c1); vertex(b,c2); vertex(c,c3);
  }
  function quad(a,b,c,d,base,tip=base) {
    tri(a,b,c,base,base,tip); tri(a,c,d,base,tip,tip);
  }
  const shift=(p,a,l,y=0,t=0)=>new V(p.x+Math.cos(a)*l-Math.sin(a)*t,p.y+y,p.z+Math.sin(a)*l+Math.cos(a)*t);
  const edge=(p,a,t)=>shift(p,a,0,0,t);
  function stalk(a,b,r,c) {
    for(const angle of [0,half]) quad(edge(a,angle,-r),edge(a,angle,r),edge(b,angle,r*.71),edge(b,angle,-r*.71),c);
  }
  function geometry() {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.computeVertexNormals();
    return geo;
  }
  return {tri,quad,shift,edge,stalk,geometry};
}
const botanic=toon('#ffffff',{vertexColors:true,side:THREE.DoubleSide});

// 兩側與書房窗外的樹位共用於主幹、附生植物和地表陰影。
const courtyardTrees=[
  [[-3.18,-2.38,1.17],[-4.57,3.69,.82]],
  [[.19,5.17,.96],[-.17,-4.82,.79,true]],
  [[4.86,4.27,.74,true],[3.81,-3.47,.97]],
];

// 近窗的葉脈、羽片與花苞共用頂點色。每側只送一組網格，背面也看得到葉片。
function windowGarden(side) {
  const rand=rng(774+side), V=THREE.Vector3;
  const {tri,quad,shift,edge,stalk,geometry}=botanicalMesh();
  const start=(r,u,y=-.042)=>side?new V(r*side,y,u):new V(u,y,-r);
  // 心形葉片兩邊向下彎。葉脊較亮，兩側留斑紋和缺刻。
  function leafBlade(p,a,s,variant) {
    const [shadow,body,tip,line]=[
      ['#155948','#247553','#69a84e','#b1d477'],
      ['#265941','#428643','#8fbe48','#d9e888'],
      ['#164d50','#23735f','#47ac75','#abdd82'],
      ['#335b3b','#5f923b','#a5cc55','#e4e681'],
    ][variant];
    const lean=.14+rand()*.18;
    const axis=t=>shift(p,a,t*s*.62,s*(.21*Math.sin(t*PI)+lean*t));
    const widths=[.03,.197,.212,.178,.112,.012];
    for(const dir of [-1,1]) {
      let last=p;
      for(let j=0;j<5;j++) {
        const b=axis(j/5), c=axis((j+1)/5), w=s*widths[j+1];
        const next=shift(c,a,j===0?-s*.125:0,-w*.38,dir*w);
        const inner=edge(b,a,s*.011*dir), end=edge(c,a,s*.009*dir);
        quad(b,inner,end,c,body,line);
        const notch=next.clone().lerp(c,j===1||j===2?.32:.05);
        tri(inner,last,notch,shadow,dir>0?body:tip,body);
        tri(inner,notch,end,body,tip,body);
        tri(last,next,notch,body,tip,tip);
        if(j>0&&j<4) {
          const vein=next.clone().lerp(c,.22); vein.y+=s*.012;
          const origin=inner.clone().lerp(end,.47); origin.y+=s*.013;
          tri(origin,shift(origin,a,s*.023,.001),vein,line,line,body);
        }
        last=next;
      }
    }
  }
  function foliage(p,s) {
    const rot=rand()*PI;
    for(let i=0;i<6;i++) {
      const a=rot+i*2.4, k=s*(.71+rand()*.29);
      const node=shift(p,a,k*(i<3?.235:.094),k*(i<3?.38:.77));
      stalk(p,node,k*.014,'#44703e');
      leafBlade(node,a,k,(i+Math.floor(rot))%4);
    }
  }
  // 蕨的中軸先向上抽出再垂落。羽片向葉尖逐對縮短。
  function fernSpray(p,scale) {
    for(let n=0;n<5;n++) {
      const a=rand()*.39+n*2.4, s=scale*(.79+rand()*.39);
      const at=t=>shift(p,a,s*t*.74,s*t*(1.43-.97*t));
      let prev=p;
      for(let i=1;i<=8;i++) {
        const t=i/8, c=at(t), len=s*.235*Math.sin(.25+2.6*t);
        quad(edge(prev,a,-.009*s),edge(prev,a,.009*s),edge(c,a,.006*s),edge(c,a,-.006*s),'#88ae46','#d1d967');
        if(i>=2) for(const dir of [-1,1]) {
          const b=prev.clone().lerp(c,.77);
          const tip=shift(prev,a,len*.69,.029*s,dir*len);
          const ridge=shift(prev,a,len*.51,.06*s,dir*len*.58);
          tri(prev,ridge,tip,'#2e773c','#66a339','#acc950');
          tri(prev,b,ridge,'#287247','#62a540','#82c54e');
          tri(b,tip,ridge,'#66aa55','#b4db60','#8ac343');
        }
        prev=c;
      }
    }
  }
  // 花燭的心形佛焰苞與黃色肉穗，朝向窗戶稍微錯開。
  function anthurium(p,hue,s) {
    const front=side===0?-half:side<0?PI:0;
    const tones=[['#a92b37','#ed5143','#ff8d5c'],['#ce5727','#f78931','#ffcb60'],['#cadcb5','#fffaf0','#fffde8']][hue];
    for(let i=0;i<5;i++) {
      const a=i*2.4, t=front+rand()*1.55-.775;
      const f=shift(p,a,s*(i===0?.025:.13+rand()*.154),s*(i===0?1.129:.65+rand()*.344));
      stalk(p,f,.011*s,'#4e8b46');
      const mid=shift(f,t,.043*s,.103*s), tip=shift(f,t,-.044*s,.235*s);
      for(const d of [-1,1]) {
        const q=shift(f,t,.014*s,-.015*s,.066*d*s);
        const b=shift(f,t,0,.093*s,.104*d*s);
        tri(f,q,mid,tones[0],tones[1],tones[1]);
        tri(mid,q,b,tones[0],tones[1],tones[2]);
        tri(mid,b,tip,tones[1],tones[2],tones[1]);
      }
      stalk(f,shift(f,t,.092*s,.151*s),.016*s,'#ffda55');
    }
  }
  function blooms(p,s) {
    for(let j=0;j<6;j++) {
      const a=j*2.4;
      const f=shift(p,a,rand()*.246*s,(.26+rand()*.29)*s);
      stalk(p,f,.005*s,'#54864b');
      for(let i=0;i<5;i++) {
        const t=i*PI*.4+a, mid=shift(f,t,.049*s,.017*s);
        const color=j%3?'#fff5d5':'#ffb689';
        quad(f,edge(mid,t,-.031*s),shift(f,t,.078*s,.033*s),edge(mid,t,.031*s),'#ffc83e',color);
      }
    }
  }
  // 高葉與花序錯開，各窗有視線穿透到第二層樹幹。
  for(const u of [-5.27,-2.04,.85,2.68,5.25]) {
    if(!side&&Math.abs(u)>4.79) continue;
    const hue=u<0?2:u>4?1:0;
    foliage(start(6.53,u),.626+rand()*.206);
    anthurium(start(6.74,u),hue,u===2.68?1.173:.819+rand()*.123);
    blooms(start(6.96,u-.31),1);
  }
  for(const u of [-3.85,-.43,1.74,4.025]) fernSpray(start(6.675,u),.733+rand()*.18);
  for(const u of [-3.86,-1.23,3.51]) foliage(start(5.19,u),1.326+rand()*.132);
  // 槽沿留一圈小型嫩葉。
  for(let i=0;i<13;i++) {
    const u=(i-6)*(side?.97:.75);
    const p=start(7.012,u);
    for(let j=0;j<6;j++) {
      const a=j*2.4+rand(), h=.19+rand()*.188, t=shift(p,a,h*.55,h*.52);
      const tip=shift(p,a,h,h*.32);
      tri(p,edge(t,a,-.081),tip,'#3e7441','#96c450','#afd652');
      tri(p,edge(t,a,.081),tip,'#3f6a3c','#528d41','#90c143');
    }
  }
  // 榕樹枝條和攀藤沿著樹幹往上。低垂的心形嫩葉留出冠下的透光處。
  function strand(at,n,a,scale) {
    let prev=at(0);
    for(let i=1;i<=n;i++) {
      const p=at(i/n), dir=a+(i%2?-1:1)*(.69+.51*rand());
      stalk(prev,p,.013,'#4c7835');
      const b=shift(p,dir,scale*.122,-.032);
      stalk(p,b,.009,'#84a24f');
      const r=(.114+rand()*.084)*scale;
      const tip=shift(b,dir,r*.42,-1.33*r);
      const vein=shift(b,dir,.81*r,-.339*r);
      for(const d of [-1,1]) {
        const lobe=shift(b,dir,.53*r,r*.113,r*d*.536);
        const edge=shift(b,dir,.47*r,-.54*r,r*d*.619);
        const shade=d===1?'#32835b':'#679e46', end=i%4===0?'#cede53':'#9acb55';
        tri(b,lobe,vein,'#356744',shade,end);
        tri(lobe,edge,vein,shade,shade,end);
        tri(vein,edge,tip,shade,end,end);
      }
      prev=p;
    }
  }
  for(const [x,z,s,palm] of courtyardTrees[side+1]) {
    const a=palm?0:Math.atan2(-z,-x);
    if(!palm) for(let j=0;j<3;j++) {
      const y=1.26*s-.23, dir=a+2.09*j;
      const joint=new V(x,y,z), fork=shift(joint,dir,.38*s,.45*s);
      const branch=shift(joint,dir,.977*s,1.08*s);
      stalk(joint,fork,.136*s,'#6c513e');
      stalk(fork,branch,.097*s,'#77573c');
      if(j===0) strand(t=>shift(branch,dir,Math.sin(t*6)*.11,-.91*t),7,dir,.69);
    }
    const trunk=new V(x,.18,z);
    strand(t=>shift(trunk,t*7+a,.267*s+.028,t*1.93*s),13,a,.837);
    fernSpray(shift(trunk,a,.18,.843),.492);
    if(palm) {
      // 棕櫚的葉痕，環節上點綴附生蘭。
      for(let j=0;j<8;j++) {
        const p=new V(x,.781+j*.231,z), r=.226-j*.005;
        for(let i=0;i<10;i++) {
          const a=i*PI/5, b=a+PI/5;
          quad(shift(p,a,r),shift(p,b,r),shift(p,b,r,.021),shift(p,a,r,.021),'#695d48','#c0a678');
        }
      }
      const n=shift(trunk,a,.187,1.105);
      blooms(n,.81);
      for(let i=0;i<6;i++) leafBlade(n,a+i-2,.281+rand()*.258,i%4);
    }
  }
  // 植槽覆土和落葉之間露出一點溪石，沿著窗沿散布。
  for(let j=0;j<89;j++) {
    const u=(rand()-.5)*(side?12.18:9.66), r=6.56+.438*rand(), p=start(r,u);
    const a=rand()*PI, s=.037+rand()*.067;
    const front=shift(p,a,s), back=shift(p,a,-s);
    const peak=shift(p,a,0,s*.64);
    const tone=j%4===0?'#8f9c52':j%3?'#958578':'#b6ab94';
    for(const dir of [-1,1]) {
      const b=edge(p,a,s*.62*dir);
      tri(front,b,peak,'#655747',tone,tone);
      tri(back,b,peak,'#716553',tone,tone);
    }
  }
  // 低處的小花和從上層遮陽板垂下的藤葉。
  for(const u of [-4.36,-2.74,.215,3.53]) {
    blooms(start(6.905,u),.663+rand()*.35);
    const a=side>0?0:side<0?PI:-half;
    const n=start(6.122,u,side===0?2.91:2.74);
    const lean=rand()*.32;
    strand(t=>shift(n,a,lean*t,-(.62+lean)*t,.053*Math.sin(t*6)),7,a,.617);
    strand(t=>shift(n,a,t*1.874,t*(3.954-n.y)-Math.sin(t*PI)*.139),11,a,.556);
  }
  mk(geometry(),botanic,0,0,0,{cast:false});
}

// 以校園行道樹的樹幹和共用樹冠為底。樹枝向不同窗面伸展，冠下保留透光處。
function courtyardCanopy(tree,crown) {
  const {tri,quad,shift,edge,stalk,geometry}=botanicalMesh();
  const rand=rng(195405), V=THREE.Vector3;
  const origin=new V(.36,-.55,.88);
  const trunk=tree.children[0].clone();
  trunk.position.copy(origin); trunk.position.y+=1.335;
  trunk.scale.set(1.54,1.027,1.53);
  scene.add(trunk);
  // 落在草地上的樹影和碎光一起畫在底面，避免即時陰影和重疊的透明面。
  const turf=surface(canvasTex(512,512,g=>{
    const rand=rng(518);
    const patch=(x,y,w,h,angle,c)=>{
      g.fillStyle=c; g.beginPath(); g.ellipse(x,y,w,h,angle,0,2*PI); g.fill();
    };
    g.fillStyle='#7b9a52'; g.fillRect(0,0,512,512);
    const cx=256+origin.x*32, cy=256+origin.z*32;
    for(let i=0;i<270;i++) {
      const a=i*2.4,r=112*Math.sqrt(rand());
      const x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r;
      patch(x,y,11+rand()*33,7+rand()*17,a,r>72?'#638c48':'#507c46');
    }
    for(let i=0;i<70;i++) {
      const a=i*2.4,r=62*Math.sqrt(rand());
      patch(cx+Math.cos(a)*r,cy+Math.sin(a)*r,17,7+rand()*10,a,r>48?'#467447':'#34553b');
    }
    for(let i=0;i<2400;i++) {
      const x=rand()*512,y=rand()*512;
      const c=Math.hypot(x-cx,y-cy)>71&&i%2===0?'#acce63':'#588244';
      patch(x,y,2+rand()*4,.75+rand(),i*2.4,c);
    }
    // 樹冠間歇透下的不規則日照。
    for(let i=0;i<67;i++) {
      const a=i*2.4,r=55+rand()*96;
      for(let j=0;j<6;j++)
        patch(cx+Math.cos(a)*r+rand()*16,cy+Math.sin(a)*r+rand()*9,1+rand()*6,1+rand()*3,-.39,j%2?'#94b84e':'#b0c85b');
    }
  }));
  flat(16,16,turf,0,origin.y,0);
  // 用漸細的多角截面接合分叉，內凹處偏深，樹皮凸紋沿幹扭轉。
  function limb(path,radii,segments=7) {
    const radial=new V(), normal=new V(), dir=new V();
    const phase=rand()*6, wood=['#704639','#845d41','#90684a','#664336','#84583c'];
    let prev;
    path.forEach((p,i)=>{
      dir.subVectors(path[Math.min(i+1,path.length-1)],path[Math.max(i-1,0)]).normalize();
      if(i===0) radial.set(Math.cos(phase),0,Math.sin(phase));
      normal.crossVectors(dir,radial).normalize();
      radial.crossVectors(normal,dir).normalize();
      const ring=[];
      for(let j=0;j<segments;j++) {
        const a=j*2*PI/segments+.13*i, r=radii[i]*(j%2?.939:1.05);
        ring.push(p.clone().addScaledVector(radial,Math.cos(a)*r).addScaledVector(normal,Math.sin(a)*r));
      }
      if(prev) for(let j=0;j<segments;j++) {
        const next=(j+1)%segments;
        quad(prev[j],prev[next],ring[next],ring[j],wood[j%5],wood[(j+1)%5]);
      }
      prev=ring;
    });
  }
  for(let i=0;i<11;i++) {
    const a=i*2.4, p=(r,y,t=0)=>shift(origin,a,r,y,t);
    const length=.871+rand()*1.165, sweep=rand()-.5;
    limb([p(length,-.051,sweep),p(.44+length*.219,.143+rand()*.21,sweep*.39),
      p(.426,.59+rand()*.371),p(.359,1.036+rand()*.37,-.079),
      p(.311,1.712+rand()*.441),p(.231,2.43,.185)],[.034,.181,.148,.111,.085,.054],5);
    if(i%3===1) limb([p(.562,.351),p(.817,.133,-.133),p(1.277,-.066,-.337)],[.111,.087,.021],5);
  }
  const fork=shift(origin,0,0,2.075);
  limb([shift(origin,0,0,1.28),fork,shift(fork,.81,.13,.63),shift(fork,-1.48,.298,1.44),shift(fork,-1.23,.528,2.557)],
    [.384,.415,.334,.213,.101],11);
  // 遠看是幾層寬扁的樹冠。靠近窗時，外緣能分辨一簇簇折葉和細枝。
  const palettes=[
    ['#1e5146','#418047','#92bf47'],['#245740','#548f41','#cadb57'],
    ['#124c45','#267353','#78b967'],['#275d3e','#78ab44','#e2de6a'],
  ];
  function spray(p,a,r,hue) {
    const [shadow,body,sun]=palettes[hue];
    const tip=shift(p,a,r,r*(.23-.77*rand()));
    for(let k=0;k<5;k++) {
      const u=k/5, node=p.clone().lerp(tip,u);
      const b=a+(k===4?0:(k%2?1:-1)*(.55+rand()*.575)), len=r*(.66-.058*k);
      const ridge=shift(node,b,len*.49,len*.15);
      const end=shift(node,b,len,.03-rand()*len*.502);
      for(const d of [-1,1]) {
        const outer=shift(ridge,b,0,-len*.154,d*len*.295);
        tri(node,outer,ridge,shadow,body,d===1?body:sun);
        tri(ridge,outer,end,body,body,sun);
      }
    }
    stalk(p,tip,.011,body);
  }
  function tuft(p,a,r,i) {
    const core=mk(crown.geometry,crown.material,p.x,p.y,p.z,{cast:false});
    core.scale.set(r,r*.546,r*.937); core.rotation.set(.15,a,.17*Math.sin(a));
    for(let j=0;j<16;j++) {
      const dir=a+2.4*j;
      const t=shift(p,dir,r*(.61+rand()*.226),r*(rand()*.455-.305));
      stalk(p,t,.026,'#335537');
      spray(t,dir,r*(.25+rand()*.304),(j+i)%4);
      if(j%4===0) {
        // 低處的小葉簇打散大片折面，留出一道深色葉背。
        const low=shift(t,dir,r*.136,-r*.193);
        const cluster=mk(crown.geometry,crown.material,low.x,low.y,low.z,{cast:false});
        cluster.scale.set(.356*r,.229*r,.299*r); cluster.rotation.y=dir;
        spray(low,dir,r*.316,j%3);
      }
    }
  }
  const limbs=[
    // 方位、展幅、高度、葉簇半徑。兩個較低的側枝從窗框下露出。
    [1.55,2.637,2.46,1.19],[-1.29,2.43,2.81,1.242],[2.88,2.46,2.71,1.126],
    [-2.167,2.79,3.35,1.52],[.395,1.853,3.37,1.42],[2.22,1.94,3.73,1.536],
    [-.627,1.68,4.12,1.44],[1.67,1.051,4.55,1.336],[-1.57,.672,4.86,1.556],
  ];
  for(const [i,[a,length,y,r]] of limbs.entries()) {
    const root=shift(fork,0,0,.217*i-.26);
    const step=shift(root,a,length*.258,(y-root.y)*.48,(i%2?.215:-.189));
    const bend=shift(root,a,length*.62,(y-root.y)*.596,-.111);
    const end=shift(root,a,length,y-root.y);
    limb([root,step,bend,end],[.221,.151,.109,.034]);
    tuft(end,a,r,i);
    for(const d of [-1,1]) {
      const tip=shift(bend,a+d*.705,r*.825,d===1?.117:.545);
      limb([bend,shift(bend,a+d*.882,r*.35,.211),tip],[.083,.046,.019],5);
      tuft(tip,a+d*.794,r*(d<0?.62:.53),i);
    }
    if(i<5) {
      // 小枝上的氣根與攀援嫩芽。枝條和藤葉的長度刻意錯開。
      for(let j=0;j<3;j++) {
        const p=bend.clone().lerp(end,.326+j*.22), h=.5+.936*rand();
        let prev=p;
        for(let n=1;n<=7;n++) {
          const q=shift(p,a,Math.sin(n*.936)*.032,-n*h/7,.048*Math.sin(n*.82+j));
          stalk(prev,q,.017-.001*n,j===0?'#875c3e':'#5e783f');
          if(j&&n%2) spray(q,a+(n%3?1:-1),.159+rand()*.122,n%4);
          prev=q;
        }
      }
    }
  }
  // 周邊樹冠的下緣也有向光的小葉。由遊戲樹冠的縮放及角度求出每叢的實際位置。
  for(const [x,z,s,fan] of courtyardTrees.flat()) {
    if(fan) continue;
    const turn=x*.7+z*1.3;
    const scale=s/tree.children[0].scale.y;
    for(const part of tree.children.slice(1,4)) {
      const center=part.position.clone().multiplyScalar(scale).applyAxisAngle(new V(0,1,0),turn);
      center.add(new V(x,origin.y,z));
      const r=part.scale.x*scale;
      for(let j=0;j<7;j++) {
        const a=j*2.4+turn;
        const t=shift(center,a,r*.686,-r*(.26+.28*rand()));
        const m=mk(crown.geometry,crown.material,t.x,t.y,t.z,{cast:false});
        m.scale.set(.353*r,.254*r,.439*r); m.rotation.y=a;
        spray(t,a,r*.371,j%4);
      }
    }
  }
  // 由樹根往外，先是貼地苔石，再到較高的葉叢。朝玻璃開一小段缺口。
  const stoneColors=['#626d58','#83876c','#a8a286','#516b49','#718e47'];
  for(let i=0;i<48;i++) {
    const a=i*2.4,r=.72+rand()*1.81, size=.117+rand()*.336;
    const p=shift(origin,a,r,.03);
    const stone=mk(i%5?ovalLeaf:SPH,toon(stoneColors[i%5]),p.x,p.y,p.z,{cast:false});
    stone.scale.set(size,size*(.39+rand()*.436),size*.796);
    stone.rotation.set(.22*rand(),a,rand()*.19);
    if(i%3===0) {
      const moss=mk(ovalLeaf,toon('#749747'),p.x,p.y+size*.375,p.z,{cast:false});
      moss.rotation.y=a;
      moss.scale.set(size*.851,size*.372,size*.786);
    }
  }
  for(let i=0;i<53;i++) {
    const a=i*2.4, r=.694+rand()*2.356;
    const p=shift(origin,a,r,.038), s=(.252+rand()*.39)*(Math.cos(a-.15)>.9?.56:1);
    for(let j=0;j<6;j++) {
      const b=a+j*2.4, h=s*(.674+rand()*.363), w=h*(.124+rand()*.115);
      const bend=shift(p,b,h*.423,h*.722), end=shift(p,b,h*.81,h*(.32+rand()*.69));
      const [shade,mid,sun]=palettes[(i+j)%4];
      for(const d of [-1,1]) {
        const rim=shift(bend,b,0,-w*.44,d*w);
        tri(p,rim,bend,shade,mid,sun);
        tri(bend,rim,end,sun,mid,sun);
      }
    }
    if(i%3===0) for(let j=0;j<4;j++) {
      const bud=shift(p,a+j*2.399,.134,s*(.92+rand()*.413));
      stalk(p,bud,.009,'#73913e');
      for(let k=0;k<5;k++) {
        const b=k*PI*.4;
        tri(bud,shift(bud,b,.085,.052,-.047),shift(bud,b,.073,.054,.047),'#ffc544',j%2?'#ffcc66':'#fff4c6','#fff4ce');
      }
    }
  }
  // 粗幹凹處的附生小花，花瓣從暖橘的喉部摺向乳白邊緣。
  for(const [a,h] of [[.765,1.48],[-.681,1.04],[2.49,1.364],[.142,2.095]]) {
    const node=shift(origin,a,.356,h+.55);
    for(let j=0;j<9;j++) spray(node,a+j*2.4,.385+rand()*.266,j%4);
    for(let j=-1;j<=1;j++) {
      const az=a+j*.87;
      let prev=node;
      for(let m=1;m<=5;m++) {
        const p=shift(node,az,m*.124,Math.sin(m*.485)*.421-.099*j*j);
        stalk(prev,p,.011,'#659341');
        if(m>=2) {
          const angle=az+(m%2?.45:-.45);
          const r=.133-m*.011;
          for(let k=0;k<5;k++) {
            const u=k*PI*.4;
            const tip=shift(p,angle,.024,r*Math.cos(u),r*Math.sin(u));
            const petal=d=>shift(p,angle,.048,r*.694*Math.cos(u+d),r*.694*Math.sin(u+d));
            const col=k===3?'#e45a4a':'#ffb883';
            tri(p,petal(-.5),tip,'#e68039',col,'#fffcd3');
            tri(p,tip,petal(.5),'#ffae31','#fffcd3','#fff6db');
          }
        }
        prev=p;
      }
    }
  }
  mk(geometry(),botanic,0,0,0,{cast:false});
}

// 從三側的一樓玻璃都看得到天井。沿用總圖外觀的淺色遮陽板和分層窗帶。
function buildCourtyard(foliage) {
  const ground=-.55, rand=rng(1977);
  const soil=surface(canvasTex(256,256,g=>{
    const grain=rng(114);
    g.fillStyle='#564137'; g.fillRect(0,0,256,256);
    for(let i=0;i<2600;i++) {
      g.fillStyle=['#795944','#423729','#615034','#45412f','#907557'][i%5];
      g.beginPath();g.ellipse(grain()*256,grain()*256,1+grain()*4,.64+grain()*1.87,grain()*PI,0,2*PI);g.fill();
    }
  }));
  for(let side=0;side<4;side++) {
    const yaw=side*half, cs=Math.cos(yaw), sn=Math.sin(yaw);
    function band(u,y,r,w,h,d,c) {
      block(u*cs+r*sn,y,r*cs-u*sn,w,h,d,c).rotation.y=yaw;
    }
    band(0,ground/2,8,16,-ground,.2,sand);
    band(0,H+7.4,8.15,16.4,14.8,.26,metal);
    for(let floor=0;floor<4;floor++) {
      const y=H+3.7*floor;
      band(0,y+.6,8,16.2,1.2,.24,sand);
      band(0,y+2.12,7.98,16.1,.075,.1,milk);
      band(0,y+3.4,7.97,16.2,.6,.25,milk);
    }
    for(let i=-8;i<=8;i+=2) band(i,H+7.4,7.94,.18,14.8,.44,milk);
  }

  // 新版校園沒有舊行道樹清單。用預覽取樣的第一棵樹（Ｘ為負四十二）和扇葉棕櫚，
  // 各自固定樹形，沿用網格與材質，不登記戶外碰撞、淡出或搖擺。
  const crown=foliage?.find(f=>f.collider && f.parts.length===4)?.parts[0]
    ??treeModel(-42,.95,1,rng(1977)).parts[0];
  const tree=crown.parent;
  courtyardCanopy(tree,crown);
  const palm=foliage?.find(f=>f.collider && f.parts.length===13)?.parts[0].parent.parent.parent
    ??palmModel(4.3,true,rng(1978)).group;
  function plantTree(x,z,s,y=ground,model=tree) {
    const group=model.clone();
    group.position.set(x,y,z);
    group.rotation.y=x*.7+z*1.3;
    group.scale.setScalar(s/model.children[0].scale.y);
    scene.add(group);
  }
  function bush(x,y,z,r,h) {
    const m=mk(crown.geometry,crown.material,x,y+h*.48,z);
    m.rotation.y=rand()*2*PI;
    m.scale.set(r,h*.85,r*.88);
  }
  const leaves=gardenLeaves(), green=toon('#f4f4ee',{vertexColors:true});
  function fern(x,z,s,y=ground) {
    const m=mk(leaves,green,x,y,z);
    m.rotation.y=rand()*2*PI;
    m.scale.set(s*.8,s,s*.8);
  }
  // 扇葉棕櫚退到窗柱旁，讓出中間兩扇玻璃的視線。
  for(const [x,z,s,fan] of courtyardTrees.flat()) {
    plantTree(x,z,s,ground,fan?palm:tree);
    const shade=mk(baseDisc,toon('#536e40'),x,ground+.009,z,{cast:false});
    shade.rotation.x=-half; shade.scale.set(2.03*s,1.56*s,1);
    for(let i=0;i<5;i++) {
      const a=i*2.4, r=.69+rand()*.68;
      const u=x+r*Math.sin(a), v=z+r*Math.cos(a);
      bush(u,ground,v,.49+rand()*.45,.31+rand()*.83);
      fern(u+.3,v-.26,1.1+rand()*1.32);
    }
  }
  // 玻璃前的長植栽槽，以高低不同的灌木與折葉交錯種植。
  for(const side of [-1,0,1]) {
    windowGarden(side);
    const x=side*6.16, z=side?0:-6.16;
    const w=side?1.96:10.3, d=side?12.8:1.96;
    block(x,ground+.24,z,w,.48,d,sand,.018);
    block(x,ground+.485,z,w-.19,.02,d-.19,soil);
    const count=side?13:10;
    for(let i=0;i<count;i++) {
      const u=i-(count-1)/2, s=rand();
      const gap=u>=0&&u<=3, offset=gap?5.54:5.92;
      const bx=side?side*offset:u, bz=side?u:-offset;
      bush(bx,-.06,bz,.443+rand()*.246,(.27+.491*s+(i%4===0?.16:0))*(gap?.61:1));
      fern(bx+.68*side,bz-(side?0:.68),.97+rand()*.59,-.06);
    }
  }
  // 書房後窗外，樹根隨館外地面下降。近樹和後排錯開。
  const lawn=-2.6;
  flat(64,20,'#728944',0,lawn,-35);
  for(const [x,z,s] of [
    [-15,-36,2.34],[-6,-30,1.43],[2,-34,2.18],[8,-29,1.31],[15,-32,1.85],[22,-36,2.62],
    [-18,-27,1.54],[-22,-37,2.34],
  ]) plantTree(x,z,s,lawn);

  // 低層林冠沿草坪後緣錯落，讓從桌邊向下望的視線接上後山。
  for(let i=-8;i<=8;i++) {
    const m=mk(ovalLeaf,toon('#418550'),i*4,lawn+.5,-40-rand()*3);
    m.scale.set(4.2,4.1+rand()*2.15,3.7);
    m.rotation.y=rand()*PI;
  }
  for(const [x,z,h] of [[-22,-58,13],[2,-54,10],[24,-61,16]]) {
    mk(SPH,toon('#6fa892'),x,lawn,z).scale.set(23,h,13);
  }
}

// 沿中庭的兩條走廊。左邊是校史展，右邊是通往書房的木柵四詠詩牆。
function gallery(views) {
  floor(6,16,woodFloor,11,.004,0);
  wall(14,0,.18,16);
  solid(11,3.5,0,6,.24,16,ink);
  block(11,3.713,-8,6,.785,.177,ink);
  // 字牆從黑頂連到懸空踢腳，木肋在牆面後方，僅從下緣透出暖光。
  for(const [i,{geo,material}] of poemWall.entries())
    face(13.721,1.86,1.28+i*4.48,4.48,3.06,material,-half,geo);
  for(const z of [-.955,7.99]) block(13.813,1.86,z,.183,3.061,.018,'#ddd5c6');
  face(13.72,1.86,-5.92,3.98,3.06,art,-half,leafPanel);
  for(const [a,b] of [[-8,-3.92],[-.96,8]]) {
    const z=(a+b)/2;
    block(13.876,.178,z,.039,.303,b-a,cove);
    block(13.81,.047,z,.225,.074,b-a,'#b38a61');
    block(13.76,.017,z,.142,.024,b-a,light);
    for(let p=a+.042;p<b;p+=.221) block(13.79,.207,p,.182,.247,.026,'#e2ae6f');
    flat(.83,b-a,oakLight,13.28,.008,z);
  }
  for(const z of [-6,-2,2,6]) {
    windows(8,z,4,half,.293,3.298,2);
    block(8.23,2,z-1.97,.41,4,.24,sand,.015);
    for(const dz of [-.943,.943]) {
      const drape=z===-6?1.1:z===6?1.17:dz<0?.383:.218;
      face(8.178,3.22-drape/2,z+dz,1.813,drape,frost,half);
      block(8.19,3.22-drape,z+dz,.04,.039,1.819,sand);
    }
    block(8.654,.163,z,.872,.296,3.95,cedar,.009);
    block(9.092,.111,z,.015,.03,3.9,light);
    flat(.616,3.995,oakLight,9.409,.008,z).rotation.z=PI;
    for(const dz of [-1,-.19,.62]) block(8.65,.348,z+dz,.73,.084,.796,walnut,.009);
    block(8.688,.373,z+1.398,.78,.166,.644,oak,.009);
    cylinder(8.69,.682,z+1.4,.022,.462,ink,tube);
    cylinder(8.69,.906,z+1.4,.161,.218,light);
    if(z!==-6) {
      base(10.31,z,.742,2.107);
      for(const a of [-.196,.196]) for(const b of [-.847,.847])
        block(10.31+a,.155,z+b,.034,.312,.032,ink);
      block(10.31,.27,z,.53,.072,1.95,ink,.008);
      block(10.31,.353,z,.592,.127,2.017,'#c8a589',.012);
      box(10.31,z,.61,2.027);
    }
  }
  box(8.63,0,1.02,16);
  for(const x of [9.65,12.85]) {
    block(x,3.343,0,.083,.097,16,ink);
    for(let i=-7;i<8;i+=2) {
      cylinder(x,3.18,i,.09,.227,ink,tube);
      cylinder(x,3.059,i,.075,.029,light,tube);
    }
  }
  for(const z of [-3.163,-1.729]) {
    block(13.818,1.257,z,.135,2.517,1.382,walnut,.009);
    block(13.737,1.194,z,.05,2.384,1.179,oak);
    block(13.691,1.639,z,.05,.835,.489,metal);
    block(13.647,.979,z+.42,.075,.05,.235,steel);
  }
  label('洗手間',13.74,2.842,-2.42,1.54,-half);
  plant(9,-7.48,.83);
  floor(5,32,stoneFloor,-10.5,.003,3);
  solid(-10.5,H+.1,3,5,.2,32,milk);
  wall(-13,3,.2,32); wall(-8,-10.5,.18,5);
  wall(-10.5,-13,5,.18); wall(-10.5,19,5,.18);
  for (let i=0;i<5;i++) {
    const z=15-i*5.75;
    block(-10.5,3.99,z,3.9,.09,.26,light);
    block(-12.83,1.7,z,.13,1.72,3.08,walnut,.012);
    if(i<4) face(-12.751,1.7,z,2.94,1.61,views[i],half);
    else historyPhoto(0,-12.751,1.7,z,2.94,1.61,half);
    for(const u of [-1,1]) block(-12.755,1.698,z+u*1.491,.025,1.609,.025,caramel);
    block(-12.758,.773,z,.041,.068,2.92,oak,.003);
    if(i===0) label('校史展廊',-12.76,2.86,z,2.16,half);
    if(i>0) windows(-8,6-(i-1)*4,4,-half,.644,3.78,3);
    if(i%2===0) plant(-12.368,z-2.47,.912);
  }
  block(-10.5,1.32,-12.82,3.8,2.64,.24,walnut,.02);
  for(const x of [-11.35,-9.65]) block(x,1.48,-12.68,1.59,2.08,.07,metal,.006);
  label('孫中山紀念圖書館',-10.5,3,-12.71,4.35);
  plant(-12.46,-12.25,1.2);
  block(-8,3.18,17.33,.24,1.67,3.22,milk,.019);
  label('校史展廊',-7.83,2.79,17.33,1.95,half);
  for(const z of [16.08,18.48]) {
    block(-7.908,1.182,z,.044,2.336,.558,glass);
    block(-7.908,1.182,z,.071,.078,.57,silver);
    box(-7.908,z,.095,.55);
  }
  for(const z of [15.86,18.7]) block(-8,1.51,z,.26,3.02,.14,metal,.011);
}

// 館內告示、借書機螢幕及電梯樓層燈號共用圖集。
const stationery=basic({map:canvasTex(1024,512,g=>{
  const palette=['#237e86','#d35642','#263f68','#e39b44'];
  for(let i=0;i<4;i++) {
    const x=i*160;
    g.fillStyle='#fff9e9'; g.fillRect(x,0,160,224);
    g.fillStyle=palette[i]; g.fillRect(x+6,6,148,48);
    g.font='bold 24px "Noto Sans TC",sans-serif'; g.fillStyle='#fff';
    g.fillText(['入館須知','開館時間','借還書','活動資訊'][i],x+20,39);
    g.fillStyle='#eddfbf'; g.fillRect(x+14,67,132,67);
    g.fillStyle=palette[i];
    if(i===0) {
      g.fillRect(x+46,78,68,47); g.fillStyle='#fff9e9';
      g.fillRect(x+53,87,18,20); g.fillRect(x+77,87,29,6); g.fillRect(x+77,99,21,5);
    } else if(i===1) {
      g.beginPath(); g.arc(x+80,100,29,0,PI*2); g.fill();
      g.strokeStyle='#fff9e9'; g.lineWidth=5; g.beginPath(); g.moveTo(x+80,80);
      g.lineTo(x+80,100); g.lineTo(x+93,109); g.stroke();
    } else if(i===2) {
      for(let j=0;j<3;j++) {
        const u=x+36+j*3, v=74+j*16;
        g.fillStyle=palette[(i+j)%4]; g.fillRect(u,v,83,15);
        g.fillStyle='#fff9e9'; g.fillRect(u+9,v+3,74,9);
      }
    } else {
      for(let j=0;j<4;j++) for(let d=0;d<2;d++) {
        g.fillStyle=palette[(j+d)%4]; g.fillRect(x+26+j*28,79+d*23,24,19);
      }
    }
    g.fillStyle='#34435c'; g.font='bold 17px "Noto Sans TC",sans-serif';
    g.fillText(['請刷證入館','請見館方公告','流通櫃台辦理','校史時光旅行'][i],x+18,162);
    g.fillStyle='#7a7871';
    for(let j=0;j<4;j++) g.fillRect(x+17,174+j*9,j%3===2?98:125,3);
  }
  g.fillStyle='#202535'; g.fillRect(640,0,192,224);
  g.font='bold 134px Arial'; g.fillStyle='#ffcc68'; g.fillText('1',735,162);
  g.beginPath(); g.moveTo(664,118); g.lineTo(698,66); g.lineTo(732,118); g.fill();
  g.fillStyle='#b59555'; g.fillRect(832,0,192,224);
  g.fillStyle='#fff6cd'; g.fillText('1',889,161);
  g.fillStyle='#edf8fd'; g.fillRect(0,224,512,288);
  g.fillStyle='#235b71'; g.fillRect(0,224,512,55);
  g.font='bold 28px "Noto Sans TC",sans-serif'; g.fillStyle='#fff';
  g.fillText('國立政治大學圖書館',18,262);
  for(let i=0;i<4;i++) {
    g.fillStyle=palette[i]; g.fillRect(18,298+47*i,98,42);
    g.fillStyle='#c1d6db'; g.fillRect(135,304+47*i,350-i*24,13);
    g.fillRect(135,323+47*i,289+i*10,8);
  }
  g.fillStyle='#fffcf2'; g.fillRect(512,224,512,288);
  g.fillStyle='#bf493e'; g.fillRect(512,224,512,64);
  g.font='bold 30px "Noto Sans TC",sans-serif'; g.fillStyle='#fff'; g.fillText('NCCU LIBRARY',545,267);
  g.font='bold 73px "Noto Sans TC",sans-serif'; g.fillStyle='#3d3541';
  g.fillText('流通櫃台',623,388);
  g.font='bold 32px Arial'; g.fillText('Circulation Desk',647,451);
})});
const notices=[0,1,2,3].map(i=>crop(i*160+2,2,156,220));
const led=crop(643,3,186,218), number=crop(835,3,186,218);
const screen=crop(3,227,506,282), deskSign=crop(515,227,506,282);
const silver='#b7c4cd', steel='#637184', leather='#543637', caramel=maple;
const glass=toon('#cfe6ef',{transparent:true,opacity:.29,depthWrite:false});
const frost=basic({color:'#fff9ed',transparent:true,opacity:.6,depthWrite:false});
// 螢幕、鍵盤、機身標籤和牆面操作說明共用圖集，鍵帽不用逐顆建模。
const equipment=basic({map:canvasTex(1024,512,g=>{
  function fill(color,x,y,w,h) {
    g.fillStyle=color; g.fillRect(x,y,w,h);
  }
  function text(str,x,y,size,color='#fff') {
    g.fillStyle=color; g.font='bold '+size+'px "Noto Sans TC",sans-serif';
    g.fillText(str,x,y);
  }
  const blue='#18458b', white='#f9f9f0', black='#1d202a';
  const sky=g.createLinearGradient(0,0,360,282);
  sky.addColorStop(0,'#103870'); sky.addColorStop(1,'#327fac');
  fill(sky,0,0,512,288);
  fill('#143669',0,0,512,48);
  text('國立政治大學圖書館',19,32,20);
  text('NCCU  LIBRARY',340,31,16,'#a9d9ec');
  text('館藏查詢',180,119,37);
  fill(white,48,145,342,46); fill('#f2bf57',390,145,74,46);
  text('輸入書名、作者或關鍵字',64,175,17,'#727e96');
  text('查詢',409,175,18,blue);
  text('進階查詢　　　電子資源　　　個人書房',94,232,17,'#daedff');
  fill('#143669',0,266,512,22);
  for(let i=0;i<5;i++) fill([teal,gold,white,red,metal][i],9+i*20,271,12,12);
  for(const i of [0,1]) {
    const x=512+i*256, c=i?blue:teal;
    fill(white,x,0,256,288); fill(c,x,0,256,59);
    text(i?'電腦使用須知':'影印與列印',x+26,40,27);
    const lines=i?['查詢館藏','取閱電子資源','離開前請登出']:['放置文件','選擇紙張大小','感應付款'];
    for(let j=0;j<3;j++) {
      const y=77+j*61;
      fill(c,x+17,y,33,33); text(String(j+1),x+27,y+25,23);
      text(lines[j],x+61,y+24,21,'#343950');
      fill('#bccbd3',x+16,y+46,222,2);
    }
    text('NCCU  LIBRARY',x+70,279,14,c);
  }
  fill(black,0,288,512,166);
  const keys=[' 1234567890-=',' QWERTYUIOP[]',' ASDFGHJKL;',' ZXCVBNM,./'];
  for(let j=0;j<6;j++) {
    const y=294+26*j;
    for(let i=0;i<21;i++) {
      if(j===5 && i>2 && i<9) continue;
      if(i===14 && j>0 && j<4) continue;
      const x=6+i*24, w=j===5 && i===2?166:21;
      fill(j+i===0?'#cb695d':'#515b68',x,y,w,21);
      fill('#78818b',x,y,w,2);
      const glyph=i<13?keys[j-1]?.[i]:i>16 && i<20 && j>0 && j<4?String(10-3*j+i-17):'';
      if(glyph) text(glyph,x+5,y+16,12);
    }
  }
  for(let i=0;i<3;i++) {
    fill(blue,96*i,454,96,58);
    text('0'+(i+1),96*i+23,499,43);
  }
  fill(white,288,454,224,58); text('A4',301,497,39,black);
  text('XEROX',372,496,33,'#bd3a36');
  fill('#14365c',512,288,256,224);
  text('感應扣款',555,344,36);
  fill('#6ac4cc',547,366,96,68); fill('#28527a',547,378,96,14);
  for(let i=0;i<3;i++) {
    g.strokeStyle=white; g.lineWidth=6; g.beginPath();
    g.arc(642,401,31+i*19,-.76,.76); g.stroke();
  }
  text('請將卡片放在感應區',544,485,21);
  fill('#dde9ef',768,288,256,224);
  fill('#355373',768,288,256,49); text('功能選擇',787,322,24);
  for(let i=0;i<4;i++) {
    const x=780+i%2*118, y=i<2?348:426;
    fill([blue,teal,'#637e9f','#b4654a'][i],x,y,110,70);
    text(['影印','列印','掃描','設定'][i],x+27,y+44,26);
  }
})});
const displayUI=crop(3,3,506,282), keycaps=crop(2,290,508,161);
const copyGuide=crop(515,3,250,282), pcGuide=crop(771,3,250,282);
const paymentUI=crop(515,291,250,218), copierUI=crop(771,291,250,218);
const deskNumbers=[0,1,2].map(i=>crop(i*96+3,457,90,52));
const paperSize=crop(290,457,70,52), xerox=crop(365,457,144,52);
const graphite='#22242f';
function cord(points,r=.005) {
  const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(path,12,r,4,false);
}
const mouseCord=cord([[.226,.018,.164],[.227,.009,.108],[.16,.008,.106],[.142,.008,-.004],[.04,.009,-.071]]);
function keyboard(x,y,z,yaw) {
  block(x,y+.013,z,.402,.026,.144,graphite,.003).rotation.y=yaw;
  const keys=mk(keycaps,equipment,x,y+.027,z);
  keys.rotation.set(-half,yaw,0,'YXZ'); keys.scale.set(.395,.133,1);
}
function monitor(x,z,yaw,y=.79) {
  const s=Math.sin(yaw), c=Math.cos(yaw);
  function part(u,h,v,w,t,d,color,out) {
    block(x+u*c+v*s,y+h,z-u*s+v*c,w,t,d,color,out).rotation.y=yaw;
  }
  part(0,.013,0,.25,.026,.154,graphite,.004);
  part(0,.145,-.026,.05,.263,.041,steel);
  part(0,.291,-.029,.236,.148,.055,graphite);
  part(0,.327,0,.509,.31,.034,graphite,.005);
  part(0,.185,.017,.502,.021,.004,ink);
  part(.222,.184,.021,.014,.005,.004,mint);
  face(x+.018*s,y+.334,z+.018*c,.485,.271,equipment,yaw,displayUI);
  keyboard(x+.231*s-.068*c,y,z+.231*c+.068*s,yaw);
  part(.226,.003,.222,.151,.006,.18,steel);
  const mouse=mk(SPH,toon(graphite),x+.226*c+.222*s,y+.018,z-.226*s+.222*c);
  mouse.scale.set(.035,.023,.057); mouse.rotation.y=yaw;
  part(.226,.039,.204,.009,.007,.021,silver);
  mk(mouseCord,toon(graphite),x,y,z).rotation.y=yaw;
}
function stack(x,y,z) {
  for(let j=0;j<3;j++) {
    block(x,y+j*.05+.02,z,.29,.042,.203,[red,teal,gold][j],.004).rotation.y=j*.17;
    block(x,y+j*.05+.02,z,.291,.025,.205,milk).rotation.y=j*.17;
  }
}

// 從櫃台望向前室，畫面從左至右為辦公室、電梯、樓梯。梯間只在側牆設碰撞。
const stairX=9.29, startZ=19, rise=.175, tread=.235, steps=12;
export const onStairs=(x,z)=>Math.abs(x-stairX)<1.2 && z>=startZ && z<22.51;
const landing=startZ+steps*tread, top=rise*steps;
// 正門右手邊，繞過保全和沙發後進入電梯後方的下行梯間。
const lowerZ=23.453, lowerStep=.28, lowerRise=.16, lowerCount=11;
const lowerDepth=lowerCount*lowerRise, run=lowerCount*lowerStep;
function belt(x,y,z,w,yaw) {
  for(const s of [-1,1]) {
    const u=x+s*w/2*Math.cos(yaw), v=z-s*w/2*Math.sin(yaw);
    cylinder(u,y+.025,v,.154,.05,steel);
    cylinder(u,y+.062,v,.114,.024,silver);
    cylinder(u,y+.472,v,.034,.811,silver,tube);
    cylinder(u,y+.859,v,.063,.14,ink);
    cylinder(u,y+.937,v,.063,.021,silver);
  }
  block(x,y+.868,z,w,.095,.03,'#dc2e3c',.004).rotation.y=yaw;
  block(x,y+.906,z,w,.012,.034,'#ff7962').rotation.y=yaw;
  obbC(x,z,w/2+.066,.091,yaw);
}
function lowerFlight() {
  const z=lowerZ, start=8, end=12.63, x=(start+end)/2;
  const yaw=-half;
  block(x,3.479,z,4.66,.14,1.935,milk);
  block(x,3.374,z,1.28,.066,.252,light);
  for(const dz of [-.939,.939]) {
    if(dz<0) {
      block(x,-.037,z+dz,4.66,4.26,.14,milk);
      block(11.61,2.764,z+dz,2.043,1.593,.14,milk);
    } else block(x,.682,z+dz,4.66,5.52,.154,milk);
    boundary(x,z+dz,4.66,.154);
    const u=start+run/2;
    for(const offset of [.429,.893]) {
      block(u,offset-lowerDepth/2,z+dz*.811,Math.hypot(run,lowerDepth),.06,.067,offset>.6?walnut:steel,.005)
        .rotation.z=-Math.atan2(lowerRise,lowerStep);
      block(11.826,offset-lowerDepth,z+dz*.811,1.492,.062,.067,offset>.6?walnut:steel,.006);
    }
    for(let j=0;j<=lowerCount;j+=2) {
      const p=start+lowerStep*j;
      cylinder(p,.405-j*lowerRise,z+dz*.811,.027,.968,steel,tube);
      cylinder(p,.025-j*lowerRise,z+dz*.811,.054,.052,silver,tube);
    }
    box(x,z+dz*.811,4.66,.065);
  }
  block(end,.74,z,.157,5.72,1.93,sand);
  // 平台轉角的防火門與藍色樓層指示。
  block(end-.1,-.615,z,.086,2.29,1.573,steel,.008);
  for(const side of [-1,1]) {
    const pos=z+side*.377;
    block(end-.157,-.624,pos,.044,2.21,.738,'#8e9ca4',.005);
    block(end-.18,-.154,pos,.033,.54,.393,ink,.005);
    block(end-.2,-.154,pos,.016,.464,.317,'#506374');
    block(end-.221,-.741,pos,.069,.063,.594,silver,.003);
    const mx=start+run/2;
    block(mx,.223,z+side*.846,Math.hypot(run,lowerDepth),.147,.05,'#649299')
      .rotation.z=-Math.atan2(lowerRise,lowerStep);
    block(11.806,1.11-lowerDepth,z+side*.846,1.516,.147,.05,'#649299');
  }
  boundary(end,z,.16,1.91);
  block(11.848,-lowerDepth-.077,z,1.54,.154,1.769,'#b9b8b2');
  for(let i=0;i<lowerCount;i++) {
    const px=start+(i+.5)*lowerStep, y=-lowerRise*(i+1);
    block(px,y-.049,z,lowerStep,.202,1.754,'#878d99');
    block(px,y+.035,z,lowerStep+.008,.032,1.748,'#d5d3c6',.004);
    block(px+.092,y+.055,z,.039,.007,1.682,i===0||i===10?gold:steel);
  }
  block(start,2.473,z,.088,.305,1.754,steel,.004);
  block(start,3.068,z,.182,.879,1.93,milk);
  face(start-.052,2.473,z,1.179,.286,entryDecals,yaw,downstairs);
  block(end-.096,.918,z,.078,.401,.986,steel,.007);
  face(end-.141,.918,z,.957,.375,entryDecals,yaw,downstairs);
  for(const dz of [-.85,.85]) block(11.76,.596,z+dz,.652,.072,.047,light);
  belt(12.097,-lowerDepth,z,1.324,half);
}

function stairwell() {
  belt(9.287,0,18.549,2.113,0);
  for(const x of [8,10.56]) block(x,2.9,20.768,.18,5.8,3.536,milk);
  boundary(10.56,20.768,.18,3.536);
  block(stairX,3.911,22.511,2.6,3.777,.148,milk);
  boundary(stairX,22.511,2.6,.148);
  block(stairX,5.84,20.768,2.6,.18,3.601,milk);
  block(stairX,5.73,21.65,1.7,.07,.36,light);
  block(stairX,4.55,19.08,2.6,2.5,.15,milk);
  block(stairX,top/2,landing+.339,2.42,top,.678,'#aaaba8');
  block(stairX,3.407,22.4,1.681,.29,.068,walnut,.006);
  face(stairX,3.407,22.357,1.562,.24,type,PI,signs.get('閱覽區'));
  for(let i=0;i<steps;i++) {
    const z=startZ+i*tread, y=rise*(i+1);
    block(stairX,(y-.035)/2,z+tread/2,2.39,y-.035,tread,'#8c9099');
    block(stairX,y-.018,z+tread/2-.009,2.39,.036,tread+.018,'#d8d6c7',.004);
    block(stairX,y+.002,z+.032,2.31,.006,.046,i<3?gold:steel);
  }
  for(const x of [8.22,10.32]) {
    box(x,20.734,.065,3.47);
    cylinder(x,top+.46,22.373,.029,.92,steel,tube);
    for(let i=0;i<=steps;i+=2) {
      const z=startZ+.08+i*tread, y=Math.min(top,rise*(i+1));
      cylinder(x,y+.39,z,.028,.84,steel,tube);
      cylinder(x,y+.034,z,.068,.05,silver);
    }
    for(const y of [.45,.92]) {
      block(x,y+top/2,startZ+steps*tread/2,.078,.075,Math.hypot(steps*tread,top)+.063,y>.6?walnut:steel,.006)
        .rotation.x=-Math.atan2(rise,tread);
      block(x,y+top,landing+.302,.079,.075,.604,y>.6?walnut:steel,.005);
    }
  }
  block(11.73,1.67,19.14,2.32,3.34,.32,'#a3acb2',.013);
  for(const x of [10.596,12.854]) block(x,1.653,18.936,.071,3.305,.117,steel,.007);
  boundary(11.73,19.14,2.34,.39);
  block(11.73,1.2,18.95,1.77,2.4,.08,steel,.008);
  for(const s of [-1,1]) {
    const x=11.73+s*.406;
    block(x,1.16,18.90,.799,2.31,.029,silver,.003);
    block(x+.18*s,1.16,18.881,.031,2.298,.009,'#d1dde2');
    face(x,1.36,18.87,.23,.325,stationery,PI,notices[s===1?0:1]);
    block(11.73+s*.877,1.215,18.86,.096,2.43,.16,'#d8dfe1',.006);
    block(x,2.58,18.956,.798,.171,.036,'#c9ced2');
  }
  block(11.73,2.412,18.86,1.85,.087,.165,silver,.006);
  face(12.719,1.857,18.966,.148,.288,stationery,PI,led);
  face(11.73,2.99,18.97,.26,.295,stationery,PI,number);
  block(10.683,1.04,18.933,.143,.49,.059,steel,.007);
  for(const y of [.97,1.11]) cylinder(10.683,y,18.897,.044,.022,y>1?gold:milk).rotation.x=half;
  block(11.73,.014,18.77,1.87,.027,.22,metal);
  // 辦公室門退在牆後，隔出放書車的前室。
  floor(2,1.5,ashFloor,14,.005,19.75);
  wall(14,20.48,2.33,.17); wall(12.92,19.73,.17,1.5); wall(15.07,19.73,.18,1.5);
  block(14,2.96,19.63,2.3,.96,1.69,milk);
  block(14,1.18,20.34,1.58,2.36,.12,walnut,.01);
  boundary(14,20.24,1.65,.16);
  for(const x of [13.62,14.38]) {
    block(x,1.17,20.24,.72,2.29,.08,oak,.008);
    block(x,1.51,20.18,.56,1.13,.054,metal);
    block(x,1,20.126,.18,.05,.08,walnut);
  }
  block(14,2.755,18.743,1.32,.299,.084,red,.006);
  face(14,2.755,18.696,1.284,.271,type,PI,signs.get('典藏閱覽組'));
  for(const x of [13.08,14.94]) block(x,1.24,18.97,.095,2.48,.14,silver);
  for(const x of [13.05,13.74]) {
    block(x,.51,19.44,.04,.8,.4,steel);
    for(const z of [19.27,19.61]) cylinder(x,.066,z,.063,.05,ink,tube).rotation.z=half;
  }
  for(const y of [.18,.5,.81]) block(13.4,y,19.44,.73,.038,.39,silver);
  stack(13.24,.84,19.44); box(13.4,19.44,.74,.4);
}

function circulation(views) {
  floor(11,11,ashFloor,13.5,.005,13.5);
  solid(13.5,3.45,13.5,11,.3,11,milk);
  block(8,3.476,16.5,.181,.429,5,milk);
  wall(19,13.5,.2,11); wall(16.5,8,5,.2); wall(17,19,4,.2);
  for(let i=0;i<2;i++) {
    const inset=i*1.62;
    for(const x of [8.75+inset,18.25-inset]) block(x,3.266,13.5,.12,.074,9.5-2*inset,light);
    for(const z of [8.75+inset,18.25-inset]) block(13.5,3.265,z,9.5-2*inset,.074,.12,light);
  }
  for(const x of [9.59,12.08,14.92,17.41]) for(const z of [9.58,12,15,17.42]) {
    cylinder(x,3.275,z,.115,.06,silver);
    cylinder(x,3.24,z,.09,.026,light);
  }
  for(const z of [11.85,15.15]) for(let j=0;j<6;j++) block(13.5,3.287,z+j*.065,.98,.03,.035,steel);
  stairwell();
  // 影片十一分五十九秒，辦公門邊有黑框玻璃，後方才是流通檯。
  block(15.094,1.635,18.517,.073,3.27,.075,ink);
  block(15.094,3.175,13.354,.078,.081,10.298,ink);
  for(const z of [8.211,10.985]) block(15.094,1.635,z,.073,3.27,.071,ink);
  for(const [z,d] of [[9.598,2.776],[18.12,.806]]) {
    block(15.09,1.548,z,.045,3.103,d,glass);
    block(15.09,1.125,z,.051,.081,d,frost);
    box(15.09,z,.069,d);
  }
  for(const x of [15.71,16.379]) plant(x,18.186,x<16?.838:.709,0,'broad');
  plant(14.617,11.354,1.021,0,'broad');

  // 白色弧櫃分扇段，外側飾板、踢腳和檯面各自連續。
  for(let i=-4;i<=4;i++) {
    const a=i*.125, c=Math.cos(a), s=Math.sin(a);
    const x=20.67-4.34*c,z=15.05+4.34*s;
    base(x,z,1.11,.58,a);
    for(const [off,y,w,h,d,color] of [
      [0,.08,.71,.16,.592,ink],[0,.42,.75,.57,.596,walnut],
      [.38,.475,.055,.46,.604,milk],[0,.725,.84,.06,.604,leather],[0,.772,.85,.036,.61,milk],
    ]) block(x-off*c,y,z+off*s,w,h,d,color).rotation.y=a;
    obbC(x,z,.43,.304,a);
    if(i===-2||i===2) monitor(x,z,a+half);
  }
  stack(16.27,.79,14.53);
  block(16.18,.813,15.25,.27,.04,.38,teal,.006);
  for(const z of [12.73,17.37]) {
    block(17.54,.385,z,1.43,.77,.7,walnut,.015);
    block(17.54,.765,z,1.48,.05,.75,milk,.006);
    box(17.54,z,1.49,.75);
    plant(17.24,z,.58,.79,'flowers');
  }
  // 櫃台內是館員工作區。
  block(17.653,.082,15.05,1.839,.164,4.016,walnut);
  box(17.96,15.05,2.04,4.63);
  shelf(18.58,15.05,4.04,-half);
  for(const z of [12.03,13.26,14.49]) {
    base(14.86,z,.4,.4,0,true);
    cylinder(14.86,.032,z,.148,.054,silver);
    cylinder(14.86,.4,z,.032,.754,steel,tube);
    cylinder(14.86,.775,z,.054,.122,ink);
  }
  block(14.86,.775,13.26,.028,.069,2.46,red);
  box(14.86,13.26,.18,2.65);
  block(16.42,2.39,15.05,.085,.68,1.49,steel,.011);
  face(16.368,2.39,15.05,1.46,.65,stationery,-half,deskSign);
  for(const z of [14.45,15.65]) block(16.42,3,z,.019,.59,.019,steel);
  for(const x of [16.24,17.94]) {
    block(x,1.85,18.84,1.62,1.26,.094,walnut,.016);
    block(x,1.85,18.784,1.54,1.17,.046,metal);
    block(x,1.85,18.75,.053,1.18,.067,milk);
  }
  block(15.46,2.181,18.8,.5,.81,.15,ink,.01);
  face(15.46,2.181,18.71,.458,.756,stationery,PI,notices[3]);
  // 黑框玻璃後面是六角會議桌。椅背朝外，桌角和椅子錯開。
  for(const x of [16.04,17.67]) {
    block(x,1.79,8.147,1.47,.883,.085,walnut,.01);
    face(x,1.79,8.196,1.39,.798,views[x<17?0:1]);
  }
  plant(18.37,8.68,.96);
  const tx=16.8, tz=10.13, hex=new THREE.CylinderGeometry(1,1,1,6);
  base(tx,tz,1.86,1.86,0,true);
  cylinder(tx,.642,tz,.86,.064,walnut,hex);
  cylinder(tx,.688,tz,.865,.032,maple,hex);
  cylinder(tx,.707,tz,.109,.01,steel,hex);
  circC(tx,tz,.82);
  for(let i=0;i<6;i++) {
    const angle=i*PI/3, a=angle+PI/6, s=Math.sin(a), c=Math.cos(a);
    block(tx+.588*Math.sin(angle),.307,tz+.588*Math.cos(angle),.06,.614,.06,steel).rotation.y=angle;
    const x=tx+1.006*s, z=tz+1.006*c;
    base(x,z,.551,.58,a,true);
    block(x,.35,z,.458,.071,.42,teal,.009).rotation.y=a;
    block(x+.211*s,.636,z+.211*c,.46,.222,.054,teal,.009).rotation.y=a;
    for(const dx of [-.181,.181]) for(const dz of [-.148,.179]) {
      const h=dz>0?.664:.324;
      block(x+c*dx+s*dz,h/2,z-s*dx+c*dz,.028,h,.032,steel).rotation.y=a;
    }
    circC(x,z,.283);
  }

  // 影片十一分五十四秒。沿牆由滅火器、影印機排至靠走廊的掃描桌。
  function placard(z,y,w,h,graphic) {
    block(8.104,y,z,.025,h+.035,w+.034,silver,.004);
    face(8.12,y,z,w,h,equipment,half,graphic);
  }
  function consolePanel(x,y,z,w,h,tilt,graphic) {
    block(x,y,z,.039,h,w,graphite,.004).rotation.z=tilt;
    const m=mk(graphic,equipment,x+.021*Math.cos(tilt),y+.021*Math.sin(tilt),z);
    m.scale.set(w-.024,h-.026,1);
    m.rotation.set(0,half,tilt,'ZXY');
  }
  block(8.235,1.623,8.197,.51,3.254,.405,sand,.01);
  box(8.235,8.197,.517,.405);
  base(8.642,8.35,.248,.252,0,true);
  cylinder(8.642,.045,8.35,.099,.087,ink);
  cylinder(8.642,.246,8.35,.089,.401,red);
  mk(SPH,toon(red),8.642,.436,8.35).scale.set(.089,.058,.089);
  cylinder(8.642,.496,8.35,.033,.078,silver,tube);
  block(8.642,.539,8.315,.04,.027,.177,ink).rotation.x=.16;
  block(8.642,.557,8.308,.034,.015,.156,red).rotation.x=.35;
  block(8.732,.257,8.35,.008,.166,.084,milk);
  for(let j=0;j<4;j++) block(8.738,.311-j*.032,8.35,.006,.013,.059,j?steel:red);
  const hose=cord([[0,.516,0],[.015,.492,.093],[.016,.328,.128],[.023,.143,.12]],.013);
  mk(hose,toon(graphite),8.642,0,8.35);
  block(8.502,1.35,8.212,.023,.281,.206,red,.004);
  block(8.519,1.372,8.212,.012,.144,.055,milk);
  for(const sign of [-1,1]) block(8.522,1.308,8.212+sign*.031,.01,.024,.099,milk).rotation.x=-sign*.72;
  box(8.641,8.35,.237,.296);

  // 輪座、三層抽屜和凹進去的出紙槽。掃描玻璃後側有一對鉸鏈。
  const copier=8.86;
  placard(copier,1.617,.469,.533,copyGuide);
  base(8.5,copier,.782,.733);
  for(const x of [8.236,8.764]) for(const z of [8.594,9.126]) {
    cylinder(x,.048,z,.043,.041,graphite,tube).rotation.z=half;
    block(x,.089,z,.05,.057,.034,steel);
  }
  block(8.495,.113,copier,.691,.047,.671,graphite,.006);
  block(8.478,.331,copier,.647,.39,.675,milk,.009);
  for(let i=0;i<3;i++) {
    const y=.207+i*.125;
    block(8.824,y,copier,.044,.119,.655,milk,.003);
    block(8.848,y+.021,copier,.009,.038,.24,steel);
    block(8.855,y+.036,copier,.019,.014,.25,silver);
    face(8.849,y,8.625,.087,.061,equipment,half,paperSize);
  }
  block(8.483,.542,copier,.713,.04,.68,steel);
  block(8.281,.639,copier,.309,.164,.663,graphite);
  block(8.627,.634,8.615,.407,.157,.18,milk,.006);
  face(8.833,.641,8.615,.15,.053,equipment,half,xerox);
  block(8.646,.634,9.157,.396,.158,.082,steel);
  block(8.647,.568,8.904,.46,.013,.354,graphite);
  block(8.668,.581,8.904,.396,.014,.285,milk).rotation.y=-.039;
  block(8.487,.749,copier,.727,.081,.712,milk,.008);
  block(8.488,.798,copier,.614,.012,.61,metal);
  for(const z of [8.618,9.098]) block(8.19,.823,z,.048,.067,.079,steel);
  block(8.485,.853,copier,.608,.027,.616,glass).rotation.z=.122;
  for(const z of [8.555,9.165]) block(8.485,.853,z,.621,.034,.026,silver).rotation.z=.122;
  block(8.791,.889,copier,.044,.042,.632,milk);
  block(8.872,.761,copier,.081,.065,.404,graphite);
  block(8.906,.811,8.821,.067,.062,.108,steel);
  consolePanel(8.925,.846,8.821,.206,.171,.652,copierUI);
  block(8.911,.807,9.008,.062,.116,.162,graphite).rotation.z=.652;
  for(const z of [8.967,9.033]) cylinder(8.942,.832,z,.024,.015,z<9?red:mint,tube).rotation.z=.652-half;
  box(8.542,copier,.84,.708);

  // 白色感應扣款機的讀卡區、操作鍵盤及維修門。
  const pay=9.55;
  base(8.458,pay,.663,.554);
  block(8.454,.063,pay,.523,.113,.422,steel);
  block(8.462,.491,pay,.577,.755,.478,milk,.01);
  block(8.758,.455,pay,.022,.601,.419,silver,.005);
  block(8.771,.454,pay,.017,.579,.392,milk);
  cylinder(8.789,.617,9.418,.018,.018,steel,tube).rotation.z=half;
  block(8.796,.751,pay,.081,.043,.216,graphite);
  block(8.838,.742,pay,.005,.008,.152,mint);
  block(8.504,.883,pay,.681,.055,.554,milk,.006);
  block(8.291,1.083,pay,.158,.353,.35,milk,.009);
  block(8.385,1.139,pay,.066,.092,.161,steel);
  consolePanel(8.41,1.166,pay,.344,.286,.186,paymentUI);
  block(8.514,.92,pay,.136,.018,.223,teal,.003);
  for(let i=0;i<3;i++) block(8.487+.016*i,.931,pay,.008,.003,.072-.015*i,milk);
  keyboard(8.712,.911,pay,half);
  box(8.498,pay,.694,.565);

  // 站立操作的木桌，側邊抽屜和後方擋板之間保留膝部空間。
  for(const [i,z] of [10.36,11.22,12.93].entries()) {
    base(8.49,z,.814,.842);
    for(const side of [-1,1]) block(8.49,.432,z+side*.392,.712,.864,.04,walnut,.005);
    block(8.163,.572,z,.047,.561,.753,walnut);
    block(8.488,.828,z,.714,.038,.784,walnut);
    block(8.492,.874,z,.776,.052,.844,oak,.006);
    block(8.875,.871,z,.018,.043,.844,maple);
    block(8.519,.54,z+.276,.612,.552,.201,walnut);
    for(let j=0;j<3;j++) {
      const y=.36+j*.177;
      block(8.838,y,z+.276,.027,.166,.187,walnut,.003);
      block(8.862,y+.039,z+.276,.023,.017,.093,silver);
    }
    block(8.815,.781,z-.097,.046,.089,.544,walnut);
    block(8.846,.781,z-.25,.02,.079,.134,milk);
    face(8.858,.781,z-.25,.126,.073,equipment,half,deskNumbers[i]);
    monitor(8.413,z,half,.9);
    block(8.396,.91,z+.327,.112,.02,.129,silver);
    block(8.393,.986,z+.327,.013,.146,.121,milk);
    face(8.402,.986,z+.327,.115,.136,equipment,half,pcGuide);
    if(i===2) {
      block(8.45,.918,z-.327,.158,.036,.115,graphite,.004);
      block(8.435,1.004,z-.327,.041,.178,.043,steel).rotation.z=.26;
      block(8.479,1.095,z-.327,.148,.064,.098,graphite,.005).rotation.z=-.28;
      block(8.554,1.074,z-.327,.01,.032,.073,red).rotation.z=-.28;
    }
    box(8.49,z,.798,.841);
  }
  placard(10.74,1.794,.416,.479,pcGuide);
  placard(12.923,1.742,.362,.423,copyGuide);

  // 金屬機櫃的深色操作凹槽，銀邊與面板之間有一段實際退縮。
  const rack=12.1;
  base(8.491,rack,.752,.74);
  block(8.483,.08,rack,.609,.151,.591,graphite);
  block(8.473,.511,rack,.635,.719,.663,steel,.007);
  block(8.806,.507,rack,.026,.669,.621,metal,.004);
  for(let i=0;i<6;i++) block(8.822,.254+i*.029,rack,.013,.011,.416,steel);
  block(8.828,.727,rack-.224,.033,.117,.034,graphite);
  block(8.345,1.122,rack,.379,.496,.662,graphite);
  for(const side of [-1,1]) block(8.492,1.118,rack+side*.309,.667,.52,.057,silver,.005);
  block(8.489,.881,rack,.678,.042,.652,ink);
  block(8.489,1.403,rack,.683,.079,.677,metal,.007);
  block(8.601,1.162,rack,.056,.313,.529,graphite).rotation.z=.23;
  block(8.634,1.17,rack,.016,.291,.508,glass).rotation.z=.23;
  block(8.683,.949,rack,.266,.035,.459,graphite);
  block(8.771,.971,rack-.151,.011,.007,.057,mint);
  box(8.489,rack,.696,.698);
  plant(8.522,13.611,.817,0,'broad');
}
function couch(x,z,yaw,width,c) {
  const cs=Math.cos(yaw),sn=Math.sin(yaw);
  base(x,z,width+.05,.92,yaw);
  block(x,.177,z,width-.055,.195,.695,leather,.008).rotation.y=yaw;
  block(x,.324,z,width-.1,.129,.695,c,.011).rotation.y=yaw;
  block(x-.309*sn,.524,z-.309*cs,width,.542,.162,c,.011).rotation.y=yaw;
  for(const s of [-1,1]) {
    const a=s*(width/2-.049);
    block(x+a*cs,.41,z-a*sn,.109,.321,.745,c,.008).rotation.y=yaw;
    for(const b of [-.25,.25]) cylinder(x+a*cs+b*sn,.061,z-a*sn+b*cs,.028,.121,steel,tube);
  }
  obbC(x,z,width/2,.383,yaw);
}
function studyTable(x,z) {
  base(x,z,1.94,1.94,0,true);
  for(let i=0;i<6;i++) {
    const a=half+i*PI/3, s=Math.sin(a), c=Math.cos(a);
    block(x+.419*s,.314,z+.419*c,.22,.63,.057,oak,.005).rotation.y=a;
    const sx=x+1.03*s, sz=z+1.03*c, color=i%2?walnut:caramel;
    base(sx,sz,.52,.52,0,true);
    cylinder(sx,.35,sz,.204,.06,color);
    for(const d of [-.091,.091]) block(sx+d*c,.158,sz-d*s,.037,.33,.232,color,.004).rotation.y=a;
  }
  cylinder(x,.631,z,.751,.04,walnut,disk);
  cylinder(x,.669,z,.769,.042,caramel,disk);
  cylinder(x,.692,z,.278,.012,walnut);
  circC(x,z,1.19);
}
function highTables() {
  for(const side of [-1,1]) {
    const x=side<0?3.92:7.15, seat=x-side*.615;
    base(x,12.25,.92,3.83);
    block(x,.885,12.25,.72,.09,3.7,oak,.009);
    for(const z of [10.45,14.05]) block(x,.423,z,.72,.85,.095,oak,.009);
    block(x,.351,12.25,.063,.1,3.56,walnut,.006);
    box(x,12.25,.72,3.72);
    for(const z of [11.01,11.63,12.25,12.87,13.49]) {
      base(seat,z,.52,.525);
      for(const a of [-1,1]) {
        for(const b of [-1,1]) {
          block(seat+a*.167,.282,z+b*.17,.028,.565,.028,steel).rotation.z=-a*.073;
        }
        block(seat,.189,z+a*.167,.377,.026,.026,silver);
      }
      block(seat+side*.168,.19,z,.025,.025,.36,silver);
      block(seat,.576,z,.405,.068,.444,leather,.009);
      block(seat-side*.187,.769,z,.059,.397,.432,leather,.009);
      box(seat,z,.43,.453);
    }
  }
}

// 大廳十二月的聖誕樹。用交錯的松枝塑造外輪廓，讓緞帶和吊飾之間看得到葉下的陰影。
function holidayDisplay() {
  const x=-2.99,z=14.94, origin=new THREE.Vector3(x,0,z), rand=rng(1225);
  const {tri,quad,shift,stalk,geometry}=botanicalMesh();
  const foil='#ecab3b', glint='#ffe49a', bronze='#ae591f', berry='#b8223b';
  const point=(a,r,y,u=0)=>shift(origin,a,r,y,u);
  const radius=y=>.078+.367*(2.72-y);
  base(x,z,2.11,2.11,0,true);
  cylinder(x,.271,z,.122,.54,walnut);
  // 每層的枝端略往上翹，分三到四對側枝。陰面偏孔雀綠，葉尖帶嫩黃綠。
  for(let j=0;j<12;j++) {
    const n=17-Math.floor(j*.85), y=.45+j*.194, r=radius(y);
    const turn=j*2.4;
    for(let i=0;i<n;i++) {
      const a=turn+2*PI*i/n, k=.87+.133*rand(), l=r*k;
      const h=.162+r*.255, w=r*3.86/n, lift=rand()*.089;
      const [shade,mid,sun]=[
        ['#103a38','#17624f','#509552'],['#0d4242','#237858','#78a947'],
        ['#0c3737','#136451','#3f9962'],['#103839','#23744e','#68a853'],
      ][(j+i)%4];
      const at=(t,d=0,b=0)=>point(a,t*l,y+h*(1-t)+lift-.073*Math.sin(PI*t)+b,d*w);
      const start=at(.03), tip=at(1,0,.038);
      for(const dir of [-1,1]) {
        const e=at(.63,dir*1.14,-.092);
        tri(start,e,tip,'#0e3832',shade,mid);
        for(let m=0;m<4;m++) {
          const t=.23+m*.171, s=(1.29-m*.165)*dir, root=at(t);
          const wing=at(t+.117,s*.74,-.027), end=at(t+.248,s,-.078+.041*rand());
          const joint=at(t+.205,0,.013);
          tri(root,wing,joint,shade,mid,mid);
          tri(wing,end,joint,mid,sun,shade);
          tri(root,at(t+.16,s*.35,.032),at(t+.211,s*.68,-.015),shade,mid,sun);
        }
      }
    }
  }
  // 鍍金摺星，各面由中心折向凹角，從側面走過看得到厚度。
  function paperStar(p,a,r) {
    const ray=i=> {
      const b=i*PI/5, l=i%2?.445*r:r;
      return shift(p,a,0,Math.cos(b)*l,Math.sin(b)*l);
    };
    for(let i=0;i<10;i++) for(const d of [1,-1]) {
      tri(shift(p,a,d*.395*r),ray(i),ray(i+1),glint,i%2?foil:glint,i%2?bronze:foil);
    }
  }
  cylinder(x,2.708,z,.026,.307,foil,tube);
  paperStar(point(0,0,2.882),1.014,.211);
  // 一道雙金邊紅綢和反向繞行的暖色小燈，各自順著枝梢高低起伏。
  for(const lights of [false,true]) {
    const count=lights?150:166;
    function garland(i,b) {
      const t=i/count, a=(lights?1.78:1.02)+t*PI*(lights?-8.15:6.58);
      const y=(lights?.528:.574)+2.073*t+.049*Math.sin(a*4);
      return point(a,radius(y)+.022+.013*Math.sin(3*a)-b*.29,y+b);
    }
    for(let i=0;i<count;i++) {
      if(lights) {
        const p=garland(i,0);
        stalk(p,garland(i+1,0),.005,foil);
        if(i%2===0) mk(ovalLeaf,light,p.x,p.y,p.z,{cast:false}).scale.setScalar(i%4?.024:.032);
      } else {
        for(const [lo,hi,c1,c2] of [[-.05,-.04,foil,glint],[-.04,.04,berry,'#ed4343'],[.04,.05,foil,glint]])
          quad(garland(i,lo),garland(i+1,lo),garland(i+1,hi),garland(i,hi),c1,c2);
      }
    }
  }
  // 圖書館的吊飾做成攤開的小精裝書，摺面保留書溝與金邊，中央垂下一截書籤。
  function littleBook(p,a,c) {
    const q=(u,v,d=0)=>shift(p,a,d-.21*Math.abs(u),v+.24*Math.abs(u),u);
    for(const side of [-1,1]) {
      const page=(w,h,d,t,b=t)=>quad(q(0,-h,d),q(side*w,-h,d),q(side*w,h,d),q(0,h,d),b,t);
      page(.109,.077,0,c);
      page(.101,.07,.006,foil);
      page(.094,.063,.011,'#fff3bf','#f1c388');
      for(let j=0;j<3;j++) {
        const u=side*.016,v=.029-j*.022, w=side*(j===2?.058:.08);
        quad(q(u,v,.013),q(w,v,.013),q(w,v+.005,.013),q(u,v+.005,.013),bronze);
      }
    }
    quad(q(0,0,.014),q(.014,0,.014),q(.014,-.109,.014),q(0,-.091,.014),berry);
  }
  for(let j=0;j<6;j++) {
    const n=11-j;
    for(let i=0;i<n;i++) {
      const a=1.082+j*2.4+i*PI*2/n, y=.565+j*.336+rand()*.085;
      const p=point(a,radius(y)+.062,y), size=.065+rand()*.029;
      const c=[berry,'#ec9b29','#319899','#dc3435',glint][(i+j*2)%5];
      stalk(point(a,radius(y)-.081,y+.177),shift(p,a,0,.052),.006,foil);
      if((i+j)%6===0) littleBook(p,a,c);
      else if((i+j*2)%4===0) paperStar(p,a,.116);
      else {
        mk(SPH,toon(c),p.x,p.y,p.z,{cast:false}).scale.setScalar(size);
        cylinder(p.x,y+size,p.z,.023,.037,foil,tube);
        const fleck=shift(p,a,.843*size,.445*size,-.287*size);
        mk(ovalLeaf,light,fleck.x,fleck.y,fleck.z,{cast:false}).scale.setScalar(.014);
      }
    }
  }
  // 帶蓋禮盒與折回的雙耳緞帶。
  for(const [dx,dz,w,h,c,band] of [[.54,.368,.364,.292,'#146563',foil],[-.12,.623,.394,.356,berry,foil],
    [-.607,.278,.374,.303,'#36547c',glint],[.239,.713,.217,.181,glint,berry],[.598,-.14,.278,.242,berry,glint]]) {
    const u=x+dx,v=z+dz;
    base(u,v,w*1.16,w*1.16);
    block(u,h*.5,v,w,h,w,c,.007);
    block(u,h-.021,v,w+.018,.055,w+.018,c,.005);
    block(u,h*.5+.006,v,w*.165,h+.016,w+.023,band);
    block(u,h*.5+.006,v,w+.023,h+.015,w*.165,band);
    const o=new THREE.Vector3(u,h+.016,v);
    for(const a of [.28,PI+.28]) {
      const bow=(t,d)=>shift(o,a,.309*w*Math.sin(t*PI),w*(.214*Math.sin(t*PI)+.076*Math.sin(t*PI*2)),d*w*.068);
      for(let i=0;i<8;i++) quad(bow(i/8,-1),bow(i/8,1),bow((i+1)/8,1),bow((i+1)/8,-1),band,i<4?band:foil);
    }
  }
  mk(geometry(),botanic,0,0,0,{cast:false});
  circC(x,z,.933);
}

function noticeBoards() {
  for(const [i,x] of [2.4,3.49].entries()) {
    block(x,1.21,16.24,1.048,1.22,.059,steel,.009);
    block(x,1.21,16.279,.981,1.149,.03,'#285f92');
    for(const s of [-1,1]) {
      block(x+s*.452,.312,16.24,.044,.612,.049,steel);
      block(x+s*.452,.097,16.24,.057,.061,.54,silver);
      for(const z of [16.035,16.445]) cylinder(x+s*.452,.054,z,.052,.057,ink,tube).rotation.z=half;
      for(let j=0;j<2;j++) {
        face(x+s*.213,1.465-.518*j,16.301,.34,.461,stationery,0,notices[(2*i+j+(s===1?1:0))%4]);
      }
    }
    box(x,16.24,1.05,.495);
  }
}

function lounge() {
  for(const s of [-1,1]) {
    const x=s*5.36;
    block(x,1.74,8.14,4.6,3.3,.075,milk);
    face(x,1.948,8.181,4.52,2.33,inkPanel(s>0?0:1));
    for(let i=0;i<5;i++) couch(x+(i-2)*.849,8.642,0,.816,leather);
    for(const [dx,dz,h] of [[-1.08,10.03,2.43],[.09,10.03,2.61],[1.08,10.03,2.39],
      [-1.08,12.38,2.48],[.09,12.38,2.65],[1.08,12.38,2.35]]) {
      cylinder(x+dx,(3.53+h)/2,dz,.012,3.53-h,steel,tube);
      cylinder(x+dx,h+.172,dz,.058,.067,walnut,tube);
      mk(globe,light,x+dx,h,dz,{out:.006});
    }
    for(const dx of s<0?[1.26]:[-1.26,1.26]) {
      const a=x+dx;
      cylinder(a,.046,9.601,.154,.051,steel);
      cylinder(a,.202,9.601,.027,.34,steel,tube);
      cylinder(a,.39,9.601,.267,.041,caramel);
      circC(a,9.601,.261);
    }
    const depth=s<0?7.33:5.83, z=8+depth/2;
    for(let i=0;i<5;i++) {
      for(let j=0;j<9;j++) {
        const color=[oak,caramel,cedar,oak,caramel][(i*7+j*3)%5];
        block(s*(7.874+.008*(j%2)),1.205+i*.071,z+(j-4)*depth/9,.076,.069,depth/9-.008,color);
      }
    }
  }
  // 左區皮椅，右區長凳與兩張順著動線的高桌。
  for(const x of [-6.34,-5.43,-4.52]) couch(x,11.7,PI,.863,leather);
  for(const z of [9.925,11.09]) couch(-3.644,z,-half,.821,walnut);
  block(-5.521,.205,10.54,1.56,.318,.683,walnut,.009);
  block(-5.521,.389,10.54,1.624,.05,.73,oak,.007);
  box(-5.521,10.54,1.63,.73);
  stack(-5.936,.416,10.54);
  for(const x of [-5.46,5.38]) {
    const z=x<0?13.6:9.695;
    base(x,z,1.81,.596);
    block(x,.302,z,1.69,.153,.542,walnut,.017);
    for(const a of [-.753,.753]) for(const b of [-.19,.19])
      cylinder(x+a,.126,z+b,.027,.25,silver,tube);
    box(x,z,1.72,.551);
  }
  highTables();
  studyTable(-1.32,12.05); studyTable(1.55,9.93);
  for(let i=0;i<10;i++) block(-2.37+i*.526,1.71,8.158,.516,3.414,.09,caramel);
  for(const x of [-1.4,0,1.4]) {
    const y=x===0?1.08:1.82;
    block(x,y,8.207,.79,.804,.089,walnut,.008);
    block(x,y-.378,8.384,.824,.061,.476,oak,.006);
    block(x,y+.383,8.278,.747,.037,.191,light);
    plant(x,8.44,.539,y-.345,x===0?'flowers':'broad');
  }
  for(const x of [-1.24,1.24]) {
    block(x,2.929,8.352,1.55,.395,.33,milk,.013);
    block(x,2.819,8.521,1.391,.078,.039,steel);
  }
  plant(-7.291,13.81,1.11);
  holidayDisplay(); noticeBoards();
}

// 入口的校史展（影片 9:59）。看板沿左牆，標題在靠窗一端。
const exhibitHeading=crop(514,258,348,252), exhibitPoster=crop(866,258,156,252);
const campusStrip=crop(0,57,1024,398);
const chroniclePages=[crop(338,4,172,248),crop(338,260,172,248)];
function exhibit(views) {
  const wallZ=21.906;
  block(-7.835,2.02,wallZ,.162,1.77,3.805,'#fffdf5',.007);
  boundary(-7.835,wallZ,.162,3.805);
  for(const z of [20.03,23.782]) block(-7.819,2.02,z,.165,1.77,.049,silver,.004);
  block(-7.74,2.936,wallZ,.334,.092,3.841,oak,.007);
  block(-7.617,2.879,wallZ,.05,.023,3.745,light);
  block(-7.814,1.135,wallZ,.186,.057,3.826,oak,.006);
  face(-7.747,2.179,23.113,1.193,.87,historyArt,half,exhibitHeading);
  face(-7.747,2.172,21.842,1.237,.94,art,half,campusMap);
  for(const [i,z] of [[2,23.116],[0,21.84]]) {
    block(-7.743,1.464,z,.018,.509,1.111,walnut);
    face(-7.728,1.464,z,1.083,.482,views[i],half,campusStrip);
  }
  for(let i=0;i<3;i++) {
    const y=2.574-.548*i;
    block(-7.742,y,20.632,.02,.528,1.051,walnut,.002);
    historyPhoto(i,-7.726,y,20.632,1.027,.509,half);
  }
  // 海報底座與掛軸。往閘門的動線在展架右側。
  block(-3.56,.035,19.98,.822,.07,.265,steel,.005);
  block(-3.56,.925,19.98,.79,1.725,.053,ink,.004);
  for(const y of [.099,1.784]) cylinder(-3.56,y,19.98,.026,.844,silver).rotation.z=half;
  face(-3.56,.934,20.012,.782,1.358,historyArt,0,exhibitPoster);
  boundary(-3.56,19.98,.822,.265);
  for(let i=0;i<6;i++) couch(-7.076+i*.751,23.791,PI,.757,'#db9c44');

  // 木櫃上方的玻璃罩。前後圓管有獨立立柱、接頭及壓條。
  for(const x of [-6.717,-4.412]) {
    const left=x<-5;
    base(x,19.43,2.316,.823);
    block(x,.332,19.43,2.26,.663,.705,walnut,.01);
    block(x,.691,19.43,2.306,.061,.777,caramel,.006);
    block(x,.731,19.43,2.261,.018,.738,'#59515b');
    for(const dx of [-.555,.555]) {
      block(x+dx,.37,19.787,1.087,.525,.025,cedar,.006);
      block(x+dx,.534,19.82,.162,.017,.048,silver,.003);
    }
    for(const side of [-1,1]) {
      const u=x+side*1.118,z=19.43+side*.359;
      face(u,.93,19.43,.708,.394,clearGlass,side*half);
      face(x,.93,z,2.229,.394,clearGlass,side===1?0:PI);
      cylinder(u,1.126,19.43,.017,.729,silver,tube).rotation.x=half;
      cylinder(x,1.126,z,.02,2.275,silver,tube).rotation.z=half;
      block(x,1.139,z+.01,2.219,.006,.008,lightEdge);
      for(const a of [-.359,.359]) {
        cylinder(u,.928,19.43+a,.019,.406,silver,tube);
        for(const y of [.753,1.109]) cylinder(u,y,19.43+a,.029,.039,steel,tube);
      }
    }
    const top=mk(pane,clearGlass,x,1.132,19.43);
    top.rotation.x=-half; top.scale.set(2.218,.696,1);
    // 櫃內相紙與小年表朝上傾斜約二十度，背板和相紙保持相同角度。
    function mount(u,w,h,mat,geo) {
      const angle=-1.22;
      block(u,.814,19.293,.104,.16,.046,walnut);
      block(u,.897,19.43,w+.037,h+.037,.018,'#f6e9d0',.002).rotation.x=angle;
      const sheet=mk(geo,mat,u,.91,19.435);
      sheet.scale.set(w,h,1); sheet.rotation.x=angle;
      block(u,.897-.5*h*Math.cos(angle),19.445-.5*h*Math.sin(angle),w+.054,.018,.02,silver);
    }
    if(left) {
      mount(x-.718,.62,.308,historyArt,historyFrames[0]);
      mount(x,.539,.389,art,chroniclePages[0]);
      mount(x+.718,.62,.354,views[1],pane);
    } else {
      mount(x-.81,.48,.238,historyArt,historyFrames[1]);
      mount(x-.275,.414,.299,art,chroniclePages[1]);
      mount(x+.263,.48,.238,historyArt,historyFrames[2]);
      mount(x+.819,.461,.263,views[0],pane);
    }
    box(x,19.43,2.324,.795);
  }
}

// 影片十二分十九秒，值班人員坐在轉角內，座位朝向刷卡通道。
const entryDecals=basic({transparent:true,depthWrite:false,map:canvasTex(1024,512,g=>{
  g.textBaseline='middle'; g.textAlign='center';
  g.fillStyle='#213553'; g.fillRect(0,0,512,152);
  g.strokeStyle='#ffd777'; g.lineWidth=5; g.strokeRect(9,9,494,134);
  g.fillStyle='#fffdf4'; g.font='900 78px sans-serif'; g.fillText('保　全',256,60);
  g.font='bold 30px sans-serif'; g.fillText('S E C U R I T Y',256,118);
  g.fillStyle='#24434f'; g.fillRect(512,0,512,152);
  g.fillStyle='#fffdee'; g.font='bold 67px sans-serif'; g.fillText('往地下一樓',802,76);
  g.lineWidth=13; g.strokeStyle='#ffcf54';
  g.beginPath();g.moveTo(544,38);g.lineTo(620,114);g.moveTo(620,54);g.lineTo(620,114);g.lineTo(560,114);g.stroke();
  g.fillStyle='#ffffff'; g.font='bold 60px Georgia,serif'; g.fillText('NCCU  LIBRARIES',512,206);
  g.fillRect(0,204,195,4);g.fillRect(829,204,195,4);
  g.fillStyle='#f8f2db'; g.fillRect(0,256,512,256);
  g.fillStyle='#294567';g.font='bold 26px sans-serif';g.fillText('國立政治大學圖書館　訪客登記',256,283);
  for(let i=0;i<7;i++) g.fillRect(20,310+i*29,472,2);
  for(const x of [20,93,223,386,490]) g.fillRect(x,310,2,174);
  const rand=rng(86); g.strokeStyle='#294567'; g.lineWidth=3;
  for(let i=0;i<4;i++) for(const x of [29,109,244,394]) {
    g.beginPath(); for(let j=0;j<32;j++) g.lineTo(x+j*1.62,321+29*i+rand()*12); g.stroke();
  }
  g.fillStyle='#246272'; g.fillRect(512,256,512,256);
  g.fillStyle='#f9ffea'; g.font='bold 84px sans-serif';g.fillText('感 應 入 館',768,348);
  g.font='bold 40px sans-serif';g.fillText('TAP YOUR CARD',768,433);
})});
const guardBadge=crop(3,3,506,146), downstairs=crop(515,3,506,146);
const decal=crop(0,158,1024,93), ledger=crop(2,258,508,252), tap=crop(514,258,508,252);
function guardDesk() {
  base(3.78,20.68,2.27,2.14);
  block(3.082,.372,20.676,.635,.742,1.98,walnut,.012);
  block(4.119,.372,21.39,1.485,.742,.566,walnut,.012);
  block(3.072,.765,20.645,.738,.056,2.103,milk,.007);
  block(4.194,.765,21.365,1.505,.056,.665,milk,.007);
  for(const y of [.177,.649]) {
    block(3.821,y,21.684,2.064,.019,.019,caramel);
    block(2.75,y,20.683,.021,.019,1.98,caramel);
  }
  for(let i=0;i<6;i++) block(2.752,.403,19.835+i*.318,.024,.393,.304,oak);
  for(let i=0;i<6;i++) block(2.95+i*.346,.403,21.667,.331,.393,.029,oak);
  box(3.819,20.68,2.265,2.057);
  // 防撞護角與側板分縫。
  for(const x of [2.762,4.87]) block(x,.4,21.672,.038,.672,.044,silver,.004);
  block(2.75,.4,19.698,.036,.684,.05,silver,.004);
  // 旋轉椅與輪座。
  for(let i=0;i<5;i++) {
    const a=i*PI*.4, x=Math.cos(a), z=-Math.sin(a);
    block(3.805+x*.127,.082,20.457+z*.127,.265,.037,.044,steel).rotation.y=a;
    cylinder(3.805+x*.24,.045,20.457+z*.24,.04,.04,ink,tube).rotation.x=half;
  }
  cylinder(3.805,.223,20.457,.041,.329,silver,tube);
  block(3.805,.367,20.457,.469,.079,.492,ink,.008);
  block(4.025,.594,20.457,.09,.52,.464,steel,.009).rotation.z=-.15;
  monitor(4.34,21.39,PI,.795);
  for(const [x,z,r] of [[3.132,21.55,0],[2.833,20.805,-half]]) {
    block(x,.893,z,.404,.147,.026,ink,.004).rotation.y=r;
    block(x,.805,z,.42,.024,.132,silver).rotation.y=r;
    face(x+Math.sin(r)*.017,.893,z+Math.cos(r)*.017,.39,.133,entryDecals,r,guardBadge);
  }
  const log=mk(ledger,entryDecals,3.211,.802,20.475);
  log.scale.set(.418,.288,1); log.rotation.set(-half,half,0,'YXZ');
  block(3.258,.812,20.401,.012,.012,.152,ink).rotation.y=.56;
  // 話機、聽筒、分機鍵盤和對講機。
  block(3.054,.824,19.951,.213,.062,.217,steel,.005);
  block(3.04,.896,19.877,.215,.045,.052,ink,.005);
  for(const x of [2.949,3.131]) block(x,.866,19.877,.054,.065,.061,ink,.005);
  for(let i=0;i<12;i++) block(3.002+.032*Math.floor(i/3),.862,19.95+.031*(i%3),.021,.013,.023,milk);
  block(2.876,.899,20.167,.072,.213,.104,ink,.004);
  cylinder(2.86,1.072,20.14,.008,.152,ink,tube);
  block(2.913,.936,20.167,.008,.049,.077,teal);
  plant(4.728,21.416,.432,.795);
  // 值班檯與等候沙發後方有一道玻璃矮欄，和公共大廳分開。
  for(const x of [3.12,4.29,5.46,6.63,7.8]) {
    block(x,.47,19.279,.055,.94,.055,silver,.004);
    cylinder(x,.037,19.279,.078,.068,steel,tube);
  }
  for(const y of [.126,.927]) block(5.46,y,19.279,4.74,.056,.071,silver,.005);
  face(5.46,.52,19.279,4.671,.765,clearGlass);
  box(5.46,19.279,4.74,.079);
  for(let i=0;i<5;i++) plant(4.246+i*.635,18.826,.81+.09*(i%2),0,'broad');
  for(const x of [5.317,6.143,6.969]) {
    couch(x,19.834,0,.812,'#49505e');
    block(x,.598,19.621,.62,.354,.109,'#606375',.012).rotation.x=-.127;
    for(const dx of [-.139,.139]) cylinder(x+dx,.624,19.676,.018,.022,ink,tube).rotation.x=half;
    for(const dx of [-.353,.353]) block(x+dx,.571,19.914,.108,.042,.536,walnut,.006);
  }
  base(7.571,20.63,.58,.58,0,true);
  cylinder(7.571,.042,20.63,.214,.067,steel);
  cylinder(7.571,.236,20.63,.038,.37,silver,tube);
  cylinder(7.571,.424,20.63,.274,.042,oak);
  plant(7.571,20.63,.58,.445,'flowers');
  circC(7.571,20.63,.28);
}

function entry(views) {
  for(const x of [-5.15,5.15]) windows(x,24.41,5.7,PI,.125,3.423,4);
  windows(0,24.41,4.6,PI,0,3.423,4);
  for(const x of [-2.25,-1.132,0,1.132,2.25]) block(x,1.369,24.162,.064,2.733,.092,steel,.004);
  for(const y of [.061,1.042,2.691]) block(0,y,24.161,4.556,.077,.094,steel);
  for(const x of [-.108,.108]) block(x,1.156,24.082,.047,.435,.065,milk);
  for(const x of [-1.697,-.566,.566,1.697]) {
    face(x,1.335,24.365,1.01,.113,entryDecals,PI,decal);
    for(const y of [.376,.454]) block(x,y,24.376,1.068,.026,.008,frost);
  }
  label('出口',0,2.985,24.072,1.076,PI);
  exhibit(views);
  guardDesk();
  // 入口左為出館通道，右邊的透明門片已經收起。
  flat(4.545,5.967,ink,0,.011,21.35);
  for(let i=0;i<48;i++) block(0,.015,18.408+i*.123,4.51,.012,.034,'#505166');
  for(let i=-1;i<=1;i++) {
    const x=i*1.86;
    block(x,.401,19.35,.225,.796,1.333,silver,.011);
    block(x,.085,19.35,.234,.124,1.34,steel);
    block(x,.845,19.35,.248,.089,1.356,ink,.007);
    block(x,.899,19.748,.177,.022,.226,teal);
    block(x,.565,20.031,.144,.151,.026,x<0?red:leaf);
    if(x<0) block(x,.565,20.05,.093,.023,.009,milk);
    else {
      block(x,.557,20.05,.022,.094,.01,milk);
      for(const k of [-1,1]) block(x+k*.023,.589,20.051,.018,.069,.01,milk).rotation.z=k*.73;
      const offset=x===0?.139:-.139;
      block(x+offset,.487,19.293,.035,.573,.592,glass);
      block(x+offset,.777,19.293,.037,.023,.593,silver);
    }
    face(x,.656,20.048,.157,.079,entryDecals,0,tap);
    box(x,19.35,.274,1.375);
    // 感應柱沿通道方向留玻璃開口。
    for(const a of [-1,1]) block(x,.772,18.228+a*.267,.089,1.531,.066,milk,.004);
    for(const y of [.29,1.492]) block(x,y,18.228,.096,y<1?.574:.112,.589,milk,.006);
    block(x,.076,18.228,.143,.152,.623,steel,.006);
    block(x,1.561,18.228,.081,.028,.54,red,.003);
    face(x,.998,18.228,.477,.84,clearGlass,half);
    box(x,18.228,.135,.612);
  }
  block(-.927,.653,19.348,1.667,.06,.065,ink,.007);
  box(-.927,19.348,1.67,.075);
}

function lobby(views) {
  floor(16,16.5,stoneFloor,0,0,16.25);
  solid(0,3.645,16.25,16,.194,16.5,milk);
  wall(0,8,16,.2,sand); wall(-8,11.88,.18,7.76); wall(-8,21.66,.18,5.68);
  wall(8,11,.16,6); wall(8,20.755,.18,3.51);
  lowerFlight();
  for(const z of [8.31,13.7,19.12,24.18]) {
    block(0,3.342,z,16,.4,.455,oak,.012);
    block(0,3.15,z,16,.068,.481,cedar,.006);
    for(const x of [-2.72,2.72]) {
      block(x,1.695,z,.759,3.39,.761,'#e3c399',.019);
      for(const y of [.815,1.618,2.421,3.071]) block(x,y,z,.772,.017,.772,'#b59d82');
      block(x,.081,z,.812,.162,.814,walnut,.009);
      base(x,z,.988,.988); box(x,z,.795,.795);
    }
  }
  for(const x of [-7.72,-2.72,2.72,7.72]) {
    block(x,3.353,16.28,.429,.386,16.22,oak,.013);
    block(x,3.15,16.28,.454,.068,16.22,cedar,.006);
    for(const dx of [-.521,.521]) if(Math.abs(x+dx)<7.7)
      block(x+dx,3.513,16.27,.126,.071,16,light);
  }
  for(const z of [8.89,13.1,14.3,18.5,19.72,23.58]) block(0,3.515,z,15.49,.068,.117,light);
  // 大廳往流通區的捲門、導覽圖和入口側直立告示螢幕。
  wall(8,18.394,.179,1.213);
  for(const z of [14.03,17.793]) block(8,1.508,z,.279,3.011,.15,silver,.008);
  block(8,2.952,15.915,.298,.363,3.936,steel,.009);
  for(let i=0;i<4;i++) block(8,2.829+i*.076,15.915,.309,.046,3.74,silver);
  block(8,.013,15.915,.251,.022,3.72,steel);
  block(7.805,1.61,13.618,.081,.701,.477,steel,.006);
  face(7.755,1.61,13.618,.436,.656,stationery,-half,notices[0]);
  block(7.514,.037,18.091,.575,.074,.813,ink,.005);
  block(7.514,.874,18.091,.158,1.713,.724,ink,.011);
  face(7.426,1.139,18.091,.64,1.048,stationery,-half,notices[3]);
  box(7.514,18.091,.578,.82);
  lounge();
  entry(views);
}

export const libraryBounds={x0:-12.46,x1:18.46,z0:-24.46,z1:23.93};
export function buildInterior(views,foliage) {
  shell.length=0;
  opaquePanels.length=0;
  buildCourtyard(foliage);
  lobby(views);
  circulation(views);
  gallery(views);
  salon();
}

// 校史時光旅行。用政大記憶網及畢業紀念冊舊照作構圖參考，重繪為棕褐色版畫。
const historyArt=basic({map:canvasTex(1024,512,g=>{
  const random=rng(1959);
  const black='#312c36',deep='#56484a',brown='#7f6656',tan='#ac8e73';
  const pale='#d5b995',light='#eddebe',paper='#fff4dc',accent='#974635';
  function rect(c,x,y,w,h) { g.fillStyle=c; g.fillRect(x,y,w,h); }
  function path(points) {
    g.beginPath(); g.moveTo(points[0],points[1]);
    for(let j=2;j<points.length;j+=2) g.lineTo(points[j],points[j+1]);
  }
  function line(c,w,...points) { path(points); g.strokeStyle=c; g.lineWidth=w; g.stroke(); }
  function poly(c,...points) { path(points); g.closePath(); g.fillStyle=c; g.fill(); }
  function dot(c,x,y,r) { g.fillStyle=c; g.beginPath(); g.arc(x,y,r,0,2*PI); g.fill(); }
  function text(c,x,y,size,s,font='"Noto Serif TC","Songti TC",serif') {
    g.fillStyle=c; g.font='900 '+size+'px '+font; g.fillText(s,x,y);
  }
  function print(i,year,title,draw) {
    g.save(); g.translate(i%2*512,Math.floor(i/2)*256);
    rect(paper,0,0,512,256);
    g.save(); g.translate(7,7); g.beginPath(); g.rect(0,0,498,208); g.clip();
    rect(light,0,0,498,208);
    draw();
    // 仿舊相紙的細粒，畫布重建時仍維持同一張圖。
    g.globalAlpha=.17;
    for(let j=0;j<4200;j++) rect(j%2?paper:black,random()*498,random()*208,random()*2+1,1);
    g.restore();
    rect(accent,7,220,97,29); g.textAlign='center';
    text(paper,55,241,18,year,'"Noto Sans TC",sans-serif');
    g.textAlign='left';
    text(black,116,243,22,title);
    text(brown,408,241,13,'校史圖繪 0'+(i+1),'"Noto Sans TC",sans-serif');
    g.restore();
  }

  function windowGrid(x,y,w,h,rows=5) {
    rect(black,x-1,y-2,w+2,h+4); rect(tan,x,y,w,h);
    const dx=w/3,dy=h/rows;
    for(let i=0;i<3;i++) for(let j=0;j<rows;j++) {
      rect([deep,brown,black,tan][Math.floor(random()*4)],x+dx*i,y+dy*j,dx-1,dy-1);
    }
    rect(paper,x-1,y+h,w+2,2);
  }
  function shrub(x,y,r) {
    dot(black,x,y,r);
    for(let j=0;j<28;j++) {
      const a=random()*2*PI, t=random()*r;
      dot(j<15?deep:Math.sin(a)<-.5?tan:brown,x+t*Math.cos(a),y+t*Math.sin(a),r*(.09+random()*.24));
    }
  }
  function palm(x,y,h) {
    g.save(); g.translate(x,y-h); g.scale(h/65,h/65);
    line(black,5,0,65,4,32,0,0);
    for(let j=-4;j<=4;j++) {
      const x=j*8,y=26-Math.abs(j)*6;
      g.save(); g.rotate(j*.31);
      g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(x*.6,-35,x,y);
      g.quadraticCurveTo(x*.5,-14,0,0); g.fillStyle=j%2?deep:black; g.fill();
      for(let k=0;k<6;k++) line(k%2?brown:deep,1.6,x*k/7,-10,x*(k+2)/8,3+k*1.7);
      g.restore();
    }
    g.restore();
  }

  // 政大記憶網「志希樓」第二張。1958 年是兩翼完工年份，拍攝日期未載。
  // https://nccuwiki.lib.nccu.edu.tw/index.php/志希樓
  print(0,'1958 完工','志希樓　昔日的圖書館',()=>{
    rect(paper,0,0,498,84);
    poly(pale,0,32,125,58,498,27,498,161,0,169);
    poly(deep,0,27,125,57,138,48,498,20,498,64,143,80,0,53);
    for(let j=0;j<13;j++) line(brown,.9,146-j*1.4,48+j*2,498,20+j*2.6);
    rect(deep,0,119,498,40);
    for(let j=0;j<4;j++) {
      windowGrid(5+38*j,62+6*j,32,36);
      windowGrid(5+38*j,124,28,31,4);
      rect(light,37+38*j,59+6*j,7,100);
    }
    windowGrid(450,75,36,31);
    rect(black,248,124,172,41);
    for(let j=0;j<6;j++) {
      rect(brown,253+j*31,129,5,36);
      rect(light,253+j*31,136,3,29);
    }
    poly(tan,420,33,441,49,441,156,420,165);
    poly(light,243,44,420,33,420,164,410,163,410,131,252,133,252,164,243,164);
    poly(black,250,51,411,41,411,49,250,60);
    for(let j=0;j<5;j++) windowGrid(254+j*32,75-j*1.6,27,38+j*1.6);
    for(let j=0;j<3;j++) text(black,281+j*39,70-j*2,14,'館書圖'[j]);
    line(tan,3,252,128,410,126);
    poly(pale,0,184,120,163,250,176,148,193,0,191);
    for(let j=0;j<24;j++) shrub(j*14,156,12);
    for(let j=0;j<11;j++) shrub(374+j*13,145+6*random(),15);
    for(const [x,y,h] of [[52,161,56],[166,166,45],[205,159,75],[240,161,50],[267,162,43],[493,160,68]]) palm(x,y,h);
    for(const [x,end,y] of [[113,316,164],[362,503,159]]) {
      poly(deep,x,y,end,y+4,end,y+23,x,y+14);
      for(let j=x;j<end;j+=5) dot(random()<.5?brown:tan,j,y+(j-x)*.026,4);
    }
    for(let j=0;j<8;j++) shrub(122,182-j*6,15-j);
  });

  // 政大校訊「四維堂：政大精神不朽象徵」，第 25、50 屆畢業紀念冊。
  // https://www.nccu.edu.tw/p/404-1000-19767.php?Lang=zh-tw
  print(1,'第 25 屆','畢業紀念冊　四維堂前庭',()=>{
    rect(pale,0,0,498,115);
    for(let j=0;j<6;j++) line(light,1,j*85,10+j,78+j*85,18+j);
    poly(tan,0,93,134,30,290,30,444,72,498,99,498,166,0,172);
    poly(light,15,97,139,29,139,158,15,170);
    for(let j=0;j<7;j++) {
      const k=j*13+j*j*.65;
      windowGrid(19+k,102-k*.48,9+j,26+k*.19,7);
      rect(paper,16+k,102-k*.48,4,68+k*.37);
      rect(deep,19+k,146-k*.15,10+j,24);
    }
    poly(paper,147,64,178,48,266,53,266,160,147,163);
    rect(deep,152,75,13,77);
    rect(tan,176,69,74,89);
    for(let j=0;j<4;j++) {
      windowGrid(182+j*16,72+j*.5,12,31);
      windowGrid(182+j*16,126,12,31,4);
    }
    rect(brown,176,106,74,17);
    poly(paper,220,48,283,22,283,156,256,162,256,55,220,53);
    poly(light,283,22,425,41,425,157,283,158);
    poly(tan,425,69,446,72,446,158,425,157);
    rect(brown,332,54,75,61);
    for(let j=0;j<3;j++) {
      text(deep,332+j*24,48+j*3,14,'堂維四'[j]);
      windowGrid(336+j*23,57+j*1.9,18,55-j*1.9,7);
    }
    poly(tan,407,54,424,114,407,114);
    rect(deep,298,118,139,38);
    for(let j=0;j<4;j++) {
      windowGrid(310+j*33,123,28,34,4);
      rect(pale,304+j*33,117,5,43);
    }
    poly(paper,296,113,438,111,433,117,301,119);
    poly(deep,301,119,433,117,424,123,312,127);
    poly(brown,0,157,285,154,386,176,243,191,0,172);
    line(deep,2,482,158,482,62,469,59,494,59);
    for(const x of [469,494]) dot(light,x,60,5);
    for(const x of [64,111,157,274,453,489]) {
      line(black,3,x,163,x-1,114);
      for(let j=0;j<6;j++) shrub(x-6+random()*11,148-j*7,13-j);
    }
    for(const x of [21,67,83,119,185,199,215,248,311,323,455,483]) shrub(x,160+random()*5,10+random()*7);
    for(let j=0;j<78;j++) {
      const x=j*5,y=x<245?159+.09*x:181-.08*(x-245);
      rect(x<245?paper:pale,x,y,4,10);
      poly(light,x,y,x+2,y-3,x+4,y);
    }
    line(tan,2,0,171,247,193,389,181);
  });

  print(2,'第 50 屆','畢業紀念冊　四維堂大會考',()=>{
    rect(light,0,0,498,125); rect(tan,0,126,498,88);
    for(const x of [0,421]) {
      rect(black,x,87,77,45); rect(brown,x,76,77,10);
      rect(paper,x,73,77,3); rect(tan,x,91,42,41);
    }
    for(let j=0;j<4;j++) text(brown,152+j*50,19,19,'誠精愛親'[j]);
    rect(black,70,24,312,103);
    rect(brown,96,41,260,75);
    for(let j=0;j<50;j++) {
      rect(tan,96+j*5.2,41,2,75);
      rect(pale,96+j*5.2,47,1,64);
    }
    for(const x of [96,338]) {
      rect(pale,x,43,18,80);
      for(let j=0;j<4;j++) rect(light,x+4*j,43,2,80);
    }
    for(let j=0;j<10;j++) {
      const x=95+j*29;
      g.beginPath(); g.moveTo(x-15,38); g.quadraticCurveTo(x,59+random()*6,x+15,38);
      g.fillStyle=deep; g.fill();
    }
    line(tan,2,70,35,382,35);
    rect(deep,70,125,312,9);
    for(let j=0;j<10;j++) rect(light,79+j*32,126,8,2);
    // 從後排朝舞台看，桌列隨走道向兩側展開，監考員站在中間。
    poly(pale,225,208,241,134,262,134,300,208);
    for(let row=0;row<9;row++) {
      const s=.55+row*.105,y=137+row*4.15+row*row*.62;
      for(let col=-10;col<=10;col++) {
        const x=247+(col*31+(col>0?33:-18))*s+(random()-.5)*6;
        if(x< -33||x>530) continue;
        g.save(); g.translate(x,y); g.scale(s,s);
        rect(deep,-14,-2,28,14); rect(light,-13,-2,25,5);
        rect(paper,-8,-3,15,5);
        const coat=[paper,pale,deep,brown,black][Math.floor(random()*5)];
        line(coat,4,-10,6,-12,1,-4,-2);
        line(coat,4,9,6,12,-1,5,0);
        dot(black,random()*5-3,-3,4.5);
        poly(coat,-6,0,5,0,10,4,9,14,-9,14,-10,5);
        rect(tan,-9,10,18,2);
        rect(black,-10,12,20,2); g.restore();
      }
    }
    for(const [x,y,s] of [[219,143,.53],[253,180,1]]) {
      g.save(); g.translate(x,y); g.scale(s,s);
      dot(black,0,-35,5);
      line(black,5,-4,-17,-5,0); line(black,5,3,-17,5,0);
      poly(x===219?accent:paper,-9,-29,5,-30,9,-15,-6,-14);
      line(pale,3,-8,-26,-11,-12); g.restore();
    }
  });
  // 同一張畫布剩下的右下角供門廳白色看板、黑白直式海報共用。
  g.save(); g.translate(512,256);
  rect('#fffdf5',0,0,352,256); rect(accent,12,12,78,6);
  text(brown,185,23,14,'國立政治大學圖書館');
  text(black,10,78,51,'來一場');
  text(black,8,151,71,'政大校史');
  text(accent,9,221,54,'時光旅行吧！');
  line(black,2,13,239,333,239);
  g.restore();
  g.save(); g.translate(864,256);
  rect('#232326',0,0,160,256); rect('#fdfdfd',8,8,144,240);
  text('#212127',18,35,19,'政大校史展');
  line('#343439',1,18,43,141,43);
  g.drawImage(g.canvas,163,7,333,208,14,52,132,84);
  g.drawImage(g.canvas,54,264,408,204,14,142,132,66);
  g.globalCompositeOperation='saturation'; rect('#777777',12,51,136,158);
  g.globalCompositeOperation='source-over';
  text('#28282b',18,229,15,'指南山下的記憶');
  g.restore();
})});
const historyFrames=[crop(2,2,508,252),crop(514,2,508,252),crop(2,258,508,252)];
function historyPhoto(i,x,y,z,w,h,yaw=0) {
  face(x,y,z,w,h,historyArt,yaw,historyFrames[i]);
}
