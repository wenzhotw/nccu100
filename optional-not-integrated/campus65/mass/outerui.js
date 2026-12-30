import EX from './outer.json';
const $=id=>document.getElementById(id);
export const nonCampus=[...EX.dorm,...EX.buildings.filter(t=>t.pins.length||t.area==='周邊街廓'&&!t.name.startsWith('周邊'))];
export const allEx=[...EX.dorm,...EX.buildings];
const fmt=t=>t.name+t.num+'號';
export const matching=(b,s)=>b.streetBlock&&b.pins.some(t=>fmt(t).includes(s)||t.num===s);
export function extraDetail(p,b,choose,home){
 const historic=b.year===2022;
 const address=b.pins.map(fmt);
 p.innerHTML='<div class="between"><span class="overline">'+b.code+'　/　'+b.area+'</span><button id="back" class="close">×</button></div><div class="between"><h2>'+b.name+'</h2><span class="tag a'+(historic?4:5)+'">'+(historic?'拆前復原':'獨立取形')+'</span></div><div class="metrics"><div style="flex:2"><b>'+b.dims.join(' × ')+'</b><small>外接長寬估值 m</small></div><div><b>'+b.height+'</b><small>含屋突高 m</small></div></div><p class="data">'+b.year+' 年市府模型　·　'+b.areaM+' m²</p><p class="callout">'+b.source+'</p>'+(address.length?'<p class="data">'+address.join('、')+'</p>':'')+(historic?'<div class="row prevnext">'+EX.dorm.map(d=>'<button data-hist="'+d.code+'">'+d.name.slice(2)+'</button>').join('')+'</div>':'')+'<p class="data">圖資編號　'+b.parts.map(t=>t.ref).join('、')+'</p>';
 $('back').onclick=home;
 for(let el of p.querySelectorAll('[data-hist]'))el.onclick=()=>choose(EX.dorm.find(t=>t.code===el.dataset.hist));
}
export function areaPanel(panel,r,choose){
 const hist=$('history').checked;
 let text=r===6?['指南路兩側','76','北側門牌點','46','南側門牌點','兩側獨立取形，放大可見門牌。店面分隔依相鄰門牌及建物邊緣估算，未核店名和營業範圍。']:r===7?['萬壽路','53','門牌點','約 605 m','校區周邊主線','兩個路口在三角街廓北側會合，再沿莊敬外舍西北側彎向達賢。']:r===8?['莊敬外舍',hist?'2022':'2025',hist?'拆除前市府模型':'拆除後市府模型','35','歷史量體分塊','四至八舍均已拆除。舊校圖按 C64、C65、C66 分組，六至八舍的內部分界未定。']:['山下校區與周邊','48 處','校園原比對清單','175 點','兩條路的門牌','外舍為拆除前復原。選「指南路」查看兩側沿街建物，或選「疊圖」比較原遊戲。'];
 panel.innerHTML='<span class="overline">NCCU100　/　校園與街區</span><h2>'+text[0]+'</h2><div class="metrics"><div><b>'+text[1]+'</b><small>'+text[2]+'</small></div><div><b>'+text[3]+'</b><small>'+text[4]+'</small></div></div><p class="data">'+text[5]+'</p><div class="row prevnext">'+(r===8?EX.dorm.map(t=>'<button data-code="'+t.code+'">'+t.name.slice(2)+'</button>').join(''):'<button data-code="north">67 號</button><button data-code="south">34 號</button><button data-code="corner">萬壽路口</button>')+'</div>';
 for(let el of panel.querySelectorAll('[data-code]'))el.onclick=()=>{
  const c=el.dataset.code;
  if(c.startsWith('C'))choose(EX.dorm.find(d=>d.code===c));
  else choose(EX.buildings.find(b=>b.pins.some(t=>t.side+t.num===({north:'北67',south:'南34',corner:'萬1'}[c]))))
 }
}
export function overlay({mode,zoom,label,px,stroke,selected,l,core}){
 const show=mode!=='game',hist=$('history').checked&&l.includes('w');
 $('timeTag').hidden=!hist||!l.includes('w')||mode==='mix'||mode==='split';
 if(!show)return;
 if(mode==='mix'&&l.includes('w')){for(let b of [...EX.buildings.filter(b=>b.pins.length),...(hist?EX.dorm:[])])for(let f of b.fp)stroke(f.p.map(v=>px(v)),b.year===2022?'#9d5a13':'#007969bc',1.4,[],true)}
 if($('roads').checked){
  for(let r of EX.roads){const p=r.line.map(p=>px(p));stroke(p,r.type==='main'?'#006b60':'#087776bb',r.type==='main'?3:1.6)}
 }
 if(selected?.streetBlock){
   const p=px(selected.p,l.includes('w')?selected.mainH:0);
   if(layersHaveFloor(l))for(let f of selected.fp)stroke(f.p.map(v=>px(v)),'#006357',2,[],true);
   label([p[0],p[1]-14],selected.name,'#175851','#fff',13,selected,true);
 }
 if($('names').checked){
  if(hist) {
   if(zoom>1.9){for(let b of EX.dorm)if(selected!==b)label(px(b.p,l.includes('w')?b.mainH:0),b.name,'#905817','#fff',12,b)}
   else label(px([977,87],l.includes('w')?15:0),'莊敬外舍 · 2022','#895520','#fff',11,EX.dorm[1])
  }else label(px([977,88]),'原莊敬外舍基地','#fbf6eb','#735535',11);
  for(let [p,t] of [[[539,149],'指南路二段'],[[900,12],'萬壽路'],[[1282,27],'達賢圖書館'],[[728,148],'三角地'],[[126,103],'道南橋'],[[989,202],'147 巷'],[[436,88],'45 巷'],[[1070,86],'197 巷'],[[1162,-72],'萬壽路'],[[849,-33],'萬興圖書館']]){
   if(zoom<1.62&&![539,900,1282].includes(p[0]))continue;
   label(px(p,t.includes('圖書')&&l.includes('w')?26:0),t,'#355961ed','#fff',11)
  }
 }
 if($('pins').checked&&zoom>2.2)for(let t of [...EX.anchors].sort((a,b)=>Number(['67','34','1'].includes(b.num))-Number(['67','34','1'].includes(a.num)))){
  let b=EX.buildings.find(v=>v.code===t.ref)||core.find(v=>v.code===t.ref);
  let pos=px(t.p);if(b?.streetBlock&&mode==='white'&&zoom>4){pos=px(t.p,b.mainH+.2)}
  label(pos,t.num+(zoom>5.8?'號':''),t.side==='南'?'#2d6584ed':t.side==='北'?'#0a6359ed':'#724f86ec','#fff',10,b)
 }
}
function layersHaveFloor(l){return !l.includes('w')||l.length>1}
