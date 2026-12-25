/**
 * 天上的積雲：開場時用幾千個圓團把整圈雲畫進一張貼圖，之後每一幀只要貼上去。
 *
 * 為什麼不用立體的雲：立體的雲要又大又細，每一幀就得多畫幾千團。畫成貼圖後不管雲多大多細，
 * 每一幀都只有天空球那一次繪製。
 *
 * 貼圖分上下兩半，左右是一整圈方位（可以無縫接起來）：
 *   下半：遠方的巨大雲塔，仰角 -2 到 46 度，底部融進地平線的霧裡
 *   上半：比較近的散雲，仰角 26 到 68 度，飄得比較快
 * 每個點存：R 受光程度（已乘上不透明度）、A 不透明度。邊緣在 sky.js 才切利，所以放大也不會糊。
 */
import * as THREE from 'three';

export const FAR = { el0: -2, el1: 46 }, NEAR = { el0: 26, el1: 68 };
const RAD = Math.PI / 180;

/** 固定種子的亂數：每次進遊戲都是同一片天空 */
export function seeded(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* 雲塔：方位（度，0 是 z+ 也就是指南路那一側，90 是 x+）、寬、高（度）。
   故意大小懸殊、中間留空：有大有小才看得出「大」。遠山最高約 15 度，雲塔要高過它才壓得住。 */
const TOWERS = [
  { az: 190, w: 58, h: 38 },    // 從正門往四維堂看，全場最大，偏右一點讓四維堂上方留白
  { az: 141, w: 34, h: 21 },
  { az: 250, w: 44, h: 28 },
  { az: 300, w: 26, h: 15 },
  { az: 347, w: 54, h: 33 },    // 從校內往正門、指南路看
  { az: 32, w: 30, h: 18 },
  { az: 92, w: 26, h: 14 },
];

/**
 * 把一朵雲拆成圓團：先擺幾個大團當骨架，大團表面長中團、中團表面再長小團，就是積雲那種花椰菜的樣子。
 * 每團有立體位置，由後往前畫。lobes 是大團 {x, y, r}（度，相對於雲底中心）。
 * 回傳 {az, el, r, m, d}：m 是照著整團大形狀算出來的受光（0 到 1），d 是這一小團自己的明暗強度。
 */
function grow(az, base, h, lobes, light, rnd, floor, detail = 1) {
  const out = [], put = (x, y, z, r, n, d) => {
    const m = 0.5 + 0.5 * (n[0] * light[0] + n[1] * light[1] + n[2] * light[2]);
    out.push({ az: az + x / Math.cos(Math.min(70, Math.max(0, base + y)) * RAD), el: base + y, r, z, d, m: Math.min(1, Math.max(0, m * 0.74 + 0.36 * Math.min(1, y / h) - 0.06)) });
  };
  const dir = () => { const t = rnd() * 6.2832, c = rnd() * 1.25 - 0.25, q = Math.sqrt(Math.max(0, 1 - c * c)); return [Math.cos(t) * q, Math.sin(t) * q, c]; };   // 大多朝向觀眾
  for (const L of lobes) {
    const z0 = L.z ?? 0; put(L.x, L.y, z0, L.r, [0, 0.35, 0.9], 0.5);
    const mid = Math.round(20 * detail * Math.min(1.4, L.r / 4 + 0.5));
    for (let i = 0; i < mid; i++) {
      const n = dir(), r = L.r * (0.26 + rnd() * 0.2), x = L.x + n[0] * L.r * 0.86, y = L.y + n[1] * L.r * 0.86, z = z0 + n[2] * L.r * 0.86;
      if (y < floor) continue;
      put(x, y, z, r, n, 0.42);
      for (let j = 0; j < 9; j++) {
        const q = dir(), s = r * (0.24 + rnd() * 0.24), yy = y + q[1] * r * 0.88; if (yy < floor) continue;
        const k = [n[0] * 0.62 + q[0] * 0.5, n[1] * 0.62 + q[1] * 0.5, n[2] * 0.62 + q[2] * 0.5], l = Math.hypot(...k) || 1;
        put(x + q[0] * r * 0.88, yy, z + q[2] * r * 0.88, s, k.map(v => v / l), 0.2);
      }
    }
  }
  return out.sort((a, b) => a.z - b.z);
}

/** 雲塔的骨架：中間一柱往上堆、越高越小，兩旁是矮而寬的肩膀 */
function tower(w, h, rnd) {
  const L = [], lean = (rnd() - 0.5) * 0.3 * h, side = rnd() < 0.5 ? -1 : 1;
  for (let i = 0; i < 6; i++) { const k = i / 5, r = h * (0.25 - 0.11 * k) * (0.9 + rnd() * 0.2); L.push({ x: lean * k + (rnd() - 0.5) * h * 0.2, y: h * (0.12 + 0.76 * k) , r, z: -k * h * 0.12 }); }
  L.push({ x: lean + side * h * 0.2, y: h * 0.7, r: h * 0.13, z: 0 }, { x: -side * h * 0.27, y: h * 0.47, r: h * 0.17, z: 2 });
  for (let i = 0; i < 4; i++) { const k = i / 3; L.push({ x: -side * w * (0.33 - 0.06 * k), y: h * (0.12 + 0.42 * k), r: h * (0.19 - 0.06 * k), z: -h * 0.06 }); }   // 副塔
  for (let i = 0; i < 9; i++) { const u = i / 4 - 1, k = 1 - Math.abs(u); L.push({ x: u * w / 2 + (rnd() - 0.5) * w * 0.08, y: h * (0.03 + 0.24 * k * rnd()), r: h * (0.1 + 0.11 * k) * (0.85 + rnd() * 0.3), z: h * 0.1 + rnd() * 2 }); }
  return L;
}
/** 散雲：平底、上面兩三個鼓包 */
function puffy(w, h, rnd) {
  const n = 5 + Math.floor(rnd() * 3), peak = (rnd() - 0.5) * 0.8;
  return Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * 2 - 1, k = Math.max(0.34, 1 - Math.pow(Math.abs(u - peak) / 1.25, 1.4)); return { x: u * w * 0.36, y: h * 0.3 * k, r: h * 0.5 * k * (0.85 + rnd() * 0.3), z: rnd() }; });
}

