/* ═══════════════════════════════════════════════════════
   K'INTU MARKET – APP.JS
   Screen navigation + interactive UI logic
═══════════════════════════════════════════════════════ */

'use strict';

// ── STATE ─────────────────────────────────────────────
let currentScreen = 'splash';
let previousScreen = 'splash';
let qty = 2;
let qty2 = 2;
let currentRating = 0;
const UNIT_PRICE = 3.50;
const selectedCompare = [];

// ── SCREEN MAP ────────────────────────────────────────
const screenMap = {
  'splash':        'screen-splash',
  'home':          'screen-home',
  'marketplace':   'screen-marketplace',
  'compare':       'screen-compare',
  'producto':      'screen-producto',
  'productor':     'screen-productor',
  'ferias':        'screen-ferias',
  'feria-detalle': 'screen-feria-detalle',
  'reserva':       'screen-reserva',
  'pedidos':       'screen-pedidos',
  'perfil':        'screen-perfil',
  'productores':   'screen-productores',
  'precios':       'screen-precios',
};

// Desktop nav items → screen keys
const navLinks = {
  'home':        'dnav-home',
  'marketplace': 'dnav-marketplace',
  'ferias':      'dnav-ferias',
  'pedidos':     'dnav-pedidos',
  'perfil':      'dnav-perfil',
};

// Nav panel buttons → screen keys
const navPanelKeys = [
  'splash','home','marketplace','producto','productor',
  'ferias','feria-detalle','reserva','pedidos','perfil'
];

// ── SHOW SCREEN ────────────────────────────────────────
function showScreen(key) {
  if (!(key in screenMap)) return;
  previousScreen = currentScreen;
  currentScreen = key;
  const next = document.getElementById(screenMap[key]);
  if (!next) return;

  next.classList.add('active');
  const targetScroll = next.querySelector('.screen-scroll') || next;
  window.requestAnimationFrame(() => {
    const top = next.getBoundingClientRect().top + window.scrollY - 92;
    window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
    if (targetScroll && targetScroll !== next) targetScroll.scrollTop = 0;
  });

  updateDesktopNav(key);
  updateNavPanel(key);
}

// ── BACK NAVIGATION ───────────────────────────────────
function goBack() {
  if (previousScreen && previousScreen !== currentScreen) {
    showScreenBack(previousScreen);
  } else {
    showScreenBack('home');
  }
}

function showScreenBack(key) {
  if (!(key in screenMap)) return;
  previousScreen = currentScreen;
  currentScreen = key;
  const next = document.getElementById(screenMap[key]);
  if (!next) return;
  next.classList.add('active');
  const top = next.getBoundingClientRect().top + window.scrollY - 92;
  window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });

  updateDesktopNav(key);
  updateNavPanel(key);
}

// ── UPDATE DESKTOP NAV ────────────────────────────────
function updateDesktopNav(key) {
  document.querySelectorAll('.dnav-link').forEach(el => el.classList.remove('active-dn'));
  if (navLinks[key]) {
    const link = document.getElementById(navLinks[key]);
    if (link) link.classList.add('active-dn');
  }
}

// ── UPDATE NAV PANEL ──────────────────────────────────
function updateNavPanel(key) {
  document.querySelectorAll('.np-btn').forEach(btn => btn.classList.remove('np-active'));
  const activeBtn = document.getElementById('np-' + key);
  if (activeBtn) activeBtn.classList.add('np-active');
  document.querySelectorAll('.mobile-nav-btn').forEach(btn => btn.classList.remove('active'));
  const mobileMap = {
    home: 'Inicio',
    marketplace: 'Marketplace',
    ferias: 'Ferias',
    pedidos: 'Pedidos',
    perfil: 'Perfil',
  };
  document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
    if (btn.textContent.trim() === (mobileMap[key] || '')) btn.classList.add('active');
  });
}

