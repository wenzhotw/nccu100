/** 正式版跑 npm run smoke:production，獨立預覽跑 npm run smoke:campus65。 */
import { chromium } from 'playwright';
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';

const production=process.argv.includes('--production');
const dir=production?'test-results/campus65-production':'test-results/campus65';
mkdirSync(dir,{recursive:true});
const baseline=!production && process.env.BASELINE==='1';
const server=await preview({configFile:false,build:{outDir:baseline?'test-results/legacy':production?'dist':'dist/campus65'},preview:{host:'127.0.0.1',port:0}});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/?debug';
const channel=process.env.PLAYWRIGHT_CHANNEL;
const browser=await chromium.launch({channel,args:channel?['--ignore-gpu-blocklist']:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const errors=[];
async function open(opts,seed) {
  const page=await browser.newPage(opts);
  page.setDefaultTimeout(120000);
  await page.route(/^https:\/\//,r=>r.abort());
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,630));});
  page.on('console',e=>{ if(e.type()==='error'&&!e.text().includes('Failed to load resource')){errors.push(e.text());console.error(e.text().slice(0,300));} });
  if(seed) await page.addInitScript(data=>{
    // 只在初次造訪放入舊檔，重整後必須真的讀到遊戲剛存的位置。
    if(localStorage.getItem('nccu100-save')!==null) return;
    localStorage.setItem('nccu100-save',data);
    const slots={headwear:'beret',outerwear:'gold-vest',leftHand:'book'};
    const player={schemaVersion:1,actorId:'player',slots};
    localStorage.setItem('nccu100.wardrobe.game.v1',JSON.stringify({schemaVersion:1,actors:{player}}));
  },seed);
  page.on('console',e=>{if(e.type()==='warning'&&/\[far\]|bz26|campus65/i.test(e.text()))console.warn(e.text().slice(0,165));});
  await page.goto(url+(opts.isMobile?'&perf':''),{waitUntil:'domcontentloaded'});
  assert.equal(await page.title(),production||baseline?'蓋亞造界':'蓋亞造界 · Campus65 整合預覽');
  await start(page);
  return page;
}
async function start(page) {
  await page.waitForFunction(()=>document.querySelector('#introLoading.failed') || (window.__game&&!document.body.classList.contains('loading')));
  assert.deepEqual(errors,[]);
  if(await page.evaluate(()=>matchMedia('(pointer:coarse)').matches)) await page.tap('#go');
  else await page.locator('#go').evaluate(b=>b.click());
  await page.waitForFunction(()=>__game.state.started && __game.state.time>.25);
}
async function climbJiying(page,shot){
 // 先從校門沿中軸通過兩道黃柱，再右轉走上集英樓，原路下階。
 const at=await page.evaluate(()=>{
   const {teleport,campus65:{fromBase},state}=__game;
   const start=fromBase(-50.2,-133.3);
   teleport(start.x,start.z);state.yaw=0;
   return {turn:fromBase(-50.2,-93.35).z,deck:fromBase(-62.34,-92.95).x,base:start.x}
 });
 async function walkUntil(test,bound){
  await page.keyboard.down('w');
  try{await page.waitForFunction(test,bound,{timeout:22000})}
  finally{await page.keyboard.up('w')}
 }
 await walkUntil(z=>__game.pos.z<z,at.turn);
 await page.evaluate(()=>{__game.state.yaw=-Math.PI/2});
 await walkUntil(x=>__game.pos.x>x&&Math.abs(__game.pos.y-1.3)<.025,at.deck);
 console.log('麥側門走上集英樓平台',await page.evaluate(()=>__game.pos.toArray()));
 await page.screenshot({path:dir+'/'+shot+'.png'});
 await page.evaluate(()=>{__game.state.yaw=Math.PI/2});
 await walkUntil(x=>__game.pos.x<x&&__game.pos.y<.03,at.base+.48);
 console.log('集英樓下階回到路面',await page.evaluate(()=>__game.pos.toArray()));
}
// 用角色實際穿過橋孔再返回。經過樑下時保留原本的跟隨鏡頭，檢查有沒有跳上路面。
async function walkDaonan(page,tag){
 const target=await page.evaluate(()=>{
   const {teleport,campus65:{fromBase},state}=__game;
   const p=fromBase(-195.18,-133.62);
   teleport(p.x,p.z);state.yaw=Math.PI;
   return {mid:fromBase(-195.18,-146.82).z,end:fromBase(-195.18,-152.16).z,start:p.z}
 });
 async function step(test,bound){
   await page.keyboard.down('w');
   try{await page.waitForFunction(test,bound,{timeout:17000})}
   finally{await page.keyboard.up('w')}
   assert.ok(await page.evaluate(()=>__game.pos.y<.05),'角色誤上橋面')
 }
 await step(z=>__game.pos.z>=z,target.mid);
 await page.screenshot({path:dir+'/'+tag+'-underpass.png'});
 await step(z=>__game.pos.z>=z,target.end);
 await page.evaluate(()=>{__game.state.yaw=0});
 await step(z=>__game.pos.z<=z,target.start);
 console.log('道南橋涵洞步行往返',tag,await page.evaluate(()=>__game.pos.toArray()));
}
// 攝影者從入口綠帶走到穿越線，穿梯後再沿反光柱往南。用跟隨鏡頭確認沒有跳上二樓。
async function walkScooters(page,tag){
 for(const [x,start,end,key] of [[-123.53,-134.1,-111,'entry'],[-115.01,-99.1,-77.6,'stairs']]){
  const target=await page.evaluate(([x,start,end])=>{
   const {teleport,campus65:{fromBase},state}=__game,p=fromBase(x,start);
   teleport(p.x,p.z);state.yaw=0;
   return {x:p.x,z:fromBase(x,end).z}
  },[x,start,end]);
  await page.keyboard.down('w');
  try{
   await page.waitForFunction(z=>{
    if(Math.abs(__game.pos.y)>.05)throw Error('機車場行走時誤上外梯 '+__game.pos.toArray());
    return __game.pos.z<=z
   },target.z,{timeout:24000});
  }finally{await page.keyboard.up('w')}
  const at=await page.evaluate(()=>__game.pos.toArray());
  assert.ok(Math.abs(at[0]-target.x)<.36&&Math.abs(at[1])<.05,tag+' 機車場步行 '+key+' '+at);
  await page.screenshot({path:dir+'/'+tag+'-scooters-'+key+'.png'});
  console.log('機車場實際步行',tag,key,at)
 }
}
// 除了目的地能插旗，還要確認遊戲規劃的折線真的能站立，尤其是柵欄和人行道轉角。
async function campusRoutes(page){
 const results=await page.evaluate(async()=>{
   const {campus65:{model,fromBase,canStand},heightAt}=__game;
   const plan=await __guide.planner(),distances={};
   // 側道和涵洞超出舊導航南界。實際進入涵洞需留在下層，不能穿過橋台或水池。
   const west={
     側道:[-149,-136],涵洞:[-195.2,-145],抽水站入口:[-193,-128.4],
     車場西口:[-163,-104],停車場:[-117.4,-104],大智樓步道:[-115,-86],
     指南路口:[-138,-137.74],車場綠帶:[-123.53,-117.96],樹下車列:[-115,-73]
   };
   for(const [x,z] of [[-170,-145],[-150,-113],[-117.48,-127.83],[-118.56,-130],[-127.24,-124.3]]){
     if(canStand(fromBase(x,z),null))throw Error('橋台、水池、柵欄或實車可穿越 '+[x,z]);
   }
   const station=id=>{
     if(west[id])return fromBase(...west[id]);
     const [,,x,z]=model.places.find(p=>p[0]===id);
     return fromBase(x,z)
   };
   for(const [a,b] of [
     ['east','dorm'],['xuesi','dorm'],['dorm','one'],['one','law'],['law','east'],['law','inner-east'],
     ['側道','涵洞'],['涵洞','抽水站入口'],['抽水站入口','車場西口'],
     ['車場西口','停車場'],['停車場','大智樓步道'],['大智樓步道','dazhi'],
     ['側道','指南路口'],['指南路口','車場綠帶'],['車場綠帶','停車場'],['停車場','樹下車列'],['dazhi','車場綠帶']
   ]){
     const from=station(a),to=station(b),route=plan(null,from,to),name=a+' → '+b;
     for(let k=0;k<300&&!route.done;k++)route.step(30);
     if(!route.done||route.none||route.straight||route.pts.length<2||Math.hypot(route.at.x-to.x,route.at.z-to.z)>.55)
       throw Error('校園導航無法抵達 '+name);
     let y=0;
     for(let i=1;i<route.pts.length;i++){
       const [x,z]=route.pts[i-1],[u,v]=route.pts[i],n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.15));
       for(let j=0;j<=n;j++){
         const p={x:x+(u-x)*j/n,z:z+(v-z)*j/n};
         p.y=heightAt(p.x,p.z,null,y);
         if(Math.abs(p.y-y)>.39||!canStand(p,null))throw Error('校園導航通行受阻 '+name+' '+JSON.stringify(p));
         if((a==='涵洞'||b==='涵洞')&&p.y>1)throw Error('橋下導航跳上橋面 '+name);
         y=p.y
       }
     }
     distances[name]=route.meters
   }
   return distances
 });
 console.log('東側門、八德道、莊敬宿舍、法學院與道南橋至大智樓導航（公尺）',results);
}
// 用實際掛載的角色檢查巡走和交談，不把室內角色或限時活動攤主算進山下名單。
const residentIds=['dean','chiang','koko','warn-track','warn-lion','missionary-a','missionary-b',
  ...Array.from({length:6},(_,i)=>'students-'+i),'fang','cop','wenz','jixian-guard','daonan-guard'];