export function cloudPuffs(sunDir) {
  const rnd = seeded(1927), far = [], near = [], sunAz = Math.atan2(sunDir.x, sunDir.z);
  // 太陽在觀眾背後時整朵受光；太陽在雲後面時只剩上緣和側邊亮
  const lightAt = az => { const a = sunAz - az * RAD, c = Math.hypot(sunDir.x, sunDir.z), v = [Math.sin(a) * c, sunDir.y + 0.25, -Math.cos(a) * c * 0.6], l = Math.hypot(...v); return v.map(k => k / l); };
  const add = (list, az, base, h, lobes, floor, detail) => { const light = lightAt(az); for (const p of grow(az, base, h, lobes, light, rnd, floor, detail)) list.push({ ...p, light }); };
  // 遠到近：先一圈低矮的雲海，再畫雲塔
  for (let i = 0; i < 15; i++) { const h = 7 + rnd() * 6; add(far, i * 24 + rnd() * 10, 1, h, puffy(20 + rnd() * 10, h, rnd), -3, 0.5); }
  for (const t of TOWERS) add(far, t.az, 0, t.h, tower(t.w, t.h, rnd), -3);
  for (let i = 0; i < 8; i++) { const h = 3.4 + rnd() * 4; add(near, i * 45 + rnd() * 26, 30 + rnd() * 24, h, puffy(h * (2.6 + rnd() * 1.4), h, rnd), -h * 0.06); }
  return { far, near };
}

