/**
 * 教學區的地面高度與可走範圍（純計算，可在 Node 測試）。
 *
 * 底圖是等高線內插的真實地形（data/terrain.json）。蓋房子的地方整平、路和樓梯照中心線的高度切出來，
 * 旁邊慢慢接回山坡。第一次上山時算好 1.5 公尺一格的表，之後只查表。
 */
import data from './data/terrain.json' with { type: 'json' };
import { BOUND, DISCS, FOOT, PADS, PATHS, RIVERS, ROADS, STATUE, W, Y } from './layout.js';

export const CELL = 1.5;
export const NX = Math.round((BOUND.x1 - BOUND.x0) / CELL) + 1, NZ = Math.round((BOUND.z1 - BOUND.z0) / CELL) + 1;
const smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

/** 真實地形的海拔（地圖座標，雙線性內插） */
export function rawElevation(x, z) {
  const { x0, z0, cell, nx, nz, h } = data;
  const a = Math.min(nx - 1.001, Math.max(0, (x - x0) / cell)), b = Math.min(nz - 1.001, Math.max(0, (z - z0) / cell)), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * nx + i;
  return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + nx] * (1 - u) + h[k + nx + 1] * u) * v;
}
export function insidePoly(p, x, z) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; }
/** 點到線段：回傳 [距離, 線段上的比例] */
function toSegment(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return [Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t), t]; }
export function polyDistance(p, x, z) { if (insidePoly(p, x, z)) return 0; let d = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) d = Math.min(d, toSegment(x, z, p[j], p[i])[0]); return d; }
/** 最近的路中心線：距離與那一點的海拔。兩段接頭附近取平均，轉彎處高度才不會跳 */
export function onLine(line, x, z) {
  let best = 1e9, e = 0;
  for (let i = 1; i < line.pts.length; i++) { const a = line.pts[i - 1], b = line.pts[i], [d, t] = toSegment(x, z, a, b); if (d < best) { best = d; e = a[2] + (b[2] - a[2]) * t; } }
  return [best, e];
}
const box = (pts, m) => pts.reduce((b, p) => [Math.min(b[0], p[0] - m), Math.max(b[1], p[0] + m), Math.min(b[2], p[1] - m), Math.max(b[3], p[1] + m)], [1e9, -1e9, 1e9, -1e9]);
const LINES = [...ROADS, ...PATHS].map(l => ({ ...l, src: l, box: box(l.pts, l.flat + 9), blend: l.blend ?? (l.step ? 1.2 : PATHS.includes(l) ? 2 : 7) }));
const CREEKS = RIVERS.map(l => ({ ...l, box: box(l.pts, l.flat + l.blend + 2) }));
const FLATS = PADS.map(p => ({ ...p, box: box(p.poly, p.m + 2) }));
const inBox = (b, x, z) => x > b[0] && x < b[1] && z > b[2] && z < b[3];

/** 某一點的海拔與可不可以走 */
export function sample(x, z) {
  let e = rawElevation(x, z), walk = false, hard = false, safe = false, pad = null, road = false;
  for (const l of CREEKS) if (inBox(l.box, x, z)) { const [d, le] = onLine(l, x, z); if (d < l.flat + l.blend) e += (Math.min(e, le - l.dig) - e) * (1 - smooth((d - l.flat) / l.blend)); }
  for (const p of FLATS) if (inBox(p.box, x, z)) { const d = polyDistance(p.poly, x, z); if (d < p.m) e += (p.e - e) * (1 - smooth(d / p.m)); if (p.walk && d < 0.8) walk = hard = true; if (d === 0) pad = p; else if (p.id === '傳播學院' && d < 9 && x < 98 && z < -76) e = Math.min(e, p.e - 0.5 - d * 0.18); }
  for (const l of LINES) if (inBox(l.box, x, z)) { const [d, le] = onLine(l, x, z); const isPath = PATHS.includes(l.src); if (isPath && road) continue;   // 步道接到路面時，以路面為準
    if (!isPath && d < l.hw + 0.5) road = true;
    if (l.step && !pad && d < l.flat + 3) e = Math.min(e, le - 0.25 + Math.max(0, d - l.flat) * 0.5);   // 樓梯兩旁的土不能高過踏面 
    // 平臺裡面以平臺為準：路肩只留一點點，中間的高低差交給擋土牆，鋪面才不會被扯破
    const flat = pad && l.blend === 7 ? l.hw + 0.9 : l.flat, blend = pad && l.blend === 7 ? 1.2 : l.blend;
    if (d < flat + blend) e += (le - e) * (1 - smooth((d - flat) / blend)); if (d < l.hw + 0.2) safe = true;
     if (d < l.flat + 0.4) walk = hard = true; else if (d < l.flat + 3.5) walk = true; }
  return { e, walk, hard, safe };
}

