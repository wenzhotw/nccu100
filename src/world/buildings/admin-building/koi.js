/**
 * 行政大樓中庭。重用原有三尾色塊錦鯉，短暫游向玩家喚起的水波，再分開繞回原位。
 * 座標皆相對於二樓群組。
 */
import * as THREE from 'three';
import { basic } from '../../../render/kit.js';

export const KOI_POND = Object.freeze({ x: -1.15, z: -3.65, surface: .331, radius: 1.34 });
export const KOI_STAND = Object.freeze({ x: .85, z: -3.55, r: 1.82 });

const fishSpecs = [
  { x: -.45, z: .24, yaw: .42, color: '#ff913b', delay: 0,   rhythm: 3.6 },
  { x: .29,  z: .58, yaw: 2.3, color: '#ed623b', delay: .13, rhythm: 4.2 },
  { x: .49,  z: -.15, yaw: 3.58, color: '#ffc24e', delay: .23, rhythm: 3.9 },
];

function bodyParts(color) {
  const parts = [
    { x: 0, z: 0, w: .155, h: .075, d: .46, tint: '#fff1d8', turn: 0 },
    { x: 0, z: .089, w: .145, h: .091, d: .21, tint: color, turn: 0 },
    { x: 0, z: -.085, w: .11, h: .07, d: .095, tint: color, turn: 0 },
  ];
  for (const side of [-1, 1]) {
    parts.push(
      { x: side * .038, z: -.27, w: .065, h: .035, d: .185, tint: color, turn: -side * .45, tail: true },
      { x: side * .086, z: .016, w: .045, h: .027, d: .125, tint: '#ffca83', turn: -side * .86 },
    );
  }
  return parts;
}

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const point = (x, z) => ({ x, z });
const direction = (a) => point(Math.sin(a), Math.cos(a));
const yawOf = (x, z) => Math.atan2(x, z);
const startEase = (t) => t * t * (2 - t);
const stopEase = (t) => 1 - startEase(1 - t);
const duration = 3.38;

// 三尾魚順著原本的朝向各繞一圈，游向水波時分開角度，避免尾巴交叉。
// r 是到池心的距離，dr 讓起終點的切線都與靜止姿態一致。
function planSwim(spec, spread) {
  const r = Math.hypot(spec.x, spec.z), angle = yawOf(spec.x, spec.z);
  return { r, angle, dr: r / Math.tan(spec.yaw - angle), spread };
}

function poseAt(fish, time, ripple) {
  const t = time - fish.delay, p = fish.pose;
  if (t <= 0 || t >= duration) {
    p.x = fish.x; p.z = fish.z; p.yaw = fish.yaw; p.fin = 0;
    return;
  }
  const { r, angle, dr, spread } = fish.path;
  // 兩端速度為零，中途保持正向游動。切線對路程 v 求導，起步時也不會翻面。
  const u = 2 * Math.PI * t / duration;
  const v = u - (2 / 3) * Math.sin(u) - Math.sin(2 * u) / 6;
  const s = Math.sin(v), c = Math.cos(v);
  const w = (1 - c) / 2, dw = s / 2;
  const a = v + angle + spread * w, da = 1 + spread * dw;
  const rad = r + (.32 - r) * w + dr * s * (1 - w);
  const slope = (.32 - r) * dw + dr * (c * (1 - w) - s * dw);
  const x = Math.sin(a), z = Math.cos(a);
  p.x = x * rad + w * ripple.x;
  p.z = z * rad + w * ripple.z;
  p.yaw = yawOf(da * z * rad + x * slope + dw * ripple.x,
    -da * x * rad + z * slope + dw * ripple.z);
  const energy = Math.min(1, t / .27, (duration - t) / .44);
  p.fin = Math.sin(t * fish.rhythm * Math.PI * 2) * .21 * energy;
}

