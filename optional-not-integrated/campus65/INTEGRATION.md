# Campus65 山下全校遊戲整合版接手指南

**從 v2.44 起，正式版的山下直接使用 Campus65。** 以目前的 main 為準。v2.43 的交付分支保留舊版正式入口，不能用來發布新版。資料夾沿用原名，建置時會直接讀取這裡的模型，請保留整個專案。

山下以 65% 校園接上原角色與鏡頭尺度、室內、山上、達賢、交通、任務、存檔與導航。

[24 組空間修正與截圖](validation/README.md) · [導航量測表](validation/routes.csv) · [模型程式](model/walk/) · [遊戲整合](../../src/campus65/) · [舊版研究與原始資料](README.md)

## 1．先跑對版本

先讀根目錄的 [CLAUDE.md](../../CLAUDE.md) 和 [分工](../../.github/CODEOWNERS)。以下指令都從有 `package.json` 的儲存庫根目錄執行。若拿到交接 ZIP，可先依最外層說明直接開啟預建遊戲。要接續開發及推送，用 ZIP 內的 Git bundle 還原分支。原始碼快照也能直接建置。

```sh
npm ci
npm run build
python3 -m http.server 4175 --bind 127.0.0.1 --directory dist
```

在瀏覽器開啟 `http://127.0.0.1:4175/?debug&perf`。正式版顯示「政大百年慶版」，進入遊戲後主控台的 `__game.campus65.model` 應存在。按 M 查看地圖，從正門往四維堂走，或選「機車停車場」確認帶路。更新模型後重建、重整。CI 採 Node.js 22，交接時另以 Node.js 26.12.1 測過。使用鎖檔中的 Three.js r149 和 Vite 5。

| 容易混用的入口 | 實際作用 |
|---|---|
| `npm run build:campus65` | 獨立預覽，停用帳號，輸出至 `dist/campus65/`。用 HTTP 開啟。 |
| `npm run dev`、`npm run build` | 正式遊戲使用 Campus65。發布只跑普通建置。若本機需要預覽，先建置正式版，再跑獨立預覽。 |
| `codex/campus65-research`、`05bef0f` | 早期研究分支，保留白模、道路調查和試走資料。 |
| [site/campus65.html](site/campus65.html)、[model/verify.txt](model/verify.txt) | 分支內最後更新於 `fd97917` 的獨立模型快照，沒有後續 NPC、機車場和本輪動線變更。整合建置不會刷新它們。 |
| [mass/](mass/) 的 GLB | 量體和定位參考。最新可玩校園由程式生成，轉交時保留整個專案。 |

## 2．如何找對修改位置

[專用 Vite 設定](../../vite.campus65.config.js) 由 [主設定](../../vite.config.js) 啟用，替換山下入口。它以 [build.cjs](model/walk/build.cjs) 的 esbuild 外掛打包 `virtual:campus65`，經 [site.js](model/walk/site.js) 建場，再由 [install.js](../../src/campus65/install.js) 接到遊戲場景、碰撞、樓層、地名及遠近景。地圖由建模外掛的 `__CAMPUS65__` 控制。只有 `--mode campus65` 使用預覽標題與獨立鍵。比對舊版可用 `npx vite build --mode legacy` 輸出到 `test-results/legacy`，只在全新瀏覽器環境測試，避免舊版覆寫正式進度。跨模式共用的程式也有改動，審查時要連同根目錄的 `src/` 及 `scripts/` 一併看。

**校園幾何**集中在 [model/walk/](model/walk/)。先從 `site.js` 找建置順序，接著依區域查下表。部分建築會同時經過量體、立面和細節三層。另有一份 [model/src/](model/src/) 依賴快照，外掛會替換其部分程式字串。修正前先查實際 import 與轉接，避免只改到原版或用快照覆蓋根目錄。

