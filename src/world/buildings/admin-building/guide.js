/**
 * 使用原遊戲的小地圖座標與互動鍵。站在二樓查索引，走到電梯才可選層。
 * 縮圖以遊戲的北向為準，文字指路一律以面向中庭、背對廣場為準。
 */
import { late } from '../../../core/late.js';
import { state } from '../../../core/state.js';
import { vel } from '../../../core/gameplay.js';
import { stairs,lifts,uses } from './plan.js';
import { serviceCounters } from './offices.js';
import { corridorEdge,bayWidth } from './counters.js';
import { balconyZ } from './lookouts.js';
import './guide.css';

export const listing=[
  null,
  [['騎樓','一樓車道入口'],['轉乘','電梯、左右後梯']],
  [['大廳','《傳承》、服務窗口'],['左側','對味廚房料理實驗室'],['中庭','茶樹、錦鯉池'],['後側','哺（集）乳室、媒體接待室、校務研究辦公室']],
  [['前側','學務長室、學務長會議室'],['左側','學生事務處、學生安全輔導組、副學務長室、課外活動組'],['右側','住宿輔導組、第十會議室'],['後側','生活事務暨僑生輔導組、職涯發展中心']],
  [['前側','教務長室、教務處秘書辦公室'],['左側','課務組、第二會議室、第一會議室'],['右側','註冊組、自動繳費機、通識教育中心'],['後側','綜合業務組']],
  [['前側','事務組、總務長室、會議室、營繕組'],['左側','總機室、出納組、第一銀行現金收費櫃台'],['右側','環境保護與職業安全衛生組、校園規劃與發展組'],['後側','財產組、檔案室、文書組']],
  [['前側','副校長室、校長室'],['左側','簡報室、會議室、人事室'],['右側','秘書處、統計組、主計室'],['後側','人事主任室、人事室第二組、會計組、審核組']],
  [['前側','創意屋'],['左側','研究發展處、第三會議室、第二會議室'],['右側','第五會議室、國合處（160704，發展策劃組及大陸事務組）'],['後側','第一會議室，請從左右走廊進入']],
  [['前側','國際合作事務處、國際教育組、海外辦公室、副校長室'],['左側','160812　英語教學資源中心'],['右側','合作交流組、教學發展中心']],
];
const qs=(el,q)=>el.querySelector(q);
const add=(tag,root,txt,cls)=>{
  const el=document.createElement(tag);
  if(txt)el.textContent=txt;
  if(cls)el.className=cls;
  root.appendChild(el);return el;
};

export function floorMap(n,previous){
  const mini=previous||{canvas:document.createElement('canvas'),x1:64,z1:64,k:4};
  const {canvas,x1,z1,k}=mini;
  if(!previous)canvas.width=canvas.height=128*k;
  const g=canvas.getContext('2d');
  g.save();
  g.fillStyle='#c5d2cf';g.fillRect(0,0,canvas.width,canvas.height);
  g.translate(x1*k,z1*k);g.scale(-k,-k);
  const rect=(x,z,w,h,color='#fff8e6')=>{g.fillStyle=color;g.fillRect(x-w/2,z-h/2,w,h)};
  const wall='#728688';
  const f=n>=7?15.75:n===2?16:12,r=n===8?-28.18:-22.91;
  rect(0,(f+r)/2,33.5,f-r+3,wall);
  if(n===1){
    rect(0,-5.971,31.39,34.714);rect(0,-2.2,23.5,16.4,wall);
    rect(-16.81,-4.24,4.331,3.58,'#469b7d');
  }else if(n===2){
    rect(0,8,23.36,15.96);rect(-15.51,7.35,7.61,17.17,'#eab785');
    rect(0,-9.7,15.22,19.4);rect(0,-9.7,9.46,19.4,'#66b77a');
    rect(-9.642,-8.472,4.115,4.01);
    rect(-7.388,-15.579,.445,.943,'#df923e');rect(7.226,-15.423,.774,1.255,'#df923e');
    rect(0,-7.4,9.511,2.29,'#dfc591');rect(-1.16,-3.669,3.1,3.1,'#57accb');
    rect(0,-18.188,23.482,3.136);rect(0,-21.18,23.46,3.521);
    rect(0,1,4.012,1.083,'#a84939');rect(0,15.92,4.358,1.38,'#45957d');
  }else{
    rect(0,(r+f)/2,29.833,f-r);
    rect(0,-4.259,23.413,20.59,wall);
    rect(0,6.939,14.763,2.233,wall);
    rect(0,-14,15.052,10.872,wall);
    rect(0,-9.74,14.627,19.03,'#7da78a');
    if(n===3)rect(0,-17.93,14.925,2.94);
    // 標路線時同步保留伸入中庭的小陽台及兩翼洽公入口。
    if(n>=4)for(const sign of [-1,1]){
      rect(sign*9.52,balconyZ,4.72,3.04);
      rect(sign*6.88,balconyZ,1.57,2.24);
    }
    for(const [sign,z] of serviceCounters(n))rect(sign*(corridorEdge+.828),z,1.85,bayWidth-.438);
    if(n>=7)rect(0,n===7?-21.65:-22.282,14.555,n===7?5.16:5.843,wall);
  }
  for(const s of stairs){
    if(n>=s.first&&n<=s.last)rect(s.x,s.z+s.dir*2.79,4.09,5.59,'#df923e');
  }
  if(n===2||n===3)for(const side of [-1,1])rect(side*3.05,-13.087,1.852,6.938,'#df923e');
  for(const e of lifts)rect(e.x,e.z-e.side*.31,2.59,2.492,'#183968');
  g.restore();
  return mini;
}