let field = null;
export function getField() {
  if (field) return field;
  const h = new Float32Array(NX * NZ), walk = new Uint8Array(NX * NZ), hard = new Uint8Array(NX * NZ), safe = new Uint8Array(NX * NZ);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const s = sample(BOUND.x0 + i * CELL, BOUND.z0 + j * CELL), k = j * NX + i; h[k] = Y(s.e); walk[k] = s.walk ? 1 : 0; hard[k] = s.hard ? 1 : 0; safe[k] = s.safe ? 1 : 0; }
  // 草坡太陡就不能走（爬不上去，也不會掉下擋土牆）
  for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; if (walk[k] && !safe[k] && Math.max(Math.abs(h[k + 1] - h[k - 1]), Math.abs(h[k + NX] - h[k - NX])) / (2 * CELL) > 0.75) walk[k] = 0; }
  return field = { h, walk, hard };
}
/** 遊戲座標（x 向西、z 向北）的地面高度 */
export function heightAt(gx, gz) {
  // 銅像的圓形臺階
  for (const s of ROUND) { const dx = gx + s.x, dz = gz + s.z; if (Math.abs(dx) < s.r && Math.abs(dz) < s.r) { const d = Math.hypot(dx, dz); if (d < s.r) return Y(s.y) + Math.min(s.n, 1 + Math.floor((s.r - d) / s.run)) * s.rise; } }
  return fieldHeight(gx, gz);
}
const ROUND = [STATUE, ...DISCS];
// 由同一組地面三角形同時提供繪圖座標與腳下高度，避免柏油路浮在角色上面。
const SURFACE_CELL = 6;
let surfaceCache = null;
/** 沿地形格線切開凸多邊形。穿過同一條邊的兩片鋪面共用相同切點。 */
function splitBands(polys, coord) {
  const out = [];
  for (let poly of polys) {
    const values = poly.map(coord), end = Math.max(...values);
    for (let cut = Math.floor(Math.min(...values)) + 1; cut < end; cut++) {
      const left = [], right = [];
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        const a = coord(p) - cut, b = coord(q) - cut;
        if (a <= 0) left.push(p);
        if (a >= 0) right.push(p);
        if (a * b < 0) {
          const t = a / (a - b), v = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
          left.push(v);
          right.push(v);
        }
      }
      if (left.length >= 3) out.push(left);
      poly = right;
    }
    if (poly.length >= 3) out.push(poly);
  }
  return out;
}

