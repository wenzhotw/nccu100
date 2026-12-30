# 山下校區白模與原遊戲疊圖

先開啟 [白模檢視器](../site/white.html)，選「四維道」→「俯視」→「疊圖」，再勾選「道路軸線」。實線是從圖資量出的方位，虛線是原遊戲經單次對準後的位置。四維道廣場段與八德道西段的實際擬合方向只差約 0.11°，原遊戲中四維道廣場段對準後仍偏約 10.32°。可改用「拉簾比較」查看沿街各棟應移動的方向。

- [逐棟平面比對](../site/shapes.html) 先把兩邊投影移至同一重心，再做等面積與每 2° 旋轉比對。40 處有可比較的原版輪廓，8 處須人工判讀。評估 9 處保留、26 處局改、11 處重建、2 處待查，僅供決定造型可否沿用。門向、位置、尺寸及內院仍要分別確認。
- 兩頁可離線開啟。3D 檢視器需要 WebGL。左鍵旋轉、右鍵平移、滾輪縮放。遊戲圖層在首次比較時才建立。頁面沒有讀寫正式版存檔。
- 這是以實際公尺製作的前期研究。對照基準為 NCCU100 v2.41.0 的 `6a9f6b6`，包含校園與校外合計 48 處主索引。後來的 65% 校園試走版移除了校外 B43，另有街景修訂。此處保留原始評估與當時的疑點。
- 右側「空照」及「電子圖」另開國土測繪中心檢視中心點的原圖，點擊才需連線。[圖磚索引](圖磚索引.csv) 列出同一套 56 個位置及兩層 WMTS 網址，第三方服務可能更新或停用。離線平面圖由 `land.js` 繪製，交接檔不含圖磚快取、實拍影像、私人影片或截圖。

## 給建模與地圖團隊

|使用情境|檔案|範圍|
|---|---|---|
|整體檢視|[NCCU-Lower.glb](NCCU-Lower.glb)|校園、沿街建築和拆前外舍同場，含自繪地面|
|分年代檢視|[NCCU-2025.glb](NCCU-2025.glb)|校園與沿街模型，關閉歷史外舍|
|單獨疊加|[Dorm-2022.glb](Dorm-2022.glb)|C64 四舍、C65 五舍、C66 六至八舍，合計 35 個分塊。可與 2025 版同原點疊合|
|街區編輯|[District-2025.glb](District-2025.glb)|指南路與萬壽路周邊 614 個分塊及推估立面。整體模型已含此區，避免重複載入|

GLB 以公尺為單位，+X 往東、+Y 向上、−Z 往北。四個檔案同原點，無須平移。原點為 GoogleMapsCompatible 第 18 級第 112272 列、第 219601 欄的西北角，約東經 121.576080322°、北緯 24.986058021°。

- [校園資料](data.json) 包含 232 個校園分塊、遊戲投影與道路取樣。平面點 `[u,v]` 對應 `X = (u − 768) × mpp`、`Z = (v − 512) × mpp`，每像素約 0.541273 公尺。高度直接用 `base`、`h`。道路方向自正東順時針算，180° 等價。
- [街廓資料](outer.json) 含 24 條估算路線、175 個公開主線門牌與 162 段門面。門面以相鄰門牌投影中點估分，無法推定實際分租、商店家數或營業狀態。指南路二段 68 號、萬壽路 6、34、36 號未指派量體。
- [逐棟評估](逐棟評估.csv)、[形狀診斷](平面形狀診斷.csv)、[道路對位](道路對位.csv)、[街廓與歷史量體](街廓與歷史量體.csv)、[門牌與面寬](門牌與面寬.csv) 可直接匯入試算表。
- 使用 GIS 時載入 [校園量體](校園量體.geojson)、[道路軸線](道路軸線.geojson)、[遊戲對位](遊戲對位.geojson)、[街廓與歷史量體](街廓與歷史量體.geojson) 及 [門牌與道路](門牌與道路.geojson)。座標為 WGS84 經度、緯度。高度另存於屬性欄。
- 對準基點選校園大道與八德道西段交點。以八德道西段 184 遊戲單位對 243.93 公尺，一次旋轉、平移與縮放全區。個別地標差距不等於必須平移的向量。

## 重建與查核

從遊戲專案根目錄執行。檢視及驗證成品不必安裝 Python 或原生繪圖套件。重建 HTML 需要專案鎖定版本的 Three.js、esbuild 與遊戲原始碼，先按專案說明安裝相依套件。