/** 可以上下左右接起來的雜訊：R 是大塊、G 是細碎，拿來撕開雲邊和畫高空的絲狀雲 */
export function noiseTexture(size = 256) {
  const rnd = seeded(503), data = new Uint8Array(size * size * 4);
  const layer = cells => { const g = Float32Array.from({ length: cells * cells }, rnd); return (x, y) => {
    const u = x / size * cells, v = y / size * cells, i = Math.floor(u), j = Math.floor(v), s = a => a * a * (3 - 2 * a), fu = s(u - i), fv = s(v - j), at = (a, b) => g[(b % cells) * cells + a % cells];
    return (at(i, j) * (1 - fu) + at(i + 1, j) * fu) * (1 - fv) + (at(i, j + 1) * (1 - fu) + at(i + 1, j + 1) * fu) * fv; }; };
  const L = [4, 8, 16, 32, 64].map(layer);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const v = L.map(f => f(x, y)), k = (y * size + x) * 4;
    data[k] = 255 * (v[0] * 0.5 + v[1] * 0.27 + v[2] * 0.14 + v[3] * 0.09); data[k + 1] = 255 * (v[2] * 0.5 + v[3] * 0.3 + v[4] * 0.2); data[k + 3] = 255;
  }
  const t = new THREE.DataTexture(data, size, size); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

/** 畫出雲的貼圖。回傳貼圖和重畫函式（顯示卡重置後貼圖內容會消失，要重畫） */
export function paintClouds(renderer, sunDir, width) {
  const rt = new THREE.WebGLRenderTarget(width, width / 4, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping });
  const { far, near } = cloudPuffs(sunDir), rows = [];
  const add = (list, band, y0) => { for (const p of list) for (const wrap of [-360, 0, 360]) {
    const cx = (p.az + wrap) / 360, rx = p.r / Math.cos(p.el * RAD) / 360; if (cx + rx < 0 || cx - rx > 1) continue;
    const span = band.el1 - band.el0;
    rows.push([cx * 2 - 1, (y0 + (p.el - band.el0) / span / 2) * 2 - 1, rx * 2, p.r / span, p.m, p.d, ...p.light]);
  } };
  add(far, FAR, 0); const split = rows.length; add(near, NEAR, 0.5);
  const mat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec4 box;attribute vec2 info;attribute vec3 light;varying vec2 vP,vI;varying vec3 vL;void main(){vP=position.xy;vI=info;vL=light;gl_Position=vec4(box.xy+position.xy*box.zw,0.0,1.0);}',
    fragmentShader: `varying vec2 vP,vI;varying vec3 vL;
    void main(){
      float d=dot(vP,vP); if(d>1.0) discard;
      float s=clamp(vI.x+(dot(vec3(vP,sqrt(1.0-d)),vL)-0.35)*vI.y,0.0,1.0);
      float a=(1.0-smoothstep(0.6,1.0,sqrt(d)))*0.9;
      gl_FragColor=vec4(s*a,0.0,0.0,a);
    }`,
  });
  const quad = new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3);
  const halves = [rows.slice(0, split), rows.slice(split)].map(list => {
    const geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', quad); geo.setIndex([0, 1, 2, 0, 2, 3]);
    geo.setAttribute('box', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(r => r.slice(0, 4))), 4));
    geo.setAttribute('info', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(r => r.slice(4, 6))), 2));
    geo.setAttribute('light', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(r => r.slice(6))), 3));
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false;
    return new THREE.Scene().add(mesh);
  });
  const cam = new THREE.Camera();
  function paint() {
    const target = renderer.getRenderTarget(), auto = renderer.autoClear, color = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha();
    renderer.setClearColor(0x000000, 0); renderer.autoClear = false;
    renderer.setRenderTarget(rt); renderer.clear();
    rt.scissorTest = true;   // 兩半各畫各的，圓團才不會越界畫到另一半
    halves.forEach((half, i) => { rt.scissor.set(0, i * rt.height / 2, rt.width, rt.height / 2); renderer.setRenderTarget(rt); renderer.render(half, cam); });
    rt.scissorTest = false; rt.scissor.set(0, 0, rt.width, rt.height);
    renderer.setRenderTarget(target); renderer.autoClear = auto; renderer.setClearColor(color, alpha);
  }
  return { texture: rt.texture, paint, puffs: rows.length };
}
