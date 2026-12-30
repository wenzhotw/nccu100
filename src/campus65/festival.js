/**
 * 只由候選版入口在包種茶節初始化前載入。保留原始配置與室內座標，
 * 讓既有攤位、裝飾、互動、導覽及碰撞在建立時讀到同一份會場配置。
 */
import { NPCS } from '../actors/npc.js';
import { fromBase, model } from './coords.js';
import layout from '../systems/baozhong/layout.json';
import { exchange, hallRow, gateRow } from './venue.js';

const byId = new Map(layout.tents.map(t => [t.id,t]));
function placeRow(z, ids, xs) {
  const facing = z === hallRow ? 1 : -1;
  ids.forEach((id,i) => {
    const t = byId.get(id), x = xs[i], half = layout.tentSize/2;
    Object.assign(t, {
      x, z, rotY:facing === 1 ? 0 : Math.PI,
      box:[x-half,x+half,z-half,z+half,t.box[4]],
      anchor:id === 'F03' ? [exchange.x,exchange.z] : [x,z+facing*2.2],
      seg:facing === 1 ? '四維道南側' : '四維道北側',
    });
  });
}

// 保留兩側橫向通道，分別通往中圖、商院、行政大樓及公車站。
placeRow(hallRow,['F04','F03','D01','D02','D03','D23','D24','D25','D26','D27','D28','D29','D30'],
  [exchange.x+1.5,exchange.x-1.5,-29.1,-33,-37,-41,-44.9,-52,-55.8,-59.6,-63.4,-67.2,-71]);
placeRow(gateRow,['F01','F02','D11','D12','D13','D14','D15','D16'],
  [-16,-19.6,-23.2,-26.8,-30.4,-34,-37.6,-41.1]);
const west = [11,15,23,27,31,35,46,50,54,58];
placeRow(hallRow,['D08','D09','D10','D31','D34','D32','D33','D35','D36','D37'],west);
placeRow(gateRow,['D04','D05','D06','D07','D17','D18','D19','D20','D21','D22'],west);
// 邀請人仍在出生點前方招呼新生，退到警衛室前的步道，朝向來客。
Object.assign(layout.host,fromBase(41.4,-127.7),{face:-.6});

// 會場會從 NPCS 暫時移除一般角色。驗收時保留開場前的參照，檢查離場還原。
if (new URLSearchParams(location.search).has('debug')) model.residents=NPCS.slice();
