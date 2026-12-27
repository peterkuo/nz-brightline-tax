# nz-brightline-tax 接手紀錄

## 專案定位與地區標記
- **產品名稱**：NZ Bright-line Tax Check（中文：紐西蘭房產 Bright-line 稅檢核）
- **Slug / Repo**：`nz-brightline-tax` / `peterkuo/nz-brightline-tax`（待建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`NZ`**（公開清單 `webApps` 標記 `data-region="NZ"`）。
- **語系政策**：產品內文 UI 支援 `en`（其餘語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明紐西蘭（NZ）適用地區。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅精確保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）外部白名單連結，並含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs nz-brightline-tax --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs nz-brightline-tax
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **發布狀態**：已完成本機 `git init -b main` 與乾淨提交，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（嚴守單線解耦，不在此對話執行 `gh repo create` 或 `git push`）。
- **預期公開位置**：`peterkuo/nz-brightline-tax`（Public，`main` `/` 根目錄部署 Pages），預期網址 `https://peterkuo.github.io/nz-brightline-tax/`，公開清單須標記 `data-region="NZ"` 與 `Beta`。
- **Local 測試清單**：已透過 `catalog.mjs --add nz-brightline-tax "NZ Bright-line Tax Check"` 登記。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 2 年起訖與閏年邊界、Main Home 3 要件、特殊豁免、2025–2026 NZ 累進邊際稅跨級距驗證、虧損隔離、18 語 `directory-names.json`、雙導流白名單、SW 一致性與孤兒控件檢查）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs nz-brightline-tax --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs nz-brightline-tax`（於 `concurrency-gate` `--max 3` 保護下執行）：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、全部可見按鈕／輸入框中心點未遮擋、手機全控件 `>= 44×44px`、0 溢位、`$27,060` → Main Home `$0` → Reset＋Undo → Safe Date `$0`、`#moreApps` 與 `#share` 僅位於 `<dialog>`、`file://offline.html` 互動正常）：ALL PASS

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規常數依據（2025–2026）：紐西蘭 IRD 自 2024 年 7 月 1 日起施行之 2 年 Bright-line 規則、Main Home Exclusion（>50% 面積、>50% 時間、2 年內不超過兩次且無常態買賣）、繼承／關係財產滾動免稅，以及 2025–2026 紐西蘭個人所得稅邊際稅率級距（10.5% 至 $15,600、17.5% 至 $53,500、30% 至 $78,100、33% 至 $180,000、超過 $180,000 為 39%）。

## 已知限制與下一步
- 本機試算未涵蓋商業／農地特殊分類、複雜信託（trust）或部分土地分割建案之合約起算細節，亦未計入 ACC earner levy。
- 下一步：由 GH 發布員完成遠端建倉、推送、Pages 啟用與 `directory-queue` 投遞；轉正（移除 `Beta`）前可補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T23:57:25.236Z
- **GitHub 儲存庫**：https://github.com/peterkuo/nz-brightline-tax（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/nz-brightline-tax/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs nz-brightline-tax --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
