/**
 * 山上校區教學區：過渡賢橋之後的另一張戶外地圖。
 * 從橋頭沿環山一道走風雨走廊、傳播學院、道藩樓、百年樓、季陶樓、國際大樓、藝文中心，到蔣公銅像。
 * 宿舍區（uphill-campus）是另一張地圖，要搭公車。做法與資料來源見 README.md。
 */
import { state } from '../../../core/state.js';
import { hemi, sun } from '../../environment/sky.js';
import { defineBuilding } from '../../registry.js';
import { DUXIAN } from '../../layout.js';
import { BOUND, FOOT, GATE, PADS, PATHS, RIVERS, ROADS, SPAWN, STATUE, STOP, W } from './layout.js';
import { clampWalk, validateWalk, getField, heightAt, walkHeightAt, onLine, polyDistance } from './terrain.js';
import { Batch } from './batch.js';
import { buildGround } from './ground.js';
import { buildCorridor } from './corridor.js';
import { PosterSet, POSTERS } from './posters.js';
import { buildAcademic } from './academic.js';
import { buildArts, buildElevator, buildHall, buildIntl } from './arts.js';
import { buildScenery, buildStatue } from './scenery.js';
import { plantAll } from './plants.js';

const ID = 'uphill-teaching';
const g = p => { const [x, z] = W([p.x, p.z]); return { x, z }; };
/** 走過來（過橋）或搭公車（百年樓站），落點不同 */
const BY_FOOT = { ...g(SPAWN), yaw: -0.53, face: 2.61, pitch: 0.16 }, BY_BUS = { ...g(STOP), yaw: 0.52, face: -2.62, pitch: 0.16 };
/** 山下的渡賢橋：過了橋南端就換到這張地圖；下山時站回橋上 */
const BRIDGE = { x: DUXIAN.x, z: DUXIAN.z1 + 3 };
const HOME_FOOT = { x: DUXIAN.x, z: DUXIAN.z0 - 7.6, yaw: Math.PI, pitch: 0.26, face: 0 }, HOME_BUS = { x: 31, z: -88.5, yaw: Math.PI / 2, pitch: 0.3, face: -Math.PI / 2 };
const light = {};
const spawn = { ...BY_FOOT }, home = { ...HOME_FOOT }, ride = {};
const walkIn = () => { Object.assign(spawn, BY_FOOT); ride.up = undefined; }, busIn = () => { Object.assign(spawn, BY_BUS); ride.up = '搭乘校園公車前往山上校區教學區'; };
const walkHome = () => { Object.assign(home, HOME_FOOT); ride.down = undefined; }, busHome = () => { Object.assign(home, HOME_BUS); ride.down = '搭乘校園公車返回山下校區'; };

const NAMES = [['comm', '傳播學院'], ['daofan', '道藩樓'], ['daofanS', '道藩樓'], ['bainian', '百年樓'], ['jitao', '季陶樓'], ['intl', '國際大樓'], ['intlTower', '國際大樓'], ['hall', '藝文大禮堂'], ['arts', '藝文中心'], ['artsWing', '藝文中心']];
const main = ROADS.find(r => r.id === '環山一道');
function zone(p) {
  const x = -p.x, z = -p.z;
  if (Math.hypot(x - STATUE.x, z - STATUE.z) < 12) return '蔣公銅像';
  if (z < -134) return '渡賢橋';
  for (const [k, n] of NAMES) if (polyDistance(FOOT[k], x, z) < 3.4) return n;
  const [d] = onLine(main, x, z);
  if (z < -93 && x > 70 && d < 8.5 && d > 3.8) return '風雨走廊';
  if (polyDistance(PADS.find(q => q.id === '百年廣場').poly, x, z) < 1) return '百年樓廣場';
  return '環山一道';
}

/** 小地圖：跟山下同一個方向，上面是南（x1、z1 是左上角） */
let mini = null;
function miniMap() {
  if (mini) return mini;
  const k = 3, x1 = -BOUND.x0, z1 = -BOUND.z0, w = BOUND.x1 - BOUND.x0, h = BOUND.z1 - BOUND.z0, canvas = document.createElement('canvas'); canvas.width = w * k; canvas.height = h * k;
  const c = canvas.getContext('2d'), X = x => (x - BOUND.x0) * k, Z = z => (z - BOUND.z0) * k; c.fillStyle = '#9fca74'; c.fillRect(0, 0, canvas.width, canvas.height);
  for (let z = BOUND.z0; z < BOUND.z1; z += 4) for (let x = BOUND.x0; x < BOUND.x1; x += 4) { const y = heightAt(-x, -z), s = heightAt(-x - 3, -z - 3) - y; c.fillStyle = `rgba(${s > 0 ? '40,80,50' : '255,250,210'},${Math.min(0.34, Math.abs(s) * 0.1)})`; c.fillRect(X(x), Z(z), 4 * k, 4 * k); if (Math.floor(y / 7.5) % 2) { c.fillStyle = 'rgba(60,110,60,.07)'; c.fillRect(X(x), Z(z), 4 * k, 4 * k); } }
  const line = (o, wd, col) => { c.strokeStyle = col; c.lineWidth = wd * k; c.lineJoin = c.lineCap = 'round'; c.beginPath(); o.pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1]))); c.stroke(); };
  const poly = (p, col, stroke) => { c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](X(q[0]), Z(q[1]))); c.closePath(); c.fillStyle = col; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 4; c.stroke(); } };
  RIVERS.forEach(r => line(r, r.hw * 2 + 3, '#7cc3d6')); PADS.forEach(p => poly(p.poly, '#e0d6c0')); PATHS.forEach(p => line(p, p.hw * 2, '#f1e8d2')); ROADS.forEach(r => line(r, r.hw * 2 + 1, '#5b6270')); ROADS.forEach(r => line(r, r.hw * 2 - 0.4, '#8b91a0'));
  const COL = { comm: '#e6d6ae', hall: '#d5c6ab', arts: '#e99b63', artsWing: '#bdb6a7', intl: '#dcb3a4', intlTower: '#dcb3a4' }; NAMES.forEach(([n]) => poly(FOOT[n], COL[n] || '#c96a4d', '#3a3550'));
  c.fillStyle = '#e2b13c'; c.strokeStyle = '#3a3550'; c.beginPath(); c.arc(X(STATUE.x), Z(STATUE.z), 9, 0, 7); c.fill(); c.stroke();
  return mini = { canvas, x1, z1, k };
}

