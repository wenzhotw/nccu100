/**
 * 橋頭擋路的 NPC：濟賢橋（施工中）、道南橋（封路）。站位與台詞在 src/content/closures.json，圍籬在 world/terrain/closures.js。
 * 獨立於 npcs.json 的角色名單，不參與換裝與角色外觀基準。
 */
import { addNPC } from '../../actors/npc.js';
import CONTENT from '../../content/closures.json';

export const GUARDS = CONTENT.guards.map(o => addNPC({ ...o }));
