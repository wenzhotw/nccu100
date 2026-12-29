// node sv-index.cjs  從校舍資料及四份調查紀錄產生獨立頁面，不向第三方發出網路請求。
const fs=require('node:fs'),path=require('node:path');
const inDir=file=>path.join(__dirname,file);
const read=file=>fs.readFileSync(inDir(file),'utf8');
const base=JSON.parse(read('walk/base.json'));
const sites=new Map(base.buildings.map(b=>[b.code,b]));
const stations=[...read('walk/places.js').split('export const paths=')[0].matchAll(/\[\s*['"]([\w-]+)['"]\s*,\s*['"]([^'"]+)['"]/g)];
const stops=new Map(stations.map(m=>[m[1],m[2]]));
const direct={
 B01:'gate',B02:'fountain',B03:'zhixi',B04:'hall',B05:'fengyu',B06:'tennis',B07:'library',B08:'business',
 B09:'yixian-front',B10:'research',B11:'xuesi',B12:'octagon',B13:'meiyuan',B14:'admin',B15:'guofu',B16:'lohas',
 B17:'lohas-shop',B18:'alumni',B19:'info',B20:'computer',B21:'daren',B22:'dazhi',B23:'dayong',B24:'jiying',
 B25:'journal',B26:'roman',B27:'zh-deck',B28:'gym-front',B29:'field',B30:'stand',B31:'corridor',B36:'east',B37:'law',
 B38:'pool',B39:'dorm',B40:'one',B41:'middle',B42:'inner-east',B44:'kindergarten',B45:'nine',
 B46:'education',B47:'social',B48:'bridge',R01:'bade',R02:'bade',R03:'siwei',R04:'siwei',R05:'avenue'
};
const nearby={B11:'yixian',B13:'computer',B17:'lohas',B18:'gate',B19:'lohas',B24:'journal',B05:'hall',
 B40:'dorm',B41:'dorm',B42:'kindergarten',B47:'education',B30:'field',B31:'hall',B32:'gym',B33:'gym',B34:'gym',B35:'gym'};
const aliases={B01:'校門口',B07:'中圖 圖書館',B08:'商院',B10:'研大',B14:'行政樓',B19:'資科',B26:'羅廣',
 B27:'綜院 綜合 社會科學學院 國際事務學院 綜圖',B29:'操場 跑道',B30:'看台',B37:'法律',
 B38:'泳池',B39:'莊敬 西棟',B40:'莊一 一舍',B45:'莊九 九舍',B46:'教院',B47:'社資中心'};
const sources=['main','north','west','east'];
const records=[];
for(const key of sources){
 const file=key+'-sv.json';
 if(!fs.existsSync(inDir(file))){console.warn('尚缺 '+file);continue}
 const rows=JSON.parse(read(file));
 if(!Array.isArray(rows))throw Error(file+' 必須為陣列');
 records.push(...rows);
}
const names={'清楚':'清楚','部分':'部分可辨','遮蔽':'遮蔽','無街景':'無街景'};
const group={'清楚':'clear','部分':'part','遮蔽':'hidden','無街景':'none'};
const html=value=>String(value??'').replace(/[<>&"']/g,t=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[t]));
const md=value=>String(value??'').replace(/\r?\n/g,' ').replace(/[\[\]\\]/g,ch=>'\\'+ch);
// 僅使用同一全景 ID 的實際拍攝座標。白模中心與路口取樣點都不能代替相機所在位置。
const knownPanoramas=new Map([
 ['CIABIhC-JrpEZWisljHAzZB38Rb9','24.9871677,121.5764036'],
 ['CIHM0ogKEICAgICxiof9Cg','24.9874159,121.5741686'],
 ['CIHM0ogKEICAgICxiof9Eg','24.987211,121.5759706'],
 ['CIABIhBmiRbOYuQNqSwTevrt5udV','24.9866345,121.5751617'],
 ['CIABIhDAetoLStUNstehMBt4JSkq','24.986622,121.5755054']
]);
for(const row of records){
 for(const href of Object.values(row)){
  if(typeof href!=='string'||!href.startsWith('https://www.google.com/maps/'))continue;
  const u=new URL(href);
  const id=u.searchParams.get('pano')||u.pathname.match(/!1s(CI(?:HM|AB)[^!]+)/)?.[1];
  const xy=u.searchParams.get('viewpoint')||u.pathname.match(/@([-.\d]+,[-.\d]+),/)?.[1];
  if(id&&xy)knownPanoramas.set(id,xy)
 }
}
const unresolved=new Set();
function addLocation(src,key){
 const ref=new URL(src),id=ref.searchParams.get('pano');
 if(!/^CI(?:HM|AB)/.test(id))return src;
 const camera=ref.searchParams.get('viewpoint')||knownPanoramas.get(id);
 if(camera){ref.searchParams.set('viewpoint',camera);ref.searchParams.delete('pano');return ref.href}
 unresolved.add(key);return src
}
function extractLinks(r){
 const links=[],seen=new Set();
 const extra={B09:'yixian',B10:'research-side',B17:'shopfront',B18:'heart',B19:'info-back',B27:'zh-towers',B28:'gym'}[r.code];
 if(extra&&stops.has(extra))links.push({url:'campus65.html?view='+extra,title:stops.get(extra),model:true});
 function add(src,label){
  if(!src)return;
  if(Array.isArray(src)){for(const item of src)add(item,label);return}
  if(typeof src==='object'){add(src.url||src.href,src.title||src.label||src.name||label);return}
  if(typeof src!=='string'||!/^https?:\/\//.test(src)||seen.has(src))return;
  const ref=new URL(src);
  seen.add(src);
  const street=/google\.[a-z.]+\/maps|^maps\.app\.goo\.gl|^maps\.google\./.test(ref.host+ref.pathname);
  const seq=1+links.filter(link=>link.street===street).length;
  const title=label||(street?(seq===1?'Google 街景':'街景 '+seq):('參考資料 '+seq));
  links.push({url:street?addLocation(src,r.code):src,title,street});
 }
 for(const key of ['url','url2','url3','url4','urls','refs','ref','sources','source','links','extra','reference','references']){
  add(r[key],r[key+'Label']||r[key+'Title']);
 }
 return links;
}
const counts=new Map();
const rows=records.map(r=>{
 let code=String(r.code||'').trim().replace(/^B(\d)$/,'B0$1');
 if(!/^[A-Za-z0-9_-]+$/.test(code))throw Error('地標編號格式有誤 '+code);
 const site=sites.get(code),name=(r.name||site?.name||base.roads.find(d=>d.code===code)?.name||code).replace(/（疑[二三]舍）/g,'');
 const status=r.status==='部分可辨'?'部分':r.status||'待查';
 if(!names[status]){names[status]=status;group[status]='none'}
 const seq=(counts.get(code)||0)+1;
 counts.set(code,seq);
 const id=seq===1?code:code+'-'+seq;
 const requested=r.view||r.stop||direct[code]||site?.id;
 const view=stops.has(requested)?requested:stops.has(nearby[code])?nearby[code]:null;
 const close=view!==requested;
 const dest=view?'campus65.html?view='+encodeURIComponent(view):'campus65.html?map=1';
 const action=!view?'校園地圖':close?'附近站 · '+stops.get(view):'看模型';
 const title=view?(close?'附近試走站':'試走站')+' · '+stops.get(view):'開啟校園地圖';
 const date=(r.date||'拍攝年月未明').replace(/(\d{4})\s*年\s*(\d{1,2})\s*月/g,'$1 年 $2 月');
 if(!r.seen||!r.work)console.warn(code+' 尚缺說明');
 const seen=r.seen||'尚待核對。',work=r.work||'尚未記錄修改內容。';
 return {code,site,id,name,status,date,seen,work,dest,action,title,links:extractLinks(r),close,
  more:[aliases[code],site?.area,stops.get(view),site?.id,r.aliases].filter(Boolean).join(' ')};
}).sort((a,b)=>a.code.localeCompare(b.code,'en',{numeric:true}));
const missing=base.buildings.filter(b=>!counts.has(b.code)).map(b=>b.code+' '+b.name);
const log=(label,items)=>items.length&&console.warn(label+'（'+items.length+'） '+items.join('、'));
log('保留無座標原始全景連結',[...unresolved]);
log('未收錄',missing);
log('重複編號',[...counts].filter(([,n])=>n>1).map(([id])=>id));
log('使用附近站或校園地圖',rows.filter(r=>r.close).map(r=>r.code));
log('缺街景網址',rows.filter(r=>r.status!=='無街景'&&!r.links.some(l=>l.street)).map(r=>r.code));
const summary=Object.entries(names).map(([status,label])=>({status,label,n:rows.filter(r=>r.status===status).length}));
const countText=summary.map(({label,n})=>label+' '+n+' 筆').join('　·　');
const note='辨識程度以街景中可見的門牌或地標為準。影像有年代差異，影片與校方資料補充的細節另列在模型調整中。';
const docs=['# 政大散步誌　山下校區街景對照','',
 '[開啟街景對照頁](../site/street65.html)　·　[開啟 65% 校園試走版](../site/campus65.html?map=1)','',
 '共 '+rows.length+' 筆　·　'+countText,'',note,'',
 '本機可讀取紀錄與模型。街景和其他外部連結需要網路。「附近站」會先抵達鄰近的試走位置。','',
 ...rows.flatMap(r=>['## '+r.code+'　'+md(r.name),'',
  '**'+md(names[r.status])+'**　·　'+md(r.date),'',
  '**街景所見**　'+md(r.seen),'','**模型調整**　'+md(r.work),'',
  ['['+md(r.action)+'](../site/'+r.dest+')',...r.links.map(l=>'['+md(l.title)+'](<'+(l.model?'../site/':'')+l.url.replace(/>/g,'%3E')+'>)')].join('　·　'),''])
].join('\n');

const css=`
*{box-sizing:border-box}
:root{--ink:#193954;--green:#08776f;--sun:#ffd569;--bg:#fffdf2;--line:#d6e2d7;--fade:#506977;--shadow:0 3px 0 #16395419,0 6px 20px #1739530b}
body{margin:0;color:var(--ink);background:linear-gradient(166deg,#bce7fa,#e5f2eb 42%,#f5f3dd) fixed;font:500 15px/1.7 system-ui,"PingFang TC","Noto Sans TC",sans-serif}
.wrap{width:min(1240px,95%);margin:auto;padding:21px 0 44px}
a,button{font:inherit;color:inherit;text-decoration:none;cursor:pointer;border:0;background:none;padding:0}
a:focus-visible,button:focus-visible,summary:focus-visible{outline:3px solid #0860a6;outline-offset:3px}
svg:not(.plan){width:20px;height:20px;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;fill:none}
nav,.brand,.brand b,nav a,header,footer,footer a,.line,.tag,.filters,button,label{display:flex;align-items:center;gap:9px}
nav,.line{justify-content:space-between}nav{margin-bottom:20px}
.brand{font-size:20px;font-weight:900}.brand b{width:42px;height:42px;border-radius:14px;justify-content:center;background:var(--green);color:var(--bg)}
.brand b svg{width:28px;height:28px;stroke-width:1.65}.brand span{font-size:13px;color:var(--green);margin-left:6px}
nav a{font-weight:800;padding:8px 16px;border-radius:14px;background:var(--sun);box-shadow:var(--shadow)}
main{display:grid;grid-template-columns:clamp(328px,32%,396px) minmax(0,1fr);align-items:start;gap:22px}
aside{position:sticky;top:14px;align-self:start;max-height:calc(100dvh - 28px);overflow:auto;scrollbar-width:thin;padding:0 3px 6px}
.controls,details,article,#empty{border-radius:22px;box-shadow:var(--shadow);background:var(--bg);padding:20px 23px}
h1,h2,h3,p{margin:0}h1{font-size:clamp(23px,2.3vw,30px);letter-spacing:.03em;line-height:1.35}
label{background:white;border:1.5px solid #c7d9d3;border-radius:13px;padding:9px 12px;color:var(--green);margin:15px 0 13px}
label:focus-within{outline:3px solid #108c81}input{width:100%;min-width:0;font:inherit;background:none;color:var(--ink);outline:0;border:0}
input::placeholder{color:#54717a}.filters,footer{flex-wrap:wrap}.filters{gap:7px}
button{font-weight:760;font-size:14px;gap:5px;border-radius:12px;padding:7px 11px;background:#eaf0e6}
button:hover,footer a:hover,nav a:hover{background:var(--sun);color:var(--ink)}button[aria-pressed=true]{background:var(--ink);color:#fff}
button b{font-size:12px;font-variant-numeric:tabular-nums;opacity:.85}
.clear{--dot:#0a8c73;--tint:#dbf4e7;--color:#096154}.part{--dot:#d38811;--tint:#ffefc2;--color:#81530c}.hidden{--dot:#ca6853;--tint:#ffe3d9;--color:#924733}.none{--dot:#788897;--tint:#e5eaf0;--color:#495d70}
i{width:9px;height:9px;background:var(--dot);border-radius:50%}.line{border-top:1px solid var(--line);padding-top:10px;margin-top:14px;font-size:13px;color:var(--fade)}
.reset{background:none;color:var(--green);font-size:13px;padding:3px 5px}
details{margin-top:14px;padding:13px 17px}summary{font-weight:850;cursor:pointer}
.plan{display:block;background:#e3f1d9;border-radius:14px;width:100%;margin:8px 0}
.pin circle:first-of-type{fill:transparent}.pin circle:last-of-type{fill:var(--dot);stroke:#fff;stroke-width:4}
.pin.off{display:none}.pin.active circle:last-of-type,.pin:hover circle:last-of-type{fill:var(--sun);stroke:var(--ink);stroke-width:7;r:21px}
#caption{font-size:13px;text-align:center;color:var(--green);font-weight:700}.notes{font-size:13px;line-height:1.65;margin:14px 9px 0;color:#405965}
#list{display:grid;gap:15px}article{scroll-margin-top:18px;outline:none}
article:target,article:focus-visible{box-shadow:0 0 0 3px #08776f,var(--shadow)}article:hover{box-shadow:0 0 0 2px #08776f4d,var(--shadow)}
header{gap:10px}h2{line-height:1.35;font-size:21px;font-weight:850}h2 a:hover{color:var(--green)}
.code{font:800 13px system-ui;background:#e7eee5;color:#3d5d65;border-radius:9px;padding:6px 9px}
.tag{color:var(--color);background:var(--tint);border-radius:20px;font-size:13px;font-weight:800;margin-left:auto;padding:4px 11px;gap:6px;white-space:nowrap}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:18px;padding:15px 0 16px}
section+section{border-left:1px solid var(--line);padding-left:19px}
h3{font-size:14px;color:var(--green);font-weight:800;margin-bottom:4px}small{font-size:12px;font-weight:600;color:var(--fade);margin-left:5px}
p{overflow-wrap:anywhere;text-wrap:pretty}footer{gap:8px}footer a{background:#e8efe7;border-radius:12px;padding:7px 13px;font-size:14px;font-weight:780;gap:6px}
footer .model{color:white;background:var(--green)}footer a svg:not(.plan){width:17px;height:17px}
[hidden]{display:none!important}
@media(max-width:900px){
.wrap{max-width:710px}main{display:block}aside{position:static;max-height:none;overflow:visible;padding:0 0 16px}
.plan{max-height:48vh}.controls{padding:15px 18px}.line{padding-top:6px;margin-top:9px}label{margin:10px 0}
}
@media(max-width:590px){
.wrap{padding:14px 0 28px;width:94%}nav{margin-bottom:13px}.brand{font-size:17px}.brand span{display:none}.brand b{width:35px;height:35px;border-radius:11px}.brand b svg{width:24px;height:24px}
nav a{font-size:14px;padding:7px 10px}.pair{grid-template-columns:1fr;gap:10px;padding:12px 0 15px}section+section{padding:0;border:none}
article{padding:17px}header{gap:7px}h2{font-size:18px}.tag,.code{font-size:12px;padding:4px 8px}.tag i{display:none}input{font-size:16px}footer a{padding:9px 11px}.filters button{min-height:38px}h3{margin-bottom:2px}
}
@media print{body{background:white}nav,aside{display:none}main,#list{display:block}article{break-inside:avoid;padding:15px 0;box-shadow:none;border-bottom:1px solid #bbc}.pair{display:block}section+section{border:0;padding:7px 0 0}}
`;
function render(){
 const shape=points=>points.map(p=>p.map(Math.round).join(',')).join(' ');
 const buildings=base.buildings.map(b=>`<g>${b.parts.map(t=>`<polygon points="${shape(t.p)}"/>`).join('')}</g>`).join('');
 const roads=base.roads.map(r=>`<polyline points="${shape(r.line)}"/>`).join('');
 const pins=rows.filter(r=>r.site).map(r=>`<a class="pin ${group[r.status]}" href="#${r.id}" aria-label="${html(r.name)}" data-id="${r.id}" transform="translate(${r.site.p.join(' ')})"><title>${html(r.code+' '+r.name)}</title><circle r="20"/><circle r="11"/></a>`).join('');
 const icons={
  campus:'<path d="m3 9 9-5 9 5H3Zm2 3v6m5-6v6m4-6v6m5-6v6M2 21h20M12 2v2"/>',
  go:'<path d="M6 18 18 6M6 6h12v12"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  map:'<path d="m2 5 7-2 6 3 7-2v15l-7 2-6-3-7 2ZM9 3v15m6 3V6"/>',
  model:'<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 20V12l9-5m-9 5L3 7"/>'
 };
 const icon=n=>`<svg aria-hidden="true" viewBox="0 0 24 24">${icons[n]}</svg>`;
 const filter=(label,n,status='')=>`<button type="button" data-state="${html(status)}" class="${group[status]||''}" aria-pressed="${!status}">${status?'<i></i>':''}${html(label)} <b>${n}</b></button>`;
 const cards=rows.map(r=>`<article id="${r.id}" tabindex="-1" class="${group[r.status]}" data-more="${html(r.more)}" data-state="${html(r.status)}">
 <header><span class="code">${r.code}</span><h2><a href="#${r.id}">${html(r.name)}</a></h2>
 <span class="tag"><i></i>${html(names[r.status])}</span></header>
 <div class="pair">
 <section><h3>街景所見 <small>${html(r.date)}</small></h3><p>${html(r.seen)}</p></section>
 <section><h3>模型調整</h3><p>${html(r.work)}</p></section>
 </div>
 <footer><a class="model" href="${html(r.dest)}" target="_blank" rel="noopener noreferrer" title="${html(r.title)}">${icon('model')}${html(r.action)}</a>
 ${r.links.map(l=>`<a href="${html(l.url)}" target="_blank" rel="noopener noreferrer">${html(l.title)} ${icon('go')}</a>`).join('')}</footer>
 </article>`).join('');
 return `<!doctype html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer"><title>政大散步誌 · 山下校區街景對照</title><style>${css}</style></head>
<body>
<div class="wrap">
<nav><div class="brand"><b>${icon('campus')}</b>政大散步誌 <span>山下校區　/　65%</span></div>
<a href="campus65.html?map=1">${icon('map')} 校園試走</a></nav>
<main><aside><div class="controls">
<h1>街景與模型對照</h1>
<label>${icon('search')}<input type="search" id="find" placeholder="搜尋樓名、門牌、編號或細節" aria-label="搜尋樓名、門牌、編號或細節"></label>
<div class="filters" role="group" aria-label="按街景辨識程度篩選">${filter('全部',rows.length)}${summary.map(({label,n,status})=>filter(label,n,status)).join('')}</div>
<div class="line"><span id="result" role="status">共 ${rows.length} 筆紀錄</span><button type="button" class="reset">清除篩選</button></div></div>
<details open id="locator"><summary>從校園找地點</summary>
<svg class="plan" aria-label="山下校區地點索引" viewBox="0 100 1380 905">
<g fill="#c0d9bc" stroke="#a2c4aa" stroke-width="3">${buildings}</g>
<g stroke-linecap="round" stroke="#fffcdf" stroke-width="16">${roads}</g>
<g fill="#426660" font-size="39" font-weight="800"><text x="720" y="158">正門</text><text x="605" y="732">八角亭</text><text x="305" y="593">田徑場</text><text x="1140" y="242">莊敬</text></g>
${pins}</svg><div id="caption">點選色點，前往對應的街景紀錄</div></details>
<div class="notes">${html(note)}<br>本頁可離線閱讀。外部街景需連網，連結會另開分頁。</div>
</aside>
<div id="list"><div id="empty" hidden>沒有符合的地點。<button class="reset">查看全部</button></div>${cards}</div></main>
</div>
<script>(${init.toString()})();</script></body></html>`;
}
function init(){
 const el=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
 const find=el('#find'), cards=all('article'), filters=all('[data-state][type=button]'), pins=all('.pin');
 const locator=el('#locator'),caption=el('#caption'),hint=caption.textContent;
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s　]/g,'');
 const keys=cards.map(c=>norm(c.textContent+c.dataset.more));
 let state='';
 if(matchMedia('(max-width:900px),(max-height:700px)').matches)locator.open=false;
 function apply(top=true){
  const terms=find.value.trim().split(/\s+/).map(norm);
  let n=0;
  cards.forEach((c,i)=>{
   c.hidden=!!(state&&state!==c.dataset.state)||!terms.every(t=>keys[i].includes(t));
   if(!c.hidden)n++
  });
  pins.forEach(p=>p.classList.toggle('off',document.getElementById(p.dataset.id).hidden));
  filters.forEach(f=>f.setAttribute('aria-pressed',String(f.dataset.state===state)));
  el('#result').textContent=`顯示 ${n} / ${cards.length} 筆紀錄`;el('#empty').hidden=!!n;
  if(top&&scrollY>el('main').offsetTop)scrollTo(0,el('main').offsetTop-10);
 }
 function reset(top=true){state='';find.value='';apply(top)}
 function focusCard(id){
  const c=document.getElementById(id);
  caption.textContent=c&&c.matches('article')?c.querySelector('h2').textContent:hint;
  pins.forEach(p=>p.classList.toggle('active',p.dataset.id===id))
 }
 function go(){
  const c=document.getElementById(location.hash.slice(1));
  if(!c||!c.matches('article'))return;
  if(c.hidden)reset(false);
  focusCard(c.id);c.scrollIntoView({block:'start'});c.focus({preventScroll:true})
 }
 find.addEventListener('input',()=>apply());
 find.addEventListener('keydown',e=>{if(e.key==='Enter')el('article:not([hidden]) a')?.click()});
 filters.forEach(b=>b.addEventListener('click',()=>{state=b.dataset.state;apply()}));
 all('.reset').forEach(b=>b.addEventListener('click',()=>reset()));
 for(const c of [...pins,...cards]){
  const id=c.dataset.id||c.id;
  for(const ev of ['mouseenter','focusin'])c.addEventListener(ev,()=>focusCard(id));
  c.addEventListener('mouseleave',()=>focusCard(location.hash.slice(1)))
 }
 addEventListener('hashchange',go);apply(false);go()
}
fs.mkdirSync(inDir('../site'),{recursive:true});
fs.writeFileSync(inDir('../site/street65.html'),render());
fs.writeFileSync(inDir('街景對照.md'),docs);
console.log('已產生街景對照 '+rows.length+' 筆　'+countText);