// 高度表的每格由兩個平面組成。柏油、標線與腳下高度皆沿 x、z 及同一條對角線切分。
export function ribbonQuads(pts, o0, o1, lift, i0 = 0, i1 = pts.length - 1) {
  const out = [];
  const offset = (p, o) => [(p.x - p.tz * o + BOUND.x0) / CELL, (p.z + p.tx * o + BOUND.z0) / CELL];
  const point = ([u, v]) => {
    const x = u * CELL - BOUND.x0, z = v * CELL - BOUND.z0;
    return [x, heightAt(x, z) + lift, z];
  };
  for (let i = i0; i < i1; i++) {
    const a = pts[i], b = pts[i + 1];
    let parts = [[offset(a, o1), offset(b, o1), offset(b, o0), offset(a, o0)]];
    for (const axis of [p => p[0], p => p[1], p => p[0] + p[1]]) parts = splitBands(parts, axis);
    for (const part of parts) {
      const v = part.map(point);
      for (let k = 1; k + 1 < v.length; k += 2) {
        out.push({ i, k, quad: [v[0], v[k], v[k + 1], v[k + 2] ?? v[k + 1]] });
      }
    }
  }
  return out;
}
export function stepSpec(a,c,hw){
  const y=Math.max(a.y,c.y), l=Math.hypot(c.x-a.x,c.z-a.z), t=[-a.tz,a.tx],center=[(a.x+c.x)/2,y-.1,(a.z+c.z)/2];
  return {center,t,sx:hw*2+.3,sy:.44,sz:l+.03};
}
function stepQuad({center:[x,y,z],t:[tx,tz],sx,sy,sz}) {
  const at=(i,k)=>[x+tx*sx/2*i-tz*sz/2*k,y+sy/2,z+tz*sx/2*i+tx*sz/2*k];
  return [at(-1,1),at(1,1),at(1,-1),at(-1,-1)];
}
export function bridgeJoinQuads() {
  const road = ROADS.find(r => r.id === '環山一道'), p = along(road)[0];
  const pts = [-0.9, 0.5].map(d => ({ ...p, x: p.x + p.tx * d, z: p.z + p.tz * d }));
  return ribbonQuads(pts, -road.hw, road.hw, 0.08);
}
export function pathSegmentVisible(pts,i){
  return !DISCS.some(q=>[pts[i],pts[i+1]].some(k=>Math.hypot(k.x+q.x,k.z+q.z)<q.r-.3));
}
/** 與 Batch.quad 相同對角線，不用中心線高度猜測三角形中間。 */
export function triangleHeight(a,b,c,x,z){
  const det=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);
  if(Math.abs(det)<1e-9) return -Infinity;
  const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/det;
  const v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/det;
  const w=1-u-v;
  return Math.min(u,v,w)>=-1e-7?u*a[1]+v*b[1]+w*c[1]:-Infinity;
}
// 繪製與行走共用同一份車道網格。支路與主路交會處錯開鋪面高度，避免重疊閃爍。
const roadCache = new Map();
export function roadSurface(r) {
  if (roadCache.has(r)) return roadCache.get(r);
  const main = r.id === '環山一道' || r.id === '渡賢橋';
  const secondary = ['道藩樓側車道', '季陶樓車道', '銅像西側'].includes(r.id);
  const lift = main ? 0.09 : secondary ? 0.045 : 0.06;
  // 兩端多鋪 2 公分，避免轉成單精度座標後在端點留下細縫。
  const pts = along(r, 1.5);
  for (const [p, d] of [[pts[0], -0.02], [pts.at(-1), 0.02]]) {
    p.x += p.tx * d;
    p.z += p.tz * d;
  }
  const surface = { pts, main, patches: ribbonQuads(pts, -r.hw, r.hw, lift) };
  roadCache.set(r, surface);
  return surface;
}
export function walkSurfaceQuads(){
  if(surfaceCache) return surfaceCache.quads;
  const quads=[];
  for (const r of ROADS) for (const { quad } of roadSurface(r).patches) quads.push({ id: r.id, quad });
  for (const { quad } of bridgeJoinQuads()) quads.push({ id: '橋頭接縫', quad });
  for(const p of PATHS){
    if(p.id==='銅像臺階')continue;
    const pts=along(p,p.step?.36:1);
    for(let i=0;i+1<pts.length;i++){
      const a=pts[i],c=pts[i+1];
      if(!p.step&&!pathSegmentVisible(pts,i))continue;
      if(p.step&&Math.abs(c.y-a.y)>=.02){quads.push({id:p.id,quad:stepQuad(stepSpec(a,c,p.hw))});continue;}
      for(const {quad} of ribbonQuads(pts,-p.hw,p.hw,p.step?.06:.07,i,i+1))quads.push({id:p.id,quad});
    }
  }
  const bins=new Map(),key=(x,z)=>x+','+z;
  for(const {quad:[a,b,c,d]} of quads)for(const tri of c === d ? [[a,b,c]] : [[a,b,c],[a,c,d]]){
    const xs=tri.map(v=>v[0]),zs=tri.map(v=>v[2]);
    for(let i=Math.floor(Math.min(...xs)/SURFACE_CELL);i<=Math.floor(Math.max(...xs)/SURFACE_CELL);i++)
      for(let j=Math.floor(Math.min(...zs)/SURFACE_CELL);j<=Math.floor(Math.max(...zs)/SURFACE_CELL);j++){
        const k=key(i,j);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(tri);
      }
  }
  surfaceCache={quads,bins};return quads;
}
export function walkHeightAt(x,z){
  walkSurfaceQuads();
  let y=heightAt(x,z);
  const bin=surfaceCache.bins.get(Math.floor(x/SURFACE_CELL)+','+Math.floor(z/SURFACE_CELL));
  if(bin)for(const [a,b,c] of bin)y=Math.max(y,triangleHeight(a,b,c,x,z));
  return y;
}

