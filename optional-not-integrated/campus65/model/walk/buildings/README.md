# 山下校園的單棟外觀

按修改需求拆檔，建議一次一至三棟，依改動範圍調整。先在專案根目錄跑 `npm run --silent ai:find -- --brief B23 柱`，拿掉 `--brief` 看完整結果。位置、輪廓和高度先查 `../base.json` 對應的那一行，實際位置以生效的建模程式為準。

資料夾以 `base.json` 的 `id` 命名。單棟不匯入別棟，不寫死校園座標。西區共用工具放 `../west-kit.js`。

- `index.js` 建立外觀，由 `west-detail.js` 等分派檔呼叫。
- `faces.js` 定義立面名稱對應的牆段，其他檔案只用名稱。
- 依部位拆出 `entrance.js` 等檔案，外觀和碰撞共用定位參數。

純拆檔先跑 `npm run --silent ai:check -- --same`，不帶建築名稱，確認模型不變後單獨提交。再改外觀，提交前以對應目標檢查，例如 `npm run --silent ai:check -- B23 --base HEAD`。遇到 `PARTIAL` 或失敗，查 `test-results/ai/runs/` 的當次日誌，依[檢查說明](../../../../../scripts/ai/README.md)補跑驗證。