function makeRipples(group) {
  const count = 3, sides = 24, verticesPerRing = sides * 2;
  const positions = new Float32Array(count * verticesPerRing * 3);
  const colors = new Float32Array(count * verticesPerRing * 4).fill(1);
  const indices = [];
  const unit = Array.from({ length: sides }, (_, i) => direction(i * 2 * Math.PI / sides));
  for (let ring = 0; ring < count; ring++) {
    const base = ring * verticesPerRing;
    for (let i = 0; i < sides; i++) {
      const a = base + i * 2, b = base + (i + 1) % sides * 2;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  const dynamic = (array, size) => new THREE.BufferAttribute(array, size).setUsage(THREE.DynamicDrawUsage);
  const vertex = dynamic(positions, 3), color = dynamic(colors, 4);
  geometry.setAttribute('position', vertex);
  geometry.setAttribute('color', color);
  geometry.setIndex(indices);
  const material = basic({ color: '#effffb', transparent: true, vertexColors: true, depthWrite: false, side: THREE.DoubleSide });
  material.forceSinglePass = true;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = '八角池水波';
  mesh.frustumCulled = false;
  mesh.visible = false;
  group.add(mesh);
  return {
    hide() { mesh.visible = false; },
    update(time, center) {
      if (time > 1.17 && !mesh.visible) return;
      mesh.visible = time <= 1.17;
      if (!mesh.visible) return;
      const x = KOI_POND.x + center.x, z = KOI_POND.z + center.z;
      for (let ring = 0; ring < count; ring++) {
        const t = clamp((time - ring * .135) / .9, 0, 1);
        const radius = .055 + .58 * stopEase(t);
        const alpha = Math.min(1, t * 12) * (1 - t) ** 1.38 * (.57 - ring * .095);
        const thickness = .008 + .023 * (1 - t);
        for (let i = 0; i < sides; i++) {
          const v = ring * verticesPerRing + i * 2;
          const d = unit[i];
          for (let edge = 0; edge < 2; edge++) {
            const r = radius + edge * thickness;
            const at = v + edge;
            positions[at * 3] = x + d.x * r;
            positions[at * 3 + 1] = KOI_POND.surface + .003;
            positions[at * 3 + 2] = z + d.z * r;
            colors[at * 4 + 3] = alpha;
          }
        }
      }
      vertex.needsUpdate = true;
      color.needsUpdate = true;
    },
  };
}

export function mountPondKoi(builder) {
  const parts = fishSpecs.map((spec, i) => ({
    path: planSwim(spec, [-.67, 0, .68][i]),
    ...spec, shapes: bodyParts(spec.color), pose: { x: spec.x, z: spec.z, yaw: spec.yaw, fin: 0 },
  }));

  const tmp = new THREE.Object3D();
  let ripples, elapsed = 0;
  const strike = point(.19, .02);

  function placePart(pose, shape) {
    let { x, z } = shape;
    if (shape.tail && pose.fin) {
      const base = -.167, v = z - base;
      const c = Math.cos(pose.fin), s = Math.sin(pose.fin);
      z = base - x * s + v * c;
      x = x * c + v * s;
    }
    const c = Math.cos(pose.yaw), s = Math.sin(pose.yaw);
    tmp.position.set(KOI_POND.x + pose.x + x * c + z * s, .339, KOI_POND.z + pose.z - x * s + z * c);
    tmp.rotation.y = pose.yaw + shape.turn + (shape.tail ? pose.fin : 0);
  }

  const motion = builder.movingParts('leaf', () => {
    for (const fish of parts) {
      for (const shape of fish.shapes) {
        placePart(fish.pose, shape);
        builder.add('leaf', tmp.position.x, tmp.position.y, tmp.position.z,
          shape.w, shape.h, shape.d, shape.tint, 0, tmp.rotation.y);
      }
    }
  });

  function draw(time) {
    let i = 0;
    for (const fish of parts) {
      poseAt(fish, time, strike);
      for (const shape of fish.shapes) {
        placePart(fish.pose, shape);
        tmp.scale.set(shape.w, shape.h, shape.d);
        tmp.updateMatrix();
        tmp.matrix.toArray(motion.matrices, 16 * i++);
      }
    }
  }

  function cancel() {
    if (!motion.active) return;
    motion.active = false;
    ripples?.hide();
  }

  return {
    get active() { return motion.active; },
    start(x = KOI_STAND.x, z = KOI_STAND.z) {
      if (motion.active || !Number.isFinite(x) || !Number.isFinite(z)) return false;
      const angle = yawOf(x - KOI_POND.x, z - KOI_POND.z);
      strike.x = Math.sin(angle) * .18;
      strike.z = Math.cos(angle) * .18;
      ripples ??= makeRipples(builder.group);
      draw(0);
      elapsed = 0;
      motion.active = true;
      ripples.update(.065, strike);
      return true;
    },
    update(dt) {
      if (!motion.active || !(dt > 0) || !Number.isFinite(dt)) return;
      elapsed += dt;
      if (elapsed >= duration + fishSpecs[2].delay) {
        cancel();
        return;
      }
      draw(elapsed);
      ripples.update(elapsed + .065, strike);
    },
    cancel,
  };
}