// ── QUANTITY CONTROLS ─────────────────────────────────
function changeQty(delta) {
  qty = Math.max(1, Math.min(qty + delta, 100));
  const el = document.getElementById('qty-val');
  const sub = document.getElementById('qty-subtotal');
  if (el) el.textContent = qty;
  if (sub) sub.textContent = '= S/ ' + (qty * UNIT_PRICE).toFixed(2);
  animateValue(el);
}

function changeQty2(delta) {
  qty2 = Math.max(1, Math.min(qty2 + delta, 100));
  const el = document.getElementById('qty-val2');
  const total = document.getElementById('total-price');
  if (el) el.textContent = qty2;
  if (total) total.textContent = 'S/ ' + (qty2 * UNIT_PRICE + 0.50).toFixed(2);
  animateValue(el);
}

function animateValue(el) {
  if (!el) return;
  el.style.transform = 'scale(1.3)';
  el.style.color = 'var(--green)';
  setTimeout(() => {
    el.style.transform = 'scale(1)';
    el.style.color = '';
  }, 200);
}

// ── RADIO OPTION SELECTOR ─────────────────────────────
function selectOpt(selectedEl, otherId) {
  const other = document.getElementById(otherId);

  selectedEl.classList.add('selected-opt');
  const selDot = selectedEl.querySelector('.radio-dot');
  if (selDot) selDot.classList.add('active-dot');

  if (other) {
    other.classList.remove('selected-opt');
    const otherDot = other.querySelector('.radio-dot');
    if (otherDot) otherDot.classList.remove('active-dot');
  }
}

// ── PRODUCT COMPARISON ───────────────────────────────
function toggleCompare(event, btn) {
  event.stopPropagation();
  const product = btn.dataset.product;
  if (!product) return;

  const existingIndex = selectedCompare.findIndex(item => item.product === product);
  if (existingIndex >= 0) {
    selectedCompare.splice(existingIndex, 1);
    btn.classList.remove('active');
    btn.textContent = '+ Comparar';
  } else {
    if (selectedCompare.length >= 3) {
      alert('Puedes comparar hasta 3 productos a la vez.');
      return;
    }
    selectedCompare.push({
      product,
      price: btn.dataset.price || '0.00',
      rating: btn.dataset.rating || '0.0',
      producer: btn.dataset.producer || '',
      origin: btn.dataset.origin || '',
      quality: btn.dataset.quality || '',
    });
    btn.classList.add('active');
    btn.textContent = '- Quitar';
  }
  updateCompareBar();
}

function updateCompareBar() {
  const compareGoBtn = document.getElementById('compareGoBtn');
  const compareBarText = document.querySelector('#compareBar .compare-bar-copy p');
  if (compareBarText) {
    if (selectedCompare.length === 0) {
      compareBarText.textContent = 'Selecciona hasta 3 productos para ver precio, calidad y calificación juntos.';
    } else {
      compareBarText.textContent = `Productos seleccionados: ${selectedCompare.length} de 3`; 
    }
  }
  if (compareGoBtn) {
    const enabled = selectedCompare.length >= 2;
    compareGoBtn.disabled = !enabled;
    compareGoBtn.classList.toggle('disabled', !enabled);
  }
}

function openCompare() {
  if (selectedCompare.length < 2) {
    alert('Selecciona al menos 2 productos para comparar.');
    return;
  }
  renderCompareList();
  showScreen('compare');
}

function renderCompareList() {
  const compareList = document.getElementById('compareList');
  if (!compareList) return;
  compareList.innerHTML = '';

  if (selectedCompare.length === 0) {
    compareList.innerHTML = '<div class="compare-empty">No hay productos seleccionados. Vuelve al marketplace para añadir productos.</div>';
    return;
  }

  selectedCompare.forEach((item) => {
    compareList.insertAdjacentHTML('beforeend', `
      <div class="compare-row">
        <div class="compare-item compare-name">
          <strong>${item.product}</strong>
          <span>${item.producer} · ${item.origin}</span>
        </div>
        <div class="compare-item">S/ ${parseFloat(item.price).toFixed(2)}</div>
        <div class="compare-item">${item.quality}</div>
        <div class="compare-item">⭐ ${item.rating}</div>
      </div>
    `);
  });
}

