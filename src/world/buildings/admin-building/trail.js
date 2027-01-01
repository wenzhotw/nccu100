/**
 * 在本棟內找八枚章。這本小冊只在本頁遊戲中保留，不使用主線數量、存檔或個人資料。
 * 所有入口都走遊戲原有的近距離互動。卡片蓋住畫面時使用既有的暫停繪圖機制。
 */
import { late } from '../../../core/late.js';
import { state } from '../../../core/state.js';
import { vel,pos } from '../../../core/gameplay.js';
import { toast } from '../../../ui/dialog.js';
import { AU } from '../../../systems/audio.js';
import { seal,postcard,prints,printOn } from './album.js';
import { add,button,printOf,entrance,relief,twins,fieldTrip,letters,lineUp,workshop } from './games.js';
import { cycleFocus } from './guide.js';
import { KOI_STAND } from './koi.js';
import { balconyZ } from './lookouts.js';
import './trail.css';

const stops=[
  null,
  ['騎樓','找另一個入口','沿綠色步道走到騎樓出口前，看藍色的 1F 指標。','為了防淹水及穩固地基，大樓底盤挑高了。從廣場往上走，一進正門就是二樓。',entrance],
  ['傳承','拼回陶壁','從廣場進門，直走到大廳中央的彩色陶壁。','朱邦雄把補鍋師傅隨身帶的一串鐵片，變成了《傳承》。沿著藍色陶片往下看，收尾像不像甩出去的一撇？',relief],
  ['住宿組','宿舍翻翻牌','從雙電梯走到右側走廊，往後梯走，進到住宿輔導組櫃檯前。','找到鑰匙，也找到住宿組了。從這裡沿右廊繼續往後走，轉過角就能找到職涯發展中心。',twins],
  ['通識中心','天井觀察課','在右廊找通識教育中心和會議室對面的半圓陽台。兩個地方都要走到。','從右廊穿過短短的通道，就能看到二樓庭院。換到另一邊的陽台，還能看見剛才站過的位置。',fieldTrip],
  ['文書組','今天我分信','沿後廊找到文書組，再往右看一格格的信櫃。','這排格子是公文信件交換中心。學校各單位會派指定的人來交接文件。',letters],
  ['秘書處','排校史剪報','從雙電梯走到右廊，找靠近正門這一側的秘書處。','1986 年動工、1989 年創作陶壁、1990 年啟用。大樓剛開始用的時候，《傳承》就已經在等第一批訪客了。',ctx=>lineUp(ctx,true)],
  ['創意屋','畫一張紀念卡','從雙電梯走到前廊中央，找看得到長桌和吊燈的創意屋格窗。','收下你的畫了。想換個顏色或再畫一張，隨時可以回到創意屋的窗前。',workshop],
  ['160812','把話傳下去','從前廊往左走，轉進左廊往後梯方向，找寫著 160812 的綠色側牌。','Pass it on. 把它傳下去。站在英語教學資源中心門外，這三個字也能用來說二樓的《傳承》。',ctx=>lineUp(ctx,false)],
];
const places=[
  [1,-13.25,-4.24,2.16],[2,0,1.4,2.47],[3,15.54,-12.741,1.96],[4,13.83,-15.903,2.12],
  [5,9.854,-21.55,2.024],[6,13.73,6.286,1.913],[7,-1.618,9.19,2.13],[8,-13.736,-13.902,2.042],
];
// 從海報翻到樓層圖。天井的視角跟著這一側走廊；其他站直接對應圖上的地名。
function destination(i,n,x){
  if(i===3&&n>=4)return [n,(x<0?'左廊':'右廊')+'　中庭小陽台','隔著天井，找找另一邊和你一樣的半圓陽台。'];
  return [
    [2,'正門廣場出口','從廣場走進玻璃正門，一進來就是二樓。'],
    [2,'《傳承》','陶片的位置亂了，去大廳把《傳承》拼回來。'],
    [2,'錦鯉池','靠近八角池按「看錦鯉」，三尾魚會朝水波游過來。'],
    [4,'右廊　中庭小陽台','從四樓的欄杆往下望，還認得二樓的拱窗嗎？'],
    [5,'公文信件交換中心','文書組旁有一排木格子。看看手上的信，對照收件人再投。'],
    [6,'秘書處','大樓動工、陶壁創作、大樓啟用，哪件事排中間？'],
    [7,'創意屋','畫好後按「印在卡片上」，再集滿八枚章就能領明信片。'],
    [8,'英語教學資源中心','找出寫著 160812 的側牌，試試怎麼用三個英文單字傳話。'],
    [3,'住宿輔導組','宿舍的鑰匙藏在哪兩張牌後面？去三樓翻翻看。'],
    [2,'許願料理','到交誼廳的吧檯挑主食、主菜和蔬果，看看自己的盤子裝了什麼。'],
    [2,'茶籤飲料機','在左後梯旁按一罐茶，等它滾出來，再拿起來讀茶籤。'],
    [1,'1F 無障礙通路指標','沿著綠色步道和黃扶手，找出通往騎樓的另一個入口。'],
  ][i];
}
function focus(el){el.focus({preventScroll:true});}
function ready(){
  if(state.busy||state.recoveryOpen)return false;
  state.busy=true;vel.set(0,0,0);late.resetHeldInput?.();
  return true;
}
function release(el,before,leaving){
  el.remove();late.resetHeldInput?.();
  if(!leaving){
    state.busy=false;
    if(before?.isConnected)focus(before);
  }
}

