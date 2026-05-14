/**
 * script.js — Mangalam HDPE Pipes
 * Assignment: Responsive Web Page (Vanilla JS only, no libraries)
 *
 * Features implemented:
 *   1. Sticky Header — appears after scrolling past first fold,
 *                      hides on scroll up, shows on scroll down
 *   2. Image Carousel — thumbnail click + prev/next arrows
 *   3. Image Zoom     — lens + zoomed preview panel on hover
 *   4. FAQ Accordion  — expand/collapse with ARIA attributes
 *   5. Applications Carousel — drag/swipe + prev/next arrows
 *   6. Manufacturing Tabs   — tab switcher with ARIA roles
 *   7. Hamburger Menu        — mobile nav toggle
 *   8. Catalogue Form        — basic email validation
 */

/* ================================================================
   UTILITY: DOM helpers
================================================================ */

/**
 * Shorthand querySelector
 * @param {string} selector
 * @param {Element} [parent=document]
 * @returns {Element|null}
 */
function $(selector, parent = document) {
  return parent.querySelector(selector);
}

/**
 * Shorthand querySelectorAll → Array
 * @param {string} selector
 * @param {Element} [parent=document]
 * @returns {Element[]}
 */
function $$(selector, parent = document) {
  return Array.from(parent.querySelectorAll(selector));
}

/* ================================================================
   1. STICKY HEADER
   Logic:
   - Track scroll position (lastScrollY)
   - If scrollY > heroHeight → header is eligible to show
   - If scrolling DOWN  → hide header
   - If scrolling UP    → show header
   - Use requestAnimationFrame to throttle scroll handler
================================================================ */
(function initStickyHeader() {
  const header    = $('#stickyHeader');
  const hero      = $('#hero');
  if (!header || !hero) return;

  let lastScrollY  = 0;
  let ticking      = false;
  let heroHeight   = hero.offsetHeight;

  // Recalculate hero height on resize
  window.addEventListener('resize', function () {
    heroHeight = hero.offsetHeight;
  });

  function updateHeader() {
    const currentY = window.scrollY;

    if (currentY > heroHeight) {
      // Past first fold — decide direction
      if (currentY < lastScrollY) {
        // Scrolling UP → show sticky header
        header.classList.add('sticky-header--visible');
      } else {
        // Scrolling DOWN → hide sticky header
        header.classList.remove('sticky-header--visible');
      }
    } else {
      // Inside hero — always hide sticky header
      header.classList.remove('sticky-header--visible');
    }

    lastScrollY = currentY;
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(updateHeader);
      ticking = true;
    }
  }, { passive: true });
})();

