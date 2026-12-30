// 在獨立目錄讀取校園模型，遊戲的原始檔案及入口點皆不改動。
const fs = require('node:fs'), path = require('node:path');
const repo = process.env.CAMPUS ? path.resolve(process.env.CAMPUS) : path.resolve(__dirname,'../../..');
if(!fs.existsSync(path.join(repo,'src/world/layout.js'))) throw Error('找不到遊戲原始碼，請以 CAMPUS 指定 NCCU100 專案根目錄。');
const mods=path.join(repo,'node_modules'), src=path.join(repo,'src');
const esbuild=require(path.join(mods,'esbuild'));
const read=p=>fs.readFileSync(p,'utf8');
const buildings=('admin-building business-school computer-center guofu-hall library roman-plaza siwei-hall zhixi-hall zonghe journalism-hall main-gate research-building jiying-hall lohas-hall lohas-shop dayong-hall daren-hall law-school law-education-route yixian-hall').split(' ').sort();
const campus={name:'plaza',setup(build){
  build.onResolve({filter:/^buildings$/},()=>({path:'buildings',namespace:'memory'}));
  build.onLoad({filter:/.*/,namespace:'memory'},()=>({loader:'js',resolveDir:__dirname, contents:buildings.map((f,i)=>'import b'+i+' from "campus/world/buildings/'+f+'/index.js";').join('\n')+'\nexport default ['+buildings.map((f,i)=>'b'+i).join(',')+'];'}));
  build.onLoad({filter:/\/siwei-hall\/corridor\.js$/},({path:p})=>{
    const s=read(p).replace('forEach(([x,z])=>agavePot(x,z));','forEach(([x,z])=>{const n=scene.children.length;agavePot(x,z);for(const m of scene.children.slice(n))m.userData.oldFront=true;});');
    return {contents:s,loader:'js'};
  });
  build.onLoad({filter:/\/world\/vegetation\.js$/},({path:p})=>{
    const s=read(p).replace('function shadeTree(x,z,h,reachZ=0){','function shadeTree(x,z,h,reachZ=0,girth=1){')
      .replace('trunk.scale.set(1.2,h*.68/2.6,1.2);','trunk.scale.set(1.2*girth,h*.68/2.6,1.2*girth);')
      .replace('const width=reachZ ? .67 : .46;','const width=girth*(reachZ ? .67 : .46);');
    return {contents:s,loader:'js'};
  });
  build.onLoad({filter:/\/environment\/mountains\.js$/},({path:p})=>({contents:read(p).replace('farToon({ flatShading: true })','farToon()'),loader:'js'}));
  // 將整修前的景物單獨標記，保留切換原貌的能力。
  build.onLoad({filter:/\/(admin-building|computer-center)\/index\.js$/},({path:p})=>{
    let s=read(p), admin=p.includes('admin-building');
    const a=s.indexOf(admin?'/* ---------- 門前紅磚坡道':'[[TOWER.x - 11, fz - 2.5'),b=s.indexOf(admin?'/* ---------- 車道上的公車停靠區':'const box = (o, pad)',a);
    if(a<0||b<=a) throw Error(p+' 無法辨識前庭');
    return {contents:s.slice(0,a)+'const frontIndex=scene.children.length;\n'+s.slice(a,b)+'for(const m of scene.children.slice(frontIndex))m.userData.oldFront=true;\n'+s.slice(b),loader:'js'};
  });
  build.onLoad({filter:/\/terrain\/campus-roads\.js$/},({path:p})=>{
    let s=read(p).replace('for(const [k,a,c] of PARK){','for(const [k,a,c] of PARK){ const oldVehicles = new Batch();')
      .replace('parkCar(b,x,z,','parkCar(a===PARK[0][1]?oldVehicles:b,x,z,');
    const a=s.indexOf('  // 人行道：車道外'), b=s.lastIndexOf('}',a);
    if(a<0||b<0)throw Error('停車帶位置不明');
    return {contents:s.slice(0,b)+' if(a===PARK[0][1]){ const n=scene.children.length; oldVehicles.build("舊車位"); for(const m of scene.children.slice(n))m.userData.oldFront=true; } '+s.slice(b),loader:'js'};
  });
}};
(async()=>{
 const result=await esbuild.build({absWorkingDir:__dirname,entryPoints:['model/viewer.js'],bundle:true,write:false,minify:true,format:'iife',platform:'browser',target:'es2020',alias:{campus:src},nodePaths:[mods],define:{'import.meta.url':'document.baseURI','import.meta.env.BASE_URL':'"./"','import.meta.env.DEV':'false','import.meta.env.PROD':'true'},plugins:[campus]});
 const js=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
 const html=read(path.join(__dirname,'template.html')).replace('/*APP*/',()=>js);
 const site=path.join(__dirname,'site');
 fs.mkdirSync(site,{recursive:true});
 fs.writeFileSync(path.join(site,'index.html'),html.replace(/^[ \t]+$/gm,''));
 console.log('地坪對照版已建立',Math.round(Buffer.byteLength(html)/1024),'KiB');
})();
