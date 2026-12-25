/* ==========================================================================
   WINTER GETAWAY 2027 — Editorial 16:9 Travel Deck Controller
   Handles viewport scaling, keyboard/touch navigation, overview grid (G),
   URL hash sync, and fullscreen toggle.
   ========================================================================== */

(() => {
  'use strict';

  const STAGE_W = 1600;
  const STAGE_H = 900;

  const viewport = document.querySelector('.deck-viewport');
  const stage = document.querySelector('.deck-stage');
  const slides = Array.from(document.querySelectorAll('.slide'));

  if (!stage || slides.length === 0) return;

  const total = slides.length;
  const cityTitle = document.body.dataset.city || document.title || 'Travel Guide';
  let current = 0;
  let overviewOpen = false;
  let overviewBuilt = false;

  // --------------------------------------------------------------------------
  // Build Chrome (Progress Bar, HUD, Overview Modal)
  // --------------------------------------------------------------------------
  const progress = document.createElement('div');
  progress.className = 'deck-progress';
  progress.innerHTML = '<div class="deck-progress__fill"></div>';
  stage.appendChild(progress);
  const progressFill = progress.querySelector('.deck-progress__fill');

  const hud = document.createElement('nav');
  hud.className = 'deck-hud';
  hud.setAttribute('aria-label', 'Slide navigation');
  hud.innerHTML = `
    <div class="hud-group">
      <a class="hud-btn" href="../index.html" title="Back to all 7 destinations">&larr; All 7 Cities</a>
      <span class="hud-city">${cityTitle} &middot; Jan 22&ndash;27, 2027</span>
    </div>
    <div class="hud-group">
      <button type="button" class="hud-btn" data-action="grid" title="Slide Overview (G)">Grid (G)</button>
      <button type="button" class="hud-btn" data-action="prev" title="Previous Slide (&larr;)">&larr;</button>
      <span class="hud-counter" aria-live="polite">1 / ${total}</span>
      <button type="button" class="hud-btn" data-action="next" title="Next Slide (&rarr;)">&rarr;</button>
      <button type="button" class="hud-btn" data-action="fs" title="Fullscreen (F)">&#x26F6;</button>
    </div>
  `;
  stage.appendChild(hud);

  const counterEl = hud.querySelector('.hud-counter');

  const overview = document.createElement('div');
  overview.className = 'deck-overview';
  overview.setAttribute('role', 'dialog');
  overview.setAttribute('aria-label', 'Slide Overview');
  overview.innerHTML = `
    <div class="overview-bar">
      <div>
        <div class="overview-bar__title">${cityTitle} &mdash; All ${total} Slides</div>
        <div class="overview-bar__hint">Click any slide to jump &middot; Press G or Esc to close</div>
      </div>
      <button type="button" class="hud-btn" data-action="close-grid" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.25);">Close (Esc)</button>
    </div>
    <div class="overview-grid"></div>
  `;
  document.body.appendChild(overview);
  const overviewGrid = overview.querySelector('.overview-grid');

  // --------------------------------------------------------------------------
  // Dynamic 16:9 Stage Scaling
  // --------------------------------------------------------------------------
  function updateScale() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = vw > 900 && vh > 600 ? 16 : 0;
    const scale = Math.min((vw - pad) / STAGE_W, (vh - pad) / STAGE_H);
    document.documentElement.style.setProperty('--stage-scale', String(scale));
    if (overviewOpen) scaleThumbnails();
  }

  function scaleThumbnails() {
    overviewGrid.querySelectorAll('.overview-thumb').forEach((thumb) => {
      const inner = thumb.querySelector('.overview-thumb__stage');
      if (inner) {
        const w = thumb.clientWidth;
        inner.style.transform = `scale(${w / STAGE_W})`;
      }
    });
  }

  // --------------------------------------------------------------------------
  // Navigation
  // --------------------------------------------------------------------------
  function parseHash() {
    const m = window.location.hash.match(/(\d+)/);
    if (!m) return 0;
    const idx = parseInt(m[1], 10) - 1;
    return Math.max(0, Math.min(total - 1, idx));
  }

  function goTo(index, { updateHash = true } = {}) {
    const clamped = Math.max(0, Math.min(total - 1, index));
    current = clamped;

    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === current);
      slide.setAttribute('aria-hidden', i === current ? 'false' : 'true');
    });

    const isCover = slides[current].classList.contains('slide--cover');
    stage.classList.toggle('is-cover-active', isCover);

    counterEl.textContent = `${current + 1} / ${total}`;
    progressFill.style.width = `${((current + 1) / total) * 100}%`;

    if (updateHash) {
      const targetHash = `#${current + 1}`;
      if (window.location.hash !== targetHash) {
        history.replaceState(null, '', targetHash);
      }
    }

    if (overviewBuilt) {
      overviewGrid.querySelectorAll('.overview-thumb').forEach((el, i) => {
        el.classList.toggle('is-current', i === current);
      });
    }
  }

  function next() { if (current < total - 1) goTo(current + 1); }
  function prev() { if (current > 0) goTo(current - 1); }

  // --------------------------------------------------------------------------
  // Overview Grid
  // --------------------------------------------------------------------------
  function buildOverview() {
    if (overviewBuilt) return;
    slides.forEach((slide, idx) => {
      const thumb = document.createElement('div');
      thumb.className = 'overview-thumb' + (idx === current ? ' is-current' : '');
      thumb.tabIndex = 0;

      const badge = document.createElement('div');
      badge.className = 'overview-thumb__badge';
      badge.textContent = `${String(idx + 1).padStart(2, '0')} / ${total}`;

      const cloneWrap = document.createElement('div');
      cloneWrap.className = 'overview-thumb__stage';
      const clone = slide.cloneNode(true);
      clone.classList.add('is-active');
      clone.removeAttribute('id');
      cloneWrap.appendChild(clone);

      thumb.appendChild(cloneWrap);
      thumb.appendChild(badge);
      thumb.addEventListener('click', () => {
        goTo(idx);
        toggleOverview(false);
      });
      thumb.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goTo(idx);
          toggleOverview(false);
        }
      });

      overviewGrid.appendChild(thumb);
    });
    overviewBuilt = true;
  }

  function toggleOverview(force) {
    overviewOpen = typeof force === 'boolean' ? force : !overviewOpen;
    if (overviewOpen) buildOverview();
    overview.classList.toggle('is-open', overviewOpen);
    if (overviewOpen) {
      requestAnimationFrame(scaleThumbnails);
    }
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  // --------------------------------------------------------------------------
  // Event Listeners
  // --------------------------------------------------------------------------
  hud.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'prev') prev();
    else if (action === 'next') next();
    else if (action === 'grid') toggleOverview();
    else if (action === 'fs') toggleFullscreen();
  });

  overview.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="close-grid"]')) {
      toggleOverview(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.key === 'g' || e.key === 'G') {
      e.preventDefault();
      toggleOverview();
      return;
    }
    if (e.key === 'Escape' && overviewOpen) {
      e.preventDefault();
      toggleOverview(false);
      return;
    }
    if (overviewOpen) return;

    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || e.key === 'Backspace') {
      e.preventDefault();
      prev();
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(total - 1);
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      toggleFullscreen();
    }
  });

  // Subtle click-to-advance on empty slide background (left 20% = prev, right 20% = next)
  viewport?.addEventListener('click', (e) => {
    if (overviewOpen) return;
    if (e.target.closest('a, button, .deck-hud')) return;
    const sel = window.getSelection();
    if (sel && sel.toString().length > 0) return;

    const rect = stage.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX > 0.78) next();
    else if (relX < 0.22) prev();
  });

  // Touch swipe navigation
  let touchStartX = null;
  let touchStartY = null;
  document.addEventListener('touchstart', (e) => {
    if (overviewOpen || e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    if (overviewOpen || touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    touchStartX = null;
    touchStartY = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) next();
      else prev();
    }
  }, { passive: true });

  window.addEventListener('resize', updateScale);
  window.addEventListener('hashchange', () => goTo(parseHash(), { updateHash: false }));

  // Init
  updateScale();
  goTo(parseHash(), { updateHash: false });
})();
