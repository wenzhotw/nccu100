/** 風雨走廊柱的純幾何與貼圖規格；不依賴渲染器，可單獨測試。 */
export const POST_CHUNK = 48;
export const POST_ATLAS = { width: 256, height: 512 };
const FRAMES = [[2.62, 0.44], [4.3, 0.5]];
const FACES = [
  [[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],
  [[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],
  [[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],
  [[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],
  [[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],
  [[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]],
];
/** 舊柱體底面 y−0.2、頂面 y+h；沿用舊縫寬、縫距與起迄條件。 */
export function postTileSpec(h, w) {
  const slot = FRAMES.findIndex(([a,b]) => a === h && b === w);
  if (slot < 0) throw new Error('未登記的風雨走廊柱尺寸');
  const x0 = slot * 128 + 2, x1 = x0 + 124, y0 = 2, y1 = 510;
  const px = x => x0 + x / w * (x1 - x0);
  const py = y => y1 - (y + 0.2) / (h + 0.2) * (y1 - y0);
  const rows = [];
  for (let y = 0.3; y < h - 0.1; y += 0.3)
    rows.push([py(y + 0.011), py(y - 0.011)]);
  const columns = [w / 3, w * 2 / 3].map(x => [px(x - 0.009), px(x + 0.009)]);
  return { x0, x1, y0, y1, rows, columns, verticalBottom: py(0), cap: [px(w / 6), py(-0.1)] };
}
export function paintPostTiles(g, tile, grout) {
  g.fillStyle = tile;
  g.fillRect(0, 0, POST_ATLAS.width, POST_ATLAS.height);
  g.fillStyle = grout;
  for (const [h, w] of FRAMES) {
    const spec = postTileSpec(h, w);
    // 延伸到槽邊緣，避免縮圖時柱面左右細縫被白邊切斷。
    for (const [a,b] of spec.rows) g.fillRect(spec.x0 - 2, a, spec.x1 - spec.x0 + 4, b - a);
    for (const [a,b] of spec.columns) g.fillRect(a, 0, b - a, spec.verticalBottom);
  }
}
export const postChunkKey = ({ x, z }) => `${Math.floor(x / POST_CHUNK)},${Math.floor(z / POST_CHUNK)}`;

/** 一根柱六面，與原 Batch.box 相同的繞向、方向及中心；描邊殼仍向各軸外擴 0.03。 */
export function appendPostHull(buffers, { x, z, y, t, h, w }, out = 0) {
  const { position, normal, uv, index } = buffers;
  const spec = postTileSpec(h, w);
  const a = w / 2 + out, b = (h + 0.2) / 2 + out, cy = y + h / 2 - 0.1;
  const [tx, tz] = t;
  const corner = ([i,j,k]) => [x + tx*a*i - tz*a*k, cy + b*j, z + tz*a*i + tx*a*k];
  const sideUv = [[spec.x0,spec.y1],[spec.x1,spec.y1],[spec.x1,spec.y0],[spec.x0,spec.y0]];
  const normals = [[-tz,0,tx],[tz,0,-tx],[tx,0,tz],[-tx,0,-tz],[0,1,0],[0,-1,0]];
  for (let f = 0; f < FACES.length; f++) {
    const start = position.length / 3;
    for (let j = 0; j < 4; j++) {
      position.push(...corner(FACES[f][j]));
      if (normal) normal.push(...normals[f]);
      if (uv) {
        const [u,v] = f < 4 ? sideUv[j] : spec.cap;
        uv.push(u / POST_ATLAS.width, 1 - v / POST_ATLAS.height);
      }
    }
    index.push(start,start+1,start+2,start,start+2,start+3);
  }
}
