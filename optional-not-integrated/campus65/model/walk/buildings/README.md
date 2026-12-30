# 一棟一個資料夾

山下正式版的單棟外觀。資料夾名稱和 `base.json` 的 `id` 相同。

- `index.js`：這棟的外觀，由 `west-detail.js` 之類的分派檔呼叫。
- `faces.js`：立面名稱對應到哪幾段外牆。其他檔案只用名稱，不寫邊號。
- 其他檔案：依部位分，例如 `entrance.js`。一棟以一到三個主要檔案為宜。

規則：不匯入別棟，不寫校園座標，共用的東西放 `../west-kit.js`。位置、輪廓、高度改 `../base.json`。

搬新的一棟：建資料夾、在 `custom-faces.js` 加一行，再用 `npm run --silent ai:check -- --same` 確認模型沒變。

改完在專案根目錄跑 `npm run --silent ai:check -- <建築名稱>`。目前搬進來的有大勇樓、大智樓、新聞館、風雩樓，其餘仍在原檔，用 `npm run --silent ai:find -- <建築名稱>` 查。