| 區域 | 從這些檔案開始 | 修改後要一起看 |
|---|---|---|
| 全校、入口及鋪面 | `kit.js`、`site.js`、`avenue.js`、`road-surfaces.js`、`landscape.js`、`guide.js` | 物件、可走邊界、樹穴、道路中線、車道兩側及地圖線條。先保留新版地坪與主操場。 |
| 校舍外觀 | `buildings/<id>/`（已搬出的單棟）、`base.json`、`facades.js`、`window-layout.js`、`roof-details.js`、`east-detail.js`、`west-detail.js` | 立面按白模邊號配置，換點序會改門向。沒有實景依據的牆面先留實牆，尤其資訊大樓。 |
| 正門、商院、研究、學思 | `commerce.js`、`commerce-sides.js`、`research.js`、`xuesi.js`、`school-edge.js` | 商院八階及四維道排水帶、研究大樓臨街面、學思二樓橋面與橋下。 |
| 麥側與集英樓 | `mac-gate.js`、`mac-shops.js`、`mac-panels.js`、`jiying.js`、`jiying-steps.js`、`information.js`、`info-side.js` | 從指南路進門分看資訊與集英，核對墊高、轉角、兩段階梯、平台與店前淨空。 |
| 東側門至法學院 | `east-street.js`、`dorm-street.js`、`law.js`、`law-approach.js` | 東側門轉宿舍、八德道望莊敬、一舍前側坡與法學院門廊。 |
| 中圖、行政與綜院 | `hall.js`、`library-front.js`、`admin.js`、`miniadmin.js`、`zh-frame.js`、`zh-passage.js`、`zh-terrace.js`、`zh-crown.js` | 中圖外廊、行政站、綜院前庭與雙塔使用不同局部軸，核對穿堂、門口及階梯。 |
| 運動區、八角亭 | `sports.js`、`aerial.js`、`air-district.js`、`landscape.js` | 體育館棕櫚、棚架、記分板兩柱間、場邊步道與亭內交談。 |
| 指南路、道南橋、大智樓 | `street-blocks.js`、`daonan.js`、`daonan-scooter.js`、`moto-entry.js`、`moto-shops.js`、`dazhi-lot.js` | 下橋直行再右轉進入機車場，池邊人行帶、紅底穿越線、分岔、外梯下和側門。抽水站旁另有通道。 |
| 河堤與遠景 | `bridges.js`、`waterways.js`、`levee.js`、`bank-surface.js`、`foothills.js` | 山下遠景銜接另見 [skyline.js](../../src/campus65/skyline.js) 與 [far/](../../src/world/far/)。橋面、橋下、堤梯、兩岸高差要分開檢查。 |

**遊戲定位**集中在 [src/campus65/](../../src/campus65/)。靜態模型和動態玩法需要分別驗證。

- `people.js` 管居民巡走、固定站位、公車與馬。劇情 NPC、道具、互動點和取景則查 `culture.js`。以真與校史長桌在噴水池前志希樓側的草地，四維道須通行。阿楠在八角亭內側，中心留給取景。
- `map.js` 分開處理地圖標籤、到站點與手繪路網。`rooms.js`、`buildings.js`、`stops.js` 管進出門、回程與乘車。改門口時也要查 `coords.js` 的遷移錨點、`install.js` 的地名和 [導航程式](../../src/systems/culture/nav/)。
- `festival.js`、`venue.js` 管包種茶節攤位與導引位置。一般居民與活動開場狀態都要看，避免同點疊人。
- 正式帳號與訪客沿用既有存檔鍵。舊檔續玩時保留任務、裝備與衣櫃，包含山上在內的舊站位一律從正門重新出發。只有存檔位置帶 `spot.map === 'campus65'` 才還原位置，仍需通過安全站位檢查。詳見 [續玩](../../src/systems/save.js) 與 [雲端快照](../../src/systems/cloud-save/snapshot.js)。無法解析的進度保留原檔，暫停存檔。
- 獨立預覽的 `storage.js` 使用 `nccu100.campus65.` 前綴，同源首次讀取時複製本機訪客的 `playerKeys`，用 `imported` 避免重匯。預覽停用雲端及模擬雲端。驗證遷移用全新瀏覽器環境，不要刪除正式進度。