/* ================================================================
   2 & 3. PRODUCT IMAGE CAROUSEL + ZOOM
   - Click thumbnails or arrows to switch main image
   - Mouse move over main image → move zoom lens + update preview
================================================================ */
(function initProductGallery() {
  const mainImage   = $('#mainImage');
  const mainWrap    = $('#mainImageWrap');
  const thumbs      = $$('.thumb');
  const prevBtn     = $('#galleryPrev');
  const nextBtn     = $('#galleryNext');
  const zoomLens    = $('#zoomLens');
  const zoomPreview = $('#zoomPreview');
  const zoomInner   = $('#zoomPreviewInner');

  if (!mainImage || !mainWrap) return;

  // Image sources — high-res for zoom, normal for display
  const images = [
    {
      src:  'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&q=80',
      zoom: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=90',
      alt:  'HDPE Pipe manufacturing - workers in protective gear'
    },
    {
      src:  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
      zoom: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=90',
      alt:  'Industrial pipe production facility'
    },
    {
      src:  'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600&q=80',
      zoom: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&q=90',
      alt:  'Quality control inspection of HDPE pipes'
    },
    {
      src:  'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=600&q=80',
      zoom: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=1200&q=90',
      alt:  'HDPE coil packaging and storage'
    },
    {
      src:  'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&q=80',
      zoom: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=90',
      alt:  'Pipe fitting installation process'
    },
    {
      src:  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
      zoom: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=90',
      alt:  'Fusion welding of HDPE joints'
    }
  ];

  let currentIndex = 0;

  /**
   * Switch displayed image and update active thumbnail
   * @param {number} index
   */
  function showImage(index) {
    currentIndex = (index + images.length) % images.length;
    const img = images[currentIndex];

    // Fade transition
    mainImage.style.opacity = '0';
    setTimeout(function () {
      mainImage.src = img.src;
      mainImage.alt = img.alt;
      mainImage.style.opacity = '1';
      // Update zoom background
      zoomInner.style.backgroundImage = 'url(' + img.zoom + ')';
    }, 120);

    // Update active thumbnail styling + ARIA
    thumbs.forEach(function (thumb, i) {
      thumb.classList.toggle('active', i === currentIndex);
      thumb.setAttribute('aria-pressed', i === currentIndex ? 'true' : 'false');
    });
  }

  // Thumbnail click handlers
  thumbs.forEach(function (thumb, i) {
    thumb.addEventListener('click', function () {
      showImage(i);
    });
  });

  // Arrow click handlers
  if (prevBtn) prevBtn.addEventListener('click', function () { showImage(currentIndex - 1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { showImage(currentIndex + 1); });

  // Keyboard navigation on arrows
  [prevBtn, nextBtn].forEach(function (btn) {
    if (!btn) return;
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        btn.click();
      }
    });
  });

  // ─── ZOOM FUNCTIONALITY ────────────────────────────────────────
  // Zoom ratio: how much bigger the preview is vs the lens
  const ZOOM_RATIO = 3;

  // Initialise zoom background
  zoomInner.style.backgroundImage = 'url(' + images[0].zoom + ')';

  /**
   * Handle mouse movement over the main image
   * Moves the zoom lens and updates the zoomed preview background position
   */
  mainWrap.addEventListener('mousemove', function (e) {
    const rect      = mainWrap.getBoundingClientRect();
    const imgWidth  = rect.width;
    const imgHeight = rect.height;

    // Mouse position relative to image
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Lens size (must match CSS: 100×100)
    const lensW = zoomLens.offsetWidth;
    const lensH = zoomLens.offsetHeight;

    // Clamp lens position so it stays inside the image
    const lensX = Math.min(Math.max(mouseX, lensW / 2), imgWidth  - lensW / 2);
    const lensY = Math.min(Math.max(mouseY, lensH / 2), imgHeight - lensH / 2);

    // Position the lens (centered on cursor)
    zoomLens.style.left = lensX + 'px';
    zoomLens.style.top  = lensY + 'px';

    // Calculate background position for zoomed preview
    // The preview shows the area under the lens, magnified
    const previewW = zoomPreview.offsetWidth;
    const previewH = zoomPreview.offsetHeight;

    // Background size = image size × zoom ratio
    const bgW = imgWidth  * ZOOM_RATIO;
    const bgH = imgHeight * ZOOM_RATIO;

    // Background position: shift so the lens center maps to preview center
    const bgX = (lensX / imgWidth)  * bgW - previewW / 2;
    const bgY = (lensY / imgHeight) * bgH - previewH / 2;

    zoomInner.style.backgroundSize     = bgW + 'px ' + bgH + 'px';
    zoomInner.style.backgroundPosition = '-' + bgX + 'px -' + bgY + 'px';
  });

  // Touch: disable zoom on touch devices (not a great UX)
  mainWrap.addEventListener('touchstart', function () {
    zoomLens.style.opacity   = '0';
    zoomPreview.style.opacity = '0';
  });

  // Initialise first image
  showImage(0);
})();

/* ================================================================
   4. FAQ ACCORDION
   - Clicking a question toggles its answer
   - Updates aria-expanded and faq-item--open class
   - Only one item can be open at a time (optional: remove this
     if you want multiple open simultaneously)
================================================================ */
(function initFAQ() {
  const faqItems = $$('.faq-item');

  faqItems.forEach(function (item) {
    const question = $('.faq-question', item);
    const answer   = $('.faq-answer',   item);
    if (!question || !answer) return;

    question.addEventListener('click', function () {
      const isOpen = item.classList.contains('faq-item--open');

      // Close all items first
      faqItems.forEach(function (otherItem) {
        otherItem.classList.remove('faq-item--open');
        const q = $('.faq-question', otherItem);
        const a = $('.faq-answer',   otherItem);
        if (q) q.setAttribute('aria-expanded', 'false');
        if (a) a.classList.add('faq-answer--hidden');
        const icon = $('.faq-icon', otherItem);
        if (icon) icon.innerHTML = '&#8964;'; // chevron down
      });

      // Open clicked item (unless it was already open)
      if (!isOpen) {
        item.classList.add('faq-item--open');
        question.setAttribute('aria-expanded', 'true');
        answer.classList.remove('faq-answer--hidden');
        const icon = $('.faq-icon', item);
        if (icon) icon.innerHTML = '&#8963;'; // chevron up
      }
    });

    // Keyboard: Enter/Space activates
    question.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        question.click();
      }
    });
  });
})();

