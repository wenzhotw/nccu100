const fs=require("fs"),path=require("path"),dir=__dirname,project=path.resolve(process.env.NCCU||path.join(dir,'../../..'));
const src=path.join(project,'src'),mods=path.join(project,'node_modules'),esbuild=require(path.join(mods,'esbuild'));
const read=f=>fs.readFileSync(f,'utf8'),library=path.join(src,'world/buildings');
const buildings=fs.readdirSync(library).filter(x=>!['dah-hsian','uphill-campus','uphill-teaching'].includes(x)&&fs.existsSync(path.join(library,x,'index.js')));
const streets=read(src+'/main.js').split('\n').filter(x=>x.startsWith("import './world/terrain/")).join('\n').replaceAll("'./world/","'campus/world/");
const plug={name:'map',setup(b){
 b.onResolve({filter:/^original$/},()=>({path:'original',namespace:'mem'}));
 b.onLoad({filter:/.*/,namespace:'mem'},()=>({loader:'js',resolveDir:dir,contents:streets+'\n'+buildings.map((f,i)=>'import B'+i+' from "campus/world/buildings/'+f+'/index.js"').join('\n')+'\nexport default ['+buildings.map((f,i)=>'B'+i).join(',')+'];'}));
 b.onLoad({filter:/\/actors\/player\.js$/},()=>({loader:'js',resolveDir:dir,contents:'import {Group} from "three";export const player=new Group(),rig={},shadowBlob=new Group(),H=1.5,limbParts=[],createHero=()=>player;'}));
 b.onLoad({filter:/\/core\/engine\.js$/},()=>({loader:'js',resolveDir:dir,contents:`import * as T from "three";T.ColorManagement.legacyMode=false;export const scene=new T.Scene(),MOBILE=false,renderer={capabilities:{isWebGL2:true},domElement:document.createElement('canvas'),getPixelRatio:()=>1},camera=new T.PerspectiveCamera(55,1,.25,1200),contextRecovery={};`}));
}};
const site=path.resolve(dir,'../site');
const model=process.argv[2]==='glb';
const optional='@napi-rs/canvas';
async function build(){
 const result=await esbuild.build({
  absWorkingDir:dir, entryPoints:[model?'export.js':'view.js'],bundle:true,write:false,
  minify:true,format:model?'cjs':'iife',platform:model?'node':'browser',target:'es2020',
  alias:{campus:src},nodePaths:[mods],external:model?[optional]:[],
  define:{'import.meta.url':'document.baseURI','import.meta.env.BASE_URL':'"./"','import.meta.env.DEV':'false','import.meta.env.PROD':'true'},
  plugins:[plug]
 });
 const code=result.outputFiles[0].text;
 if(model){
  const {spawnSync}=require('node:child_process');
  const boot='globalThis.document={createElement:()=>({})};\n';
  for(const name of ['NCCU-Lower','NCCU-2025','Dorm-2022','District-2025']){
   const child=spawnSync(process.execPath,['-',name],{cwd:dir,input:boot+code,stdio:['pipe','inherit','inherit']});
   if(child.error)throw child.error;
   if(child.status!==0)throw Error('無法匯出 '+name+'，請確認 '+optional+' 已安裝');
   console.log(name+'.glb');
  }
  return;
 }
 const license=read(path.join(mods,'three','LICENSE'));
 const html=read(path.join(dir,'index.html'))
  .replace('/*CODE*/',()=>code.replace(/<\/script/gi,'<\\/script'))
  .replace('</head>',()=>'\n<!--\n'+license+'\n-->\n</head>');
 fs.mkdirSync(site,{recursive:true});
 fs.writeFileSync(path.join(site,'white.html'),html.replace(/^[ \t]+$/gm,''));
 console.log('white.html',Buffer.byteLength(html),'bytes',buildings.length,'個原版建築模組');
}
build().catch(e=>{console.error(e);process.exitCode=1});