function build() {
  getField(); buildGround(); const set = new PosterSet(), boards = buildCorridor(set);
  for (const [name, fn] of [['山上紅磚樓群', buildAcademic], ['國際大樓', buildIntl], ['藝文大禮堂', buildHall], ['藝文中心', buildArts], ['水岸電梯', buildElevator]]) { const b = new Batch(); fn(b); b.build(name); }
  buildStatue(); buildScenery(set); set.build('小海報'); plantAll();
  import('../../../core/gameplay.js').then(async ({ spots, enterRoom, exitRoom }) => {
    const { toast } = await import('../../../ui/dialog.js'), free = () => !state.busy, add = (at, r, label, fn) => spots.push({ room: ID, ...at, r, label, ok: free, fn });
    boards.filter((_, i) => i % 3 === 1).forEach(([x, z], i) => add({ x, z }, 1.9, '看看海報', () => { const [a, b] = POSTERS[(i * 11 + Math.floor(state.time)) % POSTERS.length]; toast(`滿滿一牆小海報，有一張寫著「${a}　${b}」`); }));
    for (const [x, z] of [[36.4, -28.6], [-171, 97.4]]) { add(g({ x, z }), 2.4, '搭公車去宿舍區', () => enterRoom('uphill-campus')); add(g({ x: x + 3.4, z: z - 2.6 }), 1.6, '搭公車下山', () => { busHome(); exitRoom(); }); }
    const exit = spots.find(s => s.id === ID + '-exit'); if (exit) { const f = exit.fn; exit.fn = () => { walkHome(); f(); }; }
  });
}

export default defineBuilding({
  id: 'uphill-teaching',
  name: '山上校區教學區',
  build() {},   // 山下沒有要蓋的東西，渡賢橋在 terrain/river.js
  // 山下地圖上標出從哪裡上山
  map: [{ draw(g, mx, my) { const x = mx(62), y = my(-203); g.save(); g.font = '700 15px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const t = '過橋往山上校區', w = g.measureText(t).width + 18; g.fillStyle = '#d2584a'; g.fillRect(x - w / 2, y - 12, w, 24); g.beginPath(); g.moveTo(x - w / 2, y - 7); g.lineTo(x - w / 2, y + 7); g.lineTo(x - w / 2 - 10, y); g.fill();   // 橋在左邊（西邊）
    g.fillStyle = '#fff'; g.fillText(t, x, y); g.restore(); } }],
  interior: {
    build, heightAt: walkHeightAt, zone, spawn, ride,
    outdoor: true, sharedSky: true, miniMap,
    // 山坡上大面積的平牆容易出現自己擋自己的細條紋：影子往外推一點；地面反光偏暖，背光面才不會死灰
    onEnter() { light.bias ??= sun.shadow.normalBias; light.ground ??= hemi.groundColor.getHex(); sun.shadow.normalBias = 0.16; hemi.groundColor.set('#e0c79c'); },
    onExit() { if (light.bias === undefined) return; sun.shadow.normalBias = light.bias; hemi.groundColor.setHex(light.ground); },
    /** 怎麼來的：'bus' 是公車選單，其他是走過橋 */
    arrive(via) { via === 'bus' ? busIn() : walkIn(); },
    entrance: { x: BRIDGE.x, z: BRIDGE.z, r: 2.8, label: '過橋上山', auto: true },
    exit: { ...g(GATE), r: 3, label: '過橋下山', auto: true },
    returnTo: home,
    bounds: { x0: -BOUND.x1 + 3, x1: -BOUND.x0 - 3, z0: -BOUND.z1 + 3, z1: -BOUND.z0 - 3 },
    clamp: clampWalk,
    validatePosition: validateWalk,
    camera: { x0: -BOUND.x1 - 60, x1: -BOUND.x0 + 60, z0: -BOUND.z1 - 60, z1: -BOUND.z0 + 60, ceil: 160, maxDist: 99, ground: 0.6 },
  },
});