// 和集章冊一樣只在目前面板裡依顯示順序輪選。WebKit 預設可能略過按鈕。
// 只在按 Tab 時查詢，答題過程剛停用或收起的選項不會攔住焦點。
export function cycleFocus(el,e){
  e.preventDefault();
  const all=Array.from(el.querySelectorAll('button:enabled,select:enabled')).filter(b=>b.getClientRects().length);
  if(!all.length)return;
  const i=all.indexOf(document.activeElement);
  const next=i<0?(e.shiftKey?all.length-1:0):(i+all.length+(e.shiftKey?-1:1))%all.length;
  all[next].focus();
}

// 避免累積輸入事件；關閉、使用觸控鍵或 Escape 時都把控制權交回遊戲。
export function directory(n,ride=null,trail=null,goal=0){
  if(state.busy||document.getElementById('admin-guide'))return;
  state.busy=true;vel.set(0,0,0);late.resetHeldInput?.();
  const el=add('dialog',document.body);
  el.id='admin-guide';el.setAttribute('aria-labelledby','admin-guide-title');
  const head=add('header',el);
  const title=add('h2',head,ride?'電梯選層':'樓層導覽');
  title.id='admin-guide-title';
  add('span',head,'目前 '+n+'F'+(goal?'　目的地 '+goal+'F':''));
  const close=add('button',head,'關閉');close.type='button';
  const main=add('div',el,null,'admin-inner');
  const nav=add('nav',main);nav.setAttribute('aria-label',ride?'電梯目的樓層':'查閱樓層');
  const section=add('section',main);section.setAttribute('aria-live','polite');
  const desc=add('h3',section);
  const dl=add('dl',section);
  add('p',section,'背對廣場，面向中庭。前側靠廣場。');
  const hint=trail&&ride?add('p',section,null,'admin-next'):null;
  const deck=[];
  const select=i=>{
    desc.textContent=i+'F　'+uses[i];
    if(hint)hint.textContent=i===goal?'已標記路線，到站後看小地圖。':trail.hint(i);
    for(const [k,btn] of deck.entries())if(btn)btn.setAttribute('aria-pressed',String(k===i));
    dl.replaceChildren();
    for(const [where,which] of listing[i]){add('dt',dl,where);add('dd',dl,which);}
  };
  const done=to=>{
    if(!el.isConnected)return;
    el.close();el.remove();
    late.resetHeldInput?.();state.busy=false;
    if(ride&&to&&to!==n)ride(to);
  };
  const choose=i=>ride&&i!==n?done(i):select(i);
  for(const i of [8,4,7,3,6,2,5,1]){
    const button=deck[i]=add('button',nav);
    button.type='button';button.dataset.floor=i;
    add('b',button,i+'F');
    // 窄螢幕只在兩個地點之間換行，避免把「正門大廳」拆開。
    const caption=add('span',button),cut=uses[i].indexOf('・')+1;
    if(cut)add('span',caption,uses[i].slice(0,cut));
    add('span',caption,uses[i].slice(cut));
    if(i===goal){button.classList.add('admin-stop');button.setAttribute('aria-label',i+'F '+uses[i]+'，已標記目的樓層');}
    if(i===n){button.setAttribute('aria-current','location');if(ride)button.disabled=true;}
    button.onclick=()=>choose(i);
    if(ride){
      // 直式畫面裡，若觸控取得焦點就切換說明，整張表會在放開手指前移位。
      // 原地不動的滑鼠恰好壓在別層時，不搶走目的地預覽。移動滑鼠或用鍵盤換焦點才更新。
      button.addEventListener('pointermove',e=>{
        if(e.pointerType==='mouse'&&(e.movementX||e.movementY)&&button.getAttribute('aria-pressed')!=='true'&&
           matchMedia('(any-hover:hover)').matches)select(i);
      });
      button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))select(i);});
    }
  }
  if(trail&&!ride){
    const album=add('button',section,'大樓集章冊　'+trail.total(),'admin-album');
    album.type='button';album.onclick=()=>{done();trail.album();};
  }
  close.onclick=()=>done();
  el.addEventListener('cancel',e=>{e.preventDefault();done();});
  el.addEventListener('click',e=>{
    if(e.target!==el)return;
    const r=el.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)done();
  });
  el.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Tab'){cycleFocus(el,e);return;}
    if(e.repeat)return;
    if(e.key==='Escape'){e.preventDefault();done();}
    else if(/^[1-8]$/.test(e.key)){e.preventDefault();choose(Number(e.key));}
  });
  select(goal||n);
  el.showModal();qs(el,'header button').focus({preventScroll:true});
  return ()=>done();
}
