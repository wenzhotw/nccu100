# 法學院到教育學院照片街區

負責人：@Frankfangcode。認領與共用檔案調整範圍：[Issue #20](https://github.com/wenzhotw/nccu100/issues/20)。

依使用者提供的沿路照片與已確認的 Godot 場景轉出，保留法學院 (-110, -78)、游泳館、莊敬宿舍與候車亭、幼兒園、莊敬九舍、井塘樓、社資中心、李園及鳳凰林。尺寸是照片推估，並非測量模型。

`district.json` 由 `godot-campus/tools/export_web_district.gd` 讀取儲存的 `photo_architecture.tscn` 產生。轉出須使用有渲染裝置的 Godot（不可加 `--headless`），在 `--` 後傳入 JSON 的絕對路徑。來源場景不會被修改。JSON 包含實例矩陣、碰撞、坡道、招牌與地圖入口。

轉出後執行 `python scripts/style-photo-district.py`，把透明葉片簡化成原網頁風格的低多邊形樹冠。此步驟可重複執行；幾何由 12,487 個實例減為 5,269 個。建築、樹木與道路共用 `render/kit.js` 的 `toon()` 材質、GRAD 光照和輪廓光；草地與原校園同色，不載入寫實表面貼圖。模型透過 InstancedMesh 載入。

照片原檔及人物影像不包含在網頁資產。網頁以共享設定停用舊法學院、游泳館，並移除四處舊預定地及區域內的舊植栽，避免重疊。原建築模組仍保留，可供後續比對。已同步大地圖、小地圖與角色邊界，納入井塘樓及社資中心；首頁和校門起點維持原本流程。

入口為專案根目錄 `index.html`，需用 Vite 啟動或編譯後部署。新增的街區自動由建築載入器掛入，不需要把模型塞進 HTML。

## 法學院、游泳館改回原模組（2026-10-12）

使用者比對照片後，法學院和游泳館改回原本的 `law-school`、`swimming-hall` 模組。`district.json` 不動，由 `index.js` 的 `SKIP_GROUPS` 略過 `LawCollege`、`SwimmingPool` 兩個群組（模型、招牌、坡道、預定地，以及落在它們範圍內的碰撞）；`photo-district.js` 的 `replacedBuildings` 改成空集合。鳳凰林原本落在原版法學院東端裡面，整組往北挪 15 公尺，放在法學院和四維道步道之間。其他建築照舊。


## v2.20 調整（在 index.js 過濾，district.json 沒有改）

- 側門直通濟賢橋的路改由 `terrain/outer-roads.js` 畫，街區原本錯開的南北向路與整片萊姆綠草地不畫。
- 莊敬九舍往南挪 17.4 公尺，不再壓在馬路上；東西兩面重疊的窗戶只留一組，窗框改淺色。
- 宿舍牆外懸空的橘色水管（轉檔殘留）不畫；樹改用全校共用的 `tree()`。

## v2.21 調整

- 靠四維道的灰樓在地圖上改叫「莊敬一舍」（Google 地圖標示）；指南路旁的內舍群另外做在 `zhuangjing-inner`。
