/* ==========================================================================
   h&w restaurant and bar — Shared Vanilla JavaScript
   Zero frameworks / zero dependencies. Progressive enhancement by DOM check.
   ========================================================================== */

(() => {
  'use strict';

  const PREORDER_STORAGE_KEY = 'hw_preorder_items';

  /* ------------------------------------------------------------------------
     1. Utilities: Currency Format, Toast, Storage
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

  /* ------------------------------------------------------------------------
     2. Global Navbar Toggle & Booking Modal & Placeholder Notices
     ------------------------------------------------------------------------ */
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
    document.querySelectorAll('[data-placeholder-notice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const msg = btn.getAttribute('data-placeholder-notice') || '此連結待店家補齊實名網址';
        showToast(msg);
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Menu Page (menu.html): Bilingual 15-Category Catalog & Pre-order Cart
     ------------------------------------------------------------------------ */
  const MENU_CATEGORIES = [
    // Food (5 categories)
    { id: 'appetizer', group: 'food', zh: '開胃菜', en: 'APPETIZER' },
    { id: 'main-meal', group: 'food', zh: '誰來晚餐', en: 'MAIN MEAL' },
    { id: 'recommendation', group: 'food', zh: '主廚來上菜', en: 'RECOMMENDATION' },
    { id: 'pizza', group: 'food', zh: '披薩屬於你', en: "CHEF'S HANDMADE PIZZA" },
    { id: 'fried', group: 'food', zh: '膽固醇好夥伴', en: 'FRIED FOOD' },
    // Drinks (10 categories)
    { id: 'signature', group: 'drinks', zh: '當季特色調酒', en: 'SIGNATURE COCKTAIL' },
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

  // Structured placeholder menu items (Food cards intentionally omit flavor descriptions per PRD)
  const MENU_ITEMS = [
    // 1. 開胃菜 APPETIZER
    { id: 'app-1', cat: 'appetizer', zh: '蒜香橄欖油炒綜合野菇', en: 'Garlic Sautéed Wild Mushrooms', price: 240, tag: '推薦' },
    { id: 'app-2', cat: 'appetizer', zh: '凱薩溫沙拉佐烤培根', en: 'Warm Caesar Salad with Crispy Bacon', price: 260 },
    { id: 'app-3', cat: 'appetizer', zh: '巴薩米克醋漬伊比利火腿盤', en: 'Iberico Ham & Balsamic Platter', price: 320 },

    // 2. 誰來晚餐 MAIN MEAL
    { id: 'main-1', cat: 'main-meal', zh: '嫩煎美國板翼牛排佐紅酒醬', en: 'Pan-Seared Flat Iron Steak', price: 520, tag: '招牌' },
    { id: 'main-2', cat: 'main-meal', zh: '黑松露野菇奶油寬扁麵', en: 'Black Truffle Mushroom Fettuccine', price: 360, tag: '推薦' },
    { id: 'main-3', cat: 'main-meal', zh: '普羅旺斯香草烤春雞', en: 'Herb-Roasted Spring Chicken', price: 460 },

    // 3. 主廚來上菜 RECOMMENDATION
    { id: 'rec-1', cat: 'recommendation', zh: '油封櫻桃鴨腿佐橙香醬汁', en: 'Duck Confit with Citrus Jus', price: 540, tag: '主廚推薦' },
    { id: 'rec-2', cat: 'recommendation', zh: '紅酒慢燉牛頰肉佐馬鈴薯泥', en: 'Red Wine Braised Beef Cheek', price: 560 },

    // 4. 披薩屬於你 CHEF'S HANDMADE PIZZA
    { id: 'piz-1', cat: 'pizza', zh: '帕瑪火腿芝麻葉手作披薩', en: 'Prosciutto & Arugula Handmade Pizza', price: 380, tag: '推薦' },
    { id: 'piz-2', cat: 'pizza', zh: '經典瑪格麗特水牛起司披薩', en: 'Classic Margherita Pizza', price: 320 },
    { id: 'piz-3', cat: 'pizza', zh: '墨西哥辣腸三重起司披薩', en: 'Spicy Pepperoni Triple Cheese Pizza', price: 360 },

    // 5. 膽固醇好夥伴 FRIED FOOD
    { id: 'fri-1', cat: 'fried', zh: '黑松露帕瑪森脆薯', en: 'Truffle Parmesan French Fries', price: 220, tag: '人氣下酒' },
    { id: 'fri-2', cat: 'fried', zh: '黃金酥炸雞翅佐酸辣醬', en: 'Crispy Chicken Wings', price: 260 },
    { id: 'fri-3', cat: 'fried', zh: '綜合炸物拼盤（薯條／雞塊／洋蔥圈）', en: 'Grand Fried Party Platter', price: 420, tag: '包場必點' },

    // 6. 當季特色調酒 SIGNATURE COCKTAIL
    { id: 'sig-1', cat: 'signature', zh: '烏龍琥珀古典', en: 'Oolong Amber Old Fashioned', price: 360, tag: '當季主打', desc: '焙火烏龍茶浸漬波本威士忌、黑糖苦精與煙燻橙皮，尾韻溫潤帶木質辛香。' },
    { id: 'sig-2', cat: 'signature', zh: '大坪林夜霧', en: 'Dapinglin Night Mist', price: 350, desc: '佛手柑琴酒搭配白桃果泥與接骨木花通寧，清爽微氣泡伴隨花果清香。' },

    // 7. 酒！ ALCOHOL! (Craft beer handled via dedicated overview card)
    { id: 'alc-1', cat: 'alcohol', zh: '精選生啤酒（500ml）', en: 'House Draft Beer', price: 220, tag: '球賽必備', desc: '綿密泡沫搭配清爽麥芽甜韻，低苦度易飲，適合搭佐炸物與披薩。' },
    { id: 'alc-2', cat: 'alcohol', zh: '精選紅／白葡萄酒（單杯）', en: 'House Red / White Wine by Glass', price: 260, desc: '當期歐陸精選佐餐酒，果香與單寧平衡，適合搭配肉類主餐或火腿盤。' },
    { id: 'alc-3', cat: 'alcohol', zh: '一口悶 Shot 組（6 杯）', en: 'Party Shot Flight (6 Shots)', price: 780, tag: '聚會炒熱', desc: '特調酸甜果香與草本利口酒組合，適合部門慶功與社團舉杯同歡。' },
    { id: 'alc-4', cat: 'alcohol', zh: '派對聚寶盆 Punch Bowl（4–6 人份）', en: 'Group Punch Bowl', price: 1400, tag: '包場推薦', desc: '以蘭姆酒與熱帶百香柳橙調和之大份量共享調酒，果香濃郁順口。' },

    // 8. 各式調酒 H&W HOUSE SPECIAL
    { id: 'hs-1', cat: 'house-special', zh: '微醺百香莫西多', en: 'Passionfruit Mojito', price: 330, desc: '新鮮薄荷葉與百香果酸甜融合白蘭姆酒，爽口解膩、接受度極高。' },
    { id: 'hs-2', cat: 'house-special', zh: '迷迭香柚子費茲', en: 'Rosemary Yuzu Fizz', price: 340, tag: '推薦', desc: '日本柚子汁、迷迭香草本氣息與微氣泡感，入口明亮乾淨。' },

    // 9. 琴酒 GIN'S CLASSIC COCKTAIL
    { id: 'gin-1', cat: 'gin', zh: '經典琴通寧', en: 'Gin & Tonic', price: 300, desc: '倫敦乾琴酒搭配新鮮黃檸檬角與冰鎮通寧水，杜松子香氣清冽俐落。' },
    { id: 'gin-2', cat: 'gin', zh: '尼格羅尼', en: 'Negroni', price: 340, desc: '琴酒、金巴利與甜苦艾酒等比例調和，橙皮脂香中帶有迷人微苦回甘。' },

    // 10. 蘭姆酒 RUM'S CLASSIC COCKTAIL
    { id: 'rum-1', cat: 'rum', zh: '自由古巴', en: 'Cuba Libre', price: 300, desc: '陳年蘭姆酒融入可樂焦糖香與現擠萊姆汁，輕鬆暢快的經典長飲。' },
    { id: 'rum-2', cat: 'rum', zh: '黛綺莉', en: 'Daiquiri', price: 320, desc: '白蘭姆酒、現榨萊姆與蔗糖的黃金酸甜比例，乾淨爽脆。' },

    // 11. 威士忌 WHISKEY'S CLASSIC COCKTAIL
    { id: 'whi-1', cat: 'whiskey', zh: '威士忌酸酒', en: 'Whiskey Sour', price: 340, tag: '經典人氣', desc: '波本威士忌搭配鮮榨檸檬與絲滑蛋白泡沫，酸甜圓潤易入口。' },
    { id: 'whi-2', cat: 'whiskey', zh: '角瓶嗨棒', en: 'Whiskey Highball', price: 290, desc: '強氣泡蘇打水襯托威士忌麥芽香氣，冰涼爽快最適合配炸物。' },

    // 12. 伏特加 VODKA'S CLASSIC COCKTAIL
    { id: 'vod-1', cat: 'vodka', zh: '莫斯科騾子', en: 'Moscow Mule', price: 310, desc: '伏特加、現擠萊姆汁與辛辣薑汁汽水，清涼帶微辣薑香。' },
    { id: 'vod-2', cat: 'vodka', zh: '柯夢波丹', en: 'Cosmopolitan', price: 320, desc: '柑橘伏特加、君度橙酒與蔓越莓汁，色澤紅寶石般晶亮且果酸柔和。' },

    // 13. 龍舌蘭 TEQUILA'S CLASSIC COCKTAIL
    { id: 'teq-1', cat: 'tequila', zh: '經典瑪格麗特', en: 'Classic Margarita', price: 330, desc: '100% 藍色龍舌蘭、橙酒與新鮮萊姆汁搭配細緻海鹽杯口，鹹酸開胃。' },
    { id: 'teq-2', cat: 'tequila', zh: '帕洛瑪', en: 'Paloma', price: 320, desc: '龍舌蘭遇上粉紅葡萄柚蘇打與海鹽，微苦果香格外清爽。' },

    // 14. 其他經典調酒 CLASSIC COCKTAIL
    { id: 'cla-1', cat: 'classic', zh: '長島冰茶', en: 'Long Island Iced Tea', price: 380, desc: '五大基酒混調檸檬汁與可樂，看似紅茶般順口卻保有紮實酒感。' },
    { id: 'cla-2', cat: 'classic', zh: '杏仁酸酒', en: 'Amaretto Sour', price: 330, desc: '杏仁香甜酒揉合檸檬酸韻與波本威士忌底蘊，香氣甜美像堅果甜點。' },

    // 15. 無酒精飲料 SOFT DRINK & NON ALCOHOL
    { id: 'sof-1', cat: 'soft-drink', zh: '接骨木莓果氣泡飲（無酒精）', en: 'Elderflower Berry Sparkler', price: 180, tag: '駕駛首選', desc: '蔓越莓微酸搭配接骨木花糖漿與氣泡水，無酒精依然充滿派對儀式感。' },
    { id: 'sof-2', cat: 'soft-drink', zh: '檸檬蜂蜜紅茶／可樂／雪碧', en: 'Iced Lemon Honey Tea / Soda', price: 140, desc: '清爽解渴軟性飲料，適合親子家庭與不飲酒貴賓點選。' }
  ];

  function initMenuPage() {
    const subcatsEl = document.getElementById('menu-subcats');
    const catalogEl = document.getElementById('menu-catalog');
    const groupBtns = document.querySelectorAll('[data-menu-group]');
    if (!subcatsEl || !catalogEl || groupBtns.length === 0) return;

    let activeGroup = 'all';
    let activeCategory = 'all';

    function renderSubcats() {
      const visibleCats = activeGroup === 'all'
        ? MENU_CATEGORIES
        : MENU_CATEGORIES.filter((c) => c.group === activeGroup);

      if (activeCategory !== 'all' && !visibleCats.some((c) => c.id === activeCategory)) {
        activeCategory = 'all';
      }

      const allBtn = `<button class="subcat-pill ${activeCategory === 'all' ? 'is-active' : ''}" type="button" data-subcat="all">顯示此區全部</button>`;
      const catBtns = visibleCats
        .map((c) => `<button class="subcat-pill ${activeCategory === c.id ? 'is-active' : ''}" type="button" data-subcat="${c.id}">${c.zh} ${c.en}</button>`)
        .join('');

      subcatsEl.innerHTML = allBtn + catBtns;
    }

    function renderCatalog() {
      const preorderMap = new Map(loadPreorderItems().map((item) => [item.id, item.qty]));

      const categoriesToShow = MENU_CATEGORIES.filter((c) => {
        if (activeGroup !== 'all' && c.group !== activeGroup) return false;
        if (activeCategory !== 'all' && c.id !== activeCategory) return false;
        return true;
      });

      catalogEl.innerHTML = categoriesToShow
        .map((cat) => {
          const items = MENU_ITEMS.filter((item) => item.cat === cat.id);
          const craftNotice = cat.hasCraftBeerNotice
            ? `
              <div class="craft-beer-card">
                <div>
                  <span class="badge badge-accent">精釀啤酒 Craft Beer｜現場挑選</span>
                  <h3 class="card-title" style="margin-top: 0.45rem;">現場精選輪替精釀啤酒（不列固定酒單）</h3>
                  <p class="card-text">為保持最佳新鮮度與風味多樣性，本店精釀啤酒依每日進貨輪替，歡迎到店親自挑選或請店員依喜好推薦。</p>
                </div>
                <span class="price-tag">依現場瓶標計價</span>
              </div>
            `
            : '';

          const cardsHtml = items
            .map((item) => {
              const qty = preorderMap.get(item.id) || 0;
              const isDrink = cat.group === 'drinks';
              const tagHtml = item.tag ? `<span class="badge badge-accent">${item.tag}</span>` : '';
              const descHtml = isDrink && item.desc ? `<p class="menu-item-desc">${item.desc}</p>` : '';
              const qtyLabel = qty > 0 ? `（已選 ${qty}）` : '';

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
                    <button class="btn btn-outline btn-sm" type="button" data-add-preorder="${item.id}">
                      ＋ 加入包場預點${qtyLabel}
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
        .join('');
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
      updatePreorderPanel();
      renderCatalog();
      showToast(`已加入「${target.zh}」至包場預點清單`);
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
      updatePreorderPanel();
      renderCatalog();
    }

    groupBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeGroup = btn.getAttribute('data-menu-group') || 'all';
        activeCategory = 'all';
        groupBtns.forEach((b) => {
          const isMatch = b === btn;
          b.classList.toggle('is-active', isMatch);
          b.setAttribute('aria-selected', String(isMatch));
        });
        renderSubcats();
        renderCatalog();
      });
    });

    subcatsEl.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-subcat]');
      if (!btn) return;
      activeCategory = btn.getAttribute('data-subcat') || 'all';
      renderSubcats();
      renderCatalog();
    });

    catalogEl.addEventListener('click', (event) => {
      const addBtn = event.target.closest('[data-add-preorder]');
      if (!addBtn) return;
      addPreorderItem(addBtn.getAttribute('data-add-preorder'));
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
        updatePreorderPanel();
        renderCatalog();
        showToast('已清空包場預先點餐清單');
      });
    }

    renderSubcats();
    renderCatalog();
    updatePreorderPanel();
  }

  /* ------------------------------------------------------------------------
     4. Space & Buyout Page (space.html): Calculator, Pre-order Import, Summary
     ------------------------------------------------------------------------ */
  function initSpacePage() {
    const form = document.getElementById('buyout-inquiry-form');
    const dayTypeEl = document.getElementById('calc-day-type');
    const adultsEl = document.getElementById('calc-adults');
    const childrenEl = document.getElementById('calc-children');
    const infantsEl = document.getElementById('calc-infants');
    if (!form || !dayTypeEl || !adultsEl || !childrenEl || !infantsEl) return;

    function calculateBuyout() {
      const dayType = dayTypeEl.value;
      const adults = Math.max(0, parseInt(adultsEl.value || '0', 10));
      const children = Math.max(0, parseInt(childrenEl.value || '0', 10));
      const infants = Math.max(0, parseInt(infantsEl.value || '0', 10));

      const base = dayType === 'weekend' ? 25000 : 20000;
      const effectiveGuests = adults + children * 0.5;
      const extraGuests = Math.max(0, effectiveGuests - 15);
      const extraFee = Math.round(extraGuests * 500);
      const subtotal = base + extraFee;
      const serviceFee = Math.round(subtotal * 0.1);
      const total = subtotal + serviceFee;
      const seatedCount = adults + children;

      document.getElementById('calc-base-output').textContent = formatNT(base);
      document.getElementById('calc-extra-output').textContent = formatNT(extraFee);
      document.getElementById('calc-service-output').textContent = formatNT(serviceFee);
      document.getElementById('calc-total-output').textContent = formatNT(total);

      const noteEl = document.getElementById('calc-note');
      if (seatedCount > 30) {
        noteEl.textContent = `⚠ 目前成人＋12歲以下共 ${seatedCount} 位，已超過二樓最大容納 30 人上限，建議調整人數。`;
        noteEl.style.color = '#F6A69B';
      } else {
        noteEl.textContent = `目前佔位人數 ${seatedCount}/30 位（另含嬰兒 ${infants} 位不收費）；換算計費人頭 ${effectiveGuests} 位。`;
        noteEl.style.color = '';
      }

      return { dayType, adults, children, infants, seatedCount, base, extraFee, serviceFee, total };
    }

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

    [dayTypeEl, adultsEl, childrenEl, infantsEl].forEach((el) => {
      el.addEventListener('input', calculateBuyout);
      el.addEventListener('change', calculateBuyout);
    });

    const clearImportedBtn = document.getElementById('clear-imported-preorder');
    if (clearImportedBtn) {
      clearImportedBtn.addEventListener('click', () => {
        savePreorderItems([]);
        renderImportedPreorder();
        showToast('已清除預先點餐明細');
      });
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const nameEl = document.getElementById('inq-name');
      const orgEl = document.getElementById('inq-org');
      const contactEl = document.getElementById('inq-contact');
      const dateEl = document.getElementById('inq-date');
      const timeEl = document.getElementById('inq-time');
      const typeEl = document.getElementById('inq-type');
      const avEl = document.getElementById('inq-av');
      const noteEl = document.getElementById('inq-note');

      if (!nameEl.value.trim()) {
        nameEl.focus();
        showToast('請填寫聯絡人姓名');
        return;
      }
      if (!contactEl.value.trim()) {
        contactEl.focus();
        showToast('請填寫聯絡電話或 IG / FB 帳號');
        return;
      }
      if (!dateEl.value.trim()) {
        dateEl.focus();
        showToast('請選擇預計包場日期');
        return;
      }

      const calc = calculateBuyout();
      const dayLabel = calc.dayType === 'weekend' ? '假日（五、六）' : '平日（日～四）';
      const preorderItems = loadPreorderItems();
      const preorderLines = preorderItems.length > 0
        ? preorderItems.map((i) => `- ${i.zh} (${i.en}) × ${i.qty} = ${formatNT(i.price * i.qty)}`).join('\n')
        : '（無預先點餐，現場點選或後續洽談）';
      const preorderTotal = preorderItems.reduce((sum, i) => sum + i.price * i.qty, 0);

      const summaryText = [
        '【h&w restaurant and bar｜2F 全區包場詢價單】',
        `聯絡人：${nameEl.value.trim()}`,
        `單位／社團：${orgEl.value.trim() || '私人聚會'}`,
        `聯繫方式：${contactEl.value.trim()}`,
        `預計日期與時段：${dateEl.value}｜${timeEl.value.trim() || '4 小時'}`,
        `活動類型：${typeEl.value}`,
        `預計人數：成人 ${calc.adults} 位、12 歲以下 ${calc.children} 位、嬰兒 ${calc.infants} 位（佔位 ${calc.seatedCount}/30 人）`,
        `低消試算（${dayLabel}）：基準 ${formatNT(calc.base)} + 加人 ${formatNT(calc.extraFee)} + 10% 服務費 ${formatNT(calc.serviceFee)} = 預估 ${formatNT(calc.total)}`,
        `視聽設備需求：${avEl.value}`,
        '',
        '【包場預先點餐明細】',
        preorderLines,
        preorderItems.length > 0 ? `預點小計：${formatNT(preorderTotal)}（可折抵低消）` : '',
        '',
        `備註需求：${noteEl.value.trim() || '無'}`,
        '※ 已知悉不可使用拉炮、仙女棒、砸鮮奶油及刮鬍泡。'
      ]
        .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
        .join('\n');

      const summaryCard = document.getElementById('inquiry-summary-card');
      const summaryPre = document.getElementById('inquiry-summary-text');
      const mailtoBtn = document.getElementById('mailto-summary-btn');
      if (summaryCard && summaryPre) {
        summaryPre.textContent = summaryText;
        summaryCard.hidden = false;
        summaryCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      if (mailtoBtn) {
        const subject = encodeURIComponent(`2F 包場詢價｜${dateEl.value}｜${nameEl.value.trim()}`);
        const body = encodeURIComponent(summaryText);
        mailtoBtn.href = `mailto:placeholder@hw-bar.example?subject=${subject}&body=${body}`;
      }
      showToast('包場詢價摘要已產生，可一鍵複製並私訊 IG / FB');
    });

    const copyBtn = document.getElementById('copy-summary-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const text = document.getElementById('inquiry-summary-text')?.textContent || '';
        if (!text) return;

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(
            () => showToast('已複製包場詢價內容！請貼至 IG / FB 私訊我們'),
            () => fallbackCopy(text)
          );
        } else {
          fallbackCopy(text);
        }
      });
    }

    function fallbackCopy(text) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        showToast('已複製包場詢價內容！請貼至 IG / FB 私訊我們');
      } catch {
        showToast('瀏覽器未允許自動複製，請手動選取文字複製');
      }
      document.body.removeChild(textarea);
    }

    calculateBuyout();
    renderImportedPreorder();
  }

  /* ------------------------------------------------------------------------
     5. Boot Application
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initBookingModal();
    initPlaceholderNotices();
    initMenuPage();
    initSpacePage();
  });
})();
