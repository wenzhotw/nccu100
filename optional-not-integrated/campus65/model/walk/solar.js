// 三棟共用一張平塗電池片。格線直接在傾斜盒的上表面，鳥瞰時沒有第二片共面網格。
import { RepeatWrapping } from 'three';

const grids = new Map();
let panels;
function photovoltaic(k) {
  if (!panels) {
    panels = k.paint(64, 128, g => {
      g.fillStyle = '#c7d6dc';
      g.fillRect(0, 0, 64, 128);
      g.fillStyle = '#34465f';
      g.fillRect(2, 2, 60, 124);
      for (let row = 0; row < 8; row++) for (let col = 0; col < 4; col++) {
        g.fillStyle = (row + col) % 3 ? '#415678' : '#475f82';
        g.fillRect(3 + col * 15, 3 + row * 15.5, 14, 14.5);
      }
      g.fillStyle = '#7592aa';
      g.fillRect(2, 63, 60, 2);
    });
    panels.map.wrapS = panels.map.wrapT = RepeatWrapping;
    panels.name = '屋頂光電板';
  }
  return panels;
}

// w 為一列長度，d 為水平進深，lift 為最低端的架高。縱列的長軸沿校園大道。
export function solar(k, x, roof, z, w, d, lift = .65, longitudinal = false, pitch = .095) {
  const yaw = longitudinal ? Math.PI / 2 : 0;
  const y = roof + lift + d * Math.tan(pitch) / 2;
  const plate = k.box(x, y, z, w, .14, d / Math.cos(pitch), photovoltaic(k), .012);
  plate.rotation.set(pitch, yaw, 0, 'YXZ');
  const cols = Math.round(w / .92), rows = Math.max(1, Math.round(d / 1.55));
  const key = cols + 'x' + rows;
  if (!grids.has(key)) {
    const geo = plate.geometry.clone();
    const { uv, normal } = geo.attributes;
    for (let i = 0; i < uv.count; i++) {
      if (normal.getY(i) > .9) uv.setXY(i, uv.getX(i) * cols, uv.getY(i) * rows);
      else uv.setXY(i, .015, .5);
    }
    grids.set(key, geo);
  }
  plate.geometry = grids.get(key);

  // 兩道支架隨板面高低差改變柱長，立柱和橫樑與屋頂共用單色批次。
  const span = w * .86, bays = Math.ceil(span / 7);
  for (const v of [-d * .34, d * .34]) {
    const h = y - roof - v * Math.tan(pitch) - .06;
    for (let i = 0; i <= bays; i++) {
      const u = (i / bays - .5) * span;
      k.box(x + (longitudinal ? v : u), roof + h / 2, z + (longitudinal ? -u : v),
        .12, h, .12, '#6e8091');
    }
    k.box(x + (longitudinal ? v : 0), roof + h - .055, z + (longitudinal ? 0 : v),
      w - .22, .11, .13, '#53647a', 0, 0, yaw);
  }
}

export function condenser(k, x, roof, z) {
  k.box(x, roof + .49, z, 1.56, .98, 1.24, '#dedfd8', .023);
  k.cyl(x, roof + 1, z, .48, .48, .07, '#617283', 0, 8);
}
