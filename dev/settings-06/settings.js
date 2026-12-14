import {state} from '../../src/core/state.js';
import {resetHeldInput} from '../../src/core/input.js';
import {vel} from '../../src/core/gameplay.js';
import {NPCS} from '../../src/actors/npc.js';
import {preference, tr, choose, english} from './locale.js';
import './settings.css';

const $=id=>document.getElementById(id);
const select=q=>document.querySelector(q);
const intro=$('intro'), hud=$('hud'), right=select('#hud .col.r');
const originalTitle=document.title;
const icon=(shape)=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9">'+shape+'</svg>';
const gear=icon('<path d="m10 2-.7 2.4-2 .9-2.3-1.1L2.6 8l1.8 1.9v4.2L2.6 16 5 19.8l2.3-1.1 2 .9L10 22h4l.7-2.4 2-.9 2.3 1.1 2.4-3.8-1.8-1.9V9.9L21.4 8 19 4.2l-2.3 1.1-2-.9L14 2Z"/><circle cx="12" cy="12" r="3.7"/>');
const opener=document.createElement('button');
opener.type='button';opener.id='settings-open';opener.className='chip';
opener.setAttribute('aria-haspopup','dialog');opener.setAttribute('aria-controls','settings-panel');
opener.innerHTML=gear+'<span></span>';
const sheet=document.createElement('dialog');
sheet.id='settings-panel';
sheet.setAttribute('aria-labelledby','settings-title');
sheet.innerHTML=`
  <header>
    <svg class="campus-mark" aria-hidden="true" viewBox="0 0 200 92" fill="none">
      <path fill="#fff1b7" d="M116 55a25 25 0 1 1 49 0z"/>
      <path fill="#376f75" d="M0 69 38 43 52 50 81 30 115 49 151 24 200 57V92H0Z"/>
      <path fill="#245458" d="M12 90 71 53 101 69 149 47 169 60 200 43V92H12Z"/>
      <path stroke="#ace4d3" stroke-width="2" d="M10 88H198M42 88V67h38v-19h45v19h41v21M36 67h44M125 67h46M76 48h53M88 88V59h29v29M95 59v28m8-28v28m7-28v28M87 73h31M52 74v9m9-9v9m9-9v9m66-9v9m9-9v9m9-9v9"/>
    </svg>
    <h2 id="settings-title"></h2>
    <button id="settings-close" type="button" autofocus>${icon('<path d="M6 6l12 12M6 18 18 6"/>')}</button>
  </header>
  <div class="setting-content">
    <fieldset>
      <legend id="language-title"></legend>
      <div class="lang-grid">
        <button type="button" data-lang="zh-Hant" lang="zh-Hant">繁體中文</button>
        <button type="button" data-lang="en" lang="en">English</button>
      </div>
    </fieldset>
    <p id="language-note"></p>
    <p id="language-warning" role="status" hidden></p>
    <section id="appearance" hidden aria-labelledby="appearance-title">
      <h3 id="appearance-title"></h3>
    </section>
    <div id="settings-help"><strong></strong><p></p></div>
  </div>`;
intro.prepend(opener);document.body.append(sheet);
const roleButtons=[
  ['game-wardrobe-open','game-wardrobe-panel','角色換裝','Wardrobe','<path d="M10 5a2 2 0 1 1 3 2l-1 1v2L2 17v2h20v-2L12 10"/>'],
  ['actor-parts-open','actor-parts-panel','全角色設定','All characters','<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-2c0-6 14-6 14 0v2m0-15a3.5 3.5 0 0 1 0 7m2 2c3 .5 4 2 4 6"/>']
];
// 搬移已掛載的控制項。沒有建立角色管理器，也不偽造缺少或禁止的入口。
const mounted=[];
for(const [id,target,zh,en,path] of roleButtons){
  const control=$(id), original=$(target);
  if(!control || !original || !right.contains(control)) continue;
  const name=document.createElement('span');
  control.replaceChildren();control.insertAdjacentHTML('beforeend',icon(path));
  control.append(name);control.setAttribute('aria-controls',target);
  $('appearance').append(control);mounted.push({control,name,zh,en});
  // 在原按鈕執行 canOpen 之前先交還輸入鎖。子視窗仍走自己的檢查與保存流程。
  control.addEventListener('click',event=>{
    if(!sheet.open || !state.started || state.busy || !$('dlg').hidden || !$('mapw').hidden){
      event.stopImmediatePropagation();return;
    }
    dismiss();
  },true);
  original.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))restoreFocus();});
}

