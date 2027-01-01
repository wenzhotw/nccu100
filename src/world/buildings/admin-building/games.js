/**
 * 八層集章的遊戲只在玩家操作時更新。共用 E 和觸控開啟，
 * 卡片可直接點，也可用 Tab、Enter 或標示的數字鍵操作。
 */
import { AU } from '../../../systems/audio.js';
import { sheet,emblem } from './album.js';
import { muralPrint } from './heritage.js';

export function add(root,tag,cls='',text=''){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text)el.textContent=text;
  root.appendChild(el);
  return el;
}
export function button(root,text,fn,cls='',hotkey=null){
  const b=add(root,'button',cls,text);
  b.type='button';b.onclick=fn;
  if(hotkey!=null){
    b.dataset.key=hotkey;b.setAttribute('aria-keyshortcuts',String(hotkey));
  }
  return b;
}
function shuffle(src){
  const a=src.slice();
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

export const printOf=book=>book.print??=muralPrint();

export function entrance({play,note,award}){
  note('騎樓在一樓。從廣場爬上大階梯，進門看到陶壁時，人在幾樓？');
  const drawing=add(play,'div','ab-facade');
  drawing.setAttribute('aria-label','下方是騎樓，上方是廣場側的正門。');
  for(let i=0;i<3;i++){
    const line=add(drawing,'div');
    for(let p=0;p<7;p++)add(line,'i');
  }
  const choice=add(play,'div','ab-choice');
  for(const n of [1,2,3]){
    button(choice,n+'F',()=>{
      if(n===2){award();return;}
      AU.sfx('blip');drawing.dataset.try=n;
      note(n===1?'再抬頭看看，正門在騎樓的上一層。':'三樓是學務處，再往下一層。');
    },'',n);
  }
}

// 每次從完整拼圖錯開六塊。正確的陶片會固定住，連點同一塊可以取消。
export function relief({play,actions,note,book,award}){
  const picture=printOf(book);
  const grid=add(play,'div','ab-mural');
  const order=book.order??=(()=>{
    const a=Array.from({length:9},(_,i)=>i),mix=shuffle(a).slice(0,6);
    for(let k=0;k<6;k+=2)[a[mix[k]],a[mix[k+1]]]=[mix[k+1],mix[k]];
    return a;
  })();
  let first=-1;
  const nodes=order.map((_,i)=>{
    const b=button(grid,'',()=>turn(i),'',i+1);
    const part=sheet(128,165);b.append(part);
    add(b,'small','',String(i+1));
    return b;
  });
  function show(){
    for(const [i,tile] of order.entries()){
      const b=nodes[i],correct=tile===i;
      b.disabled=correct;
      b.setAttribute('aria-pressed',String(i===first));
      b.setAttribute('aria-label','第 '+(i+1)+' 格'+(correct?'，已拼好':i===first?'，已選':''));
      b.classList.remove('ab-clue');
      const ctx=b.firstChild.getContext('2d');
      ctx.drawImage(picture,128*(tile%3),165*Math.floor(tile/3),128,165,0,0,128,165);
    }
  }
  function turn(i){
    if(i===order[i])return;
    if(first<0||first===i){
      first=first<0?i:-1;show();AU.sfx('select');
      note(first<0?'選兩塊陶片交換，讓藍釉從上方一路接到底。':'再選一塊交換。想取消就再按一次。');
      return;
    }
    const j=first;first=-1;
    [order[i],order[j]]=[order[j],order[i]];
    show();
    const left=order.reduce((sum,v,k)=>sum+Number(v!==k),0);
    if(!left){book.order=null;award();return;}
    const fit=order[i]===i||order[j]===j;
    AU.sfx(fit?'grab':'blip');
    note((fit?'接上了！':'從陶片的折角和底磚找接縫。')+'還有 '+left+' 塊。');
  }
  button(actions,'提示',()=>{
    const i=order.findIndex((t,k)=>t!==k),j=order.indexOf(i);
    const ref=play.querySelector('.ab-original');
    if(ref){ref.remove();grid.hidden=false;actions.querySelector('.ab-peek').textContent='看原圖';}
    first=-1;show();
    nodes[i].classList.add('ab-clue');nodes[j].classList.add('ab-clue');
    note('試著交換第 '+(i+1)+' 格和第 '+(j+1)+' 格。');
  });
  button(actions,'看原圖',function(){
    const ref=play.querySelector('.ab-original');
    if(ref){ref.remove();grid.hidden=false;this.textContent='看原圖';return;}
    const copy=sheet(384,496);copy.getContext('2d').drawImage(picture,0,0);
    copy.className='ab-original';grid.hidden=true;play.append(copy);
    this.textContent='回拼圖';
  },'ab-peek');
  note('交換兩塊陶片，拼回眼前的《傳承》。拼對就會固定。');
  show();
}

export function twins({play,note,award}){
  // 牌面配對只用圖形，不須辨認顏色。一對翻錯後，下一次選牌再翻回去。
  const keys=shuffle([9,9,3,3,10,10]),names={9:'鑰匙',3:'上下舖',10:'屋頂'};
  const tray=add(play,'div','ab-twins');
  let current=-1,miss=-1,pairs=0;
  const cards=keys.map((id,i)=>{
    const b=button(tray,'',()=>pick(i),'',i+1);
    const canvas=sheet(160);emblem(canvas.getContext('2d'),id,80,80,163,'#335579',false);
    b.append(canvas);add(b,'b','',String(i+1));
    b.setAttribute('aria-label','翻第 '+(i+1)+' 張');
    return b;
  });
  function side(i,up){
    const card=cards[i];
    card.setAttribute('aria-pressed',String(up));
    card.setAttribute('aria-label',(i+1)+(up?'　'+names[keys[i]]:'　翻牌'));
  }
  function pick(i){
    if(miss!==-1){side(miss,false);side(current,false);current=miss=-1;}
    if(current===i)return;
    side(i,true);
    if(current===-1){
      current=i;AU.sfx('select');note('翻到'+names[keys[i]]+'，另一張藏在哪裡？');return;
    }
    if(keys[current]!==keys[i]){
      miss=i;note('一張是'+names[keys[current]]+'，另一張是'+names[keys[i]]+'。再翻一張試試。');
      AU.sfx('blip');return;
    }
    cards[current].disabled=cards[i].disabled=true;
    current=-1;
    if(++pairs===3){award();return;}
    note('配成一對！還差 '+(3-pairs)+' 對。');AU.sfx('grab');
  }
  note('準備搬進宿舍了，把鑰匙、床舖和小屋各翻成一對。');
}

export function fieldTrip({play,note,award,actions,done,book,other}){
  book.classroom|=other?2:1;
  if(book.classroom===3){book.classroom=0;award();return;}
  const title=other?'半圓陽台':'通識教育中心';
  const otherTitle=other?'通識教育中心':'半圓陽台';
  const lines=add(play,'div','ab-trip');
  add(lines,'b','',title+'　✓');add(lines,'i','','↓');add(lines,'b','',otherTitle);
  note(other?'第一站到了。走回外廊，往後梯方向找到右側的通識教育中心。':'第二站要在天井邊觀察校園。往註冊組方向走，從會議室對面的開口轉進去。');
  button(actions,'出發',done,'ab-main');
}

// 模擬樓層分揀。文字只用導覽裡真的能走到的單位，不讀取或送出任何資料。
export function letters({play,note,award}){
  const boxes=[[3,'住宿輔導組'],[4,'通識教育中心'],[8,'英語教學資源中心']];
  const stack=shuffle(boxes);
  const mail=add(play,'div','ab-letter');
  const mark=add(mail,'small'),address=add(mail,'b');
  const row=add(play,'div','ab-choice');
  const labels=boxes.map(([n],i)=>button(row,n+'F',()=>send(n),'',i+1));
  function next(){
    mark.textContent='校內傳遞　'+(4-stack.length)+' / 3';
    address.textContent=stack.at(-1)[1]+'　收';
    mail.classList.remove('ab-mail-in');
    mail.getBoundingClientRect();mail.classList.add('ab-mail-in');
    for(const el of labels)el.disabled=false;
  }
  function send(floor){
    const [target,who]=stack.at(-1);
    if(target!==floor){
      labels[boxes.findIndex(b=>b[0]===floor)].disabled=true;
      note(who+'在 '+target+' 樓，換一格看看。');AU.sfx('blip');return;
    }
    stack.pop();if(!stack.length){award();return;}
    note('投進 '+floor+' 樓的格子了！下一封要送到哪裡？');AU.sfx('grab');next();
  }
  note('看收件單位，把三封遊戲信件分進對的樓層。');next();
}

// 校史的三個時點取自校史館與秘書處。英文短句只用作八樓的造句遊戲。
export function lineUp({play,note,award},years){
  const entries=years?['大樓動工','陶壁創作','大樓啟用']:['Pass','it','on.'];
  const progress=add(play,'div','ab-sort'+(years?' years':''));
  const result=entries.map((e,i)=>{
    const wrap=add(progress,'div');
    if(years)add(wrap,'small','',['1986','1989','1990'][i]);
    return add(wrap,'b','','？');
  });
  const choices=add(play,'div','ab-choice');
  let step=0;
  function choose(k,b){
    if(k!==step){
      note(years?['大樓得先開始蓋。','朱邦雄在大樓啟用前一年完成《傳承》。'][step]:
        ['「傳遞」的動詞是 pass。','把要傳下去的東西放在動詞後面。'][step]);
      AU.sfx('blip');return;
    }
    b.disabled=true;
    result[k].textContent=entries[k];result[k].className='ab-in-place';
    if(++step===3){award();return;}
    AU.sfx('grab');
    note(years?'再接上 '+[1986,1989,1990][step]+' 年的那一件事。':'下一個字是哪一個？');
  }
  const order=shuffle([0,1,2]);
  if(order[0]===0)order.push(order.shift());
  order.forEach((k,i)=>{
    const b=button(choices,entries[k],()=>choose(k,b),'',i+1);
  });
  note(years?'校史剪報的標題打亂了。從最早的那件事開始排。':'把「傳下去」寫在卡片上。依序選字，拼成一句英文。');
}

export function workshop({play,actions,note,book,award}){
  const drawing=sheet(1000,300),g=drawing.getContext('2d');
  drawing.className='ab-paint';drawing.setAttribute('aria-label','創意屋畫紙');
  play.append(drawing);
  if(book.sketch)g.drawImage(book.sketch,0,0);
  let color='#203669',held=null,previous,painted=!!book.sketch;
  const tray=add(play,'div','ab-palette');
  const inks=[['靛藍','#203669'],['朱紅','#b94024'],['茶綠','#14694e'],['金橘','#db721e']];
  const pens=inks.map(([title,tint])=>{
    const b=button(tray,'',()=>{
      color=tint;select();AU.sfx('select');
    });
    b.style.setProperty('--ab-ink',tint);b.setAttribute('aria-label',title);
    return b;
  });
  function select(){
    pens.forEach((b,i)=>b.setAttribute('aria-pressed',String(inks[i][1]===color)));
  }
  select();
  const point=e=>{
    const r=drawing.getBoundingClientRect();
    return [(e.clientX-r.left)*1000/r.width,(e.clientY-r.top)*300/r.height];
  };
  drawing.onpointerdown=e=>{
    if(held!==null||e.button!==0)return;
    e.preventDefault();drawing.setPointerCapture(e.pointerId);held=e.pointerId;
    previous=point(e);g.fillStyle=color;g.beginPath();g.arc(...previous,5,0,Math.PI*2);g.fill();painted=true;
  };
  drawing.onpointermove=e=>{
    if(e.pointerId!==held)return;
    const p=point(e);g.beginPath();g.lineCap='round';g.strokeStyle=color;g.lineWidth=10;
    g.moveTo(...previous);g.lineTo(...p);g.stroke();previous=p;
  };
  drawing.onpointerup=drawing.onpointercancel=drawing.onlostpointercapture=e=>{if(e.pointerId===held)held=null;};
  button(tray,'錦鯉圖章',()=>{
    for(const [x,y,size] of [[236,129,300],[518,184,208],[764,134,261]])emblem(g,11,x,y,size,color,false);
    AU.sfx('select');painted=true;
  });
  button(actions,'重畫',()=>{g.clearRect(0,0,1000,300);painted=false;});
  button(actions,'印在卡片上',()=>{
    if(!painted){note('畫上一筆或選「錦鯉圖章」，就能印到明信片。');return;}
    const clean=sheet(1000,300);clean.getContext('2d').drawImage(drawing,0,0);
    book.sketch=clean;award();
  },'ab-main');
  note('畫下中庭的一景，也可以蓋錦鯉圖章。集滿八枚章，這幅畫會出現在紀念明信片上。');
}
