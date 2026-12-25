/**
 * 手機的收合選單：右上角只留一顆小圓鈕，點開才看得到換裝、設定、地圖、道具、護照等項目。
 *
 * 各系統照舊把按鈕加進 `#hud .col.r`，不用改；手機上這一欄本身就是選單面板（樣式在 styles.css）。
 * 收合時如果有新的項目出現（例如拿到地圖），圓鈕會亮一個紅點。電腦版完全不變。
 */
import { $ } from '../core/dom.js';

const touch = matchMedia('(pointer: coarse)');
const button = $('hudMenu'), panel = document.querySelector('#hud .col.r');

function setOpen(open) {
  document.body.classList.toggle('hud-open', open);
  button.setAttribute('aria-expanded', String(open));
  button.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
  if (open) button.classList.remove('new');
}
export const closeHudMenu = () => setOpen(false);

if (touch.matches) {
  // 音樂鈕也收進選單；時段鈕（山上校區、達賢）是接在音樂鈕後面的，會一起進來
  const sound = $('snd');
  sound.append(Object.assign(document.createElement('span'), { className: 'snd-label', textContent: '音樂' }));
  panel.append(sound);

  button.addEventListener('click', () => setOpen(!document.body.classList.contains('hud-open')));
  // 點項目後收起來，畫面讓給打開的視窗；音樂、時段這種切換鈕留著可以連按
  panel.addEventListener('click', e => {
    const item = e.target.closest('button');
    if (item && item !== sound && !/-time$/.test(item.id)) setOpen(false);
  });
  // 點選單以外的地方就收起來（不攔截，搖桿和轉視角照常）
  document.addEventListener('pointerdown', e => { if (!e.target.closest?.('#hudMenu, #hud .col.r')) setOpen(false); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

  // 新道具、新任務出現時亮紅點
  const shown = () => new Set([...panel.children].filter(e => !e.hidden));
  let before = shown();
  new MutationObserver(() => {
    const now = shown(), fresh = [...now].some(e => !before.has(e));
    before = now;
    if (fresh && !document.body.classList.contains('hud-open') && !document.body.classList.contains('title')) button.classList.add('new');
  }).observe(panel, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
}