export function walkabout({nav,spot,camera,read,guide,repaint}){
  const book={won:new Set(),classroom:0,sketch:null,order:null,print:null};
  let close=null,watching=null;
  const total=()=>book.won.size+' / 8';
  function where(n){
    if(n===4&&book.classroom===1)return '從通識教育中心往註冊組走，會議室對面有通往陽台的小走廊。';
    if(n===4&&book.classroom===2)return '走回右廊，朝後梯走到通識教育中心。';
    return stops[n][2];
  }
  function hint(n){
    if(!book.won.size&&!book.classroom&&!book.order)return '';
    if(book.won.has(n))return '已蓋章　'+stops[n][0];
    if(n===4&&book.classroom===1)return '找印章　半圓陽台';
    return '找印章　'+stops[n][0];
  }
  function show(floor=0,other=false,clue=0,board=null){
    if(!ready())return;
    const prior=document.activeElement,el=add(document.body,'div');
    el.id='admin-trail';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    el.setAttribute('aria-labelledby','ab-title');el.tabIndex=-1;
    const panel=add(el,'section','ab-panel'),head=add(panel,'header');
    const title=add(head,'h2');title.id='ab-title';
    const tally=add(head,'b');
    // 開冊時 3D 暫停重畫。螢幕轉向會清空畫布，只在尺寸或觀察角度改變時補畫。
    const redraw=()=>{if(el.isConnected)repaint();};
    window.addEventListener('resize',redraw);
    window.addEventListener('webglcontextrestored',redraw,true);
    function lowerView(){
      camera.balcony(null);
      el.classList.remove('ab-looking');
      document.body.classList.remove('admin-balcony-view');
    }
    const done=(leaving=false)=>{
      if(!el.isConnected)return;
      if(el.classList.contains('ab-looking'))lowerView();
      window.removeEventListener('resize',redraw);
      window.removeEventListener('webglcontextrestored',redraw,true);
      close=null;release(el,prior,leaving===true);
    };
    close=done;
    button(head,'返回探索',()=>done(),'ab-close');
    const body=add(panel,'div','ab-body');
    const play=add(body,'div','ab-play'),side=add(body,'div','ab-side');
    const place=add(side,'h3'),message=add(side,'p'),actions=add(side,'div','ab-actions');
    message.setAttribute('aria-live','polite');
    function note(s){message.textContent=s;}
    function page(name,label,location){
      panel.dataset.screen=name;title.textContent=label;tally.textContent=total();
      place.textContent=location;play.replaceChildren();actions.replaceChildren();note('');
      panel.scrollTop=0;focus(el);
    }
    // 紙張順序和夾子都與實際公告欄相同。即使同時收到校園消息，也能留在這裡慢慢讀。
    function browseBoard({items,main,hint,x}){
      page('poster',nav.floor+'F　走廊海報','');
      const image=add(play,'canvas');
      image.width=624;image.height=664;
      const row=add(side,'div','ab-prints');
      row.setAttribute('role','group');row.setAttribute('aria-label','同一面公告欄');
      side.prepend(row);
      let selected,go,goal;
      const choices=items.map((i,k)=>{
        const b=button(row,'',()=>{choose(k);AU.sfx('select');},'',k+1);
        b.setAttribute('aria-label',prints[i]);b.title=prints[i];
        if(k===main)b.classList.add('ab-clip');
        const small=add(b,'canvas');small.width=156;small.height=166;printOn(small,i);
        return b;
      });
      const route=button(actions,'',()=>{done();guide(go,goal);},'ab-main');
      function choose(k){
        selected=k;const i=items[k];
        const dest=destination(i,nav.floor,x);
        // 七樓這張錦鯉圖案是創意屋的圖章。四樓則邀請玩家從陽台辨認池子。
        if(k===main&&i===2&&nav.floor===7)[go,goal]=destination(6,nav.floor,x);
        else if(k===main&&i===2&&nav.floor===4)[go,goal]=destination(3,nav.floor,x);
        else [go,goal]=dest;
        printOn(image,i);image.setAttribute('aria-label',prints[i]+'海報');
        choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===k)));
        tally.textContent=(k+1)+' / '+items.length;
        place.textContent=go+'F　'+(i===3||i===2&&go!==2?goal.split('　').pop():prints[i]);
        note(k===main?hint:dest[2]);
        route.textContent=go===nav.floor?'看這裡怎麼走':'找電梯去 '+go+'F';
      }
      choose(main);
      el.addEventListener('keydown',e=>{
        if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
        if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
          e.preventDefault();choices[(selected+(e.key==='ArrowRight'?1:-1)+items.length)%items.length].click();
        }
        if(e.code==='KeyE'){e.preventDefault();done();}
      });
    }
    function reward(){
      page('reward','八層走透透','八枚都蓋好了！');
      const image=postcard(printOf(book),book.sketch);
      play.append(image);
      note('這是你的行政大樓明信片。右下角留著你在七樓畫的那一筆。');
      button(actions,'儲存圖片',()=>{
        const a=document.createElement('a');
        a.href=image.toDataURL('image/png');a.download='蓋亞造界．行政大樓紀念明信片.png';
        a.click();
      },'ab-main');
      button(actions,'翻集章冊',()=>album(floor));
    }
    function album(target=0){
      page('book','大樓集章冊','從二樓開始，或任選一站');
      const grid=add(play,'div','ab-book');
      const entries=[];
      let selected=0;
      const showRoute=button(actions,'',()=>{done();guide(selected);},'ab-more');
      showRoute.hidden=true;
      function browse(n){
        selected=n;
        showRoute.hidden=false;
        showRoute.textContent=n===nav.floor?'看這站怎麼走':'找電梯去 '+n+'F';
        place.textContent=n+'F　'+stops[n][0]+(book.won.has(n)?'　✓':'');
        note(where(n));for(const [i,b] of entries.entries())if(b)b.setAttribute('aria-pressed',String(i===n));
      }
      for(let n=1;n<=8;n++){
        const b=button(grid,'',()=>{browse(n);AU.sfx('select');},'',n);
        entries[n]=b;b.append(seal(n,book.won.has(n)));
        add(b,'span','',(book.won.has(n)?n+'F ':'')+stops[n][0]);
        b.setAttribute('aria-label',n+'樓 '+stops[n][0]+(book.won.has(n)?' 已蓋章':' 未蓋章'));
      }
      if(target)browse(target);
      else note('點樓層找線索，再走到現場互動。集滿八枚，就有一張可以帶走的明信片。');
      actions.prepend(add(actions,'small','','方位以背對廣場為準。重新整理網頁後重算。'));
      if(book.won.size===8)button(actions,'看明信片',reward,'ab-main');
      if(floor)button(actions,'回到本站',()=>begin(false));
    }
    function achievement(fresh,replay=false){
      const won=book.won.size;
      page('won',floor+'F　'+stops[floor][0],fresh?(won===8?'八枚章都集滿了！':'蓋好第 '+won+' 枚章！'):replay?'這次也完成了！':'這一站已蓋章');
      const stamp=seal(floor);play.append(stamp);
      if(fresh)stamp.classList.add('ab-stamp');
      note(stops[floor][3]);
      button(actions,won===8?'領紀念明信片':'看下一站',won===8?reward:()=>{
        let n=floor;
        do{n=n%8+1;}while(book.won.has(n));
        album(n);
      },'ab-main');
      button(actions,floor===7?'再畫一次':'再玩一次',()=>begin(true));
    }
    function award(){
      const first=!book.won.has(floor);
      book.won.add(floor);AU.sfx('gem');achievement(first,!first);
    }
    function begin(replay){
      if(!floor){album(clue);return;}
      if(book.won.has(floor)&&!replay&&!(floor===4&&book.classroom)){achievement(false);return;}
      const [name,label,,,game]=stops[floor];
      page('game'+floor,label,floor+'F　'+(other?'半圓陽台':name));
      game({play,actions,note,book,award,done,other});
      if(panel.dataset.screen==='game'+floor)button(actions,'集章冊',()=>album(floor),'ab-more');
    }
    function observe(){
      // 先從欄杆內看中庭。記下觀察才計入到訪，取消不會提前拿章。
      page('observe','天井觀察課','');
      el.classList.add('ab-looking');document.body.classList.add('admin-balcony-view');
      const side=pos.x>0?1:-1;
      const labels=['中庭雙梯','對面陽台','錦鯉池'];
      const captions=['兩座樓梯從二樓通往三樓','對面也有半圓形的陽台','大廳後方的八角池'];
      const views=[side,0,-side];
      const choices=views.map((v,i)=>button(play,labels[v+1],()=>{see(i);AU.sfx('select');},'',i+1));
      function see(i){
        const dir=views[i];
        camera.balcony(dir);redraw();
        title.textContent=captions[dir+1];
        choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      }
      see(1);
      button(actions,'記下這一站',()=>{lowerView();redraw();begin(false);},'ab-main');
    }
    el.onkeydown=e=>{
      e.stopPropagation();
      if(e.repeat){e.preventDefault();return;}
      if(e.key==='Escape'){e.preventDefault();done();return;}
      if(e.key==='Tab'){cycleFocus(el,e);return;}
      if(/^[1-9]$/.test(e.key)){
        e.preventDefault();
        const b=el.querySelector('button[data-key="'+e.key+'"]:enabled');
        if(b&&b.getClientRects().length)b.click();
      }
    };
    // 答對後按鈕可能停用或移除。只在焦點離開整本集章冊時接手，讓 Esc、數字鍵繼續有效。
    el.addEventListener('focusout',e=>{
      if(el.contains(e.relatedTarget))return;
      queueMicrotask(()=>{
        if(el.isConnected&&!el.contains(document.activeElement))focus(el);
      });
    });
    el.onclick=e=>{if(e.target===el)done();};
    if(board)browseBoard(board);else if(other)observe();else begin(false);
    AU.sfx('open');
  }
  function pond(){
    if(!ready())return;
    const prior=document.activeElement,el=add(document.body,'dialog');
    el.id='admin-pond';el.setAttribute('aria-label','中庭錦鯉池');
    const tray=add(el,'div','ab-water');
    add(tray,'b','','中庭錦鯉池');
    const koi=read(2).koi;
    const swim=button(tray,'喚錦鯉',()=>callFish(),'ab-main');
    const run=()=>{
      if(!koi.active){
        swim.disabled=false;swim.textContent='再喚一次';watching=null;
      }
    };
    function callFish(){
      if(!koi.start(pos.x,pos.z))return;
      AU.sfx('splash');
      // 再喚一次時先把鍵盤交回仍可用的按鈕，讓玩家能隨時按 Esc 離開。
      if(document.activeElement===swim)focus(back);
      swim.textContent='游過來了';swim.disabled=true;
      watching=dt=>{koi.update(dt);run();};
    }
    const done=leaving=>{
      if(!el.isConnected)return;
      koi.cancel();camera.pond(false);close=null;watching=null;
      document.removeEventListener('visibilitychange',hide);
      document.body.classList.remove('admin-pond-view');
      el.close();release(el,prior,leaving===true);
    };
    const hide=()=>{if(document.hidden)done();};
    close=done;
    const back=button(tray,'回到池畔',()=>done());
    el.oncancel=e=>{e.preventDefault();done();};
    el.onkeydown=e=>{
      e.stopPropagation();
      if(e.repeat){e.preventDefault();return;}
      if(e.key==='Escape'){e.preventDefault();done();}
      else if(e.key==='Tab')cycleFocus(el,e);
      else if(e.code==='KeyE'||e.code==='KeyF'){e.preventDefault();callFish();}
    };
    document.addEventListener('visibilitychange',hide);
    document.body.classList.add('admin-pond-view');
    camera.pond(true);el.showModal();focus(back);callFish();
  }

  // 政大委外簡介提及在交誼廳許願想吃的菜。餐點為遊戲搭配，沒有交易或連線送單。
  async function wish(){
    if(!ready())return;
    const before=document.activeElement,el=add(document.body,'dialog');
    const room=read(2);
    el.id='admin-supper';el.setAttribute('aria-labelledby','ab-order-title');
    let service=null;
    const done=leaving=>{
      if(!el.isConnected)return;
      if(service)service.group.visible=false;
      camera.counter(false);watching=null;close=null;
      document.removeEventListener('visibilitychange',hide);
      document.body.classList.remove('admin-counter-view');
      if(el.open)el.close();
      release(el,before,leaving===true);
    };
    const hide=()=>{if(document.hidden)done();};
    close=done;document.addEventListener('visibilitychange',hide);
    try{
      if(!room.service){
        const {supper}=await import('./supper.js');
        if(!el.isConnected)return;
        const model=supper();
        model.group.position.set(-15.17,1.057,2.463);
        room.group.add(model.group);room.service=model;
      }
      service=room.service;
    }catch(error){
      console.warn('許願料理',error);done();toast('料理暫時無法載入，請再試一次。');return;
    }
    const panel=add(el,'div','ab-kitchen');
    const header=add(panel,'div','ab-ribbon');
    const title=add(header,'b','','許願料理');title.id='ab-order-title';
    const note=add(header,'span');
    note.setAttribute('aria-live','polite');
    const exit=button(header,'回到吧檯',()=>done());
    const tray=add(panel,'div','ab-options');
    const names=['主食','主菜','蔬果'];
    const picks=[];
    const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function choose(i){
      const step=picks.length;
      if(step>=3)return;
      picks.push(i);service.choose(...picks);
      // 剛放上去的這一樣從盤上方落下，前面的配菜與盤子留在原處。
      const family=service.group.children[step+1];
      let time=0;
      const set=y=>{family.position.y=y;};
      for(const g of service.group.children)g.position.y=0;
      if(!calm){
        set(.104);
        watching=dt=>{
          time=Math.min(.235,time+dt);
          set(.104*(1-(time/.235)**2));
          if(time===.235)watching=null;
        };
      }
      draw();AU.sfx(picks.length===3?'gem':'grab');
    }
    function reset(){
      watching=null;
      for(const g of service.group.children)g.position.y=0;
      picks.length=0;service.choose();draw();
    }
    function draw(){
      const step=picks.length;
      tray.replaceChildren();
      if(step<3){
        note.textContent='選'+names[step]+'　'+(step+1)+' / 3';
        const items=service.group.children[step+1].children;
        for(const [i,m] of items.entries()){
          const b=button(tray,m.name,()=>choose(i),'',i+1);
          b.dataset.choice=i;
          b.prepend(add(b,'kbd','',String(i+1)));
        }
      }else{
        note.textContent='上菜了！';
        const order=picks.map((i,k)=>service.group.children[k+1].children[i].name);
        add(tray,'b','ab-made',order.join('、'));
        button(tray,'再配一盤',reset);
      }
      if(el.open)focus(tray.querySelector('button'));
    }
    service.group.visible=true;reset();
    document.body.classList.add('admin-counter-view');
    camera.counter(true);
    el.oncancel=e=>{e.preventDefault();done();};
    el.onkeydown=e=>{
      e.stopPropagation();
      if(e.repeat){e.preventDefault();return;}
      if(e.key==='Escape'){e.preventDefault();done();}
      else if(e.key==='Tab')cycleFocus(el,e);
      else if(/^[123]$/.test(e.key)){e.preventDefault();choose(Number(e.key)-1);}
    };
    el.showModal();focus(exit);AU.sfx('open');
  }

  function station(n,x,z,r,other=false){
    spot(other?'stamp-lookout-'+(x<0?'west':'east'):'stamp-'+n,{x,z,r,label:other?'觀察中庭':stops[n][1]},
      // 陶壁背後是中庭。五樓的籤條在距走廊後牆約 62 公分處，站在側板外也要繞到前面。
      ()=>nav.floor===n&&!nav.flight&&state.grounded&&
        (n!==2||pos.z>.36)&&(n!==5||pos.z> -22.22),()=>show(n,other));
  }
  // 從出生點往左靠近柱子即可翻冊。站在進門點與電梯落點時不搶互動鍵。
  spot('book',{x:-3.56,z:10.91,r:1.64,label:'翻開集章冊'},
    ()=>nav.floor===2&&!nav.flight&&state.grounded&&(pos.z<10.09||pos.z>11.055),()=>show());
  for(const row of places)station(...row);
  for(const x of [-7.08,7.08])station(4,x,balconyZ,1.64,true);
  spot('wish',{x:-15.17,z:2.87,r:1.67,label:'許願料理'},
    ()=>nav.floor===2&&!nav.flight&&state.grounded&&pos.z>2.78&&pos.x> -16.1,wish);
  spot('koi',{...KOI_STAND,label:'看錦鯉'},()=>nav.floor===2&&!nav.flight&&state.grounded,pond);
  // 路過就能抽茶籤，不影響集章進度。離開機前時收回未領的罐子。
  const slips=['茶籤寫著「去數數中庭的魚」','茶籤寫著「去四樓，和對面陽台揮手」',
    '茶籤寫著「七樓有一張空白的畫紙」','茶籤寫著「今天，換你替廚房開菜單」'];
  let tin=null,index=0;
  const beside=()=>nav.floor===2&&!nav.flight&&state.grounded&&pos.z< -7.621&&
    Math.abs(pos.x+8.491)<.977;
  const tea=spot('tea',{x:-8.491,z:-7.429,r:1.774,label:'抽一罐茶籤'},beside,()=>{
    if(tin){
      if(!tin.ready)return;
      resetTin();AU.sfx('grab');toast(slips[index++%slips.length]);
    }else{
      tin=read(2).dispenser;
      const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
      tin.start(still);camera.tea(true,still);
      // 同一個位置可以再按一次取罐。用第一個標籤保留按鍵寬度，換字時不讀回排版。
      document.getElementById('actText')?.setAttribute('data-admin-can',tea.label);
      tea.label=tin.ready?'拿起茶罐':'出罐中…';AU.sfx('select');
    }
  });
  function resetTin(){
    if(tin){
      tin.reset();tin=null;tea.label='抽一罐茶籤';camera.tea(false);
      document.getElementById('actText')?.removeAttribute('data-admin-can');
    }
  }
  return {
    hint,poster:b=>show(0,false,0,b),album:()=>show(),clue:()=>show(0,false,nav.floor),total,
    target(n){
      if(n===4&&book.classroom===1)return '右廊　中庭小陽台';
      return ['','1F 無障礙','《傳承》','住宿輔導組','通識教育中心','公文信件交換中心','秘書處','創意屋','英語教學資源中心'][n];
    },
    update(dt){
      watching?.(dt);
      if(!tin)return;
      if(state.near!==tea||!beside()){resetTin();return;}
      if(!tin.ready){tin.step(dt);if(tin.ready)tea.label='拿起茶罐';}
    },
    leave(){resetTin();close?.(true);},
  };
}
