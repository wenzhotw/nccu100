// 兩道梯都從一樓往負 z 延伸。高度只在首階與末階之間變化。
export const flights = [
  { x: 9.02, from: '1F', to: '2F', z0: -.95, z1: -6.35, y0: 0, y1: 4, half: .815 },
  { x: 6.83, from: '1F', to: 'B1', z0: -1.21, z1: -5.55, y0: 0, y1: -3.6, half: .83 },
];

function walkFloor(bodies, state, dx, dz, r) {
  const body = bodies[state.floor];
  if (state.floor === 'B1') {
    // 地下室的碰撞資料保留圖面座標，方位與世界相反。
    const [x, z] = body.move(1.18 - state.x, -11.31 - state.z, -dx, -dz, r);
    state.x = 1.18 - x;
    state.z = -11.31 - z;
  } else {
    [state.x, state.z] = body.move(state.x, state.z, dx, dz, r);
  }
}

function entering(state, dz, r, buffer) {
  for (const [i, f] of flights.entries()) {
    if (Math.abs(state.x - f.x) + r > f.half + 1e-8) continue;
    // 僅在梯口面向梯段移動時接手，沿走廊橫過梯口仍採平面碰撞。
    if (state.floor === f.from && dz < 0 && state.z >= f.z0 && state.z + dz <= f.z0 + buffer) return i;
    if (state.floor === f.to && dz > 0 && state.z <= f.z1 && state.z + dz >= f.z1 - buffer) return i;
  }
  return null;
}

export function advance(bodies, state, dx, dz, r = .4) {
  const distance = Math.hypot(dx, dz);
  if (!Number.isFinite(distance) || !Number.isFinite(r) || r <= 0 || !distance) return;
  // 與平面試走相同的最大步距，跨過平台後剩餘的步數繼續使用該層的碰撞。
  const steps = Math.ceil(distance / .08), buffer = r + .16;
  dx /= steps;
  dz /= steps;
  for (let i = 0; i < steps; i++) {
    if (state.flight == null) state.flight = entering(state, dz, r, buffer);
    if (state.flight == null) {
      walkFloor(bodies, state, dx, dz, r);
      continue;
    }
    // 兩道梯的扶手中心距梯心各 85 公分，扶手半寬近 5 公分。
    const f = flights[state.flight], width = Math.max(0, Math.min(f.half, .8) - r);
    state.x = Math.max(f.x - width, Math.min(f.x + width, state.x + dx));
    state.z += dz;
    const t = Math.max(0, Math.min(1, (state.z - f.z0) / (f.z1 - f.z0)));
    state.y = f.y0 + (f.y1 - f.y0) * t;
    state.floor = t < .5 ? f.from : f.to;
    if (state.z >= f.z0 + buffer || state.z <= f.z1 - buffer) state.flight = null;
  }
}