## 3．座標、碰撞和快速定位

1. `walk/kit.js` 的 `xy` 將圖面控制點轉換為 80% 內部座標。`site.js` 最後執行 `resizeCampus(65)`。獨立試走用 `worldX/worldZ`，整合遊戲用 [coords.js](../../src/campus65/coords.js) 的 `fromBase`、`toBase`。正門面向四維堂為負 Z，右方為正 X。
2. 若模型平面點為 `(u,v)`，則遊戲 `x = (49.89 - u) * 65 / 80`、`z = (-133.7 - v) * 65 / 80`。模型高度乘 `65/80`。已在遊戲尺度的巡走路線、人物身高和相機距離不能重複縮放。`fromLegacy` 用於舊遊戲山下點位，山上和室內保留原座標。
3. 幾何、`wall`、`floor` 和導航終點要同步。碰撞盒輸入全寬及全深，內部存半寬及半深。分層設施保留 `bottom/top`，查下一步地面高度時傳入上一步高度。單看俯視圖容易誤判橋下、棚頂和外梯。
4. 地面問題先拆成「可走範圍、靜態牆、遊戲動態物件、單步落差」四項。下例可在山下的 `?debug` 主控台檢查，最後一行取八角亭內側為樣本。

```js
function probeCampus(u, v, previousY = 0) {
  const g = window.__game;
  const { model, fromBase, canStand } = g.campus65;
  const { x, z } = fromBase(u, v);
  const y = g.heightAt(x, z, null, previousY);
  return { x, z, y, inside: model.within(x, z), wall: model.hit(x, z, .4, y),
    stand: canStand({ x, y, z }, null), delta: y - previousY };
}
probeCampus(14.05, 62.25)
```

[驗收索引](validation/README.md) 有固定視角的主控台範例。普通地面可用 `__game.teleport(x, z)` 移到附近，橋面、階梯和換場要從前一段路真正走進去。移動樹、路燈或車位後，檢查生成順序是否使原先被排除的樹重新出現。

## 4．重跑檢查

從根目錄執行。只檢查模型時保留 `--verify`，省略它會重寫獨立試走頁。Chrome 與 Playwright 的 Chromium 二選一。下面用已安裝的 Chrome，若只安裝 Playwright 瀏覽器，先跑 `npx playwright install chromium` 並移除 `PLAYWRIGHT_CHANNEL=chrome`。

```sh
npm run check
node --test scripts/campus65-migration.test.mjs
(cd optional-not-integrated/campus65/model && node walk/build.cjs --verify)
npm test
npm run build
npm run build:campus65
unset BASELINE ONLY_MOBILE ONLY_DESKTOP
PLAYWRIGHT_CHANNEL=chrome npm run smoke:production
PLAYWRIGHT_CHANNEL=chrome node scripts/cloud-google-smoke.mjs --production
PLAYWRIGHT_CHANNEL=chrome npm run smoke:campus65
PLAYWRIGHT_CHANNEL=chrome node scripts/campus65-aerial.mjs daonanRight daonanStair macInfo macJi badeDorm eastLaw
```

