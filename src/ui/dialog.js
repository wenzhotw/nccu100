/**
 * 對話框、提示訊息、地區名稱橫幅。
 */
import { state } from '../core/state.js';
import { late } from '../core/late.js';
import { $ } from '../core/dom.js';
import { AU } from '../systems/audio.js';

/* ---------- UI ---------- */
const dlg=$('dlg'), dname=$('dname'), dtext=$('dtext');
let dlgLines=[], dlgI=0, typing=null, dlgEnd=null, typedFull='';
// 只給冒煙測試：網址加 ?smoke 時一次顯示整句，再點一下就結束整段對話。正式遊玩沒有這個參數，行為不變。
const smokeFast=typeof location!=='undefined'&&new URLSearchParams(location.search).has('smoke');
function openDialog(name,lines,onEnd){ dlgLines=lines; dlgI=0; dlgEnd=onEnd||null; dname.textContent=name; dlg.hidden=false; document.body.classList.add('talk'); AU.sfx('open'); $('act').hidden=true; typeLine(); }
function typeLine(){
  typedFull=dlgLines[dlgI]; let k=0; dtext.textContent=''; clearInterval(typing); typing=null;
  if(smokeFast){ dtext.textContent=typedFull; return; }
  typing=setInterval(()=>{ k++; if(k%2===1) AU.sfx('blip'); dtext.textContent=typedFull.slice(0,k); if(k>=typedFull.length){clearInterval(typing);typing=null;} },32);
}
function closeDialog(){
  dlg.hidden=true; document.body.classList.remove('talk'); state.talkFocus=null; const f=dlgEnd; dlgEnd=null; if(f) f();
}
function advance(){
  if(dlg.hidden) return;
  if(smokeFast){ closeDialog(); return; }
  if(typing){ clearInterval(typing); typing=null; dtext.textContent=typedFull; return; }
  dlgI++; if(dlgI<dlgLines.length) typeLine(); else closeDialog();
}
dlg.addEventListener('click',advance);
let toastT=0;
function toast(s){ const t=$('toast'); t.textContent=s; t.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('on'),2600); }
let bannerT=0;
function banner(s){ $('bannerText').textContent=s; const b=$('banner'); b.classList.add('on'); clearTimeout(bannerT); bannerT=setTimeout(()=>b.classList.remove('on'),2600); }

// 讓較早載入的模組也能在執行時呼叫到這裡定義的東西
late.dlg = dlg;

export { advance, banner, dlg, openDialog, toast };
