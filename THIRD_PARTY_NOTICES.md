# 第三方素材與授權

蓋亞造界使用了下列第三方素材。這些素材依各自的授權，不適用本專案 [LICENSE.md](LICENSE.md) 的條款。新增任何外部素材時，請同時更新這份清單。

盤點日期：2027 年 1 月 2 日（v2.52）

## 一、遊戲中使用

| 素材 | 用在哪裡 | 權利人 | 授權 |
| --- | --- | --- | --- |
| three.js 0.149.0 | 3D 引擎 | three.js authors | MIT，全文見文末 |
| OpenStreetMap 地圖資料 | 山上校區的道路與建築輪廓（`src/world/buildings/uphill-campus/data/layout.json`）、達賢圖書館區的輪廓（`src/world/buildings/dah-hsian/site-data.js`）、貓空纜車走線（`src/world/environment/mountains-data.js`）。山下主地圖沒有使用 | © OpenStreetMap 貢獻者 | [ODbL 1.0](https://www.openstreetmap.org/copyright) |
| OpenTopoMap 等高線與標高 | `src/world/environment/mountains-data.js` 的山形 | © OpenTopoMap | CC BY-SA |
| 臺北市 2022、2025 年積木模型（建物量體與高度） | 山下校區主地圖的建築輪廓與高度參考，見 `optional-not-integrated/campus65/mass/README.md` | 臺北市政府都市發展局 | [政府網站資料開放宣告](https://udd.gov.taipei/QA/article/ngork7d) |
| Daonan Ink（正風毛筆字體的 193 字子集，已改名） | `src/world/buildings/library/daonan.woff2` | KouzanAoyagi；© 2020 Chun yu Yao | SIL OFL 1.1，全文在字型檔內 |
| Alfa Slab One、M PLUS Rounded 1c、Noto Sans TC | 介面文字，由 Google Fonts 載入 | 各字型作者 | SIL OFL 1.1 |
| Google 標誌 | `src/ui/cloud-save/google.svg`，登入按鈕 | Google LLC | 依 Google 品牌規範使用 |

從 OpenStreetMap 與 OpenTopoMap 改作的資料檔，依原授權條件提供，不受「保留所有權利」限制。

## 二、在專案裡，但預設遊戲不載入

| 素材 | 位置 | 狀態 |
| --- | --- | --- |
| 標準人形模型 | `src/actors/std-humanoid/humanoid.glb`，網址加 `?newplayer` 或 `?campuslook` 才載入 | 以 Tripo 免費版生成後修改。**授權待確認，確認前不要用在正式內容或商業合作** |
| 臺北市門牌資料 | `optional-not-integrated/campus65/mass/` | 臺北市政府民政局，依[政府資料開放授權條款第 1 版](https://data.gov.tw/license)使用 |
| three.js | `optional-not-integrated/campus65/` | MIT，授權文字已附在資料夾內 |

## 三、只供參考，沒有授權給任何人

- `src/world/buildings/*/photos/` 與 `docs/reference/` 的照片、平面圖、地圖與截圖，包括 Google Earth 截圖和政大官方校區地圖。權利屬於原作者。
- OpenNCCU 3D 地圖：部分建築參考其位置、量體與配色，模型本身沒有放進專案。

## three.js 授權全文

```
The MIT License

Copyright © 2010-2023 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```
