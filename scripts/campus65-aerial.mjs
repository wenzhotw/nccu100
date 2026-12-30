/** 以相同白模座標複核空拍角度。先建置候選版，再執行 node scripts/campus65-aerial.mjs。 */
import { chromium } from 'playwright';
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';

const dir=process.env.AERIAL_DIR || 'test-results/aerial';
mkdirSync(dir,{recursive:true});
const views={
  daonanHead:[-165,3.95,-142.35,-146,.98,-142.46],
  daonanTurn:[-144,2.33,-138.9,-170,1.16,-136.3],
  daonanLane:[-165,2.41,-135.2,-191,1.15,-134.2],
  daonanTunnel:[-193.8,2.06,-128.2,-195.18,1.85,-140],
  daonanGate:[-195.7,2.23,-135.45,-182,1.57,-110],
  daonanPlant:[-191.1,2.18,-125.1,-179,2.37,-110],
  daonanSlope:[-181,3.08,-108.94,-196.8,2.8,-109],
  // VID 354，02:53 下橋後直行，03:16 右轉，03:46 分岔，04:02 穿梯，04:20 側門。
  daonanCurb:[-138,1.93,-138,-116,2.12,-137],
  daonanRight:[-126.2,1.91,-137.32,-115,1.83,-127],
  daonanEntry:[-120.71,1.86,-135.27,-118.46,2.14,-110],
  daonanScan:[-123.4,1.76,-127.39,-124,1.86,-110],
  daonanCross:[-120.36,1.82,-121.22,-118.31,-.28,-107.77],
  daonanFork:[-118.65,1.83,-109.2,-117.84,1.42,-96],
  daonanStair:[-117.44,1.78,-100.58,-116.88,1.66,-91.55],
  daonanShade:[-116.24,1.85,-92.7,-116.85,1.48,-78],
  daonanTrees:[-114.65,1.93,-81.2,-130,1.62,-81.65],
  daonanDoor:[-132.55,1.9,-84.38,-140,1.7,-86],
  daonanNorth:[-117.85,22.9,-142,-125.1,0,-109],
  daonanPlan:[-130,59,-105,-130,0,-104.9],
  daonanSide:[-119,1.75,-85.05,-124.2,1.64,-87.4],
  daonanPosts:[-115.03,1.76,-88.73,-116.05,1.31,-73],
  daonanY:[-118.52,1.74,-112.68,-117.84,1.173,-99.7],
  daonanLot:[-161.3,2.54,-104,-135.5,1.48,-104],
  daonanHigh:[-213,56,-169,-168,1,-119],
  daonanRiver:[-202,13.6,-112,-171,2.5,-110],
  daonanTea:[-189,2.49,-118,-197,1.25,-129],
  daonanTop:[-171,64,-119,-171,0,-118.9],
  eastIn:[145.78,2.31,-137.1,145.78,3.45,-110],
  eastArms:[145.78,2.25,-124,146,3.1,-97],
  eastBend:[145.8,2.06,-111,152,3.26,-96],
  badeDorm:[119,2.13,-103,156,3.71,-102],
  badeEnd:[133.8,2.05,-103,158,4.32,-103],
  eastWall:[145.78,2.23,-103.1,158,4.7,-102.4],
  eastBack:[145.78,2.07,-100,146,3.05,-124],
  eastGreen:[145.74,2.11,-98,146,3,-76],
  innerArc:[145.81,2.15,-89.4,156,4.03,-89.5],
  innerWalk:[145.84,2.03,-82,152,3.2,-65],
  innerEnd:[145.7,2.12,-65,155,3.48,-50],
  eastCross:[145.77,2.31,-56.5,147.8,3.2,-37.2],
  eastLeft:[146,2.25,-46.3,165,3.36,-46.32],
  eastBus:[158,2.31,-45.88,168,3.82,-54],
  eastOne:[174.9,2.17,-45,176.4,4.8,-57.5],
  eastCourt:[186,2.3,-45.4,184,3.7,-64],
  eastLaw:[161,2.2,-46.6,181,6.76,-35],
  eastSign:[198.7,2.14,-46,191.2,3.62,-35],
  eastPorch:[190,2.1,-45,192,4,-34.5],
  eastReverse:[196,2.22,-46.3,168,3.2,-46],
  shelter:[145.7,2.12,-45,156.5,3.4,-55],
  lawCorner:[144,2.3,-55,164.5,15,-32],
  banyan:[145.8,2.2,-81.14,159,4.2,-79.6],
  eastPlan:[197,77,-80,161,0,-86],
  macArrival:[-50.8,2.52,-147,-50.23,3.75,-126],
  macReturn:[-50,2.5,-127,-53,4.96,-154],
  macWest:[-44.4,2.48,-143,-63,4.45,-151],
  macEast:[-58,2.48,-144,-42,4.14,-152],
  macThreshold:[-50.1,1.97,-133.3,-50,2.73,-109],
  macWalk:[-50.6,1.9,-119,-50.7,2.76,-95],
  macBack:[-51,2.1,-104,-49.86,2.83,-133],
  macFork:[-50.93,2.08,-105.6,-51,3.01,-87],
  macInfo:[-52.4,2.05,-105.64,-36.7,7.72,-88.75],
  infoStair:[-51.2,2.03,-95.5,-39,4.2,-88.9],
  macBade:[-50.5,2.12,-102, -27,4.08,-102],
  macJi:[-51.5,2.18,-104.65,-64.45,5.4,-94.4],
  jiTurn:[-49.03,2.13,-99.45,-64.37,5.22,-94.24],
  jiLane:[-50.24,2.23,-92.12,-54,2.52,-78.31],
  jiFront:[-47.85,1.94,-92.7,-64.4,5.22,-92.7],
  jiShop:[-56.3,2.24,-91.95,-64.9,4.61,-92.6],
  jiDeck:[-61.75,3.38,-91.98,-55,2.67,-100],
  jiOver:[-36,35,-121,-59,0,-98],
  macAxis:[-48,38,-163,-51,0,-107],
  researchCurb:[62,2.55,-145,85,8,-126],
  researchWall:[82,2.4,-148,82,5,-126],
  researchUpper:[99,9,-150,86,13,-126],
  researchPass:[107,2.1,-145,107,2.5,-122],
  bikeBay:[127,2.45,-148,127,5.2,-125],
  streetEntry:[145,2.65,-150,146,3,-120],
  walkWest:[137,1.8,-135,99,2.25,-134],
  dormWest:[162,2.4,-148,164,5.6,-125],
  dormBars:[183,2.5,-149,183,6,-126],
  dormWood:[198,2.4,-147,198,5.5,-125],
  dormShade:[216,2.5,-145,211,5.6,-124],
  dormTurn:[226,2.5,-139,225,4,-120],
  dormWalk:[154,1.8,-135,195,2.25,-134],
  bendBack:[243,2.5,-132,220,3,-129],
  schoolFront:[105,49,-191,105,0,-128],
  eastFront:[195,41,-185,195,0,-127],
  crossShops:[4,2.6,-137,3.5,3.9,-154],
  streetFork:[73,92,-60,38,1,-188],
  bridgeWest:[-164,56,-45,-183,0,-155],
  eastTurn:[187,36,-74,211,4,-155],
  town:[42,64,-88,40,2,-172],
  stop:[48.7,3,-136.8,42,4,-155],
  mac:[-51,3,-140,-61,4.8,-154],
  shops:[2,3.25,-146,-9,3,-133],
  postal:[59,3,-137,65,4,-159],
  lane:[145.8,3,-135,145,4,-156],
  southHill:[31,24,45,22,25,208],
  crests:[106,105,-9,71,0,104],
  dyke:[-181,15,40,-144,2,79],
  crestWalk:[-143,6,77,-159,2,16],
  valley:[108,12,56,153,4,61],
  streamWalk:[62,9,91,-16,2.5,171],
  underHill:[15,49,37,23,0,120],
  roadFace:[87.5,7,-148.2,87.8,12,-125],
  researchTop:[108,49,-173,99,12,-119],
  dormSouth:[153,48,-132,209,9,-86],
  poolTop:[194,26,-14,208,5,33],
  gardenCurve:[168,37,-83,205,6,-82],
  semi:[249,25,-43,265,6,-5],
  hallTop:[40,38,-48,51,3,1],
  twinsGate:[59,53,-165,49,0,-89],
  grove:[-76,43,-148,-111,1,-71],
  skySouth:[146,9,41,150,12,105],
  dam:[-171,6.7,78,-138,2.7,76],
  eastBank:[186,59,37,201,5,112],
  faculty:[-49,56,146,-4,23,282],
  axis:[49,90,-199,49,1,-83],
  fork:[-76,61,-3,-77,0,-22],
  gymPlan:[-88,102,151,-93,0,119],
  centerPlan:[50,131,46,56,0,18],
  trade:[85,65,-18,112,22,-76],
  adminBack:[-10,63,90,37,10,18],
  zhRiver:[-203,90,-69,-122,14,18],
  riverRow:[-244,74,-33,-124,1,-34],
  fitness:[-183,62,60,-110,10,97],
  fitLot:[-147,39,60,-106,0,85],
  riverSteps:[-204,38,55,-144,2,42],
  mall:[49,47,-144,49,1,-61],
  forkWalk:[-56,5,-43,-82,2,-17],
  courtPlan:[32,62,87,54,0,64],
  twin:[-210,90,93,-119,17,13],
  levee:[-177,15,93,-138,1,68],
  westAxis:[-170,33,4,-122,0,-52],
  northGate:[53,68,-179,49,1,-104],
  jingFacade:[266,3,-26,266,6.4,0],
  zhCourt:[-78,17,-11,-117,21,24],
  zhTowers:[-36.5,20,25.7,-102,22,25.7],
  infoEast:[-13,11,-47,-33,11,-64],
  screen:[184,7,-145,181,7,-126],
  eastDorm:[211,8,-144,211,7,-125],
  news:[-55,11,-43,-81,7,-59],
  dayong:[-124,16,3,-124,7,-25],
  gymWall:[-147,20,171,-108,7,145],
  badeWalk:[110,2.1,-102,125,3.25,-103],
  xuesiBridge:[125.46,5.96,-99.95,125.58,6.24,-115.6],
  xuesi:[146.9,2.5,-97.5,131,7.38,-111.3],
  xuesiGate:[126.25,1.75,-108.95,126.25,1.9,-115.6],
  xuesiBike:[106.65,2.45,-99.9,116,6.2,-111.25],
  xuesiSide:[154,5.4,-108,139,6.15,-114],
  infoCourt:[8,14,-38,-21,9,-70],
  infoWall:[-61,12,-39,-35,12.2,-66],
  infoFront:[-14,19.6,-49,-14,8.9,-80],
  infoStairs:[-11,4,-69,-8,8,-82],
  infoRear:[-17,15,-116,-17,8,-94],
  commerceSide:[53,18.5,-74,94,20,-75],
  bade:[145,9,-103,132,11,-92],
  arc:[262,24,32,265,11,7],
  gymWing:[-123,29,203,-88,7,144],
  commerce:[112.7,20,-11,112.7,20,-53.5],
  porch:[112.75,2.4,-36,112.75,5.84,-55.6],
  plaque:[126.7,2.12,-44.6,121.3,2.88,-53.35],
  passage:[137,3.1,-47,111,1.8,-48.6],
  setback:[118,26,-45,118,0,-49.6],
  vestibule:[112.75,2.95,-50.75,112.75,3.18,-56.9],
  gateWall:[36,16,-120,72,16,-116],
  gateSign:[40,3,-147,73,14,-116],
  researchDoor:[87.98,2.5,-97,88,5,-109],
  researchRoad:[80,6,-145,92,11,-125],
  researchWing:[86.5,4,-97,87.8,9,-107],
  gate:[49,87,-170,49,1,-82],
  info:[-11,28,-35,-10,5,-72],
  court:[-14,10,-40,-8,3,-72],
  hall:[49,30,-63,49,5,-14],
  front:[49,5,-50,49,6,-25],
  admin:[46,66,-34,12,12,8],
  library:[62,67,-45,100,0,8],
  parking:[42,52,56,22,0,38],
  avenue:[-12,96,-94,35,0,-55],
  law:[150,59,-79,184,0,-23],
  pool:[175,67,84,202,1,30],
  education:[266,44,-55,265,4,-8],
  river:[65,99,152,18,0,84],
  gym:[-112,95,174,-60,0,110],
  west:[-82,113,-121,-104,0,-55],
  square:[-81,95,10,-69,0,-37],
  chi:[74,60,89,146,2,23],
  crossing:[126,5,41,146,2,40],
  du:[-65,40,160,-24,1,185],
  lanes:[27,93,-13,39,0,43],
  east:[163,72,16,166,0,-26],
  stream:[39,75,63,39,0,77],
  link:[180,23,56,146,2,26],
  ramp:[-3,18,172,-23,1,190],
  lawroof:[142,59,-14,195,15,7],
  entry:[50,62,-187,50,0,-121],
  ballpark:[-202,103,249,-126,0,163],
  research:[95,60,-153,94,16,-100],
  dorm:[224,101,-130,226,0,-69],
  stadium:[-6,46,140,-69,0,119],
  sky:[48,155,-77,48,0,-40],
};
const server=await preview({configFile:false,build:{outDir:process.env.AERIAL_DIST||'dist/campus65'},preview:{host:'127.0.0.1',port:0}});
let browser;
try {
  const channel=process.env.PLAYWRIGHT_CHANNEL;
  browser=await chromium.launch({channel,args:channel?['--ignore-gpu-blocklist']:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const page=await browser.newPage({viewport:{width:1104,height:646}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https:\/\//,r=>r.abort());
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?debug&perf',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__game&&!document.body.classList.contains('loading'),null,{timeout:120000});
  const hills=['teaching','dorm'].map(map=>page.waitForResponse(r=>r.url().includes('/far/'+map+'.bin')&&r.ok()));
  await page.locator('#go').evaluate(b=>b.click());
  await page.waitForFunction(()=>__game.state.started && __game.state.time>.25);
  // 遠景載入時會暫時覆蓋上一個鏡位。只在截圖時排除這張轉場用的畫布。
  await page.addStyleTag({content:'body > *:not(#stage):not(canvas),#stage canvas + canvas[aria-hidden="true"]{visibility:hidden !important}'});
  // 自動遠景在開場三秒後才會載入。等兩個檔案讀完並完成解壓過場。
  for(const res of await Promise.all(hills))await res.finished();
  await page.evaluate(async()=>{for(let i=0;i<16;i++)await new Promise(requestAnimationFrame)});
  const stats={};
  for(const [name,view] of Object.entries(views)){
    if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue;
    stats[name]=await page.evaluate(async([x,y,z,u,h,v])=>{
      const {campus65:{fromBase},perf}=__game, a=fromBase(x,z), b=fromBase(u,v);
      __game.view(a.x,y*.8125,a.z,b.x,h*.8125,b.z);
      for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);
      const {renderCalls,triangles,pixelRatio}=perf.snapshot();
      return {calls:renderCalls,triangles,pixelRatio};
    },view);
    assert.ok(stats[name].triangles>1000);
    await page.screenshot({path:dir+'/'+name+'.png'});
  }
  writeFileSync(dir+'/views.json',JSON.stringify(stats,null,2));
  assert.deepEqual(errors,[]);
  console.log('空拍視角複核',Object.keys(stats).length);
} finally {
  server.httpServer.close();
  server.httpServer.closeAllConnections?.();
  await browser?.close();
}
