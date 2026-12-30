import { Box3, Frustum, Matrix4, Plane, Vector3 } from 'three';
import { renderer } from '../../../core/engine.js';
import { opaquePanels } from './interior.js';

// 合批以 48 公尺為單位，一批家具可能橫跨整層。保存原始矩陣，僅改變這一幀送出的實例。
function staticBatches(room) {
  const batches=[], matrix=new Matrix4();
  for(const mesh of room.children) {
    if(!mesh.isInstancedMesh||!mesh.userData.prefab) continue;
    const g=mesh.geometry, bounds=new Box3(), boxes=[];
    g.computeBoundingBox();
    for(let i=0;i<mesh.count;i++) {
      mesh.getMatrixAt(i,matrix);
      const box=g.boundingBox.clone().applyMatrix4(matrix);
      bounds.union(box);
      boxes.push(box.expandByScalar(.01));
    }
    bounds.getBoundingSphere(g.boundingSphere);
    mesh.frustumCulled=true;
    // 只壓縮純矩陣批次，帶有逐實例顏色、淡出等屬性的物件保留原樣。
    const packed=mesh.count>1&&!mesh.instanceColor&&!Object.values(g.attributes).some(a=>a.isInstancedBufferAttribute);
    const source=packed?mesh.instanceMatrix.array.slice():null;
    const order=packed?Uint32Array.from(boxes,(_,i)=>i):null;
    batches.push({mesh,bounds:bounds.expandByScalar(.01),boxes,source,order});
  }
  return batches;
}

// 從實心板面朝鏡頭的一側，建立被它完全遮住的範圍。內縮邊界，保留窗框和門縫。
function panelFaces({x,y,z,w,h,d}) {
  const size=[w,h,d], axis=size.indexOf(Math.min(...size)), u=(axis+1)%3, v=(axis+2)%3;
  return [-1,1].map(side=>{
    const center=new Vector3(x,y,z);
    center.setComponent(axis,center.getComponent(axis)+side*size[axis]/2);
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
      const p=center.clone();
      p.setComponent(u,p.getComponent(u)+a*(size[u]/2-.02));
      p.setComponent(v,p.getComponent(v)+b*(size[v]/2-.02));
      return p;
    });
    const normal=new Vector3().setComponent(axis,-side);
    const planes=[new Plane().setFromNormalAndCoplanarPoint(normal,center),...corners.map(()=>new Plane())];
    return {center,corners,planes};
  });
}

export function prepareVisibility(room,yard,plane) {
  const batches=staticBatches(room), panels=opaquePanels.flatMap(panelFaces);
  const opening=new Box3(new Vector3(-8.2,0,24),new Vector3(8.2,3.74,24.6));
  const frustum=new Frustum(), projection=new Matrix4(), lastProjection=new Matrix4();
  const lastClip=new Plane(), shadows=[], outside=[];
  // 展板與木紋只上傳一次，避免第一次在入口轉身才上傳整組貼圖。
  const maps=new Set(batches.map(({mesh})=>mesh.material.map).filter(Boolean));
  for(const map of maps) renderer.initTexture(map);
  room.updateMatrixWorld(true);
  yard.traverseVisible(mesh=>{
    // 室外樹群另有淡出屬性，保留完整批次和所有子節點。
    if(!mesh.isMesh||mesh.children.length||mesh.isInstancedMesh) return;
    const g=mesh.geometry;
    if(!g.boundingBox) g.computeBoundingBox();
    outside.push({mesh,bounds:g.boundingBox.clone().applyMatrix4(mesh.matrixWorld).expandByScalar(.02)});
  });
  room.matrixAutoUpdate=false;
  yard.matrixWorldAutoUpdate=false;
  for(const {mesh} of batches) mesh.matrixWorldAutoUpdate=false;

  function visible(box) {
    if(!frustum.intersectsBox(box)) return false;
    const {min,max}=box;
    for(const planes of shadows) {
      // 各平面都取盒子最靠外的一角。任何一角可能露出，就保留整個物件。
      let hidden=true;
      for(const p of planes) {
        const {x,y,z}=p.normal;
        if(x*(x<0?max.x:min.x)+y*(y<0?max.y:min.y)+z*(z<0?max.z:min.z)+p.constant<=.01) {
          hidden=false; break;
        }
      }
      if(hidden) return false;
    }
    return true;
  }

  function cull({mesh,bounds,boxes,source,order}) {
    mesh.visible=visible(bounds);
    if(!mesh.visible||!source) return;
    const attr=mesh.instanceMatrix;
    let count=0, dirty=false;
    // 依建模順序保留，避免透明面或貼齊的物件改變繪製順序。
    for(let i=0;i<boxes.length;i++) {
      if(!visible(boxes[i])) continue;
      if(order[count]!==i) {
        order[count]=i;
        for(let k=0;k<16;k++) attr.array[count*16+k]=source[i*16+k];
        dirty=true;
      }
      count++;
    }
    mesh.count=count;
    mesh.visible=count>0;
    if(dirty) attr.needsUpdate=true;
  }

  let properties, previousDepth;
  room.onAfterRender=()=>{
    // 後製目標也用於其他區域，只在這一幀略過深度複製。
    if(properties) properties.__ignoreDepthValues=previousDepth;
    properties=null;
  };
  room.onBeforeRender=(r,_scene,eye,target)=>{
    // r149 的後製只取彩色結果。保留多重取樣與深度測試，略過未使用的深度和模板複製。
    if(target?.samples&&!target.depthTexture) {
      properties=r.properties.get(target);
      previousDepth=properties.__ignoreDepthValues;
      properties.__ignoreDepthValues=true;
    }
    projection.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
    if(lastProjection.equals(projection)&&lastClip.equals(plane)) return;
    lastProjection.copy(projection);
    lastClip.copy(plane);
    frustum.setFromProjectionMatrix(projection);
    shadows.length=0;
    for(const {center,corners,planes} of panels) {
      if(planes[0].distanceToPoint(eye.position)>=-.08) continue;
      // 近裁面或跟隨鏡頭切入板面時，保守地放棄這一面遮擋。
      if(corners.some(p=>frustum.planes[5].distanceToPoint(p)<.02||plane.distanceToPoint(p)<.02)) continue;
      for(let i=0;i<4;i++) {
        const side=planes[i+1].setFromCoplanarPoints(eye.position,corners[i],corners[(i+1)%4]);
        if(side.distanceToPoint(center)<0) side.negate();
      }
      shadows.push(planes);
    }
    yard.visible=visible(opening);
    if(yard.visible) for(const {mesh,bounds} of outside) mesh.visible=visible(bounds);
    for(const batch of batches) cull(batch);
  };
}
