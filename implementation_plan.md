# 實作計畫書 (`implementation_plan.md`) — h&w restaurant and bar 形象官網

- **規劃基準文件**：[PRD.md](file:///Users/mingc/Desktop/hw.web/hw-restaurantandbar/PRD.md)（v1.0）
- **專案目標路徑**：`/Users/mingc/Desktop/hw.web/hw-restaurantandbar/`
- **目前階段**：Planning Mode（僅產出架構與規格計畫，**尚未建立任何 HTML / CSS / JS 程式碼**）

---

## 1. 專案多頁檔案目錄結構樹與零框架護欄

### 1.1 規格衝突預警（動工前須拍板）
經比對 `@PRD.md` 與本次規劃指令，發現 **第 2、3 頁檔名與圖片資料夾命名存在以下差異**：
- `@PRD.md` 定義：`menu.html`（精選餐酒）、`space.html`（空間與包場）、`assets/images/`
- 本次指令指定：`team.html`、`services.html`、`img/`

在未獲得你最終確認前（詳見 **第 5 節提問 #1**），以下目錄樹以**零框架純靜態同層結構**呈現，並標註該兩頁的待確認對應關係：

```text
hw-restaurantandbar/
├── .git/
├── .gitattributes
├── PRD.md                  # 產品需求文件（已存在）
├── index.html              # 第 1 頁：首頁（Hero、亮點、餐酒預覽、包場亮點、到店速查）
├── menu.html               # 第 2 頁：精選餐酒（※若嚴格依本次指令字面命名則為 team.html，待確認）
├── space.html              # 第 3 頁：空間與包場（※若嚴格依本次指令字面命名則為 services.html，待確認）
├── contact.html            # 第 4 頁：訂位與聯絡（inline/OpenTable、交通停車、營業時間、須知）
├── style.css               # 全站唯一外部樣式表（:root 變數、Flexbox/Grid、RWD 斷點）
├── script.js               # 全站唯一外部原生腳本（defer 載入、無相依庫）
└── img/                    # 專屬圖片素材目錄（統一收斂自原 PRD 的 assets/images/）
    ├── hero-dining-bar.png
    ├── highlight-sports-screen.png
    ├── dish-european-main.png
    ├── dish-artisan-pizza.png
    ├── dish-appetizer-fried.png
    ├── drink-signature-cocktail.png
    ├── drink-craft-draft.png
    ├── space-1f-bar.png
    ├── space-2f-buyout.png
    └── storefront-alley-night.png
```

### 1.2 嚴格技術棧確認（零框架、無建置工具）
- **絕對禁止且絕不存在以下檔案或工具**：`package.json`、`package-lock.json`、`node_modules/`、`vite.config.*`、`webpack.config.*`、`tailwind.config.*`、`tsconfig.json`，以及任何 `Vue`、`React`、`Angular`、`Svelte`、`Next.js`、`Nuxt`、`Bootstrap`、`jQuery`、`SASS/SCSS`。
- **相對路徑強制規範**：所有 HTML 頁面連結與資源載入一律採用同層相對路徑（`./index.html`、`./style.css`、`./script.js`、`./img/...`），禁止 `/` 根目錄絕對路徑。

---

## 2. 全站色彩計畫、`style.css` `:root` 變數與 RWD 斷點規劃

### 2.1 全站色彩計畫（方案 A：深炭暖珀微醺風）
- **核心 3 色票**：
  - `#16191D`（深炭岩黑）：全站主背景，降低純黑壓迫感，凸顯料理與酒水光澤。
  - `#24211E`（暖濃縮咖啡灰）：卡片、導覽列、試算面板、須知表格與 Modal 容器底色。
  - `#D4943A`（精釀琥珀金）：主要 CTA 按鈕、價格強調、推薦徽章與啟用狀態。
- **對比與禁忌約束**：搭配高對比暖米白文字 `#F5F2EB` 與次要灰 `#B8B2A6`；嚴禁夜店霓虹紫/粉螢光色、嚴禁閃爍干擾動畫、嚴禁卡通插畫。

### 2.2 `style.css` 頂部 `:root` CSS 變數藍圖
```css
:root {
  /* Core 3 Brand Colors */
  --color-bg: #16191D;
  --color-surface: #24211E;
  --color-accent: #D4943A;

  /* Extended Surface & Interactive States */
  --color-surface-elevated: #2D2925;
  --color-accent-hover: #E5A64D;
  --color-accent-soft: rgba(212, 148, 58, 0.14);

  /* Typography & Borders */
  --color-text-primary: #F5F2EB;
  --color-text-muted: #B8B2A6;
  --color-text-on-accent: #16191D;
  --color-border: rgba(245, 242, 235, 0.12);
  --color-danger: #E05A47;

  /* Typography Stack */
  --font-sans: 'Inter', 'Noto Sans TC', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;

  /* Geometry & Spacing */
  --radius-md: 10px;
  --radius-lg: 12px;
  --container-max: 1200px;
  --header-height: 76px;
  --space-xs: 0.5rem;
  --space-sm: 1rem;
  --space-md: 1.5rem;
  --space-lg: 2.5rem;
  --space-xl: 4rem;

  /* Elevation & Motion */
  --shadow-card: 0 10px 28px rgba(0, 0, 0, 0.35);
  --transition-base: 0.2s ease;
}
```

### 2.3 RWD 媒體查詢斷點規劃（Desktop-First CSS Grid & Flexbox）
| 斷點級距 | CSS Media Query | 版面與元件轉換規則 |
| :--- | :--- | :--- |
| **桌機版（預設）** | `> 1024px` | 容器最大寬度 `1200px`；水平導覽列＋右側「立即訂位」CTA；賣點與菜單 Grid 為 **3 欄**；樓層對比、訂位平台、包場試算與表單採 **2 欄**並列 |
| **平板過渡** | `@media (max-width: 1024px)` | 縮小容器左右 padding 與導覽列間距；3 欄卡片 Grid 降為 **2 欄**（`repeat(2, minmax(0, 1fr))`）；包場表單與預點摘要改為上下堆疊或緊湊雙欄 |
| **手機單欄（核心強制）** | `@media (max-width: 768px)` | **全站所有多欄 Grid 強制轉為單欄（`grid-template-columns: 1fr`）**；隱藏桌機橫向連結並顯示漢堡按鈕切換下拉/抽屜導覽選單；菜單細分類列改為可橫向滑動（`overflow-x: auto`）搭配「餐食 / 酒水」群組按鈕；全站按鈕與輸入框高度至少 `44px` |

---

## 3. 四個分頁區塊拆解、跨頁導航架構與 `script.js` 規劃

### 3.1 跨頁共用導航列 (`<header>`) 與 Modal 架構
所有 4 個 HTML 頁面共用完全一致的語意化 `<header>` 與訂位 Modal 結構（僅當前頁連結加上 `aria-current="page"` 與 `.is-active` 樣式）：

```html
<header class="site-header">
  <div class="container header-inner">
    <a class="brand-logo" href="./index.html">h&amp;w restaurant and bar</a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" aria-label="開啟主選單">
      <!-- 純 CSS 三條線漢堡圖示 -->
    </button>
    <nav id="primary-nav" class="site-nav" aria-label="主導覽列">
      <ul class="nav-list">
        <li><a href="./index.html">首頁</a></li>
        <li><a href="./menu.html">精選餐酒</a></li>   <!-- 檔名待確認 -->
        <li><a href="./space.html">空間與包場</a></li> <!-- 檔名待確認 -->
        <li><a href="./contact.html">訂位與聯絡</a></li>
      </ul>
      <button class="btn btn-primary nav-cta" type="button" data-open-booking-modal>立即訂位</button>
    </nav>
  </div>
</header>
```
- **訂位分流 Modal（共用）**：點擊任一「立即訂位」按鈕時開啟，並排顯示 **inline 訂位**（中文日常訂位建議）與 **OpenTable 訂位**（外賓英文介面建議）連結按鈕，底部附導流提示「15 人以上二樓包場請前往空間與包場填寫詢價」。

---

### 3.2 各分頁 `<main>` 內 `<section>` 階層拆解

#### 第 1 頁：首頁 (`./index.html`)
1. `<section class="hero">`：全幅暖暗背景圖（`hero-dining-bar.png`）＋ `<h1>` 品牌主標語＋大坪林 1 號出口 3 分鐘副標＋雙 CTA（「立即訂位」開啟 Modal / 「二樓包場詢價」連 `./space.html`）。
2. `<section class="highlights">`：3 欄卡片 Grid（`<article>`）：① 現代歐陸料理 × 經典與特色調酒（人均 NT$ 600–1,000）｜② 電視與投影螢幕棒／足球轉播（`highlight-sports-screen.png`）｜③ 大坪林 1 號出口 3 分鐘＋嘟嘟房新店北新站停車。
3. `<section class="menu-preview">`：3～4 道招牌菜酒預覽卡（中英文品名、單價 `NT$`、僅酒類含風味簡介）＋導流按鈕「瀏覽完整中英菜單 →」（`./menu.html`）。
4. `<section class="space-preview">`：圖文雙欄（`space-2f-buyout.png`），摘要 1F（20 席）與 2F（最多 30 人全層包場、15 人基準低消、HDMI 投影、可開統編）＋「試算包場預算與詢價 →」（`./space.html`）。
5. `<section class="quick-info">`：到店必知 5 大重點速查卡（營業時間與週二公休／22:00 後菜單規則、低消 NT$ 300、客滿限 3 小時、10% 服務費、現金/信用卡/Apple Pay/載具、寵物與兒童友善），底部引導至 `./contact.html`。

#### 第 2 頁：精選餐酒（規劃為 `./menu.html`，待確認檔名）
1. `<section class="page-hero">`：`<h1>` 精選餐酒 MENU ＋ 營業分時段供餐提示橫幅（`22:00` 後僅披薩與炸物；平日 `23:30`／假日 `00:00` 後停供食物）＋「包場預先點餐說明條」。
2. `<section class="menu-controls">`：雙層分類篩選列（`全部` / `精選餐食 Food` / `酒水飲品 Drinks` 群組按鈕 ＋ 15 個細分類可橫向滑動按鈕：5 類餐食與 10 類酒水，含 `酒！ALCOHOL!` 內建「精釀啤酒到店挑選總覽卡」）。
3. `<section class="menu-catalog">`：動態或靜態 DOM 渲染 `<article class="menu-card">` 3 欄 Grid（含中英文品名、`NT$` 單價、推薦標籤、**僅酒類顯示風味簡介**、「＋ 加入包場預點」按鈕）。
4. `<aside / section class="preorder-drawer">`：包場預先點餐摘要面板（顯示已選品項、數量 `+`/`-`、預估小計），點擊「前往包場詢價並帶入明細」存入 `localStorage` 並導向第 3 頁。

#### 第 3 頁：空間與包場（規劃為 `./space.html`，待確認檔名）
1. `<section class="page-hero">`：`<h1>` 空間與包場 PRIVATE EVENTS（強調 2F 全區包場最多 30 人、外賓接待體面、公司補助與統編透明）。
2. `<section class="floor-comparison">`：2 欄樓層配置卡（`<article>`）：
   - **1F 一般用餐區（不提供包場）**：`space-1f-bar.png`、16 人座位＋4 人吧檯（共 20 人）、1 台電視。
   - **2F 全區包場空間**：`space-2f-buyout.png`、最多 30 人、1 面投影螢幕＋1 台電視、HDMI 外接或同步 1F 賽事。
3. `<section class="buyout-rules">`：計費與規範雙欄卡：15 人基準低消（平日 NT$ 20,000／假日 NT$ 25,000）、第 16 人起 +NT$ 500/人、嬰兒免費／12 歲以下半價／13 歲算大人、4 小時、+10% 服務費、可開統編；以及 **紅色警示禁止區**（嚴禁拉炮、仙女棒、砸鮮奶油、刮鬍泡）。
4. `<section class="buyout-calculator-inquiry">`：雙欄互動工作區：
   - 左側/上方：**即時包場低消試算器**（選平假日、成人數、12 歲以下人數、嬰兒數，即時算出低消、10% 服務費與預估總金額）。
   - 右側/下方：**包場詢價表單＋自動帶入 `localStorage` 預先點餐明細**，送出後於下方生成「一鍵複製完整詢價摘要（導流 IG / FB 私訊）」與 `mailto:` 寄信按鈕。

#### 第 4 頁：訂位與聯絡 (`./contact.html`)
1. `<section class="page-hero">`：`<h1>` 訂位與聯絡 RESERVATION & CONTACT。
2. `<section class="booking-platforms">`：並排雙卡片呈現 **inline 訂位**（中文建議）與 **OpenTable 訂位**（外賓英文建議），附 15 人以上包場導流連結。
3. `<section class="location-contact">`：雙欄設計——左側交通與停車（`storefront-alley-night.png` / 地圖嵌入預留框、大坪林 1 號出口 3 分鐘、**嘟嘟房停車場－新店北新站**）；右側聯絡窗口（IG、FB 粉專、電話、Email，明確標示無官方 LINE）。
4. `<section class="hours-schedule">`：營業時間與分時段供餐表（週二公休＋每月依社群公告；週日～週四 `18:00–01:00`；週五～週六 `18:00–02:00`；22:00 後菜單縮減、23:30/00:00 停供食物、00:30/01:30 Last Order）。
5. `<section class="dining-policies">`：到店 5 大須知卡片 Grid（每人低消 NT$ 300、客滿限 3 小時、10% 服務費、現金/信用卡/Apple Pay/載具與統編、寵物友善與兒童餐具椅子、開瓶費 NT$ 500/瓶、破杯費 NT$ 300/杯、嘔吐清潔費 NT$ 3,000）。

---

### 3.3 外部共用 `script.js` 模組與導覽列選單開合規劃
`script.js` 採 `defer` 載入，內部以純原生 ES6+ IIFE 或函式模組封裝，按各頁 DOM 節點存在與否安全初始化：

1. **基礎導覽列選單開合（全站 4 頁共用）**：
   - 監聽 `.nav-toggle` 點擊事件，切換 `.site-nav` 的 `.is-open` 類別，同步更新 `aria-expanded="true/false"` 與 `body.nav-open`（防止手機抽屜展開時背景滾動）。
   - 點擊導覽連結、按下 `Escape` 鍵、或點擊導覽區外部遮罩時自動關閉選單。
   - 監聽 `window.matchMedia('(min-width: 769px)')` 變更事件：當螢幕從手機拉寬回桌機時，自動重置 `.is-open` 與 `aria-expanded="false"`，避免狀態殘留。
2. **全站訂位分流 Modal（全站 4 頁共用）**：
   - 綁定所有 `[data-open-booking-modal]` 按鈕開啟訂位彈窗，支援點擊關閉鈕、遮罩或 `Escape` 關閉。
3. **分頁進階原生互動（依頁面存在才執行）**：
   - 菜單頁：雙層（Food/Drinks 群組 ＋ 15 細分類）篩選切換、包場預先點餐清單加減與 `localStorage`（`hw_preorder_items`）同步。
   - 包場頁：人數與平假日低消試算器、`localStorage` 預點明細讀取／清除、表單驗證、一鍵複製摘要（`navigator.clipboard.writeText` 含 fallback）＋ `mailto:` 連結組裝。

---

## 4. 網站專屬圖片素材清單（存入 `img/`）

所有圖片採**暖黃微暗餐桌光影調性**，色彩貼合 `#16191D` 深炭黑與 `#D4943A` 琥珀金，**嚴禁霓虹紫粉光效與卡通插畫**：

| # | 檔名 (`img/...`) | 使用頁面 | 畫面描述 (Prompt / Scene Description) | 長寬比 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `hero-dining-bar.png` | 首頁 Hero | 現代歐陸餐酒館深夜餐桌廣角，深胡桃木桌面擺放炙燒主餐與琥珀色煙燻威士忌調酒，後方暖黃微暗吧檯酒牆散景，電影質感寫實攝影，無文字 | `16:9` |
| 2 | `highlight-sports-screen.png` | 首頁賣點／空間頁 | 餐酒館二樓深色暖木空間一隅，牆面大螢幕與電視正在播放棒球／足球賽事轉播氛圍，前景為冰涼精釀啤酒杯與手作披薩，暖黃微暗環境光 | `16:9` |
| 3 | `dish-european-main.png` | 首頁／精選餐酒 | 現代歐陸主餐「誰來晚餐」特寫：香煎牛排或油封鴨腿搭配時蔬與紅酒醬汁，盛裝於深炭黑霧面陶瓷盤，暖側光勾勒食慾光澤 | `4:3` |
| 4 | `dish-artisan-pizza.png` | 首頁／精選餐酒 | 「披薩屬於你」手工薄脆窯烤披薩特寫，牽絲起司與帕瑪火腿芝麻葉置於深木圓盤，旁襯金黃脆薯炸物，微暗餐桌暖黃光線 | `4:3` |
| 5 | `dish-appetizer-fried.png` | 精選餐酒 | 「開胃菜與膽固醇好夥伴」拼盤：歐陸蒜香蘑菇／伊比利火腿小點與松露脆薯炸雞，搭配塔塔醬小碟，深石板餐桌近景 | `4:3` |
| 6 | `drink-signature-cocktail.png` | 首頁／精選餐酒 | 「當季特色與經典調酒」特寫：兩杯經典與特製調酒（琥珀金 Old Fashioned 搭配大冰塊與橙皮、草本迷迭香琴酒特調）置於深木吧檯 | `4:3` |
| 7 | `drink-craft-draft.png` | 精選餐酒 | 「酒！ALCOHOL!」精釀啤酒與生啤組合：三杯不同色澤（金黃拉格、琥珀艾爾、深色司陶特）精釀啤酒與小巧 Shot 杯排列於深木吧檯，綿密泡沫微光 | `4:3` |
| 8 | `space-1f-bar.png` | 首頁／空間與包場 | 1F 用餐空間實景風：左側 4 席溫潤木質高腳吧檯與調酒師工作檯燈光，右側 16 席暖灰皮革與木桌座位及牆面 1 台電視，氣氛溫馨不壓迫 | `16:9` |
| 9 | `space-2f-buyout.png` | 首頁／空間與包場 | 2F 全區包場空間（容納 25～30 人）：可併桌的長型原木聚餐桌椅配置，空間前端設有大型投影布幕與側邊電視螢幕，兼具外賓招待體面感與派對溫度 | `16:9` |
| 10 | `storefront-alley-night.png` | 訂位與聯絡 | 台北都會巷弄夜晚的餐酒館低調入口外觀：深炭黑金屬框玻璃門與暖黃暈光銅質招牌，隱約可見店內溫暖木質吧檯燈影，傳遞下班小酌的沉靜邀請感 | `16:9` |

---

## 5. 未定義清楚或衝突之規格提問（請確認後再動工）

在開始撰寫任何 HTML / CSS / JS 之前，請協助拍板以下 **5 項具體問題**：

1. **【關鍵衝突】第 2、3 頁檔名與圖片目錄命名（`PRD.md` vs. 本次指令）**：
   - 本次指令要求目錄**僅限** `index.html, team.html, services.html, contact.html, style.css, script.js, img/`；但 `@PRD.md` 已定案頁面為 `index.html`、`menu.html`（精選餐酒）、`space.html`（空間與包場）、`contact.html`（訂位與聯絡）與 `assets/images/`。
   - **請問實作時採用哪一種？**
     - `選項 A（推薦，語意正確）`：維持餐酒館業務檔名 `menu.html` 與 `space.html`，圖片夾改用 `img/`，並同步更新 `PRD.md`。
     - `選項 B（嚴格照字面）`：檔名必須叫 `team.html` 與 `services.html`（此時「精選餐酒」與「空間與包場」哪個放 `team.html`、哪個放 `services.html`？還是必須保留 `team.html` 介紹主廚與調酒師團隊？）。
2. **【實名資料佔位 vs. 真實資料填入】**：
   - `PRD.md` 第 6 節尚有 5 項店家實名資料待補（**門市完整門牌與 Google Maps URL、inline 網址、OpenTable 網址、IG/FB 網址、電話、包場 `mailto:` 信箱**）。初版切版時是否先使用安全佔位連結（如 `#` 與 `[待補門市門牌]`）與明顯標記？
3. **【圖片素材產出時機與菜單卡片配圖粒度】**：
   - 請確認是否於確認計畫後直接呼叫圖像生成工具產出上述 `img/` 內 **10 張專屬圖片**？
   - 另外，`menu.html` 共有 15 個分類（每類暫定 2～3 道佔位品項，共約 35～45 道）：請問菜單頁採「**每張單品卡片都不放圖、僅於分類頂部或重點精選放代表圖**（掃讀最快、避免手機版拉太長）」，還是「**每個分類皆放縮圖佔位**」？
4. **【2F 包場「12 歲以下半價」計費公式確認】**：
   - 試算器需要精準公式：15 人基準低消（平日 NT$ 20,000 / 假日 NT$ 25,000）之外，第 16 人起每位大人加收 NT$ 500。請問「**12 歲以下半價**」是指「超出 15 人的加人費半價（即 **NT$ 250/位**）」，還是「連同 15 人基準名額內的人頭換算也以 0.5 人計」？
5. **【菜單資料存放方式確認】**：
   - 在絕不使用外部框架與不串接後端的前提下，為了讓 `menu.html` 支援雙層分類篩選與 `localStorage` 包場預先點餐，是否同意將結構化菜單資料陣列直接寫在原生 `script.js` 內（配合 HTML 語意容器渲染或漸進增強綁定）？
