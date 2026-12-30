/** 四維道攤位、會場地圖和拱門共用同一條軸線。 */
import { fromBase } from './coords.js';

export const siweiZ = fromBase(49.89,-44.12).z;
export const hallRow = siweiZ - 2.975;
export const gateRow = siweiZ + 2.975;
export const exchange = { x:-23.9, z:hallRow+2.2 };
export const avenueGuide = {
  fountain:{ ...fromBase(49.956,-74.488), radius:3.6 },
  crosswalk:{ ...fromBase(49.956,-74.488), width:27, depth:3.5 },
  gate:{ x:0,z:-3 },
  gatePlaza:{ x:0,z:-6,width:24,depth:12 },
  avenue:{ x:0,z:siweiZ/2,width:10,length:-siweiZ },
  hallFront:fromBase(49,-26.9),
};