function fieldHeight(gx, gz) {
  const { h } = getField(), a = Math.min(NX - 1.001, Math.max(0, (-gx - BOUND.x0) / CELL)), b = Math.min(NZ - 1.001, Math.max(0, (-gz - BOUND.z0) / CELL)), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * NX + i;
  // 跟地面網格同一條對角線切成兩個三角形，腳和鋪面才會貼著看得到的地
  return u + v <= 1 ? h[k] + (h[k + 1] - h[k]) * u + (h[k + NX] - h[k]) * v : h[k + NX + 1] + (h[k + NX] - h[k + NX + 1]) * (1 - u) + (h[k + 1] - h[k + NX + 1]) * (1 - v);
}
export function walkable(gx, gz) {
  const i = Math.round((-gx - BOUND.x0) / CELL), j = Math.round((-gz - BOUND.z0) / CELL);
  return i > 1 && j > 1 && i < NX - 2 && j < NZ - 2 && getField().walk[j * NX + i] === 1;
}
const WALLS = Object.values(FOOT).map(p => p.map(W)).map(p => ({ p, box: box(p, 0.5) }));
/** 建築外牆：離牆 0.4 公尺以內不能站 */
export const blocked = (x, z) => WALLS.some(w => inBox(w.box, x, z) && polyDistance(w.p, x, z) < 0.4);
/** 純站立驗證：同時供走路、脫困與讀檔使用。 */
export const validateWalk = p => walkable(p.x, p.z) && !blocked(p.x, p.z);
/** 限制主角：正前方走不過去就往旁邊試，只接受同時符合地形與碰撞的點。 */
const TURNS = [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.5, -1.5];
export function clampWalk(p, { previous = null, clear = validateWalk } = {}) {
  if (!previous || !validateWalk(previous)) return;
  const dx = p.x - previous.x, dz = p.z - previous.z, len = Math.hypot(dx, dz);
  if (len < 1e-6) return;
  const h0 = walkHeightAt(previous.x, previous.z);
  // 若碰撞推開後距離太遠，也不能把角色當作瞬間移動而放行。
  if (len < 3) for (const a of TURNS) {
    const k = Math.cos(a), s = Math.sin(a), x = previous.x + (dx * k - dz * s) * k, z = previous.z + (dx * s + dz * k) * k;
    if (validateWalk({ x, z }) && walkHeightAt(x, z) - h0 < 0.5 && clear({ x, y: p.y, z })) { p.x = x; p.z = z; return; }
  }
  p.x = previous.x; p.z = previous.z;
}
/** 沿路取樣：每隔 step 公尺一點，回傳遊戲座標的位置、方向與高度 */
export function along(line, step = 1.5) {
  const out = []; let s = 0;
  for (let i = 1; i < line.pts.length; i++) {
    const a = line.pts[i - 1], b = line.pts[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / step));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) { const t = k / n; out.push({ x: -(a[0] + (b[0] - a[0]) * t), z: -(a[1] + (b[1] - a[1]) * t), y: Y(a[2] + (b[2] - a[2]) * t), s: s + len * t }); }
    s += len;
  }
  // 方向取前後兩點，轉彎才平順
  out.forEach((p, i) => { const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; p.tx = (b.x - a.x) / l; p.tz = (b.z - a.z) / l; });
  return out;
}
