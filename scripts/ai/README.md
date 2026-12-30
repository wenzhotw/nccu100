# 改山下校園與攤位前先看這頁

兩個指令就夠用，都在專案根目錄執行。

```sh
npm run --silent ai:find -- 大勇樓        # 該改哪個檔案哪一段
npm run --silent ai:check -- 大勇樓       # 改完檢查，只准大勇樓有變
```

## 流程

1. 用 `ai:find` 找位置。加關鍵字可以縮小範圍，例如 `ai:find -- 大勇樓 柱`、`ai:find -- D26 第1題`。
2. 只讀它列出的檔案段落。`base.json` 一棟一行，不要整份讀。
3. 改完跑 `ai:check`。第一次約 15 秒，之後約 7 秒；只改攤位內容不到 1 秒。
4. 開 PR 前再跑完整的 `npm test`、`npm run build`、`npm run smoke:production`。

## 看懂結果

| 開頭 | 意思 |
|---|---|
| `PASS` | 檢查過的部分沒問題，並列出哪幾棟有變 |
| `FAIL` | 有問題：動到別棟、改了沒生效、碰撞沒跟上、牆面對錯、題號重複、引文不符 |
| `PARTIAL` | 還有檔案不在檢查範圍，照提示補跑 |
| `ERROR`、`UNKNOWN` | 模型建不起來，或名稱對不到單一目標 |

「幾何」是形狀或位置有變的零件數，「外觀」是顏色、貼圖或招牌文字，「碰撞」是會擋人的牆。重構時用 `ai:check -- --same`，模型有任何改變就失敗。和其他版本比用 `--base HEAD`。

## 檢查不到的事

- 畫面好不好看、貼圖在遊戲裡的樣子。請另外截圖或實際開遊戲。
- `src/` 裡的 NPC、任務、鏡頭、室內與山上校區。
- 導航與走路路線。用 `(cd optional-not-integrated/campus65/model && node walk/build.cjs --verify)`。

## 檔案

`model.mjs` 離線建模並記下每個零件由哪一行畫出，`compare.mjs` 比對，`content.mjs` 檢查攤位內容，`names.mjs` 解析名稱，`format-base.mjs` 把 `base.json` 排成一棟一行。結果放 `test-results/ai/`，可以隨時刪除，不會進遊戲。
