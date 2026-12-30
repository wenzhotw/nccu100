/** 以相同白模座標複核空拍角度。先建置候選版，再執行 node scripts/campus65-aerial.mjs。 */
import { chromium } from 'playwright';
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';

const dir=process.env.AERIAL_DIR || 'test-results/aerial';
mkdirSync(dir,{recursive:true});
const views={
  commerce:[112.7,20,-11,112.7,20,-53.5],
  porch:[112.75,2.4,-36,112.75,5.84,-55.6],
  plaque:[126.7,2.12,-44.6,121.3,2.88,-53.35],
  passage:[137,3.1,-47,111,1.8,-48.6],
  setback:[118,26,-45,118,0,-49.6],
  vestibule:[112.75,2.95,-50.75,112.75,3.18,-56.9],
  gateWall:[36,16,-120,72,16,-116],
  gateSign:[40,3,-147,73,14,-116],
  researchDoor:[87.98,2.5,-97,88,5,-109],
  researchRoad:[89,7,-158,88,11,-125],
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
  await page.locator('#go').evaluate(b=>b.click());
  await page.waitForFunction(()=>__game.state.started && __game.state.time>.25);
  await page.addStyleTag({content:'body > *:not(#stage):not(canvas){visibility:hidden !important}'});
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
