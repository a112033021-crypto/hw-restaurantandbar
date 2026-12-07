# 實作計畫書 (`implementation_plan.md`) — h&w restaurant and bar 形象官網

- **規劃基準文件**：[PRD.md](file:///Users/mingc/Desktop/hw.web/hw-restaurantandbar/PRD.md)（v1.0）
- **專案目標路徑**：`/Users/mingc/Desktop/hw.web/hw-restaurantandbar/`
- **目前階段**：**Planning Mode（規劃模式，不建立／修改 HTML 程式碼）**

---

## 1. 專案多頁檔案目錄結構樹與零框架護欄

### 1.1 檔案目錄結構樹（已依 PRD.md 定案）
確認第 2、3 頁採業務語意命名 `menu.html`（精選餐酒）與 `space.html`（空間與包場），圖片目錄統一使用 `img/`：

```text
hw-restaurantandbar/
├── .git/
├── .gitattributes
├── PRD.md                  # 產品需求文件（已定案）
├── implementation_plan.md  # 本實作架構計畫書（已定案）
├── index.html              # 第 1 頁：首頁（Hero、三大賣點、精選餐酒預覽、2F 包場亮點、到店速查）
├── menu.html               # 第 2 頁：精選餐酒（中英雙語 15 分類、包場限定預先點餐）
├── space.html              # 第 3 頁：空間與包場（1F/2F 對比、計費試算器、包場詢價）
├── contact.html            # 第 4 頁：訂位與聯絡（inline/OpenTable、交通停車、營業時間、須知）
├── style.css               # 全站唯一外部樣式表（:root 變數、Flexbox/Grid、RWD 斷點）
├── script.js               # 全站唯一外部原生腳本（defer 載入、無相依庫）
└── img/                    # 專屬圖片素材目錄（統一收斂圖片路徑）
    ├── hero-dining-bar.jpg
    ├── highlight-sports-screen.jpg
    ├── dish-european-main.jpg
    ├── dish-artisan-pizza.jpg
    ├── dish-appetizer-fried.jpg
    ├── drink-signature-cocktail.jpg
    ├── drink-craft-draft.jpg
    ├── space-1f-bar.jpg
    ├── space-2f-buyout.jpg          # 實拍補齊前以 CSS .media-placeholder 佔位
    └── storefront-alley-night.jpg   # 實拍補齊前以 CSS .media-placeholder 佔位
```

### 1.2 技術棧白名單與嚴禁清單
- **僅允許**：標準 HTML5 語意標籤、外部共用 `style.css`（原生 CSS3）、外部共用 `script.js`（原生 Vanilla JavaScript）、Google Fonts `<link>`（`Inter` + `Noto Sans TC` 搭配系統字體 fallback）。
- **明文禁止（絕不出現）**：`package.json`、`node_modules/`、`Vue`、`React`、`Angular`、`Svelte`、`Next.js`、`Nuxt`、`Vite`、`Webpack`、`Tailwind CSS`、`Bootstrap`、`jQuery`、`SASS/SCSS`、`TypeScript`。
- **相對路徑強制規範**：全站連結與資源一律採用同層相對路徑（`./index.html`、`./style.css`、`./script.js`、`./img/...`），嚴禁 `/` 開頭的根目錄絕對路徑。

---

## 2. 全站色彩計畫、`style.css` `:root` 變數與 RWD 斷點規劃

### 2.1 全站色彩計畫（方案 A：深炭暖珀微醺風｜Dark-First）
- **`#16191D`（深炭岩黑 `--color-bg`）**：全站底色，消除純黑壓迫感並襯托食物與酒水色澤。
- **`#24211E`（暖濃縮咖啡灰 `--color-surface`）**：導覽列、卡片、表單區、包場試算框與 Modal 容器底色。
- **`#D4943A`（精釀琥珀金 `--color-accent`）**：主要 CTA 按鈕、價格強調、推薦標籤與選中態。
- **視覺禁忌（Anti-Patterns）**：嚴禁夜店霓虹紫／粉螢光色、嚴禁花俏閃爍動畫干擾菜單閱讀、嚴禁卡通插畫風格。

### 2.2 `style.css` `:root` 完整設計 Token
```css
:root {
  /* 核心 3 色票 */
  --color-bg: #16191D;
  --color-surface: #24211E;
  --color-accent: #D4943A;

  /* 延伸表面與互動狀態 */
  --color-surface-elevated: #2D2925;
  --color-accent-hover: #E5A64D;
  --color-accent-soft: rgba(212, 148, 58, 0.14);

  /* 文字對比、邊框與警示色 */
  --color-text-primary: #F5F2EB;
  --color-text-muted: #B8B2A6;
  --color-text-on-accent: #16191D;
  --color-border: rgba(245, 242, 235, 0.12);
  --color-danger: #E05A47;
  --color-danger-soft: rgba(224, 90, 71, 0.14);

  /* 字體與圓角幾何 */
  --font-sans: 'Inter', 'Noto Sans TC', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
  --radius-md: 10px;
  --radius-lg: 12px;

  /* 容器與間距 */
  --container-max: 1200px;
  --header-height: 76px;
  --space-xs: 0.5rem;
  --space-sm: 1rem;
  --space-md: 1.5rem;
  --space-lg: 2.5rem;
  --space-xl: 4rem;

  /* 陰影與轉場 */
  --shadow-card: 0 10px 28px rgba(0, 0, 0, 0.35);
  --transition-base: 0.2s ease;
}
```

### 2.3 RWD 響應式斷點與 Grid 行為規劃
| 斷點範圍 | Media Query | 導覽列與排版切換行為 |
| :--- | :--- | :--- |
| **桌機版** | 預設（`> 1024px`） | `1200px` 置中容器；水平導覽列＋右側「立即訂位」CTA；菜單與賣點採 **3 欄** Grid（預覽區 4 欄）；樓層、訂位與試算採 **2 欄**並列 |
| **平板過渡** | `@media (max-width: 1024px)` | 縮小導覽間距與左右內距；3～4 欄卡片收斂為 **2 欄**（`repeat(2, minmax(0, 1fr))`）；`.split-layout` 轉單欄上下堆疊 |
| **手機單欄** | `@media (max-width: 768px)` | **強制全站所有 Grid 轉為單欄（`grid-template-columns: 1fr`）**；啟用漢堡選單全螢幕滑出抽屜；菜單 15 細分類按鈕改為橫向滑動列（`overflow-x: auto`）；所有按鈕與輸入框最小高度 `44px` |

---

## 3. 4 個分頁區塊拆解、跨頁導航與 `script.js` 規格

### 3.1 跨頁共用 `<header>`、`<footer>` 與訂位分流 Modal
1. **導覽列 (`<header class="site-header">`)**：
   - 左側：`h&w restaurant and bar`（連結 `./index.html`）
   - 中間/右側：4 頁連結（`./index.html`、`./menu.html`、`./space.html`、`./contact.html`；當前頁標記 `aria-current="page"`）
   - 最右側：高對比 `#D4943A` 固定按鈕「**立即訂位**」（`data-open-booking-modal`）
   - 手機版（`<= 768px`）：`.nav-toggle` 漢堡按鈕控制 `#primary-nav.is-open` 抽屜展開／收合
2. **全站訂位分流 Modal (`#booking-modal`)**：
   - 並排呈現 **inline 訂位**（中文一般訂位推薦）與 **OpenTable 訂位**（English / 外賓推薦）連結按鈕，並附「15～30 人包場請至空間與包場填寫詢價」導流按鈕。
3. **頁尾 (`<footer class="site-footer">`)**：
   - 品牌位置摘要（大坪林捷運站 1 號出口 3 分鐘）、4 頁快速連結、營業時間摘要（每週二公休）、社群窗口（IG / FB / 電話，明確不設官方 LINE）與未成年請勿飲酒警語。

---

### 3.2 各分頁 `<main>` 內 `<section>` 階層詳細規劃

#### 第 1 頁：首頁 (`./index.html`)
| 順序 | `<section>` Class | 核心內容與欄位 | RWD 欄數（桌機→平板→手機） |
| :--- | :--- | :--- | :--- |
| 1 | `.hero` | 暖暗背景圖＋`<h1>` 品牌主標語＋大坪林 1 號出口 3 分鐘徽章＋雙 CTA（`立即訂位` Modal / `二樓包場試算與詢價`） | 1 欄全幅 |
| 2 | `.highlights` | 3 張賣點卡：① 現代歐陸料理×調酒精釀（人均 $600–1,000）｜② 電視＆投影棒足球轉播｜③ 大坪林 1 號出口 3 分鐘＋嘟嘟房停車 | 3 → 2 → 1 欄 |
| 3 | `.menu-preview` | 4 道招牌菜酒預覽（含中英品名、`NT$` 單價、僅酒類顯示風味簡介）＋「瀏覽完整中英菜單」CTA | 4 → 2 → 1 欄 |
| 4 | `.space-preview` | 2F 包場圖文對照：1F（20 席不包場）vs. 2F（最多 30 人全區包場、15 人起低消、HDMI 投影、可開統編） | 2 → 1 → 1 欄 |
| 5 | `.quick-info` | 到店 5 大資訊速查卡：營業時間與 22:00 後菜單規則、低消 $300／3 小時／10% 服務費／支付載具、交通停車／寵物與兒童友善／清潔開瓶規範 | 3 → 2 → 1 欄 |

#### 第 2 頁：精選餐酒（規劃 `./menu.html`，待確認檔名）
| 順序 | `<section>` / `<aside>` | 核心內容與規則 |
| :--- | :--- | :--- |
| 1 | `.page-hero` | `<h1>` 精選餐酒 MENU ＋ 營業分時段提醒橫幅（`22:00` 後僅披薩與炸物；平日 `23:30`／假日 `00:00` 後停供食物；預先點餐僅供包場客人） |
| 2 | 菜單視覺示意列 & `.menu-controls` | 5 張餐酒代表分類縮圖（避免 45 張卡片重複配圖）；第一層大類切換（`全部` / `精選餐食 Food` / `酒水飲品 Drinks`）＋ 第二層 **15 細分類**篩選按鈕列 |
| 3 | `.menu-catalog` | 依分類渲染雙語品項卡（每類先配置 2～3 道代表性品項）。**卡片欄位規則**：中文品名、英文品名、單價 `NT$`、推薦標籤（選配）、**僅酒類顯示風味簡介（餐食類不放簡介）**、「＋ 加入包場預點」按鈕。`酒！ALCOHOL!` 內建「精釀啤酒現場挑選總覽卡」（不列固定輪替酒名） |
| 4 | `#preorder-panel` | 底部懸浮／黏貼「包場預先點餐清單」：即時數量、小計、展開加減明細、清空清單、「前往包場詢價並帶入明細 →」 |

- **15 細分類識別 ID 對照表（寫入 `script.js`）**：
  - **餐食類 (`food`, 5 類)**：`appetizer`（開胃菜 APPETIZER）、`main-meal`（誰來晚餐 MAIN MEAL）、`recommendation`（主廚來上菜 RECOMMENDATION）、`pizza`（披薩屬於你 CHEF'S HANDMADE PIZZA）、`fried`（膽固醇好夥伴 FRIED FOOD）
  - **酒水類 (`drinks`, 10 類)**：`signature`（當季特色調酒 SIGNATURE COCKTAIL）、`alcohol`（酒！ALCOHOL!）、`house-special`（各式調酒 H&W HOUSE SPECIAL）、`gin`（琴酒 GIN'S CLASSIC COCKTAIL）、`rum`（蘭姆酒 RUM'S CLASSIC COCKTAIL）、`whiskey`（威士忌 WHISKEY'S CLASSIC COCKTAIL）、`vodka`（伏特加 VODKA'S CLASSIC COCKTAIL）、`tequila`（龍舌蘭 TEQUILA'S CLASSIC COCKTAIL）、`classic`（其他經典調酒 CLASSIC COCKTAIL）、`soft-drink`（無酒精飲料 SOFT DRINK & NON ALCOHOL）

#### 第 3 頁：空間與包場（規劃 `./space.html`，待確認檔名）
| 順序 | `<section>` Class | 核心內容與規範 |
| :--- | :--- | :--- |
| 1 | `.page-hero` | `<h1>` 空間與二樓包場服務（強調 2F 全區 30 人容納、外賓接待與企業報帳友善） |
| 2 | `.floor-comparison` | 1F（一般 16 席＋吧檯 4 席＝20 人、1 台電視、不提供包場）vs. 2F（全區包場最多 30 人、1 面投影螢幕＋1 台電視、HDMI 外接或同步 1F 賽事） |
| 3 | `.buyout-rules` | 15 人基準低消（平日 NT$ 20,000／假日 NT$ 25,000）、第 16 人起 +NT$ 500/位、嬰兒免費／12 歲以下半價／13 歲算大人、4 小時、+10% 服務費、可開統編；以及 **紅色警示禁止區**（嚴禁拉炮、仙女棒、砸鮮奶油、刮鬍泡） |
| 4 | `#buyout-form` | 左欄：**即時低消試算器**＋**自動帶入 `localStorage` 預先點餐明細**；右欄：**包場詢價表單**，驗證後產生「**包場詢價摘要卡片**」，提供「一鍵複製並前往 IG / FB 私訊（無官方 LINE）」與 `mailto:` 備選寄信 |

#### 第 4 頁：訂位與聯絡 (`./contact.html`)
| 順序 | `<section>` Class | 核心內容與規範 |
| :--- | :--- | :--- |
| 1 | `.page-hero` | `<h1>` 訂位與聯絡資訊 |
| 2 | `#booking-platforms` | **inline 訂位**（中文建議）與 **OpenTable**（外賓英文建議）並排卡片＋15 人以上包場導流 |
| 3 | `#direct-contact` | 左欄：門市巷弄意象圖、大坪林 1 號出口步行 3 分鐘、**嘟嘟房停車場－新店北新站**、門牌與地圖佔位；右欄：Instagram、Facebook 粉專、電話、Email（明確標註無官方 LINE） |
| 4 | `.hours-schedule` | 完整分時段表格：週二公休（每月額外公休見社群）；週日～四 `18:00–01:00`（22:00 後僅披薩炸物、23:30 停供食物、00:30 Last Order）；週五～六 `18:00–02:00`（22:00 後僅披薩炸物、00:00 停供食物、01:30 Last Order） |
| 5 | `.dining-policies` | 每人低消 NT$ 300、客滿限 3 小時、10% 服務費、現金/信用卡/Apple Pay/載具與統編、寵物友善與兒童餐具椅子、開瓶費 NT$ 500/瓶、破杯費 NT$ 300/杯、嘔吐清潔費 NT$ 3,000 |

---

### 3.3 外部共用 `script.js` 技術設計
1. **導覽列漢堡選單開合（全站共用）**：
   - `.nav-toggle` 點擊切換 `#primary-nav.is-open` 與 `aria-expanded`，鎖定 `body.nav-open` 避免背景滾動。
   - 點擊導覽項目、`Escape` 鍵或視窗拉寬至 `min-width: 769px`（透過 `window.matchMedia` 監聽）時自動收合選單並重置狀態。
2. **訂位 Modal 與提示 Toast（全站共用）**：
   - `[data-open-booking-modal]` 開啟 `#booking-modal`，支援背景遮罩點擊與 `Escape` 關閉並歸還焦點；`[data-placeholder-notice]` 點擊顯示佔位提示 Toast，避免空 `#` 死連結。
3. **`menu.html` 篩選與 `localStorage` 預先點餐**：
   - `hw_preorder_items` 結構：`[{ id, zh, en, price, qty }]`。
   - 支援兩層篩選、加入購物車、`+`/`-`/刪除/清空與跳轉帶入。
4. **`space.html` 試算器與詢價摘要生成（方式一）**：
   - 即時監聽 `input`/`change` 事件計算：`base`（20,000 / 25,000）＋ `extra`（`Math.max(0, adults + children * 0.5 - 15) * 500`）＋ `10% 服務費`；若 `adults + children > 30` 顯示超額紅字提醒。
   - 讀取 `hw_preorder_items` 併入詢價文字，透過 `navigator.clipboard.writeText`（含 `<textarea>` fallback）一鍵複製與組裝 `mailto:` URL。

---

## 4. 網站專屬圖片素材清單（存入 `img/`）

所有圖片採**暖黃微暗餐桌光影調性**（貼合 `#16191D` 深炭與 `#D4943A` 琥珀金，嚴禁霓虹紫粉與卡通插畫）：

| # | 檔名 (`img/...`) | 使用頁面 | 畫面描述 (Scene Description) | 長寬比 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `hero-dining-bar.jpg` | 首頁 Hero | 現代歐陸餐酒館深夜餐桌廣角：深胡桃木桌面擺放炙燒牛排與琥珀威士忌調酒，後方暖黃微暗吧檯酒牆散景 | `16:9` |
| 2 | `highlight-sports-screen.jpg` | 首頁賣點 | 2F 深色暖木空間一隅，牆面大投影螢幕與電視播放球賽轉播氛圍，前景為精釀啤酒與手作披薩 | `16:9` |
| 3 | `dish-european-main.jpg` | 首頁／精選餐酒 | 現代歐陸主餐「誰來晚餐」特寫：香煎板翼牛排搭時蔬與紅酒醬汁，盛於深炭霧面瓷盤，暖側光 | `4:3` |
| 4 | `dish-artisan-pizza.jpg` | 首頁／精選餐酒 | 「披薩屬於你」手工薄脆窯烤披薩特寫：起司、帕瑪火腿與芝麻葉置於深木圓盤，暖黃餐桌光影 | `4:3` |
| 5 | `dish-appetizer-fried.jpg` | 精選餐酒 | 「開胃菜與膽固醇好夥伴」拼盤：松露脆薯、酥炸雞塊、炒野菇與沾醬碟置於深石板盤 | `4:3` |
| 6 | `drink-signature-cocktail.jpg` | 首頁／精選餐酒 | 「當季特色與經典調酒」：琥珀金 Old Fashioned 與迷迭香琴酒特調置於深木吧檯，水晶冰塊折射暖光 | `4:3` |
| 7 | `drink-craft-draft.jpg` | 精選餐酒 | 「酒！ALCOHOL!」精釀啤酒與生啤組合：三杯不同色澤精釀啤酒與 Shot 杯置於深木酒板，綿密泡沫 | `4:3` |
| 8 | `space-1f-bar.jpg` | 空間與包場 | 1F 用餐空間實景風：左側 4 席暖光高腳吧檯，右側 16 席深木餐桌座位與牆面 1 台電視 | `16:9` |
| 9 | `space-2f-buyout.jpg` | 首頁／空間與包場 | 2F 全區包場空間（最多 30 人）：可併桌長型原木餐桌、大型投影布幕與電視（若暫缺實圖先用 CSS `.media-placeholder` 佔位） | `16:9` |
| 10 | `storefront-alley-night.jpg` | 首頁／訂位與聯絡 | 大坪林巷弄夜晚低調餐酒館入口：深炭黑框玻璃門與暖銅壁燈（若暫缺實圖先用 CSS `.media-placeholder` 佔位） | `16:9` |

---

## 5. 已定案規格決策紀錄 (Resolved Decisions)

1. **【已定案】第 2、3 頁檔名與圖片目錄命名**：依 `@PRD.md` 採用 `index.html`、`menu.html`、`space.html`、`contact.html`，圖片目錄統一為 `img/`。
2. **【已定案】實名資料佔位策略**：門市完整門牌、Google Maps 連結、`inline` / `OpenTable` 網址、IG/FB 連結、店內電話與包場 `mailto:` 信箱，於初版開發先以安全佔位標記呈現，待實名資料提供後替換。
3. **【已定案】`space-2f-buyout` 與 `storefront-alley-night` 圖片策略**：在實拍圖尚未補齊前，依 `PRD.md` 3.4 節採 **CSS 暖珀光影結構化佔位框（`.media-placeholder`）**，維持 16:9 版位且避免破圖 404。
4. **【已定案】2F 包場「12 歲以下半價」試算公式**：成人計 `1` 位、12 歲以下計 `0.5` 位（即超過 15 人基準後，大人 +NT$ 500／12 歲以下 +NT$ 250），嬰兒免費不計費。
5. **【已定案】菜單資料管理**：首版 15 分類每類暫放 `2～3` 道佔位品項，以純原生 JS 陣列存於 `script.js` 驅動雙層篩選與 `localStorage` 預點，正式菜單提供後直接替換即可。
