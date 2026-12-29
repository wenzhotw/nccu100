import * as T from 'three';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {drawBase} from './land.js';
import {campus,forecourt,pt,stripes,streets} from './geometry.js';
import D from './data.json';
import fs from 'node:fs';
const {createCanvas}=require('@napi-rs/canvas');
globalThis.document={createElement:()=>{let c=createCanvas(2,2);c.toBlob=(f,mime)=>f(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c}};
globalThis.FileReader=class {readAsArrayBuffer(b){b.arrayBuffer().then(ab=>{this.result=ab;this.onloadend?.()})}};
const scene=new T.Scene();scene.name='NCCU | Lower campus | metre | +X east -Z north';
const base=createCanvas(4096,3584);drawBase(base.getContext('2d'),base.width,base.height);
Object.defineProperty(base,'data',{value:undefined});const tex=new T.CanvasTexture(base);tex.encoding=T.sRGBEncoding;
const ground=new T.Mesh(new T.PlaneGeometry(2048*D.mpp,1792*D.mpp),new T.MeshBasicMaterial({map:tex}));
ground.name='地表與道路_示意';ground.rotation.x=-Math.PI/2;ground.position.y=-.01;ground.position.z=-384*D.mpp;
const materials=new Map(),mat=s=>{if(!materials.has(s))materials.set(s,new T.MeshBasicMaterial({color:s}));return materials.get(s)};
let city=campus(mat),court=forecourt(mat),lane=new T.Group();stripes(lane);lane.name='場地標線';
const extension=streets(mat),target=process.argv[2]||'NCCU-Lower';
if(target==='Dorm-2022')scene.add(extension.past);
else if(target==='District-2025')scene.add(extension.city,extension.fronts);
else {scene.add(ground,city,court,lane,extension.city,extension.fronts);if(target!=='NCCU-2025')scene.add(extension.past)}
scene.updateMatrixWorld();
const credits='臺北市都市發展局 LOD1 2025 與莊敬外舍 2022 年資料、民政局門牌，國土測繪中心 PHOTO2、EMAP，國立政治大學校史與校圖。地面統一零高，階梯樹木為估計。';
scene.userData={credits,unit:'metre',origin:'GoogleMapsCompatible z18 column 219601 row 112272 NW',axis:'East +X, North -Z, Up +Y'};
const exporter=new GLTFExporter();
// 交換檔省略白色量體的無光照旗標，讓外部檢視器依其場景正常產生明暗。
exporter.register(()=>({name:'ModelNormals',writeMaterial:(input,output)=>{if(!input.map&&output.extensions?.KHR_materials_unlit)delete output.extensions.KHR_materials_unlit}}));
exporter.parse(scene,ab=>{fs.writeFileSync(target+'.glb',Buffer.from(ab));console.log('GLB',ab.byteLength)},err=>{throw err},{binary:true,trs:true});