/* ================================================================
   5. APPLICATIONS CAROUSEL
   - Prev/Next buttons slide the track
   - Touch/pointer drag support
================================================================ */
(function initAppsCarousel() {
  const track   = $('#appsTrack');
  const prevBtn = $('#appPrev');
  const nextBtn = $('#appNext');
  if (!track) return;

  const slides     = $$('.app-slide', track);
  const totalSlides = slides.length;
  let currentIndex  = 0;

  /**
   * Calculate how many slides are fully visible at current viewport
   * @returns {number}
   */
  function getVisibleCount() {
    const viewportW = window.innerWidth;
    if (viewportW <= 480) return 1;
    if (viewportW <= 768) return 1;
    if (viewportW <= 1024) return 2;
    return 4;
  }

  /**
   * Move carousel to a given slide index
   * @param {number} index
   */
  function goTo(index) {
    const visible   = getVisibleCount();
    const maxIndex  = Math.max(0, totalSlides - visible);
    currentIndex    = Math.min(Math.max(index, 0), maxIndex);

    if (slides.length === 0) return;
    const slideW    = slides[0].offsetWidth;
    const gap       = parseInt(getComputedStyle(track).gap) || 24;
    const offset    = currentIndex * (slideW + gap);

    track.style.transform = 'translateX(-' + offset + 'px)';

    // Disable/enable buttons at boundaries
    if (prevBtn) prevBtn.disabled = currentIndex === 0;
    if (nextBtn) nextBtn.disabled = currentIndex >= maxIndex;
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { goTo(currentIndex - 1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { goTo(currentIndex + 1); });

  // Touch drag support
  let dragStartX = null;

  track.addEventListener('touchstart', function (e) {
    dragStartX = e.touches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', function (e) {
    if (dragStartX === null) return;
    const deltaX = dragStartX - e.changedTouches[0].clientX;
    if (Math.abs(deltaX) > 40) {
      goTo(currentIndex + (deltaX > 0 ? 1 : -1));
    }
    dragStartX = null;
  });

  // Pointer drag (mouse drag on desktop)
  let pointerStartX = null;
  let isDragging    = false;

  track.addEventListener('pointerdown', function (e) {
    pointerStartX = e.clientX;
    isDragging    = true;
    track.style.cursor = 'grabbing';
  });
  document.addEventListener('pointerup', function (e) {
    if (!isDragging || pointerStartX === null) return;
    const deltaX = pointerStartX - e.clientX;
    if (Math.abs(deltaX) > 40) {
      goTo(currentIndex + (deltaX > 0 ? 1 : -1));
    }
    pointerStartX = null;
    isDragging    = false;
    track.style.cursor = '';
  });

  // Re-calculate on resize
  window.addEventListener('resize', function () { goTo(currentIndex); });

  // Initial state
  goTo(0);
})();

/* ================================================================
   6. MANUFACTURING PROCESS TABS
   - Click a tab to show its panel
   - Updates aria-selected and active class
================================================================ */
(function initManufacturingTabs() {
  const tabs   = $$('.mfg-tab');
  const panels = $$('.mfg-panel');

  if (tabs.length === 0 || panels.length === 0) return;

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      const targetTab = tab.getAttribute('data-tab');

      // Update tab states
      tabs.forEach(function (t) {
        t.classList.remove('mfg-tab--active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('mfg-tab--active');
      tab.setAttribute('aria-selected', 'true');

      // Update panel visibility
      panels.forEach(function (panel) {
        const panelId = panel.id; // e.g. "tab-raw"
        if (panelId === 'tab-' + targetTab) {
          panel.classList.remove('mfg-panel--hidden');
        } else {
          panel.classList.add('mfg-panel--hidden');
        }
      });
    });

    // Keyboard arrow navigation between tabs
    tab.addEventListener('keydown', function (e) {
      const currentTabIndex = tabs.indexOf(tab);
      let targetIndex = currentTabIndex;

      if (e.key === 'ArrowRight') targetIndex = currentTabIndex + 1;
      else if (e.key === 'ArrowLeft') targetIndex = currentTabIndex - 1;
      else return;

      targetIndex = (targetIndex + tabs.length) % tabs.length;
      tabs[targetIndex].focus();
      tabs[targetIndex].click();
    });
  });
})();

/* ================================================================
   7. HAMBURGER MENU (both sticky header & hero header)
   - Toggles mobile-nav open/close
   - Manages aria-expanded and is-open classes
================================================================ */
(function initHamburger() {

  /**
   * Wire a hamburger button to its target nav
   * @param {string} btnId       - hamburger button id
   * @param {string} navId       - mobile nav id
   * @param {string} [altBtnId] - secondary hamburger (hero)
   */
  function wireHamburger(btnId, navId) {
    const btn = $('#' + btnId);
    const nav = $('#' + navId);
    if (!btn || !nav) return;

    btn.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('is-open');
      btn.classList.toggle('is-open', isOpen);
      btn.setAttribute('aria-expanded', isOpen.toString());
      nav.setAttribute('aria-hidden', (!isOpen).toString());
    });

    // Close nav when a link inside it is clicked
    $$('a', nav).forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        nav.setAttribute('aria-hidden', 'true');
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        nav.setAttribute('aria-hidden', 'true');
        btn.focus();
      }
    });
  }

  // Sticky header hamburger → mobile nav
  wireHamburger('hamburger', 'mobileNav');

  // Hero inline hamburger → same mobile nav
  const heroHamburger = $('#heroHamburger');
  const mobileNav     = $('#mobileNav');
  if (heroHamburger && mobileNav) {
    heroHamburger.addEventListener('click', function () {
      const isOpen = mobileNav.classList.toggle('is-open');
      heroHamburger.classList.toggle('is-open', isOpen);
      heroHamburger.setAttribute('aria-expanded', isOpen.toString());
      mobileNav.setAttribute('aria-hidden', (!isOpen).toString());
    });
  }
})();

