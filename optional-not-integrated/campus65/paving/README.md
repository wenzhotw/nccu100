# 四維道與行政大樓前庭地坪對照

以 NCCU100《蓋亞造界》2.41.0（`6a9f6b6`）的校舍、道路和鏡位為基準，單獨比較地磚、座階和行人空間。這是山下校區重建前的第一階段試作。畫面仍沿用當時遊戲中傾斜的四維道。後續空照校正和 65% 試走版另案處理。

## 開啟和比較

下載 [site/index.html](site/index.html)，以支援 WebGL 的瀏覽器直接開啟。模型與預覽均可離線使用，查看外部資料才需連網。GitHub 原始碼頁面不會直接執行模型。

- 選「對照」或按 C，拖曳圓鈕。左側是遊戲舊景，右側是改造模擬。
- 按 1 至 8 切換視角，拖曳旋轉、滾輪縮放、右鍵平移，按 R 重設當前視角。
- 「預覽」用模型即時繪製前庭、座階與鳥瞰。「依據」列出設計來源，旁邊可查看五組鋪面配比。相機按鈕可匯出目前視角的 JPG。

## 判讀依據與時序

[校方 2026 年 4 月說明會](https://www.nccu.edu.tw/p/406-1000-22519,r17.php?Lang=zh-tw)說明改善濕滑鋪面、整理步行路線和綠帶的方向。[基本設計簡報](https://drive.google.com/file/d/1yxnJW8HQuDjwvmvMMyYY67PWVhAa982H/view?usp=sharing)第 19、20 頁可比較整修前與規劃配置。[12 月 24 日分區公告](https://www.nccu.edu.tw/p/406-1000-24936,r206.php?Lang=zh-tw)另列八德道工程。這個模型沒有模擬整條八德道的完工狀態。

| 區域 | 畫面採用的依據與限制 |
|---|---|
| 行政大樓前庭 | 依簡報第 8 頁與[現場影片 15:18](https://www.youtube.com/watch?v=oooZb-t85Ds&t=918s)呈現三層座階、分開的木坐板、桌椅與通行階梯。座階高度、樹位及坡度為估算。 |
| 四維道與中圖 | 對照[近中圖段 12:51](https://www.youtube.com/watch?v=oooZb-t85Ds&t=771s)、[鋪面 22:33](https://www.youtube.com/watch?v=Z-bKkN64WSo&t=1353s)和[新舊接面 24:05](https://www.youtube.com/watch?v=Z-bKkN64WSo&t=1445s)。[校方影片 00:43 至 01:06](https://www.youtube.com/watch?v=_LQ9kSZ_5wQ&t=43s)顯示 40 × 40 公分格、中軸往外漸深、十字與菱格。單磚位置依配比重排。 |
| 資訊大樓與羅馬廣場 | 以第 9、11 頁推演平台、草坡及穿越道。高程與路口尺寸仍需依竣工現場核對。 |

## 重新建置

需有原專案的 `src/` 與安裝好的 Node.js 依賴。從專案根目錄執行以下指令。

```sh
npm ci
node optional-not-integrated/campus65/paving/build.cjs
```

若獨立放置，在本目錄以 `CAMPUS=/path/to/nccu100 node build.cjs` 指定基準專案。腳本讀取舊版模型，透過 esbuild 在記憶體標記整修前構件，將 `model/` 和 `template.html` 打包為 `site/index.html`。若原遊戲已改寫前庭或車道模組，請指定前述基準版本。這份試作不會調整正式遊戲入口、NPC、任務或存檔。

分享版僅包含程式繪製的場景與公開來源連結，未附現場原照、影片影格或簡報圖檔。對照模式每次重繪需繪製兩種場景，較單一模式耗用顯示資源。
