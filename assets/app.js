(function () {
  const STORAGE_KEY = 'winter_escape_2027_shortlist';

  function getLikes() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch { return []; }
  }
  function saveLikes(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch {}
  }
  function toggleLike(id) {
    const likes = getLikes();
    const idx = likes.indexOf(id);
    if (idx >= 0) likes.splice(idx, 1);
    else likes.push(id);
    saveLikes(likes);
    syncShortlistUI();
    return likes.includes(id);
  }

  function syncShortlistUI() {
    const likes = getLikes();
    document.querySelectorAll('[data-like-id]').forEach(btn => {
      const liked = likes.includes(btn.getAttribute('data-like-id'));
      btn.classList.toggle('is-liked', liked);
      btn.setAttribute('aria-pressed', liked ? 'true' : 'false');
      btn.innerHTML = liked ? '♥' : '♡';
    });

    const bar = document.getElementById('shortlist-bar');
    if (bar) {
      const names = likes
        .map(id => (window.WINTER_ESCAPE_DATA || []).find(c => c.id === id))
        .filter(Boolean)
        .map(c => c.name);
      const txt = bar.querySelector('.shortlist-bar__text');
      if (names.length > 0) {
        bar.classList.add('is-visible');
        txt.textContent = `♥ ${names.join(' · ')}`;
      } else {
        bar.classList.remove('is-visible');
      }
    }
  }

  function bindShortlistCopy() {
    const copyBtn = document.getElementById('shortlist-copy');
    if (!copyBtn) return;
    copyBtn.addEventListener('click', () => {
      const likes = getLikes();
      const cities = likes
        .map(id => (window.WINTER_ESCAPE_DATA || []).find(c => c.id === id))
        .filter(Boolean);
      if (!cities.length) return;
      const msg = `My top picks for Jan 22–27:\n` +
        cities.map((c, i) => `${i + 1}. ${c.name} (€${Math.round(c.budget.lean.total)}–€${Math.round(c.budget.comfort.total)} pp)`).join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(() => {
          copyBtn.textContent = 'Copied for WhatsApp ✓';
          setTimeout(() => { copyBtn.textContent = 'Copy my picks'; }, 2200);
        });
      } else {
        prompt('Copy your picks:', msg);
      }
    });
  }

  function initScrollHeader() {
    const bar = document.querySelector('.topbar');
    if (!bar) return;
    const onScroll = () => bar.classList.toggle('is-scrolled', window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  window.WinterApp = {
    getLikes,
    toggleLike,
    syncShortlistUI,
    bindShortlistCopy,
    initScrollHeader,
    fmtEur(v) {
      return '€' + (Number.isInteger(v) ? v.toLocaleString('en-US') : v.toFixed(0));
    }
  };
})();
