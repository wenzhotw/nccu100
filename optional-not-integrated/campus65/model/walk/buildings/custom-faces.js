// 已搬進單棟資料夾、而且有專屬外觀的牆面。facades.js 依這份名單略過通用窗格。
// 搬一棟進來時，在這裡加一行。
import {ownsEdge} from '../west-kit.js';
import * as fengyu from './fengyu-hall/faces.js';
import * as dazhi from './dazhi-hall/faces.js';
import * as dayong from './dayong-hall/faces.js';
import * as journalism from './journalism-hall/faces.js';

const homes={5:fengyu,22:dazhi,23:dayong,25:journalism};
export const isCustom=(n,part,edge)=>!!homes[n]?.custom.some(name=>ownsEdge(homes[n].faces[name],part,edge));
// 通用立面表需要的 [量體, 第幾段牆]
export const edgeOf=(n,name)=>[homes[n].faces[name].part,homes[n].faces[name].from];