// ── PRODUCT RATING PANEL ─────────────────────────────
function toggleRatingPanel() {
  const panel = document.getElementById('ratingPanel');
  if (!panel) return;
  panel.classList.toggle('open');
}

function setRating(value) {
  currentRating = value;
  document.querySelectorAll('.star-btn').forEach((btn) => {
    const btnValue = Number(btn.dataset.value);
    btn.classList.toggle('active', btnValue <= value);
  });
}

function submitRating() {
  const ratingText = document.getElementById('ratingText');
  if (currentRating === 0) {
    alert('Por favor, selecciona una calificación de 1 a 5 estrellas.');
    return;
  }
  const comment = ratingText ? ratingText.value.trim() : '';
  alert(`Gracias por tu reseña de ${currentRating} estrella(s)!\n${comment ? 'Comentario recibido.' : 'Sin comentario.'}`);
  currentRating = 0;
  setRating(0);
  if (ratingText) ratingText.value = '';
  const panel = document.getElementById('ratingPanel');
  if (panel) panel.classList.remove('open');
}

// ── FERIA CHIP SELECTOR ───────────────────────────────
function selFeria(id) {
  document.querySelectorAll('.fcs-chip').forEach(c => c.classList.remove('fcs-selected'));
  const target = document.getElementById(id);
  if (target) target.classList.add('fcs-selected');
}

// ── PROVINCE TABS ─────────────────────────────────────
function initProvinceTabs() {
  document.querySelectorAll('.province-tabs-row .ptab').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.province-tabs-row').querySelectorAll('.ptab').forEach(b => b.classList.remove('active-ptab'));
      btn.classList.add('active-ptab');
    });
  });
}

// ── STATUS TABS ───────────────────────────────────────
function initStatusTabs() {
  document.querySelectorAll('.status-tabs-row .stab').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.status-tabs-row').querySelectorAll('.stab').forEach(b => b.classList.remove('active-stab'));
      btn.classList.add('active-stab');
    });
  });
}

// ── FILTER CHIPS ──────────────────────────────────────
function initFilterChips() {
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('chip-active');
      if (chip.classList.contains('chip-active')) {
        chip.style.background = 'var(--green)';
        chip.style.color = 'white';
        chip.style.borderColor = 'var(--green)';
      } else {
        chip.style.background = '';
        chip.style.color = '';
        chip.style.borderColor = '';
      }
    });
  });
}

// ── FERIA PILLS (HOME) ────────────────────────────────
function initFeriaPills() {
  document.querySelectorAll('.feria-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      pill.closest('.ferias-strip-scroll').querySelectorAll('.feria-pill').forEach(p => p.classList.remove('active-pill'));
      pill.classList.add('active-pill');
    });
  });
}

// ── RIPPLE EFFECT ─────────────────────────────────────
function addRipple(e) {
  const btn = e.currentTarget;
  const ripple = document.createElement('span');
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = e.clientX - rect.left - size / 2;
  const y = e.clientY - rect.top - size / 2;

  ripple.style.cssText = `
    position:absolute;
    width:${size}px;height:${size}px;
    left:${x}px;top:${y}px;
    background:rgba(255,255,255,0.3);
    border-radius:50%;
    transform:scale(0);
    animation:rippleAnim .5s ease-out;
    pointer-events:none;
  `;

  if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative';
  btn.style.overflow = 'hidden';
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 500);
}

function initRipples() {
  const style = document.createElement('style');
  style.textContent = `@keyframes rippleAnim { to { transform:scale(2.5); opacity:0; } }`;
  document.head.appendChild(style);

  document.querySelectorAll('.btn-prim-lg,.btn-splash,.btn-ver-prod,.fbc-btn,.btn-card-2').forEach(btn => {
    btn.addEventListener('click', addRipple);
  });
}

