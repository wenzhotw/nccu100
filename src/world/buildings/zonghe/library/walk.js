import { advance, flights } from './climb.js';

const R = .4, EPS = 1e-6;
const level = { '1F': 0, '2F': 4, B1: -3.6 };

// 梯段兩頭各留一小段銜接平台，與 advance 接手、放開角色的位置一致。
function onFlight(f, x, z) {
  const margin = R + .16 + EPS;
  return f && Math.abs(x - f.x) + R <= f.half + EPS &&
    z >= f.z1 - margin && z <= f.z0 + margin;
}

export function createWalk(bodies) {
  const walker = { floor: '1F', flight: null, x: 0, y: 0, z: 0 };

  function reset(pos) {
    Object.assign(walker, { floor: '1F', flight: null, x: pos.x, y: 0, z: pos.z });
    pos.y = 0;
  }

  function clearFloor(x, z) {
    return walker.floor === 'B1'
      ? bodies.B1.clear(1.18 - x, -11.31 - z, R)
      : bodies[walker.floor].clear(x, z, R);
  }

  // 同一平面座標可在不同樓層。查詢地面及救援站位時，不推動角色或切換樓層。
  function heightAt(x, z) {
    const f = flights[walker.flight];
    if (!onFlight(f, x, z)) return level[walker.floor];
    const t = Math.max(0, Math.min(1, (z - f.z0) / (f.z1 - f.z0)));
    return f.y0 + (f.y1 - f.y0) * t;
  }

  function validatePosition(p) {
    if (onFlight(flights[walker.flight], p.x, p.z)) return true;
    return clearFloor(p.x, p.z);
  }

  function clamp(p, context) {
    // 同一幀落地可能再查一次碰撞。只消化尚未走過的位移，避免重走整幀。
    const dx = p.x - walker.x, dz = p.z - walker.z;
    if (!dx && !dz) return;
    const before = { ...walker };
    advance(bodies, walker, dx, dz, R);
    // 一幀可跨過多個小步。斜跑出梯口的尾步也要守住扶手寬度，讓原地折返能對準梯口。
    if (before.flight != null && walker.flight == null) {
      const f = flights[before.flight], side = Math.min(f.half, .8) - R;
      walker.x = Math.max(f.x - side, Math.min(f.x + side, walker.x));
    }
    // 橫過梯口時，微小的縱向輸入不應把玩家鎖進扶手之間。
    if (walker.flight != null && Math.abs(dz) < Math.abs(dx) * .25 &&
        walker.y === before.y && clearFloor(before.x, before.z)) {
      Object.assign(walker, before, { flight: null });
      advance(bodies, walker, dx, 0, R);
    }
    // 沿樓梯同步腳下高度，保留跳起的離地量，跑下樓時不必等重力慢慢追上。
    const y = p.y;
    p.x = walker.x;
    p.z = walker.z;
    p.y += walker.y - before.y;
    if (context?.clear && !context.clear(p)) {
      Object.assign(walker, before);
      p.x = before.x;
      p.z = before.z;
      p.y = y;
    }
  }

  return { walker, reset, clamp, validatePosition, heightAt };
}
