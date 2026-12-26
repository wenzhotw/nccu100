import { obbC } from '../../../core/collision.js';

// 與畫出的牆／欄杆共用端點、寬度與高度；用旋轉方塊而不是過大的軸對齊方塊。
export function solidEdge(a, b, width, top) {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
  if (len < 0.001) return;
  obbC((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, len / 2 + 0.025, width / 2, -Math.atan2(dz, dx), top);
}

// 樓梯與車道在同一高度交接時，欄杆也需留出開口，不把原本車道封死。
export function railCrossesRoad(a, b, y0, y1, roads, onLine, elevationToY) {
  for (const u of [0, 0.5, 1]) {
    const x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, y = y0 + (y1 - y0) * u;
    if (roads.some(r => { const [d, e] = onLine(r, -x, -z); return d < r.hw + 0.45 && Math.abs(elevationToY(e) - y) < 1.6; })) return true;
  }
  return false;
}