// ── INTERSECTION OBSERVER (Card entrance animations) ──
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'fadeInUp .35s ease forwards';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.product-card-2,.mkt-card,.feria-big-card,.order-card,.pdir-card').forEach(el => {
    el.style.opacity = '0';
    observer.observe(el);
  });
}

// ── SEARCH LIVE FILTER ────────────────────────────────
function initSearchFilter() {
  const homeSearch = document.getElementById('home-search');
  if (homeSearch) {
    homeSearch.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      if (query.length > 0 && (query.includes('feria') || query.includes('mercado'))) {
        showScreen('ferias');
      } else if (query.length > 0 && query.includes('productor')) {
        showScreen('productores');
      } else if (query.length > 2) {
        showScreen('marketplace');
      }
    });
  }
}

// ── TOUCH/SWIPE NAVIGATION ────────────────────────────
function initSwipeNavigation() {
  // Kept intentionally minimal in web mode.
}

// ── SMOOTH INIT SPLASH ────────────────────────────────
function initSplashAnimation() {
  const splash = document.getElementById('screen-splash');
  if (!splash) return;

  const children = splash.querySelectorAll('.splash-logo-wrap, .splash-illustration, .splash-desc, .btn-splash, .splash-login');
  children.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    setTimeout(() => {
      el.style.transition = 'all 0.6s cubic-bezier(.4,0,.2,1)';
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 300 + i * 150);
  });
}

// ── NOTIFICATION BUTTON ───────────────────────────────
function initNotifButton() {
  const btn = document.querySelector('.notif-btn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    btn.style.animation = 'none';
    btn.offsetHeight; // reflow
    btn.style.animation = 'notifShake 0.4s ease';

    const style = document.createElement('style');
    style.textContent = `@keyframes notifShake {
      0%,100%{transform:rotate(0)}15%{transform:rotate(-12deg)}
      30%{transform:rotate(12deg)}50%{transform:rotate(-8deg)}
      70%{transform:rotate(8deg)}
    }`;
    document.head.appendChild(style);

    const dot = btn.querySelector('.notif-dot');
    if (dot) {
      dot.style.display = 'none';
    }
  });
}

// ── TOOLTIP HOVER EFFECTS ─────────────────────────────
function initTooltips() {
  document.querySelectorAll('.qa-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-4px) scale(1.02)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ── INIT ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Initialize active section
  const splash = document.getElementById('screen-splash');
  if (splash) splash.classList.add('active');

  // All transitions smooth
  document.querySelectorAll('.screen').forEach(s => {
    s.style.transition = 'transform .35s cubic-bezier(.4,0,.2,1), opacity .35s ease';
  });

  // Initialize modules
  initProvinceTabs();
  initStatusTabs();
  initFilterChips();
  initFeriaPills();
  initRipples();
  initScrollAnimations();
  initSearchFilter();
  initSwipeNavigation();
  initSplashAnimation();
  initNotifButton();
  initTooltips();
  updateNavPanel('home');

  // Auto-navigate from splash after 4s if user doesn't click
  // (commented out - let user interact)
  // setTimeout(() => { if (currentScreen === 'splash') showScreen('home'); }, 4000);

  console.log(`
  ╔═══════════════════════════════════════╗
  ║  K'intu Market · Prototipo UI/UX      ║
  ║  10 Pantallas · Material Design 3     ║
  ║  Paleta Andina · Cusco, Perú          ║
  ╚═══════════════════════════════════════╝
  `);
});

// ── KEYBOARD SHORTCUTS (prototype navigation) ─────────
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') goBack();
  if (e.key === 'Escape') {
    if (currentScreen !== 'home' && currentScreen !== 'splash') showScreen('home');
  }
  // Number keys 1-0 for quick screen navigation
  const keyMap = {
    '1': 'splash', '2': 'home', '3': 'marketplace', '4': 'producto',
    '5': 'productor', '6': 'ferias', '7': 'feria-detalle',
    '8': 'reserva', '9': 'pedidos', '0': 'perfil'
  };
  if (e.key in keyMap && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') {
    showScreen(keyMap[e.key]);
  }
});
