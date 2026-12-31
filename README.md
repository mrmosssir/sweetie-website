# SuShop 電商網站前端（sweetie-website）

SuShop 烘焙手作甜點電商 Demo 前端專案，採用 Vue 3、TypeScript、Vite 與 Tailwind CSS v4 打造，包含完整的顧客購物／結帳／模擬付款流程與管理員後台營運介面。

> 後端 API 專案：`suto-e-shop-api`（Go + Cloud Firestore + Firebase Auth）

## 功能與頁面架構

### 顧客前台
- **首頁（`/`）**：廣告輪播、商品分類直連、熱門商品與新品上市展示。
- **全部商品（`/shop`）**：關鍵字搜尋、商品分類頁籤篩選、價格排序（低到高／高到低）與分頁瀏覽。
- **商品詳情（`/product/:id`）**：商品規格與即時庫存狀態、加入購物車與收藏。
- **購物車與收藏抽屜（`/cart`）**：即時數量增減、小計計算、Navbar 收藏清單抽屜。
- **結帳流程（`/order`）**：三卡片結構（聯絡資訊／門市自取或宅配地址／付款方式）、優惠碼即時驗證與折抵、滿 `$1,000` 免運進度提示。
- **Demo 模擬線上付款（`/order/pay/:id`）**：模擬信用卡／模擬 LINE Pay 切換，可體驗付款成功、付款失敗重試與稍後付款流程（不傳送或儲存真實卡號）。
- **訂單進度查詢（`/order/history`）**：透過訂單編號＋下單信箱查詢遮罩後的收件、付款、折扣與運費明細，待付款訂單可直接導向模擬付款頁。

### 後台管理（需 Firebase 管理員權限）
- **管理員登入（`/login`）**：支援 Email／密碼與 Google 帳號登入，進入後台前驗證 Firebase `admin` Custom Claim。
- **營運總覽儀表板（`/admin`）**：本月營收摘要、訂單履約率量表、近 6 個月營收趨勢圖、熱銷 Top 5 與低庫存警示切換清單、最新訂單動態。
- **商品管理（`/admin/products`）**：雙欄編輯視窗、分類下拉選單同步、圖片上傳與上／下架狀態管理。
- **類別與廣告管理（`/admin/category`、`/admin/advertise`）**：分類與首頁輪播廣告維護。
- **訂單管理（`/admin/orders`）**：狀態篩選膠囊列、精簡列表與側邊滑出「訂單詳情抽屜」（顯示解密後聯絡配送資訊、明細與取消自動回補庫存提示）。
- **優惠券管理（`/admin/coupons`）**：折數、到期日與啟用狀態管理。

## 使用技術

- **核心框架**：Vue 3（`<script setup lang="ts">`）、TypeScript、Vue Router 5、Pinia 3
- **建置與樣式**：Vite 7、Tailwind CSS v4
- **表單與介面**：VeeValidate 4、Embla Carousel、Vue Datepicker、FontAwesome 7
- **串接服務**：Axios、Firebase Auth、ImageKit

## 環境變數設定

於專案根目錄建立 `.env`（或 `.env.local`），填入以下設定：

```env
VITE_API_PATH=<後端 API 網址>
VITE_IMAGE_KIT_URL_ENDPOINT=<ImageKit URL Endpoint>

VITE_FIREBASE_API_KEY=<Firebase API Key>
VITE_FIREBASE_AUTH_DOMAIN=<Firebase Auth Domain>
VITE_FIREBASE_PROJECT_ID=<Firebase Project ID>
VITE_FIREBASE_STORAGE_BUCKET=<Firebase Storage Bucket>
VITE_FIREBASE_MESSAGING_SENDER_ID=<Firebase Messaging Sender ID>
VITE_FIREBASE_APP_ID=<Firebase App ID>
```

## 開發與建置指令

```bash
# 安裝依賴
npm install

# 啟動本地開發伺服器
npm run dev

# TypeScript 型別檢查
npx vue-tsc --noEmit

# 建置正式版
npm run build

# 預覽建置結果
npm run serve

# 執行 ESLint 檢查與自動修正
npm run lint

# 分析打包體積
npm run analyze
```

---

## 待實作功能擴充（Roadmap）

以下為規劃中、尚未於前端實作的進階電商功能：

- [ ] **SEO、社群分享與品牌資訊頁**：
  - 動態頁面 `<title>`、Meta Description、Open Graph 標籤（分享商品連結至 LINE／FB／IG 顯示縮圖與簡介）、商品 JSON-LD 結構化資料、`robots.txt` 與 `sitemap.xml`。
  - 品牌靜態頁：關於我們、配送與保存說明、退換貨政策、常見問題（FAQ）、隱私權條款（補齊 Footer 內頁連結）。
- [ ] **後台訂單匯出 CSV／Excel**：於訂單管理頁新增依目前篩選條件匯出報表的操作介面。
- [ ] **顧客會員中心**：
  - 一般會員登入／註冊流程（與後台管理員分流）。
  - 會員專屬「我的訂單歷史」、跨裝置雲端購物車／收藏同步、常用收件資料管理。
- [ ] **商品進階展示與真實評價介面**：
  - 商品詳情多圖相簿輪播，以及後台商品多圖上傳與排序管理。
  - 商品規格／SKU 選擇器（尺寸、口味切換與獨立價格／庫存顯示）。
  - 顧客完成訂單後評分與留言表單、商品頁真實評價列表。
- [ ] **結帳體驗細化與防機器人**：
  - 門市自取預約日期／時段選擇器（以及超商門市選擇介面）。
  - 結帳送出前整合 Cloudflare Turnstile 驗證元件防範惡意灌單。
- [ ] **前端自動化測試**：補齊購物車計算、優惠碼試算、結帳表單驗證與模擬付款流程的 Vitest 單元測試與 Playwright E2E 測試。