async function checkResidents(page){
 const report=await page.evaluate(async ids=>{
   const {campus65:{model:{residents},canStand,fromBase},spots,state,pos,heightAt}=__game;
   const plan=await __guide.planner(),gate=fromBase(45.8,-133.3);
   const actors=ids.map(id=>{
     const found=residents.filter(n=>!n.room&&(n.id??n.appearanceId)===id);
     if(found.length!==1)throw Error('山下 NPC 登記異常 '+id+' '+found.length);
     return found[0];
   });
   // canStand 也允許站在車道。另驗正門車道、四維道中線、橋面雙黃線和入口留白。
   const axis=fromBase(49.89,-44.12).z,bridge=fromBase(146.15,76).x;
   const host=__bz26.host,arrival=Math.hypot(host.home.x-gate.x,host.home.z-gate.z);
   if(!canStand(host.home,null)||host.home.x<fromBase(43.02,0).x+.4||arrival>7||!spots.includes(host.spot))
     throw Error('邀請人應在校門旁能交談的步道上');
   let samples=0;
   const moving=[],routes={};
   for(const n of actors){
     const id=n.id??n.appearanceId,p=n.g.position;
     if(id==='jixian-guard'&&(Math.abs(n.home.x-bridge)<1.5||p.y<4.7))
       throw Error('濟賢橋管制員應在橋上靠欄桿的一側');
     if(!canStand(n.home,null)||!canStand(p,null)||Math.abs(heightAt(p.x,p.z,null,p.y)-p.y)>.03)
       throw Error('山下 NPC 站位或高度異常 '+id+' '+JSON.stringify(p));
     if(!spots.includes(n.spot)||!n.g.visible||typeof n.spot.fn!=='function')
       throw Error('山下 NPC 或交談點缺失 '+id);
     if(['dean','fang','cop','wenz'].includes(id)){
       const route=plan(null,gate,p);
       for(let k=0;k<300&&!route.done;k++)route.step(30);
       if(!route.done||route.none||route.straight||!route.pts?.length||Math.hypot(route.at.x-p.x,route.at.z-p.z)>n.spot.r)
         throw Error('無法從校門導航到交談範圍 '+id);
       routes[id]=route.meters;
     }
     if(!n.path)continue;
     // npcUpdate 會從最後一站折返首站，這段也要檢查。
     let y=heightAt(n.home.x,n.home.z,null,0);
     for(let i=0;i<n.path.length;i++){
       const [x,z]=n.path[i],[u,v]=n.path[(i+1)%n.path.length],count=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.2));
       for(let j=1;j<=count;j++){
         const q={x:x+(u-x)*j/count,z:z+(v-z)*j/count};
         if(q.z>-26.7||Math.abs(q.z-axis)<1.8||Math.abs(q.x)<2.8)
           throw Error('山下 NPC 進入車道、四維道中線或四維堂入口 '+id+' '+JSON.stringify(q));
         q.y=heightAt(q.x,q.z,null,y);
         if(!canStand(q,null)||Math.abs(q.y-y)>.39)throw Error('山下 NPC 巡走受阻 '+id+' '+JSON.stringify(q));
         y=q.y;samples++;
       }
     }
     // 靠近玩家時角色會停下來面向玩家。其他人累計實際位移，含中途折返。
     if(Math.hypot(p.x-pos.x,p.z-pos.z)>6) moving.push({id,p,last:p.clone(),distance:0});
   }
   const start=state.time;
   for(let i=0;i<60&&state.time-start<.25;i++){
     await new Promise(requestAnimationFrame);
     for(const a of moving){a.distance+=Math.hypot(a.p.x-a.last.x,a.p.z-a.last.z);a.last.copy(a.p)}
   }
   for(const a of moving)if(a.distance<.02)throw Error('山下 NPC 沒有移動 '+a.id);
   for(const n of actors){
     const p=n.g.position;
     if(Math.hypot(n.spot.x-p.x,n.spot.z-p.z)>.001)throw Error('交談點未跟上 NPC '+(n.id??n.appearanceId));
   }
   return {total:actors.length,patrols:actors.filter(n=>n.path).length,moving:moving.length,samples,routes};
 },residentIds);
 console.log('山下 NPC 站位、巡走、交談與導航',report);
 assert.equal(report.patrols,13);
 assert.ok(report.moving>0);
}
// 支線和道具會在玩家走近時才載入。只查起點與同組道具，不改任務旗標。
async function checkQuestResidents(page){
 for(const [id,prop] of [['eco-yue-creek','eco-bush'],['local-acha','local-cart'],['life-qing','life-booth'],['history-yizhen','history-table-0']]){
   const start=await page.evaluate(line=>__culture.lines().find(l=>l.id===line).start,id.split('-')[0]);
   await page.evaluate(p=>__game.teleport(p.x-5,p.z-5),start);
   await page.waitForFunction(([id,prop])=>__culture.npcAt(id)&&__culture.prop(prop)?.visible,[id,prop]);
   const ok=await page.evaluate(({id,start,prop})=>{
     const n=__culture.npcAt(id),p=n.g.position,q=__culture.prop(prop).position;
     return __game.campus65.canStand(p,null)&&__game.spots.includes(n.spot)&&
       Math.hypot(start.x-p.x,start.z-p.z)<.1&&Math.hypot(q.x-p.x,q.z-p.z)<3.2;
   },{id,prop,start});
   assert.ok(ok,id+' 的導航、角色和道具應在同一處');
 }
 // 校史長桌有自己的碰撞，等支線載入後再檢查四維堂往商院方向的整段路口。
 const result=await page.evaluate(async()=>{
   const {campus65:{canStand,fromBase}}=__game;
   const npc=__culture.npcAt('history-yizhen'),p=npc.g.position,table=__culture.prop('history-table-0').position;
   const axis=fromBase(49.89,-44.12).z;
   let samples=0;
   for(let x=-14;x<=0;x+=.25)for(let dz=-3;dz<=3;dz+=.5){
     if(!canStand({x,z:axis+dz},null))throw Error('四維道路口受阻 '+[x,axis+dz]);
     samples++;
   }
   const plan=await __guide.planner(),route=plan(null,fromBase(45.8,-133.3),p);
   for(let k=0;k<300&&!route.done;k++)route.step(30);
   if(!route.done||route.none||route.straight||!route.pts?.length||Math.hypot(route.at.x-p.x,route.at.z-p.z)>npc.spot.r)
     throw Error('校門無法導航到以真身邊');
   if(p.x>=-7||p.z<=-44||p.z>=-38||table.x>=-7||canStand(table,null))
     throw Error('以真與長桌應在噴水池前的志希樓側草地，並保留桌子碰撞');
   // 從大道靠近草地，確認可以在長桌前交談。
   __game.teleport(p.x+1.25,p.z-.42);
   for(let i=0;i<12&&__game.state.near!==npc.spot;i++)await new Promise(requestAnimationFrame);
   if(__game.state.near!==npc.spot)throw Error('噴水池前無法和以真交談 '+JSON.stringify({
     at:__game.pos.toArray(),near:__game.state.near?.label,busy:__game.state.busy,dialog:!document.querySelector('#dlg').hidden,dialogName:document.querySelector('#dname')?.textContent
   }));
   return {samples,meters:route.meters};
 });
 console.log('四維道路口淨空與以真導航',result);
}
async function checkFestivalResidents(page,on){
 await page.evaluate(({ids,on})=>{
   const {campus65:{model:{residents}},spots}=__game;
   if(__bz26.venueFocus.isActive()!==on||!spots.includes(__bz26.host.spot))throw Error('包種茶節或邀請人狀態異常');
   for(const id of ids){
     const n=residents.find(n=>!n.room&&(n.id??n.appearanceId)===id);
     if(!n||n.g.visible===on||spots.filter(s=>s===n.spot).length!==(on?0:1))
       throw Error('包種茶節未正確'+(on?'暫收':'恢復')+' NPC 與交談點 '+id);
   }
 },{ids:residentIds,on});
}
try {
 if(!baseline && !process.env.ONLY_MOBILE){
 const page=await open({viewport:{width:840,height:580}});
 const initial=await page.evaluate(()=>{
   const {world,spots,colliders,zoneOf,pos,campus65}=__game;
   return {spawn:pos.toArray(),zone:zoneOf(pos),walls:colliders.length,model:campus65?.model.chunks.length,
     rooms:Object.keys(world.interiors), spots:spots.length};
 });
 console.log(initial);
 assert(initial.model>0);
 const street=await page.evaluate(()=>{
  const {campus65:{fromBase,canStand}}=__game;
  const clear=(x,z)=>canStand({...fromBase(x,z),y:0},null);
  const blocked=[];
  for(let i=0;i<=307;i++){
   const x=70+i*.5;
   if(!clear(x,-133.1))blocked.push(x)
  }
  return {blocked,fence:[[178,-130.55],[196,-130],[226,-126.86]].map(p=>clear(...p))};
 });
 assert.deepEqual(street,{blocked:[],fence:[false,false,false]});
 console.log('整合版校側步道 308 點，圍欄、兩扇木門碰撞通過');
 await page.screenshot({path:dir+'/gate.png'});

 await page.evaluate(()=>__game.view(8,116,10,0,0,-83));
 await page.waitForFunction(()=>__game.camera.near>3);
 await page.screenshot({path:dir+'/air.png'});
 await page.evaluate(()=>__game.view());
 await page.waitForFunction(()=>__game.camera.near<=.25);
 await page.keyboard.down('w');
 await page.waitForFunction(z=>__game.pos.z<z-.8,initial.spawn[2]);
 await page.keyboard.up('w');
 assert.ok(await page.evaluate(()=>__game.camera.position.distanceTo(__game.pos)>1));
 await page.keyboard.press('m');
 await page.locator('#mapHost [data-place="siwei-hall"]').first().waitFor({state:'attached'});
 await page.locator('#mapHost [data-place="siwei-hall"]').first().evaluate(b=>b.click());
 await page.screenshot({path:dir+'/map.png'});
 await page.locator('#mapHost .cm-go').evaluate(b=>b.click());
 await page.waitForFunction(()=>document.getElementById('mapw').hidden&&__guide.own());
 await page.evaluate(()=>__guide.release());
 for(const [id,name,x,z] of [
   ['scooter-court','大智樓機車停車場',-123.53,-117.96],['daonan','道南抽水站',-193.1,-128.3],
   ['business-school','商學院',112.75,-55.95],['research-building','研究大樓',87.98,-108.24],['jiying-hall','集英樓',-62.85,-92.95],
   ['east','東側門',145.81,-131],['zhuangjing-inner','莊敬內舍',145.8,-89.4],
   ['zhuangjing-1','莊敬一舍',176.22,-53.2],['law-school','法學院',192.2,-49.5]
 ]){
   await page.keyboard.press('m');
   const mark=page.locator('#mapHost [data-place="'+id+'"]').first();
   await mark.waitFor({state:'attached'});
   await mark.evaluate(b=>b.click());
   await page.locator('#mapHost .cm-go').evaluate(b=>b.click());
   await page.waitForFunction(()=>document.getElementById('mapw').hidden&&__guide.own(),null,{timeout:12000});
   const arrival=await page.evaluate(([x,z])=>{
     const goal=__game.campus65.fromBase(x,z), flag=__guide.own();
     __guide.release();
     return {zone:__game.zoneOf(flag),error:Math.hypot(flag.x-goal.x,flag.z-goal.z)};
   },[x,z]);
   console.log('地圖帶路',name,arrival);
   assert.ok(arrival.zone===name&&arrival.error<.55,name);
 }
 const routes=await page.evaluate(async()=>{
   const {pos,spots,campus65:{fromBase}}=__game, plan=await __guide.planner();
   const targets=Object.fromEntries(['siwei-hall','business-1f','gym','swimming-hall','zonghe-library','uphill-campus','uphill-teaching'].map(id=>[id,spots.find(s=>s.id===id+'-enter')]));
   Object.assign(targets,{research:fromBase(87.98,-108.24),library:fromBase(108.6,-30),roman:fromBase(-49.2,-29.8),track:fromBase(-40.7,70.5),fountain:fromBase(50.1,-84.4),admin:fromBase(1.42,-46.6),
     jiying:{...fromBase(-62.85,-92.95),y:1.3},info:fromBase(-9.16,-78),education:fromBase(265.8,-14),tennis:fromBase(31.68,83),bridge:fromBase(146.15,67)});
   const results={};
   for(const [id,target] of Object.entries(targets)) {
     const p=plan(null,pos,target);
     for(let k=0;k<300 && !p.done;k++) p.step(30);
     results[id]=p.done&&!p.none&&p.pts?.length?p.meters:0;
   }
   const side=fromBase(-50.2,-133.3);
   for(const [id,to] of [['macBook',targets.jiying],['macInfo',fromBase(-40.03,-88.91)]]){
     const path=plan(null,side,to);
     for(let k=0;k<300 && !path.done;k++)path.step(30);
     if(!path.done||path.none||!path.pts?.length)throw Error('麥側導航失敗 '+id);
     results[id]=path.meters
   }
   // 兩層在同一個位置不可互通。上橋須繞到引道，同層則走直線。
   const deck={...fromBase(146.15,67),y:4.75},low={...fromBase(146.15,40.4),y:0};
   const ramp=fromBase(146.15,31);
   for(const [id,a,b,via] of [['deckFromCreek',low,deck,true],['creekFromDeck',deck,low,true],
     ['onDeck',deck,{...low,y:4.75},false],['alongCreek',fromBase(138,40.4),fromBase(154,40.4),false]]){
     const p=plan(null,a,b);
     for(let k=0;k<300 && !p.done;k++) p.step(30);
     if(!p.done||p.none||!p.pts.length||p.pts.some(([x,z])=>Math.hypot(ramp.x-x,ramp.z-z)<.5)!==via)
       throw Error('兩層路線不符 '+id+' '+JSON.stringify(p.pts));
     results[id]=p.meters;
   }
   return results;
 });
 console.log('校門與橋上下層導航（公尺）',routes);
 await campusRoutes(page);
 await checkResidents(page);
 await page.evaluate(()=>__bz26.accept());
 await page.waitForFunction(()=>__bz26arch.arch.active&&__bz26programs.active&&__bz26radio.active);
 const festival=await page.evaluate(()=>{
   return {on:__bz26.venue.on,...__bz26.counts(),arch:__bz26arch.conflicts,sign:__bz26.activitySignError?.message,programs:__bz26programs.active,radio:__bz26radio.active};
 });
 console.log('包種',festival);
 assert.equal(festival.tentGroups,41);
 assert.equal(festival.arch.length,0);
 assert.ok(festival.on&&!festival.sign);
 await checkFestivalResidents(page,true);
 await page.evaluate(()=>{
   const {teleport,campus65:{fromBase},state}=__game;
   const p=fromBase(49,-55);teleport(p.x,p.z);state.yaw=0;
 });
 await page.waitForFunction(()=>Math.abs(__game.camera.position.z-__game.pos.z)<10);
 await page.screenshot({path:dir+'/festival.png'});
 await page.evaluate(()=>__bz26.leave());
 await page.waitForFunction(()=>!__bz26programs.active&&!__bz26radio.active);
 await checkFestivalResidents(page,false);
 assert.ok(Object.values(routes).every(x=>x>0));
 // 在同一個 XZ 座標分別以行走中的橋面及橋下高度進入，檢查正式碰撞和角色腳底。
 const deck=await page.evaluate(()=>{
   const {heightAt,campus65:{fromBase,canStand}}=__game;
   function at(x,z,feet){
     const p=fromBase(x,z), y=heightAt(p.x,p.z,null,feet);
     return {y,free:canStand({...p,y},null)};
   }
   return {upper:at(146.15,40.4,5),lower:at(146.15,40.4,0),rail:at(149.3,40.4,5),underRail:at(149.3,40.4,0)};
 });
 console.log('濟賢橋雙層碰撞',deck);
 assert.ok(deck.upper.free&&Math.abs(deck.upper.y-5.85*.8125)<.001);
 assert.ok(deck.lower.free&&deck.lower.y<.03&&!deck.rail.free&&deck.underRail.free);
 await walkDaonan(page,'desktop');
 await walkScooters(page,'desktop');
 await climbJiying(page,'jiying-landing');
 // 先沿四維道邊緣和排水帶檢查整合後的碰撞，再實際從廣場走進門廊。
 const commerce=await page.evaluate(()=>{
   const {spots,heightAt,teleport,state,campus65:{fromBase,canStand}}=__game;
   const entrance=spots.find(s=>s.id==='business-1f-enter'), goal=fromBase(112.75,-55.95);
   for(const z of [-49.22,-50.18])for(let i=0;i<=510;i++){
     const x=87+i*.1, p=fromBase(x,z), y=heightAt(p.x,p.z,null,0);
     if(y>.03||!canStand({...p,y},null)) throw Error('商院前通行受阻 '+[x,z,y]);
   }
   const start=fromBase(112.75,-49.2);
   teleport(start.x,start.z); state.yaw=Math.PI;
   return {doorError:Math.hypot(entrance.x-goal.x,entrance.z-goal.z),platform:fromBase(112.75,-54.4).z};
 });
 assert.ok(commerce.doorError<.01);
 await page.keyboard.down('w');
 try{
   await page.waitForFunction(z=>__game.pos.z>z&&__game.pos.y>1.07,commerce.platform,{timeout:15000});
 }finally{await page.keyboard.up('w')}
 console.log('四維道與排水帶淨空 1022 點，步行上商院平台',await page.evaluate(()=>__game.pos.toArray()));
 await page.waitForFunction(()=>__game.state.near?.id==='business-1f-enter'&&!document.querySelector('#banner.on'),null,{timeout:10000});
 assert.equal(await page.textContent('#locname'),'商學院');
 await page.screenshot({path:dir+'/commerce-landing.png'});
 const checkDoors=await page.evaluate(()=>{
   const {world,spots,campus65:{canStand}}=__game;
   return Object.entries(world.interiors).filter(([,d])=>d.returnTo&&!d.returnRoom).map(([id,d])=>[id,canStand(d.returnTo,null),d.entrance?.auto||!d.entrance||canStand(d.entrance,null)]);
 });
 console.log('回程與入口可站立',checkDoors);
 const visit=async(id,way='door')=>{
   if(way==='walk')await page.keyboard.press('e');
   else await page.evaluate(({id,way})=>{
     const {spots,teleport}=__game;
     const spot=spots.find(s=>s.id===(way==='bus'?'uphill-campus-enter':way==='gate'?'dah-gate-bus':id+'-enter'));
     if(!spot?.ok()) throw Error('無法進入 '+id);
     teleport(spot.x,spot.z);
     if(!spot.auto) spot.fn();
     if(way==='bus') document.querySelectorAll('.dah-transit-menu button')[id==='uphill-teaching'?0:1].click();
   },{id,way});
   await page.waitForFunction(id=>__game.state.room===id&&!__game.state.busy,id);
   const result=await page.evaluate(({id,way})=>{
     const {pos,world,spots,state,teleport,camera}=__game;
     if(![...pos.toArray(),...camera.position.toArray()].every(Number.isFinite)) throw Error('座標異常 '+id);
     const exit=way==='bus'&&id==='uphill-teaching'?spots.find(s=>s.room===id&&s.label==='搭公車下山'):spots.find(s=>s.id===id+'-exit');
     if(!exit)throw Error('找不到出口 '+id);
     teleport(exit.x,exit.z);
     if(!exit.auto)exit.fn();
     return [state.room,way];
   },{id,way});
   await page.waitForFunction(()=>!__game.state.room&&!__game.state.busy);
   const out=await page.evaluate(id=>{
     const {pos,world,campus65:{canStand}}=__game;
     const d=world.interiors[id].returnTo;
     return {x:pos.x,y:pos.y,z:pos.z,clear:canStand(pos,null),error:Math.hypot(pos.x-d.x,pos.z-d.z)};
   },id);
   console.log('往返',...result,out);
   assert.ok(out.clear&&out.error<.5,id);
   if(id==='business-1f')assert.ok(Math.abs(out.y-1.105)<.02,'離開商院須站在門廊平台');
   return out;
 };
 await visit('business-1f','walk');
 for(const id of ['siwei-hall','zonghe-library','gym','swimming-hall']) await visit(id);
 await page.evaluate(()=>{
   const {teleport,campus65:{fromBase},state}=__game;
   const p=fromBase(-22.42,200.6);teleport(p.x,p.z);state.yaw=0;
 });
 await page.waitForFunction(()=>__game.scene.getObjectByName('遠看版 teaching')&&Math.abs(__game.camera.position.z-__game.pos.z)<10);
 await page.screenshot({path:dir+'/bridge.png'});
 const foot=await visit('uphill-teaching');
 assert.ok(await page.evaluate(()=>__game.rooms['uphill-teaching'].scene.getObjectByName('遠看版 downhill')!==undefined));
 const bus=await visit('uphill-teaching','bus');
 assert.ok(Math.abs(foot.z-bus.z)>100);
 assert.ok(Math.abs(foot.y-2.65*.8125)<.001 && bus.y<.05,'步行下山須站在渡賢橋上，公車到平地');
 await visit('uphill-campus','bus');
 await visit('dah-hsian','gate');
 await checkQuestResidents(page);
 // 確認四維堂的任務角色沒有陷進新版斜屋頂。
 const roofHeight=await page.evaluate(()=>{
   __eagle.moveWenzToRoof();
   const wenz=__game.campus65.model.residents.find(n=>(n.id??n.appearanceId)==='wenz');
   return wenz.g.position.y;
 });
 assert.ok(roofHeight>8.1 && roofHeight<8.3);
 assert.ok(checkDoors.every(([,a,b])=>a&&b));
 await page.close();
 }
 if(!process.env.ONLY_DESKTOP){
 // 麥側門試走會經過學生傳教士，未遇過時會追到下一個鏡位並自動打開對話。
 // 模擬已交談過的舊檔，仍檢查兩人的巡走和交談點，不改遊戲或玩家存檔。
 const original=JSON.stringify({v:1,haveMap:true,haveBadge:true,stories:['name-stone'],flags:['missionaryMet','culture_m00_accept'],spot:{x:0,z:-60.2,yaw:0}});
 const page=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2},original);
 const saved=await page.evaluate(production=>{
   if(!__game.campus65)return {legacy:true,ok:Math.abs(__game.pos.z+60.2)<1};
   const {pos,state,teleport,campus65:{fromBase,fromLegacy,canStand}}=__game;
   const next=fromLegacy(0,-60.2),p=production?fromBase(45.8,-133.3):next;
   const ok=canStand(pos,null)&&state.found===1&&state.missionaryMet&&state.haveMap&&Math.hypot(p.x-pos.x,p.z-pos.z)<.5;
   if(production) teleport(next.x,next.z);
   window.dispatchEvent(new Event('pagehide'));
   const guest=localStorage.getItem('nccu100-save'),test=localStorage.getItem('nccu100.campus65.nccu100-save');
   return {ok,guest,test,next,spot:JSON.parse(production?guest:test).spot};
 },production);
 console.log('舊檔',saved.ok,saved.spot);
 if(production){
   assert.equal(saved.test,null);
   assert.equal(saved.spot.map,'campus65');
   assert.ok(Math.hypot(saved.next.x-saved.spot.x,saved.next.z-saved.spot.z)<.5);
 } else if(!baseline) assert.equal(saved.guest,original);
 assert.equal(!!saved.legacy,baseline);
 assert.ok(saved.ok);
 async function measure(tag) {
   const metrics=await page.evaluate(async()=>{
     const {perf,renderer,state}=__game,gl=renderer.getContext();
     const frame=()=>new Promise(requestAnimationFrame);
     for(let i=0;i<24;i++) await frame();
     perf.reset();
     let calls=0,triangles=0;
     for(let i=0;i<120;i++) {
       state.yaw+=.007;await frame();
       const s=perf.snapshot();calls+=s.renderCalls;triangles+=s.triangles;
     }
     const ext=gl.getExtension('WEBGL_debug_renderer_info');
     return {gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),...perf.snapshot(),avgCalls:Math.round(calls/120),avgTriangles:Math.round(triangles/120)};
   });
   if(baseline)tag+='-default';
   writeFileSync(dir+'/'+tag+'.json',JSON.stringify(metrics,null,2));
   console.log(tag,metrics.p50Ms,metrics.p95Ms,metrics.avgCalls,metrics.avgTriangles,metrics.gpu);
   assert.ok(metrics.sampleCount>=118&&metrics.renderCalls>0&&metrics.triangles>0);
   await page.screenshot({path:dir+'/'+tag+'.png'});
 }
 await measure('portrait');
 await page.setViewportSize({width:844,height:390});
 await measure('landscape');
 if(!baseline) {
 await page.reload({waitUntil:'domcontentloaded'});
 await start(page);
 assert.ok(await page.evaluate(spot=>{
   const {state,pos}=__game;
   return state.found===1 && state.haveMap && state.haveBadge && state.flags.has('culture_m00_accept') &&
     Math.hypot(pos.x-spot.x,pos.z-spot.z)<.5;
 },saved.spot));
 const outfit=await page.evaluate(()=>JSON.parse(localStorage.getItem('nccu100.wardrobe.game.v1')).actors.player.slots);
 assert.deepEqual(outfit,{headwear:'beret',outerwear:'gold-vest',leftHand:'book'});
 console.log('重載後保留任務、故事、道具、衣櫃及新版存檔位置');
 const stick=page.locator('#stick'), rect=await stick.boundingBox();
 assert.ok(rect);
 const before=await page.evaluate(()=>({x:__game.pos.x,z:__game.pos.z}));
 await stick.dispatchEvent('pointerdown',{pointerId:6,pointerType:'touch',clientX:rect.x+rect.width/2,clientY:rect.y+rect.height*.18});
 await page.waitForFunction(p=>Math.hypot(__game.pos.x-p.x,__game.pos.z-p.z)>.3,before);
 await stick.dispatchEvent('pointerup',{pointerId:6,pointerType:'touch'});
 const mobile=await page.evaluate(async()=>{
   const {heightAt,campus65:{fromBase,canStand}}=__game, plan=await __guide.planner();
   const start=fromBase(-50.2,-133.3),goal={...fromBase(-62.85,-92.95),y:1.3};
   const route=plan(null,start,goal);
   for(let k=0;k<300&&!route.done;k++)route.step(30);
   const bridge=fromBase(146.15,40.4);
   const levels=[0,5].map(feet=>{
    const y=heightAt(bridge.x,bridge.z,null,feet);
    return canStand({...bridge,y},null)?y:-1
   });
   return {levels,route:route.done&&!route.none&&route.pts.length?route.meters:0}
 });
 console.log('手機模擬麥側帶路與橋下、橋面',mobile);
 assert.ok(mobile.route>0&&mobile.levels[0]>=0&&mobile.levels[0]<.03&&Math.abs(mobile.levels[1]-5.85*.8125)<.001);
 await campusRoutes(page);
 await checkResidents(page);
 await walkDaonan(page,'mobile');
 await walkScooters(page,'mobile');
 await climbJiying(page,'mobile-jiying-landing');
 await checkQuestResidents(page);
 // 離開支線人物身邊再取景，避免交談或限時提示覆蓋場景。
 await page.evaluate(()=>{
  const {teleport,campus65:{fromBase}}=__game,at=fromBase(-123.53,-117.96);
  teleport(at.x,at.z)
 });
 // 在舊檔與搖桿測試結束後取景，避免干擾效能抽樣、進度或鏡頭回復。
 // 保留前面的原始介面截圖。以下鏡頭沿路取景，隱藏仍指向角色位置的地名與效能面板。
 await page.addStyleTag({content:'body > *:not(#stage):not(canvas),#stage canvas + canvas[aria-hidden="true"]{visibility:hidden !important}'});
 for(const [orientation,width,height] of [['landscape',844,390],['portrait',390,844]]){
  await page.setViewportSize({width,height});
  for(const [subject,x,z,aim,y,aimZ=-126] of [
   ['daonanLane',-165,-135.2,-191,1.15,-134.2],['daonanTunnel',-193.8,-128.2,-195.18,1.85,-140],
   ['daonanGate',-195.7,-135.45,-182,1.57,-110],['daonanLot',-161.3,-104,-135.5,1.48,-104],
   ['daonanEntry',-120.71,-135.27,-118.46,2.14,-110],['daonanScan',-123.4,-127.39,-124,1.86,-110],
   ['daonanFork',-118.65,-109.2,-117.84,1.42,-96],['daonanStair',-117.44,-100.58,-116.88,1.66,-91.55],
   ['daonanShade',-115.03,-90,-116.85,1.48,-78],['daonanTrees',-114.65,-81.2,-130,1.62,-81.65],
   ['daonanSide',-119,-85.05,-124.2,1.64,-87.4],
   ['eastIn',145.78,-137.1,145.78,3.45,-110],['badeEnd',133.8,-103,158,4.32,-103],
   ['innerArc',145.81,-89.4,156,4.03,-89.5],['eastOne',174.9,-45,176.4,4.8,-57.5],['eastPorch',190,-45,192,4,-34.5],
   ['macGate',-50.5,-147,-50.23,3.61,-126],['macInfo',-52.4,-105.64,-36.7,7.72,-88.75],
   ['macJi',-51.5,-104.65,-64.45,5.4,-94.4],['jiFront',-47.85,-92.7,-64.4,5.22,-92.7],
   ['research',85.82,-149,83.7,5.96],['eastGate',145,-150,146,3],['dorm',184,-149,184,7.6]]){
   const triangles=await page.evaluate(async([x,z,aim,y,aimZ])=>{
    const {campus65:{fromBase},view,perf}=__game;
    const a=fromBase(x,z),b=fromBase(aim,aimZ);
    view(a.x,2.03,a.z,b.x,y*.8125,b.z);
    for(let i=0;i<8;i++)await new Promise(requestAnimationFrame);
    return perf.snapshot().triangles
   },[x,z,aim,y,aimZ]);
   if(!(triangles>1000))console.error('取景失敗',await page.evaluate(()=>({
     busy:__game.state.busy,dialog:!document.querySelector('#dlg').hidden,room:__game.state.room,
     name:document.querySelector('#dname').textContent,lost:document.querySelector('canvas').getContext('webgl2')?.isContextLost()
   })));
   assert.ok(triangles>1000,orientation+' '+subject+' 三角面數 '+triangles);
   await page.screenshot({path:dir+'/'+orientation+'-'+subject+'.png'})
  }
 }
 }
 await page.close();
 }
} finally {
 await browser.close(); server.httpServer.close();
}
assert.deepEqual(errors,[]);
