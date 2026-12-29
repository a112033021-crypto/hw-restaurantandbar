/* ==========================================================================
   h&w restaurant and bar — Shared Vanilla JavaScript
   Zero frameworks / zero dependencies. All modules guarded for cross-page safety.
   ========================================================================== */

(() => {
  'use strict';

  const PREORDER_STORAGE_KEY = 'hw_preorder_items';

  /* ------------------------------------------------------------------------
     1. Utilities: Formatting, Toast, Clipboard, LocalStorage & Badges
     ------------------------------------------------------------------------ */
  function formatNT(amount) {
    return `NT$ ${Number(amount || 0).toLocaleString('zh-TW')}`;
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

  function copyToClipboard(text, onSuccess, onFailure) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onSuccess, () => fallbackCopy(text, onSuccess, onFailure));
    } else {
      fallbackCopy(text, onSuccess, onFailure);
    }
  }

  function fallbackCopy(text, onSuccess, onFailure) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      const ok = document.execCommand('copy');
      if (ok && onSuccess) onSuccess();
      else if (onFailure) onFailure();
    } catch {
      if (onFailure) onFailure();
    }
    document.body.removeChild(textarea);
  }

  function loadPreorderItems() {
    try {
      const raw = window.localStorage.getItem(PREORDER_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function savePreorderItems(items) {
    try {
      window.localStorage.setItem(PREORDER_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  function syncPreorderBadges(options = {}) {
    const badges = document.querySelectorAll('[data-preorder-badge]');
    if (badges.length === 0) return;

    const totalQty = loadPreorderItems().reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    badges.forEach((badge) => {
      if (totalQty > 0) {
        badge.textContent = String(totalQty);
        badge.hidden = false;
        if (options.shake) {
          badge.classList.remove('is-shaking');
          void badge.offsetWidth;
          badge.classList.add('is-shaking');
        }
      } else {
        badge.textContent = '0';
        badge.hidden = true;
        badge.classList.remove('is-shaking');
      }
    });
  }

  function getTodayLocalISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /* ------------------------------------------------------------------------
     2. Global Copy Buttons, Mobile Hamburger Menu, Booking Modal & Notices
     ------------------------------------------------------------------------ */
  function initCopyButtons() {
    const copyButtons = document.querySelectorAll('[data-copy-text]');
    if (copyButtons.length === 0) return;

    const resetTimers = new WeakMap();

    copyButtons.forEach((btn) => {
      if (!btn.dataset.originalLabel) {
        btn.dataset.originalLabel = btn.textContent.trim();
      }

      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-copy-text') || '';
        const label = btn.getAttribute('data-copy-label') || '內容';

        copyToClipboard(
          text,
          () => {
            btn.textContent = '✓ 已複製';
            const prevTimer = resetTimers.get(btn);
            if (prevTimer) window.clearTimeout(prevTimer);

            const timer = window.setTimeout(() => {
              btn.textContent = btn.dataset.originalLabel || '複製';
            }, 2000);
            resetTimers.set(btn, timer);
            showToast(`已複製${label}：${text}`);
          },
          () => {
            showToast('瀏覽器未允許自動複製，請手動複製');
          }
        );
      });
    });
  }

  function initNavigation() {
    const toggleBtn = document.querySelector('.nav-toggle');
    const nav = document.getElementById('primary-nav');
    if (!toggleBtn || !nav) return;

    function setNavOpen(isOpen) {
      nav.classList.toggle('is-open', isOpen);
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.setAttribute('aria-label', isOpen ? '關閉主選單' : '開啟主選單');
      document.body.classList.toggle('nav-open', isOpen);
    }

    toggleBtn.addEventListener('click', () => {
      const currentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setNavOpen(!currentlyOpen);
    });

    nav.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
          setNavOpen(false);
        }
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setNavOpen(false);
        toggleBtn.focus();
      }
    });

    const desktopMQ = window.matchMedia('(min-width: 769px)');
    const handleViewportChange = (mq) => {
      if (mq.matches && nav.classList.contains('is-open')) {
        setNavOpen(false);
      }
    };
    if (desktopMQ.addEventListener) {
      desktopMQ.addEventListener('change', handleViewportChange);
    } else {
      desktopMQ.addListener(handleViewportChange);
    }
  }

  function initBookingModal() {
    const modal = document.getElementById('booking-modal');
    const openers = document.querySelectorAll('[data-open-booking-modal]');
    if (!modal || openers.length === 0) return;

    let lastFocused = null;

    function openModal(trigger) {
      lastFocused = trigger || document.activeElement;
      modal.hidden = false;
      document.body.classList.add('modal-open');
      const closeBtn = modal.querySelector('[data-close-modal]');
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      modal.hidden = true;
      document.body.classList.remove('modal-open');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    openers.forEach((btn) => {
      btn.addEventListener('click', () => openModal(btn));
    });

    modal.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', closeModal);
    });

    modal.addEventListener('click', (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });
  }

  function initPlaceholderNotices() {
    const noticeBtns = document.querySelectorAll('[data-placeholder-notice]');
    if (noticeBtns.length === 0) return;

    noticeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const msg = btn.getAttribute('data-placeholder-notice') || '此連結待店家補齊實名網址';
        showToast(msg);
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Menu Page (team.html): Dual Filter (Category + Keyword) & Pre-order
     ------------------------------------------------------------------------ */
  const MENU_CATEGORIES = [
    { id: 'appetizer', group: 'food', zh: '開胃菜', en: 'APPETIZER' },
    { id: 'main-meal', group: 'food', zh: '誰來晚餐', en: 'MAIN MEAL' },
    { id: 'recommendation', group: 'food', zh: '主廚來上菜', en: 'RECOMMENDATION' },
    { id: 'pizza', group: 'food', zh: '披薩屬於你', en: "CHEF'S HANDMADE PIZZA" },
    { id: 'fried', group: 'food', zh: '膽固醇好夥伴', en: 'FRIED FOOD' },
    { id: 'signature', group: 'drinks', zh: '特色調酒', en: 'SIGNATURE COCKTAIL' },
    { id: 'alcohol', group: 'drinks', zh: '酒！', en: 'ALCOHOL!', hasCraftBeerNotice: true },
    { id: 'house-special', group: 'drinks', zh: '各式調酒', en: 'H&W HOUSE SPECIAL' },
    { id: 'gin', group: 'drinks', zh: '琴酒', en: "GIN'S CLASSIC COCKTAIL" },
    { id: 'rum', group: 'drinks', zh: '蘭姆酒', en: "RUM'S CLASSIC COCKTAIL" },
    { id: 'whiskey', group: 'drinks', zh: '威士忌', en: "WHISKEY'S CLASSIC COCKTAIL" },
    { id: 'vodka', group: 'drinks', zh: '伏特加', en: "VODKA'S CLASSIC COCKTAIL" },
    { id: 'tequila', group: 'drinks', zh: '龍舌蘭', en: "TEQUILA'S CLASSIC COCKTAIL" },
    { id: 'classic', group: 'drinks', zh: '其他經典調酒', en: 'CLASSIC COCKTAIL' },
    { id: 'soft-drink', group: 'drinks', zh: '無酒精飲料', en: 'SOFT DRINK & NON ALCOHOL' }
  ];

  // Official h&w menu items transcribed directly from store menu pages
  const MENU_ITEMS = [
    // 1. 開胃菜 APPETIZER
    { id: 'app-1', cat: 'appetizer', zh: '凱薩雞肉沙拉', en: 'CAESAR CHICKEN SALAD', price: 340 },
    { id: 'app-2', cat: 'appetizer', zh: '和風芥末煙燻鴨肉沙拉', en: 'JAPANESE DRESSING DUCK SALAD WITH MUSTARD SEEDS SAUCE', price: 360 },
    { id: 'app-3', cat: 'appetizer', zh: '橄欖油醋冷燻鮭魚沙拉', en: 'SMOKED SALMON SALAD WITH VINAIGRETTE', price: 360 },

    // 2. 誰來晚餐 MAIN MEAL
    { id: 'main-1', cat: 'main-meal', zh: '金黃干貝松露炒飯', en: 'FRIED RICE WITH GOLDEN SCALLOP AND TRUFFLE', price: 360 },
    { id: 'main-2', cat: 'main-meal', zh: '軟殼蟹松露炒飯', en: 'FRIED RICE WITH SOFT SHELL CRAB AND TRUFFLE', price: 340 },
    { id: 'main-3', cat: 'main-meal', zh: '義式紅酒燉牛肉飯', en: 'BEEF BOURGUIGNON RISOTTO', price: 340, tag: '人氣' },
    { id: 'main-4', cat: 'main-meal', zh: '青醬脆皮雞腿燉飯', en: 'CRISPY CHICKEN DRUMSTICK RISOTTO WITH PESTO SAUCE', price: 360 },
    { id: 'main-5', cat: 'main-meal', zh: '奶香墨魚中卷燉飯', en: 'CREAMY SQUIDS-INK RISOTTO WITH SQUID', price: 380 },
    { id: 'main-6', cat: 'main-meal', zh: '田園野菇南瓜燉飯佐櫛瓜 (蛋奶素)', en: 'MUSHROOM AND PUMPKIN RISOTTO WITH ZUCCHINI (OVO-LACTO VEGETARIAN)', price: 340, tag: '蛋奶素' },
    { id: 'main-7', cat: 'main-meal', zh: '蒜香白酒淡菜義大利麵', en: 'GARLIC WHITE WINE WITH MUSSEL SPAGHETTI', price: 340 },
    { id: 'main-8', cat: 'main-meal', zh: '青醬海鮮義大利麵', en: 'SEAFOOD SPAGHETTI WITH PESTO', price: 380 },
    { id: 'main-9', cat: 'main-meal', zh: '明太子燻鮭魚義大利麵', en: 'MENTAIKO SAUCE WITH SMOKED SALMON', price: 360 },
    { id: 'main-10', cat: 'main-meal', zh: '松露白醬鴨肉義大利麵', en: 'DUCK SPAGHETTI WITH WHITE TRUFFLED SAUCE', price: 380 },
    { id: 'main-11', cat: 'main-meal', zh: '白醬野菇鰻魚義大利麵 (蛋奶素)', en: 'VEGE EEL WITH MUSHROOM IN WHITE SAUCE (OVO-LACTO VEGETARIAN)', price: 340, tag: '蛋奶素' },

    // 3. 主廚來上菜 RECOMMENDATION
    { id: 'rec-1', cat: 'recommendation', zh: '松露干貝煎', en: 'FRIED SCALLOPS WITH TRUFFLE', price: 320, tag: '主廚推薦' },
    { id: 'rec-2', cat: 'recommendation', zh: '胡麻嫩煎松阪豬', en: 'PAN-FRIED MASTSUSAKA PORK WITH SESAME SAUCE', price: 340 },
    { id: 'rec-3', cat: 'recommendation', zh: '香煎老饕牛肋', en: 'FRIED BEEF RIBS', price: 360 },
    { id: 'rec-4', cat: 'recommendation', zh: '蒜香奶油烤食蔬', en: 'VEGETABLE PLATTER', price: 300 },
    { id: 'rec-5', cat: 'recommendation', zh: '火烤醬香豬肋排', en: 'ROASTED PORK RIBS', price: 360 },
    { id: 'rec-6', cat: 'recommendation', zh: '德式烤豬腳佐酸菜培根', en: 'ROASTED GERMAN STYLE PORK KNUCKLE', price: 420 },
    { id: 'rec-7', cat: 'recommendation', zh: '玉米脆片佐莎莎醬', en: 'TORTILLA CHIPS WITH SALSA', price: 180 },
    { id: 'rec-8', cat: 'recommendation', zh: '西班牙橄欖油蒜味蝦', en: 'SPANISH GARLIC SHRIMP', price: 260 },
    { id: 'rec-9', cat: 'recommendation', zh: '酥炸山藥佐明太子', en: 'CRISPY FRIED YAM WITH MENTAIKO SAUCE', price: 220 },

    // 4. 披薩屬於你 CHEF'S HANDMADE PIZZA
    { id: 'piz-1', cat: 'pizza', zh: '義式綜合起司披薩', en: 'MIXED CHEESE PIZZA', price: 320 },
    { id: 'piz-2', cat: 'pizza', zh: '黑松露蘑菇披薩', en: 'TRUFFLE AND MUSHROOM PIZZA', price: 340 },
    { id: 'piz-3', cat: 'pizza', zh: '西班牙臘腸橄欖披薩', en: 'CHORIZO PIZZA WITH OLIVES', price: 340 },
    { id: 'piz-4', cat: 'pizza', zh: '岩鹽蒜香牛肉披薩', en: 'BEEF PIZZA WITH ROCK SALT PIZZA', price: 340 },
    { id: 'piz-5', cat: 'pizza', zh: '香檸鮮蝦披薩', en: 'SHRIMP PIZZA WITH LEMONGRASS AND LIME', price: 360 },
    { id: 'piz-6', cat: 'pizza', zh: '燻鮭魚有機生菜披薩', en: 'SMOKED SALMON WITH BABY LEAF PIZZA', price: 380 },
    { id: 'piz-7', cat: 'pizza', zh: '台式蒜苗鴨肉披薩', en: 'DUCK WITH GARLIC BOLT PIZZA', price: 380, tag: '特色推薦' },
    { id: 'piz-8', cat: 'pizza', zh: '墨西哥酪梨嫩雞披薩', en: 'MEXICAN AVOCADO CHICKEN PIZZA', price: 360 },
    { id: 'piz-9', cat: 'pizza', zh: '奶香酥皮肉桂蘋果披薩', en: 'CINNAMON APPLE PUFF PASTRY PIZZA WITH MILK CRUMBLE', price: 340 },

    // 5. 膽固醇好夥伴 FRIED FOOD
    { id: 'fri-1', cat: 'fried', zh: '原味薯條', en: 'ORIGINAL FRIES', price: 260 },
    { id: 'fri-2', cat: 'fried', zh: '黑松露蛋黃醬薯條', en: 'TRUFFLE WITH MAYONNAISE SAUCE IN FRIES', price: 300 },
    { id: 'fri-3', cat: 'fried', zh: '酥炸唐揚雞塊', en: 'KARAAGE JAPANESE FRIED CHICKEN', price: 300 },
    { id: 'fri-4', cat: 'fried', zh: '酥炸洋蔥圈', en: 'DEEP FRIED ONION RINGS', price: 240 },
    { id: 'fri-5', cat: 'fried', zh: '酥炸乳酪條', en: 'DEEP FRIED CHEESE STICK', price: 260 },
    { id: 'fri-6', cat: 'fried', zh: '酥炸蘑菇', en: 'DEEP FRIED MUSHROOMS', price: 260 },
    { id: 'fri-7', cat: 'fried', zh: '辣雞翅', en: 'SPICY CHICKEN WINGS', price: 260 },
    { id: 'fri-8', cat: 'fried', zh: '酥炸巴沙魚佐塔塔醬', en: 'FRIED PANSA FISH WITH TARTAR SAUCE', price: 260 },
    { id: 'fri-9', cat: 'fried', zh: 'H&W 炸物拼盤（小｜薯條・唐揚雞塊・雞翅・乳酪條）', en: 'H&W DEEP FRIED PLATTER (Small)', price: 320 },
    { id: 'fri-10', cat: 'fried', zh: 'H&W 炸物拼盤（大｜薯條・唐揚雞塊・雞翅・乳酪條・洋蔥圈）', en: 'H&W DEEP FRIED PLATTER (Large)', price: 520, tag: '多人推薦' },
    { id: 'fri-11', cat: 'fried', zh: 'H&W 炸物拼盤（超大｜黑松露蛋黃醬薯條・唐揚雞塊・乳酪條・酥炸蘑菇・辣雞翅）', en: 'H&W DEEP FRIED PLATTER (Extra Large)', price: 820, tag: '包場必點' },

    // 6. 特色調酒 SIGNATURE COCKTAIL
    { id: 'sig-1', cat: 'signature', zh: '枕頭下的夢', en: 'SIGNATURE COCKTAIL', price: 380, tag: '特色調酒', desc: '風味元素：咖啡、熱帶水果、棉花糖' },
    { id: 'sig-2', cat: 'signature', zh: '黑芝麻糊了', en: 'SIGNATURE COCKTAIL', price: 380, tag: '特色調酒', desc: '風味元素：蘭姆酒、南瓜子、芭樂、柳橙、黑芝麻' },
    { id: 'sig-3', cat: 'signature', zh: '香草茶室', en: 'SIGNATURE COCKTAIL', price: 380, desc: '風味元素：伏特加、日式煎茶、香草、抹茶' },
    { id: 'sig-4', cat: 'signature', zh: '大人的烏龍茶', en: 'SIGNATURE COCKTAIL', price: 360, desc: '風味元素：伏特加、凍頂烏龍、白葡萄、熱帶水果' },
    { id: 'sig-5', cat: 'signature', zh: '梅有高粱', en: 'SIGNATURE COCKTAIL', price: 360, desc: '風味元素：高粱、蕃茄、蜂蜜、綠豆薏、鹽、梅子' },
    { id: 'sig-6', cat: 'signature', zh: '人上人', en: 'SIGNATURE COCKTAIL', price: 360, desc: '風味元素：山苦瓜、青蘋果、乳酸' },
    { id: 'sig-7', cat: 'signature', zh: '粉紅泡泡', en: 'SIGNATURE COCKTAIL', price: 360, desc: '風味元素：伯爵茶、粉紅胡椒、蔓越莓' },
    { id: 'sig-8', cat: 'signature', zh: '大人奶昔', en: 'SIGNATURE COCKTAIL', price: 360, desc: '風味元素：伏特加、草莓、起司、辣' },

    // 8. 各式調酒 H&W HOUSE SPECIAL
    { id: 'hs-1', cat: 'house-special', zh: '茶香酸酒', en: 'TEA SOUR', price: 300, desc: 'H&W House Special 茶香酸甜系特調。' },
    { id: 'hs-2', cat: 'house-special', zh: '茶香氣泡', en: 'TEA SPRITZ', price: 320, desc: 'H&W House Special 清爽茶香微氣泡特調。' },
    { id: 'hs-3', cat: 'house-special', zh: '水果酸酒', en: 'FRUIT SOUR', price: 280, desc: 'H&W House Special 鮮果酸甜系特調。' },
    { id: 'hs-4', cat: 'house-special', zh: '花香酸酒', en: 'FLOWER SOUR', price: 320, desc: 'H&W House Special 柔和花香酸甜系特調。' },
    { id: 'hs-5', cat: 'house-special', zh: '梅子酸酒', en: 'PLUM SOUR', price: 320, desc: 'H&W House Special 日式梅香酸甜特調。' },
    { id: 'hs-6', cat: 'house-special', zh: '草莓奶昔', en: 'STRAWBERRY MILKSHAKE', price: 360, desc: 'H&W House Special 香甜濃郁草莓奶昔系調酒。' },

    // 9. 琴酒 GIN'S CLASSIC COCKTAIL
    { id: 'gin-1', cat: 'gin', zh: '琴通寧', en: 'GIN TONIC', price: 300, desc: '琴酒為基底之經典氣泡長飲。' },
    { id: 'gin-2', cat: 'gin', zh: '琴費斯', en: 'GIN FIZZ', price: 320, desc: '琴酒、檸檬與蘇打水的經典清爽調酒。' },
    { id: 'gin-3', cat: 'gin', zh: '琴蕾', en: 'GIMLET', price: 300, desc: '琴酒與萊姆的俐落經典短飲。' },
    { id: 'gin-4', cat: 'gin', zh: '白色佳人', en: 'WHITE LADY', price: 300, desc: '琴酒、橙酒與檸檬的經典酸甜調酒。' },
    { id: 'gin-5', cat: 'gin', zh: '三葉草俱樂部', en: 'CLOVER CLUB', price: 300, desc: '琴酒結合覆盆莓與蛋白泡沫的經典調酒。' },
    { id: 'gin-6', cat: 'gin', zh: '飛行', en: 'AVIATION', price: 360, desc: '琴酒揉合紫羅蘭與黑櫻桃酒的典雅風味。' },
    { id: 'gin-7', cat: 'gin', zh: '馬丁尼', en: 'MARTINI', price: 320, desc: '琴酒與不甜苦艾酒的經典極致大人系調酒。' },
    { id: 'gin-8', cat: 'gin', zh: '雷格羅尼', en: 'NEGRONI', price: 340, desc: '琴酒、金巴利與甜苦艾酒之經典苦甜開胃酒。' },
    { id: 'gin-9', cat: 'gin', zh: '蜂之膝', en: "BEE'S KNEES", price: 300, desc: '琴酒搭配蜂蜜與檸檬汁的溫潤經典調酒。' },

    // 10. 蘭姆酒 RUM'S CLASSIC COCKTAIL
    { id: 'rum-1', cat: 'rum', zh: '殭屍', en: 'ZOMBIE', price: 360, desc: '多款蘭姆酒與熱帶果汁的濃烈經典 Tiki 調酒。' },
    { id: 'rum-2', cat: 'rum', zh: '鳳梨可樂達', en: 'PINA COLADA', price: 360, desc: '蘭姆酒結合鳳梨與椰奶的熱帶度假風味。' },
    { id: 'rum-3', cat: 'rum', zh: '黛綺莉', en: 'DAIQUIRI', price: 300, desc: '白蘭姆酒與新鮮萊姆的純粹酸甜經典。' },
    { id: 'rum-4', cat: 'rum', zh: '邁泰', en: 'MAI-TAI', price: 320, desc: '蘭姆酒、杏仁糖漿與柑橘香氣的經典調酒。' },
    { id: 'rum-5', cat: 'rum', zh: '自由古巴', en: 'CUBA LIBRE', price: 300, desc: '蘭姆酒搭配可樂與萊姆的暢快經典。' },

    // 11. 威士忌 WHISKEY'S CLASSIC COCKTAIL
    { id: 'whi-1', cat: 'whiskey', zh: '威士忌蘇打', en: 'WHISKEY HIGHBALL', price: 300, desc: '威士忌與強氣泡蘇打水的爽快組合。' },
    { id: 'whi-2', cat: 'whiskey', zh: '威士忌可樂', en: 'WHISKEY COKE', price: 300, desc: '威士忌與可樂的經典微甜長飲。' },
    { id: 'whi-3', cat: 'whiskey', zh: '威士忌酸酒', en: 'WHISKEY SOUR', price: 300, desc: '威士忌結合新鮮檸檬與酸甜比例的經典調酒。' },
    { id: 'whi-4', cat: 'whiskey', zh: '古典雞尾酒', en: 'OLD FASHION', price: 320, desc: '威士忌、方糖與苦精呈現醇厚木質酒香。' },
    { id: 'whi-5', cat: 'whiskey', zh: '曼哈頓', en: 'MANHATTAN', price: 320, desc: '威士忌、甜苦艾酒與苦精的經典濃郁雞尾酒。' },
    { id: 'whi-6', cat: 'whiskey', zh: '花花公子', en: 'BOULEVARDIER', price: 320, desc: '波本威士忌版本的尼格羅尼，醇厚帶焦糖苦韻。' },
    { id: 'whi-7', cat: 'whiskey', zh: '紙飛機', en: 'PAPER PLANE', price: 320, desc: '波本威士忌、阿佩羅與檸檬的平衡酸甜現代經典。' },

    // 12. 伏特加 VODKA'S CLASSIC COCKTAIL
    { id: 'vod-1', cat: 'vodka', zh: '柯夢波丹', en: 'COSMOPOLITAN', price: 300, desc: '伏特加、橙酒與蔓越莓的經典果酸調酒。' },
    { id: 'vod-2', cat: 'vodka', zh: '激情海灘', en: 'SEX ON THE BEACH', price: 320, desc: '伏特加搭配水蜜桃與蔓越莓柳橙的果香調酒。' },
    { id: 'vod-3', cat: 'vodka', zh: '莫斯科騾子', en: 'MOSCOW MULE', price: 300, desc: '伏特加、萊姆汁與薑汁汽水的清涼經典。' },
    { id: 'vod-4', cat: 'vodka', zh: '黑色俄羅斯', en: 'BLACK RUSSIAN', price: 300, desc: '伏特加與咖啡香甜酒的濃醇經典短飲。' },
    { id: 'vod-5', cat: 'vodka', zh: '神風特攻隊', en: 'KAMIKAZE', price: 300, desc: '伏特加、橙酒與萊姆的俐落酸甜經典。' },

    // 13. 龍舌蘭 TEQUILA'S CLASSIC COCKTAIL
    { id: 'teq-1', cat: 'tequila', zh: '瑪格麗特', en: 'MAGRITA', price: 300, desc: '龍舌蘭、橙酒與萊姆的經典微鹹酸甜調酒。' },
    { id: 'teq-2', cat: 'tequila', zh: '暗黑破壞神', en: 'EL DIABLO', price: 320, desc: '龍舌蘭搭配黑醋栗香甜酒與薑汁汽水的層次調酒。' },
    { id: 'teq-3', cat: 'tequila', zh: '墨西哥騾子', en: 'MEXICO MULE', price: 300, desc: '龍舌蘭、萊姆與薑汁汽水的辛香爽口組合。' },

    // 14. 其他經典調酒 CLASSIC COCKTAIL
    { id: 'cla-1', cat: 'classic', zh: '野莓琴費士', en: 'SLOE GIN FIZZ', price: 320, desc: '黑刺李琴酒與氣泡結合莓果酸甜的柔和長飲。' },
    { id: 'cla-2', cat: 'classic', zh: '野格炸彈', en: 'JAGER BOMB', price: 360, desc: '野格草本利口酒搭配紅牛機能飲料的派對經典。' },
    { id: 'cla-3', cat: 'classic', zh: '側車', en: 'SIDE CAR', price: 420, desc: '白蘭地、橙酒與檸檬汁的經典濃郁酸甜調酒。' },
    { id: 'cla-4', cat: 'classic', zh: '皮斯可', en: 'PISCO SOUR', price: 380, desc: '南美皮斯可白蘭地與檸檬泡沫的經典代表作。' },
    { id: 'cla-5', cat: 'classic', zh: '綠色蚱蜢', en: 'GRASSHOPPER', price: 320, desc: '薄荷與白可可香甜酒打造的甜點奶香系調酒。' },
    { id: 'cla-6', cat: 'classic', zh: '日本拖鞋', en: 'JAPANESE SLIPPER', price: 300, desc: '哈密瓜香甜酒、橙酒與檸檬的翠綠果香經典。' },
    { id: 'cla-7', cat: 'classic', zh: '杏仁酸酒', en: 'AMORTO SOUR', price: 320, desc: '杏仁香甜酒與檸檬平衡出堅果般的柔和酸甜。' },
    { id: 'cla-8', cat: 'classic', zh: '桑格利亞(紅酒/白酒)', en: 'SANGRIA(RED/WHITE)', price: 360, desc: '西班牙經典水果浸漬紅／白葡萄酒。' },
    { id: 'cla-9', cat: 'classic', zh: '長島冰茶', en: 'LONG ISLAND', price: 360, desc: '多種烈酒混調檸檬與可樂的高酒感經典。' },
    { id: 'cla-10', cat: 'classic', zh: '長島冰茶2.0', en: 'LONG ISLAND 2.0', price: 460, tag: '重酒感', desc: '升級濃厚版本的長島冰茶，酒感更紮實。' },

    // 15. 無酒精飲料 SOFT DRINK & NON ALCOHOL
    { id: 'sof-1', cat: 'soft-drink', zh: '熱帶水果風味飲', en: 'TROPICAL FRUIT FLAVOUR DRINK', price: 260, desc: '無酒精熱帶綜合水果調飲，果香繽紛清爽。' },
    { id: 'sof-2', cat: 'soft-drink', zh: '紅牛機能飲料', en: 'RED BULL', price: 120, desc: '冰鎮紅牛能量飲（無酒精）。' },
    { id: 'sof-3', cat: 'soft-drink', zh: '可口可樂', en: 'COCA COLA', price: 80, desc: '經典冰涼碳酸飲品。' },
    { id: 'sof-4', cat: 'soft-drink', zh: '雪碧', en: 'SPRITE', price: 80, desc: '清爽檸檬萊姆汽水。' },
    { id: 'sof-5', cat: 'soft-drink', zh: '薑汁汽水', en: 'GINGER ALE', price: 80, desc: '微辛清爽薑汁氣泡飲。' },
    { id: 'sof-6', cat: 'soft-drink', zh: '通寧水', en: 'TONIC WATER', price: 80, desc: '微苦回甘氣泡通寧水。' },
    { id: 'sof-7', cat: 'soft-drink', zh: '蘋果汁', en: 'APPLE JUICE', price: 80, desc: '香甜爽口蘋果果汁。' },
    { id: 'sof-8', cat: 'soft-drink', zh: '蔓越莓汁', en: 'CRANBERRY JUICE', price: 80, desc: '微酸開胃蔓越莓果汁。' },
    { id: 'sof-9', cat: 'soft-drink', zh: '熱柚子茶', en: 'CITRON TEA(HOT)', price: 160, desc: '溫潤暖胃的韓式熱香柚茶。' },
    { id: 'sof-10', cat: 'soft-drink', zh: '熱可可', en: 'CHOCOLATE MILK(HOT)', price: 160, desc: '香濃溫暖熱可可牛奶。' }
  ];

  function initMenuPage() {
    const subcatsEl = document.getElementById('menu-subcats');
    const catalogEl = document.getElementById('menu-catalog');
    const searchEl = document.getElementById('menu-search');
    const filterBtns = document.querySelectorAll('[data-filter]');
    if (!subcatsEl || !catalogEl || !searchEl || filterBtns.length === 0) return;

    let activeCategory = 'all';
    let searchKeyword = '';

    function syncFilterButtons() {
      filterBtns.forEach((btn) => {
        const val = btn.getAttribute('data-filter');
        const isMatch = val === activeCategory;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-selected', String(isMatch));
      });
    }

    function renderSubcats() {
      const allBtn = `<button class="subcat-pill ${activeCategory === 'all' ? 'is-active' : ''}" type="button" data-subcat="all">全部 15 類</button>`;
      const catBtns = MENU_CATEGORIES
        .map((c) => `<button class="subcat-pill ${activeCategory === c.id ? 'is-active' : ''}" type="button" data-subcat="${c.id}">${c.zh} ${c.en}</button>`)
        .join('');
      subcatsEl.innerHTML = allBtn + catBtns;
    }

    function matchesSearch(item, cat, query) {
      if (!query) return true;
      const haystack = [item.zh, item.en, item.desc || '', item.tag || '', cat.zh, cat.en]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    }

    function renderCatalog() {
      const preorderMap = new Map(loadPreorderItems().map((item) => [item.id, item.qty]));
      const query = searchKeyword.trim().toLowerCase();

      const categoriesToShow = MENU_CATEGORIES.filter((c) => activeCategory === 'all' || c.id === activeCategory);

      const blocksHtml = categoriesToShow
        .map((cat) => {
          const items = MENU_ITEMS.filter((item) => item.cat === cat.id && matchesSearch(item, cat, query));

          const showCraftBanner = cat.hasCraftBeerNotice && (!query || '精釀啤酒 craft beer 現場挑選 酒 紅酒 白酒 生啤 一口悶 shot 聚寶盆'.includes(query));
          if (items.length === 0 && !showCraftBanner) {
            return '';
          }

          const craftNotice = showCraftBanner
            ? `
              <div class="craft-beer-card">
                <div>
                  <span class="badge badge-accent">酒！ALCOHOL!｜現場酒單挑選</span>
                  <h3 class="card-title" style="margin-top: 0.45rem;">精釀啤酒・紅白酒・生啤・一口悶（Shot）・聚寶盆</h3>
                  <p class="card-text">精釀啤酒依每日進貨輪替不列出固定品項；本區亦供應紅／白酒、生啤酒、一口悶（Shot）與派對聚寶盆，歡迎到店親自挑選或請店員推薦。</p>
                </div>
                <span class="price-tag">依現場酒單計價</span>
              </div>
            `
            : '';

          const cardsHtml = items
            .map((item) => {
              const qty = preorderMap.get(item.id) || 0;
              const isDrink = cat.group === 'drinks';
              const tagHtml = item.tag ? `<span class="badge badge-accent">${item.tag}</span>` : '';
              const descHtml = isDrink && item.desc ? `<p class="menu-item-desc">${item.desc}</p>` : '';
              const btnClass = qty > 0 ? 'btn btn-outline btn-sm btn-added' : 'btn btn-outline btn-sm';
              const btnLabel = qty > 0 ? `✓ 已加入${qty > 1 ? ` ×${qty}` : ''}` : '加入包場預點';

              return `
                <article class="menu-card">
                  <div>
                    <div class="menu-card-top">
                      <div>
                        <h3 class="menu-item-zh">${item.zh}</h3>
                        <p class="menu-item-en">${item.en}</p>
                      </div>
                      ${tagHtml}
                    </div>
                    ${descHtml}
                  </div>
                  <div class="menu-card-footer">
                    <span class="price-tag">${formatNT(item.price)}</span>
                    <button class="${btnClass}" type="button" data-add-preorder="${item.id}">
                      ${btnLabel}
                    </button>
                  </div>
                </article>
              `;
            })
            .join('');

          return `
            <section class="menu-category-block" aria-labelledby="cat-heading-${cat.id}">
              <div class="menu-category-heading">
                <h2 id="cat-heading-${cat.id}">${cat.zh}</h2>
                <span>${cat.en}</span>
              </div>
              <div class="grid-3">
                ${craftNotice}
                ${cardsHtml}
              </div>
            </section>
          `;
        })
        .filter(Boolean)
        .join('');

      if (!blocksHtml) {
        catalogEl.innerHTML = `
          <div class="card card-body card--static" style="text-align: center;">
            <h2 class="card-title">找不到符合「${searchKeyword.trim()}」的餐酒品項</h2>
            <p class="card-text">請嘗試其他中英文關鍵字或切換回全部餐酒分類。</p>
            <div style="margin-top: 1rem;">
              <button id="reset-menu-filter" class="btn btn-primary btn-sm" type="button">重設篩選與搜尋</button>
            </div>
          </div>
        `;
        return;
      }

      catalogEl.innerHTML = blocksHtml;
    }

    function updatePreorderPanel() {
      const items = loadPreorderItems();
      const countEl = document.getElementById('preorder-count');
      const subtotalEl = document.getElementById('preorder-subtotal');
      const listEl = document.getElementById('preorder-list');
      if (!countEl || !subtotalEl || !listEl) return;

      const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
      const totalAmount = items.reduce((sum, item) => sum + item.price * item.qty, 0);

      countEl.textContent = String(totalQty);
      subtotalEl.textContent = formatNT(totalAmount);

      if (items.length === 0) {
        listEl.innerHTML = '<li class="card-text">目前尚未挑選任何包場預點餐點，點擊上方品項即可加入。</li>';
        return;
      }

      listEl.innerHTML = items
        .map(
          (item) => `
          <li class="preorder-row">
            <div>
              <strong>${item.zh}</strong>
              <span class="card-text">（${formatNT(item.price)} × ${item.qty}）</span>
            </div>
            <div class="qty-controls">
              <button class="qty-btn" type="button" data-preorder-dec="${item.id}" aria-label="減少 ${item.zh} 數量">−</button>
              <span>${item.qty}</span>
              <button class="qty-btn" type="button" data-preorder-inc="${item.id}" aria-label="增加 ${item.zh} 數量">＋</button>
              <button class="qty-btn" type="button" data-preorder-del="${item.id}" aria-label="移除 ${item.zh}">✕</button>
            </div>
          </li>
        `
        )
        .join('');
    }

    function addPreorderItem(itemId) {
      const target = MENU_ITEMS.find((m) => m.id === itemId);
      if (!target) return;
      const items = loadPreorderItems();
      const existing = items.find((i) => i.id === itemId);
      if (existing) {
        existing.qty += 1;
      } else {
        items.push({ id: target.id, zh: target.zh, en: target.en, price: target.price, qty: 1 });
      }
      savePreorderItems(items);
      syncPreorderBadges({ shake: true });
      updatePreorderPanel();
      renderCatalog();
      showToast(`✓ 已加入「${target.zh}」至包場預點清單`);
    }

    function changePreorderQty(itemId, delta) {
      let items = loadPreorderItems();
      const target = items.find((i) => i.id === itemId);
      if (!target) return;
      target.qty += delta;
      if (target.qty <= 0) {
        items = items.filter((i) => i.id !== itemId);
      }
      savePreorderItems(items);
      syncPreorderBadges({ shake: false });
      updatePreorderPanel();
      renderCatalog();
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-filter') || 'all';
        syncFilterButtons();
        renderSubcats();
        renderCatalog();
      });
    });

    subcatsEl.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-subcat]');
      if (!btn) return;
      activeCategory = btn.getAttribute('data-subcat') || 'all';
      syncFilterButtons();
      renderSubcats();
      renderCatalog();
    });

    searchEl.addEventListener('input', () => {
      searchKeyword = searchEl.value;
      renderCatalog();
    });

    catalogEl.addEventListener('click', (event) => {
      const addBtn = event.target.closest('[data-add-preorder]');
      if (addBtn) {
        addPreorderItem(addBtn.getAttribute('data-add-preorder'));
        return;
      }
      const resetBtn = event.target.closest('#reset-menu-filter');
      if (resetBtn) {
        activeCategory = 'all';
        searchKeyword = '';
        searchEl.value = '';
        syncFilterButtons();
        renderSubcats();
        renderCatalog();
      }
    });

    const listEl = document.getElementById('preorder-list');
    if (listEl) {
      listEl.addEventListener('click', (event) => {
        const inc = event.target.closest('[data-preorder-inc]');
        const dec = event.target.closest('[data-preorder-dec]');
        const del = event.target.closest('[data-preorder-del]');
        if (inc) changePreorderQty(inc.getAttribute('data-preorder-inc'), 1);
        if (dec) changePreorderQty(dec.getAttribute('data-preorder-dec'), -1);
        if (del) changePreorderQty(del.getAttribute('data-preorder-del'), -9999);
      });
    }

    const toggleWrapBtn = document.getElementById('preorder-toggle-btn');
    const itemsWrap = document.getElementById('preorder-items-wrap');
    if (toggleWrapBtn && itemsWrap) {
      toggleWrapBtn.addEventListener('click', () => {
        const isHidden = itemsWrap.hidden;
        itemsWrap.hidden = !isHidden;
        toggleWrapBtn.setAttribute('aria-expanded', String(isHidden));
        toggleWrapBtn.textContent = isHidden ? '收合明細' : '展開明細';
      });
    }

    const clearBtn = document.getElementById('preorder-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        savePreorderItems([]);
        syncPreorderBadges({ shake: false });
        updatePreorderPanel();
        renderCatalog();
        showToast('已清空包場預先點餐清單');
      });
    }

    syncFilterButtons();
    renderSubcats();
    renderCatalog();
    updatePreorderPanel();
  }

  /* ------------------------------------------------------------------------
     4. Space Page (services.html): Calculator, Validation, Lightbox
     ------------------------------------------------------------------------ */
  function initSpaceLightbox() {
    const lightbox = document.getElementById('space-lightbox');
    const triggers = document.querySelectorAll('.lightbox-trigger');
    if (!lightbox || triggers.length === 0) return;

    const titleEl = document.getElementById('lightbox-title');
    const codeEl = document.getElementById('lightbox-code');
    const specsEl = document.getElementById('lightbox-specs');
    const frameEl = lightbox.querySelector('.lightbox-media .media-frame');
    const placeholderEl = frameEl ? frameEl.querySelector('.media-placeholder') : null;
    const closeBtn = lightbox.querySelector('[data-close-lightbox]');
    let lastTrigger = null;

    function openLightbox(trigger) {
      lastTrigger = trigger;
      const imgSrc = trigger.getAttribute('data-lightbox-img');
      const imgAlt = trigger.getAttribute('data-lightbox-alt') || trigger.getAttribute('data-lightbox-title') || '空間預覽';
      if (titleEl) titleEl.textContent = trigger.getAttribute('data-lightbox-title') || '空間預覽';
      if (codeEl) codeEl.textContent = trigger.getAttribute('data-lightbox-code') || '';
      if (specsEl) specsEl.textContent = trigger.getAttribute('data-lightbox-specs') || '';
      if (frameEl) {
        const existingImg = frameEl.querySelector('img');
        if (imgSrc) {
          if (placeholderEl) placeholderEl.hidden = true;
          if (existingImg) {
            existingImg.src = imgSrc;
            existingImg.alt = imgAlt;
          } else {
            const img = document.createElement('img');
            img.src = imgSrc;
            img.alt = imgAlt;
            frameEl.appendChild(img);
          }
        } else {
          if (existingImg) existingImg.remove();
          if (placeholderEl) placeholderEl.hidden = false;
        }
      }
      lightbox.hidden = false;
      document.body.classList.add('modal-open');
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.classList.remove('modal-open');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    triggers.forEach((btn) => {
      btn.addEventListener('click', () => openLightbox(btn));
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }

  function initSpacePage() {
    const form = document.getElementById('buyout-inquiry-form');
    const dayTypeEl = document.getElementById('calc-day-type');
    const rangeEl = document.getElementById('calc-guests-range');
    const adultsEl = document.getElementById('calc-adults');
    const childrenEl = document.getElementById('calc-children');
    const infantsEl = document.getElementById('calc-infants');
    if (!form || !dayTypeEl || !rangeEl || !adultsEl || !childrenEl || !infantsEl) return;

    const dateInput = document.getElementById('inq-date');
    const guestsInput = document.getElementById('inq-guests');
    const todayStr = getTodayLocalISO();
    if (dateInput) {
      dateInput.setAttribute('min', todayStr);
    }

    function calculateBuyout() {
      const dayType = dayTypeEl.value;
      const totalGuests = Math.min(30, Math.max(15, parseInt(adultsEl.value || '15', 10)));
      const rawChildren = Math.max(0, parseInt(childrenEl.value || '0', 10));
      const children = Math.min(rawChildren, totalGuests);
      const infants = Math.max(0, parseInt(infantsEl.value || '0', 10));
      const adults = totalGuests - children;

      const base = dayType === 'weekend' ? 25000 : 20000;
      const effectiveGuests = adults + children * 0.5;
      const extraGuests = Math.max(0, effectiveGuests - 15);
      const extraFee = Math.round(extraGuests * 500);
      const subtotal = base + extraFee;
      const serviceFee = Math.round(subtotal * 0.1);
      const total = subtotal + serviceFee;
      const perPerson = Math.round(total / totalGuests);

      const baseOut = document.getElementById('calc-base-output');
      const extraOut = document.getElementById('calc-extra-output');
      const serviceOut = document.getElementById('calc-service-output');
      const totalOut = document.getElementById('calc-total-output');
      const perPersonOut = document.getElementById('calc-per-person-output');
      const noteEl = document.getElementById('calc-note');

      if (baseOut) baseOut.textContent = formatNT(base);
      if (extraOut) extraOut.textContent = formatNT(extraFee);
      if (serviceOut) serviceOut.textContent = formatNT(serviceFee);
      if (totalOut) totalOut.textContent = formatNT(total);
      if (perPersonOut) perPersonOut.textContent = `${formatNT(perPerson)}／人`;
      if (noteEl) {
        noteEl.textContent = `目前試算 ${totalGuests}/30 位（成人 ${adults} 位、12 歲以下半價 ${children} 位、嬰兒 ${infants} 位不收費）；換算計費人頭 ${effectiveGuests} 位。`;
      }

      return { dayType, totalGuests, adults, children, infants, base, extraFee, serviceFee, total, perPerson };
    }

    function syncGuestCount(sourceEl) {
      const clamped = Math.min(30, Math.max(15, parseInt(sourceEl.value || '15', 10)));
      rangeEl.value = String(clamped);
      adultsEl.value = String(clamped);
      if (guestsInput && sourceEl !== guestsInput) {
        guestsInput.value = String(clamped);
      }
      calculateBuyout();
    }

    rangeEl.addEventListener('input', () => syncGuestCount(rangeEl));
    adultsEl.addEventListener('input', () => syncGuestCount(adultsEl));
    adultsEl.addEventListener('change', () => syncGuestCount(adultsEl));
    [dayTypeEl, childrenEl, infantsEl].forEach((el) => {
      el.addEventListener('input', calculateBuyout);
      el.addEventListener('change', calculateBuyout);
    });

    function renderImportedPreorder() {
      const container = document.getElementById('imported-preorder-list');
      if (!container) return;
      const items = loadPreorderItems();
      if (items.length === 0) {
        container.innerHTML = '尚未從「精選餐酒」頁加入預點餐點（可略過，或前往菜單頁點選後自動帶入）。';
        return;
      }

      const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
      const rows = items
        .map((i) => `<li>${i.zh} × ${i.qty}（${formatNT(i.price * i.qty)}）</li>`)
        .join('');
      container.innerHTML = `
        <ul class="bullet-list" style="margin-top: 0;">${rows}</ul>
        <p style="margin: 0.65rem 0 0; font-weight: 700; color: var(--color-accent);">預點餐酒小計：${formatNT(subtotal)}（可折抵包場低消）</p>
      `;
    }

    const clearImportedBtn = document.getElementById('clear-imported-preorder');
    if (clearImportedBtn) {
      clearImportedBtn.addEventListener('click', () => {
        savePreorderItems([]);
        syncPreorderBadges({ shake: false });
        renderImportedPreorder();
        showToast('已清除預先點餐明細');
      });
    }

    function setFieldError(inputEl, errorId, message) {
      const errEl = document.getElementById(errorId);
      if (inputEl) {
        inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
      }
      if (errEl) {
        errEl.textContent = message || '';
      }
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const nameEl = document.getElementById('inq-name');
      const phoneEl = document.getElementById('inq-phone');
      const dateEl = document.getElementById('inq-date');
      const guestsEl = document.getElementById('inq-guests');
      const orgEl = document.getElementById('inq-org');
      const timeEl = document.getElementById('inq-time');
      const typeEl = document.getElementById('inq-type');
      const avEl = document.getElementById('inq-av');
      const noteEl = document.getElementById('inq-note');

      const nameVal = (nameEl?.value || '').trim();
      const phoneVal = (phoneEl?.value || '').trim();
      const dateVal = (dateEl?.value || '').trim();
      const guestsVal = parseInt(guestsEl?.value || '0', 10);

      let firstInvalid = null;

      if (!nameVal) {
        setFieldError(nameEl, 'err-name', '請填寫聯絡人姓名');
        firstInvalid = firstInvalid || nameEl;
      } else {
        setFieldError(nameEl, 'err-name', '');
      }

      if (!/^09\d{8}$/.test(phoneVal)) {
        setFieldError(phoneEl, 'err-phone', '請輸入正確台灣手機號碼（09 開頭共 10 碼數字）');
        firstInvalid = firstInvalid || phoneEl;
      } else {
        setFieldError(phoneEl, 'err-phone', '');
      }

      const currentToday = getTodayLocalISO();
      if (!dateVal) {
        setFieldError(dateEl, 'err-date', '請選擇預計包場日期');
        firstInvalid = firstInvalid || dateEl;
      } else if (dateVal < currentToday) {
        setFieldError(dateEl, 'err-date', '包場日期不可選擇過去日期');
        firstInvalid = firstInvalid || dateEl;
      } else {
        setFieldError(dateEl, 'err-date', '');
      }

      if (Number.isNaN(guestsVal) || guestsVal < 15 || guestsVal > 30) {
        setFieldError(guestsEl, 'err-guests', '2F 包場人數需介於 15～30 人之間');
        firstInvalid = firstInvalid || guestsEl;
      } else {
        setFieldError(guestsEl, 'err-guests', '');
      }

      if (firstInvalid) {
        firstInvalid.focus();
        showToast('請檢查並修正表單紅色欄位');
        return;
      }

      // Sync calculator headcount to validated inquiry headcount for summary snapshot
      adultsEl.value = String(guestsVal);
      rangeEl.value = String(guestsVal);
      const calc = calculateBuyout();

      const dayLabel = calc.dayType === 'weekend' ? '假日（五、六）' : '平日（日～四）';
      const preorderItems = loadPreorderItems();
      const preorderLines = preorderItems.length > 0
        ? preorderItems.map((i) => `- ${i.zh} (${i.en}) × ${i.qty} = ${formatNT(i.price * i.qty)}`).join('\n')
        : '（無預先點餐，現場點選或後續洽談）';
      const preorderTotal = preorderItems.reduce((sum, i) => sum + i.price * i.qty, 0);

      const summaryText = [
        '【h&w restaurant and bar｜2F 全區包場詢價單】',
        `聯絡人：${nameVal}`,
        `聯絡手機：${phoneVal}`,
        `單位／社團：${(orgEl?.value || '').trim() || '私人聚會'}`,
        `預計日期與時段：${dateVal}｜${(timeEl?.value || '').trim() || '4 小時'}`,
        `活動類型：${typeEl?.value || ''}`,
        `預計人數：共 ${guestsVal} 位（含 12 歲以下 ${calc.children} 位、嬰兒 ${calc.infants} 位）`,
        `低消試算（${dayLabel}）：基準 ${formatNT(calc.base)} + 加人 ${formatNT(calc.extraFee)} + 10% 服務費 ${formatNT(calc.serviceFee)} = 預估 ${formatNT(calc.total)}（平均 ${formatNT(calc.perPerson)}／人）`,
        `視聽設備需求：${avEl?.value || ''}`,
        '',
        '【包場預先點餐明細】',
        preorderLines,
        preorderItems.length > 0 ? `預點小計：${formatNT(preorderTotal)}（可折抵低消）` : '',
        '',
        `備註需求：${(noteEl?.value || '').trim() || '無'}`,
        '※ 已知悉不可使用拉炮、仙女棒、砸鮮奶油及刮鬍泡。'
      ]
        .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
        .join('\n');

      const successBox = document.getElementById('buyout-success-box');
      if (successBox) {
        successBox.hidden = false;
        successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      const summaryCard = document.getElementById('inquiry-summary-card');
      const summaryPre = document.getElementById('inquiry-summary-text');
      const mailtoBtn = document.getElementById('mailto-summary-btn');
      if (summaryCard && summaryPre) {
        summaryPre.textContent = summaryText;
        summaryCard.hidden = false;
      }
      if (mailtoBtn) {
        const subject = encodeURIComponent(`2F 包場詢價｜${dateVal}｜${nameVal}`);
        const body = encodeURIComponent(summaryText);
        mailtoBtn.href = `mailto:placeholder@hw-bar.example?subject=${subject}&body=${body}`;
      }

      form.reset();
      if (dateInput) dateInput.setAttribute('min', currentToday);
      showToast('✓ 已收到您的 2F 包場詢價！');
    });

    const copyBtn = document.getElementById('copy-summary-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const text = document.getElementById('inquiry-summary-text')?.textContent || '';
        copyToClipboard(
          text,
          () => showToast('已複製包場詢價內容！請貼至 IG / FB 私訊我們'),
          () => showToast('瀏覽器未允許自動複製，請手動選取文字複製')
        );
      });
    }

    calculateBuyout();
    renderImportedPreorder();
  }

  /* ------------------------------------------------------------------------
     5. FAQ Single-Open Accordion (services.html & contact.html)
     ------------------------------------------------------------------------ */
  function initFaqAccordions() {
    const accordions = document.querySelectorAll('[data-faq-accordion]');
    if (accordions.length === 0) return;

    accordions.forEach((list) => {
      list.addEventListener('click', (event) => {
        const trigger = event.target.closest('.faq-trigger');
        if (!trigger) return;
        const currentItem = trigger.closest('.faq-item');
        if (!currentItem) return;

        const willOpen = !currentItem.classList.contains('is-open');

        // Single-open mode: collapse all other open items in this FAQ list
        list.querySelectorAll('.faq-item').forEach((item) => {
          const itemTrigger = item.querySelector('.faq-trigger');
          if (item === currentItem) {
            item.classList.toggle('is-open', willOpen);
            if (itemTrigger) itemTrigger.setAttribute('aria-expanded', String(willOpen));
          } else {
            item.classList.remove('is-open');
            if (itemTrigger) itemTrigger.setAttribute('aria-expanded', 'false');
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Boot Application
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    syncPreorderBadges({ shake: false });
    initCopyButtons();
    initNavigation();
    initBookingModal();
    initPlaceholderNotices();
    initMenuPage();
    initSpaceLightbox();
    initSpacePage();
    initFaqAccordions();
  });
})();
