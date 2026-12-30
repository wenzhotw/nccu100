// 讓這份實驗獨立於遊戲啟動流程與存檔。打包時只接用現有場景、美術及主角。
const fs=require('fs'),path=require('path'),es=require('esbuild');
const root=path.resolve(__dirname,'..');
const src=x=>fs.readFileSync(path.join(root,'src',x+'.js'),'utf8');
const plugin={name:'preview',setup(b){
 function swap(filter,get){
  b.onLoad({filter},({path:p})=>({contents:get(),resolveDir:path.dirname(p),loader:'js'}))
 }
 // 綜院沿用原模組，只轉接碰撞及調整被白模壓住的兩道採光孔。
 b.onResolve({filter:/\/(collision|building-kit)\.js$/},args=>args.importer.includes('/zonghe/')?{path:path.resolve(__dirname,'zh-frame.js')}:undefined);
 swap(/\/zonghe\/skylights.js$/,()=>src('world/buildings/zonghe/skylights').replace('119.47,123.55,-80.9,-74.35','118.6,121.2,-83.05,-81.55').replace('119.47,123.55,-89.29,-83.35','119.47,123.55,-87.45,-83.35'));
 swap(/\/world\/exterior-materials.js$/,()=>src('world/exterior-materials').replace(/^import .*asPrefab.*$/m,'const asPrefab=fn=>fn();'));
 swap(/\/core\/engine.js$/,()=>require.main!==module||process.argv.includes('--verify')?`import * as T from 'three';T.ColorManagement.legacyMode=false;export const scene=new T.Scene();`:src('core/engine').replace(/^import .* from '\.\/.*/gm,'').replace('antialias:!GL2','antialias:true,preserveDrawingBuffer:true').replace("$('stage')","document.getElementById('stage')").replace("installContextRecovery(renderer.domElement)","{}"));
 swap(/\/environment\/sky.js$/,()=>src('world/environment/sky').replace(/^.*registerSky.*$/gm,'').replace('0.72,0.6,0.34','-0.54,0.84,-0.46').replace('3072:4096','1536:2048'));
 swap(/\/actors\/player.js$/,()=>{
  let a=src('actors/player');return a.slice(0,a.indexOf('import { deactivateArticulatedArms'))+"const state={walkPh:0,time:0,grounded:true};\n"+a.slice(a.indexOf('import { scene }'),a.indexOf('/* ---------- 換裝'))+'\nexport {state,player,animateHero,shadowBlob};'
 });
 swap(/\/world\/vegetation.js$/,()=>{let v=src('world/vegetation');return "import * as THREE from 'three';import {toon} from '../render/kit.js';\n"+src('world/exterior-materials').split('export function sequence')[1].split('\n}')[0].replace('(seed) {','function sequence(seed) {')+'\n}\n'+v.slice(v.indexOf('const TRUNK'),v.indexOf('const FOLIAGE'))+'\nexport {CROWN,TRUNK,foliageMaterial};'});
}};
module.exports=plugin;
if(require.main===module)(async()=>{
if(process.argv.includes('--verify')){
 let pkg=await es.build({entryPoints:['walk/check.js'],bundle:true,write:false,platform:'node',format:'cjs',plugins:[plugin]});
 global.document={createElement:()=>new Proxy({width:0,height:0,getContext:()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:l=>({width:l.length*10})},{get:(o,k)=>o[k]||(()=>{})})},{get:(o,k)=>o[k]})};
 new Function('require',pkg.outputFiles[0].text)(require);return
}
let out=await es.build({entryPoints:['walk/app.js'],bundle:true,write:false,format:'iife',platform:'browser',target:'es2020',minify:true,plugins:[plugin]});
let html=fs.readFileSync('walk/index.html','utf8').replace('/*INSERT*/',()=>out.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
fs.mkdirSync('../site',{recursive:true});fs.writeFileSync('../site/campus65.html',html.replace(/^[ \t]+$/gm,''));console.log('campus65.html',html.length);
})();
