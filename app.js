/* ==========================================================================
   KOVA STUDIO — Interactive eCommerce, Capsule Builder & Fit Controller
   ========================================================================== */
(function () {
  'use strict';

  var THEME_KEY = 'ks_theme_v1';
  var ALLOWED_THEMES = ['raw-oat', 'sage-linen', 'charcoal-wool'];
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Persistent 3-Theme Switcher */
  function applyTheme(theme) {
    if (ALLOWED_THEMES.indexOf(theme) === -1) theme = 'raw-oat';
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    var btns = document.querySelectorAll('[data-theme-pick]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-theme-pick') === theme ? 'true' : 'false');
    }
  }

  var initTheme = document.documentElement.getAttribute('data-theme') || 'raw-oat';
  applyTheme(initTheme);
  var themeBtns = document.querySelectorAll('[data-theme-pick]');
  for (var tb = 0; tb < themeBtns.length; tb++) {
    themeBtns[tb].addEventListener('click', function () {
      applyTheme(this.getAttribute('data-theme-pick'));
    });
  }

  /* 2. Mobile Menu Toggle */
  var menuBtn = document.getElementById('ksMenuBtn');
  var mobileMenu = document.getElementById('ksMobileMenu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      var open = !mobileMenu.classList.contains('is-open');
      mobileMenu.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    var mLinks = mobileMenu.querySelectorAll('a');
    for (var ml = 0; ml < mLinks.length; ml++) {
      mLinks[ml].addEventListener('click', function () {
        mobileMenu.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    }
  }

  /* 3. Subtle Hero Parallax */
  var heroFrame = document.querySelector('[data-ks-parallax]');
  if (heroFrame && !prefersReduced) {
    var pTick = false;
    var updateParallax = function () {
      pTick = false;
      var r = heroFrame.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var ratio = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
      heroFrame.style.setProperty('--ks-parallax', ((ratio - 0.5) * 12).toFixed(2) + 'px');
    };
    window.addEventListener('scroll', function () {
      if (!pTick) { pTick = true; window.requestAnimationFrame(updateParallax); }
    }, { passive: true });
    updateParallax();
  }

  /* 4. Weave-Thread Scroll Reveal & Stitch-Dash Bar */
  var chapters = document.querySelectorAll('[data-weave-chapter]');
  var stitchFill = document.getElementById('ksStitchFill');
  if (chapters.length) {
    if (prefersReduced) {
      for (var c = 0; c < chapters.length; c++) chapters[c].classList.add('is-woven');
      if (stitchFill) stitchFill.style.setProperty('--weave-progress', '100%');
    } else {
      var wTick = false;
      var updateWeave = function () {
        wTick = false;
        var vh = window.innerHeight || 800;
        var wovenCount = 0;
        for (var i = 0; i < chapters.length; i++) {
          var rect = chapters[i].getBoundingClientRect();
          if (rect.top < vh * 0.88) {
            chapters[i].classList.add('is-woven');
            wovenCount++;
          }
        }
        if (stitchFill) {
          var pct = Math.max(22, Math.round((wovenCount / chapters.length) * 100));
          stitchFill.style.setProperty('--weave-progress', pct + '%');
        }
      };
      window.addEventListener('scroll', function () {
        if (!wTick) { wTick = true; window.requestAnimationFrame(updateWeave); }
      }, { passive: true });
      updateWeave();
    }
  }

  /* 5. Shop Category Filter & Inline Size Selector */
  var filterBtns = document.querySelectorAll('[data-shop-filter]');
  var prodCards = document.querySelectorAll('[data-product-card]');
  for (var f = 0; f < filterBtns.length; f++) {
    filterBtns[f].addEventListener('click', function () {
      var cat = this.getAttribute('data-shop-filter');
      for (var j = 0; j < filterBtns.length; j++) {
        filterBtns[j].setAttribute('aria-pressed', filterBtns[j] === this ? 'true' : 'false');
      }
      var idx = 0;
      for (var k = 0; k < prodCards.length; k++) {
        var match = cat === 'all' || prodCards[k].getAttribute('data-category') === cat;
        prodCards[k].hidden = !match;
        prodCards[k].classList.remove('is-entering');
        if (match) {
          void prodCards[k].offsetWidth;
          prodCards[k].style.setProperty('--card-delay', (idx * 50) + 'ms');
          prodCards[k].classList.add('is-entering');
          idx++;
        }
      }
    });
  }

  var sizeBtns = document.querySelectorAll('.ks-size-btn');
  for (var s = 0; s < sizeBtns.length; s++) {
    sizeBtns[s].addEventListener('click', function () {
      var group = this.parentNode.querySelectorAll('.ks-size-btn');
      for (var g = 0; g < group.length; g++) {
        group[g].setAttribute('aria-pressed', group[g] === this ? 'true' : 'false');
      }
    });
  }

  /* 6. Slide-Over Atelier Bag Drawer */
  var bag = [];
  var bagBtn = document.getElementById('ksBagBtn');
  var bagCount = document.getElementById('ksBagCount');
  var bagDrawer = document.getElementById('ksBagDrawer');
  var bagBackdrop = document.getElementById('ksDrawerBackdrop');
  var bagClose = document.getElementById('ksBagClose');
  var bagItemsEl = document.getElementById('ksBagItems');
  var bagSubtotalEl = document.getElementById('ksBagSubtotal');
  var shipText = document.getElementById('ksShipText');
  var shipFill = document.getElementById('ksShipFill');
  var checkoutBtn = document.getElementById('ksCheckoutBtn');
  var bagNote = document.getElementById('ksBagNote');

  function setDrawerOpen(open) {
    if (!bagDrawer || !bagBackdrop) return;
    bagDrawer.classList.toggle('is-open', open);
    bagBackdrop.classList.toggle('is-open', open);
    bagDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  function renderBag() {
    var totalQty = 0;
    var subtotal = 0;
    for (var i = 0; i < bag.length; i++) {
      totalQty += bag[i].qty;
      subtotal += bag[i].price * bag[i].qty;
    }
    if (bagCount) bagCount.textContent = String(totalQty);
    if (bagSubtotalEl) bagSubtotalEl.textContent = '€' + subtotal.toLocaleString('en-US');

    var shipPct = Math.min(100, Math.round((subtotal / 500) * 100));
    if (shipFill) shipFill.style.width = shipPct + '%';
    if (shipText) {
      shipText.textContent = subtotal >= 500
        ? 'Complimentary express courier shipping unlocked.'
        : 'Add €' + (500 - subtotal).toLocaleString('en-US') + ' more for complimentary express courier.';
    }

    if (!bagItemsEl) return;
    bagItemsEl.innerHTML = '';
    if (!bag.length) {
      bagItemsEl.innerHTML = '<p style="font-size:var(--text-sm);">Your atelier bag is currently empty. Add individual pieces or a curated 3-piece capsule.</p>';
      return;
    }
    for (var j = 0; j < bag.length; j++) {
      (function (item, index) {
        var row = document.createElement('div');
        row.className = 'ks-bag-item';
        row.innerHTML =
          '<div class="ks-bag-item-meta"><strong>' + item.name + '</strong>' +
          '<span class="tnum">Size ' + item.size + ' · €' + item.price.toLocaleString('en-US') + '</span></div>' +
          '<div class="ks-qty-controls">' +
          '<button type="button" class="ks-qty-btn" data-qty-delta="-1" aria-label="Decrease quantity">−</button>' +
          '<span class="tnum" style="min-width:20px;text-align:center;">' + item.qty + '</span>' +
          '<button type="button" class="ks-qty-btn" data-qty-delta="1" aria-label="Increase quantity">+</button>' +
          '</div>';
        var qBtns = row.querySelectorAll('[data-qty-delta]');
        qBtns[0].addEventListener('click', function () {
          bag[index].qty -= 1;
          if (bag[index].qty <= 0) bag.splice(index, 1);
          renderBag();
        });
        qBtns[1].addEventListener('click', function () {
          bag[index].qty += 1;
          renderBag();
        });
        bagItemsEl.appendChild(row);
      })(bag[j], j);
    }
  }

  function addToBag(id, name, price, size) {
    for (var i = 0; i < bag.length; i++) {
      if (bag[i].id === id && bag[i].size === size) {
        bag[i].qty += 1;
        renderBag();
        return;
      }
    }
    bag.push({ id: id, name: name, price: price, size: size, qty: 1 });
    renderBag();
  }

  var addBtns = document.querySelectorAll('[data-add-product]');
  for (var a = 0; a < addBtns.length; a++) {
    addBtns[a].addEventListener('click', function () {
      var card = this.closest('[data-product-card]');
      var activeSizeBtn = card ? card.querySelector('.ks-size-btn[aria-pressed="true"]') : null;
      var size = activeSizeBtn ? activeSizeBtn.textContent.trim() : 'M';
      addToBag(
        this.getAttribute('data-add-product'),
        this.getAttribute('data-product-name'),
        parseInt(this.getAttribute('data-product-price'), 10),
        size
      );
      if (bagNote) bagNote.hidden = true;
      setDrawerOpen(true);
    });
  }

  if (bagBtn) bagBtn.addEventListener('click', function () { setDrawerOpen(true); });
  if (bagClose) bagClose.addEventListener('click', function () { setDrawerOpen(false); });
  if (bagBackdrop) bagBackdrop.addEventListener('click', function () { setDrawerOpen(false); });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && bagDrawer && bagDrawer.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
  });
  if (checkoutBtn && bagNote) {
    checkoutBtn.addEventListener('click', function () {
      if (!bag.length) {
        bagNote.hidden = false;
        bagNote.textContent = 'Add at least one garment before generating an atelier order preview.';
        return;
      }
      bagNote.hidden = false;
      bagNote.textContent = 'Order draft KS-4820 prepared. Connect Stripe or Shopify Storefront API in app.js for live checkout.';
    });
  }

  /* 7. Capsule Wardrobe Bundle Builder & Fit Recommender */
  var capOuter = document.getElementById('ksCapOuter');
  var capMid = document.getElementById('ksCapMid');
  var capBase = document.getElementById('ksCapBase');
  var capTotalEl = document.getElementById('ksCapTotal');
  var capSaveEl = document.getElementById('ksCapSave');
  var capAddBtn = document.getElementById('ksCapAddBtn');

  function updateCapsule() {
    if (!capOuter || !capMid || !capBase) return;
    var p1 = parseInt(capOuter.value, 10);
    var p2 = parseInt(capMid.value, 10);
    var p3 = parseInt(capBase.value, 10);
    var gross = p1 + p2 + p3;
    var savings = Math.round(gross * 0.12);
    var net = gross - savings;
    if (capTotalEl) capTotalEl.textContent = '€' + net.toLocaleString('en-US');
    if (capSaveEl) capSaveEl.textContent = 'Save €' + savings.toLocaleString('en-US') + ' (12% capsule privilege)';
  }

  if (capOuter && capMid && capBase) {
    capOuter.addEventListener('change', updateCapsule);
    capMid.addEventListener('change', updateCapsule);
    capBase.addEventListener('change', updateCapsule);
    updateCapsule();
  }

  if (capAddBtn) {
    capAddBtn.addEventListener('click', function () {
      var p1 = parseInt(capOuter.value, 10);
      var p2 = parseInt(capMid.value, 10);
      var p3 = parseInt(capBase.value, 10);
      var net = Math.round((p1 + p2 + p3) * 0.88);
      var recSize = (document.getElementById('ksFitCode') && document.getElementById('ksFitCode').getAttribute('data-size')) || 'M';
      addToBag('capsule-aw26', '3-Piece AW26 Capsule Bundle', net, recSize);
      setDrawerOpen(true);
    });
  }

  var heightRange = document.getElementById('ksHeightRange');
  var heightVal = document.getElementById('ksHeightVal');
  var fitBtns = document.querySelectorAll('[data-fit-pref]');
  var fitCode = document.getElementById('ksFitCode');
  var fitSpecs = document.getElementById('ksFitSpecs');
  var fitPref = 'relaxed';

  function updateFit() {
    if (!heightRange || !fitCode || !fitSpecs) return;
    var cm = parseInt(heightRange.value, 10);
    if (heightVal) heightVal.textContent = cm + ' cm';
    var baseIdx = cm < 166 ? 0 : cm < 176 ? 1 : cm < 185 ? 2 : 3;
    if (fitPref === 'draped' && baseIdx < 3) baseIdx += 1;
    if (fitPref === 'tailored' && baseIdx > 0 && cm < 172) baseIdx -= 1;
    var sizes = ['XS', 'S', 'M', 'L'];
    var chests = ['108 cm', '114 cm', '120 cm', '126 cm'];
    var lengths = ['112 cm', '116 cm', '120 cm', '124 cm'];
    var chosen = sizes[baseIdx];
    fitCode.setAttribute('data-size', chosen);
    fitCode.textContent = 'Recommended Size ' + chosen + ' · ' + fitPref.charAt(0).toUpperCase() + fitPref.slice(1) + ' Silhouette';
    fitSpecs.textContent = 'Garment chest ' + chests[baseIdx] + ' · Coat back length ' + lengths[baseIdx];
  }

  if (heightRange) {
    heightRange.addEventListener('input', updateFit);
    for (var fp = 0; fp < fitBtns.length; fp++) {
      fitBtns[fp].addEventListener('click', function () {
        fitPref = this.getAttribute('data-fit-pref');
        for (var q = 0; q < fitBtns.length; q++) {
          fitBtns[q].setAttribute('aria-pressed', fitBtns[q] === this ? 'true' : 'false');
        }
        updateFit();
      });
    }
    updateFit();
  }

  /* 8. Private Fitting & Mending Appointment Form */
  var apptForm = document.getElementById('ksApptForm');
  var apptStatus = document.getElementById('ksApptStatus');
  if (apptForm && apptStatus) {
    apptForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = (document.getElementById('ksGuestName').value || '').trim();
      var email = (document.getElementById('ksGuestEmail').value || '').trim();
      var service = document.getElementById('ksServiceType').value;
      if (!name || email.indexOf('@') === -1) {
        apptStatus.hidden = false;
        apptStatus.textContent = 'Please enter your name and a valid email address so our atelier desk can confirm your appointment.';
        return;
      }
      var code = 'KS-' + (3200 + ((name.length * 149 + email.length * 47) % 6400));
      apptStatus.hidden = false;
      apptStatus.textContent =
        'Appointment ' + code + ' confirmed for ' + name + ' (' + service + '). Our Stockholm studio concierge has reserved your fitting slot.';
    });
  }

  renderBag();
})();
