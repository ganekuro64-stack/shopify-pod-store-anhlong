/* ==========================================================================
   LOOM & INK — Shopify OS 2.0 POD Apparel Theme Scripts (Vanilla ES6)
   Works seamlessly on live Shopify Ajax Cart API AND local HTML preview mode
   ========================================================================== */
(() => {
  document.documentElement.classList.add('js');
  const cfg = window.POD_THEME || {
    freeShippingThreshold: 5900,
    estMinDays: 6,
    estMaxDays: 10,
    previewMode: false
  };

  /* ---------- Marquee Pause Control (Gate 18) ---------- */
  document.querySelectorAll('[data-marquee-pause]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bar = btn.closest('.marquee-bar');
      const paused = bar?.classList.toggle('is-paused');
      btn.setAttribute('aria-pressed', String(Boolean(paused)));
      btn.textContent = paused ? 'Resume' : 'Pause';
    });
  });

  /* ---------- Toast helper ---------- */
  let toastEl = null;
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast-msg';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-open'), 2400);
  }

  /* ---------- Announcement Bar Carousel ---------- */
  const annSlides = [...document.querySelectorAll('[data-announcement-slide]')];
  if (annSlides.length > 1) {
    let idx = 0;
    const show = (n) => {
      idx = (n + annSlides.length) % annSlides.length;
      annSlides.forEach((el, i) => el.classList.toggle('is-active', i === idx));
    };
    document.querySelector('[data-announcement-prev]')?.addEventListener('click', () => show(idx - 1));
    document.querySelector('[data-announcement-next]')?.addEventListener('click', () => show(idx + 1));
    setInterval(() => show(idx + 1), 4500);
  }

  /* ---------- Sticky Header + Scroll-to-Top ---------- */
  const header = document.querySelector('[data-site-header]');
  const scrollBtn = document.querySelector('[data-scroll-top]');
  const stickyAtc = document.querySelector('[data-sticky-atc]');
  const pdpBuyBox = document.querySelector('[data-pdp-cta]');

  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 24);
    if (scrollBtn) scrollBtn.hidden = y < 480;
    if (stickyAtc && pdpBuyBox) {
      const rect = pdpBuyBox.getBoundingClientRect();
      const showSticky = window.innerWidth <= 900 && rect.bottom < 0;
      stickyAtc.classList.toggle('is-visible', showSticky);
      document.body.classList.toggle('has-sticky-atc', showSticky);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  scrollBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Hero Slideshow ---------- */
  document.querySelectorAll('[data-hero-slideshow]').forEach((root) => {
    const slides = [...root.querySelectorAll('[data-hero-slide]')];
    const dots = [...root.querySelectorAll('[data-hero-dot]')];
    if (slides.length <= 1) return;
    let cur = 0;
    const go = (n) => {
      cur = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === cur));
      dots.forEach((d, i) => d.classList.toggle('is-active', i === cur));
    };
    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
    setInterval(() => go(cur + 1), 6000);
  });

  /* ---------- Search Overlay & Mobile Menu Drawer ---------- */
  const backdrop = document.querySelector('[data-drawer-backdrop]');
  const mobileDrawer = document.querySelector('[data-mobile-drawer]');
  const cartDrawer = document.querySelector('[data-cart-drawer]');
  const searchOverlay = document.querySelector('[data-search-overlay]');

  function closeAllDrawers() {
    mobileDrawer?.classList.remove('is-open');
    cartDrawer?.classList.remove('is-open');
    backdrop?.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-menu]').forEach((btn) =>
    btn.addEventListener('click', () => {
      mobileDrawer?.classList.add('is-open');
      backdrop?.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    })
  );
  document.querySelectorAll('[data-close-drawer]').forEach((btn) =>
    btn.addEventListener('click', closeAllDrawers)
  );
  backdrop?.addEventListener('click', closeAllDrawers);

  document.querySelectorAll('[data-toggle-search]').forEach((btn) =>
    btn.addEventListener('click', () => {
      searchOverlay?.classList.toggle('is-open');
      if (searchOverlay?.classList.contains('is-open')) {
        searchOverlay.querySelector('input')?.focus();
      }
    })
  );

  /* ---------- Tabbed Product Grid (Best Sellers / New Arrivals) ---------- */
  document.querySelectorAll('[data-tabs-root]').forEach((root) => {
    const tabs = [...root.querySelectorAll('[data-tab-btn]')];
    const panels = [...root.querySelectorAll('[data-tab-panel]')];
    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.tabBtn;
        tabs.forEach((t) => t.classList.toggle('is-active', t === btn));
        panels.forEach((p) => p.classList.toggle('is-active', p.dataset.tabPanel === key));
      });
    });
  });

  /* ---------- Horizontal Collection Carousels ---------- */
  document.querySelectorAll('[data-carousel-root]').forEach((root) => {
    const track = root.querySelector('[data-carousel-track]');
    if (!track) return;
    const step = () => Math.max(track.clientWidth * 0.78, 280);
    root.querySelector('[data-carousel-prev]')?.addEventListener('click', () => {
      track.scrollBy({ left: -step(), behavior: 'smooth' });
    });
    root.querySelector('[data-carousel-next]')?.addEventListener('click', () => {
      track.scrollBy({ left: step(), behavior: 'smooth' });
    });
  });

  /* ---------- Product Card Swatch Image Switcher ---------- */
  document.querySelectorAll('[data-card-swatch]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('.product-card');
      const primary = card?.querySelector('.product-card__img--primary');
      if (primary && btn.dataset.img) primary.src = btn.dataset.img;
      card?.querySelectorAll('[data-card-swatch]').forEach((s) => s.classList.toggle('is-active', s === btn));
    });
  });

  /* ---------- Interactive Before / After Art-vs-Stitch Drag Sliders ---------- */
  document.querySelectorAll('[data-compare-slider]').forEach((slider) => {
    let dragging = false;
    const update = (clientX) => {
      const rect = slider.getBoundingClientRect();
      const pct = Math.max(6, Math.min(94, ((clientX - rect.left) / rect.width) * 100));
      slider.style.setProperty('--pos', `${pct.toFixed(1)}%`);
    };
    slider.addEventListener('pointerdown', (e) => {
      dragging = true;
      slider.setPointerCapture(e.pointerId);
      update(e.clientX);
    });
    slider.addEventListener('pointermove', (e) => {
      if (dragging) update(e.clientX);
    });
    slider.addEventListener('pointerup', () => (dragging = false));
    slider.addEventListener('pointercancel', () => (dragging = false));
  });

  /* ---------- PDP Gallery, Variant Pickers, Coupon & Delivery Estimator ---------- */
  const mainImg = document.querySelector('[data-pdp-main-img], #PdpMainImg');
  document.querySelectorAll('[data-pdp-thumb]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (mainImg && btn.dataset.src) mainImg.src = btn.dataset.src;
      document.querySelectorAll('[data-pdp-thumb]').forEach((t) => t.classList.toggle('is-active', t === btn));
    });
  });

  // Style / Size / Garment Color pill handlers
  document.querySelectorAll('[data-option-group]').forEach((group) => {
    const labelOut = group.querySelector('[data-option-selected]');
    const btns = [...group.querySelectorAll('[data-option-btn]')];
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        if (labelOut) labelOut.textContent = btn.dataset.optionBtn;
        if (btn.dataset.img && mainImg) mainImg.src = btn.dataset.img;
        if (btn.dataset.price) {
          document.querySelectorAll('[data-pdp-price]').forEach((p) => (p.textContent = `$${btn.dataset.price}`));
        }
        syncShopifyVariant();
      });
    });
  });

  function syncShopifyVariant() {
    const dataEl = document.querySelector('[data-product-variants-json]');
    const idInput = document.querySelector('[data-variant-id-input]');
    if (!dataEl || !idInput) return;
    try {
      const variants = JSON.parse(dataEl.textContent);
      const selected = [...document.querySelectorAll('[data-option-group]')].map(
        (g) => g.querySelector('[data-option-btn].is-active')?.dataset.optionBtn
      );
      const match = variants.find((v) =>
        selected.every((val, i) => !val || (v.options[i] || '').toLowerCase() === val.toLowerCase())
      );
      if (match) {
        idInput.value = match.id;
        const priceStr = `$${(match.price / 100).toFixed(2)}`;
        document.querySelectorAll('[data-pdp-price]').forEach((el) => (el.textContent = priceStr));
        if (match.featured_image?.src && mainImg) mainImg.src = match.featured_image.src;
      }
    } catch (_) {}
  }

  // Quantity stepper
  document.querySelectorAll('[data-qty-stepper]').forEach((wrap) => {
    const input = wrap.querySelector('input');
    wrap.querySelector('[data-qty-minus]')?.addEventListener('click', () => {
      input.value = Math.max(1, Number(input.value || 1) - 1);
    });
    wrap.querySelector('[data-qty-plus]')?.addEventListener('click', () => {
      input.value = Math.min(99, Number(input.value || 1) + 1);
    });
  });

  // Coupon Copy
  document.querySelectorAll('[data-copy-code]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.copyCode;
      navigator.clipboard?.writeText(code).catch(() => {});
      const prev = btn.textContent;
      btn.textContent = 'Copied!';
      showToast(`Promo code ${code} copied`);
      setTimeout(() => (btn.textContent = prev), 1800);
    });
  });

  // Dynamic Delivery Date Estimator
  const delivCountry = document.querySelector('[data-delivery-country]');
  const delivSpeed = document.querySelector('[data-delivery-speed]');
  const delivOut = document.querySelector('[data-delivery-range]');
  function updateDeliveryEstimate() {
    if (!delivOut) return;
    const countryAdd = { US: 0, CA: 2, UK: 1, AU: 3, INT: 5 }[delivCountry?.value || 'US'] || 0;
    const speedSub = delivSpeed?.value === 'express' ? 3 : 0;
    const minD = Math.max(3, (cfg.estMinDays || 6) + countryAdd - speedSub);
    const maxD = Math.max(minD + 2, (cfg.estMaxDays || 10) + countryAdd - speedSub);
    const addBizDays = (days) => {
      const d = new Date();
      let added = 0;
      while (added < days) {
        d.setDate(d.getDate() + 1);
        if (d.getDay() !== 0 && d.getDay() !== 6) added++;
      }
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };
    delivOut.textContent = `${addBizDays(minD)} – ${addBizDays(maxD)}`;
  }
  delivCountry?.addEventListener('change', updateDeliveryEstimate);
  delivSpeed?.addEventListener('change', updateDeliveryEstimate);
  updateDeliveryEstimate();

  // Accordions
  document.querySelectorAll('[data-accordion-trigger]').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.closest('.accordion-item')?.classList.toggle('is-open');
    });
  });

  /* ---------- Size Guide Modal (IN / CM Toggle) ---------- */
  const sizeModal = document.querySelector('[data-size-modal]');
  document.querySelectorAll('[data-open-size-guide]').forEach((btn) =>
    btn.addEventListener('click', () => {
      sizeModal?.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    })
  );
  document.querySelectorAll('[data-close-size-guide]').forEach((btn) =>
    btn.addEventListener('click', () => {
      sizeModal?.classList.remove('is-open');
      document.body.style.overflow = '';
    })
  );
  sizeModal?.addEventListener('click', (e) => {
    if (e.target === sizeModal) {
      sizeModal.classList.remove('is-open');
      document.body.style.overflow = '';
    }
  });
  document.querySelectorAll('[data-unit-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const unit = btn.dataset.unitBtn;
      document.querySelectorAll('[data-unit-btn]').forEach((b) => b.classList.toggle('is-active', b === btn));
      document.querySelectorAll('[data-in][data-cm]').forEach((cell) => {
        cell.textContent = unit === 'cm' ? cell.dataset.cm : cell.dataset.in;
      });
    });
  });

  /* ---------- Cart Drawer (Live Shopify Ajax + Local Preview Store) ---------- */
  const previewCart = [];

  function openCartDrawer() {
    mobileDrawer?.classList.remove('is-open');
    cartDrawer?.classList.add('is-open');
    backdrop?.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  document.querySelectorAll('[data-open-cart]').forEach((btn) =>
    btn.addEventListener('click', () => {
      openCartDrawer();
      if (!cfg.previewMode) refreshShopifyCart();
      else renderCartItems(previewCart);
    })
  );

  function renderCartItems(items) {
    const list = document.querySelector('[data-cart-items]');
    const subtotalEl = document.querySelector('[data-cart-subtotal]');
    const meterText = document.querySelector('[data-shipping-text]');
    const meterBar = document.querySelector('[data-shipping-bar]');
    const countEls = document.querySelectorAll('[data-cart-count]');

    const count = items.reduce((s, it) => s + it.quantity, 0);
    const totalCents = items.reduce((s, it) => s + it.price * it.quantity, 0);
    countEls.forEach((el) => (el.textContent = count));
    if (subtotalEl) subtotalEl.textContent = `$${(totalCents / 100).toFixed(2)}`;

    const thresh = cfg.freeShippingThreshold || 5900;
    const ratio = Math.min(1, totalCents / thresh);
    if (meterBar) meterBar.style.transform = `scaleX(${ratio.toFixed(3)})`;
    if (meterText) {
      meterText.innerHTML =
        totalCents >= thresh
          ? 'Your order qualifies for <strong>free tracked shipping</strong>.'
          : `Add <strong>$${((thresh - totalCents) / 100).toFixed(2)}</strong> more for <strong>free shipping</strong>`;
    }

    if (!list) return;
    if (!items.length) {
      list.innerHTML = '<p style="text-align:center;color:var(--muted);padding:36px 0;">Your bag is currently empty.</p>';
      return;
    }

    list.innerHTML = items
      .map(
        (it, i) => `
      <div class="cart-item">
        <img class="cart-item__img" src="${it.image}" alt="${it.title}">
        <div>
          <div class="cart-item__title">${it.title}</div>
          <div class="cart-item__variant">${it.variant || ''}</div>
          <div class="cart-item__bottom">
            <div class="cart-qty">
              <button type="button" data-cart-dec="${it.key || i}" aria-label="Decrease">−</button>
              <span>${it.quantity}</span>
              <button type="button" data-cart-inc="${it.key || i}" aria-label="Increase">+</button>
            </div>
            <span class="cart-item__price">$${((it.price * it.quantity) / 100).toFixed(2)}</span>
          </div>
        </div>
      </div>`
      )
      .join('');

    list.querySelectorAll('[data-cart-dec]').forEach((b) =>
      b.addEventListener('click', () => changeCartQty(b.dataset.cartDec, -1))
    );
    list.querySelectorAll('[data-cart-inc]').forEach((b) =>
      b.addEventListener('click', () => changeCartQty(b.dataset.cartInc, 1))
    );
  }

  async function refreshShopifyCart() {
    try {
      const r = await fetch(`${cfg.routes.cart_url}.js`);
      const data = await r.json();
      renderCartItems(
        data.items.map((it) => ({
          key: it.key,
          title: it.product_title,
          variant: it.variant_title !== 'Default Title' ? it.variant_title : '',
          price: it.final_price,
          quantity: it.quantity,
          image: it.image || ''
        }))
      );
    } catch (_) {}
  }

  async function changeCartQty(keyOrIdx, delta) {
    if (cfg.previewMode) {
      const i = Number(keyOrIdx);
      if (!previewCart[i]) return;
      previewCart[i].quantity += delta;
      if (previewCart[i].quantity <= 0) previewCart.splice(i, 1);
      renderCartItems(previewCart);
      return;
    }
    const r = await fetch(`${cfg.routes.cart_url}.js`);
    const cart = await r.json();
    const item = cart.items.find((x) => x.key === keyOrIdx);
    if (!item) return;
    await fetch(`${cfg.routes.cart_change_url}.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: keyOrIdx, quantity: Math.max(0, item.quantity + delta) })
    });
    refreshShopifyCart();
  }

  async function addItemToCart({ id, title, variant, price, image, quantity = 1, properties = {} }) {
    if (cfg.previewMode) {
      const existing = previewCart.find((x) => x.title === title && x.variant === variant);
      if (existing) existing.quantity += quantity;
      else previewCart.push({ title, variant, price, image, quantity });
      renderCartItems(previewCart);
      openCartDrawer();
      return;
    }
    const r = await fetch(`${cfg.routes.cart_add_url}.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: Number(id), quantity, properties })
    });
    if (!r.ok) {
      showToast('Unable to add item — please check variant');
      return;
    }
    await refreshShopifyCart();
    openCartDrawer();
  }

  // Bind Quick-Add buttons & Cart Upsell buttons
  document.querySelectorAll('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      addItemToCart({
        id: btn.dataset.variantId,
        title: btn.dataset.title,
        variant: btn.dataset.variant || 'M / Cream',
        price: Number(btn.dataset.price || 3495),
        image: btn.dataset.image || ''
      });
    });
  });

  // Bind PDP Form submit
  const pdpForm = document.querySelector('[data-pdp-form], #PdpProductForm');
  const pdpMeta = document.querySelector('[data-pdp-meta]');
  pdpForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const qty = Number(pdpForm.querySelector('[name="quantity"]')?.value || 1);
    const id = pdpForm.querySelector('[name="id"]')?.value;
    const style = document.querySelector('[data-option-group="style"] [data-option-btn].is-active')?.dataset.optionBtn || 'Heavyweight Tee';
    const size = document.querySelector('[data-option-group="size"] [data-option-btn].is-active')?.dataset.optionBtn || 'L';
    const color = document.querySelector('[data-option-group="color"] [data-option-btn].is-active')?.dataset.optionBtn || 'Vintage Cream';
    const customText = pdpForm.querySelector('[name="properties[Custom Text]"]')?.value?.trim();
    const props = customText ? { 'Custom Text': customText } : {};
    addItemToCart({
      id,
      title: pdpForm.dataset.title || pdpMeta?.dataset.title || document.querySelector('.pdp-title')?.textContent?.trim(),
      variant: `${style} / ${color} / ${size}${customText ? ` • "${customText}"` : ''}`,
      price: Number(pdpForm.dataset.price || pdpMeta?.dataset.price || 3695),
      image: mainImg?.src || '',
      quantity: qty,
      properties: props
    });
  });

  // Sticky Mobile ATC triggers form submit
  document.querySelector('[data-sticky-atc-btn]')?.addEventListener('click', () => {
    pdpForm?.requestSubmit();
  });

  if (cfg.previewMode) renderCartItems(previewCart);
  else refreshShopifyCart();
})();
