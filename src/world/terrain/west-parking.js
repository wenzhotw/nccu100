/**
 * 綜合院館和體育館之間的停車場（空拍：一條彎進來的車道、兩排樹）。
 */
import { registerZone } from '../registry.js';
import { tree } from '../vegetation.js';
import { Batch } from '../batch.js';
import { CAR_COLORS, parkCar } from '../parked-cars.js';
import { Strips, smooth } from './ribbon.js';

const s = new Strips('體育館旁停車場'), b = new Batch(), line = smooth([[151.5, -126.4], [140, -125.6], [126, -124.4], [111, -123.2]]);
s.band(line, -2.4, 2.4, 0.0232, '#5b6270'); s.patch([[150, -127], [121, -126.4], [121, -131.2], [147, -134.6]], 0.0228, '#666d7a'); s.dash(line, 0, 0.12, 0.028, '#f4f4ee', 2, 2.4, 3);
let i = 0; for (let x = 123; x < 146; x += 2.7, i++) { s.rect(x - 1.38, x - 1.28, -131.4, -127.4, 0.028, '#f4f4ee'); if (i % 4 !== 2) parkCar(b, x, -129.4, i % 3 ? Math.PI / 2 : -Math.PI / 2, CAR_COLORS[(i * 5 + 2) % 8]); }
s.build(); b.build('體育館旁停車');
for (const [x, z] of [[118.5, -127.6], [114, -126.4]]) tree(x, z, 0.95);
registerZone(39, p => (p.x > 110 && p.x < 149 && p.z < -121 && p.z > -133 ? '體育館旁停車場' : null));
