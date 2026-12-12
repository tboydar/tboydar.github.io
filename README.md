# tboydar · 工程作品與技術筆記

[開啟作品集](https://tboydar.github.io/) · [GitHub 專案列表](https://github.com/tboydar?tab=repositories)

這個網站收錄互動式工程案例、開發工具和繁體中文技術筆記。兩個案例都使用虛構資料，可以在瀏覽器裡切換角色、重播事件。

- [能源 SaaS 研發管理中心](https://github.com/tboydar/energy-saas-rd-hub) — 從資料管線追蹤到團隊分工與事件處理。
- [稜川金融系統整合中心](https://github.com/tboydar/fin-internal-systems-hub) — 從跨系統對帳演練月結前的異常處理。

## 維護首頁

[首頁與樣式](index.html) 使用原生 HTML 和 CSS。預覽時在專案目錄執行下列指令，然後開啟 <http://127.0.0.1:8000/>。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

作品截圖取自各專案的公開版本。各展示站由自己的 repo 發布，預覽首頁時需要連網才能開啟展示。

## 研究索引

[開啟研究索引](https://tboydar.github.io/library/) · [訂單對帳練習](https://tboydar.github.io/library/?case=orders) · [搜尋排序的三個專案](https://tboydar.github.io/library/?list=ranking#directory)

2026 年 12 月 13 日收錄 389 個公開專案，含 70 個非 Fork 和 319 個 Fork。六組練習各串連三個專案。選擇題目、改變一個條件，再沿著導讀回到程式與資料核對結果。搜尋可組合語言、主題與關鍵字。分享清單時，網址會包含輸入的搜尋詞。

### 資料如何整理

[導讀資料](library/catalog.json) 只收錄公開資訊和繁體中文研讀筆記。每一筆用 GitHub 專案名稱識別，分類沿用 GitHub 的 Fork 欄位，主要語言與主題為整理時的快照。資料檔隨網站發布，瀏覽器搜尋時不需要呼叫 GitHub API。

- **研讀位置** 對應查閱的 commit 和檔案、目錄或 README 行號。**專案筆記** 指向更新後的文件，兩者可能對應不同的版本。本網站自身的目錄連回持續更新的分支。
- **延伸閱讀** 包括規格、論文與專案文件。舊版範例與現行規格可能有落差，請對照各篇標示的版本。上游發行日期取自 GitHub Release，採用 UTC 日期。沒有列出版本時，不能據此判定上游停止維護。
- 部分歷史資料只記錄背景與使用限制。收錄不代表已執行、通過安全審查或取得轉載授權。

### 更新及驗收

1. 在資料檔的 entries 陣列新增或修改單筆資料。確認名稱唯一、筆記能在指定版本核對、外部引用連到發布單位。保留舊的研讀位置，除非已重讀新版並修訂筆記。
2. 若變更收錄數或日期，同步更新本頁與[索引頁](library/index.html)的靜態文字。若改動題目，檢查[互動程式](library/app.js)中六組專案名稱與計算情境。
3. 啟動上述本機伺服器，開啟 <http://127.0.0.1:8000/library/>。確認排序範例取消第二次命中後 B 領先，訂單彙總後由 690 元回到 345 元。逐題開啟相關清單，每組應有三篇。
4. 輸入 RRF 並選 TypeScript，確認能找到 hono-rag-agent-demo。重開清單連結，核對條件均保留。清除條件後確認總數恢復，並用窄螢幕及鍵盤驗收。
5. 在儲存庫根目錄執行 `python3 _checks/catalog.py`。檢查程式會比對筆數、名稱、主題、引用位置與六組清單的專案，無須網路。

## 雙語查證範例

[撰文者就是技能作者嗎？](https://github.com/tboydar/ai-agent-practitioners/blob/9df675c91a4e61b4781c0b0d6fdad4ebf2c82a40/wiki/topics/skill-creator.md) 對照文章、市集資訊檔和技能定義，區分可證明的角色。接著用虛構收據試算小計、折抵和應付金額，檢查摘要是否憑空填入資料。此練習只提供驗收條件，沒有宣稱任何模型已通過測試。
