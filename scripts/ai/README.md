# 山下校園與攤位的查詢和檢查

在專案根目錄執行。先用 `--brief` 查位置，放在查詢詞前後都可以。拿掉 `--brief` 看完整結果。

```sh
npm run --silent ai:find -- --brief B23 柱
npm run --silent ai:find -- D26 第1題 --brief
```

只讀查到的段落，`base.json` 一棟一行。建築位置和外觀以實際生效的建模程式為準。查詢會標示本次建模觀察到的共用函式與其他使用者，單棟標示也只代表本次觀察範圍。

精簡模式在共用檔只列出本棟的繪製行、上一行註解或函式宣告。若無法確認命中，可移除 `--brief` 看附近程式碼，再核對是否屬於目標建築。

## 依改動選一種檢查

```sh
npm run --silent ai:check -- --same     # 純拆檔，模型應保持相同，不帶目標
npm run --silent ai:check -- B23        # 改大勇樓，只有這棟應有變化
npm run --silent ai:check -- D26 第1題  # 只改日文系進階第一題的解說
```

- 拆檔和改內容分開提交。預設從目前分支與 `origin/main` 的分岔點比起，找不到就依序嘗試本機 `main` 的分岔點、`HEAD`。若已提交拆檔，接著改柱子但還沒提交，用 `npm run --silent ai:check -- B23 --base HEAD` 只比未提交的變更。已提交的修改要指定更早的基準。
- `D26` 允許整攤修改。只改既有解說時加 `第1題` 或 `--question 1`，從 1 起算。`text` 必須實質改變，可同步調整同題的 `trace.quote`。只改引文、改錯題或混改其他欄位都會失敗。
- 模型來源變動會重建快取，時間依機器而異。只改攤位內容可略過建模。開 PR 前仍要跑 `npm run check`、`npm test`、`npm run build` 和 `npm run smoke:production`。

## 看懂結果

| 開頭 | 意思 |
|---|---|
| `PASS` | 檢查範圍內通過，列出哪些建築有變 |
| `FAIL` | 可能改到別棟、未生效、碰撞沒跟上、牆面對錯、題號重複或引文不符 |
| `PARTIAL` | 仍有檔案未檢查，依提示補跑 |
| `ERROR`、`UNKNOWN` | 模型建不起來，或名稱對不到單一目標 |

遇到 `PARTIAL` 或失敗時，依輸出路徑開啟 `test-results/ai/runs/` 下的當次日誌。「幾何」計算形狀或位置有變的零件，「外觀」包含顏色、貼圖或招牌文字，「碰撞」指會擋人的牆。

## 檢查不到的事

- 碰撞檢查只追蹤原本與碰撞同中心的零件，依建築、分區、幾何指紋與高度比對移動。新建物件、偏心碰撞與尺寸是否合適仍要實際試走。
- 畫面好不好看、貼圖在遊戲裡的樣子。請另外截圖或實際開遊戲。
- `src/` 裡的 NPC、任務、鏡頭、室內與山上校區。
- 導航與走路路線。用 `(cd optional-not-integrated/campus65/model && node walk/build.cjs --verify)`。

## 檔案

`model.mjs` 離線建模並記下每個零件由哪一行畫出，`compare.mjs` 比對，`content.mjs` 檢查攤位內容，`names.mjs` 解析名稱，`format-base.mjs` 把 `base.json` 排成一棟一行。結果放 `test-results/ai/`，可以隨時刪除，不會進遊戲。
