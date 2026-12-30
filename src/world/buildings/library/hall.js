import { BufferGeometry, Color, DirectionalLight, Group, HemisphereLight, Mesh,
  PerspectiveCamera, Scene, WebGLRenderTarget } from 'three';
import { scene, renderer } from '../../../core/engine.js';
import { basic, canvasTex } from '../../../render/kit.js';
import { toBase, scale } from '../../../campus65/coords.js';
// 戶外已經結批。室內另用一份收集器，避免混進全校的實例或淡出動畫。
import { asPrefab, flushPrefabs } from '../../prefabs/index.js?library';
import { buildInterior } from './interior.js';

// 正風毛筆字體的《道南記》193 字子集，改名 Daonan Ink。
// https://github.com/max32002/masafont (tw/MasaFont-Regular.ttf)
// KouzanAoyagi, Copyright (c) 2020, Chun yu Yao. SIL Open Font License 1.1.
// 字型 name 表第 13 項保留原作者完整授權條款。
export async function loadInk() {
  if(typeof FontFace==='undefined') return;
  const url=new URL('./daonan.woff2',import.meta.url);
  try {
    const ink=await new FontFace('Daonan Ink','url("'+url.href+'")').load();
    document.fonts.add(ink);
  } catch {
    console.warn('道南記改用系統楷體');
  }
}

// 四維堂、中圖、正門及商學院。與窗外使用同一批校園模型，座標在校園縮放之前。
const shots=[
  [43,[46,4.7,-48],[49,6,-20]],
  [49,[108.6,5.8,-47],[108.6,9,-15]],
  [47,[45,4.55,-149],[55.75,6.8,-128]],
  [54,[108.6,6.4,-24],[112.75,14,-56]],
];

function print(target) {
  const {width:w,height:h}=target, raw=new Uint8Array(w*h*4);
  renderer.readRenderTargetPixels(target,0,0,w,h,raw);
  // 離屏畫面以線性光儲存，翻轉行序並轉回畫布的 sRGB，保留像素供 WebGL 復原。
  const rgb=Uint8ClampedArray.from({length:256},(_,i)=>
    255*(i<=.0031308*255 ? 12.92*i/255 : 1.055*(i/255)**(1/2.4)-.055));
  const image=new ImageData(w,h);
  for(let row=0;row<h;row++) {
    let i=(h-row-1)*4*w, j=row*4*w;
    for(let x=0;x<w;x++) {
      image.data[j++]=rgb[raw[i++]];
      image.data[j++]=rgb[raw[i++]];
      image.data[j++]=rgb[raw[i++]];
      image.data[j++]=255;
      i++;
    }
  }
  return canvasTex(w,h,ctx=>ctx.putImageData(image,0,0));
}

function gallery(chunks) {
  if(!renderer.getRenderTarget) return shots.map(()=>basic({}));
  const stage=new Scene(), sun=new DirectionalLight('#fff4e2',.8);
  sun.position.set(-6,20,-12);
  stage.background=new Color('#bfe4f6');
  stage.add(new HemisphereLight('#fff6e8','#9a8f80',1),sun);
  const models=[];
  for(const {off,mode,m,x,z,r,far} of chunks) {
    if(off||mode<0) continue;
    const mesh=new Mesh(m.geometry,m.material);
    models.push({mesh,x,z,r,far});
    stage.add(mesh);
  }
  const target=new WebGLRenderTarget(896,512), previous=renderer.getRenderTarget();
  try {
    renderer.setRenderTarget(target);
    return shots.map(([angle,from,to])=>{
      const eye=new PerspectiveCamera(angle,7/4,.1,145);
      eye.position.set(...from);
      eye.lookAt(...to);
      models.forEach(({mesh,x,z,r,far})=>{
        mesh.visible=Math.hypot(x-from[0],z-from[2])-r<Math.min(130,far);
      });
      renderer.render(stage,eye);
      return basic({map:print(target)});
    });
  } finally {
    renderer.setRenderTarget(previous);
    target.dispose();
  }
}

// 窗外以玻璃門為界，保留上平台和階梯。跨過門口的合批只另建索引，
// 共用校園的頂點、材質、貼圖，戶外原來的可見性、位置與碰撞都不動。
function inFront(g) {
  const {center,radius}=g.boundingSphere;
  if(center.z+radius<-19.4) return g;
  if(center.z-radius>-18) return null;
  const p=g.attributes.position, indices=[];
  for(let i=0;i<p.count;i+=3) {
    const z=Math.max(p.getZ(i),p.getZ(i+1),p.getZ(i+2));
    if(z<=-19.4 || (z<=-18 && Math.max(p.getY(i),p.getY(i+1),p.getY(i+2))<=2.73) ||
       Math.max(p.getY(i),p.getY(i+1),p.getY(i+2))<.3) indices.push(i,i+1,i+2);
  }
  if(!indices.length) return null;
  if(indices.length===p.count) return g;
  const part=new BufferGeometry();
  for(const [key,attr] of Object.entries(g.attributes)) part.setAttribute(key,attr);
  part.setIndex(indices);
  return part;
}

function courtyard(chunks) {
  const yard=new Group(), k=.88;
  yard.name='四維道與商學院';
  yard.position.set(108.56*k,-2.72*k,24.37-19.4*k);
  yard.rotation.y=Math.PI;
  yard.scale.setScalar(k);
  for(const {m,x,z,r,far,mode,off} of chunks) {
    if(off || mode<0 || Math.hypot(x-108.56,z+19.4)-r>=Math.min(132,far)) continue;
    const geo=inFront(m.geometry);
    if(geo) yard.add(new Mesh(geo,m.material));
  }
  for(const side of ['左','右']) {
    const lion=scene.getObjectByName('石獅-'+side);
    if(!lion) continue;
    const copy=lion.clone(), {x,z}=toBase(lion.position.x,lion.position.z);
    copy.position.set(x,lion.position.y/scale,z);
    copy.rotation.y+=Math.PI;
    copy.scale.divideScalar(scale);
    yard.add(copy);
  }
  return yard;
}

export function buildHall(campus) {
  const chunks=campus?.chunks??[];
  const yard=courtyard(chunks), views=gallery(chunks);
  asPrefab(()=>buildInterior(views));
  flushPrefabs();
  scene.add(yard);
  return yard;
}