```sh
node optional-not-integrated/campus65/mass/build.cjs
node optional-not-integrated/campus65/mass/verify.cjs
```

`build.cjs` 僅寫入同層交接目錄下的 `site/white.html`。若白模目錄獨立放置，可把環境變數 `NCCU` 指向遊戲專案根目錄。有其他版本的原始碼時，重建會取得該版遊戲模型，舊投影及原始地標資料仍維持本次基準。需要相同比較結果時請用基點版本。

只有重新匯出 GLB 時才需要 `@napi-rs/canvas`。以下為 POSIX shell 範例，額外依賴安裝在暫存目錄，保留專案鎖檔。

```sh
tools_dir="$(mktemp -d)"
npm install --prefix "$tools_dir" --no-save --package-lock=false @napi-rs/canvas@0.1.100
NODE_PATH="$tools_dir/node_modules" node optional-not-integrated/campus65/mass/build.cjs glb
```

若修改 JSON，先同步更新各建築的 `parts`、`fp`、`shell`、尺寸與引用來源，再重新跑上述兩種匯出。以下兩個腳本從已整理資料產生 CSV、GeoJSON 及 `site/shapes.html`。本次使用 Python 3.12，`wrap.py` 僅用標準庫，`fit.py` 需要 Shapely。

```sh
env_dir="$(mktemp -d)"
python3 -m venv "$env_dir"
"$env_dir/bin/python" -m pip install shapely==2.2.0
"$env_dir/bin/python" optional-not-integrated/campus65/mass/wrap.py
"$env_dir/bin/python" optional-not-integrated/campus65/mass/fit.py
node optional-not-integrated/campus65/mass/verify.cjs
```

檢核會讀回四份 GLB 的所有分塊外框及高度，比對 JSON，核對頁面語法、表格筆數與 GIS 多邊形封閉性。1 毫米容差只檢查數值轉存。實際建物高度、樹位、坡度、地籍線及門口通行仍需現勘。人工判讀和歷史分舍是整理資料的一部分，重建腳本不重新抓取政府資料。

## 來源與限制

1. 臺北市政府都市發展局 [2025 年積木模型](https://www.historygis.udd.gov.taipei/arcgis/rest/services/Hosted/LOD1_2025/SceneServer/layers/0/?f=pjson)、[2022 年積木模型](https://www.historygis.udd.gov.taipei/arcgis/rest/services/Hosted/LOD1_2022/SceneServer/layers/0/?f=pjson) 及[政府網站資料開放宣告](https://udd.gov.taipei/QA/article/ngork7d)。本研究依取樣輪廓與高度重建，36 處主索引引用市府量體或高度。GLB 內地面統一為零高，行政、商院與體育館另參照校史高度，屋頂與附體有估算。
2. 臺北市政府民政局[臺北市門牌資料](https://data.taipei/dataset/detail?id=b7c8e724-1e98-45ee-a0bd-f3840623ed97) 取 2026 年 12 月 2 日資料，保留特定道路公開門牌，無住戶資訊。依[政府資料開放授權條款第 1 版](https://data.gov.tw/license)標註，使用衍生資料請保留來源。成果由本專案整理，機關未替模型精度背書。
3. 內政部國土測繪中心 [PHOTO2 與 EMAP 介接目錄](https://maps.nlsc.gov.tw/S09SOA/pro/Wmts_ajax_list.jsp)及[服務說明](https://maps.nlsc.gov.tw/S09SOA/pro/faq_ajax_list.jsp)。道路與街廓為圖面判讀，圖資標示年份不保證個別拍攝日期。
4. 國立政治大學 [2018 年校圖](https://www.nccu.edu.tw/var/file/0/1000/img/7/107nccucampumap.pdf#page=1)、[2020 年校圖](https://www.nccu.edu.tw/var/file/0/1000/img/7/215315062.pdf#page=1)、[外舍舊照及回顧](https://www.nccu.edu.tw/p/406-1000-15510%2Cr17.php?Lang=zh-tw)、[拆除紀錄](https://www.nccu.edu.tw/p/404-1000-18944.php?Lang=zh-tw) 與 [八德道整修公告](https://www.nccu.edu.tw/p/406-1000-24936,r206.php?Lang=zh-tw)。舊校圖將六至八舍合列，翼別分界待原圖核實。八德道標示為規劃概位。
5. NCCU100 的山下地形、建築及比較圖層依原專案條款使用。離線頁嵌入 [Three.js MIT 授權文字](THREE-LICENSE.txt)。政府資料授權僅適用於相應資料。