/* ================================================================
   8. DROPDOWN NAVIGATION (keyboard accessibility)
   - Closes dropdown on Escape
   - Traps focus within dropdown when open
================================================================ */
(function initDropdowns() {
  const dropdowns = $$('.nav-dropdown');

  dropdowns.forEach(function (dropdown) {
    const menu = $('.dropdown-menu', dropdown);
    if (!menu) return;

    // Close dropdown on Escape
    dropdown.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        const toggle = $('.dropdown-toggle', dropdown);
        if (toggle) toggle.focus();
        menu.blur();
      }
    });
  });
})();

/* ================================================================
   9. CATALOGUE FORM — basic client-side validation
================================================================ */
(function initCatalogueForm() {
  const form  = $('#catalogueForm');
  const input = $('#emailInput');
  if (!form || !input) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const email = input.value.trim();

    // Simple email regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      // Show inline error
      input.style.borderColor = '#e74c3c';
      input.focus();
      showFormMessage(form, 'Please enter a valid email address.', 'error');
      return;
    }

    // Reset error styling
    input.style.borderColor = '';
    showFormMessage(form, '✓ Catalogue request sent! We\'ll email you shortly.', 'success');
    input.value = '';
  });

  /**
   * Show a temporary status message below the form
   * @param {Element} container
   * @param {string}  text
   * @param {'success'|'error'} type
   */
  function showFormMessage(container, text, type) {
    // Remove existing message
    const existing = $('.form-message', container.parentElement);
    if (existing) existing.remove();

    const msg = document.createElement('p');
    msg.className = 'form-message';
    msg.textContent = text;
    msg.style.cssText = [
      'margin-top: 8px',
      'font-size: 13px',
      'font-weight: 600',
      'color: ' + (type === 'success' ? '#27ae60' : '#e74c3c')
    ].join(';');

    container.after(msg);

    // Auto-remove after 4 seconds
    setTimeout(function () {
      if (msg.parentElement) msg.remove();
    }, 4000);
  }
})();

/* ================================================================
   10. SMOOTH SCROLL for anchor links
================================================================ */
(function initSmoothScroll() {
  $$('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Set focus to target for accessibility
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });
})();

/* ================================================================
   11. "GET CUSTOM QUOTE" & "VIEW TECHNICAL SPECS" buttons
================================================================ */
(function initProductButtons() {
  const quoteBtn = $('#getQuoteBtn');
  const specsBtn = $('#viewSpecsBtn');

  if (quoteBtn) {
    quoteBtn.addEventListener('click', function () {
      const contact = document.getElementById('contact');
      if (contact) contact.scrollIntoView({ behavior: 'smooth' });
    });
  }

  if (specsBtn) {
    specsBtn.addEventListener('click', function () {
      const specs = document.getElementById('specs');
      if (specs) specs.scrollIntoView({ behavior: 'smooth' });
    });
  }
})();

/* ================================================================
   12. MFG PANEL PREV BUTTON
   (nav back to previous tab)
================================================================ */
(function initMfgPrevButtons() {
  const tabs      = $$('.mfg-tab');
  const prevBtns  = $$('.mfg-prev');

  prevBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const activeIndex = tabs.findIndex(function (t) {
        return t.classList.contains('mfg-tab--active');
      });
      if (activeIndex > 0) {
        tabs[activeIndex - 1].click();
      }
    });
  });
})();

/* ================================================================
   INIT LOG (dev convenience — remove for production)
================================================================ */
console.log('[Mangalam HDPE Pipes] All scripts initialised ✓');