- [模型檢查](model/walk/check.js) 在交接版本讀入 47 個場址、231 個白模分塊。101 塊完全相符、11 塊抬高底面、8 塊已知調整、111 塊獨立建模。另檢查 72 個站位、3,095 段模型碰撞牆、5,000 個碰撞比對點、43 條步道中心線共 23,311 點、4 條主要車道中心線共 14,449 點，以及 187 輛機車與周邊障礙。數量是基準，新增模型後會變動。
- [整合測試](../../scripts/campus65-smoke.mjs) 自行啟動本機伺服器，檢查桌機、手機模擬、校門和橋上下層、集英樓階梯、東側及法學院、機車場、室內外往返、存檔和活動。居民 18 位，其中巡走 13 位，取樣 1,474 點。另查以真和四維道路口 741 點。正式版輸出至 `test-results/campus65-production/`，預覽版輸出至 `test-results/campus65/`。
- [定點截圖](../../scripts/campus65-aerial.mjs) 用內建名稱選角度，輸出至 `test-results/aerial/`，可用 `AERIAL_DIR` 分開保存兩版。與步行測試依序執行，避免搶用 GPU。結果僅為該次視角的呼叫與面數，不能換算真機幀率。
- [48 個目的地](validation/routes.csv) 是 v2.43 預覽版從正門出發的額外量測，正式版另補回大智樓側階梯，並非以上 smoke 每次重算的清單。行政站要等公車離站，渡賢橋要另查自動換場，達賢公車站終點偏差約 0.55 公尺。

## 5．資料來源及後續優先順序

- 查 [白模來源](mass/README.md)、[街景紀錄](model/街景對照.md)、[街景入口](site/street65.html) 及 [地坪調查](paving/README.md)。舊空照用來看建築、層次和方向。現有地坪與操場不要依舊空照回退。街景有年份、遮擋和位置誤差，白模無法提供窗格、招牌或精確進門高度。
- 建置用的 `base.json`、`zhinan.json`、`foothills.json` 已隨分支保存。只有重算街廓才在 `model/walk/` 跑 `node zhinan-blocks.mjs`，它會讀取 `mass/data.json`、`mass/outer.json` 及原版街區並改寫資料。重算山坡才需外部臺北市 20 公尺 DEM 壓縮檔與 `foothills.py`。這個解析度無法量測個別階梯或精確堤頂高程。
- 道南橋與機車場實拍參照「散步政大」第一段約 02:48 至 04:24。檔案未附。可先依 `daonanCurb → daonanRight → daonanEntry → daonanCross → daonanFork → daonanStair → daonanTrees → daonanDoor` 對看遊戲視角。車數、坡度、池岸及路寬按比例推估，機車為靜態模型，側門內梯僅有外觀。
- **建議先驗證**手機真機觸控、長時間行走、記憶體和幀率。手機模擬用過鍵盤移動。再逐條玩完任務，重測變換天候、活動開關、跨區回程及存讀檔。通行抽測未窮舉所有樹冠、裝飾、車道邊緣或動態時刻。
- **若準備合併**，先依儲存庫規範檢視與最新主線的差異、共用模式及版本號。一般建置仍有大型檔案警告。`npm run check` 提醒原版 downhill 跨圖遠景可能過期，這次未重烘。另查 [遠景說明](../../src/world/far/README.md) 再決定是否更新，避免把原版快取當作 Campus65 幾何來源。改美術或山上地圖前分別讀 [美術規範](../../docs/art-style.md) 及 [山上說明](../../src/world/buildings/uphill-campus/README.md)。

## 6．追查提交

以 `git log --reverse --oneline 598d764..HEAD` 查完整順序，以 `git diff --stat 598d764..HEAD` 查整份差異。下列為便於二分排查的節點。

| 提交 | 功能 |
|---|---|
| `05bef0f`、`987dab2` | 白模、試走、地坪、樹冠與街景基礎 |
| `046c53d`、`573ce0a`、`c47c00d` | 整合版入口、交通、存檔、橋樑、導航及包種茶節 |
| `92a367d`、`616a95f`、`0b77e2d` | 商院、研究、學思、資訊、綜院及運動區外觀 |
| `5ddddfe`、`583e1c0`、`4d1e5d0`、`fd97917` | 河堤、山上遠景、指南路兩側、麥側、集英、東側與莊敬宿舍 |
| `c5eef96`、`cc07744` | NPC、任務攤位、巡走與以真 |
| `2ad7e1f`、`a167b0e` | 道南橋涵洞、抽水站、停車與實拍動線 |
| `471abc4` | 山下全區 24 組動線、植栽、階梯、碰撞及阿楠修正 |
