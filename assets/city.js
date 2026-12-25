(function () {
  const BASE = window.CITY_BASE_PATH || '';
  const cityId = window.CITY_ID || new URLSearchParams(location.search).get('id') || 'rome';
  const all = window.WINTER_ESCAPE_DATA || [];
  const idx = Math.max(0, all.findIndex(c => c.id === cityId));
  const city = all[idx] || all[0];
  const nextCity = all[(idx + 1) % all.length];

  document.documentElement.style.setProperty('--accent', city.accent);
  document.title = `${city.name} — Winter Escape · Jan 22–27, 2027`;

  const p = (rel) => BASE + rel;
  const fmt = (n) => '€' + (Number.isInteger(n) ? n.toLocaleString('en-US') : n.toFixed(0));

  document.getElementById('city-root').innerHTML = `
    <header class="topbar">
      <a class="topbar__brand" href="${p('index.html')}">
        <span>← All 7 Destinations</span>
      </a>
      <div class="topbar__actions">
        <a class="topbar__link" href="#map-section">Map</a>
        <a class="topbar__link" href="#budget-section">Budget</a>
        <button class="heart-btn" data-like-id="${city.id}" aria-label="Shortlist ${city.name}">♡</button>
      </div>
    </header>

    <section class="hero">
      <img class="hero__bg" src="${p(city.heroPhoto)}" alt="${city.name}" />
      <div class="hero__scrim"></div>
      <div class="wrap hero__inner">
        <div class="hero__eyebrow">
          <span>${city.num} / 07 · ${city.country}</span>
          <span>${city.flight.airports} · ${city.flight.duration}</span>
        </div>
        <h1 class="hero__title">${city.name}</h1>
        <p class="hero__lead">${city.tagline}</p>
        <div class="hero__footer">
          <div class="hero__stats">
            <div class="stat"><small>Flight R/T</small><strong>€${city.flight.price}</strong></div>
            <div class="stat"><small>All-in / pp</small><strong>€${Math.round(city.budget.lean.total)}–${Math.round(city.budget.comfort.total)}</strong></div>
            <div class="stat"><small>Jan High</small><strong>${city.weather.high}</strong></div>
          </div>
          <a class="hero-pin" href="#stays-section">
            <img src="${p(city.heroPin.thumb)}" alt="${city.heroPin.title}" />
            <div>
              <small>Signature Stay</small>
              <strong>${city.heroPin.title}</strong>
              <span>${city.heroPin.sub}</span>
            </div>
          </a>
        </div>
      </div>
    </section>

    <main>
      <section class="section">
        <div class="wrap story-grid">
          <div>
            <div class="section__kicker">Late January · ${city.weather.daylight} daylight</div>
            <p class="story-quote">${city.story}</p>
            <p style="font-size:14px;color:var(--ink-muted)">${city.weather.high} day / ${city.weather.low} night · ${city.weather.note}</p>
            <div class="pro-con-grid">
              <div class="editorial-list">
                <h3>Why it works</h3>
                <ul>${city.pros.map(x => `<li>${x}</li>`).join('')}</ul>
              </div>
              <div class="editorial-list editorial-list--muted">
                <h3>Good to know</h3>
                <ul>${city.caveats.map(x => `<li>${x}</li>`).join('')}</ul>
              </div>
            </div>
          </div>
          <div class="photo-stack">
            ${city.gallery.map(g => `
              <figure class="photo-figure">
                <img src="${p(g.src)}" alt="${g.caption}" loading="lazy" />
                <figcaption>${g.caption}</figcaption>
              </figure>
            `).join('')}
          </div>
        </div>

        <div class="wrap logistics-grid">
          <div class="logistics-item">
            <small>Direct Flights</small>
            <h4>${city.flight.airports} · ${city.flight.duration}</h4>
            <p>${city.flight.airlines}. ${city.flight.bagNote}</p>
          </div>
          <div class="logistics-item">
            <small>Airport → Centre</small>
            <h4>Smooth Arrival</h4>
            <p>${city.flight.transfer}</p>
          </div>
          <div class="logistics-item">
            <small>Getting Around</small>
            <h4>Post-Move Friendly</h4>
            <p>${city.flight.localNote}</p>
          </div>
        </div>
      </section>

      <section class="section" id="map-section">
        <div class="wrap">
          <div class="section__kicker">Interactive Guide Map</div>
          <h2 class="section__title">Everything Pinned</h2>
          <p class="section__sub">Tap any hotel, restaurant, or viewpoint to fly straight to it on the map and open it in Google Maps.</p>
          <div class="map-shell">
            <div id="city-map"></div>
            <div class="map-sidebar">
              <div class="map-tabs" id="map-tabs">
                <button class="map-tab is-active" data-cat="all">All</button>
                <button class="map-tab" data-cat="stay">Stay</button>
                <button class="map-tab" data-cat="food">Eat</button>
                <button class="map-tab" data-cat="see">See</button>
              </div>
              <div class="map-list" id="map-list"></div>
            </div>
          </div>
        </div>
      </section>

      <section class="section" id="stays-section">
        <div class="wrap">
          <div class="section__kicker">5 Nights · Jan 22 → 27</div>
          <h2 class="section__title">Where We'd Stay</h2>
          <p class="section__sub">One calm base for all five nights — zero mid-trip repacking. Prices show your half per person (taxes included).</p>
          <div class="stays-grid">
            ${city.stays.map((s, i) => `
              <div class="stay-card${i === 1 ? ' stay-card--featured' : ''}">
                <div>
                  <span class="stay-card__tier">${s.tier}</span>
                  <h3>${s.name}</h3>
                  <div class="stay-card__area">${s.area}</div>
                  <p>${s.note}</p>
                </div>
                <div class="stay-card__price">
                  <strong>${fmt(s.pp)} <span style="font-size:13px;font-weight:400">/ pp</span></strong>
                  <span>${fmt(s.total5n)} for 2</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="section" id="food-section">
        <div class="wrap">
          <div class="section__kicker">Curated Black Book</div>
          <h2 class="section__title">Eat, Drink &amp; Warm Up</h2>
          <div class="food-grid">
            ${city.food.map(f => `
              <div class="food-row">
                <div class="food-row__head">
                  <strong>${f.name}</strong>
                  <span>${f.price}</span>
                </div>
                <div class="food-row__meta">${f.kind} · ${f.area}</div>
                <p>${f.note}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="section" id="itin-section">
        <div class="wrap">
          <div class="section__kicker">Fri Jan 22 → Wed Jan 27</div>
          <h2 class="section__title">Five Nights, Unhurried</h2>
          <p class="section__sub">Paced so we actually recover after moving house — timed around local winter opening days and golden hour.</p>
          <div class="itin-grid">
            ${city.itinerary.map(d => `
              <div class="day-card">
                <div class="day-card__date">${d.day}</div>
                <h3>${d.title}</h3>
                <ul>${d.blocks.map(b => `<li>${b}</li>`).join('')}</ul>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="section" id="budget-section">
        <div class="wrap">
          <div class="section__kicker">Transparent Math · Per Person</div>
          <h2 class="section__title">What It Actually Costs</h2>
          <p class="section__sub">Direct return flight from Frankfurt, half of the hotel room, 5.5 days of eating, local transit, and key tickets.</p>
          <div class="budget-box">
            <table class="budget-table">
              <thead>
                <tr><th>Category</th><th>Lean</th><th>Comfort</th></tr>
              </thead>
              <tbody>
                <tr><td>Direct Flight (${city.flight.airports})</td><td>${fmt(city.budget.lean.flight)}</td><td>${fmt(city.budget.comfort.flight)}</td></tr>
                <tr><td>Hotel (5 nights ÷ 2, tax incl.)</td><td>${fmt(city.budget.lean.hotel)}</td><td>${fmt(city.budget.comfort.hotel)}</td></tr>
                <tr><td>Food &amp; Drinks (5.5 days)</td><td>${fmt(city.budget.lean.food)}</td><td>${fmt(city.budget.comfort.food)}</td></tr>
                <tr><td>Airport Transfers &amp; Local Transit</td><td>${fmt(city.budget.lean.transit)}</td><td>${fmt(city.budget.comfort.transit)}</td></tr>
                <tr><td>Activities &amp; Tickets</td><td>${fmt(city.budget.lean.activities)}</td><td>${fmt(city.budget.comfort.activities)}</td></tr>
                <tr class="is-total"><td>Total per person</td><td>${fmt(city.budget.lean.total)}</td><td>${fmt(city.budget.comfort.total)}</td></tr>
              </tbody>
            </table>
            <p class="budget-note">${city.budget.note}</p>
          </div>

          <div style="margin-top:36px">
            <div class="section__kicker">Lock In Early</div>
            <div class="book-early">
              ${city.bookEarly.map(item => `<span>${item}</span>`).join('')}
            </div>
          </div>
        </div>
      </section>
    </main>

    <a class="next-banner" href="${p('decks/' + nextCity.id + '.html')}">
      <img src="${p(nextCity.heroPhoto)}" alt="${nextCity.name}" />
      <div class="wrap next-banner__inner">
        <div>
          <small>Next Destination · ${nextCity.num} / 07</small>
          <strong>${nextCity.name} →</strong>
        </div>
        <span class="topbar__link">From €${Math.round(nextCity.budget.lean.total)} pp · ${nextCity.weather.high}</span>
      </div>
    </a>

    <div class="shortlist-bar" id="shortlist-bar">
      <span class="shortlist-bar__text"></span>
      <button class="shortlist-bar__btn" id="shortlist-copy">Copy my picks</button>
    </div>
  `;

  // Bind heart & header
  document.querySelectorAll('[data-like-id]').forEach(btn => {
    btn.addEventListener('click', () => window.WinterApp.toggleLike(btn.getAttribute('data-like-id')));
  });
  window.WinterApp.initScrollHeader();
  window.WinterApp.syncShortlistUI();
  window.WinterApp.bindShortlistCopy();

  // Build Rexby-style Interactive Dark Matter Leaflet Map
  const pins = [
    ...city.stays.map(s => ({ cat: 'stay', label: s.tier + ' Stay', name: s.name, price: fmt(s.pp) + ' pp', note: s.note, lat: s.lat, lng: s.lng })),
    ...city.food.map(f => ({ cat: 'food', label: f.kind, name: f.name, price: f.price, note: f.note, lat: f.lat, lng: f.lng })),
    ...city.experiences.map(e => ({ cat: 'see', label: 'Highlight', name: e.name, price: e.price, note: e.note, lat: e.lat, lng: e.lng }))
  ];

  const mapEl = document.getElementById('city-map');
  let map = null;
  let markers = [];

  if (window.L && mapEl) {
    map = L.map('city-map', { scrollWheelZoom: false }).setView(city.mapCenter, city.mapZoom);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);
  }

  function renderMapPins(filterCat) {
    const listEl = document.getElementById('map-list');
    markers.forEach(m => m.remove());
    markers = [];

    const filtered = pins.filter(x => filterCat === 'all' || x.cat === filterCat);

    listEl.innerHTML = filtered.map((item, i) => `
      <button class="map-spot" data-pin-idx="${i}">
        <div class="map-spot__top">
          <span class="map-spot__kind">${item.label}</span>
          <span class="map-spot__price">${item.price}</span>
        </div>
        <strong>${item.name}</strong>
        <p>${item.note}</p>
      </button>
    `).join('');

    if (map) {
      const bounds = [];
      filtered.forEach((item, i) => {
        const icon = L.divIcon({
          className: 'custom-pin',
          html: `<div style="width:14px;height:14px;border-radius:50%;background:${city.accent};border:2px solid #0A0B0E;box-shadow:0 0 0 4px ${city.accent}33"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        });
        const gmaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.name + ' ' + city.name)}`;
        const m = L.marker([item.lat, item.lng], { icon }).addTo(map).bindPopup(`
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:${city.accent};font-weight:700">${item.label} · ${item.price}</div>
          <div style="font-size:14px;font-weight:700;margin:3px 0">${item.name}</div>
          <div style="font-size:12px;opacity:.82;line-height:1.4">${item.note}</div>
          <a class="gmaps-link" href="${gmaps}" target="_blank" rel="noopener">Open in Google Maps ↗</a>
        `);
        markers.push(m);
        bounds.push([item.lat, item.lng]);
      });

      if (bounds.length > 1) map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });

      listEl.querySelectorAll('.map-spot').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-pin-idx'));
          listEl.querySelectorAll('.map-spot').forEach(b => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          const item = filtered[i];
          if (item && markers[i]) {
            map.flyTo([item.lat, item.lng], Math.max(city.mapZoom, 14), { duration: 0.6 });
            markers[i].openPopup();
          }
        });
      });
    }
  }

  document.querySelectorAll('#map-tabs .map-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#map-tabs .map-tab').forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      renderMapPins(tab.getAttribute('data-cat'));
    });
  });

  renderMapPins('all');
})();