const touch=matchMedia('(pointer: coarse)');
function renderHints(){
  setText('.hint-key','WASD 移動．Shift 奔跑．Space 跳躍．E 互動．拖曳滑鼠轉視角','WASD to move · Shift to run · Space to jump · E to interact · Drag to look');
  setText('.hint-touch','左下搖桿移動．右側拖曳轉視角．按鈕跳躍與互動','Move with the left stick. Drag on the right to look around. Tap to jump or interact.');
  const fields=document.querySelectorAll('#keys span');
  [['移動','Move'],['奔跑','Run'],['跳躍','Jump'],['互動','Interact'],['其他','Other'],['地圖','Map'],['拖曳轉視角','Drag to look']].forEach(([zh,en],i)=>fields[i].lastChild.textContent=choose(zh,en));
  setText('#settings-help strong','操作提示','Controls');
  select('#settings-help p').textContent=touch.matches
    ? choose('左下搖桿移動，拖曳右側轉頭。靠近發光水晶或人物，再點畫面上的互動提示。','Use the left stick to walk and drag on the right to look around. Approach a crystal or a person, then tap the prompt.')
    : choose('WASD 移動，拖曳轉頭，E 互動。向四維堂校長領取地圖後，按 M 開啟。','Move with WASD, drag to look and press E to interact. Get the map from the president in Siwei Hall, then press M to open it.');
}
function setText(selector,zh,en){
  const el=select(selector); if(el)el.textContent=choose(zh,en);
}
function aria(id,zh,en){$(id)?.setAttribute('aria-label',choose(zh,en));}
function labelChip(node,zh,en){
  const text=[...node.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.nodeValue.trim());
  if(text)text.nodeValue=choose(zh,en);
}
const wordmark=select('#intro h1'),originalMark=[...wordmark.children];
function render(){
  document.documentElement.lang=preference.value;
  document.title=choose(originalTitle,'GaiaCraft · NCCU Centennial');
  opener.lastElementChild.textContent=choose(state.started?'設定':'設定 · Settings','Settings');
  setText('#settings-title','設定','Settings');
  aria('settings-close','關閉設定','Close settings');
  setText('#language-title','語言','Language');
  opener.setAttribute('aria-label',choose(state.started?'設定':'設定 · Settings','Settings'));
  setText('#language-note','切換語言會保留目前進度。英文版涵蓋主線，部分支線與換裝細節仍為中文。','Switching languages keeps your progress. Some side quests and character options are still in Chinese.');
  setText('#language-warning','瀏覽器未允許儲存語言，這次遊玩仍可切換。','Your browser could not save this preference. It still works for this session.');
  for(const b of sheet.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',String(b.dataset.lang===preference.value));
  setText('#appearance-title','角色','Characters');
  for(const {name,zh,en} of mounted)name.textContent=choose(zh,en);
  setText('#game-wardrobe-title','換衣間','Wardrobe');
  setText('#game-wardrobe-panel .wardrobe-close','關閉','Close');
  setText('#actor-parts-title','全角色・原生零件設定','All characters');
  setText('#actor-parts-close','關閉','Close');
  for(const sel of ['#game-wardrobe-title','#game-wardrobe-panel .wardrobe-close','#actor-parts-title','#actor-parts-close']){
    const el=select(sel);if(el)el.lang=preference.value;
  }
  for(const id of ['actor-parts-panel','game-wardrobe-panel']){
    const el=$(id);if(el)el.lang='zh-Hant';
  }
  setText('#intro .kicker','NCCU 1927–2027．國立政治大學','NATIONAL CHENGCHI UNIVERSITY');
  if(english())wordmark.textContent='GaiaCraft';else wordmark.replaceChildren(...originalMark);
  setText('#intro .ribbon','政大百年慶版','NCCU Centennial Edition');
  setText('#intro .note','© 2026 GaiaCraft．依照片手工建模，建築比例與距離為示意','© 2026 GaiaCraft · Modeled from photos. Distances and scale are approximate.');
  const saved=!!$('newGame');
  $('go').firstChild.nodeValue=saved?choose('繼續冒險','Continue adventure'):choose('開始冒險','Start adventure');
  setText('#go small','PRESS START',saved?'RESUME':'PLAY');
  setText('#newGame','重新開始（清除存檔）','Start over (delete save)');
  if($('bzGo')){
    $('bzGo').firstChild.nodeValue=choose('參加包種茶節','Baozhong Festival');
    setText('#bzGo small','直接到會場大門口','Go straight to the festival');
  }
  setText('#installBtn','📲 加到主畫面，全螢幕玩','Add to Home Screen');
  setText('#intro .rotate-tip','手機橫過來玩比較順 ↻','Rotate for a wider view ↻');
  labelChip($('fragn').parentElement,'校園故事 ','Stories ');
  setText('#hud .of','／3',' / 3');
  setText('#quest .tag','MAIN QUEST．主線任務','MAIN QUEST');
  setText('#quest .q','收集校園故事，尋找政大百年寶藏','Collect all three campus stories to find the centennial treasure.');
  labelChip($('mapItem'),'百年秘寶地圖','Treasure map');
  labelChip($('letterItem'),'精神堡壘任務信函','Mission letter');
  labelChip($('item'),'親愛精誠徽章','Motto badge');
  $('locname').textContent=tr(state.zone||'正門前');
  for(const id of ['toast','bannerText']){
    const el=$(id);if(el.dataset.source)el.textContent=tr(el.dataset.source);
  }
  setText('#jump','跳','Jump');
  $('actText').textContent=tr(state.near?.label||'交談');
  $('act2Text').textContent=tr(state.near?.alt?.label||'抓起來');
  setText('#mapw h2','百年秘寶地圖','Centennial Treasure Map');
  setText('#mapw .sub','政大創校一百週年．收集校園故事，寶藏就會現身','Collect the campus stories to reveal the treasure.');
  const legends=document.querySelectorAll('#mapw .legend span');
  [['◆ 校園故事（未找到）','◆ Unfound story'],['✔ 已收集','✔ Collected'],['？ 百年寶藏','? Treasure'],['● 你的位置','● You']].forEach(([zh,en],i)=>legends[i].textContent=choose(zh,en));
  aria('snd','切換音樂','Toggle music');aria('mapClose','關閉地圖','Close map');
  aria('minic','校園小地圖','Campus mini-map');aria('mapc','校園故事及寶藏位置','Campus stories and treasure locations');
  aria('jump','跳躍','Jump');aria('stick','移動搖桿','Movement stick');aria('dlg','繼續對話','Continue dialogue');
  aria('stage','政大校園遊戲','NCCU campus game');
  setText('#ride .r-sub','公車行駛中…','Bus in transit…');
  renderHints();
  for(const npc of NPCS){
    if(npc.tag?.userData?.tex)npc.tag.userData.tex.redraw();
    if(npc.sp?.visible)npc.sp.userData.tex?.redraw();
  }
}
touch.addEventListener('change',renderHints);
preference.listen(render);
let ownsLock=false,keyboardEntry=false;
function restoreFocus(){
  if(!state.started||keyboardEntry)opener.focus({preventScroll:true});
  else $('stage').focus({preventScroll:true});
}
function release(){
  if(!ownsLock)return;
  ownsLock=false;state.bzBoothBrowsing=false;resetHeldInput();
}
function dismiss(){
  release();
  if(sheet.open){sheet.close();restoreFocus();}
}
function open(event){
  if(sheet.open||state.busy||state.bzBoothBrowsing||!$('dlg').hidden||!$('mapw').hidden)return;
  keyboardEntry=event.detail===0;
  $('appearance').hidden=!state.started||!mounted.some(({control})=>control.isConnected&&!control.hidden);
  resetHeldInput();vel.set(0,0,0);state.bzBoothBrowsing=true;ownsLock=true;
  try{sheet.showModal();sheet.scrollTop=0;}catch(e){release();throw e;}
}
opener.addEventListener('click',open);
opener.addEventListener('keydown',e=>{if(['Enter','Space'].includes(e.code))e.stopPropagation();});
$('settings-close').addEventListener('click',dismiss);
sheet.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
sheet.addEventListener('close',()=>{if(!sheet.open)release();});
sheet.addEventListener('click',e=>{
  if(e.target===sheet){
    const box=sheet.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dismiss();
  }
});
for(const type of ['keydown','keyup'])sheet.addEventListener(type,e=>e.stopPropagation());
for(const b of sheet.querySelectorAll('[data-lang]')){
  b.addEventListener('click',()=>{$('language-warning').hidden=preference.select(b.dataset.lang);});
}
$('go').addEventListener('click',()=>{
  right.insertBefore(opener,$('quest'));
  intro.inert=true;hud.inert=false;
  opener.lastElementChild.textContent=choose('設定','Settings');
  opener.setAttribute('aria-label',opener.lastElementChild.textContent);
});
hud.inert=true;
$('fragn').setAttribute('aria-live','polite');
$('mapw').setAttribute('role','dialog');
select('#mapw h2').id='map-title';$('mapw').setAttribute('aria-labelledby','map-title');
const reading=document.createElement('div');
reading.id='dialog-reading';reading.setAttribute('aria-live','polite');reading.setAttribute('aria-atomic','true');
document.body.append(reading);
$('dlg').setAttribute('aria-describedby','dialog-reading');
$('stage').tabIndex=-1;
$('dlg').setAttribute('role','button');$('dlg').tabIndex=0;
$('stick').setAttribute('role','group');
$('stage').setAttribute('role','region');
render();
