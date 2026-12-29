const $=id=>document.getElementById(id);
const labels=['模型預覽','設計依據','鋪面配比'];
// 每次由這個模型繪製一張預覽，不需要外部相片或影像伺服器。
const sheets=[
 [
   ['原遊戲前庭','紅磚前庭接著短階與花台。',0,false],
   ['改造後的前庭模擬','以相同鏡位比較座階、通行階梯和樹穴。',0,true],
   ['樹下的座階','石階逐層退縮，木坐板分開排列，桌椅置於上層平台。',1,true],
   ['前庭鳥瞰','由上往下比較前庭折角、四維道紋理和樹列。',5,true]
 ],
 [['資料與限制','資訊大樓草坡和羅馬廣場的配置依設計圖推估。以下連結需連網開啟。']],
 [['從四維道中軸走向兩側','每格 40 × 40 公分。數字依序為深、灰、白磚的百分比。中軸保留十字和菱格，單磚位置經過推估。']]
];
function swatches(){
 const ratios=[[0,30,70],[0,50,50],[10,60,30],[30,40,30],[50,20,30]];
 let seed=519;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
 for(const r of ratios){
  const f=document.createElement('figure'),c=document.createElement('canvas');
  c.width=c.height=250;
  const a=r.flatMap((n,i)=>Array(n).fill(['#424449','#979899','#f9f8f3'][i])),g=c.getContext('2d');
  for(let i=99;i>0;i--){const t=Math.floor(rand()*(i+1));[a[i],a[t]]=[a[t],a[i]];}
  a.forEach((col,i)=>{g.fillStyle=col;g.fillRect(i%10*25,Math.floor(i/10)*25,24,24)});
  const fig=document.createElement('figcaption');fig.textContent=r.join(' / ');
  f.append(c,fig);$('mix').append(f);
 }
}
export function ui(views,go,change,photo,split,preview){
 let idx=0,mode=1,section=0,page=0;
 const modal=$('library');
 const modes=[$('old'),$('new'),$('compare')];
 function nav(parent,names,select){
   return names.map((n,i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>select(i);$(parent).append(b);return b});
 }
 const choices=nav('presets',views.map(v=>v[0]),jump),tabs=nav('tabs',labels,s=>show(s,0));
 const mark=(list,i)=>list.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 const oldText=['紅磚前庭連到短階與花台。','留意入口旁的斜坡與欄杆。','前庭是連續的紅磚廣場。','紅色人字磚間穿插斜向灰帶。','路旁保留原有陽傘桌和樹穴。','從高處看原有的花台與入口階梯。','前方有矮花台和行道樹。','原車道旁留有停車格。'];
 function status(){
   mark(choices,idx);mark(modes,mode);
   $('seq').textContent=String(idx+1).padStart(2,'0')+' / '+String(views.length).padStart(2,'0');
   $('place').textContent=views[idx][0];
   $('source').textContent=mode===0?'原遊戲場景':views[idx][4];
   $('detail').textContent=mode===0?oldText[idx]:mode===2?'左側為原遊戲，右側為改造模擬。拖曳圓鈕移動分隔線。':views[idx][5];
 }
 function jump(i){idx=i;go(i);status()}
 function compare(i){mode=i;change(i);status()}
 modes.forEach((b,i)=>b.onclick=()=>compare(i));
 $('reset').onclick=()=>jump(idx);$('save').onclick=photo;
 const handle=$('knob');
 function position(e){split(Math.max(.06,Math.min(.94,e.clientX/innerWidth)))}
 handle.onpointerdown=e=>{handle.setPointerCapture(e.pointerId);position(e)};
 handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId))position(e)};
 handle.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.stopPropagation();split(Math.min(.94,Math.max(.06,parseFloat($('divider').style.left)/100+(e.key==='ArrowLeft'?-.05:.05))))}};
 function show(s,p){
   if(s===2&&!$('mix').childElementCount)swatches();
   section=s;page=(p+sheets[s].length)%sheets[s].length;
   mark(tabs,s);const item=sheets[s][page];
   $('turn').hidden=s!==0;$('photo').hidden=s!==0;$('mix').hidden=s!==2;$('sources').hidden=s!==1;
   $('photo').className='';$('photo').scrollTo(0,0);
   if(s===0){$('sheet').setAttribute('aria-label',item[0]);preview($('sheet'),item[2],item[3])}
   $('title').textContent=item[0];$('note').textContent=item[1]+(s===0?' 點圖可放大。':'');
   $('page').textContent=(page+1)+' / '+sheets[s].length;
   if(!modal.open)modal.showModal();modal.scrollTo(0,0);
 }
 $('sheet').onclick=()=>$('photo').classList.toggle('big');
 $('close').onclick=()=>modal.close();
 modal.onclick=e=>{if(e.target===modal)modal.close()};
 $('prev').onclick=()=>show(section,page-1);$('next').onclick=()=>show(section,page+1);
 $('design').onclick=()=>show(1,0);
 $('real').onclick=()=>show(0,mode===0?0:idx===1?2:idx===5?3:1);
 window.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||$('shot').open)return;
   if(modal.open){if(section!==0)return;if(e.key==='ArrowRight')show(section,page+1);if(e.key==='ArrowLeft')show(section,page-1);return}
   if(e.key==='r'||e.key==='R')jump(idx);
   if(e.key==='c'||e.key==='C')compare(mode===2?1:2);
   if(e.key==='ArrowRight'||e.key==='ArrowLeft')jump((idx+views.length+(e.key==='ArrowRight'?1:-1))%views.length);
   if(+e.key>=1&&+e.key<=views.length)jump(+e.key-1);
 });
 status();
}
