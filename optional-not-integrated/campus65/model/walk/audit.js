// 離線白模稽核。比較真正交給 poly 的點列、孔洞與底頂標高，獨立建模不計入吻合。
// 基準獨立於 kit.xy，避免同一換算錯誤同時出現在基準與被測值。
const EPS=1e-6, angle=11.52*Math.PI/180;
const elevated=new Set([0,2,4,8,11,14]);
const customGeometry={
 B01:'門房、校門與廣場／gate and plaza', B02:'圓形水池／fountain',
 B03:'四坡屋面／hipped roofs', B04:'柱廊、屋脊與主體／portico, roof and hall',
 B06:'球場線與練習牆／court markings and wall', B07:'屋突與梯段／roof structures and stairs',
 B12:'折板與支柱／folded roof and posts', B14:'分體中庭與側翼／split courtyard and wings',
 B15:'四坡屋面／hipped roofs', B16:'原模主棟與側塔／adapted hall and tower',
 B21:'原模與大階梯／adapted hall and stairs', B26:'弧廊、月洞門與藤架／arcade, circular openings and trellis',
 B28:'梯形體育館／tapered gym', B30:'看台與雙側樓梯／grandstand and stairs',
 B31:'長廊頂與柱列／covered walk and columns', B34:'橋面／bridge', B36:'側門及廣場／side gate and plaza',
 B37:'法學院轉接模型／adapted law school', B48:'橋面／bridge'
};
function independent(code,i,kind){
 if(['B03','B15'].includes(code)&&kind!=='roof'||code==='B06'&&!i||code==='B07'&&(i===0||i===5)||
    code==='B12'&&i===1||code==='B14'&&i>=4&&i<=7||code==='B16'&&i===2||code==='B26'&&i<2||
    code==='B28'&&i!==0||code==='B31'&&!i)return null;
 return customGeometry[code]
}
// 不受起點及順逆時針影響，仍要求每一條邊依序相連。只排序座標會漏掉折返與交叉。
export function contourError(a,b){
 if(!a.length||a.length!==b.length)return Infinity;
 let best=Infinity;
 const n=a.length;
 for(let offset=0;offset<n;offset++){
  for(const step of [-1,1]){
   let peak=0;
   for(let i=0;i<n&&peak<best;i++){
    const [x,z]=a[i],[u,v]=b[(offset+i*step+n)%n];
    peak=Math.max(peak,Math.hypot(x-u,z-v))
   }
   if(peak<best)best=peak
  }
 }
 return best
}
function equalHoles(holes,actual){
 if(holes.length!==actual.length)return false;
 const available=actual.slice();
 for(const h of holes){
  const i=available.findIndex(r=>contourError(h,r)<=EPS);
  if(i<0)return false;
  available.splice(i,1)
 }
 return true
}
const close=(x,y)=>Math.abs(x-y)<=EPS;
const label=row=>row.b.code+'['+row.i+']';
const pretty=n=>Number.isFinite(n)?n.toFixed(4):'n/a';
function compare(row,r){
 const {p,holes,base,top,b,i}=row;
 // 保留原輪廓的每個頂點。只允許商院基座在指定邊插入這四個轉角。
 if(b.code==='B08'&&i===0){
   const porch=p.slice();
   porch.splice(17,0,[103.75,-53.62],[103.75,-56.9],[121.75,-56.9],[121.75,-53.61]);
   if(contourError(porch,r.p)>EPS||!equalHoles(holes,r.holes)||!close(top,r.top)||!close(base,r.base))return;
   const [x,z]=p[16],[u,v]=p[17];
   const depth=Math.max(...porch.slice(18,20).map(([a,b])=>Math.abs((u-x)*(b-z)-(v-z)*(a-x))/Math.hypot(u-x,v-z)));
   return {type:'adjust',why:'商院低層門廊內縮／recessed commerce entrance',outer:depth,opening:true,ht:true,bt:true,r}
 }
 const outer=contourError(p,r.p);
 if(!Number.isFinite(outer)||outer>4)return;
 const same=outer<=EPS,opening=equalHoles(holes,r.holes);
 const ht=close(top,r.top),bt=close(base,r.base);
 const delta={outer,opening,ht,bt,r};
 const pass=(type,why='')=>({...delta,type,why});
 if(same&&opening&&ht&&bt)return pass('exact');
 // 已列冊的差異仍要符合個別條件，不接受任意挪動或改高。
 switch(b.code){
  case 'B27':
   if(elevated.has(i)&&same&&opening&&ht&&close(r.base,4.54*1.055))return pass('base','穿堂架空／open passage');
   break;
  case 'B14':
   if(i>=4&&i<=7&&same&&opening&&ht&&close(r.base,b.parts[0].h*.8))return pass('base','屋面以上機房／rooftop room');
   break;
  case 'B16':
   if(i===2&&same&&opening&&ht&&close(r.base,b.parts[0].h*.8))return pass('base','屋面以上機房／rooftop room');
   break;
  case 'B20':
   if(i===0&&opening&&ht&&bt&&contourError(p.map(([x,z])=>[x,z>-59?z-1.91:z]),r.p)<=EPS)
    return pass('adjust','門廳前緣退縮，另接原模／lobby setback and adapted front');
   break;
  case 'B07':
   if(i===0&&outer<=.01&&bt&&Math.abs(top-r.top)<=.005&&!r.holes.length)
    return pass('adjust','主體取整，未挖中庭／rounded shell without courtyard cutout');
   if(i===5&&outer<=3.62&&opening&&bt&&ht)return pass('adjust','階梯上平台／adapted upper landing');
   break;
  case 'B26':
   if(i<2&&same&&opening&&bt&&close(r.top,i===0?.025:.4))return pass('adjust','草坪與弧廊高差／lawn and arcade levels');
   break;
  case 'B29':
   if(i===0&&same&&ht&&bt&&!r.holes.length)return pass('adjust','內場疊鋪，未挖孔／infield overlay instead of cutout');
   if((i===1||i===2)&&same&&opening&&close(r.base,i===1?.148:.158)&&close(r.top,i===1?.164:.175))
    return pass('adjust','跑道與草地分層／layered track and grass');
 }
 return pass('review','未登錄差異／unexpected deviation')
}
export function auditWhiteModel(D,records,factor,log=console.log){
 const scale=D.mpp*.8,co=Math.cos(angle),si=Math.sin(angle);
 const ref=([x,z])=>[scale*((x-590)*co+(z-485)*si),scale*((z-485)*co-(x-590)*si)];
 const rows=[];
 for(const b of D.buildings)for(const [i,t] of b.parts.entries()){
  rows.push({b,i,kind:t.kind,p:t.p.map(ref),holes:(t.holes||[]).map(h=>h.map(ref)),base:t.base*.8,top:t.h*.8})
 }
 const issues=[];
 const available=new Set(records);
 const priority={exact:0,base:1,adjust:2,review:3};
 for(const row of rows){
  const matches=[];
  for(const r of available){
   const m=compare(row,r);
   if(m)matches.push(m)
  }
  matches.sort((a,b)=>priority[a.type]-priority[b.type]||a.outer-b.outer||Math.abs(a.r.top-row.top)-Math.abs(b.r.top-row.top));
  const candidate=matches[0],other=independent(row.b.code,row.i,row.kind);
  if(candidate&&candidate.type!=='review'){
   Object.assign(row,candidate);available.delete(candidate.r)
  }else if(other){
   row.type='custom';row.why=other
  }else{
   Object.assign(row,candidate||{type:'review',why:'無相符輪廓／no matching polygon'});
   issues.push(label(row)+' '+row.why)
  }
 }
 // 檢查索引集合及原始量體數，避免資料本身缺件時，縮小分母後仍顯示通過。
 const zh=rows.filter(r=>r.b.code==='B27');
 if(zh.length!==15||zh.some(r=>!r.opening||!r.ht||r.outer>EPS||r.type!==(elevated.has(r.i)?'base':'exact')))
  issues.push('B27 應有 15 塊，9 塊落地、6 塊保留穿堂／expected 15 masses including 6 raised bases');
 const roof=rows.filter(r=>r.b.code==='B14'&&r.i>=4&&r.i<=7);
 if(roof.length!==4||roof.some(r=>r.type!=='base'))issues.push('B14 需 4 座屋面機房／expected four rooftop rooms');
 const count=(list,t)=>list.filter(r=>r.type===t).length;
 const xz=r=>r.outer<=EPS&&r.opening;
 const sameShell=r=>xz(r)&&r.ht;
 const n=(list,pred)=>list.filter(pred).length;
 const measured=rows.filter(r=>r.r);
 const caps=[...available].filter(a=>close(a.top-a.base,.072)&&measured.some(({r})=>
   close(r.top,a.base)&&contourError(r.p,a.p)<=EPS&&equalHoles(r.holes,a.holes)));
 log('\n白模逐塊稽核 / White-model polygon audit');
 log('範圍 / Scope    poly 輸入輪廓、孔洞、底面與頂高。獨立模型、立面及最終網格外緣不計入。');
 log('                Polygon inputs only, excluding custom geometry, trim and final mesh extents.');
 log('單位 / Units    65% 遊戲公尺 / game metres    基準 / reference walk/base.json    零起算 / zero-based indices');
 log('場址 / Sites',D.buildings.length,'    參考分塊 / parts',rows.length,'    poly 呼叫 / calls',records.length,'    配對 / matched',measured.length);
 log('未列入配對 / Unpaired    屋面薄層 / roof caps',caps.length,'    其他構件 / other polygons',available.size-caps.length);
 log('完全相符 / exact',count(rows,'exact'),'    僅底面不同 / raised base',count(rows,'base'),'    已知調整 / adjusted',count(rows,'adjust'),'    獨立建模 / custom',count(rows,'custom'),'    待查 / review',count(rows,'review'));
 log('外輪廓相符 / outer ring',n(measured,r=>r.outer<=EPS),'    含孔洞相符 / incl. holes',n(measured,xz),'    頂高相符 / top',n(measured,r=>r.ht),'    輪廓、孔洞及頂高均相符 / outline + holes + top',n(measured,sameShell));
 log('逐站 / Per site    完全相符數 ÷ 白模分塊數 / exact out of total    其餘按索引 / exceptions by index');
 for(const b of D.buildings){
  const group=rows.filter(r=>r.b===b);
  const custom=group.filter(r=>r.type==='custom');
  const flags=group.filter(r=>!['exact','custom'].includes(r.type)).map(r=>r.i+' '+r.type);
  if(custom.length)flags.push('custom ×'+custom.length+' '+custom[0].why);
  log(b.code,b.name,'  '+count(group,'exact')+'/'+group.length,...(flags.length?[flags.join('  ')]:[]))
 }
 log('局部差異 / Exceptions    外緣最大偏差 / max XZ    孔洞數 / holes    底面 / base    頂高 / top    白模 → 實作 / reference → built');
 const desc=r=>[label(r),'XZ '+pretty(r.outer*factor),'holes '+r.holes.length+'→'+(r.r?.holes.length??'n/a'),
  'base '+pretty(r.base*factor)+'→'+pretty(r.r?.base*factor),'top '+pretty(r.top*factor)+'→'+pretty(r.r?.top*factor),r.why].join('    ');
 for(const row of rows)if(['base','adjust','review'].includes(row.type)&&row.b.code!=='B27')log(desc(row).trimEnd());
 log('綜合院館 / B27    符合輪廓及頂高 / matching outline + top',n(zh,sameShell)+'/15','    架空 / raised',count(zh,'base')+'/6');
 for(const row of zh)log(desc(row).trimEnd());
 for(const msg of issues)log('待查 / REVIEW',msg);
 return {rows,issues}
}
