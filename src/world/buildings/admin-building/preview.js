// 只有本機網址 ?area=admin-building 才載入。一般從校門開局不會掛上這些處理。
import { scene } from '../../../core/engine.js';
import { state } from '../../../core/state.js';
import { show,farStats } from '../../far/index.js';
import { warmupDone } from '../../../render/warmup.js';

// 原本的開始鈕會延後報出校門名。由別處起步時，在同一格畫面改用現在的地名。
function labelPlaza(){
  const text=document.getElementById('bannerText');
  if(!text)return;
  const watch=new MutationObserver(()=>{
    if(text.textContent!=='政大正門')return;
    watch.disconnect();
    if(state.zone)text.textContent=state.zone;
  });
  watch.observe(text,{childList:true});
  setTimeout(()=>watch.disconnect(),4000);
}

// 校園在第一次讀到網路字型後，還會分批重畫招牌。剛上平台時碰到大圖，可能一頓就是數百毫秒。
// 和 render/warmup.js 取同一批圖版，讀取原生貼圖的版本號。這裡不重畫、不上傳、不改畫質。
function prepareButton(go){
  const title=go.querySelector('.ready'),line=go.querySelector('small');
  if(!title||!line||go.disabled||state.started){go.inert=false;return;}
  let batch,cursor=0,first=0,lastUpdate=0,old,shown='';
  let sceneReady=!farStats().on||typeof DecompressionStream==='undefined';
  // boot.js 先用 media=print 非同步讀樣式。樣式尚未到達時，fonts 也會暫時回報 loaded。
  const sheet=document.getElementById('gameFonts');
  let styleReady=!sheet||sheet.media==='all'||!!sheet.sheet||document.readyState==='complete';
  let settling=0,redrawing=false,noFaces=false;
  function sheetDone(e){
    styleReady=true;
    // 等樣式套用後的排版開始要求字型。離線時不用等這一步。
    if(e.type==='load')settling=2;
    lastUpdate=performance.now();
  }
  if(!styleReady){
    sheet.addEventListener('load',sheetDone,{once:true});
    sheet.addEventListener('error',sheetDone,{once:true});
  }
  function snapshot(){
    batch=[];
    const seen=new Set();
    scene.traverse(o=>{
      const map=o.material?.map;
      if(!map?.redraw||seen.has(map))return;
      seen.add(map);
      batch.push([map,map.version]);
    });
  }
  function fonts(event){
    if(!event.fontfaces.length){noFaces=true;return;}
    lastUpdate=performance.now();
    // 校園也只處理第一次讀到的字型，並在下一幀分批重畫。若捷徑比較晚載入，
    // 後續字型到達時整批工作可能早就做完，要看到實際更新才開始顯示進度。
    settling=2;
    if(!batch)snapshot();
  }
  document.fonts?.addEventListener('loadingdone',fonts,{once:true});
  go.setAttribute('aria-busy','true');
  function finish(){
    document.fonts?.removeEventListener('loadingdone',fonts);
    sheet?.removeEventListener('load',sheetDone);
    sheet?.removeEventListener('error',sheetDone);
    batch=null;
    go.inert=false;
    go.removeAttribute('aria-busy');
    if(old){title.textContent=old[0];line.textContent=old[1];}
  }
  function step(t){
    if(state.started)return finish();
    if(document.body.classList.contains('loading'))return requestAnimationFrame(step);
    if(!old){
      first=lastUpdate=t;old=[title.textContent,line.textContent];
      title.textContent='準備校園';
      if(!batch)snapshot();
      // 本機從廣場起跑時，山下遠景會在上台階時才載入。標題還在時先請遊戲準備同一份檔案。
      if(!sceneReady)show('downhill').then(()=>{sceneReady=true;});
    }
    const elapsed=t-first;
    // 同一批是依序更新的。捷徑若較晚載入，可從變動中的那一段接上。
    // 單張圖可能因其他動畫而變動，特別是最後一張，不能拿它代表整批完成。
    const prior=cursor;
    if(!cursor){
      for(let i=0;i<batch.length-1;i++){
        if(batch[i][0].version!==batch[i][1]){cursor=i;break;}
      }
    }
    while(cursor<batch.length&&batch[cursor][0].version!==batch[cursor][1])cursor++;
    if(prior!==cursor){lastUpdate=t;redrawing=true;}
    const clear=styleReady&&(redrawing?cursor===batch.length:
      noFaces||!settling&&document.fonts?.status!=='loading'&&elapsed>=900);
    if(settling)settling--;
    const stalled=t-lastUpdate>6000;
    if((warmupDone()&&clear&&sceneReady)||stalled||elapsed>30000)return finish();
    const message=redrawing&&batch.length?'校園圖像 '+5*Math.floor(20*cursor/batch.length)+'%':!styleReady?'等待校園字型':'載入廣場';
    if(shown!==message)line.textContent=shown=message;
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

export function preview(go){
  const ribbon=document.querySelector('#intro .ribbon');
  if(ribbon)ribbon.textContent='行政大樓・從廣場出發';
  go.addEventListener('click',event=>{if(event.isTrusted)labelPlaza();},{once:true});
  prepareButton(go);
}
