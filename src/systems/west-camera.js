/** 西側的樓梯和穿堂很窄。鏡頭貼牆時，先保住角色到鏡頭的視線，再檢查近裁切面的四角。 */
import { Vector3 } from 'three';
import { getCameraCollider, rayCameraCollider } from './camera-colliders.js';

export const inWestCampus = p => p.x >= 96 && p.x <= 174 && p.z >= -123 && p.z <= 13;
const right = new Vector3(), up = new Vector3(), ray = new Vector3(), head = new Vector3();
const samples = [[-1,-1], [1,-1], [-1,1], [1,1], [-1,0], [1,0], [0,-1], [0,1]];

// 跑步繞柱時，追蹤點的平滑插值有機會切進牆角。只在被隔開時把追蹤點拉回同側。
export function keepTargetInSight(target, feet) {
  const layer = getCameraCollider();
  if (!layer) return;
  head.set(feet.x, feet.y + .9, feet.z);
  ray.subVectors(target, head);
  const len = ray.length();
  if (len < .1) return;
  ray.multiplyScalar(1 / len);
  const hit = layer.ray(head.x, head.y, head.z, ray.x, ray.y, ray.z, len);
  if (hit < len) target.copy(head).addScaledVector(ray, Math.max(0, hit - .1));
}

// 一般取景的最短距離仍交由共用鏡頭決定。牆在這個距離之內時，實際牆面優先。
export function westCameraLimit(target, dir, distance, fallback, caster) {
  const far = distance + .18;
  const hit = rayCameraCollider(target.x, target.y, target.z, dir.x, dir.y, dir.z, far, fallback, caster);
  return hit < far ? Math.min(distance, hit - Math.min(.18, hit * .35)) : distance;
}

// 鏡頭已經收近時，側面仍可能穿過門框、突出柱或頂板。先縮小近裁切面，
// 若仍會碰到，則沿同一視線收進障礙物前，避免極小的裁切距離造成遠景閃爍。
// 在平滑放遠後才量，直接用這一幀的鏡頭位置，避免窄牆另一側的舊距離影響判斷。
let originalNear = null;
export function fitWestNear(camera, target, enabled) {
  if (!enabled && originalNear === null) return;
  const layer = enabled && getCameraCollider();
  if (originalNear === null) originalNear = camera.near;
  let near = originalNear;
  if (layer) {
    const axis = head.subVectors(camera.position, target);
    let length = axis.length();
    if (length > .001) {
      axis.multiplyScalar(1 / length);
      // 共用鏡頭可能把低角度抬到離地半公尺；抬高過的視線要再驗一次。
      if (camera.position.y === .5) {
        length = westCameraLimit(target, axis, length);
        camera.position.copy(target).addScaledVector(axis, length);
      }
      right.set(axis.z, 0, -axis.x).normalize();
      up.crossVectors(axis, right);
      const f = Math.tan(camera.fov * Math.PI / 360) / camera.zoom;
      near = Math.min(near, length * .65);
      for (let attempt = 0; attempt < 7; attempt++) {
        let limit = length;
        for (const [x, y] of samples) {
          ray.copy(axis).multiplyScalar(length - near)
            .addScaledVector(right, x * near * f * camera.aspect).addScaledVector(up, y * near * f);
          const d = ray.length();
          ray.multiplyScalar(1 / d);
          const hit = layer.ray(target.x, target.y, target.z, ray.x, ray.y, ray.z, d);
          if (hit < d) limit = Math.min(limit, Math.max(hit * .25, hit * ray.dot(axis) - .1));
        }
        if (limit >= length) break;
        if (near > .032) near *= .5;
        else {
          length = limit;
          camera.position.copy(target).addScaledVector(axis, length);
          near = Math.min(near, length * .65);
        }
      }
    }
  } else originalNear = null;
  if (Math.abs(camera.near - near) > .00001) { camera.near = near; camera.updateProjectionMatrix(); }
}

// 自拍至少要留出臉部的空間。牆比自拍的最短距離還近時，沿原來的水平轉軸
// 找最近的空位，不把鏡頭夾進角色或牆裡。偏移 5 度一格，最多檢查一圈。
export function westSelfieAngle(target, yaw, pitch) {
  const layer = getCameraCollider();
  if (!layer) return yaw;
  const c = Math.cos(pitch), y = Math.sin(pitch);
  for (let i = 0; i < 72; i++) {
    const a = yaw + (i % 2 ? i + 1 : -i) * Math.PI / 72;
    if (layer.ray(target.x, target.y, target.z, Math.sin(a) * c, y, Math.cos(a) * c, .78) >= .78) return a;
  }
  return yaw;
}
